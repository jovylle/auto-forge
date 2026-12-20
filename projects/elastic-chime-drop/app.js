/* Elastic Chime Drop — Canvas 2D physics + Web Audio chimes + WAV recorder. */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const pad2 = (n) => String(n).padStart(2, '0');
  const TAU = Math.PI * 2;

  const MAX_MARBLES = 24;
  const CHIME_MIN = 90;
  const WALL = 14;
  const FIXED = 1 / 120;
  const LEAD = 0.012;
  const MASTER_VOLUME = 0.72;
  const MAX_RECORD_SECONDS = 60;
  const TAIL_SECONDS = 3.2;
  const STORE_KEY = 'elastic-chime-drop:v1';

  const SAMPLES = [
    { no: '01', note: 'D4', freq: 293.66, color: '#ef4a2b', fg: '#f5f0e7', gloss: 'rgba(255,255,255,.6)', baseR: 27 },
    { no: '02', note: 'F4', freq: 349.23, color: '#314ce6', fg: '#f5f0e7', gloss: 'rgba(255,255,255,.6)', baseR: 25.5 },
    { no: '03', note: 'G4', freq: 392.0, color: '#f0b929', fg: '#12110f', gloss: 'rgba(255,255,255,.55)', baseR: 24 },
    { no: '04', note: 'A4', freq: 440.0, color: '#f2ebdd', fg: '#12110f', gloss: 'rgba(18,17,15,.24)', baseR: 22.5 },
    { no: '05', note: 'C5', freq: 523.25, color: '#1ca98b', fg: '#12110f', gloss: 'rgba(255,255,255,.45)', baseR: 21 },
    { no: '06', note: 'D5', freq: 587.33, color: '#fb7aa9', fg: '#12110f', gloss: 'rgba(255,255,255,.55)', baseR: 20 }
  ];

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function mixColor(a, b, t) {
    const A = hexToRgb(a);
    const B = hexToRgb(b);
    return `rgb(${Math.round(A[0] + (B[0] - A[0]) * t)}, ${Math.round(A[1] + (B[1] - A[1]) * t)}, ${Math.round(A[2] + (B[2] - A[2]) * t)})`;
  }

  for (const s of SAMPLES) {
    s.light = mixColor(s.color, '#ffffff', 0.26);
    s.dark = mixColor(s.color, '#000000', 0.17);
  }

  // ---------- DOM ----------

  const wrap = $('chamber-wrap');
  const canvas = $('chamber');
  const ctx = canvas.getContext('2d');
  const samplesEl = $('samples');
  const ghost = $('drag-ghost');
  const countEl = $('stat-count');
  const noteEl = $('stat-note');
  const chimesEl = $('stat-chimes');
  const statusEl = $('status-line');
  const clearBtn = $('clear-btn');
  const signalBars = Array.from(document.querySelectorAll('#signal i'));
  const soundBtn = $('sound-toggle');
  const soundState = $('sound-state');
  const gravityEl = $('gravity');
  const bounceEl = $('bounce');
  const dampingEl = $('damping');
  const gravityOut = $('gravity-out');
  const bounceOut = $('bounce-out');
  const dampingOut = $('damping-out');
  const recorderEl = $('recorder');
  const recBtn = $('rec-btn');
  const recLabel = $('rec-label');
  const recTime = $('rec-time');
  const recTag = $('rec-tag');
  const recStatus = $('rec-status');
  const exportBtn = $('export-btn');
  const exportLabel = $('export-label');

  // ---------- State ----------

  const params = { gravity: 1, bounce: 0.72, damping: 0.12 };

  let marbles = [];
  let pulses = [];
  let pendingHits = [];
  let chimeCount = 0;

  let W = 0;
  let H = 0;
  let dpr = 1;
  let sizeScale = 1;
  const bounds = { l: WALL, t: WALL, r: 0, b: 0 };

  let simTime = 0;
  let lastGlobalChime = -1;
  let accumulator = 0;
  let lastFrameTime = performance.now();

  let statusTimer = 0;
  let signalEnergy = new Array(signalBars.length).fill(0);
  let signalWasActive = false;

  let audio = null;
  let audioFailed = false;
  let muted = false;

  let recording = null;
  let lastExport = null;
  let takeCount = 0;
  let renderSeq = 0;
  let lastTimerText = '';

  // ---------- Small UI helpers ----------

  function fmtTime(sec) {
    const tenths = Math.max(0, Math.floor(sec * 10 + 1e-6));
    const m = Math.floor(tenths / 600);
    const rem = tenths % 600;
    return `${pad2(m)}:${pad2(Math.floor(rem / 10))}.${rem % 10}`;
  }

  function baseStatus() {
    if (marbles.length === 0) return 'DRAG A SAMPLE IN';
    if (marbles.length >= MAX_MARBLES) return 'FULL · CLEAR TO ADD';
    return `LIVE · ${pad2(marbles.length)} IN PLAY`;
  }

  function flashStatus(text, hold = 850) {
    if (statusTimer) clearTimeout(statusTimer);
    statusEl.textContent = text;
    statusTimer = window.setTimeout(() => {
      statusTimer = 0;
      statusEl.textContent = baseStatus();
    }, hold);
  }

  function refreshBaseStatus() {
    if (!statusTimer) statusEl.textContent = baseStatus();
  }

  function updateCountUi() {
    countEl.textContent = pad2(marbles.length);
    clearBtn.disabled = marbles.length === 0;
    wrap.classList.toggle('has-marbles', marbles.length > 0);
    refreshBaseStatus();
  }

  function pulseSignal(vel) {
    for (let i = 0; i < signalEnergy.length; i++) {
      const e = clamp(vel * (0.55 + Math.random() * 0.5) * (1 - i * 0.045), 0, 1);
      if (e > signalEnergy[i]) signalEnergy[i] = e;
    }
  }

  function updateSignal(dt) {
    let any = false;
    for (let i = 0; i < signalEnergy.length; i++) {
      const prev = signalEnergy[i];
      if (prev > 0) {
        const next = Math.max(0, prev - dt * 2.2);
        signalEnergy[i] = next;
        signalBars[i].style.transform = `scaleY(${(0.14 + next * 0.86).toFixed(2)})`;
        if (next > 0.001) any = true;
      }
    }
    if (signalWasActive && !any) {
      for (const bar of signalBars) bar.style.transform = 'scaleY(0)';
    }
    signalWasActive = any;
  }

  function resetSignal() {
    signalEnergy = new Array(signalBars.length).fill(0);
    signalWasActive = false;
    for (const bar of signalBars) bar.style.transform = 'scaleY(0)';
  }

  // ---------- Persistence ----------

  function readStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function writeStore() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        gravity: params.gravity,
        bounce: params.bounce,
        damping: params.damping,
        muted
      }));
    } catch {
      /* storage is optional */
    }
  }

  // ---------- Audio ----------

  function makeImpulseBuffer(actx) {
    const rate = actx.sampleRate;
    const len = Math.floor(rate * 2.6);
    const buf = actx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const noise = Math.random() * 2 - 1;
        lp += 0.32 * (noise - lp);
        const bloom = Math.min(1, i / (rate * 0.012));
        data[i] = lp * Math.pow(1 - t, 3.1) * bloom * 0.9;
      }
    }
    return buf;
  }

  function makeClickBuffer(actx) {
    const rate = actx.sampleRate;
    const len = Math.max(1, Math.floor(rate * 0.04));
    const buf = actx.createBuffer(1, len, rate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 5);
    }
    return buf;
  }

  function createSpace(actx, destination, masterVolume) {
    const input = actx.createGain();
    const dry = actx.createGain();
    dry.gain.value = 0.86;
    const wet = actx.createGain();
    wet.gain.value = 0.34;
    const convolver = actx.createConvolver();
    convolver.buffer = makeImpulseBuffer(actx);
    const master = actx.createGain();
    master.gain.value = masterVolume;
    const comp = actx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 18;
    comp.ratio.value = 5;
    comp.attack.value = 0.003;
    comp.release.value = 0.25;
    const output = actx.createGain();
    output.gain.value = 1;

    input.connect(dry);
    dry.connect(master);
    input.connect(convolver);
    convolver.connect(wet);
    wet.connect(master);
    master.connect(comp);
    comp.connect(output);
    output.connect(destination);

    return { ctx: actx, input, master, output, clickBuffer: makeClickBuffer(actx) };
  }

  function scheduleChime(space, freq, when, vel, pan, kind) {
    const actx = space.ctx;
    const t = Math.max(0, when);
    const v = clamp(vel, 0, 1);
    let dest = space.input;

    if (typeof actx.createStereoPanner === 'function') {
      const panner = actx.createStereoPanner();
      panner.pan.setValueAtTime(clamp(pan, -1, 1), t);
      panner.connect(space.input);
      dest = panner;
    }

    // Inharmonic upper partials give the sine fundamental a bell-like chime color.
    const partials = [
      [1, 0.27, 2.05, 0.008],
      [2.004, 0.078, 1.1, 0.006],
      [3.011, 0.033, 0.62, 0.004],
      [4.237, 0.013, 0.34, 0.003]
    ];
    for (const [ratio, amp, decay, attack] of partials) {
      const osc = actx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio, t);
      const g = actx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(amp * v, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + attack + decay + 0.04);
    }

    const body = actx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(freq, t);
    const bodyGain = actx.createGain();
    bodyGain.gain.setValueAtTime(0.0001, t);
    bodyGain.gain.linearRampToValueAtTime(0.05 * v, t + 0.012);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
    body.connect(bodyGain);
    bodyGain.connect(dest);
    body.start(t);
    body.stop(t + 1);

    const click = actx.createBufferSource();
    click.buffer = space.clickBuffer;
    const bp = actx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(clamp(freq * 4.2, 1300, 5600), t);
    bp.Q.setValueAtTime(1, t);
    const clickGain = actx.createGain();
    clickGain.gain.setValueAtTime(0.1 * v, t);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    click.connect(bp);
    bp.connect(clickGain);
    clickGain.connect(dest);
    click.start(t);
    click.stop(t + 0.05);
  }

  function updateSoundUi() {
    if (audioFailed) {
      soundBtn.disabled = true;
      soundBtn.setAttribute('aria-pressed', 'false');
      soundState.textContent = 'N/A';
      return;
    }
    soundBtn.disabled = false;
    soundBtn.setAttribute('aria-pressed', String(!muted));
    soundState.textContent = muted ? 'OFF' : 'ON';
  }

  function ensureAudio() {
    if (audioFailed) return null;
    if (!audio) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) {
        audioFailed = true;
        updateSoundUi();
        return null;
      }
      try {
        const actx = new AC();
        const space = createSpace(actx, actx.destination, MASTER_VOLUME);
        space.master.gain.value = muted ? 0 : MASTER_VOLUME;
        audio = { ctx: actx, space };
        updateSoundUi();
      } catch (err) {
        console.warn('Elastic Chime Drop: Web Audio unavailable', err);
        audioFailed = true;
        updateSoundUi();
        return null;
      }
    }
    if (audio.ctx.state === 'suspended') {
      const resumed = audio.ctx.resume();
      if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {});
    }
    return audio.ctx;
  }

  soundBtn.addEventListener('click', () => {
    const actx = ensureAudio();
    if (audioFailed) return;
    muted = !muted;
    if (audio && audio.ctx === actx) {
      const now = audio.ctx.currentTime;
      audio.space.master.gain.cancelScheduledValues(now);
      audio.space.master.gain.setTargetAtTime(muted ? 0 : MASTER_VOLUME, now, 0.012);
    }
    updateSoundUi();
    writeStore();
  });

  // ---------- Canvas backdrop & rendering ----------

  function drawBackdrop() {
    const c = ctx;
    const cx = (bounds.l + bounds.r) / 2;
    const cy = (bounds.t + bounds.b) / 2;

    c.save();
    c.beginPath();
    c.rect(bounds.l, bounds.t, bounds.r - bounds.l, bounds.b - bounds.t);
    c.clip();

    const step = W < 520 ? 36 : 46;
    c.strokeStyle = 'rgba(241,235,223,.052)';
    c.lineWidth = 1;
    c.beginPath();
    for (let x = cx; x <= bounds.r; x += step) {
      const px = Math.round(x) + 0.5;
      c.moveTo(px, bounds.t);
      c.lineTo(px, bounds.b);
    }
    for (let x = cx - step; x >= bounds.l; x -= step) {
      const px = Math.round(x) + 0.5;
      c.moveTo(px, bounds.t);
      c.lineTo(px, bounds.b);
    }
    for (let y = bounds.t; y <= bounds.b; y += step) {
      const py = Math.round(y) + 0.5;
      c.moveTo(bounds.l, py);
      c.lineTo(bounds.r, py);
    }
    c.stroke();

    const minSide = Math.min(bounds.r - bounds.l, bounds.b - bounds.t);
    c.strokeStyle = 'rgba(241,235,223,.075)';
    for (const k of [0.2, 0.35, 0.5]) {
      c.beginPath();
      c.arc(cx, cy, minSide * k, 0, TAU);
      c.stroke();
    }

    c.strokeStyle = 'rgba(241,235,223,.22)';
    c.beginPath();
    c.moveTo(cx - 6, cy);
    c.lineTo(cx + 6, cy);
    c.moveTo(cx, cy - 6);
    c.lineTo(cx, cy + 6);
    c.stroke();
    c.restore();

    c.strokeStyle = 'rgba(241,235,223,.32)';
    c.lineWidth = 1;
    c.strokeRect(bounds.l + 0.5, bounds.t + 0.5, bounds.r - bounds.l - 1, bounds.b - bounds.t - 1);

    const floorW = Math.min(96, (bounds.r - bounds.l) * 0.2);
    c.strokeStyle = '#e63d22';
    c.lineWidth = 3;
    c.lineCap = 'butt';
    c.beginPath();
    c.moveTo(bounds.l, bounds.b - 1);
    c.lineTo(bounds.l + floorW, bounds.b - 1);
    c.stroke();

    c.fillStyle = 'rgba(241,235,223,.42)';
    c.font = '600 8.5px "SFMono-Regular", Menlo, Consolas, monospace';
    c.textBaseline = 'top';
    c.textAlign = 'left';
    c.fillText('FIG. 01 — CROSS-SECTION', bounds.l + 11, bounds.t + 10);
    c.textAlign = 'right';
    c.fillText('STRIKE → CHIME', bounds.r - 11, bounds.t + 10);
  }

  function drawMarble(m) {
    const s = m.sample;
    const r = m.r;
    const c = ctx;
    c.save();
    c.translate(m.x, m.y);

    c.beginPath();
    c.arc(0, 0, r + 3, 0, TAU);
    c.strokeStyle = 'rgba(241,235,223,.22)';
    c.lineWidth = 1;
    c.stroke();

    const grad = c.createRadialGradient(-r * 0.36, -r * 0.4, r * 0.06, 0, 0, r * 1.04);
    grad.addColorStop(0, s.light);
    grad.addColorStop(0.52, s.color);
    grad.addColorStop(1, s.dark);
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.fillStyle = grad;
    c.fill();
    c.lineWidth = 1.25;
    c.strokeStyle = 'rgba(18,17,15,.45)';
    c.stroke();

    c.beginPath();
    c.arc(0, 0, r * 0.72, Math.PI * 1.06, Math.PI * 1.45);
    c.strokeStyle = s.gloss;
    c.lineWidth = Math.max(1.4, r * 0.075);
    c.lineCap = 'round';
    c.stroke();

    c.fillStyle = s.fg;
    c.font = `800 ${Math.max(8, Math.round(r * 0.5))}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(s.note, 0, r * 0.05);
    c.restore();
  }

  function draw(dt) {
    if (W < 1 || H < 1) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#12110f';
    ctx.fillRect(0, 0, W, H);
    drawBackdrop();

    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.age += dt;
      if (p.age >= p.life) {
        pulses.splice(i, 1);
        continue;
      }
      const k = p.age / p.life;
      const ease = 1 - Math.pow(1 - k, 2.2);
      const radius = p.r * 0.84 + ease * (58 + 112 * p.vel);
      ctx.globalAlpha = (1 - k) * (1 - k) * 0.85;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.2 - k * 1.1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, TAU);
      ctx.stroke();
      if (k < 0.35) {
        ctx.globalAlpha = (1 - k / 0.35) * 0.75;
        ctx.fillStyle = '#f5f0e7';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3 + k * 6, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    for (const m of marbles) drawMarble(m);
  }

  function resize() {
    const rect = wrap.getBoundingClientRect();
    if (rect.width < 80 || rect.height < 80) return;
    W = rect.width;
    H = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bw = Math.round(W * dpr);
    const bh = Math.round(H * dpr);
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bounds.l = WALL;
    bounds.t = WALL;
    bounds.r = W - WALL;
    bounds.b = H - WALL;
    sizeScale = clamp(Math.min(W / 720, H / 500), 0.74, 1.12);

    for (const m of marbles) {
      m.r = m.sample.baseR * sizeScale;
      m.mass = m.r * m.r;
      m.x = clamp(m.x, bounds.l + m.r, bounds.r - m.r);
      m.y = clamp(m.y, bounds.t + m.r, bounds.b - m.r);
    }
    draw(0);
  }

  // ---------- Physics ----------

  function pushHit(marble, impact, x, y, kind) {
    if (impact < CHIME_MIN) return;
    pendingHits.push({
      marble,
      impact,
      x,
      y,
      kind,
      weight: kind === 'wall' ? impact * 0.72 : impact
    });
  }

  function impactToVel(impact) {
    const t = clamp((impact - 60) / 960, 0, 1);
    return 0.2 + 0.8 * Math.pow(t, 0.62);
  }

  function stepPhysics(dt) {
    const g = params.gravity * 980;
    const e = params.bounce;
    const drag = Math.exp(-params.damping * 2.2 * dt);

    for (const m of marbles) {
      m.vy += g * dt;
      if (drag < 1) {
        m.vx *= drag;
        m.vy *= drag;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;

      if (m.x - m.r < bounds.l) {
        m.x = bounds.l + m.r;
        if (m.vx < 0) {
          const impact = -m.vx;
          const next = impact * e;
          m.vx = next < 14 ? 0 : next;
          pushHit(m, impact, bounds.l, m.y, 'wall');
        }
      } else if (m.x + m.r > bounds.r) {
        m.x = bounds.r - m.r;
        if (m.vx > 0) {
          const impact = m.vx;
          const next = impact * e;
          m.vx = next < 14 ? 0 : -next;
          pushHit(m, impact, bounds.r, m.y, 'wall');
        }
      }

      if (m.y - m.r < bounds.t) {
        m.y = bounds.t + m.r;
        if (m.vy < 0) {
          const impact = -m.vy;
          const next = impact * e;
          m.vy = next < 14 ? 0 : next;
          pushHit(m, impact, m.x, bounds.t, 'wall');
        }
      } else if (m.y + m.r > bounds.b) {
        m.y = bounds.b - m.r;
        if (m.vy > 0) {
          const impact = m.vy;
          if (impact < 34) m.vy = 0;
          else m.vy = -impact * e;
          m.vx *= 1 - 0.22 * dt;
          pushHit(m, impact, m.x, bounds.b, 'wall');
        }
      }
    }

    for (let i = 0; i < marbles.length; i++) {
      const a = marbles[i];
      for (let j = i + 1; j < marbles.length; j++) {
        const b = marbles[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        const minD = a.r + b.r;
        const d2 = dx * dx + dy * dy;
        if (d2 >= minD * minD) continue;

        let d = Math.sqrt(d2);
        if (d < 1e-4) {
          dx = 1;
          dy = 0;
          d = 1e-4;
        }
        const nx = dx / d;
        const ny = dy / d;
        const overlap = minD - d;
        const invA = 1 / a.mass;
        const invB = 1 / b.mass;
        const invSum = invA + invB;

        const corr = Math.max(overlap - 0.04, 0) * 0.86;
        a.x -= nx * corr * (invA / invSum);
        a.y -= ny * corr * (invA / invSum);
        b.x += nx * corr * (invB / invSum);
        b.y += ny * corr * (invB / invSum);

        const rvx = b.vx - a.vx;
        const rvy = b.vy - a.vy;
        const vn = rvx * nx + rvy * ny;
        if (vn < 0) {
          const impact = -vn;
          const impulse = ((1 + e) * impact) / invSum;
          a.vx -= impulse * nx * invA;
          a.vy -= impulse * ny * invA;
          b.vx += impulse * nx * invB;
          b.vy += impulse * ny * invB;

          if (impact >= CHIME_MIN) {
            const cx = a.x + nx * (a.r - 1);
            const cy = a.y + ny * (a.r - 1);
            pendingHits.push({ marble: a, impact, x: cx, y: cy, kind: 'marble', weight: impact * 1.02 });
            pendingHits.push({ marble: b, impact, x: cx, y: cy, kind: 'marble', weight: impact });
          }
        }
      }
    }

    for (const m of marbles) {
      m.x = clamp(m.x, bounds.l + m.r, bounds.r - m.r);
      m.y = clamp(m.y, bounds.t + m.r, bounds.b - m.r);
    }
  }

  function triggerChime(hit) {
    const isWall = hit.kind === 'wall';
    const vel = impactToVel(hit.impact) * (isWall ? 0.82 : 1);
    const pan = clamp((hit.x / Math.max(1, W)) * 2 - 1, -1, 1) * 0.65;
    const sample = hit.marble.sample;
    const ctxNow = audio && audio.ctx ? audio.ctx.currentTime : null;
    const when = ctxNow !== null ? ctxNow + LEAD : null;

    if (ctxNow !== null && !muted) {
      scheduleChime(audio.space, sample.freq, when, vel, pan, hit.kind);
    }

    if (recording) {
      const t = when !== null
        ? Math.max(0, when - recording.startedAt)
        : Math.max(0, performance.now() / 1000 - recording.startedAt);
      recording.events.push({ t, freq: sample.freq, vel, pan, kind: hit.kind });
    }

    pulses.push({
      x: hit.x,
      y: hit.y,
      color: sample.color,
      vel,
      r: hit.marble.r,
      age: 0,
      life: 0.4 + 0.36 * vel
    });
    if (pulses.length > 48) pulses.splice(0, pulses.length - 48);

    chimeCount += 1;
    chimesEl.textContent = String(chimeCount).padStart(3, '0');
    noteEl.textContent = `${sample.note} · ${sample.freq.toFixed(1)} HZ`;
    pulseSignal(vel);
    flashStatus(isWall ? `CHIME · ${sample.note} / WALL` : `CHIME · ${sample.note}`, 780);
  }

  function flushHits() {
    if (!pendingHits.length) return;
    if (simTime - lastGlobalChime < 0.05) {
      pendingHits.length = 0;
      return;
    }
    pendingHits.sort((a, b) => b.weight - a.weight);
    let played = 0;
    for (const hit of pendingHits) {
      if (played >= 2) break;
      if (simTime - hit.marble.lastChime < 0.12) continue;
      hit.marble.lastChime = simTime;
      played += 1;
      triggerChime(hit);
    }
    pendingHits.length = 0;
    if (played > 0) lastGlobalChime = simTime;
  }

  function addMarble(index, x, y, vx = 0, vy = 0) {
    if (marbles.length >= MAX_MARBLES) {
      flashStatus('FULL · CLEAR TO ADD', 1100);
      return false;
    }
    const sample = SAMPLES[index];
    if (!sample) return false;
    if (bounds.r <= bounds.l) resize();

    const r = sample.baseR * sizeScale;
    let px = clamp(x, bounds.l + r + 1, bounds.r - r - 1);
    let py = clamp(y, bounds.t + r + 1, bounds.b - r - 1);

    for (let pass = 0; pass < 6; pass++) {
      let moved = false;
      for (const other of marbles) {
        let dx = px - other.x;
        let dy = py - other.y;
        let d = Math.hypot(dx, dy);
        const need = r + other.r + 1.2;
        if (d < need) {
          if (d < 1e-3) {
            dx = Math.random() - 0.5;
            dy = Math.random() - 0.5;
            d = Math.hypot(dx, dy) || 1;
          }
          px = other.x + (dx / d) * need;
          py = other.y + (dy / d) * need;
          moved = true;
        }
      }
      px = clamp(px, bounds.l + r + 1, bounds.r - r - 1);
      py = clamp(py, bounds.t + r + 1, bounds.b - r - 1);
      if (!moved) break;
    }

    marbles.push({
      sample,
      x: px,
      y: py,
      vx: clamp(vx, -1200, 1200),
      vy: clamp(vy, -900, 1350),
      r,
      mass: r * r,
      lastChime: -9
    });

    updateCountUi();
    flashStatus(`MARBLE IN · ${sample.note}`, 600);
    return true;
  }

  // ---------- Sample tray & drag-in ----------

  function buildSamples() {
    SAMPLES.forEach((s, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sample';
      btn.dataset.index = String(i);
      btn.style.setProperty('--c', s.color);
      btn.style.setProperty('--fg', s.fg);
      btn.setAttribute('aria-label', `Drop ${s.note} sample, ${s.freq.toFixed(2)} hertz`);

      const top = document.createElement('span');
      top.className = 'sample-top';
      const no = document.createElement('span');
      no.className = 'sample-no';
      no.textContent = s.no;
      const swatch = document.createElement('span');
      swatch.className = 'sample-swatch';
      swatch.setAttribute('aria-hidden', 'true');
      top.append(no, swatch);

      const name = document.createElement('span');
      name.className = 'sample-name';
      name.textContent = s.note;
      const hz = document.createElement('span');
      hz.className = 'sample-hz';
      hz.textContent = `${s.freq.toFixed(2)} HZ`;

      btn.append(top, name, hz);
      samplesEl.appendChild(btn);
    });
  }

  let drag = null;
  let lastPointerDropAt = -1e9;

  function isOverChamber(x, y) {
    const r = wrap.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }

  function dropFromTap(index) {
    ensureAudio();
    const sample = SAMPLES[index];
    if (!sample) return;
    const r = sample.baseR * sizeScale;
    const mid = (bounds.l + bounds.r) / 2;
    const spread = Math.max(20, (bounds.r - bounds.l) * 0.26);
    const x = clamp(mid + (Math.random() * 2 - 1) * spread, bounds.l + r + 2, bounds.r - r - 2);
    const y = bounds.t + r + 2;
    addMarble(index, x, y, (Math.random() - 0.5) * 90, 60);
  }

  function finishDrag(e, cancelled) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const d = drag;
    drag = null;
    wrap.classList.remove('is-target');
    ghost.classList.remove('is-on');
    d.btn.classList.remove('is-dragging');
    document.body.classList.remove('is-dragging');
    try {
      d.btn.releasePointerCapture(e.pointerId);
    } catch {
      /* capture may already be released */
    }
    if (cancelled) return;
    // Touch browsers may synthesize a detail-0 click after pointerup; don't drop twice.
    lastPointerDropAt = performance.now();
    if (!d.moved) {
      dropFromTap(d.index);
      return;
    }
    if (!isOverChamber(e.clientX, e.clientY)) {
      flashStatus('DROP INSIDE THE CHAMBER', 950);
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const idle = performance.now() - d.lastT;
    const carry = idle > 90 ? 0 : 1;
    const vx = clamp(d.vx * 950 * carry, -1200, 1200);
    const vy = clamp(d.vy * 950 * carry, -900, 1350);
    addMarble(d.index, x, y, vx, vy);
  }

  samplesEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const btn = e.target.closest('.sample');
    if (!btn) return;
    const index = Number(btn.dataset.index);
    if (!Number.isInteger(index) || !SAMPLES[index]) return;
    e.preventDefault();
    ensureAudio();
    drag = {
      index,
      btn,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastT: performance.now(),
      vx: 0,
      vy: 0,
      moved: false
    };
    try {
      btn.setPointerCapture(e.pointerId);
    } catch {
      /* pointer capture is a progressive nicety */
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const now = performance.now();
    const dt = Math.max(8, now - drag.lastT);
    const dx = e.clientX - drag.lastX;
    const dy = e.clientY - drag.lastY;
    drag.vx = drag.vx * 0.55 + (dx / dt) * 0.45;
    drag.vy = drag.vy * 0.55 + (dy / dt) * 0.45;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    drag.lastT = now;

    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 7) return;
      drag.moved = true;
      const sample = SAMPLES[drag.index];
      ghost.style.setProperty('--c', sample.color);
      ghost.style.setProperty('--fg', sample.fg);
      ghost.textContent = sample.note;
      ghost.classList.add('is-on');
      drag.btn.classList.add('is-dragging');
      document.body.classList.add('is-dragging');
    }
    ghost.style.left = `${e.clientX}px`;
    ghost.style.top = `${e.clientY}px`;
    wrap.classList.toggle('is-target', isOverChamber(e.clientX, e.clientY));
  });

  window.addEventListener('pointerup', (e) => finishDrag(e, false));
  window.addEventListener('pointercancel', (e) => finishDrag(e, true));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drag) {
      finishDrag({ pointerId: drag.pointerId }, true);
    }
  });

  samplesEl.addEventListener('click', (e) => {
    if (e.detail !== 0) return;
    if (performance.now() - lastPointerDropAt < 450) return;
    const btn = e.target.closest('.sample');
    if (!btn) return;
    const index = Number(btn.dataset.index);
    if (!Number.isInteger(index)) return;
    ensureAudio();
    dropFromTap(index);
  });

  // ---------- Recorder & WAV export ----------

  function renderOffline(octx) {
    return new Promise((resolve, reject) => {
      let done = false;
      const ok = (buffer) => {
        if (!done) {
          done = true;
          resolve(buffer);
        }
      };
      const fail = (err) => {
        if (!done) {
          done = true;
          reject(err);
        }
      };
      octx.oncomplete = (e) => ok(e.renderedBuffer);
      try {
        const p = octx.startRendering();
        if (p && typeof p.then === 'function') p.then(ok, fail);
      } catch (err) {
        fail(err);
      }
    });
  }

  function encodeWav(buffer) {
    const channels = Math.min(2, buffer.numberOfChannels);
    const frames = buffer.length;
    const blockAlign = channels * 2;
    const dataBytes = frames * blockAlign;
    const ab = new ArrayBuffer(44 + dataBytes);
    const view = new DataView(ab);
    const tag = (offset, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };

    tag(0, 'RIFF');
    view.setUint32(4, 36 + dataBytes, true);
    tag(8, 'WAVE');
    tag(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels, true);
    view.setUint32(24, buffer.sampleRate, true);
    view.setUint32(28, buffer.sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    tag(36, 'data');
    view.setUint32(40, dataBytes, true);

    const left = buffer.getChannelData(0);
    const right = channels > 1 ? buffer.getChannelData(1) : left;
    let offset = 44;
    for (let i = 0; i < frames; i++) {
      const l = clamp(left[i], -1, 1);
      const r = clamp(right[i], -1, 1);
      view.setInt16(offset, l < 0 ? l * 32768 : l * 32767, true);
      view.setInt16(offset + 2, r < 0 ? r * 32768 : r * 32767, true);
      offset += 4;
    }
    return new Blob([ab], { type: 'audio/wav' });
  }

  async function renderJamToWav(jam) {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) throw new Error('OfflineAudioContext is unavailable');
    const sr = 44100;
    const total = jam.duration + TAIL_SECONDS;
    const octx = new OAC(2, Math.ceil(total * sr), sr);
    const space = createSpace(octx, octx.destination, 0.74);

    space.output.gain.setValueAtTime(1, 0);
    space.output.gain.setValueAtTime(1, Math.max(0, total - 0.65));
    space.output.gain.linearRampToValueAtTime(0, total);

    for (const ev of jam.events) {
      scheduleChime(space, ev.freq, Math.max(0, ev.t), ev.vel, ev.pan, ev.kind);
    }
    const buffer = await renderOffline(octx);
    return encodeWav(buffer);
  }

  function updateRecTimer() {
    if (!recording) return;
    const elapsed = Math.min(MAX_RECORD_SECONDS, Math.max(0, (performance.now() - recording.wallStart) / 1000));
    const text = fmtTime(elapsed);
    if (text !== lastTimerText) {
      recTime.textContent = text;
      lastTimerText = text;
    }
  }

  function startRecording() {
    if (recording) return;
    const actx = ensureAudio();
    lastExport = null;
    renderSeq += 1;
    exportBtn.disabled = true;
    exportLabel.textContent = 'EXPORT WAV';
    recStatus.classList.remove('is-ready');

    const take = takeCount + 1;
    takeCount = take;
    recording = {
      take,
      startedAt: actx ? actx.currentTime : performance.now() / 1000,
      wallStart: performance.now(),
      events: [],
      timer: 0
    };
    recording.timer = window.setTimeout(() => stopRecording(), MAX_RECORD_SECONDS * 1000);

    recBtn.classList.add('is-recording');
    recBtn.setAttribute('aria-pressed', 'true');
    recLabel.textContent = 'STOP & RENDER';
    recorderEl.classList.add('is-recording');
    recTag.textContent = 'REC';
    lastTimerText = '';
    recTime.textContent = '00:00.0';
    recStatus.textContent = muted ? 'RECORDING · MONITOR MUTED' : 'RECORDING · DROP MARBLES';
  }

  function stopRecording() {
    if (!recording) return;
    const r = recording;
    recording = null;
    clearTimeout(r.timer);

    const elapsed = clamp((performance.now() - r.wallStart) / 1000, 0, MAX_RECORD_SECONDS);
    recBtn.classList.remove('is-recording');
    recBtn.setAttribute('aria-pressed', 'false');
    recLabel.textContent = 'RECORD JAM';
    recorderEl.classList.remove('is-recording');
    recTag.textContent = 'WAV / 44.1K';
    recTime.textContent = fmtTime(elapsed);
    recStatus.classList.remove('is-ready');
    recStatus.textContent = 'RENDERING TAKE…';
    exportBtn.disabled = true;
    exportLabel.textContent = 'RENDERING…';

    const seq = (renderSeq += 1);
    const jam = { duration: elapsed, events: r.events.slice(), take: r.take };

    renderJamToWav(jam).then((blob) => {
      if (seq !== renderSeq) return;
      lastExport = {
        blob,
        filename: `elastic-chime-drop-take-${pad2(r.take)}.wav`
      };
      const count = jam.events.length;
      recStatus.textContent = `TAKE ${pad2(r.take)} READY · ${count} ${count === 1 ? 'CHIME' : 'CHIMES'} · ${fmtTime(elapsed)}`;
      recStatus.classList.add('is-ready');
      exportBtn.disabled = false;
      exportLabel.textContent = 'EXPORT WAV';
    }).catch((err) => {
      if (seq !== renderSeq) return;
      recStatus.textContent = 'RENDER FAILED — RECORD AGAIN';
      exportBtn.disabled = true;
      exportLabel.textContent = 'EXPORT WAV';
      console.warn('Elastic Chime Drop: could not render jam', err);
    });
  }

  recBtn.addEventListener('click', () => {
    if (recording) stopRecording();
    else startRecording();
  });

  exportBtn.addEventListener('click', () => {
    if (!lastExport) return;
    const { blob, filename } = lastExport;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);

    exportBtn.disabled = true;
    exportLabel.textContent = 'EXPORTED ✓';
    const seq = renderSeq;
    window.setTimeout(() => {
      if (seq !== renderSeq || !lastExport || recording) return;
      exportBtn.disabled = false;
      exportLabel.textContent = 'EXPORT WAV';
    }, 1300);
  });

  // ---------- Physics control bindings ----------

  function setSliderFill(el) {
    const min = Number(el.min);
    const max = Number(el.max);
    const v = Number(el.value);
    const pct = max > min ? ((v - min) / (max - min)) * 100 : 0;
    el.style.setProperty('--p', `${clamp(pct, 0, 100).toFixed(2)}%`);
  }

  function updatePhysicsUi() {
    gravityEl.value = String(params.gravity);
    bounceEl.value = String(params.bounce);
    dampingEl.value = String(params.damping);

    gravityOut.textContent = `${params.gravity.toFixed(2)} g`;
    bounceOut.textContent = params.bounce.toFixed(2);
    dampingOut.textContent = params.damping.toFixed(2);

    gravityEl.setAttribute('aria-valuetext', `${params.gravity.toFixed(2)} g`);
    bounceEl.setAttribute('aria-valuetext', params.bounce.toFixed(2));
    dampingEl.setAttribute('aria-valuetext', params.damping.toFixed(2));

    setSliderFill(gravityEl);
    setSliderFill(bounceEl);
    setSliderFill(dampingEl);
  }

  gravityEl.addEventListener('input', () => {
    params.gravity = clamp(parseFloat(gravityEl.value) || 0, 0, 2);
    updatePhysicsUi();
  });
  bounceEl.addEventListener('input', () => {
    params.bounce = clamp(parseFloat(bounceEl.value) || 0.2, 0.2, 1);
    updatePhysicsUi();
  });
  dampingEl.addEventListener('input', () => {
    params.damping = clamp(parseFloat(dampingEl.value) || 0, 0, 1);
    updatePhysicsUi();
  });
  for (const el of [gravityEl, bounceEl, dampingEl]) {
    el.addEventListener('change', writeStore);
  }

  clearBtn.addEventListener('click', () => {
    marbles = [];
    pulses = [];
    pendingHits.length = 0;
    chimeCount = 0;
    chimesEl.textContent = '000';
    noteEl.textContent = '—';
    if (statusTimer) {
      clearTimeout(statusTimer);
      statusTimer = 0;
    }
    resetSignal();
    updateCountUi();
  });

  // ---------- Main loop & init ----------

  function frame(now) {
    const elapsed = Math.max(0, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    const delta = Math.min(elapsed, 0.1);
    accumulator += delta;

    let steps = 0;
    while (accumulator >= FIXED && steps < 10) {
      stepPhysics(FIXED);
      accumulator -= FIXED;
      simTime += FIXED;
      steps += 1;
    }
    if (steps === 10) accumulator = 0;

    flushHits();
    draw(delta);
    updateSignal(delta);
    updateRecTimer();
    requestAnimationFrame(frame);
  }

  function init() {
    const saved = readStore();
    if (Number.isFinite(saved.gravity)) params.gravity = clamp(saved.gravity, 0, 2);
    if (Number.isFinite(saved.bounce)) params.bounce = clamp(saved.bounce, 0.2, 1);
    if (Number.isFinite(saved.damping)) params.damping = clamp(saved.damping, 0, 1);
    muted = saved.muted === true;

    buildSamples();
    updatePhysicsUi();
    updateSoundUi();
    updateCountUi();
    resize();

    window.addEventListener('resize', resize);
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(resize);
      ro.observe(wrap);
    }

    lastFrameTime = performance.now();
    requestAnimationFrame(frame);
  }

  init();
})();
