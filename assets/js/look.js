// Program pictures open in the page itself, in the whole window: arrows or a sideways stroke for the next one,
// a click or a tap goes close up at that very spot. Ctrl or the middle button still opens the picture in a tab of its own.
(() => {
const LINK = 'a[href$=".webp"]'; if (!document.querySelector(LINK + ', .in-win') || !window.HTMLDialogElement) return;
const W = { close: ['Close', 'Kapat'], next: ['Next picture', 'Sonraki resim'], back: ['Previous picture', 'Önceki resim'], zoom: ['Closer', 'Yakınlaştır'], fit: ['Whole picture', 'Resmin tamamı'] };
const t = k => W[k][+(document.documentElement.lang === 'tr')];
const ICON = { back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', zoom: 'M4 10.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0M15.3 15.3L20 20M10.5 7.8v5.4M7.8 10.5h5.4', close: 'M6 6l12 12M18 6L6 18' };
let box, stage, img, say, count, all = [], at = 0;

// every picture the visitor could open right now, in the order of the page; the five of the home page stand behind one window
const list = () => [...document.querySelectorAll(LINK)].filter(a => a.offsetWidth).flatMap(a => a.matches('.in-win')
  ? [...document.querySelectorAll('.inside li')].map(li => { const b = li.querySelector('button'), src = new URL(b.dataset.pic, location.href).href; return { a, src: a.href.includes('/tr/') ? src.replace(/([^/]+)$/, 'tr/$1') : src, text: b.textContent + '. ' + li.querySelector('p').firstChild.data.trim() }; })
  : [{ a, src: a.href, text: (a.closest('figure')?.querySelector('figcaption')?.textContent || a.querySelector('img')?.alt || '').trim() }]);

function near(on, x, y) {
  const r = img.getBoundingClientRect(), s = stage.getBoundingClientRect(), fx = (x - r.left) / r.width, fy = (y - r.top) / r.height, w = r.width;
  box.classList.toggle('near', on); img.style.width = on ? Math.max(w * 1.45, Math.min(img.naturalWidth, w * 3)) + 'px' : '';
  if (on) { stage.scrollLeft = fx * img.offsetWidth - (x - s.left); stage.scrollTop = fy * img.offsetHeight - (y - s.top); }
  const b = box.querySelector('[data-do=zoom]'); b.setAttribute('aria-label', t(on ? 'fit' : 'zoom')); b.title = t(on ? 'fit' : 'zoom'); b.setAttribute('aria-pressed', on);
}
const isNear = () => box.classList.contains('near');
const middle = () => { const r = stage.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
function show(i) {
  at = (i + all.length) % all.length; const p = all[at]; if (isNear()) near(false);
  img.src = p.src; img.alt = p.text; say.textContent = p.text; count.textContent = `${at + 1} / ${all.length}`; stage.scrollTo(0, 0);
  new Image().src = all[(at + 1) % all.length].src;
}
function build() {
  box = document.createElement('dialog'); box.className = 'pic-view';
  box.innerHTML = `<div class="pv-bar"><p></p><b></b>${['back', 'next', 'zoom', 'close'].map(k => `<button type="button" data-do="${k}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${ICON[k]}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join('')}</div><div class="pv-stage" tabindex="0"><img alt="" draggable="false"></div>`;
  document.body.append(box); stage = box.querySelector('.pv-stage'); img = stage.firstChild; say = box.querySelector('p'); count = box.querySelector('b');
  box.addEventListener('click', e => {
    const k = e.target.closest('[data-do]')?.dataset.do; if (!k) return;
    if (k === 'close') box.close(); else if (k === 'zoom') near(!isNear(), ...middle()); else show(at + (k === 'next' ? 1 : -1));
  });
  box.addEventListener('keydown', e => { if (isNear()) return; if (e.key === 'ArrowRight') show(at + 1); else if (e.key === 'ArrowLeft') show(at - 1); });

  // the mouse: a click goes close up or back, holding it pushes the picture around
  let from = null, moved = false;
  stage.addEventListener('pointerdown', e => { moved = false; from = e.pointerType === 'mouse' && e.button === 0 && isNear() ? [e.clientX, e.clientY, stage.scrollLeft, stage.scrollTop] : null; if (from) stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', e => { if (!from) return; const x = e.clientX - from[0], y = e.clientY - from[1]; if (Math.hypot(x, y) > 5) moved = true; stage.scrollLeft = from[2] - x; stage.scrollTop = from[3] - y; });
  for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, () => { from = null; });
  stage.addEventListener('click', e => { if (moved) { moved = false; return; } const r = img.getBoundingClientRect(), on = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; if (on || isNear()) near(!isNear(), e.clientX, e.clientY); else box.close(); });
  stage.addEventListener('wheel', e => { if (!isNear()) e.preventDefault(); }, { passive: false });   // the page behind stays where it is

  // the finger: sideways for the next picture
  let one = null;
  stage.addEventListener('touchstart', e => { one = e.touches.length === 1 && !isNear() ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  stage.addEventListener('touchmove', e => { if (one && e.touches.length === 1 && (window.visualViewport?.scale || 1) < 1.05) e.preventDefault(); }, { passive: false });
  stage.addEventListener('touchend', e => { if (!one || e.touches.length) return; const x = e.changedTouches[0].clientX - one[0], y = e.changedTouches[0].clientY - one[1]; one = null; if (Math.abs(x) > 45 && Math.abs(x) > 1.6 * Math.abs(y)) show(at + (x < 0 ? 1 : -1)); });
}
document.addEventListener('click', e => {
  const a = e.target.closest?.(LINK); if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault(); if (!box) build(); all = list();
  for (const b of box.querySelectorAll('button')) { b.setAttribute('aria-label', t(b.dataset.do)); b.title = t(b.dataset.do); }
  const many = all.length > 1; box.querySelectorAll('[data-do=back], [data-do=next]').forEach(b => { b.hidden = !many; });
  box.showModal(); show(Math.max(0, all.findIndex(p => p.a === a && p.src === a.href))); stage.focus({ preventScroll: true });
});
})();
