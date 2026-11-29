// Spectral Hue Weaver
const bg = document.getElementById('bg');
const main = document.getElementById('main');
const bctx = bg.getContext('2d');
const mctx = main.getContext('2d');

let dpr = Math.min(window.devicePixelRatio || 1, 2);
let W = 0, H = 0;
function resize() {
  W = window.innerWidth; H = window.innerHeight;
  bg.width = W * dpr; bg.height = H * dpr;
  bg.style.width = W + 'px'; bg.style.height = H + 'px';
  bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // main canvas fixed logical size
  const rect = main.getBoundingClientRect();
  const mw = Math.max(320, Math.floor(rect.width));
  const mh = Math.max(200, Math.floor(mw * 0.625));
  main.width = mw * dpr; main.height = mh * dpr;
  main.style.width = mw + 'px'; main.style.height = mh + 'px';
  mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resize();
window.addEventListener('resize', resize);

let scrollY = 0;
function onScroll() { scrollY = window.scrollY || window.pageYOffset || 0; }
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// trails
const trails = [];
const MAX = 400;
let mx = W / 2, my = H / 2;
function pushTrail(x, y) {
  trails.push({ x, y, life: 1, hue: 0 });
  if (trails.length > MAX) trails.shift();
}
window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; pushTrail(mx, my); });
window.addEventListener('touchmove', e => { const t = e.touches[0]; if (t) { mx = t.clientX; my = t.clientY; pushTrail(mx, my); } }, { passive: true });

let t0 = performance.now();
function hueBase() {
  const time = (performance.now() - t0) / 1000;
  const scrollFactor = scrollY * 0.05;
  return (time * 30 + scrollFactor) % 360;
}

// bg ambient field
function drawBg() {
  bctx.clearRect(0, 0, W, H);
  const hb = hueBase();
  const g = bctx.createRadialGradient(W * 0.3, H * 0.4, 0, W * 0.3, H * 0.4, Math.max(W, H) * 0.7);
  g.addColorStop(0, `hsla(${hb},80%,60%,0.55)`);
  g.addColorStop(0.5, `hsla(${(hb + 60) % 360},70%,55%,0.35)`);
  g.addColorStop(1, `hsla(${(hb + 180) % 360},60%,40%,0.15)`);
  bctx.fillStyle = g;
  bctx.fillRect(0, 0, W, H);

  // second field
  const g2 = bctx.createRadialGradient(W * 0.75, H * 0.65, 0, W * 0.75, H * 0.65, Math.max(W, H) * 0.5);
  g2.addColorStop(0, `hsla(${(hb + 120) % 360},75%,65%,0.4)`);
  g2.addColorStop(1, 'transparent');
  bctx.fillStyle = g2;
  bctx.fillRect(0, 0, W, H);

  // scale ring reacting to scroll
  const r = 60 + (scrollY % 200) * 0.5;
  bctx.strokeStyle = `hsla(${(hb + 240) % 360},80%,70%,0.6)`;
  bctx.lineWidth = 3;
  bctx.beginPath();
  bctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
  bctx.stroke();
}

function drawMain() {
  const rect = main.getBoundingClientRect();
  const mw = main.width / dpr;
  const mh = main.height / dpr;
  // fade
  mctx.fillStyle = 'rgba(17,17,17,0.12)';
  mctx.fillRect(0, 0, mw, mh);

  const hb = hueBase();
  // shifting field blobs
  const blobs = [
    { x: mw * 0.3, y: mh * 0.4, r: mw * 0.35, off: 0 },
    { x: mw * 0.7, y: mh * 0.6, r: mw * 0.3, off: 120 },
    { x: mw * 0.5, y: mh * 0.5, r: mw * 0.25, off: 240 },
  ];
  blobs.forEach(b => {
    const g = mctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    const h = (hb + b.off) % 360;
    g.addColorStop(0, `hsla(${h},85%,60%,0.5)`);
    g.addColorStop(1, 'transparent');
    mctx.fillStyle = g;
    mctx.fillRect(0, 0, mw, mh);
  });

  // trails
  trails.forEach((p, i) => {
    p.life *= 0.96;
    const h = (hb + i * 3) % 360;
    mctx.fillStyle = `hsla(${h},90%,60%,${p.life * 0.9})`;
    mctx.beginPath();
    mctx.arc(p.x - rect.left, p.y - rect.top, 3 + p.life * 6, 0, Math.PI * 2);
    mctx.fill();
  });
  // cleanup dead
  for (let i = trails.length - 1; i >= 0; i--) if (trails[i].life < 0.05) trails.splice(i, 1);

  // palette swatches update occasionally
}

function loop() {
  drawBg();
  drawMain();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// swatches
const swatchesEl = document.getElementById('swatches');
function updateSwatches() {
  const hb = hueBase();
  const colors = [0, 45, 90, 135, 180, 225, 270, 315].map(o => `hsl(${(hb + o) % 360},80%,55%)`);
  swatchesEl.innerHTML = colors.map(c => `<div class="swatch" style="background:${c}"></div>`).join('');
}
setInterval(updateSwatches, 200);
updateSwatches();

// export main canvas
document.getElementById('exportBtn').addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = main.toDataURL('image/png');
  a.download = 'spectral-hue-weaver.png';
  a.click();
});

// export palette canvas
document.getElementById('exportPalBtn').addEventListener('click', () => {
  const c = document.createElement('canvas');
  c.width = 800; c.height = 120;
  const ctx = c.getContext('2d');
  const hb = hueBase();
  const n = 8;
  const w = c.width / n;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = `hsl(${(hb + i * 45) % 360},80%,55%)`;
    ctx.fillRect(i * w, 0, w, c.height);
  }
  const a = document.createElement('a');
  a.href = c.toDataURL('image/png');
  a.download = 'spectral-hue-weaver-palette.png';
  a.click();
});

document.getElementById('clearBtn').addEventListener('click', () => {
  trails.length = 0;
  mctx.clearRect(0, 0, main.width / dpr, main.height / dpr);
});
