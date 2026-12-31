(function(root) {
  "use strict";
  const SOURCE="https://gnlu.ac.in/Library/Class-Numbers", indexes=new WeakMap();
  const key=value=>String(value || "").normalize("NFKC").toLowerCase().replace(/&/g," and ").replace(/[’']/g,"").replace(/[^\p{L}\p{M}\p{N}]+/gu," ").trim();
  function search(entries,subject) {
    if(!Array.isArray(entries) || key(subject).length<3)return [];
    if(!indexes.has(entries)) {
      const index=new Map();
      for(const entry of entries) {
        if(!/^\d{3}(?:\.\d+)?$/.test(entry.number) || entry.status!=="source-reference" || entry.sourceUrl!==SOURCE || !entry.heading)continue;
        for(const term of [entry.heading,...(entry.aliases || [])]) {
          const query=key(term);if(!index.has(query))index.set(query,new Map());index.get(query).set(entry.number+"|"+key(entry.heading),entry);
        }
      }
      indexes.set(entries,index);
    }
    return [...(indexes.get(entries).get(key(subject))?.values() || [])].map(entry=>({...entry,
      score:0,matched:[subject],libraryReference:true,sourceUrl:SOURCE,
      description:"GNLU Library's subject list records "+entry.raw+" for “"+entry.heading+"”. This is a law-library subject-list reference, not a record for your book or a verified current DDC assignment. DDC edition not supplied; verify disciplinary and jurisdictional context.",
      catalogueEvidence:[{source:entry.sourceName,title:entry.heading,authors:"",recordUrl:SOURCE,recordLevel:"Library subject list; not a bibliographic book record",number:entry.number,raw:entry.raw,edition:"",field:"GNLU published class-number list, row "+entry.sourceRow,broad:false,sourceVariant:false}]
    })).sort((a,b)=>a.number.localeCompare(b.number));
  }
  let pending,entries=[];
  function load() {
    if(!pending)pending=root.fetch('./docs/gnlu-subject-index.json').then(r=>{if(!r.ok)throw new Error('Library reference index unavailable');return r.json();}).then(data=>entries=Array.isArray(data.entries)?data.entries:[]).catch(()=>{pending=undefined;return [];});
    return pending;
  }
  const api={key,search,load,get entries(){return entries;}};
  if(typeof module!=="undefined" && module.exports)module.exports=api;
  else root.DDCLibraryReference=api;
})(typeof window!=="undefined" ? window:globalThis);
