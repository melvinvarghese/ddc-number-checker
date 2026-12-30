(function (root) {
  "use strict";

  // Historical OCR data must never participate in fuzzy/semantic ranking or
  // silently override a contemporary, manually maintained classification rule.
  function key(value) {
    return String(value || "").normalize("NFKC").toLowerCase()
      .replace(/&/g, " and ").replace(/[’']/g, "")
      .replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");
  }

  const indexes = new WeakMap();
  function indexEntries(entries) {
    if (indexes.has(entries)) return indexes.get(entries);
    const index = new Map();
    for (const entry of entries) {
      if (!/^\d{3}(?:\.\d+)?$/.test(entry.number) || !entry.heading || !entry.sources?.length) continue;
      const id = entry.number + "|" + key(entry.heading);
      const terms = [entry.heading, ...(entry.aliases || [])];
      if (entry.verificationMethod === 'rendered-schedule' && entry.qualifiers?.length) {
        const prefix = entry.qualifiers.join(' — ') + ' — ';
        if (entry.heading.startsWith(prefix)) {
          const caption = entry.heading.slice(prefix.length);
          for (const qualifier of entry.qualifiers) terms.push(qualifier + ' ' + caption, caption + ' ' + qualifier);
        }
      }
      for (const term of terms) {
        const query = key(term);
        if (!index.has(query)) index.set(query, new Map());
        index.get(query).set(id, entry);
      }
    }
    indexes.set(entries, index);
    return index;
  }

  function search(entries, subject) {
    const query = key(subject);
    if (!query || query.length < 3 || !Array.isArray(entries)) return [];
    const matches = indexEntries(entries).get(query);
    if (!matches) return [];
    return [...matches.values()].map(entry => {
      const provenance = entry.sources.map(source => "Volume " + source.volume + ", PDF page " + source.page).join("; ");
      return {
        ...entry, score: 4, matched: [subject], historical: true,
        description: "Historical reference: DDC 19 (1979). " + provenance +
          ". This older edition may differ from current DDC. Verify the schedule and the work’s disciplinary context before use."
      };
    }).sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }));
  }

  const api = { key, search };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.DDCHistorical = api;
})(typeof window !== "undefined" ? window : globalThis);
