import { healthResult } from "../lib/api-handlers.mjs";

export default function handler(request) {
  if (request.method !== "GET") return Response.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "GET" } });
  const result = healthResult();
  return Response.json(result.body, { status: result.status });
}
