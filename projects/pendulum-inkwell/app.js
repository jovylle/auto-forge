// Pendulum Inkwell — pixel pendulum ink toy. No images, no dependencies.

const W = 480, H = 360, CELL = 4, COLS = W / CELL, ROWS = H / CELL;
const PIVOT = { x: 240, y: 66 };
const LEN_MIN = 52, LEN_MAX = 252;
const STORE = 'pendulum-inkwell:v1';
const FADE = 0.016;      // ink fade per 60fps frame
const G_BASE = 1800;     // px/s^2 at gravity 1.00 g

const INKS = [
  { name: 'Honey',  c: '#ffb84d', l: '#ffe08a', d: '#c27722' },
  { name: 'Coral',  c: '#ff5d73', l: '#ffa3b0', d: '#b23450' },
  { name: 'Orchid', c: '#d873ff', l: '#f2b8ff', d: '#8f3fbd' },
  { name: 'Cyan',   c: '#4fe3ff', l: '#b0f4ff', d: '#1f93bb' },
  { name: 'Mint',   c: '#6dffb0', l: '#c2ffdc', d: '#2ea06e' },
  { name: 'Bone',   c: '#f3ead2', l: '#fffbf2', d: '#b9aa8c' },
];

const P = { theta: 0.72, omega: 0, len: 176, held: true, grabbed: false, g: 1, damp: 0.04, idx: 0 };

/* ---------------- sound (WebAudio, no assets) ---------------- */
const Sound = (() => {
  let actx = null, out = null, muted = false, lastTick = 0;
  function unlock() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      actx = new AC();
      out = actx.createGain();
      out.gain.value = 0.55;
      out.connect(actx.destination);
    }
    if (actx.state === 'suspended') actx.resume().catch(() => {});
    return actx;
  }
  function tone(f, opt = {}) {
    if (muted) return;
    const c = unlock();
    if (!c) return;
    const { type = 'square', dur = 0.18, vol = 0.1, to = null, at = 0 } = opt;
    const t0 = c.currentTime + at;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t0);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(out);
    o.start(t0); o.stop(t0 + dur + 0.03);
    o.onended = () => { try { o.disconnect(); g.disconnect(); } catch (e) {} };
  }
  const SCALE = [392, 440, 523.25, 587.33, 659.25, 784];
  return {
    unlock, tone,
    tick(speed) {
      const now = performance.now();
      if (now - lastTick < 85) return;
      lastTick = now;
      const v = Math.min(1, Math.abs(speed) / 700);
      tone(520 + v * 300, { type: 'square', dur: 0.04, vol: 0.035 + v * 0.03 });
    },
    grab() { tone(170, { dur: 0.05, vol: 0.07 }); },
    kick() { tone(150, { to: 520, dur: 0.15, vol: 0.11 }); },
    release(len, g) {
      const t = (len - LEN_MIN) / (LEN_MAX - LEN_MIN);
      const oct = g >= 1.8 ? 2 : g <= 0.5 ? 0.5 : 1;
      const f = SCALE[Math.round(t * 5)] * oct;
      tone(f, { type: 'square', dur: 0.34, vol: 0.12 });
      tone(f / 2, { type: 'triangle', dur: 0.28, vol: 0.09 });
      tone(f * 1.5, { type: 'square', dur: 0.14, vol: 0.035, at: 0.03 });
    },
    palette(i) {
      const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      tone(notes[i % notes.length] / 2, { dur: 0.09, vol: 0.09 });
      tone(notes[i % notes.length], { type: 'triangle', dur: 0.12, vol: 0.05, at: 0.02 });
    },
    clear() {
      tone(480, { to: 140, dur: 0.3, vol: 0.1 });
      tone(240, { type: 'triangle', to: 70, dur: 0.32, vol: 0.08, at: 0.02 });
    },
    exportDone() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(f / 2, { type: i % 2 ? 'triangle' : 'square', dur: 0.16, vol: 0.09, at: i * 0.07 }));
    },
    toggle() {
      muted = !muted;
      if (!muted) { unlock(); tone(660, { dur: 0.08, vol: 0.09 }); }
      return muted;
    },
    setMuted(v) { muted = !!v; },
    isMuted() { return muted; },
  };
})();

/* ---------------- DOM ---------------- */
const $ = (id) => document.getElementById(id);
const canvas = $('stage'), ctx = canvas.getContext('2d');
const statusEl = $('status'), hintEl = $('hint'), toastEl = $('toast');
const hudAngle = $('hudAngle'), hudLen = $('hudLen'), hudPeriod = $('hudPeriod');
const swatchesEl = $('swatches'), inkNameEl = $('inkName');
const gEl = $('gravity'), gOut = $('gravityOut');
const dEl = $('damping'), dOut = $('dampingOut');
const sndBtn = $('sound');

/* ---------------- canvases ---------------- */
const inkCanvas = document.createElement('canvas');
inkCanvas.width = W; inkCanvas.height = H;
const inkCtx = inkCanvas.getContext('2d');
inkCtx.setTransform(CELL, 0, 0, CELL, 0, 0);

const bg = document.createElement('canvas');
bg.width = W; bg.height = H;

ctx.imageSmoothingEnabled = false;

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function buildBg() {
  const b = bg.getContext('2d');
  b.imageSmoothingEnabled = false;

  // banded night-wall gradient with 2px checker dithered seams
  const bands = [
    [0, 46, '#1c153e'], [46, 92, '#191337'], [92, 140, '#16102f'],
    [140, 190, '#130e29'], [190, 246, '#110c23'], [246, 300, '#0f0b1e'], [300, 336, '#0d0a1a'],
  ];
  for (const [y0, y1, c] of bands) { b.fillStyle = c; b.fillRect(0, y0, W, y1 - y0); }
  for (let i = 1; i < bands.length; i++) {
    const y = bands[i][0] - 2, top = bands[i - 1][2], bot = bands[i][2];
    for (let yy = 0; yy < 4; yy += 2) {
      for (let xx = 0; xx < W; xx += 2) {
        b.fillStyle = ((xx / 2 + yy / 2) & 1) === 0 ? top : bot;
        b.fillRect(xx, y + yy, 2, 2);
      }
    }
  }

  // seeded pixel stars
  const rnd = mulberry32(1666);
  for (let i = 0; i < 46; i++) {
    const sx = 1 + Math.floor(rnd() * (COLS - 2));
    const sy = 2 + Math.floor(rnd() * 68);
    const r = rnd();
    const col = r < 0.62 ? '#3b3370' : r < 0.87 ? '#5d52a3' : r < 0.96 ? '#9386dd' : '#f3ead2';
    b.fillStyle = col;
    if (r > 0.93) {
      b.fillRect(sx * CELL, sy * CELL, CELL, CELL);
      b.fillStyle = '#463c85';
      b.fillRect(sx * CELL - 2, sy * CELL + 1, 2, 2);
      b.fillRect(sx * CELL + CELL, sy * CELL + 1, 2, 2);
      b.fillRect(sx * CELL + 1, sy * CELL - 2, 2, 2);
      b.fillRect(sx * CELL + 1, sy * CELL + CELL, 2, 2);
    } else if (r > 0.8) {
      b.fillRect(sx * CELL, sy * CELL, CELL * 2, CELL);
    } else {
      b.fillRect(sx * CELL, sy * CELL, CELL, CELL);
    }
  }

  // floor shelf
  b.fillStyle = '#090713'; b.fillRect(0, 336, W, H - 336);
  b.fillStyle = '#241c4d'; b.fillRect(0, 336, W, 2);
  b.fillStyle = '#15102e';
  for (let x = 8; x < W; x += 24) b.fillRect(x, 340, 8, 2);

  // ceiling beam
  b.fillStyle = '#080614'; b.fillRect(164, 36, 152, 26);
  b.fillStyle = '#7a5630'; b.fillRect(168, 40, 144, 18);
  b.fillStyle = '#b98546'; b.fillRect(168, 40, 144, 4);
  b.fillStyle = '#4a3320'; b.fillRect(168, 54, 144, 4);
  b.fillStyle = '#5a3f24';
  b.fillRect(188, 46, 12, 4); b.fillRect(268, 47, 16, 4); b.fillRect(240, 45, 8, 4);
  for (const rx of [176, 300]) {
    b.fillStyle = '#ffc857'; b.fillRect(rx, 47, 6, 6);
    b.fillStyle = '#9b6a1e'; b.fillRect(rx + 4, 51, 2, 2);
  }

  // hanger bracket below the beam
  b.fillStyle = '#080614'; b.fillRect(222, 52, 36, 24);
  b.fillStyle = '#6a4a2c'; b.fillRect(226, 56, 28, 16);
  b.fillStyle = '#9c713e'; b.fillRect(226, 56, 28, 4);
  b.fillStyle = '#3f2b18'; b.fillRect(226, 68, 28, 4);
}
buildBg();

// twinkling overlay stars (cell coords: x, y, speed, phase)
const TWINKLES = [[18, 14, 1.3, 0], [92, 9, 0.9, 1.7], [104, 30, 1.1, 3.1], [30, 39, 1.0, 4.2], [76, 20, 0.8, 2.4], [10, 52, 1.2, 5.1]];

// 2px block bitmaps for the bob: filled core + dark outline ring
const BOB_FILL = [], BOB_EDGE = [], BOB_SHADE = [];
for (let gy = -6; gy <= 6; gy++) {
  for (let gx = -6; gx <= 6; gx++) {
    const d2 = gx * gx + gy * gy;
    if (d2 <= 25) { BOB_FILL.push([gx, gy]); if (gx + gy >= 5) BOB_SHADE.push([gx, gy]); }
    else if (d2 <= 36) BOB_EDGE.push([gx, gy]);
  }
}

/* ---------------- pendulum helpers ---------------- */
function bobPos() {
  return { x: PIVOT.x + Math.sin(P.theta) * P.len, y: PIVOT.y + Math.cos(P.theta) * P.len };
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

let lastEmit = null;
function stampAt(x, y) {
  const ink = INKS[P.idx];
  const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL);
  const r = Math.random();
  inkCtx.fillStyle = r < 0.22 ? ink.l : r < 0.34 ? ink.d : ink.c;
  inkCtx.fillRect(cx - 1, cy - 1, 2, 2);
  if (r > 0.62) {
    const a = Math.random() * Math.PI * 2, rad = 2 + Math.random() * 2.4;
    inkCtx.fillStyle = ink.d;
    inkCtx.fillRect(Math.round(cx + Math.cos(a) * rad), Math.round(cy + Math.sin(a) * rad), 1, 1);
  }
}
function emit(x, y) {
  if (!lastEmit) { lastEmit = { x, y }; stampAt(x, y); return; }
  const dx = x - lastEmit.x, dy = y - lastEmit.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 3) return;
  const n = Math.min(Math.floor(dist / 3), 48);
  for (let i = 1; i <= n; i++) stampAt(lastEmit.x + dx * (i * 3) / dist, lastEmit.y + dy * (i * 3) / dist);
  lastEmit = { x: lastEmit.x + dx * (n * 3) / dist, y: lastEmit.y + dy * (n * 3) / dist };
}

/* ---------------- rendering ---------------- */
function pxRod(x0, y0, x1, y1, color) {
  const dx = x1 - x0, dy = y1 - y0;
  const n = Math.max(1, Math.floor(Math.hypot(dx, dy) / 1.5));
  ctx.fillStyle = color;
  for (let i = 0; i <= n; i++) {
    ctx.fillRect(Math.round((x0 + dx * i / n) / 2) * 2, Math.round((y0 + dy * i / n) / 2) * 2, 2, 2);
  }
}

function drawBob(bob) {
  const ink = INKS[P.idx];
  const bx = Math.round(bob.x / 2) * 2, by = Math.round(bob.y / 2) * 2;
  ctx.fillStyle = '#080614';
  for (const [gx, gy] of BOB_EDGE) ctx.fillRect(bx + gx * 2, by + gy * 2, 2, 2);
  ctx.fillStyle = ink.c;
  for (const [gx, gy] of BOB_FILL) ctx.fillRect(bx + gx * 2, by + gy * 2, 2, 2);
  ctx.fillStyle = ink.d;
  for (const [gx, gy] of BOB_SHADE) ctx.fillRect(bx + gx * 2, by + gy * 2, 2, 2);
  ctx.fillStyle = ink.l; ctx.fillRect(bx - 6, by - 6, 4, 4);
  ctx.fillStyle = '#fffdf6'; ctx.fillRect(bx - 6, by - 6, 2, 2);
}

function drawHintRing(bob) {
  const pulse = (Math.sin(tSec * 4.2) + 1) / 2;
  const r = 24 + Math.round(pulse * 3) * 2, s = 8;
  const c = Math.round(bob.x / 2) * 2, d = Math.round(bob.y / 2) * 2;
  ctx.fillStyle = `rgba(255,200,87,${0.55 + 0.45 * pulse})`;
  ctx.fillRect(c - r, d - r, s, 2); ctx.fillRect(c - r, d - r, 2, s);
  ctx.fillRect(c + r - s, d - r, s, 2); ctx.fillRect(c + r - 2, d - r, 2, s);
  ctx.fillRect(c - r, d + r - 2, s, 2); ctx.fillRect(c - r, d + r - s, 2, s);
  ctx.fillRect(c + r - s, d + r - 2, s, 2); ctx.fillRect(c + r - 2, d + r - s, 2, s);
}

function render(bob) {
  ctx.globalAlpha = 1;
  ctx.drawImage(bg, 0, 0);

  for (const [cx, cy, sp, ph] of TWINKLES) {
    const a = 0.18 + 0.72 * (0.5 + 0.5 * Math.sin(tSec * sp * 1.9 + ph));
    ctx.globalAlpha = a;
    ctx.fillStyle = cx % 3 === 0 ? '#ffd98a' : '#cfc4ff';
    ctx.fillRect(cx * CELL, cy * CELL, CELL, CELL);
  }
  ctx.globalAlpha = 1;

  ctx.drawImage(inkCanvas, 0, 0);

  if (P.held) { // dotted swing-path guide
    ctx.fillStyle = 'rgba(245,238,218,0.20)';
    const N = 54;
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2;
      const sx = Math.round((PIVOT.x + Math.sin(a) * P.len) / CELL) * CELL;
      const sy = Math.round((PIVOT.y + Math.cos(a) * P.len) / CELL) * CELL;
      if (sx >= 0 && sx < W && sy >= 0 && sy < H) ctx.fillRect(sx, sy, CELL, CELL);
    }
  }

  pxRod(PIVOT.x, PIVOT.y, bob.x, bob.y, '#d7cdf7');
  ctx.fillStyle = '#070512'; ctx.fillRect(PIVOT.x - 5, PIVOT.y - 5, 10, 10);
  ctx.fillStyle = '#fff3d6'; ctx.fillRect(PIVOT.x - 3, PIVOT.y - 3, 6, 6);
  drawBob(bob);
  if (P.held && !P.grabbed) drawHintRing(bob);
}

/* ---------------- physics ---------------- */
function simulate(dt) {
  if (P.held) return;
  const gp = G_BASE * P.g;
  const n = Math.max(1, Math.min(8, Math.ceil(dt / 0.005)));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    const prev = P.theta;
    P.omega += (-(gp / P.len) * Math.sin(P.theta) - P.damp * P.omega) * h;
    P.theta += P.omega * h;
    if (prev !== 0 && Math.sign(prev) !== Math.sign(P.theta) && Math.abs(P.omega) > 0.06) {
      Sound.tick(P.omega * P.len);
    }
  }
  if (Math.abs(P.theta) < 0.012 && Math.abs(P.omega) < 0.03) { P.theta = 0; P.omega = 0; }
}

/* ---------------- state display ---------------- */
let uiState = 'hold', actxStarted = false;
const STATE_COPY = {
  hold:  ['HOLDING BOB', 'DRAG THE BOB · RELEASE TO INK'],
  drag:  ['SETTING LENGTH', 'RELEASE TO LET IT SWING'],
  swing: ['INKING', 'GRAB THE BOB TO RESHAPE'],
  rest:  ['AT REST', 'KICK IT OR GRAB THE BOB'],
};
function setUiState(key) {
  if (key === uiState) return;
  uiState = key;
  statusEl.dataset.state = key;
  statusEl.textContent = STATE_COPY[key][0];
  hintEl.textContent = STATE_COPY[key][1];
}

/* ---------------- actions ---------------- */
function toast(msg, ms = 1500) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toastEl.classList.remove('show'), ms);
}

function updatePeriod() {
  const T = 2 * Math.PI * Math.sqrt(P.len / (G_BASE * P.g));
  hudPeriod.textContent = T.toFixed(1) + 's';
}

function doKick() {
  if (P.grabbed) return;
  Sound.unlock();
  if (P.held) {
    P.held = false; lastEmit = null;
    Sound.release(P.len, P.g);
    return;
  }
  const dir = Math.abs(P.omega) > 0.05 ? -Math.sign(P.omega) : (Math.random() < 0.5 ? -1 : 1);
  P.omega += dir * 2.3;
  Sound.kick();
}

function doClear() {
  inkCtx.clearRect(0, 0, COLS, ROWS);
  lastEmit = null;
  Sound.clear();
  toast('INK CLEARED');
}

function download(url, name, isData) {
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  if (!isData) setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function exportPng() {
  Sound.unlock();
  const S = 3, EW = W * S, EH = H * S;
  const ex = document.createElement('canvas');
  ex.width = EW; ex.height = EH;
  const x = ex.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(bg, 0, 0, EW, EH);
  x.drawImage(inkCanvas, 0, 0, EW, EH);

  // low-res label strip, upscaled nearest-neighbour so the type stays crisp
  const strip = document.createElement('canvas');
  strip.width = W; strip.height = 24;
  const s = strip.getContext('2d');
  s.fillStyle = '#090713'; s.fillRect(0, 0, W, 24);
  s.fillStyle = '#2a2157'; s.fillRect(0, 0, W, 2);
  s.font = '8px "Press Start 2P", monospace';
  s.textBaseline = 'middle';
  s.fillStyle = '#f3ead2';
  s.fillText('PENDULUM INKWELL', 12, 13);
  s.fillStyle = '#ffc857'; s.textAlign = 'right';
  s.fillText('G' + P.g.toFixed(2) + ' D' + P.damp.toFixed(2), W - 12, 13);
  x.drawImage(strip, 0, 0, W, 24, 0, (H - 24) * S, EW, 24 * S);

  const name = 'pendulum-inkwell-' + Date.now() + '.png';
  const done = () => { Sound.exportDone(); toast('PNG SAVED'); };
  const fail = () => toast('EXPORT FAILED');
  if (ex.toBlob) {
    ex.toBlob((blob) => {
      if (!blob) return fail();
      download(URL.createObjectURL(blob), name, false);
      done();
    }, 'image/png');
  } else {
    try { download(ex.toDataURL('image/png'), name, true); done(); } catch (e) { fail(); }
  }
}

/* ---------------- pointer input ---------------- */
let dragId = null, tSec = 0;

function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
function setBobFromPointer(p) {
  const dx = p.x - PIVOT.x, dy = p.y - PIVOT.y;
  P.len = clamp(Math.hypot(dx, dy), LEN_MIN, LEN_MAX);
  P.theta = Math.atan2(dx, dy);
  P.omega = 0;
  updatePeriod();
  const b = bobPos();
  emit(b.x, b.y);
}
canvas.addEventListener('pointerdown', (e) => {
  Sound.unlock();
  if (dragId !== null) return;
  const p = toLogical(e), b = bobPos();
  if (Math.hypot(p.x - b.x, p.y - b.y) > 70) return; // only the bob grabs
  e.preventDefault();
  dragId = e.pointerId;
  try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  P.held = true; P.grabbed = true;
  canvas.style.cursor = 'grabbing';
  Sound.grab();
  lastEmit = null;
  setBobFromPointer(p);
  const nb = bobPos();
  lastEmit = { x: nb.x, y: nb.y };
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId === dragId) {
    e.preventDefault();
    setBobFromPointer(toLogical(e));
    return;
  }
  if (e.pointerType === 'mouse') {
    const p = toLogical(e), b = bobPos();
    canvas.style.cursor = Math.hypot(p.x - b.x, p.y - b.y) <= 70 ? 'grab' : 'default';
  }
});
function endDrag(e) {
  if (e.pointerId !== dragId) return;
  dragId = null;
  P.grabbed = false; P.held = false;
  P.omega = 0; lastEmit = null;
  canvas.style.cursor = 'grab';
  Sound.release(P.len, P.g);
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); doKick(); }
});
window.addEventListener('pointerdown', () => Sound.unlock(), { once: true, capture: true });

/* ---------------- UI wiring ---------------- */
const swatchBtns = [];
INKS.forEach((ink, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'swatch';
  b.title = ink.name + ' ink';
  b.setAttribute('aria-label', ink.name + ' ink');
  b.setAttribute('aria-pressed', 'false');
  b.style.setProperty('--c', ink.c);
  b.style.setProperty('--cl', ink.l);
  b.addEventListener('click', () => setPalette(i, true));
  swatchesEl.appendChild(b);
  swatchBtns.push(b);
});

function setPalette(i, user) {
  P.idx = i;
  swatchBtns.forEach((b, j) => b.setAttribute('aria-pressed', j === i ? 'true' : 'false'));
  inkNameEl.textContent = INKS[i].name;
  if (user) { Sound.palette(i); save(); }
}

function paintRange(el) {
  const min = +el.min, max = +el.max, v = +el.value;
  el.style.setProperty('--pct', (((v - min) / (max - min)) * 100).toFixed(1) + '%');
}
function syncSlider(el, out, text) {
  el.value = el === gEl ? P.g : P.damp;
  out.textContent = text;
  paintRange(el);
}

gEl.addEventListener('input', () => {
  P.g = clamp(+gEl.value, 0.2, 2.5);
  gOut.textContent = P.g.toFixed(2) + ' g';
  paintRange(gEl); updatePeriod(); save();
});
dEl.addEventListener('input', () => {
  P.damp = clamp(+dEl.value, 0, 0.15);
  dOut.textContent = P.damp.toFixed(2);
  paintRange(dEl); save();
});

// soft tick when a slider settles on a new value
for (const el of [gEl, dEl]) {
  el.addEventListener('change', () => {
    Sound.unlock();
    const v = (el.value - el.min) / (el.max - el.min);
    Sound.tone(280 + v * 420, { type: 'square', dur: 0.05, vol: 0.06 });
  });
}

$('kick').addEventListener('click', doKick);
$('clear').addEventListener('click', doClear);
$('export').addEventListener('click', exportPng);

function syncSoundBtn(muted) {
  sndBtn.setAttribute('aria-pressed', muted ? 'false' : 'true');
  sndBtn.lastChild.textContent = muted ? 'Sound: Off' : 'Sound: On';
  sndBtn.title = muted ? 'Sound is muted — click to unmute' : 'Sound is on — click to mute';
}
sndBtn.addEventListener('click', () => { const m = Sound.toggle(); syncSoundBtn(m); save(); });

function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify({ idx: P.idx, g: P.g, damp: P.damp, muted: Sound.isMuted() }));
  } catch (e) {}
}
function load() {
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return;
    const s = JSON.parse(raw);
    if (Number.isInteger(s.idx) && s.idx >= 0 && s.idx < INKS.length) P.idx = s.idx;
    if (typeof s.g === 'number' && s.g >= 0.2 && s.g <= 2.5) P.g = s.g;
    if (typeof s.damp === 'number' && s.damp >= 0 && s.damp <= 0.15) P.damp = s.damp;
    if (s.muted === true) Sound.setMuted(true);
  } catch (e) {}
}

/* ---------------- HUD + main loop ---------------- */
let hudTimer = 0, lastHud = '';
function updateHud(dt, bob) {
  const moving = !P.held && (Math.abs(P.omega) > 0.035 || Math.abs(P.theta) > 0.02);
  setUiState(P.held ? (P.grabbed ? 'drag' : 'hold') : (moving ? 'swing' : 'rest'));
  hudTimer += dt;
  if (hudTimer < 0.08) return;
  hudTimer = 0;
  const deg = Math.round(P.theta * 180 / Math.PI);
  const txt = (deg >= 0 ? '+' : '') + deg + '°|' + Math.round(P.len);
  if (txt === lastHud) return;
  lastHud = txt;
  const [a, l] = txt.split('|');
  hudAngle.textContent = a;
  hudLen.textContent = l;
}

let last = 0;
function frame(now) {
  if (!last) last = now;
  let dt = (now - last) / 1000;
  last = now;
  if (!(dt > 0)) dt = 0.016;
  if (dt > 0.05) dt = 0.05;
  tSec += dt;

  simulate(dt);
  const bob = bobPos();
  if (!P.held && !P.grabbed) emit(bob.x, bob.y);

  // box-blur-free fade: erase a slice of ink alpha each frame
  const fade = 1 - Math.pow(1 - FADE, dt * 60);
  inkCtx.globalCompositeOperation = 'destination-out';
  inkCtx.fillStyle = 'rgba(0,0,0,' + fade.toFixed(4) + ')';
  inkCtx.fillRect(0, 0, COLS, ROWS);
  inkCtx.globalCompositeOperation = 'source-over';

  render(bob);
  updateHud(dt, bob);
  requestAnimationFrame(frame);
}

/* ---------------- init ---------------- */
load();
setPalette(P.idx, false);
syncSlider(gEl, gOut, P.g.toFixed(2) + ' g');
syncSlider(dEl, dOut, P.damp.toFixed(2));
syncSoundBtn(Sound.isMuted());
updatePeriod();
const b0 = bobPos();
hudAngle.textContent = '+' + Math.round(P.theta * 180 / Math.PI) + '°';
hudLen.textContent = String(Math.round(P.len));
requestAnimationFrame(frame);
