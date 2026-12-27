// A row of screens: scrolls by touch on its own; a mouse can drag it, and the two arrows push it along.
document.querySelectorAll('.film').forEach(film => {
  const reel = film.querySelector('.reel'), [back, on] = film.querySelectorAll('.push button');
  const step = d => { const f = reel.children[1].offsetLeft - reel.children[0].offsetLeft; reel.scrollBy({ left: d * f * Math.max(1, Math.floor(innerWidth / f / 2)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const ends = () => { back.disabled = reel.scrollLeft < 4; on.disabled = reel.scrollLeft > reel.scrollWidth - reel.clientWidth - 4; film.classList.toggle('fits', back.disabled && on.disabled); };
  back.addEventListener('click', () => step(-1)); on.addEventListener('click', () => step(1));
  reel.addEventListener('scroll', ends, { passive: true }); new ResizeObserver(ends).observe(reel); ends();
  let x = null, from = 0, v = 0, last = 0;
  reel.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; x = last = e.clientX; from = reel.scrollLeft; v = 0; reel.classList.add('held'); reel.setPointerCapture(e.pointerId); });
  reel.addEventListener('pointermove', e => { if (x === null) return; reel.scrollLeft = from - (e.clientX - x); v = v * .7 + (e.clientX - last) * .3; last = e.clientX; });
  const drop = () => {
    if (x === null) return; x = null;
    (function glide() { v *= .94; reel.scrollLeft -= v; if (Math.abs(v) > .6 && x === null) requestAnimationFrame(glide); else if (x === null) reel.classList.remove('held'); })();
  };
  reel.addEventListener('pointerup', drop); reel.addEventListener('pointercancel', drop);
});
