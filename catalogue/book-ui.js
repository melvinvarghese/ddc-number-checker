(function(root) {
  "use strict";
  const api = root.DDCBookCatalogues, form = document.querySelector("#catalogue-book-form");
  if (!api || !form) return;
  const client = api.createClient(), output = document.querySelector("#catalogue-book-output"), batchOutput = document.querySelector("#catalogue-batch-output");
  const start = document.querySelector("#catalogue-batch-start"), stop = document.querySelector("#catalogue-batch-stop"), exportButton = document.querySelector("#catalogue-batch-export");
  let generation = 0, stopped = false, rows = [], busy = false;
  const node = (tag,text,className) => { const element = document.createElement(tag); element.textContent=text || ""; if(className) element.className=className; return element; };
  function link(url,label) {
    try {
      const target = new URL(url);
      if (target.protocol !== "https:" || !["openlibrary.org","d-nb.info","opac.k10plus.de","catalog.loc.gov","lccn.loc.gov","catalog.hathitrust.org"].includes(target.hostname)) return node("span",label);
      const anchor=node("a",label); anchor.href=target.href; anchor.target="_blank"; anchor.rel="noopener noreferrer"; return anchor;
    } catch { return node("span",label); }
  }
  async function search(input) {
    const q=api.query(input);
    if (!navigator.onLine) throw new Error("Catalogue lookup needs an internet connection. Local subject search remains available.");
    if (root.DDC_CATALOGUE_BOOK_API) {
      const response = await fetch(root.DDC_CATALOGUE_BOOK_API+"?"+new URLSearchParams(q),{signal:AbortSignal.timeout(65000),cache:"no-store"});
      if (![404,405].includes(response.status)) {
        if(!response.ok) throw new Error("The catalogue bridge is unavailable. Try again later.");
        const data=await response.json();
        if(!Array.isArray(data.records) || !Array.isArray(data.sources) || !data.query)throw new Error("The catalogue bridge returned an unreadable response.");
        return data;
      }
    }
    return client.search(q);
  }
  function status(data) {
    const count = data.records.filter(record=>record.assignments.length).length;
    return count ? count+" records with recorded DDC values" : data.sources.every(source=>source.status!=="ok") ? "Catalogue services unavailable; coverage could not be checked" : "No supported DDC found in the checked records";
  }
  function render(original,target,includeVariants=false) {
    const data={...original,records:original.records.map(record=>({...record,hiddenVariants:record.assignments.some(a=>a.broad || a.sourceVariant),assignments:record.assignments.filter(a=>includeVariants || (!a.broad && !a.sourceVariant))}))};
    target.replaceChildren(node("h3",!data.records.some(r=>r.assignments.length) && original.records.some(r=>r.assignments.length) ? "Only broad / source-specific notations found" : status(data)));
    if(original.records.some(r=>r.assignments.some(a=>a.broad || a.sourceVariant))) {
      const label=node("label","","catalogue-variant-toggle"),toggle=node("input");toggle.type="checkbox";toggle.checked=includeVariants;
      toggle.addEventListener("change",()=>render(original,target,toggle.checked));label.append(toggle,document.createTextNode(" Include broad / source-specific notations (verify before use)"));target.append(label);
    }
    target.append(node("p",data.sources.map(source=>source.name+": "+source.status.replace(/_/g," ")).join(" · "),"field-hint"));
    if (!data.records.length) target.append(node("p","Try another edition's ISBN or a title and author. You can also search the main subject form for related works; no result here does not mean a DDC number does not exist."));
    const list=node("div","","catalogue-book-candidates");
    for(const record of data.records) {
      const card=node("article","","catalogue-book-candidate");
      if(record.cover)try{
        const url=new URL(record.cover);
        if(url.protocol==="https:" && url.hostname==="covers.openlibrary.org" && /^\/b\/id\/\d+-[SML]\.jpg$/.test(url.pathname)){
          const image=node("img","","catalogue-book-cover");image.src=url.href;image.alt="Cover supplied for "+record.title;image.loading="lazy";image.referrerPolicy="no-referrer";image.addEventListener("error",()=>image.remove());card.append(image);
        }
      }catch{}
      card.append(node("h4",record.title),node("p",[record.authors.join("; "),record.year].filter(Boolean).join(" · ")));
      card.append(node("p",(record.publishers?.length ? record.publishers.join("; ")+" · ":"")+(record.languages?.length ? "Language codes: "+record.languages.join(", "):"Language not supplied"),"field-hint"));
      if(record.isbn?.length)card.append(node("p","Record ISBNs: "+record.isbn.slice(0,8).join("; ")+(record.isbn.length>8?" (more in the source record)":""),"field-hint"));
      if(record.subjects?.length){const details=node("details");details.append(node("summary","Subject headings"),node("p",record.subjects.slice(0,12).join("; ")));card.append(details);}
      card.append(node("p",record.recordLevel+" · "+record.match,"field-hint"));
      for(const a of record.assignments) {
        const line=node("p"); line.append(node("strong","DDC "+a.number),node("span"," — recorded: "+a.raw+"; "+(a.edition ? "edition/variant "+a.edition : "edition not supplied")+(a.sourceVariant ? " (source-specific notation; verify before use)":""))); card.append(line);
        const review=node("button","Review DDC "+a.number,"copy-button");review.type="button";
        review.addEventListener("click",()=>{
          if(root.ddcBatchMode || document.querySelector('#search-form button[type="submit"]')?.disabled) { review.textContent="Wait for current lookup to finish"; return; }
          const note=document.querySelector('#decision-note')?.value || "";
          const book={title:record.title,author:record.authors.join("; "),isbn:data.query.isbn || "",subject:"",language:"",workType:"",workTypeLabel:"",audienceLabel:"",approachLabel:""};
          const evidence={source:record.sourceName,title:record.title,authors:record.authors.join("; "),recordUrl:record.recordUrl,recordLevel:record.recordLevel,number:a.number,raw:a.raw,edition:a.edition,field:a.field,broad:a.broad,sourceVariant:a.sourceVariant};
          root.renderResults(book,[{number:a.number,heading:record.title,score:0,matched:[record.match],catalogueRecord:true,catalogueEvidence:[evidence],description:"Recorded DDC from "+record.sourceName+". "+record.recordLevel+"; "+record.match+". Verify language, edition and your shelving policy before saving."}],"Copied catalogue evidence; review the bibliographic record before applying this number.");
          if(note)document.querySelector('#decision-note').value=note;
        });card.append(review);
      }
      if(!record.assignments.length) card.append(node("p",record.hiddenVariants ? "Only broad / source-specific notations supplied; hidden until you enable the option above." : "Record found; no supported DDC field supplied."));
      card.append(link(record.recordUrl,"View record at "+record.sourceName));
      if(data.query.isbn && record.title) {
        const editions=node("button","Compare other editions / title records","copy-button");editions.type="button";
        editions.addEventListener("click",()=>{
          form.elements.isbn.value="";form.elements.title.value=record.title.replace(/[\s/:;]+$/g,"").slice(0,180);form.elements.author.value=(record.authors[0] || "").slice(0,120);
          form.requestSubmit();form.scrollIntoView({behavior:"smooth",block:"start"});
        });card.append(editions);
      }
      if(record.assignments.length) {
        const copy=node("button","Copy citation","copy-button");copy.type="button";
        copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(record.title+" — "+record.authors.join("; ")+". "+record.sourceName+". "+record.assignments.map(a=>"DDC "+a.raw+(a.edition?" (edition/variant "+a.edition+")":" (edition not supplied)")).join("; ")+". "+record.recordLevel+". "+record.recordUrl);copy.textContent="Copied";}catch{copy.textContent="Clipboard unavailable";}});
        card.append(copy);
      }
      list.append(card);
    }
    target.append(list);
  }
  form.addEventListener("submit",async event=>{
    event.preventDefault();if(busy)return;const token=++generation;busy=true;start.disabled=true;
    const button=form.querySelector('button[type="submit"]');
    try{const q=api.query(Object.fromEntries(new FormData(form)));button.disabled=true;output.replaceChildren(node("p","Checking library catalogues…"));const data=await search(q);if(token===generation)render(data,output);}
    catch(error){if(token===generation)output.replaceChildren(node("p",error.message));}
    finally{if(token===generation)button.disabled=false;busy=false;start.disabled=false;}
  });
  start.addEventListener("click",async()=>{
    if(busy)return;
    let items;try{items=api.batch(document.querySelector("#catalogue-isbn-list").value);}catch(error){batchOutput.replaceChildren(node("p",error.message));return;}
    stopped=false;rows=[];busy=true;start.disabled=true;stop.disabled=false;exportButton.disabled=true;
    form.querySelector('button[type="submit"]').disabled=true;
    batchOutput.replaceChildren();const progress=node("p","Starting…");batchOutput.append(progress);
    try {
      for(const item of items) {
        if(stopped)break;
        const row={...item,status:item.isbn?"pending":"Invalid ISBN; skipped"};rows.push(row);
        if(item.isbn)try{row.data=await search({isbn:item.isbn});row.status=status(row.data);}catch(error){row.status=error.message;}
        const details=node("details");details.append(node("summary",item.raw+" — "+row.status));
        if(row.data){const results=node("div");render(row.data,results);details.append(results);}batchOutput.append(details);
        progress.textContent=rows.length+" / "+items.length+" processed";
      }
      progress.textContent+=(stopped?" — stopped; remaining ISBNs were not requested":" — finished");
    } finally {busy=false;start.disabled=false;stop.disabled=true;exportButton.disabled=!rows.length;form.querySelector('button[type="submit"]').disabled=false;}
  });
  stop.addEventListener("click",()=>{stopped=true;stop.disabled=true;});
  exportButton.addEventListener("click",()=>{const url=URL.createObjectURL(new Blob([api.csv(rows)],{type:"text/csv;charset=utf-8"}));const anchor=node("a");anchor.href=url;anchor.download="ddc-isbn-catalogue-records.csv";anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
})(window);
