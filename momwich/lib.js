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

// The minigames, each with a ceiling no honest score reaches.
export const GAME_MAX = {
  raisins: 200000, bowels: 20000, cowboy: 200, access: 120, punching: 400, swapna: 10000, sauna: 300,
  gin: 500, golf: 500, klinke: 300, ursa: 100, engines: 2000, wiener: 20000, subzero: 1000,
};
export const validGameScore = (game, score) =>
  Object.hasOwn(GAME_MAX, game) && Number.isInteger(score) && score > 0 && score <= GAME_MAX[game];

// rows: the top 10 of every game. Overall points: 10 for first, down to 1 for tenth.
export function arcade(rows, me) {
  const boards = {}, people = new Map();
  for (const r of [...rows].sort((a, b) => a.place - b.place)) {
    (boards[r.game] ||= []).push({ name: r.name, score: r.score, me: !!me && r.voter === me });
    const p = people.get(r.voter) || { name: r.name, points: 0, firsts: 0, me: !!me && r.voter === me };
    p.points += 11 - r.place; p.firsts += r.place === 1 ? 1 : 0; people.set(r.voter, p);
  }
  return { boards, you: people.get(me)?.points || 0, overall: [...people.values()].sort((a, b) => b.points - a.points || b.firsts - a.firsts).slice(0, 10) };
}
