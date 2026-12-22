// Every sandwich without a photo gets its portrait drawn from what's in it.
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ink = 'stroke="#2a1a12" stroke-width="5" stroke-linejoin="round"';
const slab = (c, h) => y => [`<rect x="62" y="${y}" width="276" height="${h}" rx="${h / 2}" fill="${c}" ${ink}/>`, h - 2];
const wavy = c => y => [`<path d="M52 ${y}H348q6 24-18 20t-30 0-32 2-32-3-32 3-32-2-32 2-32-3-32 1-14-20z" fill="${c}" ${ink}/>`, 18];
const drip = c => y => [`<path d="M58 ${y}H342v12H262l-14 26-16-26H140l-12 18-14-18H58z" fill="${c}" ${ink}/>`, 12];
const rounds = c => y => [[0, 1, 2].map(i => `<rect x="${66 + i * 92}" y="${y}" width="84" height="18" rx="9" fill="${c}" ${ink}/>`).join(''), 17];
const LAYERS = [
  [/lettuce|greens|arugula|spinach|kale|cilantro|basil|veg/, wavy('#7fae3d')], [/tomato|blt/, rounds('#e2402f')],
  [/chee|cheddar|swiss|brie|mozz|provolone|melt|gouda/, drip('#ffd43f')], [/ham|bologna|mortadella|prosciutto|salami|capicola|jambon/, wavy('#f28c9c')],
  [/bacon|blt/, wavy('#a83222')], [/turkey|chicken|tuna/, slab('#ecc79a', 24)], [/beef|pastrami|steak|burger|brisket|meatball|corned|reuben/, slab('#8a4524', 28)],
  [/peanut|pb|nutella|almond/, drip('#b9773a')], [/jelly|jam|berry|grape/, drip('#7a2a68')], [/pickle|cucumber|kraut/, rounds('#6f9a37')],
  [/egg|mayo/, slab('#fff3c9', 18)], [/onion|radish/, rounds('#c993c8')], [/mustard/, drip('#e0a100')], [/avocado|guac|pesto/, slab('#9cc25a', 18)],
  [/hot ?dog|wiener|sausage|brat/, slab('#c8502f', 36)], [/katsu|cutlet|schnitzel|fish/, slab('#c98a35', 30)], [/raisin|chocolate/, rounds('#4b2a3a')],
];
const BG = ['#f6a5b0', '#a9cbe0', '#b9d38c', '#ff8b63', '#cdb6e6'];
export function sandwichArt(s, cls = 'pic') {
  const words = `${s.name} ${s.contents || ''}`.toLowerCase();
  let n = [...words].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const bg = BG[n % BG.length];
  let ls = LAYERS.filter(([re]) => re.test(words)).map(l => l[1]).slice(0, 6);
  while (ls.length < 3) { ls.push(LAYERS[n % LAYERS.length][1]); n = (n * 7 + 3) >>> 0; }
  let y = 0, mid = '';
  const parts = ls.map(f => { const [svg, h] = f(y); y += h; return svg; }).reverse();
  mid = parts.join('');
  const top = 150 - y / 2;
  return `<svg class="${cls}" style="background:${bg}" viewBox="0 0 400 300" role="img" aria-label="Drawing of ${esc(s.name)}"><g transform="translate(0 ${top})"><path d="M56 ${y - 3}H344v18q0 24-26 24H82q-26 0-26-24z" fill="#c77d33" ${ink}/>${mid}<path d="M56 3q0-72 144-72T344 3z" fill="#c77d33" ${ink}/><g fill="#ffefc4"><ellipse cx="140" cy="-34" rx="9" ry="5"/><ellipse cx="196" cy="-50" rx="9" ry="5"/><ellipse cx="256" cy="-34" rx="9" ry="5"/><ellipse cx="204" cy="-22" rx="9" ry="5"/></g></g></svg>`;
}
