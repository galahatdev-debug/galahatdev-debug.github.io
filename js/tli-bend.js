// A bent plate the visitor can fold: section, flat width and bending order follow the workshop's radius and K factor.
// Drawn on a plain canvas, seen from the side without perspective. Needs tli-demos.js before it.
(() => {
const $ = id => document.getElementById(id), D = window.TLIDemos, stage = $('bend-stage');
if (!stage || !D) return;
const { el, fmt } = D, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TEXT = {
  en: { leg: n => `Leg ${n}, outside, in mm`, up: 'Up', down: 'Down', go: 'Fold it', stop: 'Pause', back: 'Lay it flat', flat: 'flat', bad: n => `Leg ${n} is too short for this radius and thickness.`,
    say: (w, l, n) => `A steel plate, ${w} by ${l} mm when flat, with ${n} bends.` },
  tr: { leg: n => `${n}. kenar, dıştan, mm`, up: 'Yukarı', down: 'Aşağı', go: 'Katla', stop: 'Durdur', back: 'Düz hâline getir', flat: 'açınım', bad: n => `${n}. kenar bu radyüs ve kalınlık için çok kısa.`,
    say: (w, l, n) => `Çelik sac: düz hâli ${w} × ${l} mm, ${n} büküm.` }
};
const t = () => TEXT[D.lang()];
// legs from left to right, outside to outside; +90 folds up seen from the leg that stays on the table
const SHAPES = {
  angle: { legs: [90, 150], turns: [90], base: 1, long: 320 },
  zed: { legs: [80, 170, 80], turns: [90, -90], base: 1, long: 420 },
  gutter: { legs: [25, 130, 170, 130, 25], turns: [-90, 90, 90, -90], base: 2, long: 520 }
};
const RAD = Math.PI / 180, STEEL = 7.85e-6;
let kind = 'gutter', legs = [...SHAPES.gutter.legs], T = 3, R = 3, K = .4, at = 0, playing = false, yaw = -.62, tilt = .42, seen = false, raf = 0;
const shape = () => SHAPES[kind];
// from the outside in, the left one first
const order = () => shape().turns.map((_, i) => i).sort((a, b) => Math.min(a, shape().turns.length - 1 - a) - Math.min(b, shape().turns.length - 1 - b) || a - b);

/* ---------- the arithmetic of the flat plate ---------- */
function flat() {
  const turns = shape().turns, back = turns.map(d => (R + T) * Math.tan(Math.abs(d) * RAD / 2)), arc = turns.map(d => Math.abs(d) * RAD * (R + K * T));
  const run = legs.map((l, i) => l - (back[i - 1] || 0) - (back[i] || 0)), bad = run.findIndex(v => v < .5);
  let x = 0; const lines = [];
  run.forEach((v, i) => { x += v; if (i < arc.length) { lines.push(x + arc[i] / 2); x += arc[i]; } });
  return { run, arc, lines, width: x, bad };
}

/* ---------- the section at this moment, as points along the middle of the plate ---------- */
function section(f, step) {
  const turns = shape().turns, seq = order(), ease = v => v < .5 ? 2 * v * v : 1 - 2 * (1 - v) * (1 - v), pts = [], base = shape().base;
  const now = turns.map((d, i) => d * RAD * ease(Math.min(1, Math.max(0, step - seq.indexOf(i)))));
  let x = 0, y = 0, a = 0, from;
  const put = (part) => pts.push({ x, y, a, part });
  put(0);
  f.run.forEach((v, i) => {
    if (i === base) from = { x: x + Math.cos(a) * v / 2, y: y + Math.sin(a) * v / 2, a };
    x += Math.cos(a) * v; y += Math.sin(a) * v; put(i);
    if (i < f.arc.length) for (let k = 0, n = 9; k < n; k++) { const s = f.arc[i] / n; a += now[i] / n / 2; x += Math.cos(a) * s; y += Math.sin(a) * s; a += now[i] / n / 2; pts.push({ x, y, a, part: i + .5 }); }
  });
  const c = Math.cos(-from.a), s = Math.sin(-from.a);
  return pts.map(p => { const u = p.x - from.x, v = p.y - from.y; return { x: u * c - v * s, y: u * s + v * c, a: p.a - from.a, part: p.part }; });
}

/* ---------- the picture ---------- */
const pen = stage.getContext('2d');
let W = 0, H = 0, fit = null;
function view(p, z) {                                     // to the screen: right, up
  const X = p.x * Math.cos(yaw) + z * Math.sin(yaw), Z = -p.x * Math.sin(yaw) + z * Math.cos(yaw);
  return [X, p.y * Math.cos(tilt) - Z * Math.sin(tilt)];
}
function bounds(pts, half) {
  const b = [1e9, 1e9, -1e9, -1e9];
  for (const p of pts) for (const z of [-half, half]) { const [u, v] = view(p, z); b[0] = Math.min(b[0], u); b[1] = Math.min(b[1], v); b[2] = Math.max(b[2], u); b[3] = Math.max(b[3], v); }
  return b;
}
function measure() {
  const r = stage.getBoundingClientRect(), dpr = Math.min(2.5, devicePixelRatio || 1); if (!r.width) return;
  W = r.width; H = r.height; if (stage.width !== Math.round(W * dpr) || stage.height !== Math.round(H * dpr)) { stage.width = Math.round(W * dpr); stage.height = Math.round(H * dpr); } pen.setTransform(dpr, 0, 0, dpr, 0, 0);
}
// the eye moves in as the plate folds up; every size is worked out beforehand, so that it does so evenly
function scale(f) {
  const n = shape().turns.length, half = shape().long / 2, all = [];
  for (let i = 0; i <= n * 2; i++) { const b = bounds(section(f, i / 2), half); all.push(Math.min((W - 76) / (b[2] - b[0]), (H - 86) / (b[3] - b[1]))); }
  const first = Math.min(...all.slice(0, 2)), last = Math.min(all.at(-1), first * 1.6);
  return v => { const x = v / n, i = Math.max(0, Math.min(all.length - 2, Math.floor(v * 2))), here = all[i] + (all[i + 1] - all[i]) * (v * 2 - i); return Math.min(here, first + (last - first) * x * x * (3 - 2 * x)); };
}
function draw() {
  if (!W) measure(); if (!W) return;
  const f = flat(); pen.clearRect(0, 0, W, H); if (f.bad >= 0) return;
  const pts = section(f, at), half = shape().long / 2, b = bounds(pts, half), k = (fit ??= scale(f))(at), n = shape().turns.length, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
  const S = (p, z) => { const [u, v] = view(p, z); return [W / 2 + (u - cx) * k, H / 2 - 6 - (v - cy) * k]; };
  // the plate gets its thickness: at least three pixels of it, so that the edge reads at any size
  const th = Math.max(T, 3 / k), side = s => pts.map(p => ({ x: p.x - Math.sin(p.a) * th / 2 * s, y: p.y + Math.cos(p.a) * th / 2 * s, part: p.part }));
  const top = side(1), low = side(-1), ring = [...low, ...top.slice().reverse()], faces = [];
  const dx = -Math.sin(yaw) * Math.cos(tilt), dy = Math.sin(tilt);           // towards the eye, in the plane of the section
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length], ex = q.x - p.x, ey = q.y - p.y, len = Math.hypot(ex, ey); if (len < 1e-6) return;
    const nx = ey / len, ny = -ex / len; if (nx * dx + ny * dy <= 1e-4) return;
    const m = v => v.x * -dy + v.y * dx, d = v => v.x * dx + v.y * dy, a = m(p), c = m(q);
    faces.push({ p, q, nx, ny, lo: Math.min(a, c), hi: Math.max(a, c), deep: w => { const r = Math.abs(c - a) < 1e-9 ? .5 : (w - a) / (c - a); return d(p) + (d(q) - d(p)) * r; }, after: [] });
  });
  // what lies behind is painted first
  for (let i = 0; i < faces.length; i++) for (let j = i + 1; j < faces.length; j++) {
    const A = faces[i], B = faces[j], lo = Math.max(A.lo, B.lo), hi = Math.min(A.hi, B.hi); if (hi - lo < 1e-6) continue;
    const m = (lo + hi) / 2; (A.deep(m) < B.deep(m) ? B : A).after.push(A.deep(m) < B.deep(m) ? A : B);
  }
  const out = [], done = new Set(), go = x => { if (done.has(x)) return; done.add(x); x.after.forEach(go); out.push(x); }; faces.forEach(go);
  // a soft shadow on the bench
  const floor = b[1], sh = pen.createRadialGradient(0, 0, 0, 0, 0, 1); sh.addColorStop(0, 'rgba(13,22,38,.20)'); sh.addColorStop(1, 'rgba(13,22,38,0)');
  pen.save(); pen.translate(W / 2, H / 2 - 6 - (floor - cy) * k + 10); pen.scale((b[2] - b[0]) * k * .56, 26); pen.fillStyle = sh; pen.beginPath(); pen.arc(0, 0, 1, 0, 7); pen.fill(); pen.restore();
  const poly = (list, fill, line) => { pen.beginPath(); list.forEach((q, i) => i ? pen.lineTo(q[0], q[1]) : pen.moveTo(q[0], q[1])); pen.closePath(); pen.fillStyle = fill; pen.fill(); pen.strokeStyle = line || fill; pen.lineWidth = line ? 1 : .8; pen.stroke(); };
  const DARK = [78, 89, 104], LIGHT = [236, 240, 244], grey = v => DARK.map((x, j) => Math.round(x + (LIGHT[j] - x) * Math.min(1, Math.max(0, v))));
  for (const g of out) {
    const lit = .30 + .62 * Math.max(0, g.nx * -.42 + g.ny * .82), A = S(g.p, half), B = S(g.q, half), C = S(g.q, -half), E = S(g.p, -half);
    const sheen = pen.createLinearGradient((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (C[0] + E[0]) / 2, (C[1] + E[1]) / 2);
    [[0, .05], [.38, -.02], [.62, .05], [1, -.09]].forEach(([o, v]) => sheen.addColorStop(o, `rgb(${grey(lit + v)})`));
    poly([A, B, C, E], sheen);
  }
  poly(ring.map(p => S(p, half)), '#2b3340', '#1c2430');
  // the lines where it bends, on the face one can see
  const bent = Math.min(1, at / n), seq = order(), cur = Math.max(0, Math.min(n - 1, Math.floor(at))), upper = i => pts.filter(p => p.part === i + .5)[4];
  pen.font = '600 14px Archivo, sans-serif'; pen.textAlign = 'center'; pen.textBaseline = 'middle';
  shape().turns.forEach((d, i) => {
    const m = upper(i), busy = at > 0 && at < n && seq[cur] === i, face = -Math.sin(m.a) * dx + Math.cos(m.a) * dy > 0 ? 1 : -1;
    const o = { x: m.x - Math.sin(m.a) * th / 2 * face, y: m.y + Math.cos(m.a) * th / 2 * face }, A = S(o, half), B = S(o, -half);
    pen.globalAlpha = busy ? .9 : .9 - .78 * bent; pen.strokeStyle = busy ? '#1d49b8' : '#1c2430'; pen.lineWidth = busy ? 2.4 : 1.4; pen.setLineDash(busy ? [] : [9, 5]); pen.beginPath(); pen.moveTo(...A); pen.lineTo(...B); pen.stroke(); pen.setLineDash([]); pen.globalAlpha = 1;
    // the number stands under the flat plate and moves to the outside of the corner as it folds
    const turned = Math.abs(pts.find(p => p.part === i + 1)?.a - pts.filter(p => p.part === i).at(-1).a) / Math.abs(d * RAD), away = d > 0 ? -1 : 1, O = S({ x: m.x - Math.sin(m.a) * away, y: m.y + Math.cos(m.a) * away }, half), M = S(m, half), len = Math.hypot(O[0] - M[0], O[1] - M[1]) || 1;
    const mix = Math.min(1, turned * 1.15), vx = (O[0] - M[0]) / len * mix, vy = (1 - mix) + (O[1] - M[1]) / len * mix, vl = Math.hypot(vx, vy) || 1, X = M[0] + vx / vl * 24, y = M[1] + vy / vl * 24, no = seq.indexOf(i) + 1; pen.beginPath(); pen.arc(X, y, 12.5, 0, 7); pen.fillStyle = busy ? '#2354c7' : '#fff'; pen.fill(); pen.strokeStyle = busy ? '#2354c7' : '#12161d'; pen.lineWidth = 1.2; pen.stroke(); pen.fillStyle = busy ? '#fff' : '#12161d'; pen.fillText(no, X, y + 1);
  });
  // the width of the flat plate while it is flat, the legs once it is bent
  const show = Math.max(0, 1 - at * 2.5); if (show > .02) {
    const A = S(pts[0], -half), B = S(pts[pts.length - 1], -half), a = Math.atan2(B[1] - A[1], B[0] - A[0]), ox = Math.sin(a) * 26, oy = -Math.cos(a) * 26;
    pen.globalAlpha = show; pen.strokeStyle = '#12161d'; pen.lineWidth = 1; pen.beginPath();
    for (const P of [A, B]) { pen.moveTo(P[0] + ox * .22, P[1] + oy * .22); pen.lineTo(P[0] + ox * 1.25, P[1] + oy * 1.25); } pen.moveTo(A[0] + ox, A[1] + oy); pen.lineTo(B[0] + ox, B[1] + oy); pen.stroke();
    pen.save(); pen.translate((A[0] + B[0]) / 2 + ox, (A[1] + B[1]) / 2 + oy); pen.rotate(a); const w = `${fmt(f.width, 1)} mm`; pen.fillStyle = '#e4e7eb'; pen.fillRect(-pen.measureText(w).width / 2 - 8, -10, pen.measureText(w).width + 16, 20); pen.fillStyle = '#12161d'; pen.fillText(w, 0, 1); pen.restore(); pen.globalAlpha = 1;
  }
  const legsOn = Math.max(0, (at - n + .45) / .45); if (legsOn > .02) {
    pen.globalAlpha = Math.min(1, legsOn); pen.fillStyle = '#12161d'; const mid = S({ x: 0, y: (Math.min(...pts.map(p => p.y)) + Math.max(...pts.map(p => p.y))) / 2 }, half);
    legs.forEach((l, i) => {
      const g = pts.filter(p => p.part === i), first = i ? pts.filter(p => p.part === i - .5).at(-1) : pts[0], last = g.at(-1), A = S(first, half), B = S(last, half), m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      const a = Math.atan2(B[1] - A[1], B[0] - A[0]); let nx = -Math.sin(a), ny = Math.cos(a); if ((m[0] - mid[0]) * nx + (m[1] - mid[1]) * ny < -1) { nx = -nx; ny = -ny; } const off = Math.abs(nx) > .6 ? 24 : 18, short = Math.hypot(B[0] - A[0], B[1] - A[1]);
      // a lip is too small to write beside: its number goes past the free end
      if (short < 34 && (!i || i === legs.length - 1)) { const [E, F] = i ? [A, B] : [B, A]; pen.fillText(fmt(l), F[0] + (F[0] - E[0]) / (short || 1) * 17, F[1] + (F[1] - E[1]) / (short || 1) * 17 - 2); }
      else pen.fillText(fmt(l), m[0] + nx * off, m[1] + ny * off);
    });
    pen.globalAlpha = 1;
  }
}

/* ---------- the figures and the order ---------- */
const rows = $('bend-rows'), slide = $('bend-at'), play = $('bend-play'), err = $('bend-err');
function table() {
  const f = flat(), seq = order(), turns = shape().turns; rows.textContent = '';
  if (f.bad >= 0) return;
  seq.forEach((i, s) => {
    const tr = el('tr'); tr.tabIndex = 0; const go = () => { stop(); run(s, s + 1); };
    tr.append(el('th', '', s + 1), el('td', '', turns[i] > 0 ? t().up : t().down), el('td', '', `${fmt(180 - Math.abs(turns[i]))}°`), el('td', '', fmt(f.lines[i], 1)));
    tr.addEventListener('click', go); tr.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); rows.append(tr);
  });
}
function words() {
  const n = shape().turns.length, cur = Math.min(n - 1, Math.floor(at));
  play.textContent = playing ? t().stop : at >= n - .001 ? t().back : t().go; slide.max = n; slide.value = at;
  [...rows.children].forEach((r, i) => { r.classList.toggle('on', at > 0 && at < n && i === cur); r.classList.toggle('did', i < at - .999); });
}
function figures() {
  const f = flat(); err.textContent = f.bad >= 0 ? t().bad(f.bad + 1) : '';
  if (f.bad < 0) { const w = f.width, l = shape().long; $('bend-w').textContent = `${fmt(w, 1)} mm`; $('bend-kg').textContent = `${fmt(w * 1000 * T * STEEL, 2)} kg`; $('bend-sum').textContent = `${fmt(legs.reduce((a, b) => a + b, 0))} mm`; stage.setAttribute('aria-label', t().say(fmt(w, 1), fmt(l), shape().turns.length)); }
  else for (const i of ['bend-w', 'bend-kg', 'bend-sum']) $(i).textContent = '…';
}
function all() { fit = null; figures(); table(); words(); draw(); }

/* ---------- moving ---------- */
function stop() { playing = false; cancelAnimationFrame(raf); }
function run(from, to) {
  if (still) { at = to; words(); draw(); return; }
  playing = true; const t0 = performance.now(), ms = Math.abs(to - from) * (to > from ? 1150 : 420);
  const frame = now => {
    const v = Math.min(1, Math.max(0, (now - t0) / ms)); at = from + (to - from) * v; if (v >= 1) playing = false; words(); draw(); if (v < 1) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
}
play.addEventListener('click', () => { seen = true; const n = shape().turns.length; if (playing) { stop(); words(); draw(); } else at >= n - .001 ? run(n, 0) : run(at, n); });
slide.addEventListener('input', () => { seen = true; stop(); at = +slide.value; words(); draw(); });
let grab = null;
stage.addEventListener('pointerdown', e => { grab = [e.clientX, e.clientY, yaw, tilt]; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', e => { if (!grab) return; yaw = Math.max(-1.25, Math.min(-.12, grab[2] + (e.clientX - grab[0]) * .006)); if (e.pointerType === 'mouse') tilt = Math.max(.12, Math.min(1.1, grab[3] + (e.clientY - grab[1]) * .005)); draw(); });
for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, () => { grab = null; });

/* ---------- what can be set ---------- */
const box = $('bend-legs');
function fields() {
  box.textContent = '';
  legs.forEach((v, i) => { const l = el('label'), n = el('i', '', i + 1), inp = el('input'); inp.type = 'number'; inp.min = 5; inp.max = 600; inp.value = v; inp.setAttribute('aria-label', t().leg(i + 1)); inp.addEventListener('input', () => { legs[i] = Math.min(900, Math.max(0, +inp.value || 0)); all(); }); l.append(n, inp); box.append(l); });
}
document.querySelectorAll('[data-bend]').forEach(b => b.addEventListener('click', () => {
  seen = true; stop(); kind = b.dataset.bend; legs = [...shape().legs]; document.querySelectorAll('[data-bend]').forEach(x => x.setAttribute('aria-pressed', x === b)); at = 0; fields(); all(); if (still) { at = shape().turns.length; words(); draw(); } else run(0, shape().turns.length);
}));
const num = (id, set) => $(id).addEventListener('input', () => { set(+$(id).value); all(); });
num('bend-t', v => { T = v; $('bend-t-out').textContent = `${fmt(v)} mm`; }); num('bend-r', v => { R = Math.max(0, Math.min(60, v || 0)); }); num('bend-k', v => { K = Math.max(.2, Math.min(.5, v || .4)); });
new ResizeObserver(() => { W = 0; fit = null; draw(); }).observe(stage);
document.fonts?.ready.then(draw);
new IntersectionObserver((e, me) => { if (!e[0].isIntersecting) return; me.disconnect(); if (seen) return; seen = true; still ? (at = shape().turns.length, words(), draw()) : setTimeout(() => { if (!playing && at === 0) run(0, shape().turns.length); }, 500); }, { threshold: .6 }).observe(stage);
addEventListener('beforeprint', () => { stop(); at = shape().turns.length; words(); draw(); });      // on paper it is shown bent
D.redraw.push(() => { $('bend-t-out').textContent = `${fmt(T)} mm`; fields(); all(); });
fields(); all();
})();

// The quotation: the four costs of the sample hall and the labour, seen by the customer or by the company.
(() => {
const $ = id => document.getElementById(id), D = window.TLIDemos, page = $('offer-rows');
if (!page || !D) return;
const { el, fmt } = D, TONS = 45270;
const TEXT = {
  en: { rows: ['Steel plate', 'Profiles', 'Bolts, nuts and washers', 'Paint', 'Fabrication labour'], what: ['4 thicknesses, 4 sheets, 2,367 kg', '9 profiles, 1,404 m, 45,099 kg', '2,280 pcs, 257 kg', '1,168 m²', '45,270 kg'],
    title: ['Quotation', 'Cost report'], cost: 'Cost', profit: 'Profit', sale: 'Selling price', plain: 'Total', off: 'Discount', net: 'Subtotal', vat: 'VAT', sum: 'Grand total', kg: v => `${v} ₺ per kg of steel, excluding VAT`, none: 'Choose at least one section.', inside: 'For internal use', until: d => `Valid until ${d}` },
  tr: { rows: ['Sac levha', 'Profiller', 'Cıvata, somun ve pul', 'Boya', 'İmalat işçiliği'], what: ['4 kalınlık, 4 levha, 2.367 kg', '9 profil, 1.404 m, 45.099 kg', '2.280 ad, 257 kg', '1.168 m²', '45.270 kg'],
    title: ['Fiyat Teklifi', 'Maliyet Raporu'], cost: 'Maliyet', profit: 'Kâr', sale: 'Satış fiyatı', plain: 'Toplam', off: 'İndirim', net: 'Ara toplam', vat: 'KDV', sum: 'Genel toplam', kg: v => `Çeliğin kilosu ${v} ₺, KDV hariç`, none: 'En az bir bölüm seçin.', inside: 'Firma içi kullanım', until: d => `${d} tarihine kadar geçerli` }
};
const COST = [98221.17, 1871676, 14217.52, 127375], on = [true, true, true, true, true];
let ours = false;
const val = (id, max) => Math.max(0, Math.min(max, +$(id).value || 0));
function draw() {
  const t = TEXT[D.lang()], cost = [...COST, val('offer-lab', 999) * TONS], up = 1 + val('offer-up', 200) / 100, off = val('offer-off', 100) / 100, vat = val('offer-vat', 50) / 100;
  const picked = cost.map((c, i) => on[i] ? c : 0), all = picked.reduce((a, b) => a + b, 0), sale = all * up, net = sale * (1 - off), money = v => `${fmt(v, 2)} ₺`;
  $('offer-title').textContent = t.title[+ours]; $('offer-in').textContent = ours ? t.inside : t.until(new Date(Date.now() + 30 * 864e5).toLocaleDateString(D.lang() === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }));
  page.textContent = ''; if (!all) page.append(el('li', 'none', t.none));
  cost.forEach((c, i) => { if (!on[i]) return; const li = el('li'), d = el('div'); d.append(el('b', '', t.rows[i]), el('span', '', t.what[i])); li.append(d, el('i', '', money(ours ? c : c * up))); page.append(li); });
  const sums = $('offer-sums'); sums.textContent = ''; sums.hidden = !all;
  const line = (k, v, cls) => { const d = el('div', cls); d.append(el('dt', '', k), el('dd', '', v)); sums.append(d); };
  if (ours) { line(t.cost, money(all)); line(`${t.profit} ${D.lang() === 'tr' ? '%' + fmt((up - 1) * 100) : fmt((up - 1) * 100) + '%'}`, money(sale - all), 'in'); line(t.sale, money(sale), 'in'); }
  if (off) { if (!ours) line(t.plain, money(sale)); line(`${t.off} ${D.lang() === 'tr' ? '%' + fmt(off * 100, off * 100 % 1 ? 1 : 0) : fmt(off * 100, off * 100 % 1 ? 1 : 0) + '%'}`, `−${money(sale - net)}`); }
  line(t.net, money(net)); line(`${t.vat} ${D.lang() === 'tr' ? '%' + fmt(vat * 100) : fmt(vat * 100) + '%'}`, money(net * vat)); line(t.sum, money(net * (1 + vat)), 'big');
  $('offer-kg').textContent = ours ? t.kg(fmt(net / TONS, 2)) : ''; $('offer-sign').hidden = ours; document.querySelector('.offer-page').classList.toggle('ours', ours);
  document.querySelectorAll('[data-offer] b').forEach((b, i) => { b.textContent = t.rows[i]; });
  for (const [id, u] of [['offer-up', '%'], ['offer-off', '%']]) $(id + '-out').textContent = D.lang() === 'tr' ? u + fmt(+$(id).value, +$(id).value % 1 ? 1 : 0) : fmt(+$(id).value, +$(id).value % 1 ? 1 : 0) + u;
}
document.querySelectorAll('[data-offer] input').forEach((c, i) => c.addEventListener('change', () => { on[i] = c.checked; draw(); }));
for (const i of ['offer-up', 'offer-off', 'offer-vat', 'offer-lab']) $(i).addEventListener('input', draw);
document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => { ours = b.dataset.copy === 'cost'; document.querySelectorAll('[data-copy]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }));
D.redraw.push(draw); draw();
})();
