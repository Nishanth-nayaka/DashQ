import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { assistantResult, healthResult } from "./lib/api-handlers.mjs";

const root = dirname(fileURLToPath(import.meta.url));
try { process.loadEnvFile(resolve(root, ".env")); } catch (error) { if (error.code !== "ENOENT") throw error; }
const staticRoot = resolve(root, "dist");
let useDist = true;
try { await stat(staticRoot); } catch { useDist = false; }
const contentTypes = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml" };

async function bodyOf(request) {
  let raw = "";
  for await (const chunk of request) { raw += chunk; if (raw.length > 12000) throw new Error("Request too large"); }
  return JSON.parse(raw || "{}");
}

function sendJson(res, result) {
  res.writeHead(result.status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(result.body));
}

const server = createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/health" && req.method === "GET") {
    sendJson(res, healthResult());
    return;
  }
  if (url.pathname === "/api/assistant" && req.method === "POST") {
    try { sendJson(res, await assistantResult(await bodyOf(req))); }
    catch { sendJson(res, { status: 400, body: { error: "Could not complete the AI comparison. Check the question and try again." } }); }
    return;
  }
  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); res.end(); return; }
  const base = useDist ? staticRoot : resolve(root, "public");
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === "/") pathname = "/index.html";
  const file = resolve(base, `.${pathname}`);
  if (!file.startsWith(base + sep)) { res.writeHead(403); res.end(); return; }
  try {
    const data = await readFile(file);
    res.writeHead(200, { "Content-Type": contentTypes[extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(req.method === "HEAD" ? undefined : data);
  } catch { res.writeHead(404); res.end("Not found"); }
});

const port = Number(process.env.PORT || 4173);
server.listen(port, "127.0.0.1", () => console.log(`DashQ ready at http://127.0.0.1:${port}`));
