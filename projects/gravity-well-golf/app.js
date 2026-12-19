/* Gravity Well Golf — slingshot mini-golf through warped spacetime. */
(() => {
  'use strict';

  // ---------- Palette (3 colors + black/white only) ----------
  const C = {
    ink: '#111111',
    paper: '#FFFDF6',
    pink: '#FF3D8B',
    cyan: '#00C2D1',
    yellow: '#FFD23F',
  };
  const RGBA = {
    ink: (a) => `rgba(17,17,17,${a})`,
    paper: (a) => `rgba(255,253,246,${a})`,
    pink: (a) => `rgba(255,61,139,${a})`,
    cyan: (a) => `rgba(0,194,209,${a})`,
    yellow: (a) => `rgba(255,210,63,${a})`,
  };
  const TAU = Math.PI * 2;

  // ---------- World & physics constants ----------
  const W = 680;
  const H = 680;
  const FIELD = { x: 30, y: 30, w: 620, h: 620, r: 28 };
  const BALL_R = 14;
  const CUP_R = 20;
  const MAX_PULL = 155;
  const MIN_PULL = 12;
  const HIT_RADIUS = 142;
  const MIN_SPEED = 340;
  const MAX_SPEED = 1500;
  const FRICTION = 1.08;
  const STOP_SPEED = 16;
  const REST_TIME = 0.14;
  const WALL_BOUNCE = 0.82;
  const BUMPER_BOUNCE = 0.92;
  const GRAV_K = 13500000;
  const MAX_GRAV = 1050;
  const FIXED_DT = 1 / 120;
  const MAX_SHOT_TIME = 8;
  const STEP_ROLLING = 0;
  const STEP_STOPPED = 1;
  const STEP_SUNK = 2;
  const STEP_CAUGHT = 3;

  const PAR = [2, 2, 2, 2, 2, 3, 3, 3, 3];
  const WELL_COUNTS = [1, 1, 2, 2, 3, 3, 3, 3, 4];
  const BUMPER_COUNTS = [0, 0, 1, 2, 2, 2, 3, 3, 3];
  const SEED_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const STORE = 'gwg:v1:';

  // ---------- Tiny helpers ----------
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pad2 = (n) => String(n).padStart(2, '0');
  const dist2 = (ax, ay, bx, by) => {
    const dx = ax - bx, dy = ay - by;
    return dx * dx + dy * dy;
  };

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
  const rngFor = (str) => mulberry32(hashStr(str));
  const rand = (rng, lo, hi) => lo + (hi - lo) * rng();
  const pick = (rng, arr) => arr[Math.floor(rng() * arr.length) % arr.length];

  function pointSegDist2(px, py, ax, ay, bx, by) {
    const abx = bx - ax, aby = by - ay;
    const l2 = abx * abx + aby * aby || 1;
    const t = clamp(((px - ax) * abx + (py - ay) * aby) / l2, 0, 1);
    const cx = ax + abx * t, cy = ay + aby * t;
    return (px - cx) * (px - cx) + (py - cy) * (py - cy);
  }

  function normalizeSeed(raw) {
    const s = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
    return s.length >= 3 ? s : '';
  }
  function prettySeed(seed) {
    const s = normalizeSeed(seed);
    return s.length === 6 ? `${s.slice(0, 3)}-${s.slice(3)}` : s;
  }
  function randomSeed() {
    const s = new Uint32Array(6);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(s);
    else for (let i = 0; i < 6; i++) s[i] = Math.floor(Math.random() * 4294967296);
    let out = '';
    for (let i = 0; i < 6; i++) out += SEED_ALPHABET[s[i] % SEED_ALPHABET.length];
    return out;
  }
  function starsFor(strokes, par) {
    if (strokes <= par) return 3;
    if (strokes === par + 1) return 2;
    return 1;
  }
  function speedForPull(pull) {
    return MIN_SPEED + (MAX_SPEED - MIN_SPEED) * clamp(pull / MAX_PULL, 0, 1);
  }

  // ---------- Physics ----------
  function bounceOff(fx, kind, x, y, nx, ny, speed) {
    if (fx) fx.bounce(kind, x, y, nx, ny, speed);
  }

  function collideWalls(b, fx) {
    const R = BALL_R, L = FIELD.x, T = FIELD.y;
    const Rt = FIELD.x + FIELD.w, Bt = FIELD.y + FIELD.h, RC = FIELD.r;
    const speed = Math.hypot(b.vx, b.vy);

    if (b.x < L + R) {
      b.x = L + R;
      if (b.vx < 0) { b.vx = -b.vx * WALL_BOUNCE; bounceOff(fx, 'wall', L, b.y, 1, 0, speed); }
    } else if (b.x > Rt - R) {
      b.x = Rt - R;
      if (b.vx > 0) { b.vx = -b.vx * WALL_BOUNCE; bounceOff(fx, 'wall', Rt, b.y, -1, 0, speed); }
    }
    if (b.y < T + R) {
      b.y = T + R;
      if (b.vy < 0) { b.vy = -b.vy * WALL_BOUNCE; bounceOff(fx, 'wall', b.x, T, 0, 1, speed); }
    } else if (b.y > Bt - R) {
      b.y = Bt - R;
      if (b.vy > 0) { b.vy = -b.vy * WALL_BOUNCE; bounceOff(fx, 'wall', b.x, Bt, 0, -1, speed); }
    }

    const maxR = RC - R;
    const corners = [
      [L + RC, T + RC, -1, -1],
      [Rt - RC, T + RC, 1, -1],
      [L + RC, Bt - RC, -1, 1],
      [Rt - RC, Bt - RC, 1, 1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      if ((b.x - cx) * sx <= 0 || (b.y - cy) * sy <= 0) continue;
      const dx = b.x - cx, dy = b.y - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 <= maxR * maxR || d2 < 1e-6) continue;
      const d = Math.sqrt(d2);
      const nx = dx / d, ny = dy / d;
      b.x = cx + nx * maxR;
      b.y = cy + ny * maxR;
      const vn = b.vx * nx + b.vy * ny;
      if (vn > 0) {
        b.vx -= (1 + WALL_BOUNCE) * vn * nx;
        b.vy -= (1 + WALL_BOUNCE) * vn * ny;
        bounceOff(fx, 'wall', cx + nx * RC, cy + ny * RC, nx, ny, speed);
      }
    }
  }

  // One fixed physics step. Returns STEP_*; fx is optional (solver passes null).
  function stepBall(b, hole, dt, fx) {
    for (const w of hole.wells) {
      const dx = w.x - b.x, dy = w.y - b.y;
      const d2 = dx * dx + dy * dy;
      if (d2 <= w.core * w.core) return STEP_CAUGHT;
      const d = Math.sqrt(d2);
      let a = (GRAV_K * w.mass) / Math.max(d2, w.core * w.core * 1.7);
      if (a > MAX_GRAV) a = MAX_GRAV;
      b.vx += (dx / d) * a * dt;
      b.vy += (dy / d) * a * dt;
    }

    const drag = Math.exp(-FRICTION * dt);
    b.vx *= drag;
    b.vy *= drag;
    b.x += b.vx * dt;
    b.y += b.vy * dt;

    collideWalls(b, fx);

    for (const bp of hole.bumpers) {
      const dx = b.x - bp.x, dy = b.y - bp.y;
      const minD = BALL_R + bp.r;
      const d2 = dx * dx + dy * dy;
      if (d2 >= minD * minD) continue;
      const d = Math.sqrt(d2) || 0.001;
      const nx = dx / d, ny = dy / d;
      b.x = bp.x + nx * minD;
      b.y = bp.y + ny * minD;
      const vn = b.vx * nx + b.vy * ny;
      if (vn < 0) {
        const speed = Math.hypot(b.vx, b.vy);
        b.vx -= (1 + BUMPER_BOUNCE) * vn * nx;
        b.vy -= (1 + BUMPER_BOUNCE) * vn * ny;
        bounceOff(fx, 'bumper', bp.x + nx * bp.r, bp.y + ny * bp.r, nx, ny, speed);
      }
    }

    for (const w of hole.wells) {
      const dx = b.x - w.x, dy = b.y - w.y;
      if (dx * dx + dy * dy <= w.core * w.core) return STEP_CAUGHT;
    }

    const cdx = b.x - hole.cup.x, cdy = b.y - hole.cup.y;
    if (cdx * cdx + cdy * cdy < CUP_R * CUP_R) return STEP_SUNK;

    const speed = Math.hypot(b.vx, b.vy);
    if (speed < STOP_SPEED) {
      b.rest += dt;
      if (b.rest >= REST_TIME) { b.vx = 0; b.vy = 0; return STEP_STOPPED; }
    } else {
      b.rest = 0;
    }
    return STEP_ROLLING;
  }

  function makeBall(x, y) {
    return { x, y, vx: 0, vy: 0, rest: 0, trail: [], rot: 0, spin: 0 };
  }

  // ---------- Procedural holes ----------
  function tryBuildHole(seed, index, attempt) {
    const rng = rngFor(`${seed}|hole${index}|try${attempt}`);
    const intro = index === 0;

    const tee = intro
      ? { x: 340 + rand(rng, -48, 48), y: rand(rng, 568, 586) }
      : { x: rand(rng, 114, 566), y: rand(rng, 550, 588) };

    let cup = { x: 340, y: 130 };
    for (let tr = 0; tr < 12; tr++) {
      cup = {
        x: intro ? 340 + rand(rng, -58, 58) : rand(rng, 104, 576),
        y: intro ? rand(rng, 108, 158) : rand(rng, 102, 128 + index * 12),
      };
      if (dist2(tee.x, tee.y, cup.x, cup.y) > 300 * 300) break;
    }

    const wells = [];
    for (let wi = 0; wi < WELL_COUNTS[index]; wi++) {
      for (let tr = 0; tr < 95; tr++) {
        let r, mass, x, y;
        if (intro && wi === 0) {
          r = rand(rng, 54, 62);
          mass = rand(rng, 0.82, 0.98);
          const side = rng() < 0.5 ? -1 : 1;
          x = clamp(340 + side * rand(rng, 160, 205), FIELD.x + r + 24, FIELD.x + FIELD.w - r - 24);
          y = rand(rng, 315, 430);
        } else {
          r = rand(rng, 46, Math.min(76, 64 + index * 1.8));
          mass = Math.min(1.2, rand(rng, 0.78, 1.08) + index * 0.018);
          x = rand(rng, FIELD.x + r + 24, FIELD.x + FIELD.w - r - 24);
          y = rand(rng, FIELD.y + r + 24, FIELD.y + FIELD.h - r - 32);
        }
        if (dist2(x, y, tee.x, tee.y) < (r + 112) ** 2) continue;
        if (dist2(x, y, cup.x, cup.y) < (r + 84) ** 2) continue;
        if (wells.some((o) => dist2(x, y, o.x, o.y) < (r + o.r + 42) ** 2)) continue;
        if (index <= 3) {
          const clear = r + (intro ? 78 : 34);
          if (pointSegDist2(x, y, tee.x, tee.y, cup.x, cup.y) < clear * clear) continue;
        }
        wells.push({
          x, y, r, core: Math.max(9.5, r * 0.23), mass,
          spin: (rng() < 0.5 ? -1 : 1) * (0.34 + rng() * 0.24),
          phase: rng() * TAU,
        });
        break;
      }
    }

    const bumpers = [];
    for (let bi = 0; bi < BUMPER_COUNTS[index]; bi++) {
      for (let tr = 0; tr < 95; tr++) {
        const br = rand(rng, 16, 23);
        const x = rand(rng, FIELD.x + br + 26, FIELD.x + FIELD.w - br - 26);
        const y = rand(rng, FIELD.y + br + 120, tee.y - 118);
        if (dist2(x, y, tee.x, tee.y) < (br + 112) ** 2) continue;
        if (dist2(x, y, cup.x, cup.y) < (br + 92) ** 2) continue;
        if (wells.some((w) => dist2(x, y, w.x, w.y) < (w.r + br + 32) ** 2)) continue;
        if (bumpers.some((o) => dist2(x, y, o.x, o.y) < (br + o.r + 36) ** 2)) continue;
        const clear = br + 44;
        if (pointSegDist2(x, y, tee.x, tee.y, cup.x, cup.y) < clear * clear) continue;
        bumpers.push({
          x, y, r: br, rot: rng() * TAU, phase: rng() * TAU,
          spin: (rng() < 0.5 ? -1 : 1) * (0.55 + rng() * 0.35),
        });
        break;
      }
    }

    return { index, seed, par: PAR[index], tee, cup, wells, bumpers };
  }

  const SOLVER_ANGLES = 46;
  const SOLVER_PULLS = [0.28, 0.44, 0.62, 0.82, 1.0].map((p) => p * MAX_PULL);

  function shotSinks(hole, angle, pull) {
    const speed = speedForPull(pull);
    const b = { x: hole.tee.x, y: hole.tee.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, rest: 0 };
    for (let i = 0; i < 760; i++) {
      const res = stepBall(b, hole, FIXED_DT, null);
      if (res === STEP_SUNK) return true;
      if (res === STEP_CAUGHT || res === STEP_STOPPED) return false;
    }
    return false;
  }

  function isSolvable(hole) {
    const base = Math.atan2(hole.cup.y - hole.tee.y, hole.cup.x - hole.tee.x);
    for (let k = 0; k < SOLVER_ANGLES; k++) {
      const off = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (TAU / SOLVER_ANGLES);
      const angle = base + off;
      for (const pull of SOLVER_PULLS) {
        if (shotSinks(hole, angle, pull)) return true;
      }
    }
    return false;
  }

  function fallbackHole(seed, index) {
    const rng = rngFor(`${seed}|fallback|${index}`);
    const side = index % 2 ? 1 : -1;
    const r = 54;
    const wells = [{
      x: 340 + side * 212, y: 352, r, core: r * 0.23, mass: 0.76,
      spin: side * 0.4, phase: rng() * TAU,
    }];
    return {
      index, seed, par: PAR[index],
      tee: { x: 340, y: 578 }, cup: { x: 340, y: 132 },
      wells, bumpers: [],
    };
  }

  function generateHole(seed, index) {
    for (let attempt = 0; attempt < 10; attempt++) {
      const hole = tryBuildHole(seed, index, attempt);
      if (hole.wells.length && isSolvable(hole)) return hole;
    }
    return fallbackHole(seed, index);
  }

  // ---------- State & DOM refs ----------
  const state = {
    seed: '', holeIndex: 0, hole: null, results: Array(9).fill(null),
    ball: makeBall(340, 580), status: 'aim', strokes: 0,
    drag: null, preview: null, shotStart: { x: 340, y: 580 }, shotTime: 0,
    particles: [], shake: 0, time: 0, holedAt: 0, overlayShown: false,
    muted: false,
  };
  const ui = {};
  const holeCache = new Map();
  let acc = 0, lastTs = 0, dpr = 1, staticLayer = null;

  // ---------- Storage ----------
  function storeGet(k) {
    try { if (typeof localStorage !== 'undefined') return localStorage.getItem(STORE + k); } catch (e) {}
    return null;
  }
  function storeSet(k, v) {
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(STORE + k, v); } catch (e) {}
  }
  function readCourse(seed) {
    const raw = storeGet('course:' + seed);
    if (!raw) return null;
    try {
      const data = JSON.parse(raw);
      if (!data || !Array.isArray(data.results)) return null;
      return Array.from({ length: 9 }, (_, i) => {
        const r = data.results[i];
        if (r && Number.isFinite(r.strokes) && r.strokes > 0 && Number.isFinite(r.stars) && r.stars >= 1 && r.stars <= 3) {
          return { strokes: Math.round(r.strokes), stars: Math.round(r.stars) };
        }
        return null;
      });
    } catch (e) { return null; }
  }
  function saveCourse() {
    storeSet('course:' + state.seed, JSON.stringify({ results: state.results }));
  }

  // ---------- Seed / URL ----------
  function seedFromUrl() {
    if (typeof location === 'undefined') return '';
    let raw = '';
    try {
      const h = decodeURIComponent(location.hash.replace(/^#/, ''));
      const m = h.match(/(?:^|&)seed=([A-Za-z0-9]{3,12})/);
      if (m) raw = m[1];
      else {
        const q = new URLSearchParams(location.search).get('seed');
        if (q) raw = q;
      }
    } catch (e) {}
    return normalizeSeed(raw);
  }
  function writeHash(seed) {
    if (typeof location === 'undefined' || typeof history === 'undefined') return;
    if (seedFromUrl() === seed) return;
    try { history.replaceState(null, '', '#seed=' + seed); }
    catch (e) { try { location.hash = 'seed=' + seed; } catch (e2) {} }
  }

  // ---------- Sound (tiny WebAudio synth) ----------
  const audio = {
    ctx: null,
    lastTick: 0,
    ensure() {
      if (state.muted || typeof window === 'undefined') return null;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        if (!this.ctx) this.ctx = new AC();
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return this.ctx;
      } catch (e) { return null; }
    },
    blip(freq, dur, type, vol, slideTo) {
      const ac = this.ensure();
      if (!ac) return;
      try {
        const t = ac.currentTime;
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, t);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol || 0.04, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g);
        g.connect(ac.destination);
        o.start(t);
        o.stop(t + dur + 0.03);
      } catch (e) {}
    },
    launch(power) { this.blip(170 + power * 150, 0.16, 'triangle', 0.055, 480 + power * 320); },
    tick(strength) {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now - this.lastTick < 45) return;
      this.lastTick = now;
      const s = clamp(strength || 0.5, 0.1, 1);
      this.blip(140 + s * 80, 0.05, 'square', 0.012 + s * 0.014, 80);
    },
    sink() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        setTimeout(() => this.blip(f, 0.16, 'triangle', 0.05, 0), i * 75);
      });
    },
    caught() { this.blip(280, 0.32, 'sawtooth', 0.035, 65); },
    click() { this.blip(520, 0.05, 'square', 0.018, 420); },
  };

  // ---------- Toast, HUD, scorecard ----------
  let toastTimer = 0;
  function toast(msg) {
    if (!ui.toast) return;
    ui.toast.textContent = msg;
    ui.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ui.toast.classList.remove('show'), 2000);
  }
  const starString = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

  function updateHUD(pop) {
    if (!ui.hudHole) return;
    ui.hudHole.textContent = `${pad2(state.holeIndex + 1)} / 09`;
    ui.hudPar.textContent = state.hole ? state.hole.par : 2;
    ui.hudStrokes.textContent = state.strokes;
    const done = state.results[state.holeIndex];
    const stars = done && (state.status === 'holed' || state.status === 'done')
      ? done.stars
      : starsFor(state.strokes, state.hole ? state.hole.par : 2);
    ui.hudStars.innerHTML = [0, 1, 2].map((i) => `<span class="${i < stars ? 'on' : ''}">★</span>`).join('');
    ui.hudStars.setAttribute('aria-label', `${stars} of 3 stars`);
    if (pop) {
      popEl(ui.hudStrokes);
      popEl(ui.hudStars);
    }
    const totalStars = state.results.reduce((n, r) => n + (r ? r.stars : 0), 0);
    const totalStrokes = state.results.reduce((n, r) => n + (r ? r.strokes : 0), 0);
    ui.totalStarsPill.innerHTML = `★ ${totalStars}<span class="of">/27</span>`;
    ui.totalStrokes.textContent = totalStrokes;
    renderScorecard();
  }
  function popEl(el) {
    if (!el) return;
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }
  function renderScorecard() {
    if (!ui.scoreGrid) return;
    let html = '';
    for (let i = 0; i < 9; i++) {
      const r = state.results[i];
      const current = i === state.holeIndex;
      const done = !!r;
      let starsText;
      let dim = false;
      if (done) starsText = starString(r.stars);
      else if (current) starsText = starString(starsFor(state.strokes, PAR[i]));
      else { starsText = '· · ·'; dim = true; }
      const cls = ['score-cell', done ? 'is-done' : '', current ? 'is-current' : '', (!done && !current) ? 'is-pending' : ''].filter(Boolean).join(' ');
      const label = `Hole ${i + 1}, par ${PAR[i]}, ${done ? r.stars + ' stars' : current ? 'current hole' : 'not played'}`;
      html += `<div class="${cls}" aria-label="${label}"><span class="cell-num">${pad2(i + 1)}</span><span class="cell-par">PAR ${PAR[i]}</span><span class="cell-stars${dim ? ' is-dim' : ''}">${starsText}</span></div>`;
    }
    ui.scoreGrid.innerHTML = html;
  }

  // ---------- Overlay ----------
  function hideOverlay() {
    if (!ui.overlay) return;
    ui.overlay.hidden = true;
    ui.overlay.classList.remove('show');
    state.overlayShown = false;
  }
  function showOverlay() {
    if (!state.hole) return;
    const final = state.results.every(Boolean);
    let kicker, title, earned, score, desc, primaryLabel, primaryFn, secondaryLabel = '';
    if (final) {
      const totalStars = state.results.reduce((n, r) => n + r.stars, 0);
      const totalStrokes = state.results.reduce((n, r) => n + r.strokes, 0);
      const tier = totalStars >= 23 ? 3 : totalStars >= 16 ? 2 : 1;
      const titles = ['ROOKIE COSMONAUT!', 'ORBIT ENGINEER!', 'GRAVITY GRANDMASTER!'];
      const lines = [
        'A solid lap around the wells. The stars want more.',
        'Sharp shooting through heavy spacetime.',
        'The wells bend. You bend them better.',
      ];
      kicker = 'COURSE COMPLETE';
      title = titles[tier - 1];
      earned = tier;
      score = `★ ${totalStars} / 27`;
      desc = `${totalStrokes} strokes · Par 21 · Seed ${prettySeed(state.seed)}. ${lines[tier - 1]}`;
      primaryLabel = 'NEW COURSE →';
      primaryFn = () => { newCourse(); };
      secondaryLabel = 'REPLAY THIS SEED';
    } else {
      const idx = state.holeIndex;
      const r = state.results[idx];
      const strokes = r ? r.strokes : state.strokes;
      const stars = r ? r.stars : starsFor(strokes, PAR[idx]);
      kicker = `HOLE ${pad2(idx + 1)} COMPLETE`;
      title = strokes === 1 ? 'HOLE-IN-ONE!' : stars === 3 ? 'ON PAR!' : 'SUNK IT!';
      earned = stars;
      score = `${strokes} STROKE${strokes === 1 ? '' : 'S'} · PAR ${PAR[idx]}`;
      desc = stars === 3
        ? (strokes === 1 ? 'A single swing through curved space. Legendary.' : 'Clean line, perfect read. The wells never stood a chance.')
        : stars === 2
          ? 'One over par. The wells nibbled, but you finished.'
          : 'The wells got a bite. Next hole is yours for the taking.';
      primaryLabel = 'NEXT HOLE →';
      primaryFn = () => { hideOverlay(); audio.click(); startHole(idx + 1, false); };
    }
    ui.overlayKicker.textContent = kicker;
    ui.overlayTitle.textContent = title;
    ui.overlayStars.innerHTML = [0, 1, 2].map((i) =>
      `<span class="ov-star${i < earned ? ' earned' : ''}" style="--d:${0.06 + i * 0.13}s">★</span>`
    ).join('');
    ui.overlayScore.textContent = score;
    ui.overlayDesc.textContent = desc;
    ui.overlayPrimary.textContent = primaryLabel;
    ui.overlayPrimary.onclick = primaryFn;
    ui.overlaySecondary.hidden = !secondaryLabel;
    if (secondaryLabel) {
      ui.overlaySecondary.textContent = secondaryLabel;
      ui.overlaySecondary.onclick = () => { replayCourse(); };
    }
    state.overlayShown = true;
    ui.overlay.hidden = false;
    ui.overlay.classList.remove('show');
    void ui.overlay.offsetWidth;
    ui.overlay.classList.add('show');
    try { ui.overlayCard.focus({ preventScroll: true }); } catch (e) {}
  }

  // ---------- Rendering helpers ----------
  let ctx = null;

  function roundRectPath(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function starPath(c, x, y, spikes, outer, inner) {
    c.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const rr = i % 2 === 0 ? outer : inner;
      const a = -Math.PI / 2 + (i * Math.PI) / spikes;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
  }

  function syncCanvasDPI() {
    if (!ui.canvas) return;
    dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
    ui.canvas.width = Math.round(W * dpr);
    ui.canvas.height = Math.round(H * dpr);
    ctx = ui.canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawTeePad(c, tee) {
    c.save();
    c.translate(tee.x, tee.y);
    c.rotate(-0.07);
    roundRectPath(c, -27, -22, 60, 50, 14);
    c.fillStyle = C.ink;
    c.fill();
    roundRectPath(c, -30, -25, 60, 50, 14);
    c.fillStyle = C.cyan;
    c.fill();
    c.strokeStyle = C.ink;
    c.lineWidth = 4;
    c.stroke();
    c.strokeStyle = C.ink;
    c.lineWidth = 3;
    c.lineCap = 'round';
    for (const sx of [-1, 1]) {
      for (let i = -1; i <= 1; i++) {
        c.beginPath();
        c.moveTo(sx * 22, i * 9 - 3.5);
        c.lineTo(sx * 22, i * 9 + 3.5);
        c.stroke();
      }
    }
    c.restore();
  }

  function buildStaticLayer() {
    if (!state.hole || typeof document === 'undefined') return;
    const layer = document.createElement('canvas');
    layer.width = Math.round(W * dpr);
    layer.height = Math.round(H * dpr);
    const s = layer.getContext('2d');
    s.setTransform(dpr, 0, 0, dpr, 0, 0);
    s.fillStyle = C.paper;
    s.fillRect(0, 0, W, H);

    const F = FIELD;
    const flip = state.holeIndex % 2 ? -1 : 1;
    s.save();
    roundRectPath(s, F.x, F.y, F.w, F.h, F.r);
    s.clip();
    s.fillStyle = C.paper;
    s.fillRect(F.x, F.y, F.w, F.h);

    // Low-contrast Memphis shapes inside the board, behind the play objects.
    s.globalAlpha = 0.20;
    s.fillStyle = C.yellow;
    s.beginPath();
    s.arc(F.x + F.w - 24, F.y + 18, 152, 0, TAU);
    s.fill();
    s.globalAlpha = 0.17;
    s.fillStyle = C.cyan;
    s.beginPath();
    s.arc(F.x + 10, F.y + F.h - 12, 126, 0, TAU);
    s.fill();
    s.globalAlpha = 0.14;
    s.fillStyle = C.pink;
    s.beginPath();
    s.arc(F.x + (flip > 0 ? 88 : F.w - 88), F.y + 226, 78, 0, TAU);
    s.fill();
    s.globalAlpha = 1;

    // Wavy line
    s.strokeStyle = C.ink;
    s.globalAlpha = 0.075;
    s.lineWidth = 12;
    s.lineCap = 'round';
    s.beginPath();
    for (let xx = F.x + 26; xx <= F.x + F.w - 26; xx += 8) {
      const yy = F.y + 366 + Math.sin(xx / 42 + state.holeIndex * 1.7) * 24;
      if (xx === F.x + 26) s.moveTo(xx, yy); else s.lineTo(xx, yy);
    }
    s.stroke();
    s.globalAlpha = 1;

    // Dot grid
    s.fillStyle = RGBA.ink(0.11);
    for (let yy = F.y + 16; yy < F.y + F.h; yy += 26) {
      for (let xx = F.x + 16; xx < F.x + F.w; xx += 26) {
        s.beginPath();
        s.arc(xx, yy, 1.35, 0, TAU);
        s.fill();
      }
    }

    // Little corner star
    s.save();
    s.translate(F.x + F.w - 33, F.y + F.h - 33);
    s.rotate(0.2);
    s.globalAlpha = 0.55;
    s.fillStyle = C.pink;
    s.strokeStyle = C.ink;
    s.lineWidth = 2.5;
    s.lineJoin = 'round';
    starPath(s, 0, 0, 5, 13, 5.5);
    s.fill();
    s.stroke();
    s.restore();
    s.restore();

    // Board outline
    roundRectPath(s, F.x, F.y, F.w, F.h, F.r);
    s.strokeStyle = C.ink;
    s.lineWidth = 4.5;
    s.stroke();

    drawTeePad(s, state.hole.tee);
    staticLayer = layer;
  }

  function drawWell(w, t) {
    const x = w.x, y = w.y, r = w.r;
    const rot = t * w.spin + w.phase * 0.25;
    const dir = w.spin > 0 ? 1 : -1;

    const halo = ctx.createRadialGradient(x, y, w.core * 0.5, x, y, r * 2.55);
    halo.addColorStop(0, RGBA.pink(0.30));
    halo.addColorStop(0.42, RGBA.pink(0.12));
    halo.addColorStop(1, RGBA.pink(0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.55, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = RGBA.ink(0.30);
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 8]);
    ctx.lineDashOffset = -t * 9 * dir;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.13, 0, TAU);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = C.yellow;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4.5;
    ctx.stroke();

    // Spiral arms, clipped to the yellow disc
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r - 3, 0, TAU);
    ctx.clip();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    for (let arm = 0; arm < 3; arm++) {
      ctx.beginPath();
      for (let k = 0; k <= 20; k++) {
        const rr = r * (0.26 + 0.68 * (k / 20));
        const ang = arm * TAU / 3 + rot + k * 0.105;
        const px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 9]);
    ctx.lineDashOffset = -t * 18 * dir;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.72, 0, TAU);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(x, y, r * 0.43, 0, TAU);
    ctx.fillStyle = C.pink;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, w.core, 0, TAU);
    ctx.fillStyle = C.ink;
    ctx.fill();

    // Orbiting specks
    for (let i = 0; i < 2; i++) {
      const rr = r * (i === 0 ? 0.61 : 0.88);
      const ang = t * (1.5 * dir) * (i === 0 ? 1 : 0.72) + w.phase + i * Math.PI;
      const px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr;
      ctx.beginPath();
      ctx.arc(px, py, i === 0 ? 4.2 : 3.2, 0, TAU);
      ctx.fillStyle = i === 0 ? C.paper : C.cyan;
      ctx.fill();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
  }

  function drawCupBase(cup, t) {
    const wob = 46 + 2 * Math.sin(t * 1.3);
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * TAU;
      const rr = wob + 5 * Math.cos(a * 10 + t * 0.55);
      const px = cup.x + Math.cos(a) * rr, py = cup.y + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = C.cyan;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.save();
    ctx.strokeStyle = RGBA.ink(0.4);
    ctx.lineWidth = 2.2;
    ctx.setLineDash([4, 7]);
    ctx.beginPath();
    ctx.arc(cup.x, cup.y, 30 + Math.sin(t * 1.3) * 1.5, 0, TAU);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cup.x, cup.y, 23, 0, TAU);
    ctx.fillStyle = C.yellow;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cup.x, cup.y, 14.5, 0, TAU);
    ctx.fillStyle = C.ink;
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = C.paper;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cup.x, cup.y, 18.7, -2.5, -1.75);
    ctx.stroke();
    ctx.restore();
  }

  function drawFlag(cup, t) {
    const poleX = cup.x + 3;
    const wave = Math.sin(t * 3.4) * 3.2;
    ctx.save();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(poleX, cup.y - 2);
    ctx.lineTo(poleX, cup.y - 66);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(poleX, cup.y - 66);
    ctx.quadraticCurveTo(poleX + 20, cup.y - 66 + wave, poleX + 44 + wave, cup.y - 53 + wave * 0.4);
    ctx.quadraticCurveTo(poleX + 22, cup.y - 46 + wave * 0.4, poleX, cup.y - 39);
    ctx.closePath();
    ctx.fillStyle = C.pink;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(poleX + 17, cup.y - 53, 4.2, 0, TAU);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(poleX, cup.y - 68, 4.5, 0, TAU);
    ctx.fillStyle = C.yellow;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  function drawBumper(bp, t) {
    ctx.save();
    ctx.translate(bp.x, bp.y);
    ctx.rotate(bp.rot + t * bp.spin * 0.15);

    ctx.beginPath();
    ctx.arc(0, 0, bp.r, 0, TAU);
    ctx.fillStyle = C.cyan;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4.5;
    ctx.stroke();

    ctx.save();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, bp.r - 5, 0, TAU);
    ctx.stroke();
    ctx.restore();

    starPath(ctx, 0, 0, 5, bp.r * 0.6, bp.r * 0.27);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function drawPreview(t) {
    if (!state.drag || !state.preview || state.status !== 'aim') return;
    const pv = state.preview;
    const pts = pv.points || [];
    if (!pts.length) return;
    ctx.save();
    for (let i = 1; i < pts.length; i++) {
      ctx.globalAlpha = 0.72 * (1 - (i / pts.length) * 0.58);
      ctx.fillStyle = C.ink;
      ctx.beginPath();
      ctx.arc(pts[i].x, pts[i].y, i % 3 === 0 ? 2.7 : 1.9, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const last = pts[pts.length - 1];
    if (pv.result === 'sunk') {
      ctx.beginPath();
      ctx.arc(last.x, last.y, 10, 0, TAU);
      ctx.fillStyle = C.yellow;
      ctx.fill();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(last.x, last.y, 3.4, 0, TAU);
      ctx.fillStyle = C.ink;
      ctx.fill();
    } else if (pv.result === 'caught') {
      ctx.lineCap = 'round';
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(last.x - 7, last.y - 7); ctx.lineTo(last.x + 7, last.y + 7);
      ctx.moveTo(last.x + 7, last.y - 7); ctx.lineTo(last.x - 7, last.y + 7);
      ctx.stroke();
      ctx.strokeStyle = C.pink;
      ctx.lineWidth = 3.4;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(last.x, last.y, 4.5, 0, TAU);
      ctx.fillStyle = C.paper;
      ctx.fill();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    const b = state.ball;
    const pullLen = Math.hypot(state.drag.pullX, state.drag.pullY);
    if (pullLen > 2) {
      const ux = state.drag.pullX / pullLen, uy = state.drag.pullY / pullLen;
      const ax = b.x - state.drag.pullX, ay = b.y - state.drag.pullY;

      ctx.lineCap = 'round';
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.strokeStyle = C.paper;
      ctx.lineWidth = 2.6;
      ctx.setLineDash([3, 7]);
      ctx.lineDashOffset = -t * 20;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(ax, ay, 7, 0, TAU);
      ctx.fillStyle = C.paper;
      ctx.fill();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 3;
      ctx.stroke();

      const sx = b.x + ux * (BALL_R + 6), sy = b.y + uy * (BALL_R + 6);
      const arrowLen = 34 + pv.power * 62;
      const ex = sx + ux * arrowLen, ey = sy + uy * arrowLen;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.strokeStyle = C.pink;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      const hx = -uy, hy = ux, hw = 9;
      ctx.beginPath();
      ctx.moveTo(ex + ux * 14, ey + uy * 14);
      ctx.lineTo(ex + hx * hw, ey + hy * hw);
      ctx.lineTo(ex - hx * hw, ey - hy * hw);
      ctx.closePath();
      ctx.fillStyle = C.pink;
      ctx.fill();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTrail() {
    const tr = state.ball.trail || [];
    if (tr.length < 2) return;
    ctx.save();
    ctx.fillStyle = C.pink;
    for (let i = 0; i < tr.length; i++) {
      const a = (i + 1) / tr.length;
      ctx.globalAlpha = 0.22 * a;
      ctx.beginPath();
      ctx.arc(tr[i].x, tr[i].y, 3.2 + 4 * a, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBallShape(x, y, rad, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.arc(2.5, 4, rad, 0, TAU);
    ctx.fillStyle = RGBA.ink(0.18);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, TAU);
    ctx.fillStyle = C.pink;
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.rotate(rot || 0);
    ctx.fillStyle = C.paper;
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(5.5, -6, 3.3, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.arc(-7, 5, 2.2, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.5;
    ctx.beginPath(); ctx.arc(7.5, 7, 1.4, 0, TAU); ctx.fill();
    ctx.restore();

    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, TAU);
    ctx.stroke();

    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = C.paper;
    ctx.beginPath();
    ctx.ellipse(-5, -6.5, 4.2, 2.7, -0.65, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function drawBall(t) {
    const b = state.ball;
    if (state.status === 'done') return;
    if (state.status === 'holed') {
      const p = clamp((state.time - state.holedAt) / 0.42, 0, 1);
      const ease = p * p;
      const x = b.x + (state.hole.cup.x - b.x) * ease;
      const y = b.y + (state.hole.cup.y - b.y) * ease;
      const rad = BALL_R * (1 - ease * 0.92);
      if (p < 1) drawBallShape(x, y, rad, b.rot);
      return;
    }
    if (state.status === 'aim' && !state.drag) {
      const pul = 0.5 + 0.5 * Math.sin(t * 5);
      ctx.save();
      ctx.strokeStyle = C.ink;
      ctx.globalAlpha = state.strokes === 0 ? 0.5 : 0.28;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 6]);
      ctx.lineDashOffset = -t * 10;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 24 + pul * 5, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    drawBallShape(b.x, b.y, BALL_R, b.rot);
  }

  // ---------- Particles ----------
  function spawnBurst(x, y, opts) {
    const o = Object.assign({
      count: 12,
      colors: [C.ink, C.paper, C.yellow, C.pink, C.cyan],
      speed: [120, 340],
      life: [0.35, 0.8],
      size: [3, 6.5],
      shapes: ['circle', 'square', 'star'],
      spread: [0, TAU],
      drag: 2.2,
    }, opts || {});
    for (let i = 0; i < o.count; i++) {
      const a = rand(Math.random, o.spread[0], o.spread[1]);
      const sp = rand(Math.random, o.speed[0], o.speed[1]);
      const life = rand(Math.random, o.life[0], o.life[1]);
      state.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life, maxLife: life,
        size: rand(Math.random, o.size[0], o.size[1]),
        color: pick(Math.random, o.colors),
        shape: pick(Math.random, o.shapes),
        rot: Math.random() * TAU,
        vr: (Math.random() - 0.5) * 11,
        drag: o.drag,
      });
    }
    if (state.particles.length > 240) state.particles.splice(0, state.particles.length - 240);
  }

  function updateParticles(dt) {
    if (!state.particles.length) return;
    for (const p of state.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const f = Math.exp(-p.drag * dt);
      p.vx *= f;
      p.vy *= f;
      p.rot += p.vr * dt;
      p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
  }

  function drawParticles() {
    for (const p of state.particles) {
      const a = clamp(p.life / p.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.55, 0, TAU);
        ctx.fill();
        ctx.stroke();
      } else if (p.shape === 'square') {
        const s = p.size * 0.9;
        ctx.fillRect(-s / 2, -s / 2, s, s);
        ctx.strokeRect(-s / 2, -s / 2, s, s);
      } else if (p.shape === 'star') {
        starPath(ctx, 0, 0, 5, p.size, p.size * 0.46);
        ctx.fill();
        ctx.stroke();
      } else if (p.shape === 'tri') {
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.9, p.size * 0.7);
        ctx.lineTo(-p.size * 0.9, p.size * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (p.shape === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = a * 0.85;
        ctx.lineWidth = Math.max(2, p.size * 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, p.size + (1 - a) * 24, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function buildPreview(hole, dirX, dirY, power) {
    const speed = speedForPull(power * MAX_PULL);
    const b = { x: state.ball.x, y: state.ball.y, vx: dirX * speed, vy: dirY * speed, rest: 0 };
    const points = [];
    let result = 'rolling';
    const total = 500;
    for (let i = 0; i < total; i++) {
      const res = stepBall(b, hole, FIXED_DT, null);
      if (i % 7 === 6) points.push({ x: b.x, y: b.y });
      if (res === STEP_SUNK) { result = 'sunk'; points.push({ x: b.x, y: b.y }); break; }
      if (res === STEP_CAUGHT) { result = 'caught'; points.push({ x: b.x, y: b.y }); break; }
      if (res === STEP_STOPPED) { result = 'stopped'; points.push({ x: b.x, y: b.y }); break; }
    }
    return { points, result, dirX, dirY, power };
  }

  function draw(t) {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (state.shake > 0.05) {
      const s = Math.min(state.shake, 10);
      ctx.translate((Math.random() * 2 - 1) * s, (Math.random() * 2 - 1) * s);
    }
    if (staticLayer) ctx.drawImage(staticLayer, 0, 0, W, H);
    else { ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H); }
    if (state.hole) {
      for (const w of state.hole.wells) drawWell(w, t);
      drawCupBase(state.hole.cup, t);
      for (const bp of state.hole.bumpers) drawBumper(bp, t);
      drawPreview(t);
      drawTrail();
      drawFlag(state.hole.cup, t);
      drawBall(t);
      drawParticles();
    }
    ctx.restore();
  }

  // ---------- Game flow ----------
  function getHole(index) {
    const key = `${state.seed}|${index}`;
    if (!holeCache.has(key)) holeCache.set(key, generateHole(state.seed, index));
    return holeCache.get(key);
  }

  function setTip(mode) {
    if (!ui.tipText) return;
    const msgs = {
      aim: state.strokes === 0 ? 'Drag back from the ball, then let go.' : 'Drag back from the ball to aim your next shot.',
      aiming: 'Farther back = more power. Release to launch!',
      rolling: 'Bending spacetime…',
      caught: 'Spaghettified! +1 stroke — shoot again from the same spot.',
      sunk: 'Sunk! Counting the stars…',
    };
    ui.tipText.textContent = msgs[mode] || msgs.aim;
  }

  function nudgeTip() {
    if (!ui.tip) return;
    ui.tip.classList.remove('nudge');
    void ui.tip.offsetWidth;
    ui.tip.classList.add('nudge');
    toast('Start your drag on the pink ball!');
  }

  function setPower(frac) {
    if (!ui.powerFill) return;
    const f = clamp(frac, 0, 1);
    state.power = f;
    ui.powerFill.style.width = `${Math.round(f * 100)}%`;
    ui.powerFill.classList.toggle('is-active', f > 0.015);
    ui.powerTrack.setAttribute('aria-valuenow', String(Math.round(f * 100)));
  }

  function updateSeedUI() {
    if (!ui.seedText) return;
    const p = prettySeed(state.seed);
    ui.seedText.textContent = p;
    ui.shareSeed.textContent = p;
    ui.copySeedTop.setAttribute('aria-label', `Share course. Seed ${p}. Copy link.`);
  }

  function startHole(index, completed) {
    state.holeIndex = clamp(index, 0, 8);
    state.hole = getHole(state.holeIndex);
    state.drag = null;
    state.preview = null;
    state.particles = [];
    state.shake = 0;
    state.shotTime = 0;
    acc = 0;
    state.ball = makeBall(state.hole.tee.x, state.hole.tee.y);
    state.shotStart = { x: state.hole.tee.x, y: state.hole.tee.y };
    state.status = completed ? 'done' : 'aim';
    state.strokes = completed && state.results[state.holeIndex] ? state.results[state.holeIndex].strokes : 0;
    state.overlayShown = false;
    hideOverlay();
    ui.canvas.classList.remove('is-aiming', 'is-locked');
    if (completed) ui.canvas.classList.add('is-locked');
    setPower(0);
    buildStaticLayer();
    updateHUD(false);
    updateSeedUI();
    setTip('aim');
    if (completed) showOverlay();
  }

  function loadSeed(seed, opts) {
    const clean = normalizeSeed(seed) || randomSeed();
    const writeUrl = !opts || opts.writeUrl !== false;
    state.seed = clean;
    holeCache.clear();
    storeSet('last', clean);
    if (writeUrl) writeHash(clean);
    const saved = readCourse(clean);
    state.results = saved || Array(9).fill(null);
    updateSeedUI();
    const first = state.results.findIndex((r) => !r);
    if (first === -1) startHole(8, true);
    else startHole(first, false);
  }

  function newCourse() {
    audio.click();
    const s = randomSeed();
    loadSeed(s, { writeUrl: true });
    toast(`Fresh course · seed ${prettySeed(s)}`);
  }

  function replayCourse() {
    audio.click();
    state.results = Array(9).fill(null);
    saveCourse();
    startHole(0, false);
    toast(`Replaying seed ${prettySeed(state.seed)}`);
  }

  async function copyText(text) {
    if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  async function copyShareLink() {
    audio.click();
    let link = '';
    try {
      const u = new URL(location.href);
      u.hash = 'seed=' + state.seed;
      link = u.href;
    } catch (e) {
      link = location.href.split('#')[0] + '#seed=' + state.seed;
    }
    const ok = await copyText(link);
    if (ok) toast(`Link copied! Seed ${prettySeed(state.seed)}`);
    else toast(`Copy blocked — seed is ${prettySeed(state.seed)}`);
  }

  function applyMuteUI() {
    if (!ui.muteBtn) return;
    ui.muteBtn.classList.toggle('is-muted', state.muted);
    ui.muteBtn.setAttribute('aria-pressed', String(state.muted));
    ui.muteBtn.setAttribute('aria-label', state.muted ? 'Unmute sound' : 'Mute sound');
  }
  function toggleMute() {
    state.muted = !state.muted;
    storeSet('mute', state.muted ? '1' : '0');
    applyMuteUI();
    if (!state.muted) { audio.lastTick = 0; audio.click(); }
    toast(state.muted ? 'Sound off' : 'Sound on');
  }

  // ---------- Input: drag-back slingshot ----------
  function getPoint(e) {
    const r = ui.canvas.getBoundingClientRect();
    // Deliberately unclamped: a slingshot drag may continue past the board edge.
    return {
      x: ((e.clientX - r.left) / r.width) * W,
      y: ((e.clientY - r.top) / r.height) * H,
    };
  }

  function updateAim(p) {
    const drag = state.drag;
    if (!drag) return;
    let dx = drag.startX - p.x, dy = drag.startY - p.y;
    let len = Math.hypot(dx, dy);
    if (len > MAX_PULL) {
      dx = (dx / len) * MAX_PULL;
      dy = (dy / len) * MAX_PULL;
      len = MAX_PULL;
    }
    drag.pullX = dx;
    drag.pullY = dy;
    const power = len / MAX_PULL;
    state.power = power;
    setPower(power);
    ui.canvas.classList.add('is-aiming');
    setTip('aiming');
    if (len < 2) {
      state.preview = null;
      return;
    }
    state.preview = buildPreview(state.hole, dx / len, dy / len, power);
  }

  function onPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (state.status !== 'aim' || state.overlayShown || !state.hole) return;
    const p = getPoint(e);
    if (dist2(p.x, p.y, state.ball.x, state.ball.y) > HIT_RADIUS * HIT_RADIUS) {
      nudgeTip();
      return;
    }
    e.preventDefault();
    const drag = { id: e.pointerId, startX: p.x, startY: p.y, pullX: 0, pullY: 0 };
    state.drag = drag;
    try { ui.canvas.setPointerCapture(e.pointerId); } catch (err) {}
    ui.canvas.classList.add('is-aiming');
    updateAim(p);
  }

  function onPointerMove(e) {
    if (!state.drag || e.pointerId !== state.drag.id) return;
    e.preventDefault();
    updateAim(getPoint(e));
  }

  function onPointerUp(e) {
    if (!state.drag || e.pointerId !== state.drag.id) return;
    e.preventDefault();
    const drag = state.drag;
    const p = getPoint(e);
    let dx = drag.startX - p.x, dy = drag.startY - p.y;
    const len = Math.hypot(dx, dy);
    try { ui.canvas.releasePointerCapture(e.pointerId); } catch (err) {}
    state.drag = null;
    state.preview = null;
    ui.canvas.classList.remove('is-aiming');
    setPower(0);
    if (len >= MIN_PULL && state.status === 'aim') {
      launch(dx, dy);
    } else {
      setTip('aim');
    }
  }

  function cancelDrag() {
    if (!state.drag) return;
    const id = state.drag.id;
    try { ui.canvas.releasePointerCapture(id); } catch (err) {}
    state.drag = null;
    state.preview = null;
    state.power = 0;
    ui.canvas.classList.remove('is-aiming');
    setPower(0);
    setTip('aim');
  }
  function onPointerCancel(e) {
    if (!state.drag || e.pointerId !== state.drag.id) return;
    cancelDrag();
  }

  function launch(pullX, pullY) {
    const len = Math.hypot(pullX, pullY);
    if (len < 1) return;
    const clamped = Math.min(len, MAX_PULL);
    const ux = pullX / len, uy = pullY / len;
    const power = clamped / MAX_PULL;
    const speed = speedForPull(clamped);
    const b = state.ball;
    state.strokes += 1;
    state.shotStart = { x: b.x, y: b.y };
    b.vx = ux * speed;
    b.vy = uy * speed;
    b.rest = 0;
    b.trail = [];
    state.status = 'rolling';
    state.shotTime = 0;
    acc = 0;
    state.shake = 0;
    state.drag = null;
    state.preview = null;
    state.power = 0;
    ui.canvas.classList.remove('is-aiming');
    ui.canvas.classList.add('is-locked');
    setPower(0);
    setTip('rolling');
    updateHUD(true);
    const back = Math.atan2(-uy, -ux);
    spawnBurst(b.x - ux * BALL_R, b.y - uy * BALL_R, {
      count: 6, colors: [C.pink, C.paper, C.yellow],
      speed: [60, 190], life: [0.18, 0.34], size: [2.5, 5],
      shapes: ['circle', 'square'], spread: [back - 0.75, back + 0.75],
    });
    audio.launch(power);
  }

  // ---------- Shot outcomes & FX ----------
  function nearestWell(b, hole) {
    let best = null, bd = Infinity;
    for (const w of hole.wells) {
      const d = dist2(b.x, b.y, w.x, w.y);
      if (d < bd) { bd = d; best = w; }
    }
    return best;
  }

  function onStopped(auto) {
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.ball.rest = 0;
    state.ball.trail = [];
    state.status = 'aim';
    state.drag = null;
    state.preview = null;
    state.shotTime = 0;
    ui.canvas.classList.remove('is-locked', 'is-aiming');
    setPower(0);
    setTip('aim');
    if (auto) toast('Orbit decayed — ball settled.');
  }

  function onCaught() {
    const b = state.ball;
    const well = nearestWell(b, state.hole);
    const wx = well ? well.x : b.x, wy = well ? well.y : b.y;
    spawnBurst(wx, wy, {
      count: 24, colors: [C.pink, C.yellow, C.paper, C.ink, C.cyan],
      speed: [120, 390], life: [0.35, 0.78], size: [3, 7],
      shapes: ['circle', 'square', 'star', 'ring'],
    });
    state.shake = 9;
    audio.caught();
    state.strokes += 1;
    state.ball = makeBall(state.shotStart.x, state.shotStart.y);
    state.status = 'aim';
    state.drag = null;
    state.preview = null;
    state.power = 0;
    state.shotTime = 0;
    ui.canvas.classList.remove('is-locked', 'is-aiming');
    setPower(0);
    setTip('caught');
    updateHUD(true);
    toast('Spaghettified! +1 stroke — try again from the same spot.');
  }

  function onSunk() {
    const hole = state.hole;
    const b = state.ball;
    b.vx = 0;
    b.vy = 0;
    b.trail = [];
    state.status = 'holed';
    state.holedAt = state.time;
    state.shotTime = 0;
    const stars = starsFor(state.strokes, hole.par);
    state.results[state.holeIndex] = { strokes: state.strokes, stars };
    saveCourse();
    spawnBurst(hole.cup.x, hole.cup.y, {
      count: 34, colors: [C.yellow, C.pink, C.cyan, C.paper, C.ink],
      speed: [120, 430], life: [0.5, 1.05], size: [3.5, 8],
      shapes: ['star', 'square', 'circle', 'tri', 'ring'],
    });
    state.shake = 7;
    audio.sink();
    state.drag = null;
    state.preview = null;
    state.power = 0;
    ui.canvas.classList.add('is-locked');
    ui.canvas.classList.remove('is-aiming');
    setPower(0);
    setTip('sunk');
    updateHUD(true);
  }

  const fx = {
    bounce(kind, x, y, nx, ny, speed) {
      if (kind === 'bumper') {
        if (speed > 80) {
          spawnBurst(x, y, {
            count: 5, colors: [C.cyan, C.paper, C.ink],
            speed: [70, 200], life: [0.2, 0.38], size: [2, 4.5],
            shapes: ['circle', 'ring'],
          });
          audio.tick(clamp(speed / 900, 0.25, 1));
          state.shake = Math.max(state.shake, 2.2);
        }
      } else if (speed > 150) {
        spawnBurst(x, y, {
          count: 3, colors: [C.ink, C.paper],
          speed: [40, 150], life: [0.16, 0.28], size: [2, 4],
          shapes: ['circle', 'square'],
        });
        audio.tick(clamp(speed / 1600, 0.2, 0.65));
      }
    },
  };

  // ---------- Main loop ----------
  function frame(ts) {
    if (!lastTs) lastTs = ts;
    let dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (!(dt > 0)) dt = 0;
    if (dt > 0.05) dt = 0.05;
    state.time += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 26);

    if (state.status === 'rolling') {
      acc += dt;
      let guard = 0;
      while (acc >= FIXED_DT && guard < 12 && state.status === 'rolling') {
        acc -= FIXED_DT;
        guard++;
        const res = stepBall(state.ball, state.hole, FIXED_DT, fx);
        state.shotTime += FIXED_DT;
        if (res === STEP_SUNK) { onSunk(); break; }
        if (res === STEP_CAUGHT) { onCaught(); break; }
        if (res === STEP_STOPPED) { onStopped(false); break; }
        const b = state.ball;
        b.rot += (Math.hypot(b.vx, b.vy) * FIXED_DT / BALL_R) * 0.55;
        if (guard % 2 === 0) {
          b.trail.push({ x: b.x, y: b.y });
          if (b.trail.length > 18) b.trail.shift();
        }
        if (state.shotTime > MAX_SHOT_TIME) { onStopped(true); break; }
      }
      if (guard >= 12) acc = 0;
    }

    updateParticles(dt);

    if (state.status === 'holed' && !state.overlayShown && state.time >= state.holedAt + 0.74) {
      showOverlay();
    }

    draw(ts / 1000);
    requestAnimationFrame(frame);
  }

  // ---------- Boot ----------
  function initUI() {
    const byId = (id) => document.getElementById(id);
    ui.canvas = byId('court');
    ui.hudHole = byId('hudHole');
    ui.hudPar = byId('hudPar');
    ui.hudStrokes = byId('hudStrokes');
    ui.hudStars = byId('hudStars');
    ui.totalStarsPill = byId('totalStarsPill');
    ui.totalStrokes = byId('totalStrokes');
    ui.scoreGrid = byId('scoreGrid');
    ui.tip = byId('tip');
    ui.tipText = byId('tipText');
    ui.powerTrack = byId('powerTrack');
    ui.powerFill = byId('powerFill');
    ui.overlay = byId('overlay');
    ui.overlayCard = byId('overlayCard');
    ui.overlayKicker = byId('overlayKicker');
    ui.overlayTitle = byId('overlayTitle');
    ui.overlayStars = byId('overlayStars');
    ui.overlayScore = byId('overlayScore');
    ui.overlayDesc = byId('overlayDesc');
    ui.overlayPrimary = byId('overlayPrimary');
    ui.overlaySecondary = byId('overlaySecondary');
    ui.copySeedTop = byId('copySeedTop');
    ui.newCourseTop = byId('newCourseTop');
    ui.muteBtn = byId('muteBtn');
    ui.seedText = byId('seedText');
    ui.shareSeed = byId('shareSeed');
    ui.copyLinkBtn = byId('copyLinkBtn');
    ui.toast = byId('toast');

    ui.canvas.addEventListener('pointerdown', onPointerDown);
    ui.canvas.addEventListener('pointermove', onPointerMove);
    ui.canvas.addEventListener('pointerup', onPointerUp);
    ui.canvas.addEventListener('pointercancel', onPointerCancel);
    ui.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    ui.copySeedTop.addEventListener('click', copyShareLink);
    ui.copyLinkBtn.addEventListener('click', copyShareLink);
    ui.newCourseTop.addEventListener('click', newCourse);
    ui.muteBtn.addEventListener('click', toggleMute);
    ui.tip.addEventListener('animationend', () => ui.tip.classList.remove('nudge'));
    window.addEventListener('resize', () => {
      const nd = Math.min(window.devicePixelRatio || 1, 2);
      if (Math.abs(nd - dpr) > 0.01) {
        syncCanvasDPI();
        if (state.hole) buildStaticLayer();
      }
    });
    window.addEventListener('hashchange', () => {
      const s = seedFromUrl();
      if (s && s !== state.seed) loadSeed(s, { writeUrl: false });
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.drag) cancelDrag();
    });
  }

  function boot() {
    initUI();
    syncCanvasDPI();
    state.muted = storeGet('mute') === '1';
    applyMuteUI();
    const fromUrl = seedFromUrl();
    const last = normalizeSeed(storeGet('last') || '');
    const seed = fromUrl || last || randomSeed();
    loadSeed(seed, { writeUrl: true });
    requestAnimationFrame(frame);
  }

  // Debug / test surface (also used by the build's headless checks).
  if (typeof globalThis !== 'undefined') {
    globalThis.GWG = {
      C, W, H, FIELD, BALL_R, CUP_R, MAX_PULL, MIN_PULL, FIXED_DT, PAR,
      STEP_ROLLING, STEP_STOPPED, STEP_SUNK, STEP_CAUGHT,
      state, makeBall, stepBall, shotSinks, isSolvable, tryBuildHole, generateHole,
      generateCourse: (seed) => PAR.map((_, i) => generateHole(seed, i)),
      starsFor, normalizeSeed, randomSeed, speedForPull,
    };
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
})();
