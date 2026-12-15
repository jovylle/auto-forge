# Auto-Forge Autonomy Plan

Concrete rules for running auto-forge with minimal human touch. Every rule below is small enough to implement in `scripts/` without adding a service.

## 1. Self-healing vs alert-only (watchdog)

Move the 10:00 PHT watchdog to a pure Node script (`scripts/watchdog.mjs`, no LLM). It reads state, repairs only idempotent/local things, and alerts on everything else. A single tick lock (`logs/.tick.lock` with pid + startedAt) prevents two ticks overlapping.

**Auto-repair (log every repair to `logs/watchdog.log` + projects.json `lastRepair`):**
- `site/status.json` missing or older than `projects.json`/`site/runs/*.json` → `buildStatus()` then `deployWorker()`.
- `status: "building"` row with `updatedAt` older than 30 min and no live pid in tick lock → reset to `needs-iteration` with `retries` unchanged and `lastError: "orphaned by killed tick; reset by watchdog"`.
- `loop.lastRun` behind the newest run receipt → rewrite `loop.json` from receipts.
- `done` project missing `receipt.json` or run manifest → reconstruct from projects.json.
- Gallery/data drift (`site/index.html` older than `projects.json`) → rebuild gallery + status.
- `model-health.json` entry for a delisted ID or policy-rejected model → keep demoted (breaker handles skipping).
- A broken/quarantined project whose URL 404s → rebuild gallery.

**Alert-only (never auto-fix silently):**
- Today's tick did not run, or ran and failed with a non-provider error.
- Deploy failed twice, or Cloudflare auth/quota/DNS error.
- Project parked `needs-human`, or retry cap reached.
- Zero live model candidates or every model demoted.
- Two consecutive days with no new `done` project.
- Quality quarantine count grows by more than 2 in a day.
- Missing secret/token or filesystem permission error.

Alert payload: state, date, slug, model, `lastError` excerpt, log path, gallery URL. Resolve once, ping on recovery.

## 2. Single health endpoint / status contract

One public endpoint: `GET https://auto-forge.uft1.com/status.json`, generated only by `scripts/build-status.mjs`. Add `schemaVersion: 2` and keep `today` as an alias during migration.

```json
{
  "schemaVersion": 2,
  "updatedAt": "ISO-8601",
  "state": "ok | failed | running | paused",
  "tick": {
    "date": "YYYY-MM-DD", "ranToday": true, "buildPassed": true,
    "deployed": true, "slug": "bottlecap-breakbeat",
    "lastRun": "ISO-8601 from run receipt", "lastModel": "...",
    "modelsTried": ["..."], "lastError": null
  },
  "counts": { "done": 0, "needs-human": 0, "quarantined": 0 },
  "loop": { "enabled": true, "schedule": "0 9 * * *", "lastRun": "ISO-8601", "lastSlug": "..." },
  "models": { "primary": "...", "chain": ["..."], "demoted": ["..."], "health": {} },
  "quality": { "checked": 0, "quarantined": ["slug"] },
  "today": { "same fields as tick, kept for compatibility" }
}
```

- `buildStatus()` derives `ranToday`, `deployed`, `lastRun` fresh from `site/runs/*.json` + `projects.json` + `loop.json`; never from a cached value or `loop.lastRun` alone.
- Watchdog green condition: `state === "ok" && tick.date === today && ranToday && buildPassed && deployed && shippedLast24h >= 1`.
- `today` field stays until notify + watchdog prompts are switched to `tick`; then remove it.
- Optional local `/healthz` probe is internal-only and not exposed through the tunnel.

## 3. Model chain policy

- **Primary / repair:** `opencode-go/deepseek-v4.1-flash#high` (paid, bounded, known to work; `repairModel` kept separate from chain tail). Repair retry runs only for verifier-failure, never for provider refusals, max 1 try.
- **Fallback chain (ordered):** `opencode-go/beam-free` → `opencode/beam-free` → `opencode-go/muse-ember-1.1-free` → `opencode-go/subq-savant-1.4-free` → `opencode-go/iceman-contributor-free`.
- **Training-on-data rule:** `*-contributor*` IDs train on prompts. Keep them opt-in: either accept explicitly in config comment, or drop `iceman-contributor-free`. Never flip the OpenCode "Allow paid endpoints that train on request data" console setting as an automatic fix. Hermes cron jobs are pinned to `opencode-go/deepseek-v4.1-flash` instead of the contributor fallback.
- **Policy 400 (`trains on request data`):** classify as hard/provider failure → advance to next chain model same run, mark model demoted for the 20h TTL, and alert once. Same for `Model unavailable` and `Free usage limit reached`.
- **Circuit breaker:** hard fails demote without waiting for streak; soft fails need 2 consecutive and 3-day cooldown. Timeouts never write health. `pickModelWithBreaker` always returns a candidate: it ignores `avoid` when `avoid` covers the chain and picks the oldest-fail when all are demoted. `daily.mjs` still attempts the whole chain in order, so the primary is never unreachable.
- **Free models disappearing:** `scripts/check-models.mjs` ping timeout is 240s (a `#high` ping is not a 45s operation; full builds take ~10 min). It pings in parallel, only demotes on confirmed hard-fact text, and reports delisted IDs. Run it daily before the tick; if every free model is dead for 3 days, alert and keep paid primary.
- **Idea model:** `idea` + `ideaFallback` follow the same health rules; seed-pool fallback remains last resort.
- **Orchestration without LLM:** both Hermes auto-forge jobs can become `--no-agent --script` jobs (daily runs `node daily.mjs`, watchdog runs `scripts/watchdog.mjs`), removing any dependency on Hermes LLM routing. Apply after the script watchdog exists.

## 4. Quality gate (headless browser + interaction)

Every app must pass a headless Chrome interaction check before it is marked `done`, deployed, or listed in the gallery. Reuse the Playwright check already in `lib/verify.mjs` and expand it:

1. Open the app at `375px` and `1280px` with zero `pageerror` and zero console errors.
2. Assert non-blank content and at least one visible interactive element (`button`, `canvas`, `input`, or `[role=button]`).
3. Perform deterministic actions: click the primary control (and one keydown/drag for canvas apps), wait 1s, assert DOM/canvas pixels changed or no new errors.
4. Save screenshot to `projects/<slug>/.factory/smoke.png` and record `quality: { status: "ok", checks, at }` in the receipt and projects.json.
5. Gate: `buildPassed` requires `smoke.ok`. Failed apps park `needs-iteration` (or `needs-human` after retries) and are not copied into `site/p/` or deployed.

**Retro-check the ~240 existing apps:** add `scripts/audit-apps.mjs` (concurrency 4, headless Chrome). For each `done/deployed` slug, open the live `https://auto-forge.uft1.com/p/<slug>/` (fallback local `site/p/<slug>`), run the same checks, and write `reports/quality-YYYY-MM-DD.json` plus per-slug `quality` in projects.json.

- Known broken already: `hex-trail-wanderer`, `pendulum-echo-trail`, `chroma-bloom-garden`, `glass-orchard` — mark them `quarantined: true` on the first audit run.
- Quarantined rule: exclude from gallery grid, feeds, and `done` counts; keep `/p/<slug>/` reachable with a "known broken — being repaired" banner.
- Re-run audit weekly and after each deploy; unquarantine only after a pass.
- Bot priority: quarantined apps + backlog retries before new ideas, using `repairModel`, max 3 attempts then `needs-human`.

## 5. Notifications without macOS popups

- Use Telegram Bot API only, via existing `~/.hermes/scripts/auto-forge-notify.sh` (direct `sendMessage`, token from `~/.hermes/.env`, never repo). No `osascript`, `terminal-notifier`, `display dialog`, `say`, or GUI popups; no `deliver: local` for alerts.
- Daily summary: one message with slug, model, duration, deploy flag, link. Failure: reason, models tried, log path, gallery link.
- Watchdog: silent when green; message on new failure, missing deploy, new quarantine, or recovery. Dedupe via `loop.json.notifyHash` so repeated runs don't spam.
- Both Hermes auto-forge jobs deliver to Telegram; watchdog's `deliver: local` is only safe if `watchdog.mjs` posts the Telegram message itself.

## 6. MCP server design

Local stdio MCP server (`mcp/auto-forge`, Node, no network listener) launched by Hermes or an outer caller. Optional HTTP mode binds `127.0.0.1:8787` only.

**Auth:** stdio inherits the OS user session. HTTP requires `Authorization: Bearer $AUTO_FORGE_MCP_TOKEN` from `~/.hermes/.env` (mode 600), constant-time compare, no token in logs/responses/repo; never expose via tunnel. Mutating tools write `logs/mcp-audit.log` (ts, tool, args, result) and validate `slug` with `^[a-z0-9-]{1,60}$`.

| Tool | Input | Output |
|---|---|---|
| `get_status` | none | `{state, tick, counts, loop, models, quality, updatedAt}` (same contract as status.json) |
| `list_projects` | `{status?, limit?=50, offset?=0, includeQuarantined?=false}` | `{total, items:[{slug,title,status,deployed,buildPassed,quarantined,updatedAt,lastModel}]}` |
| `get_project` | `{slug}` | `{project, receipt, verify, quality, urls}` |
| `queue_idea` | `{title, description, category, stack?, aesthetic?, constraints?, features?, priority?}` | `{slug, status:"queued"}` — dedup/validation, atomic write |
| `retry_project` | `{slug, reason?, model?}` | `{slug, status:"needs-iteration", queuedAt}` — refuses if `building` |
| `pause_loop` | `{reason?}` | `{enabled:false, lastRun, lastSlug}` — takes effect next tick |
| `resume_loop` | none | `{enabled:true, nextRun}` |
| `get_logs` | `{slug?, lines?=100}` | `{logPath, tail}` |
| `run_check_models` | `{models?}` | `{results:[{model, ok, why}]}` — read-only, no health writes |

Rollout: ship read-only tools first (`get_status`, `list_projects`, `get_project`, `get_logs`), then mutating tools once audit log + token check are verified. The MCP server calls the same `lib/run.mjs` helpers and `buildStatus()` so there is one source of truth.
