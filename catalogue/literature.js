/**
 * Build a literature number from facts about the author when no catalogue has one:
 * the language they write in, their country, when they were active, and the form.
 * Facts come from Wikidata. Nothing is returned when they cannot be established.
 */
(function (root) {
  "use strict";

  const FORMS = { poetry: 1, drama: 2, fiction: 3 };
  // First year of each period, and its digits. Only English and American literature
  // are divided here; other literatures keep the undivided form number.
  const PERIODS = {
    English: [[0, "1"], [1400, "2"], [1558, "3"], [1625, "4"], [1702, "5"], [1745, "6"], [1800, "7"], [1837, "8"], [1900, "912"], [1945, "914"], [2000, "92"]],
    American: [[1607, "1"], [1776, "2"], [1830, "3"], [1861, "4"], [1900, "52"], [1945, "54"], [2000, "6"]]
  };
  const NEAR_BOUNDARY = 10;
  // English-language literature of the United States and Canada is classed in 810.
  const AMERICAN = new Set(["Q30", "Q16"]);
  const LANGUAGES = {
    Q1860: "English", Q36236: "Malayalam", Q1568: "Hindi", Q1617: "Urdu", Q9610: "Bengali", Q5885: "Tamil", Q8097: "Telugu", Q33673: "Kannada",
    Q1571: "Marathi", Q5137: "Gujarati", Q58635: "Punjabi", Q33810: "Odia", Q29401: "Assamese", Q11059: "Sanskrit", Q33823: "Nepali", Q33997: "Sindhi",
    Q33552: "Kashmiri", Q34239: "Konkani", Q36109: "Maithili", Q33965: "Santali", Q33868: "Manipuri", Q33223: "Bodo", Q150: "French", Q188: "German",
    Q1321: "Spanish", Q652: "Italian", Q5146: "Portuguese", Q7737: "Russian", Q5287: "Japanese", Q7850: "Chinese", Q9192: "Chinese", Q9176: "Korean",
    Q13955: "Arabic", Q9168: "Persian", Q7411: "Dutch", Q9027: "Swedish", Q9043: "Norwegian", Q25167: "Norwegian", Q9035: "Danish", Q1412: "Finnish",
    Q809: "Polish", Q9056: "Czech", Q9067: "Hungarian", Q9288: "Hebrew", Q9129: "Greek", Q36510: "Greek", Q9240: "Indonesian", Q7026: "Catalan",
    Q6654: "Croatian", Q7918: "Bulgarian", Q9072: "Estonian", Q397: "Latin", Q143: "Esperanto", Q256: "Turkish"
  };
  // Literatures that divide by form straight after the language number. Each was compared
  // with the numbers libraries recorded for works in that language; Sindhi, Konkani and
  // Kashmiri are left out because no such records were found.
  const LITERATURES = {
    Urdu: "891.439", Assamese: "891.451", Maithili: "891.454", Odia: "891.456", Marathi: "891.46", Gujarati: "891.47", Punjabi: "891.42",
    Nepali: "891.495", Sanskrit: "891.2", Hindi: "891.43", Bengali: "891.44", Kannada: "894.814", Telugu: "894.827", Tamil: "894.811", Malayalam: "894.812",
    Russian: "891.7", Polish: "891.85", Czech: "891.86", Persian: "891.55", Arabic: "892.7", Hebrew: "892.4", Chinese: "895.1", Japanese: "895.6",
    Korean: "895.7", Turkish: "894.35", Finnish: "894.541", Hungarian: "894.511", Estonian: "894.545", Swedish: "839.7", Danish: "839.81",
    Norwegian: "839.82", Dutch: "839.31", Portuguese: "869.", Greek: "889.", Catalan: "849.9", Indonesian: "899.221"
  };
  function formNumber(language, form) {
    if (!LITERATURES[language] || !FORMS[form]) return null;
    const phrase = language + " " + form;
    return { number: LITERATURES[language] + FORMS[form], heading: phrase, keywords: [phrase], score: 4, matched: [language, form], literaryForm: true,
      description: "Novels, poems and plays are classed by literature and form, not by what they are about. This number is for " + phrase +
        ". If the book is a translation, use the language it was first written in. Verify it against your DDC schedule." };
  }
  const LANGUAGE_CODES = {
    eng: "English", mal: "Malayalam", hin: "Hindi", urd: "Urdu", ben: "Bengali", tam: "Tamil", tel: "Telugu", kan: "Kannada", mar: "Marathi", guj: "Gujarati",
    pan: "Punjabi", ori: "Odia", asm: "Assamese", san: "Sanskrit", nep: "Nepali", fre: "French", ger: "German", spa: "Spanish", ita: "Italian", por: "Portuguese",
    rus: "Russian", jpn: "Japanese", chi: "Chinese", kor: "Korean", ara: "Arabic", per: "Persian", dut: "Dutch", swe: "Swedish", nor: "Norwegian", dan: "Danish",
    tur: "Turkish", est: "Estonian", cat: "Catalan", ind: "Indonesian", mai: "Maithili", fin: "Finnish", pol: "Polish", cze: "Czech", hun: "Hungarian", heb: "Hebrew", gre: "Greek"
  };

  // Compare names and titles without accents, punctuation or case.
  function fold(value) {
    return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC")
      .toLocaleLowerCase().replace(/[’']/g, "").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
  }

  // The form of a book, from the user's choice or the record's subject headings.
  function detectForm(book, subjects = []) {
    if (book.workType) return FORMS[book.workType] ? book.workType : null;
    if (/\b(study guide|sparknotes|cliffs ?notes|literature guide|companion to|guide to|notes on|criticism|biography)\b/i.test(book.title || "")) return null;
    const has = expression => subjects.some(subject => expression.test(subject) && !/non-?fiction/i.test(subject));
    if (has(/\bfiction\b|\bnovels?\b|\bshort stories\b/i)) return "fiction";
    if (has(/\bpoetry$|^poems\b/i)) return "poetry";
    if (has(/\bdrama$|^plays\b/i)) return "drama";
    return null;
  }

  function periods(literature, year) {
    const table = PERIODS[literature];
    const index = table.findLastIndex(([start]) => start <= year);
    if (index < 0) return [];
    const at = position => {
      const [start, digits] = table[position], next = table[position + 1];
      return { digits, label: start ? start + "–" + (next ? next[0] - 1 : "") : "to " + (next[0] - 1) };
    };
    const found = [at(index)];
    if (index > 0 && year - table[index][0] < NEAR_BOUNDARY) found.push(at(index - 1));
    else if (table[index + 1] && table[index + 1][0] - year <= NEAR_BOUNDARY) found.push(at(index + 1));
    return found;
  }

  // An author keeps one period for all their works: the one in which they flourished.
  function activeYear(facts) {
    if (facts.start && (!facts.birth || facts.start > facts.birth + 14)) return facts.start;
    return facts.birth ? facts.birth + 30 : null;
  }

  /**
   * options.language: chosen by the user. options.workLanguages: codes on the record.
 * options.assumed: the form was inferred from the author, not recorded for the book.
   * options.base(language, form): a known { number, heading } for that literature.
   */
  function build(facts, form, options) {
    if (!facts || !FORMS[form]) return [];
    let languages = options.language ? [options.language] : facts.languages;
    if (languages.length > 1) {
      const recorded = new Set((options.workLanguages || []).map(code => LANGUAGE_CODES[code]));
      const shared = languages.filter(language => recorded.has(language));
      // English alone often means the record is for a translation, so it settles nothing.
      if (shared.length === 1 && shared[0] !== "English") languages = shared;
    }
    const year = activeYear(facts), found = [];
    for (const language of languages.slice(0, 3)) {
      if (language !== "English") {
        // Ancient Greek literature has its own class, 880, which is not divided this way.
        if (language === "Greek" && !(facts.birth > 1400)) continue;
        const base = options.base(language, form);
        if (base) found.push({ number: base.number, heading: base.heading });
        continue;
      }
      if (!facts.countries.length) continue;
      const american = facts.countries.some(id => AMERICAN.has(id)), other = facts.countries.some(id => !AMERICAN.has(id));
      for (const literature of [american && "American", other && "English"].filter(Boolean)) {
        const number = (literature === "American" ? "81" : "82") + FORMS[form];
        const heading = literature + " " + form + (literature === "American" ? " in English" : "");
        const options = year ? periods(literature, year) : [];
        if (!options.length) found.push({ number, heading });
        for (const period of options) found.push({ number: number + "." + period.digits, heading: heading + ", " + period.label });
      }
    }
    const unique = found.filter((item, index) => found.findIndex(other => other.number === item.number) === index).slice(0, 4);
    const known = [
      facts.languages.length && "writes in " + facts.languages.join(", "),
      facts.birth && "born " + facts.birth,
      facts.start && "active from " + facts.start
    ].filter(Boolean).join("; ");
    return unique.map(item => ({
      ...item, score: 0, constructed: true, sourceUrl: "https://www.wikidata.org/wiki/" + facts.id,
      matched: [facts.name, form],
      description: "Built from facts about the author, not copied from a library: " + facts.name + " (" + known + ")." +
        (unique.length > 1 ? " More than one number fits, so check the alternatives." : "") +
        (options.assumed ? " The kind of book is assumed from what this author usually writes, so check that it is " + (form === "fiction" ? "a novel or stories." : form === "poetry" ? "poetry." : "a play.") : "") + " Verify it against your DDC schedule."
    }));
  }

  const api = url => "https://www.wikidata.org/w/api.php?" + new URLSearchParams({ ...url, format: "json", origin: "*" });
  const yearOf = time => { const match = /^\+(\d{4})-/.exec(time || ""); return match ? Number(match[1]) : null; };

  async function read(fetchJson, url) {
    let response = await fetchJson(url);
    if (response.status === 429) {
      await new Promise(resolve => setTimeout(resolve, 4000));
      response = await fetchJson(url);
    }
    if (!response.ok) throw new Error("Author lookup unavailable");
    return response.json();
  }

  async function wikidataId(author, fetchJson) {
    if (/^OL\d+A$/.test(author.key || "")) {
      const record = await read(fetchJson, "https://openlibrary.org/authors/" + author.key + ".json").catch(() => null);
      const id = record?.remote_ids?.wikidata;
      if (/^Q\d+$/.test(id || "")) return id;
    }
    // Without a linked record, accept a name only when exactly one writer has it.
    if (!author.name) return null;
    const data = await read(fetchJson, api({ action: "wbsearchentities", search: author.name, language: "en", type: "item", limit: "7" }));
    const wanted = fold(author.name);
    const writers = (data.search || []).filter(item => [item.label, item.match?.text, ...(item.aliases || [])].some(name => fold(name) === wanted) &&
      /\b(writer|author|novelist|poet|playwright|dramatist)\b/i.test(item.description || ""));
    return writers.length === 1 ? writers[0].id : null;
  }

  async function claimsOf(id, fetchJson) {
    const data = await read(fetchJson, api({ action: "wbgetentities", ids: id, props: "claims" }));
    return property => {
      const all = (data.entities?.[id]?.claims?.[property] || []).filter(claim => claim.rank !== "deprecated" && claim.mainsnak?.datavalue);
      const preferred = all.filter(claim => claim.rank === "preferred");
      return (preferred.length ? preferred : all).map(claim => claim.mainsnak.datavalue.value);
    };
  }

  // One request per author and visit: lists often hold several books by one author.
  const known = new Map();
  function authorFacts(author, fetchJson) {
    const key = author.id || author.key || fold(author.name);
    if (!known.has(key)) {
      const job = findFacts(author, fetchJson);
      known.set(key, job);
      job.catch(() => known.delete(key));
    }
    return known.get(key);
  }

  async function findFacts(author, fetchJson) {
    const id = author.id || await wikidataId(author, fetchJson);
    if (!id) return null;
    const claims = await claimsOf(id, fetchJson);
    const names = values => [...new Set(values.map(value => LANGUAGES[value.id]).filter(Boolean))];
    const languages = names(claims("P6886"));
    return {
      id, name: author.name, countries: claims("P27").map(value => value.id), birth: yearOf(claims("P569")[0]?.time), start: yearOf(claims("P2031")[0]?.time),
      languages: languages.length ? languages : names(claims("P1412")), occupations: claims("P106").map(value => value.id)
    };
  }

  // What an author writes, when it is only one of the three forms. Used as a last resort.
  const OCCUPATIONS = { Q6625963: "fiction", Q15949613: "fiction", Q49757: "poetry", Q214917: "drama" };
  function usualForm(facts, title = "") {
    if (/\b(autobiography|biography|memoirs?|essays?|letters|history|criticism|speeches|interviews?|diary|travels?|dictionary|guide)\b/i.test(title)) return null;
    const forms = new Set((facts?.occupations || []).map(id => OCCUPATIONS[id]).filter(Boolean));
    return forms.size === 1 ? [...forms][0] : null;
  }

  // Read a Wikidata description such as "1959 novel by Vaikom Muhammad Basheer".
  function readDescription(description, authors) {
    const text = String(description || "");
    if (/\b(film|episode|series|album|song|opera|screenplay|character|edition of)\b/i.test(text)) return null;
    const form = /\b(novels?|novella|short stor(y|ies)|story collection)\b/i.test(text) ? "fiction"
      : /\b(poems?|poetry)\b/i.test(text) ? "poetry" : /\b(play|drama)\b/i.test(text) ? "drama" : null;
    if (!form) return null;
    const by = /\b(?<!published )by (.+)$/i.exec(text);
    const words = new Set(fold(by?.[1]).split(" "));
    // The surname must agree when the description names the author.
    const named = Boolean(by) && authors.some(name => { const last = fold(name).split(" ").pop(); return last.length > 2 && words.has(last); });
    if (by && !named) return null;
    const language = [...new Set(Object.values(LANGUAGES))].find(name => new RegExp("\\b" + name + "\\b", "i").test(text)) || "";
    return { form, language, named };
  }

  // The book itself on Wikidata: says what form it has, and sometimes its language and author.
  async function findWork(title, authors, fetchJson) {
    const data = await read(fetchJson, api({ action: "wbsearchentities", search: title, language: "en", type: "item", limit: "10" }));
    const wanted = fold(title);
    const works = (data.search || []).filter(item => [item.label, item.match?.text].some(name => fold(name) === wanted))
      .map(item => ({ id: item.id, ...readDescription(item.description, authors) })).filter(item => item.form);
    const named = works.filter(item => item.named), found = named.length ? named : works;
    if (!found.length || new Set(found.map(item => item.form)).size > 1) return null;
    return { ...found[0], language: found.find(item => item.language)?.language || "" };
  }

  async function workAuthor(work, name, fetchJson) {
    const ids = (await claimsOf(work.id, fetchJson))("P50").map(value => value.id);
    return ids.length ? authorFacts({ id: ids[0], name }, fetchJson) : null;
  }

  // Libraries disagree about literature more than anything else. Put the recorded number
  // that fits the author's language, country and period first. Never adds a number.
  function arbitrate(candidates, built) {
    if (candidates.length < 2 || !/^8[1-9]/.test(candidates[0].number)) return candidates;
    const fits = ({ number }) => {
      const within = item => number === item.number || number.startsWith(item.number);
      if (built.length && within(built[0])) return 3;
      if (built.some(within)) return 2;
      // The undivided number of the right literature, such as 823.
      return built.some(item => number.startsWith(item.number.slice(0, 3)) && (item.number[1] < "3" || item.number.startsWith(number))) ? 1 : 0;
    };
    // Between equally supported numbers, one that matches a period exactly beats one with extra
    // digits. Undivided numbers such as 843 get no such preference: 843.914 says more.
    const support = item => item.catalogueEvidence?.length || 1;
    const exact = item => Number(/^8[12]\d\./.test(item.number) && built.some(({ number }) => number === item.number));
    return candidates.map((item, index) => ({ item, index, fit: fits(item) }))
      .sort((a, b) => b.fit - a.fit || support(b.item) - support(a.item) || exact(b.item) - exact(a.item) || a.index - b.index).map(({ item }) => item);
  }

  const exported = { fold, detectForm, formNumber, periods, activeYear, build, authorFacts, usualForm, readDescription, findWork, workAuthor, arbitrate };
  root.DDCLiterature = exported;
  if (typeof module !== "undefined" && module.exports) module.exports = exported;
})(typeof window !== "undefined" ? window : globalThis);
