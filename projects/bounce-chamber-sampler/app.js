// Bounce Chamber Sampler — 跳ね箱
// Physics collisions inside a resonant chamber become a looping, pitched groove.

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const LOOP = 4;            // seconds per loop
const ROOT = 196;          // G3
const MAX_BALLS = 14;
const VOICE_CAP = 22;
const STEP = 1 / 120;
const PALETTE = ['#c23b28', '#1c1b18', '#3f5b73', '#5d6f56', '#a8863f'];

const SCALES = {
  hirajoshi: { semis: [0, 2, 3, 7, 8], range: 'G3 – G5' },
  insen: { semis: [0, 1, 5, 7, 10], range: 'G3 – G5' },
  yo: { semis: [0, 2, 5, 7, 9], range: 'G3 – G5' },
};
const SEED_WORDS = ['kaze', 'tsuki', 'hoshi', 'mizu', 'hana', 'yuki', 'sora', 'nami', 'kumo', 'ishi', 'matsu', 'take', 'ume', 'akari', 'hibiki', 'kage'];

const makeFreqs = (key) => {
  const out = [];
  for (let oct = 0; oct < 2; oct++) for (const s of SCALES[key].semis) out.push(ROOT * 2 ** ((s + 12 * oct) / 12));
  out.push(ROOT * 4);
  return out;
};

/* ---------- seeded randomness ---------- */
function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function randomSeed() {
  const w = SEED_WORDS[Math.floor(Math.random() * SEED_WORDS.length)];
  return `${w}-${String(Math.floor(Math.random() * 90) + 10)}`;
}

/* ---------- dom ---------- */
const chamberWrap = $('chamberWrap');
const canvas = $('chamber');
const ctx = canvas.getContext('2d');
const ticksEl = $('ticks');
const timelineEl = $('timeline');
const playhead = $('playhead');
const recProgress = $('recProgress');
const seedLabel = document.querySelector('.seed-label');
const seedEl = $('seedName');
const btnShare = $('btnShare');
const shareRow = $('shareRow');
const shareUrl = $('shareUrl');
const btnSeed = $('btnSeed');
const btnRecord = $('btnRecord');
const btnLoop = $('btnLoop');
const btnDrop = $('btnDrop');
const recLabel = $('recLabel');
const loopLabel = $('loopLabel');
const statusEl = $('status');
const hudBalls = $('hudBalls');
const hudNotes = $('hudNotes');
const gravityEl = $('gravity');
const bounceEl = $('bounce');
const gravityOut = $('gravityOut');
const bounceOut = $('bounceOut');
const scaleChips = [...document.querySelectorAll('.chip')];
const noteStrip = $('noteStrip');
const scaleInfo = $('scaleInfo');

/* ---------- state ---------- */
let W = 0, H = 0, dpr = 1;
let seed = '';
let rng = Math.random;
let gravity = 1;
let bounce = 0.82;
let scaleKey = 'hirajoshi';
let freqs = makeFreqs(scaleKey);

let balls = [];
let effects = [];
let dropQueue = [];
let queueIdx = 0;
let queueT0 = null;
let simT = 0;
let started = false;

let recording = false;
let recStart = 0;
let events = [];
let loopOn = false;
let loopStartAudio = 0;
let nextIdx = 0;
let loopTimer = 0;

let noteEls = [];
let litTimers = [];
let lastBalls = -1;
let lastFrame = performance.now();
let acc = 0;
let statusTimer = 0;

function setStatus(text) {
  statusEl.textContent = text;
  statusEl.classList.add('say');
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => statusEl.classList.remove('say'), 900);
}

/* ---------- audio ---------- */
let ac = null, master = null, send = null;
const voices = [];

function ensureAudio() {
  if (ac) {
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = new AC();
  master = ac.createGain();
  master.gain.value = 0.6;
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.knee.value = 18;
  comp.ratio.value = 5;
  comp.attack.value = 0.004;
  comp.release.value = 0.22;
  master.connect(comp);
  comp.connect(ac.destination);

  // resonant chamber: short, filtered feedback delay
  const delay = ac.createDelay(1);
  delay.delayTime.value = 0.137;
  const fb = ac.createGain();
  fb.gain.value = 0.3;
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 2200;
  lp.Q.value = 0.6;
  delay.connect(lp);
  lp.connect(fb);
  fb.connect(delay);
  lp.connect(master);
  send = ac.createGain();
  send.gain.value = 0.3;
  send.connect(delay);
  if (ac.state === 'suspended') ac.resume().catch(() => {});
}

function playNote(freq, vel, when) {
  if (!ac) return;
  const now = ac.currentTime;
  for (let i = voices.length - 1; i >= 0; i--) if (voices[i] <= now) voices.splice(i, 1);
  if (voices.length >= VOICE_CAP) return;
  const t = Math.max(when ?? 0, now + 0.001);
  // plucked koto/marimba hybrid, synthesized on the spot
  const dur = clamp(1.5 * Math.pow(200 / freq, 0.38), 0.42, 1.7);
  voices.push(t + dur + 0.06);

  const out = ac.createGain();
  out.gain.setValueAtTime(0.0001, t);
  out.gain.exponentialRampToValueAtTime(0.08 + vel * 0.3, t + 0.008);
  out.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  const filt = ac.createBiquadFilter();
  filt.type = 'lowpass';
  filt.Q.value = 1.1;
  filt.frequency.setValueAtTime(Math.min(9000, 700 + vel * 5200), t);
  filt.frequency.exponentialRampToValueAtTime(340, t + dur * 0.85);
  filt.connect(out);
  out.connect(master);
  out.connect(send);

  const partial = (type, mult, level, decay) => {
    const o = ac.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq * mult, t);
    const g = ac.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur * decay);
    o.connect(g);
    g.connect(filt);
    o.start(t);
    o.stop(t + dur + 0.06);
    return o;
  };
  const o1 = partial('triangle', 1, 1, 1);
  partial('sine', 2.003, 0.55, 0.24);
  partial('sine', 3.01, 0.2, 0.11);
  partial('sine', 0.5, 0.22, 0.7);
  o1.onended = () => {
    try { out.disconnect(); } catch (e) { /* already gone */ }
  };
}

/* ---------- note strip visuals ---------- */
function buildNoteStrip() {
  noteStrip.textContent = '';
  litTimers = [];
  noteEls = freqs.map((_, i) => {
    const el = document.createElement('i');
    el.style.height = `${Math.round(26 + 70 * (i / (freqs.length - 1)))}%`;
    noteStrip.appendChild(el);
    return el;
  });
  scaleInfo.textContent = `${freqs.length} tuned notes · ${SCALES[scaleKey].range}`;
}

function lightNote(idx) {
  const el = noteEls[idx];
  if (!el) return;
  el.classList.add('lit');
  clearTimeout(litTimers[idx]);
  litTimers[idx] = setTimeout(() => el.classList.remove('lit'), 200);
}

/* ---------- balls & physics ---------- */
function addBall(x, y, opts = {}) {
  const r = opts.r ?? 10 + rng() * 7;
  let oldest = null;
  let live = 0;
  for (const b of balls) {
    if (b.dead) continue;
    live++;
    if (!oldest) oldest = b;
  }
  if (live >= MAX_BALLS && oldest) oldest.dead = true;
  balls.push({
    x: clamp(x, r, W - r),
    y: clamp(y, r, H - r),
    vx: opts.vx ?? (rng() * 2 - 1) * 160,
    vy: opts.vy ?? 0,
    r,
    color: opts.color ?? PALETTE[Math.floor(rng() * PALETTE.length)],
    pitch: opts.pitch ?? Math.floor(rng() * freqs.length),
    pop: 1,
    age: 0,
    rest: 0,
    lastHit: 0,
    dead: false,
    fade: 1,
  });
}

function onHit(b, vn, pos, axis) {
  if (vn < 85) return;
  const nowMs = performance.now();
  if (nowMs - b.lastHit < 50) return;
  b.lastHit = nowMs;
  const len = freqs.length;
  const span = axis === 'x' ? H : W;
  const base = Math.min(len - 1, Math.floor(clamp(pos / span, 0, 0.9999) * len));
  const idx = (base + b.pitch) % len;
  const freq = freqs[idx];
  const vel = clamp(vn / 950, 0.1, 1);
  b.pop = 1;
  if (effects.length < 48) effects.push({ x: b.x, y: b.y, r: b.r, age: 0, dur: 0.55, color: b.color });
  playNote(freq, vel);
  lightNote(idx);

  if (recording && ac) {
    const t = ac.currentTime - recStart;
    if (t >= 0 && t < LOOP) {
      const ev = { t, idx, freq, vel, color: b.color, x: b.x, y: b.y };
      events.push(ev);
      addTickEl(ev);
      updateHud();
    }
  }
}

function physicsStep(dt) {
  const g = gravity * 2 * Math.max(H, 240);
  for (const b of balls) {
    if (b.dead) { b.fade -= dt * 3.2; continue; }
    b.vy += g * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;

    if (b.x - b.r < 0) {
      b.x = b.r;
      if (b.vx < 0) { const vn = -b.vx; b.vx = vn * bounce; onHit(b, vn, b.y, 'x'); }
    } else if (b.x + b.r > W) {
      b.x = W - b.r;
      if (b.vx > 0) { const vn = b.vx; b.vx = -vn * bounce; onHit(b, vn, b.y, 'x'); }
    }

    if (b.y - b.r < 0) {
      b.y = b.r;
      if (b.vy < 0) { const vn = -b.vy; b.vy = vn * bounce; onHit(b, vn, b.x, 'y'); }
    } else if (b.y + b.r > H) {
      b.y = H - b.r;
      if (b.vy > 0) {
        const vn = b.vy;
        b.vy = -vn * bounce;
        b.vx *= 0.992;
        onHit(b, vn, b.x, 'y');
        if (Math.abs(b.vy) < 26 && Math.abs(b.vx) < 26) { b.vy = 0; b.vx *= 0.9; }
      }
      if (b.vy === 0 && Math.abs(b.vx) < 12) {
        b.rest += dt;
        if (b.rest > 1.6) b.dead = true;
      } else {
        b.rest = 0;
      }
    }
    b.age += dt;
    if (b.age > 26) b.dead = true;
  }
  balls = balls.filter((b) => !b.dead || b.fade > 0);
}

/* ---------- seeded drops ---------- */
function buildSeedQueue() {
  const q = [];
  const n = 7 + Math.floor(rng() * 2);
  for (let i = 0; i < n; i++) {
    q.push({
      t: 0.1 + i * 0.68 + rng() * 0.06,
      fx: 0.14 + rng() * 0.72,
      vx: (rng() * 2 - 1) * 230,
      r: 10 + rng() * 7,
      pitch: Math.floor(rng() * freqs.length),
      color: PALETTE[Math.floor(rng() * PALETTE.length)],
    });
  }
  dropQueue = q;
  queueIdx = 0;
  queueT0 = started ? simT + 0.15 : null;
}

function applySeed(name) {
  seed = name;
  seedEl.textContent = name;
  rng = mulberry32(hashSeed(seed));
  if (recording) stopRecording(false);
  if (loopOn) stopLoop();
  events = [];
  renderTicks();
  balls = [];
  effects = [];
  queueT0 = null;
  shareRow.hidden = true;
  buildSeedQueue();
}

/* ---------- transport: record / loop ---------- */
function addTickEl(ev) {
  const el = document.createElement('div');
  el.className = 'tick';
  el.style.left = `${clamp(ev.t / LOOP, 0, 1) * 100}%`;
  el.style.height = `${Math.round(22 + ev.vel * 74)}%`;
  el.style.background = ev.color;
  ticksEl.appendChild(el);
}

function renderTicks() {
  ticksEl.textContent = '';
  for (const ev of events) addTickEl(ev);
  updateHud();
}

function updateHud() {
  hudNotes.textContent = `${events.length} ${events.length === 1 ? 'note' : 'notes'}`;
}

function startRecording() {
  wake();
  if (loopOn) stopLoop();
  if (!ac) { setStatus('Audio is unavailable in this browser'); return; }
  recording = true;
  recStart = ac.currentTime;
  events = [];
  renderTicks();
  btnRecord.classList.add('rec');
  btnRecord.setAttribute('aria-pressed', 'true');
  recLabel.textContent = 'Stop';
  timelineEl.classList.add('recording');
  recProgress.style.width = '0%';
  setStatus('Recording — collisions become notes');
}

function stopRecording(auto) {
  if (!recording) return;
  recording = false;
  events = events.filter((e) => e.t < LOOP).sort((a, b) => a.t - b.t);
  renderTicks();
  btnRecord.classList.remove('rec');
  btnRecord.setAttribute('aria-pressed', 'false');
  recLabel.textContent = 'Record';
  timelineEl.classList.remove('recording');
  recProgress.style.width = '0%';
  if (!events.length) {
    setStatus('No collisions caught — drop a ball while recording');
    return;
  }
  if (auto) startLoop();
  else setStatus('Pattern held — press Loop to play it');
}

function startLoop() {
  if (!events.length) {
    setStatus('Nothing recorded yet — hit Record, then drop a ball');
    return;
  }
  ensureAudio();
  if (!ac) return;
  loopOn = true;
  loopStartAudio = ac.currentTime + 0.06;
  nextIdx = 0;
  scheduleLoop();
  clearInterval(loopTimer);
  loopTimer = setInterval(scheduleLoop, 25);
  btnLoop.setAttribute('aria-pressed', 'true');
  loopLabel.textContent = 'Looping';
  timelineEl.classList.add('playing');
  setStatus(`Looping — ${events.length} collisions, ${LOOP}-count cycle`);
}

function stopLoop() {
  loopOn = false;
  clearInterval(loopTimer);
  loopTimer = 0;
  btnLoop.setAttribute('aria-pressed', 'false');
  loopLabel.textContent = 'Loop';
  timelineEl.classList.remove('playing');
  playhead.style.left = '0%';
  setStatus(events.length ? 'Loop stopped' : 'Tap the chamber to begin');
}

function scheduleLoop() {
  if (!loopOn || !ac) return;
  const now = ac.currentTime;
  // after a long stall (hidden tab), re-enter cleanly on the next bar
  if (loopStartAudio + LOOP < now - 0.25) {
    loopStartAudio = now + 0.06;
    nextIdx = 0;
  }
  const horizon = now + 0.12;
  let guard = 0;
  while (guard++ < 64) {
    if (nextIdx >= events.length) {
      nextIdx = 0;
      loopStartAudio += LOOP;
    }
    const ev = events[nextIdx];
    const when = loopStartAudio + ev.t;
    if (when > horizon) break;
    if (when >= now - 0.03) {
      playNote(ev.freq, ev.vel, when);
      effects.push({ x: ev.x, y: ev.y, r: 9, age: -(when - now), dur: 0.5, color: ev.color });
      setTimeout(() => lightNote(ev.idx), Math.max(0, (when - now) * 1000));
    }
    nextIdx++;
  }
}

/* ---------- wake / interactions ---------- */
function wake() {
  ensureAudio();
  if (!started) {
    started = true;
    if (queueT0 == null) queueT0 = simT + 0.2;
    chamberWrap.classList.add('live');
    setStatus('Chamber live — drop balls, then record');
  }
}

function localPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

let dragLast = 0;
function dropAt(e) {
  const p = localPoint(e);
  addBall(p.x, p.y, { vx: (rng() * 2 - 1) * 180, vy: 0 });
}

canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  wake();
  dropAt(e);
  dragLast = performance.now();
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* not critical */ }
  e.preventDefault();
});
canvas.addEventListener('pointermove', (e) => {
  if (e.buttons === 0) return;
  const now = performance.now();
  if (now - dragLast < 230) return;
  dragLast = now;
  dropAt(e);
});

btnDrop.addEventListener('click', () => {
  wake();
  addBall(W * (0.2 + rng() * 0.6), 28 + rng() * 26, { vx: (rng() * 2 - 1) * 170, vy: 0 });
});

btnRecord.addEventListener('click', () => {
  if (recording) stopRecording(false);
  else startRecording();
});

btnLoop.addEventListener('click', () => {
  if (loopOn) stopLoop();
  else {
    if (recording) stopRecording(false);
    startLoop();
  }
});

btnSeed.addEventListener('click', () => {
  let s = randomSeed();
  if (s === seed) s = randomSeed();
  applySeed(s);
  seedLabel.classList.remove('flash');
  void seedLabel.offsetWidth;
  seedLabel.classList.add('flash');
  if (started) {
    ensureAudio();
    setStatus('New seed — balls incoming');
  } else {
    setStatus('New seed — tap the chamber to drop in');
  }
});

btnShare.addEventListener('click', async () => {
  const q = new URLSearchParams({ seed, g: gravity.toFixed(2), b: bounce.toFixed(2), sc: scaleKey });
  const base = location.href.split('#')[0].split('?')[0];
  const url = `${base}?${q.toString()}`;
  let ok = false;
  try {
    await navigator.clipboard.writeText(url);
    ok = true;
  } catch (err) { /* fall through to legacy copy */ }
  if (!ok) {
    const ta = document.createElement('textarea');
    ta.value = url;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    ta.remove();
  }
  btnShare.textContent = ok ? 'Copied ✓' : 'Share preset';
  btnShare.classList.toggle('copied', ok);
  shareRow.hidden = ok;
  if (!ok) {
    shareUrl.value = url;
    shareUrl.focus();
    shareUrl.select();
    setStatus('Clipboard blocked — copy the preset link below');
  } else {
    setStatus('Preset link copied — seed, gravity, bounce, scale');
  }
  setTimeout(() => {
    btnShare.textContent = 'Share preset';
    btnShare.classList.remove('copied');
  }, 1700);
});

/* ---------- sliders / scale ---------- */
function fillRange(input) {
  const p = ((+input.value - +input.min) / (+input.max - +input.min)) * 100;
  input.style.setProperty('--p', `${p.toFixed(1)}%`);
}

function syncTuneUI() {
  gravityEl.value = gravity.toFixed(2);
  bounceEl.value = bounce.toFixed(2);
  gravityOut.textContent = `${gravity.toFixed(2)}×`;
  bounceOut.textContent = bounce.toFixed(2);
  fillRange(gravityEl);
  fillRange(bounceEl);
  for (const chip of scaleChips) chip.setAttribute('aria-pressed', String(chip.dataset.scale === scaleKey));
}

function setScale(key) {
  if (!SCALES[key] || key === scaleKey) return;
  scaleKey = key;
  freqs = makeFreqs(key);
  for (const chip of scaleChips) chip.setAttribute('aria-pressed', String(chip.dataset.scale === key));
  buildNoteStrip();
}

gravityEl.addEventListener('input', () => {
  gravity = clamp(parseFloat(gravityEl.value) || 1, 0.3, 2.4);
  gravityOut.textContent = `${gravity.toFixed(2)}×`;
  fillRange(gravityEl);
});
bounceEl.addEventListener('input', () => {
  bounce = clamp(parseFloat(bounceEl.value) || 0.82, 0.3, 0.95);
  bounceOut.textContent = bounce.toFixed(2);
  fillRange(bounceEl);
});
for (const chip of scaleChips) {
  chip.addEventListener('click', () => setScale(chip.dataset.scale));
}

/* ---------- canvas sizing & drawing ---------- */
function resize() {
  const rect = chamberWrap.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  W = rect.width;
  H = rect.height;
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const b of balls) {
    b.x = clamp(b.x, b.r, Math.max(b.r, W - b.r));
    b.y = clamp(b.y, b.r, Math.max(b.r, H - b.r));
  }
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a.toFixed(3)})`;
}

function drawChamber(dt) {
  ctx.clearRect(0, 0, W, H);

  // a faint ensō behind the play
  const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.3;
  ctx.beginPath();
  ctx.arc(cx, cy, R, -Math.PI * 0.35, Math.PI * 1.38);
  ctx.strokeStyle = 'rgba(28, 27, 24, 0.055)';
  ctx.lineWidth = R * 0.085;
  ctx.lineCap = 'round';
  ctx.stroke();

  // collision ripples
  for (let i = effects.length - 1; i >= 0; i--) {
    const e = effects[i];
    e.age += dt;
    if (e.age > e.dur) { effects.splice(i, 1); continue; }
    if (e.age < 0) continue;
    const p = e.age / e.dur;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r + 5 + p * 46, 0, Math.PI * 2);
    ctx.strokeStyle = hexA(e.color, (1 - p) * 0.5);
    ctx.lineWidth = 1.6 * (1 - p) + 0.4;
    ctx.stroke();
  }

  // balls
  for (const b of balls) {
    b.pop = Math.max(0, b.pop - dt * 5.5);
    const a = b.dead ? clamp(b.fade, 0, 1) : 1;
    const r = b.r * (1 + b.pop * 0.28) * (b.dead ? 0.84 + clamp(b.fade, 0, 1) * 0.16 : 1);
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
    ctx.fillStyle = b.color;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(28, 27, 24, 0.72)';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(b.x - r * 0.32, b.y - r * 0.34, r * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(250, 247, 239, 0.6)';
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

/* ---------- main loop ---------- */
function frame(now) {
  const dtReal = clamp((now - lastFrame) / 1000, 0, 0.05);
  lastFrame = now;

  if (W > 0) {
    simT += dtReal;

    if (queueT0 != null) {
      while (queueIdx < dropQueue.length && simT >= queueT0 + dropQueue[queueIdx].t) {
        const d = dropQueue[queueIdx++];
        addBall(d.fx * W, d.r + 6, { r: d.r, vx: d.vx, vy: 0, pitch: d.pitch, color: d.color });
      }
    }

    acc += dtReal;
    let steps = 0;
    while (acc >= STEP && steps < 8) {
      physicsStep(STEP);
      acc -= STEP;
      steps++;
    }
    if (steps === 8) acc = 0;

    drawChamber(dtReal);

    let live = 0;
    for (const b of balls) if (!b.dead) live++;
    if (live !== lastBalls) {
      lastBalls = live;
      hudBalls.textContent = `${live} ${live === 1 ? 'ball' : 'balls'}`;
    }

    if (recording && ac) {
      const el = ac.currentTime - recStart;
      recProgress.style.width = `${(clamp(el / LOOP, 0, 1) * 100).toFixed(1)}%`;
      if (el >= LOOP) stopRecording(true);
    }

    if (loopOn && ac) {
      const el = ac.currentTime - loopStartAudio;
      const p = el <= 0 ? 0 : ((el % LOOP) + LOOP) % LOOP / LOOP;
      playhead.style.left = `${(p * 100).toFixed(2)}%`;
    }
  }
  requestAnimationFrame(frame);
}

/* ---------- init ---------- */
function init() {
  const params = new URLSearchParams(location.search);
  const gParam = parseFloat(params.get('g'));
  const bParam = parseFloat(params.get('b'));
  gravity = clamp(Number.isFinite(gParam) ? gParam : 1, 0.3, 2.4);
  bounce = clamp(Number.isFinite(bParam) ? bParam : 0.82, 0.3, 0.95);
  const scParam = params.get('sc');
  scaleKey = SCALES[scParam] ? scParam : 'hirajoshi';
  freqs = makeFreqs(scaleKey);

  const rawSeed = (params.get('seed') || '').replace(/[^\w-]/g, '').slice(0, 24);
  seed = rawSeed || randomSeed();

  syncTuneUI();
  buildNoteStrip();
  resize();
  applySeed(seed);
  updateHud();

  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resize).observe(chamberWrap);
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);
}

init();
