// lib/claude.mjs — one-shot opencode helper (idea generation) with model fallback
import { spawn } from "node:child_process";
import { config, OPENCODE_BIN } from "../config.mjs";
import { loadHealth, isDemoted, recordHealth, isProviderFailure } from "./health.mjs";

function runAsk(prompt, model) {
  return new Promise((resolve, reject) => {
    // --standalone: the shared opencode service 500s for runs under /Volumes
    const args = ["run", prompt, "--standalone", "--model", model, "--agent", "plan"];
    const p = spawn(OPENCODE_BIN, args, { stdio: ["ignore","pipe","pipe"] });
    let out="", err="";
    p.stdout.on("data", d=> out+=d);
    p.stderr.on("data", d=> err+=d);
    p.on("close", code => {
      if (code===0) resolve(out.trim());
      else reject(new Error(`opencode ask failed (${code}): ${err.slice(0,800)}`));
    });
    p.on("error", reject);
  });
}

// Idea generation used to hard-code one free model and silently fall back to
// the 20-item seed pool; config.models.ideaFallback was never referenced. Try
// every un-demoted model in the idea chain (free first, paid last) before the
// caller gives up on the seed pool.
function ideaChain(model) {
  const chain = [...new Set([model || config.models.idea, config.models.ideaFallback].filter(Boolean))];
  const h = loadHealth();
  return [...chain.filter(m => !isDemoted(m, h)), ...chain.filter(m => isDemoted(m, h))];
}

export async function ask(prompt, { model } = {}) {
  let lastErr = "";
  for (const m of ideaChain(model)) {
    try {
      const out = await runAsk(prompt, m);
      if (isProviderFailure(out)) throw new Error(`provider failure: ${out.slice(0, 300)}`);
      if (out.trim().length < 2) throw new Error("empty output");
      recordHealth(m, true);
      return out.trim();
    } catch (e) {
      lastErr = String(e.message || e);
      recordHealth(m, false, lastErr);
      if (!isProviderFailure(lastErr) && !/empty output/.test(lastErr)) throw e;
    }
  }
  throw new Error(lastErr || "no idea model available");
}

export function extractJson(text) {
  // try direct parse, then ```json fence, then first {...} block
  try { return JSON.parse(text); } catch {}
  const fence = text.match(/```json\s*([\s\S]*?)```/i) || text.match(/```\s*([\s\S]*?)```/);
  if (fence) { try { return JSON.parse(fence[1].trim()); } catch {} }
  const brace = text.match(/\{[\s\S]*\}/);
  if (brace) { try { return JSON.parse(brace[0]); } catch {} }
  return null;
}
