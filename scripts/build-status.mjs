import fs from "node:fs"; import path from "node:path";
import { ROOT, SITE_DIR } from "../config.mjs";
const q = JSON.parse(fs.readFileSync(path.join(ROOT,"projects.json"),"utf8"));
const loop = JSON.parse(fs.readFileSync(path.join(ROOT,"loop.json"),"utf8"));
let health = null; try { health = JSON.parse(fs.readFileSync(path.join(ROOT,"model-health.json"),"utf8")); } catch {}
const logs = fs.existsSync(path.join(ROOT,"logs")) ? fs.readdirSync(path.join(ROOT,"logs")).filter(f=>f.endsWith(".log")).slice(-12) : [];

// One field the watchdog can trust: did today's tick build AND deploy, and did
// any app actually ship in the last 24h? (lastRun alone was true on failed ticks.)
const day = new Date().toISOString().slice(0,10);
let run = null;
try { run = JSON.parse(fs.readFileSync(path.join(SITE_DIR,"runs",`${day}.json`),"utf8")); } catch {}
const lastRun = run?.runs?.[run.runs.length-1] || null;
const lastProject = lastRun ? q.projects.find(p => p.slug === lastRun.slug) : null;
const shipped24 = q.projects.filter(p => p.status === "done" && p.buildPassed &&
  Date.now() - Date.parse(p.updatedAt || 0) < 24*3600*1000).sort((a,b)=>Date.parse(b.updatedAt)-Date.parse(a.updatedAt));
const today = {
  date: day,
  ranToday: !!(loop.lastRun && String(loop.lastRun).slice(0,10) === day),
  buildPassed: !!lastRun?.buildPassed,
  deployed: !!lastProject?.deployed,
  slug: lastRun?.slug || loop.lastSlug || null,
  lastModel: lastRun?.model || null,
  modelsTried: lastRun?.modelsTried || [],
  lastError: lastRun && !lastRun.buildPassed
    ? (lastRun.verify?.reason || (lastRun.attempts||[]).map(a=>a.reason).filter(Boolean).join(" / ") || "build failed")
    : null,
  shippedLast24h: shipped24.length,
  latestShippedAt: shipped24[0]?.updatedAt || null,
};

const status = {
  total: q.projects.length,
  counts: q.projects.reduce((a,p)=>{a[p.status]=(a[p.status]||0)+1;return a},{}),
  projects: q.projects.map(p=>({slug:p.slug,title:p.title,status:p.status,stack:p.stack,stackReason:p.stackReason||null,category:p.category,aesthetic:p.aesthetic||null,theme:p.theme||null,constraints:p.constraints||[],tags:p.tags||[],updatedAt:p.updatedAt,lastError:p.lastError?.slice(0,400)||null,lastModel:p.lastModel||null,deployed:!!p.deployed})),
  loop, health, logs, today,
  worker: "https://auto-forge.uft1.com", pagesOrigin: "https://auto-forge-7dq.pages.dev", af: "https://af.uft1.com", todayUrl: "https://today-af.uft1.com", updatedAt: new Date().toISOString()
};
fs.mkdirSync(SITE_DIR,{recursive:true});
fs.writeFileSync(path.join(SITE_DIR,"status.json"), JSON.stringify(status,null,2));
console.log("status.json:", status.total, "projects; today:", JSON.stringify(today));
