import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const fixture = async name => fs.readFile(new URL('./fixtures/catalogue-' + name, import.meta.url), 'utf8');

test('Worker subject route returns provenance, handles validation and blocks disallowed origins', async () => {
  const original = globalThis.fetch;
  const ol = await fixture('openlibrary.json'), harvard = await fixture('harvard.json'), dnb = await fixture('dnb.xml');
  let upstreamCalls = 0;
  globalThis.fetch = async url => { upstreamCalls++; return new Response(new URL(url).hostname === 'openlibrary.org' ? ol : new URL(url).hostname === 'api.lib.harvard.edu' ? harvard : dnb); };
  try {
    const worker = (await import('../catalogue/worker.js?catalogue-subject-route-test')).default;
    const env = { ALLOWED_ORIGINS: 'https://ddcfinder.melvinvarghese.in' }, ctx = { waitUntil() {} };
    const make = (subject, origin='https://ddcfinder.melvinvarghese.in') => new Request('https://worker.test/subject-search?' + new URLSearchParams({subject}), {headers:{Origin:origin}});
    const response = await worker.fetch(make('organic chemistry'), env, ctx);
    assert.equal(response.status,200);
    assert.equal(response.headers.get('access-control-allow-origin'),env.ALLOWED_ORIGINS);
    const data=await response.json();
    assert.equal(data.sources.length,3);
    assert.ok(data.groups.some(group=>group.number==='547'));
    assert.ok(data.records.every(record=>record.recordUrl.startsWith('https://')));
    assert.equal(upstreamCalls,3);
    assert.equal((await worker.fetch(make('one;two;three;four'),env,ctx)).status,400);
    assert.equal((await worker.fetch(make('law','https://unrelated.example'),env,ctx)).status,403);
    assert.equal(upstreamCalls,3);
    assert.equal((await (await worker.fetch(make('organic chemistry'),env,ctx)).json()).cached,true);
    assert.equal(upstreamCalls,3);
  } finally { globalThis.fetch=original; }
});

test('local server connects the subject engine and does not expose private repository files', async () => {
  const {createLocalServer}=await import('../scripts/serve-local.mjs');
  const calls=[];
  const server=createLocalServer({client:{search:async subject=>{calls.push(subject);return {groups:[],records:[],sources:[],query:[subject]};}}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  try {
    const response=await fetch(base+'/api/catalogue/subject?subject=intelligence');
    assert.equal(response.status,200);
    assert.deepEqual((await response.json()).query,['intelligence']);
    assert.deepEqual(calls,['intelligence']);
    assert.equal((await fetch(base+'/api/catalogue/subject?subject=')).status,400);
    assert.equal((await fetch(base+'/.git/config')).status,403);
    assert.equal((await fetch(base+'/')).status,200);
    assert.match((await fetch(base+'/catalogue/subject-search.js')).headers.get('content-type'),/javascript/);
  } finally { await new Promise(resolve=>server.close(resolve)); }
});

test('book HTTP route validates ISBN and passes normalized queries to the local bridge', async () => {
  const {createLocalServer}=await import('../scripts/serve-local.mjs');
  const calls=[];
  const server=createLocalServer({bookClient:{search:async q=>{calls.push(q);return {query:q,records:[],sources:[]};}}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  try {
    const response=await fetch(base+'/api/catalogue/book?isbn=0743273567');assert.equal(response.status,200);
    assert.equal((await response.json()).query.isbn,'9780743273565');assert.equal(response.headers.get('cache-control'),'no-store');
    assert.equal((await fetch(base+'/api/catalogue/book?isbn=123')).status,400);assert.equal(calls.length,1);
  } finally {await new Promise(resolve=>server.close(resolve));}
});

test('Worker requests do not wait on each other', async () => {
  const original=globalThis.fetch;
  // The first visitor's catalogues never answer; the second visitor must still get a reply.
  let stuck=true;
  globalThis.fetch=(url,options)=>stuck ? new Promise((_,reject)=>options.signal.addEventListener('abort',()=>reject(options.signal.reason))) : Promise.resolve(new Response('{"docs":[]}'));
  try {
    const worker=(await import('../catalogue/worker.js?isolation-test')).default;
    const env={ALLOWED_ORIGINS:'https://ddcfinder.melvinvarghese.in'},ctx={waitUntil(){}};
    const ask=()=>worker.fetch(new Request('https://worker.test/book-search?isbn=0743273567'),env,ctx);
    const first=ask();
    await new Promise(resolve=>setTimeout(resolve,20));
    stuck=false;
    const winner=await Promise.race([ask().then(()=>'second'),first.then(()=>'first')]);
    assert.equal(winner,'second');
    await first;
  }finally{globalThis.fetch=original;}
});

test('Worker accepts a list of editions', async () => {
  const original=globalThis.fetch,urls=[];
  globalThis.fetch=async url=>{urls.push(String(url));return new Response('{}');};
  try {
    const worker=(await import('../catalogue/worker.js?editions-test')).default;
    const response=await worker.fetch(new Request('https://worker.test/book-search?isbns=0743273567,bad,9780141439518'),{ALLOWED_ORIGINS:'https://ddcfinder.melvinvarghese.in'},{waitUntil(){}});
    assert.deepEqual((await response.json()).query.isbns,['9780743273565','9780141439518']);
    assert.ok(urls.some(url=>url.startsWith('https://lx2.loc.gov/')));
  }finally{globalThis.fetch=original;}
});

test('Worker book route enforces origin, validates input and reports provider status', async () => {
  const original=globalThis.fetch;
  globalThis.fetch=async()=>new Response('{"docs":[]}');
  try {
    const worker=(await import('../catalogue/worker.js?book-route-test')).default;
    const env={ALLOWED_ORIGINS:'https://ddcfinder.melvinvarghese.in'},ctx={waitUntil(){}};
    const response=await worker.fetch(new Request('https://worker.test/book-search?isbn=0743273567'),env,ctx);
    assert.equal(response.status,200);assert.equal((await response.json()).sources.length,7);
    assert.equal((await worker.fetch(new Request('https://worker.test/book-search?isbn=bad'),env,ctx)).status,400);
    assert.equal((await worker.fetch(new Request('https://worker.test/book-search?isbn=0743273567',{headers:{Origin:'https://unrelated.example'}}),env,ctx)).status,403);
  }finally{globalThis.fetch=original;}
});
