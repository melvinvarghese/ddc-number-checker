// Run from the repository root with @huggingface/transformers@3.8.1 installed.
// Model from Xenova/all-MiniLM-L6-v2 (quantized sentence-transformers/all-MiniLM-L6-v2).
const fs = require("node:fs");
const vm = require("node:vm");
const { pipeline, env } = require("@huggingface/transformers");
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
  env.allowRemoteModels = false;
  const embed = await pipeline("feature-extraction", "./semantic/model", { dtype: "q8" });
  const texts = topics.map(rule => [rule.heading, ...rule.keywords.slice(0, 10)].join(". "));
  for (const [number, text] of Object.entries(descriptions)) {
    const rule = topics.find(topic => topic.number === number);
    if (!rule) throw new Error("Missing topic " + number);
    topics.push(rule);
    texts.push(text);
  }
  const vectors = [];
  for (let i = 0; i < texts.length; i += 16) {
    const batch = await embed(texts.slice(i, i + 16), { pooling: "mean", normalize: true });
    vectors.push(Buffer.from(batch.data.buffer, batch.data.byteOffset, batch.data.byteLength));
  }
  fs.writeFileSync("semantic/topics.f32", Buffer.concat(vectors));
  fs.writeFileSync("semantic/topics.json", JSON.stringify(topics.map(({number, heading}) => [number, heading])));
  console.log("Indexed", topics.length, "vectors for", rules.length + summaries.length, "topics");
}
build().catch(error => { console.error(error); process.exitCode = 1; });
