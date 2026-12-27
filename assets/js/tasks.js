// The sixteen tasks of My Alarm as small moving drawings. Each <svg data-draw="name"> in the page is filled here.
// A drawing is a function that builds its shapes once and returns tick(t), t in seconds. Only drawings on screen move.
(() => {
const T = window.T || (t => t);
const NS = 'http://www.w3.org/2000/svg', TAU = Math.PI * 2, RAD = Math.PI / 180;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const set = (e, a) => { for (const k in a) e.setAttribute(k, a[k]); return e; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const span = (t, a, b) => ease((t - a) / (b - a));                 // 0 before a, 1 after b
const mix = (a, b, k) => a + (b - a) * k;

function tools(svg) {
  const add = (tag, a = {}, up = svg) => up.appendChild(set(document.createElementNS(NS, tag), a));
  const text = (s, x, y, size, a = {}, up = svg) => { const e = add('text', { x, y, 'font-size': size, 'text-anchor': 'middle', class: 'word', ...a }, up); e.textContent = s; return e; };
  const g = (a = {}, up = svg) => add('g', a, up);
  // a green light would be a new colour here: "done" is a blue disc with a tick
  const tick = (x, y, r = 9) => { const o = g({ transform: `translate(${x} ${y})` }), i = g({}, o); add('circle', { r, class: 'full' }, i); add('path', { d: `M${-r * .42} ${r * .04}l${r * .3} ${r * .32} ${r * .56} ${-r * .66}`, class: 'tick' }, i); return k => { i.setAttribute('transform', `scale(${k})`); i.setAttribute('opacity', k > .02 ? 1 : 0); }; };
  const corners = (x, y, w, h, l = 9, a = {}) => add('path', { d: `M${x} ${y + l}V${y}h${l}M${x + w - l} ${y}h${l}v${l}M${x + w} ${y + h - l}v${l}h${-l}M${x + l} ${y + h}h${-l}v${-l}`, class: 'accent', ...a });
  return { svg, add, text, g, tick, corners };
}

/* ---------- a body made of bones, the way the camera sees it ---------- */
function body({ add, text, g }, links, floor = 92) {
  add('path', { d: `M14 ${floor}H146`, class: 'faint' });
  const far = links.far ? links.far.map(() => add('path', { class: 'far' })) : [];
  const bones = links.near.map(() => add('path', { class: 'bone' }));
  const arc = add('path', { class: 'accent thin' }), head = add('circle', { r: 7, class: 'bone' }), dots = links.dots.map(() => add('circle', { r: 2.7, class: 'full' }));
  const count = text('', 140, 26, 21, { 'text-anchor': 'end' });
  const line = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('');
  return (J, n, at) => {
    links.near.forEach((l, i) => bones[i].setAttribute('d', line(l.map(k => J[k]))));
    if (links.far) links.far.forEach((l, i) => far[i].setAttribute('d', line(l.map(k => J[k]))));
    set(head, { cx: J.head[0], cy: J.head[1] });
    links.dots.forEach((k, i) => set(dots[i], { cx: J[k][0], cy: J[k][1] }));
    if (at) {                                                       // the angle the app measures
      const [p, a, b] = at.map(k => J[k]), u = Math.atan2(a[1] - p[1], a[0] - p[0]), v = Math.atan2(b[1] - p[1], b[0] - p[0]), r = 11;
      let d = v - u; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      arc.setAttribute('d', `M${p[0] + r * Math.cos(u)} ${p[1] + r * Math.sin(u)}A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p[0] + r * Math.cos(v)} ${p[1] + r * Math.sin(v)}`);
    }
    if (n != null) count.textContent = n;
  };
}
const go = (p, len, deg) => [p[0] + len * Math.sin(deg * RAD), p[1] - len * Math.cos(deg * RAD)];     // 0 degrees is up, 90 to the right
function joint(a, b, l1, l2, side) {                                                                     // where a two-bone limb bends
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - .01), m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m));
  return [a[0] + dx / d * m - side * dy / d * h, a[1] + dy / d * m + side * dx / d * h];
}
const reps = (t, every, total) => 1 + Math.floor(t / every) % total;

const DRAW = {
  find(k) {
    const { add, g, corners, tick } = k, ink = { class: 'ink' };
    const kinds = [o => { add('path', { d: 'M-15 20h30l-4-34h-22zM-9-14q9-9 18 0M0-19v-4M-13-8l-10-4 5 13M13-9h7q5 0 5 5v12q0 5-5 5h-4', ...ink }, o); },
      o => { add('path', { d: 'M-17-14h28v26q0 8-8 8h-12q-8 0-8-8zM11-7h5q6 0 6 7t-6 7h-5M-9-26q4 4 0 8M0-26q4 4 0 8', ...ink }, o); },
      o => { add('path', { d: 'M-20-20h24v40h-24zM4-14l14-4 8 36-14 4zM-14-12h12M-14-6h8', ...ink }, o); }];
    const objects = kinds.map(f => { const o = g(); f(o); return o; }), frame = corners(46, 18, 68, 68, 12), scan = add('path', { d: 'M52 0H108', class: 'accent' }), ok = tick(114, 86, 10);
    return t => {
      const i = Math.floor(t / 3) % 3, s = t % 3;
      objects.forEach((o, n) => { const x = n === i ? mix(150, 80, span(s, 0, .5)) + (s > 2.6 ? -90 * span(s, 2.6, 3) : 0) : 300; set(o, { transform: `translate(${x} 54)`, opacity: n === i ? Math.min(span(s, .05, .4), 1 - span(s, 2.65, 2.95)) : 0 }); });
      const w = s > .6 && s < 1.7 ? (1 - Math.cos((s - .6) / 1.1 * TAU)) / 2 : 0;
      set(scan, { transform: `translate(0 ${26 + 52 * w})`, opacity: s > .6 && s < 1.7 ? 1 : 0 });
      frame.setAttribute('transform', `translate(80 52) scale(${1 - .07 * (span(s, 1.6, 1.75) - span(s, 1.8, 2.05))}) translate(-80 -52)`);
      ok(span(s, 1.7, 1.9) * (1 - span(s, 2.6, 2.75)));
    };
  },
  pushups(k) {
    const pose = body(k, { near: [['ankle', 'hip', 'shoulder', 'neck'], ['shoulder', 'elbow', 'hand']], dots: ['ankle', 'knee', 'hip', 'shoulder', 'elbow', 'hand'] });
    return t => {
      const s = t % 2.2 / 2.2, d = (1 - Math.cos(s * TAU)) / 2, a = mix(62.5, 81, ease(d)), ankle = [24, 89], hand = [97, 90];
      const J = { ankle, knee: go(ankle, 22, a), hip: go(ankle, 44, a - 1), hand }; J.shoulder = go(J.hip, 35, a); J.neck = go(J.shoulder, 7, a - 4); J.head = go(J.shoulder, 14, a - 6);
      J.elbow = joint(J.shoulder, hand, 18.6, 18.6, 1); pose(J, reps(t + 1.1, 2.2, 10), ['elbow', 'shoulder', 'hand']);
    };
  },
  squats(k) {
    const pose = body(k, { near: [['toe', 'ankle', 'knee', 'hip', 'shoulder'], ['shoulder', 'hand']], dots: ['ankle', 'knee', 'hip', 'shoulder', 'hand'] });
    return t => {
      const d = ease((1 - Math.cos(t % 2.6 / 2.6 * TAU)) / 2), ankle = [74, 90], J = { ankle, toe: [84, 91] };
      J.knee = go(ankle, 21, 4 + 30 * d); J.hip = go(J.knee, 21, 2 - 90 * d); J.shoulder = go(J.hip, 26, 1 + 36 * d); J.head = go(J.shoulder, 12, 4 + 22 * d); J.hand = go(J.shoulder, 24, mix(172, 88, d));
      pose(J, reps(t + 1.3, 2.6, 15), ['knee', 'ankle', 'hip']);
    };
  },
  situps(k) {
    const pose = body(k, { near: [['ankle', 'knee', 'hip', 'shoulder'], ['shoulder', 'elbow', 'hand']], dots: ['ankle', 'knee', 'hip', 'shoulder', 'elbow'] });
    return t => {
      const d = ease((1 - Math.cos(t % 2.8 / 2.8 * TAU)) / 2), hip = [80, 87], J = { hip, ankle: [122, 90], knee: [104, 64] }, a = mix(-86, 12, d);
      J.shoulder = go(hip, 34, a); J.head = go(J.shoulder, 13, a + 14 * d); J.hand = go(J.shoulder, 10, a - 50); J.elbow = go(J.shoulder, 15, a + 58);
      pose(J, reps(t + 1.4, 2.8, 15), ['hip', 'shoulder', 'knee']);
    };
  },
  walk(k) {
    const ground = k.add('path', { d: 'M14 92H146', class: 'faint dash' });
    const pose = body(k, { near: [['neck', 'hip', 'knee', 'ankle', 'toe'], ['neck', 'elbow', 'hand']], far: [['hip', 'knee2', 'ankle2', 'toe2'], ['neck', 'elbow2', 'hand2']], dots: ['hip', 'knee', 'ankle'] }, 200);
    const leg = p => { const th = 26 * Math.sin(p); return [th, th - 8 - 34 * Math.max(0, Math.sin(p - 2.0 + Math.PI)) ** 1.4]; };
    return t => {
      const p = t * 4.4, J = { hip: [78, 51 + 1.2 * Math.cos(p * 2)] }; J.neck = go(J.hip, 25, 4); J.head = go(J.neck, 12, 7);
      [['', 0], ['2', Math.PI]].forEach(([n, o]) => { const [a, b] = leg(p + o); J['knee' + n] = go(J.hip, 20, 180 - a); J['ankle' + n] = go(J['knee' + n], 20, 180 - b); J['toe' + n] = go(J['ankle' + n], 7, 96 - b * .5); const s = -24 * Math.sin(p + o); J['elbow' + n] = go(J.neck, 14, 180 - s); J['hand' + n] = go(J['elbow' + n], 13, 180 - s - 32); });
      ground.setAttribute('stroke-dashoffset', (t * 42) % 20); pose(J, 1 + Math.floor(p / Math.PI) % 20);
    };
  },
  barcode(k) {
    const { add, g, corners, tick, text } = k, bars = g(); let x = 48;
    [2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 1, 4, 2, 1, 3, 1].forEach((w, i) => { if (i % 2 === 0) add('rect', { x, y: 30, width: w * 1.7, height: 38, class: 'solid' }, bars); x += w * 1.7 + (i % 2 ? .4 : .9); });
    text('8 690504 012348', 80, 80, 9, { class: 'word soft' }); corners(36, 18, 88, 72, 12); const scan = add('path', { d: 'M40 0H120', class: 'accent' }), ok = tick(124, 90, 10);
    return t => { const s = t % 3.6; set(scan, { transform: `translate(0 ${54 - 28 * Math.cos(s * 3.4)})`, opacity: s < 2 ? 1 : 1 - span(s, 2, 2.15) }); ok(span(s, 2.05, 2.25) * (1 - span(s, 3.2, 3.4))); };
  },
  shake(k) {
    const { add, g, text } = k, phone = g(); add('rect', { x: -15, y: -29, width: 30, height: 58, rx: 6, class: 'ink' }, phone); add('path', { d: 'M-3-24h6', class: 'ink' }, phone);
    const pct = text('', 0, 4, 11, {}, phone), waves = [-1, 1].map(s => add('path', { d: `M${80 + s * 34} 34q${s * 9} 20 0 40M${80 + s * 46} 28q${s * 12} 26 0 52`, class: 'accent' })), bar = add('path', { d: 'M50 98H110', class: 'faint' }), fill = add('path', { class: 'accent' });
    return t => { const s = t % 4.4, on = span(s, 0, .3) * (1 - span(s, 3.1, 3.4)), n = clamp(s / 3.1); set(phone, { transform: `translate(${80 + on * 9 * Math.sin(s * 21)} 54) rotate(${on * 11 * Math.sin(s * 21 + .5)})` }); waves.forEach((w, i) => w.setAttribute('opacity', on * (.35 + .65 * Math.max(0, Math.sin(s * 21 + i * Math.PI))))); pct.textContent = Math.round(n * 100); fill.setAttribute('d', `M50 98H${50 + 60 * n}`); };
  },
  nfc(k) {
    const { add, g, tick } = k; add('rect', { x: 24, y: 34, width: 40, height: 40, rx: 8, class: 'ink' }); add('path', { d: 'M34 44h20v20h-20zM39 49h10v10h-10z', class: 'ink soft' });
    const phone = g(); add('rect', { x: -15, y: -29, width: 30, height: 58, rx: 6, class: 'ink' }, phone); add('path', { d: 'M-3-24h6', class: 'ink' }, phone);
    const waves = [0, 1, 2].map(i => add('path', { d: `M${74 + i * 8} ${46 - i * 4}q${5 + i * 2} ${8 + i * 4} 0 ${16 + i * 8}`, class: 'accent' })), ok = tick(64, 74, 10);
    return t => { const s = t % 3.6, near = span(s, .2, .9) * (1 - span(s, 3, 3.5)); set(phone, { transform: `translate(${mix(136, 116, near)} 54) rotate(${mix(12, -6, near)})` }); waves.forEach((w, i) => w.setAttribute('opacity', near > .9 && s < 2 ? .25 + .75 * Math.max(0, Math.sin(s * 9 - i)) : 0)); ok(span(s, 1.9, 2.1) * (1 - span(s, 3, 3.2))); };
  },
  maths(k) {
    const { add, text, tick } = k, sums = [['6 × 7 + 4', '46'], ['9 × 3 + 8', '35'], ['5 × 8 + 12', '52']], sum = text('', 80, 48, 21), box = add('rect', { x: 50, y: 62, width: 60, height: 28, rx: 6, class: 'ink' }), ans = text('', 80, 82, 17), ok = tick(110, 62, 10);
    return t => { const [q, a] = sums[Math.floor(t / 3.4) % 3], s = t % 3.4; sum.textContent = q; sum.setAttribute('opacity', span(s, 0, .3) * (1 - span(s, 3.1, 3.4))); ans.textContent = a.slice(0, s < 1.3 ? 0 : s < 1.7 ? 1 : 2) + (s > .5 && s < 2 && s % .6 < .35 ? '|' : ''); ans.setAttribute('opacity', 1 - span(s, 3.1, 3.4)); ok(span(s, 2.1, 2.3) * (1 - span(s, 3, 3.2))); };
  },
  emoji(k) {
    const { add, g } = k, face = [o => add('path', { d: 'M-5-3v1M5-3v1M-6 4q6 6 12 0', class: 'ink' }, o), o => add('path', { d: 'M-7-2h5M5-3v1M-5 5q5 3 10-1', class: 'ink' }, o), o => { add('path', { d: 'M-5-4v1M5-4v1', class: 'ink' }, o); add('circle', { cy: 5, r: 3, class: 'ink' }, o); }];
    const row = [38, 80, 122].map((x, i) => { const back = add('rect', { x: x - 17, y: 37, width: 34, height: 34, rx: 8, class: 'ink soft' }), o = g({ transform: `translate(${x} 54)` }); add('circle', { r: 13, class: 'ink' }, o); face[i](o); return { back, o, x }; }), eye = add('path', { d: 'M20 92H140', class: 'accent' });
    return t => { const s = t % 6; eye.setAttribute('d', `M20 92H${20 + 120 * (1 - clamp(s / 2.2))}`); eye.setAttribute('opacity', s < 2.2 ? 1 : 0); row.forEach((r, i) => { const v = s < 2.4 ? 1 - span(s, 2.1, 2.4) : span(s, 3 + i * .6, 3.25 + i * .6) * (1 - span(s, 5.7, 6)); r.o.setAttribute('opacity', v); r.o.setAttribute('transform', `translate(${r.x} 54) scale(${.7 + .3 * v})`); }); };
  },
  reverse(k) {
    const { add, text } = k, list = ['morning', 'coffee', 'window'].map(T), top = text('', 80, 46, 22, { class: 'word soft' }), low = text('', 80, 80, 22); add('path', { d: 'M34 88H126', class: 'faint' });
    return t => { const w = list[Math.floor(t / 4) % 3], s = t % 4, n = clamp(Math.floor((s - .8) / .26), 0, w.length); top.textContent = [...w].reverse().join(''); top.setAttribute('opacity', span(s, 0, .3) * (1 - span(s, 3.7, 4))); low.textContent = w.slice(0, n) + (n < w.length && s % .6 < .35 ? '|' : ''); low.setAttribute('opacity', 1 - span(s, 3.7, 4)); };
  },
  typing(k) {
    const { add, text } = k, L = ['Every day', 'starts with', 'getting up.'].map(T), soft = L.map((s, i) => text(s, 30, 36 + i * 25, 17, { 'text-anchor': 'start', class: 'word pale' })), ink = L.map((s, i) => text('', 30, 36 + i * 25, 17, { 'text-anchor': 'start' })), caret = add('path', { class: 'accent' }), all = L.join('').length;
    return t => { const s = t % 5.4; let n = clamp(Math.floor((s - .4) / .11), 0, all), at = 0; const gone = 1 - span(s, 5, 5.4); L.forEach((l, i) => { const m = clamp(n, 0, l.length); ink[i].textContent = l.slice(0, m); ink[i].setAttribute('opacity', gone); if (n > 0 || i === 0) at = i; n -= m; }); let w = 0; try { w = ink[at].textContent ? ink[at].getComputedTextLength() : 0; } catch { /* not laid out yet */ } set(caret, { d: `M${32 + w} ${22 + at * 25}v17`, opacity: s % .7 < .45 ? gone : 0 }); };
  },
  cards(k) {
    const { add, g } = k, shape = ['M-6 6L0-6 6 6z', 'M-6-6h12v12h-12z', 'M0-7L7 0 0 7-7 0z'], order = [0, 1, 2, 2, 0, 1];
    const cards = order.map((n, i) => { const o = g(), back = add('rect', { x: -14, y: -17, width: 28, height: 34, rx: 5, class: 'solid' }, o), front = g({}, o); add('rect', { x: -14, y: -17, width: 28, height: 34, rx: 5, class: 'ink' }, front); const p = add('path', { d: shape[n], class: 'full' }, front); return { o, back, front, x: 42 + i % 3 * 38, y: 32 + (i / 3 | 0) * 44, n, p }; });
    return t => { const s = t % 8; cards.forEach((c, i) => { const m = 2 + c.n * 1.5 + (i > 2 ? .55 : 0), open = s < 1.2 ? 1 - span(s, .8, 1.2) : span(s, m, m + .35) * (1 - span(s, 7.2, 7.6)) + span(s, 7.7, 8), f = Math.cos((1 - open) * Math.PI); c.o.setAttribute('transform', `translate(${c.x} ${c.y}) scale(${Math.max(.03, Math.abs(f))} 1)`); c.front.setAttribute('visibility', f > 0 ? 'visible' : 'hidden'); c.back.setAttribute('visibility', f > 0 ? 'hidden' : 'visible'); }); };
  },
  sort(k) {
    const { add, g, text } = k, v = [42, 7, 88, 15], rank = [2, 0, 3, 1], tiles = v.map(n => { const o = g(); add('rect', { x: -14, y: -14, width: 28, height: 28, rx: 6, class: 'ink' }, o); text(n, 0, 5.5, 15, {}, o); return o; }), X = i => 29 + i * 34, slots = [0, 1, 2, 3].map(i => add('path', { d: `M${X(i) - 12} 92h24`, class: 'faint' }));
    return t => { const s = t % 5.6, seen = span(s, 0, .35) * (1 - span(s, 5.1, 5.5)); tiles.forEach((o, i) => { const a = .7 + rank[i] * .8, m = span(s, a, a + .55); o.setAttribute('opacity', seen); o.setAttribute('transform', `translate(${mix(X(i), X(rank[i]), m)} ${mix(32, 72, m)})`); }); slots.forEach((p, i) => p.setAttribute('class', s > 1.2 + i * .8 && s < 5 ? 'accent' : 'faint')); };
  },
  quiz(k) {
    const { add, text } = k, Q = [['Japan', ['Seoul', 'Tokyo', 'Hanoi'], 1], ['Peru', ['Lima', 'Quito', 'La Paz'], 0], ['Norway', ['Bergen', 'Malmö', 'Oslo'], 2]], head = text('', 80, 26, 17), rows = [0, 1, 2].map(i => ({ box: add('rect', { x: 40, y: 36 + i * 22, width: 80, height: 18, rx: 5, class: 'ink soft' }), hit: add('rect', { x: 40, y: 36 + i * 22, width: 80, height: 18, rx: 5, class: 'full' }), word: text('', 80, 49 + i * 22, 12) }));
    return t => { const [c, a, ok] = Q[Math.floor(t / 3.6) % 3], s = t % 3.6; head.textContent = T(c); rows.forEach((r, i) => { r.word.textContent = T(a[i]); const on = i === ok && s > 1.6; r.hit.setAttribute('opacity', on ? span(s, 1.6, 1.8) : 0); r.word.setAttribute('class', on ? 'word white' : 'word'); }); };
  },
  pattern(k) {
    const { add } = k, tiles = Array.from({ length: 9 }, (_, i) => [add('rect', { x: 45 + i % 3 * 25, y: 19 + (i / 3 | 0) * 25, width: 20, height: 20, rx: 5, class: 'ink soft' }), add('rect', { x: 45 + i % 3 * 25, y: 19 + (i / 3 | 0) * 25, width: 20, height: 20, rx: 5, class: 'full' })]), order = [0, 4, 2, 7, 3];
    return t => { const s = t % 6.4; tiles.forEach(([, f], i) => { const n = order.indexOf(i); let o = 0; if (n >= 0) { const a = .3 + n * .45, b = 3.3 + n * .3; o = span(s, a, a + .1) * (1 - span(s, a + .28, a + .42)) + span(s, b, b + .1) * (1 - span(s, 5.8, 6.1)); } f.setAttribute('opacity', o); }); };
  }
};

const live = new Map(), all = [...document.querySelectorAll('svg[data-draw]')].map((svg, i) => ({ svg, tick: DRAW[svg.dataset.draw](tools(svg)), at: i * .37 }));
// the pose a drawing holds when nothing may move
const REST = { find: 2.2, pushups: 1.1, squats: 1.3, situps: 1.4, walk: .35, barcode: 2.6, shake: 1.5, nfc: 2.4, maths: 2.6, emoji: 1, reverse: 3.3, typing: 3, cards: .4, sort: 4.6, quiz: 2.4, pattern: 5.2 };
all.forEach(d => d.tick(REST[d.svg.dataset.draw]));
// three of them have words in them
document.addEventListener('sitelang', () => all.forEach(d => { const n = d.svg.dataset.draw; if (!/reverse|typing|quiz/.test(n)) return; d.svg.replaceChildren(); d.tick = DRAW[n](tools(d.svg)); d.tick(REST[n]); }));
if (still) return;
let frame = 0;
const loop = ms => { live.forEach(d => d.tick(ms / 1000 + d.at)); frame = live.size ? requestAnimationFrame(loop) : 0; };
const eye = new IntersectionObserver(es => { es.forEach(e => { const d = all.find(x => x.svg === e.target); e.isIntersecting ? live.set(d.svg, d) : live.delete(d.svg); }); if (live.size && !frame) frame = requestAnimationFrame(loop); }, { rootMargin: '40px' });
all.forEach(d => eye.observe(d.svg));
})();
