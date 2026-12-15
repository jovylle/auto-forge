#!/usr/bin/env node
// scripts/repair-app.mjs — one bounded repair attempt for a broken project with
// config.models.repairModel, given the exact verifier reason. Re-runs the smoke
// gate; on pass rebuilds gallery/status and redeploys the Worker, on failure
// quarantines the app (projects.json quarantined:true + quarantineReason) so the
// gallery rebuild can hide it and inject the "known broken" banner.
// usage: node scripts/repair-app.mjs <slug> [--reason "<reason>"] [--timeout-ms 1500000] [--no-deploy]
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { ROOT, PROJECTS_DIR, LOGS_DIR, OPENCODE_BIN, config } from "../config.mjs";
import { readQueue, writeQueue, run } from "../lib/run.mjs";
import { verify } from "../lib/verify.mjs";
import { recordHealth, isProviderFailure } from "../lib/health.mjs";

const args = process.argv.slice(2);
const slug = args[0];
const flag = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const REASON = flag("--reason") || "";
const TIMEOUT_MS = Number(flag("--timeout-ms")) || 25 * 60 * 1000;
const NO_DEPLOY = args.includes("--no-deploy");
if (!slug) { console.error("usage: node scripts/repair-app.mjs <slug> [--reason ...]"); process.exit(2); }
const log = (...a) => console.log(new Date().toISOString(), ...a);

const q = readQueue();
const project = q.projects.find(p => p.slug === slug);
if (!project) { console.error(`unknown slug: ${slug}`); process.exit(2); }
const dir = path.join(PROJECTS_DIR, slug);
const stack = project.stack || "html";
const model = config.models.repairModel || config.models.buildChain[0];

function patchProject(patch) {
  const q2 = readQueue();
  const p = q2.projects.find(x => x.slug === slug);
  if (!p) throw new Error(`unknown slug ${slug}`);
  Object.assign(p, patch);
  writeQueue(q2);
}

function repairOpencodeConfig() {
  // same self-heal as daily.mjs: v2-migrated global config breaks standalone runs
  const home = process.env.HOME || "";
  if (!home) return;
  for (const base of ["opencode.json", "opencode.jsonc"]) {
    const f = `${home}/.config/opencode/${base}`;
    let text;
    try { text = fs.readFileSync(f, "utf8"); } catch { continue; }
    if (!/"permissions"\s*:\s*\[/.test(text)) continue;
    const spans = [];
    const keyRe = /"permissions"\s*:\s*\[/g;
    let m, broken = false;
    while ((m = keyRe.exec(text))) {
      let depth = 0, i = m.index + m[0].length - 1;
      for (; i < text.length; i++) {
        const c = text[i];
        if (c === "[") depth++;
        else if (c === "]") { depth--; if (depth === 0) break; }
        else if (c === '"') { i++; while (i < text.length) { if (text[i] === "\\") i += 2; else if (text[i] === '"') break; else i++; } }
      }
      if (depth !== 0) { broken = true; break; }
      spans.push([m.index, i + 1]);
    }
    if (broken || !spans.length) { log(`opencode config: ${base} V2 array unparseable — leaving for human`); continue; }
    let out = text;
    spans.sort((a, b) => b[0] - a[0]);
    for (const [s, e] of spans) out = out.slice(0, s) + out.slice(e);
    out = out.replace(/,\s*,/g, ",").replace(/\{\s*,/g, "{").replace(/,\s*\}/g, "}");
    if (!/"permission"\s*:/.test(out)) out = out.replace(/\{/, '{\n  "permission": { "edit": "ask", "bash": "ask", "webfetch": "allow" },');
    try {
      fs.copyFileSync(f, `${f}.repairstrip.bak-${new Date().toISOString().slice(0, 10)}`);
      fs.writeFileSync(f, out);
      log(`opencode config: stripped V2 permissions from ${base} (backup kept)`);
    } catch (e) { log(`opencode config: repair write failed for ${base}`, e.message); }
  }
}

const ROOT_STRAY_FILES = ["index.html", "app.js", "style.css"];
function snapshotRoot() {
  const snap = { readme: null, strays: [] };
  try { snap.readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8"); } catch {}
  for (const f of ROOT_STRAY_FILES) if (fs.existsSync(path.join(ROOT, f))) snap.strays.push(f);
  return snap;
}
function reclaimRootFiles(snap) {
  try {
    const cur = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
    if (snap.readme !== null && cur !== snap.readme) {
      const dest = path.join(dir, "README.md");
      if (!fs.existsSync(dest)) fs.writeFileSync(dest, cur);
      fs.writeFileSync(path.join(ROOT, "README.md"), snap.readme);
      log("root-guard: restored repo README.md");
    }
  } catch {}
  for (const f of ROOT_STRAY_FILES) {
    const rp = path.join(ROOT, f);
    if (!fs.existsSync(rp) || snap.strays.includes(f)) continue;
    try {
      const dest = path.join(dir, f);
      if (!fs.existsSync(dest)) fs.renameSync(rp, dest);
      else fs.rmSync(rp);
      log(`root-guard: reclaimed stray root ${f}`);
    } catch {}
  }
}

function buildPrompt() {
  let spec = "";
  try { spec = fs.readFileSync(path.join(dir, "SPEC.md"), "utf8").slice(0, 2500); } catch {}
  const constraints = (project.constraints || []).length ? project.constraints.map(c => `- ${c}`).join("\n") : "(none)";
  const stackLine = stack === "vite"
    ? "Vite + React + TypeScript + Tailwind (keep base './' in vite.config.ts; run `npm run build` once at the end)"
    : "plain HTML/CSS/JS (index.html, style.css, app.js — no bundler, no npm)";
  return `You are repairing an EXISTING web app in the CURRENT directory. Do NOT rewrite it from scratch and do NOT touch files outside this directory (never ../ or the repo root).

## Project
Name: ${project.title}
Category: ${project.category} | Stack: ${stackLine} | Aesthetic: ${project.aesthetic || "any"}
Description: ${project.description || ""}
Features:
${(project.features || []).map(f => `- ${f}`).join("\n")}

## Constraints
${constraints}

## SPEC (reference)
${spec}

## Verifier failure (exact)
${REASON || "the automated smoke gate failed"}

The gate opens the built page at 375px and 1280px in headless Chrome and checks: zero console/page errors, visible content and at least one visible control, clicks the first visible control, presses a key, drags the main canvas/content, and requires visible DOM/canvas change plus a non-blank (more than one colour) main canvas after interaction.

## Task
Fix ONLY what is broken so the app matches its spec and passes the gate. Keep the existing files, structure and working features — minimal diff. Do not add dependencies. ${stack === "vite" ? "Run `npm run build` once at the end." : "No build step."}

## Final step (MANDATORY)
Write .factory/result.json: {"status":"pass","summary":"...","buildPassed":true}
Then as the VERY LAST line of your response emit exactly: VERIFY: {"build":"pass"}
`;
}

function spawnWorker(prompt, model) {
  log(`repair worker ${slug} model=${model} timeout=${Math.round(TIMEOUT_MS / 1000)}s`);
  const flags = ["run", prompt, "--standalone", "--auto", "--agent", "build", "--format", "json", "--model", model];
  const start = Date.now();
  return new Promise((resolve) => {
    const p = spawn(OPENCODE_BIN, flags, { cwd: dir, env: { ...process.env, PATH: `${process.env.HOME}/.opencode/bin:${process.env.PATH}` }, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    const to = setTimeout(() => { try { p.kill("SIGKILL"); } catch {} }, TIMEOUT_MS);
    p.stdout.on("data", d => out += d);
    p.stderr.on("data", d => err += d);
    p.on("close", code => { clearTimeout(to); resolve({ code, out, err, elapsedMs: Date.now() - start }); });
    p.on("error", e => { clearTimeout(to); resolve({ code: 127, out: "", err: String(e), elapsedMs: Date.now() - start }); });
  });
}

async function rebuildAndDeploy() {
  const g = await run("node", ["scripts/build-gallery.mjs"], { cwd: ROOT });
  if (g.code !== 0) log("gallery rebuild failed:", (g.err || g.out).slice(-300));
  const s = await run("node", ["scripts/build-status.mjs"], { cwd: ROOT });
  if (s.code !== 0) log("status rebuild failed:", (s.err || s.out).slice(-300));
  let deployed = false;
  if (!NO_DEPLOY) {
    try {
      const { deployWorker } = await import("../deploy/cloudflare.mjs");
      const d = await deployWorker();
      deployed = !!d?.ok;
    } catch (e) { log("deploy failed:", e.message); }
  }
  return deployed;
}

// ——— prepare + one repair attempt ———
repairOpencodeConfig();
if (stack === "vite") {
  try { const rootCfg = JSON.parse(fs.readFileSync(path.join(ROOT, "opencode.json"), "utf8")); fs.writeFileSync(path.join(dir, "opencode.json"), JSON.stringify(rootCfg, null, 2)); } catch {}
  if (!fs.existsSync(path.join(dir, "node_modules")) && fs.existsSync(path.join(dir, "package.json"))) {
    log("installing node_modules for vite app");
    const r = await run("npm", ["install", "--no-audit", "--no-fund"], { cwd: dir });
    if (r.code !== 0) log("npm install failed:", (r.err || r.out).slice(-300));
  }
}
const rootSnap = snapshotRoot();
const res = await spawnWorker(buildPrompt(), model);
reclaimRootFiles(rootSnap);
fs.mkdirSync(LOGS_DIR, { recursive: true });
fs.appendFileSync(path.join(LOGS_DIR, `${slug}.repair.log`),
  `\n\n=== REPAIR ${new Date().toISOString()} ${model} reason=${JSON.stringify(REASON)} ===\nSTDOUT:\n${res.out}\n\nSTDERR:\n${res.err}\n`);

const providerFailed = isProviderFailure(res.out + " " + res.err);
recordHealth(model, res.code === 0 && !providerFailed, providerFailed ? (res.out + " " + res.err).slice(0, 300) : (res.err || res.out).slice(0, 300));

// ——— re-run the smoke gate ———
const v = providerFailed ? { ok: false, reason: "provider error" } : await verify(dir, stack);
const at = new Date().toISOString();

if (v.ok) {
  patchProject({
    quarantined: false, quarantineReason: null, lastError: null, buildPassed: true,
    quality: { status: "ok", checks: v.quality?.checks || [], at, source: "repair", model, ...(v.quality?.warnings ? { warnings: v.quality.warnings } : {}) },
    lastRepair: { at, action: "repair passed smoke gate", reason: REASON || null },
  });
  log(`PASS ${slug} — repaired, redeploying`);
  const deployed = await rebuildAndDeploy();
  if (deployed) patchProject({ deployed: true });
  console.log(JSON.stringify({ slug, result: "fixed", ok: true, reason: null, model, elapsedMs: res.elapsedMs, deployed, warnings: v.quality?.warnings || [] }));
  process.exit(0);
} else {
  const reason = v.reason || (providerFailed ? "provider error" : "smoke gate failed");
  patchProject({
    quarantined: true, quarantineReason: reason,
    quality: { status: "failed", checks: v.quality?.checks || [], at, source: "repair", model, reason },
    lastRepair: { at, action: "repair failed → quarantined", reason: REASON || null },
  });
  log(`FAIL ${slug} — quarantined: ${reason}`);
  const deployed = await rebuildAndDeploy();
  console.log(JSON.stringify({ slug, result: "quarantined", ok: false, reason, model, elapsedMs: res.elapsedMs, deployed }));
  process.exit(1);
}
