/* Pocket Plinko Sampler — a cottage-garden plinko board with a twelve-voice peg sampler. */
(() => {
  "use strict";

  /* ---------------- Constants ---------------- */

  const W = 600;
  const H = 620;
  const WALL_L = 28;
  const WALL_R = 572;
  const FLOOR_Y = 584;
  const SPAWN_Y = 64;
  const AIM_MIN = 96;
  const AIM_MAX = 504;
  const MAX_BALLS = 40;
  const PEG_R = 12;
  const BALL_R = 8.5;
  const FIXED = 1 / 120;
  const MAX_FRAME = 0.05;
  const TAU = Math.PI * 2;
  const LS_KEY = "pocket-plinko-sampler-v1";
  const RECORD_SECONDS = 2.5;

  const PALETTE = [
    { name: "Dew Drop", kind: "glassy water drop", color: "#6fa8b8", dark: "#3f7484", tint: "#e4f0f1" },
    { name: "Moss Kick", kind: "warm low thump", color: "#7d9a5b", dark: "#536d3d", tint: "#ecf1e1" },
    { name: "Acorn Snare", kind: "crackly autumn snare", color: "#b07d4f", dark: "#7d5531", tint: "#f3e9dc" },
    { name: "Thimble Tick", kind: "tiny brass click", color: "#c9a66b", dark: "#8d6c3a", tint: "#f6eedf" },
    { name: "Petal Clap", kind: "soft hand clap", color: "#e29a9a", dark: "#a95c60", tint: "#faeae8" },
    { name: "Twig Rim", kind: "dry wooden knock", color: "#8d6e63", dark: "#60473e", tint: "#efe7e2" },
    { name: "Bellflower Chime", kind: "violet little bell", color: "#9186c4", dark: "#5f558f", tint: "#eeecf8" },
    { name: "Clover Shaker", kind: "bright leafy shaker", color: "#79b37c", dark: "#4c814f", tint: "#e8f3e7" },
    { name: "Hearth Tom", kind: "round fireside drum", color: "#c8714f", dark: "#8f472d", tint: "#f8e8df" },
    { name: "Pebble Pop", kind: "pocket stone pop", color: "#9aa0a6", dark: "#666d74", tint: "#eceeef" },
    { name: "Fern Whisk", kind: "feathery brush", color: "#6f9a7c", dark: "#456c58", tint: "#e6f0ea" },
    { name: "Honey Bowl", kind: "slow amber gong", color: "#e0b34f", dark: "#96701f", tint: "#faf0d9" }
  ];

  const BALL_COLORS = [
    { fill: "#c95d6b", dark: "#8a3a45", leaf: "#6f8f5e" },
    { fill: "#e3a84b", dark: "#a06d25", leaf: "#7b985c" },
    { fill: "#6c84b3", dark: "#42567d", leaf: "#7b985c" },
    { fill: "#96668f", dark: "#5f3e5b", leaf: "#7b985c" },
    { fill: "#e08b95", dark: "#a85763", leaf: "#7b985c" },
    { fill: "#d97a54", dark: "#934a2f", leaf: "#7b985c" }
  ];

  const PETAL_COLORS = ["#e7a3a3", "#f2d58b", "#c8b7e6", "#b7cfa4", "#e8b28c", "#fff7e8"];

  /* ---------------- Helpers ---------------- */

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const padNo = (i) => String(i + 1).padStart(2, "0");
  const $ = (id) => document.getElementById(id);
  const reducedMotion = () => {
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
  };

  function makeRng(seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  /* ---------------- DOM ---------------- */

  const canvas = $("board");
  const ctx = canvas.getContext("2d");
  const canvasWrap = canvas.parentElement;
  const ballCountEl = $("ballCount");
  const ballTallyEl = $("ballTally");
  const dropOneBtn = $("dropOne");
  const dropTenBtn = $("dropTen");
  const fillFortyBtn = $("fillForty");
  const padGrid = $("padGrid");
  const resetSamplesBtn = $("resetSamples");
  const recordBtn = $("recordBtn");
  const recordLabel = $("recordLabel");
  const recordHint = $("recordHint");
  const gravityInput = $("gravity");
  const bounceInput = $("bounce");
  const gravityOut = $("gravityOut");
  const bounceOut = $("bounceOut");
  const gravityMoodEl = $("gravityMood");
  const bounceMoodEl = $("bounceMood");
  const muteBtn = $("muteBtn");
  const muteLabel = $("muteLabel");
  const statusChip = $("statusChip");
  const statusText = $("statusText");
  const toastEl = $("toast");
  const liveStatus = $("liveStatus");
  const skipLink = document.querySelector(".skip-link");

  /* ---------------- State ---------------- */

  const state = { gravity: 1100, bounce: 0.72, selected: 0, muted: false };
  const samples = PALETTE.map((p) => ({ ...p, buffer: null, custom: false }));
  const padEls = [];

  const pegs = [];
  const balls = [];
  const spawnQueue = [];
  const floaters = [];
  const poofs = [];
  const mouseTrail = [];

  let audio = null;
  let builtIns = null;
  let audioWarned = false;
  let recording = null;
  let elapsed = 0;
  let lastTs = 0;
  let accumulator = 0;
  let spawnTimer = 0;
  let aimX = 300;
  let aimPulse = 0;
  let lastFullToast = -10;
  let lastGlobalSound = -1;
  let toastTimer = 0;
  let bgCanvas = null;

  /* ---------------- Persistence ---------------- */

  function loadSettings() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object") return;
      if (Number.isFinite(+data.gravity)) state.gravity = clamp(Math.round(+data.gravity / 50) * 50, 350, 2200);
      if (Number.isFinite(+data.bounce)) state.bounce = clamp(Math.round(+data.bounce * 100) / 100, 0.3, 0.95);
      if (Number.isInteger(+data.selected)) state.selected = clamp(+data.selected, 0, 11);
      state.muted = data.muted === true;
    } catch (e) { /* storage can be unavailable on file:// — defaults are fine */ }
  }

  function saveSettings() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({
        gravity: state.gravity,
        bounce: state.bounce,
        selected: state.selected,
        muted: state.muted
      }));
    } catch (e) { /* ignore */ }
  }

  /* ---------------- Built-in percussion synthesis ----------------
     Twelve short mono buffers made from scratch so the toy works offline and from file://. */

  function finishBuffer(data, peak, sr, fadeSec = 0.012) {
    let max = 0;
    for (let i = 0; i < data.length; i++) {
      const a = Math.abs(data[i]);
      if (a > max) max = a;
    }
    if (max > 0) {
      const g = peak / max;
      for (let i = 0; i < data.length; i++) data[i] *= g;
    }
    const fi = Math.min(data.length >> 1, Math.max(1, Math.floor(sr * 0.0006)));
    for (let i = 0; i < fi; i++) data[i] *= i / fi;
    const fo = Math.min(data.length >> 1, Math.floor(sr * fadeSec));
    for (let i = 0; i < fo; i++) data[data.length - 1 - i] *= i / fo;
    return data;
  }

  function synthDew(sr) {
    const dur = 0.27;
    const n = Math.ceil(dur * sr);
    const d = new Float32Array(n);
    const rnd = makeRng(11);
    let phase = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const f = 420 + 1280 * (1 - Math.exp(-t / 0.032));
      phase += (TAU * f) / sr;
      const env = Math.exp(-t / 0.07) * (1 - Math.exp(-t / 0.0025));
      const tone = Math.sin(phase) * 0.85 + Math.sin(phase * 2.01) * 0.12 * Math.exp(-t / 0.03);
      d[i] = tone * env + (rnd() * 2 - 1) * 0.18 * Math.exp(-t / 0.004);
    }
    return finishBuffer(d, 0.84, sr);
  }

  function synthMossKick(sr) {
    const dur = 0.46;
    const n = Math.ceil(dur * sr);
    const d = new Float32Array(n);
    const rnd = makeRng(23);
    let phase = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const f = 46 + 120 * Math.exp(-t / 0.032);
      phase += (TAU * f) / sr;
      const body = Math.sin(phase) * Math.exp(-t / 0.13);
      const knock = Math.sin(phase * 2) * 0.18 * Math.exp(-t / 0.025);
      const click = (rnd() * 2 - 1) * 0.25 * Math.exp(-t / 0.0035);
      d[i] = Math.tanh((body + knock + click) * 1.15);
    }
    return finishBuffer(d, 0.88, sr, 0.035);
  }

  function synthAcornSnare(sr) {
    const dur = 0.28;
    const n = Math.ceil(dur * sr);
    const d = new Float32Array(n);
    const rnd = makeRng(37);
    let lp = 0;
    let lp2 = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const nz = rnd() * 2 - 1;
      lp += 0.42 * (nz - lp);
      lp2 += 0.06 * (nz - lp2);
      const band = lp - lp2;
      const body = Math.sin(TAU * 182 * t) * Math.exp(-t / 0.065) * 0.8 + Math.sin(TAU * 276 * t) * Math.exp(-t / 0.04) * 0.35;
      const nEnv = (1 - Math.exp(-t / 0.001)) * Math.exp(-t / 0.07);
      d[i] = body + band * nEnv * 1.15 + nz * Math.exp(-t / 0.004) * 0.25;
    }
    return finishBuffer(d, 0.86, sr, 0.03);
  }

  function synthThimbleTick(sr) {
    const dur = 0.1;
    const n = Math.ceil(dur * sr);
    const d = new Float32Array(n);
    const rnd = makeRng(41);
    const partials = [[2380, 1, 0.018], [3520, 0.55, 0.012], [4710, 0.32, 0.008], [6120, 0.18, 0.005]];
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      let s = 0;
      for (const [f, a, tau] of partials) s += Math.sin(TAU * f * t) * a * Math.exp(-t / tau);
      const env = 1 - Math.exp(-t / 0.0004);
      d[i] = s * env + (rnd() * 2 - 1) * 0.32 * Math.exp(-t / 0.0015);
    }
    return finishBuffer(d, 0.82, sr, 0.01);
  }

  function synthPetalClap(sr) {
    const dur = 0.3;
    const n = Math.ceil(dur * sr);
    const d = new Float32Array(n);
    const rnd = makeRng(53);
    const offsets = [0, 0.011, 0.023, 0.037];
    let lp1 = 0;
    let lp2 = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const nz = rnd() * 2 - 1;
      lp1 += 0.5 * (nz - lp1);
      lp2 += 0.08 * (nz - lp2);
      const band = lp1 - lp2;
      let env = 0;
      for (let k = 0; k < offsets.length; k++) {
        if (t >= offsets[k]) env += Math.exp(-(t - offsets[k]) / 0.011) * (k === 3 ? 0.72 : 1);
      }
      env *= 0.56;
      env += Math.exp(-t / 0.08) * 0.52;
      const air = Math.sin(TAU * 1040 * t) * Math.exp(-t / 0.05) * 0.1;
      d[i] = (band * 1.4 + air) * env;
    }
    return finishBuffer(d, 0.85, sr, 0.025);
  }

  function synthTwigRim(sr) {
    const dur = 0.12;
    const n = Math.ceil(dur * sr);
    const d = new Float32Array(n);
    const rnd = makeRng(61);
    let lp = 0;
    const partials = [[780, 1, 0.022], [1190, 0.62, 0.016], [1810, 0.28, 0.009]];
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const nz = rnd() * 2 - 1;
      lp += 0.55 * (nz - lp);
      let s = 0;
      for (const [f, a, tau] of partials) s += Math.sin(TAU * f * t) * a * Math.exp(-t / tau);
      d[i] = s * (1 - Math.exp(-t / 0.0005)) + (nz - lp) * 0.6 * Math.exp(-t / 0.003);
    }
    return finishBuffer(d, 0.85, sr, 0.012);
  }

  function synthBellflower(sr) {
    const dur = 0.95;
    const n = Math.ceil(dur * sr);
    const d = new Float32Array(n);
    const rnd = makeRng(71);
    const partials = [[880, 1, 0.42], [1318, 0.52, 0.3], [1760, 0.35, 0.22], [2637, 0.22, 0.14], [3520, 0.12, 0.09]];
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      let s = 0;
      for (const [f, a, tau] of partials) {
        const fm = 0.55 * Math.sin(TAU * 3.01 * f * t) * Math.exp(-t / 0.12);
        s += a * Math.sin(TAU * f * t + fm) * Math.exp(-t / tau);
      }
      d[i] = s * 0.6 + (rnd() * 2 - 1) * 0.2 * Math.exp(-t / 0.004);
    }
    return finishBuffer(d, 0.84, sr, 0.05);
  }

  function synthCloverShaker(sr) {
    const dur = 0.22;
    const n = Math.ceil(dur * sr);
    const d = new Float32Array(n);
    const rnd = makeRng(83);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const nz = rnd() * 2 - 1;
      lp += 0.15 * (nz - lp);
      const hp = nz - lp;
      const env = (1 - Math.exp(-t / 0.005)) * Math.exp(-t / 0.035);
      let env2 = 0;
      if (t >= 0.055) env2 = (1 - Math.exp(-(t - 0.055) / 0.004)) * Math.exp(-(t - 0.055) / 0.045) * 0.75;
      d[i] = hp * (env + env2) + nz * 0.08 * env;
    }
    return finishBuffer(d, 0.72, sr, 0.02);
  }

  function synthHearthTom(sr) {
    const dur = 0.55;
    const n = Math.ceil(dur * sr);
    const d = new Float32Array(n);
    const rnd = makeRng(97);
    let phase = 0;
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const f = 88 + 62 * Math.exp(-t / 0.045);
      phase += (TAU * f) / sr;
      const body = Math.sin(phase) * Math.exp(-t / 0.19);
      const second = Math.sin(phase * 1.68) * 0.22 * Math.exp(-t / 0.065);
      lp += 0.08 * ((rnd() * 2 - 1) - lp);
      d[i] = Math.tanh((body + second + lp * 0.5 * Math.exp(-t / 0.02)) * 1.2);
    }
    return finishBuffer(d, 0.86, sr, 0.04);
  }

  function synthPebblePop(sr) {
    const dur = 0.14;
    const n = Math.ceil(dur * sr);
    const d = new Float32Array(n);
    const rnd = makeRng(101);
    let phase = 0;
    let phase2 = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const f = 160 + 520 * Math.exp(-t / 0.012);
      phase += (TAU * f) / sr;
      let s = Math.sin(phase) * Math.exp(-t / 0.028);
      if (t >= 0.028) {
        const tt = t - 0.028;
        const f2 = 240 + 680 * Math.exp(-tt / 0.009);
        phase2 += (TAU * f2) / sr;
        s += Math.sin(phase2) * Math.exp(-tt / 0.02) * 0.35;
      }
      d[i] = s + (rnd() * 2 - 1) * 0.35 * Math.exp(-t / 0.0025);
    }
    return finishBuffer(d, 0.85, sr, 0.012);
  }

  function synthFernWhisk(sr) {
    const dur = 0.32;
    const n = Math.ceil(dur * sr);
    const d = new Float32Array(n);
    const rnd = makeRng(113);
    let lp1 = 0;
    let lp2 = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const nz = rnd() * 2 - 1;
      lp1 += 0.32 * (nz - lp1);
      lp2 += 0.03 * (nz - lp2);
      const band = lp1 - lp2;
      const env = (1 - Math.exp(-t / 0.022)) * Math.exp(-t / 0.075);
      let env2 = 0;
      if (t >= 0.095) env2 = (1 - Math.exp(-(t - 0.095) / 0.03)) * Math.exp(-(t - 0.095) / 0.1) * 0.45;
      d[i] = band * (env + env2) * 1.5 + nz * 0.08 * env;
    }
    return finishBuffer(d, 0.78, sr, 0.035);
  }

  function synthHoneyBowl(sr) {
    const dur = 0.95;
    const n = Math.ceil(dur * sr);
    const d = new Float32Array(n);
    const rnd = makeRng(127);
    const partials = [[247, 1, 0.42], [415, 0.42, 0.3], [593, 0.3, 0.22], [872, 0.16, 0.14], [1184, 0.09, 0.1]];
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      let s = 0;
      for (const [f, a, tau] of partials) {
        s += a * Math.sin(TAU * f * t) * Math.exp(-t / tau);
        s += a * 0.25 * Math.sin(TAU * f * 1.004 * t) * Math.exp(-t / (tau * 0.8));
      }
      d[i] = Math.tanh((s * 0.62 + (rnd() * 2 - 1) * 0.18 * Math.exp(-t / 0.006)) * 1.05);
    }
    return finishBuffer(d, 0.86, sr, 0.06);
  }

  const SYNTHS = [
    synthDew, synthMossKick, synthAcornSnare, synthThimbleTick, synthPetalClap, synthTwigRim,
    synthBellflower, synthCloverShaker, synthHearthTom, synthPebblePop, synthFernWhisk, synthHoneyBowl
  ];

  /* ---------------- Audio engine ---------------- */

  function toAudioBuffer(actx, data) {
    const buf = actx.createBuffer(1, data.length, actx.sampleRate);
    buf.getChannelData(0).set(data);
    return buf;
  }

  function ensureAudio() {
    if (audio) {
      if (audio.ctx.state === "suspended") audio.ctx.resume().catch(() => {});
      return audio.ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      const c = new AC();
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 20;
      comp.ratio.value = 6;
      comp.attack.value = 0.003;
      comp.release.value = 0.18;
      const master = c.createGain();
      master.gain.value = state.muted ? 0 : 0.9;
      comp.connect(master);
      master.connect(c.destination);
      audio = { ctx: c, comp, master };
      builtIns = SYNTHS.map((fn) => toAudioBuffer(c, fn(c.sampleRate)));
      for (let i = 0; i < samples.length; i++) {
        if (!samples[i].custom) samples[i].buffer = builtIns[i];
      }
      if (c.state === "suspended") c.resume().catch(() => {});
      return c;
    } catch (e) {
      audio = null;
      return null;
    }
  }

  function wakeAudio() {
    const c = ensureAudio();
    if (!c && !audioWarned) {
      audioWarned = true;
      toast("Sound is unavailable in this browser — the garden still plays visually.", 3200);
    }
    return c;
  }

  function playSample(index, rate = 1, gain = 0.7, pan = 0) {
    if (state.muted) return false;
    const c = ensureAudio();
    if (!c) return false;
    const sample = samples[index];
    if (!sample || !sample.buffer || !audio) return false;
    try {
      const src = c.createBufferSource();
      src.buffer = sample.buffer;
      src.playbackRate.value = clamp(rate, 0.25, 4);
      const g = c.createGain();
      g.gain.value = gain;
      src.connect(g);
      let tail = g;
      if (typeof c.createStereoPanner === "function") {
        const p = c.createStereoPanner();
        p.pan.value = clamp(pan, -1, 1);
        g.connect(p);
        tail = p;
      }
      tail.connect(audio.comp);
      src.onended = () => {
        try { src.disconnect(); g.disconnect(); tail.disconnect(); } catch (e) { /* already gone */ }
      };
      src.start();
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------------- Small UI feedback ---------------- */

  function toast(message, ms = 2600) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), ms);
  }

  function announce(message) {
    if (!liveStatus) return;
    liveStatus.textContent = "";
    setTimeout(() => { liveStatus.textContent = message; }, 20);
  }

  function bumpTally() {
    ballTallyEl.classList.remove("is-bump");
    void ballTallyEl.offsetWidth;
    ballTallyEl.classList.add("is-bump");
  }

  ballTallyEl.addEventListener("animationend", () => ballTallyEl.classList.remove("is-bump"));

  function updateCounter() {
    const n = balls.length;
    if (ballCountEl.textContent !== String(n)) ballCountEl.textContent = String(n);
    ballTallyEl.classList.toggle("is-full", n >= MAX_BALLS);
  }

  /* ---------------- Sample packets ---------------- */

  const SEAL_SVG = `
    <svg viewBox="0 0 36 36" aria-hidden="true" focusable="false">
      <g fill="currentColor">
        <ellipse cx="18" cy="9" rx="4.9" ry="7.8"/>
        <ellipse cx="18" cy="9" rx="4.9" ry="7.8" transform="rotate(72 18 18)"/>
        <ellipse cx="18" cy="9" rx="4.9" ry="7.8" transform="rotate(144 18 18)"/>
        <ellipse cx="18" cy="9" rx="4.9" ry="7.8" transform="rotate(216 18 18)"/>
        <ellipse cx="18" cy="9" rx="4.9" ry="7.8" transform="rotate(288 18 18)"/>
      </g>
      <circle cx="18" cy="18" r="4.1" fill="#fffaf0" stroke="rgba(61,52,39,.28)" stroke-width="1"/>
    </svg>`;

  function buildPads() {
    PALETTE.forEach((p, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pad";
      btn.dataset.index = String(i);
      btn.style.setProperty("--i", String(i));
      btn.style.setProperty("--pad-color", p.color);
      btn.style.setProperty("--pad-tint", p.tint);
      btn.innerHTML =
        `<span class="pad-num">${padNo(i)}</span>` +
        `<span class="pad-badge" hidden>yours</span>` +
        `<span class="pad-seal" aria-hidden="true">${SEAL_SVG}</span>` +
        `<span class="pad-name">${p.name}</span>` +
        `<span class="pad-kind">${p.kind}</span>`;
      btn.addEventListener("click", () => handlePadClick(i));
      padGrid.appendChild(btn);
      padEls.push(btn);
      updatePad(i);
    });
  }

  function updatePad(i) {
    const el = padEls[i];
    if (!el) return;
    const p = PALETTE[i];
    const s = samples[i];
    const badge = el.querySelector(".pad-badge");
    const kind = el.querySelector(".pad-kind");
    if (badge) badge.hidden = !s.custom;
    if (kind) kind.textContent = s.custom ? "your recording" : p.kind;
    el.classList.toggle("is-custom", s.custom);
    el.style.setProperty("--pad-color", s.custom ? "#b86569" : p.color);
    el.style.setProperty("--pad-tint", s.custom ? "#f8e7e2" : p.tint);
    const selected = i === state.selected;
    el.classList.toggle("is-selected", selected);
    el.setAttribute("aria-pressed", selected ? "true" : "false");
    el.setAttribute(
      "aria-label",
      `Sample ${padNo(i)}, ${p.name}${s.custom ? ", your recording" : ", " + p.kind}. Plays it and selects this slot for recording.`
    );
  }

  function refreshStatus() {
    const customCount = samples.filter((s) => s.custom).length;
    statusChip.classList.toggle("is-personal", customCount > 0);
    statusText.textContent = customCount === 0
      ? "12 built-ins in bloom"
      : `${12 - customCount} built-in · ${customCount} yours`;
  }

  function selectSample(i, play = true) {
    const safe = clamp(i, 0, samples.length - 1);
    const changed = state.selected !== safe;
    state.selected = safe;
    for (let k = 0; k < padEls.length; k++) updatePad(k);
    updateRecordUI();
    saveSettings();
    if (play) {
      if (wakeAudio()) playSample(safe, 1, 0.82, 0);
    }
    if (changed) {
      announce(`Sample ${padNo(safe)} selected: ${PALETTE[safe].name}${samples[safe].custom ? ", your recording" : ""}.`);
    }
  }

  function handlePadClick(i) {
    if (recording) stopRecording(true, false);
    selectSample(i, true);
  }

  function resetBuiltIns() {
    if (recording) stopRecording(false);
    let changed = false;
    for (let i = 0; i < samples.length; i++) {
      if (samples[i].custom) changed = true;
      samples[i].custom = false;
      samples[i].buffer = builtIns ? builtIns[i] : null;
    }
    for (let i = 0; i < padEls.length; i++) updatePad(i);
    refreshStatus();
    updateRecordUI();
    wakeAudio();
    playSample(state.selected, 1, 0.8, 0);
    toast(changed ? "Twelve built-in seeds replanted." : "The twelve built-ins are already in bloom.");
  }

  /* ---------------- Mute ---------------- */

  function refreshMuteUI() {
    muteBtn.classList.toggle("is-muted", state.muted);
    muteLabel.textContent = state.muted ? "Sound off" : "Sound on";
    muteBtn.setAttribute("aria-label", state.muted ? "Sound is off — unmute sound" : "Sound is on — mute sound");
  }

  function setMuted(muted, opts = {}) {
    const changed = state.muted !== muted;
    state.muted = muted;
    refreshMuteUI();
    saveSettings();
    if (audio) {
      const now = audio.ctx.currentTime;
      audio.master.gain.cancelScheduledValues(now);
      audio.master.gain.setTargetAtTime(muted ? 0 : 0.9, now, 0.015);
    }
    if (!muted) {
      wakeAudio();
      if (!opts.silent) playSample(state.selected, 1, 0.7, 0);
    }
    if (!opts.silent && changed) toast(muted ? "Sound off — the berries still dance." : "Sound on — let the garden sing.");
  }

  function toggleMute() {
    setMuted(!state.muted);
  }

  /* ---------------- Dials ---------------- */

  function paintRange(input) {
    const min = +input.min;
    const max = +input.max;
    const pct = clamp(((+(input.value) - min) / (max - min)) * 100, 0, 100);
    input.style.setProperty("--fill", pct.toFixed(2) + "%");
  }

  function gravityMood(g) {
    if (g < 700) return "slow drift";
    if (g < 1250) return "steady tumble";
    if (g < 1750) return "brisk fall";
    return "downright eager";
  }

  function bounceMood(b) {
    if (b < 0.45) return "soft landing";
    if (b < 0.62) return "gentle hop";
    if (b < 0.8) return "lively";
    return "hare-springy";
  }

  function syncDials() {
    gravityInput.value = String(state.gravity);
    bounceInput.value = String(state.bounce);
    paintRange(gravityInput);
    paintRange(bounceInput);
    gravityOut.innerHTML = `${state.gravity.toLocaleString("en-US")} <small>px/s²</small>`;
    bounceOut.textContent = state.bounce.toFixed(2);
    gravityMoodEl.textContent = gravityMood(state.gravity);
    bounceMoodEl.textContent = bounceMood(state.bounce);
    gravityInput.setAttribute("aria-valuetext", `${state.gravity} pixels per second squared, ${gravityMood(state.gravity)}`);
    bounceInput.setAttribute("aria-valuetext", `${state.bounce.toFixed(2)}, ${bounceMood(state.bounce)}`);
  }

  gravityInput.addEventListener("input", () => {
    state.gravity = clamp(+gravityInput.value, 350, 2200);
    syncDials();
    saveSettings();
  });

  bounceInput.addEventListener("input", () => {
    state.bounce = clamp(+bounceInput.value, 0.3, 0.95);
    syncDials();
    saveSettings();
  });

  /* ---------------- Recording your own sample ---------------- */

  function joinChunks(chunks, total) {
    const out = new Float32Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      out.set(chunk, offset);
      offset += chunk.length;
    }
    return out;
  }

  function updateRecordUI() {
    const active = !!recording;
    const idx = active ? recording.target : state.selected;
    recordBtn.classList.toggle("is-recording", active);
    recordBtn.classList.remove("is-waiting");
    recordBtn.disabled = false;
    if (active) {
      const secs = Math.min(RECORD_SECONDS, (performance.now() - recording.start) / 1000).toFixed(1);
      recordLabel.textContent = `Stop & plant · ${secs}s`;
      recordHint.textContent = "Listening… up to 2.5 seconds. Press Esc to cancel and keep the old sample.";
      recordBtn.setAttribute("aria-label", `Stop recording and save your sample into packet ${padNo(idx)}, ${PALETTE[idx].name}. Press Escape to cancel.`);
    } else {
      recordLabel.textContent = `Record into ${padNo(idx)} · ${PALETTE[idx].name}`;
      recordHint.textContent = "Pick a packet, then record up to 2.5 seconds of your own sound into its slot. Esc cancels while recording.";
      recordBtn.setAttribute("aria-label", `Record your own sound into packet ${padNo(idx)}, ${PALETTE[idx].name}.`);
    }
  }

  function stopRecording(save, playback = true) {
    const job = recording;
    if (!job) return;
    recording = null;
    job.active = false;
    clearInterval(job.timer);
    try { job.processor.onaudioprocess = null; } catch (e) { /* ignore */ }
    try { job.source.disconnect(); } catch (e) { /* ignore */ }
    try { job.processor.disconnect(); } catch (e) { /* ignore */ }
    try { job.sink.disconnect(); } catch (e) { /* ignore */ }
    try { job.stream.getTracks().forEach((t) => t.stop()); } catch (e) { /* ignore */ }
    updateRecordUI();

    if (!save) {
      toast("Recording discarded — the old seed stays planted.");
      return;
    }

    const data = joinChunks(job.chunks, job.total);
    if (data.length < Math.floor(job.sr * 0.045)) {
      toast("That take was too short — give it a little more time.", 3400);
      return;
    }

    let first = 0;
    let last = data.length - 1;
    while (first < data.length && Math.abs(data[first]) < 0.012) first++;
    while (last > first && Math.abs(data[last]) < 0.012) last--;
    if (last - first < Math.floor(job.sr * 0.035)) {
      toast("That take was a little too quiet — try again, a touch closer to the mic.", 3800);
      return;
    }

    const pad = Math.floor(job.sr * 0.012);
    first = Math.max(0, first - pad);
    last = Math.min(data.length - 1, last + pad);
    const out = data.slice(first, last + 1);

    let mean = 0;
    for (let i = 0; i < out.length; i++) mean += out[i];
    mean /= out.length;
    let peak = 0;
    for (let i = 0; i < out.length; i++) {
      out[i] -= mean;
      const a = Math.abs(out[i]);
      if (a > peak) peak = a;
    }
    if (peak < 0.004) {
      toast("Too quiet to hear — give it another go.", 3400);
      return;
    }
    const gain = Math.min(0.9 / peak, 20);
    for (let i = 0; i < out.length; i++) out[i] *= gain;

    const fi = Math.min(out.length >> 1, Math.floor(job.sr * 0.003));
    for (let i = 0; i < fi; i++) out[i] *= i / fi;
    const fo = Math.min(out.length >> 1, Math.floor(job.sr * 0.012));
    for (let i = 0; i < fo; i++) out[out.length - 1 - i] *= i / fo;

    try {
      const buf = toAudioBuffer(job.ctx, out);
      samples[job.target].buffer = buf;
      samples[job.target].custom = true;
    } catch (e) {
      toast("The recording could not be planted — please try again.", 3400);
      return;
    }

    updatePad(job.target);
    refreshStatus();
    updateRecordUI();
    toast(`Planted your take in packet ${padNo(job.target)} · ${PALETTE[job.target].name}.`);
    if (playback) playSample(job.target, 1, 0.9, 0);
  }

  async function startRecording() {
    if (recording) return;
    const c = wakeAudio();
    if (!c) {
      toast("Recording needs Web Audio, which this browser has not got.", 3200);
      return;
    }
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
      toast("Mic recording needs a secure page — try http://localhost or https, or keep playing the 12 built-ins.", 4200);
      return;
    }
    if (typeof c.createScriptProcessor !== "function") {
      toast("This browser cannot capture mic audio for the sampler — the 12 built-ins still play.", 3800);
      return;
    }

    recordBtn.disabled = true;
    recordBtn.classList.add("is-waiting");
    recordLabel.textContent = "Waiting for mic permission…";

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      });
    } catch (err) {
      recordBtn.disabled = false;
      updateRecordUI();
      let msg = "Mic unavailable — check your browser's microphone permission and try again.";
      if (err && err.name === "NotAllowedError") msg = "Mic permission was declined — allow it in the address bar, then try again.";
      else if (err && err.name === "NotFoundError") msg = "No microphone found — plug one in or keep playing the built-ins.";
      toast(msg, 4400);
      return;
    }

    if (!audio || audio.ctx !== c || c.state === "closed" || recording) {
      try { stream.getTracks().forEach((t) => t.stop()); } catch (e) { /* ignore */ }
      recordBtn.disabled = false;
      updateRecordUI();
      return;
    }

    try { if (c.state === "suspended") await c.resume(); } catch (e) { /* ignore */ }

    let source;
    let processor;
    const sink = c.createGain();
    sink.gain.value = 0;
    try {
      source = c.createMediaStreamSource(stream);
      processor = c.createScriptProcessor(4096, 1, 1);
    } catch (err) {
      try { stream.getTracks().forEach((t) => t.stop()); } catch (e) { /* ignore */ }
      recordBtn.disabled = false;
      updateRecordUI();
      toast("The microphone could not be opened — try again.", 3400);
      return;
    }

    const job = {
      active: true,
      ctx: c,
      sr: c.sampleRate,
      stream,
      source,
      processor,
      sink,
      chunks: [],
      total: 0,
      maxSamples: Math.floor(c.sampleRate * RECORD_SECONDS),
      target: state.selected,
      start: performance.now(),
      timer: 0,
      stopping: false
    };

    processor.onaudioprocess = (ev) => {
      if (!job.active) return;
      const input = ev.inputBuffer.getChannelData(0);
      const copy = new Float32Array(input.length);
      copy.set(input);
      job.chunks.push(copy);
      job.total += copy.length;
      if (job.total >= job.maxSamples && !job.stopping) {
        job.stopping = true;
        setTimeout(() => { if (recording === job) stopRecording(true); }, 0);
      }
    };

    try {
      source.connect(processor);
      processor.connect(sink);
      sink.connect(c.destination);
    } catch (err) {
      try { source.disconnect(); processor.disconnect(); sink.disconnect(); } catch (e) { /* ignore */ }
      try { stream.getTracks().forEach((t) => t.stop()); } catch (e) { /* ignore */ }
      recordBtn.disabled = false;
      updateRecordUI();
      toast("The microphone could not be opened — try again.", 3400);
      return;
    }

    recording = job;
    updateRecordUI();
    job.timer = setInterval(updateRecordUI, 60);
  }

  function onRecordClick() {
    if (recording) stopRecording(true);
    else startRecording();
  }

  /* ---------------- Pegs, berries & physics ---------------- */

  function buildPegs() {
    pegs.length = 0;
    const counts = [5, 6, 5, 6, 5, 6, 5];
    for (let r = 0; r < counts.length; r++) {
      const n = counts[r];
      const y = 142 + r * 54;
      for (let c = 0; c < n; c++) {
        const x = 300 + (c - (n - 1) / 2) * 88;
        pegs.push({
          x, y, r: PEG_R,
          sample: (r * 7 + c) % 12,
          flash: 0,
          ring: 0,
          ringOn: false,
          ringStrength: 1,
          lastSound: -1
        });
      }
    }
  }

  function notifyFull() {
    if (elapsed - lastFullToast < 1.2) return;
    lastFullToast = elapsed;
    toast("The basket is full — 40 berries at once is plenty.");
    bumpTally();
  }

  function spawnBall(x) {
    if (balls.length >= MAX_BALLS) return false;
    const bx = clamp(x + (Math.random() - 0.5) * 10, WALL_L + BALL_R + 2, WALL_R - BALL_R - 2);
    const color = BALL_COLORS[Math.floor(Math.random() * BALL_COLORS.length)];
    balls.push({
      x: bx,
      y: SPAWN_Y + Math.random() * 6,
      vx: (Math.random() - 0.5) * 34,
      vy: 16 + Math.random() * 26,
      r: BALL_R,
      rot: Math.random() * TAU,
      vr: (Math.random() - 0.5) * 2.4,
      color,
      leaf: Math.random() < 0.62,
      trail: [],
      lastTrail: -1
    });
    return true;
  }

  function dropOneAt(x = aimX) {
    if (balls.length >= MAX_BALLS || balls.length + spawnQueue.length >= MAX_BALLS) {
      notifyFull();
      return false;
    }
    wakeAudio();
    const ok = spawnBall(x);
    if (ok) {
      updateCounter();
      bumpTally();
    }
    return ok;
  }

  function enqueueDrop(count, mode) {
    if (count === 1) return dropOneAt(aimX) ? 1 : 0;
    const room = MAX_BALLS - (balls.length + spawnQueue.length);
    if (room <= 0) {
      notifyFull();
      return 0;
    }
    const n = Math.min(count, room);
    wakeAudio();
    const gap = mode === "fill" ? 0.014 : 0.032;
    for (let i = 0; i < n; i++) {
      let x;
      if (mode === "fill") x = 92 + Math.random() * 416;
      else if (mode === "scatter") x = clamp(aimX + (Math.random() - 0.5) * 220, 100, 500);
      else x = aimX;
      spawnQueue.push({ x, gap });
    }
    if (n < count) toast(`The basket holds 40 — squeezed in ${n} more.`);
    announce(mode === "fill" ? `Filling the basket with ${n} berries.` : `Scattered ${n} berries.`);
    return n;
  }

  function semitonesFromImpact(vImpact, gravity) {
    const bounceHeight = (vImpact * vImpact) / (2 * Math.max(gravity, 100));
    const st = 12 * Math.log2(Math.max(bounceHeight, 2) / 64);
    return clamp(st, -10, 14);
  }

  function onPegHit(peg, impact) {
    if (impact <= 22) return;
    const strength = clamp((impact - 22) / 560, 0.08, 1);
    peg.flash = Math.max(peg.flash, 0.35 + strength * 0.65);

    const now = elapsed;
    if (impact < 34) return;
    if (now - peg.lastSound < 0.065 || now - lastGlobalSound < 0.013) return;

    const semis = semitonesFromImpact(impact, state.gravity);
    const rate = Math.pow(2, semis / 12);
    const pan = (peg.x / W - 0.5) * 1.25;
    const gain = 0.36 + Math.min(1, impact / 560) * 0.34;
    if (!playSample(peg.sample, rate, gain, pan)) return;

    peg.lastSound = now;
    lastGlobalSound = now;
    peg.ring = 0;
    peg.ringOn = true;
    peg.ringStrength = 0.45 + strength * 0.55;
    if (floaters.length < 16) {
      const rounded = Math.round(semis);
      floaters.push({
        x: peg.x,
        y: peg.y - 16,
        text: (rounded >= 0 ? "+" : "") + rounded + " st",
        life: 0.72,
        maxLife: 0.72,
        color: PALETTE[peg.sample].dark
      });
    }
  }

  function catchBall(index) {
    const b = balls[index];
    if (!b) return;
    balls.splice(index, 1);
    const petalStart = Math.floor(Math.abs(b.x)) % PETAL_COLORS.length;
    for (let k = 0; k < 6; k++) {
      const life = 0.42 + Math.random() * 0.26;
      poofs.push({
        x: b.x + (Math.random() - 0.5) * 10,
        y: FLOOR_Y - 2 + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 150,
        vy: -45 - Math.random() * 125,
        life,
        maxLife: life,
        size: 2.2 + Math.random() * 3.2,
        rot: Math.random() * TAU,
        vr: (Math.random() - 0.5) * 7,
        color: k % 2 === 0 ? b.color.fill : PETAL_COLORS[(petalStart + k) % PETAL_COLORS.length]
      });
    }
    updateCounter();
  }

  function physicsStep(dt) {
    // Release queued berries in a short, visible stream.
    if (spawnQueue.length) {
      spawnTimer -= dt;
      let spawned = false;
      let guard = 0;
      while (spawnTimer <= 0 && spawnQueue.length && balls.length < MAX_BALLS && guard < 6) {
        const item = spawnQueue.shift();
        spawnBall(item.x);
        spawnTimer += item.gap;
        spawned = true;
        guard++;
      }
      if (spawned) {
        updateCounter();
        if (!spawnQueue.length && balls.length >= MAX_BALLS) bumpTally();
      }
    } else {
      spawnTimer = 0;
    }

    const g = state.gravity;
    const e = state.bounce;
    const wallE = clamp(e * 0.82, 0.2, 0.86);

    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      b.vy += g * dt;
      // A whisper of air drag keeps high-bounce settings from feeling weightless.
      b.vx *= 1 - 0.04 * dt;
      b.vy *= 1 - 0.015 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += b.vr * dt;

      if (b.x - b.r < WALL_L) {
        b.x = WALL_L + b.r;
        if (b.vx < 0) { b.vx = -b.vx * wallE; b.vy *= 0.997; }
      } else if (b.x + b.r > WALL_R) {
        b.x = WALL_R - b.r;
        if (b.vx > 0) { b.vx = -b.vx * wallE; b.vy *= 0.997; }
      }
      if (b.y - b.r < 10) {
        b.y = 10 + b.r;
        if (b.vy < 0) b.vy = -b.vy * 0.5;
      }

      for (let p = 0; p < pegs.length; p++) {
        const peg = pegs[p];
        const dx = b.x - peg.x;
        const dy = b.y - peg.y;
        const minD = b.r + peg.r;
        const d2 = dx * dx + dy * dy;
        if (d2 >= minD * minD) continue;

        const d = Math.sqrt(d2);
        let nx;
        let ny;
        if (d < 0.001) {
          nx = 0;
          ny = -1;
        } else {
          nx = dx / d;
          ny = dy / d;
        }
        b.x = peg.x + nx * minD;
        b.y = peg.y + ny * minD;

        const vn = b.vx * nx + b.vy * ny;
        if (vn >= 0) continue;

        const impact = -vn;
        b.vx -= (1 + e) * vn * nx;
        b.vy -= (1 + e) * vn * ny;
        const kick = (Math.random() - 0.5) * Math.min(90, impact * 0.3);
        b.vx += -ny * kick;
        b.vy += nx * kick;
        b.vr += (Math.random() - 0.5) * 6;
        onPegHit(peg, impact);
      }

      const now = elapsed;
      if (b.y > 52 && now - b.lastTrail >= 0.024) {
        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 10) b.trail.shift();
        b.lastTrail = now;
      }
    }

    // Berry-to-berry nudges.
    for (let i = 0; i < balls.length; i++) {
      const a = balls[i];
      for (let j = i + 1; j < balls.length; j++) {
        const b = balls[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        const minD = a.r + b.r;
        let d2 = dx * dx + dy * dy;
        if (d2 >= minD * minD) continue;
        let d = Math.sqrt(d2);
        let nx;
        let ny;
        if (d < 0.001) {
          const ang = Math.random() * TAU;
          nx = Math.cos(ang);
          ny = Math.sin(ang);
          d = 0.001;
        } else {
          nx = dx / d;
          ny = dy / d;
        }
        const overlap = minD - d;
        a.x -= nx * overlap * 0.5;
        a.y -= ny * overlap * 0.5;
        b.x += nx * overlap * 0.5;
        b.y += ny * overlap * 0.5;
        const rvx = b.vx - a.vx;
        const rvy = b.vy - a.vy;
        const vn = rvx * nx + rvy * ny;
        if (vn < 0) {
          const imp = (-(1 + 0.55) * vn) / 2;
          a.vx -= imp * nx;
          a.vy -= imp * ny;
          b.vx += imp * nx;
          b.vy += imp * ny;
        }
      }
    }

    for (let i = balls.length - 1; i >= 0; i--) {
      if (balls[i].y - balls[i].r > FLOOR_Y) catchBall(i);
    }

    for (let p = 0; p < pegs.length; p++) {
      const peg = pegs[p];
      if (peg.flash > 0) peg.flash = Math.max(0, peg.flash - dt * 3.6);
      if (peg.ringOn) {
        peg.ring += dt * 2.8;
        if (peg.ring >= 1) {
          peg.ring = 1;
          peg.ringOn = false;
        }
      }
    }
  }

  /* ---------------- Canvas backdrop (cached per resize) ---------------- */

  function paintBackdrop(cw, ch) {
    if (!bgCanvas) bgCanvas = document.createElement("canvas");
    bgCanvas.width = cw;
    bgCanvas.height = ch;
    const c = bgCanvas.getContext("2d");
    c.setTransform(cw / W, 0, 0, ch / H, 0, 0);
    c.clearRect(0, 0, W, H);

    // Painted sky
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#fcf3e0");
    sky.addColorStop(0.48, "#f8efda");
    sky.addColorStop(0.72, "#e9edd6");
    sky.addColorStop(1, "#cbd9b5");
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);

    const glow = c.createRadialGradient(470, 88, 8, 470, 88, 175);
    glow.addColorStop(0, "rgba(248, 219, 155, .82)");
    glow.addColorStop(0.36, "rgba(246, 220, 166, .36)");
    glow.addColorStop(1, "rgba(246, 220, 166, 0)");
    c.fillStyle = glow;
    c.fillRect(0, 0, W, 340);

    c.beginPath();
    c.arc(470, 86, 31, 0, TAU);
    c.fillStyle = "rgba(244, 209, 138, .72)";
    c.fill();
    c.strokeStyle = "rgba(203, 155, 79, .34)";
    c.lineWidth = 1.4;
    c.stroke();

    drawCloud(c, 136, 100, 0.95, 0.58);
    drawCloud(c, 318, 78, 0.62, 0.46);
    drawCloud(c, 506, 142, 0.55, 0.4);
    drawCloud(c, 78, 172, 0.45, 0.32);

    // Rolling hills
    c.fillStyle = "#d7e2c5";
    c.beginPath();
    c.moveTo(0, 536);
    c.bezierCurveTo(110, 512, 210, 542, 320, 524);
    c.bezierCurveTo(430, 506, 520, 534, 600, 518);
    c.lineTo(600, H);
    c.lineTo(0, H);
    c.closePath();
    c.fill();

    c.fillStyle = "#bed1aa";
    c.beginPath();
    c.moveTo(0, 560);
    c.bezierCurveTo(100, 540, 210, 568, 330, 550);
    c.bezierCurveTo(450, 534, 530, 558, 600, 546);
    c.lineTo(600, H);
    c.lineTo(0, H);
    c.closePath();
    c.fill();

    c.fillStyle = "#a6bf92";
    c.beginPath();
    c.moveTo(0, 586);
    c.bezierCurveTo(100, 570, 210, 594, 330, 580);
    c.bezierCurveTo(440, 568, 520, 588, 600, 574);
    c.lineTo(600, H);
    c.lineTo(0, H);
    c.closePath();
    c.fill();

    // Wildflowers and grass in the catch meadow
    const rng = makeRng(20261223);
    const flowerCols = ["#e7a3a3", "#f2d58b", "#c5b4e3", "#fffaf0", "#e6a17d"];
    for (let i = 0; i < 36; i++) {
      const x = 30 + rng() * 540;
      const y = 580 + rng() * 32;
      c.strokeStyle = "rgba(78, 109, 66, .55)";
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(x, y + 7);
      c.quadraticCurveTo(x + (rng() - 0.5) * 6, y + 3, x, y);
      c.stroke();
      const col = flowerCols[Math.floor(rng() * flowerCols.length)];
      c.fillStyle = col;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * TAU + rng() * 0.3;
        c.beginPath();
        c.arc(x + Math.cos(a) * 2.7, y + Math.sin(a) * 2.7, 1.85, 0, TAU);
        c.fill();
      }
      c.fillStyle = "#e2b24f";
      c.beginPath();
      c.arc(x, y, 1.5, 0, TAU);
      c.fill();
    }
    for (let i = 0; i < 52; i++) {
      const x = 18 + rng() * 564;
      const y = 576 + rng() * 38;
      c.strokeStyle = rng() > 0.5 ? "rgba(89, 122, 73, .5)" : "rgba(127, 153, 98, .55)";
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(x, y + 8);
      c.quadraticCurveTo(x - 2, y + 2, x - 4 + rng() * 8, y - rng() * 7);
      c.stroke();
    }

    // Wooden side posts (the visible edge of the physics walls)
    for (const side of [0, 1]) {
      const x = side === 0 ? 8 : W - 28;
      const wood = c.createLinearGradient(x, 0, x + 20, 0);
      if (side === 0) {
        wood.addColorStop(0, "#a47751");
        wood.addColorStop(0.5, "#8c6040");
        wood.addColorStop(1, "#6f4a31");
      } else {
        wood.addColorStop(0, "#7b5438");
        wood.addColorStop(0.5, "#9b6f4b");
        wood.addColorStop(1, "#b88960");
      }
      c.fillStyle = wood;
      c.fillRect(x, 0, 20, H);
      c.fillStyle = "rgba(255, 244, 224, .22)";
      c.fillRect(side === 0 ? x + 2 : x + 16, 0, 2, H);
      c.fillStyle = "rgba(48, 30, 16, .28)";
      c.fillRect(side === 0 ? x + 18 : x, 0, 2, H);
      c.strokeStyle = "rgba(64, 40, 22, .22)";
      c.lineWidth = 1.1;
      for (let k = 0; k < 9; k++) {
        const gy = 58 + k * 67 + (k % 3) * 9;
        c.beginPath();
        c.moveTo(x + 4 + (k % 2) * 3, gy);
        c.quadraticCurveTo(x + 10, gy + 18, x + 6 + ((k * 3) % 7), gy + 38);
        c.stroke();
      }
    }

    const ivy = [[28, 204, 1], [28, 392, 1], [28, 530, 1], [572, 118, -1], [572, 280, -1], [572, 456, -1]];
    for (const [ix, iy, dir] of ivy) drawIvy(c, ix, iy, dir);

    // Bunting
    const P0 = { x: 28, y: 15 };
    const P1 = { x: 300, y: 46 };
    const P2 = { x: 572, y: 17 };
    const qPoint = (t) => ({
      x: (1 - t) * (1 - t) * P0.x + 2 * (1 - t) * t * P1.x + t * t * P2.x,
      y: (1 - t) * (1 - t) * P0.y + 2 * (1 - t) * t * P1.y + t * t * P2.y
    });
    c.strokeStyle = "rgba(99, 75, 52, .55)";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(P0.x, P0.y);
    c.quadraticCurveTo(P1.x, P1.y, P2.x, P2.y);
    c.stroke();
    const flagCols = ["#d98b8b", "#e9c46a", "#9db68d", "#b7a6d4", "#f3e2c2"];
    for (let k = 0; k < 10; k++) {
      const t = 0.075 + k * 0.094;
      const pt = qPoint(t);
      const dx = 2 * (1 - t) * (P1.x - P0.x) + 2 * t * (P2.x - P1.x);
      const dy = 2 * (1 - t) * (P1.y - P0.y) + 2 * t * (P2.y - P1.y);
      const ang = Math.atan2(dy, dx) * 0.5;
      c.save();
      c.translate(pt.x, pt.y);
      c.rotate(ang);
      c.beginPath();
      c.moveTo(-7, 0);
      c.lineTo(7, 0);
      c.lineTo(0, 15);
      c.closePath();
      c.globalAlpha = 0.92;
      c.fillStyle = flagCols[k % flagCols.length];
      c.fill();
      c.globalAlpha = 1;
      c.strokeStyle = "rgba(94, 68, 45, .26)";
      c.lineWidth = 0.8;
      c.stroke();
      c.fillStyle = "rgba(255, 250, 240, .58)";
      c.beginPath();
      c.arc(0, 5.2, 1.2, 0, TAU);
      c.fill();
      c.restore();
    }
  }

  function drawCloud(c, x, y, scale, alpha) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.globalAlpha = alpha;
    c.fillStyle = "#fffdf6";
    c.beginPath();
    c.ellipse(0, 0, 32, 12, 0, 0, TAU);
    c.ellipse(-22, 4, 20, 9, 0, 0, TAU);
    c.ellipse(24, 4, 22, 9, 0, 0, TAU);
    c.ellipse(-4, -9, 20, 13, 0, 0, TAU);
    c.ellipse(12, -5, 16, 11, 0, 0, TAU);
    c.fill();
    c.restore();
  }

  function drawIvy(c, bx, by, dir) {
    c.save();
    c.translate(bx, by);
    c.strokeStyle = "rgba(87, 118, 72, .72)";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, 26);
    c.bezierCurveTo(dir * 6, 14, dir * 3, 2, dir * 12, -10);
    c.stroke();
    const leaves = [[4, 13, -0.7], [9, 2, 0.55], [8, -8, -0.4]];
    c.fillStyle = "rgba(111, 143, 92, .86)";
    for (const [lx, ly, rot] of leaves) {
      c.save();
      c.translate(dir * lx, ly);
      c.rotate(rot * dir);
      c.beginPath();
      c.ellipse(0, 0, 6.5, 3.2, 0, 0, TAU);
      c.fill();
      c.restore();
    }
    c.restore();
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const cssW = rect.width || 544;
    const cssH = rect.height || (cssW * H) / W;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(1, Math.round(cssW * dpr));
    const ch = Math.max(1, Math.round(cssH * dpr));
    if (!bgCanvas || canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
      paintBackdrop(cw, ch);
    }
  }

  /* ---------------- Canvas scene ---------------- */

  function drawMouseTrail(c) {
    const cols = ["#d9a441", "#cf7f86", "#8ea86f"];
    for (let i = 0; i < mouseTrail.length; i++) {
      const p = mouseTrail[i];
      const age = (elapsed - p.t) / 0.62;
      if (age < 0 || age > 1) continue;
      const k = 1 - age;
      const r = 2 + 5.6 * k;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot + elapsed * 1.2);
      c.globalAlpha = Math.min(1, k * 1.15) * 0.62;
      c.fillStyle = cols[p.hue % cols.length];
      c.beginPath();
      c.ellipse(0, 0, r, r * 0.58, 0, 0, TAU);
      c.fill();
      if (i % 3 === 0) {
        c.fillStyle = `rgba(255, 249, 232, ${(0.78 * k).toFixed(3)})`;
        c.beginPath();
        c.arc(0, 0, Math.max(0.8, r * 0.28), 0, TAU);
        c.fill();
      }
      c.restore();
    }
    c.globalAlpha = 1;
  }

  function drawBallTrails(c) {
    for (const b of balls) {
      const tr = b.trail;
      const n = tr.length;
      if (!n) continue;
      if (n > 1) {
        c.beginPath();
        c.moveTo(tr[0].x, tr[0].y);
        for (let i = 1; i < n; i++) c.lineTo(tr[i].x, tr[i].y);
        c.strokeStyle = b.color.fill;
        c.globalAlpha = 0.1;
        c.lineWidth = b.r * 1.3;
        c.lineCap = "round";
        c.lineJoin = "round";
        c.stroke();
        c.globalAlpha = 1;
      }
      c.fillStyle = b.color.fill;
      for (let i = 0; i < n; i++) {
        const k = (i + 1) / n;
        c.globalAlpha = 0.22 * k;
        c.beginPath();
        c.arc(tr[i].x, tr[i].y, b.r * (0.26 + 0.44 * k), 0, TAU);
        c.fill();
      }
      c.globalAlpha = 1;
    }
  }

  function drawPegs(c) {
    for (const peg of pegs) {
      const p = PALETTE[peg.sample];
      const r = PEG_R;
      const flash = clamp(peg.flash, 0, 1);

      c.fillStyle = "rgba(61, 52, 39, .13)";
      c.beginPath();
      c.ellipse(peg.x + 1.5, peg.y + 3.2, r * 0.95, r * 0.65, 0, 0, TAU);
      c.fill();

      if (peg.ringOn) {
        const rr = r + 3 + peg.ring * 26;
        c.globalAlpha = (1 - peg.ring) * 0.72 * peg.ringStrength;
        c.strokeStyle = p.color;
        c.lineWidth = 2.6 * (1 - peg.ring) + 0.8;
        c.beginPath();
        c.arc(peg.x, peg.y, rr, 0, TAU);
        c.stroke();
        c.globalAlpha = 1;
      }

      if (flash > 0.06) {
        c.save();
        c.translate(peg.x, peg.y);
        c.rotate(elapsed * 0.6 + peg.sample);
        c.globalAlpha = flash * 0.75;
        c.fillStyle = p.color;
        for (let k = 0; k < 5; k++) {
          c.rotate(TAU / 5);
          c.beginPath();
          c.ellipse(0, -(r + 3 + flash * 5), 3.4, 5.5, 0, 0, TAU);
          c.fill();
        }
        c.restore();
        c.globalAlpha = 1;
      }

      c.beginPath();
      c.arc(peg.x, peg.y, r, 0, TAU);
      c.fillStyle = "#fbf3e2";
      c.fill();
      c.strokeStyle = "#8a6547";
      c.lineWidth = 2;
      c.stroke();

      c.beginPath();
      c.arc(peg.x, peg.y, r - 3.1, 0, TAU);
      c.fillStyle = p.color;
      c.fill();
      if (flash > 0) {
        c.fillStyle = `rgba(255, 249, 236, ${(0.55 * flash).toFixed(3)})`;
        c.fill();
      }
      c.strokeStyle = "rgba(255, 250, 238, .42)";
      c.lineWidth = 1.1;
      c.stroke();

      c.beginPath();
      c.arc(peg.x, peg.y, 2.5, 0, TAU);
      c.fillStyle = "rgba(255, 250, 238, .92)";
      c.fill();

      c.beginPath();
      c.ellipse(peg.x - 4.2, peg.y - 4.8, 2.6, 1.6, -0.6, 0, TAU);
      c.fillStyle = "rgba(255, 255, 255, .42)";
      c.fill();
    }
  }

  function drawBalls(c) {
    for (const b of balls) {
      c.fillStyle = "rgba(61, 52, 39, .12)";
      c.beginPath();
      c.ellipse(b.x + 1.6, b.y + 2.6, b.r * 0.92, b.r * 0.62, 0, 0, TAU);
      c.fill();

      c.save();
      c.translate(b.x, b.y);
      c.rotate(b.rot);

      if (b.leaf) {
        c.save();
        c.translate(0, -b.r * 0.82);
        c.rotate(-0.55);
        c.beginPath();
        c.ellipse(3.2, -2.2, 5.4, 2.7, 0.3, 0, TAU);
        c.fillStyle = b.color.leaf;
        c.fill();
        c.strokeStyle = "rgba(48, 70, 40, .5)";
        c.lineWidth = 0.9;
        c.stroke();
        c.restore();
      }

      c.beginPath();
      c.arc(0, 0, b.r, 0, TAU);
      c.fillStyle = b.color.fill;
      c.fill();

      c.save();
      c.clip();
      c.fillStyle = "rgba(55, 30, 20, .12)";
      c.fillRect(-b.r, b.r * 0.15, b.r * 2, b.r);
      c.restore();

      c.strokeStyle = b.color.dark;
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(0, 0, b.r, 0, TAU);
      c.stroke();

      c.fillStyle = "rgba(255, 255, 255, .5)";
      c.beginPath();
      c.ellipse(-b.r * 0.34, -b.r * 0.36, b.r * 0.34, b.r * 0.2, -0.65, 0, TAU);
      c.fill();
      c.fillStyle = "rgba(255, 255, 255, .72)";
      c.beginPath();
      c.arc(-b.r * 0.1, -b.r * 0.55, 1.2, 0, TAU);
      c.fill();

      c.restore();
    }
  }

  function drawPoofs(c) {
    for (const p of poofs) {
      const k = clamp(p.life / p.maxLife, 0, 1);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.globalAlpha = k * 0.9;
      c.fillStyle = p.color;
      c.beginPath();
      c.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, TAU);
      c.fill();
      c.restore();
    }
    c.globalAlpha = 1;
  }

  function drawFloaters(c) {
    c.save();
    c.font = "600 17px Fraunces, Georgia, serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    for (const f of floaters) {
      const a = clamp((f.life / f.maxLife) * 1.8, 0, 1);
      c.globalAlpha = a;
      c.lineWidth = 4.5;
      c.strokeStyle = "rgba(255, 250, 240, .88)";
      c.strokeText(f.text, f.x, f.y);
      c.fillStyle = f.color;
      c.fillText(f.text, f.x, f.y);
    }
    c.restore();
  }

  function drawAim(c) {
    const focused = document.activeElement === canvas;
    const bob = Math.sin(elapsed * 3.2) * 1.2;
    const x = aimX;

    c.strokeStyle = "rgba(104, 78, 52, .42)";
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, 34 + bob);
    c.stroke();

    c.save();
    c.translate(x, 39 + bob);
    c.fillStyle = "#7b9a62";
    c.beginPath();
    c.ellipse(-7.5, -5, 6.8, 2.9, -0.55, 0, TAU);
    c.fill();
    c.beginPath();
    c.ellipse(7.5, -5, 6.8, 2.9, 0.55, 0, TAU);
    c.fill();

    c.beginPath();
    c.moveTo(0, 17);
    c.bezierCurveTo(-11, 6, -9, -8, 0, -8);
    c.bezierCurveTo(9, -8, 11, 6, 0, 17);
    c.closePath();
    c.fillStyle = "#c97a58";
    c.fill();
    c.strokeStyle = "#7f4c36";
    c.lineWidth = 1.6;
    c.stroke();

    c.beginPath();
    c.ellipse(-3, -2, 2.2, 4, -0.3, 0, TAU);
    c.fillStyle = "rgba(255, 250, 240, .5)";
    c.fill();
    c.beginPath();
    c.arc(0, 1, 2.4, 0, TAU);
    c.fillStyle = "#fff3dd";
    c.fill();
    c.restore();

    const ringR = 11 + Math.sin(elapsed * 4) * 1.2 + aimPulse * 2;
    c.save();
    c.strokeStyle = focused ? "rgba(198, 106, 74, .78)" : "rgba(168, 92, 95, .34)";
    c.lineWidth = focused ? 2.2 : 1.5;
    c.setLineDash([3, 4]);
    c.lineDashOffset = -elapsed * 10;
    c.beginPath();
    c.ellipse(x, SPAWN_Y + 2, ringR, ringR * 0.55, 0, 0, TAU);
    c.stroke();
    c.restore();
  }

  function render() {
    if (!bgCanvas || !bgCanvas.width) return;
    const cw = canvas.width;
    const ch = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(bgCanvas, 0, 0);
    ctx.setTransform(cw / W, 0, 0, ch / H, 0, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalAlpha = 1;
    drawMouseTrail(ctx);
    drawBallTrails(ctx);
    drawPegs(ctx);
    drawBalls(ctx);
    drawPoofs(ctx);
    drawFloaters(ctx);
    drawAim(ctx);
  }

  /* ---------------- Input ---------------- */

  const pointers = new Map();

  function addMouseTrail(x, y) {
    const px = clamp(x, 2, W - 2);
    const py = clamp(y, 2, H - 2);
    const last = mouseTrail[mouseTrail.length - 1];
    if (last && Math.hypot(px - last.x, py - last.y) < 2.2 && elapsed - last.t < 0.03) return;
    mouseTrail.push({ x: px, y: py, t: elapsed, rot: Math.random() * TAU, hue: mouseTrail.length });
    if (mouseTrail.length > 22) mouseTrail.shift();
  }

  function pointerWorld(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * W,
      y: ((e.clientY - r.top) / r.height) * H
    };
  }

  function focusCanvas() {
    try { canvas.focus({ preventScroll: true }); } catch (e) { canvas.focus(); }
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    const p = pointerWorld(e);
    aimX = clamp(p.x, AIM_MIN, AIM_MAX);
    addMouseTrail(p.x, p.y);
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    focusCanvas();
    pointers.set(e.pointerId, { down: true, lastPour: performance.now() });
    dropOneAt(aimX);
  });

  canvas.addEventListener("pointermove", (e) => {
    const st = pointers.get(e.pointerId);
    const dragging = !!(st && st.down);
    if (e.pointerType !== "mouse" && !dragging) return;
    const p = pointerWorld(e);
    if (dragging || e.pointerType === "mouse") {
      aimX = clamp(p.x, AIM_MIN, AIM_MAX);
      addMouseTrail(p.x, p.y);
    }
    if (dragging && (e.pointerType !== "mouse" || (e.buttons & 1))) {
      const now = performance.now();
      if (now - st.lastPour >= 95) {
        st.lastPour = now;
        dropOneAt(aimX);
      }
    }
  });

  function endPointer(e) {
    const st = pointers.get(e.pointerId);
    if (st) {
      st.down = false;
      pointers.delete(e.pointerId);
    }
    try {
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    } catch (err) { /* ignore */ }
  }

  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);
  canvas.addEventListener("lostpointercapture", endPointer);

  dropOneBtn.addEventListener("click", () => dropOneAt(aimX));
  dropTenBtn.addEventListener("click", () => enqueueDrop(10, "scatter"));
  fillFortyBtn.addEventListener("click", () => enqueueDrop(40, "fill"));
  recordBtn.addEventListener("click", onRecordClick);
  resetSamplesBtn.addEventListener("click", resetBuiltIns);
  muteBtn.addEventListener("click", toggleMute);

  canvas.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key;
    if (key === "ArrowLeft" || key === "ArrowRight") {
      e.preventDefault();
      const step = e.shiftKey ? 44 : 20;
      aimX = clamp(aimX + (key === "ArrowLeft" ? -step : step), AIM_MIN, AIM_MAX);
      aimPulse = 1;
      if (!e.repeat) announce(`Aim at ${Math.round(((aimX - AIM_MIN) / (AIM_MAX - AIM_MIN)) * 100)} percent across the board.`);
    } else if (key === " " || key === "Spacebar" || key === "Enter") {
      e.preventDefault();
      if (!e.repeat) dropOneAt(aimX);
    } else if (key === "b" || key === "B") {
      e.preventDefault();
      if (!e.repeat) enqueueDrop(10, "scatter");
    } else if (key === "f" || key === "F") {
      e.preventDefault();
      if (!e.repeat) enqueueDrop(40, "fill");
    } else if (key === "Home") {
      e.preventDefault();
      aimX = AIM_MIN;
      aimPulse = 1;
      if (!e.repeat) announce("Aim at the far left of the board.");
    } else if (key === "End") {
      e.preventDefault();
      aimX = AIM_MAX;
      aimPulse = 1;
      if (!e.repeat) announce("Aim at the far right of the board.");
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && recording) {
      e.preventDefault();
      stopRecording(false);
      return;
    }
    if ((e.key === "m" || e.key === "M") && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      toggleMute();
    }
  });

  if (skipLink) {
    skipLink.addEventListener("click", (e) => {
      e.preventDefault();
      focusCanvas();
      try {
        canvas.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "center" });
      } catch (err) {
        canvas.scrollIntoView();
      }
    });
  }

  /* ---------------- Main loop ---------------- */

  function frame(ts) {
    if (!lastTs) lastTs = ts;
    let real = (ts - lastTs) / 1000;
    lastTs = ts;
    if (!Number.isFinite(real) || real < 0) real = 0;
    real = Math.min(real, MAX_FRAME);

    elapsed += real;
    accumulator += real;
    let steps = 0;
    while (accumulator >= FIXED && steps < 8) {
      physicsStep(FIXED);
      accumulator -= FIXED;
      steps++;
    }
    if (steps === 8) accumulator = 0;

    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.life -= real;
      f.y -= 26 * real;
      if (f.life <= 0) floaters.splice(i, 1);
    }
    for (let i = poofs.length - 1; i >= 0; i--) {
      const p = poofs[i];
      p.life -= real;
      p.x += p.vx * real;
      p.y += p.vy * real;
      p.vy += 230 * real;
      p.vx *= 1 - 1.4 * real;
      p.rot += p.vr * real;
      if (p.life <= 0) poofs.splice(i, 1);
    }
    while (mouseTrail.length && elapsed - mouseTrail[0].t > 0.62) mouseTrail.shift();
    if (aimPulse > 0) aimPulse = Math.max(0, aimPulse - real * 4);

    render();
    requestAnimationFrame(frame);
  }

  /* ---------------- Init ---------------- */

  loadSettings();
  buildPads();
  buildPegs();
  refreshMuteUI();
  refreshStatus();
  syncDials();
  updateRecordUI();
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  if ("ResizeObserver" in window) {
    try { new ResizeObserver(resizeCanvas).observe(canvasWrap); } catch (e) { /* resize event still covers it */ }
  }
  requestAnimationFrame(frame);
})();
