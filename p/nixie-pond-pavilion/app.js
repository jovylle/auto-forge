/* Nixie Pond Pavilion — a keyboard lantern over a generative grunge pond. */

const canvas = document.getElementById('pond');
const ctx = canvas.getContext('2d');
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const state = {
  seed: '',
  scene: null,
  w: 1,
  h: 1,
  lx: .5,
  ly: .62,
  keys: new Set(),
  ripples: [],
  near: 0,
  ambient: 1.4,
  trailAt: 0,
  hintDone: false
};

/* ---------- seeded randomness ---------- */

function hashStr(str) {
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
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function newSeed() {
  return Math.random().toString(36).slice(2, 7).toUpperCase();
}

function makeScene(seed) {
  const rnd = mulberry32(hashStr(seed));

  const pads = [];
  for (let i = 0; i < 15; i++) {
    pads.push({
      x: .04 + rnd() * .92,
      y: .42 + rnd() * .55,
      r: .018 + rnd() * .045,
      rot: rnd() * 6.283,
      gap: .5 + rnd() * 1.2,
      tone: rnd()
    });
  }
  pads.sort((a, b) => a.y - b.y);

  const nixies = [];
  for (let i = 0; i < 26; i++) {
    const x = .06 + rnd() * .88;
    const y = .38 + rnd() * .56;
    nixies.push({
      hx: x, hy: y, x, y,
      phase: rnd() * 6.283,
      sp: .3 + rnd() * .8,
      size: .45 + rnd() * 2.1,
      warm: rnd() < .2
    });
  }

  const reeds = [];
  for (let i = 0; i < 30; i++) {
    const left = i % 2 === 0;
    reeds.push({
      x: left ? rnd() * .17 : .83 + rnd() * .17,
      h: .1 + rnd() * .2,
      bend: (rnd() - .5) * .07,
      phase: rnd() * 6.283,
      sp: .4 + rnd() * .8,
      head: rnd() < .55
    });
  }

  const ridge = [];
  for (let x = -.02; x <= 1.03; x += .025 + rnd() * .05) ridge.push({ x, y: .295 - rnd() * .06 });
  ridge.push({ x: 1.03, y: .295 });

  const ridge2 = [];
  for (let x = -.02; x <= 1.03; x += .02 + rnd() * .055) ridge2.push({ x, y: .332 - rnd() * .028 });
  ridge2.push({ x: 1.03, y: .332 });

  const trees = [];
  for (let i = 0; i < 3; i++) {
    trees.push({ x: .12 + rnd() * .7, h: .07 + rnd() * .1, lean: (rnd() - .5) * .08 });
  }

  const streaks = [];
  for (let i = 0; i < 56; i++) {
    streaks.push({
      y: .37 + rnd() * .62,
      x: rnd(),
      w: .04 + rnd() * .4,
      a: .03 + rnd() * .07,
      sp: .2 + rnd() * .6
    });
  }

  const dust = [];
  for (let i = 0; i < 60; i++) {
    dust.push({
      x: rnd(), y: .15 + rnd() * .8,
      phase: rnd() * 6.283,
      size: .5 + rnd() * 1.2,
      sp: .15 + rnd() * .5
    });
  }

  return { pads, nixies, reeds, ridge, ridge2, trees, streaks, dust };
}

/* ---------- glow sprites ---------- */

function glowSprite(rgb) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${rgb},1)`);
  gr.addColorStop(.16, `rgba(${rgb},.55)`);
  gr.addColorStop(.45, `rgba(${rgb},.12)`);
  gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return c;
}

const GLOW = {
  green: glowSprite('198,255,110'),
  warm: glowSprite('255,188,110')
};

/* ---------- render ---------- */

function render(c, w, h, t) {
  const s = state.scene;
  if (!s) return;

  const S = Math.min(w, h);
  const X = (v) => v * w;
  const Y = (v) => v * h;
  const ar = w / h;

  c.clearRect(0, 0, w, h);

  // murk
  let g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0b1510');
  g.addColorStop(.30, '#101e16');
  g.addColorStop(.36, '#0d1c14');
  g.addColorStop(.70, '#091510');
  g.addColorStop(1, '#050c08');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);

  // low moon
  const mx = .68 * w, my = .15 * h, mr = .06 * S;
  const mg = c.createRadialGradient(mx, my, 0, mx, my, mr * 3.6);
  mg.addColorStop(0, 'rgba(230,240,196,.34)');
  mg.addColorStop(.22, 'rgba(200,222,158,.12)');
  mg.addColorStop(1, 'rgba(170,200,130,0)');
  c.fillStyle = mg;
  c.beginPath(); c.arc(mx, my, mr * 3.6, 0, 6.283); c.fill();
  c.fillStyle = 'rgba(234,242,202,.5)';
  c.beginPath(); c.arc(mx, my, mr, 0, 6.283); c.fill();
  c.fillStyle = 'rgba(160,180,120,.22)';
  c.beginPath(); c.arc(mx - mr * .3, my + mr * .22, mr * .22, 0, 6.283); c.fill();
  c.beginPath(); c.arc(mx + mr * .26, my - mr * .18, mr * .14, 0, 6.283); c.fill();

  // far and near bank
  const fillRidge = (pts, base, col) => {
    c.beginPath();
    c.moveTo(0, base * h);
    for (const p of pts) c.lineTo(p.x * w, p.y * h);
    c.lineTo(w, base * h);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  };
  fillRidge(s.ridge, .35, '#0e2016');
  fillRidge(s.ridge2, .35, '#061009');

  // dead trees
  c.lineCap = 'round';
  c.strokeStyle = '#040a05';
  for (const tr of s.trees) {
    const bx = tr.x * w, by = .345 * h, th = tr.h * S;
    c.lineWidth = Math.max(1, S * .0035);
    c.beginPath();
    c.moveTo(bx, by);
    c.quadraticCurveTo(bx + tr.lean * S * .4, by - th * .55, bx + tr.lean * S, by - th);
    c.stroke();
    c.lineWidth = Math.max(.8, S * .002);
    for (let i = 1; i <= 3; i++) {
      const f = i / 4;
      const px = bx + tr.lean * S * f, py = by - th * f;
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(px + (i % 2 ? 1 : -1) * th * .26, py - th * .13);
      c.stroke();
    }
  }

  // horizon haze
  const hz = c.createLinearGradient(0, .30 * h, 0, .41 * h);
  hz.addColorStop(0, 'rgba(180,210,150,0)');
  hz.addColorStop(.5, 'rgba(180,210,150,.05)');
  hz.addColorStop(1, 'rgba(180,210,150,0)');
  c.fillStyle = hz;
  c.fillRect(0, .30 * h, w, .11 * h);

  // the pavilion, far out on the bank
  const px = .52 * w, py = .353 * h;
  const pw = .10 * S, ph = .055 * S;
  c.fillStyle = '#030805';
  c.fillRect(px - pw * .5, py - ph * .07, pw, ph * .09);
  for (let i = -1; i <= 1; i += 2) {
    c.fillRect(px + i * pw * .4 - S * .002, py - ph * .64, S * .004, ph * .64);
  }
  c.beginPath();
  c.moveTo(px - pw * .74, py - ph * .6);
  c.quadraticCurveTo(px - pw * .3, py - ph * .96, px, py - ph * 1.18);
  c.quadraticCurveTo(px + pw * .3, py - ph * .96, px + pw * .74, py - ph * .6);
  c.quadraticCurveTo(px, py - ph * .8, px - pw * .74, py - ph * .6);
  c.closePath();
  c.fill();
  c.fillRect(px - S * .0015, py - ph * 1.3, S * .003, ph * .14);

  c.save();
  c.globalCompositeOperation = 'lighter';
  const pg = c.createRadialGradient(px, py - ph * .34, 0, px, py - ph * .34, S * .035);
  pg.addColorStop(0, 'rgba(255,205,130,.5)');
  pg.addColorStop(.4, 'rgba(255,190,110,.13)');
  pg.addColorStop(1, 'rgba(255,190,110,0)');
  c.fillStyle = pg;
  c.beginPath(); c.arc(px, py - ph * .34, S * .035, 0, 6.283); c.fill();
  for (let i = 0; i < 5; i++) {
    const ww = S * (.012 + i * .005);
    c.fillStyle = `rgba(255,200,120,${.1 - i * .016})`;
    c.fillRect(px - ww / 2, py + S * .012 + i * S * .016, ww, Math.max(1, S * .0016));
  }
  c.restore();

  // broken moon path on the water
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 15; i++) {
    const yy = .365 * h + i * .042 * h;
    const ww = S * (.018 + i * .011) * (1 + Math.sin(t * .8 + i) * .07);
    const a = .06 * (1 - i / 15);
    c.fillStyle = `rgba(222,238,182,${a})`;
    c.fillRect(mx - ww / 2 + Math.sin(t * .5 + i * 1.7) * S * .007, yy, ww, Math.max(1, S * .0016));
  }
  c.restore();

  // water scratches
  c.lineCap = 'butt';
  for (const st of s.streaks) {
    const yy = Y(st.y) + Math.sin(t * st.sp + st.x * 9) * S * .002;
    const len = st.w * w * (1 + Math.sin(t * .7 + st.x * 20) * .15);
    c.strokeStyle = `rgba(150,190,130,${st.a})`;
    c.lineWidth = Math.max(.6, S * .0012);
    c.beginPath();
    c.moveTo(X(st.x), yy);
    c.lineTo(X(st.x) + len, yy);
    c.stroke();
  }

  // lily pads
  for (const p of s.pads) {
    const cx = X(p.x) + Math.sin(t * .3 + p.rot) * S * .004;
    const cy = Y(p.y);
    const rx = p.r * S;
    const ry = rx * .36;
    c.beginPath();
    c.moveTo(cx, cy);
    c.ellipse(cx, cy, rx, ry, p.rot, p.gap * .5, 6.283 - p.gap * .5);
    c.closePath();
    c.fillStyle = p.tone > .5 ? 'rgba(31,54,33,.96)' : 'rgba(20,41,24,.96)';
    c.fill();
    c.strokeStyle = 'rgba(150,200,120,.1)';
    c.lineWidth = Math.max(.8, S * .0014);
    c.stroke();
    c.strokeStyle = 'rgba(180,220,140,.2)';
    c.beginPath();
    c.ellipse(cx, cy - ry * .32, rx * .48, ry * .34, p.rot, 0, 6.283);
    c.stroke();
  }

  // reeds
  for (const r of s.reeds) {
    const bx = r.x * w, by = h * 1.01, th = r.h * S;
    const sway = Math.sin(t * r.sp + r.phase) * S * .012;
    c.strokeStyle = 'rgba(5,12,7,.95)';
    c.lineWidth = Math.max(1.1, S * .0026);
    c.beginPath();
    c.moveTo(bx, by);
    c.quadraticCurveTo(bx + r.bend * S, by - th * .55, bx + sway + r.bend * S * .4, by - th);
    c.stroke();
    if (r.head) {
      c.fillStyle = 'rgba(62,52,30,.85)';
      c.beginPath();
      c.ellipse(bx + sway + r.bend * S * .4, by - th, S * .0042, S * .013, 0, 0, 6.283);
      c.fill();
    }
  }

  // dust
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const d of s.dust) {
    const dx = (d.x + Math.sin(t * d.sp + d.phase) * .01) * w;
    const dy = (d.y + Math.cos(t * d.sp * .7 + d.phase) * .006) * h;
    c.fillStyle = `rgba(200,235,160,${.04 + .04 * Math.sin(t * 1.3 + d.phase)})`;
    c.fillRect(dx, dy, d.size, d.size);
  }
  c.restore();

  // ripples
  for (const r of state.ripples) {
    const p = (t - r.t0) / r.dur;
    if (p < 0 || p > 1) continue;
    const rr = (r.r0 + p * r.spread) * S;
    const a = (1 - p) * (1 - p) * .55;
    c.strokeStyle = `rgba(196,240,150,${a})`;
    c.lineWidth = Math.max(.5, S * .0018 * (1 - p));
    c.beginPath();
    c.ellipse(X(r.x), Y(r.y), rr, rr * .36, 0, 0, 6.283);
    c.stroke();
    if (p < .6) {
      const rr2 = rr * .62;
      c.strokeStyle = `rgba(196,240,150,${a * .5})`;
      c.beginPath();
      c.ellipse(X(r.x), Y(r.y), rr2, rr2 * .36, 0, 0, 6.283);
      c.stroke();
    }
  }

  // nixies
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const n of s.nixies) {
    const nx = X(n.x);
    const ny = Y(n.y) + Math.sin(t * 1.6 + n.phase) * S * .006;
    const pulse = .55 + .45 * Math.sin(t * (1.2 + n.sp) + n.phase);
    const near = Math.max(0, 1 - Math.hypot((n.x - state.lx) * ar, n.y - state.ly) / .32);
    const rad = (4 + n.size * 5) * (.7 + pulse * .5) * (1 + near * 1.1) * (S / 900);
    const sprite = n.warm ? GLOW.warm : GLOW.green;
    c.globalAlpha = .55 + near * .3;
    c.drawImage(sprite, nx - rad * 2.7, ny - rad * 2.7, rad * 5.4, rad * 5.4);
    c.globalAlpha = 1;
    c.fillStyle = `rgba(255,255,225,${.55 + near * .35})`;
    c.beginPath();
    c.arc(nx, ny, Math.max(1.2, rad * .5), 0, 6.283);
    c.fill();
    c.fillStyle = `rgba(255,255,225,${.22 + near * .22})`;
    c.fillRect(nx - rad * .7, ny - .5, rad * 1.4, 1);
    c.fillRect(nx - .5, ny - rad * .7, 1, rad * 1.4);
    c.fillStyle = `rgba(${n.warm ? '255,190,110' : '200,255,110'},.12)`;
    c.beginPath();
    c.ellipse(nx, Y(n.y) + S * .018, rad * .8, rad * .25, 0, 0, 6.283);
    c.fill();
  }
  c.restore();

  // lantern
  const bx = X(state.lx);
  const by = Y(state.ly) + Math.sin(t * 1.15) * S * .006;
  const R = .3 * S;

  c.save();
  c.globalCompositeOperation = 'lighter';
  const lg = c.createRadialGradient(bx, by, 0, bx, by, R);
  lg.addColorStop(0, 'rgba(210,255,150,.16)');
  lg.addColorStop(.35, 'rgba(180,240,120,.07)');
  lg.addColorStop(1, 'rgba(150,220,100,0)');
  c.fillStyle = lg;
  c.beginPath(); c.arc(bx, by, R, 0, 6.283); c.fill();

  const rg = c.createLinearGradient(0, by, 0, by + h * .3);
  rg.addColorStop(0, 'rgba(200,255,140,.14)');
  rg.addColorStop(1, 'rgba(200,255,140,0)');
  c.fillStyle = rg;
  c.beginPath();
  c.ellipse(bx, by + h * .13, S * .012, h * .13, 0, 0, 6.283);
  c.fill();

  // broken reflection under the lantern
  for (let i = 0; i < 8; i++) {
    const yy = by + S * (.02 + i * .028);
    const ww = S * (.012 + i * .006) * (1 + Math.sin(t * 1.1 + i * 1.4) * .18);
    c.fillStyle = `rgba(210,255,150,${.11 * (1 - i / 8)})`;
    c.fillRect(bx - ww / 2 + Math.sin(t * .9 + i) * S * .006, yy, ww, Math.max(1, S * .0022));
  }

  const cg = c.createRadialGradient(bx, by, 0, bx, by, S * .032);
  cg.addColorStop(0, 'rgba(255,255,235,.98)');
  cg.addColorStop(.3, 'rgba(224,255,160,.9)');
  cg.addColorStop(1, 'rgba(170,230,100,0)');
  c.fillStyle = cg;
  c.beginPath(); c.arc(bx, by, S * .032, 0, 6.283); c.fill();
  c.restore();

  c.strokeStyle = 'rgba(232,255,196,.7)';
  c.lineWidth = Math.max(1, S * .0018);
  c.beginPath(); c.arc(bx, by, S * .015, 0, 6.283); c.stroke();
  c.strokeStyle = 'rgba(220,255,180,.18)';
  c.lineWidth = 1;
  c.beginPath(); c.arc(bx, by, S * .027, 0, 6.283); c.stroke();

  // broken railing
  c.fillStyle = '#030604';
  const posts = [[.015, .80], [.10, .82], [.20, .845]];
  for (const [px, py] of posts) c.fillRect(X(px) - S * .006, Y(py), S * .012, h - Y(py));
  const posts2 = [[.80, .845], [.90, .82], [.985, .80]];
  for (const [px, py] of posts2) c.fillRect(X(px) - S * .006, Y(py), S * .012, h - Y(py));

  c.strokeStyle = '#030604';
  c.lineCap = 'round';
  c.lineWidth = S * .012;
  c.beginPath();
  c.moveTo(X(-.01), Y(.79));
  c.quadraticCurveTo(X(.10), Y(.80), X(.22), Y(.85));
  c.stroke();
  c.beginPath();
  c.moveTo(X(.78), Y(.85));
  c.quadraticCurveTo(X(.90), Y(.80), X(1.01), Y(.79));
  c.stroke();

  c.strokeStyle = 'rgba(140,170,110,.13)';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(X(-.01), Y(.786));
  c.quadraticCurveTo(X(.10), Y(.796), X(.22), Y(.846));
  c.stroke();
  c.beginPath();
  c.moveTo(X(.78), Y(.846));
  c.quadraticCurveTo(X(.90), Y(.796), X(1.01), Y(.786));
  c.stroke();

  // vignette
  const vg = c.createRadialGradient(w * .5, h * .55, S * .15, w * .5, h * .55, Math.max(w, h) * .78);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(.6, 'rgba(2,5,3,.35)');
  vg.addColorStop(1, 'rgba(1,3,2,.9)');
  c.fillStyle = vg;
  c.fillRect(0, 0, w, h);
}

/* ---------- update ---------- */

function addRipple(x, y, r0, spread, dur, delay = 0) {
  state.ripples.push({ x, y, r0, spread, dur, t0: performance.now() / 1000 + delay });
}

function update(dt, t) {
  const s = state.scene;
  if (!s) return;

  const ar = state.w / state.h;
  const fast = state.keys.has('shift') ? 1.9 : 1;
  let vx = 0, vy = 0;
  if (state.keys.has('left')) vx -= 1;
  if (state.keys.has('right')) vx += 1;
  if (state.keys.has('up')) vy -= 1;
  if (state.keys.has('down')) vy += 1;

  if (vx || vy) {
    const n = Math.hypot(vx, vy);
    state.lx = clamp(state.lx + (vx / n) * dt * .33 * fast, .03, .97);
    state.ly = clamp(state.ly + (vy / n) * dt * .30 * fast, .34, .95);
    if (t - state.trailAt > .5) {
      state.trailAt = t;
      addRipple(state.lx, state.ly + .015, .004, .06, 2.1);
    }
  }

  for (const n of s.nixies) {
    n.x += (n.hx - n.x) * .55 * dt;
    n.y += (n.hy - n.y) * .55 * dt;
    n.x += Math.cos(t * .7 + n.phase) * .012 * dt;
    n.y += Math.sin(t * .55 + n.phase * 1.6) * .009 * dt;

    const dx = state.lx - n.x;
    const dy = state.ly - n.y;
    const d = Math.hypot(dx * ar, dy);
    if (d < .3) {
      const pull = 1 - d / .3;
      n.x += dx * pull * .85 * dt;
      n.y += dy * pull * .85 * dt;
      n.x += -dy * pull * .3 * dt;
      n.y += dx * pull * .3 * dt;
    }
  }

  state.ripples = state.ripples.filter((r) => t - r.t0 < r.dur);

  state.ambient -= dt;
  if (state.ambient <= 0) {
    state.ambient = 1.5 + Math.random() * 2.4;
    addRipple(.08 + Math.random() * .84, .42 + Math.random() * .52, .004, .1, 3.4);
  }

  let near = 0;
  for (const n of s.nixies) {
    if (Math.hypot((n.x - state.lx) * ar, n.y - state.ly) < .17) near++;
  }
  state.near = near;
}

/* ---------- readout ---------- */

function updateReadout() {
  $('seedOut').textContent = state.seed;
  $('seedMini').textContent = 'seed ' + state.seed;
  $('nixieOut').textContent = String(state.near).padStart(2, '0');
  $('rippleOut').textContent = String(state.ripples.length).padStart(2, '0');
  $('depthOut').textContent = (((state.ly - .34) / .61) * 9.4 + .4).toFixed(1) + ' m';
}

/* ---------- toast ---------- */

let toastTimer = 0;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2600);
}

/* ---------- seed + hash ---------- */

function setHash() {
  try {
    history.replaceState(null, '', '#s=' + state.seed);
  } catch (e) {
    location.hash = 's=' + state.seed;
  }
}

function loadSeed(raw) {
  const seed = (String(raw).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10)) || newSeed();
  state.seed = seed;
  state.scene = makeScene(seed);
  state.ripples.length = 0;
  state.lx = .5;
  state.ly = .62;
  try { localStorage.setItem('nixie.seed', seed); } catch (e) { /* private mode */ }
  updateReadout();
  document.title = 'Nixie Pond Pavilion · ' + seed;
}

/* ---------- actions ---------- */

function dropStone() {
  const t = performance.now() / 1000;
  state.ripples.push({ x: state.lx, y: state.ly, r0: .008, spread: .30, dur: 2.4, t0: t });
  state.ripples.push({ x: state.lx, y: state.ly, r0: .004, spread: .18, dur: 3.1, t0: t + .16 });
  dismissHint();
}

function reseed() {
  loadSeed(newSeed());
  setHash();
  toast('New pond grown · seed ' + state.seed);
}

async function copyLink() {
  setHash();
  const url = location.href.split('#')[0] + '#s=' + state.seed;
  let ok = false;
  try {
    await navigator.clipboard.writeText(url);
    ok = true;
  } catch (e) {
    ok = false;
  }
  if (ok) {
    toast('Link copied · seed ' + state.seed);
  } else {
    window.prompt('Copy this pond link:', url);
  }
}

async function exportPlate() {
  toast('Pressing the plate…');
  try { await document.fonts.ready; } catch (e) { /* fonts may be blocked */ }

  const W = 1600, SH = 880, H = 1040;
  const t = performance.now() / 1000;

  const sceneC = document.createElement('canvas');
  sceneC.width = W;
  sceneC.height = SH;
  render(sceneC.getContext('2d'), W, SH, t);

  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const x = out.getContext('2d');

  x.drawImage(sceneC, 0, 0);

  // inner hairline on the image
  x.strokeStyle = 'rgba(231,224,204,.5)';
  x.lineWidth = 2;
  x.strokeRect(16, 16, W - 32, SH - 32);

  // torn caption band
  x.fillStyle = '#e7e0cc';
  x.beginPath();
  x.moveTo(0, SH);
  for (let i = 0; i <= W; i += 32) {
    x.lineTo(i, SH - 12 + Math.sin(i * .045) * 6 + (Math.random() * 5 - 2.5));
  }
  x.lineTo(W, H);
  x.lineTo(0, H);
  x.closePath();
  x.fill();

  // caption
  x.fillStyle = '#0b0f07';
  x.textBaseline = 'alphabetic';
  x.font = '700 70px Anton, Impact, sans-serif';
  x.fillText('NIXIE POND PAVILION', 60, SH + 78);

  x.fillStyle = '#4a5540';
  x.font = '19px "Special Elite", "Courier New", monospace';
  const stamp = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  x.fillText(`A GENERATIVE PLATE · SEED ${state.seed} · ${stamp}`, 62, SH + 116);

  x.fillStyle = '#a63f1d';
  x.font = '600 26px Caveat, cursive';
  x.fillText('carry the lantern, keep what rises', 62, SH + 144);

  // stamp
  x.save();
  x.translate(W - 112, SH + 78);
  x.rotate(-.1);
  x.strokeStyle = 'rgba(166,63,29,.85)';
  x.lineWidth = 3;
  x.beginPath(); x.arc(0, 0, 46, 0, 6.283); x.stroke();
  x.beginPath(); x.arc(0, 0, 38, 0, 6.283); x.stroke();
  x.fillStyle = '#a63f1d';
  x.textAlign = 'center';
  x.font = '700 30px Anton, Impact, sans-serif';
  x.fillText('07', 0, 10);
  x.restore();

  // print grain
  for (let i = 0; i < 6000; i++) {
    x.fillStyle = `rgba(10,14,8,${Math.random() * .09})`;
    x.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5);
  }

  out.toBlob((blob) => {
    if (!blob) { toast('Export failed'); return; }
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = `nixie-pond-${state.seed}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast('Plate exported · ' + state.seed);
  }, 'image/png');
}

function dismissHint() {
  if (state.hintDone) return;
  state.hintDone = true;
  $('hint').classList.add('gone');
}

/* ---------- input ---------- */

const DIRS = {
  arrowleft: 'left', arrowright: 'right', arrowup: 'up', arrowdown: 'down',
  a: 'left', d: 'right', w: 'up', s: 'down'
};

window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;

  const tag = e.target.tagName;
  const onControl = tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || tag === 'TEXTAREA';
  const k = e.key.toLowerCase();

  if (k === 'shift') {
    state.keys.add('shift');
    return;
  }

  const dir = DIRS[k];
  if (dir) {
    e.preventDefault();
    state.keys.add(dir);
    dismissHint();
    return;
  }

  if (k === ' ') {
    if (onControl) return;
    e.preventDefault();
    dropStone();
    return;
  }

  if (k === 'enter') {
    if (onControl) return;
    e.preventDefault();
    exportPlate();
    return;
  }

  if (k === 'e') {
    e.preventDefault();
    exportPlate();
    return;
  }

  if (k === 'c') {
    e.preventDefault();
    copyLink();
    return;
  }

  if (k === 'r') {
    e.preventDefault();
    reseed();
    return;
  }
});

window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'shift') {
    state.keys.delete('shift');
    return;
  }
  const dir = DIRS[k];
  if (dir) state.keys.delete(dir);
});

window.addEventListener('blur', () => state.keys.clear());

document.querySelectorAll('[data-act]').forEach((b) => {
  b.addEventListener('click', () => {
    const act = b.dataset.act;
    if (act === 'ripple') dropStone();
    else if (act === 'export') exportPlate();
    else if (act === 'share') copyLink();
    else if (act === 'reseed') reseed();
    dismissHint();
  });
});

// pointer is a bonus, keyboard is the contract
let dragging = false;
function placeLantern(e) {
  state.lx = clamp(e.clientX / window.innerWidth, .03, .97);
  state.ly = clamp(e.clientY / window.innerHeight, .34, .95);
}
canvas.addEventListener('pointerdown', (e) => {
  dragging = true;
  placeLantern(e);
  canvas.setPointerCapture(e.pointerId);
  dismissHint();
});
canvas.addEventListener('pointermove', (e) => {
  if (dragging) placeLantern(e);
});
canvas.addEventListener('pointerup', () => { dragging = false; });
canvas.addEventListener('pointercancel', () => { dragging = false; });

/* ---------- boot ---------- */

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = window.innerWidth;
  const h = window.innerHeight;
  state.w = w;
  state.h = h;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

let last = performance.now();
let lastUi = 0;

function frame(now) {
  const t = now / 1000;
  let dt = (now - last) / 1000;
  last = now;
  dt = Math.min(dt, .05);

  update(dt, t);
  render(ctx, state.w, state.h, t);

  if (now - lastUi > 110) {
    updateReadout();
    lastUi = now;
  }
  requestAnimationFrame(frame);
}

function init() {
  resize();
  window.addEventListener('resize', resize);

  let stored = null;
  try { stored = localStorage.getItem('nixie.seed'); } catch (e) { /* private mode */ }
  const fromHash = new URLSearchParams(location.hash.slice(1)).get('s');
  loadSeed(fromHash || stored || newSeed());
  if (!fromHash) setHash();

  requestAnimationFrame(frame);

  setTimeout(() => dismissHint(), 11000);
}

window.addEventListener('hashchange', () => {
  const s = new URLSearchParams(location.hash.slice(1)).get('s');
  if (s && s.toUpperCase() !== state.seed) loadSeed(s);
});

init();
