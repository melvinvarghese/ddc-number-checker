const test = require('node:test');
const assert = require('node:assert/strict');
const { search } = require('../historical-search.js');
const entries = [{ number: '347.072', heading: 'Pretrial procedure', sources: [{volume: 2, page: 198}, {volume: 3, page: 1}] }];

test('historical lookup requires the entire subject and retains edition provenance', () => {
  const result = search(entries, ' PRETRIAL PROCEDURE ')[0];
  assert.equal(result.number, '347.072');
  assert.equal(result.historical, true);
  assert.match(result.description, /DDC 19 \(1979\)/);
  assert.match(result.description, /Volume 2, PDF page 198/);
  assert.deepEqual(search(entries, 'procedure'), []);
  assert.deepEqual(search(entries, 'pretrial procedure for children'), []);
  assert.deepEqual(search(entries, 'pretrail procedure'), []);
  assert.deepEqual(search(entries, 'zzzzxyz'), []);
  assert.deepEqual(search(entries, ''), []);
});

test('historical lookup rejects malformed numbers and entries without sources', () => {
  assert.deepEqual(search([{...entries[0], number: '347.07-.08'}], 'Pretrial procedure'), []);
  assert.deepEqual(search([{...entries[0], sources: []}], 'Pretrial procedure'), []);
});

test('different numbers remain explicit alternatives, duplicates collapse', () => {
  const results = search([...entries, entries[0], {...entries[0], number: '345.072'}], 'Pretrial procedure');
  assert.deepEqual(results.map(r => r.number), ['345.072', '347.072']);
});

test('published historical data has unique, independently sourced pairs', () => {
  const data = require('../docs/ddc19-subject-index.json');
  assert.equal(data.edition, 19);
  assert.equal(data.ocrPagesProcessed, 1225);
  assert.ok(data.entries.length > 0);
  const ids = new Set();
  for (const entry of data.entries) {
    assert.match(entry.number, /^\d{3}(?:\.\d+)?$/);
    const id = entry.number + '|' + entry.heading.toLowerCase();
    assert.ok(!ids.has(id), id);
    ids.add(id);
    assert.ok(entry.sources.some(s => s.volume === 2 && s.page >= 1 && s.page <= 800));
    if (entry.verificationMethod === 'rendered-schedule') {
      assert.match(data.verificationMethods[entry.verificationMethod], /fresh OCR reading/);
    } else {
      assert.ok(entry.sources.some(s => s.volume === 3 && s.page >= 1 && s.page <= 1225));
    }
    const queries = [entry.heading, ...(entry.aliases || [])];
    if (entry.qualifiers?.length) {
      const caption = entry.heading.slice((entry.qualifiers.join(' — ') + ' — ').length);
      for (const qualifier of entry.qualifiers) queries.push(qualifier + ' ' + caption, caption + ' ' + qualifier);
    }
    for (const query of queries) {
      assert.ok(search(data.entries, query).some(match => match.number === entry.number), query);
    }
  }
});

test('qualified captions do not leak generic standalone aliases', () => {
  const qualified = [{number: '625.21', heading: 'Railroad rolling stock — Running gear', qualifiers: ['Railroad rolling stock'], verificationMethod: 'rendered-schedule', sources: [{volume: 2, page: 504}]}];
  assert.equal(search(qualified, 'running gear').length, 0);
  assert.equal(search(qualified, 'running gear railroad rolling stock')[0].number, '625.21');
  assert.deepEqual(search(null, 'zzzzxyz'), []);
});
