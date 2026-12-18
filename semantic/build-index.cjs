const fs = require("node:fs");
const vm = require("node:vm");
const { createHash } = require("node:crypto");
const { parseSummaryRules } = require("../classification-engine.js");

async function build() {
  const read = file => fs.readFileSync(file, "utf8");
  const definitions = read("app.js").split("const form = document.querySelector")[0];
  const rules = vm.runInNewContext(definitions + "\n" + read("subject-rules-extra.js") + "\nSUBJECT_RULES");
  const summaries = parseSummaryRules(read("docs/deweysummaries.md"));
  // Supplement short catalogue labels with plain-language descriptions.
  const descriptions = {
    "006.3": "Machines learning from data, computers that learn and make decisions",
    "153": "How people think, reason and remember things",
    "150": "Human behaviour, thoughts and emotions",
    "332": "Saving money, personal finance, household savings and managing money",
    "610": "Caring for patients, treating illness and keeping people healthy",
    "630": "Farming, growing food, raising livestock and cultivating land"
  };
  const topics = [...rules, ...summaries];
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const output = process.argv[2];
  if (!account || !token || !output) {
    throw new Error("Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN, then pass an output NDJSON path.");
  }
  const inputs = topics.map(rule => [rule, [rule.heading, ...rule.keywords].join(". ")]);
  for (const [number, text] of Object.entries(descriptions)) {
    const rule = topics.find(topic => topic.number === number);
    if (!rule) throw new Error("Missing topic " + number);
    inputs.push([rule, text]);
  }
  const vectors = [];
  for (let i = 0; i < inputs.length; i += 32) {
    const batch = inputs.slice(i, i + 32);
    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/@cf/baai/bge-small-en-v1.5`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ text: batch.map(([, text]) => text) })
    });
    const payload = await response.json();
    const embeddings = payload.result?.data;
    if (!response.ok || embeddings?.length !== batch.length || embeddings.some(vector => vector.length !== 384)) {
      throw new Error("Workers AI embedding request failed at batch " + i + " (HTTP " + response.status + ")");
    }
    for (const [index, [rule, text]] of batch.entries()) {
      const id = createHash("sha256").update(JSON.stringify([rule.number, rule.heading, text])).digest("hex");
      vectors.push(JSON.stringify({ id, values: embeddings[index], metadata: {
        number: rule.number, heading: rule.heading
      } }));
    }
  }
  fs.writeFileSync(output, vectors.join("\n") + "\n");
  console.log("Generated", vectors.length, "vectors for", topics.length, "topics");
}
build().catch(error => { console.error(error); process.exitCode = 1; });
