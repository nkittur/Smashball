import { SOLO } from './public/solo.js';
import { PAIRS, TOLD } from './public/pairs.js';
export const GAMES = [...Object.keys(SOLO), ...Object.keys(PAIRS), 'told', 'revue'];
// Every board plus the overall one. 10 points for first in a game down to 1 for tenth, partners both get them, and 2 for each different person you've played with.
export function boards({ scores, guesses, claps, met, name, me }) {
  const rows = Object.fromEntries(GAMES.map(g => [g, []])), sum = (list, k) => list.reduce((m, x) => m.set(x[k], [...(m.get(x[k]) || []), x]), new Map());
  for (const s of scores) rows[s.game]?.push({ who: s.b ? [s.a, s.b] : [s.a], score: s.score });
  const told = new Map(), tell = (id, n) => told.set(id, (told.get(id) || 0) + n); for (const g of guesses) if (g.right) tell(g.fan, TOLD.right);
  // Fooling people pays best, but a secret nobody gets is worth nothing to its author.
  for (const l of sum(guesses, 'secret').values()) { const wrong = l.filter(g => !g.right).length; if (wrong && wrong < l.length) tell(l[0].author, wrong * TOLD.fooled); }
  for (const [a, score] of told) rows.told.push({ who: [a], score });
  for (const [a, l] of sum(claps, 'dance')) rows.revue.push({ who: [a], score: l.length });
  const out = {}, best = {}, pts = new Map(), add = (id, p) => pts.set(id, (pts.get(id) || 0) + p);
  for (const g of GAMES) {
    rows[g].sort((a, b) => b.score - a.score); const seen = new Set();
    // Ties share a place. Only your best row in a game earns points.
    rows[g].forEach(r => { const place = rows[g].findIndex(o => o.score === r.score) + 1; for (const id of r.who) if (!seen.has(id)) { seen.add(id); if (place <= 10) add(id, 11 - place); if (id === me) best[g] = r.score; } });
    out[g] = rows[g].slice(0, 10).map(r => ({ name: r.who.map(id => name[id]).join(' & '), score: r.score, me: r.who.includes(me) }));
  }
  for (const [id, s] of Object.entries(met)) add(+id, s.size * 2);
  const all = [...pts].filter(([id]) => name[id]).map(([id, points]) => ({ name: name[id], score: points, me: id === me })).sort((a, b) => b.score - a.score);
  return { boards: out, best, overall: all.slice(0, 10), points: pts.get(me) || 0 };
}
