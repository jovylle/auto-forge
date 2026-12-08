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

// A built app can pass "index.html exists" and still be a blank page or throw
// on load. Render it in the system Chrome (playwright is installed globally;
// its bundled browsers are not, so channel:chrome uses the real install) and
// fail on uncaught errors / console errors / a blank body. Best-effort: when
// playwright or Chrome is missing, return null and keep the static verdict.
async function renderCheck(dir) {
  let chromium;
  try {
    const root = execFileSync("npm", ["root", "-g"], { encoding: "utf8", timeout: 10000 }).trim();
    chromium = createRequire(import.meta.url)(path.join(root, "playwright")).chromium;
  } catch { return null; }
  const server = http.createServer((req, res) => {
    try {
      const rel = decodeURIComponent((req.url || "/").split("?")[0]).replace(/^\/+/, "") || "index.html";
      const file = path.join(dir, rel.endsWith("/") ? rel + "index.html" : rel);
      if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end("not found"); return; }
      res.writeHead(200, { "content-type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream" });
      res.end(fs.readFileSync(file));
    } catch { res.writeHead(500); res.end(); }
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;
  let browser;
  try { browser = await chromium.launch({ headless: true, channel: "chrome", timeout: 20000 }); }
  catch { server.close(); return null; }
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(String(e).slice(0, 200)));
    page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/i.test(m.text())) errors.push(m.text().slice(0, 200)); });
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "load", timeout: 15000 });
    await new Promise(r => setTimeout(r, 1200));
    const info = await page.evaluate(() => ({
      text: (document.body?.innerText || "").trim().length,
      canvas: !!document.querySelector("canvas"),
      svg: !!document.querySelector("svg"),
    }));
    if (errors.length) return { ok: false, reason: "console errors", log: errors.slice(0, 3).join(" | ") };
    if (info.text < 20 && !info.canvas && !info.svg) return { ok: false, reason: "blank page", log: JSON.stringify(info) };
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: "page failed to load", log: String(e).slice(0, 300) };
  } finally {
    try { await browser.close(); } catch {}
    server.close();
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

async function checkPage(dir) {
  const missing = brokenRefs(dir);
  if (missing.length) return { ok: false, reason: `broken refs: ${missing.slice(0, 3).join(", ")}` };
  const r = await renderCheck(dir);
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
  return checkPage(dist);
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
  return checkPage(dir);
}

export async function verify(dir, stack) {
  if (stack === "html") return verifyHtml(dir);
  // stack-mismatch guard: workers sometimes build a complete dependency-free
  // plain html/css/js app under a vite label (no package.json). Judge what's
  // there, not the label: without a package.json, html checks apply.
  if (!fs.existsSync(path.join(dir, "package.json"))) return verifyHtml(dir);
  return verifyVite(dir);
}
