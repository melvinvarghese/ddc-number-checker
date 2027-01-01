(function (root) {
  "use strict";

  const SOURCES = [
    { id: "openlibrary", name: "Open Library", url: "https://openlibrary.org", documentation: "https://openlibrary.org/dev/docs/api/search" },
    { id: "harvard", name: "Harvard Library", url: "https://library.harvard.edu", documentation: "https://library.harvard.edu/services-tools/librarycloud" },
    { id: "dnb", name: "German National Library", url: "https://www.dnb.de", documentation: "https://www.dnb.de/EN/Professionell/Metadatendienste/Datenbezug/SRU/sru_node.html" }
  ];
  const LIMIT = 15, MAX_BYTES = 1_500_000;
  const STOP = new Set(["a", "an", "and", "or", "the", "of", "in", "on", "for", "to", "with", "book", "books", "ddc", "dewey", "number"]);
  const VARIANTS = { children: "child", animals: "animal", libraries: "library", languages: "language", tests: "test", methods: "method", sciences: "science", systems: "system", pleadings: "pleading" };
  const EXPANSIONS = { ai: "artificial intelligence", nlp: "natural language processing", iot: "internet of things" };
  const list = value => value == null ? [] : Array.isArray(value) ? value : [value];
  const text = value => typeof value === "string" ? value : value && typeof value === "object" ? text(value["#text"]) : "";
  const trim = value => String(value || "").replace(/\s+/g, " ").trim();
  function tokens(value) {
    return trim(value).normalize("NFKD").replace(/(\p{Script=Latin})\p{M}+/gu, "$1").toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)?.filter(word => !STOP.has(word)).map(word => VARIANTS[word] || word) || [];
  }
  function parseSubjects(value) {
    if (typeof value !== "string" || value.length > 500) throw new Error("Enter up to three subjects (500 characters maximum).");
    const topics = [...new Set(value.split(/[;\n]+/).map(trim).filter(Boolean))];
    if (!topics.length || topics.length > 3 || topics.some(topic => topic.length > 300 || !tokens(topic).some(word => /\p{L}/u.test(word)))) {
      throw new Error("Enter one to three specific subjects, separated by semicolons.");
    }
    return topics.map(topic => EXPANSIONS[topic.toLowerCase()] || topic);
  }
  function ddcValue(raw) {
    const value = trim(raw).replace(/^\[([^\[\]]+)\]$/, "$1");
    if (!/^[\d\s./]+$/.test(value)) return null;
    const number = value.replace(/[\s/]/g, "");
    return /^\d{3}(?:\.\d+)?$/.test(number) ? { number, raw: trim(raw) } : null;
  }
  function assignment(raw, edition, field) {
    const result = ddcValue(raw);
    return result ? { ...result, edition: trim(edition), field, broad: /sdnb/i.test(edition || ""), sourceVariant: /[sk]dnb/i.test(edition || "") } : null;
  }
  function xmlText(value) {
    return String(value || "").replace(/<[^>]*>/g, "").replace(/&#(x[\da-f]+|\d+);/gi, (_, digits) => {
      const code = digits[0].toLowerCase() === "x" ? parseInt(digits.slice(1), 16) : Number(digits);
      return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "\ufffd";
    }).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/g, "").trim();
  }
  function elements(xml, name) {
    const expression = new RegExp("<(?:[\\w.-]+:)?" + name + "\\b([^>]*)>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?" + name + ">", "gi");
    return [...xml.matchAll(expression)].map(match => ({ attributes: match[1], body: match[2] }));
  }
  function attr(attributes, name) {
    return attributes.match(new RegExp("\\b" + name + "\\s*=\\s*[\"']([^\"']*)[\"']", "i"))?.[1] || "";
  }
  function fields(record, tag) { return elements(record, "datafield").filter(field => attr(field.attributes, "tag") === tag); }
  function subs(field, code) { return elements(field?.body || "", "subfield").filter(value => attr(value.attributes, "code") === code).map(value => xmlText(value.body)); }
  function control(record, tag) { return xmlText(elements(record, "controlfield").find(field => attr(field.attributes, "tag") === tag)?.body || ""); }

  function parseOpenLibrary(data) {
    return list(data.docs).slice(0, LIMIT).flatMap(doc => {
      const id = String(doc.key || "").replace(/^\/works\//, "");
      if (!/^OL\d+W$/.test(id)) return [];
      return [{ id, sourceId: "openlibrary", sourceName: "Open Library", title: trim(doc.title), authors: list(doc.author_name).map(trim), year: String(doc.first_publish_year || ""),
        subjects: list(doc.subject).map(trim).slice(0, 40), genres: list(doc.subject).filter(value => /\b(fiction|novels?|poetry)\s*$/i.test(value)),
        recordUrl: "https://openlibrary.org/works/" + id, recordLevel: "Work record; editions grouped", format: "Work", isbn: [],
        assignments: list(doc.ddc).map(value => assignment(value, "", "Open Library ddc (work index)")).filter(Boolean) }];
    });
  }
  function parseHarvard(data) {
    return list(data.items?.mods).slice(0, LIMIT).flatMap(mods => {
      const identifiers = list(mods.recordInfo?.recordIdentifier);
      const identifier = identifiers.find(identifier => /ALMA/i.test(identifier?.["@source"])) || identifiers.find(identifier => /ALEPH/i.test(identifier?.["@source"]));
      const id = text(identifier);
      if (!/^\d{8,22}$/.test(id)) return [];
      const titleInfo = list(mods.titleInfo).find(title => !title?.["@type"]) || list(mods.titleInfo)[0] || {};
      const subjects = list(mods.subject).map(subject => [subject.topic, subject.geographic, subject.temporal, subject.name?.namePart].flatMap(list).map(text).filter(Boolean).join(" — ")).filter(Boolean);
      const authorNames = list(mods.name).map(name => list(name.namePart).filter(part => !["date", "termsOfAddress"].includes(part?.["@type"])).map(text).join(" ")).filter(Boolean);
      const origins = list(mods.originInfo);
      return [{ id, sourceId: "harvard", sourceName: "Harvard Library", title: [text(titleInfo.nonSort), text(titleInfo.title), text(titleInfo.subTitle)].filter(Boolean).join(" "), authors: authorNames.slice(0, 3),
        year: text(list(origins.flatMap(origin => list(origin.dateIssued)))[0]), subjects: subjects.slice(0, 40), genres: [...list(mods.genre).map(text), ...list(mods.subject).flatMap(subject => list(subject.genre).map(text))],
        format: origins.some(origin => text(origin.issuance) === "continuing") ? "Serial / journal" : "Catalogue record", recordLevel: "Bibliographic record", isbn: list(mods.identifier).filter(value => value?.["@type"] === "isbn").map(text),
        recordUrl: "https://id.lib.harvard.edu/" + (/ALEPH/i.test(identifier?.["@source"]) ? "aleph/" : "alma/") + id + "/catalog",
        assignments: list(mods.classification).filter(value => String(value?.["@authority"] || "").toLowerCase() === "ddc").map(value => assignment(text(value), value["@edition"] || "", "MODS classification authority=ddc")).filter(Boolean) }];
    });
  }
  function parseDnb(xml, source = null) {
    if (/<!DOCTYPE/i.test(xml)) throw new Error("Unsupported catalogue XML.");
    const wrappers = elements(xml, "recordData");
    return (wrappers.length ? wrappers : elements(xml, "record")).slice(0, LIMIT).flatMap(wrapper => {
      const record = wrapper.body, id = control(record, "001");
      if (!(source?.idPattern || /^[\dXx]{6,22}$/).test(id)) return [];
      const title = fields(record, "245")[0], author = fields(record, "100")[0] || fields(record, "110")[0];
      const subjects = ["650", "651", "653", "689"].flatMap(tag => fields(record, tag)).map(field => ["a", "x", "y", "z"].flatMap(code => subs(field, code)).join(" — ")).filter(Boolean);
      const year = ["264", "260"].flatMap(tag => fields(record, tag)).flatMap(field => subs(field, "c"))[0] || "";
      return [{ id, sourceId: source?.id || "dnb", sourceName: source?.name || "German National Library", title: [...subs(title, "a"), ...subs(title, "b")].join(" "), authors: subs(author, "a"), year,
        publishers: ["264","260"].flatMap(tag=>fields(record,tag)).flatMap(field=>subs(field,"b")).slice(0,3),
        languages: fields(record,"041").flatMap(field=>subs(field,"a")).slice(0,6),
        subjects: subjects.slice(0, 40), genres: [...fields(record, "655").flatMap(field => subs(field, "a")), ...["650", "651"].flatMap(tag => fields(record, tag)).flatMap(field => subs(field, "v"))], recordUrl: source ? source.recordUrl(id, fields(record,"010").flatMap(field=>subs(field,"a"))[0] || "") : "https://d-nb.info/" + id, format: "Catalogue record", recordLevel: "Bibliographic record",
        isbn: fields(record, "020").flatMap(field => subs(field, "a")), assignments: fields(record, "082").flatMap(field => subs(field, "a").map(raw => assignment(raw, subs(field, "2")[0] || "", "MARC 082 $a"))).filter(Boolean) }];
    });
  }

  function matchSubject(record, topics) {
    const wantsFiction = topics.some(topic => /\b(fiction|novel|poetry|poem|drama|literature)\b/i.test(topic));
    if (!wantsFiction && (record.genres || []).some(genre => /\b(fiction|novel|poetry)\b/i.test(genre))) return null;
    const title = new Set(tokens(record.title));
    const headings = (record.subjects || []).map(subject => ({ subject, words: new Set(tokens(subject)) }));
    const evidence = [];
    for (const topic of topics) {
      const wanted = tokens(topic);
      if (!wanted.length) return null;
      const heading = headings.find(item => wanted.every(word => item.words.has(word)));
      if (heading) evidence.push({ topic, basis: "Subject heading", text: heading.subject });
      else if (wanted.every(word => title.has(word)) && tokens(record.title).some((_, index, words) => wanted.every(word => words.slice(index, index + wanted.length + 2).includes(word)))) evidence.push({ topic, basis: "Title keywords", text: record.title });
      else return null;
    }
    return evidence;
  }
  function sourceUrl(id, topics) {
    const phrase = topics.join(" ");
    const quoted = value => '"' + value.replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
    if (id === "openlibrary") {
      const q = topics.flatMap(topic => tokens(topic).map(word => '(subject:' + quoted(word) + ' OR title:' + quoted(word) + ')')).join(" AND ");
      return "https://openlibrary.org/search.json?" + new URLSearchParams({ q, fields: "key,title,author_name,first_publish_year,ddc,subject", limit: String(LIMIT) });
    }
    if (id === "harvard") return "https://api.lib.harvard.edu/v2/items.json?" + new URLSearchParams({ subject: phrase, limit: String(LIMIT) });
    if (id === "dnb") return "https://services.dnb.de/sru/dnb?" + new URLSearchParams({ version: "1.1", operation: "searchRetrieve", query: topics.map(topic => '(dnb.tit all ' + quoted(topic) + ' or dnb.sw all ' + quoted(topic) + ')').join(" and "), recordSchema: "MARC21-xml", maximumRecords: String(LIMIT) });
    throw new Error("Unknown catalogue source.");
  }
  const DISCIPLINES = ["General works, information & computing", "Philosophy & psychology", "Religion", "Social sciences & law", "Language", "Science & mathematics", "Technology, medicine & applied sciences", "Arts, recreation & sport", "Literature", "History & geography"];
  function groupRecords(records) {
    const groups = new Map();
    for (const record of records) for (const item of record.assignments) {
      if (!groups.has(item.number)) groups.set(item.number, { number: item.number, discipline: DISCIPLINES[Number(item.number[0])], records: [], assignments: [] });
      const group = groups.get(item.number);
      if (!group.records.some(value => value.sourceId === record.sourceId && value.id === record.id)) group.records.push(record);
      group.assignments.push({ ...item, sourceId: record.sourceId, recordId: record.id });
    }
    return [...groups.values()].sort((a, b) => a.number.localeCompare(b.number, "en", { numeric: false }));
  }
  async function readResponse(response) {
    if (!response.ok) {
      const error = new Error(response.status === 429 ? "Catalogue is rate-limiting requests." : "Catalogue returned HTTP " + response.status);
      error.status = response.status;
      const retry = response.headers.get('retry-after');
      if (retry) error.retryMs = /^\d+$/.test(retry) ? Number(retry) * 1000 : Math.max(0, Date.parse(retry) - Date.now());
      throw error;
    }
    if (Number(response.headers.get("content-length") || 0) > MAX_BYTES) throw new Error("Catalogue response is too large.");
    if (!response.body?.getReader) {
      const body = await response.text();
      if (new TextEncoder().encode(body).length > MAX_BYTES) throw new Error("Catalogue response is too large.");
      return body;
    }
    const reader = response.body.getReader(), chunks = []; let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_BYTES) { await reader.cancel(); throw new Error("Catalogue response is too large."); }
      chunks.push(value);
    }
    const result = new Uint8Array(size); let offset = 0;
    for (const chunk of chunks) { result.set(chunk, offset); offset += chunk.length; }
    return new TextDecoder().decode(result);
  }
  function createClient(options = {}) {
    const fetcher = options.fetch || root.fetch.bind(root), now = options.now || Date.now;
    const cache = options.cache || new Map(), pending = new Map(), lastRequest = new Map(), cooldowns = options.cooldowns || new Map();
    const sourceIds = options.sources || SOURCES.map(source => source.id);
    async function search(subject) {
      const topics = parseSubjects(subject), key = JSON.stringify(topics.map(topic => topic.toLowerCase()));
      if (cache.has(key) && cache.get(key).expires > now()) return { ...cache.get(key).data, cached: true };
      if (pending.has(key)) return pending.get(key);
      if (pending.size >= 8) { const error = new Error("Catalogue search is busy. Try again shortly."); error.status = 503; throw error; }
      const operation = (async () => {
        const records = [], withoutDdc = [], statuses = [];
        // One bounded request per provider. Different catalogues may run in parallel.
        await Promise.all(SOURCES.filter(source => sourceIds.includes(source.id)).map(async source => {
          const cooldown = cooldowns.get(source.id);
          if (cooldown && cooldown.until > now()) {
            statuses.push({ id: source.id, name: source.name, status: cooldown.status, message: cooldown.message, retryAt: new Date(cooldown.until).toISOString() });
            return;
          }
          const controller = new AbortController(), timer = setTimeout(() => controller.abort(), options.timeoutMs || 10000);
          try {
            const gap = (options.minIntervalMs ?? 1100) - (now() - (lastRequest.get(source.id) || 0));
            lastRequest.set(source.id, now() + Math.max(0, gap));
            if (gap > 0) await new Promise(resolve => setTimeout(resolve, gap));
            const headers = { Accept: source.id === "dnb" ? "application/xml" : "application/json" };
            if (typeof window === "undefined") headers["User-Agent"] = options.userAgent || "DDCFinder/1.0 (https://ddcfinder.melvinvarghese.in; human-initiated catalogue lookup)";
            const body = await readResponse(await fetcher(sourceUrl(source.id, topics), { headers, signal: controller.signal, redirect: "error" }));
            if (source.id === "dnb" && /<(?:[\w.-]+:)?diagnostics?\b/i.test(body) && !/<(?:[\w.-]+:)?recordData\b/i.test(body)) throw new Error("Catalogue rejected the query.");
            const found = source.id === "openlibrary" ? parseOpenLibrary(JSON.parse(body)) : source.id === "harvard" ? parseHarvard(JSON.parse(body)) : parseDnb(body);
            let relevant = 0, withDdc = 0;
            for (const record of found) {
              const match = matchSubject(record, topics);
              if (!match) continue;
              relevant++;
              const item = { ...record, match };
              if (record.assignments.length) { records.push(item); withDdc++; }
              else if (withoutDdc.filter(value => value.sourceId === source.id).length < 3) withoutDdc.push(item);
            }
            statuses.push({ id: source.id, name: source.name, status: "ok", retrieved: found.length, relevant, withDdc });
          } catch (error) {
            const status = [401,403].includes(error.status) ? 'access_denied' : error.status === 429 ? 'rate_limited' : 'unavailable';
            const message = status === 'access_denied' ? 'Catalogue denied access.' : error.name === "AbortError" ? "Catalogue timed out." : "Catalogue could not be reached or read.";
            const entry = { id: source.id, name: source.name, status, message };
            if (status === 'access_denied' || status === 'rate_limited') {
              const delay = Math.max(1000, Math.min(error.retryMs || (status === 'access_denied' ? 3600000 : 300000), 86400000));
              cooldowns.set(source.id, { status, message, until: now() + delay });
              entry.retryAt = new Date(now() + delay).toISOString();
            }
            statuses.push(entry);
          } finally { clearTimeout(timer); }
        }));
        records.sort((a, b) => a.sourceId.localeCompare(b.sourceId) || a.id.localeCompare(b.id));
        statuses.sort((a, b) => a.id.localeCompare(b.id));
        const data = { query: topics, records, withoutDdc, groups: groupRecords(records), sources: statuses, searchedAt: new Date(now()).toISOString(), cached: false };
        cache.set(key, { data, expires: now() + (statuses.every(source => source.status === "ok") ? 900000 : 30000) });
        while (cache.size > 60) cache.delete(cache.keys().next().value);
        return data;
      })();
      pending.set(key, operation);
      try { return await operation; } finally { pending.delete(key); }
    }
    return { search };
  }
  const api = { SOURCES, parseSubjects, ddcValue, parseOpenLibrary, parseHarvard, parseDnb, matchSubject, sourceUrl, groupRecords, createClient, readResponse };
  root.DDCSubjectCatalogues = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
