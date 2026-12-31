(function (root) {
  "use strict";
  const core = root.DDCSubjectCatalogues || (typeof require === "function" && require("./subject-search.js"));
  const SOURCES = [
    { id: "openlibrary", name: "Open Library" },
    { id: "dnb", name: "German National Library", recordUrl: id => "https://d-nb.info/" + id },
    { id: "k10plus", name: "K10plus", recordUrl: id => "https://opac.k10plus.de/DB=2.299/PPNSET?PPN=" + id },
    { id: "loc", name: "Library of Congress", recordUrl: (id,lccn) => /^\d{8,12}$/.test(lccn?.trim()) ? "https://lccn.loc.gov/"+lccn.trim() : "https://catalog.loc.gov/vwebv/holdingsInfo?bibId=" + id },
    { id: "hathitrust", name: "HathiTrust", recordUrl: id => "https://catalog.hathitrust.org/Record/" + id }
  ];
  function isbn(value) {
    const text = String(value || "").trim().replace(/[\s-]/g, "").toUpperCase();
    if (/^\d{9}[\dX]$/.test(text) && [...text].reduce((sum,c,i) => sum + (c === "X" ? 10 : +c) * (10-i),0) % 11 === 0) {
      const base = "978" + text.slice(0,9);
      return base + ((10 - [...base].reduce((sum,c,i) => sum + +c * (i%2 ? 3 : 1),0)%10)%10);
    }
    if (/^97[89]\d{10}$/.test(text) && [...text].reduce((sum,c,i) => sum + +c*(i%2 ? 3 : 1),0)%10 === 0) return text;
    return null;
  }
  function query(input = {}) {
    const title = String(input.title || "").trim(), author = String(input.author || "").trim();
    if (title.length > 180 || author.length > 120 || String(input.isbn || "").length > 24) throw new Error("Search input is too long.");
    if (input.isbn) { const number = isbn(input.isbn); if (!number) throw new Error("Enter a valid ISBN-10 or ISBN-13."); return {isbn:number,title:"",author:""}; }
    if (!title || title.length < 2) throw new Error("Enter a book title or valid ISBN.");
    return {title,author,isbn:""};
  }
  function batch(value) {
    if (typeof value !== "string" || value.length > 4000) throw new Error("Paste up to 30 ISBNs.");
    const values = value.split(/[\s,;]+/).filter(Boolean);
    if (!values.length || values.length > 30) throw new Error("Enter 1–30 ISBNs, separated by lines, commas or spaces.");
    return values.map(raw => ({raw,isbn:isbn(raw)}));
  }
  const normal = value => String(value || "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu," ").trim();
  function match(record, q) {
    if (q.isbn) return (record.isbn || []).some(value => isbn(String(value).replace(/\s*\([^)]*\).*$/, "")) === q.isbn) ? "ISBN in bibliographic record" : null;
    const title = normal(record.title), wanted = normal(q.title);
    // Candidate selection remains manual; all entered title words and author words must match.
    if (!wanted.split(" ").every(word => title.split(" ").includes(word))) return null;
    if (wanted.split(" ").length >= 3 && title !== wanted && !title.startsWith(wanted+" ")) return null;
    if (q.author && !normal(q.author).split(" ").every(word => normal(record.authors.join(" ")).split(" ").includes(word))) return null;
    return title === wanted ? "Matching title; verify edition" : "Title candidate; verify edition";
  }
  function url(id,q) {
    const quote = value => '"' + value.replace(/["\\]/g," ") + '"';
    if (id === "openlibrary") return q.isbn ? "https://openlibrary.org/api/books?"+new URLSearchParams({bibkeys:"ISBN:"+q.isbn,format:"json",jscmd:"data"}) : "https://openlibrary.org/search.json?" + new URLSearchParams({title:q.title,...(q.author ? {author:q.author}:{}),fields:"key,title,author_name,first_publish_year,ddc,subject,isbn,cover_i,language,publisher",limit:"6"});
    if (id === "hathitrust") return "https://catalog.hathitrust.org/api/volumes/full/isbn/" + q.isbn + ".json";
    const cql = id === "k10plus" ? q.isbn ? "pica.isb="+quote(q.isbn) : "pica.tit all "+quote(q.title)+(q.author ? " and pica.per all "+quote(q.author):"")
      : id === "loc" ? q.isbn ? "bath.isbn="+quote(q.isbn) : "dc.title="+quote(q.title)+(q.author ? " and dc.creator="+quote(q.author):"")
      : q.isbn ? "dnb.isbn="+quote(q.isbn) : "dnb.tit all "+quote(q.title)+(q.author ? " and dnb.per all "+quote(q.author):"");
    const endpoint = id === "k10plus" ? "https://sru.k10plus.de/opac-de-627" : id === "loc" ? "https://lx2.loc.gov/sru/lcdb" : "https://services.dnb.de/sru/dnb";
    return endpoint+"?"+new URLSearchParams({version:"1.1",operation:"searchRetrieve",query:cql,recordSchema:id === "dnb" ? "MARC21-xml":"marcxml",maximumRecords:"6"});
  }
  function parse(id,body) {
    if (id === "openlibrary") {
      const data = JSON.parse(body);
      if (!Array.isArray(data.docs)) return Object.values(data).slice(0,6).flatMap(book => {
        const id=String(book.key || "").replace(/^\/books\//,"");
        if(!/^OL\d+M$/.test(id))return [];
        return [{id,sourceId:"openlibrary",sourceName:"Open Library",title:book.title || "",authors:(book.authors || []).map(a=>a.name),year:book.publish_date || "",publishers:(book.publishers || []).map(p=>p.name),languages:[],cover:book.cover?.medium || "",subjects:(book.subjects || []).map(s=>s.name),genres:[],recordUrl:"https://openlibrary.org/books/"+id,recordLevel:"Edition record",format:"Book",isbn:[...(book.identifiers?.isbn_10 || []),...(book.identifiers?.isbn_13 || [])],assignments:(book.classifications?.dewey_decimal_class || []).map(raw=>core.ddcValue(raw)).filter(Boolean).map(a=>({...a,edition:"",field:"Open Library classifications.dewey_decimal_class",broad:false,sourceVariant:false}))}];
      });
      return core.parseOpenLibrary(data).map(record => {
        const doc=data.docs.find(doc=>doc.key === "/works/"+record.id) || {};
        return {...record,isbn:(doc.isbn || []).slice(0,100),publishers:(doc.publisher || []).slice(0,3),languages:(doc.language || []).slice(0,6),cover:/^\d+$/.test(String(doc.cover_i || "")) ? "https://covers.openlibrary.org/b/id/"+doc.cover_i+"-M.jpg":""};
      });
    }
    const source = SOURCES.find(source => source.id === id);
    if (id === "hathitrust") {
      const data = JSON.parse(body);
      return Object.entries(data.records || {}).slice(0,6).flatMap(([id,record]) => core.parseDnb(record["marc-xml"] || record.marcxml || "",source).map(parsed => ({...parsed,id,recordUrl:/^\d{9}$/.test(id) ? source.recordUrl(id):parsed.recordUrl,isbn:[...parsed.isbn,...(record.isbns || [])]})));
    }
    if (/<(?:[\w.-]+:)?diagnostics?\b/i.test(body) && !/<(?:[\w.-]+:)?recordData\b/i.test(body)) throw new Error("Catalogue rejected the query.");
    return core.parseDnb(body,source);
  }
  function csv(rows) {
    const cell = value => '"'+String(value ?? "").replace(/^([\s]*[=+@-])/,"'$1").replace(/"/g,'""')+'"';
    const columns = ["input","isbn13","status","title","authors","ddc","rawDdc","edition","source","recordLevel","match","recordUrl","sourceCoverage","searchedAt","broadNotation","sourceSpecificNotation"];
    return "\ufeff"+[columns.join(","),...rows.flatMap(row => {
      const coverage=(row.data?.sources || []).map(s=>s.name+": "+s.status).join("; ");
      if (!row.data?.records.length) return [[row.raw,row.isbn,row.status,"","","","","","","","","",coverage,row.data?.searchedAt,"",""]];
      return row.data.records.flatMap(record => (record.assignments.length ? record.assignments : [{}]).map(a => [row.raw,row.isbn,row.status,record.title,record.authors.join("; "),a.number,a.raw,a.edition,record.sourceName,record.recordLevel,record.match,record.recordUrl,coverage,row.data.searchedAt,a.broad,a.sourceVariant]));
    }).map(row => row.map(cell).join(","))].join("\r\n");
  }
  function createClient(options = {}) {
    const fetcher = options.fetch || root.fetch.bind(root), cache = new Map(), pending = new Map(), cooldowns = new Map();
    let queue = Promise.resolve();
    function search(input) {
      const q = query(input), key = JSON.stringify(q);
      if (cache.has(key) && cache.get(key).until > Date.now()) return Promise.resolve({...cache.get(key).data,cached:true});
      if (pending.has(key)) return pending.get(key);
      if (pending.size >= 8) return Promise.reject(new Error("Catalogue is busy. Try again shortly."));
      const task = queue.catch(()=>{}).then(async () => {
        const records = [], sources = [];
        await Promise.all(SOURCES.filter(s => (!options.sources || options.sources.includes(s.id)) && (q.isbn || s.id !== "hathitrust")).map(async source => {
          if ((cooldowns.get(source.id)?.until || 0) > Date.now()) { sources.push({...cooldowns.get(source.id).status}); return; }
          const controller = new AbortController(), timer = setTimeout(()=>controller.abort(), options.timeoutMs || 10000);
          try {
            const headers = {Accept: ["openlibrary","hathitrust"].includes(source.id) ? "application/json":"application/xml"};
            if (typeof window === "undefined") headers["User-Agent"]="DDCFinder/1.0 (https://ddcfinder.melvinvarghese.in; human-initiated lookup)";
            const body = await core.readResponse(await fetcher(url(source.id,q),{headers,signal:controller.signal,redirect:"error"}));
            const found = parse(source.id,body);
            for (const record of found) { const basis = match(record,q); if (basis) records.push({...record,match:basis}); }
            sources.push({id:source.id,name:source.name,status:"ok",retrieved:found.length});
          } catch(error) {
            const status = {id:source.id,name:source.name,status:[401,403].includes(error.status)?"access_denied":error.status===429?"rate_limited":"unavailable"};
            sources.push(status);
            if (status.status !== "unavailable") cooldowns.set(source.id,{status,until:Date.now()+(status.status==="access_denied"?3600000:300000)});
          } finally {clearTimeout(timer);}
        }));
        records.sort((a,b)=> Number(b.assignments.length>0)-Number(a.assignments.length>0) || a.sourceId.localeCompare(b.sourceId));
        const data = {query:q,records,sources,searchedAt:new Date().toISOString(),cached:false};
        cache.set(key,{data,until:Date.now()+(sources.every(s=>s.status==="ok")?900000:30000)});
        if(cache.size>60) cache.delete(cache.keys().next().value);
        // Every sequential lookup waits before the next item, including ISBN batches.
        await new Promise(resolve=>setTimeout(resolve,options.minIntervalMs ?? 1100));
        return data;
      });
      queue = task; pending.set(key,task);
      return task.finally(()=>pending.delete(key));
    }
    return {search};
  }
  const api = {SOURCES,isbn,query,batch,match,url,parse,csv,createClient};
  root.DDCBookCatalogues = api;
  if (typeof module !== "undefined" && module.exports) module.exports=api;
})(typeof window !== "undefined" ? window : globalThis);
