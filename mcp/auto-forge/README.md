# auto-forge MCP server (read-only)

A local stdio MCP server over the auto-forge state on disk: `site/status.json`,
`projects.json`, `projects/<slug>/receipt.json` and `logs/`. It uses the official
`@modelcontextprotocol/sdk` (Node ESM, stdio transport). There is no HTTP mode, no network
listener, no mutating tool, and it never reads environment variables or secrets.

## Run

```bash
node mcp/auto-forge/server.mjs   # speaks JSON-RPC 2.0 over stdin/stdout
npm run mcp:test                 # handshake, tools/list, one call per tool, bad-slug check
```

The process stays open until stdin closes. Logs go to stderr only, never stdout.

## Client config

Claude Code / OpenCode style stdio MCP config (no secrets, absolute paths):

```json
{
  "mcp": {
    "auto-forge": {
      "type": "local",
      "command": "node",
      "args": ["/Volumes/DevSSD/fore/lab/auto-forge/mcp/auto-forge/server.mjs"],
      "enabled": true
    }
  }
}
```

For Claude Code project `.mcp.json`:

```json
{
  "mcpServers": {
    "auto-forge": {
      "command": "node",
      "args": ["/Volumes/DevSSD/fore/lab/auto-forge/mcp/auto-forge/server.mjs"]
    }
  }
}
```

## Tools

All four tools are annotated `readOnlyHint: true` and return one JSON text block.

### `get_status`

Input: none. Output: the content of `site/status.json`.

```json
{}
```

```json
{
  "total": 244,
  "counts": { "done": 235, "needs-human": 9 },
  "quality": { "checked": 10, "quarantined": [] },
  "projects": [{ "slug": "void-typist", "status": "done", "deployed": true }],
  "today": { "date": "2026-12-16", "ranToday": true, "buildPassed": true, "deployed": true },
  "updatedAt": "2026-12-16T02:00:00.000Z"
}
```

### `list_projects`

Input: `{status?, limit?=50, offset?=0, includeQuarantined?=false}`. `limit` is 1..500.
Quarantined rows are excluded unless `includeQuarantined` is true. `total` counts rows
after filtering.

```json
{ "status": "done", "limit": 2, "offset": 0, "includeQuarantined": false }
```

```json
{
  "total": 244,
  "items": [
    {
      "slug": "void-typist",
      "title": "Void Typist",
      "status": "done",
      "deployed": true,
      "quarantined": false,
      "qualityStatus": "ok",
      "updatedAt": "2026-08-28T18:51:12.294Z",
      "lastModel": null
    }
  ]
}
```

### `get_project`

Input: `{slug}` where `slug` matches `^[a-z0-9-]{1,60}$`. Unknown or invalid slugs return
a tool error (`isError: true` or JSON-RPC `-32602` validation error).

```json
{ "slug": "void-typist" }
```

```json
{
  "project": { "slug": "void-typist", "title": "Void Typist", "status": "done", "quality": { "status": "ok" } },
  "receipt": { "slug": "void-typist", "model": "opencode/deepseek-v4.1-flash-free", "buildPassed": true, "verify": { "ok": true } },
  "verify": { "ok": true },
  "quality": { "status": "ok", "checks": [], "at": "2026-12-15T11:35:13.073Z" },
  "urls": { "live": "https://auto-forge.uft1.com/p/void-typist/" }
}
```

`receipt` is `null` when `projects/<slug>/receipt.json` is missing.

### `get_logs`

Input: `{lines?=100}` clamped to 1..500. Output: tail of `logs/watchdog.log` and of the
newest `logs/YYYY-MM-DD.log` tick log (by mtime). Values that look like tokens, keys,
secrets, passwords, bearer credentials or bot tokens are replaced with `[redacted]`.

```json
{ "lines": 3 }
```

```json
{
  "lines": 3,
  "watchdog": {
    "path": "logs/watchdog.log",
    "exists": true,
    "tail": [
      "2026-12-16T02:00:29.821Z repair gallery drift: rebuild gallery + status",
      "2026-12-16T02:00:29.821Z repair stale site/status.json → buildStatus() + deployWorker()"
    ]
  },
  "tick": { "path": "logs/2026-10-27.log", "exists": true, "tail": ["..."] }
}
```

## Planned mutating tools (not implemented)

`queue_idea`, `retry_project`, `pause_loop`, `resume_loop` and `run_check_models` are
planned in `docs/AUTONOMY-PLAN.md` section 6. They stay out of this server until the audit
log (`logs/mcp-audit.log`: ts, tool, args, result) and token/authorization checks are in
place; when added, they must validate `slug` with `^[a-z0-9-]{1,60}$` and go through the
shared `lib/run.mjs` helpers and `buildStatus()`.

## Files

- `server.mjs` — the MCP server.
- `test.mjs` — spawns the server over stdio, runs `initialize`, `tools/list` (must be
  exactly 4 tools), calls each tool once against the real repo files, checks a bad slug is
  rejected, exits non-zero on failure.
