const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "openai/gpt-oss-120b";
const SYSTEM_PROMPT = "You are DashQ's shopping discovery assistant. Compare only fields explicitly present in the supplied fictional demo catalog data. All price values are Indian rupees (INR); format them with the ₹ symbol. Explain practical trade-offs and cite product names and listed prices. Never infer latency, compatibility, reliability, or behavior from a connection type or bestFor label. Do not treat an omitted feature as proof that the feature is absent. Never invent features, stock, delivery promises, or current market facts. If the data does not answer part of a question, say the demo data does not specify it. Keep the answer concise and useful. This is an independent demonstration.";

export function healthResult(env = process.env) {
  return { status: 200, body: { aiConfigured: Boolean(env.GROQ_API_KEY) } };
}

export async function assistantResult(payload, env = process.env) {
  if (!env.GROQ_API_KEY) {
    return { status: 503, body: { error: "AI is not configured. Add GROQ_API_KEY to the server environment." } };
  }

  try {
    const { question, products } = payload || {};
    if (typeof question !== "string" || !question.trim() || question.length > 1200 || !Array.isArray(products) || products.length > 12) {
      throw new Error("Please send a short question and up to twelve products.");
    }
    const safeProducts = products.map(p => ({
      name: String(p.name).slice(0, 120), category: String(p.category).slice(0, 60),
      price: Number(p.price), rating: Number(p.rating), reviews: Number(p.reviews),
      connection: String(p.connection).slice(0, 100), battery: String(p.battery).slice(0, 100),
      weight: String(p.weight).slice(0, 40), bestFor: String(p.bestFor).slice(0, 100)
    }));
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 30000);
    let response;
    try {
      response = await fetch(GROQ_ENDPOINT, {
        method: "POST", signal: abort.signal,
        headers: { Authorization: `Bearer ${env.GROQ_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: env.GROQ_MODEL?.trim() || DEFAULT_MODEL,
          max_completion_tokens: 700,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: `Question: ${question.trim()}\n\nDemo products (JSON): ${JSON.stringify(safeProducts)}` }
          ]
        })
      });
    } finally { clearTimeout(timer); }

    if (!response.ok) {
      const providerResult = await response.json().catch(() => ({}));
      const providerError = providerResult.error || {};
      const code = providerError.code || providerError.type || "";
      const detail = String(providerError.message || "").toLowerCase();
      let message = "The AI provider could not answer right now. Please try again.";
      let status = 502;
      if (response.status === 401 || code === "invalid_api_key" || code === "authentication_error") {
        message = "Groq rejected the API credentials. Check GROQ_API_KEY in the server environment."; status = 503;
      } else if (["insufficient_quota", "credit_balance_exhausted", "quota_exceeded", "billing_hard_limit_reached"].includes(code) || response.status === 402 || /insufficient quota|credit balance|billing quota|quota exceeded/.test(detail)) {
        message = "The Groq API account has exhausted its quota or credits. Check its usage and billing, then try again."; status = 503;
      } else if (response.status === 404 || ["model_not_found", "model_decommissioned"].includes(code) || (/model/.test(detail) && /not found|unavailable|decommissioned|not supported/.test(detail))) {
        message = "The configured GROQ_MODEL is unavailable or unsupported. Set it to an active Groq chat-completions model; DashQ will not switch models automatically."; status = 503;
      } else if (response.status === 429) {
        message = "The Groq API rate limit was reached. Wait briefly, then try again."; status = 503;
      } else if (response.status === 403) {
        message = "Groq denied this API request. Check the key's permissions and the account's access to the configured model."; status = 503;
      }
      return { status, body: { error: message } };
    }

    const result = await response.json();
    const content = result.choices?.[0]?.message?.content;
    const answer = (typeof content === "string" ? content : Array.isArray(content) ? content.map(item => item.text || "").join("\n") : "").trim();
    if (!answer) throw new Error("The AI provider returned no text.");
    return { status: 200, body: { answer } };
  } catch (error) {
    return { status: 400, body: { error: error.name === "AbortError" ? "The AI request timed out. Try again." : "Could not complete the AI comparison. Check the question and try again." } };
  }
}
