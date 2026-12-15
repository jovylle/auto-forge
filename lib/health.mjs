// lib/health.mjs — model health, circuit breaker, failure classification.
import fs from "node:fs";
import { config, HEALTH_FILE } from "../config.mjs";

export function loadHealth() {
  try { return JSON.parse(fs.readFileSync(HEALTH_FILE, "utf8")); } catch { return {}; }
}
export function saveHealth(h) { fs.writeFileSync(HEALTH_FILE, JSON.stringify(h, null, 2)); }

// Quota walls and delisted ids are hard facts about a model, not quality
// verdicts: one is enough to skip it. A free quota resets daily, so a hard
// fail expires after 20h instead of riding the 3-day cooldown.
const HARD_FAIL = /Free usage limit reached|Model unavailable|trains on request data/i;
const HARD_FAIL_TTL_MS = 20 * 3600 * 1000;

export function isDemoted(model, health) {
  const e = health[model];
  if (!e) return false;
  if (!e.lastFail) return false;
  const age = Date.now() - new Date(e.lastFail).getTime();
  if (HARD_FAIL.test(e.lastError || "")) return age < HARD_FAIL_TTL_MS;
  if (e.failStreak < config.models.breakerFails) return false;
  return age < config.models.breakerCooldownMs;
}

// Error signatures that mean "the machine is broken", never "the model failed".
// Nov-06: "Model unavailable" is a model-level fact (the provider delisted that id),
// not an environment fact — it used to sit in the no-fault list, which meant failStreak
// never incremented and isDemoted could never fire for the one failure it guards.
export const INFRA_NO_FAULT = [
  /Configuration is invalid/i,                                   // opencode.jsonc v1/v2 mismatch
  /Timed out waiting for the background service to start/i,      // wedged opencode daemon
  /API key has expired|api_key_expired/i,                        // dead credential, not model quality
  /^preflight timeout$/,                                         // cold-start slowness, not a model verdict
];

export function recordHealth(model, ok, errSnippet = "") {
  const h = loadHealth();
  if (!h[model]) h[model] = { failStreak: 0, lastFail: null, lastError: "" };
  if (ok) { h[model].failStreak = 0; h[model].lastError = ""; }
  else if (INFRA_NO_FAULT.some(re => re.test(errSnippet || ""))) {
    // Environment/config breakage, not model quality (Oct-10 wedged v2 daemon,
    // Oct-16 v2-migrated opencode.jsonc): stamp for visibility but don't punish.
    h[model].lastFail = new Date().toISOString();
    h[model].lastError = ("[infra-no-fault] " + errSnippet).slice(0, 400);
  }
  else { h[model].failStreak = (h[model].failStreak || 0) + 1; h[model].lastFail = new Date().toISOString(); h[model].lastError = errSnippet.slice(0, 400); }
  saveHealth(h);
  return h;
}

export function pickModelWithBreaker(avoid = [], chain = config.models.buildChain) {
  const h = loadHealth();
  // The chain must never collapse to zero candidates: ignore `avoid` when it
  // covers every model, and when all are demoted fall back to the one that
  // failed longest ago (never-failed models sort first, preserving chain order).
  const pool = chain.filter(m => !avoid.includes(m));
  const usable = pool.length ? pool : chain;
  const live = usable.filter(m => !isDemoted(m, h));
  if (live.length) return { model: live[0], via: avoid.length ? "next in chain" : "chain" };
  const cands = [...usable].sort((a, b) =>
    (h[a]?.lastFail ? Date.parse(h[a].lastFail) : 0) - (h[b]?.lastFail ? Date.parse(h[b].lastFail) : 0));
  return { model: cands[0], via: "all demoted — oldest fail" };
}

// Generation-time failures: the provider never produced usable app code. These
// used to only advance the chain on preflight, so a provider 500 at generation
// time killed the tick instead of falling through to the next (paid) model.
// Must advance to the next model in the SAME run and never burn a project retry.
const PROVIDER_FAIL = /UnexpectedStatus|UnknownError|Unexpected server error|Model unavailable|Free usage limit reached|trains on request data|api_key_expired|API key has expired|status code 5\d\d|HTTP 5\d\d|HTTP 429|fetch failed|ECONNRESET|socket hang up/i;
export function isProviderFailure(text) { return PROVIDER_FAIL.test(String(text || "")); }
