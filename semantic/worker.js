export function filterMatches(matches) {
  const ranked = matches
    .filter(match => match.metadata?.number && match.metadata?.heading && Number.isFinite(match.score))
    .sort((left, right) => right.score - left.score);
  if (!ranked.length) return [];

  // BGE scores are similarities, not probabilities. Require both a strong
  // match and proximity to the best result, then collapse repeated vectors.
  const minimum = Math.max(0.70, ranked[0].score - 0.14);
  const seen = new Set();
  const topics = [];
  for (const { score, metadata: { number, heading } } of ranked) {
    if (score < minimum || topics.length === 3) break;
    const key = heading.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    topics.push({ number, heading });
  }
  return topics;
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== "/search") {
      return Response.json({ error: "Not found" }, { status: 404 });
    }
    const origin = request.headers.get("Origin");
    if (origin && !env.ALLOWED_ORIGINS.split(",").map(value => value.trim()).includes(origin)) {
      return Response.json({ error: "Origin not allowed" }, { status: 403 });
    }
    const headers = new Headers({
      Vary: "Origin",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    if (origin) headers.set("Access-Control-Allow-Origin", origin);
    const json = (value, status = 200) => Response.json(value, { status, headers });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return json({ error: "Use POST" }, 405);
    let subject;
    try {
      subject = (await request.json())?.subject;
    } catch {
      return json({ error: "Invalid JSON" }, 400);
    }
    if (typeof subject !== "string" || !subject.trim() || subject.length > 300) {
      return json({ error: "Enter a subject of up to 300 characters" }, 400);
    }
    try {
      const { data } = await env.AI.run("@cf/baai/bge-small-en-v1.5", {
        text: [subject.trim()]
      });
      const { matches } = await env.TOPICS.query(data[0], {
        topK: 10, returnMetadata: "all"
      });
      return json({ matches: filterMatches(matches) });
    } catch {
      return json({ error: "Semantic search unavailable" }, 502);
    }
  }
};
