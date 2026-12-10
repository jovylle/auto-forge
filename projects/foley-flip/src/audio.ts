/* Foley Flip audio engine: decode → transient chop → pad playback → loop → WAV.
   Everything runs on one AudioContext; pads are sliced AudioBuffers. */

export type PadParams = { pitch: number; volume: number; reverse: boolean };

export type PadClip = {
  buffer: AudioBuffer;
  reversed: AudioBuffer | null;
  peaks: number[];
  start: number;
  end: number;
};

export type LoopEvent = { pad: number; time: number };

export const KEYMAP = '1234qwerasdfzxcv';

export const defaultParams = (): PadParams => ({ pitch: 0, volume: 0.8, reverse: false });

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/* ---------- analysis ---------- */

function monoMix(buffer: AudioBuffer): Float32Array {
  if (buffer.numberOfChannels === 1) return buffer.getChannelData(0);
  const len = buffer.length;
  const out = new Float32Array(len);
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const d = buffer.getChannelData(c);
    for (let i = 0; i < len; i++) out[i] += d[i] / buffer.numberOfChannels;
  }
  return out;
}

/** Peak envelope buckets (0..1), for waveform drawing and pad thumbnails. */
export function peaksOf(buffer: AudioBuffer, buckets = 480): number[] {
  const data = monoMix(buffer);
  const size = Math.max(1, Math.floor(data.length / buckets));
  const peaks: number[] = [];
  for (let b = 0; b < buckets; b++) {
    let peak = 0;
    const from = b * size;
    const to = Math.min(data.length, from + size);
    for (let i = from; i < to; i++) {
      const v = Math.abs(data[i]);
      if (v > peak) peak = v;
    }
    peaks.push(peak);
  }
  const top = Math.max(...peaks, 1e-5);
  return peaks.map((p) => p / top);
}

/** Hysteresis onset detector — returns sample offsets of transients. */
export function detectOnsets(buffer: AudioBuffer): number[] {
  const data = monoMix(buffer);
  const sr = buffer.sampleRate;
  const frame = Math.max(128, Math.floor(sr * 0.006));
  const frames = Math.floor(data.length / frame);
  if (!frames) return [];

  const env = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    let sum = 0;
    const off = i * frame;
    for (let j = 0; j < frame; j++) {
      const v = data[off + j];
      sum += v * v;
    }
    env[i] = Math.sqrt(sum / frame);
  }

  let peak = 0;
  for (const e of env) if (e > peak) peak = e;
  if (peak < 1e-4) return [];

  const high = peak * 0.11;
  const low = high * 0.55;
  const minGap = Math.floor((sr * 0.04) / frame);
  const onsets: { t: number; e: number }[] = [];
  let armed = true;
  let lastFrame = -minGap;

  for (let i = 0; i < frames; i++) {
    if (env[i] < low) armed = true;
    if (!armed || env[i] < high) continue;
    if (i - lastFrame < minGap) continue;
    onsets.push({ t: i * frame, e: env[i] });
    armed = false;
    lastFrame = i;
  }
  return onsets.map((o) => o.t);
}

/** Chronological slice bounds, up to `max` pads. Falls back to equal slices. */
export function chopBounds(buffer: AudioBuffer, max = 16): { start: number; end: number }[] {
  const total = buffer.length;
  const onsets = detectOnsets(buffer);

  if (!onsets.length) return [];
  if (onsets.length === 1) {
    return [{ start: Math.max(0, onsets[0] - Math.floor(buffer.sampleRate * 0.002)), end: total }];
  }

  // more transients than pads: keep the loudest, then restore order
  let picked = onsets;
  if (picked.length > max) {
    const ch = monoMix(buffer);
    const energy = onsets.map((t) => {
      const to = Math.min(total, t + Math.floor(buffer.sampleRate * 0.06));
      let sum = 0;
      for (let i = t; i < to; i += 4) sum += Math.abs(ch[i]);
      return { t, sum };
    });
    picked = energy
      .sort((a, b) => b.sum - a.sum)
      .slice(0, max)
      .map((e) => e.t)
      .sort((a, b) => a - b);
  }

  const bounds: { start: number; end: number }[] = [];
  for (let i = 0; i < picked.length; i++) {
    const start = picked[i];
    const end = i + 1 < picked.length ? picked[i + 1] : total;
    if (end - start >= 1) bounds.push({ start, end });
  }
  return bounds;
}

function sliceBuffer(buffer: AudioBuffer, start: number, end: number): AudioBuffer {
  const frames = Math.max(1, end - start);
  const out = new AudioBuffer({ numberOfChannels: buffer.numberOfChannels, length: frames, sampleRate: buffer.sampleRate });
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    out.copyToChannel(buffer.getChannelData(c).slice(start, end), c);
  }
  return out;
}

function reverseBuffer(buffer: AudioBuffer): AudioBuffer {
  const out = new AudioBuffer({ numberOfChannels: buffer.numberOfChannels, length: buffer.length, sampleRate: buffer.sampleRate });
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const src = buffer.getChannelData(c);
    const dst = out.getChannelData(c);
    for (let i = 0, n = src.length; i < n; i++) dst[i] = src[n - 1 - i];
  }
  return out;
}

/* ---------- demo sample ---------- */

/** Synthesises a 16-hit kit with silent gaps so the same chopper can cut it. */
export function makeDemoSample(ctx: BaseAudioContext): AudioBuffer {
  const sr = ctx.sampleRate;
  const step = 0.44;
  const len = Math.ceil(sr * (step * 16 + 0.6));
  const buffer = new AudioBuffer({ numberOfChannels: 1, length: len, sampleRate: sr });
  const d = buffer.getChannelData(0);
  let seed = 1337;
  const noise = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647) * 2 - 1;
  };

  const tone = (start: number, dur: number, f0: number, f1: number, amp: number, wave: 'sin' | 'sqr' | 'saw' = 'sin', decay = 5) => {
    const base = Math.floor(start * sr);
    const n = Math.floor(dur * sr);
    let phase = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const f = f0 + (f1 - f0) * t;
      phase += (2 * Math.PI * f) / sr;
      let v = Math.sin(phase);
      if (wave === 'sqr') v = v > 0 ? 0.7 : -0.7;
      if (wave === 'saw') v = ((phase / (2 * Math.PI)) % 1) * 2 - 1;
      d[base + i] += v * amp * Math.pow(1 - t, decay);
    }
  };

  const hit = (start: number, dur: number, amp: number, decay: number, bright = 0.6) => {
    const base = Math.floor(start * sr);
    const n = Math.floor(dur * sr);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      lp = lp * (1 - bright) + noise() * bright;
      d[base + i] += lp * amp * Math.pow(1 - t, decay);
    }
  };

  // kick / sub
  tone(step * 0, 0.42, 90, 42, 0.9, 'sin', 2.4);
  // snare
  hit(step * 1, 0.26, 0.55, 2.2, 0.9);
  tone(step * 1, 0.18, 210, 170, 0.3, 'sin', 3);
  // closed hats
  hit(step * 2, 0.08, 0.32, 5, 1);
  hit(step * 3, 0.06, 0.28, 6, 1);
  // rim click
  tone(step * 4, 0.09, 900, 620, 0.4, 'sqr', 7);
  // tom
  tone(step * 5, 0.34, 190, 120, 0.62, 'sin', 3);
  // clap
  for (let k = 0; k < 3; k++) hit(step * 6 + k * 0.012, 0.16, 0.4, 3, 1);
  // bell
  tone(step * 7, 0.55, 880, 860, 0.3, 'sin', 3.2);
  tone(step * 7, 0.5, 1320, 1300, 0.18, 'sin', 4);
  // zap
  tone(step * 8, 0.22, 1500, 180, 0.42, 'saw', 2);
  // bass pluck
  tone(step * 9, 0.36, 110, 96, 0.5, 'saw', 3);
  // blip
  tone(step * 10, 0.12, 720, 660, 0.34, 'sqr', 4);
  // shaker
  hit(step * 11, 0.14, 0.26, 3.4, 0.55);
  // bongo
  tone(step * 12, 0.2, 420, 300, 0.45, 'sin', 4);
  // wood block
  tone(step * 13, 0.1, 1250, 1100, 0.3, 'sqr', 9);
  // stab
  tone(step * 14, 0.3, 330, 320, 0.28, 'saw', 3);
  tone(step * 14, 0.3, 331, 318, 0.22, 'saw', 3);
  // glitter
  tone(step * 15, 0.5, 1760, 2400, 0.2, 'sin', 2.6);

  // normalise
  let peak = 0;
  for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(d[i]));
  if (peak > 0) for (let i = 0; i < len; i++) d[i] *= 0.9 / peak;
  return buffer;
}

/* ---------- engine ---------- */

export class FoleyEngine {
  ctx: AudioContext;
  master: GainNode;
  analyser: AnalyserNode;
  pads: PadClip[] = [];
  params: PadParams[] = [];
  sampleName = '';
  loopLength = 4;
  loopEvents: LoopEvent[] = [];
  sourceBuffer: AudioBuffer | null = null;
  loopPlaying = false;
  loopRecording = false;

  /** notified when a pad is triggered, for UI + recording bookkeeping */
  onPad?: (index: number) => void;
  onLoopFrame?: () => void;

  private loopStartAt = 0;
  private cycle = -1;
  private timer: number | null = null;
  private recStart = 0;
  private voices = new Set<AudioBufferSourceNode>();
  private recTimer: number | null = null;
  private meterData: Uint8Array;

  constructor() {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.9;
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.meterData = new Uint8Array(this.analyser.frequencyBinCount);
    this.master.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  resume() {
    if (this.ctx.state !== 'running') void this.ctx.resume();
  }

  level(): number {
    this.analyser.getByteTimeDomainData(this.meterData);
    let peak = 0;
    for (const v of this.meterData) peak = Math.max(peak, Math.abs(v - 128) / 128);
    return peak;
  }

  setSample(buffer: AudioBuffer, name: string, keepLoop = false) {
    const kept = keepLoop ? this.loopEvents : [];
    this.loopRecording = false;
    if (this.recTimer) window.clearTimeout(this.recTimer);
    this.recTimer = null;
    this.sourceBuffer = buffer;
    this.sampleName = name;
    this.pads = [];
    this.params = [];
    const bounds = chopBounds(buffer, 16);
    bounds.forEach(({ start, end }, i) => {
      const slice = sliceBuffer(buffer, start, end);
      this.pads.push({
        buffer: slice,
        reversed: null,
        peaks: peaksOf(slice, 44),
        start,
        end,
      });
      this.params.push(defaultParams());
    });
    this.stopLoop();
    this.loopEvents = kept;
  }

  setParams(index: number, patch: Partial<PadParams>) {
    const p = this.params[index];
    if (!p) return;
    this.params[index] = { ...p, ...patch, pitch: clamp(patch.pitch ?? p.pitch, -24, 24), volume: clamp(patch.volume ?? p.volume, 0, 1) };
    if (patch.reverse === false) this.pads[index].reversed = null;
  }

  trigger(index: number, when?: number, record = true) {
    const pad = this.pads[index];
    const prm = this.params[index];
    if (!pad || !prm) return;
    this.resume();
    const at = when ?? this.ctx.currentTime;
    if (this.loopRecording && record) {
      const t = at - this.recStart;
      if (t >= 0 && t < this.loopLength) this.loopEvents.push({ pad: index, time: t });
    }
    const src = this.ctx.createBufferSource();
    if (prm.reverse && !pad.reversed) pad.reversed = reverseBuffer(pad.buffer);
    src.buffer = prm.reverse ? pad.reversed! : pad.buffer;
    src.playbackRate.value = Math.pow(2, prm.pitch / 12);
    const gain = this.ctx.createGain();
    gain.gain.value = prm.volume;
    src.connect(gain).connect(this.master);
    src.start(at);
    if (!record) {
      this.voices.add(src);
      src.onended = () => this.voices.delete(src);
    }
    this.onPad?.(index);
  }

  startLoopRecord() {
    this.resume();
    this.stopLoop();
    this.loopEvents = [];
    this.loopRecording = true;
    this.recStart = this.ctx.currentTime;
    if (this.recTimer) window.clearTimeout(this.recTimer);
    this.recTimer = window.setTimeout(() => this.finishLoopRecord(), this.loopLength * 1000 + 40);
  }

  finishLoopRecord() {
    if (!this.loopRecording) return;
    this.loopRecording = false;
    if (this.recTimer) window.clearTimeout(this.recTimer);
    this.recTimer = null;
    this.loopEvents.sort((a, b) => a.time - b.time);
    this.startLoop();
    this.onLoopFrame?.();
  }

  startLoop() {
    if (!this.loopEvents.length) return;
    this.resume();
    this.loopStartAt = this.ctx.currentTime + 0.06;
    this.cycle = -1;
    this.loopPlaying = true;
    if (this.timer) window.clearInterval(this.timer);
    this.timer = window.setInterval(() => this.schedule(), 40);
  }

  stopLoop() {
    this.loopPlaying = false;
    if (this.timer) window.clearInterval(this.timer);
    this.timer = null;
    for (const v of this.voices) {
      try {
        v.stop();
      } catch {
        /* already ended */
      }
    }
    this.voices.clear();
    this.onLoopFrame?.();
  }

  clearLoop() {
    this.stopLoop();
    this.loopRecording = false;
    if (this.recTimer) window.clearTimeout(this.recTimer);
    this.recTimer = null;
    this.loopEvents = [];
    this.onLoopFrame?.();
  }

  setLoopLength(len: number) {
    if (this.loopRecording) {
      this.loopRecording = false;
      if (this.recTimer) window.clearTimeout(this.recTimer);
      this.recTimer = null;
    }
    this.loopLength = len;
    this.stopLoop();
    this.loopEvents = this.loopEvents.filter((e) => e.time < len);
    this.onLoopFrame?.();
  }

  loopProgress(): number {
    if (!this.loopPlaying) return 0;
    const elapsed = this.ctx.currentTime - this.loopStartAt;
    if (elapsed < 0) return 0;
    return (elapsed % this.loopLength) / this.loopLength;
  }

  private schedule() {
    if (!this.loopPlaying) return;
    const horizon = this.ctx.currentTime + 0.25;
    let guard = 0;
    while (this.loopStartAt + (this.cycle + 1) * this.loopLength < horizon && guard++ < 4) {
      this.cycle += 1;
      const base = this.loopStartAt + this.cycle * this.loopLength;
      for (const ev of this.loopEvents) {
        const at = base + ev.time;
        if (at > this.ctx.currentTime + 0.004) this.trigger(ev.pad, at, false);
      }
    }
    this.onLoopFrame?.();
  }

  /** Renders the loop twice (plus tail) through an offline graph and encodes WAV. */
  async renderLoop(repeats = 2): Promise<Blob | null> {
    if (!this.loopEvents.length) return null;
    const sr = this.ctx.sampleRate;

    // reverse once per pad, not once per event
    for (const ev of this.loopEvents) {
      const pad = this.pads[ev.pad];
      const prm = this.params[ev.pad];
      if (pad && prm?.reverse && !pad.reversed) pad.reversed = reverseBuffer(pad.buffer);
    }

    // keep the whole tail of the longest hit instead of hard-cutting it
    let tail = 0.15;
    for (const ev of this.loopEvents) {
      const pad = this.pads[ev.pad];
      const prm = this.params[ev.pad];
      if (!pad || !prm) continue;
      const rate = Math.pow(2, prm.pitch / 12);
      tail = Math.max(tail, Math.min(8, ev.time + pad.buffer.duration / rate - this.loopLength));
    }

    const frames = Math.ceil(sr * (this.loopLength * repeats + tail));
    const off = new OfflineAudioContext(2, frames, sr);
    const out = off.createGain();
    out.gain.value = 0.9;
    out.connect(off.destination);

    for (let r = 0; r < repeats; r++) {
      const base = r * this.loopLength;
      for (const ev of this.loopEvents) {
        const pad = this.pads[ev.pad];
        const prm = this.params[ev.pad];
        if (!pad || !prm) continue;
        const src = off.createBufferSource();
        src.buffer = prm.reverse ? pad.reversed! : pad.buffer;
        src.playbackRate.value = Math.pow(2, prm.pitch / 12);
        const gain = off.createGain();
        gain.gain.value = prm.volume;
        src.connect(gain).connect(out);
        src.start(base + ev.time);
      }
    }

    const rendered = await off.startRendering();
    return encodeWav(rendered);
  }
}

/* ---------- WAV ---------- */

export function encodeWav(buffer: AudioBuffer): Blob {
  const channels = Math.min(2, buffer.numberOfChannels);
  const frames = buffer.length;
  const bytes = 44 + frames * channels * 2;
  const view = new DataView(new ArrayBuffer(bytes));
  const str = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  str(0, 'RIFF');
  view.setUint32(4, bytes - 8, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * channels * 2, true);
  view.setUint16(32, channels * 2, true);
  view.setUint16(34, 16, true);
  str(36, 'data');
  view.setUint32(40, frames * channels * 2, true);

  const data: Float32Array[] = [];
  for (let c = 0; c < channels; c++) data.push(buffer.getChannelData(c));
  let offset = 44;
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < channels; c++) {
      const v = clamp(data[c][i], -1, 1);
      view.setInt16(offset, v < 0 ? v * 0x8000 : v * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([view.buffer], { type: 'audio/wav' });
}
