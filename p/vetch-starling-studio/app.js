(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);

  const PALETTES = [
    { id: 'signal', name: 'Signal', paper: '#f1eee4', ink: '#15140f', accent: '#de2a1c', muted: '#8a8578' },
    { id: 'cobalt', name: 'Cobalt', paper: '#eae8de', ink: '#101a38', accent: '#2244cc', muted: '#6e7590' },
    { id: 'mono', name: 'Mono', paper: '#e7e4da', ink: '#141414', accent: '#141414', muted: '#8c877b' },
  ];

  const DEFAULTS = {
    phrase: 'STARLING',
    density: 140,
    tempo: 1,
    pal: 0,
    seed: 4821,
    grid: true,
    sound: false,
  };

  const STORE_KEY = 'vetch-starling.v1';
  const state = { ...DEFAULTS };

  let C = PALETTES[0];
  let particles = [];
  let W = 0;
  let H = 0;
  let DPR = 1;
  let sizeScale = 1;
  let t = 0;
  let last = performance.now();
  let seedA = 0;
  let seedB = 0;
  let saveTimer = 0;
  let phraseTimer = 0;
  let toastTimer = 0;
  let audio = null;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionScale = reduced ? 0.55 : 1;

  const stage = $('#stage');
  const canvas = $('#flock');
  const ctx = canvas.getContext('2d');

  const ptr = { x: -999, y: -999, active: false, down: false };

  /* ---------------- helpers ---------------- */

  function rgba(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  function b64encode(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin);
  }

  function b64decode(str) {
    const bin = atob(str);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('on'), 2600);
  }

  /* ---------------- state ---------------- */

  function sanitize(raw) {
    const out = { ...DEFAULTS };
    if (!raw || typeof raw !== 'object') return out;

    if (typeof raw.phrase === 'string') {
      const p = raw.phrase.toUpperCase().replace(/[\u0000-\u001f]/g, '').slice(0, 24);
      if (p.trim()) out.phrase = p;
    }
    if (Number.isFinite(raw.density)) out.density = clamp(Math.round(raw.density / 2) * 2, 24, 180);
    if (Number.isFinite(raw.tempo)) out.tempo = clamp(raw.tempo, 0.2, 2);
    if (Number.isInteger(raw.pal)) out.pal = clamp(raw.pal, 0, PALETTES.length - 1);
    if (Number.isFinite(raw.seed)) out.seed = Math.abs(Math.round(raw.seed)) % 10000;
    if (typeof raw.grid === 'boolean') out.grid = raw.grid;
    if (typeof raw.sound === 'boolean') out.sound = raw.sound;
    return out;
  }

  function readState() {
    let raw = null;
    try {
      if (location.hash.length > 2) raw = JSON.parse(b64decode(location.hash.slice(1)));
    } catch (err) {
      raw = null;
    }
    if (!raw) {
      try {
        raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      } catch (err) {
        raw = null;
      }
    }
    return raw ? sanitize(raw) : null;
  }

  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(state));
      } catch (err) {
        /* storage may be blocked; the study still runs */
      }
    }, 250);
  }

  function sharePayload() {
    return {
      phrase: state.phrase,
      density: state.density,
      tempo: state.tempo,
      pal: state.pal,
      seed: state.seed,
      grid: state.grid,
    };
  }

  /* ---------------- palette + UI ---------------- */

  function applyPalette() {
    C = PALETTES[state.pal] || PALETTES[0];
    const root = document.documentElement.style;
    root.setProperty('--paper', C.paper);
    root.setProperty('--ink', C.ink);
    root.setProperty('--accent', C.accent);
    root.setProperty('--muted', C.muted);
    document.documentElement.dataset.palette = C.id;
    const label = $('#palName');
    if (label) label.textContent = C.name;
    const stat = $('#statPal');
    if (stat) stat.textContent = C.name;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', C.paper);
  }

  function syncUI() {
    $('#phrase').value = state.phrase;
    $('#density').value = String(state.density);
    $('#densityOut').textContent = String(state.density).padStart(3, '0');
    $('#tempo').value = String(Math.round(state.tempo * 100));
    $('#tempoOut').textContent = state.tempo.toFixed(2);

    document.querySelectorAll('input[name="pal"]').forEach((radio) => {
      radio.checked = Number(radio.value) === state.pal;
    });

    const soundBtn = $('#soundBtn');
    soundBtn.setAttribute('aria-pressed', String(state.sound));
    soundBtn.querySelector('span').textContent = state.sound ? 'On' : 'Off';

    const gridBtn = $('#gridBtn');
    gridBtn.setAttribute('aria-pressed', String(state.grid));
    gridBtn.querySelector('span').textContent = state.grid ? 'On' : 'Off';

    applyPalette();
    syncFig();
  }

  function syncFig() {
    $('#fig').textContent = 'Fig. 01 — Seed ' + String(state.seed).padStart(4, '0');
    $('#statSeed').textContent = String(state.seed).padStart(4, '0');
  }

  function seedFlow() {
    seedA = ((state.seed * 37) % 360) * (Math.PI / 180);
    seedB = ((state.seed * 71) % 360) * (Math.PI / 180);
  }

  /* ---------------- canvas sizing ---------------- */

  function computeSizeScale() {
    sizeScale = clamp(Math.min(W, H) / 640, 0.62, 2.2) * Math.pow(130 / state.density, 0.18);
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const nw = Math.max(1, rect.width);
    const nh = Math.max(1, rect.height);
    if (Math.abs(nw - W) < 0.5 && Math.abs(nh - H) < 0.5) return false;

    const oldW = W;
    const oldH = H;
    W = nw;
    H = nh;
    DPR = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    computeSizeScale();

    if (oldW > 1 && oldH > 1) {
      const kx = W / oldW;
      const ky = H / oldH;
      for (const p of particles) {
        p.x *= kx;
        p.y *= ky;
      }
    }
    return true;
  }

  /* ---------------- flock ---------------- */

  function glyphs() {
    const raw = state.phrase.trim().toUpperCase().replace(/\s+/g, '·');
    return raw.length ? [...raw] : [...'STARLING'];
  }

  function rebuild(animate = true) {
    const chars = glyphs();
    const n = state.density;
    computeSizeScale();

    const cx = W / 2;
    const cy = H / 2;
    const spread = Math.min(W, H) * 0.3;

    particles = [];
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.sqrt(Math.random()) * spread;
      particles.push({
        ch: chars[i % chars.length],
        x: cx + Math.cos(angle) * radius * 1.35,
        y: cy + Math.sin(angle) * radius,
        vx: (Math.random() - 0.5) * 1.8,
        vy: (Math.random() - 0.5) * 1.8,
        size: 12 + Math.random() * 17,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.32 + Math.random() * 0.5,
        red: Math.random() < 0.11,
        age: animate ? 0 : 1,
      });
    }

    $('#count').textContent = 'N = ' + String(n).padStart(3, '0');
    $('#statGlyphs').textContent = String(n).padStart(3, '0');
  }

  function reseed() {
    state.seed = 1000 + Math.floor(Math.random() * 9000);
    seedFlow();
    for (const p of particles) {
      p.phase = Math.random() * Math.PI * 2;
      p.vx += (Math.random() - 0.5) * 2.4;
      p.vy += (Math.random() - 0.5) * 2.4;
    }
    syncFig();
    save();
  }

  function burst(x, y, power = 1) {
    for (const p of particles) {
      const dx = p.x - x;
      const dy = p.y - y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 340) {
        const f = (1 - d / 340) * 9 * power;
        p.vx += (dx / d) * f;
        p.vy += (dy / d) * f;
      }
    }
    chirp();
  }

  /* ---------------- sound ---------------- */

  function ensureAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audio) audio = new AC();
    if (audio.state === 'suspended') audio.resume();
    return audio;
  }

  function chirp() {
    if (!state.sound) return;
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const filter = ac.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190 + Math.random() * 250, now);
    osc.frequency.exponentialRampToValueAtTime(80 + Math.random() * 70, now + 0.32);

    filter.type = 'lowpass';
    filter.frequency.value = 1100;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

    osc.connect(filter).connect(gain).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.55);
  }

  /* ---------------- drawing ---------------- */

  function drawGrid() {
    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(C.ink, 0.09);

    const cols = 8;
    const rows = 6;
    ctx.beginPath();
    for (let i = 1; i < cols; i++) {
      const x = Math.round((W * i) / cols) + 0.5;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }
    for (let j = 1; j < rows; j++) {
      const y = Math.round((H * j) / rows) + 0.5;
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();

    const r = Math.min(W, H) * 0.26;
    ctx.strokeStyle = rgba(C.accent, 0.5);
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(W / 2 - 7, H / 2);
    ctx.lineTo(W / 2 + 7, H / 2);
    ctx.moveTo(W / 2, H / 2 - 7);
    ctx.lineTo(W / 2, H / 2 + 7);
    ctx.stroke();
    ctx.restore();
  }

  function step(dt) {
    const cx = W / 2;
    const cy = H / 2;
    const sepR = 24 * sizeScale;
    const aliR = 70 * sizeScale;
    const cohR = 120 * sizeScale;
    const sepR2 = sepR * sepR;
    const aliR2 = aliR * aliR;
    const cohR2 = cohR * cohR;

    let gx = 0;
    let gy = 0;
    for (let k = 0; k < particles.length; k++) {
      gx += particles[k].x;
      gy += particles[k].y;
    }
    const count = Math.max(1, particles.length);
    gx /= count;
    gy /= count;
    const roostX = (cx - gx) * 0.0009;
    const roostY = (cy - gy) * 0.0009;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      let sepx = 0, sepy = 0, alx = 0, aly = 0, cohx = 0, cohy = 0, mates = 0;
      for (let j = 0; j < particles.length; j++) {
        if (j === i) continue;
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > cohR2 || d2 < 0.0001) continue;
        if (d2 < sepR2) {
          const d = Math.sqrt(d2);
          const w = 1 - d / sepR;
          sepx += (dx / d) * w;
          sepy += (dy / d) * w;
        }
        if (d2 < aliR2) { alx += q.vx; aly += q.vy; }
        cohx += q.x;
        cohy += q.y;
        mates++;
      }

      if (mates > 0) {
        p.vx += (alx / mates - p.vx) * 0.02 * dt;
        p.vy += (aly / mates - p.vy) * 0.02 * dt;
        p.vx += (cohx / mates - p.x) * 0.00035 * dt;
        p.vy += (cohy / mates - p.y) * 0.00035 * dt;
        p.vx += sepx * 0.35 * dt;
        p.vy += sepy * 0.35 * dt;
      }

      const fx =
        Math.sin(p.y * 0.0048 + t * 1.3 + seedA + p.phase * 0.25) +
        Math.cos(p.x * 0.0026 - t * 0.8 + seedB);
      const fy =
        Math.cos(p.y * 0.0034 - t * 1.05 + seedB) -
        Math.sin(p.x * 0.0041 + t * 1.55 + seedA);

      p.vx += fx * 0.04 * state.tempo * dt;
      p.vy += fy * 0.04 * state.tempo * dt;

      p.vx += roostX * dt;
      p.vy += roostY * dt;

      p.vx += (cx - p.x) * 0.00008 * dt;
      p.vy += (cy - p.y) * 0.00008 * dt;

      const bx = p.x - cx;
      const by = p.y - cy;
      const bd = Math.hypot(bx, by) || 1;
      const maxR = Math.min(W, H) * 0.4;
      if (bd > maxR) {
        const f = (bd - maxR) * 0.0022 * dt;
        p.vx -= (bx / bd) * f;
        p.vy -= (by / bd) * f;
      }

      if (ptr.active) {
        const dx = p.x - ptr.x;
        const dy = p.y - ptr.y;
        const d2 = dx * dx + dy * dy;
        const R = ptr.down ? 170 : 120;
        if (d2 < R * R && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const f = 1 - d / R;
          const push = f * f * (ptr.down ? 1.5 : 0.45);
          p.vx += (dx / d) * push;
          p.vy += (dy / d) * push;
        }
      }

      p.vx *= 0.964;
      p.vy *= 0.964;

      const speed = Math.hypot(p.vx, p.vy);
      if (speed > 6) {
        p.vx = (p.vx / speed) * 6;
        p.vy = (p.vy / speed) * 6;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.age = Math.min(1, p.age + dt * 0.05);

      const m = p.size * sizeScale * 0.7 + 6;
      if (p.x < m) { p.x = m; p.vx = Math.abs(p.vx) * 0.55; }
      else if (p.x > W - m) { p.x = W - m; p.vx = -Math.abs(p.vx) * 0.55; }
      if (p.y < m) { p.y = m; p.vy = Math.abs(p.vy) * 0.55; }
      else if (p.y > H - m) { p.y = H - m; p.vy = -Math.abs(p.vy) * 0.55; }
    }
  }

  function paintFlock(g, scale) {
    g.textAlign = 'center';
    g.textBaseline = 'middle';

    for (const p of particles) {
      const age = Math.min(1, p.age);
      const size = p.size * sizeScale * age;
      if (size < 0.6) continue;
      const angle = clamp(p.vy * 0.32, -0.5, 0.5) + Math.sin(t * 0.9 + p.phase) * 0.08;

      g.save();
      g.translate(p.x * scale, p.y * scale);
      g.rotate(angle);
      g.globalAlpha = p.alpha * age;
      g.fillStyle = p.red ? C.accent : C.ink;
      g.font = '600 ' + (size * scale).toFixed(1) + 'px Archivo, "Helvetica Neue", Helvetica, Arial, sans-serif';
      g.fillText(p.ch, 0, 0);
      g.restore();
    }
  }

  function drawFlock() {
    paintFlock(ctx, 1);
  }

  function flockBounds() {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const p of particles) {
      const half = p.size * sizeScale * 0.9;
      minX = Math.min(minX, p.x - half);
      minY = Math.min(minY, p.y - half);
      maxX = Math.max(maxX, p.x + half);
      maxY = Math.max(maxY, p.y + half);
    }
    if (!Number.isFinite(minX)) return null;
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  }

  function frame(now) {
    const elapsed = Math.min(50, now - last);
    last = now;
    const dt = (elapsed / 16.667) * motionScale;

    if (W > 1 && H > 1) {
      t += dt * 0.01 * state.tempo;
      ctx.clearRect(0, 0, W, H);
      if (state.grid) drawGrid();
      step(dt);
      drawFlock();
    }

    requestAnimationFrame(frame);
  }

  /* ---------------- export ---------------- */

  async function exportPoster() {
    await document.fonts.ready;

    const PW = 1080;
    const PH = 1350;
    const M = 64;
    const IW = PW - M * 2;
    const IH = 740;

    const c = document.createElement('canvas');
    c.width = PW;
    c.height = PH;
    const g = c.getContext('2d');

    const phrase = (state.phrase.trim() || 'STARLING').toUpperCase();
    const mono = (px, weight = 500) =>
      weight + ' ' + px + 'px "JetBrains Mono", ui-monospace, Menlo, monospace';

    g.fillStyle = C.paper;
    g.fillRect(0, 0, PW, PH);

    g.fillStyle = C.accent;
    g.fillRect(M, M, 18, 18);

    g.fillStyle = C.ink;
    g.font = '700 20px Archivo, "Helvetica Neue", Helvetica, Arial, sans-serif';
    if ('letterSpacing' in g) g.letterSpacing = '3px';
    g.fillText('VETCH STARLING STUDIO', M + 30, M + 15);

    g.font = mono(14);
    if ('letterSpacing' in g) g.letterSpacing = '2px';
    g.textAlign = 'right';
    g.fillText('MURMURATION STUDY N° 01', PW - M, M + 15);
    g.textAlign = 'left';
    if ('letterSpacing' in g) g.letterSpacing = '0px';

    g.fillRect(M, M + 34, IW, 2);

    let fs = 112;
    g.font = '800 ' + fs + 'px Archivo, "Helvetica Neue", Helvetica, Arial, sans-serif';
    if ('letterSpacing' in g) g.letterSpacing = '-4px';
    while (g.measureText(phrase).width > IW && fs > 40) {
      fs -= 4;
      g.font = '800 ' + fs + 'px Archivo, "Helvetica Neue", Helvetica, Arial, sans-serif';
    }
    g.fillText(phrase, M, M + 34 + fs + 34);
    if ('letterSpacing' in g) g.letterSpacing = '0px';

    const subY = M + 34 + fs + 34 + 34;
    g.fillStyle = C.muted;
    g.font = mono(15);
    if ('letterSpacing' in g) g.letterSpacing = '2px';
    g.fillText(
      PALETTES[state.pal].name.toUpperCase() + ' — ' + state.density + ' GLYPHS / ' +
        state.tempo.toFixed(2) + ' TEMPO',
      M,
      subY
    );
    if ('letterSpacing' in g) g.letterSpacing = '0px';

    const iy = subY + 26;
    g.save();
    g.beginPath();
    g.rect(M, iy, IW, IH);
    g.clip();

    g.lineWidth = 1;
    g.strokeStyle = rgba(C.ink, 0.1);
    g.beginPath();
    for (let i = 1; i < 8; i++) {
      const x = M + (IW * i) / 8;
      g.moveTo(x, iy);
      g.lineTo(x, iy + IH);
    }
    for (let j = 1; j < 6; j++) {
      const y = iy + (IH * j) / 6;
      g.moveTo(M, y);
      g.lineTo(M + IW, y);
    }
    g.stroke();

    g.strokeStyle = rgba(C.accent, 0.5);
    g.beginPath();
    g.arc(M + IW / 2, iy + IH / 2, Math.min(IW, IH) * 0.3, 0, Math.PI * 2);
    g.stroke();

    const b = flockBounds();
    if (b && W > 2 && H > 2) {
      const padX = W * 0.25;
      const padY = H * 0.25;
      const totalW = W + padX * 2;
      const totalH = H + padY * 2;
      const fc = document.createElement('canvas');
      fc.width = Math.round(totalW * 2);
      fc.height = Math.round(totalH * 2);
      const fg = fc.getContext('2d');
      fg.setTransform(1, 0, 0, 1, padX * 2, padY * 2);
      paintFlock(fg, 2);

      const ar = IW / IH;
      let cw = Math.max(160, b.w * 1.2, b.h * 1.2 * ar);
      let ch = cw / ar;
      const k = Math.min(1, totalW / cw, totalH / ch);
      cw *= k;
      ch *= k;
      const sx = clamp(b.x + b.w / 2 + padX - cw / 2, 0, totalW - cw);
      const sy = clamp(b.y + b.h / 2 + padY - ch / 2, 0, totalH - ch);
      g.drawImage(fc, sx * 2, sy * 2, cw * 2, ch * 2, M, iy, IW, IH);
    } else if (canvas.width > 0) {
      g.drawImage(canvas, M, iy, IW, IH);
    }
    g.restore();
    g.strokeStyle = C.ink;
    g.lineWidth = 2;
    g.strokeRect(M, iy, IW, IH);

    g.fillStyle = rgba(C.ink, 0.22);
    g.fillRect(M, iy + IH + 36, IW, 1);

    const meta = [
      ['SEED', String(state.seed).padStart(4, '0')],
      ['DENSITY', String(state.density).padStart(3, '0')],
      ['TEMPO', state.tempo.toFixed(2)],
      ['PALETTE', PALETTES[state.pal].name.toUpperCase()],
    ];
    const colW = IW / meta.length;
    meta.forEach(([key, value], i) => {
      const x = M + i * colW;
      g.fillStyle = C.muted;
      g.font = mono(12);
      if ('letterSpacing' in g) g.letterSpacing = '2px';
      g.fillText(key, x, iy + IH + 68);
      g.fillStyle = C.ink;
      g.font = '600 26px Archivo, "Helvetica Neue", Helvetica, Arial, sans-serif';
      if ('letterSpacing' in g) g.letterSpacing = '0px';
      g.fillText(value, x, iy + IH + 104);
    });

    g.fillStyle = C.ink;
    g.fillRect(M, 1244, IW, 1);

    g.fillStyle = C.muted;
    g.font = mono(12);
    if ('letterSpacing' in g) g.letterSpacing = '1.5px';
    g.fillText('VETCH STARLING STUDIO — STUDIO FÜR BEWEGTE SCHRIFT', M, 1272);
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '.');
    g.textAlign = 'right';
    g.fillText('GENERATED ' + date, PW - M, 1272);
    g.textAlign = 'left';

    return new Promise((resolve) => {
      const done = (url) => {
        const a = document.createElement('a');
        a.href = url;
        a.download = 'vetch-starling-' + state.seed + '.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        if (url.startsWith('blob:')) setTimeout(() => URL.revokeObjectURL(url), 4000);
        resolve(true);
      };
      if (c.toBlob) {
        c.toBlob((blob) => {
          if (blob) done(URL.createObjectURL(blob));
          else done(c.toDataURL('image/png'));
        }, 'image/png');
      } else {
        done(c.toDataURL('image/png'));
      }
    });
  }

  async function handleExport(btn) {
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Rendering…';
    try {
      await exportPoster();
      toast('Poster saved — 1080 × 1350');
    } catch (err) {
      toast('Export failed — try again');
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  }

  /* ---------------- share ---------------- */

  function shareURL() {
    return location.href.split('#')[0] + '#' + b64encode(JSON.stringify(sharePayload()));
  }

  async function handleShare() {
    const url = shareURL();
    try {
      history.replaceState(null, '', '#' + b64encode(JSON.stringify(sharePayload())));
    } catch (err) {
      /* file:// may refuse; the copy below still works */
    }

    try {
      await navigator.clipboard.writeText(url);
      toast('Link copied — share the flock');
    } catch (err) {
      const field = document.createElement('textarea');
      field.value = url;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      field.remove();
      toast(ok ? 'Link copied — share the flock' : 'Link is in the address bar');
    }
  }

  /* ---------------- wiring ---------------- */

  function bind() {
    const phraseInput = $('#phrase');
    phraseInput.addEventListener('input', () => {
      const upper = phraseInput.value.toUpperCase().slice(0, 24);
      if (phraseInput.value !== upper) {
        const pos = phraseInput.selectionStart;
        phraseInput.value = upper;
        try { phraseInput.setSelectionRange(pos, pos); } catch (err) { /* noop */ }
      }
      state.phrase = upper;
      clearTimeout(phraseTimer);
      phraseTimer = setTimeout(() => {
        rebuild(true);
        save();
      }, 220);
    });

    $('#density').addEventListener('input', (e) => {
      state.density = Number(e.target.value);
      $('#densityOut').textContent = String(state.density).padStart(3, '0');
      rebuild(false);
      save();
    });

    $('#tempo').addEventListener('input', (e) => {
      state.tempo = Number(e.target.value) / 100;
      $('#tempoOut').textContent = state.tempo.toFixed(2);
      save();
    });

    document.querySelectorAll('input[name="pal"]').forEach((radio) => {
      radio.addEventListener('change', (e) => {
        if (!e.target.checked) return;
        state.pal = Number(e.target.value);
        applyPalette();
        save();
      });
    });

    $('#gridBtn').addEventListener('click', () => {
      state.grid = !state.grid;
      $('#gridBtn').setAttribute('aria-pressed', String(state.grid));
      $('#gridBtn').querySelector('span').textContent = state.grid ? 'On' : 'Off';
      save();
    });

    $('#soundBtn').addEventListener('click', () => {
      state.sound = !state.sound;
      $('#soundBtn').setAttribute('aria-pressed', String(state.sound));
      $('#soundBtn').querySelector('span').textContent = state.sound ? 'On' : 'Off';
      if (state.sound) {
        ensureAudio();
        chirp();
      }
      save();
    });

    $('#scatter').addEventListener('click', () => {
      burst(W * (0.35 + Math.random() * 0.3), H * (0.35 + Math.random() * 0.3), 1.2);
    });

    $('#export').addEventListener('click', (e) => handleExport(e.currentTarget));
    $('#share').addEventListener('click', handleShare);

    $('#reseed').addEventListener('click', () => {
      reseed();
      toast('Re-seeded — seed ' + String(state.seed).padStart(4, '0'));
    });

    $('#reset').addEventListener('click', () => {
      Object.assign(state, DEFAULTS);
      seedFlow();
      syncUI();
      rebuild(false);
      save();
      try { history.replaceState(null, '', location.pathname); } catch (err) { /* noop */ }
      toast('Reset — back to the first flock');
    });

    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
      ptr.active = true;
    });

    canvas.addEventListener('pointerleave', () => {
      ptr.active = false;
    });

    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
      ptr.active = true;
      ptr.down = true;
      burst(ptr.x, ptr.y, 1);
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    });

    window.addEventListener('pointerup', (e) => {
      ptr.down = false;
      if (e.pointerType !== 'mouse') ptr.active = false;
    });

    window.addEventListener('blur', () => {
      ptr.down = false;
      ptr.active = false;
    });

    window.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'button') return;

      if (e.code === 'Space') {
        e.preventDefault();
        burst(W / 2, H / 2, 1.15);
      } else if (e.key.toLowerCase() === 'e') {
        handleExport($('#export'));
      } else if (e.key.toLowerCase() === 'r') {
        reseed();
        toast('Re-seeded — seed ' + String(state.seed).padStart(4, '0'));
      } else if (e.key.toLowerCase() === 'g') {
        $('#gridBtn').click();
      }
    });

    const ro = new ResizeObserver(() => {
      if (resizeCanvas() && particles.length === 0) rebuild(false);
    });
    ro.observe(canvas);

    window.addEventListener('resize', () => {
      resizeCanvas();
    });
  }

  /* ---------------- clock ---------------- */

  function tickClock() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    $('#clock').textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }

  /* ---------------- init ---------------- */

  function init() {
    const restored = readState();
    if (restored) Object.assign(state, restored);

    syncUI();
    seedFlow();
    bind();

    resizeCanvas();
    if (particles.length === 0) rebuild(false);

    tickClock();
    setInterval(tickClock, 1000);

    requestAnimationFrame((now) => {
      last = now;
      frame(now);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
