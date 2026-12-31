(function(root){
  "use strict";
  const BASE="https://www.oclc.org/content/dam/oclc/webdewey/help/",EDITION="DDC Abridged Edition 15 (2012)",indexes=new WeakMap();
  const key=value=>String(value || "").normalize("NFKC").toLowerCase().replace(/&/g," and ").replace(/[’']/g,"").replace(/[^\p{L}\p{M}\p{N}]+/gu," ").trim();
  const pages={"000.pdf":45,"100.pdf":31,"200.pdf":48,"300.pdf":214,"400.pdf":22,"500.pdf":80,"600.pdf":125,"700.pdf":97,"800.pdf":22,"900.pdf":61};
  function decode(data){
    if(data.edition!==EDITION || data.abridged!==true || data.schemaVersion!==1 || !Array.isArray(data.rows))throw Error('Unexpected reference format or edition');
    return data.rows.flatMap(row=>{
      if(!Array.isArray(row) || row.length!==9 || !Number.isInteger(row[3]) || row[3]<0 || row[3]>9 || !Array.isArray(row[6]) || !Array.isArray(row[8]))return [];
      const [number,caption,notation,sourceIndex,pdfPage,printedPage,qualifiers,flags,special]=row;
      if(typeof number!=='string' || typeof caption!=='string' || !qualifiers.every(q=>typeof q==='string') || !special.every(q=>typeof q==='string'))return [];
      const parent=qualifiers.at(-1) || '',heading=parent?parent+' — '+caption:caption;
      const aliases=[heading,...(parent?[parent+' '+caption,caption+' '+parent]:[]),...((flags&4)?[caption]:[]),...special];
      return [{number,caption,notation,heading,qualifiers,aliases:[...new Set(aliases)],source:{file:String(sourceIndex*100).padStart(3,'0')+'.pdf',pdfPage,printedPage:String(printedPage || '')},restrictedContext:!!(flags&1),hasAddInstruction:!!(flags&2),status:'active-caption'}];
    }).filter(valid);
  }
  function valid(entry){return entry?.status==='active-caption' && /^\d{3}(?:\.\d+)?$/.test(entry.number) && entry.heading && pages[entry.source?.file] && Number.isInteger(entry.source.pdfPage) && entry.source.pdfPage>=1 && entry.source.pdfPage<=pages[entry.source.file] && entry.number[0]===entry.source.file[0];}
  function search(entries,subject){
    if(!Array.isArray(entries) || key(subject).length<2)return [];
    if(!indexes.has(entries)){
      const index=new Map();
      for(const entry of entries){if(!valid(entry))continue;for(const term of [entry.heading,...(entry.aliases || [])]){const q=key(term);if(!index.has(q))index.set(q,new Map());index.get(q).set(entry.number,entry);}}
      indexes.set(entries,index);
    }
    return [...(indexes.get(entries).get(key(subject))?.values() || [])].map(entry=>{
      const sourceUrl=BASE+entry.source.file+'#page='+entry.source.pdfPage;
      const location=entry.source.file+', PDF page '+entry.source.pdfPage+(entry.source.printedPage?' (printed page '+entry.source.printedPage+')':'');
      return {...entry,score:0,matched:[subject],oclcReference:true,sourceUrl,
        description:'Official OCLC schedule reference: '+EDITION+'. '+location+'. This is an abridged 2012 schedule, not the continuously updated full WebDewey database. Verify the book’s subject, hierarchy and current schedule before use.'+(entry.restrictedContext || entry.hasAddInstruction?' The source includes contextual or number-building instructions; inspect the cited page.':''),
        catalogueEvidence:[{source:'OCLC',title:entry.heading,authors:'',recordUrl:sourceUrl,recordLevel:'Published abridged schedule caption; not a book record',number:entry.number,raw:entry.notation,edition:EDITION,field:location,broad:false,sourceVariant:false}]
      };
    }).sort((a,b)=>a.number.localeCompare(b.number));
  }
  let pending,entries=[];
  function load(){
    if(!pending)pending=root.fetch('./docs/oclc-abridged15-index.json').then(r=>{if(!r.ok)throw Error('OCLC reference index unavailable');return r.json();}).then(data=>entries=decode(data)).catch(()=>{pending=undefined;return [];});
    return pending;
  }
  const api={key,search,load,valid,decode,get entries(){return entries;}};
  if(typeof module!=='undefined' && module.exports)module.exports=api;else root.DDCOCLCReference=api;
})(typeof window!=='undefined'?window:globalThis);
