// TLI Steel Inspector page: language and the bar of sections.
// The hall is in hall.js, the parts to try in tli-demos.js, the Turkish text in tli-tr.js.
(() => {
/* ---------- language: ?lang=, then the saved choice, then the browser ---------- */
const TR = window.TLI_TR || {}, ATTR = { tAlt: 'alt', tLabel: 'aria-label', tPh: 'placeholder' };
const spots = [];
document.querySelectorAll('[data-t], [data-t-alt], [data-t-label], [data-t-ph]').forEach(el => {
  if (el.dataset.t) spots.push({ el, key: el.dataset.t, en: el.textContent });
  for (const k in ATTR) if (el.dataset[k]) spots.push({ el, attr: ATTR[k], key: el.dataset[k], en: el.getAttribute(ATTR[k]) });
});
const titleEn = document.title;
function setLang(l) {
  const tr = l === 'tr';
  document.documentElement.lang = tr ? 'tr' : 'en';
  document.title = tr && TR.title || titleEn;
  for (const s of spots) {
    const v = tr ? TR[s.key] ?? s.en : s.en;
    if (s.attr) s.el.setAttribute(s.attr, v); else s.el.textContent = v;
  }
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === (tr ? 'tr' : 'en')));
  window.TLIHall?.setLang(tr ? 'tr' : 'en');
  window.TLIDemos?.setLang(tr ? 'tr' : 'en');
  window.TLICrew?.setLang(tr ? 'tr' : 'en');
}
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
  // keep the reader at the same place: the other language is a little longer or shorter
  const here = [...document.querySelectorAll('main > section')].find(s => s.getBoundingClientRect().bottom > 90), y = here?.getBoundingClientRect().top;
  setLang(b.dataset.lang);
  if (here) scrollBy({ top: here.getBoundingClientRect().top - y, behavior: 'instant' });
  try { localStorage.setItem('tli-lang', b.dataset.lang); } catch { /* private mode */ }
}));
let want = new URLSearchParams(location.search).get('lang');
try { want = want || localStorage.getItem('tli-lang'); } catch { /* private mode */ }
setLang(want || (navigator.language || 'en').slice(0, 2));

/* ---------- the bar of sections marks where the reader is ---------- */
const bar = document.getElementById('toc'), links = new Map([...bar.querySelectorAll('a')].map(a => [a.hash.slice(1), a]));
let now = null;
const watch = new IntersectionObserver(es => es.forEach(e => {
  const a = links.get(e.target.id);                              // none for the hall at the top
  if (!e.isIntersecting || a === now) return;
  now?.removeAttribute('aria-current'); now = a;
  if (!a) return;
  a.setAttribute('aria-current', 'true');
  bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
}), { rootMargin: '-30% 0px -69% 0px' });
document.querySelectorAll('main > section').forEach(s => watch.observe(s));
})();
