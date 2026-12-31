const test=require('node:test'),assert=require('node:assert/strict');
const api=require('../library-reference.js'),data=require('../docs/gnlu-subject-index.json'),audit=require('../docs/gnlu-import-audit.json');
test('GNLU index retains unique sourced numeric pairs and no held headings',()=>{
 assert.ok(data.entries.length>400);const seen=new Set(),held=new Set(Object.keys(require('../docs/gnlu-review.json').hold).map(api.key));
 for(const entry of data.entries){assert.match(entry.number,/^\d{3}(?:\.\d+)?$/);assert.equal(entry.sourceUrl,'https://gnlu.ac.in/Library/Class-Numbers');assert.equal(entry.edition,null);assert.ok(!held.has(api.key(entry.heading)));const id=entry.number+'|'+api.key(entry.heading);assert.ok(!seen.has(id));seen.add(id);}
 assert.equal(audit.rows.length,575);
});
test('legal drafting aliases match exactly and retain attribution, raw notation and unknown edition',()=>{
 for(const subject of ['drafting and pleading','Drafting Pleading & Conveyancing','legal pleadings']){
 const result=api.search(data.entries,subject)[0];assert.equal(result.number,'347.072');assert.equal(result.libraryReference,true);assert.match(result.description,/not a record for your book/);assert.equal(result.catalogueEvidence[0].edition,'');assert.match(result.catalogueEvidence[0].recordLevel,/not a bibliographic book record/);
 }
 for(const subject of ['drafting','pleading vegetables','zzzzxyz','arbitration for children'])assert.deepEqual(api.search(data.entries,subject),[]);
});
test('known doubtful assignments are held rather than silently repaired',()=>{
 for(const subject of ['Psychology','Child Abuse','English Grammar','English Language','Solid State Physics','Statistics','Autobiography','Marriage','Legislative Drafting (Legal Drafting)'])assert.deepEqual(api.search(data.entries,subject),[],subject);
 assert.ok(audit.rows.some(row=>row.heading==='Psychology' && row.status==='held'));
});
test('multiple source assignments remain alternatives and leading zeroes are preserved',()=>{
 assert.deepEqual(api.search(data.entries,'Climate Change').map(r=>r.number),['344.046','363.738']);
 assert.equal(api.search(data.entries,'Journalism')[0].number,'070.4');assert.equal(api.search(data.entries,'Business Ethics')[0].raw,'174. 4');
});
test('reference lookup rejects malformed numbers and unrelated source URLs',()=>{
 const entry=data.entries[0];assert.deepEqual(api.search([{...entry,number:'657/42'}],entry.heading),[]);assert.deepEqual(api.search([{...entry,sourceUrl:'javascript:alert(1)'}],entry.heading),[]);
});
