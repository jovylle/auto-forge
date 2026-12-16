# auto-forge
A daily bot that builds small web apps and publishes them at https://auto-forge.uft1.com.
One tick per day picks an idea (or continues a failed one), scaffolds it, has a coding model
write the app, checks it in headless Chrome, rebuilds the gallery and deploys it. Design notes
are in [docs/AUTONOMY-PLAN.md](docs/AUTONOMY-PLAN.md).

```mermaid
flowchart LR
  cron["Hermes cron 09:00 Asia/Manila"] --> daily["node daily.mjs"]
  daily --> idea["continue or new idea"]
  idea --> worker["opencode worker<br/>model chain, paid repair"]
  worker --> verify["verify + quality gate<br/>headless Chrome"]
  verify --> gallery["build-gallery + build-status"]
  gallery --> deploy["Worker deploy auto-forge-gallery"]
  deploy --> commit["git commit, push on master"]
  wd["Hermes cron 10:00 watchdog"] --> repair["scripts/watchdog.mjs<br/>local repairs + Telegram alerts"]
  repair --> gallery
```
## What a tick does
1. **Loop check.** `loop.json` with `enabled: false` skips the tick. A lock in `logs/.tick.lock`
   (pid + startedAt, released on exit) stops two ticks overlapping.
2. **Decide.** `lib/ideas.mjs` continues an unfinished row (`continuing`, `needs-iteration` under
   the retry cap, `queued`, `building` older than 24h, `needs-human` with under one retry), else
   generates a new idea (35% seed pool from `seeds.json`, 65% model, dedup checked). `--new`
   forces a new idea; `--only <slug>` rebuilds one project.
3. **Scaffold.** `lib/scaffold.mjs` writes `SPEC.md` and either a plain `html` skeleton
   (`index.html`, `style.css`, `app.js`) or a `vite` React + TypeScript + Tailwind project.
4. **Build.** Spawns the opencode binary (`OPENCODE_BIN`, default `~/.local/bin/opencode`) with
   `run <prompt> --standalone --auto --agent build --format json --model <model>`, cwd
   `projects/<slug>/`, prompt from `prompts/worker-html.md` or `worker-vite.md`. Each attempt is
   appended to `logs/<slug>.log`. Root files a worker overwrote are restored (`README.md`) or
   moved into the project (`index.html`, `app.js`, `style.css`).
5. **Verify and quality gate** (`lib/verify.mjs`).
   - Static: vite runs `npm install` if needed then `npm run build` and serves `dist/`; html
     must not be the untouched scaffold and local `src`/`href` refs must exist.
   - Browser (global Playwright + system Chrome, `channel: "chrome"`) at 375x812 and 1280x800:
     fail on page/console errors (asset/favicon 404 and audio-autoplay noise ignored), require
     non-blank content and one visible control, click the first control, press ArrowRight, drag
     the main canvas, then try fallbacks (drag-drop, form fill, other buttons, content
     click/drag). Require a DOM mutation or canvas pixel change, and fail if the main canvas is
     blank (transparent or one colour) after interaction.
   - A 1280px screenshot goes to `projects/<slug>/.factory/smoke.png`. `quality: {status, checks,
     at, screenshot?}` is stored on the project row, in `receipt.json` and in the run manifest.
     If Playwright or Chrome is missing, only the static verdict is used.
6. **Outcome.** Pass: `status: "done"`, `buildPassed: true`, `receipt.json` (copied to
   `.factory/receipt.json`) and run manifest `site/runs/YYYY-MM-DD.json` (+ `latest.json`). Fail:
   if every attempt was a provider refusal the row goes `needs-iteration` without burning a
   retry; otherwise `retries` grows and at `maxRetries` (3) it parks `needs-human`.
7. **Publish final state.** `scripts/build-gallery.mjs` builds `site/` and `web/data.js`, then
   `deploy/cloudflare.mjs` runs `npx wrangler deploy`. `loop.json` gets `lastRun` and `lastSlug`,
   `scripts/build-status.mjs` rebuilds `site/status.json`, and the Worker is deployed again if
   the first deploy worked. `scripts/ensure-af-dns.mjs` sets the alias.
8. **Commit and push.** `git add` on `projects.json`, `projects/<slug>`, `site`, `logs`,
   `model-health.json`, `loop.json`, `web/data.js` (ignored paths such as `logs/` and
   `node_modules` stay untracked). Message: `feat(auto): <slug> — <title>` on pass,
   `chore(auto): <slug> attempt — needs fix` on fail. Pushes only on branch `master` with a
   remote, and not when `AUTO_FORGE_NO_PUSH` is set (commit stays local). A rejected push runs
   `git pull --rebase` and retries once. After a push it runs `gh workflow run daily.yml --ref
   master`. Last it calls `~/.hermes/scripts/auto-forge-notify.sh` (best effort).

`site/status.json` is built after the final state is on disk: `total`, `counts` (quarantined
excluded, plus a `quarantined` count), `quality`, `projects`, `loop`, `health`, `logs`, `today`
(derived fresh from `site/runs/`, `projects.json`, `loop.json`), `worker`, alias URLs, `updatedAt`.
## Deploy and publishing
- **Live target:** Cloudflare Worker `auto-forge-gallery` (`wrangler.jsonc`), assets from
  `./site`, custom domain `auto-forge.uft1.com`, apps at `/p/<slug>/`. `deployWorker()` uses
  `CLOUDFLARE_API_TOKEN` when `lib/cf-token.mjs` finds it (exposed only to that wrangler
  process), else the stored wrangler OAuth login.
- `config.deploy.targets` is `["worker", "cloudflare"]`; the second is the legacy Cloudflare
  Pages project `auto-forge`, kept only for the old `af.uft1.com` / `<slug>-af.uft1.com`
  aliases. `deploy/ghpages.mjs` exists but is not a configured target.
- `.github/workflows/daily.yml` is publish-only: on a daily cron (`0 1 * * *` UTC) or
  `workflow_dispatch` it runs `npm run build:gallery` and uploads/deploys `site` to GitHub
  Pages. It does not run a tick and needs no `OPENCODE_API_KEY`.
## Models (`config.mjs`)
Free: `buildChain` entries `opencode/deepseek-v4.1-flash-free` (Zen), `opencode-go/beam-free`,
`opencode/beam-free` (Zen), `opencode-go/muse-ember-1.1-free`, `opencode-go/subq-savant-1.4-free`,
and `idea` = `opencode-go/beam-free`. Paid: `buildChain` entry, `repairModel` and `ideaFallback`
all `opencode-go/deepseek-v4.1-flash#high`, plus `smart` = `opencode-go/glm-5.2` (not used by
the tick loop).

`idea` and `ideaFallback` are tried in order, live models first, then the seed pool. `daily.mjs`
starts with `pickModelWithBreaker()` and still tries every chain model in order within the same
run. A failed build (not a provider refusal or empty output) gets one repair retry with
`repairModel`, given the verifier reason, if attempts took under 30 min.

Circuit breaker and health (`lib/health.mjs`, `model-health.json`): hard failures (`Free usage
limit reached`, `Model unavailable`, `trains on request data`) demote a model for 20h; soft
failures demote after 2 consecutive fails (`breakerFails`) for 3 days (`breakerCooldownMs`);
infra errors (invalid config, expired key, daemon start timeout) are stamped but do not demote;
when all are demoted the one that failed longest ago goes first. `scripts/check-models.mjs` pings
idea and chain models (240s timeout) and seeds `model-health.json` with confirmed hard failures.
## Watchdog, audit, quarantine
- `scripts/watchdog.mjs` is pure Node, no model. Silent when green; `--dry-run` prints JSON and
  writes nothing. Repairs go to `logs/watchdog.log` and `projects.json` `lastRepair`: reset an
  orphaned `building` row (over 30 min, no live tick lock) to `needs-iteration`; rebuild a
  missing receipt or run manifest for `done` rows; fix `loop.json` `lastRun` behind the newest
  receipt; keep delisted or policy-rejected models demoted; rebuild gallery on drift; rebuild
  gallery when a quarantined app's local copy or live URL 404s; rebuild status and redeploy.
- Alert-only findings go to Telegram via `~/.hermes/scripts/auto-forge-notify.sh`, deduped by a
  hash in `loop.json` `notifyHash`, with one recovery message when green again: status not `ok`,
  today's tick missing or failed (provider-only failures excluded), a built app not deployed, no
  new `done` app for two days, a `needs-human` row from the last 24h, every chain model demoted,
  quarantine count up by more than 2 in a day, missing notify script, unwritable `logs/` or repo
  root, missing Cloudflare credentials.
- `scripts/audit-apps.mjs` re-checks every `done` + deployed app at its live URL (falling back
  to the local `site/p/<slug>` copy) with the same browser gate, 4 at a time. Writes
  `reports/quality-YYYY-MM-DD.json`; `--apply` stores per-slug `quality` in `projects.json`. It
  never quarantines or unquarantines.
- `scripts/repair-app.mjs <slug>` makes one bounded repair attempt with `repairModel` and re-runs
  the smoke gate. Pass clears `quarantined` and redeploys; fail sets `quarantined: true` and
  `quarantineReason`. Quarantined apps leave the gallery grid, feeds and counts, but `/p/<slug>/`
  stays reachable with a fixed "known broken, being repaired" banner injected into the deployed
  copy only (source files untouched).
## Cron (Hermes)
All jobs are `no-agent` scripts in this directory, no Hermes model involved: `auto-forge daily`
(`0 9 * * *` Asia/Manila) → `~/.hermes/scripts/auto-forge-daily.sh` runs
`node scripts/check-models.mjs` (best effort, 240s cap) then `node daily.mjs`; `auto-forge notify`
(`15 9 * * *`) → `auto-forge-notify.sh` sends the daily summary; `auto-forge watchdog`
(`0 10 * * *`) → `auto-forge-watchdog.sh` runs `node scripts/watchdog.mjs`.
## Where things live
`projects.json` is the queue/state (status, quality, quarantined, lastModel, lastRepair).
`projects/<slug>/` holds source, `receipt.json` and `.factory/` (worker result, smoke.png).
`site/` holds the built gallery, `/p/<slug>/` copies, `runs/` manifests and `status.json`, and is
committed on master. `logs/` (tick, per-slug and `watchdog.log`) stays on disk, untracked.
`loop.json` holds enabled, schedule, lastRun, lastSlug, notifyHash. `model-health.json` holds
breaker state; `reports/` audit reports; `web/` gallery shell and `data.js`.
## Commands
```bash
node daily.mjs                    # one full tick (npm run daily)
node daily.mjs --dry-run          # preview without building (npm run daily:dry)
node daily.mjs --status           # queue summary (npm run status)
node daily.mjs --pick-model       # print which model the breaker picks next
node daily.mjs --only <slug>      # rebuild one project; --new forces a new idea
npm run build:gallery             # rebuild web/data.js and site/ from projects.json
node scripts/build-status.mjs     # regenerate site/status.json
node scripts/watchdog.mjs --dry-run   # show repairs/alerts without writing or notifying
node scripts/audit-apps.mjs [--apply] # browser audit of done+deployed apps
node scripts/repair-app.mjs <slug> [--reason "..."] [--no-deploy]
node scripts/check-models.mjs     # ping idea and chain models, update model-health.json
node lib/ideas.mjs --once         # generate one idea and print it
npx wrangler deploy               # deploy the Worker from ./site (npm run deploy is legacy Pages)
node mcp/auto-forge/server.mjs    # read-only MCP server over stdio (mcp/auto-forge/README.md)
npm run mcp:test                  # MCP server handshake and tool smoke test
```
## Honest limits
- Free models are not guaranteed: IDs get delisted, quota-walled or policy-rejected, which is
  why there is a chain, a paid fallback and a paid repair model.
- The quality gate shows an app loads, has controls and reacts without errors; it does not show
  the app is good, useful or matches its spec.
- Browser checks need global Playwright and Chrome; without them only static checks run.
- Some apps were repaired once by a model; one was finished by a human.
- A failed tick or repair can leave an app quarantined or `needs-human`; the watchdog only alerts
  on those, it does not fix app code.
