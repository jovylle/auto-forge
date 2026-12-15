// lib/verify.mjs — smoke checks (vite: npm build + preview; html: static + real browser)
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { run } from "./run.mjs";

const MIME = { ".html":"text/html", ".css":"text/css", ".js":"text/javascript", ".mjs":"text/javascript",
  ".json":"application/json", ".svg":"image/svg+xml", ".png":"image/png", ".jpg":"image/jpeg",
  ".jpeg":"image/jpeg", ".webp":"image/webp", ".ico":"image/x-icon", ".woff":"font/woff", ".woff2":"font/woff2" };

// Screenshot + interaction gate. Conservative: favicon/asset 404 console noise
// and audio autoplay warnings are not treated as failures.
const ALLOW_ERROR = [
  /Failed to load resource/i,
  /favicon\.ico/i,
  /autoplay/i,
  /play\(\) failed because the user didn't interact/i,
  /AudioContext was not allowed to start/i,
  /NotAllowedError/i,
];
const allowedError = (s) => ALLOW_ERROR.some(re => re.test(s || ""));
const VIEWPORTS = [
  { width: 375, height: 812 },
  { width: 1280, height: 800 },
];

// playwright is installed globally; its bundled browsers are not, so
// channel:chrome uses the real install. Best-effort: returns null when
// playwright or Chrome is missing so callers keep the static verdict.
export function loadChromium() {
  try {
    const root = execFileSync("npm", ["root", "-g"], { encoding: "utf8", timeout: 10000 }).trim();
    return createRequire(import.meta.url)(path.join(root, "playwright")).chromium;
  } catch { return null; }
}
export async function launchBrowser() {
  const chromium = loadChromium();
  if (!chromium) return null;
  try { return await chromium.launch({ headless: true, channel: "chrome", timeout: 20000 }); }
  catch { return null; }
}

export async function serveStatic(rootDir) {
  const base = path.resolve(rootDir);
  const server = http.createServer((req, res) => {
    try {
      const rel = decodeURIComponent((req.url || "/").split("?")[0]).replace(/^\/+/, "") || "index.html";
      let file = path.resolve(base, rel);
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
      if (!file.startsWith(base) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end("not found"); return; }
      res.writeHead(200, { "content-type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream" });
      res.end(fs.readFileSync(file));
    } catch { res.writeHead(500); res.end(); }
  });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  const port = server.address().port;
  return { url: `http://127.0.0.1:${port}`, port, close: () => server.close() };
}

// Run the quality gate against any URL (local or live). Shared by verify()
// and scripts/audit-apps.mjs so both apply exactly the same checks.
export async function smokeUrl(url, { screenshot = null, browser = null } = {}) {
  const own = !browser;
  const b = browser || await launchBrowser();
  if (!b) return null;
  const stages = [];
  const warnings = [];
  let failReason = null;
  let shotSaved = null;
  try {
    for (const vp of VIEWPORTS) {
      const label = `${vp.width}px`;
      const stage = { width: vp.width, height: vp.height, errors: [], nonBlank: false, interactive: 0, action: null, changed: false };
      stages.push(stage);
      const context = await b.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
      try {
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", e => {
          const s = String(e?.message || e).slice(0, 200);
          if (!allowedError(s)) errors.push(`pageerror: ${s}`);
        });
        page.on("console", m => {
          if (m.type() !== "error") return;
          const t = m.text().slice(0, 200);
          if (!allowedError(t)) errors.push(`console: ${t}`);
        });
        const resp = await page.goto(url, { waitUntil: "load", timeout: 20000 });
        const status = resp?.status() ?? 200;
        if (status >= 400) { stage.errors = errors.slice(0, 3); failReason ||= `${label}: HTTP ${status}`; continue; }
        await page.waitForTimeout(1000);
        stage.errors = errors.slice(0, 5);
        if (errors.length) { failReason ||= `${label}: console/page errors: ${errors.slice(0, 3).join(" | ")}`; continue; }
        const info = await page.evaluate(() => {
          const visible = (el) => {
            const r = el.getBoundingClientRect();
            if (r.width <= 0 || r.height <= 0) return false;
            const s = getComputedStyle(el);
            return s.display !== "none" && s.visibility !== "hidden";
          };
          const textLen = (document.body?.innerText || "").trim().length;
          const canvases = [...document.querySelectorAll("canvas")].filter(visible);
          const svgs = [...document.querySelectorAll("svg")].filter(visible);
          const controls = [...document.querySelectorAll('button, canvas, input, select, textarea, [role="button"]')].filter(visible);
          window.__afMut = 0;
          try {
            new MutationObserver(ms => { window.__afMut += ms.length; })
              .observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
          } catch {}
          // Pixel signature per canvas: catches blank canvases and no-op interactions
          // without depending on toDataURL on tainted/WebGL canvases.
          const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i += 7) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; };
          const sample = (list) => list.map((c) => {
            if (!c || !c.isConnected) return null;
            const r = c.getBoundingClientRect();
            const out = { area: Math.max(0, r.width * r.height), readable: false, nonTransparent: 0, colors: 0, hash: 0, blank: null };
            if (c.width <= 0 || c.height <= 0) return out;
            let g = null;
            try { g = c.getContext("2d"); } catch {}
            if (!g) { try { out.hash = hashStr(c.toDataURL()); } catch {} return out; }
            try {
              const w = c.width, h = c.height, total = w * h;
              const d = g.getImageData(0, 0, w, h).data;
              const step = Math.max(1, Math.floor(total / 4000000)); // full scan up to 4M pixels
              let nt = 0, hash = 2166136261;
              const colors = new Set();
              for (let p = 0; p < total; p += step) {
                const i = p * 4;
                const a = d[i + 3];
                if (a !== 0) nt++;
                const key = ((d[i] << 24) | (d[i + 1] << 16) | (d[i + 2] << 8) | a) >>> 0;
                if (colors.size < 4096) colors.add(key);
                hash = Math.imul(hash ^ key, 16777619) >>> 0;
              }
              out.readable = true;
              out.nonTransparent = nt;
              out.colors = colors.size;
              out.hash = hash;
              out.blank = nt === 0 ? "transparent" : (colors.size <= 1 ? "single-colour" : null);
            } catch { try { out.hash = hashStr(c.toDataURL()); } catch {} }
            return out;
          });
          window.__afCanvases = canvases;
          window.__afSample = () => sample(window.__afCanvases);
          const stats = window.__afSample();
          // main content canvas: an interactive, on-screen, actively-sized canvas
          // covering >= 25% of the viewport. Decorative overlays (pointer-events:none),
          // lazy offscreen canvases and small widgets are not judged as main content.
          const dpr = window.devicePixelRatio || 1;
          const minArea = 0.25 * innerWidth * innerHeight;
          let mainIdx = -1, best = 0;
          stats.forEach((s, i) => {
            const c = canvases[i];
            if (!s || !s.readable || s.area < minArea) return;
            const r = c.getBoundingClientRect();
            if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return;
            if (getComputedStyle(c).pointerEvents === "none") return;
            if (Math.abs(c.width - r.width * dpr) > 2 || Math.abs(c.height - r.height * dpr) > 2) return;
            if (s.area > best) { best = s.area; mainIdx = i; }
          });
          return { textLen, canvasCount: canvases.length, svgCount: svgs.length, controls: controls.length, mainIdx, stats };
        });
        stage.textLen = info.textLen;
        stage.canvas = info.canvasCount;
        stage.interactive = info.controls;
        stage.nonBlank = info.textLen >= 10 || info.canvasCount > 0 || info.svgCount > 0;
        if (!stage.nonBlank) { failReason ||= `${label}: blank page`; continue; }
        if (!info.controls) { failReason ||= `${label}: no visible interactive element`; continue; }
        const sampleNow = () => page.evaluate(() => (window.__afSample ? window.__afSample() : []));
        const stateNow = () => page.evaluate(() => ({ canvases: window.__afSample ? window.__afSample() : [], mut: window.__afMut || 0 }));
        const sig = (s) => (s ? `${s.hash}:${s.nonTransparent}:${s.colors}` : "");
        const before = info.stats;
        const snapshots = [before];
        const canvasChangedIn = (st) => st.some((s, i) => s && before[i] && sig(s) !== sig(before[i]));
        let last = { canvases: before, mut: 0 };
        const take = async () => { try { last = await stateNow(); snapshots.push(last.canvases); } catch {} return last; };
        const changedNow = () => last.mut > 0 || canvasChangedIn(last.canvases);

        // deterministic actions: click primary control first, then key + drag + fallbacks
        const target = await page.evaluate(() => {
          const visible = (el) => {
            const r = el.getBoundingClientRect();
            if (r.width <= 0 || r.height <= 0) return false;
            const s = getComputedStyle(el);
            return s.display !== "none" && s.visibility !== "hidden";
          };
          const hit = (el) => {
            el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
            const r = el.getBoundingClientRect();
            const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return !!t && (t === el || el.contains(t));
          };
          const els = [...document.querySelectorAll('button, [role="button"], input, select, textarea, canvas')].filter(visible);
          const ctrls = els.filter(e => e.matches('button, [role="button"], input, select, textarea') && !e.disabled);
          const pick = ctrls.find(hit) || els.filter(e => e.matches("canvas")).find(hit) || ctrls[0] || els.find(e => e.matches("canvas")) || els[0];
          if (!pick) return null;
          window.__afFirstPick = pick;
          pick.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
          const r = pick.getBoundingClientRect();
          return { tag: pick.tagName.toLowerCase(), x: r.left + r.width / 2, y: r.top + r.height / 2 };
        });
        const action = { clicked: null, key: null, dragged: false, tried: [] };
        try {
          if (target) { await page.mouse.click(target.x, target.y); action.clicked = target.tag; }
        } catch {}
        await take();
        try { await page.keyboard.press("ArrowRight"); action.key = "ArrowRight"; } catch {}
        await take();
        if (info.canvasCount > 0) {
          try {
            const box = await page.evaluate((mainIdx) => {
              const pick = (mainIdx >= 0 && window.__afCanvases && window.__afCanvases[mainIdx]) || [...document.querySelectorAll("canvas")]
                .filter(c => { const r = c.getBoundingClientRect(); return r.width > 10 && r.height > 10; })
                .sort((a, b) => { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return rb.width * rb.height - ra.width * ra.height; })[0];
              if (!pick) return null;
              const r = pick.getBoundingClientRect();
              return { x: r.left + r.width / 2, y: r.top + r.height / 2, dx: Math.min(80, r.width / 4) };
            }, info.mainIdx);
            if (box) {
              await page.mouse.move(box.x, box.y);
              await page.mouse.down();
              await page.mouse.move(box.x + box.dx, box.y + 8, { steps: 6 });
              await page.mouse.up();
              action.dragged = true;
            }
          } catch {}
          await take();
        }

        // Fallbacks before calling a page dead: native drag-and-drop, form
        // fields, other buttons, then a content-area click/drag. Many working
        // apps put the real control after a share/export button, or respond to
        // typing/keyboard instead of the first click.
        if (!changedNow()) {
          try {
            const dnd = await page.evaluate(() => {
              const vis = (el) => { const r = el.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return false; const s = getComputedStyle(el); return s.display !== "none" && s.visibility !== "hidden"; };
              const ds = [...document.querySelectorAll('[draggable="true"]')].filter(vis);
              if (ds.length < 2) return false;
              const dt = new DataTransfer();
              const fire = (el, type) => el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: dt }));
              fire(ds[0], "dragstart"); fire(ds[1], "dragenter"); fire(ds[1], "dragover"); fire(ds[1], "drop"); fire(ds[0], "dragend");
              return true;
            }).catch(() => false);
            if (dnd) { action.tried.push("drag-drop"); await take(); }
          } catch {}
        }
        if (!changedNow()) {
          try {
            const filled = await page.evaluate(() => {
              const vis = (el) => { const r = el.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return false; const s = getComputedStyle(el); return s.display !== "none" && s.visibility !== "hidden"; };
              const skip = ["checkbox", "radio", "range", "file", "color", "date", "time", "datetime-local", "month", "week"];
              const done = [];
              for (const el of [...document.querySelectorAll("input, textarea")].filter(el => vis(el) && !el.disabled && !el.readOnly && !skip.includes((el.type || "").toLowerCase())).slice(0, 2)) {
                el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
                el.focus();
                const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
                Object.getOwnPropertyDescriptor(proto, "value").set.call(el, "7");
                el.dispatchEvent(new Event("input", { bubbles: true }));
                el.dispatchEvent(new Event("change", { bubbles: true }));
                done.push(el.tagName.toLowerCase());
              }
              for (const sel of [...document.querySelectorAll("select")].filter(el => vis(el) && !el.disabled && el.options.length > 1).slice(0, 1)) {
                sel.selectedIndex = (sel.selectedIndex + 1) % sel.options.length;
                sel.dispatchEvent(new Event("input", { bubbles: true }));
                sel.dispatchEvent(new Event("change", { bubbles: true }));
                done.push("select");
              }
              return done;
            }).catch(() => []);
            if (filled.length) { action.tried.push("fill:" + filled.join("+")); await take(); }
          } catch {}
        }
        for (let round = 0; round < 4 && !changedNow(); round++) {
          try {
            const btn = await page.evaluate(() => {
              const vis = (el) => { const r = el.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return false; const s = getComputedStyle(el); return s.display !== "none" && s.visibility !== "hidden"; };
              const gone = window.__afTriedBtns || (window.__afTriedBtns = [window.__afFirstPick]);
              const list = [...document.querySelectorAll('button, [role="button"]')].filter(e => vis(e) && !e.disabled && !gone.includes(e));
              const ordered = [...list.filter(e => e.tagName === "BUTTON"), ...list.filter(e => e.tagName !== "BUTTON")];
              let el = null;
              for (const cand of ordered) {
                cand.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
                const r = cand.getBoundingClientRect();
                const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
                if (t && (t === cand || cand.contains(t))) { el = cand; break; }
              }
              if (!el) return null;
              gone.push(el);
              el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
              const r = el.getBoundingClientRect();
              return { tag: el.tagName.toLowerCase(), x: r.left + r.width / 2, y: r.top + r.height / 2, label: (el.innerText || el.id || "").trim().slice(0, 24) };
            }).catch(() => null);
            if (!btn) break;
            await page.mouse.click(btn.x, btn.y);
            action.tried.push("btn:" + (btn.label || btn.tag));
            await take();
          } catch { break; }
        }
        if (!changedNow()) {
          try {
            const pt = await page.evaluate(() => {
              const vis = (el) => { const r = el.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return false; const s = getComputedStyle(el); return s.display !== "none" && s.visibility !== "hidden"; };
              const main = [...document.querySelectorAll("main, [role=main]")].filter(vis)[0];
              if (main) { const r = main.getBoundingClientRect(); return { x: Math.min(innerWidth - 20, Math.max(20, r.left + r.width / 2)), y: Math.min(innerHeight - 20, Math.max(20, r.top + Math.min(r.height / 2, innerHeight / 2))) }; }
              return { x: innerWidth / 2, y: Math.min(innerHeight - 20, innerHeight * 0.55) };
            }).catch(() => null);
            if (pt) {
              await page.mouse.click(pt.x, pt.y);
              action.tried.push("content-click");
              await take();
              await page.mouse.move(pt.x, pt.y);
              await page.mouse.down();
              await page.mouse.move(pt.x + 36, pt.y + 12, { steps: 5 });
              await page.mouse.up();
              action.tried.push("content-drag");
              await take();
            }
          } catch {}
        }
        stage.action = action;
        await page.waitForTimeout(1000);
        stage.errors = errors.slice(0, 5);
        if (errors.length) { failReason ||= `${label}: errors after interaction: ${errors.slice(0, 3).join(" | ")}`; continue; }
        let finalStats = [];
        try { finalStats = await sampleNow(); } catch {}
        snapshots.push(finalStats);
        const domMut = await page.evaluate(() => window.__afMut || 0);
        const mainIdx = info.mainIdx;
        const mainBefore = mainIdx >= 0 ? before[mainIdx] : null;
        const mainSeq = snapshots.map(st => (st && st[mainIdx]) || null).filter(Boolean);
        const mainAfter = mainSeq[mainSeq.length - 1] || null;
        const canvasChanged = mainIdx >= 0 && mainSeq.some(s => sig(s) !== sig(mainBefore));
        const anyCanvasChanged = snapshots.some(st => canvasChangedIn(st));
        stage.changed = anyCanvasChanged || domMut > 0;
        if (mainBefore && mainBefore.readable) {
          stage.canvasCheck = {
            blankBefore: mainBefore.blank, blankAfter: mainAfter?.blank ?? null,
            colorsAfter: mainAfter?.colors ?? null, changed: canvasChanged, domChanged: domMut > 0,
          };
        }
        if (mainIdx >= 0 && mainAfter && mainAfter.readable && mainAfter.blank) {
          failReason ||= `${label}: canvas blank after interaction (${mainAfter.blank === "transparent" ? "all transparent" : "single colour"})`;
          continue;
        }
        if (!stage.changed) {
          failReason ||= `${label}: no visible change after interactions (DOM + canvas)`;
          continue;
        }
        if (mainBefore && mainBefore.readable && mainIdx >= 0 && !canvasChanged) {
          const w = `${label}: canvas unchanged after click+key+drag (DOM changed only)`;
          stage.warnings = [...(stage.warnings || []), w];
          warnings.push(w);
        }
        if (screenshot && vp.width === 1280) {
          fs.mkdirSync(path.dirname(screenshot), { recursive: true });
          await page.screenshot({ path: screenshot });
          shotSaved = screenshot;
        }
      } catch (e) {
        stage.errors.push(String(e).slice(0, 200));
        failReason ||= `${label}: page failed to load: ${String(e).slice(0, 200)}`;
      } finally {
        try { await context.close(); } catch {}
      }
      if (failReason) break;
    }
  } finally {
    if (own) { try { await b.close(); } catch {} }
  }
  const at = new Date().toISOString();
  const ok = !failReason;
  return {
    ok, reason: failReason || undefined,
    ...(warnings.length ? { warnings } : {}),
    quality: { status: ok ? "ok" : "failed", checks: stages, at, ...(warnings.length ? { warnings } : {}), ...(shotSaved ? { screenshot: shotSaved } : {}) },
    checks: stages,
    screenshot: shotSaved,
    at,
  };
}

async function renderCheck(serveDir, projectDir) {
  const srv = await serveStatic(serveDir);
  try {
    const r = await smokeUrl(srv.url, { screenshot: path.join(projectDir, ".factory", "smoke.png") });
    if (!r) return null; // playwright/chrome missing: keep static verdict
    return {
      ok: r.ok,
      ...(r.reason ? { reason: r.reason, log: JSON.stringify(r.checks).slice(0, 800) } : {}),
      quality: r.quality,
    };
  } finally {
    try { srv.close(); } catch {}
  }
}

// local refs must resolve (catches a renamed/missing style.css or app.js)
function brokenRefs(dir) {
  let html;
  try { html = fs.readFileSync(path.join(dir, "index.html"), "utf8"); } catch { return []; }
  const missing = [];
  for (const m of html.matchAll(/(?:src|href)="(?!https?:|\/\/|data:|#|mailto:)([^"]+)"/g)) {
    const rel = m[1].split("?")[0];
    if (!rel || rel.endsWith("/")) continue;
    if (!fs.existsSync(path.join(dir, rel))) missing.push(rel);
  }
  return missing;
}

async function checkPage(serveDir, projectDir) {
  const missing = brokenRefs(serveDir);
  if (missing.length) return { ok: false, reason: `broken refs: ${missing.slice(0, 3).join(", ")}` };
  const r = await renderCheck(serveDir, projectDir);
  return r || { ok: true };
}

export async function verifyVite(dir) {
  // self-heal: workers sometimes delete node_modules in end-of-build cleanup
  if (!fs.existsSync(path.join(dir, "node_modules")) && fs.existsSync(path.join(dir, "package.json"))) {
    await run("npm", ["install", "--no-audit", "--no-fund"], { cwd: dir });
  }
  const r = await run("npm", ["run", "build"], { cwd: dir });
  if (r.code !== 0) return { ok: false, reason: "build failed", log: (r.out+r.err).slice(-3000) };
  const dist = path.join(dir, "dist");
  if (!fs.existsSync(path.join(dist, "index.html"))) return { ok: false, reason: "dist/index.html missing" };
  return checkPage(dist, dir);
}

export async function verifyHtml(dir) {
  const idx = path.join(dir, "index.html");
  if (!fs.existsSync(idx)) return { ok: false, reason: "index.html missing" };
  const html = fs.readFileSync(idx,"utf8");
  if (html.length < 80) return { ok: false, reason: "index.html too small" };
  // scaffold passes the checks above trivially — reject untouched scaffolds
  const jsPath = path.join(dir, "app.js");
  const js = fs.existsSync(jsPath) ? fs.readFileSync(jsPath,"utf8") : "";
  if (html.includes("replace with your idea") || js.includes("auto-forge html scaffold")) {
    return { ok: false, reason: "scaffold untouched — worker wrote no app code" };
  }
  return checkPage(dir, dir);
}

export async function verify(dir, stack) {
  if (stack === "html") return verifyHtml(dir);
  // stack-mismatch guard: workers sometimes build a complete dependency-free
  // plain html/css/js app under a vite label (no package.json). Judge what's
  // there, not the label: without a package.json, html checks apply.
  if (!fs.existsSync(path.join(dir, "package.json"))) return verifyHtml(dir);
  return verifyVite(dir);
}
