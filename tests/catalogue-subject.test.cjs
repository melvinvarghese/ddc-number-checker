const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const api = require('../catalogue/subject-search.js');
const fixture = name => fs.readFileSync(path.join(__dirname, 'fixtures', 'catalogue-' + name), 'utf8');
const openlibrary = JSON.parse(fixture('openlibrary.json'));
const harvard = JSON.parse(fixture('harvard.json'));
const dnb = fixture('dnb.xml');

test('retains segmented DDC as recorded without inventing a decimal', () => {
  assert.deepEqual(api.ddcValue('323.119/6073/009046'), {number: '323.1196073009046', raw: '323.119/6073/009046'});
  assert.equal(api.ddcValue('823 / .914').number, '823.914');
  for (const invalid of ['FIC', 'QA76.73', '347/072', '347072', '347..072', '123.4-dc23', '', 'x123.4']) assert.equal(api.ddcValue(invalid), null, invalid);
});

test('reads actual public Open Library work-level DDC without claiming an edition', () => {
  const record = api.parseOpenLibrary(openlibrary)[0];
  assert.equal(record.assignments[0].number, '547');
  assert.equal(record.assignments[0].edition, '');
  assert.match(record.recordLevel, /editions grouped/);
  assert.match(record.recordUrl, /^https:\/\/openlibrary.org\/works\/OL\d+W$/);
});

test('reads only explicitly DDC-authorized Harvard MODS classifications', () => {
  const record = api.parseHarvard(harvard)[0];
  assert.equal(record.assignments[0].number, '547');
  assert.equal(record.assignments[0].edition, '13');
  assert.ok(record.assignments.every(value => !value.raw.startsWith('QD')));
  assert.match(record.recordUrl, /alma\/99153546856003941\/catalog$/);
});

test('uses the Harvard identifier authority when building record links', () => {
  const data = structuredClone(harvard);
  data.items.mods[0].recordInfo.recordIdentifier = {'@source':'MH:ALEPH','#text':'009313191'};
  assert.match(api.parseHarvard(data)[0].recordUrl, /aleph\/009313191\/catalog$/);
});

test('DNB broad subject groups retain their source variant and edition', () => {
  const record = api.parseDnb(dnb)[0];
  assert.equal(record.title, 'Mechanistic Organic Chemistry');
  assert.equal(record.assignments[0].number, '540');
  assert.equal(record.assignments[0].edition, '23sdnb');
  assert.equal(record.assignments[0].broad, true);
  assert.equal(record.assignments[0].sourceVariant, true);
});

test('namespaced MARC preserves per-field editions and ignores 090/084', () => {
  const xml = `<s:recordData><m:record><m:controlfield tag='001'>1234567890</m:controlfield><m:datafield ind1='0' tag='245'><m:subfield code='a'>Law &amp; evidence</m:subfield></m:datafield><m:datafield tag='082'><m:subfield code='a'>347/.072</m:subfield><m:subfield code='2'>23</m:subfield></m:datafield><m:datafield tag='082'><m:subfield code='a'>340</m:subfield><m:subfield code='2'>23sdnb</m:subfield></m:datafield><m:datafield tag='090'><m:subfield code='a'>999.9</m:subfield></m:datafield><m:datafield tag='084'><m:subfield code='a'>111.1</m:subfield></m:datafield></m:record></s:recordData>`;
  const record = api.parseDnb(xml)[0];
  assert.equal(record.title, 'Law & evidence');
  assert.deepEqual(record.assignments.map(value=>[value.number,value.edition]), [['347.072','23'],['340','23sdnb']]);
});

test('records without explicit DDC do not turn generic numeric classifications into DDC', () => {
  const data = structuredClone(harvard);
  data.items.mods[0].classification = [{'@authority':'lcc','#text':'547'}];
  assert.deepEqual(api.parseHarvard(data)[0].assignments, []);
  assert.throws(()=>api.parseDnb('<!DOCTYPE record [ ]><record/>'), /Unsupported/);
});

test('topic matching allows reordered subject headings but rejects a missing concept', () => {
  const record = {title:'A chemistry book',subjects:['Chemistry, Organic'],genres:[]};
  assert.equal(api.matchSubject(record,['organic chemistry'])[0].basis,'Subject heading');
  assert.equal(api.matchSubject(record,['organic chemistry','textile printing']),null);
});

test('title-only matches need nearby complete query terms, not scattered overlap', () => {
  assert.ok(api.matchSubject({title:'Pleadings, drafting and conveyancing',subjects:[],genres:[]},['drafting and pleading']));
  assert.equal(api.matchSubject({title:'Organic frameworks with many unrelated technical properties and surface chemistry',subjects:[],genres:[]},['organic chemistry']),null);
  assert.equal(api.matchSubject({title:'Artificial intelligence',subjects:[],genres:[]},['zzzzxyz']),null);
});

test('fiction titles do not masquerade as nonfiction subject evidence', () => {
  const record={title:'Intelligence',subjects:['Intelligence officers — Fiction'],genres:['Fiction']};
  assert.equal(api.matchSubject(record,['intelligence']),null);
  assert.ok(api.matchSubject(record,['intelligence fiction']));
});
test('fiction form subdivisions are preserved from MARC and MODS subjects', () => {
  const xml=`<recordData><record><controlfield tag='001'>1234567890</controlfield><datafield tag='245'><subfield code='a'>Intelligence</subfield></datafield><datafield tag='650'><subfield code='a'>Intelligence officers</subfield><subfield code='v'>Fiction</subfield></datafield></record></recordData>`;
  assert.equal(api.matchSubject(api.parseDnb(xml)[0],['intelligence']),null);
  const data=structuredClone(harvard);data.items.mods[0].subject=[{topic:'Intelligence officers',genre:'Fiction'}];data.items.mods[0].titleInfo={title:'Intelligence'};
  assert.equal(api.matchSubject(api.parseHarvard(data)[0],['intelligence']),null);
});
test('non-Latin vowel marks remain part of the subject', () => {
  assert.equal(api.matchSubject({title:'കല',subjects:[],genres:[]},['കാലം']),null);
  assert.ok(api.matchSubject({title:'കാലം',subjects:[],genres:[]},['കാലം']));
});

test('subject parsing is bounded, supports three topics and controlled abbreviations', () => {
  assert.deepEqual(api.parseSubjects('AI; education'),['artificial intelligence','education']);
  assert.deepEqual(api.parseSubjects('chemistry; dyes; textiles'),['chemistry','dyes','textiles']);
  for(const value of ['', 'the and of','one;two;three;four','x'.repeat(501)]) assert.throws(()=>api.parseSubjects(value));
});

test('source URLs cannot be replaced by visitor-supplied target addresses', () => {
  const url=new URL(api.sourceUrl('dnb',['law " or x=1']));
  assert.equal(url.hostname,'services.dnb.de');
  assert.match(url.searchParams.get('query'),/\\"/);
  assert.throws(()=>api.sourceUrl('https://localhost/', ['law']),/Unknown/);
});

test('grouping preserves conflicting numbers and separate catalogue provenance', () => {
  const a=api.parseOpenLibrary(openlibrary)[0],b=api.parseHarvard(harvard)[0];
  b.assignments.push({...b.assignments[0],number:'547.05',raw:'547.05'});
  const groups=api.groupRecords([a,b]);
  assert.equal(groups.find(group=>group.number==='547').records.length,2);
  assert.ok(groups.some(group=>group.number==='547.05'));
});
test('DDC groups follow notation order, including leading decimal zeroes', () => {
  const record=api.parseOpenLibrary(openlibrary)[0];
  record.assignments=['547.2','547.05','547.005'].map(number=>({number,raw:number}));
  assert.deepEqual(api.groupRecords([record]).map(group=>group.number),['547.005','547.05','547.2']);
});

function mockFetch(counter, failure) {
  return async url=>{counter.count++;const host=new URL(url).hostname;
    if(failure && host.includes(failure))return new Response('',{status:429});
    if(host==='openlibrary.org')return Response.json(openlibrary);
    if(host==='api.lib.harvard.edu')return Response.json(harvard);
    return new Response(dnb);
  };
}
test('one request per catalogue, duplicate queries coalesce, and results cache', async () => {
  const counter={count:0},client=api.createClient({fetch:mockFetch(counter),minIntervalMs:0});
  const [a,b]=await Promise.all([client.search('organic chemistry'),client.search('organic chemistry')]);
  assert.equal(counter.count,3);assert.deepEqual(a.records,b.records);
  assert.equal((await client.search('Organic Chemistry')).cached,true);
  assert.equal(counter.count,3);assert.equal(a.sources.length,3);
});
test('a rate-limited source does not hide evidence from other catalogues', async () => {
  const result=await api.createClient({fetch:mockFetch({count:0},'harvard'),minIntervalMs:0}).search('organic chemistry');
  assert.equal(result.sources.find(source=>source.id==='harvard').status,'rate_limited');
  assert.ok(result.groups.some(group=>group.number==='547'));
});
test('access denial backs off across different subjects instead of repeatedly probing the provider', async () => {
  let blockedCalls=0;
  const fetcher=mockFetch({count:0});
  const client=api.createClient({minIntervalMs:0,fetch:async url=>{
    if(new URL(url).hostname==='api.lib.harvard.edu'){blockedCalls++;return new Response('',{status:403});}
    return fetcher(url);
  }});
  const first=await client.search('organic chemistry');
  const second=await client.search('chemistry');
  assert.equal(blockedCalls,1);
  assert.equal(first.sources.find(source=>source.id==='harvard').status,'access_denied');
  assert.ok(second.sources.find(source=>source.id==='harvard').retryAt);
  assert.ok(first.groups.some(group=>group.number==='547'));
});
test('empty/nonsense and missing-DDC records produce no invented number', async () => {
  const result=await api.createClient({fetch:mockFetch({count:0}),minIntervalMs:0}).search('zzzzxyz');
  assert.deepEqual(result.groups,[]);assert.deepEqual(result.records,[]);
  assert.ok(result.sources.every(source=>source.status==='ok'));
});
test('network errors, diagnostics and oversize responses are unavailable rather than no-match', async () => {
  const client=api.createClient({minIntervalMs:0,fetch:async url=>new URL(url).hostname==='services.dnb.de'
    ?new Response('<diagnostics><diagnostic>Bad query</diagnostic></diagnostics>')
    :new Response('x',{headers:{'content-length':'2000000'}})});
  const result=await client.search('organic chemistry');
  assert.ok(result.sources.every(source=>source.status==='unavailable'));
  assert.deepEqual(result.groups,[]);
});
