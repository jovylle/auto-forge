// Void Typist — type to erase a collapsing text void
const canvas = document.getElementById("void");
const ctx = canvas.getContext("2d");
const wpmEl = document.getElementById("wpm");
const statusEl = document.getElementById("status");
const resetBtn = document.getElementById("reset");

const PHRASE = "THE VOID COLLAPSES AS YOU TYPE";
const PALETTE = ["#3dd6c8", "#7af5a0", "#c58bff", "#ff7ab8", "#ffd166", "#e8e8ef"];
let W = 0, H = 0, dpr = 1;
let letters = [], particles = [], blobs = [], ripples = [];
let cursor = 0, keystrokes = 0, startTime = 0, erased = 0;

function resize() {
  const r = canvas.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = Math.max(1, r.width);
  H = Math.max(1, r.height);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  layout();
}

function layout() {
  const chars = PHRASE.split("");
  const cols = W < 500 ? 6 : 10;
  const rows = Math.ceil(chars.length / cols);
  const cellW = (W - 32) / cols;
  const cellH = Math.min(52, (H - 60) / rows);
  const size = Math.max(16, Math.min(cellW * 0.85, cellH * 0.85));
  letters = chars.map((ch, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const x = 16 + cellW * (col + 0.5);
    const y = (H - rows * cellH) / 2 + cellH * (row + 0.5);
    const prev = letters[i];
    return {
      ch, x, y, size, phase: Math.random() * Math.PI * 2,
      alive: prev ? prev.alive : true,
    };
  });
  if (cursor >= letters.length) cursor = 0;
}

function initBlobs() {
  blobs = Array.from({ length: 5 }, (_, i) => ({
    x: Math.random(), y: Math.random(), r: 0.18 + Math.random() * 0.22,
    hue: [170, 150, 280, 320, 45][i], sx: (Math.random() - 0.5) * 0.00008, sy: (Math.random() - 0.5) * 0.00008,
    phase: Math.random() * Math.PI * 2,
  }));
}

function spawnParticles(x, y, n, spread = 1) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = (0.5 + Math.random() * 2.5) * spread;
    particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.6,
      life: 1, decay: 0.006 + Math.random() * 0.012,
      size: 1 + Math.random() * 2.5,
      color: PALETTE[(Math.random() * PALETTE.length) | 0],
    });
  }
}

function eraseNext(key) {
  if (!startTime) startTime = performance.now();
  keystrokes++;
  let target = letters[cursor];
  // skip already-dead letters and spaces
  while (target && (!target.alive || target.ch === " ")) {
    if (target.alive) target.alive = false;
    cursor++;
    target = letters[cursor];
  }
  if (!target) return finish();
  target.alive = false;
  spawnParticles(target.x, target.y, 22);
  cursor++;
  erased++;
  statusEl.textContent = `Erased "${target.ch.toUpperCase()}" · ${key}`;
  updateWpm();
}

function finish() {
  statusEl.textContent = "Void erased. Press Reset to reform it.";
  cursor = letters.length;
}

function updateWpm() {
  const mins = Math.max(1 / 60, (performance.now() - startTime) / 60000);
  const wpm = Math.round((keystrokes / 5) / mins);
  wpmEl.textContent = `${wpm} WPM`;
}

function reset() {
  cursor = 0; keystrokes = 0; startTime = 0; erased = 0;
  particles = [];
  letters.forEach(l => { l.alive = true; });
  spawnParticles(W / 2, H / 2, 40, 1.6);
  ripples.push({ x: W / 2, y: H / 2, r: 4, life: 1, color: "#7af5a0" });
  wpmEl.textContent = "0 WPM";
  statusEl.textContent = "Void reformed";
}

function draw(now) {
  const t = now * 0.001;
  // deep background
  ctx.fillStyle = "#0b0b0f";
  ctx.fillRect(0, 0, W, H);

  // biomorphic drifting gradients
  for (const b of blobs) {
    b.x += b.sx * 16; b.y += b.sy * 16;
    if (b.x < 0.05 || b.x > 0.95) b.sx *= -1;
    if (b.y < 0.05 || b.y > 0.95) b.sy *= -1;
    const cx = b.x * W + Math.sin(t * 0.4 + b.phase) * 24;
    const cy = b.y * H + Math.cos(t * 0.35 + b.phase) * 20;
    const rad = b.r * Math.min(W, H) * (1 + 0.12 * Math.sin(t * 0.8 + b.phase));
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    g.addColorStop(0, `hsla(${b.hue},70%,55%,0.22)`);
    g.addColorStop(0.6, `hsla(${b.hue},70%,40%,0.08)`);
    g.addColorStop(1, "hsla(0,0%,0%,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // central void membrane
  const vx = W / 2 + Math.sin(t * 0.5) * 16;
  const vy = H / 2 + Math.cos(t * 0.43) * 12;
  const vr = Math.min(W, H) * 0.28 * (1 + 0.06 * Math.sin(t * 1.3));
  ctx.beginPath();
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const wob = 1 + 0.08 * Math.sin(a * 3 + t * 1.1) + 0.05 * Math.cos(a * 5 - t * 0.8);
    const px = vx + Math.cos(a) * vr * wob;
    const py = vy + Math.sin(a) * vr * wob;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath();
  const vg = ctx.createRadialGradient(vx, vy, 0, vx, vy, vr);
  vg.addColorStop(0, "rgba(3,3,8,0.95)");
  vg.addColorStop(0.7, "rgba(12,24,32,0.55)");
  vg.addColorStop(1, "rgba(61,214,200,0.18)");
  ctx.fillStyle = vg;
  ctx.fill();
  ctx.strokeStyle = "rgba(122,245,160,0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // kinetic letters
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < letters.length; i++) {
    const l = letters[i];
    if (!l.alive) continue;
    const bob = Math.sin(t * 2 + l.phase + i * 0.4) * 3;
    const tilt = Math.sin(t * 1.6 + l.phase) * 0.06;
    ctx.save();
    ctx.translate(l.x, l.y + bob);
    ctx.rotate(tilt);
    ctx.font = `700 ${l.size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    const isNext = i === cursor;
    ctx.fillStyle = isNext ? "#3dd6c8" : "#e8e8ef";
    ctx.globalAlpha = i < cursor ? 0.25 : 0.95;
    ctx.fillText(l.ch, 0, 0);
    if (isNext) {
      ctx.strokeStyle = "rgba(61,214,200,0.6)";
      ctx.lineWidth = 1;
      ctx.strokeText(l.ch, 0, 0);
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx; p.y += p.vy;
    p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.02;
    p.life -= p.decay;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.5 + p.life * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // ripples
  for (let i = ripples.length - 1; i >= 0; i--) {
    const r = ripples[i];
    r.r += 4; r.life -= 0.018;
    if (r.life <= 0) { ripples.splice(i, 1); continue; }
    ctx.globalAlpha = Math.max(0, r.life) * 0.7;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // periodic WPM refresh
  if (startTime) updateWpm();
  requestAnimationFrame(draw);
}

// interactions
window.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key.length === 1) {
    e.preventDefault();
    eraseNext(e.key);
  } else if (e.key === "Enter") {
    e.preventDefault();
    eraseNext("⏎");
  }
});

let dragging = false;
function pointerPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}
canvas.addEventListener("pointerdown", (e) => {
  dragging = true;
  try { canvas.setPointerCapture(e.pointerId); } catch {}
  const { x, y } = pointerPos(e);
  spawnParticles(x, y, 24, 1.4);
  statusEl.textContent = "Stirring the void";
});
canvas.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const { x, y } = pointerPos(e);
  spawnParticles(x, y, 6, 1);
});
const endDrag = () => { dragging = false; };
canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);

resetBtn.addEventListener("click", reset);

window.addEventListener("resize", resize);
initBlobs();
resize();
reset();
requestAnimationFrame(draw);
