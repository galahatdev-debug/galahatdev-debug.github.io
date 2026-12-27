// My Alarm, live: it is seven o'clock, the phone rings, and the visitor has to stop it the way the app asks.
// Three of the app's tasks run here (maths, pattern, shake), then the wake-up test. The sky follows: night until the task is done.
// Needs a section.alarm with .ph (the phone) and .pick (the task buttons). If nobody touches it, it shows itself how it works.
(() => {
const section = document.querySelector('.alarm'), phone = section && section.querySelector('.ph');
if (!phone) return;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, touchy = matchMedia('(hover: none)').matches;
const buttons = [...section.querySelectorAll('.pick [data-task]')], hint = section.querySelector('.hint');
const wait = ms => new Promise(r => setTimeout(r, ms));
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/* ---------- the phone ---------- */
phone.textContent = '';
const scr = el('div', 'scr'), bar = el('div', 'bar'), clock = el('span', '', '7:00'), body = el('div', 'body'), finger = el('i', 'finger');
bar.append(clock, el('i', 'cam'));
bar.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 46 14" aria-hidden="true"><g fill="currentColor"><path d="M0 14V10h2.6v4zM4 14V7h2.6v7zM8 14V4h2.6v10zM12 14V1h2.6v13z"/><rect x="20" y="1.5" width="22" height="11.5" rx="3.4"/><rect x="43.2" y="5" width="2.2" height="4.6" rx="1"/></g></svg>');
finger.hidden = true;
scr.append(bar, body, finger); phone.append(scr); phone.classList.add('live');

// sideways strokes belong to the phone. Left to the browser, a quick release counts as a page fling, and the next tap only stops that fling
let stroke = null;
scr.addEventListener('touchstart', e => { const t = e.touches[0]; stroke = { x: t.clientX, y: t.clientY, own: false }; }, { passive: true });
scr.addEventListener('touchmove', e => {
  if (!stroke) return; const t = e.touches[0];
  if (!stroke.own) stroke.own = Math.abs(t.clientX - stroke.x) > Math.abs(t.clientY - stroke.y);
  if (stroke.own && e.cancelable) e.preventDefault();
}, { passive: false });

let task = 'maths', state = 'sleep', run = 0, ghost = null, seen = false, tries = 0;
const sky = v => section.style.setProperty('--p', v);
const say = t => { if (hint) hint.textContent = t; };
let handled = false; section.addEventListener('pointerdown', () => { handled = true; }, true);      // the real phone shakes only for somebody who plays along
const buzz = p => { try { handled && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate(p); } catch { /* not allowed here */ } };
function show(name, ...nodes) { state = name; body.replaceChildren(...nodes); body.className = 'body ' + name; scr.classList.toggle('dawn', name === 'morning'); }
function head(time) {
  const h = el('div', 'hd'), snooze = el('button', 'snooze', 'Snooze');
  snooze.type = 'button';
  snooze.addEventListener('click', () => { nudge(snooze); snooze.textContent = 'Not today'; });
  h.append(el('b', '', time), snooze); clock.textContent = time.replace(/^0/, ''); return h;
}
const nudge = e => { if (!still) e.animate([{ transform: 'none' }, { transform: 'translateX(-.35em)' }, { transform: 'translateX(.3em)' }, { transform: 'translateX(-.15em)' }, { transform: 'none' }], { duration: 320 }); buzz(60); };
function dial(cls, inner) {
  const d = el('div', 'dial ' + cls);
  let t = ''; for (let i = 0; i < 60; i++) t += `<line x1="50" y1="3" x2="50" y2="${i % 5 ? 7.4 : 9.4}" transform="rotate(${i * 6} 50 50)"/>`;
  d.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${t}<circle cx="50" cy="50" r="37"/></svg>`;
  const c = el('div', 'in'); c.append(...inner); d.append(c);
  const lines = d.querySelectorAll('line');
  d.fill = k => lines.forEach((l, i) => l.classList.toggle('on', i < Math.round(k * 60)));
  return d;
}

/* ---------- ringing ---------- */
const ringing = on => phone.classList.toggle('ringing', on && !still);
function sleep() {
  run++; ringing(false); sky(0); tries = 0;
  const go = el('button', 'big', 'Skip to 07:00'); go.type = 'button'; go.addEventListener('click', () => { stopGhost(); ring(); });
  const n = el('div', 'night'); n.append(el('b', '', '06:59'), el('span', '', 'Alarm in 1 minute'));
  clock.textContent = '6:59'; show('sleep', n, go); say('The alarm is set for seven.');
}
function ring(again) {
  const mine = ++run; sky(0.1); ringing(true); buzz([260, 140, 260, 140, 260]); sound();
  ({ maths, pattern, shake, sort, pairs, capital })[task](mine, again);
}
function solved(mine) {
  if (mine !== run) return;
  ringing(false); hush(); buzz(30); sky(0.52); test();
}

/* ---------- maths ---------- */
function maths(mine, again) {
  let q = 0; const total = 2, card = el('div', 'card'), count = el('small'), sum = el('b'), box = el('div', 'answer'), keys = el('div', 'keys');
  let answer = 0, typed = '';
  const ask = () => {
    const a = 3 + Math.random() * 7 | 0, b = 2 + Math.random() * 5 | 0, c = 4 + Math.random() * 15 | 0;
    answer = a * b + c; typed = ''; count.textContent = `Question ${q + 1} of ${total}`; sum.textContent = `(${a} × ${b}) + ${c}`; draw();
  };
  const draw = () => { box.textContent = typed || 'Type your answer'; box.classList.toggle('empty', !typed); };
  const press = k => {
    if (mine !== run) return;
    if (k === 'back') typed = typed.slice(0, -1);
    else if (k === 'ok') {
      if (!typed) return;
      if (+typed === answer) { q++; sky(0.1 + 0.4 * q / total); if (q === total) return solved(mine); card.classList.add('good'); setTimeout(() => card.classList.remove('good'), 350); return ask(); }
      nudge(box); typed = '';
    } else if (typed.length < 3) typed += k;
    draw();
  };
  for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'ok']) {
    const b = el('button', k === 'ok' ? 'ok' : k === 'back' ? 'back' : '', k === 'ok' ? '✓' : k === 'back' ? '⌫' : k);
    b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-label', { ok: 'Check the answer', back: 'Delete' }[k] || k);
    b.addEventListener('click', () => press(k)); keys.append(b);
  }
  card.append(count, sum); show('ring maths', head(again ? '07:06' : '07:00'), card, box, keys); ask();
  say('Two sums stop it. Use the keys on the phone.');
  maths.solve = () => String(answer); maths.press = press;
}

/* ---------- pattern ---------- */
function pattern(mine, again) {
  const grid = el('div', 'tiles'), title = el('div', 'title'), line = el('small'), name = el('b', '', 'Repeat the pattern'); title.append(name, line);
  const tiles = Array.from({ length: 9 }, (_, i) => { const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', `Tile ${i + 1}`); b.addEventListener('click', () => press(i)); grid.append(b); return b; });
  let order = [], at = 0, open = false;
  const light = async (i, cls = 'lit', ms = 330) => { tiles[i].classList.add(cls); await wait(ms); tiles[i].classList.remove(cls); };
  async function play() {
    open = false; at = 0; line.textContent = 'Watch'; grid.classList.add('watch'); await wait(700);
    for (const i of order) { if (mine !== run) return; await light(i, 'lit', 420); await wait(140); }
    if (mine !== run) return;
    grid.classList.remove('watch'); line.textContent = 'Now you'; open = true;
  }
  async function press(i) {
    if (!open || mine !== run) return;
    if (i !== order[at]) { open = false; buzz(80); await light(i, 'bad', 420); return play(); }
    light(i); at++; line.textContent = `${at} of ${order.length}`; sky(0.1 + 0.4 * at / order.length);
    if (at === order.length) { open = false; await wait(420); solved(mine); }
  }
  while (order.length < 4) { const n = Math.random() * 9 | 0; if (n !== order[order.length - 1]) order.push(n); }
  show('ring pattern', head(again ? '07:06' : '07:00'), title, grid); say('Watch the tiles, then tap them in the same order.'); play();
  pattern.solve = () => ({ order, ready: () => open, tiles });
}

/* ---------- shake: the phone itself where it can feel it, otherwise a drag from side to side ---------- */
function shake(mine, again) {
  const pct = el('b', '', '0'), d = dial('cy', [pct, el('small', '', 'PERCENT')]), title = el('div', 'title'), line = el('small');
  title.append(el('b', '', 'Shake it awake'), line);
  show('ring shake', head(again ? '07:06' : '07:00'), title, d, el('p', 'tell', touchy ? 'Shake your phone' : 'Hold the phone and shake it'));
  line.textContent = 'Keep going until it stops';
  say(touchy ? 'Shake the phone in your hand, or swipe left and right on the screen.' : 'Take the phone with the mouse and shake it left and right.');
  let sum = 0, shown = 0, last = performance.now(), x0 = null, dir = 0, lastX = 0;
  const add = v => { sum = Math.min(100, sum + v); };
  const motion = e => { const a = e.acceleration && e.acceleration.x != null ? e.acceleration : null; if (!a) return; const f = Math.hypot(a.x, a.y, a.z); if (f > 9) add(Math.min(3, f / 9)); };
  addEventListener('devicemotion', motion);
  const down = e => { x0 = lastX = e.clientX; dir = 0; stopGhost(); try { scr.setPointerCapture(e.pointerId); } catch { /* synthetic */ } };
  const move = e => {
    if (x0 === null) return;
    const dx = e.clientX - lastX, now = Math.sign(dx);
    if (Math.abs(dx) > 2) { if (now !== dir) { dir = now; add(1.9); } add(Math.min(.7, Math.abs(dx) / 60)); lastX = e.clientX; }
    phone.style.transform = `translateX(${Math.max(-46, Math.min(46, (e.clientX - x0) * .5))}px) rotate(${Math.max(-5, Math.min(5, (e.clientX - x0) * .05))}deg)`;
  };
  const up = () => { x0 = null; phone.style.transform = ''; };
  scr.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const end = () => { removeEventListener('devicemotion', motion); scr.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); up(); };
  (function tick(ms) {
    if (mine !== run || !d.isConnected) return end();
    const dt = Math.min(.1, (ms - last) / 1000); last = ms;
    if (sum < 100) sum = Math.max(0, sum - 3 * dt);  // it slips back when you stop
    shown += (sum - shown) * .25; pct.textContent = Math.round(shown); d.fill(shown / 100); sky((0.1 + 0.4 * shown / 100).toFixed(3));
    if (sum >= 100 && shown > 99) { end(); return solved(mine); }
    requestAnimationFrame(tick);
  })(last);
  shake.solve = () => add(4.5);
}

/* ---------- sort: nine numbers, the smallest first ---------- */
function sort(mine, again) {
  const N = 9, grid = el('div', 'tiles nums'), title = el('div', 'title'), line = el('small'); title.append(el('b', '', 'Smallest first'), line);
  const nums = new Set(); while (nums.size < N) nums.add(1 + Math.random() * 98 | 0);
  const order = [...nums].sort((a, b) => a - b); let at = 0;
  const count = () => { line.textContent = `${at} of ${N}`; };
  const tiles = new Map([...nums].map(n => { const b = el('button', '', n); b.type = 'button'; b.addEventListener('click', () => press(n, b)); grid.append(b); return [n, b]; }));
  function press(n, b) {
    if (mine !== run || b.classList.contains('lit')) return;
    if (n !== order[at]) { nudge(b); b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 420); return; }
    b.classList.add('lit'); at++; count(); sky(0.1 + 0.4 * at / N); if (at === N) setTimeout(() => solved(mine), 380);
  }
  count(); show('ring sort', head(again ? '07:06' : '07:00'), title, grid); say('Tap the numbers from the smallest to the largest.');
  sort.solve = () => order.map(n => tiles.get(n));
}

/* ---------- pairs: three pairs, shown for a moment ---------- */
const SHAPES = [['Triangle', 'M12 4 21 20H3z'], ['Square', 'M5 5h14v14H5z'], ['Circle', 'M12 3.5a8.5 8.5 0 1 0 .01 0z'], ['Diamond', 'M12 2.5 21 12l-9 9.5L3 12z'], ['Plus', 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z']];
function pairs(mine, again) {
  const grid = el('div', 'tiles cards'), title = el('div', 'title'), line = el('small'); title.append(el('b', '', 'Open the pairs'), line);
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const some = mix([...SHAPES]).slice(0, 3), deck = mix([...some, ...some]); let up = [], found = 0, open = false;
  const face = (c, on) => { c.b.classList.toggle('up', on); c.b.setAttribute('aria-label', (window.T || String)(on ? c.name : `Card ${c.i + 1}`)); };
  const cards = deck.map(([name, d], i) => {
    const b = el('button'), c = { b, name, i }; b.type = 'button'; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    b.addEventListener('click', () => press(c)); grid.append(b); face(c, true); return c;
  });
  async function press(c) {
    if (!open || mine !== run || up.includes(c) || c.done) return;
    face(c, true); up.push(c); if (up.length < 2) return;
    const [a, b] = up; open = false; up = [];
    if (a.name === b.name) { await wait(260); a.done = b.done = true; a.b.classList.add('lit'); b.b.classList.add('lit'); found++; line.textContent = `${found} of 3`; sky(0.1 + 0.4 * found / 3); if (found === 3) { await wait(420); return solved(mine); } }
    else { await wait(620); if (mine !== run) return; nudge(a.b); nudge(b.b); face(a, false); face(b, false); }
    open = true;
  }
  line.textContent = 'Watch'; show('ring pairs', head(again ? '07:06' : '07:00'), title, grid); say('Look at the cards, then open the ones that match.');
  wait(2300).then(() => { if (mine !== run) return; cards.forEach(c => face(c, false)); line.textContent = 'Now you'; open = true; });
  pairs.solve = () => ({ ready: () => open, order: [...cards].sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0).map(c => c.b) });
}

/* ---------- capitals: two countries, three cities each ---------- */
const CAPITALS = [['Japan', 'Tokyo', 'Osaka', 'Seoul'], ['Norway', 'Oslo', 'Bergen', 'Malmö'], ['Peru', 'Lima', 'Quito', 'La Paz'], ['Canada', 'Ottawa', 'Toronto', 'Vancouver'], ['Australia', 'Canberra', 'Sydney', 'Melbourne'], ['Switzerland', 'Bern', 'Zurich', 'Geneva'], ['Morocco', 'Rabat', 'Casablanca', 'Marrakesh'], ['Brazil', 'Brasília', 'Rio de Janeiro', 'São Paulo']];
function capital(mine, again) {
  const total = 2, title = el('div', 'title'), line = el('small'), name = el('b'), list = el('div', 'cities'), left = [...CAPITALS]; let q = 0, right = null; title.append(line, name);
  const ask = () => {
    const [land, ...towns] = left.splice(Math.random() * left.length | 0, 1)[0]; name.textContent = land; line.textContent = `Question ${q + 1} of ${total}`; list.replaceChildren();
    towns.map((t, i) => ({ t, ok: !i, r: Math.random() })).sort((a, b) => a.r - b.r).forEach(({ t, ok }) => {
      const b = el('button', '', t); b.type = 'button'; if (ok) right = b; list.append(b);
      b.addEventListener('click', async () => {
        if (mine !== run || list.classList.contains('shut')) return;
        if (!ok) { b.classList.add('bad'); nudge(b); b.disabled = true; return; }
        list.classList.add('shut'); b.classList.add('lit'); q++; sky(0.1 + 0.4 * q / total); await wait(520); if (mine !== run) return; list.classList.remove('shut'); if (q === total) solved(mine); else ask();
      });
    });
  };
  show('ring capital', head(again ? '07:06' : '07:00'), title, el('p', 'which', 'Which city is the capital?'), list); ask(); say('Two right answers stop it.');
  capital.solve = () => right;
}

/* ---------- a few minutes later: the wake-up test ---------- */
function test() {
  const mine = ++run, SEC = 12, num = el('b', '', SEC), d = dial('bl', [num, el('small', '', 'SECONDS')]);
  const pad = el('div', 'pad'), knob = el('button', 'knob', '×'); knob.type = 'button'; knob.setAttribute('aria-label', 'Joystick: swipe it, or press Enter, to prove you are awake'); pad.append(knob);
  show('test', d, el('b', 'red', 'Wake-up test'), el('p', '', 'Swipe the joystick to prove you are awake. Otherwise the alarm rings again.'), pad);
  clock.textContent = '7:05'; d.fill(1); say('Five minutes later it checks that you are still up. Swipe the joystick.');
  const awake = () => { if (mine === run) morning(); };
  let from = null;
  knob.addEventListener('pointerdown', e => { stopGhost(); from = [e.clientX, e.clientY]; try { knob.setPointerCapture(e.pointerId); } catch { /* synthetic */ } });
  knob.addEventListener('pointermove', e => {
    if (!from) return;
    const dx = e.clientX - from[0], dy = e.clientY - from[1], l = Math.hypot(dx, dy) || 1, max = pad.clientWidth * .34, k = Math.min(1, max / l);
    knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
    if (l > max) { from = null; awake(); }
  });
  const back = () => { from = null; knob.style.transform = ''; };
  knob.addEventListener('pointerup', back); knob.addEventListener('pointercancel', back);
  knob.addEventListener('keydown', e => { if (/^(Enter| |Arrow.*)$/.test(e.key)) { e.preventDefault(); awake(); } });
  test.solve = async () => { if (!still) { knob.style.transition = 'transform .5s'; knob.style.transform = `translateY(${-pad.clientWidth * .34}px)`; await wait(520); } awake(); };
  const t0 = performance.now();
  (function tick(ms) {
    if (mine !== run) return;
    const left = Math.max(0, SEC - (ms - t0) / 1000); num.textContent = Math.ceil(left); d.fill(left / SEC);
    if (left > 0) return void requestAnimationFrame(tick);
    tries++; ring(true); say('You fell asleep again, so it rings again.');
  })(t0);
}

/* ---------- morning ---------- */
function morning() {
  run++; ringing(false); hush(); sky(1); buzz([20, 60, 20]); clock.textContent = '7:05';
  const n = el('div', 'morn'), again = el('button', 'big', 'Ring it again'); again.type = 'button';
  n.append(el('b', '', '07:05'), el('strong', '', 'Good morning'), el('span', '', tries ? 'You are up, on the second try.' : 'You are up. The alarm is off.'));
  again.addEventListener('click', () => { stopGhost(); ring(); });
  show('morning', n, again); say('Pick another task and try again.');
}

/* ---------- sound, only if asked for ---------- */
let audio = null, beat = 0, loud = false;
const speaker = section.querySelector('.sound');
function sound() {
  hush(); if (!loud || !audio) return;
  let i = 0; const beep = () => {
    const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
    o.type = 'triangle'; o.frequency.value = [784, 988, 1175, 988][i++ % 4];
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .3);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .32);
  };
  beep(); beat = setInterval(beep, 260);
}
function hush() { clearInterval(beat); beat = 0; }
if (speaker) speaker.addEventListener('click', () => {
  loud = !loud; speaker.setAttribute('aria-pressed', loud); speaker.lastElementChild.textContent = loud ? 'Sound on' : 'Sound off';
  if (loud) { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); if (state.startsWith('ring')) sound(); } else hush();
});

/* ---------- a finger that shows how, until the visitor takes over ---------- */
function stopGhost() { ghost = null; finger.hidden = true; }
async function tapOn(node) {
  const g = ghost, a = scr.getBoundingClientRect(), b = node.getBoundingClientRect(), k = scr.offsetWidth / a.width;
  finger.hidden = false; finger.style.transform = `translate(${(b.left + b.width / 2 - a.left) * k}px, ${(b.top + b.height / 2 - a.top) * k}px)`;
  await wait(430); if (ghost !== g) return; finger.classList.add('down'); node.click(); await wait(130); finger.classList.remove('down'); await wait(120);
}
async function demo() {
  const g = ghost = {}, on = () => ghost === g;
  if (state === 'sleep') { await wait(1500); if (!on()) return; ring(); }
  await wait(2800);                                      // time to read the heading and to start oneself
  while (on() && state.startsWith('ring')) {
    if (task === 'maths') { for (const k of maths.solve()) { if (!on()) return; await tapOn(body.querySelector(`[data-k="${k}"]`)); } if (!on()) return; await tapOn(body.querySelector('[data-k="ok"]')); await wait(500); }
    else if (task === 'pattern') { const p = pattern.solve(); while (on() && !p.ready()) await wait(120); for (const i of p.order) { if (!on()) return; await tapOn(p.tiles[i]); } await wait(700); }
    else { shake.solve(); await wait(90); }
  }
  finger.hidden = true;
  if (on() && state === 'test') { await wait(1900); if (on()) await test.solve(); }
  // it has shown how; now it rings for the visitor
  if (on() && state === 'morning') { await wait(2400); if (on()) { ring(); say('Your turn. Two sums stop it.'); } }
  if (on()) ghost = null;
}
section.addEventListener('pointerdown', e => { if (phone.contains(e.target)) stopGhost(); }, true);

// with a sum on the screen, people type on their own keyboard
addEventListener('keydown', e => {
  if (section.classList.contains('away') || task !== 'maths' || !state.startsWith('ring') || e.ctrlKey || e.altKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
  const k = e.key === 'Backspace' ? 'back' : e.key === 'Enter' ? (/^(BUTTON|A)$/.test(document.activeElement.tagName) ? '' : 'ok') : /^\d$/.test(e.key) ? e.key : '';
  if (!k) return; e.preventDefault(); stopGhost(); maths.press(k);
});

buttons.forEach(b => b.addEventListener('click', async () => {
  stopGhost(); task = b.dataset.task; buttons.forEach(x => x.setAttribute('aria-pressed', x === b));
  if (task === 'shake' && window.DeviceMotionEvent && DeviceMotionEvent.requestPermission) { try { await DeviceMotionEvent.requestPermission(); } catch { /* the drag still works */ } }
  tries = 0; ring();
  if (matchMedia('(max-width: 900px) and (min-height: 481px), (max-aspect-ratio: 1/1)').matches) phone.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
}));

// "Try it" beside a task further down: back up to the phone, with that task on it
document.querySelectorAll('[data-try]').forEach(a => a.addEventListener('click', () => {
  const b = buttons.find(x => x.dataset.task === a.dataset.try); if (!b) return;
  section.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); b.click(); b.focus({ preventScroll: true });
}));

sleep();
new IntersectionObserver(e => {
  const x = e[e.length - 1];
  section.classList.toggle('away', !x.isIntersecting);
  if (!x.isIntersecting) return hush();
  if (!seen && x.intersectionRatio > .55) { seen = true; if (still) ring(); else demo(); }
}, { threshold: [0, .6] }).observe(phone);
})();
