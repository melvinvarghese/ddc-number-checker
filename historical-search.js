(function (root) {
  "use strict";

  // Historical OCR data must never participate in fuzzy/semantic ranking or
  // silently override a contemporary, manually maintained classification rule.
  function key(value) {
    return String(value || "").normalize("NFKC").toLowerCase()
      .replace(/&/g, " and ").replace(/[’']/g, "")
      .replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");
  }

  function search(entries, subject) {
    const query = key(subject);
    if (!query || query.length < 3) return [];
    const results = new Map();
    for (const entry of entries || []) {
      if (!/^\d{3}(?:\.\d+)?$/.test(entry.number) || !entry.heading || !entry.sources?.length) continue;
      if (![entry.heading, ...(entry.aliases || [])].some(term => key(term) === query)) continue;
      const id = entry.number + "|" + key(entry.heading);
      if (results.has(id)) continue;
      const provenance = entry.sources.map(source => "Volume " + source.volume + ", PDF page " + source.page).join("; ");
      results.set(id, {
        ...entry, score: 4, matched: [subject], historical: true,
        description: "Historical reference: DDC 19 (1979). " + provenance +
          ". This older edition may differ from current DDC. Verify the schedule and the work’s disciplinary context before use."
      });
    }
    return [...results.values()].sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }));
  }

  const api = { key, search };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.DDCHistorical = api;
})(typeof window !== "undefined" ? window : globalThis);
