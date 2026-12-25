export const $ = (s, el = document) => el.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const num = n => n.toLocaleString('en-US');
// The leader comes first. You always get a row, even if you're further down or haven't played.
export function board(rows = [], best, n = 10, empty = 'Nobody yet. This could be you.') {
  const at = rows.findIndex(r => r.me), top = rows.slice(0, n), below = best !== undefined && (at < 0 || at >= n);
  if (!top.length && !best) return `<p class="none">${empty}</p>`;
  return `<ol class="board">${top.map((r, i) => `<li class="${i ? '' : 'first '}${r.me ? 'me' : ''}"><i>${rows.findIndex(o => o.score === r.score) + 1}</i><span>${esc(r.name)}</span><b>${num(r.score)}</b></li>`).join('')}${below ? `<li class="me"><i>${at < 0 ? '–' : at + 1}</i><span>You</span><b>${best ? num(best) : 'Not yet'}</b></li>` : ''}</ol>`;
}
// The page plugs itself in here so the game screens can reach it without importing it.
export const hooks = {};
let quiet, back;
export function openStage(html, bg, onClose) {
  closeStage(); const st = $('#stage'); back = document.activeElement; quiet = new AbortController(); quiet.done = onClose;
  st.style.background = bg; st.innerHTML = html; st.hidden = false; st.scrollTop = 0; document.body.classList.add('gaming'); return { st, signal: quiet.signal };
}
export function closeStage() { const st = $('#stage'); if (st.hidden) return; quiet.abort(); const done = quiet.done; st.hidden = true; st.innerHTML = ''; document.body.classList.remove('gaming', 'playing'); done?.(); back?.focus?.({ preventScroll: true }); }
