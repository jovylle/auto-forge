/* SLINGSHOT / ORBIT LAB — gravity sandbox */
(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rand = (a, b) => a + Math.random() * (b - a);
  const $ = (id) => document.getElementById(id);

  const stage = document.querySelector('.stage');
  const canvas = $('c');
  const ctx = canvas.getContext('2d', { alpha: false });
  const trail = document.createElement('canvas');
  const tctx = trail.getContext('2d');

  const world = { w: 800, h: 600, dpr: 1 };
  const G = 1600;
  const MAX_SPEED = 1150;

  const state = {
    scene: 'binary',
    wells: [],
    particles: [],
    links: [],
    ripples: [],
    gravity: 1,
    trailAmount: 58,
    speed: 1,
    trails: true,
    paused: false,
    voidMode: false,
    time: 0,
    hover: null,
    drag: null,
    aim: null,
    grabbed: null,
    seed: '0000',
    fps: 60,
  };

  /* ---------------------------------------------------------------- sprites */

  function makeSprite(hue) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, `hsla(${hue},100%,92%,1)`);
    grd.addColorStop(0.16, `hsla(${hue},100%,72%,0.95)`);
    grd.addColorStop(0.45, `hsla(${hue},100%,58%,0.22)`);
    grd.addColorStop(1, `hsla(${hue},100%,50%,0)`);
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    return c;
  }

  const SPRITES = [];
  for (let h = 0; h < 360; h += 30) SPRITES.push(makeSprite(h));
  function spriteFor(hue) {
    const i = Math.round((((hue % 360) + 360) % 360) / 30) % 12;
    return SPRITES[i];
  }

  /* ----------------------------------------------------------------- scenes */

  function buildScene(name, announce) {
    state.scene = name;
    state.wells = [];
    state.particles = [];
    state.links = [];
    state.ripples = [];
    state.drag = null;
    state.aim = null;
    state.grabbed = null;
    state.hover = null;
    state.time = 0;
    state.seed = Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0');
    clearTrail();

    const W = world.w, H = world.h, cx = W / 2, cy = H / 2, m = Math.min(W, H);

    if (name === 'binary') {
      const sep = m * 0.21;
      state.wells = [
        { x: cx - sep, y: cy, m: 1000, r: 15, hue: 38, kind: 'star', name: 'A-01' },
        { x: cx + sep, y: cy, m: 1000, r: 15, hue: 172, kind: 'star', name: 'B-02' },
      ];
      for (const w of state.wells) {
        for (let i = 0; i < 42; i++) {
          const a = rand(0, TAU);
          const rr = w.r + 22 + Math.pow(Math.random(), 0.65) * m * 0.24;
          const v = Math.sqrt((G * w.m) / (rr + 24)) * rand(0.88, 1.06);
          state.particles.push({
            x: w.x + Math.cos(a) * rr, y: w.y + Math.sin(a) * rr,
            vx: -Math.sin(a) * v, vy: Math.cos(a) * v,
            hue: w.hue + rand(-16, 16),
          });
        }
      }
    } else if (name === 'comet') {
      state.wells = [{ x: cx, y: cy, m: 2000, r: 22, hue: 38, kind: 'star', name: 'SOL-01' }];
      for (let i = 0; i < 44; i++) {
        const a = rand(0, TAU);
        const rr = m * rand(0.3, 0.66);
        const v = Math.sqrt((G * 2000) / rr) * rand(0.4, 0.66);
        state.particles.push({
          x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr,
          vx: -Math.sin(a) * v, vy: Math.cos(a) * v,
          hue: 190 + rand(-24, 24),
        });
      }
      for (let i = 0; i < 4; i++) {
        const a = rand(0, TAU);
        const rr = m * rand(0.56, 0.78);
        const v = Math.sqrt((G * 2000) / rr) * rand(0.5, 0.62);
        state.particles.push({
          x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr,
          vx: -Math.sin(a) * v, vy: Math.cos(a) * v,
          hue: 322 + rand(-8, 8),
        });
      }
    } else {
      const anchors = [];
      const R = m * 0.23;
      const hues = [172, 38, 320];
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i * TAU) / 3;
        anchors.push({
          x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R,
          m: 400, r: 10, hue: hues[i], kind: 'anchor', name: 'N-0' + (i + 1),
        });
      }
      state.wells = anchors;
      const ringR = Math.min(56, m * 0.12);
      for (const w of anchors) {
        const base = state.particles.length;
        const n = 8;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + rand(-0.1, 0.1);
          state.particles.push({
            x: w.x + Math.cos(a) * ringR, y: w.y + Math.sin(a) * ringR,
            vx: 0, vy: 0, hue: w.hue + rand(-12, 12),
            anchor: w, rest: ringR, k: 38,
          });
        }
        for (let i = 0; i < n; i++) {
          const pa = state.particles[base + i];
          const pb = state.particles[base + ((i + 1) % n)];
          state.links.push({
            a: base + i, b: base + ((i + 1) % n),
            rest: Math.hypot(pb.x - pa.x, pb.y - pa.y), k: 14,
          });
        }
      }
      for (let i = 0; i < 14; i++) {
        const a = rand(0, TAU), rr = m * rand(0.34, 0.46);
        const v = rand(48, 66);
        state.particles.push({
          x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr,
          vx: -Math.sin(a) * v, vy: Math.cos(a) * v,
          hue: 172 + rand(-24, 24),
        });
      }
    }

    syncSceneUI();
    if (announce) sys('SCENE ' + name.toUpperCase() + ' // SEED ' + state.seed);
  }

  /* --------------------------------------------------------------- physics */

  let accX = new Float32Array(512);
  let accY = new Float32Array(512);

  function stepPhysics(dt) {
    const ps = state.particles;
    const n = ps.length;
    if (accX.length < n) {
      accX = new Float32Array(n * 2);
      accY = new Float32Array(n * 2);
    }
    for (let i = 0; i < n; i++) { accX[i] = 0; accY[i] = 0; }

    const g = state.gravity;
    const wells = state.wells;

    for (let i = 0; i < n; i++) {
      const p = ps[i];
      if (p === state.grabbed) continue;
      if (p.anchor) {
        const w = p.anchor;
        const dx = p.x - w.x, dy = p.y - w.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        const f = (d - p.rest) * p.k;
        accX[i] += (-dx / d) * f - p.vx * 3.2;
        accY[i] += (-dy / d) * f - p.vy * 3.2;
      } else {
        for (let k = 0; k < wells.length; k++) {
          const w = wells[k];
          if (!w.m) continue;
          const dx = w.x - p.x, dy = w.y - p.y;
          const d2 = dx * dx + dy * dy + 900;
          const inv = 1 / Math.sqrt(d2);
          const f = ((G * w.m * g) / d2) * inv;
          accX[i] += dx * f;
          accY[i] += dy * f;
        }
      }
    }

    const links = state.links;
    for (let l = 0; l < links.length; l++) {
      const link = links[l];
      const a = ps[link.a], b = ps[link.b];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const f = (d - link.rest) * link.k;
      const ux = dx / d, uy = dy / d;
      if (a !== state.grabbed) { accX[link.a] += ux * f; accY[link.a] += uy * f; }
      if (b !== state.grabbed) { accX[link.b] -= ux * f; accY[link.b] -= uy * f; }
    }

    const W = world.w, H = world.h, pad = 3;
    for (let i = 0; i < n; i++) {
      const p = ps[i];
      if (p === state.grabbed) continue;
      p.vx += accX[i] * dt;
      p.vy += accY[i] * dt;
      const sp2 = p.vx * p.vx + p.vy * p.vy;
      if (sp2 > MAX_SPEED * MAX_SPEED) {
        const s = MAX_SPEED / Math.sqrt(sp2);
        p.vx *= s; p.vy *= s;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < pad) { p.x = pad; p.vx = Math.abs(p.vx) * 0.86; }
      else if (p.x > W - pad) { p.x = W - pad; p.vx = -Math.abs(p.vx) * 0.86; }
      if (p.y < pad) { p.y = pad; p.vy = Math.abs(p.vy) * 0.86; }
      else if (p.y > H - pad) { p.y = H - pad; p.vy = -Math.abs(p.vy) * 0.86; }
    }

    // flare on close stellar pass, devour at event horizon
    for (let k = 0; k < wells.length; k++) {
      const w = wells[k];
      const devour = w.kind === 'blackhole';
      const trigger = w.r * (devour ? 1.05 : 2.4);
      const t2 = state.time + 0.35;
      for (let i = 0; i < n; i++) {
        const p = ps[i];
        if (p === state.grabbed) continue;
        const dx = p.x - w.x, dy = p.y - w.y;
        if (Math.abs(dx) > trigger || Math.abs(dy) > trigger) continue;
        if (dx * dx + dy * dy < trigger * trigger) {
          if (devour) {
            addRipple(w.x, w.y, w.hue, 1.1);
            const a = rand(0, TAU), rr = Math.min(W, H) * rand(0.36, 0.46);
            p.x = w.x + Math.cos(a) * rr;
            p.y = w.y + Math.sin(a) * rr;
            const v = Math.sqrt((G * w.m * state.gravity) / rr) * rand(0.8, 1.0);
            p.vx = -Math.sin(a) * v;
            p.vy = Math.cos(a) * v;
          } else if (!p.flareAt || p.flareAt < state.time) {
            p.flareAt = t2;
            addRipple(p.x, p.y, p.hue, 0.5);
          }
        }
      }
    }
  }

  function addRipple(x, y, hue, strength) {
    if (state.ripples.length > 40) state.ripples.shift();
    state.ripples.push({ x, y, hue, life: 1, r: 2, max: 26 * (strength || 1) });
  }

  function predict(x, y, vx, vy) {
    const out = [];
    const wells = state.wells;
    const g = state.gravity;
    const dt = 1 / 60;
    let px = x, py = y, pvx = vx, pvy = vy;
    for (let s = 0; s < 150; s++) {
      let ax = 0, ay = 0;
      for (let k = 0; k < wells.length; k++) {
        const w = wells[k];
        if (!w.m) continue;
        const dx = w.x - px, dy = w.y - py;
        const d2 = dx * dx + dy * dy + 900;
        const inv = 1 / Math.sqrt(d2);
        const f = ((G * w.m * g) / d2) * inv;
        ax += dx * f; ay += dy * f;
      }
      pvx += ax * dt; pvy += ay * dt;
      px += pvx * dt; py += pvy * dt;
      if (px < 0 || px > world.w || py < 0 || py > world.h) break;
      if (s % 3 === 0) out.push({ x: px, y: py });
    }
    return out;
  }

  /* --------------------------------------------------------------- drawing */

  function clearTrail() {
    tctx.setTransform(1, 0, 0, 1, 0, 0);
    tctx.clearRect(0, 0, trail.width, trail.height);
    tctx.setTransform(world.dpr, 0, 0, world.dpr, 0, 0);
  }

  function fadeTrail(dt) {
    const base = state.trails ? 0.105 - state.trailAmount * 0.0009 : 1;
    const f = 1 - Math.pow(1 - base, Math.min(3, dt * 60));
    tctx.globalCompositeOperation = 'destination-out';
    tctx.fillStyle = 'rgba(0,0,0,' + f.toFixed(3) + ')';
    tctx.fillRect(0, 0, world.w, world.h);
    tctx.globalCompositeOperation = 'source-over';
  }

  function stampTrails() {
    tctx.globalCompositeOperation = 'lighter';
    for (const p of state.particles) {
      const s = 17;
      tctx.drawImage(spriteFor(p.hue), p.x - s / 2, p.y - s / 2, s, s);
    }
    tctx.globalCompositeOperation = 'source-over';
  }

  function drawGrid(g, W, H) {
    const step = 56;
    g.lineWidth = 1;
    g.strokeStyle = 'rgba(78,240,201,0.045)';
    g.beginPath();
    for (let x = (W % step) / 2; x < W; x += step) { g.moveTo(x, 0); g.lineTo(x, H); }
    for (let y = (H % step) / 2; y < H; y += step) { g.moveTo(0, y); g.lineTo(W, y); }
    g.stroke();
    g.strokeStyle = 'rgba(78,240,201,0.085)';
    g.beginPath();
    const big = step * 5;
    for (let x = (W % big) / 2; x < W; x += big) { g.moveTo(x, 0); g.lineTo(x, H); }
    for (let y = (H % big) / 2; y < H; y += big) { g.moveTo(0, y); g.lineTo(W, y); }
    g.stroke();
  }

  function drawWell(g, w, t) {
    const hue = w.hue;
    const bh = w.kind === 'blackhole';
    const R = w.r * (bh ? 9 : 6);

    g.globalCompositeOperation = 'lighter';
    const grad = g.createRadialGradient(w.x, w.y, w.r * 0.2, w.x, w.y, R);
    grad.addColorStop(0, `hsla(${hue},100%,70%,${bh ? 0.34 : 0.2})`);
    grad.addColorStop(0.35, `hsla(${hue},100%,60%,0.06)`);
    grad.addColorStop(1, `hsla(${hue},100%,60%,0)`);
    g.fillStyle = grad;
    g.beginPath(); g.arc(w.x, w.y, R, 0, TAU); g.fill();
    g.globalCompositeOperation = 'source-over';

    g.save();
    g.translate(w.x, w.y);
    g.rotate(t * (bh ? 0.45 : 0.14));
    g.strokeStyle = `hsla(${hue},100%,68%,0.45)`;
    g.lineWidth = 1;
    g.setLineDash([3, 7]);
    g.beginPath(); g.arc(0, 0, w.r + 9, 0, TAU); g.stroke();
    g.setLineDash([]);
    g.restore();

    if (bh) {
      g.fillStyle = '#000';
      g.beginPath(); g.arc(w.x, w.y, w.r, 0, TAU); g.fill();
      g.strokeStyle = `hsla(${hue},100%,72%,0.95)`;
      g.lineWidth = 1.6;
      g.beginPath(); g.arc(w.x, w.y, w.r + 1.2, 0, TAU); g.stroke();
      g.strokeStyle = `hsla(${hue},100%,78%,0.45)`;
      g.lineWidth = 1;
      g.beginPath(); g.ellipse(w.x, w.y, w.r * 2.4, w.r * 0.7, 0.55, 0, TAU); g.stroke();
    } else {
      const core = g.createRadialGradient(w.x, w.y, 0, w.x, w.y, w.r);
      core.addColorStop(0, 'rgba(255,255,255,0.98)');
      core.addColorStop(0.38, `hsla(${hue},100%,74%,0.96)`);
      core.addColorStop(1, `hsla(${hue},100%,56%,0.92)`);
      g.fillStyle = core;
      g.beginPath(); g.arc(w.x, w.y, w.r, 0, TAU); g.fill();
    }

    if (world.w > 520) {
      g.font = '9px "JetBrains Mono", ui-monospace, monospace';
      g.fillStyle = `hsla(${hue}, 55%, 76%, 0.4)`;
      g.fillText(w.name || 'WELL', w.x + w.r + 10, w.y - w.r - 5);
    }
  }

  function drawScene(g, sx, sy, opts) {
    opts = opts || {};
    const W = world.w, H = world.h;
    g.setTransform(sx, 0, 0, sy, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;

    g.fillStyle = '#04070a';
    g.fillRect(0, 0, W, H);
    const bg = g.createRadialGradient(W * 0.5, H * 0.46, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
    bg.addColorStop(0, 'rgba(11,34,38,0.95)');
    bg.addColorStop(0.5, 'rgba(6,15,19,0.95)');
    bg.addColorStop(1, 'rgba(2,4,6,1)');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    drawGrid(g, W, H);

    if (opts.trails !== false && state.trails) {
      g.globalCompositeOperation = 'lighter';
      g.drawImage(trail, 0, 0, W, H);
      g.globalCompositeOperation = 'source-over';
    }

    // rest rings for elastic anchors
    g.save();
    g.setLineDash([2, 6]);
    g.lineWidth = 1;
    for (const w of state.wells) {
      if (w.kind !== 'anchor') continue;
      g.strokeStyle = `hsla(${w.hue},80%,65%,0.13)`;
      g.beginPath(); g.arc(w.x, w.y, Math.min(56, Math.min(W, H) * 0.12), 0, TAU); g.stroke();
    }
    g.restore();

    // tethers
    for (const p of state.particles) {
      if (!p.anchor) continue;
      const w = p.anchor;
      const d = Math.hypot(p.x - w.x, p.y - w.y) || 1;
      const strain = Math.min(1, Math.abs(d - p.rest) / (p.rest * 1.2));
      g.strokeStyle = `hsla(${p.hue},90%,66%,${0.1 + strain * 0.45})`;
      g.lineWidth = 1;
      g.beginPath(); g.moveTo(w.x, w.y); g.lineTo(p.x, p.y); g.stroke();
    }

    // links between ring particles
    for (const l of state.links) {
      const a = state.particles[l.a], b = state.particles[l.b];
      g.strokeStyle = `hsla(${a.hue},85%,62%,0.14)`;
      g.lineWidth = 1;
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    }

    // trails glow is already composited; particle heads
    g.globalCompositeOperation = 'lighter';
    for (const p of state.particles) {
      const s = 26;
      g.drawImage(spriteFor(p.hue), p.x - s / 2, p.y - s / 2, s, s);
    }
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = 'rgba(238,255,251,0.95)';
    for (const p of state.particles) {
      g.beginPath(); g.arc(p.x, p.y, 1.35, 0, TAU); g.fill();
    }

    for (const w of state.wells) drawWell(g, w, state.time);

    // ripples
    for (const r of state.ripples) {
      const a = r.life * 0.5;
      g.strokeStyle = `hsla(${r.hue},100%,72%,${a})`;
      g.lineWidth = 1;
      g.beginPath(); g.arc(r.x, r.y, r.r, 0, TAU); g.stroke();
    }

    if (opts.ui !== false) {
      // hover highlight
      if (state.hover && state.hover.type === 'particle' && state.hover.ref !== state.grabbed) {
        const p = state.hover.ref;
        g.strokeStyle = `hsla(${p.hue},100%,75%,0.55)`;
        g.setLineDash([2, 3]);
        g.beginPath(); g.arc(p.x, p.y, 11, 0, TAU); g.stroke();
        g.setLineDash([]);
      }
      if (state.grabbed) {
        const p = state.grabbed;
        const pulse = 12 + Math.sin(state.time * 8) * 2;
        g.strokeStyle = `hsla(${p.hue},100%,80%,0.7)`;
        g.beginPath(); g.arc(p.x, p.y, pulse, 0, TAU); g.stroke();
      }
      drawAim(g);
    }
  }

  function drawAim(g) {
    const a = state.aim;
    if (!a) return;
    const dx = a.x0 - a.x1, dy = a.y0 - a.y1;
    const dist = Math.hypot(dx, dy);
    const power = Math.min(1, dist / 170);

    g.strokeStyle = `rgba(255,179,92,${0.25 + power * 0.45})`;
    g.lineWidth = 1;
    g.setLineDash([2, 5]);
    g.beginPath(); g.moveTo(a.x0, a.y0); g.lineTo(a.x1, a.y1); g.stroke();
    g.setLineDash([]);

    g.strokeStyle = `rgba(78,240,201,${0.35 + power * 0.5})`;
    g.beginPath(); g.arc(a.x0, a.y0, 5 + power * 12, 0, TAU); g.stroke();

    const pts = predict(a.x0, a.y0, dx * 3.2, dy * 3.2);
    for (let i = 0; i < pts.length; i++) {
      const al = (1 - i / pts.length) * 0.5;
      g.fillStyle = `rgba(78,240,201,${al})`;
      g.beginPath(); g.arc(pts[i].x, pts[i].y, 1.2, 0, TAU); g.fill();
    }
  }

  /* --------------------------------------------------------------- pointer */

  function toWorld(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * world.w,
      y: ((e.clientY - r.top) / r.height) * world.h,
    };
  }

  function hitWell(x, y) {
    for (let i = state.wells.length - 1; i >= 0; i--) {
      const w = state.wells[i];
      const r = Math.max(24, w.r + 16);
      if (Math.hypot(w.x - x, w.y - y) <= r) return w;
    }
    return null;
  }

  function hitParticle(x, y) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      if (!p.anchor) continue;
      if (Math.hypot(p.x - x, p.y - y) <= 15) return p;
    }
    return null;
  }

  const HINTS = {
    idle: ['DRAG A WELL · PLUCK A TETHERED NODE · DRAG EMPTY SPACE TO LAUNCH', 'DRAG WELLS · PLUCK NODES · LAUNCH FROM SPACE'],
    well: ['DRAG TO REPOSITION THE GRAVITY WELL', 'DRAG THE WELL'],
    particle: ['PLUCK · RELEASE TO FLING', 'PLUCK · RELEASE TO FLING'],
    aim: ['PULL BACK · RELEASE TO LAUNCH', 'PULL BACK · RELEASE'],
    grab: ['RELEASE TO FLING', 'RELEASE TO FLING'],
  };

  function setHint(key) {
    const el = $('hint');
    const text = HINTS[key][world.w < 430 ? 1 : 0];
    if (el.textContent !== text) el.textContent = text;
  }

  function onDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    const p = toWorld(e);

    const well = hitWell(p.x, p.y);
    if (well) {
      state.drag = { type: 'well', well, dx: well.x - p.x, dy: well.y - p.y };
      state.aim = null;
      setHint("well");
      canvas.style.cursor = 'grabbing';
      return;
    }
    const part = hitParticle(p.x, p.y);
    if (part) {
      state.grabbed = part;
      part.vx = 0; part.vy = 0;
      state.drag = { type: 'particle', p: part, hist: [{ x: p.x, y: p.y, t: performance.now() }] };
      state.aim = null;
      setHint("grab");
      canvas.style.cursor = 'grabbing';
      return;
    }
    state.aim = { x0: p.x, y0: p.y, x1: p.x, y1: p.y };
    setHint("aim");
    canvas.style.cursor = 'crosshair';
  }

  function onMove(e) {
    const p = toWorld(e);
    const d = state.drag;

    if (d && d.type === 'well') {
      d.well.x = clamp(p.x + d.dx, 20, world.w - 20);
      d.well.y = clamp(p.y + d.dy, 20, world.h - 20);
      return;
    }
    if (d && d.type === 'particle') {
      const part = d.p;
      part.x = clamp(p.x, 4, world.w - 4);
      part.y = clamp(p.y, 4, world.h - 4);
      d.hist.push({ x: part.x, y: part.y, t: performance.now() });
      while (d.hist.length > 2 && performance.now() - d.hist[0].t > 90) d.hist.shift();
      return;
    }
    if (state.aim) {
      state.aim.x1 = p.x;
      state.aim.y1 = p.y;
      return;
    }

    const well = hitWell(p.x, p.y);
    const part = well ? null : hitParticle(p.x, p.y);
    const hover = well ? { type: 'well', ref: well } : part ? { type: 'particle', ref: part } : null;
    const changed = (hover && hover.ref) !== (state.hover && state.hover.ref);
    state.hover = hover;
    canvas.style.cursor = hover ? 'grab' : 'crosshair';
    if (changed) {
      if (hover && hover.type === 'well') setHint("well");
      else if (hover && hover.type === 'particle') setHint("particle");
      else setHint("idle");
    }
  }

  function onUp(e) {
    if (state.drag && state.drag.type === 'particle') {
      const d = state.drag;
      const part = d.p;
      const h = d.hist;
      if (h.length > 1) {
        const a = h[0], b = h[h.length - 1];
        const dt = Math.max(0.016, (b.t - a.t) / 1000);
        part.vx = clamp((b.x - a.x) / dt, -MAX_SPEED, MAX_SPEED);
        part.vy = clamp((b.y - a.y) / dt, -MAX_SPEED, MAX_SPEED);
        if (Math.hypot(part.vx, part.vy) > 120) {
          addRipple(part.x, part.y, part.hue, 0.6);
          sys('TETHER RELEASED // ' + Math.round(Math.hypot(part.vx, part.vy)) + ' PX/S');
        }
      }
      state.grabbed = null;
    } else if (state.aim) {
      const a = state.aim;
      const dx = a.x0 - a.x1, dy = a.y0 - a.y1;
      if (Math.hypot(dx, dy) > 10) {
        const hue = state.scene === 'binary' ? (a.x0 < world.w / 2 ? 38 : 172) : state.scene === 'elastic' ? 320 : 190;
        state.particles.push({
          x: a.x0, y: a.y0,
          vx: clamp(dx * 3.2, -MAX_SPEED, MAX_SPEED),
          vy: clamp(dy * 3.2, -MAX_SPEED, MAX_SPEED),
          hue,
        });
        addRipple(a.x0, a.y0, hue, 0.9);
        sys('PARTICLE INJECTED // V=' + Math.round(Math.hypot(dx, dy) * 3.2));
      }
    }
    state.drag = null;
    state.aim = null;
    state.hover = null;
    setHint("idle");
    canvas.style.cursor = 'crosshair';
    if (canvas.hasPointerCapture && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  }

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('pointerleave', () => {
    if (!state.drag && !state.aim) {
      state.hover = null;
      setHint("idle");
    }
  });

  /* ------------------------------------------------------------------ loop */

  let last = performance.now();
  let fpsAcc = 0, fpsFrames = 0, hudAt = 0;

  function frame(now) {
    const real = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (!state.paused) {
      const dt = real * state.speed;
      state.time += dt;
      if (dt > 0) {
        const sub = 2;
        for (let s = 0; s < sub; s++) stepPhysics(dt / sub);
      }
      for (let i = state.ripples.length - 1; i >= 0; i--) {
        const r = state.ripples[i];
        r.life -= real * 1.6;
        r.r += (r.max - r.r) * Math.min(1, real * 7);
        if (r.life <= 0) state.ripples.splice(i, 1);
      }
      fadeTrail(real);
      stampTrails();
    }

    drawScene(ctx, world.dpr, world.dpr, { ui: true });
    captureFrame(now);

    fpsAcc += real; fpsFrames++;
    if (now - hudAt > 240) {
      state.fps = fpsFrames / Math.max(0.001, fpsAcc);
      fpsAcc = 0; fpsFrames = 0;
      hudAt = now;
      updateHud();
    }
    sysTick(now);
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------- hud */

  function updateHud() {
    $('fps').textContent = Math.round(state.fps);
    $('nodes').textContent = String(state.particles.length).padStart(3, '0');
    $('wells').textContent = String(state.wells.length).padStart(2, '0');
    let ke = 0;
    for (const p of state.particles) ke += 0.5 * (p.vx * p.vx + p.vy * p.vy);
    $('kinetic').textContent = (ke / 1000).toFixed(1);
    const t = Math.floor(state.time);
    $('uptime').textContent = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  }

  const IDLE_SYS = 'SYS:// LISTENING';
  const sysState = { target: IDLE_SYS, shown: IDLE_SYS, until: 0 };

  function sys(text, hold) {
    sysState.target = text;
    sysState.shown = '';
    sysState.until = performance.now() + (hold || 3400);
  }

  function sysTick(now) {
    const el = $('sysline');
    if (sysState.shown.length < sysState.target.length) {
      sysState.shown = sysState.target.slice(0, sysState.shown.length + 2);
      el.textContent = sysState.shown;
    } else if (sysState.target !== IDLE_SYS && now > sysState.until) {
      sysState.target = IDLE_SYS;
      sysState.shown = '';
    }
  }

  function syncSceneUI() {
    document.querySelectorAll('.scene').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.scene === state.scene);
    });
    $('sector').textContent = state.scene.slice(0, 3).toUpperCase();
    $('seed').textContent = state.seed;
    $('seedTop').textContent = 'SEED ' + state.seed;
  }

  /* ----------------------------------------------------------------- export */

  let rec = null;

  function makeOffscreen(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  function stamp() {
    return new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
  }

  function exportPNG() {
    const c = makeOffscreen(Math.round(world.w * 2), Math.round(world.h * 2));
    const g = c.getContext('2d', { alpha: false });
    drawScene(g, c.width / world.w, c.height / world.h, { ui: false });
    c.toBlob((blob) => {
      if (!blob) return;
      download(blob, 'slingshot-' + state.scene + '-' + stamp() + '.png');
      setExport('PNG SAVED · ' + c.width + '×' + c.height);
      sys('SNAPSHOT WRITTEN TO DISK');
    }, 'image/png');
  }

  function exportGIF() {
    if (rec) return;
    if (state.paused) togglePause(false);
    const w = 360;
    const h = Math.max(2, Math.round((w * world.h) / world.w));
    const c = makeOffscreen(w, h);
    rec = {
      w, h, c,
      g: c.getContext('2d', { alpha: false }),
      frames: [],
      target: 32,
      interval: 1000 / 12,
      next: performance.now(),
    };
    $('gifBtn').disabled = true;
    $('gifBtn').classList.add('is-busy');
    setExport('RECORDING 00 / 32 FRAMES');
  }

  function captureFrame(now) {
    if (!rec || now < rec.next) return;
    rec.next = now + rec.interval;
    drawScene(rec.g, rec.w / world.w, rec.h / world.h, { ui: false });
    rec.frames.push(rec.g.getImageData(0, 0, rec.w, rec.h).data);
    const n = rec.frames.length;
    setExport('RECORDING ' + String(n).padStart(2, '0') + ' / ' + rec.target + ' FRAMES');
    if (n >= rec.target) finishGIF();
  }

  function finishGIF() {
    const job = rec;
    rec = null;
    setExport('ENCODING ' + job.frames.length + ' FRAMES…');
    setTimeout(() => {
      try {
        const bytes = window.SlingGIF.encode(job.frames, job.w, job.h, 8);
        if (!bytes) throw new Error('encode failed');
        const blob = new Blob([bytes], { type: 'image/gif' });
        download(blob, 'slingshot-' + state.scene + '-' + stamp() + '.gif');
        setExport('GIF SAVED · ' + (bytes.length / 1024).toFixed(0) + ' KB');
        sys('LOOP EXPORTED // ' + job.w + '×' + job.h);
      } catch (err) {
        setExport('EXPORT FAILED');
        sys('EXPORT ERROR');
      }
      const btn = $('gifBtn');
      btn.disabled = false;
      btn.classList.remove('is-busy');
    }, 60);
  }

  function setExport(text) {
    $('exportStatus').textContent = text;
  }

  /* ------------------------------------------------------------------ void */

  const VOID_ART = [
    '        .-~~~~~~-.        ',
    "      .'          '.      ",
    '     /   .------.   \\     ',
    '    |   /        \\   |    ',
    '    |  |   .--.   |  |    ',
    '    |  |  ( () )  |  |    ',
    "    |  |   '--'   |  |    ",
    '    |   \\        /   |    ',
    "     \\   '------'   /     ",
    "      '.          .'      ",
    "        '-......-'        ",
  ].join('\n');

  function setVoid(on) {
    if (on === state.voidMode) return;
    state.voidMode = on;
    document.body.classList.toggle('is-void', on);
    const box = $('easter');
    if (on) {
      const cx = world.w / 2, cy = world.h / 2;
      state.wells = [{ x: cx, y: cy, m: 9000, r: 24, hue: 318, kind: 'blackhole', name: 'V-00' }];
      state.links = [];
      state.grabbed = null;
      state.drag = null;
      for (const p of state.particles) { p.anchor = null; p.k = 0; }
      addRipple(cx, cy, 318, 1.6);
      box.querySelector('pre').textContent = VOID_ART;
      box.classList.add('is-on');
      sys('EVENT HORIZON ACTIVE // TYPE VOID TO EXIT', 9000);
    } else {
      box.classList.remove('is-on');
      buildScene(state.scene, false);
      sys('GRAVITY FIELD RESTORED');
    }
  }

  /* ------------------------------------------------------------------- ui */

  function togglePause(force) {
    state.paused = typeof force === 'boolean' ? force : !state.paused;
    const btn = $('pauseBtn');
    btn.textContent = state.paused ? 'RESUME' : 'PAUSE';
    btn.classList.toggle('is-on', state.paused);
    setExport(state.paused ? 'PAUSED' : 'IDLE · 32 FRAMES @ 12FPS');
  }

  function bindUI() {
    document.querySelectorAll('.scene').forEach((btn) => {
      btn.addEventListener('click', () => {
        setVoid(false);
        buildScene(btn.dataset.scene, true);
      });
    });

    $('gravity').addEventListener('input', (e) => {
      state.gravity = e.target.value / 100;
      $('gravityOut').textContent = state.gravity.toFixed(2) + '×';
    });
    $('trail').addEventListener('input', (e) => {
      state.trailAmount = +e.target.value;
      $('trailOut').textContent = String(state.trailAmount).padStart(3, '0');
    });
    $('speed').addEventListener('input', (e) => {
      state.speed = e.target.value / 100;
      $('speedOut').textContent = state.speed.toFixed(2) + '×';
    });

    $('pauseBtn').addEventListener('click', () => togglePause());
    $('resetBtn').addEventListener('click', () => {
      setVoid(false);
      buildScene(state.scene, true);
    });
    $('gifBtn').addEventListener('click', exportGIF);
    $('pngBtn').addEventListener('click', exportPNG);

    // easter egg: type "void" (or "singularity"), or tap the glyph 5×
    let keys = '';
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === ' ') {
        e.preventDefault();
        togglePause();
        return;
      }
      if (e.key === 'r' || e.key === 'R') { setVoid(false); buildScene(state.scene, true); return; }
      if (e.key === 't' || e.key === 'T') {
        state.trails = !state.trails;
        if (!state.trails) clearTrail();
        $('trailToggle').classList.toggle('is-on', state.trails);
        sys('TRAIL BUFFER ' + (state.trails ? 'ONLINE' : 'PURGED'));
        return;
      }
      if (e.key >= '1' && e.key <= '3') {
        const names = ['binary', 'comet', 'elastic'];
        setVoid(false);
        buildScene(names[+e.key - 1], true);
        return;
      }
      if (e.key.length === 1) {
        keys = (keys + e.key.toLowerCase()).slice(-20);
        if (keys.endsWith('void') || keys.endsWith('singularity')) {
          keys = '';
          setVoid(!state.voidMode);
        } else {
          sys('SYS:// INPUT "' + keys.toUpperCase() + '"', 1400);
        }
      }
    });

    let taps = 0, tapTimer = 0;
    $('glyph').addEventListener('click', () => {
      const now = performance.now();
      if (now - tapTimer > 1400) taps = 0;
      tapTimer = now;
      taps++;
      if (taps >= 5) {
        taps = 0;
        setVoid(!state.voidMode);
      }
    });

    $('trailToggle').addEventListener('click', () => {
      state.trails = !state.trails;
      if (!state.trails) clearTrail();
      $('trailToggle').classList.toggle('is-on', state.trails);
      sys('TRAIL BUFFER ' + (state.trails ? 'ONLINE' : 'PURGED'));
    });

    $('helpBtn').addEventListener('click', () => {
      document.body.classList.toggle('show-help');
    });
    $('helpClose').addEventListener('click', () => {
      document.body.classList.remove('show-help');
    });
    $('help').addEventListener('click', (e) => {
      if (e.target === $('help')) document.body.classList.remove('show-help');
    });
  }

  /* ---------------------------------------------------------------- resize */

  let resizeQueued = false;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pw = world.w, ph = world.h;

    world.w = w; world.h = h; world.dpr = dpr;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    trail.width = canvas.width;
    trail.height = canvas.height;
    tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    clearTrail();

    if (!state.wells.length) {
      buildScene(state.scene, false);
    } else {
      const sx = w / pw, sy = h / ph;
      for (const well of state.wells) { well.x *= sx; well.y *= sy; }
      for (const p of state.particles) { p.x *= sx; p.y *= sy; }
      state.aim = null;
      state.drag = null;
      state.grabbed = null;
    }
    setHint(state.drag && state.drag.type === 'well' ? 'well' : state.grabbed ? 'grab' : state.aim ? 'aim' : 'idle');
  }

  function queueResize() {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => {
      resizeQueued = false;
      resize();
    });
  }

  /* ------------------------------------------------------------------ boot */

  function boot() {
    bindUI();
    resize();
    if (!state.wells.length) buildScene('binary', false);
    new ResizeObserver(queueResize).observe(stage);
    window.addEventListener('resize', queueResize);
    $('gravityOut').textContent = state.gravity.toFixed(2) + '×';
    $('trailOut').textContent = String(state.trailAmount).padStart(3, '0');
    $('speedOut').textContent = state.speed.toFixed(2) + '×';
    setExport('IDLE · 32 FRAMES @ 12FPS');
    sys('SIM ONLINE // FIELD STABLE', 4200);
    requestAnimationFrame((t) => { last = t; frame(t); });
  }

  boot();
})();
