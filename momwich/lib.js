// Pure scoring rules, shared by the API and the tests.
export const RUBRICS = ['looks', 'taste', 'build', 'nerve', 'mom'];

export function validScores(s) {
  return !!s && RUBRICS.every(k => Number.isInteger(s[k]) && s[k] >= 1 && s[k] <= 10);
}

const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const total = r => mean(RUBRICS.map(k => r[k]));

// Every rubric counts equally. Yes, including your mom.
export function results(sandwiches, ratings, players = []) {
  const rows = sandwiches.map(s => {
    const rs = ratings.filter(r => r.sandwich_id === s.id);
    if (!rs.length) return { id: s.id, votes: 0, overall: null, avg: null, spread: 0 };
    const avg = Object.fromEntries(RUBRICS.map(k => [k, mean(rs.map(r => r[k]))]));
    const totals = rs.map(total), m = mean(totals);
    return { id: s.id, votes: rs.length, overall: m, avg, spread: Math.sqrt(mean(totals.map(t => (t - m) ** 2))) };
  });
  const rated = rows.filter(r => r.votes);
  // Tie-breakers: tastier, then more votes, then submission order (sort is stable).
  rated.sort((a, b) => b.overall - a.overall || b.avg.taste - a.avg.taste || b.votes - a.votes);
  const top = f => rated.reduce((best, r) => (!best || f(r) > f(best) ? r : best), null);
  const awards = [];
  if (rated.length) {
    for (const k of RUBRICS) { const w = top(r => r.avg[k]); awards.push({ key: k, id: w.id, value: w.avg[k] }); }
    const d = top(r => r.spread);
    if (d.spread > 0) awards.push({ key: 'feud', id: d.id, value: d.spread });
  }
  const goblin = players.reduce((b, p) => (p.eggs > (b?.eggs || 0) ? p : b), null);
  if (goblin) awards.push({ key: 'eggs', person: goblin.name, value: goblin.eggs });
  return { ranking: [...rated, ...rows.filter(r => !r.votes)], awards };
}
