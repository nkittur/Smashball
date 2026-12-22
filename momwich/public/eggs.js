import { beep, tune, confetti } from './fx.js';
import { sandwichArt } from './art.js';
const $ = s => document.querySelector(s);
const pick = a => a[Math.floor(Math.random() * a.length)];
export const RAISIN = '<svg viewBox="0 0 60 60"><path d="M30 5c14 0 24 9 24 24S45 55 30 55 6 46 6 30 16 5 30 5z" fill="#4b2a3a" stroke="#2a1a12" stroke-width="3"/><path d="M14 20q8-6 14-2M34 12q8 2 11 8M12 38q6 8 14 9M36 49q8-2 11-9" stroke="#7c5067" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="23" cy="29" r="6" fill="#fff"/><circle cx="38" cy="29" r="6" fill="#fff"/><circle cx="25" cy="30" r="3"/><circle cx="40" cy="30" r="3"/></svg>';

const COWBOY = `<svg class="bump" viewBox="0 0 420 340"><g stroke="#2a1a12" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
<ellipse cx="330" cy="60" rx="70" ry="26" fill="none" stroke="#e8c98d"/><path d="M262 66Q220 90 214 136" fill="none" stroke="#e8c98d"/>
<path d="M120 300l-18 34M270 300l20 34M160 304l-6 32M232 304l8 32" fill="none"/>
<rect x="100" y="200" width="190" height="110" rx="24" fill="#b9773a"/><rect x="88" y="180" width="214" height="34" rx="10" fill="#d7261e"/>
<rect x="100" y="232" width="190" height="46" fill="#fffdf6"/><path d="M180 180q-26-4-24-50h62q6 40-10 50z" fill="#3f6fa5"/><path d="M160 178l-14 60M212 178l16 60" stroke-width="16" stroke="#3a2b63"/><path d="M212 140l22-10" stroke-width="12"/>
<ellipse cx="186" cy="98" rx="33" ry="36" fill="#d79a5b"/><path d="M118 76q68 26 138 0-12-12-32-10-4-44-38-44t-38 44q-20-2-30 10z" fill="#8a4524"/></g>
<circle cx="176" cy="98" r="5"/><circle cx="202" cy="98" r="5"/><path d="M168 114q20 14 38 0" stroke="#2a1a12" stroke-width="6" fill="none"/><text x="195" y="265" text-anchor="middle" font-family="Bagel" font-size="28" fill="#2a1a12">CRUNCHY</text></svg>`;
export const WIENER = `<svg class="bump" viewBox="0 0 460 220"><g stroke="#2a1a12" stroke-width="6" stroke-linejoin="round"><path d="M50 118q0-34 40-34h286q44 0 44 36v30q0 26-30 26H80q-30 0-30-30z" fill="#f0b03c"/><rect x="14" y="54" width="434" height="70" rx="35" fill="#d5512f"/><path d="M300 56l10-24h66l24 26z" fill="#a9cbe0"/><circle cx="120" cy="180" r="30" fill="#2a1a12"/><circle cx="340" cy="180" r="30" fill="#2a1a12"/></g><path d="M50 82q26-20 50 0t50 0 50 0 50 0 50 0" stroke="#ffd43f" stroke-width="10" fill="none" stroke-linecap="round"/><g fill="#fffdf6"><circle cx="120" cy="180" r="11"/><circle cx="340" cy="180" r="11"/><circle cx="424" cy="136" r="9"/></g></svg>`;
const honk = () => { beep(370, .22, 'sawtooth'); beep(466, .22, 'sawtooth'); beep(370, .4, 'sawtooth', .28); beep(466, .4, 'sawtooth', .28); };

const FACTS = [
  'Stop 1, mouth. The sandwich is named for John Montagu, 4th Earl of Sandwich. He gets the credit. Your mom does the work.',
  'Stop 2, stomach. For sales tax, New York State counts a burrito as a sandwich.',
  'Stop 3, small intestine. It is about 20 feet long, or roughly twenty footlongs in single file.',
  'Stop 4, large intestine. In 2006 a Massachusetts judge ruled that a burrito is not a sandwich. The bowels remain divided.',
  'Final stop. Everybody off. Please rate your experience.',
];
const PASSES = [
  ['Inkigayo sandwich', 'Seoul. Egg salad and strawberry jam, from the cafeteria behind a K-pop TV show. A true backstage sandwich.'],
  ['Bánh mì', 'Vietnam. Crackly baguette, pickled carrot and daikon, cilantro, chilies.'],
  ['Katsu sando', 'Japan. A crisp panko cutlet on soft milk bread. Crusts are not on the list.'],
  ['Vada pav', 'Mumbai. A spiced potato fritter in a bun, with chutneys that mean it.'],
  ['Gua bao', 'Taiwan. Pork belly, peanuts and pickled greens in a steamed bun.'],
  ['Roti john', 'Singapore and Malaysia. A long roll fried onto its own omelette.'],
];

// Each show gets (play area, say, context) and may return a cleanup function.
export const EGGS = {
  raisins: { name: 'Raisin Sneaks', hint: 'Something wrinkly keeps peeking in from the edge. Poke it.', re: /raisin/,
    text: 'You ordered chocolate chip. You did not get chocolate chip.',
    show(p) { p.innerHTML = Array.from({ length: 14 }, (_, i) => `<div class="crawl" style="top:${(i * 37) % 90}%;left:${(i * 29) % 90}%;animation-delay:${-i * .7}s;animation-duration:${3 + i % 4}s">${RAISIN}</div>`).join(''); tune([196, 0, 208, 0, 196, 0, 208, 233], .16, 'triangle'); } },
  bowels: { name: 'Info Bowels', hint: 'For more information, look deep inside the i.', re: /bowel/, text: FACTS[0],
    show(p, say) {
      let i = 0;
      p.innerHTML = `<svg viewBox="0 0 400 330" style="height:88%;max-width:94%"><path id="gut" d="M200 10V60Q200 80 170 80H90q-40 0-40 32t40 32H310q40 0 40 32t-40 32H90q-40 0-40 32t40 32H200V325" fill="none" stroke="#f28c9c" stroke-width="42" stroke-linejoin="round"/><path d="M200 10V60Q200 80 170 80H90q-40 0-40 32t40 32H310q40 0 40 32t-40 32H90q-40 0-40 32t40 32H200V325" fill="none" stroke="#c75a70" stroke-width="4" stroke-dasharray="3 13"/><g id="bite"><rect x="-19" y="-15" width="38" height="12" rx="6" fill="#c77d33"/><rect x="-20" y="-4" width="40" height="6" fill="#7fae3d"/><rect x="-19" y="2" width="38" height="11" rx="5" fill="#c77d33"/></g></svg><button class="btn" style="position:absolute;bottom:0">Next stop</button>`;
      const g = p.querySelector('#gut'), b = p.querySelector('#bite'), L = g.getTotalLength(); let at = 0, raf;
      const move = () => { const goal = L * i / (FACTS.length - 1); at += (goal - at) * .07; const q = g.getPointAtLength(at); b.setAttribute('transform', `translate(${q.x} ${q.y})`); raf = requestAnimationFrame(move); }; move();
      p.querySelector('button').onclick = () => { i = (i + 1) % FACTS.length; say(FACTS[i]); beep(160, .5, 'sine', 0, 60, .2); };
      return () => cancelAnimationFrame(raf);
    } },
  cowboy: { name: 'Peanut Butter Cowboy', hint: 'Serve or judge something nutty, partner.', re: /peanut|cowboy|\bpb/, text: 'This town ain’t big enough for creamy and crunchy.',
    show(p) { p.innerHTML = `<div class="ride">${COWBOY}</div>`; tune([330, 440, 330, 440, 330, 0, 262, 294, 220], .15, 'triangle'); } },
  access: { name: 'Asian Access', hint: 'A bánh mì or a katsu sando gets you backstage.', re: /asian|b[aá]nh ?m[iì]|katsu|sando\b|vada pav|gua bao|roti john|inkigayo/, text: 'All access. Flash the pass and the good sandwiches come out.',
    show(p) {
      let i = 0; const card = () => `<h3>ALL ASIAN ACCESS</h3><b>${PASSES[i][0]}</b><p>${PASSES[i][1]}</p><button class="btn red" style="color:#fff">Next door</button>`;
      p.innerHTML = `<div class="pass">${card()}</div>`;
      p.onclick = e => { if (!e.target.closest('button')) return; i = (i + 1) % PASSES.length; p.firstChild.innerHTML = card(); beep(880, .08); beep(1175, .15, 'square', .09); };
      return () => { p.onclick = null; };
    } },
  punching: { name: 'Ball Punching', hint: 'That meatball at the bottom of the page is asking for it.', re: /ball|punch/, text: 'Eight seconds. One meatball. Tap like it owes you money.',
    show(p, say) {
      p.innerHTML = '<button class="ball">PUNCH</button>'; const b = p.firstChild; let n = 0, timer;
      b.onclick = () => {
        if (!n) timer = setTimeout(() => { b.disabled = true; const best = Math.max(n, +localStorage.mwPunch || 0); localStorage.mwPunch = best; say(`${n} punches. Your best is ${best}. ${n > 50 ? 'That was a meatball. Now it is a sauce.' : 'The meatball felt that. Barely.'}`); tune([523, 659, 784]); setTimeout(() => { n = 0; b.disabled = false; b.textContent = 'AGAIN'; }, 1400); }, 8000);
        n++; b.textContent = n; b.style.rotate = `${Math.random() * 40 - 20}deg`; beep(150, .1, 'triangle', 0, 50, .3);
      };
      return () => clearTimeout(timer);
    } },
  swapna: { name: 'Swapna', hint: 'Touch the moon, or do absolutely nothing for a while.', re: /swapna|dream/, text: 'Swapna is Sanskrit for dream. In this one the sandwich looks back at you and says it is proud of you.', bg: 'linear-gradient(#1c1b4b,#6b3f86 60%,#e08fa0)',
    show(p) { p.innerHTML = ['Bacon cheese dream', 'Jelly cloud', 'Pickle moon', 'Ham lullaby', 'Avocado sleep'].map((n, i) => `<div class="float" style="left:${[6, 58, 32, 4, 62][i]}%;top:${[8, 4, 36, 62, 58][i]}%;animation-delay:${-i * 1.3}s">${sandwichArt({ name: n }, '').replace(/style="background:[^"]*"/, 'width="130"')}</div>`).join(''); tune([523, 659, 784, 988, 784, 659, 523], .32, 'sine'); } },
  sauna: { name: 'Public Sauna', hint: 'Give a sandwich straight 10s. Is it hot in here?', re: /sauna/, text: 'Straight 10s? Everybody in. Towels required. It’s a melt now.', bg: 'repeating-linear-gradient(90deg,#9a5d2b 0 58px,#7d4820 58px 62px)',
    show(p) { p.innerHTML = `<div style="display:flex;align-items:end;gap:10px;width:94%;max-width:640px">${['Turkey cheese', 'Ham and egg', 'Beef pickle'].map(n => `<div style="flex:1">${sandwichArt({ name: n }, '').replace(/style="background:[^"]*"/, '')}<div style="background:#fffdf6;color:#2a1a12;height:44px;border-radius:4px;font-weight:700;padding-top:9px">towel</div></div>`).join('')}</div>` + Array.from({ length: 9 }, (_, i) => `<div class="steam" style="left:${i * 11 - 8}%;animation-delay:${-i * .8}s"></div>`).join(''); for (let i = 0; i < 12; i++) beep(3000 + i * 200, .25, 'sawtooth', i * .1, 2200, .012); } },
  gin: { name: 'Hot Gin', hint: 'Keep knocking on the OPEN sign.', re: /gin\b/, text: 'Hot gin. Nobody asked for it. Served at soup temperature.',
    show(p, say) {
      p.innerHTML = `<button aria-label="Sip the hot gin"><svg viewBox="0 0 220 280" style="height:min(46vh,340px)"><g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"><path d="M80 66q-14-18 0-32t0-30M112 66q-14-18 0-32t0-30M144 66q-14-18 0-32t0-30"/></g><path d="M44 108H176L110 184z" fill="#bfe3ea"/><path d="M20 82H200L110 184zM110 184v74M66 260h88" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="116" cy="124" r="14" fill="#6f9a37"/><circle cx="121" cy="121" r="5" fill="#d7261e"/></svg><span class="btn" style="display:inline-block;margin-top:8px">Sip</span></button>`;
      let n = 0; p.firstChild.onclick = () => { say(['Ow.', 'Ow, but botanical.', 'You can taste the kettle.', 'You are cut off. Go rate a sandwich.'][Math.min(n++, 3)]); document.body.classList.add('wobble'); beep(300, .5, 'sine', 0, 700, .15); setTimeout(() => document.body.classList.remove('wobble'), 2600); };
      return () => document.body.classList.remove('wobble');
    } },
  golf: { name: 'Top Golf', hint: 'The olive on the sign looks teed up.', re: /golf/, text: 'Stop the bar in the green to land the olive on the bun.', bg: 'linear-gradient(#a9cbe0 55%,#6f9a37 0)',
    show(p, say) {
      p.innerHTML = `<div style="position:absolute;left:calc(62.5% - 60px);bottom:16%;width:120px;height:40px;background:#c77d33;border:3px solid #2a1a12;border-radius:50%"></div><div class="golfball"></div><div style="align-self:start;padding-top:9vh;display:grid;gap:18px;justify-items:center"><div class="meter"><i></i></div><button class="btn red" style="color:#fff">Swing</button></div>`;
      const bar = p.querySelector('.meter i'), ball = p.querySelector('.golfball'), btn = p.querySelector('.btn'); let v = 0, go = true, raf, t2, streak = 0; const t0 = performance.now();
      const tick = t => { if (go) { v = (Math.sin((t - t0) / 420) + 1) / 2; bar.style.left = `calc(${v * 100}% - 4px)`; } raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick);
      btn.onclick = () => { if (!go) return; go = false; btn.disabled = true; beep(900, .06, 'square'); ball.style.left = `calc(${v * 100}% - 13px)`;
        ball.animate([{ transform: 'none' }, { transform: 'translateY(-38vh)' }, { transform: 'none' }], { duration: 1200 });
        t2 = setTimeout(() => { const hit = v >= .55 && v <= .7; streak = hit ? streak + 1 : 0; say(hit ? `Olive in one. Streak: ${streak}.` : v > .7 ? 'Long. That olive is in the parking lot.' : 'Short. Your mom hits it further.'); hit ? tune([523, 659, 784, 1047]) : beep(200, .4, 'sawtooth', 0, 80); t2 = setTimeout(() => { ball.style.left = '10%'; go = true; btn.disabled = false; }, 1100); }, 1250); };
      return () => { cancelAnimationFrame(raf); clearTimeout(t2); };
    } },
  klinke: { name: 'Klinke Cleaners', hint: 'Give a 1 for structural integrity. Somebody has to clean that shirt.', re: /klinke|clean/, text: 'It fell apart all over you. Rub the mustard out before pickup.', bg: '#a9cbe0', dark: true,
    show(p, say) {
      p.innerHTML = `<svg viewBox="0 0 300 300" style="height:86%;touch-action:none;cursor:grab"><path d="M150 50V34q0-14 12-14t12 12M150 50L60 92M150 50l90 42" fill="none" stroke="#2a1a12" stroke-width="6" stroke-linecap="round"/><path d="M108 70q42 34 84 0l66 34-26 56-30-14v136H98V146l-30 14-26-56z" fill="#fffdf6" stroke="#2a1a12" stroke-width="6" stroke-linejoin="round"/><g id="stain"><path d="M118 150q-10-30 24-28 30-16 42 12 20 20-2 38 4 34-28 28-34 10-32-22-16-12-4-28z" fill="#e0a100"/><circle cx="178" cy="226" r="11" fill="#d7261e"/><circle cx="122" cy="232" r="8" fill="#e0a100"/></g></svg>`;
      const s = p.querySelector('#stain'); let o = 1;
      p.firstChild.onpointermove = () => { if (o <= 0) return; o -= .012; s.style.opacity = Math.max(0, o); if (o <= 0) { say('Spotless. Ready Tuesday after 4. Please stop eating like that.'); tune([784, 988, 1175, 1568], .09, 'sine'); } };
    } },
  ursa: { name: 'Ursa Major', hint: 'Seven stars at the bottom of the page. Light them all.', re: /ursa|bear|dipper/, text: 'The Great Bear. Look closely and it is carrying a hoagie.', bg: 'linear-gradient(#070b24,#1d2a58)',
    show(p) {
      const s = [[40, 70], [105, 82], [150, 112], [205, 135], [222, 190], [320, 184], [330, 118]];
      p.innerHTML = `<svg viewBox="0 0 400 300" style="height:92%;max-width:96%"><path pathLength="1" class="draw" d="M${s.map(a => a.join(' ')).join('L')}L205 135" fill="none" stroke="#fff" stroke-width="3"/><path pathLength="1" class="draw" style="animation-delay:2s" d="M40 70Q90 50 150 84 240 70 320 92q14-24 28-8 34 10 40 38-20 16-46 16-4 30-12 46l8 62h-26l-14-52q-40 10-76 0l-10 52h-26l4-66q-14-40-40-60-30-20-70-46zM352 142l30 6q8 8-2 14l-34-4z" fill="none" stroke="#a9cbe0" stroke-width="2.5"/>${s.map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0-11 3-3 11 0 3 3 0 11-3 3-11 0-3-3z" fill="#ffdf5d"/>`).join('')}</svg>`;
      tune([392, 440, 494, 587, 659, 784, 988], .3, 'sine');
    } },
  engines: { name: 'Anal Engines', hint: 'While judging, ask to see the math.', re: /anal|engine/, text: 'Analytical Engines, est. 1837. The sign needs work.', bg: '#5b3a1c',
    show(p, say, ctx) {
      const gear = (x, y, r, c, k) => `<g class="spin ${k}"><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="16" stroke-dasharray="${r * .3} ${r * .1}"/><circle cx="${x}" cy="${y}" r="${r - 12}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * .22}" fill="#2a1a12"/><path d="M${x} ${y - r * .7}V${y + r * .7}" stroke="#2a1a12" stroke-width="5"/></g>`;
      p.innerHTML = `<div><div class="letters">${[...'ANALYTICAL'].map((c, i) => `<i class="${i > 3 ? 'drop' : ''}">${c}</i>`).join('')}</div><div class="letters">ENGINES</div><svg viewBox="0 0 400 200" style="height:30vh;margin:auto">${gear(110, 100, 66, '#e0a100', '')}${gear(232, 80, 46, '#c77d33', 'back')}${gear(314, 130, 40, '#ffdf5d', '')}</svg></div>`;
      if (ctx?.scores) say(`(${ctx.scores.join(' + ')}) ÷ 5 = ${(ctx.scores.reduce((a, b) => a + b) / 5).toFixed(1)}. Every rubric counts the same. Yes, including your mom.`);
      for (let i = 0; i < 14; i++) beep(110 + (i % 2) * 40, .07, 'sawtooth', i * .16, 60, .05);
    } },
  wiener: { name: 'Oscar Mayer Wienermobile', hint: 'Honk the big MOMWICH sign. Five times.', re: /oscar|wiener|weiner|hot ?dog/, text: 'It’s 27 feet of hot dog and it has the right of way. Tap to honk.', bg: 'linear-gradient(#a9cbe0 72%,#4c4c52 0)',
    show(p) { p.innerHTML = `<div class="ride" style="bottom:12%">${WIENER}</div>`; p.onclick = honk; honk(); return () => { p.onclick = null; }; } },
  subzero: { name: 'Subzero', hint: 'Give a sandwich straight 1s. That’s cold.', re: /sub ?-?zero|frozen|freez/, text: 'Straight 1s? Ice cold. The sub is at zero. Tap to thaw.', bg: 'linear-gradient(#dff4fb,#6db6d6)', dark: true,
    show(p, say) {
      p.innerHTML = `<button aria-label="Crack the ice"><svg viewBox="0 0 400 220" style="width:min(88vw,520px)"><rect x="40" y="70" width="320" height="50" rx="25" fill="#c77d33" stroke="#2a1a12" stroke-width="5"/><path d="M44 118H356q-10 22-28 10t-28 2-28 0-28 2-28-2-28 2-28-2-28 2-28-2-28 2-30-14z" fill="#7fae3d"/><rect x="44" y="130" width="312" height="30" rx="14" fill="#c77d33" stroke="#2a1a12" stroke-width="5"/><g id="ice"><path d="M14 40L60 16H350L388 50V180L350 206H46L14 176z" fill="#bfe9f7" opacity=".72" stroke="#fff" stroke-width="7"/><path d="M40 60l40-22M320 190l40-24" stroke="#fff" stroke-width="8" stroke-linecap="round"/></g><path id="crack" fill="none" stroke="#2a1a12" stroke-width="4"/></svg></button>`;
      let n = 0; const C = ['M200 16l-14 40 20 26', 'M200 16l-14 40 20 26-30 34 14 30', 'M200 16l-14 40 20 26-30 34 14 30-20 60M206 82l70 20 40-20M176 116l-80-14-50 30'];
      p.firstChild.onclick = () => { beep(1800, .09, 'square', 0, 500, .08); if (n < 3) p.querySelector('#crack').setAttribute('d', C[n]); else { p.querySelector('#ice')?.remove(); p.querySelector('#crack').removeAttribute('d'); say('Thawed. Still not good, apparently.'); } n++; };
      tune([1568, 1319, 1175, 988], .16, 'sine');
    } },
};
export const KEYS = Object.keys(EGGS);
const load = () => { try { return JSON.parse(localStorage.mwEggs || '[]').filter(k => EGGS[k]); } catch { return []; } };
export const found = () => load();

let onFind = () => {}, cleanup = null, back = null;
export const setOnFind = f => { onFind = f; };
export function closeEgg() {
  if ($('#stage').hidden) return;
  cleanup?.(); cleanup = null; $('#stage').hidden = true; $('#stage').innerHTML = ''; back?.focus?.();
  const dlg = $('#dlg'); if ($('#stage').parentNode === dlg) document.body.append($('#stage'));
}
export function hatch(key, ctx) {
  const e = EGGS[key], st = $('#stage'); closeEgg(); back = document.activeElement;
  // A modal dialog sits above everything else, so the show has to happen inside it.
  if ($('#dlg').open) $('#dlg').append(st);
  st.style.background = e.bg || ''; 
  st.innerHTML = `<div class="play"></div><div class="cap" role="dialog" aria-label="${e.name}"><h2>${e.name}</h2><p aria-live="polite"></p><button class="btn done">Back to the sandwiches</button></div>`;
  st.hidden = false;
  const say = t => { const p = st.querySelector('.cap p'); if (p) p.textContent = t; };
  say(e.text); cleanup = e.show(st.querySelector('.play'), say, ctx) || null;
  const done = st.querySelector('.done'); done.onclick = closeEgg; done.focus({ preventScroll: true });
  const have = load();
  if (!have.includes(key)) {
    have.push(key); localStorage.mwEggs = JSON.stringify(have); onFind(key, have.length);
    if (have.length === KEYS.length) { confetti(160); say('That was the last egg. All 14 found. Your bun is golden now.'); }
  }
}
// Natural triggers only fire the first time, so judging never gets annoying.
export const hatchOnce = (key, ctx) => { if (load().includes(key)) return false; hatch(key, ctx); return true; };
export const matchEgg = (words, only = KEYS) => only.find(k => EGGS[k].re.test(words.toLowerCase()));

export function sneakRaisins() {
  const go = () => {
    if (!document.hidden && !document.querySelector('.raisin') && !$('#dlg').open && $('#stage').hidden) {
      const left = Math.random() < .5, b = document.createElement('button');
      b.className = 'raisin gone'; b.setAttribute('aria-label', 'A suspicious raisin'); b.innerHTML = RAISIN;
      b.style.cssText = `${left ? 'left' : 'right'}:-14px;top:${25 + Math.random() * 45}vh;--off:${left ? -60 : 60}px`;
      b.onclick = () => { b.remove(); hatch('raisins'); };
      document.body.append(b); setTimeout(() => b.classList.remove('gone'), 60);
      setTimeout(() => { b.classList.add('gone'); setTimeout(() => b.remove(), 600); }, 6000);
    }
    setTimeout(go, 18000 + Math.random() * 22000);
  };
  setTimeout(go, 9000);
}
