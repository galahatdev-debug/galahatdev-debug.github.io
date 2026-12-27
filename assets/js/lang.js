// English and Turkish for the home page and the app pages. The pages are written in English, the Turkish texts are in site-tr.js.
// Texts that a script writes later (the live phones) are caught on their way in, before they are painted.
// Order: ?lang=, then the saved choice (shared with the TLI page), then the browser.
(() => {
const { text = {}, like = [] } = window.SITE_TR || {}, ATTR = ['alt', 'aria-label', 'placeholder', 'title'];
const made = new WeakMap(), attrs = new WeakMap(), titleEn = document.title, skip = '[data-lang], #plain, script, style, svg, canvas, code';
let lang = 'en';

const find = en => {
  if (Object.hasOwn(text, en)) return text[en];
  for (const [re, to] of like) if (re.test(en)) return en.replace(re, to);
  return null;
};
const T = window.T = en => lang === 'tr' ? find(en) ?? en : en;

function one(node) {
  const was = made.get(node);
  if (was && node.data === was.tr) { if (lang === 'en') { node.data = was.en; made.delete(node); } return; }  // written here before
  if (lang === 'en' || !node.data.trim() || node.parentElement?.closest(skip)) return;
  const en = node.data, tr = find(en.replace(/\s+/g, ' ').trim());
  if (tr === null) return;
  const full = en.match(/^\s*/)[0] + tr + en.match(/\s*$/)[0];
  made.set(node, { en, tr: full }); node.data = full;
}
function attr(el, name) {
  const v = el.getAttribute(name); if (!v || el.closest('[data-lang]')) return;
  const all = attrs.get(el) || {}, was = all[name];
  if (was && v === was.tr) { if (lang === 'en') { delete all[name]; el.setAttribute(name, was.en); } return; }
  const tr = lang === 'tr' ? find(v.trim()) : null; if (tr === null || tr === v) return;
  all[name] = { en: v, tr }; attrs.set(el, all); el.setAttribute(name, tr);
}
function all(root) {
  if (root.nodeType === 3) return one(root);
  if (root.nodeType !== 1) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) one(w.currentNode);
  for (const a of ATTR) { if (root.hasAttribute(a)) attr(root, a); root.querySelectorAll(`[${a}]`).forEach(e => attr(e, a)); }
}

const keep = () => { try { localStorage.setItem('tli-lang', lang); localStorage.setItem('cv-lang', lang); } catch { /* private mode */ } };   // the CV follows the last choice too
function set(l) {
  lang = l === 'tr' ? 'tr' : 'en';
  document.documentElement.lang = lang; document.title = T(titleEn); all(document.body);
  // the sample message in the encryption demo, as long as nobody has changed it
  const sms = document.getElementById('sms'), en = 'Your code is 481\u00a0902';
  if (sms && (sms.value === en || sms.value === text[en])) { sms.value = T(en); document.getElementById('plain').textContent = sms.value; sms.dispatchEvent(new Event('input')); }
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  // app screens that exist in Turkish lie in a tr folder beside the English ones
  document.querySelectorAll('img[data-tr]').forEach(i => {
    const src = i.getAttribute('src'), en = src.replace('/screens/tr/', '/screens/'), now = lang === 'tr' ? en.replace('/screens/', '/screens/tr/') : en;
    if (src !== now) i.setAttribute('src', now);
  });
  window.TLIHall?.setLang(lang); document.dispatchEvent(new Event('sitelang'));
}
new MutationObserver(list => {
  if (lang === 'en') return;
  for (const m of list) {
    if (m.type === 'characterData') one(m.target);
    else if (m.type === 'attributes') attr(m.target, m.attributeName);
    else m.addedNodes.forEach(all);
  }
}).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });

document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
  // keep the reader at the same place: the other language is a little longer or shorter
  const here = [...document.querySelectorAll('main > *')].find(s => s.getBoundingClientRect().bottom > 90), y = here?.getBoundingClientRect().top;
  set(b.dataset.lang);
  if (here) scrollBy({ top: here.getBoundingClientRect().top - y, behavior: 'instant' });
  keep();
}));
let want = new URLSearchParams(location.search).get('lang'); const asked = want === 'tr' || want === 'en';
try { want = want || localStorage.getItem('tli-lang'); } catch { /* private mode */ }
set(want || (navigator.language || 'en').slice(0, 2)); if (asked) keep(); document.documentElement.classList.remove('tr-wait');
addEventListener('DOMContentLoaded', () => window.TLIHall?.setLang(lang));   // the hall is loaded after this file
})();
