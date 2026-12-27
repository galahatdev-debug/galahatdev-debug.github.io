// The five screens of the program on the home page: they follow each other until the visitor chooses one.
(() => {
const box = document.querySelector('.inside'); if (!box) return;
const items = [...box.querySelectorAll('li')], win = box.querySelector('.in-win'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const src = b => document.documentElement.lang === 'tr' ? b.dataset.pic.replace(/([^/]+)$/, 'tr/$1') : b.dataset.pic;
let now = 0, ticket = 0;

function show(i, quick) {
  now = i; const b = items[i].querySelector('button'), to = src(b), mine = ++ticket;
  items.forEach((li, k) => { li.classList.toggle('on', k === i); li.querySelector('button').setAttribute('aria-expanded', k === i); });
  const old = win.querySelector('img:last-of-type'); win.href = to; if (quick || old.getAttribute('src') === to) { win.replaceChildren(old); old.alt = b.textContent; if (old.getAttribute('src') !== to) old.src = to; old.style.setProperty('--at', b.dataset.at); return; }
  const img = new Image(2000, 1250); img.alt = b.textContent; img.src = to; img.style.setProperty('--at', b.dataset.at);
  // the new picture is laid over the old one once it is ready, so the window is never empty
  img.decode().catch(() => {}).then(() => {
    if (mine !== ticket) return; win.append(img);
    const gone = [...win.querySelectorAll('img')].slice(0, -1), clear = () => gone.forEach(g => g.remove());
    if (still) clear(); else img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease' }).finished.then(clear, clear);
  });
}
items.forEach((li, i) => li.querySelector('button').addEventListener('click', () => { box.classList.remove('runs'); show(i); }));
// the first picture is put in here, so that only the one in the visitor's language is loaded
const first = new Image(2000, 1250); first.loading = 'lazy'; win.replaceChildren(first); show(0, true);
document.addEventListener('sitelang', () => show(now, true));

// the line over the open item is the clock: when it is full, the next screen comes
if (!still) {
  box.classList.add('runs', 'wait');
  box.addEventListener('animationend', e => { if (e.animationName === 'in-line' && box.classList.contains('runs')) show((now + 1) % items.length); });
  new IntersectionObserver(e => {
    const seen = e.at(-1).isIntersecting; box.classList.toggle('wait', !seen);
    if (seen && !box.dataset.ready) { box.dataset.ready = 1; items.forEach(li => { new Image().src = src(li.querySelector('button')); }); }
  }, { threshold: .55 }).observe(win);
}
})();
