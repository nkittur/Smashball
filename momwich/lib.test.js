import test from 'node:test';
import assert from 'node:assert/strict';
import { results, validScores, arcade } from './lib.js';
const r = (sandwich_id, looks, taste, build, nerve, mom) => ({ sandwich_id, looks, taste, build, nerve, mom });
const S = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

test('ranks by the mean of all rubrics, unrated last', () => {
  const { ranking } = results(S, [r('a', 5, 5, 5, 5, 5), r('b', 9, 9, 9, 9, 9), r('b', 7, 7, 7, 7, 7)]);
  assert.deepEqual(ranking.map(x => x.id), ['b', 'a', 'c']);
  assert.equal(ranking[0].overall, 8);
  assert.equal(ranking[2].overall, null);
});
test('a tasty mom can win it, and taste breaks ties', () => {
  assert.equal(results(S, [r('a', 6, 6, 6, 6, 6), r('b', 6, 6, 6, 6, 10)]).ranking[0].id, 'b');
  assert.equal(results(S, [r('a', 8, 4, 6, 6, 6), r('b', 4, 8, 6, 6, 6)]).ranking[0].id, 'b');
});
test('awards: categories, feud only with disagreement, egg goblin', () => {
  const calm = results(S, [r('a', 9, 1, 5, 5, 5), r('b', 1, 9, 5, 5, 5)]).awards;
  assert.equal(calm.find(a => a.key === 'looks').id, 'a');
  assert.equal(calm.find(a => a.key === 'taste').id, 'b');
  assert.ok(!calm.some(a => a.key === 'feud'));
  const loud = results(S, [r('a', 1, 1, 1, 1, 1), r('a', 9, 9, 9, 9, 9)], [{ name: 'X', eggs: 3 }, { name: 'Y', eggs: 7 }]).awards;
  assert.equal(loud.find(a => a.key === 'feud').value, 4);
  assert.equal(loud.find(a => a.key === 'eggs').person, 'Y');
});
test('no ratings gives no awards', () => assert.deepEqual(results(S, []).awards, []));
test('score validation', () => {
  assert.ok(validScores({ looks: 1, taste: 10, build: 5, nerve: 5, mom: 5 }));
  for (const bad of [0, 11, 5.5, '5', null]) assert.ok(!validScores({ looks: bad, taste: 1, build: 1, nerve: 1, mom: 1 }));
  assert.ok(!validScores(null));
});
test('arcade: your own points come back even when you miss the overall top 10', () => {
  const rows = []; for (let p = 0; p < 12; p++) rows.push({ game: 'g' + p, voter: 'v' + p, name: 'N' + p, score: 9, place: p < 11 ? 1 : 10 });
  const a = arcade(rows, 'v11'); assert.equal(a.you, 1); assert.equal(a.overall.length, 10); assert.ok(!a.overall.some(p => p.me)); assert.equal(arcade(rows, 'nobody').you, 0); assert.ok(!JSON.stringify(a).includes('v11'));
});
test('script URLs are stamped (run: node stamp.mjs)', async () => {
  const { files, fresh } = await import('./stamp.mjs'); for (const f of files) assert.ok(fresh(f), `${f} is stale`);
});
