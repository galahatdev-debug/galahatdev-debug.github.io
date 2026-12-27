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
// the program's own screens: English ones in the folder, the same in Turkish in its tr folder; the pictures of #look-win are changed by tli-demos.js
const PICS = 'images/tli-steel-inspector/', pics = [];
document.querySelectorAll('main a[href*="' + PICS + '"], main img[src*="' + PICS + '"], [data-pic]').forEach(el => {
  if (el.closest('#look-win')) return;
  for (const a of ['href', 'src', 'data-pic']) { const v = el.getAttribute(a); if (v && v.endsWith('.webp') && !/hall(-pale)?\.webp$/.test(v)) pics.push({ el, a, v }); }
});
const titleEn = document.title;
/* on a phone a long list shows its first three rows, the button under it opens the rest (tli.css hides both on wider screens) */
const SHOWN = 3, folds = [...document.querySelectorAll('.facts, .mods ol')].filter(l => l.children.length > SHOWN + 1).map((list, i) => {
  const b = document.createElement('button'), text = document.createElement('span'), n = list.children.length - SHOWN; b.type = 'button'; b.className = 'unfold'; b.append(text);
  list.id = list.id || `list-${i + 1}`; list.classList.add('folded'); b.setAttribute('aria-controls', list.id); list.after(b);
  const label = () => {
    const open = !list.classList.contains('folded'), tr = document.documentElement.lang === 'tr';
    text.textContent = open ? tr && TR.fold_less || 'Show less' : (tr && TR.fold_more || '{n} more').replace('{n}', n); b.setAttribute('aria-expanded', open);
  };
  b.addEventListener('click', () => {
    const y = b.getBoundingClientRect().top, open = list.classList.toggle('folded'); label();
    if (open) scrollBy({ top: b.getBoundingClientRect().top - y, behavior: 'instant' });  // closing keeps the button under the finger
  });
  return label;
});
function setLang(l) {
  const tr = l === 'tr';
  document.documentElement.lang = tr ? 'tr' : 'en';
  document.title = tr && TR.title || titleEn;
  for (const s of spots) {
    const v = tr ? TR[s.key] ?? s.en : s.en;
    if (s.attr) s.el.setAttribute(s.attr, v); else s.el.textContent = v;
  }
  for (const { el, a, v } of pics) { const src = tr ? v.replace(PICS, PICS + 'tr/') : v; if (el.getAttribute(a) !== src) el.setAttribute(a, src); }
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === (tr ? 'tr' : 'en')));
  folds.forEach(f => f());
  window.TLIHall?.setLang(tr ? 'tr' : 'en');
  window.TLIDemos?.setLang(tr ? 'tr' : 'en');
  window.TLICrew?.setLang(tr ? 'tr' : 'en');
}
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
  // keep the reader at the same place: the other language is a little longer or shorter
  const here = [...document.querySelectorAll('main > section')].find(s => s.getBoundingClientRect().bottom > 90), y = here?.getBoundingClientRect().top;
  setLang(b.dataset.lang);
  if (here) scrollBy({ top: here.getBoundingClientRect().top - y, behavior: 'instant' });
  try { localStorage.setItem('tli-lang', b.dataset.lang); localStorage.setItem('cv-lang', b.dataset.lang); } catch { /* private mode */ }
}));
let want = new URLSearchParams(location.search).get('lang');
try { want = want || localStorage.getItem('tli-lang'); } catch { /* private mode */ }
setLang(want || (navigator.language || 'en').slice(0, 2)); document.documentElement.classList.remove('tr-wait');
addEventListener('DOMContentLoaded', () => setLang(document.documentElement.lang));   // the words first; the hall, the demos and the devices load after this file

/* ---------- an address with #section: once fonts and examples have their final size, the section is put in its place again ---------- */
const goal = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
if (goal) {
  let own = false; for (const n of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(n, () => { own = true; }, { once: true, passive: true });
  const again = () => { if (!own) goal.scrollIntoView({ behavior: 'instant' }); };
  addEventListener('load', () => { document.fonts?.ready.then(again); for (const ms of [300, 900, 1800]) setTimeout(again, ms); });
}

/* ---------- the bar of sections marks where the reader is ---------- */
const bar = document.getElementById('toc'), links = new Map([...bar.querySelectorAll('a:not(.ask)')].map(a => [a.hash.slice(1), a]));
let now = null;
const watch = new IntersectionObserver(es => es.forEach(e => {
  const a = links.get(e.target.id);                              // none for the hall at the top
  if (!e.isIntersecting || a === now) return;
  now?.removeAttribute('aria-current'); now = a;
  if (!a) return;
  a.setAttribute('aria-current', 'true');
  bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - bar.lastElementChild.offsetWidth - a.offsetWidth) / 2, behavior: 'smooth' });
}), { rootMargin: '-30% 0px -69% 0px' });
document.querySelectorAll('main > section').forEach(s => watch.observe(s));
})();
