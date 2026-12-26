/* Border Bloom! — plant towns, bloom territories, scrap over the border. */
(function () {
  "use strict";

  // ── Constants ──────────────────────────────────────────────
  const COLS = 9;
  const ROWS = 9;
  const N = COLS * ROWS;
  const TAU = Math.PI * 2;
  const STORAGE_KEY = "border-bloom-v1";

  // The only three inks. Everything else is black, paper white, or alpha.
  const INKS = [
    { name: "CHERRY BOMB", hex: "#FF2E63" },
    { name: "LEMON ZAP", hex: "#FFD400" },
    { name: "BLUE STREAK", hex: "#0B5CFF" }
  ];
  const INK_HEX = INKS.map((ink) => ink.hex);
  const PAPER = "#FFF6E0";
  const BLACK = "#111111";
  const YELLOW = "#FFD400";

  // Slider position 1–10 → ticks per second.
  const SPEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12];
  const PLANT_POWER = 8;
  const TOWN_CAP = 9;
  const CELL_CAP = 5;
  const SEEDS = [[2, 1, 0], [2, 6, 1], [6, 4, 2]];
  const POW_WORDS = ["POW!", "ZAP!", "BAM!", "WHAM!", "POP!", "OOF!"];
  const DEFAULT_HINT = "Pick an ink, then click any hex without a town to plant one.";
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const idx = (row, col) => row * COLS + col;

  // ── Grid topology ──────────────────────────────────────────
  const neighbors = Array.from({ length: N }, () => []);
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const dirs = row % 2 === 0
        ? [[1, 0], [-1, 0], [-1, -1], [0, -1], [-1, 1], [0, 1]]
        : [[1, 0], [-1, 0], [0, -1], [1, -1], [0, 1], [1, 1]];
      for (const [dc, dr] of dirs) {
        const nr = row + dr, nc = col + dc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) neighbors[idx(row, col)].push(idx(nr, nc));
      }
    }
  }
  const edges = [];
  for (let i = 0; i < N; i++) for (const j of neighbors[i]) if (j > i) edges.push([i, j]);

  // ── DOM ────────────────────────────────────────────────────
  const $ = (sel) => document.querySelector(sel);
  const canvas = $("#board");
  const ctx = canvas.getContext("2d");
  const stage = $("#boardStage");
  const fx = $("#fx");
  const tip = $("#tip");
  const boardPanel = $("#boardPanel");
  const headline = $("#headline");
  const tickFill = $("#tickFill");
  const tickNum = $("#tickNum");
  const hint = $("#hint");
  const inkGrid = $("#inkGrid");
  const inkButtons = Array.from(document.querySelectorAll(".ink"));
  const speedInput = $("#speed");
  const speedTag = $("#speedTag");
  const openTag = $("#openTag");
  const segs = {
    open: document.querySelector('[data-seg="open"]'),
    0: document.querySelector('[data-seg="0"]'),
    1: document.querySelector('[data-seg="1"]'),
    2: document.querySelector('[data-seg="2"]')
  };
  const scoreRows = Array.from(document.querySelectorAll(".score"));
  const pauseBtn = $("#pause");
  const pauseText = $("#pauseText");
  const resetBtn = $("#reset");

  // ── State ──────────────────────────────────────────────────
  function seedCells() {
    const cells = Array.from({ length: N }, () => ({ owner: -1, power: 0, town: false, cooldown: 0 }));
    for (const [row, col, owner] of SEEDS) cells[idx(row, col)] = { owner, power: 6, town: true, cooldown: 0 };
    return cells;
  }

  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!raw || raw.v !== 1 || !Array.isArray(raw.cells) || raw.cells.length !== N) return null;
      const cells = [];
      for (const entry of raw.cells) {
        if (!Array.isArray(entry) || entry.length < 4) return null;
        const owner = entry[0];
        if (!Number.isInteger(owner) || owner < -1 || owner > 2) return null;
        if (owner < 0) { cells.push({ owner: -1, power: 0, town: false, cooldown: 0 }); continue; }
        const town = !!entry[2];
        cells.push({
          owner,
          power: clamp(Math.round(Number(entry[1]) || 1), 1, town ? TOWN_CAP : CELL_CAP),
          town,
          cooldown: clamp(Math.round(Number(entry[3]) || 0), 0, 2)
        });
      }
      if (!cells.some((c) => c.town)) return null;
      return {
        cells,
        tick: Math.max(0, Math.round(Number(raw.tick) || 0)),
        selected: [0, 1, 2].includes(raw.selected) ? raw.selected : 0,
        speed: clamp(Math.round(Number(raw.speed) || 3), 1, 10)
      };
    } catch (err) {
      return null;
    }
  }

  const saved = loadState();
  const state = {
    cells: saved ? saved.cells : seedCells(),
    tick: saved ? saved.tick : 0,
    selected: saved ? saved.selected : 0,
    speed: saved ? saved.speed : 3,
    paused: false,
    hoverCell: -1,
    kbCell: idx(4, 4),
    kbActive: false
  };

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        v: 1,
        cells: state.cells.map((c) => [c.owner, c.power, c.town ? 1 : 0, c.cooldown]),
        tick: state.tick,
        selected: state.selected,
        speed: state.speed
      }));
    } catch (err) { /* storage can be unavailable on file:// — the game still plays */ }
  }

  // ── Geometry & drawing surfaces ────────────────────────────
  const geom = { w: 0, h: 0, r: 0, hexW: 0, pad: 0, dpr: 1, centers: [] };
  const pops = new Map();      // cell index → { start, dur, kind }
  const particles = [];        // short-lived ink flecks
  let patterns = null;

  function makeDotPattern(color, size, radius) {
    const tile = document.createElement("canvas");
    tile.width = size;
    tile.height = size;
    const c = tile.getContext("2d");
    c.fillStyle = color;
    c.beginPath();
    c.arc(size / 2, size / 2, radius, 0, TAU);
    c.fill();
    return ctx.createPattern(tile, "repeat");
  }

  function buildPatterns() {
    if (patterns) return;
    patterns = {
      neutral: makeDotPattern("rgba(17,17,17,.13)", 9, 1.15),
      pink: makeDotPattern("rgba(255,246,224,.28)", 8, 1.35),
      yellow: makeDotPattern("rgba(17,17,17,.15)", 8, 1.25),
      blue: makeDotPattern("rgba(255,246,224,.26)", 8, 1.35)
    };
  }

  function computeLayout() {
    const w = canvas.clientWidth;
    if (!w) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const pad = Math.max(5, w * 0.017);
    const radius = (w - pad * 2) / (Math.sqrt(3) * (COLS + 0.5));
    const hexW = Math.sqrt(3) * radius;
    const h = pad * 2 + radius * (1.5 * ROWS + 0.5);

    geom.w = w; geom.h = h; geom.r = radius; geom.hexW = hexW; geom.pad = pad; geom.dpr = dpr;
    geom.centers = new Array(N);
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        geom.centers[idx(row, col)] = {
          x: pad + hexW * (col + 0.5 + 0.5 * (row & 1)),
          y: pad + radius + 1.5 * radius * row
        };
      }
    }
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.height = h.toFixed(2) + "px";
  }

  function syncLayout(force) {
    const w = canvas.clientWidth;
    if (!w) return;
    if (!force && geom.w && Math.abs(w - geom.w) < 0.5) return;
    computeLayout();
  }

  function hexPath(cx, cy, radius) {
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (Math.PI / 180) * (60 * k - 90);
      const x = cx + radius * Math.cos(a);
      const y = cy + radius * Math.sin(a);
      if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function starPath(cx, cy, spikes, outer, inner, rotation) {
    let rot = rotation;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rot) * outer, cy + Math.sin(rot) * outer);
    for (let i = 0; i < spikes; i++) {
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * inner, cy + Math.sin(rot) * inner);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * outer, cy + Math.sin(rot) * outer);
    }
    ctx.closePath();
  }

  // ── Simulation ─────────────────────────────────────────────
  function computeStats() {
    const counts = [0, 0, 0];
    const towns = [0, 0, 0];
    for (const cell of state.cells) {
      if (cell.owner < 0) continue;
      counts[cell.owner]++;
      if (cell.town) towns[cell.owner]++;
    }
    return { counts, towns, open: N - counts[0] - counts[1] - counts[2], owned: counts[0] + counts[1] + counts[2] };
  }

  function leaderOf(counts) {
    let best = -1, bestCount = 0, tied = false;
    for (let f = 0; f < 3; f++) {
      if (counts[f] > bestCount) { best = f; bestCount = counts[f]; tied = false; }
      else if (counts[f] === bestCount && bestCount > 0) { tied = true; }
    }
    return bestCount === 0 || tied ? -1 : best;
  }

  function stepTick(now) {
    const prev = state.cells;
    const next = new Array(N);

    // 1 · Living cells gain power; towns grow stronger than plain hexes.
    for (let i = 0; i < N; i++) {
      const c = prev[i];
      if (c.owner < 0) { next[i] = { owner: -1, power: 0, town: false, cooldown: 0 }; continue; }
      const cap = c.town ? TOWN_CAP : CELL_CAP;
      next[i] = {
        owner: c.owner,
        power: Math.min(cap, c.power + 1),
        town: c.town,
        cooldown: c.cooldown > 0 ? c.cooldown - 1 : 0
      };
    }

    // 2 · Open hexes bloom in the strongest neighbouring ink (ties flip a coin).
    const claims = [];
    for (let i = 0; i < N; i++) {
      if (prev[i].owner >= 0) continue;
      const sums = [0, 0, 0];
      for (const j of neighbors[i]) {
        const o = prev[j];
        if (o.owner >= 0) sums[o.owner] += o.power;
      }
      let best = 0;
      for (let f = 1; f < 3; f++) {
        if (sums[f] > sums[best] || (sums[f] === sums[best] && sums[f] > 0 && Math.random() < 0.5)) best = f;
      }
      if (sums[best] > 0) {
        next[i] = { owner: best, power: 1, town: false, cooldown: 0 };
        claims.push({ i, owner: best });
      }
    }

    // 3 · Shared borders scrap. Threats are summed per rival; towns never fall.
    const captures = [];
    for (let i = 0; i < N; i++) {
      const c = prev[i];
      if (c.owner < 0 || c.town || c.cooldown > 0) continue;
      const threats = [0, 0, 0];
      let support = 0;
      for (const j of neighbors[i]) {
        const o = prev[j];
        if (o.owner < 0) continue;
        if (o.owner === c.owner) support += o.power;
        else threats[o.owner] += o.power;
      }
      let rival = -1, best = 0;
      for (let f = 0; f < 3; f++) {
        if (f !== c.owner && threats[f] > best) { best = threats[f]; rival = f; }
      }
      const defense = c.power + support * 0.5;
      if (rival >= 0 && best > defense) {
        next[i] = { owner: rival, power: 1, town: false, cooldown: 2 };
        captures.push({ i, from: c.owner, to: rival });
      }
    }

    const prevLeader = lastLeader;
    state.cells = next;
    state.tick++;

    for (const claim of claims) pops.set(claim.i, { start: now, dur: 270, kind: "grow" });
    for (const cap of captures) {
      pops.set(cap.i, { start: now, dur: 340, kind: "capture" });
      const c = geom.centers[cap.i];
      if (c) spawnParticles(c.x, c.y, cap.to, 6);
    }

    const stats = computeStats();
    const leader = leaderOf(stats.counts);
    const leadChanged = leader >= 0 && leader !== prevLeader;

    if (now - lastPowAt > 340) {
      if (captures.length) {
        const c = geom.centers[captures[0].i];
        let word;
        if (leadChanged) word = prevLeader < 0 ? "LEAD!" : "NEW LEAD!";
        else if (captures.length >= 4) word = "WHAAM!";
        else { word = POW_WORDS[powWordIndex % POW_WORDS.length]; powWordIndex++; }
        if (c) {
          addPow(c.x, c.y, word, leadChanged ? YELLOW : PAPER);
          lastPowAt = now;
        }
      } else if (leadChanged) {
        const c = factionCentroid(leader);
        if (c) {
          // (If the burst throttle blocks this one, the headline still flashes.)
          addPow(c.x, c.y, prevLeader < 0 ? "LEAD!" : "NEW LEAD!", YELLOW);
          lastPowAt = now;
        }
      }
    }

    updateUI(now, { flashHeadline: leadChanged });
    saveState();
  }

  function factionCentroid(faction) {
    let x = 0, y = 0, count = 0;
    for (let i = 0; i < N; i++) {
      if (state.cells[i].owner !== faction) continue;
      const c = geom.centers[i];
      if (!c) continue;
      x += c.x; y += c.y; count++;
    }
    return count ? { x: x / count, y: y / count } : null;
  }

  function describeCell(i) {
    const cell = state.cells[i];
    if (!cell) return "";
    if (cell.town) return INKS[cell.owner].name + " TOWN — TOWNS NEVER FALL";
    if (cell.owner >= 0) return INKS[cell.owner].name + " TERRITORY — POWER " + cell.power;
    return "OPEN HEX — PLANT " + INKS[state.selected].name;
  }

  // ── Actions ────────────────────────────────────────────────
  let hintTimer = 0;
  function baseHint() {
    if (state.paused) return "Intermission — the map is frozen. Click any hex to plant a town anyway.";
    return DEFAULT_HINT;
  }

  function setHint(message, opts) {
    const options = opts || {};
    hint.textContent = message;
    hint.classList.remove("is-bump");
    void hint.offsetWidth;
    hint.classList.add("is-bump");
    clearTimeout(hintTimer);
    if (options.revert !== false) hintTimer = setTimeout(() => { hint.textContent = baseHint(); }, options.ms || 2800);
  }

  function applyInkUI() {
    for (const btn of inkButtons) {
      const active = Number(btn.dataset.ink) === state.selected;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-checked", String(active));
      btn.tabIndex = active ? 0 : -1;
    }
  }

  function selectInk(faction, opts) {
    if (![0, 1, 2].includes(faction)) return;
    const changed = state.selected !== faction;
    state.selected = faction;
    applyInkUI();
    if (!(opts && opts.silent)) {
      if (changed) setHint(INKS[faction].name + " selected — click any open hex to plant a town.", { ms: 2300 });
      saveState();
      updateTip(state.hoverCell);
    }
  }

  function plantTown(i, now) {
    const stamp = now || performance.now();
    const cell = state.cells[i];
    if (!cell) return;
    const pos = geom.centers[i];
    if (cell.town) {
      pops.set(i, { start: stamp, dur: 260, kind: "bump" });
      setHint("TOWN ALREADY HERE — pick a hex without a star.", { ms: 2200 });
      updateTip(state.hoverCell);
      return;
    }
    const faction = state.selected;
    const behindLines = cell.owner >= 0 && cell.owner !== faction;
    state.cells[i] = { owner: faction, power: PLANT_POWER, town: true, cooldown: 0 };
    pops.set(i, { start: stamp, dur: 520, kind: "plant" });

    if (pos) {
      spawnParticles(pos.x, pos.y, faction, 14);
      addPow(pos.x, pos.y, "BLOOM!", YELLOW);
      lastPowAt = stamp;
    }
    setHint(
      behindLines
        ? INKS[faction].name + " town dropped behind enemy lines — hold that hex!"
        : INKS[faction].name + " town planted — it blooms every tick.",
      { ms: 2800 }
    );
    updateUI(stamp, {});
    saveState();
    updateTip(state.hoverCell);
  }

  function resetGame() {
    const now = performance.now();
    state.cells = seedCells();
    state.tick = 0;
    pops.clear();
    particles.length = 0;
    fx.replaceChildren();
    setPaused(false, { silent: true });
    lastLeader = leaderOf(computeStats().counts);
    nextTickAt = now + tickInterval();
    tickFill.style.width = "0%";
    updateUI(now, {});
    const c = geom.centers[idx(4, 4)];
    if (c) {
      addPow(c.x, c.y, "FRESH!", YELLOW);
      lastPowAt = now;
    }
    setHint("FRESH PAPER! Three starter towns are back on the map.", { ms: 2800 });
    saveState();
    updateTip(state.hoverCell);
  }

  function tickInterval() { return 1000 / SPEEDS[state.speed - 1]; }

  function setPaused(paused, opts) {
    const wasPaused = state.paused;
    state.paused = paused;
    pauseBtn.classList.toggle("is-paused", paused);
    pauseBtn.setAttribute("aria-pressed", String(paused));
    pauseText.textContent = paused ? "PLAY" : "PAUSE";
    boardPanel.classList.toggle("is-paused", paused);
    nextTickAt = performance.now() + tickInterval();
    if (!paused) tickFill.style.width = "0%";
    if (!(opts && opts.silent) && wasPaused !== paused) {
      setHint(paused ? baseHint() : "Back to it — " + DEFAULT_HINT.toLowerCase(), { revert: false });
    }
  }

  function applySpeedUI() {
    const tps = SPEEDS[state.speed - 1];
    speedInput.value = String(state.speed);
    speedInput.style.setProperty("--pct", (((state.speed - 1) / 9) * 100).toFixed(2) + "%");
    speedInput.setAttribute("aria-valuetext", tps + (tps === 1 ? " tick per second" : " ticks per second"));
    speedTag.textContent = tps + " TICK" + (tps === 1 ? "" : "S") + "/SEC";
  }

  // ── UI sync ────────────────────────────────────────────────
  let lastLeader = -1;

  function headlineFor(stats, leader) {
    if (stats.owned === 0) return "Three inks. 81 hexes. Somebody’s gotta claim it.";
    if (leader >= 0) {
      const share = Math.round((stats.counts[leader] / N) * 100);
      if (stats.open === 0) return INKS[leader].name + " RULES THE FULL BOARD — " + share + "% OF THE MAP!";
      return INKS[leader].name + " LEADS THE LAND GRAB — " + stats.counts[leader] + " HEXES!";
    }
    return "DEAD HEAT AT THE TOP!";
  }

  function updateUI(now, opts) {
    const options = opts || {};
    const stats = computeStats();
    const leader = leaderOf(stats.counts);
    const flash = options.flashHeadline && leader >= 0;

    for (let f = 0; f < 3; f++) {
      const count = stats.counts[f];
      const seg = segs[f];
      seg.style.width = ((count / N) * 100).toFixed(3) + "%";
      seg.classList.toggle("is-empty", count === 0);
      const row = scoreRows[f];
      row.classList.toggle("is-leader", f === leader);
      const countEl = row.querySelector("[data-count]");
      const townEl = row.querySelector("[data-towns]");
      if (countEl) countEl.textContent = String(count);
      if (townEl) townEl.textContent = String(stats.towns[f]);
    }
    segs.open.style.width = ((stats.open / N) * 100).toFixed(3) + "%";
    segs.open.classList.toggle("is-empty", stats.open === 0);
    openTag.textContent = stats.open === 0 ? "BOARD FULL" : stats.open + " OPEN";

    const nextHeadline = headlineFor(stats, leader);
    if (headline.textContent !== nextHeadline) headline.textContent = nextHeadline;
    if (flash) {
      headline.classList.remove("is-flash");
      void headline.offsetWidth;
      headline.classList.add("is-flash");
    }
    lastLeader = leader;

    tickNum.textContent = String(state.tick).padStart(3, "0");
    if (options.hint) setHint(options.hint, options.hintOpts);
    return stats;
  }

  // ── Comic bursts, flecks, tooltip ──────────────────────────
  let lastPowAt = -1e9;
  let powWordIndex = 0;

  function toStage(x, y) {
    const cr = canvas.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    return { x: x + cr.left - sr.left, y: y + cr.top - sr.top };
  }

  function addPow(x, y, word, burst) {
    if (reduceMotion || !geom.r) return;
    const p = toStage(x, y);
    const fxW = stage.clientWidth;
    const fxH = stage.clientHeight;
    const marginX = Math.min(64, fxW / 2 - 8);
    const marginY = Math.min(62, fxH / 2 - 8);
    const left = clamp(p.x, marginX, fxW - marginX);
    const top = clamp(p.y, marginY, fxH - marginY);
    const el = document.createElement("div");
    el.className = "pow" + (word.length > 6 ? " pow--long" : "");
    el.textContent = word;
    el.style.left = left.toFixed(1) + "px";
    el.style.top = top.toFixed(1) + "px";
    el.style.setProperty("--burst", burst);
    el.style.setProperty("--rot", (Math.random() * 14 - 7).toFixed(1) + "deg");
    fx.appendChild(el);
    el.addEventListener("animationend", () => el.remove(), { once: true });
    setTimeout(() => el.remove(), 1100);
  }

  function spawnParticles(x, y, owner, count) {
    if (reduceMotion) return;
    const R = geom.r || 24;
    const base = Math.max(2.4, R * 0.085);
    const colors = [BLACK, INK_HEX[owner], PAPER, BLACK, INK_HEX[owner]];
    for (let k = 0; k < count; k++) {
      const angle = Math.random() * TAU;
      const speed = 70 + Math.random() * 210;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 70,
        born: performance.now(),
        life: 460 + Math.random() * 340,
        size: base * (0.75 + Math.random() * 0.9),
        color: colors[k % colors.length],
        rot: Math.random() * TAU,
        vr: (Math.random() - 0.5) * 16,
        shape: k % 3 === 0 ? "dot" : "rect"
      });
    }
    if (particles.length > 180) particles.splice(0, particles.length - 180);
  }

  function updateTip(i) {
    if (i == null || i < 0 || !geom.centers[i]) {
      tip.classList.remove("is-visible");
      return;
    }
    const c = geom.centers[i];
    const cr = canvas.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    const half = Math.min(122, stage.clientWidth / 2 - 8);
    const x = clamp(cr.left - sr.left + c.x, half, stage.clientWidth - half);
    const y = clamp(cr.top - sr.top + c.y - geom.r * 0.2, 34, stage.clientHeight - 18);
    tip.style.left = x.toFixed(1) + "px";
    tip.style.top = y.toFixed(1) + "px";
    tip.textContent = describeCell(i);
    tip.classList.add("is-visible");
  }

  function cellFromXY(clientX, clientY) {
    if (!geom.centers.length) return -1;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    let best = -1, bestD = Infinity;
    for (let i = 0; i < N; i++) {
      const c = geom.centers[i];
      const dx = x - c.x, dy = y - c.y;
      const d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = i; }
    }
    const limit = geom.r * 1.02;
    return bestD <= limit * limit ? best : -1;
  }

  // ── Render loop ────────────────────────────────────────────
  let nextTickAt = 0;

  function easeOutBack(t) {
    const c1 = 1.9, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function popScale(i, now) {
    if (reduceMotion) return 1;
    const pop = pops.get(i);
    if (!pop) return 1;
    const t = (now - pop.start) / pop.dur;
    if (t >= 1) { pops.delete(i); return 1; }
    if (t <= 0) return pop.kind === "plant" ? 0.25 : 0.6;
    if (pop.kind === "bump") return 1 + Math.sin(Math.PI * t) * 0.09;
    const from = pop.kind === "plant" ? 0.25 : pop.kind === "capture" ? 0.5 : 0.72;
    return from + (1 - from) * easeOutBack(t);
  }

  function patternFor(owner) {
    return patterns[owner === 0 ? "pink" : owner === 1 ? "yellow" : "blue"];
  }

  function drawCells(now) {
    const R = geom.r;
    const line = Math.max(1.5, R * 0.072);
    ctx.lineJoin = "round";
    for (let i = 0; i < N; i++) {
      const cell = state.cells[i];
      const c = geom.centers[i];
      const radius = R * popScale(i, now);
      hexPath(c.x, c.y, radius);
      if (cell.owner < 0) {
        ctx.fillStyle = PAPER;
        ctx.fill();
        ctx.fillStyle = patterns.neutral;
        ctx.fill();
      } else {
        ctx.fillStyle = INK_HEX[cell.owner];
        ctx.fill();
        ctx.fillStyle = patternFor(cell.owner);
        ctx.fill();
      }
      ctx.strokeStyle = BLACK;
      ctx.lineWidth = line;
      ctx.stroke();
    }
  }

  function drawBorders(now) {
    const R = geom.r;
    const centers = geom.centers;
    ctx.lineCap = "round";
    for (const [a, b] of edges) {
      const ca = state.cells[a], cb = state.cells[b];
      if (ca.owner < 0 || cb.owner < 0 || ca.owner === cb.owner) continue;
      const A = centers[a], B = centers[b];
      const dx = B.x - A.x, dy = B.y - A.y;
      const len = Math.hypot(dx, dy) || 1;
      const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
      const half = R * 0.45;
      const px = (-dy / len) * half, py = (dx / len) * half;

      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(mx + px, my + py);
      ctx.lineTo(mx - px, my - py);
      ctx.strokeStyle = BLACK;
      ctx.lineWidth = Math.max(4.4, R * 0.2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(mx + px, my + py);
      ctx.lineTo(mx - px, my - py);
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = Math.max(1.8, R * 0.085);
      ctx.setLineDash([R * 0.19, R * 0.17]);
      ctx.lineDashOffset = -now * 0.035;
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
  }

  function drawTowns(now) {
    const R = geom.r;
    for (let i = 0; i < N; i++) {
      if (!state.cells[i].town) continue;
      const c = geom.centers[i];
      const scale = popScale(i, now);
      ctx.beginPath();
      ctx.arc(c.x, c.y, R * 0.45 * scale, 0, TAU);
      ctx.fillStyle = BLACK;
      ctx.fill();
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = Math.max(1.3, R * 0.052);
      ctx.stroke();
      starPath(c.x, c.y, 5, R * 0.3 * scale, R * 0.13 * scale, -Math.PI / 2);
      ctx.fillStyle = PAPER;
      ctx.fill();
    }
  }

  function drawActiveCell() {
    const active = state.hoverCell >= 0
      ? state.hoverCell
      : (state.kbActive ? state.kbCell : -1);
    if (active < 0 || !geom.centers[active]) return;
    const R = geom.r;
    const c = geom.centers[active];
    const cell = state.cells[active];

    if (!cell.town) {
      // A solid ink chip (no alpha tint) so the preview never invents a fourth colour.
      hexPath(c.x, c.y, R * 0.74);
      ctx.fillStyle = INK_HEX[state.selected];
      ctx.fill();
      ctx.fillStyle = patternFor(state.selected);
      ctx.fill();
      ctx.strokeStyle = BLACK;
      ctx.lineWidth = Math.max(1.6, R * 0.06);
      ctx.stroke();
      starPath(c.x, c.y, 5, R * 0.21, R * 0.095, -Math.PI / 2);
      ctx.fillStyle = PAPER;
      ctx.fill();
      ctx.strokeStyle = BLACK;
      ctx.lineWidth = Math.max(1.1, R * 0.042);
      ctx.stroke();
    }

    ctx.setLineDash([]);
    hexPath(c.x, c.y, R * 0.97);
    ctx.strokeStyle = BLACK;
    ctx.lineWidth = Math.max(3.4, R * 0.14);
    ctx.stroke();
    hexPath(c.x, c.y, R * 0.9);
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = Math.max(1.5, R * 0.055);
    ctx.stroke();
    if (cell.town) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, R * 0.52, 0, TAU);
      ctx.strokeStyle = BLACK;
      ctx.lineWidth = Math.max(2.4, R * 0.09);
      ctx.setLineDash([R * 0.16, R * 0.13]);
      ctx.lineDashOffset = -performance.now() * 0.02;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
    }
  }

  function drawParticles(now) {
    if (!particles.length) return;
    let w = 0;
    for (let k = 0; k < particles.length; k++) {
      const p = particles[k];
      const age = now - p.born;
      if (age >= p.life) continue;
      const t = age / 1000;
      const x = p.x + p.vx * t;
      const y = p.y + p.vy * t + 330 * t * t;
      ctx.globalAlpha = 1 - Math.pow(age / p.life, 2.4);
      ctx.fillStyle = p.color;
      if (p.shape === "rect") {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(p.rot + p.vr * t);
        ctx.fillRect(-p.size, -p.size * 0.36, p.size * 2, p.size * 0.72);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, p.size * 0.62, 0, TAU);
        ctx.fill();
      }
      particles[w++] = p;
    }
    ctx.globalAlpha = 1;
    particles.length = w;
  }

  function render(now) {
    if (!geom.r || !patterns) return;
    ctx.setTransform(geom.dpr, 0, 0, geom.dpr, 0, 0);
    ctx.clearRect(0, 0, geom.w, geom.h);
    drawCells(now);
    drawBorders(now);
    drawTowns(now);
    drawActiveCell();
    drawParticles(now);
  }

  function frame(now) {
    if (!state.paused && now >= nextTickAt) {
      stepTick(now);
      // One tick per frame keeps bursts, pops and stamps readable even at 12 ticks/sec.
      nextTickAt = now + tickInterval();
    }

    if (state.paused) {
      if (tickFill.style.width !== "0%") tickFill.style.width = "0%";
    } else {
      const progress = clamp(1 - (nextTickAt - now) / tickInterval(), 0, 1);
      tickFill.style.width = (progress * 100).toFixed(1) + "%";
    }

    render(now);
    requestAnimationFrame(frame);
  }

  // ── Events ─────────────────────────────────────────────────
  let keyboardNav = false;

  inkButtons.forEach((btn) => {
    btn.addEventListener("click", () => selectInk(Number(btn.dataset.ink)));
  });

  inkGrid.addEventListener("keydown", (e) => {
    const current = inkButtons.indexOf(document.activeElement);
    if (current < 0) return;
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (current + 1) % 3;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (current + 2) % 3;
    else return;
    e.preventDefault();
    selectInk(next);
    inkButtons[next].focus();
  });

  speedInput.addEventListener("input", () => {
    state.speed = clamp(Number(speedInput.value) || 5, 1, 10);
    applySpeedUI();
    nextTickAt = performance.now() + tickInterval();
    saveState();
    const tps = SPEEDS[state.speed - 1];
    setHint("Tempo set to " + tps + " tick" + (tps === 1 ? "" : "s") + " per second.", { ms: 1800 });
  });

  pauseBtn.addEventListener("click", () => setPaused(!state.paused));
  resetBtn.addEventListener("click", resetGame);

  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const i = cellFromXY(e.clientX, e.clientY);
    state.hoverCell = i;
    canvas.style.cursor = i >= 0 && state.cells[i].town ? "not-allowed" : "pointer";
    updateTip(i);
  });
  canvas.addEventListener("pointerleave", () => {
    state.hoverCell = -1;
    canvas.style.cursor = "pointer";
    updateTip(-1);
  });
  canvas.addEventListener("pointercancel", () => {
    state.hoverCell = -1;
    updateTip(-1);
  });

  canvas.addEventListener("click", (e) => {
    const i = cellFromXY(e.clientX, e.clientY);
    if (i < 0) return;
    state.kbActive = false;
    stage.classList.remove("is-focused");
    if (e.pointerType !== "touch") state.hoverCell = i;
    state.kbCell = i;
    plantTown(i);
  });

  canvas.addEventListener("keydown", (e) => {
    const key = e.key;
    if (key === "Enter" || key === " " || key === "Spacebar") {
      e.preventDefault();
      state.kbActive = true;
      stage.classList.add("is-focused");
      plantTown(state.kbCell);
      return;
    }
    let row = Math.floor(state.kbCell / COLS);
    let col = state.kbCell % COLS;
    let moved = true;
    switch (key) {
      case "ArrowLeft": col = Math.max(0, col - 1); break;
      case "ArrowRight": col = Math.min(COLS - 1, col + 1); break;
      case "ArrowUp": row = Math.max(0, row - 1); break;
      case "ArrowDown": row = Math.min(ROWS - 1, row + 1); break;
      case "Home": col = 0; break;
      case "End": col = COLS - 1; break;
      default: moved = false;
    }
    if (!moved) return;
    e.preventDefault();
    state.kbActive = true;
    stage.classList.add("is-focused");
    state.hoverCell = -1;
    updateTip(-1);
    state.kbCell = idx(row, col);
    setHint(describeCell(state.kbCell) + " — Enter to plant.", { revert: false });
  });

  canvas.addEventListener("focus", () => {
    if (!keyboardNav) return;
    state.kbActive = true;
    stage.classList.add("is-focused");
    setHint(describeCell(state.kbCell) + " — Enter to plant.", { revert: false });
  });
  canvas.addEventListener("blur", () => {
    if (!state.kbActive) return;
    state.kbActive = false;
    stage.classList.remove("is-focused");
    setHint(baseHint(), { revert: false });
  });

  window.addEventListener("pointerdown", () => { keyboardNav = false; }, true);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      keyboardNav = true;
      return;
    }
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target;
    const tag = target && target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === " " || e.key === "Spacebar") {
      if (tag === "BUTTON") return; // let buttons handle their own Space
      e.preventDefault();
      setPaused(!state.paused);
    } else if (e.key === "1" || e.key === "2" || e.key === "3") {
      selectInk(Number(e.key) - 1);
    } else if (e.key === "r" || e.key === "R") {
      resetGame();
    }
  });

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => {
      syncLayout(false);
      updateTip(state.hoverCell);
    });
    ro.observe(stage);
  }
  window.addEventListener("resize", () => {
    syncLayout(false);
    updateTip(state.hoverCell);
  });

  // ── Boot ───────────────────────────────────────────────────
  buildPatterns();
  syncLayout(true);
  applyInkUI();
  applySpeedUI();
  setPaused(false, { silent: true });
  lastLeader = leaderOf(computeStats().counts);
  updateUI(performance.now(), {});
  setHint(baseHint(), { revert: false });
  nextTickAt = performance.now() + tickInterval();
  requestAnimationFrame(frame);

  // Small debug handle for tests and the curious console.
  window.borderBloom = {
    state,
    inks: INKS,
    step: () => stepTick(performance.now()),
    plant: (i) => plantTown(i),
    reset: resetGame,
    layout: geom,
    cellIndex: (row, col) => idx(row, col)
  };
})();
