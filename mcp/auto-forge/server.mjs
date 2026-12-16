#!/usr/bin/env node
// mcp/auto-forge/server.mjs — read-only stdio MCP server over the auto-forge state on disk.
// No mutations, no network listener, no env/secrets are read or returned.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const STATUS_FILE = path.join(ROOT, "site", "status.json");
const QUEUE_FILE = path.join(ROOT, "projects.json");
const PROJECTS_DIR = path.join(ROOT, "projects");
const LOGS_DIR = path.join(ROOT, "logs");
const HOST = "https://auto-forge.uft1.com";
const SLUG_RE = /^[a-z0-9-]{1,60}$/;

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const ok = (data) => ({ content: [{ type: "text", text: JSON.stringify(data, null, 2) }] });
const fail = (message) => ({ content: [{ type: "text", text: message }], isError: true });

function tailFile(file, lines) {
  if (!fs.existsSync(file)) return { path: path.relative(ROOT, file), exists: false, tail: [] };
  const text = fs.readFileSync(file, "utf8");
  const all = text.split(/\r?\n/);
  if (all.length && all[all.length - 1] === "") all.pop();
  return { path: path.relative(ROOT, file), exists: true, tail: all.slice(-lines).map(redact) };
}

// Redact values that look like credentials; env values are never read.
function redact(line) {
  return String(line)
    .replace(/\b\d{6,}:[A-Za-z0-9_-]{20,}\b/g, "[redacted]")
    .replace(/\b([A-Za-z0-9_]*(?:TOKEN|KEY|SECRET|PASSWORD|PASSWD|CREDENTIAL)[A-Za-z0-9_]*)\s*([=:])\s*("[^"]*"|'[^']*'|\S+)/gi, "$1$2[redacted]")
    .replace(/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]+/gi, "$1 [redacted]")
    .replace(/\b(?:sk|ghp|gho|ghs|ghu|github_pat|xox[abprs]|AKIA)[-_A-Za-z0-9]{6,}\b/g, "[redacted]")
    .replace(/(https?:\/\/[^\s:@/]+:)[^\s@/]+@/g, "$1[redacted]@");
}

function newestTickLog() {
  let names = [];
  try { names = fs.readdirSync(LOGS_DIR).filter((f) => /^\d{4}-\d{2}-\d{2}\.log$/.test(f)); } catch { return null; }
  let best = null, bestM = -1;
  for (const f of names) {
    let m = 0;
    try { m = fs.statSync(path.join(LOGS_DIR, f)).mtimeMs; } catch {}
    if (m > bestM || (m === bestM && best && f > best)) { best = f; bestM = m; }
  }
  return best ? path.join(LOGS_DIR, best) : null;
}

const server = new McpServer({ name: "auto-forge", version: "1.0.0" });

server.registerTool("get_status", {
  description: "Return the current auto-forge status contract from site/status.json.",
  annotations: { readOnlyHint: true },
}, async () => {
  try { return ok(readJson(STATUS_FILE)); }
  catch (e) { return fail(`status unavailable: ${e.message}`); }
});

server.registerTool("list_projects", {
  description: "List auto-forge projects, optionally filtered by status and quarantined flag.",
  inputSchema: {
    status: z.string().optional().describe("Exact project status, e.g. done, needs-iteration, needs-human"),
    limit: z.number().int().min(1).max(500).optional().describe("Page size, default 50"),
    offset: z.number().int().min(0).optional().describe("Page offset, default 0"),
    includeQuarantined: z.boolean().optional().describe("Include quarantined apps, default false"),
  },
  annotations: { readOnlyHint: true },
}, async ({ status, limit, offset, includeQuarantined }) => {
  try {
    const q = readJson(QUEUE_FILE);
    let rows = Array.isArray(q.projects) ? q.projects : [];
    if (!includeQuarantined) rows = rows.filter((p) => !p.quarantined);
    if (status) rows = rows.filter((p) => p.status === status);
    const total = rows.length;
    const page = rows.slice(offset ?? 0, (offset ?? 0) + (limit ?? 50));
    return ok({
      total,
      items: page.map((p) => ({
        slug: p.slug,
        title: p.title,
        status: p.status,
        deployed: !!p.deployed,
        quarantined: !!p.quarantined,
        qualityStatus: p.quality?.status || null,
        updatedAt: p.updatedAt || null,
        lastModel: p.lastModel || null,
      })),
    });
  } catch (e) { return fail(`projects unavailable: ${e.message}`); }
});

server.registerTool("get_project", {
  description: "Return one project row, its receipt.json if present, quality result and live URL.",
  inputSchema: { slug: z.string().regex(SLUG_RE, "slug must match ^[a-z0-9-]{1,60}$") },
  annotations: { readOnlyHint: true },
}, async ({ slug }) => {
  if (!SLUG_RE.test(slug)) return fail("invalid slug: must match ^[a-z0-9-]{1,60}$");
  try {
    const q = readJson(QUEUE_FILE);
    const project = (q.projects || []).find((p) => p.slug === slug);
    if (!project) return fail(`unknown slug: ${slug}`);
    let receipt = null;
    try { receipt = readJson(path.join(PROJECTS_DIR, slug, "receipt.json")); } catch {}
    return ok({
      project,
      receipt,
      verify: receipt?.verify ?? null,
      quality: project.quality ?? receipt?.quality ?? null,
      urls: { live: `${HOST}/p/${slug}/` },
    });
  } catch (e) { return fail(`project unavailable: ${e.message}`); }
});

server.registerTool("get_logs", {
  description: "Return the last lines of logs/watchdog.log and the newest tick log, with credential-like values redacted.",
  inputSchema: {
    lines: z.number().int().min(1).max(500).optional().describe("Lines per log, default 100, max 500"),
  },
  annotations: { readOnlyHint: true },
}, async ({ lines }) => {
  const n = Math.min(500, Math.max(1, lines ?? 100));
  const tick = newestTickLog();
  return ok({
    lines: n,
    watchdog: tailFile(path.join(LOGS_DIR, "watchdog.log"), n),
    tick: tick ? tailFile(tick, n) : { path: null, exists: false, tail: [] },
  });
});

const transport = new StdioServerTransport();
await server.connect(transport);
