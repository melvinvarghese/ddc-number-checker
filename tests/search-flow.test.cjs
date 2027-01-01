const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const engine = require("../classification-engine.js");
const oclc = require("../oclc-reference.js");
const read = file => fs.readFileSync(path.join(__dirname, "..", file), "utf8");

const rules = vm.runInNewContext(read("app.js").split("const form = document.querySelector")[0] + "\n" + read("subject-rules-extra.js") + "\nSUBJECT_RULES");
const summaries = engine.parseSummaryRules(read("docs/deweysummaries.md"));
const oclcEntries = oclc.decode(JSON.parse(read("docs/oclc-abridged15-index.json")));
const sources = [rules, summaries, phrase => oclc.search(oclcEntries, phrase)];

function best(subject, language = "", workType = "") {
  const form = engine.literaryForm(language, workType, sources);
  return engine.classify(rules, summaries, { subject, form }).ranked[0]?.number;
}

// Load a few top-level functions from app.js without a browser.
function appFunctions(names, context = {}) {
  const source = read("app.js").replace(/\r\n/g, "\n");
  const code = names.map(name => {
    const match = source.match(new RegExp("^(?:async )?function " + name + "\\([\\s\\S]*?\\n}\\n", "m"));
    assert.ok(match, name + " not found in app.js");
    return match[0];
  }).join("\n");
  return vm.runInNewContext(code + "\n({" + names.join(",") + "})", context);
}

test("a complete heading beats a broader partial match", () => {
  assert.equal(best("international relations"), "327");
  assert.equal(best("Museum science"), "069");
  assert.equal(best("linguistics"), "410");
  assert.equal(best("statistics"), "519.5");
  assert.equal(best("library management"), "025.1");
  assert.equal(best("Nursing"), "610.73");
  assert.equal(best("art of war"), "355");
});

test("computing and therapy subjects get their own numbers", () => {
  assert.equal(best("software engineering"), "005.1");
  assert.equal(best("computer algorithms"), "005.1");
  assert.equal(best("psychotherapy"), "616.8914");
  // Neighbouring subjects keep their numbers.
  assert.equal(best("engineering"), "620");
  assert.equal(best("computer science"), "004");
  assert.equal(best("machine learning algorithms"), "006.3");
  assert.equal(best("counselling"), "158.3");
});

test("author names match across initials, order and accents, but not different people", () => {
  const { sameAuthor } = appFunctions(["normalise", "sameAuthor"]);
  for (const [a, b] of [["Thomas Cormen", "Thomas H. Cormen"], ["Cormen, Thomas H.", "Thomas Cormen"], ["JK Rowling", "J. K. Rowling"],
    ["J. Austen", "Jane Austen"], ["Rowling", "J. K. Rowling"], ["Gabriel Garcia Marquez", "Gabriel García Márquez"],
    ["A. P. J. Abdul Kalam; Arun Tiwari", "Arun Tiwari"], ["ബെന്യാമിൻ", "ബെന്യാമിൻ"]]) assert.equal(sameAuthor(a, b), true, a + " / " + b);
  for (const [a, b] of [["John Smith", "Jane Smith"], ["Thomas A. Cormen", "Thomas H. Cormen"], ["Li", "Julia Child"],
    ["J. K.", "John King"], ["Thomas Cormen", ""]]) assert.equal(sameAuthor(a, b), false, a + " / " + b);
});

test("title lookup accepts a missing middle initial and rejects another author", async () => {
  const docs = [{ title: "Introduction to Algorithms", author_name: ["Thomas H. Cormen"], ddc: ["005.1"] }];
  const { lookupTitle } = appFunctions(["normalise", "sameAuthor", "lookupTitle"], {
    URLSearchParams, fetchJson: async () => ({ ok: true, json: async () => ({ docs }) })
  });
  const title = "Introduction to Algorithms";
  assert.equal((await lookupTitle({ title, author: "Thomas Cormen" })).ddc[0], "005.1");
  assert.ok(await lookupTitle({ title, author: "" }));
  assert.equal(await lookupTitle({ title, author: "Udi Manber" }), null);
});

test("a unique summary heading is promoted, a shared one is not", () => {
  const shared = [
    { number: "106", heading: "Organizations & management", keywords: [] },
    { number: "406", heading: "Organizations & management", keywords: [] },
    { number: "205", heading: "Religious ethics", keywords: [] }
  ];
  const broad = [{ number: "650", heading: "Management", keywords: ["management"] }, { number: "170", heading: "Ethics", keywords: ["ethics"] }];
  assert.equal(engine.classify(broad, shared, { subject: "Organizations & management" }).ranked[0].number, "650");
  const ethics = engine.classify(broad, shared, { subject: "Religious ethics" }).ranked;
  assert.deepEqual(ethics.map(rule => rule.number), ["205", "170"]);
});

test("a curated keyword still beats a same-named summary heading", () => {
  assert.equal(best("cosmology"), "520");
});

test("advertised Indian-language literature numbers are available", () => {
  assert.equal(best("Hindi fiction"), "891.433");
  assert.equal(best("Tamil poetry"), "894.8111");
  assert.equal(best("Bengali novels"), "891.443");
});

test("language and work type class a novel as literature, keeping the subject as an alternative", () => {
  assert.equal(best("desert survival migrant worker", "Malayalam", "fiction"), "894.8123");
  assert.equal(best("marriage and society", "English", "fiction"), "823");
  assert.equal(best("war", "French", "poetry"), "841");
  assert.equal(best("samurai", "Japanese", "fiction"), "895.6");
  const form = engine.literaryForm("English", "fiction", sources);
  const ranked = engine.classify(rules, summaries, { subject: "psychology", form }).ranked;
  assert.deepEqual(ranked.slice(0, 2).map(rule => rule.number), ["823", "150"]);
});

test("form does not override an explicit literature subject or other work types", () => {
  assert.equal(best("Malayalam fiction", "English", "fiction"), "894.8123");
  assert.equal(best("Malayalam literature", "Malayalam", "fiction"), "894.8123");
  assert.equal(best("economics", "English", "textbook"), "330");
  assert.equal(engine.literaryForm("", "fiction", sources), null);
  assert.equal(engine.literaryForm("Bodo", "fiction", sources), null);
});

test("CSV cells neutralise formulas and keep ordinary values", () => {
  const { csvCell } = appFunctions(["csvCell"]);
  assert.equal(csvCell("=1+1"), '"\'=1+1"');
  assert.equal(csvCell(" @cmd"), '"\' @cmd"');
  assert.equal(csvCell('He said "hi"'), '"He said ""hi"""');
  assert.equal(csvCell("005.1"), '"005.1"');
  assert.equal(csvCell(null), '""');
});

test("catalogue numbers are grouped, backed by sources and given a caption", () => {
  const { catalogueCandidates, openLibraryEvidence } = appFunctions(["headingForNumber", "catalogueCandidates", "openLibraryEvidence"], {
    SUBJECT_RULES: rules, deweySummaryRules: summaries, window: { DDCSubjectCatalogues: require("../catalogue/subject-search.js") }
  });
  const evidence = openLibraryEvidence({ key: "/works/OL1W", title: "Example", author_name: ["A"], ddc: ["813/.52", "FIC", "813.52", "823"] });
  assert.deepEqual(Array.from(evidence, item => item.number), ["813.52", "823"]);
  const candidates = catalogueCandidates([...evidence, { ...evidence[1], source: "HathiTrust" }], "ISBN");
  assert.deepEqual(Array.from(candidates, item => item.number), ["823", "813.52"]);
  assert.equal(candidates[1].heading, "American fiction in English");
  assert.equal(candidates[0].catalogueEvidence.length, 2);
  assert.equal(openLibraryEvidence(null).length, 0);
  // Real Open Library values for The Great Gatsby: one outlier must not lead.
  const gatsby = openLibraryEvidence({ title: "The Great Gatsby", ddc: ["818", "813.52", "813.54", "813"] });
  assert.deepEqual(Array.from(catalogueCandidates(gatsby, "ISBN"), item => item.number), ["813.52", "813.54", "813", "818"]);
});

test("the main form accepts a title or ISBN without a subject", () => {
  const input = read("index.html").match(/<input id="book-subject"[^>]*>/)[0];
  assert.doesNotMatch(input, /\brequired\b/);
});

test("title search merges editions of a work and ranks the typed title first", async () => {
  const docs = [
    { title: "Man's search for meaning", author_key: ["OL2A"], author_name: ["VIKTOR E. FRANKL"] },
    { title: "Trotzdem Ja zum Leben sagen", author_key: ["OL1A"], author_name: ["Viktor E. Frankl"], ddc: ["616.8917"], isbn: ["9780807014295"], first_publish_year: 1946, editions: { docs: [{ title: "Man’s Search for Meaning" }] } },
    { title: "Man's Search for Ultimate Meaning", author_key: ["OL1A"], author_name: ["Viktor E. Frankl"], ddc: ["150.195"] }
  ];
  const { findBooks } = appFunctions(["normalise", "sameAuthor", "openLibraryEvidence", "findBooks"], {
    URLSearchParams, DDCLiterature: require("../catalogue/literature.js"), window: { DDCSubjectCatalogues: require("../catalogue/subject-search.js") },
    fetchJson: async () => ({ ok: true, json: async () => ({ docs }) })
  });
  const { choices, authorMissed } = await findBooks({ title: "Man's Search for Meaning", author: "Viktor Frankl" });
  assert.equal(authorMissed, false);
  assert.equal(choices.length, 2);
  assert.equal(choices[0].exact, true);
  assert.equal(choices[0].year, 1946);
  assert.equal(choices[0].evidence[0].number, "616.8917");
});

test("title search says so when no book has that author", async () => {
  const asked = [];
  const { findBooks } = appFunctions(["normalise", "sameAuthor", "openLibraryEvidence", "findBooks"], {
    URLSearchParams, DDCLiterature: require("../catalogue/literature.js"), window: { DDCSubjectCatalogues: require("../catalogue/subject-search.js") },
    fetchJson: async url => { asked.push(url); return { ok: true, json: async () => ({ docs: url.includes("author=") ? [] : [{ title: "Aadujeevitham", author_name: ["Bennyameen"] }] }) }; }
  });
  const found = await findBooks({ title: "Aadujeevitham", author: "Benyamin" });
  assert.equal(asked.length, 2);
  assert.equal(found.authorMissed, true);
  assert.equal(found.choices[0].exact, false);
});

test("batch uses a record only when title and author both match", () => {
  const { chooseForBatch } = appFunctions(["normalise", "sameAuthor", "chooseForBatch"], { DDCLiterature: require("../catalogue/literature.js") });
  const item = (title, author, exact) => ({ title, authors: [author], exact });
  const pick = (book, choices, authorMissed = false) => chooseForBatch(book, { choices, authorMissed });
  const hamlet = [item("Hamlet", "William Shakespeare", true), item("Hamlet", "Someone Else", true)];
  assert.equal(pick({ title: "Hamlet", author: "" }, hamlet).choice, hamlet[0]);
  assert.equal(pick({ title: "Hamlet", author: "" }, hamlet).shared, true);
  assert.equal(pick({ title: "Hamlet", author: "William Shakespeare" }, hamlet).shared, false);
  // A subtitle may be missing from the record, but the author must then agree.
  const sapiens = [item("Sapiens", "Yuval Noah Harari", false)];
  assert.equal(pick({ title: "Sapiens: A Brief History of Humankind", author: "Yuval Harari" }, sapiens).choice, sapiens[0]);
  assert.equal(pick({ title: "Sapiens: A Brief History of Humankind", author: "" }, sapiens).choice, null);
  // Another book by the same author, or the same title by another author, is not used.
  assert.equal(pick({ title: "Homo Deus", author: "Yuval Noah Harari" }, sapiens).choice, null);
  assert.equal(pick({ title: "Sapiens", author: "Jane Roe" }, sapiens, true).choice, null);
});

test("batch status says where a number came from and what to add", () => {
  const { batchStatus } = appFunctions(["batchStatus"]);
  assert.match(batchStatus({ basis: "record" }, "954"), /library record/);
  assert.match(batchStatus({ basis: "built" }, "823.914"), /author facts/);
  assert.match(batchStatus({ basis: "title" }, "500"), /Guessed/);
  assert.match(batchStatus({ basis: "title", needsForm: true }, ""), /^No number found.*workType/);
  assert.match(batchStatus({ basis: "title", lookupFailed: true }, ""), /lookup failed/);
});

test("a famous work filed under a longer title beats a minor edition with the short one", async () => {
  const docs = [
    { title: "Don Quixote", author_key: ["OL1A"], author_name: ["Miguel de Cervantes Saavedra"], edition_count: 6, subject: ["Comics & graphic novels"] },
    { title: "Don Quijote de la Mancha", author_key: ["OL1A"], author_name: ["Miguel de Cervantes Saavedra"], edition_count: 1599, ddc: ["863.3"], editions: { docs: [{ title: "Don Quixote de la Mancha" }] } }
  ];
  const { findBooks, chooseForBatch } = appFunctions(["normalise", "sameAuthor", "openLibraryEvidence", "findBooks", "chooseForBatch"], {
    URLSearchParams, DDCLiterature: require("../catalogue/literature.js"), window: { DDCSubjectCatalogues: require("../catalogue/subject-search.js") },
    fetchJson: async () => ({ ok: true, json: async () => ({ docs: structuredClone(docs) }) })
  });
  const book = { title: "Don Quixote", author: "Miguel de Cervantes Saavedra" };
  assert.equal(chooseForBatch(book, await findBooks(book)).choice.evidence[0].number, "863.3");
  docs[0].ddc = ["863"];
  assert.equal(chooseForBatch(book, await findBooks(book)).choice.evidence[0].number, "863");
});
