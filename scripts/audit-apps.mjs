#!/usr/bin/env node
// scripts/audit-apps.mjs — retro quality audit of done/deployed apps against
// their live URLs using the same smoke gate as lib/verify.mjs. Read-only unless
// --apply (which records per-slug quality in projects.json; never unlists or
// quarantines anything). Writes reports/quality-YYYY-MM-DD.json.
import fs from "node:fs";
import path from "node:path";
import { ROOT, SITE_DIR, QUEUE_FILE, config } from "../config.mjs";
import { smokeUrl, launchBrowser, serveStatic } from "../lib/verify.mjs";

const APPLY = process.argv.includes("--apply");
const CONCURRENCY = 4;
const HOST = `https://${config.deploy.worker.host}`;
const TODAY = new Date().toISOString().slice(0, 10);

const queue = JSON.parse(fs.readFileSync(QUEUE_FILE, "utf8"));
const targets = queue.projects.filter(p => p.status === "done" && p.deployed);
const browser = await launchBrowser();
if (!browser) { console.error("playwright/chrome unavailable — audit aborted"); process.exit(1); }

let localSrv = null;
const results = new Array(targets.length);
let next = 0;

async function auditOne(p) {
  const live = `${HOST}/p/${p.slug}/`;
  let url = live;
  let source = "live";
  let r = await smokeUrl(url, { browser });
  // live unreachable (network/timeout) → fall back to the local site copy
  if (r && !r.ok && /page failed to load|Timeout/i.test(r.reason || "")) {
    if (!localSrv) localSrv = await serveStatic(SITE_DIR);
    url = `${localSrv.url}/p/${p.slug}/`;
    source = "local";
    r = await smokeUrl(url, { browser });
  }
  return {
    slug: p.slug, title: p.title, url: source === "live" ? live : `local:${p.slug}`,
    source, ok: !!r?.ok, reason: r?.reason || null, warnings: r?.warnings || [], checks: r?.checks || [],
  };
}

async function worker() {
  while (true) {
    const i = next++;
    if (i >= targets.length) return;
    const p = targets[i];
    try {
      results[i] = await auditOne(p);
    } catch (e) {
      results[i] = { slug: p.slug, title: p.title, url: `${HOST}/p/${p.slug}/`, source: "live", ok: false, reason: `audit error: ${String(e.message).slice(0, 200)}`, warnings: [], checks: [] };
    }
    const r = results[i];
    process.stderr.write(`[${i + 1}/${targets.length}] ${p.slug} ${r.ok ? "PASS" : "FAIL"}${r.ok && r.warnings?.length ? " WARN" : ""}${r.reason ? " — " + r.reason : ""}${r.warnings?.length ? " — warns: " + r.warnings.join("; ") : ""}\n`);
  }
}

try {
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
} finally {
  try { await browser.close(); } catch {}
  if (localSrv) localSrv.close();
}

const passed = results.filter(r => r.ok).length;
const failed = results.length - passed;
const report = {
  date: TODAY,
  generatedAt: new Date().toISOString(),
  baseUrl: `${HOST}/p/`,
  concurrency: CONCURRENCY,
  total: results.length,
  passed,
  failed,
  fails: results.filter(r => !r.ok).map(r => ({ slug: r.slug, title: r.title, reason: r.reason, url: r.url, source: r.source })),
  warns: results.filter(r => r.ok && r.warnings?.length).map(r => ({ slug: r.slug, title: r.title, reasons: r.warnings, url: r.url, source: r.source })),
  results,
};
fs.mkdirSync(path.join(ROOT, "reports"), { recursive: true });
const reportFile = path.join(ROOT, "reports", `quality-${TODAY}.json`);
fs.writeFileSync(reportFile, JSON.stringify(report, null, 2));

if (APPLY) {
  for (const r of results) {
    const p = queue.projects.find(x => x.slug === r.slug);
    if (!p) continue;
    p.quality = { status: r.ok ? "ok" : "failed", checks: r.checks, at: report.generatedAt, source: r.source, ...(r.warnings?.length ? { warnings: r.warnings } : {}) };
  }
  fs.writeFileSync(QUEUE_FILE + ".tmp", JSON.stringify(queue, null, 2));
  fs.renameSync(QUEUE_FILE + ".tmp", QUEUE_FILE);
}

console.log(JSON.stringify({ report: reportFile, apply: APPLY, total: results.length, passed, failed, failedCount: failed, warns: report.warns, fails: report.fails }, null, 2));
