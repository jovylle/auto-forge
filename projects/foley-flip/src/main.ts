import './index.css';
import { defaultParams, FoleyEngine, KEYMAP, makeDemoSample, peaksOf, type PadParams } from './audio';

/* Foley Flip UI: sample capture, pads, pad shaping, loop transport, WAV export. */

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const engine = new FoleyEngine();
const PAD_COUNT = 16;
const STORE_KEY = 'foley-flip:v1';

let selected = -1;
let padEls: HTMLButtonElement[] = [];
let peaksCache: number[] = [];

/* ---------- persistence ---------- */

type Saved = { params: PadParams[]; loopLength: number };

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ params: engine.params, loopLength: engine.loopLength } satisfies Saved));
  } catch {
    /* storage full or blocked — not worth surfacing */
  }
}

let saveTimer: number | undefined;
function saveSoon() {
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(save, 250);
}

function restore(): Saved | null {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Saved;
    if (!Array.isArray(parsed.params)) return null;
    return parsed;
  } catch {
    return null;
  }
}

/* ---------- status ---------- */

let statusTimer: number | undefined;
function say(message: string, tone: 'ok' | 'warn' = 'ok') {
  const el = $('status');
  el.textContent = message;
  el.dataset.tone = tone;
  window.clearTimeout(statusTimer);
  statusTimer = window.setTimeout(() => (el.dataset.tone = ''), 4000);
}

/* ---------- waveform ---------- */

const wave = $<HTMLCanvasElement>('wave');
const waveCtx = wave.getContext('2d')!;

function drawWave() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const rect = wave.getBoundingClientRect();
  wave.width = Math.max(1, Math.floor(rect.width * dpr));
  wave.height = Math.max(1, Math.floor(rect.height * dpr));
  waveCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const w = rect.width;
  const h = rect.height;
  waveCtx.clearRect(0, 0, w, h);

  if (!engine.sourceBuffer) return;
  const peaks = peaksCache;
  const mid = h * 0.52;
  const bar = Math.max(1.4, w / peaks.length - 1);

  // pad regions tint behind the wave
  if (engine.pads.length) {
    const total = engine.sourceBuffer.length;
    engine.pads.forEach((pad, i) => {
      const x = (pad.start / total) * w;
      const wide = Math.max(2, ((pad.end - pad.start) / total) * w);
      waveCtx.fillStyle = i === selected ? 'rgba(200,255,61,0.18)' : i % 2 ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.015)';
      waveCtx.fillRect(x, 0, wide, h);
      waveCtx.fillStyle = 'rgba(255,255,255,0.22)';
      waveCtx.fillRect(x, 0, 1, h);
    });
  }

  peaks.forEach((p, i) => {
    const x = (i / peaks.length) * w;
    const amp = Math.max(1, p * h * 0.42);
    waveCtx.fillStyle = p > 0.55 ? 'rgba(200,255,61,0.85)' : 'rgba(255,255,255,0.42)';
    waveCtx.fillRect(x, mid - amp, bar, amp * 2);
  });
}

function refreshWave() {
  if (engine.sourceBuffer) peaksCache = peaksOf(engine.sourceBuffer, 1200);
  drawWave();
}

const waveCursor = $('waveCursor');
const waveZone = $('dropZone');
waveZone.addEventListener('pointermove', (event) => {
  const rect = waveZone.getBoundingClientRect();
  waveCursor.style.left = `${event.clientX - rect.left}px`;
  waveCursor.classList.add('is-on');
});

waveZone.addEventListener('pointerleave', () => waveCursor.classList.remove('is-on'));

wave.addEventListener('click', (event) => {
  if (!engine.sourceBuffer || !engine.pads.length) return;
  const rect = wave.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const frame = (x / rect.width) * engine.sourceBuffer.length;
  const found = engine.pads.findIndex((p) => frame >= p.start && frame < p.end);
  if (found >= 0) selectPad(found, true);
});

/* ---------- pads ---------- */

function buildPads() {
  const grid = $('padGrid');
  grid.innerHTML = '';
  padEls = [];
  for (let i = 0; i < PAD_COUNT; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pad';
    btn.disabled = true;
    btn.setAttribute('aria-label', `Pad ${i + 1}${i < KEYMAP.length ? ` — key ${KEYMAP[i]}` : ''}`);
    btn.innerHTML = `
      <span class="pad-idx mono">${String(i + 1).padStart(2, '0')}</span>
      <span class="pad-key">${(KEYMAP[i] || '').toUpperCase()}</span>
      <svg class="pad-wave" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><polyline points="" /></svg>
      <span class="pad-tags"><em class="pad-rev">REV</em><em class="pad-pitch mono"></em></span>
      <span class="pad-level"><i></i></span>`;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      btn.setPointerCapture?.(e.pointerId);
      if (selected === i) engine.trigger(i);
      else {
        selectPad(i, false);
        engine.trigger(i);
      }
    });
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        engine.trigger(i);
      }
    });
    btn.addEventListener('focus', () => selectPad(i, false));
    grid.appendChild(btn);
    padEls.push(btn);
  }
  layoutPads();
}

function layoutPads() {
  engine.pads.forEach((pad, i) => {
    const btn = padEls[i];
    btn.disabled = false;
    const line = btn.querySelector('polyline')!;
    line.setAttribute('points', padPath(pad.peaks));
  });
  for (let i = engine.pads.length; i < PAD_COUNT; i++) {
    padEls[i].disabled = true;
    padEls[i].querySelector('polyline')!.setAttribute('points', '');
  }
  $('padCount').textContent = String(engine.pads.length).padStart(2, '0');
  paintPadStates();
}

function padPath(peaks: number[]): string {
  return peaks
    .map((p, i) => `${(i / (peaks.length - 1)) * 100},${20 - Math.max(0.6, p * 18)}`)
    .join(' ') +
    ' ' +
    peaks
      .map((p, i) => `${100 - (i / (peaks.length - 1)) * 100},${20 + Math.max(0.6, p * 18)}`)
      .join(' ');
}

function paintPadStates() {
  engine.pads.forEach((_, i) => {
    const prm = engine.params[i];
    const btn = padEls[i];
    btn.classList.toggle('is-selected', i === selected);
    btn.setAttribute('aria-pressed', String(i === selected));
    btn.classList.toggle('is-rev', !!prm.reverse);
    btn.style.setProperty('--level', String(Math.round(prm.volume * 100)));
    const pitch = prm.pitch;
    btn.dataset.pitch = pitch ? `${pitch > 0 ? '+' : ''}${pitch}` : '';
    const tag = btn.querySelector('.pad-pitch');
    if (tag) tag.textContent = btn.dataset.pitch;
  });
}

function flashPad(i: number) {
  const btn = padEls[i];
  if (!btn) return;
  btn.classList.remove('is-hit');
  void btn.offsetWidth;
  btn.classList.add('is-hit');
  window.setTimeout(() => btn.classList.remove('is-hit'), 300);
}

engine.onPad = (i) => flashPad(i);

function selectPad(i: number, audition: boolean) {
  if (i < 0 || i >= engine.pads.length) return;
  selected = i;
  paintPadStates();
  drawWave();
  const body = $('inspectBody');
  const empty = $('inspectEmpty');
  body.hidden = false;
  empty.hidden = true;
  const prm = engine.params[i];
  $('inspectName').textContent = `PAD ${String(i + 1).padStart(2, '0')}`;
  $('inspectTag').textContent = `key ${(KEYMAP[i] || '—').toUpperCase()}`;
  const pitch = $<HTMLInputElement>('pitch');
  const vol = $<HTMLInputElement>('vol');
  pitch.value = String(prm.pitch);
  vol.value = String(Math.round(prm.volume * 100));
  pitch.style.setProperty('--fill', `${((prm.pitch + 24) / 48) * 100}%`);
  vol.style.setProperty('--fill', `${prm.volume * 100}%`);
  $('pitchVal').textContent = `${prm.pitch > 0 ? '+' : ''}${prm.pitch} st`;
  $('volVal').textContent = `${Math.round(prm.volume * 100)}%`;
  $('rev').setAttribute('aria-pressed', String(prm.reverse));
  $('padMiniLine').setAttribute('points', padPath(engine.pads[i].peaks));
  if (audition) engine.trigger(i);
}

/* ---------- capture ---------- */

let micStream: MediaStream | null = null;
let recorder: MediaRecorder | null = null;
let micChunks: BlobPart[] = [];
let micStart = 0;
let micTick: number | undefined;
let micPending = false;

async function decode(data: ArrayBuffer, name: string) {
  try {
    engine.resume();
    const buffer = await engine.ctx.decodeAudioData(data);
    if (buffer.duration > 120) {
      say('sample is over 2 minutes — trim it first', 'warn');
      return;
    }
    engine.setSample(buffer, name);
    applySaved();
    selected = 0;
    $('sampleName').textContent = name;
    $('padCount').textContent = String(engine.pads.length).padStart(2, '0');
    $('waveEmpty').hidden = true;
    $('waveEnd').textContent = `${buffer.duration.toFixed(1)}s`;
    $('chopMeta').textContent = `${engine.pads.length} pads · transient auto-chop · ${buffer.duration.toFixed(2)}s`;
    refreshWave();
    layoutPads();
    save();
    if (!engine.pads.length) {
      $('inspectBody').hidden = true;
      $('inspectEmpty').hidden = false;
      $('inspectEmpty').textContent = 'No transients in that clip — try a louder take.';
      say('no transients found — that clip is too quiet', 'warn');
      return;
    }
    selectPad(0, false);
    say(`${engine.pads.length} pads cut from ${name}`);
  } catch {
    say('could not decode that audio — try WAV, MP3 or M4A', 'warn');
  }
}

function applySaved() {
  const saved = restore();
  if (!saved) return;
  saved.params.forEach((p, i) => {
    if (i >= engine.params.length || !p) return;
    if (typeof p.pitch !== 'number' || typeof p.volume !== 'number') return;
    if (!Number.isFinite(p.pitch) || !Number.isFinite(p.volume)) return;
    engine.setParams(i, { pitch: p.pitch, volume: p.volume, reverse: p.reverse === true });
  });
  if ([2, 4, 8].includes(saved.loopLength)) {
    engine.loopLength = saved.loopLength;
    $<HTMLSelectElement>('loopLen').value = String(saved.loopLength);
  }
}

function loadFile(file: File) {
  if (file.size > 30 * 1024 * 1024) {
    say('that file is over 30 MB — try a shorter clip', 'warn');
    return;
  }
  const name = file.name.replace(/\.[^.]+$/, '').slice(0, 22) || 'upload';
  const reader = new FileReader();
  reader.onload = () => decode(reader.result as ArrayBuffer, name);
  reader.onerror = () => say('could not read that file', 'warn');
  reader.readAsArrayBuffer(file);
}

$<HTMLInputElement>('fileInput').addEventListener('change', (e) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (file) loadFile(file);
  (e.target as HTMLInputElement).value = '';
});

const dropZone = $('dropZone');
dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('is-over');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('is-over'));
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('is-over');
  const file = e.dataTransfer?.files?.[0];
  if (file) loadFile(file);
});

function stopMicUi() {
  $('micBtn').classList.remove('is-recording');
  document.querySelector('.panel-source')?.classList.remove('is-recording');
  $('micLabel').textContent = 'Record mic';
  $('status').setAttribute('aria-live', 'polite');
  window.clearInterval(micTick);
  if (micStream) micStream.getTracks().forEach((t) => t.stop());
  micStream = null;
}

$<HTMLButtonElement>('micBtn').addEventListener('click', async () => {
  if (recorder && recorder.state === 'recording') {
    recorder.stop();
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    say('mic capture needs https or localhost', 'warn');
    return;
  }
  if (micPending || micStream) return;
  micPending = true;
  try {
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    micPending = false;
    const type = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
    recorder = new MediaRecorder(micStream, type ? { mimeType: type } : undefined);
    micChunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size) micChunks.push(e.data);
    };
    recorder.onerror = () => {
      micPending = false;
      stopMicUi();
      say('recording failed — try again', 'warn');
    };
    recorder.onstop = async () => {
      const blob = new Blob(micChunks, { type: recorder?.mimeType || 'audio/webm' });
      stopMicUi();
      if (blob.size < 512) {
        say('too short — hold the note a little longer', 'warn');
        return;
      }
      try {
        await decode(await blob.arrayBuffer(), 'mic-take');
      } catch {
        say('could not decode that take — try again', 'warn');
      }
    };
    micStart = performance.now();
    recorder.start();
    $('micBtn').classList.add('is-recording');
    document.querySelector('.panel-source')?.classList.add('is-recording');
    $('status').setAttribute('aria-live', 'off');
    $('micLabel').textContent = 'Stop & chop';
    say('recording — tap again to stop (max 20s)');
    micTick = window.setInterval(() => {
      const s = (performance.now() - micStart) / 1000;
      $('micLabel').textContent = `Stop \u00b7 ${s.toFixed(1)}s`;
      if (s > 20) recorder?.stop();
    }, 100);
  } catch {
    micPending = false;
    say('mic permission denied — upload a file instead', 'warn');
    stopMicUi();
  }
});

$<HTMLButtonElement>('demoBtn').addEventListener('click', () => {
  engine.resume();
  const buffer = makeDemoSample(engine.ctx);
  engine.setSample(buffer, 'demo-kit');
  applySaved();
  selected = 0;
  $('sampleName').textContent = 'demo-kit';
  $('waveEmpty').hidden = true;
  $('waveEnd').textContent = `${buffer.duration.toFixed(1)}s`;
  $('chopMeta').textContent = `${engine.pads.length} pads · transient auto-chop · ${buffer.duration.toFixed(2)}s`;
  refreshWave();
  layoutPads();
  selectPad(0, false);
  save();
  say('demo kit chopped — start playing');
});



$<HTMLButtonElement>('rechop').addEventListener('click', () => {
  if (!engine.sourceBuffer) {
    say('record or upload a sample first', 'warn');
    return;
  }
  engine.setSample(engine.sourceBuffer, engine.sampleName || 'sample', true);
  engine.params.forEach((_, i) => engine.setParams(i, defaultParams()));
  refreshWave();
  layoutPads();
  selectPad(0, false);
  paintLoop();
  save();
  say(`re-chopped into ${engine.pads.length} pads \u00b7 shapes reset`);
});

/* ---------- inspector ---------- */

function updateSelected(patch: Partial<PadParams>) {
  if (selected < 0) return;
  engine.setParams(selected, patch);
  const prm = engine.params[selected];
  $('pitchVal').textContent = `${prm.pitch > 0 ? '+' : ''}${prm.pitch} st`;
  $('volVal').textContent = `${Math.round(prm.volume * 100)}%`;
  $<HTMLInputElement>('pitch').style.setProperty('--fill', `${((prm.pitch + 24) / 48) * 100}%`);
  $<HTMLInputElement>('vol').style.setProperty('--fill', `${prm.volume * 100}%`);
  $('rev').setAttribute('aria-pressed', String(prm.reverse));
  paintPadStates();
  saveSoon();
}

$<HTMLInputElement>('pitch').addEventListener('input', (e) => updateSelected({ pitch: Number((e.target as HTMLInputElement).value) }));
$<HTMLInputElement>('vol').addEventListener('input', (e) => updateSelected({ volume: Number((e.target as HTMLInputElement).value) / 100 }));
$<HTMLButtonElement>('rev').addEventListener('click', () => {
  if (selected < 0) return;
  updateSelected({ reverse: !engine.params[selected].reverse });
  engine.trigger(selected);
});

/* ---------- loop ---------- */

const loopBar = $('loopBar');
const loopPlay = $<HTMLButtonElement>('loopPlay');

function paintLoop() {
  const rec = $('loopRec');
  rec.classList.toggle('is-recording', engine.loopRecording);
  rec.setAttribute('aria-pressed', String(engine.loopRecording));
  loopPlay.textContent = engine.loopPlaying ? 'Pause' : 'Play';
  loopPlay.setAttribute('aria-pressed', String(engine.loopPlaying));
  const count = engine.loopEvents.length;
  const info = $('loopInfo');
  if (engine.loopRecording) info.textContent = `${engine.loopLength.toFixed(1)}s · recording`;
  else if (engine.loopPlaying) info.textContent = `${engine.loopLength.toFixed(1)}s · looping ${count} hits`;
  else info.textContent = count ? `${engine.loopLength.toFixed(1)}s · ${count} hits` : `${engine.loopLength.toFixed(1)}s · empty`;
  loopBar.parentElement?.classList.toggle('is-live', engine.loopPlaying || engine.loopRecording);
}

engine.onLoopFrame = () => {
  paintLoop();
  const p = engine.loopProgress();
  loopBar.style.transform = `scaleX(${engine.loopPlaying ? Math.max(0.008, p) : 0})`;
};

$<HTMLButtonElement>('loopRec').addEventListener('click', () => {
  engine.resume();
  if (!engine.pads.length) {
    say('chop a sample before recording', 'warn');
    return;
  }
  if (engine.loopRecording) engine.finishLoopRecord();
  else {
    engine.loopEvents = [];
    engine.startLoopRecord();
    say(`recording a ${engine.loopLength}s loop — play the pads`);
  }
  paintLoop();
});

loopPlay.addEventListener('click', () => {
  if (!engine.loopEvents.length) {
    say('no loop yet — hit record and play some pads', 'warn');
    return;
  }
  if (engine.loopPlaying) engine.stopLoop();
  else engine.startLoop();
  paintLoop();
});

$<HTMLButtonElement>('loopClear').addEventListener('click', () => {
  engine.clearLoop();
  paintLoop();
  say('loop cleared');
});

$<HTMLSelectElement>('loopLen').addEventListener('change', (e) => {
  engine.setLoopLength(Number((e.target as HTMLSelectElement).value));
  paintLoop();
  save();
});

$<HTMLButtonElement>('loopExport').addEventListener('click', async () => {
  if (!engine.loopEvents.length) {
    say('record a loop first, then export', 'warn');
    return;
  }
  say('rendering WAV…');
  let blob: Blob | null = null;
  try {
    blob = await engine.renderLoop(2);
  } catch {
    say('export failed — try a shorter loop', 'warn');
    return;
  }
  if (!blob) {
    say('export failed — no audio rendered', 'warn');
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'foley-flip-loop.wav';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 8000);
  say(`WAV exported · ${(blob.size / 1024).toFixed(0)} kB`);
});

/* ---------- keyboard ---------- */

window.addEventListener('keydown', (e) => {
  const target = e.target as HTMLElement;
  if (target.matches('input, select, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
  const i = KEYMAP.indexOf(e.key.toLowerCase());
  if (i >= 0 && i < engine.pads.length) {
    e.preventDefault();
    if (!e.repeat) engine.trigger(i);
    selectPad(i, false);
  }
});

/* ---------- meter ---------- */

let smoothLevel = 0;
function meterLoop() {
  const lvl = engine.level();
  smoothLevel = Math.max(lvl, smoothLevel * 0.86);
  $('vuBar').style.transform = `scaleX(${Math.min(1, smoothLevel * 2.4)})`;
  requestAnimationFrame(meterLoop);
}

/* ---------- boot ---------- */

function boot() {
  buildPads();
  const saved = restore();
  if (saved && [2, 4, 8].includes(saved.loopLength)) {
    engine.loopLength = saved.loopLength;
  }
  engine.setSample(makeDemoSample(engine.ctx), 'demo-kit');
  applySaved();
  selected = 0;
  $('sampleName').textContent = 'demo-kit';
  $('waveEnd').textContent = `${engine.sourceBuffer!.duration.toFixed(1)}s`;
  $('chopMeta').textContent = `${engine.pads.length} pads · transient auto-chop · ${engine.sourceBuffer!.duration.toFixed(2)}s`;
  refreshWave();
  layoutPads();
  selectPad(0, false);
  paintLoop();
  meterLoop();

  const ro = new ResizeObserver(() => drawWave());
  ro.observe(document.getElementById('dropZone')!);
  requestAnimationFrame(() => drawWave());
}

boot();
