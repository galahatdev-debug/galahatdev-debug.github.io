// Plates laid out on steel sheets, for real: five methods from the families the program uses (shelf, skyline, guillotine, MaxRects).
// The visitor changes the plates, the sheet, the gap and the margin. Needs tli-demos.js before it.
(() => {
const $ = id => document.getElementById(id), D = window.TLIDemos, floor = $('ne-floor');
if (!floor || !D) return;
const { el, fmt } = D, still = matchMedia('(prefers-reduced-motion: reduce)').matches, KEEP = 300, MOST = 8, SHOWN = 6, LIMIT = 500, STEEL = 7.85e-6;
const COLOUR = ['#2354c7', '#8a4b63', '#a85a2a', '#5d54b0', '#8a6a1f', '#2f6f7a', '#4a5a70', '#7d4a94'];
const TEXT = {
  en: { pcs: 'pcs', w: n => `Plate ${n}, length in mm`, h: n => `Plate ${n}, width in mm`, n: n => `Plate ${n}, quantity`, off: n => `Remove plate ${n}`, sheet: (n, p) => `Sheet ${n}, ${p} full`, pct: v => `${fmt(v, 1)}%`,
    pick: 'Pick a plate to see every one of that size.', picked: (s, n, on, rest, turned) => `${s} mm: ${n} plates, ${on.map(([i, m]) => `${m} on sheet ${i}`).join(', ')}${rest ? `, ${rest} on the others` : ''}${turned ? `; ${turned} turned` : ''}.`,
    big: s => `Too big for this sheet: ${s}.`, more: n => ` And ${n} more sheets like these.`, none: 'Add a plate to begin.', say: (n, m, w) => `${m} plates on ${n} sheets, ${w} waste.` },
  tr: { pcs: 'adet', w: n => `${n}. plaka, boy, mm`, h: n => `${n}. plaka, en, mm`, n: n => `${n}. plaka, adet`, off: n => `${n}. plakayı çıkar`, sheet: (n, p) => `${n}. levha, ${p} dolu`, pct: v => `%${fmt(v, 1)}`,
    pick: 'Bir plaka seçin, aynı ölçüdekilerin hepsi belirginleşsin.', picked: (s, n, on, rest, turned) => `${s} mm: ${n} plaka, ${on.map(([i, m]) => `${i}. levhada ${m}`).join(', ')}${rest ? `, ötekilerde ${rest}` : ''}${turned ? `; ${turned} tanesi döndürülmüş` : ''}.`,
    big: s => `Bu levhaya sığmıyor: ${s}.`, more: n => ` Bunlara ek ${n} levha daha var.`, none: 'Başlamak için bir plaka ekleyin.', say: (n, m, w) => `${m} plaka ${n} levhada, fire ${w}.` }
};
const t = () => TEXT[D.lang()];

/* ---------- the five methods: each opens a sheet and answers where the next plate goes ---------- */
const ways = (w, h, turn) => turn && w !== h ? [[w, h], [h, w]] : [[w, h]];
const less = (a, b) => { for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 1e-6) return a[i] < b[i]; return false; };

function shelf(W, H) {                                     // columns across the sheet, the widest plates first
  const cols = []; let end = 0;
  return (w, h, turn) => {
    const c = ways(w, h, turn).filter(a => a[1] <= H).sort((a, b) => b[1] - a[1]);
    for (const k of cols) for (const [a, b] of c) if (a <= k.w && k.y + b <= H) { const r = { x: k.x, y: k.y, w: a, h: b }; k.y += b; return r; }
    for (const [a, b] of c) if (end + a <= W) { cols.push({ x: end, w: a, y: b }); end += a; return { x: end - a, y: 0, w: a, h: b }; }
    return null;
  };
}
function skyline(W, H) {                                   // the front line of the steel already placed; each plate goes as far left as it can
  let line = [{ y: 0, h: H, x: 0 }];
  return (w, h, turn) => {
    let best = null;
    for (const [a, b] of ways(w, h, turn)) for (let i = 0; i < line.length && line[i].y + b <= H; i++) {
      let x = 0, lost = 0; const y = line[i].y, over = line.filter(s => s.y < y + b && s.y + s.h > y);
      for (const s of over) x = Math.max(x, s.x);
      for (const s of over) lost += (x - s.x) * (Math.min(y + b, s.y + s.h) - Math.max(y, s.y));
      if (x + a <= W && (!best || less([x + a, lost], best.score))) best = { x, y, w: a, h: b, score: [x + a, lost] };
    }
    if (!best) return null;
    const { x, y, w: a, h: b } = best, next = [];
    for (const s of line) { if (s.y < y) next.push({ y: s.y, h: Math.min(s.h, y - s.y), x: s.x }); if (s.y + s.h > y + b) { const from = Math.max(s.y, y + b); next.push({ y: from, h: s.y + s.h - from, x: s.x }); } }
    next.push({ y, h: b, x: x + a }); next.sort((p, q) => p.y - q.y);
    line = next.reduce((l, s) => { const p = l.at(-1); if (p && p.x === s.x) p.h += s.h; else l.push(s); return l; }, []);
    return { x, y, w: a, h: b };
  };
}
function guillotine(W, H) {                                // every cut runs from edge to edge, as on a shear
  const free = [{ x: 0, y: 0, w: W, h: H }];
  return (w, h, turn) => {
    let best = null;
    free.forEach((f, i) => { for (const [a, b] of ways(w, h, turn)) if (a <= f.w && b <= f.h) { const score = [f.w * f.h - a * b, Math.min(f.w - a, f.h - b)]; if (!best || less(score, best.score)) best = { i, a, b, score }; } });
    if (!best) return null;
    const f = free[best.i], { a, b } = best, over = f.w > f.h; free.splice(best.i, 1);
    const right = { x: f.x + a, y: f.y, w: f.w - a, h: over ? f.h : b }, up = { x: f.x, y: f.y + b, w: over ? a : f.w, h: f.h - b };
    for (const r of [right, up]) if (r.w > 0 && r.h > 0) free.push(r);
    return { x: f.x, y: f.y, w: a, h: b };
  };
}
const maxrects = rate => (W, H) => {                       // all the largest empty rectangles are kept, also where they overlap
  let free = [{ x: 0, y: 0, w: W, h: H }];
  return (w, h, turn) => {
    let best = null;
    for (const f of free) for (const [a, b] of ways(w, h, turn)) if (a <= f.w && b <= f.h) { const score = rate(f, a, b); if (!best || less(score, best.score)) best = { x: f.x, y: f.y, w: a, h: b, score }; }
    if (!best) return null;
    const p = best, next = [];
    for (const f of free) {
      if (p.x >= f.x + f.w || p.x + p.w <= f.x || p.y >= f.y + f.h || p.y + p.h <= f.y) { next.push(f); continue; }
      if (p.x > f.x) next.push({ ...f, w: p.x - f.x });
      if (p.x + p.w < f.x + f.w) next.push({ ...f, x: p.x + p.w, w: f.x + f.w - p.x - p.w });
      if (p.y > f.y) next.push({ ...f, h: p.y - f.y });
      if (p.y + p.h < f.y + f.h) next.push({ ...f, y: p.y + p.h, h: f.y + f.h - p.y - p.h });
    }
    free = next.filter((a, i) => !next.some((b, k) => k !== i && a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h && (k < i || a.w !== b.w || a.h !== b.h)));
    return { x: p.x, y: p.y, w: p.w, h: p.h };
  };
};
const area = (a, b) => b.w * b.h - a.w * a.h, side = (a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || area(a, b);
const METHODS = [
  ['n-shelf', shelf, (a, b) => Math.min(b.w, b.h) - Math.min(a.w, a.h) || side(a, b)], ['n-sky', skyline, side], ['n-guil', guillotine, area],
  ['n-bl', maxrects((f, a) => [f.x + a, f.y]), side], ['n-bssf', maxrects((f, a, b) => [Math.min(f.w - a, f.h - b), Math.max(f.w - a, f.h - b)]), area]
];

/* ---------- one job through one method ---------- */
function lay(job, [, open, sort]) {
  const { L, W, gap, edge, turn } = job, put = [], sheets = [];
  for (const p of [...job.plates].sort((a, b) => sort(a, b) || a.id - b.id)) {
    let r = null, i = 0;
    for (; i < put.length && !r; i++) r = put[i](p.w + gap, p.h + gap, turn);
    if (!r) { put.push(open(L - 2 * edge + gap, W - 2 * edge + gap)); sheets.push([]); i = put.length; r = put[i - 1](p.w + gap, p.h + gap, turn); }
    sheets[i - 1].push({ p, x: r.x + edge, y: r.y + edge, w: r.w - gap, h: r.h - gap });
  }
  let kept = 0, largest = null;
  const out = sheets.map(on => {
    const x = Math.max(...on.map(q => q.x + q.w)) + gap, y = Math.max(...on.map(q => q.y + q.h)) + gap, keep = [];
    if (L - x >= KEEP) keep.push({ x, y: 0, w: L - x, h: W });
    if (W - y >= KEEP && x >= KEEP) keep.push({ x: 0, y, w: Math.min(x, L), h: W - y });
    for (const k of keep) { kept += k.w * k.h; if (!largest || k.w * k.h > largest.w * largest.h) largest = k; }
    return { on, keep, full: on.reduce((s, q) => s + q.w * q.h, 0) / (L * W) * 100 };
  });
  const all = out.length * L * W, used = job.plates.reduce((s, p) => s + p.w * p.h, 0);
  return { sheets: out, kept, largest, waste: all ? (all - used - kept) / all * 100 : 0, rank: [all - kept, out.length, -(largest ? largest.w * largest.h : 0)] };
}

/* ---------- the form ---------- */
const list = $('ne-list'), msg = $('ne-msg'), note = $('ne-more'), rows = METHODS.map(m => $(m[0])), sheetBtns = [...document.querySelectorAll('[data-sheet]')], gapIn = $('ne-gap'), edgeIn = $('ne-edge'), turnIn = $('ne-turn'), thick = $('ne-t');
let lines = [[480, 320, 20], [620, 250, 16], [900, 400, 10], [180, 180, 30], [300, 150, 24]], size = [6000, 1500], job = null, plans = [], shown = 0, seen = false, chips = new Map(), wait = 0, timer = 0;
const num = (i, lo, hi, or) => Math.max(lo, Math.min(hi, i.value === '' ? or : Math.round(+i.value) || 0));

function read() {
  const plates = [], out = [], [L, W] = size, gap = num(gapIn, 0, 50, 0), edge = num(edgeIn, 0, 100, 0), turn = turnIn.checked, a = L - 2 * edge, b = W - 2 * edge; let id = 0;
  lines.forEach(([w, h, n], k) => {
    if (!(w > 0 && h > 0 && n > 0)) return;
    if (!((w <= a && h <= b) || (turn && h <= a && w <= b))) { out.push(`${fmt(w)} × ${fmt(h)}`); return; }
    for (let i = 0; i < n && id < LIMIT; i++) plates.push({ id: id++, w, h, k });
  });
  return { plates, out, L, W, gap, edge, turn, T: +thick.value };
}
function work(first) {
  job = read(); plans = job.plates.length ? METHODS.map(m => lay(job, m)) : [];
  let best = 0; plans.forEach((p, i) => { if (less(p.rank, plans[best].rank)) best = i; });
  rows.forEach((b, i) => { b.disabled = !plans.length; b.classList.toggle('best', plans.length > 0 && i === best); });
  clearTimeout(timer); shown = best;
  if (first && !still && plans.length) { shown = best ? 0 : 1; timer = setTimeout(() => { shown = best; draw(); }, 1500); }   // the first time one method after the other, so the difference is seen
  draw();
}
function say() {
  const p = plans[shown], s = t();
  $('ne-n').textContent = p ? p.sheets.length : 0; $('ne-w').textContent = s.pct(p ? p.waste : 0); $('ne-k').textContent = `${fmt(p ? p.kept / 1e6 : 0, 1)} m²`;
  $('ne-kg').textContent = `${fmt(job ? job.plates.reduce((v, q) => v + q.w * q.h, 0) * job.T * STEEL : 0)} kg`;
  msg.textContent = job?.out.length ? s.big(job.out.join(', ')) : job && !plans.length ? s.none : ''; note.textContent = p && p.sheets.length > SHOWN ? s.more(p.sheets.length - SHOWN) : '';
  rows.forEach((b, i) => { const q = plans[i], c = [...b.children]; b.setAttribute('aria-pressed', !!q && i === shown); c[1].textContent = q ? q.sheets.length : ''; c[2].textContent = q ? s.pct(q.waste) : ''; c[4].textContent = q?.largest ? `${fmt(q.largest.w)} × ${fmt(q.largest.h)}` : ''; });
  floor.setAttribute('aria-label', p ? s.say(p.sheets.length, job.plates.length, s.pct(p.waste)) : s.none);
}

/* ---------- the picture: the plates slide to their new places ---------- */
function draw(quick) {
  say(); const S = floor.clientWidth, p = plans[shown]; floor.querySelectorAll('.ne-sheet').forEach(e => e.remove());
  if (!p || !S) { chips.forEach(c => c.remove()); chips = new Map(); floor.style.height = '0px'; light(); return; }
  const n = Math.min(p.sheets.length, SHOWN), { L, W } = job, NAME = 26, room = Math.max(230, Math.min(470, innerHeight * .47)); let fit = null;
  for (let cols = 1; cols <= (S < 560 ? L > 3000 ? 1 : 2 : 3) && cols <= n; cols++) { const down = Math.ceil(n / cols), k = Math.min((S - 18 * (cols - 1)) / cols / L, Math.max((room / down - NAME - 12) / W, 56 / W)); if (!fit || k > fit.k * 1.02) fit = { cols, down, k }; }
  const { cols, down, k } = fit, old = chips; chips = new Map(); let turn = 0; floor.style.height = down * (W * k + NAME) + (down - 1) * 12 + 'px';
  p.sheets.slice(0, n).forEach((s, i) => {
    const X = (i % cols) * (L * k + 18), Y = Math.floor(i / cols) * (W * k + NAME + 12), e = el('div', 'ne-sheet'), body = el('div');
    e.style.transform = `translate(${X}px, ${Y}px)`; body.style.cssText = `width:${L * k}px;height:${W * k}px`; e.append(el('p', '', t().sheet(i + 1, t().pct(s.full))), body); floor.prepend(e);
    for (const q of s.keep) { const g = el('span', 'ne-keep', q.w * k > 104 && q.h * k > 18 ? `${fmt(q.w)} × ${fmt(q.h)}` : ''); g.style.cssText = `left:${q.x * k}px;top:${(W - q.y - q.h) * k}px;width:${q.w * k}px;height:${q.h * k}px`; body.append(g); }
    for (const q of s.on) {
      let c = old.get(q.p.id); old.delete(q.p.id);
      if (!c) { c = el('div', 'piece'); c.append(el('span')); c.style.transform = `translate(${X + q.x * k}px, ${floor.offsetHeight + 20}px)`; floor.append(c); if (!quick && !still) c.offsetWidth; }
      const w = q.w * k, h = q.h * k; c.style.width = Math.max(1, w - 1) + 'px'; c.style.height = Math.max(1, h - 1) + 'px'; c.style.background = COLOUR[q.p.k % COLOUR.length]; c.dataset.k = q.p.k;
      c.style.transitionDelay = quick || still ? '0s' : Math.min(.7, turn++ * .008) + 's'; c.style.transform = `translate(${X + q.x * k}px, ${Y + NAME + (W - q.y - q.h) * k}px)`;
      const flat = w > 72 && h > 17, tall = !flat && h > 72 && w > 17; c.classList.toggle('tall', tall); c.firstChild.textContent = flat || tall ? `${fmt(q.p.w)} × ${fmt(q.p.h)}` : ''; chips.set(q.p.id, c);
    }
  });
  old.forEach(c => c.remove()); floor.classList.toggle('atonce', !!quick || still); light();
}

/* ---------- one size at a time: the plate that is picked, all like it, and its line in the list ---------- */
let pin = -1, near = -1;
function light() {
  const k = near >= 0 ? near : pin, p = plans[shown], here = []; let n = 0, turned = 0, one = null;
  if (p && k >= 0) p.sheets.forEach((s, i) => { const m = s.on.filter(q => q.p.k === k); if (!m.length) return; one = m[0].p; n += m.length; turned += m.filter(q => Math.abs(q.w - q.p.w) > 1e-6).length; here.push([i + 1, m.length]); });
  floor.classList.toggle('pick', !!one); floor.querySelectorAll('.piece').forEach(c => c.classList.toggle('on', !!one && +c.dataset.k === k));
  [...list.children].forEach((li, i) => li.classList.toggle('on', !!one && i === k));
  $('ne-pick').textContent = one ? t().picked(`${fmt(one.w)} × ${fmt(one.h)}`, n, here.slice(0, 3), here.slice(3).reduce((a, b) => a + b[1], 0), turned) : p && p.sheets.length ? t().pick : '';
}
const at = e => { const c = e.target.closest('.piece'); return c ? +c.dataset.k : -1; };
floor.addEventListener('click', e => { const k = at(e); pin = k === pin ? -1 : k; near = -1; light(); });
floor.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && at(e) !== near) { near = at(e); light(); } });
floor.addEventListener('pointerleave', () => { near = -1; light(); });
list.addEventListener('focusin', e => { const i = [...list.children].indexOf(e.target.closest('li')); if (e.target.matches('input') && i !== near) { near = i; light(); } });
list.addEventListener('focusout', () => { near = -1; light(); });

function build() {
  list.textContent = '';
  lines.forEach((l, i) => {
    const li = el('li'), field = (j, max, label) => { const f = el('input'); f.type = 'number'; f.min = j < 2 ? 20 : 0; f.max = max; f.inputMode = 'numeric'; f.value = l[j]; f.setAttribute('aria-label', label); f.addEventListener('input', () => { l[j] = Math.max(0, Math.min(max, Math.round(+f.value) || 0)); soon(); }); return f; };
    const x = el('button', 'x', '×'); x.type = 'button'; x.setAttribute('aria-label', t().off(i + 1)); x.addEventListener('click', () => { lines.splice(i, 1); pin = near = -1; build(); work(); (list.querySelectorAll('.x')[Math.min(i, lines.length - 1)] || $('ne-add')).focus(); });
    li.append(field(0, 12000, t().w(i + 1)), el('span', '', '×'), field(1, 3000, t().h(i + 1)), field(2, 200, t().n(i + 1)), el('span', '', t().pcs), x); list.append(li);
  });
  $('ne-add').hidden = lines.length >= MOST;
}
const soon = () => { clearTimeout(wait); wait = setTimeout(() => { seen = true; work(); }, 160); };
$('ne-add').addEventListener('click', () => { lines.push([400, 200, 8]); build(); work(); list.lastChild.querySelector('input').select(); });
sheetBtns.forEach(b => b.addEventListener('click', () => { size = b.dataset.sheet.split('x').map(Number); sheetBtns.forEach(q => q.setAttribute('aria-pressed', q === b)); seen = true; work(); }));
[gapIn, edgeIn, turnIn, thick].forEach(i => i.addEventListener('input', soon));
rows.forEach((b, i) => b.addEventListener('click', () => { clearTimeout(timer); shown = i; draw(); }));

build(); work(); D.redraw.push(() => { build(); draw(true); });   // laid out from the start, so the page keeps its height when somebody jumps over it
new IntersectionObserver((e, me) => { if (e.some(x => x.isIntersecting)) { me.disconnect(); if (!seen) { seen = true; chips.forEach(c => c.remove()); chips = new Map(); work(true); } } }, { rootMargin: '0px 0px -30% 0px' }).observe(floor.parentElement);
let last = 0; new ResizeObserver(() => { if (floor.clientWidth !== last) { last = floor.clientWidth; draw(true); } }).observe(floor);
addEventListener('beforeprint', () => { if (!seen) { seen = true; work(); } draw(true); });
})();
