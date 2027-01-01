const test = require("node:test");
const assert = require("node:assert/strict");
const literature = require("../catalogue/literature.js");

const person = (name, facts) => ({ id: "Q1", name, languages: ["English"], countries: ["Q145"], birth: null, start: null, ...facts });
const base = (language, form) => ({ Malayalam: { number: "894.8123", heading: "Malayalam " + form }, Hindi: { number: "891.433", heading: "Hindi " + form }, Urdu: { number: "891.4393", heading: "Urdu " + form } })[language] || null;
const numbers = (facts, form = "fiction", options = {}) => literature.build(facts, form, { base, ...options }).map(item => item.number);

test("English and American authors get the period in which they were active", () => {
  assert.equal(numbers(person("F. Scott Fitzgerald", { countries: ["Q30"], birth: 1896 }))[0], "813.52");
  assert.equal(numbers(person("Jane Austen", { birth: 1775 }))[0], "823.7");
  assert.equal(numbers(person("Charles Dickens", { birth: 1812 }))[0], "823.8");
  assert.equal(numbers(person("George Orwell", { birth: 1903 }))[0], "823.912");
  assert.equal(numbers(person("Margaret Atwood", { countries: ["Q16"], birth: 1939 }))[0], "813.54");
  assert.equal(numbers(person("T. S. Eliot", { countries: ["Q30"], birth: 1888 }), "poetry")[0], "811.52");
});

test("an author near a period boundary also gets the neighbouring period", () => {
  assert.deepEqual(numbers(person("J. K. Rowling", { birth: 1965, start: 1997 })), ["823.914", "823.92"]);
});

test("an author with two nationalities gets both literatures", () => {
  assert.deepEqual(numbers(person("Writer", { countries: ["Q30", "Q145"], birth: 1920 })).map(number => number.slice(0, 3)).filter((value, i, all) => all.indexOf(value) === i), ["813", "823"]);
});

test("other languages use the known form number without an invented period", () => {
  assert.deepEqual(numbers(person("Benyamin", { languages: ["Malayalam"], countries: ["Q668"], birth: 1971 })), ["894.8123"]);
});

test("the record or the user settles which of an author's languages applies", () => {
  const premchand = person("Premchand", { languages: ["Hindi", "Urdu"], countries: ["Q129286"], birth: 1880 });
  assert.deepEqual(numbers(premchand), ["891.433", "891.4393"]);
  assert.deepEqual(numbers(premchand, "fiction", { workLanguages: ["hin", "eng"] }), ["891.433"]);
  assert.deepEqual(numbers(premchand, "fiction", { language: "Urdu" }), ["891.4393"]);
});

test("missing facts give a broader number or nothing, never a guess", () => {
  assert.deepEqual(numbers(person("Writer", {})), ["823"]);
  assert.deepEqual(numbers(person("Writer", { countries: [] })), []);
  assert.deepEqual(numbers(person("Writer", { languages: [] })), []);
  assert.deepEqual(numbers(person("Writer", { languages: ["Bodo"] })), []);
  assert.deepEqual(numbers(null), []);
  assert.deepEqual(numbers(person("Writer", { birth: 1900 }), "textbook"), []);
});

test("the form comes from the user's choice or the record, not from guides and criticism", () => {
  const detect = (title, subjects, workType = "") => literature.detectForm({ title, workType }, subjects);
  assert.equal(detect("Chemmeen", ["Malayalam fiction"]), "fiction");
  assert.equal(detect("Selected poems", ["English poetry"]), "poetry");
  assert.equal(detect("Harry Potter: a study guide", ["Fiction"]), null);
  assert.equal(detect("Silent Spring", ["Pesticides", "Nonfiction"]), null);
  assert.equal(detect("Anything", ["Fiction"], "biography"), null);
  assert.equal(detect("Anything", [], "drama"), "drama");
});

const reply = data => ({ ok: true, json: async () => data });
const claim = value => ({ rank: "normal", mainsnak: { datavalue: { value } } });
function server(search, seen = []) {
  const claims = { P27: [claim({ id: "Q145" })], P569: [claim({ time: "+1965-07-31T00:00:00Z" })], P6886: [claim({ id: "Q1860" }), { ...claim({ id: "Q150" }), rank: "deprecated" }], P1412: [claim({ id: "Q7979" })], P2031: [], P106: [claim({ id: "Q6625963" })], P50: [claim({ id: "Q99" })] };
  return async url => {
    seen.push(url);
    const at = new URL(url);
    if (at.hostname === "openlibrary.org") return reply({ remote_ids: { wikidata: "Q34660" } });
    if (at.searchParams.get("action") === "wbsearchentities") return reply({ search });
    return reply({ entities: { [at.searchParams.get("ids")]: { claims } } });
  };
}

test("author facts come from the record linked to the book", async () => {
  const seen = [], facts = await literature.authorFacts({ name: "J. K. Rowling", key: "OL23919A" }, server([], seen));
  assert.deepEqual(facts, { id: "Q34660", name: "J. K. Rowling", countries: ["Q145"], birth: 1965, start: null, languages: ["English"], occupations: ["Q6625963"] });
  const before = seen.length;
  await literature.authorFacts({ name: "J. K. Rowling", key: "OL23919A" }, server([], seen));
  assert.equal(seen.length, before, "the same author is not fetched twice");
  assert.ok(!seen.some(url => url.includes("wbsearchentities")));
});

test("a bare name is accepted only when one writer has it", async () => {
  const writer = (id, label, description) => ({ id, label, description });
  const one = [writer("Q1", "Benyamin", "family name"), writer("Q4890736", "Benyamin", "Indian writer"), writer("Q3", "Benyamina", "writer")];
  assert.equal((await literature.authorFacts({ name: "Benyamin" }, server(one))).id, "Q4890736");
  assert.equal(await literature.authorFacts({ name: "John Smith" }, server([writer("Q1", "John Smith", "English poet"), writer("Q2", "John Smith", "American writer")])), null);
  assert.equal(await literature.authorFacts({ name: "Nobody" }, server([])), null);
});

test("author facts settle disagreements between libraries without adding numbers", () => {
  const order = (recorded, facts, form = "fiction") =>
    literature.arbitrate(recorded.map(number => ({ number })), literature.build(facts, form, { base })).map(item => item.number);
  assert.deepEqual(order(["813.4", "813.6", "813.36", "813.3"], person("Herman Melville", { countries: ["Q30"], birth: 1819 })).slice(0, 2), ["813.3", "813.36"]);
  assert.equal(order(["823.6", "823", "823.703", "823.7"], person("Jane Austen", { birth: 1775 }))[0], "823.7");
  // The right literature beats another one even when no recorded number has the period.
  assert.equal(order(["741.5", "823"], person("A", { birth: 1920 }))[0], "741.5", "books not led by a literature number are left alone");
  assert.equal(order(["868", "823"], person("B", { birth: 1920 }))[0], "823");
  // Without facts the catalogue order stays.
  assert.deepEqual(order(["823.6", "823.7"], null), ["823.6", "823.7"]);
  assert.deepEqual(order(["808.02", "813.54"], person("Stephen King", { countries: ["Q30"], birth: 1947 })), ["808.02", "813.54"]);
});

test("a book's own Wikidata description gives its form, unless it is by someone else", () => {
  const read = (text, ...authors) => literature.readDescription(text, authors);
  assert.deepEqual(read("1959 novel by Vaikom Muhammad Basheer", "Vaikom Muhammad Basheer"), { form: "fiction", language: "", named: true });
  assert.deepEqual(read("Malayalam-language novel published by DC Books", "K. R. Meera"), { form: "fiction", language: "Malayalam", named: false });
  assert.equal(read("Autobiographical Marathi novel by Sane Guruji", "Sane Guruji").language, "Marathi");
  assert.equal(read("1971 play by Someone Else", "Girish Karnad"), null);
  assert.equal(read("1989 film by Adoor Gopalakrishnan", "Vaikom Muhammad Basheer"), null);
  assert.equal(read("commune in Romania", "S. L. Bhyrappa"), null);
});

test("a work is used only when its entries agree on the form", async () => {
  const item = (id, label, description) => ({ id, label, description });
  const find = search => literature.findWork("Yayati", ["V. S. Khandekar"], server(search));
  assert.deepEqual(await find([item("Q1", "Yayati", "1938 film"), item("Q2", "Yayāti", "novel by Vishnu Sakharam Khandekar"), item("Q3", "Yayati", "play by Girish Karnad")]),
    { id: "Q2", form: "fiction", language: "", named: true });
  assert.equal(await find([item("Q4", "Yayati", "Malayalam-language novel"), item("Q5", "Yayati", "Kannada play")]), null);
  assert.equal(await find([item("Q6", "Yayati Gupta", "novel")]), null);
});

test("the form is assumed only for authors who write one kind of book", () => {
  const author = (...occupations) => ({ occupations });
  assert.equal(literature.usualForm(author("Q6625963", "Q36180"), "Aarachar"), "fiction");
  assert.equal(literature.usualForm(author("Q6625963", "Q49757"), "Aarachar"), null);
  assert.equal(literature.usualForm(author("Q36180"), "Aarachar"), null);
  assert.equal(literature.usualForm(author("Q6625963"), "An Autobiography"), null);
  assert.match(literature.build(person("X", { birth: 1950 }), "fiction", { base, assumed: true })[0].description, /assumed/);
});

test("regional literatures have a number for each form", () => {
  const number = (language, form) => literature.formNumber(language, form)?.number;
  assert.equal(number("Marathi", "fiction"), "891.463");
  assert.equal(number("Kannada", "drama"), "894.8142");
  assert.equal(number("Telugu", "poetry"), "894.8271");
  assert.equal(number("Japanese", "fiction"), "895.63");
  assert.equal(number("Portuguese", "fiction"), "869.3");
  assert.equal(number("Sindhi", "fiction"), undefined);
  assert.equal(number("Marathi", "biography"), undefined);
  assert.deepEqual(numbers(person("Homer", { languages: ["Greek"], countries: [] }), "poetry", { base: literature.formNumber }), []);
  assert.deepEqual(numbers(person("Cavafy", { languages: ["Greek"], countries: [], birth: 1863 }), "poetry", { base: literature.formNumber }), ["889.1"]);
});

test("an exact period number beats one with extra digits only when equally supported", () => {
  const built = literature.build(person("Jane Austen", { birth: 1775 }), "fiction", { base });
  const item = (number, records) => ({ number, catalogueEvidence: Array(records).fill({}) });
  assert.equal(literature.arbitrate([item("823.703", 1), item("823.7", 1)], built)[0].number, "823.7");
  assert.equal(literature.arbitrate([item("823.703", 2), item("823.7", 1)], built)[0].number, "823.703");
});

test("an English translation does not turn a bilingual author's book into English literature", () => {
  const tagore = person("Rabindranath Tagore", { languages: ["Malayalam", "English"], countries: ["Q129286"], birth: 1861 });
  const built = literature.build(tagore, "fiction", { base, workLanguages: ["eng", "fre"] });
  assert.equal(built[0].number, "894.8123");
  assert.ok(built.some(item => item.number.startsWith("823")));
  assert.equal(literature.arbitrate([{ number: "823.914" }, { number: "894.81234" }], built)[0].number, "894.81234");
});

test("a more precise number keeps its place where the literature has no period table", () => {
  const built = [{ number: "843" }];
  assert.equal(literature.arbitrate([{ number: "843.914" }, { number: "843" }], built)[0].number, "843.914");
});
