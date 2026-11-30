const test = require("node:test");
const assert = require("node:assert/strict");

function loadWith(existing) {
  delete require.cache[require.resolve("../subject-rules-extra.js")];
  globalThis.SUBJECT_RULES = existing;
  const api = require("../subject-rules-extra.js");
  delete globalThis.SUBJECT_RULES;
  return api;
}

test("every extra rule has a valid DDC number, heading, keywords and description", () => {
  const { EXTRA_SUBJECT_RULES } = loadWith([]);
  assert.ok(EXTRA_SUBJECT_RULES.length > 0);
  for (const rule of EXTRA_SUBJECT_RULES) {
    assert.match(rule.number, /^\d{3}(?:\.\d+)?$/, rule.number);
    assert.ok(rule.heading && rule.description, rule.number);
    assert.ok(Array.isArray(rule.keywords) && rule.keywords.length > 0, rule.number);
  }
});

test("extra rules do not repeat a number and heading pair", () => {
  const { EXTRA_SUBJECT_RULES } = loadWith([]);
  const keys = EXTRA_SUBJECT_RULES.map(rule => rule.number + "|" + rule.heading);
  assert.equal(new Set(keys).size, keys.length);
});

test("new numbers are added to the rule list", () => {
  const rules = [];
  loadWith(rules);
  assert.ok(rules.some(rule => rule.number === "658.3"));
});

test("a rule with the same number and heading extends the existing keywords", () => {
  const rules = [{ number: "658.8", heading: "Marketing", keywords: ["marketing"], description: "x" }];
  loadWith(rules);
  const marketing = rules.filter(rule => rule.number === "658.8");
  assert.equal(marketing.length, 1);
  assert.ok(marketing[0].keywords.includes("marketing"));
  assert.ok(marketing[0].keywords.includes("marketing management"));
});

test("a number that exists under a different heading is left alone", () => {
  const rules = [{ number: "658.3", heading: "Other heading", keywords: ["other"], description: "x" }];
  loadWith(rules);
  const same = rules.filter(rule => rule.number === "658.3");
  assert.equal(same.length, 1);
  assert.deepEqual(same[0].keywords, ["other"]);
});
