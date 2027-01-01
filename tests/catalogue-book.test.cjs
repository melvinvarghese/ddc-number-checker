const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const api=require('../catalogue/book-search.js');
const marc=(isbn='9780743273565')=>`<record xmlns="http://www.loc.gov/MARC21/slim"><controlfield tag="001">20758319</controlfield><datafield tag="020"><subfield code="a">${isbn}</subfield></datafield><datafield tag="245"><subfield code="a">The great Gatsby /</subfield></datafield><datafield tag="100"><subfield code="a">Fitzgerald, F. Scott</subfield></datafield><datafield tag="082"><subfield code="a">813/.52</subfield><subfield code="2">23</subfield></datafield><datafield tag="090"><subfield code="a">999.999</subfield></datafield></record>`;
test('ISBN validation converts 10 to 13 and rejects bad checksums/non-book EAN',()=>{
 assert.equal(api.isbn('0-7432-7356-7'),'9780743273565');assert.equal(api.isbn('9780743273565'),'9780743273565');
 for(const value of ['9780743273566','123','4006381333931','9780743273565garbage'])assert.equal(api.isbn(value),null);
});
test('lookup validates bounds and ISBN takes priority',()=>{
 assert.deepEqual(api.query({isbn:'0743273567',title:'ignored'}),{isbn:'9780743273565',title:'',author:''});
 assert.throws(()=>api.query({isbn:'bad',title:'valid title'}));assert.throws(()=>api.query({}));assert.throws(()=>api.query({title:'x'.repeat(181)}));
});
test('batch retains invalid rows and bounds list length',()=>{
 assert.deepEqual(api.batch('9780743273565, bad;0743273567').map(i=>i.isbn),['9780743273565',null,'9780743273565']);
 assert.throws(()=>api.batch(''));assert.throws(()=>api.batch(Array(31).fill('9780743273565').join('\n')));
});
test('MARC providers use only 082, preserve edition and build own links',()=>{
 for(const id of ['loc','k10plus','dnb']){const r=api.parse(id,marc())[0];assert.equal(r.sourceId,id);assert.equal(r.assignments.length,1);assert.equal(r.assignments[0].number,'813.52');assert.equal(r.assignments[0].raw,'813/.52');assert.equal(r.assignments[0].edition,'23');assert.equal(api.match(r,api.query({isbn:'0743273567'})),'ISBN in bibliographic record');}
});
test('HathiTrust uses documented marc-xml and record hash identifier',()=>{
 const r=api.parse('hathitrust',JSON.stringify({records:{'000578050':{'marc-xml':marc(),isbns:['0743273567']}}}))[0];
 assert.equal(r.recordUrl,'https://catalog.hathitrust.org/Record/000578050');assert.equal(r.assignments[0].number,'813.52');
});
test('Open Library edition records are separate from work aggregates',()=>{
 const edition={key:'/books/OL123M',title:'The Great Gatsby',authors:[{name:'F. Scott Fitzgerald'}],publish_date:'1925',publishers:[{name:'Scribner'}],cover:{medium:'https://covers.openlibrary.org/b/id/123-M.jpg'},identifiers:{isbn_13:['9780743273565']},classifications:{dewey_decimal_class:['813.52'],lc_classifications:['PS3511']}};
 const r=api.parse('openlibrary',JSON.stringify({'ISBN:9780743273565':edition}))[0];assert.equal(r.recordLevel,'Edition record');assert.equal(r.assignments.length,1);assert.equal(r.assignments[0].edition,'');
 assert.equal(r.publishers[0],'Scribner');assert.equal(r.year,'1925');assert.match(r.cover,/covers.openlibrary.org/);
 const work=api.parse('openlibrary',JSON.stringify({docs:[{key:'/works/OL1W',title:'The Great Gatsby',ddc:['813.52'],isbn:['9780743273565']}]}))[0];assert.match(work.recordLevel,/editions grouped/);
});
test('wrong ISBN and criticism are rejected; reversed author name accepted',()=>{
 const record=api.parse('loc',marc())[0];assert.equal(api.match(record,api.query({isbn:'9780141439518'})),null);
 assert.ok(api.match(record,api.query({title:'The Great Gatsby',author:'F. Scott Fitzgerald'})));
 assert.equal(api.match({...record,title:'Notes on The Great Gatsby'},api.query({title:'The Great Gatsby'})),null);
});
test('queries stay at reviewed endpoints and HathiTrust is ISBN-only',()=>{
 for(const source of api.SOURCES){assert.equal(new URL(api.url(source.id,api.query({isbn:'9780743273565'}))).protocol,'https:');}
 assert.match(api.url('loc',api.query({title:'A "book"'})),/^https:\/\/lx2\.loc\.gov/);
 assert.equal(new URL(api.url('loc',api.query({title:'The old man and the sea',author:'Hemingway'}))).searchParams.get('query'),'dc.title="The old man and the sea" and dc.creator="Hemingway"');
});
test('sibling editions are looked up in one request per catalogue and matched by any ISBN',()=>{
 const q=api.query({isbns:'0743273567, 9780141439518, bad, 9780743273565'});
 assert.deepEqual(q.isbns,['9780743273565','9780141439518']);assert.throws(()=>api.query({isbns:'bad'}));
 assert.equal(new URL(api.url('loc',q)).searchParams.get('query'),'bath.isbn="9780743273565" or bath.isbn="9780141439518"');
 assert.match(api.url('hathitrust',q),/\/full\/json\/isbn:9780743273565\|isbn:9780141439518$/);
 const body=JSON.stringify({'isbn:9780743273565':{records:{'000578050':{'marc-xml':marc(),isbns:[]}}},'isbn:9780141439518':{records:[]}});
 const found=api.parse('hathitrust',body);assert.equal(found.length,1);assert.equal(api.match(found[0],q),'ISBN of an edition of this work');
 assert.equal(api.match({isbn:['9780030110405'],authors:[]},q),null);
});
test('Swedish and Harvard records keep their own links and field labels',()=>{
 const swedish=api.parse('libris',marc().replace('20758319','8slrt2z54wdqkrj'))[0];
 assert.equal(swedish.recordUrl,'https://libris.kb.se/bib/8slrt2z54wdqkrj');assert.equal(swedish.assignments[0].number,'813.52');
 assert.equal(new URL(api.url('libris',api.query({title:'Silent: (spring)',author:'Carson'}))).searchParams.get('query'),'tit:(Silent spring) AND förf:(Carson)');
});
test('the lookup uses the bridge and falls back to direct requests when it fails',async()=>{
 const original=globalThis.fetch;const client={search:async q=>({query:q,records:[],sources:[],direct:true})};
 try{
  globalThis.fetch=async()=>new Response(JSON.stringify({query:{},records:[],sources:[]}));
  assert.equal((await api.lookup(client,{isbn:'0743273567'},'https://bridge.test/book-search')).direct,undefined);
  globalThis.fetch=async()=>new Response('',{status:503});
  assert.equal((await api.lookup(client,{isbn:'0743273567'},'https://bridge.test/book-search')).direct,true);
  assert.equal((await api.lookup(client,{isbn:'0743273567'},'')).direct,true);
 }finally{globalThis.fetch=original;}
});
test('batch CSV keeps conflicting numbers, raw evidence, status and formula-safe cells',()=>{
 const record=api.parse('loc',marc())[0];record.title='=HYPERLINK("evil")';record.assignments.push({...record.assignments[0],number:'810',raw:'810'});
 const csv=api.csv([{raw:'0743273567',isbn:'9780743273565',status:'found',data:{records:[record]}},{raw:'bad',status:'Invalid ISBN'}]);
 assert.match(csv,/rawDdc/);assert.match(csv,/'=HYPERLINK/);assert.match(csv,/813\/\.52/);assert.match(csv,/"810"/);assert.match(csv,/Invalid ISBN/);
});
test('client coalesces requests, caches results, skips HathiTrust on title and handles partial outages',async()=>{
 let calls=0;const client=api.createClient({minIntervalMs:0,sources:['loc','openlibrary','hathitrust'],fetch:async url=>{calls++;if(new URL(url).hostname==='openlibrary.org')return new Response('',{status:403});return new Response(marc());}});
 const q={title:'The great Gatsby',author:'Fitzgerald'};
 const [a,b]=await Promise.all([client.search(q),client.search(q)]);assert.equal(calls,2);assert.deepEqual(a,b);assert.equal(a.records.length,1);assert.equal(a.sources.find(s=>s.id==='openlibrary').status,'access_denied');
 assert.equal((await client.search(q)).cached,true);assert.equal(calls,2);
 await client.search({title:'Another title'});assert.equal(calls,3);
});
test('malformed or DOCTYPE responses do not fabricate records',()=>{
 assert.throws(()=>api.parse('loc','<!DOCTYPE record><record></record>'));assert.throws(()=>api.parse('loc','<diagnostics>error</diagnostics>'));assert.deepEqual(api.parse('loc','<empty/>'),[]);
});
test('MARC non-sorting control markers are removed from displayed titles',()=>{
 assert.equal(api.parse('loc',marc().replace('The great Gatsby','\u0098The\u009c great Gatsby'))[0].title,'The great Gatsby /');
});
