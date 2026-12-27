// What a visitor can try on the TLI Steel Inspector page: the project page, the customer's code,
// operations, the cutting bench, the right-click menu, quick entry and a paint system. Needs tli-hall.js before it.
(() => {
const $ = id => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lang = 'en';
const TEXT = {
  en: {
    stage: 'Name of the operation', up: 'Drag, or use the arrow keys, to move', colour: 'Colour', drop: 'Remove', mark: 'Mark', groups: ['Before the work', 'Operations', 'Status'],
    locked: 'Cutting is fixed here, because it comes from the cutting records.', fresh: 'New operation',
    len: 'Length in mm', qty: 'Quantity', left: 'left', keep: 'Not needed, stays in stock',
    best: 'Best', bars: n => `${n} bars`, none: 'Enter at least one length.', noBar: 'Enter at least one bar length.', any: 'any', barLen: 'Length of the bar in mm', much: 'This page stops at 24 bars. The program goes on.',
    long: l => `Longer than the bar: ${l}. With splices off, they stay out of the plan.`, cant: l => `These rules don’t allow a splice for ${l}. Allow more splices or a shorter piece.`, ran: l => `Not enough bars for ${l}.`,
    joint: 'S', welds: 'splices', runs: 'runs of the saw', slant: 'A slanted end is a splice: the pieces of the same colour are welded into one part.', packs: 'A bracket holds bars with the same pattern. They go through the saw together.', alone: 'No two bars have the same pattern here, so there is nothing to bundle.',
    rack: (n, p) => `${n} bars, ${p} percent waste`,
    unknown: 'not in this project', only: n => `only ${n} in the project`, pcs: 'pcs', nobody: 'Choose at least one person.', nothing: 'Type a mark, for example KL1.',
    sum: (n, m, t) => `${n} pieces of ${m} marks, ${t} t`, normal: 'normal hours', extra: 'overtime',
    coat: 'Coat', micron: 'Thickness in microns', price: 'Price per litre', steel: 'Steel', litre: 'L',
    firm: 'Sample Steel', msg: 'The crane comes on Thursday. Please keep the north side clear.', from: 'Note from the company', pct: n => `${n}%`,
    size: '24 × 36 m, 45 tonnes. Last update today at 16:20.', stages: ['In the shop', 'Painted', 'Shipped', 'Erected', 'Not started'],
    since: (a, n) => `Since your last visit a week ago: ${a} t more erected, ${n} pieces shipped.`, hallSay: (a, b) => `The sample hall in 3D: ${a} of ${b} tonnes erected.`,
    next: 'Painted, waiting for transport', loads: ['Roof purlins B', 'Crane beams', 'Girts and bracing'], load: (n, a) => `${n} pieces, ${a} t`, day: n => `Day ${n}`, wk: n => `Week ${n}`, wkNow: (n, a, b) => `Week ${n} is still running. ${a} of ${b} tonnes are up.`,
    empty: 'Type the code first.', bad: 'No project opens with this code. Check it with the company doing your job.', shut: 'This code was closed. Ask the company for the new one.', fresh2: 'New code made. The old one no longer works.',
    seeOn: x => `The customer now sees: ${x}`, seeOff: x => `Hidden from the customer: ${x}`,
    look: {
      shop: [['Right-click the row', 'Here it’s column KL1, piece 1 of 4.'], ['About', 'The piece turns in 3D on the left; zoom in, measure it, look from the front, the side or above. On the right: every stage, its date and time, and who did it.'], ['Show in the model', 'The 3D model opens and moves to that piece. It turns yellow, with its bolts labelled and its card at the side.']],
      parts: [['Right-click the row', 'Here it’s part p/4, a wind post, four pieces.'], ['About', 'Cut by Murat Kaya at 11:10, coped by Serkan Polat at 13:40, drilled by Hasan Yıldız at 14:55. The part itself is on the left.'], ['Show in the model', 'All four are picked out in the hall, so you see where each one goes.']],
      site: [['Right-click the row', 'The same column, now on the shipping page.'], ['About', 'Packed, sent out to a subcontractor, shipped, erected: when, and by whom. Under it, the parts that make up the assembly.'], ['Show in the model', 'The 3D model opens on that piece and shows where it stands in the hall.']],
      plates: [['Right-click the plate', 'Select every plate with the same mark, move in on this one, or measure where its bolts sit.'], ['Show in the model', 'The 3D model opens on that plate. Here it’s L/1, the base plate of a column.']]
    }
  },
  tr: {
    stage: 'İşlemin adı', up: 'Taşımak için sürükleyin ya da ok tuşlarını kullanın', colour: 'Renk', drop: 'Kaldır', mark: 'Poz', groups: ['İşlem öncesi', 'İşlem', 'Durum'],
    locked: 'Kesme burada sabittir, çünkü kesim kayıtlarından gelir.', fresh: 'Yeni işlem',
    len: 'Boy, mm', qty: 'Adet', left: 'kaldı', keep: 'Gerekmedi, stokta kaldı',
    best: 'En iyi', bars: n => `${n} boy`, none: 'En az bir boy girin.', noBar: 'En az bir çubuk boyu girin.', any: 'çok', barLen: 'Çubuğun boyu, mm', much: 'Bu sayfa 24 çubukta durur, program devam eder.',
    long: l => `Çubuktan uzun: ${l}. Ek kapalı olduğu için planın dışında kaldı.`, cant: l => `Bu kurallarla ek yapılamıyor: ${l}. Ek sayısını artırın ya da en kısa eki küçültün.`, ran: l => `Çubuklar yetmedi, dışarıda kalan: ${l}.`,
    joint: 'EK-', welds: 'ek', runs: 'testere geçişi', slant: 'Eğik uç, ek yeridir: aynı renkteki parçalar kaynatılıp tek boy olur.', packs: 'Köşeli işaret, aynı dizilen çubukları bir arada tutar. Testereden birlikte geçerler.', alone: 'Bu planda aynı dizilen iki çubuk yok, o yüzden demet de yok.',
    rack: (n, p) => `${n} çubuk, yüzde ${p} fire`,
    unknown: 'bu projede yok', only: n => `projede ${n} adet var`, pcs: 'ad', nobody: 'En az bir kişi seçin.', nothing: 'Bir poz yazın, örneğin KL1.',
    sum: (n, m, t) => `${m} pozdan ${n} parça, ${t} t`, normal: 'normal', extra: 'mesai',
    coat: 'Kat', micron: 'Kalınlık, mikron', price: 'Litre fiyatı', steel: 'Çelik', litre: 'L',
    firm: 'Örnek Çelik', msg: 'Perşembe günü vinç geliyor. Kuzey cepheyi boş bırakın lütfen.', from: 'Firmanın notu', pct: n => `%${n}`,
    size: '24 × 36 m, 45 ton. Son güncelleme bugün 16.20.', stages: ['Atölyede', 'Boyandı', 'Sevk edildi', 'Monte edildi', 'Başlanmadı'],
    since: (a, n) => `Bir hafta önceki bakışınızdan beri ${a} t daha monte edildi, ${n} parça sevk edildi.`, hallSay: (a, b) => `Örnek halin 3B görünümü: ${b} tonun ${a} tonu monte edildi.`,
    next: 'Boyandı, sevkiyat bekliyor', loads: ['Çatı aşıkları B', 'Vinç kirişleri', 'Kuşak ve çaprazlar'], load: (n, a) => `${n} parça, ${a} t`, day: n => `${n}. gün`, wk: n => `${n}. hafta`, wkNow: (n, a, b) => `${n}. hafta sürüyor. ${b} tonun ${a} tonu yerinde.`,
    empty: 'Önce kodu yazın.', bad: 'Bu kodla açılan bir proje yok. İşinizi yapan firmayla kontrol edin.', shut: 'Bu kod kapatıldı. Firmadan yeni kodu isteyin.', fresh2: 'Yeni kod hazır. Eskisi artık çalışmıyor.',
    seeOn: x => `Müşteri artık görüyor: ${x}`, seeOff: x => `Müşteriye kapalı: ${x}`,
    look: {
      shop: [['Satıra sağ tıklayın', 'Burada KL1 kolonu, 4 parçanın birincisi.'], ['Hakkında', 'Solda parça 3B olarak durur; yakınlaşın, ölçü alın, önden, yandan, üstten bakın. Sağda bütün aşamalar, tarihi, saati ve kimin yaptığı yazar.'], ['Modelde göster', '3B model açılır ve o parçaya gider. Parça sarı olur, cıvataları etiketlenir, kartı yanda durur.']],
      parts: [['Satıra sağ tıklayın', 'Burada p/4, dört adet rüzgar kolonu parçası.'], ['Hakkında', 'Murat Kaya 11.10’da kesmiş, Serkan Polat 13.40’ta oymuş, Hasan Yıldız 14.55’te delmiş. Parçanın kendisi solda.'], ['Modelde göster', 'Dördü de halin içinde işaretlenir, her birinin nereye gideceğini görürsünüz.']],
      site: [['Satıra sağ tıklayın', 'Aynı kolon, bu kez sevkiyat sayfasında.'], ['Hakkında', 'Paketlendi, fasona gitti, sevk edildi, monte edildi: ne zaman ve kim yaptı. Altında montajı oluşturan parçalar.'], ['Modelde göster', '3B model o parçada açılır, halin neresinde durduğunu gösterir.']],
      plates: [['Plakaya sağ tıklayın', 'Aynı pozdakileri seçin, plakaya yakınlaşın ya da cıvata konumlarını ölçün.'], ['Modelde göster', '3B model o plakada açılır. Burada L/1, bir kolonun taban plakası.']]
    }
  }
};
const t = k => TEXT[lang][k];
const fmt = (v, d = 0) => v.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const redraw = [];

/* ================= operations ================= */
{
  const op = (en, tr, c, g, o = {}) => ({ en, tr, c, g, ...o });
  const SETS = {
    part: [op('Cutting', 'Kesme', '#3b82f6', 1, { lock: true }), op('Coping', 'Oyma', '#f43f5e', 1), op('Drilling', 'Delme', '#a855f7', 1),
           op('Bought ready', 'Dışarıdan hazır', '#14b8a6', 2, { off: true }), op('Made', 'Üretildi', '#10b981', 2), op('Problem', 'Sorunlu', '#ef4444', 2, { off: true })],
    asm: [op('Drawing out', 'Resim verildi', '#f59e0b', 0), op('Started', 'İmalata başlandı', '#14b8a6', 0),
          op('Fit-up', 'Çatım', '#06b6d4', 1), op('Welding', 'Kaynak', '#a855f7', 1), op('Cleaning', 'Temizlik', '#6366f1', 1), op('Blasting', 'Kumlama', '#ec4899', 1), op('Paint', 'Boya', '#3b82f6', 1),
          op('Finished', 'İmalat bitti', '#10b981', 2), op('Problem', 'Sorunlu', '#ef4444', 2, { off: true })],
    site: [op('Packed', 'Paketlendi', '#8b5cf6', 0), op('Subcontractor', 'Fason', '#f59e0b', 2, { off: true }), op('Shipped', 'Sevk edildi', '#0ea5e9', 2),
           op('Erected', 'Monte edildi', '#10b981', 2), op('Problem', 'Sorunlu', '#ef4444', 2, { off: true })]
  };
  const ROWS = { part: [['p/1', 1], ['p/2', .7], ['p/3', 1], ['p/4', .35], ['p/5', .7]], asm: [['KL1', 1], ['MK1', .8], ['VK1', .55], ['AS1', .3], ['CP1', .12]], site: [['KL1', 1], ['MK1', 1], ['VK1', .7], ['AS1', .4], ['CP1', 0]] };
  const list = $('ops-list'), table = $('ops-table'), note = $('ops-note'), add = $('ops-add'), name = $('ops-new');
  const spare = ['#0d9488', '#c2410c', '#7c3aed', '#be185d', '#4d7c0f'];
  let kind = 'asm', set = {}, used = 0;
  const reset = () => { set = {}; for (const k in SETS) set[k] = SETS[k].map(o => ({ ...o })); };
  const label = o => o[lang] ?? o.name;

  function sheet() {
    const ops = set[kind];
    table.textContent = '';
    const head = table.createTHead().insertRow();
    head.append(el('th', '', t('mark')));
    ops.forEach(o => { const th = el('th'), s = el('span', '', label(o) || '…'); th.scope = 'col'; th.append(s); head.append(th); });
    const body = table.createTBody(), real = ops.filter(o => !o.off);
    ROWS[kind].forEach(([m, p]) => {
      const tr = body.insertRow(); const th = el('th', '', m); th.scope = 'row'; tr.append(th);
      const done = Math.round(p * real.length);
      ops.forEach(o => { const td = tr.insertCell(); if (!o.off && real.indexOf(o) < done) { const i = el('i'); i.style.background = o.c; td.append(i); } });
    });
  }
  function rows() {
    list.textContent = '';
    let g = -1;
    set[kind].forEach(o => {
      if (o.g !== g) { g = o.g; const h = el('li', 'sep', t('groups')[g]); list.append(h); }
      const li = el('li', 'op'); li._o = o;
      const grip = el('button', 'grip'); grip.type = 'button'; grip.setAttribute('aria-label', `${label(o)}: ${t('up')}`);
      const col = el('input', 'col'); col.type = 'color'; col.value = o.c; col.setAttribute('aria-label', `${t('colour')}: ${label(o)}`);
      const txt = el('input', 'txt'); txt.type = 'text'; txt.value = label(o); txt.maxLength = 22; txt.setAttribute('aria-label', t('stage')); txt.readOnly = !!o.lock;
      li.append(grip, col, txt);
      if (!o.lock) { const x = el('button', 'x'); x.type = 'button'; x.setAttribute('aria-label', `${t('drop')}: ${label(o)}`); x.addEventListener('click', () => { set[kind] = set[kind].filter(q => q !== o); rows(); sheet(); }); li.append(x); }
      col.addEventListener('input', () => { o.c = col.value; sheet(); });
      txt.addEventListener('input', () => { o[lang] = txt.value; sheet(); });
      drag(li, grip); list.append(li);
    });
    note.hidden = !set[kind].some(o => o.lock);
    note.textContent = t('locked');
  }
  const keepOrder = () => { set[kind] = [...list.querySelectorAll('.op')].map(li => li._o); sheet(); };
  const slide = (li, dy) => { if (!still) li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 180, easing: 'ease-out' }); };
  const mate = (li, dir) => { const n = dir < 0 ? li.previousElementSibling : li.nextElementSibling; return n && n.classList.contains('op') ? n : null; };
  function swap(li, dir) {
    const n = mate(li, dir); if (!n) return 0;
    const h = n.offsetHeight; dir < 0 ? n.before(li) : n.after(li); slide(n, dir < 0 ? -h : h); keepOrder(); return h;
  }
  function drag(li, grip) {
    let y0 = null;
    grip.addEventListener('pointerdown', e => { y0 = e.clientY; grip.setPointerCapture(e.pointerId); li.classList.add('held'); });
    grip.addEventListener('pointermove', e => {
      if (y0 === null) return;
      let dy = e.clientY - y0;
      for (let dir = Math.sign(dy); dir && Math.abs(dy) > li.offsetHeight * .55;) {
        const h = swap(li, dir); if (!h) break;
        y0 += dir * h; dy = e.clientY - y0;
        grip.setPointerCapture(e.pointerId);                     // moving the row in the page lets go of the pointer
      }
      if (!mate(li, Math.sign(dy))) dy *= .2;
      li.style.transform = `translateY(${dy}px)`;
    });
    const drop = () => { if (y0 === null) return; y0 = null; li.classList.remove('held'); li.style.transform = ''; };
    grip.addEventListener('pointerup', drop); grip.addEventListener('pointercancel', drop);
    grip.addEventListener('keydown', e => {
      const dir = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0; if (!dir) return;
      e.preventDefault(); swap(li, dir); grip.focus();
    });
  }
  add.addEventListener('submit', e => {
    e.preventDefault();
    const o = { name: name.value.trim() || t('fresh'), c: spare[used++ % spare.length], g: 1 }, l = set[kind];
    let at = l.length - 1; while (at >= 0 && !(l[at].g <= 1)) at--; l.splice(at + 1, 0, o);
    name.value = ''; rows(); sheet();
    const li = [...list.querySelectorAll('.op')].find(q => q._o === o); if (!still) li.animate([{ background: '#d7e0f5' }, { background: 'transparent' }], 1400);
  });
  const tabs = [...document.querySelectorAll('[data-ops]')];
  const show = k => { kind = k; tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.ops === k)); rows(); sheet(); };
  tabs.forEach(b => b.addEventListener('click', () => show(b.dataset.ops)));
  $('ops-reset').addEventListener('click', () => { reset(); show(kind); });
  reset(); redraw.push(() => show(kind));
}

/* ================= the project page ================= */
{
  // a click on a box moves in on it, then opens its screen
  const desk = $('desk'), home = desk.querySelector('.home'), room = $('desk-view'), back = $('desk-back');
  const items = [...$('hub-list').querySelectorAll('button')], holes = [...desk.querySelectorAll('.hole')]; let turn = 0;
  function go(i) {
    const me = ++turn, item = items[i];
    items.forEach((b, k) => { b.setAttribute('aria-expanded', k === i); b.nextElementSibling.hidden = k !== i; });
    desk.classList.toggle('in', !!item); room.classList.remove('on'); back.disabled = !item;
    if (!item) { home.style.transform = ''; return; }
    const [x, y, w, h] = ['left', 'top', 'width', 'height'].map(k => parseFloat(holes[i].style[k])), z = Math.min(100 / w, 100 / h) * .84, hold = v => Math.max(100 - 100 * z, Math.min(0, v));
    home.style.transform = `translate(${hold(50 - (x + w / 2) * z)}%, ${hold(50 - (y + h / 2) * z)}%) scale(${z})`;
    if (!item.dataset.pic) return;
    const pic = new Image(); pic.src = item.dataset.pic;
    Promise.all([pic.decode(), new Promise(r => setTimeout(r, still ? 0 : 760))]).then(() => {
      if (me !== turn) return;
      room.src = pic.src; room.alt = item.querySelector('b').textContent; room.style.setProperty('--at', item.dataset.at); room.classList.add('on');
    }).catch(() => { /* no picture: the box itself stays in view */ });
  }
  const open = i => go(items[i].getAttribute('aria-expanded') === 'true' ? -1 : i);
  items.forEach((b, i) => b.addEventListener('click', () => open(i)));
  holes.forEach((h, i) => h.addEventListener('click', () => go(i)));
  // the rows of the program's page do not fall on quite the same lines in the two languages: each box carries both places
  const place = holes.map(h => [h.style.top, h.style.height]);
  redraw.push(() => holes.forEach((h, i) => {
    h.setAttribute('aria-label', items[i].querySelector('b').textContent);
    [h.style.top, h.style.height] = lang === 'tr' ? h.dataset.tr.split(' ').map(v => v + '%') : place[i];
    if (items[i].getAttribute('aria-expanded') === 'true' && room.classList.contains('on')) { room.src = items[i].dataset.pic; room.alt = h.getAttribute('aria-label'); }
  }));
  back.addEventListener('click', () => go(-1));
  desk.addEventListener('click', e => { if (desk.classList.contains('in') && !e.target.closest('.hole')) go(-1); });
}

/* ================= the customer's code ================= */
{
  // Both sides on one page: what the company opens on the left is what the customer's page on the right shows.
  const HALL = window.TLI_HALL, TODAY = 38, BEFORE = 31, TINT = ['#b87c1a', '#983a2a', '#9a70c8', '#2354c7'], ORDER = [3, 2, 1, 0];
  const GATES = HALL.asm.map(a => [a[2][1], a[2][6], a[2][9], a[2][10]].map(d => d + 1));     // in the shop, painted, shipped, erected
  const TOTAL = HALL.asm.reduce((s, a) => s + a[1], 0) / 1000;
  const stageOf = (i, d) => { let s = -1; for (let k = 0; k < 4; k++) if (d >= GATES[i][k]) s = k; return s; };
  const tonnes = d => { const v = [0, 0, 0, 0, 0]; HALL.asm.forEach((a, i) => { const s = stageOf(i, d); v[s < 0 ? 4 : s] += a[1] / 1000; }); return v; };
  const LOADS = [[26, 2.5, 35], [6, 2.1, 28], [22, 1.6, 25]];                                 // the last packages: pieces, tonnes, day they left
  const code = $('cu-code'), input = $('cu-in'), bad = $('cu-bad'), form = $('cu-form'), job = $('cu-job'), page = $('cu-page'), gadget = $('cu-gadget'), firm = $('cu-firm'), note = $('cu-note'), say = $('cu-say');
  const boxes = [...document.querySelectorAll('[data-see]')], devs = [...document.querySelectorAll('[data-dev]')];
  let day = TODAY, timer = 0, frame = 0, begun = false, reason = '', told = null;

  /* the hall, drawn in lines: far members first */
  const cv = $('cu-hall'), g = cv.getContext('2d'), depth = Object.values(HALL.prof).map(p => p[0] / 1000);
  const bars = HALL.asm.flatMap((a, i) => a[3].filter(q => q[0] >= 0).map(q => ({ i, w: depth[q[0]], a: [q[1] / 100, q[2] / 100, q[3] / 100], b: [q[4] / 100, q[5] / 100, q[6] / 100] })));
  let yaw = -.6;
  function hall() {
    const W = cv.clientWidth, H = cv.clientHeight, r = Math.min(2, devicePixelRatio || 1); if (!W || !H) return;
    if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
    const c = Math.cos(yaw), s = Math.sin(yaw), cp = Math.cos(.4), sp = Math.sin(.4), far = 84, f = far * Math.min(W / 47, H / 27);
    const see = ([x, y, z]) => { const u = x * c - y * s, v = x * s + y * c, h = z - 4, d = v * cp - h * sp, k = f / (far + d); return [W / 2 + u * k, H / 2 - (h * cp + v * sp) * k, d, k]; };
    const line = (p, q, w, col) => { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
    g.beginPath(); [[-19.5, -13.5, 0], [19.5, -13.5, 0], [19.5, 13.5, 0], [-19.5, 13.5, 0]].map(see).forEach((p, n) => n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = '#e3e7ec'; g.fill();
    const flat = p => see([p[0] + p[2] * .28, p[1] + p[2] * .2, 0]);
    g.lineCap = 'round';
    for (const b of bars) if (stageOf(b.i, day) === 3) { const p = flat(b.a), q = flat(b.b); line(p, q, Math.max(1, b.w * p[3]), 'rgba(22, 34, 56, .1)'); }
    g.lineCap = 'butt';
    bars.map(b => ({ b, p: see(b.a), q: see(b.b), s: stageOf(b.i, day) })).sort((m, n) => n.p[2] + n.q[2] - m.p[2] - m.q[2]).forEach(({ b, p, q, s: st }) => {
      const w = Math.max(1.3, b.w * (p[3] + q[3]) / 2);
      if (st < 0) return line(p, q, Math.max(1, w * .7), '#c5ccd6');
      line(p, q, w + 1.4, 'rgba(14, 22, 40, .62)'); line(p, q, w, TINT[st]);
    });
  }
  new ResizeObserver(hall).observe(cv);
  let held = null;
  cv.addEventListener('pointerdown', e => { held = [e.clientX, yaw]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (held) { yaw = held[1] + (e.clientX - held[0]) * .008; hall(); } });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { held = null; });

  /* the figures on the customer's page */
  const strip = [...$('cu-strip').children], rows = [...ORDER, 4].map(k => { const d = el('div'), i = el('i'), dt = el('dt'), name = el('span'), dd = el('dd'); i.style.background = TINT[k] || '#c5ccd6'; dt.append(i, name); d.append(dt, dd); $('cu-tons').append(d); return { k, name, dd }; });
  function figures() {
    const v = tonnes(day);
    $('cu-pct').textContent = t('pct')(Math.round(v[3] / TOTAL * 100));
    strip.forEach((e, n) => { e.style.width = v[ORDER[n]] / TOTAL * 100 + '%'; e.style.background = TINT[ORDER[n]]; });
    rows.forEach(o => { o.dd.textContent = `${fmt(v[o.k], 1)} t`; });
    hall();
  }
  function words() {
    if (!firm.dataset.own) firm.value = t('firm');
    if (!note.dataset.own) note.value = t('msg');
    const now = tonnes(TODAY), went = GATES.filter(q => q[2] > BEFORE && q[2] <= TODAY).length;
    $('cu-size').textContent = t('size');
    $('cu-since').textContent = t('since')(fmt(now[3] - tonnes(BEFORE)[3], 1), went);
    cv.setAttribute('aria-label', t('hallSay')(fmt(now[3], 1), fmt(TOTAL, 1)));
    rows.forEach(o => { o.name.textContent = t('stages')[o.k]; });
    const ship = $('cu-ship'), week = $('cu-week'), load = (name, text, at) => { const li = el('li'); li.append(el('b', '', name), el('span', '', text), el('i', '', at)); ship.append(li); };
    ship.textContent = week.textContent = '';
    load(t('next'), `${fmt(now[1], 1)} t`, '');
    LOADS.forEach(([n, a, d], k) => load(t('loads')[k], t('load')(n, fmt(a, 1)), t('day')(d)));
    const up = []; HALL.asm.forEach((a, i) => { const d = GATES[i][3]; if (d <= TODAY) { const w = Math.ceil(d / 7); up[w] = (up[w] || 0) + a[1] / 1000; } });
    const top = Math.max(...up.filter(Boolean));
    up.forEach((v, w) => { const li = el('li'), bar = el('i'); bar.style.height = v / top * 84 + 'px'; li.append(el('b', '', fmt(v, 1)), bar, el('span', '', t('wk')(w))); week.append(li); });
    $('cu-week-p').textContent = t('wkNow')(up.length - 1, fmt(now[3], 1), fmt(TOTAL, 1));
    bad.textContent = reason ? t(reason) : ''; say.textContent = told ? told() : '';
    side(); figures();
  }
  // what the company has opened
  function side() {
    const on = Object.fromEntries(boxes.map(b => [b.dataset.see, b.checked]));
    job.querySelectorAll('[data-of]').forEach(e => { e.hidden = !on[e.dataset.of]; });
    $('cu-strip').hidden = $('cu-tons').hidden = !on.tons;
    $('cu-by').textContent = firm.value.trim();
    const m = $('cu-msg'), text = note.value.trim(); m.hidden = !text; m.textContent = ''; m.append(el('b', '', t('from')), el('span', '', text));
    hall();
  }

  /* the customer types the code */
  const stop = () => { clearTimeout(timer); cancelAnimationFrame(frame); };
  function ask(why = '') { stop(); reason = why; bad.textContent = why ? t(why) : ''; input.value = ''; job.hidden = true; form.hidden = false; page.scrollTop = 0; }
  function show() {
    stop(); reason = ''; bad.textContent = ''; form.hidden = true; job.hidden = false; page.scrollTop = 0; day = still ? TODAY : 0; figures();
    if (still) return;
    const t0 = performance.now();
    frame = requestAnimationFrame(function step(now) { const u = Math.min(1, Math.max(0, (now - t0) / 2400)); day = TODAY * (1 - Math.pow(1 - u, 2)); if (u === 1) day = TODAY; figures(); if (u < 1) frame = requestAnimationFrame(step); });
  }
  // the job makes the page longer on a phone: somebody who has already scrolled past keeps his place, it opens when he comes back
  function open() {
    if (gadget.getBoundingClientRect().bottom > 120) { show(); return; }
    const all = Math.min(.8, innerHeight / gadget.offsetHeight * .7);
    new IntersectionObserver((e, o) => { if (e.at(-1).intersectionRatio < all) return; o.disconnect(); if (job.hidden && input.value === code.value) show(); }, { threshold: all }).observe(gadget);
  }
  function send() {
    begun = true; ask();
    if (still) { input.value = code.value; show(); return; }
    let n = 0;
    timer = setTimeout(function key() { input.value = code.value.slice(0, ++n); timer = setTimeout(n < code.value.length ? key : open, n < code.value.length ? 110 : 520); }, 420);
  }
  const tidy = v => { v = v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); return v.length > 4 ? v.slice(0, 4) + '-' + v.slice(4) : v; };
  input.addEventListener('focus', () => { begun = true; if (timer) { stop(); timer = 0; if (input.value !== code.value) input.value = ''; } });
  input.addEventListener('input', () => {
    const v = tidy(input.value), at = input.selectionStart, end = at === input.value.length;
    if (v !== input.value) { input.value = v; if (!end) input.setSelectionRange(at, at); }
    if (reason) { reason = ''; bad.textContent = ''; }
  });
  form.addEventListener('submit', e => {
    e.preventDefault(); begun = true;
    if (input.value === code.value) { show(); page.focus({ preventScroll: true }); return; }
    reason = input.value ? 'bad' : 'empty'; bad.textContent = t(reason); input.focus(); input.select();
  });
  $('cu-out').addEventListener('click', () => { ask(); input.focus({ preventScroll: true }); });

  /* the company's side */
  const tell = f => { told = f; say.textContent = f(); };
  $('cu-send').addEventListener('click', () => { gadget.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }); send(); });
  $('cu-new').addEventListener('click', () => {
    const set = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', c = [...crypto.getRandomValues(new Uint32Array(8))].map(n => set[n % set.length]).join('');
    begun = true; code.value = c.slice(0, 4) + '-' + c.slice(4); if (!job.hidden) ask('shut'); else ask(); tell(() => t('fresh2'));
  });
  boxes.forEach(b => b.addEventListener('change', () => { side(); const on = b.checked, name = b.nextElementSibling; tell(() => t(on ? 'seeOn' : 'seeOff')(name.textContent)); }));
  for (const f of [firm, note]) f.addEventListener('input', () => { f.dataset.own = '1'; side(); });
  devs.forEach(b => b.addEventListener('click', () => { devs.forEach(o => o.setAttribute('aria-pressed', o === b)); gadget.className = 'gadget ' + b.dataset.dev; page.scrollTop = 0; }));

  redraw.push(words); words();
  // once it is in sight, the code types itself in, unless the visitor got there first
  if (still) show();
  else new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (!begun) send(); } }, { threshold: innerWidth < 760 ? .2 : .45 }).observe(gadget);
}

/* ================= the cutting bench ================= */
{
  /* A part needs its own length and one saw cut after it, so a bar has room for its length and one cut.
     job: { parts, stock: [{ len, n }] longest first, cut, splice: { on, min, max }, bundle: { on, max } }
     A method gives back { bars: [{ len, parts }], miss: [parts there was no bar for] }. */
  const down = p => [...p].sort((a, b) => b.need - a.need || a.id - b.id);
  const yardOf = job => job.stock.map(s => ({ ...s }));
  const free = (b, job) => b.len + job.cut - b.parts.reduce((s, p) => s + p.need, 0);
  function byRule(job, parts, choose, short) {
    const yard = yardOf(job), bars = [], miss = [];
    for (const p of parts) {
      const fits = bars.map(b => [b, free(b, job)]).filter(q => q[1] >= p.need), b = fits.length ? choose(fits, bars) : null;
      if (b) { b[0].parts.push(p); continue; }
      const can = yard.filter(s => s.n > 0 && s.len + job.cut >= p.need), s = short ? can.at(-1) : can[0];
      if (s) { s.n--; bars.push({ len: s.len, parts: [p] }); } else miss.push(p);
    }
    return { bars, miss };
  }
  // the fullest bar these parts can make: a knapsack over every millimetre, each length as often as it is needed
  function fullest(parts, room) {
    const sizes = new Map(); parts.forEach(p => sizes.has(p.need) ? sizes.get(p.need).push(p) : sizes.set(p.need, [p]));
    const last = new Int32Array(room + 1); last[0] = -1; let top = 0;
    for (const [need, same] of sizes) {
      const count = new Uint8Array(room + 1);
      for (let s = need; s <= room; s++) if (!last[s] && last[s - need] && count[s - need] < same.length) { last[s] = need; count[s] = count[s - need] + 1; if (s > top) top = s; }
    }
    const piles = new Map([...sizes].map(([k, v]) => [k, [...v]])), out = [];
    for (let s = top; s > 0; s -= last[s]) out.push(piles.get(last[s]).pop());
    return out;
  }
  function knapsack(job, parts = job.parts, yard = yardOf(job), rnd = null) {
    let rest = down(parts); const bars = [];
    while (rest.length) {
      const from = rnd && rnd() < .5 ? rest.filter((p, i) => !i || rnd() < .8) : rest; let best = null;
      for (const s of yard) if (s.n > 0) {
        const p = fullest(from, s.len + job.cut), r = p.reduce((a, q) => a + q.need, 0) / (s.len + job.cut);
        if (p.length && (!best || r > best.r + 1e-9)) best = { s, p, r };
      }
      if (!best) break;
      best.s.n--; bars.push({ len: best.s.len, parts: best.p }); const took = new Set(best.p); rest = rest.filter(p => !took.has(p));
    }
    return { bars, miss: rest };
  }
  /* bars with the same parts go through the saw together */
  const pattern = b => b.len + ':' + b.parts.map(p => p.len).sort((x, y) => y - x);
  function runs(bars, rule) {
    if (!rule.on) return bars.length;
    const same = new Map(); bars.forEach(b => { const k = pattern(b); same.set(k, (same.get(k) || 0) + 1); });
    return [...same.values()].reduce((s, n) => s + Math.ceil(n / rule.max), 0);
  }
  // nothing left out, then the least steel, then the fewest runs when bundling, then the longest single offcut
  const rank = (plan, job) => [plan.miss.reduce((s, p) => s + p.len, 0), plan.bars.reduce((s, b) => s + b.len, 0), job.bundle.on ? runs(plan.bars, job.bundle) : 0, -Math.max(0, ...plan.bars.map(b => free(b, job)))];
  const compare = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };
  const better = job => (a, b) => compare(rank(b, job), rank(a, job)) < 0 ? b : a;
  function lns(job) {
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    let best = better(job)(knapsack(job), byRule(job, down(job.parts), tight)), score = rank(best, job); const until = performance.now() + 400;
    for (let n = 0; n < 300 && best.bars.length > 1 && performance.now() < until; n++) {
      const pool = best.bars.map(b => [b, free(b, job) + (rnd() - .5) * b.len * .6]).sort((a, b) => b[1] - a[1]).map(x => x[0]), k = Math.min(pool.length, 2 + Math.floor(rnd() * 3));
      const kept = pool.slice(k), yard = yardOf(job); kept.forEach(b => { yard.find(s => s.len === b.len).n--; });
      const again = knapsack(job, [...pool.slice(0, k).flatMap(b => b.parts), ...best.miss], yard, rnd), next = { bars: [...kept, ...again.bars], miss: again.miss }, s = rank(next, job);
      if (compare(s, score) <= 0) { best = next; score = s; }
    }
    return best;
  }
  const tight = f => f.reduce((a, b) => b[1] < a[1] ? b : a), loose = f => f.reduce((a, b) => b[1] > a[1] ? b : a), first = f => f[0];
  // with several bar lengths a rule is tried twice, opening the longest bar and then the shortest that will do
  const rule = (order, choose) => job => job.stock.length > 1 ? better(job)(byRule(job, order(job.parts), choose), byRule(job, order(job.parts), choose, true)) : byRule(job, order(job.parts), choose);
  const METHODS = [
    // no planning: cut in the order of the list, take a new bar when the next part doesn't fit
    ['m-list', rule(p => p, (f, bars) => f.find(q => q[0] === bars.at(-1)))],
    ['m-ffd', rule(down, first)], ['m-wfd', rule(down, loose)], ['m-bfd', rule(down, tight)],
    ['m-dp', job => knapsack(job)], ['m-lns', lns]
  ];

  /* splices: a part longer than any bar is made from full bars and a rest, never shorter than the shortest piece allowed */
  function split(len, longest, { min, max }) {
    const n = Math.ceil(len / longest), out = Array(n).fill(longest); out[n - 1] = len - longest * (n - 1);
    if (out[n - 1] < min) { out[n - 2] -= min - out[n - 1]; out[n - 1] = min; }
    return n - 1 <= max && out.every(x => x >= min) ? out : null;
  }
  const piece = (p, lens, cut) => lens.map((len, i) => ({ ...p, id: p.id + i / 100, len, need: len + cut, of: p.id, no: i + 1, last: i === lens.length - 1 }));
  function finish(job, plan) {
    let bars = plan.bars.map(b => ({ len: b.len, parts: [...b.parts] })), miss = [...plan.miss];
    const yard = yardOf(job); bars.forEach(b => { yard.find(s => s.len === b.len).n--; });
    // the bars ran out: put the part together from what is still lying about
    if (job.splice.on) for (const p of miss.filter(p => p.of == null)) {
      const { min, max } = job.splice, spots = [...bars].sort((a, b) => free(b, job) - free(a, job)).concat(yard.flatMap(s => Array.from({ length: Math.min(Math.max(0, s.n), max + 1) }, () => ({ len: s.len, parts: [], from: s }))));
      const put = []; let need = p.len;
      for (const b of spots) {
        const room = free(b, job) - job.cut, take = room >= need ? need : Math.min(room, need - min);
        if (take < min || put.length > max) continue;
        put.push([b, take]); need -= take; if (!need) break;
      }
      if (need || put.length > max + 1) continue;
      piece(p, put.map(x => x[1]), job.cut).forEach((q, i) => { const b = put[i][0]; if (b.from) { b.from.n--; delete b.from; bars.push(b); } b.parts.push(q); });
      miss = miss.filter(q => q !== p);
    }
    // a part with a piece missing can't be made at all
    const broken = new Set(miss.filter(p => p.of != null).map(p => p.of));
    if (broken.size) { bars.forEach(b => { b.parts = b.parts.filter(p => !broken.has(p.of)); }); bars.filter(b => !b.parts.length).forEach(b => { yard.find(s => s.len === b.len).n++; }); bars = bars.filter(b => b.parts.length); }
    // use the shortest bar that will do
    bars.forEach(b => {
      const used = b.len - free(b, job), s = yard.filter(s => s.n > 0 && s.len < b.len && s.len >= used).at(-1);
      if (s) { s.n--; yard.find(q => q.len === b.len).n++; b.len = s.len; }
    });
    bars.forEach(b => { b.parts.sort((x, y) => y.len - x.len || x.id - y.id); b.left = Math.max(0, free(b, job)); b.like = pattern(b); });
    bars.sort((x, y) => x.left - y.left || (x.like < y.like ? -1 : x.like > y.like ? 1 : 0));
    let pack = 0, held = 0; bars.forEach((b, i) => { if (!i || !job.bundle.on || bars[i - 1].like !== b.like || held >= job.bundle.max) { pack++; held = 0; } b.pack = pack; held++; });
    const metres = bars.reduce((s, b) => s + b.len, 0), net = bars.reduce((s, b) => s + b.parts.reduce((a, p) => a + p.len, 0), 0), gone = new Map();
    miss.forEach(p => gone.set(p.of ?? p.id, p.full));
    return {
      bars, n: bars.length, metres, waste: metres ? 1 - net / metres : 0, scrap: metres - net, long: Math.max(0, ...bars.map(b => b.left)), runs: pack,
      welds: bars.reduce((s, b) => s + b.parts.filter(p => p.no > 1).length, 0), gone: [...gone.values()],
      rank: [[...gone.values()].reduce((a, b) => a + b, 0), metres, job.bundle.on ? pack : 0, -Math.max(0, ...bars.map(b => b.left))]
    };
  }

  const START = [[3900, 4], [7200, 3], [2450, 6], [5100, 4], [1700, 5]], MOST = 24;
  const YARDS = { 6000: () => [[6000, '']], 12000: () => [[12000, '']], both: () => [[12000, ''], [6000, '']], own: () => ownRows };
  const list = $('cut-list'), rack = $('rack'), kerf = $('kerf'), msg = $('cut-msg'), note = $('cut-note'), again = $('again'), ownBox = $('own-box'), ownList = $('own-list');
  const spOn = $('sp-on'), spMin = $('sp-min'), spMax = $('sp-max'), buOn = $('bu-on'), buMax = $('bu-max');
  const rowsOf = METHODS.map(m => $(m[0])), board = document.querySelector('.board'), stockBtns = [...document.querySelectorAll('[data-stock]')];
  let lines = START.map(l => [...l]), ownRows = [[12000, ''], [7500, 2], [4200, 3]], stock = '12000', job = null, plans = [], shown = 0, timers = [], seen = false, chips = new Map();
  const between = (v, lo, hi, or) => Math.max(lo, Math.min(hi, Math.round(+v) || or));

  function read() {
    const cut = Math.max(0, Math.min(20, Math.round(+kerf.value) || 0)), counts = new Map();
    YARDS[stock]().forEach(([len, n]) => { if (len >= 500 && len <= 24000 && n !== 0) counts.set(len, (counts.get(len) || 0) + (n === '' ? Infinity : n)); });
    const j = {
      cut, stock: [...counts].map(([len, n]) => ({ len, n })).sort((a, b) => b.len - a.len), parts: [], out: [],
      splice: { on: spOn.checked, min: between(spMin.value, 100, 6000, 1000), max: between(spMax.value, 1, 5, 1) }, bundle: { on: buOn.checked, max: +buMax.value }
    };
    const longest = j.stock[0]?.len || 0; let id = 0;
    lines.forEach(([len, q]) => { for (let i = 0; i < q && len > 0; i++) {
      const p = { id: id++, len, need: len + cut, full: len };
      if (len <= longest) { j.parts.push(p); continue; }
      const lens = j.splice.on && longest ? split(len, longest, j.splice) : null;
      lens ? j.parts.push(...piece(p, lens, cut)) : j.out.push(len);
    } });
    return j;
  }
  function work() {
    job = read(); plans = [];
    if (!job.stock.length) msg.textContent = t('noBar');
    else if (!job.parts.length && !job.out.length) msg.textContent = t('none');
    else if (job.parts.length > 160) msg.textContent = t('much');
    else plans = METHODS.map(([, f]) => finish(job, f(job)));
    return plans.length > 0;
  }
  const bestOf = () => plans.reduce((b, p, i) => compare(p.rank, plans[b].rank) < 0 ? i : b, 0);
  const tell = lens => { const n = new Map(); lens.forEach(l => n.set(l, (n.get(l) || 0) + 1)); return [...n].map(([l, c]) => `${c} × ${fmt(l)} mm`).join(', '); };

  /* colour by the length of the finished part, along the colours steel takes as it is tempered */
  const RAMP = [[206, 148, 44], [168, 84, 44], [122, 84, 166], [35, 84, 199]];
  function tint(k) { const p = k * (RAMP.length - 1), i = Math.min(RAMP.length - 2, Math.floor(p)), f = p - i; return `rgb(${RAMP[i].map((v, c) => Math.round(v + (RAMP[i + 1][c] - v) * f))})`; }

  // where every bar lies: a bundle is stacked close, single bars keep their distance
  function lay(plan, most) {
    const small = rack.clientWidth < 520, low = innerHeight < 800 && !small, h = low ? most > 10 ? 22 : 26 : most > 10 ? small ? 26 : 30 : 34, y = []; let at = 0;
    for (let n = 0; n < Math.min(MOST, Math.max(most, plan.n)); n++) { const b = plan.bars[n], next = plan.bars[n + 1]; y.push(at); at += h + (b && next && b.pack === next.pack ? 2 : small ? 7 : 9); }
    return { h, y, tall: at };
  }
  function draw(i, quick) {
    shown = i;
    rowsOf.forEach((r, k) => { r.setAttribute('aria-pressed', k === i); });
    const plan = plans[i]; if (!plan) return;
    const most = Math.min(MOST, Math.max(...plans.map(p => p.n))), gut = job.bundle.on ? rack.clientWidth < 520 ? 38 : 54 : 0, W = rack.clientWidth - gut;
    const { h, y } = lay(plan, most), longest = Math.max(job.stock[0].len, 1), sizes = [...new Set(job.parts.map(p => p.full))].sort((a, b) => a - b);
    rack.style.height = Math.max(...plans.map(p => lay(p, most).tall)) + 'px'; rack.classList.toggle('atonce', !!quick);
    while (rack.querySelectorAll('.stock').length < most) { const s = el('div', 'stock'); s.append(el('span')); rack.prepend(s); }
    [...rack.querySelectorAll('.stock')].forEach((s, n) => {
      const b = plan.bars[n]; s.hidden = n >= most; if (n >= most) return;
      const w = b ? b.len / longest * W : W, px = b ? b.left / longest * W : W;
      s.style.transform = `translate(${gut}px, ${y[n]}px)`; s.style.width = w + 'px'; s.style.height = h + 'px'; s.classList.toggle('free', !b);
      s.firstChild.textContent = !b ? t('keep') : px > 50 ? fmt(b.left) : '';
    });
    // the bracket at the side of a bundle
    rack.querySelectorAll('.pack-of').forEach(e => e.remove());
    if (job.bundle.on) for (let n = 0; n < Math.min(plan.n, MOST);) {
      let k = n; while (k + 1 < Math.min(plan.n, MOST) && plan.bars[k + 1].pack === plan.bars[n].pack) k++;
      if (k > n) { const e = el('div', 'pack-of', `${k - n + 1}×`); e.style.cssText = `width:${gut - 6}px;height:${y[k] + h - y[n]}px;transform:translateY(${y[n]}px)`; rack.append(e); }
      n = k + 1;
    }
    const old = new Map(chips); chips = new Map();
    plan.bars.slice(0, MOST).forEach((b, n) => {
      let x = 0;
      b.parts.forEach(p => {
        let c = old.get(p.id); old.delete(p.id);
        if (!c) { c = el('div'); c.append(el('span')); c.style.transform = `translate(${gut + x / longest * W}px, ${rack.offsetHeight + 20}px)`; c.className = 'piece'; rack.append(c); c.offsetWidth; }
        const px = p.len / longest * W - 2, k = sizes.length > 1 ? sizes.indexOf(p.full) / (sizes.length - 1) : 1, name = p.of != null && px > 104 ? ` ${t('joint')}${p.no}` : '';
        c.className = 'piece' + (p.of != null ? (p.last ? '' : ' jr') + (p.no > 1 ? ' jl' : '') : '');
        c.style.width = Math.max(1, px) + 'px'; c.style.height = h + 'px'; c.style.background = tint(k < .2 ? k : .05 + k * .95); c.style.color = k < .2 ? '#12161d' : '#fff';
        c.style.transitionDelay = quick || still ? '0s' : n * .022 + 's';
        c.style.transform = `translate(${gut + x / longest * W}px, ${y[n]}px)`;
        c.firstChild.textContent = px > (p.of != null ? 54 : 42) ? fmt(p.len) + name : '';
        x += p.need; chips.set(p.id, c);
      });
    });
    old.forEach(c => c.remove());
    $('t-bars').textContent = plan.n; $('t-scrap').textContent = `${fmt(plan.scrap / 1000, 1)} m`; $('t-waste').textContent = share(plan.waste); $('t-welds').textContent = plan.welds; $('t-runs').textContent = plan.runs;
    $('t-welds').parentNode.hidden = !job.splice.on; $('t-runs').parentNode.hidden = !job.bundle.on;
    msg.textContent = [job.out.length && (job.splice.on ? t('cant') : t('long'))(tell(job.out)), plan.gone.length && t('ran')(tell(plan.gone)), plan.n > MOST && t('much')].filter(Boolean).join(' ');
    note.textContent = [plan.welds && t('slant'), job.bundle.on && (plan.runs < plan.n ? t('packs') : t('alone'))].filter(Boolean).join(' ');
    rack.setAttribute('aria-label', [t('rack')(plan.n, fmt(plan.waste * 100, 1)), job.splice.on && `${plan.welds} ${t('welds')}`, job.bundle.on && `${plan.runs} ${t('runs')}`].filter(Boolean).join(', '));
  }
  const share = w => lang === 'tr' ? `%${fmt(w * 100, 1)}` : `${fmt(w * 100, 1)}%`;
  function score(upTo) {
    const b = plans.length ? bestOf() : -1; board.classList.toggle('with-runs', !!job && job.bundle.on);
    rowsOf.forEach((r, i) => {
      const p = i <= upTo ? plans[i] : null, [, n, w, u, l] = r.children;
      n.textContent = p ? p.n : ''; w.textContent = p ? share(p.waste) : ''; u.textContent = p ? p.runs : ''; l.textContent = p ? `${fmt(p.long)} mm` : '';
      r.classList.toggle('best', upTo >= plans.length - 1 && i === b); r.disabled = !p;
    });
  }
  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const wipe = () => { rack.querySelectorAll('.piece').forEach(c => c.remove()); chips = new Map(); };
  function clear() { score(-1); wipe(); note.textContent = ''; rack.querySelectorAll('.pack-of').forEach(e => e.remove()); rack.querySelectorAll('.stock').forEach(s => { s.hidden = true; }); ['t-bars', 't-scrap', 't-waste', 't-welds', 't-runs'].forEach(i => { $(i).textContent = '0'; }); }
  function race(known) {
    stop(); if (known !== true && !work()) return clear();
    if (still) { score(9); return draw(bestOf()); }
    score(0); draw(0);
    plans.forEach((_, i) => { if (i) timers.push(setTimeout(() => { score(i); draw(i); }, 1500 + (i - 1) * 1150)); });
    timers.push(setTimeout(() => { timers = []; score(9); draw(bestOf()); }, 1500 + (plans.length - 1) * 1150));
  }
  // fly: the parts come in from below again; otherwise they move from where they lie
  function settle(fly = true) { seen = true; stop(); if (!work()) return clear(); if (fly) wipe(); score(9); draw(bestOf()); }

  function rows(box, data, unit, most, any) {
    box.textContent = '';
    data.forEach((l, i) => {
      const li = el('li'), a = el('input'), b = el('input'), x = el('button', 'x');
      a.type = b.type = 'number'; a.inputMode = b.inputMode = 'numeric'; a.min = 1; b.min = 0; b.max = most; a.value = l[0]; b.value = l[1]; if (any) b.placeholder = t('any');
      a.setAttribute('aria-label', t(unit)); b.setAttribute('aria-label', t('qty')); x.type = 'button'; x.setAttribute('aria-label', `${t('drop')}: ${l[0]} mm`);
      a.addEventListener('input', () => { l[0] = Math.max(0, Math.round(+a.value || 0)); later(); });
      b.addEventListener('input', () => { l[1] = any && b.value.trim() === '' ? '' : Math.max(0, Math.min(most, Math.round(+b.value || 0))); later(); });
      x.addEventListener('click', () => { data.splice(i, 1); form(); settle(); });
      const m = el('span', '', 'mm ×'); li.append(a, m, b, x); box.append(li);
    });
  }
  const form = () => { rows(list, lines, 'len', 40); rows(ownList, ownRows, 'barLen', 99, true); };
  let wait; const later = () => { clearTimeout(wait); wait = setTimeout(settle, 350); };
  const add = (box, data, row) => { data.push(row); form(); const f = box.lastElementChild.firstChild; f.focus(); f.select(); settle(); };
  $('cut-add').addEventListener('click', () => add(list, lines, [2400, 2]));
  $('own-add').addEventListener('click', () => add(ownList, ownRows, [9000, '']));
  stockBtns.forEach(b => b.addEventListener('click', () => { stock = b.dataset.stock; stockBtns.forEach(o => o.setAttribute('aria-pressed', o === b)); ownBox.hidden = stock !== 'own'; settle(); }));
  const rules = () => { spMin.disabled = spMax.disabled = !spOn.checked; buMax.disabled = !buOn.checked; };
  [spOn, buOn, buMax].forEach(e => e.addEventListener('change', () => { rules(); settle(false); }));
  [kerf, spMin, spMax].forEach(e => e.addEventListener('input', later));
  rowsOf.forEach((r, i) => r.addEventListener('click', () => { stop(); score(9); draw(i); }));
  again.addEventListener('click', race);
  new IntersectionObserver((e, me) => { if (e.some(x => x.isIntersecting)) { me.disconnect(); if (!seen) { seen = true; race(plans.length > 0); } } }, { threshold: .4 }).observe(rack);
  let wide = 0; new ResizeObserver(() => { if (plans.length && Math.abs(rack.clientWidth - wide) > 1) { wide = rack.clientWidth; draw(shown, true); } }).observe(rack);
  redraw.push(() => { form(); if (!timers.length) { if (plans.length) { score(seen ? 9 : 0); draw(seen ? shown : 0, true); } else if (seen) settle(); } });
  rules();
  // the first plan lies there from the start, so nobody meets a row of zeros; the comparison runs when it comes into view
  if (work()) { rack.style.height = Math.max(...plans.map(p => lay(p, Math.min(MOST, Math.max(...plans.map(q => q.n)))).tall)) + 'px'; score(0); draw(0, true); }
}

/* ================= right click: about, show in the model ================= */
{
  const DIR = () => '../assets/images/tli-steel-inspector/' + (lang === 'tr' ? 'tr/' : ''), win = $('look-win'), link = win.querySelector('a'), list = $('look-list'), tabs = [...document.querySelectorAll('[data-look]')];
  // picture, where to look in it on a narrow screen, and the place of its line in the menu (left, top, width, height in percent)
  const row = y => [50.5, y, 15.63, 3.2];
  const STEPS = {
    shop: [['menu-shop', '60% 24%'], ['about-shop', '100% 42%', row(26)], ['model-shop', '52% 40%', row(29.2)]],
    parts: [['menu-parts', '60% 92%'], ['about-parts', '100% 42%', row(71.4)], ['model-parts', '78% 50%', row(74.6)]],
    site: [['menu-site', '60% 24%'], ['about-site', '100% 42%', row(26)], ['model-shop', '52% 40%', row(29.2)]],
    plates: [['menu-plates', '58% 100%'], ['model-plates', '55% 50%', [50.69, 83.25, 14.12, 3.6]]]
  };
  const narrow = matchMedia('(max-width: 760px)');   // there the About window is shown as two cuts: the piece and its history
  let kind = 'shop', at = 0, turn = 0;
  const words = () => t('look')[kind];
  function pic() {
    const me = ++turn, [name, spot] = STEPS[kind][at], old = link.querySelector('img:last-of-type'), cut = narrow.matches && name.startsWith('about'), src = DIR() + name + (cut ? '-m' : '') + '.webp';
    link.href = DIR() + name + '.webp'; win.querySelectorAll('.hole').forEach(h => h.remove());
    const holes = () => { if (at) return; STEPS[kind].slice(1).forEach((s, n) => { const h = el('button', 'hole'); h.type = 'button'; h.setAttribute('aria-label', words()[n + 1][0]); ['left', 'top', 'width', 'height'].forEach((k, i) => { h.style[k] = s[2][i] + '%'; }); h.addEventListener('click', () => go(n + 1)); win.append(h); }); };
    if (old.getAttribute('src') === src) { old.style.setProperty('--at', spot); old.alt = words()[at].join('. '); holes(); return; }
    const img = new Image(cut ? 1000 : 2000, cut ? 950 : 1250); img.src = src; img.className = cut ? 'cut' : ''; img.alt = words()[at].join('. '); img.style.setProperty('--at', spot);
    img.decode().catch(() => {}).then(() => {
      if (me !== turn) return;
      link.append(img); if (!still) img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }).onfinish = () => { if (me === turn) [...link.children].forEach(c => c !== img && c.remove()); }; else [...link.children].forEach(c => c !== img && c.remove());
      holes();
    });
  }
  function steps() {
    list.textContent = '';
    words().forEach(([name, text], n) => {
      const li = el('li'), b = el('button'); b.type = 'button'; b.setAttribute('aria-pressed', n === at); b.append(el('b', '', name), el('span', '', text));
      b.addEventListener('click', () => go(n)); li.append(b); list.append(li);
    });
  }
  function go(n) { at = n; [...list.querySelectorAll('button')].forEach((b, i) => b.setAttribute('aria-pressed', i === n)); pic(); }
  tabs.forEach(b => b.addEventListener('click', () => { kind = b.dataset.look; at = 0; tabs.forEach(o => o.setAttribute('aria-pressed', o === b)); steps(); pic(); }));
  narrow.addEventListener('change', pic); redraw.push(() => { steps(); pic(); }); steps(); pic();
}

/* ================= quick entry ================= */
{
  const HALL = window.TLI_HALL, prof = Object.keys(HALL.prof), BOOK = {};
  HALL.asm.forEach(a => { (BOOK[a[0]] ??= { n: 0, kg: a[1], p: prof[a[3][0][0]] }).n++; });
  const box = $('quick'), found = $('quick-found'), out = $('quick-out'), crew = $('quick-crew'), sum = $('quick-sum');
  const CREW = { fit: ['Hasan Yıldız', 'Serkan Polat', 'Murat Kaya'], weld: ['İbrahim Koç', 'Orhan Şahin', 'Yusuf Çetin'], blast: ['Recep Uslu', 'Cem Aksoy'], paint: ['Selim Acar', 'Tuncay Er'] };
  let who = new Set(['İbrahim Koç', 'Orhan Şahin']), last = 'weld';
  const opNow = () => document.querySelector('[name=q-op]:checked');

  function parse(text) {
    const got = new Map();
    for (const raw of text.split(/[\n,;\t]+/)) {
      const bit = raw.trim(); if (!bit) continue;
      const m = bit.match(/^(\S+?)(?:\s*[*xX×]\s*|\s+)(\d+)$/), list = m ? [[m[1], +m[2]]] : bit.split(/\s+/).map(q => [q, 1]);
      for (const [mark, n] of list) { const k = mark.toLocaleUpperCase('en'); got.set(k, (got.get(k) || 0) + n); }
    }
    return [...got].slice(0, 14);
  }
  function people() {
    const op = opNow().value;
    if (op !== last) { last = op; who = new Set(CREW[op].slice(0, op === 'blast' ? 1 : 2)); }
    crew.textContent = '';
    CREW[op].forEach(n => {
      const l = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = who.has(n);
      c.addEventListener('change', () => { c.checked ? who.add(n) : who.delete(n); go(); });
      l.append(c, el('span', '', n)); crew.append(l);
    });
  }
  function go() {
    found.textContent = ''; out.textContent = '';
    const marks = parse(box.value); let n = 0, kg = 0, kinds = 0;
    marks.forEach(([m, q]) => {
      const b = BOOK[m], tr = found.insertRow(), take = b ? Math.min(q, b.n) : 0;
      tr.insertCell().textContent = m; tr.insertCell().textContent = b ? b.p : '';
      tr.insertCell().textContent = b ? `${take} ${t('pcs')}` : '';
      const c = tr.insertCell(); c.textContent = !b ? t('unknown') : q > b.n ? t('only')(b.n) : `${fmt(take * b.kg)} kg`;
      if (!b || q > b.n) tr.className = 'odd';
      if (b) { n += take; kg += take * b.kg; kinds++; }
    });
    if (!n) { sum.textContent = t('nothing'); return; }
    sum.textContent = t('sum')(n, kinds, fmt(kg / 1000, 2));
    const names = [...who]; if (!names.length) { out.append(el('p', '', t('nobody'))); return; }
    const op = opNow().closest('label').textContent.trim(), extra = $('q-extra').checked, tb = el('table'); out.append(tb);
    const day = new Date().toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB');
    names.forEach(p => {
      const tr = tb.insertRow(); const th = el('th', '', p); th.scope = 'row'; tr.append(th);
      const share = n / names.length;
      [`${op}, ${day}, ${t(extra ? 'extra' : 'normal')}`, `${fmt(share, Number.isInteger(share) ? 0 : 1)} ${t('pcs')}`, `${fmt(kg / names.length / 1000, 2)} t`].forEach(v => { tr.insertCell().textContent = v; });
    });
  }
  box.addEventListener('input', go);
  document.querySelectorAll('[name=q-op], [name=q-time]').forEach(r => r.addEventListener('change', () => { people(); go(); }));
  redraw.push(() => { people(); go(); });
}

/* ================= a paint system ================= */
{
  // the catalogue the program starts with: solids %, loss %, price per litre
  const PAINT = [
    { en: 'Red oxide primer', tr: 'Paslanmaz astar (antipas)', c: '#a3231f', vs: 55, loss: 25, p: 320 },
    { en: 'Synthetic paint, white', tr: 'Normal sentetik boya, beyaz', c: '#f8fafc', vs: 52, loss: 25, p: 280 },
    { en: 'Epoxy primer, light grey', tr: 'Epoksi astar, açık gri', c: '#94a3b8', vs: 65, loss: 30, p: 410 },
    { en: 'Epoxy mid coat, anthracite', tr: 'Epoksi ara kat, antrasit', c: '#475569', vs: 72, loss: 30, p: 440 },
    { en: 'Polyurethane top coat, blue', tr: 'Poliüretan son kat, mavi', c: '#0284c7', vs: 60, loss: 30, p: 520 }
  ];
  const AREA = 1167.76, LABOUR = 45;                                  // the sample hall, and the blasting and labour of its system
  const box = $('coats'), bar = $('coat-bar'), plus = $('coat-add');
  let coats = [{ k: 2, um: 80, p: 410 }, { k: 4, um: 60, p: 520 }];
  const need = c => c.um / (10 * PAINT[c.k].vs) * (1 + PAINT[c.k].loss / 100);
  function figures() {
    const um = coats.reduce((s, c) => s + c.um, 0), lt = coats.reduce((s, c) => s + need(c), 0), money = coats.reduce((s, c) => s + need(c) * c.p, 0) + LABOUR;
    $('p-um').textContent = `${fmt(um)} µm`; $('p-lt').textContent = `${fmt(lt, 3)} ${t('litre')}`; $('p-tl').textContent = `${fmt(money, 2)} ₺`;
    $('p-all').textContent = `${fmt(lt * AREA, 1)} ${t('litre')}`; $('p-sum').textContent = `${fmt(money * AREA)} ₺`;
    bar.textContent = '';
    [...coats].reverse().forEach(c => { const d = el('div'); d.style.cssText = `height:${Math.max(18, c.um * .95)}px;background:${PAINT[c.k].c};color:${c.k === 1 || c.k === 2 ? '#12161d' : '#fff'}`; d.append(el('span', '', PAINT[c.k][lang]), el('span', '', `${c.um} µm`)); bar.append(d); });
    const s = el('div', 'base'); s.append(el('span', '', t('steel'))); bar.append(s);
  }
  function rows() {
    box.textContent = '';
    coats.forEach((c, i) => {
      const li = el('li'), top = el('div'), sel = el('select'), um = el('input'), val = el('output'), pr = el('input'), low = el('div'), cur = el('label', 'cur');
      PAINT.forEach((p, k) => { const o = el('option', '', p[lang]); o.value = k; o.selected = k === c.k; sel.append(o); });
      sel.setAttribute('aria-label', `${t('coat')} ${i + 1}`);
      um.type = 'range'; um.min = 20; um.max = 160; um.step = 5; um.value = c.um; um.setAttribute('aria-label', t('micron')); val.textContent = `${c.um} µm`;
      pr.type = 'number'; pr.min = 0; pr.value = c.p; pr.setAttribute('aria-label', t('price')); cur.append(pr, el('span', '', '₺/L'));
      sel.addEventListener('change', () => { c.k = +sel.value; c.p = PAINT[c.k].p; pr.value = c.p; figures(); });
      um.addEventListener('input', () => { c.um = +um.value; val.textContent = `${c.um} µm`; figures(); });
      pr.addEventListener('input', () => { c.p = Math.max(0, +pr.value || 0); figures(); });
      top.append(sel); if (coats.length > 1) { const x = el('button', 'x'); x.type = 'button'; x.setAttribute('aria-label', `${t('drop')}: ${PAINT[c.k][lang]}`); x.addEventListener('click', () => { coats.splice(i, 1); rows(); figures(); }); top.append(x); }
      low.append(um, val, cur); li.append(top, low); box.append(li);
    });
    plus.disabled = coats.length >= 4;
  }
  plus.addEventListener('click', () => { coats.splice(-1, 0, { k: 3, um: 60, p: 440 }); rows(); figures(); });
  redraw.push(() => { rows(); figures(); });
}

window.TLIDemos = { el, fmt, redraw, lang: () => lang, setLang(l) { lang = l === 'tr' ? 'tr' : 'en'; redraw.forEach(f => f()); } };
})();
