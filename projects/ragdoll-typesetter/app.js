// Ragdoll Typesetter — letters as spring-jointed bodies that flop, crumple and pile.
// One interaction model: type a word, drag a letter. No buttons, no menus.

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const input = document.getElementById('w');
const toastEl = document.getElementById('toast');

const PAPER = '#F3EFE4';
const INK = '#141414';
const PALETTE = [INK, '#E23D28', '#1B4BC4', '#F4B400']; // ink, red, blue, yellow

const GRAV = 0.55;
const DAMP = 0.994;
const ITER = 4;
const STEP = 1 / 60;
const MAX_BODIES = 18;

let W = 0, H = 0, floorY = 0, unit = 72;
let bodies = [];
let grabbed = null;

/* ---------- geometry helpers ---------- */
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const centerOf = b => {
  let x = 0, y = 0;
  for (const p of b.ring) { x += p.x; y += p.y; }
  return { x: x / 8, y: y / 8 };
};

/* ---------- body ---------- */
function makeBody(ch, cx, cy, seed) {
  const s = unit;
  const a = s * 0.38, m = s * 0.5;          // corner inset / edge midpoint
  const rot = (Math.random() - 0.5) * 0.6;
  const co = Math.cos(rot), si = Math.sin(rot);

  const b = {
    ch, size: s, g: a * 2,
    color: PALETTE[(ch.charCodeAt(0) * 7 + seed * 3) % 4],
    parts: [], ring: [], links: [], limbs: [],
    flash: 0, grounded: false
  };

  const local = [[-a, -a], [0, -m], [a, -a], [m, 0], [a, a], [0, m], [-a, a], [-m, 0]];
  for (const [x, y] of local) {
    const p = {
      x: cx + x * co - y * si,
      y: cy + x * si + y * co,
      r: s * 0.12, col: true
    };
    p.px = p.x; p.py = p.y;
    b.ring.push(p); b.parts.push(p);
  }

  const core = { x: cx, y: cy, r: 0, col: false };
  core.px = core.x; core.py = core.y;
  b.parts.push(core);

  for (let i = 0; i < 8; i++) {
    b.links.push({ a: b.ring[i], b: b.ring[(i + 1) % 8], len: dist(b.ring[i], b.ring[(i + 1) % 8]), k: 1 });
  }
  for (const p of b.ring) b.links.push({ a: p, b: core, len: dist(p, core), k: 0.24 });
  // soft cross-braces keep a ragdoll from folding flat like a dead umbrella
  b.links.push({ a: b.ring[0], b: b.ring[4], len: dist(b.ring[0], b.ring[4]), k: 0.22 });
  b.links.push({ a: b.ring[2], b: b.ring[6], len: dist(b.ring[2], b.ring[6]), k: 0.22 });
  b.links.push({ a: b.ring[1], b: b.ring[5], len: dist(b.ring[1], b.ring[5]), k: 0.3 });
  b.links.push({ a: b.ring[3], b: b.ring[7], len: dist(b.ring[3], b.ring[7]), k: 0.3 });

  // two floppy arms, jointed at the shoulder and elbow
  const arm = (anchor, dir) => {
    const elbow = { x: anchor.x + dir * s * 0.5, y: anchor.y + s * 0.42, r: 2.5, col: false };
    const hand = { x: elbow.x + dir * s * 0.42, y: elbow.y + s * 0.38, r: 2.5, col: false };
    elbow.px = elbow.x; elbow.py = elbow.y;
    hand.px = hand.x; hand.py = hand.y;
    b.parts.push(elbow, hand);
    b.links.push({ a: anchor, b: elbow, len: dist(anchor, elbow), k: 1 });
    b.links.push({ a: elbow, b: hand, len: dist(elbow, hand), k: 1 });
    b.links.push({ a: anchor, b: hand, len: dist(anchor, hand), k: 0.1 });
    b.limbs.push([anchor, elbow, hand]);
  };
  arm(b.ring[7], -1);
  arm(b.ring[3], 1);

  // fit the glyph inside the joint quad (one shared cap height for every letter)
  const G = b.g;
  ctx.font = '100px "Archivo Black", Impact, sans-serif';
  const mtx = ctx.measureText(ch);
  const wid = mtx.width / 100 || 0.72;
  b.font = (G * 0.92) / Math.max(wid, capRatio);
  b.offsetY = G / 2 + (b.font * capRatio) / 2;

  return b;
}

/* ---------- physics ---------- */
function step() {
  if (grabbed && !bodies.includes(grabbed.b)) grabbed = null;

  for (const b of bodies) {
    if (b === grabbed) continue;
    for (const p of b.parts) {
      const vx = (p.x - p.px) * DAMP;
      const vy = (p.y - p.py) * DAMP;
      p.px = p.x; p.py = p.y;
      p.x += vx; p.y += vy + GRAV;
    }
  }

  for (let k = 0; k < ITER; k++) { solveLinks(); collide(); }
  impacts();
}

function solveLinks() {
  for (const b of bodies) {
    for (const l of b.links) {
      const p = l.a, q = l.b;
      let dx = q.x - p.x, dy = q.y - p.y;
      const d = Math.hypot(dx, dy) || 1e-6;
      const f = ((d - l.len) / d) * 0.5 * l.k;
      dx *= f; dy *= f;
      p.x += dx; p.y += dy;
      q.x -= dx; q.y -= dy;
    }
  }
}

function collide() {
  const pad = 6;
  for (const b of bodies) {
    for (const p of b.parts) {
      if (!p.col) { // arms still respect the floor line, they just don't push letters
        if (p.y > floorY - 2) p.y = floorY - 2;
        continue;
      }
      if (p.y + p.r > floorY) {
        p.y = floorY - p.r;
        p.px = p.x - (p.x - p.px) * 0.9;
        p.py = p.y - (p.y - p.py) * 0.4;
      }
      if (p.x - p.r < pad) { p.x = pad + p.r; p.px = p.x - (p.x - p.px) * 0.7; }
      if (p.x + p.r > W - pad) { p.x = W - pad - p.r; p.px = p.x - (p.x - p.px) * 0.7; }
    }
  }

  for (let i = 0; i < bodies.length; i++) {
    const A = bodies[i].parts;
    for (let j = i + 1; j < bodies.length; j++) {
      const B = bodies[j].parts;
      for (let m = 0; m < A.length; m++) {
        const p = A[m];
        if (!p.col) continue;
        for (let n = 0; n < B.length; n++) {
          const q = B[n];
          if (!q.col) continue;
          let dx = q.x - p.x, dy = q.y - p.y;
          const rr = p.r + q.r, d2 = dx * dx + dy * dy;
          if (d2 > 0 && d2 < rr * rr) {
            const d = Math.sqrt(d2), f = ((rr - d) / d) * 0.5;
            dx *= f; dy *= f;
            p.x -= dx; p.y -= dy;
            q.x += dx; q.y += dy;
          }
        }
      }
    }
  }
}

function impacts() {
  for (const b of bodies) {
    let down = false, speed = 0;
    for (const p of b.ring) {
      if (p.y + p.r >= floorY - 1.5) down = true;
      speed = Math.max(speed, Math.abs(p.y - p.py));
    }
    if (down && !b.grounded && speed > 3) b.flash = 1;
    b.grounded = down;
    b.flash *= 0.9;
  }
}

/* ---------- draw ---------- */
function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = INK;
  ctx.fillRect(6, floorY, W - 12, 2);

  if (!bodies.length) {
    ctx.fillStyle = 'rgba(20,20,20,.07)';
    ctx.font = `${Math.min(W * 0.32, H * 0.34, 240)}px "Archivo Black", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Aa', W / 2, H * 0.42);

    ctx.fillStyle = 'rgba(20,20,20,.36)';
    ctx.font = '11px "Space Mono", ui-monospace, monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText('TYPE A WORD — PRESS ↵ TO DROP IT', W / 2, H * 0.66);
  }

  for (const b of bodies) drawBody(b);

  if (bodies.length) {
    ctx.fillStyle = 'rgba(20,20,20,.45)';
    ctx.font = '10px "Space Mono", ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`${bodies.length} ${bodies.length === 1 ? 'LETTER' : 'LETTERS'}`, W - 10, 18);
  }
}

function drawBody(b) {
  const s = b.size;

  if (b.flash > 0.02) {
    const c = centerOf(b);
    ctx.strokeStyle = `rgba(20,20,20,${0.45 * b.flash})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(c.x - s * 0.6, floorY - 1);
    ctx.lineTo(c.x + s * 0.6, floorY - 1);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(20,20,20,.85)';
  ctx.lineWidth = Math.max(2, s * 0.05);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [a, e, h] of b.limbs) {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(e.x, e.y);
    ctx.lineTo(h.x, h.y);
    ctx.stroke();
  }

  const A = b.ring[0], B = b.ring[2], C = b.ring[6];
  const G = b.g;
  ctx.save();
  ctx.transform((B.x - A.x) / G, (B.y - A.y) / G, (C.x - A.x) / G, (C.y - A.y) / G, A.x, A.y);
  ctx.fillStyle = b.color;
  ctx.font = `${b.font}px "Archivo Black", Impact, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(b.ch, G / 2, b.offsetY);
  ctx.restore();
}

/* ---------- spawn ---------- */
function spawn(ch, i, n) {
  const s = unit;
  const gap = Math.min(s * 1.0, (W - s * 1.6) / Math.max(1, n));
  const x = Math.min(W - s, Math.max(s, W / 2 + (i - (n - 1) / 2) * gap));
  const y = -s * 0.7 - Math.random() * s * 0.5;
  bodies.push(makeBody(ch, x, y, i));
  while (bodies.length > MAX_BODIES) {
    const old = bodies.shift();
    if (grabbed && grabbed.b === old) grabbed = null;
  }
}

function dropWord(raw) {
  const chars = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12).split('');
  if (!chars.length) return;
  chars.forEach((ch, i) => setTimeout(() => spawn(ch, i, chars.length), i * 80));
}

/* ---------- drag & fling ---------- */
canvas.addEventListener('pointerdown', e => {
  e.preventDefault();
  const r = canvas.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  let best = null, bd = Infinity;
  for (const b of bodies) {
    const c = centerOf(b);
    const d = Math.hypot(x - c.x, y - c.y);
    if (d < b.size * 1.05 && d < bd) { bd = d; best = b; }
  }
  if (!best) return;
  grabbed = { b: best, x, y, vx: 0, vy: 0 };
  canvas.setPointerCapture(e.pointerId);
  canvas.classList.add('grabbing');
});

canvas.addEventListener('pointermove', e => {
  if (!grabbed) return;
  const r = canvas.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  const dx = x - grabbed.x, dy = y - grabbed.y;
  grabbed.x = x; grabbed.y = y;
  grabbed.vx = grabbed.vx * 0.6 + dx * 0.4;
  grabbed.vy = grabbed.vy * 0.6 + dy * 0.4;
  for (const p of grabbed.b.parts) {
    p.x += dx; p.y += dy;
    p.px += dx; p.py += dy;
  }
});

function release() {
  if (!grabbed) return;
  const { b, vx, vy } = grabbed;
  const fx = Math.max(-34, Math.min(34, vx * 2.4));
  const fy = Math.max(-34, Math.min(34, vy * 2.4));
  for (const p of b.parts) { p.px -= fx; p.py -= fy; }
  grabbed = null;
  canvas.classList.remove('grabbing');
  input.focus({ preventScroll: true });
}
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);

/* ---------- export ---------- */
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1700);
}

function exportStill() {
  canvas.toBlob(blob => {
    if (!blob) { toast('Could not save'); return; }
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    const name = `ragdoll-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.png`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Still saved');
  }, 'image/png');
}

/* ---------- input ---------- */
input.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    if (e.shiftKey) exportStill();
    else { dropWord(input.value); input.value = ''; }
  } else if (e.key === 'Escape') {
    e.preventDefault();
    bodies = [];
    grabbed = null;
    input.value = '';
  }
});

// typing works even after the field loses focus
window.addEventListener('keydown', e => {
  if (document.activeElement === input) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  input.focus({ preventScroll: true });
  if (e.key.length === 1) {
    input.value += e.key;
    e.preventDefault();
  } else if (e.key === 'Escape') {
    bodies = [];
    grabbed = null;
    input.value = '';
  }
});

/* ---------- sizing & loop ---------- */
let DPR = 1;

function resize() {
  const r = canvas.getBoundingClientRect();
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = Math.max(1, Math.round(r.width));
  H = Math.max(1, Math.round(r.height));
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  floorY = H - 12;
  unit = Math.max(42, Math.min(92, Math.min(W * 0.17, H * 0.24)));
}

let lastT = 0, acc = 0;
function loop(t) {
  if (!lastT) lastT = t;
  const dt = Math.min(0.05, (t - lastT) / 1000);
  lastT = t;
  acc += dt;
  let guard = 0;
  while (acc >= STEP && guard++ < 4) { step(); acc -= STEP; }
  if (guard >= 4) acc = 0;
  render();
  requestAnimationFrame(loop);
}

let capRatio = 0.72;

function start() {
  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
  ctx.font = '100px "Archivo Black", Impact, sans-serif';
  const m = ctx.measureText('H');
  if (m.actualBoundingBoxAscent) capRatio = m.actualBoundingBoxAscent / 100;
  input.focus({ preventScroll: true });
  requestAnimationFrame(loop);
}

const fontsReady = document.fonts && document.fonts.load
  ? Promise.all([
      document.fonts.load('100px "Archivo Black"'),
      document.fonts.load('400 12px "Space Mono"')
    ]).catch(() => {})
  : Promise.resolve();

fontsReady.then(start);
