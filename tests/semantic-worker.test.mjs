import test from 'node:test';
import assert from 'node:assert/strict';
import { filterMatches } from '../semantic/worker.js';

const match = (number, heading, score) => ({ metadata: { number, heading }, score });

test('keeps both meanings of intelligence and excludes weaker associations', () => {
  const human = match('153', 'Mental processes & intelligence', 0.759);
  const artificial = match('006.3', 'Artificial intelligence', 0.703);
  assert.deepEqual(filterMatches([human, artificial, match('160', 'Logic', 0.686)]),
    [human.metadata, artificial.metadata]);
});

test('suppresses weak results for nonsense queries', () => {
  assert.deepEqual(filterMatches([match('080', 'Miscellany', 0.552)]), []);
});

test('collapses duplicate vectors and filters results far below the best match', () => {
  const human = match('153', 'Mental processes & intelligence', 0.881);
  const psychology = match('150', 'Psychology', 0.752);
  assert.deepEqual(filterMatches([psychology, human, match('153', human.metadata.heading, 0.83),
    match('610', 'Medicine & health', 0.72)]), [human.metadata, psychology.metadata]);
});
