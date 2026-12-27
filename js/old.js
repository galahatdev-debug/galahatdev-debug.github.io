// For browsers from before 2023, such as iPhones that stopped at iOS 15: the few newer units in the style sheets are rewritten.
// Every current browser leaves at the first line.
(() => {
const can = (a, b) => window.CSS && CSS.supports(a, b); if (can('width', '1cqw') && can('height', '1svh') && can('overflow', 'clip')) return;
const fix = t => t.replace(/([\d.]+)svh/g, '$1vh').replace(/(-?[\d.]+)cqw/g, 'calc(var(--cq) * $1)').replace(/overflow:\s*clip/g, 'overflow: hidden');

// one hundredth of the width of each phone in the page, which is what cqw stands for
const phones = document.querySelectorAll('.ph'), size = () => phones.forEach(p => p.style.setProperty('--cq', p.clientWidth / 100 + 'px'));
size(); if (window.ResizeObserver) { const r = new ResizeObserver(size); phones.forEach(p => r.observe(p)); } else addEventListener('resize', size);

document.querySelectorAll('link[rel=stylesheet]').forEach(async link => {
  if (new URL(link.href).origin !== location.origin) return;
  try {
    const css = fix(await (await fetch(link.href)).text()).replace(/url\((["']?)(?!data:|#|https?:|\/)/g, (_, q) => `url(${q}${link.href.replace(/[^/]*$/, '')}`);
    const s = document.createElement('style'); s.media = link.media || 'all'; s.textContent = css; link.replaceWith(s); size();
  } catch { /* the page stays as it is */ }
});
})();
