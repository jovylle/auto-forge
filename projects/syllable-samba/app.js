/* Syllable Samba — 音節サンバ
   Text → syllable steps → synthesised drum loop → WAV.
   No downloads, no libraries: the sample pack is rendered into
   Float32Array buffers the first time a kit is used. */

const $ = (s) => document.querySelector(s);

const SR = 44100;
const VOICE_KEYS = ['kick', 'snare', 'hat'];
const GLYPH = { kick: '●', snare: '×', hat: '·' };
const PAN = { kick: 0, snare: -0.22, hat: 0.28 };
const PEAK = { kick: 0.95, snare: 0.72, hat: 0.3 };
const MAX_STEPS = 64;
const STORE_KEY = 'syllable-samba.v1';

/* ── kits: numeric recipes for the built-in pack ───────────── */
const KITS = {
  neon: {
    kick:  { dur: 0.55, f0: 168, f1: 47, bend: 16, decay: 6.5, gain: 1, click: 0.55 },
    snare: { dur: 0.34, decay: 17, lp: 0.42, tone: 186, toneDecay: 20, toneGain: 0.9, ring: 0 },
    hat:   { dur: 0.1, decay: 58, lp: 0.72, ring: 0 },
    crush: 0, drive: 1
  },
  tape: {
    kick:  { dur: 0.5, f0: 128, f1: 52, bend: 11, decay: 8, gain: 1, click: 0.28 },
    snare: { dur: 0.31, decay: 14, lp: 0.2, tone: 162, toneDecay: 15, toneGain: 1.1, ring: 0 },
    hat:   { dur: 0.085, decay: 38, lp: 0.5, ring: 0 },
    crush: 42, drive: 1.4
  },
  iron: {
    kick:  { dur: 0.44, f0: 205, f1: 62, bend: 26, decay: 12, gain: 1, click: 0.9 },
    snare: { dur: 0.38, decay: 12, lp: 0.5, tone: 214, toneDecay: 10, toneGain: 0.6, ring: 760, ringGain: 0.3 },
    hat:   { dur: 0.16, decay: 34, lp: 0.8, ring: 1120, ringGain: 0.22 },
    crush: 0, drive: 1.15
  }
};

/* ── sample synthesis ──────────────────────────────────────── */
const rnd = () => Math.random() * 2 - 1;

function renderKick(p) {
  const n = Math.floor(SR * p.dur);
  const out = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = p.f1 + (p.f0 - p.f1) * Math.exp(-t * p.bend);
    ph += (2 * Math.PI * f) / SR;
    let s = Math.sin(ph) * Math.exp(-t * p.decay);
    if (i < 120) s += rnd() * Math.exp(-i / 28) * p.click;
    out[i] = s * p.gain;
  }
  return out;
}

function renderSnare(p) {
  const n = Math.floor(SR * p.dur);
  const out = new Float32Array(n);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const nz = rnd();
    lp += (nz - lp) * p.lp;
    const bright = nz - lp; // one-pole split: highs only
    const env = Math.exp(-t * p.decay);
    let s = bright * env * 1.5;
    s += Math.sin(2 * Math.PI * p.tone * t) * Math.exp(-t * p.toneDecay) * p.toneGain;
    if (p.ring) s += Math.sin(2 * Math.PI * p.ring * t) * Math.exp(-t * 9) * p.ringGain;
    out[i] = s;
  }
  return out;
}

function renderHat(p) {
  const n = Math.floor(SR * p.dur);
  const out = new Float32Array(n);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const nz = rnd();
    lp += (nz - lp) * p.lp;
    let s = (nz - lp) * Math.exp(-t * p.decay) * 1.6;
    if (p.ring) s += Math.sin(2 * Math.PI * p.ring * t) * Math.exp(-t * p.decay * 0.5) * p.ringGain;
    out[i] = s;
  }
  return out;
}

function crush(buf, levels, drive) {
  if (!levels) {
    if (drive && drive !== 1) for (let i = 0; i < buf.length; i++) buf[i] = Math.tanh(buf[i] * drive) / Math.tanh(drive);
    return buf;
  }
  for (let i = 0; i < buf.length; i++) {
    const v = Math.tanh(buf[i] * drive);
    buf[i] = Math.round(v * levels) / levels;
  }
  return buf;
}

function normalize(buf, peak) {
  let m = 0;
  for (let i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i]));
  if (m > 0) {
    const g = peak / m;
    for (let i = 0; i < buf.length; i++) buf[i] *= g;
  }
  return buf;
}

function fadeTail(buf, len = 96) {
  const n = Math.min(len, buf.length);
  for (let i = 0; i < n; i++) buf[buf.length - 1 - i] *= i / n;
  return buf;
}

const kitCache = {};
function buildKit(name) {
  if (kitCache[name]) return kitCache[name];
  const k = KITS[name];
  const make = (fn, p, peak) => fadeTail(normalize(crush(fn(p), k.crush, k.drive), peak));
  const pack = {
    kick: make(renderKick, k.kick, PEAK.kick),
    snare: make(renderSnare, k.snare, PEAK.snare),
    hat: make(renderHat, k.hat, PEAK.hat)
  };
  kitCache[name] = pack;
  return pack;
}

/* ── syllables ─────────────────────────────────────────────── */
const VOWELS = new Set('aeiouy');
function isVowel(ch, i) {
  return VOWELS.has(ch) && !(ch === 'y' && i === 0);
}

/* Heuristic English syllabifier: vowel groups are nuclei, a single
   consonant joins the next onset, clusters leave one in the coda. */
function chunkWord(raw) {
  const w = raw.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return [];
  if (!/[aeiouy]/.test(w)) return [w.toUpperCase()];

  const groups = [];
  for (let i = 0; i < w.length; i++) {
    if (!isVowel(w[i], i)) continue;
    const last = groups[groups.length - 1];
    if (last && last.end === i - 1) last.end = i;
    else groups.push({ start: i, end: i });
  }
  if (!groups.length) return [w.toUpperCase()];

  const out = [];
  let from = 0;
  for (let g = 1; g < groups.length; g++) {
    const prevEnd = groups[g - 1].end;
    const cluster = groups[g].start - prevEnd - 1;
    const cut = prevEnd + 1 + (cluster >= 2 ? 1 : 0);
    out.push(w.slice(from, cut));
    from = cut;
  }
  out.push(w.slice(from));

  // silent final e: "make" → one, but "table" keeps its "le"
  if (out.length > 1) {
    const last = out[out.length - 1];
    if (/^[^aeiouy]+e[sd]?$/.test(last) && !/le$/.test(w)) {
      out.pop();
      out[out.length - 1] += last;
    }
  }
  return out.map((s) => s.toUpperCase());
}

const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]/u;

function analyze(text) {
  const tokens = text.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]+|[A-Za-z]+(?:'[A-Za-z]+)?|[0-9]+/gu) || [];
  const sylls = [];
  let words = 0;
  for (const tok of tokens) {
    words++;
    if (/^[0-9]+$/.test(tok)) {
      sylls.push(tok); // a number gets one hit
    } else if (CJK.test(tok)) {
      for (const ch of tok) sylls.push(ch); // one beat per kana/kanji
    } else {
      for (const part of chunkWord(tok)) sylls.push(part);
    }
  }
  return { sylls, words };
}

const defaultVoice = (i) => (i % 4 === 0 ? 'kick' : i % 4 === 2 ? 'snare' : 'hat');

/* ── DOM ───────────────────────────────────────────────────── */
const textEl = $('#text');
const padsEl = $('#pads');
const playBtn = $('#play');
const playTxt = $('#play-txt');
const playIco = playBtn.querySelector('.ico');
const loopBtn = $('#loop');
const wavBtn = $('#wav');
const wavTxt = $('#wav-txt');
const tempoEl = $('#tempo');
const swingEl = $('#swing');
const tempoV = $('#tempo-v');
const swingV = $('#swing-v');
const kitV = $('#kit-v');
const kitTag = $('#kit-tag');
const kitsEl = $('#kits');
const countSyl = $('#count-syl');
const countWord = $('#count-word');
const countLoop = $('#count-loop');
const stepNow = $('#step-now');
const stepTotal = $('#step-total');
const canvas = $('#scope');
const statusEl = $('#status');

/* ── state ─────────────────────────────────────────────────── */
let pattern = [];
let bpm = 112;
let swing = 18;
let kit = 'neon';
let loopOn = true;
let padEls = [];

/* ── persistence ───────────────────────────────────────────── */
function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ text: textEl.value, bpm, swing, kit, loop: loopOn }));
  } catch (e) { /* file:// with blocked storage — ignore */ }
}
function loadSaved() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
}

/* ── audio graph ───────────────────────────────────────────── */
let ctx = null;
let master = null;
let analyser = null;
let panners = {};
const abCache = {};
const activeSources = [];

function initAudio() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.knee.value = 24;
  comp.ratio.value = 5;
  comp.attack.value = 0.003;
  comp.release.value = 0.18;

  master = ctx.createGain();
  master.gain.value = 0.9;
  analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  analyser.smoothingTimeConstant = 0.72;

  master.connect(comp);
  comp.connect(analyser);
  analyser.connect(ctx.destination);

  for (const v of VOICE_KEYS) {
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
    if ('pan' in pan) pan.pan.value = PAN[v];
    pan.connect(master);
    panners[v] = pan;
  }
  return ctx;
}

function toAudioBuffer(f32) {
  const b = ctx.createBuffer(1, f32.length, SR);
  b.getChannelData(0).set(f32);
  return b;
}

function ensureKitBuffers() {
  if (!ctx || abCache[kit]) return;
  const pack = buildKit(kit);
  abCache[kit] = {};
  for (const v of VOICE_KEYS) abCache[kit][v] = toAudioBuffer(pack[v]);
}

function trigger(voice, when) {
  if (!ctx) return;
  ensureKitBuffers();
  const buf = abCache[kit] && abCache[kit][voice];
  if (!buf) return;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(panners[voice]);
  src.start(Math.max(when, ctx.currentTime));
  activeSources.push(src);
  src.onended = () => {
    const i = activeSources.indexOf(src);
    if (i >= 0) activeSources.splice(i, 1);
  };
}

function silence() {
  if (!ctx) return;
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(master.gain.value, t);
  master.gain.linearRampToValueAtTime(0.0001, t + 0.05);
  const srcs = activeSources.slice();
  activeSources.length = 0;
  setTimeout(() => {
    for (const s of srcs) { try { s.stop(); } catch (e) { /* already stopped */ } }
  }, 80);
}

/* ── sequencer ─────────────────────────────────────────────── */
const LOOKAHEAD = 0.12;
const TICK_MS = 25;
let playing = false;
let timer = null;
let stopTimer = null;
let nextTime = 0;
let step = 0;
let queue = [];
let raf = null;

const stepDur = () => 60 / bpm / 2; // one eighth note per syllable

function scheduler() {
  if (!pattern.length || !ctx) return;
  const st = stepDur();
  while (nextTime < ctx.currentTime + LOOKAHEAD) {
    if (!pattern.length) return;
    const i = step % pattern.length;
    const off = (i % 2 ? (swing / 100) * 0.5 : 0) * st;
    trigger(pattern[i].voice, nextTime + off);
    queue.push({ t: nextTime + off, i });
    nextTime += st;
    step++;
    if (!loopOn && step > 0 && step % pattern.length === 0) {
      // let the final hit (and its swing offset) ring before stopping
      stopTimer = setTimeout(stop, Math.max(0, (nextTime + 0.22 - ctx.currentTime) * 1000));
      return;
    }
  }
}

function start() {
  if (!pattern.length || playing) return;
  if (!initAudio()) return;
  if (ctx.state === 'suspended') ctx.resume(); // unlocked by the click that called us

  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setValueAtTime(0.9, ctx.currentTime);

  ensureKitBuffers();
  clearTimeout(stopTimer);
  stopTimer = null;
  clearInterval(timer);
  queue = [];
  step = 0;
  nextTime = ctx.currentTime + 0.08;
  playing = true;

  playBtn.classList.add('is-playing');
  playBtn.setAttribute('aria-pressed', 'true');
  playTxt.textContent = 'STOP';
  playIco.textContent = '■';
  document.body.classList.add('is-playing');
  statusEl.textContent = 'Playing loop';

  timer = setInterval(scheduler, TICK_MS);
  scheduler();
  if (!raf) raf = requestAnimationFrame(frame);
}

function stop() {
  clearInterval(timer);
  timer = null;
  clearTimeout(stopTimer);
  stopTimer = null;
  if (!playing) return;

  playing = false;
  queue = [];
  step = 0;
  silence();

  playBtn.classList.remove('is-playing');
  playBtn.setAttribute('aria-pressed', 'false');
  playTxt.textContent = 'PLAY';
  playIco.textContent = '▶';
  document.body.classList.remove('is-playing');
  stepNow.textContent = '--';
  statusEl.textContent = 'Stopped';

  if (raf) { cancelAnimationFrame(raf); raf = null; drawScope(); }
  // one more draw once the analyser has decayed, so the scope doesn't freeze mid-hit
  setTimeout(() => { if (!playing) drawScope(); }, 650);
}

function flashPad(i) {
  const el = padEls[i];
  if (!el) return;
  el.classList.remove('is-hit');
  void el.offsetWidth;
  el.classList.add('is-hit');
}

function frame() {
  if (!playing) { raf = null; return; }
  if (ctx) {
    const now = ctx.currentTime;
    while (queue.length && queue[0].t <= now) {
      const ev = queue.shift();
      flashPad(ev.i);
      stepNow.textContent = String(ev.i + 1).padStart(2, '0');
    }
  }
  drawScope();
  raf = requestAnimationFrame(frame);
}

/* ── scope drawing ─────────────────────────────────────────── */
let scopeW = 0;
let scopeH = 0;
let dpr = 1;
let freqData = null;

function sizeScope() {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  scopeW = Math.max(1, Math.round(rect.width));
  scopeH = Math.max(1, Math.round(rect.height));
  canvas.width = Math.round(scopeW * dpr);
  canvas.height = Math.round(scopeH * dpr);
  drawScope();
}

function drawScope() {
  if (!canvas || !scopeW) return;
  const g = canvas.getContext('2d');
  if (!g) return;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, scopeW, scopeH);

  const bins = Math.max(24, Math.min(72, Math.floor(scopeW / 9)));
  const bw = scopeW / bins;
  let data = null;
  if (analyser) {
    if (!freqData || freqData.length !== analyser.frequencyBinCount) {
      freqData = new Uint8Array(analyser.frequencyBinCount);
    }
    analyser.getByteFrequencyData(freqData);
    data = freqData;
  }

  // idle grid: eight tick marks along the baseline
  g.fillStyle = 'rgba(239,233,223,.18)';
  for (let i = 0; i <= 8; i++) {
    const x = Math.min(scopeW - 1, Math.round((i / 8) * scopeW));
    g.fillRect(x, scopeH - 7, 1, 6);
  }

  for (let i = 0; i < bins; i++) {
    let v = 0;
    if (data) {
      const idx = Math.floor(Math.pow(i / bins, 1.55) * data.length * 0.62);
      v = data[idx] / 255;
    }
    const h = Math.max(1.5, v * (scopeH - 12) * 0.94);
    const x = i * bw + bw * 0.16;
    const w = Math.max(1, bw * 0.68);
    g.fillStyle = i % 6 === 0 ? 'rgba(43,232,208,.95)' : 'rgba(43,232,208,.55)';
    g.fillRect(x, scopeH - h, w, h);
    if (h > 4) {
      g.fillStyle = 'rgba(242,179,46,.9)';
      g.fillRect(x, scopeH - h - 2, w, 2);
    }
  }
  g.fillStyle = 'rgba(239,233,223,.16)';
  g.fillRect(0, scopeH - 1, scopeW, 1);
}

/* ── pads ──────────────────────────────────────────────────── */
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function renderPads() {
  if (!pattern.length) {
    padsEl.innerHTML = '<p class="pads-empty">EMPTY PATTERN — 言葉を入力 / TYPE SOMETHING</p>';
    padEls = [];
    return;
  }
  padsEl.innerHTML = pattern
    .map((p, i) => {
      const label = `Syllable ${esc(p.text)}, ${p.voice}. Click to change voice.`;
      return `<button type="button" class="pad" data-i="${i}" data-voice="${p.voice}" aria-label="${label}">
        <span class="idx">${String(i + 1).padStart(2, '0')}</span>
        <span class="syl${p.text.length > 5 ? ' long' : ''}">${esc(p.text)}</span>
        <span class="vox">${GLYPH[p.voice]}</span>
      </button>`;
    })
    .join('');
  padEls = Array.from(padsEl.querySelectorAll('.pad'));
}

function applyPattern() {
  const { sylls, words } = analyze(textEl.value);
  const prev = pattern;
  pattern = sylls.slice(0, MAX_STEPS).map((text, i) => ({
    text,
    voice: prev[i] && prev[i].text === text ? prev[i].voice : defaultVoice(i)
  }));

  renderPads();
  updateMeta(words);
  if (playing && !pattern.length) stop();
}

function updateMeta(words) {
  const dur = pattern.length * stepDur();
  countSyl.textContent = pattern.length;
  countWord.textContent = words ?? countWord.textContent;
  countLoop.textContent = dur.toFixed(2);
  stepTotal.textContent = String(pattern.length).padStart(2, '0');
  const empty = !pattern.length;
  playBtn.disabled = empty;
  wavBtn.disabled = empty;
  if (empty && playing) stop();
}

/* ── export ────────────────────────────────────────────────── */
function encodeWav(L, R, gain) {
  const n = L.length;
  const buf = new ArrayBuffer(44 + n * 4);
  const v = new DataView(buf);
  const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF');
  v.setUint32(4, 36 + n * 4, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 2, true); // stereo
  v.setUint32(24, SR, true);
  v.setUint32(28, SR * 4, true);
  v.setUint16(32, 4, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, n * 4, true);
  let o = 44;
  for (let i = 0; i < n; i++) {
    const a = Math.max(-1, Math.min(1, L[i] * gain)) * 32767;
    const b = Math.max(-1, Math.min(1, R[i] * gain)) * 32767;
    v.setInt16(o, a, true); o += 2;
    v.setInt16(o, b, true); o += 2;
  }
  return new Blob([buf], { type: 'audio/wav' });
}

function exportWav() {
  if (!pattern.length) return;
  const pack = buildKit(kit);
  const st = stepDur();
  const steps = pattern.length;
  const loops = 2;
  const frames = Math.ceil((steps * loops * st + 0.8) * SR);
  const L = new Float32Array(frames);
  const R = new Float32Array(frames);

  for (let pass = 0; pass < loops; pass++) {
    for (let s = 0; s < steps; s++) {
      const idx = pass * steps + s;
      const off = (s % 2 ? (swing / 100) * 0.5 : 0) * st;
      const start = Math.round((idx * st + off) * SR);
      const src = pack[pattern[s].voice];
      const pan = PAN[pattern[s].voice];
      const ang = ((pan + 1) * Math.PI) / 4;
      const gl = Math.cos(ang);
      const gr = Math.sin(ang);
      const n = Math.min(src.length, frames - start);
      for (let k = 0; k < n; k++) {
        L[start + k] += src[k] * gl;
        R[start + k] += src[k] * gr;
      }
    }
  }

  let peak = 0;
  for (let i = 0; i < frames; i++) {
    const a = Math.abs(L[i]);
    const b = Math.abs(R[i]);
    if (a > peak) peak = a;
    if (b > peak) peak = b;
  }
  const blob = encodeWav(L, R, peak > 0.94 ? 0.94 / peak : 1);

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `syllable-samba-${bpm}bpm-${kit}.wav`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);

  wavBtn.classList.add('is-done');
  wavTxt.textContent = 'SAVED';
  statusEl.textContent = 'WAV exported: two loops';
  setTimeout(() => {
    wavBtn.classList.remove('is-done');
    wavTxt.textContent = 'WAV';
  }, 1500);
}

/* ── wiring ────────────────────────────────────────────────── */
playBtn.addEventListener('click', () => (playing ? stop() : start()));

loopBtn.addEventListener('click', () => {
  loopOn = !loopOn;
  loopBtn.classList.toggle('is-on', loopOn);
  loopBtn.setAttribute('aria-pressed', String(loopOn));
  save();
});

wavBtn.addEventListener('click', exportWav);

padsEl.addEventListener('click', (e) => {
  const el = e.target.closest('.pad');
  if (!el) return;
  const i = Number(el.dataset.i);
  const cell = pattern[i];
  if (!cell) return;
  const next = VOICE_KEYS[(VOICE_KEYS.indexOf(cell.voice) + 1) % VOICE_KEYS.length];
  cell.voice = next;
  el.dataset.voice = next;
  el.querySelector('.vox').textContent = GLYPH[next];
  el.setAttribute('aria-label', `Syllable ${cell.text}, ${next}. Click to change voice.`);

  if (initAudio()) {
    if (ctx.state === 'suspended') ctx.resume();
    ensureKitBuffers();
    trigger(next, ctx.currentTime + 0.01);
  }
  save();
});

tempoEl.addEventListener('input', () => {
  bpm = Number(tempoEl.value);
  tempoV.textContent = bpm;
  updateMeta();
  save();
});

swingEl.addEventListener('input', () => {
  swing = Number(swingEl.value);
  swingV.textContent = swing;
  save();
});

kitsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.kit');
  if (!btn) return;
  kit = btn.dataset.kit;
  for (const b of kitsEl.children) b.classList.toggle('is-on', b === btn);
  kitV.textContent = kit.toUpperCase();
  kitTag.textContent = `${kit.toUpperCase()} / 44.1k`;
  if (initAudio()) {
    if (ctx.state === 'suspended') ctx.resume();
    ensureKitBuffers();
    trigger('kick', ctx.currentTime + 0.01);
    trigger('hat', ctx.currentTime + 0.17);
  }
  save();
});

textEl.addEventListener('input', () => {
  applyPattern();
  clearTimeout(save._t);
  save._t = setTimeout(save, 250);
});

document.addEventListener('keydown', (e) => {
  if (e.code !== 'Space' || e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target;
  if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.isContentEditable)) return;
  e.preventDefault();
  playing ? stop() : start();
});

let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(sizeScope, 120);
});

/* ── boot ──────────────────────────────────────────────────── */
(function boot() {
  const saved = loadSaved();
  if (typeof saved.text === 'string') textEl.value = saved.text;
  bpm = Math.min(180, Math.max(56, Number(saved.bpm) || 112));
  swing = saved.swing == null ? 18 : Math.min(66, Math.max(0, Number(saved.swing) || 0));
  kit = KITS[saved.kit] ? saved.kit : 'neon';
  loopOn = saved.loop !== false;

  tempoEl.value = bpm;
  swingEl.value = swing;
  tempoV.textContent = bpm;
  swingV.textContent = swing;
  kitV.textContent = kit.toUpperCase();
  kitTag.textContent = `${kit.toUpperCase()} / 44.1k`;
  loopBtn.classList.toggle('is-on', loopOn);
  loopBtn.setAttribute('aria-pressed', String(loopOn));
  for (const b of kitsEl.children) b.classList.toggle('is-on', b.dataset.kit === kit);

  applyPattern();
  sizeScope();
  document.body.classList.add('is-ready');
})();
