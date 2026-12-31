const test=require('node:test'),assert=require('node:assert/strict');
const api=require('../oclc-reference.js'),data=require('../docs/oclc-abridged15-index.json'),audit=require('../docs/oclc-abridged15-audit.json');
const entries=api.decode(data);
test('OCLC manifest identifies all ten Abridged 15 sources and all 745 pages',()=>{
 assert.equal(data.edition,'DDC Abridged Edition 15 (2012)');assert.equal(data.abridged,true);assert.equal(data.sources.length,10);assert.equal(data.sources.reduce((s,f)=>s+f.pages,0),745);
 for(const source of data.sources){assert.match(source.sha256,/^[a-f0-9]{64}$/);assert.equal(source.url,data.sourceBase+source.file);}
 assert.ok(JSON.stringify(data).length<550000,'compact index stays bounded');
});
test('only explicitly accepted schedule captions become unique searchable entries',()=>{
 assert.equal(entries.length,3341);assert.equal(new Set(entries.map(e=>e.number)).size,entries.length);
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
 for(const number of ['001.01','003.0285','153.9028','641.5028','104','132'])assert.ok(!entries.some(e=>e.number===number),number);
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
