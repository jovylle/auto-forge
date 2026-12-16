#!/usr/bin/env node
// mcp/auto-forge/test.mjs — spawn the stdio MCP server, handshake, list tools, call each once.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const EXPECTED = ["get_logs", "get_project", "get_status", "list_projects"];

function assert(cond, msg) { if (!cond) throw new Error(msg); }
function parseText(res) {
  assert(!res.isError, `tool returned error: ${res.content?.[0]?.text}`);
  const text = res.content?.find((c) => c.type === "text")?.text;
  assert(typeof text === "string", "missing text content");
  return JSON.parse(text);
}

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [path.join(HERE, "server.mjs")],
  cwd: ROOT,
  stderr: "pipe",
});
const client = new Client({ name: "auto-forge-test", version: "1.0.0" });

let failed = false;
try {
  await client.connect(transport);
  console.log("PASS initialize", JSON.stringify(client.getServerVersion()));

  const { tools } = await client.listTools();
  const names = tools.map((t) => t.name).sort();
  assert(names.length === 4, `expected 4 tools, got ${names.length}: ${names.join(", ")}`);
  assert(JSON.stringify(names) === JSON.stringify(EXPECTED), `unexpected tools: ${names.join(", ")}`);
  assert(tools.every((t) => t.annotations?.readOnlyHint === true), "every tool must be read-only");
  console.log("PASS tools/list", names.join(", "));

  const status = parseText(await client.callTool({ name: "get_status", arguments: {} }));
  assert(typeof status.total === "number" && typeof status.updatedAt === "string", "get_status missing fields");
  console.log("PASS get_status", `total=${status.total} counts=${JSON.stringify(status.counts)}`);

  const list = parseText(await client.callTool({ name: "list_projects", arguments: { limit: 3 } }));
  assert(typeof list.total === "number" && Array.isArray(list.items), "list_projects shape");
  assert(list.items.length <= 3, "list_projects limit");
  assert(list.items.every((p) => p.slug && "quarantined" in p && "qualityStatus" in p), "list_projects item fields");
  console.log("PASS list_projects", `total=${list.total} first=${list.items[0]?.slug}`);

  const slug = list.items[0]?.slug || "tape-ghost-choir";
  const proj = parseText(await client.callTool({ name: "get_project", arguments: { slug } }));
  assert(proj.project?.slug === slug, "get_project slug mismatch");
  assert(proj.urls?.live === `https://auto-forge.uft1.com/p/${slug}/`, "get_project live url");
  assert("receipt" in proj && "quality" in proj, "get_project missing receipt/quality");
  console.log("PASS get_project", `slug=${slug} live=${proj.urls.live} receipt=${proj.receipt ? "present" : "null"}`);

  const logs = parseText(await client.callTool({ name: "get_logs", arguments: { lines: 5 } }));
  assert(logs.lines === 5 && Array.isArray(logs.watchdog?.tail) && logs.watchdog.tail.length <= 5, "get_logs watchdog tail");
  assert(Array.isArray(logs.tick?.tail), "get_logs tick tail");
  console.log("PASS get_logs", `watchdog=${logs.watchdog.tail.length} lines, tick=${logs.tick.tail.length} lines`);

  let bad;
  try { bad = await client.callTool({ name: "get_project", arguments: { slug: "../etc/passwd" } }); }
  catch { bad = { isError: true }; }
  assert(bad.isError === true, "bad slug must return an error");
  console.log("PASS bad-slug rejected", bad.content?.[0]?.text?.slice(0, 80) || "protocol error");
} catch (e) {
  failed = true;
  console.error("FAIL", e.message);
} finally {
  try { await client.close(); } catch {}
}
process.exit(failed ? 1 : 0);
