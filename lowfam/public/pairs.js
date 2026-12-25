// Column B: two phones, two people, one score. Pure rules, no page and no network, so the server, both phones and the tests all agree.
// A game is a seed plus a list of moves { p: 'a'|'b', t: ms since start, ... }. play(seed, moves, now) replays it from scratch.
export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const shuffle = (list, r) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---- Egg Roll Hotline: one sees the customer, the other has the recipe book ---- */
export const FILLINGS = ['Cabbage', 'Pork', 'Shrimp', 'Carrot', 'Sprouts', 'Peanut butter'];
const HATS = ['top', 'santa', 'none'], ARMS = ['up', 'down', 'wave'], NOSE = ['left', 'right'], MOUTH = ['smile', 'frown'], BUTTONS = [2, 3];
function hotline(seed) {
  const r = rng(seed), all = []; for (const hat of HATS) for (const arms of ARMS) for (const nose of NOSE) for (const mouth of MOUTH) for (const buttons of BUTTONS) all.push({ hat, arms, nose, mouth, buttons });
  // Start from a few looks and add near-twins, so "the one with the hat" is never enough.
  const looks = shuffle(all, r).slice(0, 3), diff = (x, y) => Object.keys(x).filter(k => x[k] !== y[k]).length;
  for (const c of shuffle(all, r)) { if (looks.length >= 8) break; if (looks.every(l => diff(l, c)) && looks.some(l => diff(l, c) === 1)) looks.push(c); }
  const book = shuffle(looks, r).map(look => ({ look, recipe: [...shuffle([0, 1, 2, 3, 4], r).slice(0, 2 + Math.floor(r() * 2)), 5] }));
  const orders = []; while (orders.length < 60) { const o = Math.floor(r() * book.length); if (o !== orders.at(-1)) orders.push(o); }
  return { book, orders };
}
const HOT = {
  name: 'Egg Roll Hotline', tag: 'One cooks. One has the only recipe book.', secs: 90, max: 600,
  how: 'Snowmen have come to Cathay House, and each one has a usual. The cook sees the snowman. The other person holds the recipes. Describe, find, shout it out. Always finish with peanut butter.',
  roles: { a: ['You’re the cook', 'You can see the customer. Describe them out loud, then tap the fillings your partner reads out.'], b: ['You’ve got the recipe book', 'Your partner will describe a snowman. Find it and read out the recipe, in order.'] },
  setup: hotline,
  play(seed, moves, now, w = this.setup(seed)) {
    const s = { score: 0, n: 0, made: 0, step: [], last: null };
    for (const m of moves) { if (m.t > this.secs * 1000 || m.p !== 'a' || !(m.i in FILLINGS)) continue; const want = w.book[w.orders[s.n % 60]].recipe; if (want[s.step.length] === m.i) { s.step.push(m.i); s.last = 'ok'; if (s.step.length === want.length) { s.score += 10; s.made++; s.n++; s.step = []; s.last = 'done'; } } else { s.score = Math.max(0, s.score - 2); s.step = []; s.last = 'no'; } }
    s.over = now >= this.secs * 1000; return s;
  } };

/* ---- Gift Tags: one-word clues ---- */
export const WORDS = ['Egg roll', 'Sidecar', 'Neckbeard', 'Cologne', 'Lounge', 'Camper', 'Drums', 'Bao', 'Sally', 'Karate', 'Peanut', 'Guitar', 'Brother', 'Reindeer', 'Chimney', 'Stocking', 'Mistletoe', 'Snowman', 'Elf', 'Tinsel', 'Ham', 'Fruitcake', 'Sweater', 'Candle', 'Carol', 'Sleigh', 'Star', 'Nap', 'Leftovers', 'Grandma', 'School', 'Bus', 'Soap', 'Teapot', 'Chopsticks', 'Fortune', 'Noodle', 'Helmet', 'Tuxedo', 'Whisker', 'Leash', 'Couch', 'Remote', 'Batteries', 'Ribbon', 'Ladder', 'Lights', 'Cookie', 'Milk', 'List', 'North', 'Bell', 'Angel', 'Pajamas', 'Nose', 'Ice', 'Fire', 'Photo', 'Dance', 'Disco', 'Bath', 'Broom', 'Garage', 'Kitchen', 'Menu', 'Cash', 'Jade', 'Dragon', 'Moon', 'Parade'];
const TAGS = {
  name: 'Gift Tags', tag: 'One word. Six gifts. Don’t open the coal.', secs: 120, max: 200,
  how: 'One of you can see which six words are gifts. Give a one-word clue and a number, like “Restaurant, two”. Your partner taps their guesses. Plain words cost points. Coal ends it.',
  roles: { a: ['You give the clues', 'Say one word and a number out loud. No pointing. No faces.'], b: ['You’re guessing', 'Listen for the clue, then tap the words you think are gifts.'] },
  setup(seed) { const r = rng(seed), words = shuffle(WORDS, r).slice(0, 12), k = shuffle([...words.keys()], r); return { words, gifts: k.slice(0, 6), coal: k[6] }; },
  play(seed, moves, now, w = this.setup(seed)) {
    const s = { score: 0, open: {}, over: now >= this.secs * 1000, why: 'Time!' }; let found = 0;
    for (const m of moves) { if (m.t > this.secs * 1000 || m.p !== 'b' || !(m.i in w.words) || s.open[m.i]) continue; if (m.i === w.coal) { s.open[m.i] = 'coal'; s.score = Math.max(0, s.score - 10); s.over = true; s.why = 'Coal. Oh no.'; break; } if (w.gifts.includes(m.i)) { s.open[m.i] = 'gift'; s.score += 10; if (++found === 6) { s.score += Math.floor((this.secs - m.t / 1000) / 2); s.over = true; s.why = 'Every gift found!'; break; } } else { s.open[m.i] = 'plain'; s.score = Math.max(0, s.score - 3); } }
    s.found = found; return s;
  } };

/* ---- Same Sleigh: where does it land on the line? ---- */
export const LINES = [['Naughty', 'Nice'], ['Terrible gift', 'Perfect gift'], ['Smells awful', 'Smells amazing'], ['Uncool', 'Cool'], ['Bad pet', 'Good pet'], ['Quiet', 'Loud'], ['Not a dumpling', 'Definitely a dumpling'], ['Would hide from', 'Would hug'], ['Easy to cook', 'Impossible to cook'], ['Bad thing to wear to school', 'Great thing to wear to school'], ['Boring', 'Dangerous'], ['Worst Christmas song', 'Best Christmas song'], ['Snack', 'Meal'], ['Normal on a motorcycle', 'Weird on a motorcycle'], ['Only kids like it', 'Only grown-ups like it'], ['Forgettable', 'Family legend'], ['Bad dance move', 'Good dance move'], ['Fine with peanut butter', 'Ruined by peanut butter'], ['Too short', 'Too long'], ['Cheap', 'Fancy']];
export const closeness = d => d <= 4 ? 25 : d <= 9 ? 18 : d <= 16 ? 11 : d <= 25 ? 5 : 0;
const SLEIGH = {
  name: 'Same Sleigh', tag: 'Think like your partner', secs: 180, max: 100,
  how: 'There’s a secret spot on a line, say from Naughty to Nice. One of you sees it and names something that belongs right there. The other slides the sleigh to match. Four rounds, taking turns.',
  roles: { a: ['You go first with the clue', ''], b: ['You guess first', ''] }, rounds: 4,
  setup(seed) { const r = rng(seed); return { rounds: shuffle(LINES, r).slice(0, 4).map((line, i) => ({ line, spot: 6 + Math.floor(r() * 89), giver: i % 2 ? 'b' : 'a' })) }; },
  play(seed, moves, now, w = this.setup(seed)) {
    const s = { score: 0, n: 0, guess: null, got: [], over: false };
    for (const m of moves) { if (s.n >= 4) break; const q = w.rounds[s.n]; if (s.guess === null) { if (m.p !== q.giver && Number.isFinite(m.g) && m.g >= 0 && m.g <= 100 && m.t <= this.secs * 1000) { s.guess = m.g; const pts = closeness(Math.abs(m.g - q.spot)); s.got.push(pts); s.score += pts; } } else if (m.n === s.n) { s.n++; s.guess = null; } }
    s.over = s.n >= 4 || (now >= this.secs * 1000 && s.guess === null); return s;
  } };

/* ---- Two Peas: answer at the same time, hope you match ---- */
export const ASKS = [['Best thing on the table at Cathay House', 'Egg rolls', 'Fried rice', 'The fortune cookie', 'The lazy Susan'], ['Who takes longest to get ready?', 'You', 'Me', 'A brother', 'The dog'], ['Your seat on a road trip', 'Up front', 'By the window', 'In the sidecar', 'In the trunk, happily'], ['The best smell', 'Fresh bao', 'A pine tree', 'New car', 'Hai Karate'], ['Shy Sally’s dream gift', 'A steak', 'Her own couch', 'Silence', 'One friend'], ['Join the band as', 'Lead singer', 'Drummer', 'Guitar player', 'The one selling shirts'], ['When to open presents', 'Christmas Eve', 'Crack of dawn', 'After breakfast', 'Already opened them'], ['Worst thing to be seen in at school', 'The camper van', 'A matching sweater', 'A neckbeard', 'A cape'], ['Peanut butter belongs in', 'Egg rolls', 'Sandwiches only', 'Everything', 'Nothing, ever'], ['Late-night snack', 'Leftovers', 'Cereal', 'Cookies', 'Standing at the fridge, undecided'], ['Best superpower at a party', 'Leaving unnoticed', 'Remembering names', 'Endless plates', 'Perfect karaoke'], ['The best part of Christmas', 'Food', 'Presents', 'Everyone together', 'The nap'], ['What would you grow for charity?', 'A neckbeard', 'A mustache', 'A garden', 'A mullet'], ['If we opened a restaurant, you’d', 'Cook', 'Talk to every table', 'Count the money', 'Eat there'], ['Christmas morning drink', 'Coffee', 'Tea', 'Hot chocolate', 'Something stronger'], ['Pick a dance partner', 'A brother', 'Grandma', 'Cat Man', 'The broom'], ['The right number of egg rolls', 'Two', 'Four', 'Nine', 'Stop counting'], ['How do you say hello?', 'Hug', 'Wave', 'Nod', 'Hide with Sally']];
const PEAS = {
  name: 'Two Peas', tag: 'Same question, same answer?', secs: 150, max: 100,
  how: 'You both get the same question. Pick your answer without talking. If you match, you score. If you don’t, you each get to explain yourself.',
  roles: { a: ['No peeking', 'Pick in silence. Talk after.'], b: ['No peeking', 'Pick in silence. Talk after.'] }, rounds: 8,
  setup(seed) { return { asks: shuffle(ASKS, rng(seed)).slice(0, 8) }; },
  play(seed, moves, now) {
    const s = { score: 0, n: 0, pick: {}, over: false, streak: 0 };
    for (const m of moves) { if (s.n >= 8) break; if ('a' in s.pick && 'b' in s.pick) { if (m.n === s.n) { s.n++; s.pick = {}; } } else if ([0, 1, 2, 3].includes(m.i) && m.q === s.n && !(m.p in s.pick) && m.t <= this.secs * 1000) { s.pick[m.p] = m.i; if ('a' in s.pick && 'b' in s.pick) { if (s.pick.a === s.pick.b) { s.streak++; s.score += 10; } else s.streak = 0; } } }
    s.over = s.n >= 8 || (now >= this.secs * 1000 && !('a' in s.pick && 'b' in s.pick)); return s;
  } };

/* ---- Hum That Carol ---- */
export const SONGS = ['Jingle Bells', 'Silent Night', 'Deck the Halls', 'Joy to the World', 'The First Noel', 'Away in a Manger', 'O Holy Night', 'We Wish You a Merry Christmas', 'Frosty the Snowman', 'Rudolph the Red-Nosed Reindeer', 'Feliz Navidad', 'Last Christmas', 'All I Want for Christmas Is You', 'Jingle Bell Rock', 'White Christmas', 'Santa Claus Is Comin’ to Town', 'Little Drummer Boy', 'Winter Wonderland', 'Let It Snow', 'O Christmas Tree', 'Carol of the Bells', 'The Twelve Days of Christmas', 'Blue Christmas', 'Up on the Housetop', 'Happy Birthday', 'Take Me Out to the Ball Game', 'Twinkle Twinkle Little Star', 'Kung Fu Fighting'];
const HUM = {
  name: 'Hum That Carol', tag: 'Cat Man lost his lyrics', secs: 75, max: 400,
  how: 'One of you sees a song and hums it. No words at all. The other taps the title. Get through as many as you can.',
  roles: { a: ['You’re humming', 'Hum the song on your screen. No words, no charades.'], b: ['You’re guessing', 'Listen, then tap the title.'] },
  setup(seed) { const r = rng(seed), order = [...shuffle(SONGS, r), ...shuffle(SONGS, r)]; return { qs: order.map(song => ({ song, opts: shuffle([song, ...shuffle(SONGS.filter(x => x !== song), r).slice(0, 5)], r) })) }; },
  play(seed, moves, now, w = this.setup(seed)) {
    const s = { score: 0, n: 0, right: 0, last: null, tried: [] };
    for (const m of moves) { if (m.t > this.secs * 1000 || m.n !== s.n || s.n >= w.qs.length - 1) continue; const q = w.qs[s.n]; if (m.p === 'a' && m.skip) { s.n++; s.tried = []; s.last = 'skip'; } else if (m.p === 'b' && m.i in q.opts && !s.tried.includes(m.i)) { if (q.opts[m.i] === q.song) { s.score += 10; s.right++; s.n++; s.tried = []; s.last = 'ok'; } else { s.score = Math.max(0, s.score - 3); s.tried.push(m.i); s.last = 'no'; } } }
    s.over = now >= this.secs * 1000; return s;
  } };

export const PAIRS = { hotline: HOT, tags: TAGS, sleigh: SLEIGH, peas: PEAS, hum: HUM };

/* ---- Find Someone Who: the whole-table hunt ---- */
export const FINDS = ['has ridden in a sidecar', 'has been in a band, or almost', 'can fold a bao', 'has worked in a restaurant', 'would eat peanut butter in an egg roll', 'was embarrassed by a parent’s car', 'has grown a regrettable beard', 'owned too much cologne', 'can play a real song on guitar', 'has won a dance contest, or lost one badly', 'has a dog who hides from people', 'has broken a bone', 'has regifted something', 'can say “Merry Christmas” in another language', 'has slept in a van', 'has met someone famous', 'has a hidden talent', 'has gotten a terrible haircut', 'knows a karate move', 'has cried at a commercial', 'got lost on a trip', 'has a nickname from childhood', 'can cook something from memory', 'has done karaoke sober', 'has lived somewhere surprising', 'has a scar with a story', 'remembers their first job fondly', 'has pulled off a good prank'];
export const cardFor = seed => shuffle([...FINDS.keys()], rng(seed)).slice(0, 9);
export const ROWS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const cardScore = squares => { const has = new Set(squares); return has.size * 5 + ROWS.filter(r => r.every(i => has.has(i))).length * 10; };
