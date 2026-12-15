#!/usr/bin/env node
// scripts/watchdog.mjs — pure-Node self-healer + alert-only checker (no LLM).
// Auto-repairs idempotent local state, alerts on anything else via the Telegram
// notify script, dedupes alerts in loop.json.notifyHash, silent when green.
// Usage: node scripts/watchdog.mjs [--dry-run]
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { ROOT, SITE_DIR, PROJECTS_DIR, LOOP_FILE, QUEUE_FILE, HEALTH_FILE, LOGS_DIR, config } from "../config.mjs";
import { buildStatus } from "./build-status.mjs";
import { isDemoted } from "../lib/health.mjs";
import { cfToken } from "../lib/cf-token.mjs";

const DRY = process.argv.includes("--dry-run");
const NOW = new Date();
const ISO = NOW.toISOString();
const TODAY = ISO.slice(0, 10);
const GALLERY = `https://${config.deploy.worker.host}`;
const NOTIFY = path.join(process.env.HOME || "", ".hermes/scripts/auto-forge-notify.sh");

const repairs = [];   // { what, slug? }
const issues = [];    // alert-only findings

function readJson(file, fallback = null) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
}
function mtime(file) {
  try { return fs.statSync(file).mtimeMs; } catch { return 0; }
}
function repair(what, slug) {
  repairs.push({ what, slug });
}

// ——— state ———
const q = readJson(QUEUE_FILE, { projects: [] });
const loop = readJson(LOOP_FILE, { enabled: true });
let health = readJson(HEALTH_FILE, {}) || {};
const before = { qMtime: mtime(QUEUE_FILE) };
q.projects = q.projects || [];
let qDirty = false;

function tickLockLive() {
  try {
    const lock = readJson(path.join(LOGS_DIR, ".tick.lock"));
    if (!lock?.pid) return false;
    process.kill(lock.pid, 0);
    return true;
  } catch { return false; }
}

// ——— 1. orphaned "building" rows (older than 30 min, no live tick lock) ———
const lockLive = tickLockLive();
for (const p of q.projects) {
  if (p.status !== "building" || lockLive) continue;
  const ageMs = Date.now() - Date.parse(p.updatedAt || 0);
  if (ageMs > 30 * 60 * 1000) {
    const patch = {
      status: "needs-iteration",
      lastError: "orphaned by killed tick; reset by watchdog",
      lastRepair: { at: ISO, action: "reset orphaned building" },
      updatedAt: ISO,
    };
    Object.assign(p, patch);
    qDirty = true;
    repair(`reset orphaned building ${p.slug} → needs-iteration`, p.slug);
  }
}

// ——— 2. done project missing receipt.json / run manifest → reconstruct ———
const runsDir = path.join(SITE_DIR, "runs");
const manifestSlugs = new Set();
for (const f of fs.existsSync(runsDir) ? fs.readdirSync(runsDir) : []) {
  if (!/^\d{4}-\d{2}-\d{2}\.json$/.test(f)) continue;
  const m = readJson(path.join(runsDir, f), {});
  for (const r of m.runs || []) if (r.slug) manifestSlugs.add(r.slug);
}
for (const p of q.projects) {
  if (p.status !== "done") continue;
  const dir = path.join(PROJECTS_DIR, p.slug);
  const receiptFile = path.join(dir, "receipt.json");
  const factoryReceipt = path.join(dir, ".factory", "receipt.json");
  const receipt = {
    slug: p.slug, title: p.title, stack: p.stack, stackReason: p.stackReason || null,
    aesthetic: p.aesthetic || null, theme: p.theme || null, constraints: p.constraints || [],
    model: p.lastModel || null, modelVia: "reconstructed", attempts: [],
    verifyLine: null, workerResult: null, buildPassed: true,
    verify: { ok: true, reconstructed: true },
    elapsedMs: 0, at: p.updatedAt || ISO, reconstructed: true,
  };
  let changed = false;
  if (!fs.existsSync(receiptFile) || !fs.existsSync(factoryReceipt)) {
    repair(`reconstruct receipt.json for done project ${p.slug}`, p.slug);
    if (!DRY) {
      fs.mkdirSync(path.join(dir, ".factory"), { recursive: true });
      if (!fs.existsSync(receiptFile)) fs.writeFileSync(receiptFile, JSON.stringify(receipt, null, 2));
      if (!fs.existsSync(factoryReceipt)) fs.writeFileSync(factoryReceipt, JSON.stringify(receipt, null, 2));
    }
    changed = true;
  }
  if (!manifestSlugs.has(p.slug)) {
    const day = String(p.updatedAt || ISO).slice(0, 10);
    const mf = path.join(runsDir, `${day}.json`);
    repair(`reconstruct run manifest entry for ${p.slug} in ${day}.json`, p.slug);
    if (!DRY) {
      const m = readJson(mf, { date: day, runs: [] });
      m.runs = m.runs || [];
      if (!m.runs.some(r => r.slug === p.slug)) {
        m.runs.push({
          slug: p.slug, title: p.title, stack: p.stack, aesthetic: p.aesthetic || null,
          model: p.lastModel || null, modelVia: "reconstructed", modelsTried: p.lastModel ? [p.lastModel] : [],
          attempts: [], buildPassed: true, verify: { ok: true, reconstructed: true },
          elapsedMs: 0, at: p.updatedAt || ISO, reconstructed: true,
        });
        m.updatedAt = ISO;
        fs.mkdirSync(runsDir, { recursive: true });
        fs.writeFileSync(mf, JSON.stringify(m, null, 2));
      }
    }
    changed = true;
  }
  if (changed) {
    p.lastRepair = { at: ISO, action: "reconstructed receipt/manifest" };
    qDirty = true;
  }
}

// ——— 3. loop.json behind newest run receipt ———
let newestRun = null;
for (const f of fs.existsSync(runsDir) ? fs.readdirSync(runsDir) : []) {
  if (!/^\d{4}-\d{2}-\d{2}\.json$/.test(f)) continue;
  const m = readJson(path.join(runsDir, f), {});
  for (const r of m.runs || []) {
    if (r.at && (!newestRun || Date.parse(r.at) > Date.parse(newestRun.at))) newestRun = r;
  }
}
let loopDirty = false;
if (newestRun && (!loop.lastRun || Date.parse(newestRun.at) > Date.parse(loop.lastRun))) {
  repair(`loop.json lastRun behind receipts → ${newestRun.at} (${newestRun.slug})`);
  if (!DRY) {
    loop.lastRun = newestRun.at;
    if (newestRun.slug) loop.lastSlug = newestRun.slug;
    loopDirty = true;
  }
}

// ——— 4. model-health: delisted / policy-rejected entries stay demoted ———
const policy = /trains on request data|Model unavailable|Free usage limit reached/i;
const configured = new Set([config.models.idea, config.models.ideaFallback, config.models.repairModel, config.models.smart, ...(config.models.buildChain || [])].filter(Boolean));
for (const [model, h] of Object.entries(health)) {
  if (!h) continue;
  const bad = policy.test(h.lastError || "") || !configured.has(model);
  if (!bad || isDemoted(model, health)) continue;
  repair(`keep ${model} demoted (${h.lastError ? "policy/delisted" : "delisted id"})`);
  if (!DRY) {
    h.failStreak = Math.max(h.failStreak || 0, config.models.breakerFails);
    h.lastFail = ISO;
  }
}
if (!DRY && Object.keys(health).length && repairs.some(r => r.what.startsWith("keep "))) {
  fs.writeFileSync(HEALTH_FILE, JSON.stringify(health, null, 2));
}

// ——— 5. gallery drift (site/index.html or web/data.js older than projects.json) ———
const runsMtime = fs.existsSync(runsDir)
  ? Math.max(...fs.readdirSync(runsDir).filter(f => f.endsWith(".json")).map(f => mtime(path.join(runsDir, f))))
  : 0;
const statusFile = path.join(SITE_DIR, "status.json");
const statusMtime = mtime(statusFile);
const effectiveQMtime = qDirty ? Date.now() : before.qMtime;
let needGallery = false;
const indexMtime = mtime(path.join(SITE_DIR, "index.html"));
const dataMtime = mtime(path.join(ROOT, "web", "data.js"));
if (!indexMtime || indexMtime < effectiveQMtime || !dataMtime || dataMtime < effectiveQMtime) {
  repair("gallery drift: rebuild gallery + status");
  needGallery = true;
}

// ——— 6. quarantined/broken project whose URL 404s → rebuild gallery ———
const quarantined = q.projects.filter(p => p.quarantined);
if (!DRY) for (const p of quarantined) {
  let missing = !fs.existsSync(path.join(SITE_DIR, "p", p.slug, "index.html"));
  if (!missing) {
    try {
      const r = await fetch(`${GALLERY}/p/${p.slug}/`, { method: "GET", signal: AbortSignal.timeout(8000) });
      missing = r.status === 404;
    } catch {}
  }
  if (missing) { repair(`quarantined ${p.slug} URL 404 → rebuild gallery`); needGallery = true; }
}

// ——— 7. stale site/status.json (missing or older than projects.json / run receipts) ———
const needStatus = qDirty || needGallery || !statusMtime || statusMtime < Math.max(before.qMtime, runsMtime);
if (needStatus) repair("stale site/status.json → buildStatus() + deployWorker()");

// persist projects.json bookkeeping BEFORE rebuilds so the rebuilt status/gallery
// are never older than projects.json (no rebuild-every-run loop).
if (!DRY && qDirty) {
  q.lastRepair = { at: ISO, actions: repairs.map(r => r.what) };
  fs.writeFileSync(QUEUE_FILE + ".tmp", JSON.stringify(q, null, 2));
  fs.renameSync(QUEUE_FILE + ".tmp", QUEUE_FILE);
}

let needDeploy = false;
if (!DRY) {
  if (needGallery) {
    try { await import("./build-gallery.mjs"); } catch (e) { issues.push(`gallery rebuild failed: ${e.message}`); }
    needDeploy = true;
  }
  if (needStatus) {
    try { buildStatus(); needDeploy = true; } catch (e) { issues.push(`status rebuild failed: ${e.message}`); }
  }
  if (repairs.length) {
    try {
      fs.mkdirSync(LOGS_DIR, { recursive: true });
      fs.appendFileSync(path.join(LOGS_DIR, "watchdog.log"),
        repairs.map(r => `${ISO} repair ${r.what}${r.slug ? ` [${r.slug}]` : ""}`).join("\n") + "\n");
    } catch (e) { issues.push(`watchdog.log write failed: ${e.message}`); }
  }
  if (needDeploy) {
    try {
      const { deployWorker } = await import("../deploy/cloudflare.mjs");
      const r = await deployWorker();
      if (!r?.ok) issues.push("deployWorker failed after watchdog repair");
    } catch (e) { issues.push(`deployWorker error: ${String(e.message).slice(0, 200)}`); }
  }
}

// ——— alert-only checks (read fresh state after repairs) ———
const st = readJson(statusFile, {});
const today = st?.today || {};
const todayRuns = readJson(path.join(runsDir, `${TODAY}.json`), { runs: [] }).runs || [];
const todayRun = todayRuns[todayRuns.length - 1] || null;

if (st?.state && st.state !== "ok") issues.push(`status.state=${st.state}`);
if (today.date !== TODAY || !today.ranToday) {
  issues.push(`today's tick did not run (today.date=${today.date || "missing"})`);
} else if (!today.buildPassed) {
  const attempts = todayRun?.attempts || [];
  const providerOnly = attempts.length > 0 && attempts.every(a => a.providerError);
  if (!providerOnly) issues.push(`today's tick failed: ${today.lastError || todayRun?.verify?.reason || "unknown error"}`);
} else {
  if (!today.deployed) issues.push(`today built ${today.slug || "?"} but deploy is missing/failed`);
  if ((today.shippedLast24h || 0) < 1) {
    const newestDone = q.projects.filter(p => p.status === "done" && p.buildPassed)
      .map(p => Date.parse(p.updatedAt || 0)).sort((a, b) => b - a)[0] || 0;
    if (Date.now() - newestDone > 48 * 3600 * 1000) issues.push("two consecutive days with no new done project");
  }
}

const recentNeedsHuman = q.projects.filter(p => p.status === "needs-human" && Date.now() - Date.parse(p.updatedAt || 0) < 24 * 3600 * 1000);
for (const p of recentNeedsHuman) issues.push(`parked needs-human: ${p.slug} (${(p.lastError || "").slice(0, 120)})`);

const candidates = [...new Set(config.models.buildChain || [])];
if (!candidates.length || candidates.every(m => isDemoted(m, health))) {
  issues.push("zero live model candidates — every chain model is demoted");
}

const qCount = q.projects.filter(p => p.quarantined).length;
if (loop.quarantineDay?.date === TODAY && qCount - loop.quarantineDay.count > 2) {
  issues.push(`quarantine count grew by ${qCount - loop.quarantineDay.count} today (now ${qCount})`);
}
if (!loop.quarantineDay || loop.quarantineDay.date !== TODAY) {
  if (!DRY) { loop.quarantineDay = { date: TODAY, count: qCount }; loopDirty = true; }
}

// secrets / permissions (never print secret values)
if (!fs.existsSync(NOTIFY)) issues.push(`missing notify script: ${NOTIFY}`);
try { fs.accessSync(LOGS_DIR, fs.constants.W_OK); } catch { issues.push(`logs dir not writable: ${LOGS_DIR}`); }
try { fs.accessSync(ROOT, fs.constants.W_OK); } catch { issues.push(`repo root not writable: ${ROOT}`); }
if (!cfToken()) issues.push("missing CLOUDFLARE_API_TOKEN / wrangler credentials");

// ——— dedupe + notify ———
const state = issues.length ? (/did not run|failed|missing\/failed|zero live|missing CLOUDFLARE/.test(issues.join(" ")) ? "failed" : "alert") : "ok";
const hash = issues.length ? crypto.createHash("sha256").update([...issues].sort().join("|")).digest("hex").slice(0, 16) : "";
const lastHash = loop.notifyHash || "";
let notified = "none";

function sendTelegram(text) {
  if (DRY) { notified = "dry-run"; return; }
  const r = spawnSync("bash", [NOTIFY, text.slice(0, 3500)], { timeout: 30000, stdio: "ignore" });
  notified = r.status === 0 ? "sent" : `notify exit ${r.status}`;
}

function payloadText(issuesList) {
  const slug = today.slug || todayRun?.slug || loop.lastSlug || "-";
  const model = today.lastModel || todayRun?.model || "-";
  const err = (today.lastError || todayRun?.verify?.reason || (todayRun?.attempts || []).map(a => a.reason).filter(Boolean).join(" / ") || "none");
  return [
    `auto-forge watchdog — ${state}`,
    `date: ${TODAY}`,
    `slug: ${slug}`,
    `model: ${model}`,
    `lastError: ${String(err).slice(0, 200)}`,
    `log: ${path.join(LOGS_DIR, `${slug}.log`)}`,
    `gallery: ${GALLERY}`,
    ...issuesList.map(i => `- ${i}`),
  ].join("\n");
}

if (issues.length) {
  if (hash !== lastHash) {
    sendTelegram(payloadText(issues));
    if (!DRY) { loop.notifyHash = hash; loopDirty = true; }
  } else {
    notified = "deduped";
  }
} else if (lastHash) {
  // recovery ping once
  sendTelegram([
    "auto-forge watchdog — recovered/ok",
    `date: ${TODAY}`,
    `slug: ${today.slug || "-"}`,
    `model: ${today.lastModel || "-"}`,
    `gallery: ${GALLERY}`,
  ].join("\n"));
  if (!DRY) { delete loop.notifyHash; loopDirty = true; }
}

if (loopDirty && !DRY) fs.writeFileSync(LOOP_FILE, JSON.stringify(loop, null, 2));

// ——— output ———
if (DRY) {
  console.log(JSON.stringify({ dryRun: true, date: TODAY, state, repairs, issues, notifyHash: lastHash ? (hash === lastHash ? "deduped" : "would-alert") : "none", green: !issues.length }, null, 2));
} else {
  for (const r of repairs) console.log(`${ISO} repair: ${r.what}`);
  if (issues.length) {
    console.log(`${ISO} WATCHDOG ${state.toUpperCase()} (notify ${notified}):`);
    for (const i of issues) console.log(`  - ${i}`);
  }
  // silent when green and nothing repaired
}
