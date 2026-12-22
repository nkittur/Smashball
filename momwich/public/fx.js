let ctx, on = localStorage.mwSound !== 'off';
export const soundOn = () => on;
export const setSound = v => { on = v; localStorage.mwSound = v ? 'on' : 'off'; };
export function beep(f = 440, t = .12, type = 'square', when = 0, to = f, vol = .07) {
  if (!on) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), s + t);
    g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(.0001, s + t);
    o.connect(g).connect(ctx.destination); o.start(s); o.stop(s + t);
  } catch {}
}
export const tune = (notes, gap = .13, type = 'square') => notes.forEach((n, i) => n && beep(n, gap * 1.4, type, i * gap));
export const fanfare = () => tune([392, 392, 392, 523, 0, 466, 523, 659, 784], .14);
export const drumroll = () => { for (let i = 0; i < 28; i++) beep(95 + (i % 2) * 20, .05, 'triangle', i * .05, 60, .16); };
export function confetti(n = 90) {
  const c = ['#d7261e', '#fffdf6', '#6f9a37', '#f6a5b0', '#2a1a12', '#ffdf5d'];
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i'); e.className = 'confetti';
    const w = 8 + Math.random() * 12;
    e.style.cssText = `left:${Math.random() * 100}vw;width:${w}px;height:${w * (.5 + Math.random())}px;background:${c[i % c.length]};border-radius:${i % 3 ? 2 : 50}${i % 3 ? 'px' : '%'};--dx:${Math.random() * 160 - 80}px;--r:${Math.random() * 1400 - 700}deg;animation-duration:${2 + Math.random() * 2.5}s;animation-delay:${Math.random() * .8}s`;
    document.body.append(e); setTimeout(() => e.remove(), 5600);
  }
}
