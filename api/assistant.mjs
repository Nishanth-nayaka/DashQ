import { assistantResult } from "../lib/api-handlers.mjs";

export default async function handler(request) {
  if (request.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "POST" } });
  let payload;
  try { payload = await request.json(); }
  catch { return Response.json({ error: "Could not complete the AI comparison. Check the question and try again." }, { status: 400 }); }
  const result = await assistantResult(payload);
  return Response.json(result.body, { status: result.status });
}
