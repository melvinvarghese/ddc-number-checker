(function (root) {
  "use strict";

  const STOP_WORDS = new Set(["a", "an", "and", "of", "the", "in", "for", "on", "to", "with"]);
  const EQUIVALENTS = {
    indian: "india", historical: "history", historically: "history",
    psychological: "psychology", psychologically: "psychology",
    children: "child", childrens: "child", essays: "essay", novels: "novel",
    poems: "poem", libraries: "library", librarians: "librarian",
    computers: "computer", computing: "computer", animals: "animal",
    plants: "plant", stories: "story", biographies: "biography",
    autobiographies: "autobiography", languages: "language", sciences: "science",
    books: "book", movies: "movie", films: "film", educational: "education",
    linguistic: "linguistics", literary: "literature", religious: "religion",
    medical: "medicine", political: "politics", economic: "economics"
  };

  function normalize(value) {
    return String(value || "").toLocaleLowerCase()
      .replace(/[’']/g, "'")
      .replace(/[^\p{L}\p{M}\p{N}\s.-]/gu, " ")
      .replace(/\s+/g, " ").trim();
  }

  function tokens(value) {
    return normalize(value).split(/\s+/u)
      .filter(token => token && !STOP_WORDS.has(token))
      .map(token => EQUIVALENTS[token] || token);
  }

  // Order-independent identity of a phrase: "essays in Hindi" equals "Hindi essay".
  function conceptKey(value) {
    const words = new Set(tokens(value));
    // A closing "A" is a label ("Vitamin A"), not an article.
    if (/\sa$/u.test(normalize(value))) words.add("a");
    return [...words].sort().join(" ");
  }

  function sameConcept(left, right) {
    const key = conceptKey(left);
    return Boolean(key) && key === conceptKey(right);
  }

  // 2: the text is the rule's heading. 1: it is one of the keywords. 0: partial at best.
  function exactLevel(rule, text) {
    if (sameConcept(rule.heading, text)) return 2;
    return (rule.keywords || []).some(keyword => sameConcept(keyword, text)) ? 1 : 0;
  }

  function scoreRule(rule, text) {
    const normalizedText = normalize(text);
    const queryTokens = new Set(tokens(text));
    const concepts = new Map();

    for (const keyword of rule.keywords || []) {
      const key = normalize(keyword);
      if (!key) continue;
      const keywordTokens = [...new Set(tokens(key))];
      if (!keywordTokens.length || !keywordTokens.every(token => queryTokens.has(token))) continue;
      const signature = keywordTokens.slice().sort().join(" ");
      const exactPhrase = normalizedText.includes(key);
      const score = keywordTokens.length > 1 ? (exactPhrase ? 4 : 3) : 2;
      const previous = concepts.get(signature);
      if (!previous || score > previous.score) concepts.set(signature, { score, keyword });
    }

    const matched = [...concepts.values()].map(item => item.keyword);
    return {
      ...rule,
      score: [...concepts.values()].reduce((sum, item) => sum + item.score, 0),
      matched
    };
  }

  function rankRules(rules, input = {}) {
    const suppliedSubject = String(input.subject || "").trim();
    const primaryText = suppliedSubject || String(input.fallbackText || "").trim();
    const hints = Array.isArray(input.hints) ? input.hints.filter(Boolean) : [];
    const searchText = [primaryText, ...hints].join(" ").trim();
    if (!searchText) return [];

    return rules.map(rule => {
      const scored = scoreRule(rule, searchText), exact = exactLevel(rule, primaryText);
      // A heading need not be repeated in the keyword list to be found.
      return exact === 2 && !scored.matched.length ? { ...scored, exact, score: 4, matched: [rule.heading] } : { ...scored, exact };
    })
      .filter(rule => rule.score > 0)
      .sort((a, b) => b.exact - a.exact || b.score - a.score || String(a.number).localeCompare(String(b.number), undefined, { numeric: true }));
  }

  function parseSummaryRules(markdown) {
    const rules = new Map();
    for (const line of markdown.split(/\r?\n/)) {
      if (!line.startsWith("|")) continue;
      const cells = line.split("|").slice(1, -1).map(cell => cell.trim());
      for (let index = 0; index < cells.length; index++) {
        const entry = /^(\d{3})(?:\s+(.+))?$/.exec(cells[index]);
        if (!entry) continue;
        const [, number, inlineHeading] = entry;
        const heading = inlineHeading || cells[++index];
        if (!heading || /^\s*(?:\\?\[|[-:]+$)/.test(heading)) continue;
        const keywords = [heading, ...heading.split(/\s*[&,;()]\s*/)].filter(Boolean);
        const previous = rules.get(number);
        rules.set(number, {
          number, heading, keywords: [...new Set([...(previous?.keywords || []), ...keywords])],
          description: "Broad class from OCLC Dewey Summaries (DDC 22). Verify against a current authorised schedule."
        });
      }
    }
    return [...rules.values()];
  }

  function rankSummaryRules(rules, subject) {
    const minimumMatch = Math.min(new Set(tokens(subject)).size, 2);
    return rankRules(rules, { subject }).filter(rule =>
      rule.matched.some(term => new Set(tokens(term)).size >= minimumMatch)
    );
  }

  const LITERARY_FORMS = ["fiction", "poetry", "drama"];
  const LITERATURE_NAMES = { Greek: "Modern Greek" };

  // Find the class for a literary form in a language, e.g. Hindi + fiction.
  // Sources are searched in order; each is a rule list or a phrase lookup. No
  // number is built here: unknown combinations fall back to "<language> literature".
  function literaryForm(language, workType, sources) {
    if (!language || !LITERARY_FORMS.includes(workType)) return null;
    const name = LITERATURE_NAMES[language] || language;
    for (const phrase of [name + " " + workType, name + " literature"]) {
      for (const source of sources) {
        const found = typeof source === "function" ? source(phrase) : source.filter(rule => sameConcept(rule.heading, phrase));
        if (!found.length) continue;
        return { ...found[0], score: 4, matched: [language, workType], literaryForm: true,
          description: "Novels, poems and plays are classed by literature and form, not by what they are about. This number is for " + phrase +
            ". If the book is a translation, use the language it was first written in. " + (found[0].description || "") };
      }
    }
    return null;
  }

  function classify(rules, summaries, input = {}) {
    const subject = String(input.subject || "").trim(), form = input.form;
    let ranked = rankRules(rules, input);
    const summaryMatches = subject ? rankSummaryRules(summaries, subject).slice(0, 3) : [];
    const promote = rule => { ranked = [rule, ...ranked.filter(item => item.number !== rule.number)]; };

    // A complete summary heading beats a partial keyword match. Headings shared by
    // several classes ("Organizations & management") are too ambiguous to promote.
    if (subject && !ranked[0]?.exact) {
      const headings = summaries.filter(rule => sameConcept(rule.heading, subject));
      if (headings.length === 1) promote({ ...headings[0], exact: 2, score: 4, matched: [headings[0].heading] });
    }
    if (form) {
      const top = ranked[0];
      const subjectIsLiterature = top?.exact && top.number.startsWith("8") && !form.number.startsWith(top.number);
      if (!subjectIsLiterature) promote(form);
    }
    return { ranked, summaryMatches };
  }

  // Allow a single missing, extra or substituted character in longer words.
  function closeWord(left, right) {
    if (Math.min(left.length, right.length) < 5 || Math.abs(left.length - right.length) > 1) return false;
    let i = 0;
    while (i < left.length && left[i] === right[i]) i++;
    if (left.length === right.length) return left.slice(i + 1) === right.slice(i + 1);
    if (left.length > right.length) return left.slice(i + 1) === right.slice(i);
    return left.slice(i) === right.slice(i + 1);
  }

  function relatedTopics(rules, subject) {
    const query = [...new Set(tokens(subject))];
    if (!query.length) return [];
    const candidates = new Map();
    for (const rule of rules) {
      for (const term of [rule.heading, ...rule.keywords]) {
        const words = [...new Set(tokens(term))];
        if (!words.length) continue;
        let score = 0;
        for (const word of query) {
          if (words.includes(word)) score += 4;
          else if (query.length === 1 && words.some(other => closeWord(word, other))) score++;
        }
        if (score < (query.length === 1 ? 1 : 8)) continue;
        const key = normalize(rule.heading);
        const weight = score / Math.sqrt(words.length);
        if (!candidates.has(key) || candidates.get(key).weight < weight) {
          candidates.set(key, { rule, weight });
        }
      }
    }
    return [...candidates.values()].sort((a, b) => b.weight - a.weight)
      .slice(0, 5).map(candidate => candidate.rule);
  }

  const api = { classify, literaryForm, sameConcept, relatedTopics, normalize, tokens, scoreRule, rankRules, parseSummaryRules, rankSummaryRules };
  root.DDCClassification = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
