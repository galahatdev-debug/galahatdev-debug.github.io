// The mail address, for people whose computer has no mail program: a button that copies it, and "Write to us" leads here when nothing opened.
(() => {
const mail = document.querySelector('.foot .mail'); if (!mail) return;
const SAY = { en: ['Copy the address', 'Copied'], tr: ['Adresi kopyala', 'Kopyalandı'] };
const b = document.createElement('button'); b.type = 'button'; b.className = 'mail-copy';
const word = document.createElement('span'); word.setAttribute('aria-live', 'polite'); b.append(word);
let done = 0;
const say = () => { const w = SAY[document.documentElement.lang === 'tr' ? 'tr' : 'en'][done ? 1 : 0]; if (word.textContent !== w) word.textContent = w; b.classList.toggle('done', !!done); };
const old = t => { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); b.focus({ preventScroll: true }); return ok; };
b.addEventListener('click', async () => {
  const t = mail.textContent.trim(); let ok = true;
  try { await navigator.clipboard.writeText(t); } catch { ok = old(t); }
  if (!ok) { getSelection().selectAllChildren(mail); return; }          // no clipboard at all: the address is marked, ready for Ctrl+C
  clearTimeout(done); done = setTimeout(() => { done = 0; say(); }, 2600); say();
});
mail.after(b); say();
new MutationObserver(say).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

document.querySelectorAll('a.btn[href^="mailto:"]').forEach(a => a.addEventListener('click', () => {
  let left = false; const gone = () => { left = true; };
  addEventListener('blur', gone, { once: true }); document.addEventListener('visibilitychange', gone, { once: true });
  setTimeout(() => {
    removeEventListener('blur', gone); document.removeEventListener('visibilitychange', gone);
    if (!left && document.hasFocus()) { mail.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); b.focus({ preventScroll: true }); }
  }, 1600);
}));
})();
