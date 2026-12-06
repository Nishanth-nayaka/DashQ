import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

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

const server = createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/health" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ aiConfigured: Boolean(process.env.GROQ_API_KEY) }));
    return;
  }
  if (url.pathname === "/api/assistant" && req.method === "POST") {
    if (!process.env.GROQ_API_KEY) {
      res.writeHead(503, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "AI is not configured. Add GROQ_API_KEY to your local .env file." }));
      return;
    }
    try {
      const { question, products } = await bodyOf(req);
      if (typeof question !== "string" || !question.trim() || question.length > 1200 || !Array.isArray(products) || products.length > 12) throw new Error("Please send a short question and up to twelve products.");
      const safeProducts = products.map(p => ({ name: String(p.name).slice(0, 120), category: String(p.category).slice(0, 60), price: Number(p.price), rating: Number(p.rating), reviews: Number(p.reviews), connection: String(p.connection).slice(0, 100), battery: String(p.battery).slice(0, 100), weight: String(p.weight).slice(0, 40), bestFor: String(p.bestFor).slice(0, 100) }));
      const abort = new AbortController();
      const timer = setTimeout(() => abort.abort(), 30000);
      let response;
      try {
        response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST", signal: abort.signal,
          headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({ model: process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-120b", max_completion_tokens: 700, messages: [
            { role: "system", content: "You are DashQ's shopping discovery assistant. Compare only fields explicitly present in the supplied fictional demo catalog data. All price values are Indian rupees (INR); format them with the ₹ symbol. Explain practical trade-offs and cite product names and listed prices. Never infer latency, compatibility, reliability, or behavior from a connection type or bestFor label. Do not treat an omitted feature as proof that the feature is absent. Never invent features, stock, delivery promises, or current market facts. If the data does not answer part of a question, say the demo data does not specify it. Keep the answer concise and useful. This is an independent demonstration." },
            { role: "user", content: `Question: ${question.trim()}\n\nDemo products (JSON): ${JSON.stringify(safeProducts)}` }
          ] })
        });
      } finally { clearTimeout(timer); }
      if (!response.ok) {
        const providerResult = await response.json().catch(() => ({}));
        const providerError = providerResult.error || {};
        const code = providerError.code || providerError.type || "";
        const detail = String(providerError.message || "").toLowerCase();
        let message = "The AI provider could not answer right now. Please try again.";
        let clientStatus = 502;
        if (response.status === 401 || code === "invalid_api_key" || code === "authentication_error") {
          message = "Groq rejected the API credentials. Check GROQ_API_KEY in your local .env file.";
          clientStatus = 503;
        } else if (["insufficient_quota", "credit_balance_exhausted", "quota_exceeded", "billing_hard_limit_reached"].includes(code) || response.status === 402 || /insufficient quota|credit balance|billing quota|quota exceeded/.test(detail)) {
          message = "The Groq API account has exhausted its quota or credits. Check its usage and billing, then try again.";
          clientStatus = 503;
        } else if (response.status === 404 || ["model_not_found", "model_decommissioned"].includes(code) || (/model/.test(detail) && /not found|unavailable|decommissioned|not supported/.test(detail))) {
          message = "The configured GROQ_MODEL is unavailable or unsupported. Set it to an active Groq chat-completions model; DashQ will not switch models automatically.";
          clientStatus = 503;
        } else if (response.status === 429) {
          message = "The Groq API rate limit was reached. Wait briefly, then try again.";
          clientStatus = 503;
        } else if (response.status === 403) {
          message = "Groq denied this API request. Check the key's permissions and the account's access to the configured model.";
          clientStatus = 503;
        }
        res.writeHead(clientStatus, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: message }));
        return;
      }
      const result = await response.json();
      const content = result.choices?.[0]?.message?.content;
      const answer = (typeof content === "string" ? content : Array.isArray(content) ? content.map(item => item.text || "").join("\n") : "").trim();
      if (!answer) throw new Error("The AI provider returned no text.");
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ answer }));
    } catch (error) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: error.name === "AbortError" ? "The AI request timed out. Try again." : "Could not complete the AI comparison. Check the question and try again." }));
    }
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
