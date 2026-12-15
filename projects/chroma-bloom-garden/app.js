const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d', { alpha: false });

const MAX_BLOOMS = 320;
const STORAGE_KEY = 'chroma-bloom-garden:v1';

const palettes = [
  { name: 'Vapor Dawn', hues: [300, 320, 345, 15, 45], sat: 88 },
  { name: 'Neon Lagoon', hues: [175, 195, 220, 260, 300], sat: 84 },
  { name: 'Sunset Grid', hues: [325, 350, 18, 42, 68], sat: 90 },
  { name: 'Mint Chrome', hues: [145, 165, 190, 215, 285], sat: 80 }
];

let dpr = Math.min(window.devicePixelRatio || 1, 2);
let W = 0;
let H = 0;
let blooms = [];
let cam = { x: 0, y: 0, z: 1 };
let paletteIndex = 0;
let hueShift = 0;
let driftMode = false;
let muted = false;
let autoTimer = 0;
let camVx = 0;
let camVy = 0;

const pointers = new Map();
let downState = null;
let pinchBase = null;

let audioCtx = null;
let masterGain = null;

const toastEl = document.getElementById('toast');
const countEl = document.getElementById('count');
const paletteNameEl = document.getElementById('paletteName');
const swatchesEl = document.getElementById('swatches');
const driftBtn = document.getElementById('driftBtn');
const soundBtn = document.getElementById('soundBtn');

function round(value, places = 2) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

function ensureAudio() {
  if (audioCtx) return;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.07;
    masterGain.connect(audioCtx.destination);
  } catch (error) {
    audioCtx = null;
  }
}

function playBloomSound(hue, yNorm) {
  if (muted || !audioCtx) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const now = audioCtx.currentTime;
  const base = 220 + (hue / 360) * 320 + (1 - yNorm) * 90;
  const notes = [base, base * 1.5, base * 2];
  notes.forEach((frequency, index) => {
    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    oscillator.type = index === 0 ? 'sine' : index === 1 ? 'triangle' : 'sine';
    oscillator.frequency.setValueAtTime(frequency, now + index * 0.035);
    gain.gain.setValueAtTime(0.0001, now + index * 0.035);
    gain.gain.exponentialRampToValueAtTime(0.18 - index * 0.045, now + index * 0.035 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.035 + 0.32);
    oscillator.connect(gain);
    gain.connect(masterGain);
    oscillator.start(now + index * 0.035);
    oscillator.stop(now + index * 0.035 + 0.38);
  });
}

function paletteNow() {
  const palette = palettes[paletteIndex];
  const time = performance.now() / 1000;
  const speed = driftMode ? 14 : 7;
  const shift = (time * speed + hueShift) % 360;
  return {
    name: palette.name,
    hues: palette.hues.map((hue) => (hue + shift) % 360),
    sat: palette.sat
  };
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toastEl.classList.remove('show'), 1900);
}

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  W = Math.max(1, Math.floor(rect.width));
  H = Math.max(1, Math.floor(rect.height));
  canvas.width = Math.floor(W * dpr);
  canvas.height = Math.floor(H * dpr);
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function toWorld(screenX, screenY) {
  return {
    x: (screenX - W / 2) / cam.z + cam.x,
    y: (screenY - H / 2) / cam.z + cam.y
  };
}

function plantBloom(x, y, options = {}) {
  const ghost = Boolean(options.ghost);
  const palette = paletteNow();
  const hue = palette.hues[Math.floor(Math.random() * palette.hues.length)];
  const bloom = {
    x,
    y,
    hue,
    sat: clamp(palette.sat + (Math.random() * 10 - 5), 55, 98),
    light: 60 + Math.random() * 14,
    size: (ghost ? 24 : 42) + Math.random() * (ghost ? 28 : 46),
    born: performance.now(),
    maxLife: ghost ? 3.5 + Math.random() * 2.5 : 6.5 + Math.random() * 5.5,
    petals: 6 + Math.floor(Math.random() * 4),
    rot: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.7,
    vx: (Math.random() - 0.5) * (ghost ? 6 : 12),
    vy: (Math.random() - 0.5) * (ghost ? 6 : 12),
    drift: Math.random() * Math.PI * 2
  };

  blooms.push(bloom);
  if (blooms.length > MAX_BLOOMS) {
    blooms.splice(0, blooms.length - MAX_BLOOMS);
  }

  if (!ghost) {
    ensureAudio();
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    playBloomSound(hue, clamp(y / Math.max(1, H * 2), 0, 1));
  }
}

function zoomAt(screenX, screenY, factor) {
  const before = toWorld(screenX, screenY);
  cam.z = clamp(cam.z * factor, 0.35, 3.2);
  const after = toWorld(screenX, screenY);
  cam.x += before.x - after.x;
  cam.y += before.y - after.y;
}

function updateHud() {
  countEl.textContent = `${blooms.length} bloom${blooms.length === 1 ? '' : 's'}`;
  const palette = paletteNow();
  paletteNameEl.textContent = palette.name;
  driftBtn.setAttribute('aria-pressed', String(driftMode));
  soundBtn.setAttribute('aria-pressed', String(!muted));
  soundBtn.textContent = muted ? 'Muted' : 'Sound';

  if (swatchesEl.childElementCount !== palette.hues.length) {
    swatchesEl.innerHTML = palette.hues.map((hue) => `<span style="color:hsl(${hue},90%,62%);background:hsl(${hue},90%,62%)"></span>`).join('');
  } else {
    [...swatchesEl.children].forEach((swatch, index) => {
      const color = `hsl(${palette.hues[index]}, 90%, 62%)`;
      swatch.style.color = color;
      swatch.style.background = color;
    });
  }
}

function update(dt, now) {
  if (driftMode) {
    autoTimer -= dt;
    if (autoTimer <= 0) {
      autoTimer = 1.35 + Math.random() * 0.9;
      const center = toWorld(W / 2 + (Math.random() - 0.5) * W * 0.55, H / 2 + (Math.random() - 0.5) * H * 0.55);
      plantBloom(center.x, center.y, { ghost: true });
    }

    camVx += (Math.sin(now / 2300) * 10 - camVx) * dt * 0.8;
    camVy += (Math.cos(now / 3100) * 8 - camVy) * dt * 0.8;
    cam.x += camVx * dt * 0.04;
    cam.y += camVy * dt * 0.04;
  } else {
    camVx *= 0.92;
    camVy *= 0.92;
  }

  for (const bloom of blooms) {
    const age = (now - bloom.born) / 1000 / bloom.maxLife;
    const lifeForce = 1 - age;
    bloom.drift += dt * 0.8;
    bloom.vx += Math.sin(bloom.drift) * 2.2 * dt;
    bloom.vy += Math.cos(bloom.drift * 1.3) * 2.2 * dt;
    bloom.vx *= 0.985;
    bloom.vy *= 0.985;
    bloom.x += bloom.vx * dt;
    bloom.y += bloom.vy * dt;
    bloom.rot += bloom.spin * (0.4 + lifeForce * 0.8) * dt;
  }

  blooms = blooms.filter((bloom) => (performance.now() - bloom.born) / 1000 < bloom.maxLife);

  hueShift += dt * (driftMode ? 4.5 : 1.8);
  updateHud();
}

function drawBackground(now) {
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, '#0b0520');
  gradient.addColorStop(0.42, '#1a0b3a');
  gradient.addColorStop(1, '#05010f');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  const sunX = W / 2;
  const sunY = H * 0.34;
  const sun = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, Math.min(W, H) * 0.42);
  sun.addColorStop(0, 'rgba(255, 79, 216, 0.42)');
  sun.addColorStop(0.35, 'rgba(139, 92, 255, 0.24)');
  sun.addColorStop(1, 'rgba(93, 242, 255, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, W, H);

  const gridSize = clamp(58 * cam.z, 24, 150);
  const originX = (-cam.x * cam.z + W / 2) % gridSize;
  const originY = (-cam.y * cam.z + H / 2) % gridSize;

  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(93, 242, 255, 0.13)';
  for (let x = originX - gridSize; x < W + gridSize; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = originY - gridSize; y < H + gridSize; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(244, 241, 255, 0.55)';
  for (let i = 0; i < 70; i++) {
    const sx = (i * 97.3 + cam.x * 0.15) % W;
    const sy = (i * 53.7 + cam.y * 0.1) % (H * 0.45);
    const twinkle = 0.35 + Math.sin(now / 700 + i) * 0.25;
    ctx.globalAlpha = twinkle;
    ctx.fillRect(sx, sy, 1.5, 1.5);
  }
  ctx.globalAlpha = 1;
}

function drawBloom(bloom, now) {
  const age = Math.max(0, (now - bloom.born) / 1000 / bloom.maxLife);
  if (age >= 1) return;
  const grow = age < 0.16 ? easeOut(age / 0.16) : 1;
  const fade = age < 0.22 ? 1 : Math.pow(1 - (age - 0.22) / 0.78, 1.35);
  const alpha = clamp(fade, 0, 1);
  const sx = (bloom.x - cam.x) * cam.z + W / 2;
  const sy = (bloom.y - cam.y) * cam.z + H / 2;
  const radius = bloom.size * grow * cam.z;

  if (sx + radius < -80 || sx - radius > W + 80 || sy + radius < -80 || sy - radius > H + 80) {
    return;
  }

  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(bloom.rot);
  ctx.globalCompositeOperation = 'lighter';

  const petalColor = `hsla(${bloom.hue}, ${bloom.sat}%, ${bloom.light}%, ${0.5 * alpha})`;
  for (let i = 0; i < bloom.petals; i++) {
    const angle = (i / bloom.petals) * Math.PI * 2;
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(radius * 0.52, 0, radius * 0.48, radius * 0.16, 0, 0, Math.PI * 2);
    ctx.fillStyle = petalColor;
    ctx.fill();
    ctx.restore();
  }

  const core = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 0.5);
  core.addColorStop(0, `hsla(${bloom.hue}, 100%, 90%, ${0.95 * alpha})`);
  core.addColorStop(0.38, `hsla(${(bloom.hue + 42) % 360}, 92%, 66%, ${0.55 * alpha})`);
  core.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.5, 0, Math.PI * 2);
  ctx.fill();

  const glow = ctx.createRadialGradient(0, 0, radius * 0.15, 0, 0, radius * 1.75);
  glow.addColorStop(0, `hsla(${bloom.hue}, 95%, 72%, ${0.22 * alpha})`);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.75, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function draw(now) {
  drawBackground(now);
  const ordered = [...blooms].sort((a, b) => a.size - b.size);
  for (const bloom of ordered) drawBloom(bloom, now);

  ctx.globalCompositeOperation = 'source-over';
  const vignette = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.72);
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(4, 2, 12, 0.72)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;
  update(dt, now);
  draw(now);
  requestAnimationFrame(frame);
}

function encodeGarden(value) {
  return btoa(unescape(encodeURIComponent(value)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function decodeGarden(value) {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice(0, (4 - (value.length % 4)) % 4);
  return decodeURIComponent(escape(atob(padded)));
}

function serializeGarden() {
  return {
    v: 1,
    cam: { x: round(cam.x), y: round(cam.y), z: round(cam.z, 3) },
    paletteIndex,
    hueShift: round(hueShift, 2),
    driftMode,
    blooms: blooms.map((bloom) => ({
      x: round(bloom.x),
      y: round(bloom.y),
      h: Math.round(bloom.hue),
      s: Math.round(bloom.sat),
      l: Math.round(bloom.light),
      sz: round(bloom.size, 1),
      p: bloom.petals,
      rem: round(Math.max(0.8, bloom.maxLife - (performance.now() - bloom.born) / 1000), 2),
      r: round(bloom.rot, 3),
      vx: round(bloom.vx, 3),
      vy: round(bloom.vy, 3)
    })).slice(-240)
  };
}

function loadGarden(state, source = 'garden') {
  if (!state || state.v !== 1) {
    showToast('That garden could not be opened');
    return false;
  }

  blooms = [];
  cam.x = Number.isFinite(state.cam?.x) ? state.cam.x : 0;
  cam.y = Number.isFinite(state.cam?.y) ? state.cam.y : 0;
  cam.z = clamp(Number.isFinite(state.cam?.z) ? state.cam.z : 1, 0.35, 3.2);
  paletteIndex = clamp(Math.floor(state.paletteIndex || 0), 0, palettes.length - 1);
  hueShift = Number.isFinite(state.hueShift) ? state.hueShift : 0;
  driftMode = Boolean(state.driftMode);
  autoTimer = 0;

  const now = performance.now();
  for (const item of state.blooms || []) {
    blooms.push({
      x: Number(item.x) || 0,
      y: Number(item.y) || 0,
      hue: clamp(Number(item.h) || 300, 0, 360),
      sat: clamp(Number(item.s) || 84, 40, 100),
      light: clamp(Number(item.l) || 64, 40, 90),
      size: clamp(Number(item.sz) || 48, 12, 180),
      born: now,
      maxLife: clamp(Number(item.rem) || 6, 0.8, 20),
      petals: clamp(Math.floor(Number(item.p) || 7), 4, 12),
      rot: Number(item.r) || 0,
      spin: (Math.random() - 0.5) * 0.7,
      vx: Number(item.vx) || 0,
      vy: Number(item.vy) || 0,
      drift: Math.random() * Math.PI * 2
    });
  }

  if (blooms.length > MAX_BLOOMS) {
    blooms = blooms.slice(-MAX_BLOOMS);
  }

  showToast(source === 'saved' ? `Loaded saved garden: ${blooms.length} blooms` : `Opened shared garden: ${blooms.length} blooms`);
  updateHud();
  return true;
}

function saveGarden() {
  const json = JSON.stringify(serializeGarden());
  try {
    localStorage.setItem(STORAGE_KEY, json);
    showToast('Garden saved on this device');
  } catch (error) {
    showToast('Could not save garden');
  }
  location.hash = `garden=${encodeGarden(json)}`;
}

async function shareGarden() {
  const json = JSON.stringify(serializeGarden());
  const base = location.href.split('#')[0];
  const link = `${base}#garden=${encodeGarden(json)}`;

  try {
    await navigator.clipboard.writeText(link);
    showToast('Share link copied');
  } catch (error) {
    window.prompt('Copy your garden link:', link);
  }
  location.hash = `garden=${encodeGarden(json)}`;
}

function clearGarden() {
  blooms = [];
  showToast('Garden cleared');
}

function toggleDrift() {
  driftMode = !driftMode;
  autoTimer = 0;
  showToast(driftMode ? 'Drift mode on' : 'Drift mode off');
}

function cyclePalette() {
  paletteIndex = (paletteIndex + 1) % palettes.length;
  hueShift += 48;
  showToast(palettes[paletteIndex].name);
}

function toggleMute() {
  muted = !muted;
  showToast(muted ? 'Sound muted' : 'Sound on');
}

function initFromUrlOrStorage() {
  const match = location.hash.match(/garden=([^&]+)/);
  if (match) {
    try {
      loadGarden(JSON.parse(decodeGarden(match[1])), 'shared');
      return;
    } catch (error) {
      showToast('Shared link was not readable');
    }
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) loadGarden(JSON.parse(saved), 'saved');
  } catch (error) {
    // Ignore malformed local data.
  }
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

canvas.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 && event.pointerType !== 'touch') return;
  ensureAudio();
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();

  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (pointers.size === 1) {
    downState = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: false
    };
  } else {
    if (downState) downState.moved = true;
    const [first, second] = [...pointers.values()];
    pinchBase = {
      distance: distance(first, second),
      zoom: cam.z
    };
  }
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener('pointermove', (event) => {
  if (!pointers.has(event.pointerId)) return;
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

  if (pointers.size === 2 && pinchBase) {
    const [first, second] = [...pointers.values()];
    const nextDistance = distance(first, second);
    if (pinchBase.distance > 0) {
      zoomAt((first.x + second.x) / 2, (first.y + second.y) / 2, nextDistance / pinchBase.distance);
      pinchBase.distance = nextDistance;
      pinchBase.zoom = cam.z;
    }
    if (downState) downState.moved = true;
    return;
  }

  if (downState && downState.id === event.pointerId) {
    const moveDistance = Math.hypot(event.clientX - downState.x, event.clientY - downState.y);
    if (moveDistance > 8) downState.moved = true;
    if (downState.moved) {
      cam.x -= (event.movementX || 0) / cam.z;
      cam.y -= (event.movementY || 0) / cam.z;
    }
  }
});

function endPointer(event) {
  if (!pointers.has(event.pointerId)) return;
  const wasDown = downState && downState.id === event.pointerId && !downState.moved;
  const downX = downState ? downState.x : event.clientX;
  const downY = downState ? downState.y : event.clientY;

  pointers.delete(event.pointerId);
  if (downState && downState.id === event.pointerId) {
    downState = null;
  }

  if (pointers.size < 2) pinchBase = null;

  if (wasDown && pointers.size === 0) {
    const world = toWorld(downX, downY);
    plantBloom(world.x, world.y);
  }
}

canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);

canvas.addEventListener('wheel', (event) => {
  event.preventDefault();
  zoomAt(event.clientX, event.clientY, event.deltaY > 0 ? 0.9 : 1.1);
}, { passive: false });

document.getElementById('driftBtn').addEventListener('click', toggleDrift);
document.getElementById('paletteBtn').addEventListener('click', cyclePalette);
document.getElementById('saveBtn').addEventListener('click', saveGarden);
document.getElementById('loadBtn').addEventListener('click', () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      showToast('No saved garden yet');
      return;
    }
    loadGarden(JSON.parse(saved), 'saved');
  } catch (error) {
    showToast('Saved garden was not readable');
  }
});
document.getElementById('shareBtn').addEventListener('click', shareGarden);
document.getElementById('clearBtn').addEventListener('click', clearGarden);
document.getElementById('soundBtn').addEventListener('click', toggleMute);

window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);

resize();
initFromUrlOrStorage();
requestAnimationFrame(frame);
