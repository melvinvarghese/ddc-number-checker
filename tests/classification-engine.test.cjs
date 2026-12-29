const test = require("node:test");
const assert = require("node:assert/strict");
const { rankRules, normalize, tokens } = require("../classification-engine.js");

const rules = [
  { number: "150", heading: "Psychology", keywords: ["psychology", "cognitive psychology"] },
  { number: "330", heading: "Economics", keywords: ["economics", "personal finance", "finance"] },
  { number: "891.434", heading: "Hindi essays", keywords: ["hindi essays", "hindi essay", "essays in hindi"] },
  { number: "658.4", heading: "Human resources", keywords: ["human resources", "recruitment"] },
  { number: "004", heading: "Computer science", keywords: ["computer science", "computing"] }
];

test("explicit subject takes precedence over title fallback", () => {
  assert.equal(rankRules(rules, { subject: "personal finance", fallbackText: "" })[0].number, "330");
  assert.equal(rankRules(rules, { subject: "personal finance", fallbackText: "Cognitive Psychology" })[0].number, "330");
});

test("subject concepts match regardless of word order", () => {
  assert.equal(rankRules(rules, { subject: "essays Hindi" })[0].number, "891.434");
});

test("common grammatical variants are normalised", () => {
  assert.equal(rankRules(rules, { subject: "Hindi essay" })[0].number, "891.434");
  assert.equal(rankRules(rules, { subject: "human resource recruitment" })[0].number, "658.4");
});

test("title is used only when no subject was supplied", () => {
  assert.equal(rankRules(rules, { subject: "", fallbackText: "Cognitive Psychology" })[0].number, "150");
});

test("empty input does not produce classifications", () => {
  assert.deepEqual(rankRules(rules, { subject: "", fallbackText: "" }), []);
});

test("unrelated concepts do not match", () => {
  assert.deepEqual(rankRules(rules, { subject: "Malayalam essay" }), []);
});

test("language hints can disambiguate a subject phrase", () => {
  assert.equal(rankRules(rules, { subject: "essay", hints: ["hindi essays"] })[0].number, "891.434");
});

test("ranked results are deterministic when scores tie", () => {
  const result = rankRules([
    { number: "330.1", heading: "Economics A", keywords: ["economics"] },
    { number: "330", heading: "Economics B", keywords: ["economics"] }
  ], { subject: "economics" });
  assert.deepEqual(result.map(x => x.number), ["330", "330.1"]);
});

test("Malayalam words keep their vowel signs and stay whole", () => {
  assert.equal(normalize("മലയാള കവിത"), "മലയാള കവിത");
  assert.deepEqual(tokens("മലയാള കവിത"), ["മലയാള", "കവിത"]);
});

test("a Malayalam keyword does not match a different Malayalam word", () => {
  const malayalamRules = [{ number: "894.8121", heading: "Malayalam poetry", keywords: ["മലയാള കവിത"] }];
  assert.equal(rankRules(malayalamRules, { subject: "മലയാള കവിത" })[0].number, "894.8121");
  assert.deepEqual(rankRules(malayalamRules, { subject: "കലാ വിതരണം" }), []);
});

test("related topics require more than one shared word for multi-word queries", () => {
  const { relatedTopics } = require("../classification-engine.js");
  const topics = [
    { number: "155.4", heading: "Child psychology", keywords: ["childhood development"] },
    { number: "614.47", heading: "Vaccination", keywords: ["childhood vaccination"] },
    { number: "006.3", heading: "Artificial intelligence", keywords: ["machine learning"] }
  ];
  assert.deepEqual(relatedTopics(topics, "childhood vaccination").map(rule => rule.number), ["614.47"]);
  assert.deepEqual(relatedTopics(topics, "intelligense").map(rule => rule.number), ["006.3"]);
});
