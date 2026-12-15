// daily.mjs — THE BOT. One tick = continue-or-new → scaffold → build → verify → deploy → commit.
// Advice applied: circuit breaker + preflight + VERIFY + receipt.json + run manifest + constraint/tag polish + logs commit.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { config, ROOT, PROJECTS_DIR, QUEUE_FILE, LOOP_FILE, SITE_DIR, LOGS_DIR, OPENCODE_BIN } from "./config.mjs";
import { readQueue, writeQueue, updateProject, addProject, slugify } from "./lib/run.mjs";
import { decideContinue, generateIdea } from "./lib/ideas.mjs";
import { scaffold } from "./lib/scaffold.mjs";
import { verify } from "./lib/verify.mjs";
import { pickModelWithBreaker, recordHealth, isProviderFailure } from "./lib/health.mjs";
import { buildStatus } from "./scripts/build-status.mjs";

const args = process.argv.slice(2);
const DRY = args.includes("--dry-run");
const STATUS = args.includes("--status");
let ONLY = args.find(a=>a.startsWith("--only="))?.split("=")[1]?.split(",").filter(Boolean);
if (!ONLY) {
  const idx = args.indexOf("--only");
  if (idx !== -1 && args[idx+1] && !args[idx+1].startsWith("--")) ONLY = [args[idx+1]];
}

function log(...a){ console.log(new Date().toISOString(), ...a); }

// Oct-28: ~/.opencode/bin/opencode is a stale v1.19 install whose key store 401s;
// the current CLI lives at ~/.local/bin/opencode (v2.x). Cron PATH omits it, so use the absolute path.
// (Constant now lives in config.mjs so lib/claude.mjs uses the same binary.)

// Model health, circuit breaker and failure classification live in lib/health.mjs
// so idea generation uses the same breaker/fallback (lib/claude.mjs).
// Preflight is gone: a 1-token ping still exits 0 on a provider refusal, and a
// real generation attempt costs ~100ms against a 500 — the chain loop below now
// advances on the generation failure itself, which is what actually stalled ticks.

function renderPrompt(tpl, idea, retryCtx="") {
  const constraints = (idea.constraints||[]).length ? idea.constraints.map(c=>`- ${c}`).join("\n") : "(none — surprise us)";
  return tpl
    .replaceAll("{{NAME}}", idea.title)
    .replaceAll("{{CATEGORY}}", idea.category)
    .replaceAll("{{AESTHETIC}}", idea.aesthetic)
    .replaceAll("{{SPEC}}", idea.description + "\n\nFeatures:\n" + idea.features.map(f=>`- ${f}`).join("\n"))
    .replaceAll("{{FEATURES}}", idea.features.map(f=>`- ${f}`).join("\n"))
    .replaceAll("{{CONSTRAINTS}}", constraints)
    .replaceAll("{{RETRY_CONTEXT}}", retryCtx);
}

async function spawnWorker(dir, prompt, model) {
  // --standalone: the shared opencode background service returns
  // "UnexpectedStatus: 500" for every run under /Volumes (macOS denies the
  // launchd service access to removable volumes), which killed ticks in ~100ms
  // and looked like a provider error. A private server per run avoids it.
  const flags = ["run", prompt, "--standalone", "--auto", "--agent", "build", "--format", "json", "--model", model];
  log(`  spawning worker in ${path.basename(dir)} model=${model}`);
  const bin = OPENCODE_BIN;
  const start = Date.now();
  return new Promise((resolve) => {
    const p = spawn(bin, flags, { cwd: dir, env: { ...process.env, PATH: `${process.env.HOME}/.opencode/bin:${process.env.PATH}` }, stdio: ["ignore","pipe","pipe"] });
    let out="", err="";
    const to = setTimeout(()=> { try{p.kill("SIGKILL")}catch{} }, config.limits.buildTimeoutMs);
    p.stdout.on("data", d=> out+=d);
    p.stderr.on("data", d=> err+=d);
    p.on("close", code => {
      clearTimeout(to);
      const elapsedMs = Date.now() - start;
      resolve({ code, out, err, elapsedMs });
    });
    p.on("error", e => resolve({ code: 127, out:"", err: String(e), elapsedMs: Date.now()-start }));
  });
}

const ROOT_STRAY_FILES = ["index.html", "app.js", "style.css"];
function snapshotRoot() {
  const snap = { readme: null, strays: [] };
  try { snap.readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8"); } catch {}
  for (const f of ROOT_STRAY_FILES) if (fs.existsSync(path.join(ROOT, f))) snap.strays.push(f);
  return snap;
}
function reclaimRootFiles(dir, snap, slug) {
  // Workers keep building in the repo root instead of their project dir.
  // Pull misplaced work back into the project and restore the root.
  try {
    const cur = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
    if (snap.readme !== null && cur !== snap.readme) {
      const dest = path.join(dir, "README.md");
      if (!fs.existsSync(dest)) { fs.writeFileSync(dest, cur); log(`  root-guard: worker overwrote root README.md — copy saved to ${slug}/README.md`); }
      else log(`  root-guard: worker overwrote root README.md (project copy exists — restoring root)`);
      fs.writeFileSync(path.join(ROOT, "README.md"), snap.readme);
    }
  } catch(e) { log("  root-guard README failed", e.message); }
  for (const f of ROOT_STRAY_FILES) {
    const rp = path.join(ROOT, f);
    if (!fs.existsSync(rp) || snap.strays.includes(f)) continue;
    try {
      const dest = path.join(dir, f);
      if (!fs.existsSync(dest)) { fs.renameSync(rp, dest); log(`  root-guard: worker stray root ${f} → ${slug}/${f}`); }
      else { fs.rmSync(rp); log(`  root-guard: removed duplicate root stray ${f}`); }
    } catch(e) { log(`  root-guard ${f} failed`, e.message); }
  }
}

// Pages is served from the GitHub Actions artifact (build_type=workflow), so the
// gh-pages branch push never reaches the live site. After a successful push, kick
// the publish-only workflow so this tick's project goes live in ~1-2 min instead of
// waiting for the scheduled run (which GitHub often delays by hours).
async function triggerPagesPublish() {
  try {
    const { run } = await import("./lib/run.mjs");
    // The fine-grained PAT exported as GITHUB_TOKEN has no Actions: write and
    // shadows the interactive gh login, so the dispatch 403s. Drop both vars.
    const env = { ...process.env };
    delete env.GITHUB_TOKEN;
    delete env.GH_TOKEN;
    const r = await run("gh", ["workflow", "run", "daily.yml", "--ref", "master"], { cwd: ROOT, env });
    log(r.code === 0 ? "  pages: dispatched daily.yml (publish-only) — live site updates in ~1-2 min"
                     : `  pages: dispatch failed — ${(r.err || r.out || "").slice(-200)}`);
  } catch (e) { log("  pages: dispatch skipped", e.message); }
}

function parseVerify(out) {
  // find last VERIFY: {...} line
  const m = out.match(/VERIFY:\s*(\{[\s\S]*?\})\s*$/m) || out.match(/VERIFY:\s*(\{[\s\S]*?\})/);
  if (!m) return null;
  try { return JSON.parse(m[1]); } catch { return null; }
}

// The interactive v2 binary re-migrates ~/.config/opencode/opencode.{json,jsonc}
// to the V2 `permissions` ARRAY on every run; the tick's pinned v1.19.0 rejects it
// on spawn (instant death, twice on Oct-16). V2 accepts V1 rules, so strip the V2
// array back to a minimal V1 block: ticks self-heal, interactive keeps working.
// Backup-first, no-op when already V1; preflight right after is the verification.
function repairOpencodeConfig() {
  const home = process.env.HOME || "";
  if (!home) return;
  for (const base of ["opencode.json", "opencode.jsonc"]) {
    const f = `${home}/.config/opencode/${base}`;
    let text;
    try { text = fs.readFileSync(f, "utf8"); } catch { continue; }
    if (!/"permissions"\s*:\s*\[/.test(text)) continue; // already V1 — untouched
    // bracket-match each V2 `permissions` array (string-aware) and cut it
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
    if (broken || !spans.length) { log(`  opencode config: ${base} V2 array unparseable — leaving for human`); continue; }
    let out = text;
    spans.sort((a, b) => b[0] - a[0]);
    for (const [s, e] of spans) out = out.slice(0, s) + out.slice(e);
    out = out.replace(/,\s*,/g, ",").replace(/\{\s*,/g, "{").replace(/,\s*\}/g, "}");
    if (!/"permission"\s*:/.test(out)) out = out.replace(/\{/, '{\n  "permission": { "edit": "ask", "bash": "ask", "webfetch": "allow" },');
    try {
      fs.copyFileSync(f, `${f}.tickstrip.bak-${new Date().toISOString().slice(0, 10)}`);
      fs.writeFileSync(f, out);
      log(`  opencode config: stripped V2 permissions from ${base} (backup kept)`);
    } catch (e) { log(`  opencode config: repair write failed for ${base}`, e.message); }
  }
}

function readWorkerResult(dir) {
  try { return JSON.parse(fs.readFileSync(path.join(dir, ".factory/result.json"),"utf8")); } catch { return null; }
}

// One worker attempt: spawn, reclaim misplaced root files, verify, record health.
async function runAttempt(dir, idea, prompt, model) {
  const rootSnap = snapshotRoot();
  // a stale pass from an earlier attempt must not count as this attempt's output
  try { fs.rmSync(path.join(dir, ".factory/result.json")); } catch {}
  const res = await spawnWorker(dir, prompt, model);
  reclaimRootFiles(dir, rootSnap, idea.slug);
  const verifyLine = parseVerify(res.out);
  const workerResult = readWorkerResult(dir);
  const text = res.out + " " + res.err;
  const providerFailed = isProviderFailure(text);
  // A provider refusal leaves the scaffold untouched; verify would only report
  // that, so skip the (slower) page render for it.
  const v = providerFailed ? { ok: false, reason: "provider error" } : await verify(dir, idea.stack);
  const noWork = !providerFailed && !workerResult && !verifyLine && !v.ok;
  const healthy = res.code === 0 && !providerFailed && !noWork;
  recordHealth(model, healthy, providerFailed ? text.slice(0, 300) : (res.err || res.out).slice(0, 300));
  return { res, verifyLine, workerResult, providerFailed, noWork, v, ok: healthy && v.ok };
}

async function buildProject(idea, isContinue=false) {
  repairOpencodeConfig(); // self-heal v2-migrated global config before first spawn
  const dir = path.join(PROJECTS_DIR, idea.slug);
  let retryCtx = "";
  if (isContinue) {
    const prevLog = idea.lastError?.slice(-1200) || "";
    retryCtx = `\n## RETRY — continuing previous work\nPrevious status: ${idea.status}. Last error:\n\`\`\`\n${prevLog}\n\`\`\`\nFix the issues and complete missing features. Keep what works.`;
    log(`  continuing ${idea.slug} (${idea.status})`);
  } else {
    if (!fs.existsSync(dir)) {
      await scaffold(idea);
    }
  }

  const stack = idea.stack || "html";
  const tplFile = stack === "html" ? "worker-html.md" : "worker-vite.md";
  const tpl = fs.readFileSync(path.join(ROOT, "prompts", tplFile), "utf8");
  const prompt = renderPrompt(tpl, idea, retryCtx);

  if (stack === "vite") {
    const rootCfg = JSON.parse(fs.readFileSync(path.join(ROOT, "opencode.json"),"utf8"));
    fs.writeFileSync(path.join(dir, "opencode.json"), JSON.stringify(rootCfg, null, 2));
  }

  updateProject(idea.slug, { status: "building" });

  if (DRY) { log(`  [dry-run] would spawn worker for ${idea.slug} — not building`);
    updateProject(idea.slug, { status: "queued" });
    return { code: 0, out: "[dry-run]", err: "", elapsedMs: 0, verifyLine: null, v: { ok:false, reason:"dry-run" }, buildPassed: false, attempts: [] }; }

  fs.mkdirSync(LOGS_DIR,{recursive:true});
  const logFile = path.join(LOGS_DIR, `${idea.slug}.log`);
  fs.writeFileSync(logFile, "");

  // Try the chain in order within THIS run. A provider 500, a delisted id, an
  // expired key or empty output advances to the next model instead of ending the
  // tick on the free model — that is what kept the paid fallback unreachable.
  const first = pickModelWithBreaker();
  // Always try the whole chain (breaker only chooses the order), so a demoted
  // primary can never leave the tick with zero models to attempt.
  const order = [...new Set([first.model, ...config.models.buildChain].filter(Boolean))];
  const attempts = [];
  let final = null;
  for (let i = 0; i < order.length; i++) {
    const model = order[i];
    const via = i === 0 ? first.via : "next in chain";
    log(`  model ${i+1}/${order.length}: ${model} (${via})`);
    const started = Date.now();
    const a = await runAttempt(dir, idea, prompt, model);
    const elapsedMs = Date.now() - started;
    const reason = a.ok ? null : (a.providerFailed ? "provider error" : (a.noWork ? "empty output" : a.v.reason));
    attempts.push({ model, via, ok: a.ok, providerError: a.providerFailed, noOutput: a.noWork, reason, elapsedMs });
    fs.appendFileSync(logFile, `\n\n=== ATTEMPT ${i+1}/${order.length} ${model} (${via}) ok=${a.ok} ===\nVERIFY: ${a.verifyLine ? JSON.stringify(a.verifyLine) : "none"}\n\nSTDOUT:\n${a.res.out}\n\nSTDERR:\n${a.res.err}\n`);
    log(`  ${a.ok ? "✓ built" : "✗ " + reason} — ${model} (${Math.round(elapsedMs/1000)}s)`);
    final = { ...a, model, modelVia: via, elapsedMs };
    if (a.ok) break;
  }

  // One repair retry with the paid model when the last attempt produced
  // something broken (not just a refusal), with the verifier's reason in hand.
  const paidModel = config.models.repairModel || config.models.buildChain[config.models.buildChain.length - 1];
  const spentMs = attempts.reduce((s,a)=>s+a.elapsedMs,0);
  if (!final.ok && !final.providerFailed && !final.noWork && paidModel && spentMs < 30*60*1000) {
    const why = `${final.v.reason}${final.v.log ? " — " + String(final.v.log).slice(0, 600) : ""}`;
    const repairPrompt = renderPrompt(tpl, idea,
      `\n## REPAIR — the build failed the verifier\nVerifier says: ${why}\nFix only what is broken; keep the parts that work.`);
    log(`  repair retry with ${paidModel} (${final.v.reason})`);
    const started = Date.now();
    const a = await runAttempt(dir, idea, repairPrompt, paidModel);
    const elapsedMs = Date.now() - started;
    const reason = a.ok ? null : (a.providerFailed ? "provider error" : (a.noWork ? "empty output" : a.v.reason));
    attempts.push({ model: paidModel, via: "repair", ok: a.ok, providerError: a.providerFailed, noOutput: a.noWork, reason, elapsedMs });
    fs.appendFileSync(logFile, `\n\n=== REPAIR ${paidModel} ok=${a.ok} ===\nVERIFY: ${a.verifyLine ? JSON.stringify(a.verifyLine) : "none"}\n\nSTDOUT:\n${a.res.out}\n\nSTDERR:\n${a.res.err}\n`);
    log(`  ${a.ok ? "✓ repaired" : "✗ repair failed: " + reason} — ${paidModel} (${Math.round(elapsedMs/1000)}s)`);
    final = { ...a, model: paidModel, modelVia: "repair", elapsedMs };
  }

  return {
    ...final.res,
    workerResult: final.workerResult, verifyLine: final.verifyLine,
    model: final.model, modelVia: final.modelVia,
    elapsedMs: attempts.reduce((s,a)=>s+a.elapsedMs, 0),
    v: final.v, buildPassed: final.ok, attempts,
  };
}

async function main() {
  if (args.includes("--help") || args.includes("-h")) {
    console.log("usage: node daily.mjs [--status] [--pick-model] [--dry-run] [--only <slug>]");
    console.log("  (no args = run a full tick; --help is safe, other unknown flags still run a tick — pass --dry-run to preview)");
    return;
  }
  if (args.includes("--pick-model")) {
    const p = pickModelWithBreaker();
    console.log(`${p.model}  (${p.via})`);
    return;
  }
  if (STATUS) {
    const q = readQueue();
    const counts = {};
    for(const p of q.projects) counts[p.status]=(counts[p.status]||0)+1;
    console.log(JSON.stringify({ total: q.projects.length, counts, projects: q.projects.map(p=>({slug:p.slug,title:p.title,status:p.status,stack:p.stack,aesthetic:p.aesthetic,category:p.category})) }, null, 2));
    return;
  }

  const loop = JSON.parse(fs.readFileSync(LOOP_FILE,"utf8"));
  if (!loop.enabled && !ONLY && !DRY) { log("loop disabled (loop.json enabled=false) — skip"); return; }

  // Single tick lock: prevents overlapping ticks and lets watchdog tell a
  // live build from an orphaned "building" row. Released on process exit.
  const lockFile = path.join(LOGS_DIR, ".tick.lock");
  if (!DRY) {
    fs.mkdirSync(LOGS_DIR, { recursive: true });
    let holder = null;
    try { holder = JSON.parse(fs.readFileSync(lockFile, "utf8")); } catch {}
    if (holder?.pid && holder.pid !== process.pid) {
      let alive = false;
      try { process.kill(holder.pid, 0); alive = true; } catch {}
      if (alive) { log(`tick lock held by live pid ${holder.pid} — skip`); return; }
    }
    fs.writeFileSync(lockFile, JSON.stringify({ pid: process.pid, startedAt: new Date().toISOString() }));
    process.on("exit", () => {
      try {
        const cur = JSON.parse(fs.readFileSync(lockFile, "utf8"));
        if (cur.pid === process.pid) fs.rmSync(lockFile, { force: true });
      } catch {}
    });
  }

  let idea;
  let isContinue = false;

  if (ONLY && ONLY.length) {
    const q = readQueue();
    const slug = ONLY[0];
    idea = q.projects.find(p=>p.slug===slug);
    if (!idea) throw new Error(`--only slug not found: ${slug}`);
    isContinue = true;
  } else {
    const cont = args.includes("--new") ? null : decideContinue();
    if (cont) { idea = cont; isContinue = true; }
    else {
      idea = await generateIdea();
      log(`  new idea: ${idea.title} [${idea.stack}/${idea.category}:${idea.aesthetic}] dedup=${idea.dedupScore?.toFixed(2)} theme=${idea.theme} constraints=[${(idea.constraints||[]).join("; ")}] stackReason=${idea.stackReason}`);
      if (idea.dedupScore > 0.75 && !DRY) log(`  ⚠ high dedup score — still proceeding`);
      if (DRY) {
        log(`  [dry-run] would add project ${idea.slug} — skipping write`);
        log(`  dry-run preview: ${JSON.stringify(idea, null, 2)}`);
        return;
      }
      const entry = {
        slug: idea.slug, title: idea.title, category: idea.category, stack: idea.stack,
        stackReason: idea.stackReason, aesthetic: idea.aesthetic, theme: idea.theme, constraints: idea.constraints,
        description: idea.description, features: idea.features, tags: idea.tags,
        status: "queued", deployed: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      };
      addProject(entry);
      idea = entry;
    }
  }

  if (!idea) { log("nothing to do"); return; }

  const tickStart = Date.now();
  let result = await buildProject(idea, isContinue);

  if (DRY) { log(`  [dry-run] — stopping before verify/deploy/commit`); return; }

  // buildProject already verified each attempt and advanced the model chain.
  const dir = path.join(PROJECTS_DIR, idea.slug);
  const v = result.v;
  const buildPassed = result.buildPassed;
  const attempts = result.attempts || [];
  const modelsTried = [...new Set(attempts.map(a => a.model))];

  if (buildPassed) {
    updateProject(idea.slug, { status: "done", buildPassed: true, lastError: null, deployed: false, lastModel: result.model, ...(v.quality ? { quality: v.quality } : {}) });
    log(`  ✓ ${idea.slug} verified — done (model ${result.model}, VERIFY ${result.verifyLine ? JSON.stringify(result.verifyLine) : "none"})`);
  } else {
    const errSnippet = (result.err || v.reason || result.out || "").slice(-1500);
    // A tick where every attempt was refused by the provider (5xx, quota wall,
    // dead key) says nothing about the project's quality: park it for the next
    // tick but do NOT consume one of its retries.
    const providerOnly = attempts.length > 0 && attempts.every(a => a.providerError);
    if (providerOnly) {
      updateProject(idea.slug, {
        status: "needs-iteration", buildPassed: false,
        lastError: `provider errors on ${modelsTried.join(", ")} — retry not counted`,
        lastModel: result.model,
        ...(v.quality ? { quality: v.quality } : {}),
      });
      log(`  ✗ ${idea.slug} failed — provider errors on ${modelsTried.join(", ")} → needs-iteration (retries NOT consumed)`);
    } else {
      const retries = (idea.retries||0)+1;
      const capped = retries >= config.limits.maxRetries;
      const shouldContinue = result.code !== 0 && (errSnippet.toLowerCase().includes("error") || v.reason);
      updateProject(idea.slug, {
        status: capped || !shouldContinue ? "needs-human" : "needs-iteration",
        buildPassed: false,
        lastError: capped ? `retry cap (${config.limits.maxRetries}) reached, parked — ${errSnippet}` : errSnippet,
        retries, lastModel: result.model,
        ...(v.quality ? { quality: v.quality } : {}),
      });
      log(`  ✗ ${idea.slug} failed — ${v.reason || "worker exit "+result.code} after ${modelsTried.join(" → ")} → ${capped ? "needs-human (retry cap)" : shouldContinue?"needs-iteration":"needs-human"}`);
    }
  }

  // ——— receipt.json ———
  try {
    const receipt = {
      slug: idea.slug,
      title: idea.title,
      stack: idea.stack,
      stackReason: idea.stackReason,
      aesthetic: idea.aesthetic,
      theme: idea.theme,
      constraints: idea.constraints,
      model: result.model,
      modelVia: result.modelVia,
      attempts,
      verifyLine: result.verifyLine || null,
      workerResult: result.workerResult || null,
      buildPassed,
      verify: v,
      quality: v.quality || null,
      elapsedMs: result.elapsedMs || (Date.now()-tickStart),
      at: new Date().toISOString(),
    };
    fs.mkdirSync(path.join(dir, ".factory"),{recursive:true});
    fs.writeFileSync(path.join(dir, "receipt.json"), JSON.stringify(receipt, null, 2));
    fs.writeFileSync(path.join(dir, ".factory", "receipt.json"), JSON.stringify(receipt, null, 2));
  } catch {}

  // ——— run manifest site/runs/YYYY-MM-DD.json ———
  try {
    const day = new Date().toISOString().slice(0,10);
    const runsDir = path.join(SITE_DIR, "runs");
    fs.mkdirSync(runsDir,{recursive:true});
    const manifestPath = path.join(runsDir, `${day}.json`);
    let manifest = { date: day, runs: [] };
    try { manifest = JSON.parse(fs.readFileSync(manifestPath,"utf8")); } catch {}
    manifest.runs.push({
      slug: idea.slug, title: idea.title, stack: idea.stack, aesthetic: idea.aesthetic,
      model: result.model, modelVia: result.modelVia, modelsTried, attempts,
      buildPassed, verify: v, elapsedMs: result.elapsedMs, at: new Date().toISOString()
    });
    // per-day cost/attempts line (free models cost 0; mark whether paid was used)
    manifest.summary = {
      runs: manifest.runs.length,
      passed: manifest.runs.filter(r => r.buildPassed).length,
      attempts: manifest.runs.reduce((s,r) => s + (r.attempts?.length||0), 0),
      modelsTried: [...new Set(manifest.runs.flatMap(r => r.modelsTried || []))],
      paidAttempts: manifest.runs.reduce((s,r) => s + (r.attempts||[]).filter(a => /deepseek|glm|muse/.test(a.model) && !/-free(#|$)/.test(a.model)).length, 0),
      elapsedMs: manifest.runs.reduce((s,r) => s + (r.elapsedMs||0), 0),
    };
    manifest.updatedAt = new Date().toISOString();
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    // also latest.json
    fs.writeFileSync(path.join(runsDir, "latest.json"), JSON.stringify(manifest.runs[manifest.runs.length-1], null, 2));
  } catch(e){ log("run manifest failed", e.message); }

  // deploy + gallery + commit (even on failure we rebuild gallery so status is visible)
  if (!DRY) {
    try { await import("./scripts/build-gallery.mjs");
    try { buildStatus(); } catch {} } catch(e){ log("gallery build failed", e.message); }
      // ensure per-project -af DNS
  try { const { ensureAfDns } = await import("./scripts/ensure-af-dns.mjs"); await ensureAfDns(idea.slug); } catch(e){ log("af-dns failed", e.message); }
    let workerDeployed = false;
    for (const tgt of config.deploy.targets) {
      try {
        if (tgt === "worker") { const m = await import("./deploy/cloudflare.mjs"); const r = await m.deployWorker(); workerDeployed = !!r?.ok; if (r?.ok && buildPassed) updateProject(idea.slug, { deployed: true }); }
        if (tgt === "cloudflare") { const m = await import("./deploy/cloudflare.mjs"); await m.deploy(); }
        if (tgt === "gh-pages")   { const m = await import("./deploy/ghpages.mjs"); const ok = await m.deploy(); if (ok && buildPassed) updateProject(idea.slug, { deployed: true }); }
      } catch(e){ log(`deploy ${tgt} failed:`, e.message); }
    }
    // loop.json must be written BEFORE the commit so lastRun/lastSlug land on
    // origin — writing it after left origin one tick behind on every run.
    try {
      const loop2 = JSON.parse(fs.readFileSync(LOOP_FILE,"utf8"));
      loop2.lastRun = new Date().toISOString();
      loop2.lastSlug = idea.slug;
      fs.writeFileSync(LOOP_FILE, JSON.stringify(loop2, null, 2));
    } catch(e) { log("loop.json write failed", e.message); }
    // All final state (projects.json deployed, run receipt, loop.json) is on disk
    // now. Rebuild status from it and re-upload the site with the deploy verdict.
    try { buildStatus(); } catch (e) { log("status rebuild failed:", e.message); }
    if (workerDeployed) {
      try { const m = await import("./deploy/cloudflare.mjs"); await m.deployWorker(); }
      catch (e) { log("status redeploy failed:", e.message); }
    }
    try {
      const { run } = await import("./lib/run.mjs");
      const hasGit = fs.existsSync(path.join(ROOT, ".git"));
      if (hasGit) {
        // commit gallery + receipt + logs (logs for observability)
        await run("git", ["add", "projects.json", `projects/${idea.slug}`, "site", "logs", "model-health.json", "loop.json", "web/data.js"], { cwd: ROOT });
        const msg = buildPassed ? `feat(auto): ${idea.slug} — ${idea.title}` : `chore(auto): ${idea.slug} attempt — needs fix`;
        const st = await run("git", ["diff","--cached","--quiet"], { cwd: ROOT });
        if (st.code !== 0) {
          const commitRes = await run("git", ["commit","-m", msg], { cwd: ROOT });
          if (commitRes.code !== 0) {
            log(`  git: commit failed — ${commitRes.err.slice(-500)}`);
          } else {
            const ourHash = (await run("git",["rev-parse","HEAD"],{cwd:ROOT})).out.trim();
            const hasRemote = (await run("git",["remote"],{cwd:ROOT})).out.trim().length>0;
            const branch = (await run("git",["branch","--show-current"],{cwd:ROOT})).out.trim();
            if (process.env.AUTO_FORGE_NO_PUSH) {
              log(`  git: committed locally — push skipped (AUTO_FORGE_NO_PUSH) — ${msg}`);
            } else if (branch !== "master") {
              // work stays local on a feature branch until the owner merges it
              log(`  git: committed on ${branch} — push skipped (not master) — ${msg}`);
            } else if (hasRemote) {
              // never silently lose a ship: a concurrent tick (or human edit)
              // can move origin/master mid-run and reject our push — rebase once
              // and retry, and log loudly if it still fails
              let pr = await run("git",["push"],{cwd:ROOT});
              if (pr.code !== 0) {
                log(`  git: push rejected (concurrent move?) — pull --rebase + retry`);
                await run("git",["pull","--rebase"],{cwd:ROOT});
                // rebase can drop our commit as empty or conflict-resolve it
                // away — verify the commit survived before claiming success
                const alive = (await run("git",["cat-file","-1",ourHash],{cwd:ROOT})).code === 0;
                if (!alive) { pr = { code:1, err:`commit ${ourHash.slice(0,8)} lost during rebase` }; }
                else { pr = await run("git",["push"],{cwd:ROOT}); }
              }
              log(pr.code === 0 ? `  git: committed & pushed — ${msg}` : `  git: PUSH FAILED after rebase retry — commits local only: ${pr.err.slice(-500)}`);
              if (pr.code === 0) await triggerPagesPublish();
            } else {
              log(`  git: committed (no remote) — ${msg}`);
            }
        }
      }
    }
    } catch(e){ log("git commit failed", e.message); }
    // ——— notify bot (best-effort, never fails the tick) ———
    try {
      const { spawnSync } = await import("node:child_process");
      spawnSync("bash", [`${process.env.HOME}/.hermes/scripts/auto-forge-notify.sh`], { timeout: 30000, stdio: "ignore" });
      log("  notify: pinged hermes_minipc_notif_bot");
    } catch(e){ log("notify skipped", e.message); }
  }

  log("tick complete.");
}

main().catch(e=>{ console.error(e); process.exit(1); });
