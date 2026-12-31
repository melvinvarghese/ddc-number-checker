(function (root) {
  "use strict";
  const panel = document.querySelector("#subject-catalogue-results");
  if (!panel) return;
  const client = root.DDCSubjectCatalogues.createClient();
  let generation = 0, request, jumpText = "";
  const node = (tag, className, value) => {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (value != null) item.textContent = value;
    return item;
  };
  function link(label, url) {
    const item = node("a", "", label);
    try {
      const target = new URL(url);
      if (target.protocol !== "https:" || !["openlibrary.org", "id.lib.harvard.edu", "d-nb.info"].includes(target.hostname)) return node("span", "", label);
      item.href = target.href;
      item.target = "_blank";
      item.rel = "noopener noreferrer";
    } catch { return node("span", "", label); }
    return item;
  }
  function cancel() {
    generation++;
    request?.abort();
    panel.hidden = true;
    panel.replaceChildren();
    jumpText = "";
    refreshStatusLink();
  }
  function refreshStatusLink() {
    document.querySelector('#results .catalogue-evidence-jump')?.remove();
    if (!jumpText || panel.hidden || root.ddcBatchMode) return;
    const target = document.querySelector('#results .result-description, #results .empty-state');
    if (!target) return;
    const paragraph = node('p', 'catalogue-evidence-jump');
    const anchor = node('a', '', jumpText); anchor.href = '#subject-catalogue-results'; paragraph.append(anchor);
    if (target.matches('.empty-state')) target.append(paragraph);
    else target.after(paragraph);
  }
  function citation(record, number) {
    const assignments = record.assignments.filter(value => value.number === number);
    return record.sourceName + ": " + record.title + (record.authors.length ? " — " + record.authors.join("; ") : "") +
      ". DDC " + assignments.map(value => value.raw + (value.edition ? " (edition " + value.edition + ")" : " (edition not supplied)")).join("; ") + ". " + record.recordUrl;
  }
  function exportEvidence(data) {
    const columns = ["query", "ddc", "rawDdc", "ddcEdition", "broadClass", "sourceSpecificNotation", "source", "recordLevel", "title", "authors", "year", "matchedBy", "recordUrl"];
    const quote = value => {
      let text = String(value ?? "");
      if (/^\s*[=+@-]/.test(text)) text = "'" + text;
      return '"' + text.replace(/"/g, '""') + '"';
    };
    const rows = data.records.flatMap(record => record.assignments.map(value => [data.query.join("; "), value.number, value.raw, value.edition, value.broad, value.sourceVariant, record.sourceName, record.recordLevel, record.title, record.authors.join("; "), record.year, record.match.map(match => match.basis + ": " + match.text).join("; "), record.recordUrl]));
    const url = URL.createObjectURL(new Blob(["\ufeff", [columns.join(","), ...rows.map(row => row.map(quote).join(","))].join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const anchor = node("a"); anchor.href = url; anchor.download = "ddc-catalogue-subject-evidence.csv"; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function render(original, book, token, includeVariants = false) {
    const variantCount = original.records.reduce((sum, record) => sum + record.assignments.filter(value => value.sourceVariant || value.broad).length, 0);
    const records = original.records.map(record => ({ ...record, assignments: record.assignments.filter(value => includeVariants || !(value.sourceVariant || value.broad)) })).filter(record => record.assignments.length);
    const data = { ...original, records, groups: root.DDCSubjectCatalogues.groupRecords(records) };
    jumpText = records.length ? 'View ' + records.length + ' related catalogue records and their sources ↓' : 'View catalogue search status and related records ↓';
    panel.replaceChildren();
    panel.append(node("div", "section-kicker", "CATALOGUE-BACKED SUBJECT SEARCH"), node("h2", "", "What library catalogues show"));
    panel.append(node("p", "result-reason", "DDC numbers recorded for related works, grouped by discipline. These are examples to assess against your book, not an exact-title classification."));
    panel.append(node("p", "catalogue-subject-query", "Subjects: " + data.query.join("; ")));
    const summary = node("p", "catalogue-live-status", records.length + " related records with usable DDC values returned.");
    summary.setAttribute("role", "status"); panel.append(summary);
    if (variantCount) {
      const label = node("label", "catalogue-online-toggle");
      const toggle = document.createElement("input"); toggle.type = "checkbox"; toggle.checked = includeVariants;
      toggle.addEventListener("change", () => { render(original, book, token, toggle.checked); panel.querySelector('.catalogue-variant-toggle')?.focus(); });
      toggle.className = "catalogue-variant-toggle";
      label.append(toggle, node("span", "", "Include broad or source-specific DDC notations (" + variantCount + ")")); panel.append(label);
    }
    const successful = data.sources.filter(source => source.status === "ok");
    if (!data.groups.length) {
      panel.append(node("p", "catalogue-subject-empty", variantCount && !includeVariants
        ? "Only broad or source-specific DDC notations were returned. Enable the option above to inspect them."
        : !successful.length
        ? "The catalogues could not be searched. Your local results are still available; try the online search again later."
        : "No relevant records with an explicit DDC value were returned by the reachable catalogues. This does not mean the subject has no DDC number."));
    }
    const disciplines = new Map();
    for (const group of data.groups) {
      if (!disciplines.has(group.discipline)) {
        const section = node("section", "catalogue-discipline");
        section.append(node("h3", "", group.discipline));
        disciplines.set(group.discipline, section); panel.append(section);
      }
      const card = node("article", "catalogue-number-group"), heading = node("div", "catalogue-number-heading");
      heading.append(node("strong", "catalogue-ddc", group.number));
      const sources = [...new Set(group.records.map(record => record.sourceName))];
      heading.append(node("span", "field-hint", group.records.length + " record(s) · " + sources.length + " catalogue(s)"));
      const copy = node("button", "copy-button", "Copy number"); copy.type = "button";
      copy.setAttribute("aria-label", "Copy DDC " + group.number);
      copy.addEventListener("click", () => root.copyText(group.number, copy, "Number copied"));
      const review = node("button", "copy-button", "Review this candidate"); review.type = "button";
      review.setAttribute("aria-label", "Review catalogue candidate " + group.number);
      review.addEventListener("click", () => {
        if (generation !== token) return;
        if (root.ddcBatchMode || document.querySelector('#search-form button[type="submit"]')?.disabled) {
          let status = card.querySelector('.catalogue-review-status');
          if (!status) { status = node('p', 'field-hint catalogue-review-status'); status.setAttribute('role', 'status'); card.append(status); }
          status.textContent = 'Wait for the current book lookup or batch to finish, then review this candidate.';
          return;
        }
        const evidence = group.records.flatMap(record => record.assignments.filter(value => value.number === group.number).map(value => ({ source: record.sourceName, title: record.title, authors: record.authors.join("; "), recordUrl: record.recordUrl, recordLevel: record.recordLevel, number: value.number, raw: value.raw, edition: value.edition, field: value.field, broad: value.broad, sourceVariant: value.sourceVariant })));
        const broadOnly = group.assignments.every(value => value.sourceVariant || value.broad);
        const note = document.querySelector('#decision-note')?.value || '';
        root.renderResults(book, [{ number: group.number, heading: group.discipline + " — " + book.subject,
          score: 0, matched: data.query, catalogueAnalogy: true, catalogueEvidence: evidence,
          description: "This number is recorded for " + group.records.length + " related work(s) in " + sources.join(", ") + ". " + (broadOnly ? 'The available evidence here is a broad or source-specific DDC notation. ' : '') + "Check the linked records, editions and disciplinary context before applying it to your book." }], "Classification by analogy with related catalogue records; not an exact match to your book.");
        if (note) document.querySelector('#decision-note').value = note;
      });
      heading.append(copy, review); card.append(heading);
      const rows = node("ul", "catalogue-example-list");
      for (const record of group.records) {
        const row = node("li", "catalogue-example");
        row.append(link(record.title, record.recordUrl));
        row.append(node("p", "field-hint", [record.authors.join("; "), record.year, record.sourceName, record.format].filter(Boolean).join(" · ")));
        for (const value of record.assignments.filter(value => value.number === group.number)) {
          row.append(node("p", "catalogue-assignment", "Recorded: " + value.raw + " · " + (value.edition ? "DDC edition: " + value.edition : "DDC edition not supplied") +
            " · " + value.field + (value.broad ? " · Broad DDC-based subject group" : value.sourceVariant ? " · Source-specific DDC notation" : "")));
        }
        row.append(node("p", "field-hint", record.recordLevel));
        row.append(node("p", "catalogue-match", record.match.map(match => match.basis + ": " + match.text).join("; ")));
        const cite = node("button", "copy-button catalogue-citation", "Copy citation"); cite.type = "button";
        cite.addEventListener("click", () => root.copyText(citation(record, group.number), cite, "Citation copied")); row.append(cite);
        rows.append(row);
      }
      if (group.records.length > 3) {
        const details = node("details"); details.append(node("summary", "", "View " + group.records.length + " catalogue records"), rows); card.append(details);
      } else card.append(rows);
      disciplines.get(group.discipline).append(card);
    }
    if (data.withoutDdc?.length) {
      const details = node("details", "catalogue-without-ddc");
      details.append(node("summary", "", "Related records without a DDC field (" + data.withoutDdc.length + " examples)"));
      const rows = node("ul");
      for (const record of data.withoutDdc) { const row = node("li"); row.append(link(record.title, record.recordUrl), node("span", "field-hint", " — " + record.sourceName + "; no explicit DDC returned")); rows.append(row); }
      details.append(rows); panel.append(details);
    }
    const statuses = node("ul", "catalogue-source-status");
    for (const source of data.sources) statuses.append(node("li", "", source.name + ": " + (source.status === "ok"
      ? source.relevant + " relevant, " + source.withDdc + " with DDC (" + source.retrieved + " records checked)"
      : source.status === "access_denied" ? "access denied — partial coverage" : source.status === "rate_limited" ? "temporarily rate-limited" : "unavailable — partial coverage")));
    panel.append(statuses);
    if (data.records.length) {
      const download = node("button", "copy-button", "Export catalogue evidence (CSV)"); download.type = "button";
      download.addEventListener("click", () => exportEvidence(data)); panel.append(download);
    }
    panel.append(node("p", "field-hint", "Catalogue records can disagree or reuse the same original record. Record counts are not a confidence score. Checked " + new Date(data.searchedAt).toLocaleString() + (data.cached ? " · cached response" : "")));
    refreshStatusLink();
  }
  async function search(book) {
    cancel();
    const enabled = document.querySelector("#use-catalogue-evidence");
    if (root.ddcBatchMode || !book.subject || !enabled?.checked) return;
    const token = generation;
    panel.hidden = false;
    jumpText = 'Searching live library catalogues — view evidence panel ↓';
    refreshStatusLink();
    panel.append(node("div", "section-kicker", "CATALOGUE-BACKED SUBJECT SEARCH"), node("h2", "", "Searching related catalogue records…"));
    if (!navigator.onLine) { panel.append(node("p", "", "Online catalogue evidence needs an internet connection. Local subject search still works.")); jumpText = 'Catalogue evidence needs a connection — view details ↓'; refreshStatusLink(); return; }
    let topics;
    try { topics = root.DDCSubjectCatalogues.parseSubjects([book.subject, document.querySelector("#catalogue-additional-subjects")?.value.trim()].filter(Boolean).join("; ")); }
    catch (error) { panel.append(node("p", "", error.message)); jumpText = 'Check catalogue search subjects — view details ↓'; refreshStatusLink(); return; }
    const snapshot = { ...book };
    const controller = new AbortController(); request = controller;
    const timer = setTimeout(() => controller.abort(), 18000);
    try {
      let data;
      if (root.DDC_CATALOGUE_SUBJECT_API) {
        const endpoint = new URL(root.DDC_CATALOGUE_SUBJECT_API, location.href);
        endpoint.searchParams.set("subject", topics.join("; "));
        const response = await fetch(endpoint, { signal: controller.signal, headers: { Accept: "application/json" } });
        if (response.status === 404 || response.status === 405) data = await client.search(topics.join("; "));
        else { if (!response.ok) throw new Error("Catalogue bridge unavailable"); data = await response.json(); }
      } else data = await client.search(topics.join("; "));
      if (token !== generation || controller.signal.aborted) return;
      if (!Array.isArray(data.groups) || !Array.isArray(data.sources) || !Array.isArray(data.records)) throw new Error("Invalid catalogue response");
      render(data, snapshot, token);
    } catch {
      if (token !== generation) return;
      panel.replaceChildren(node("h2", "", "Catalogue search unavailable"), node("p", "", "The online search could not finish. Local results are still available. Try again later."));
      jumpText = 'Catalogue search unavailable — view details ↓'; refreshStatusLink();
    } finally { clearTimeout(timer); }
  }
  document.querySelector("#use-catalogue-evidence")?.addEventListener("change", event => { if (!event.target.checked) cancel(); });
  root.DDCSubjectCatalogueUI = { search, cancel, refreshStatusLink };
})(window);
