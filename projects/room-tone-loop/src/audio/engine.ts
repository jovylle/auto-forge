import { encodeWav } from './wav'

export type PadParams = {
  pitch: number // semitones, -12..12
  filter: number // 0..1, mapped to 160Hz..9000Hz
  drift: number // 0..1, mapped to 0..45 cents
  volume: number // 0..1
  crossfade: number // seconds, 0.01..0.5
}

export const DEFAULT_PARAMS: PadParams = {
  pitch: 0,
  filter: 0.58,
  drift: 0.34,
  volume: 0.72,
  crossfade: 0.24,
}

const XP = 56 // cutoff range ratio per full knob travel

export const cutoffHz = (v: number) => 160 * Math.pow(XP, Math.min(1, Math.max(0, v)))
export const driftCents = (v: number) => v * 45
const rateFor = (p: PadParams) => Math.pow(2, p.pitch / 12)

type PadGraph = {
  voices: AudioBufferSourceNode[]
  filter: BiquadFilterNode
  driftGain: GainNode
  lfo: OscillatorNode
  master: GainNode
  stop: (when: number) => void
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v))
}

function rmsOf(data: Float32Array, start: number, length: number) {
  let sum = 0
  const end = Math.min(data.length, start + length)
  for (let i = start; i < end; i++) sum += data[i] * data[i]
  return Math.sqrt(sum / Math.max(1, end - start))
}

function makeImpulse(ctx: BaseAudioContext): AudioBuffer {
  const seconds = 2.8
  const length = Math.floor(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel)
    let smoothed = 0
    for (let i = 0; i < length; i++) {
      const decay = Math.pow(1 - i / length, 2.6)
      smoothed = smoothed * 0.72 + (Math.random() * 2 - 1) * 0.28
      data[i] = smoothed * decay * 0.6
    }
  }
  return buffer
}

function buildPadGraph(
  ctx: BaseAudioContext,
  buffer: AudioBuffer,
  params: PadParams,
  destination: AudioNode,
  withReverb: boolean,
  startOffset = 0.08,
  fadeIn = true,
): PadGraph {
  const rate = rateFor(params)
  const mix = ctx.createGain()
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = cutoffHz(params.filter)
  filter.Q.value = 0.9

  const dry = ctx.createGain()
  dry.gain.value = 0.92
  const master = ctx.createGain()
  const now = ctx.currentTime
  const startAt = now + startOffset
  if (fadeIn) {
    master.gain.setValueAtTime(0, now)
    master.gain.linearRampToValueAtTime(params.volume, startAt + 0.04)
  } else {
    master.gain.value = params.volume
  }

  mix.connect(filter)
  filter.connect(dry)
  dry.connect(master)
  if (withReverb) {
    const convolver = ctx.createConvolver()
    convolver.buffer = makeImpulse(ctx)
    const wet = ctx.createGain()
    wet.gain.value = 0.38
    filter.connect(convolver)
    convolver.connect(wet)
    wet.connect(master)
  }
  master.connect(destination)

  const lfo = ctx.createOscillator()
  lfo.type = 'sine'
  lfo.frequency.value = 0.067
  const driftGain = ctx.createGain()
  driftGain.gain.value = driftCents(params.drift)
  lfo.connect(driftGain)

  const voices: AudioBufferSourceNode[] = []
  ;[-1, 1].forEach((side, index) => {
    const voice = ctx.createBufferSource()
    voice.buffer = buffer
    voice.loop = true
    voice.loopStart = 0
    voice.loopEnd = buffer.duration
    voice.playbackRate.value = rate
    voice.detune.value = side * (2.5 + index * 0.5)
    driftGain.connect(voice.detune)
    const pan = ctx.createStereoPanner()
    pan.pan.value = side * 0.32
    voice.connect(pan)
    pan.connect(mix)
    voices.push(voice)
  })

  lfo.start(startAt)
  voices.forEach((voice) => voice.start(startAt, 0))

  return {
    voices,
    filter,
    driftGain,
    lfo,
    master,
    stop(when: number) {
      voices.forEach((voice) => {
        try {
          voice.stop(when)
        } catch {
          /* already stopped */
        }
      })
      try {
        lfo.stop(when)
      } catch {
        /* already stopped */
      }
    },
  }
}

/**
 * Build a click-free loop: removes DC, normalises level, finds the quietest
 * point in the tail as the loop cut, then equal-power crossfades the tail
 * back over the head so the wrap is sample-continuous.
 */
export function buildLoop(
  ctx: BaseAudioContext,
  source: AudioBuffer,
  crossfadeSec: number,
): AudioBuffer {
  const sr = source.sampleRate
  const raw = source.getChannelData(0)
  const data = new Float32Array(raw.length)
  data.set(raw)

  let mean = 0
  for (let i = 0; i < data.length; i++) mean += data[i]
  mean /= data.length
  let sumSq = 0
  let peak = 0
  for (let i = 0; i < data.length; i++) {
    data[i] -= mean
    sumSq += data[i] * data[i]
    peak = Math.max(peak, Math.abs(data[i]))
  }
  const rms = Math.sqrt(sumSq / data.length)
  const target = 0.075
  let gain = rms > 1e-6 ? clamp(target / rms, 0.5, 20) : 1
  if (peak * gain > 0.97) gain = 0.97 / peak
  for (let i = 0; i < data.length; i++) data[i] *= gain

  // Auto loop point: quietest 40ms window in the last 220ms.
  const window = Math.max(64, Math.floor(sr * 0.04))
  const search = Math.floor(sr * 0.22)
  let loopEnd = data.length - window
  let quietest = Infinity
  const hop = Math.max(1, Math.floor(sr / 250))
  for (let e = Math.max(window * 2, data.length - search); e <= data.length - window; e += hop) {
    const level = rmsOf(data, e - window, window)
    if (level < quietest) {
      quietest = level
      loopEnd = e
    }
  }
  loopEnd = clamp(loopEnd, Math.floor(sr * 0.4), data.length - window)

  const fade = Math.round(clamp(crossfadeSec, 0.01, 0.5) * sr)
  const outLength = Math.max(Math.floor(sr * 0.35), loopEnd - fade)
  const fadeSamples = Math.min(fade, outLength)
  const out = ctx.createBuffer(1, outLength, sr)
  const output = out.getChannelData(0)
  output.set(data.subarray(0, outLength))

  for (let i = 0; i < fadeSamples; i++) {
    const t = i / fadeSamples
    const fadeIn = Math.sin(t * Math.PI * 0.5)
    const fadeOut = Math.cos(t * Math.PI * 0.5)
    output[i] = data[i] * fadeIn + data[outLength + i] * fadeOut
  }

  return out
}

export class RoomEngine {
  private ctx: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private graph: PadGraph | null = null
  private original: AudioBuffer | null = null
  private loop: AudioBuffer | null = null
  private params: PadParams = { ...DEFAULT_PARAMS }
  private startedAt = 0
  private crossfadeTimer: number | null = null
  private playing = false
  private capturing = false

  ensureContext(): AudioContext {
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ctx = new Ctor()
      this.analyser = this.ctx.createAnalyser()
      this.analyser.fftSize = 1024
      this.analyser.smoothingTimeConstant = 0.82
      this.analyser.connect(this.ctx.destination)
    }
    return this.ctx
  }

  getParams(): PadParams {
    return { ...this.params }
  }

  setParams(next: PadParams) {
    const crossfadeChanged = next.crossfade !== this.params.crossfade
    this.params = { ...next }
    const ctx = this.ctx
    const graph = this.graph
    if (ctx && graph) {
      const now = ctx.currentTime
      graph.filter.frequency.setTargetAtTime(cutoffHz(next.filter), now, 0.04)
      graph.driftGain.gain.setTargetAtTime(driftCents(next.drift), now, 0.06)
      graph.master.gain.setTargetAtTime(next.volume, now, 0.05)
      const rate = rateFor(next)
      graph.voices.forEach((voice) => voice.playbackRate.setTargetAtTime(rate, now, 0.05))
    }
    if (crossfadeChanged && this.original && this.ctx) {
      if (this.crossfadeTimer) window.clearTimeout(this.crossfadeTimer)
      this.crossfadeTimer = window.setTimeout(() => {
        if (!this.original || !this.ctx || this.capturing) return
        this.loop = buildLoop(this.ctx, this.original, this.params.crossfade)
        if (this.playing) this.start()
        this.onLoopChange?.()
      }, 180)
    }
  }

  onLoopChange: (() => void) | null = null

  getLoop(): AudioBuffer | null {
    return this.loop
  }

  getLoopDuration(): number {
    return this.loop?.duration ?? 0
  }

  getWaveform(points = 240): Float32Array {
    const data = this.loop?.getChannelData(0)
    if (!data) return new Float32Array(points)
    const peaks = new Float32Array(points)
    const chunk = Math.max(1, Math.floor(data.length / points))
    for (let p = 0; p < points; p++) {
      let max = 0
      const start = p * chunk
      const end = Math.min(data.length, start + chunk)
      for (let i = start; i < end; i++) {
        const v = Math.abs(data[i])
        if (v > max) max = v
      }
      peaks[p] = max
    }
    return peaks
  }

  async capture(onProgress?: (elapsed: number, level: number) => void): Promise<void> {
    if (this.capturing) return
    this.capturing = true
    try {
      const ctx = this.ensureContext()
      await ctx.resume()
      this.stop()

      const raw = await this.captureRaw(ctx, 2, onProgress)
      if (rmsOf(raw.getChannelData(0), 0, raw.length) < 2e-5) {
        throw new Error('NO SIGNAL — only silence came back. Check the mic or load the demo room.')
      }
      this.original = raw
      this.loop = buildLoop(ctx, raw, this.params.crossfade)
      this.start()
      this.onLoopChange?.()
    } finally {
      this.capturing = false
    }
  }

  loadDemo(): void {
    const ctx = this.ensureContext()
    this.stop()
    const sr = ctx.sampleRate
    const seconds = 2
    const buffer = ctx.createBuffer(1, Math.floor(sr * seconds), sr)
    const data = buffer.getChannelData(0)
    let brown = 0
    let previous = 0
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1
      brown = (brown + white * 0.035) * 0.996
      previous = previous * 0.86 + white * 0.14
      const hum = Math.sin((i / sr) * Math.PI * 2 * 60) * 0.012
      const swell = 0.72 + 0.28 * Math.sin((i / sr) * Math.PI * 2 * 0.7)
      data[i] = (brown * 0.72 + previous * 0.22 + hum) * swell
    }
    this.original = buffer
    this.loop = buildLoop(ctx, buffer, this.params.crossfade)
    this.start()
    this.onLoopChange?.()
  }

  private async captureRaw(
    ctx: AudioContext,
    seconds: number,
    onProgress?: (elapsed: number, level: number) => void,
  ): Promise<AudioBuffer> {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new DOMException('Microphone capture is unavailable on this origin.', 'NotSupportedError')
    }
    let stream: MediaStream
    const request = navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        channelCount: 1,
      },
    })
    let promptTimer = 0
    const promptDeadline = new Promise<MediaStream>((_, reject) => {
      promptTimer = window.setTimeout(() => {
        reject(new DOMException('Microphone permission prompt was ignored.', 'NotAllowedError'))
      }, 15000)
    })
    try {
      stream = await Promise.race([request, promptDeadline])
    } catch (error) {
      void request.then((late) => late.getTracks().forEach((track) => track.stop())).catch(() => {})
      throw error
    } finally {
      window.clearTimeout(promptTimer)
    }

    return new Promise((resolve, reject) => {
      const source = ctx.createMediaStreamSource(stream)
      const processor = ctx.createScriptProcessor(2048, 1, 1)
      const sink = ctx.createGain()
      sink.gain.value = 0
      const target = Math.floor(ctx.sampleRate * seconds)
      const chunks: Float32Array[] = []
      let collected = 0
      let finished = false

      const cleanup = () => {
        processor.onaudioprocess = null
        try {
          source.disconnect()
          processor.disconnect()
          sink.disconnect()
        } catch {
          /* noop */
        }
        stream.getTracks().forEach((track) => track.stop())
      }

      const finish = () => {
        if (finished) return
        finished = true
        cleanup()
        const buffer = ctx.createBuffer(1, collected, ctx.sampleRate)
        const data = buffer.getChannelData(0)
        let offset = 0
        for (const chunk of chunks) {
          data.set(chunk, offset)
          offset += chunk.length
        }
        resolve(buffer)
      }

      processor.onaudioprocess = (event) => {
        if (finished) return
        const input = event.inputBuffer.getChannelData(0)
        const remaining = target - collected
        if (remaining <= 0) return
        const take = Math.min(input.length, remaining)
        const copy = new Float32Array(take)
        copy.set(take === input.length ? input : input.subarray(0, take))
        chunks.push(copy)
        collected += take
        if (onProgress) {
          onProgress(Math.min(1, collected / target), rmsOf(copy, 0, copy.length) * 6)
        }
        if (collected >= target) finish()
      }

      source.connect(processor)
      processor.connect(sink)
      sink.connect(ctx.destination)

      window.setTimeout(() => {
        if (!finished) {
          if (collected === 0) {
            finished = true
            cleanup()
            reject(new Error('NO SIGNAL — the microphone sent nothing back.'))
          } else {
            finish()
          }
        }
      }, seconds * 1000 + 1400)
    })
  }

  start(): boolean {
    if (!this.loop || !this.ctx) return false
    this.stop()
    const ctx = this.ctx
    void ctx.resume()
    this.graph = buildPadGraph(ctx, this.loop, this.params, this.analyser!, true)
    this.startedAt = ctx.currentTime + 0.08
    this.playing = true
    return true
  }

  stop() {
    const ctx = this.ctx
    if (this.graph && ctx) {
      const now = ctx.currentTime
      const gain = this.graph.master.gain
      gain.cancelScheduledValues(now)
      gain.setValueAtTime(Math.max(0, gain.value), now)
      gain.linearRampToValueAtTime(0, now + 0.05)
      this.graph.stop(now + 0.065)
    }
    this.graph = null
    this.playing = false
  }

  toggle(): boolean {
    if (this.playing) {
      this.stop()
      return false
    }
    return this.start()
  }

  isPlaying() {
    return this.playing
  }

  getPlayhead(): number {
    const loop = this.loop
    if (!loop || !this.ctx || !this.playing) return 0
    const elapsed = (this.ctx.currentTime - this.startedAt) * rateFor(this.params)
    return Math.max(0, elapsed % loop.duration)
  }

  getLevel(): number {
    if (!this.analyser || !this.playing) return 0
    const data = new Uint8Array(this.analyser.fftSize)
    this.analyser.getByteTimeDomainData(data)
    let sum = 0
    for (let i = 0; i < data.length; i++) {
      const v = (data[i] - 128) / 128
      sum += v * v
    }
    return Math.sqrt(sum / data.length)
  }

  async exportWav(): Promise<Blob> {
    const loop = this.loop
    if (!loop) throw new Error('Nothing captured yet.')
    const sr = loop.sampleRate
    const loopSeconds = loop.duration / rateFor(this.params)
    const cycles = Math.max(1, Math.round(Math.max(8, loopSeconds * 4) / loopSeconds))
    const seconds = Math.min(24, loopSeconds * cycles)
    const frames = Math.ceil(sr * seconds)
    const offline = new OfflineAudioContext(2, frames, sr)
    buildPadGraph(offline, loop, this.params, offline.destination, true, 0, false)

    const rendered = await offline.startRendering()
    const left = rendered.getChannelData(0)
    const right = rendered.getChannelData(1)
    return encodeWav([left, right], rendered.sampleRate || sr)
  }

  dispose() {
    if (this.crossfadeTimer) window.clearTimeout(this.crossfadeTimer)
    this.stop()
    if (this.ctx && this.ctx.state !== 'closed') void this.ctx.close()
    this.ctx = null
    this.analyser = null
  }
}
