// The header goes away with the page and slides back in as soon as the visitor scrolls up.
(() => {
const top = document.querySelector('.top'); if (!top) return;
let last = scrollY, up = 0, on = false;
const show = v => { if (v === on) return; on = v; top.classList.toggle('float', v); };
addEventListener('scroll', () => {
  const y = scrollY, d = y - last; last = y; up = d < 0 ? up - d : 0;
  if (y < 140) show(false); else if (d > 0) show(false); else if (up > 24) show(true);
}, { passive: true });
top.addEventListener('focusin', () => { if (scrollY > 140) show(true); });
})();
