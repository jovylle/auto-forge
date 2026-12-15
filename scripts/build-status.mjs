// scripts/build-status.mjs — regenerate site/status.json from the state on disk.
// buildStatus() is exported so daily.mjs can call it after deploy: a second
// `import()` of this file returns the ESM cache and never re-runs top-level code.
import fs from "node:fs"; import path from "node:path";
import { ROOT, SITE_DIR } from "../config.mjs";

export function buildStatus() {
  const q = JSON.parse(fs.readFileSync(path.join(ROOT,"projects.json"),"utf8"));
  const loop = JSON.parse(fs.readFileSync(path.join(ROOT,"loop.json"),"utf8"));
  let health = null; try { health = JSON.parse(fs.readFileSync(path.join(ROOT,"model-health.json"),"utf8")); } catch {}
  const logs = fs.existsSync(path.join(ROOT,"logs")) ? fs.readdirSync(path.join(ROOT,"logs")).filter(f=>f.endsWith(".log")).slice(-12) : [];

  // One field the watchdog can trust: did today's tick build AND deploy, and did
  // any app actually ship in the last 24h? Derive it from run receipts
  // (site/runs/<day>.json) plus projects.json, read fresh each call.
  const day = new Date().toISOString().slice(0,10);
  const runsDir = path.join(SITE_DIR, "runs");
  let runs = [];
  try { runs = JSON.parse(fs.readFileSync(path.join(runsDir, `${day}.json`), "utf8")).runs || []; } catch {}
  const lastRun = runs[runs.length-1] || null;
  let latest = null;
  try {
    for (const f of fs.readdirSync(runsDir)) {
      if (!/^\d{4}-\d{2}-\d{2}\.json$/.test(f)) continue;
      const m = JSON.parse(fs.readFileSync(path.join(runsDir, f), "utf8"));
      const r = m.runs?.[m.runs.length-1];
      if (r?.at && (!latest || Date.parse(r.at) > Date.parse(latest.at))) latest = r;
    }
  } catch {}
  const lastProject = lastRun ? q.projects.find(p => p.slug === lastRun.slug) : null;
  const shipped24 = q.projects.filter(p => p.status === "done" && p.buildPassed && !p.quarantined &&
    Date.now() - Date.parse(p.updatedAt || 0) < 24*3600*1000).sort((a,b)=>Date.parse(b.updatedAt)-Date.parse(a.updatedAt));
  const today = {
    date: day,
    ranToday: runs.length > 0,
    buildPassed: !!lastRun?.buildPassed,
    deployed: !!(lastRun?.buildPassed && lastProject?.deployed),
    slug: lastRun?.slug || latest?.slug || loop.lastSlug || null,
    lastRun: latest?.at || loop.lastRun || null,
    lastModel: lastRun?.model || null,
    modelsTried: lastRun?.modelsTried || [],
    lastError: lastRun && !lastRun.buildPassed
      ? (lastRun.verify?.reason || (lastRun.attempts||[]).map(a=>a.reason).filter(Boolean).join(" / ") || "build failed")
      : null,
    shippedLast24h: shipped24.length,
    latestShippedAt: shipped24[0]?.updatedAt || null,
  };
  const loopOut = { ...loop };
  if (latest?.at && (!loopOut.lastRun || Date.parse(latest.at) > Date.parse(loopOut.lastRun))) {
    loopOut.lastRun = latest.at;
    loopOut.lastSlug = latest.slug || loopOut.lastSlug;
  }

  const counts = q.projects.filter(p=>!p.quarantined).reduce((a,p)=>{a[p.status]=(a[p.status]||0)+1;return a},{});
  const quarantinedSlugs = q.projects.filter(p=>p.quarantined).map(p=>p.slug);
  if (quarantinedSlugs.length) counts.quarantined = quarantinedSlugs.length;
  const status = {
    total: q.projects.length,
    counts,
    quality: {
      checked: q.projects.filter(p=>p.quality && p.quality.at).length,
      quarantined: quarantinedSlugs,
    },
    projects: q.projects.map(p=>({slug:p.slug,title:p.title,status:p.status,stack:p.stack,stackReason:p.stackReason||null,category:p.category,aesthetic:p.aesthetic||null,theme:p.theme||null,constraints:p.constraints||[],tags:p.tags||[],updatedAt:p.updatedAt,lastError:p.lastError?.slice(0,400)||null,lastModel:p.lastModel||null,deployed:!!p.deployed,quarantined:!!p.quarantined,quarantineReason:p.quarantineReason||null,qualityStatus:p.quality?.status||null})),
    loop: loopOut, health, logs, today,
    worker: "https://auto-forge.uft1.com", pagesOrigin: "https://auto-forge-7dq.pages.dev", af: "https://af.uft1.com", todayUrl: "https://today-af.uft1.com", updatedAt: new Date().toISOString()
  };
  fs.mkdirSync(SITE_DIR,{recursive:true});
  fs.writeFileSync(path.join(SITE_DIR,"status.json"), JSON.stringify(status,null,2));
  console.log("status.json:", status.total, "projects; today:", JSON.stringify(today));
  return status;
}

if (import.meta.url === `file://${process.argv[1]}`) buildStatus();
