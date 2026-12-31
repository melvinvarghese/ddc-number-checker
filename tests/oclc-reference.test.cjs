const test=require('node:test'),assert=require('node:assert/strict');
const api=require('../oclc-reference.js'),data=require('../docs/oclc-abridged15-index.json'),audit=require('../docs/oclc-abridged15-audit.json');
const entries=api.decode(data);
test('OCLC manifest identifies all ten Abridged 15 sources and all 745 pages',()=>{
 assert.equal(data.edition,'DDC Abridged Edition 15 (2012)');assert.equal(data.abridged,true);assert.equal(data.sources.length,10);assert.equal(data.sources.reduce((s,f)=>s+f.pages,0),745);
 for(const source of data.sources){assert.match(source.sha256,/^[a-f0-9]{64}$/);assert.equal(source.url,data.sourceBase+source.file);}
 assert.ok(JSON.stringify(data).length<650000,'compact index stays bounded');
});
test('only explicitly accepted schedule captions become unique searchable entries',()=>{
 assert.equal(entries.length,3499);assert.equal(new Set(entries.map(e=>e.number)).size,entries.length);
 const accepted=new Map(audit.candidates.filter(c=>!c.reason).map(c=>[c.number,c]));
 const held=new Set(audit.candidates.filter(c=>c.reason && c.number).map(c=>c.number));
 for(const entry of entries){assert.ok(api.valid(entry));assert.ok(!held.has(entry.number),entry.number);const raw=accepted.get(entry.number);assert.ok(raw);assert.equal(raw.caption,entry.caption);assert.equal(raw.file,entry.source.file);assert.equal(raw.pdfPage,entry.source.pdfPage);assert.equal(raw.raw,entry.notation);assert.equal(raw.numberBox[0]<84,true);}
});
test('known PDF page references and printed page numbers survive compact decoding',()=>{
 for(const [number,file,page,printed] of [['006.3','000.pdf',16,'232'],['153.9','100.pdf',15,'276'],['641.5','600.pdf',86,'742'],['823','800.pdf',10,'888']]){
  const entry=entries.find(e=>e.number===number);assert.deepEqual(entry.source,{file,pdfPage:page,printedPage:printed});
 }
 assert.equal(entries.find(e=>e.number==='006.3').hasAddInstruction,true,'source asterisk/footnote is retained as a review flag');
 assert.match(entries.find(e=>e.number==='305.86').caption,/Galician$/,'footnoted wrapped caption is complete');
 assert.match(entries.find(e=>e.number==='941.6').caption,/Republic of Ireland$/);
});
test('explicit do-not-use, bracketed and unassigned numbers do not enter the index',()=>{
 for(const number of ['001.01','003.0285','153.9028','641.5028','104','132','200.1','201.01','210.1','342.2','343.2','344.2','346.2'])assert.ok(!entries.some(e=>e.number===number),number);
 assert.ok(audit.candidates.some(c=>c.number==='153.9028' && /do-not-use/.test(c.reason)));
 assert.ok(audit.candidates.some(c=>c.reason==='Bracketed or optional notation'));
});
test('exact aliases retain source, abridged edition, notation and instruction caveats',()=>{
 const ai=api.search(entries,'Artificial intelligence')[0];assert.equal(ai.number,'006.3');assert.equal(ai.sourceUrl,'https://www.oclc.org/content/dam/oclc/webdewey/help/000.pdf#page=16');assert.equal(ai.catalogueEvidence[0].edition,data.edition);assert.equal(ai.catalogueEvidence[0].raw,'.3');assert.match(ai.description,/not the continuously updated full WebDewey/);assert.match(ai.description,/instructions/);
 assert.equal(api.search(entries,'AI')[0].number,'006.3');assert.equal(api.search(entries,'intelligence')[0].number,'153.9');assert.equal(api.search(entries,'UFOs')[0].number,'001.942');
});
test('generic captions remain qualified and never become broad fuzzy matches',()=>{
 for(const value of ['Miscellany','Philosophy and theory','Diseases','zzzzxyz','computers intelligence','artificial intelligence medicine'])assert.deepEqual(api.search(entries,value),[],value);
 assert.equal(api.search(entries,'Computer science Philosophy and theory')[0].number,'004.01');
 assert.ok(api.search(entries,'English fiction').some(e=>e.number==='823'));
});
test('bad editions, malformed records, wrong class and invalid PDF pages are rejected',()=>{
 assert.throws(()=>api.decode({...data,edition:'DDC 23'}));assert.throws(()=>api.decode({...data,schemaVersion:99}));
 const row=structuredClone(data.rows[0]);row[4]=9999;assert.deepEqual(api.decode({...data,rows:[row]}),[]);
 row[4]=1;row[0]='999.9';assert.deepEqual(api.decode({...data,rows:[row]}),[]);
 assert.deepEqual(api.search([{...entries[0],number:'001/01'}],entries[0].heading),[]);
});

test('recovered entries retain frozen number-specific scope reviews and page evidence',()=>{
 const reviews=require('../docs/oclc-abridged15-reviews.json').entries;
 assert.equal(Object.keys(data.reviews).length,158);
 for(const [number,review] of Object.entries(reviews)){
  const entry=entries.find(e=>e.number===number);assert.ok(entry,number);assert.equal(entry.review.scope,review.scope);assert.equal(entry.source.file,review.file);assert.equal(entry.source.pdfPage,review.pdfPage);assert.equal(entry.caption,review.caption);
  const results=api.search(entries,entry.heading);assert.equal(results.length,1,'qualified reviewed heading must identify one scope: '+number);
  const result=results.find(e=>e.number===number);assert.ok(result);assert.match(result.description,/Reviewed scope:/);assert.equal(result.catalogueEvidence[0].scopeNote,review.note);assert.match(review.contextSha256,/^[a-f0-9]{64}$/);
 }
});

test('confirmed base numbers are active without admitting prohibited uses',()=>{
 for(const [query,number] of [['special education','371.9'],['plants','580'],['microbiology','579'],['personal finance','332.024'],['patents','608'],['organized crime','364.106'],['educational psychology','370.15'],['journalism by women','070.4082']])assert.ok(api.search(entries,query).some(e=>e.number===number),query);
 for(const [query,forbidden] of [['data mining','005.74'],['file management','005.74068'],['database management','005.74068'],['inventions','608'],['journalism for women','070.4082'],['digital photography','770.285'],['digital images','740.285'],['psychosomatic medicine','616.08']])assert.ok(!api.search(entries,query).some(e=>e.number===forbidden),query);
 assert.equal(api.search(entries,'database management')[0].number,'005.74');
 assert.equal(api.search(entries,'management of database organizations')[0].number,'005.74068');
 assert.equal(api.search(entries,'psychosomatic aspects of specific diseases')[0].number,'616.08');
});

test('review/source mismatches cannot attach a recovered candidate to another page',()=>{
 const modified=structuredClone(data);modified.reviews['005.74'].pdfPage=1;
 assert.ok(!api.decode(modified).some(e=>e.number==='005.74'));
 const missing=structuredClone(data);delete missing.reviews['005.74068'];
 assert.ok(!api.decode(missing).some(e=>e.number==='005.74068'),'scope-required rows fail closed when review metadata is absent');
 assert.throws(()=>api.decode({...data,schemaVersion:1}),'old decoders must not silently ignore new scope rules');
});
