// QR SMS Forwarder, live: the phone at home and the phone you carry, side by side.
// Four scenes: pair, a text comes in, the answer goes out, a call rings. They play in a row until the visitor takes over.
(() => {
const box = document.querySelector('.bridge'); if (!box) return;
const T = window.T || (t => t);                            // only for the answer that is typed letter by letter; lang.js catches the rest
const [home, mine] = [...box.querySelectorAll('.ph')], air = box.querySelector('.air'), rows = [...air.querySelectorAll('code')], arrow = air.querySelector('.way'), hint = document.querySelector('.bridge-hint');
const picks = [...document.querySelectorAll('.pick [data-scene]')];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
const put = (parent, ...kids) => { parent.append(...kids); return parent; };

/* ---------- the two phones ---------- */
const SIG = '<svg viewBox="0 0 46 14" aria-hidden="true"><g fill="currentColor"><path d="M0 14V10h2.6v4zM4 14V7h2.6v7zM8 14V4h2.6v10zM12 14V1h2.6v13z"/><rect x="20" y="1.5" width="22" height="11.5" rx="3.4"/><rect x="43.2" y="5" width="2.2" height="4.6" rx="1"/></g></svg>';
function phone(ph) {
  ph.textContent = ''; const scr = el('div', 'scr'), bar = el('div', 'bar'), body = el('div', 'body'); bar.append(el('span', '', '9:41'), el('i', 'cam')); bar.insertAdjacentHTML('beforeend', SIG);
  scr.append(bar, body); ph.append(scr); ph.classList.add('live'); return { ph, scr, body, show(...k) { body.replaceChildren(...k); return k[0]; } };
}
const A = phone(home), B = phone(mine);

/* a code to look at: every pair gets its own, so this one opens nothing */
function code() {
  const n = 25, on = [], at = (x, y) => on[y * n + x]; let r = 20461;
  const rnd = () => (r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let v = rnd() < .48; const eye = (cx, cy, s) => { const d = Math.max(Math.abs(x - cx), Math.abs(y - cy)); if (d <= s) v = s === 4 ? d !== 4 && d !== 2 : d !== 1; };
    if (x === 6 || y === 6) v = (x + y) % 2 === 0; eye(18, 18, 2); eye(3, 3, 4); eye(n - 4, 3, 4); eye(3, n - 4, 4); on.push(v);
  }
  let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (at(x, y)) { let w = 1; while (x + w < n && at(x + w, y)) w++; d += `M${x} ${y}h${w}v1h${-w}z`; x += w; }
  return `<svg viewBox="-2 -2 29 29" aria-hidden="true"><rect x="-2" y="-2" width="29" height="29" rx="2.4" fill="#fff"/><path d="${d}" fill="#0b1526"/></svg>`;
}
const QR = code();
const pic = html => { const d = el('div', 'qr'); d.innerHTML = html; return d; };
const title = (a, b) => put(el('div', 'ttl'), el('b', '', a), el('small', '', b));
const bubble = (who, text, cls = '') => { const m = put(el('div', 'msg ' + cls)); if (who) m.append(el('small', '', who)); m.append(el('span', '', text)); return m; };

/* ---------- time that stops when another scene begins ---------- */
let run = 0, taken = false, scene = 0;
class Stop extends Error {}
const wait = (ms, me) => new Promise((ok, no) => setTimeout(() => me === run ? ok() : no(new Stop()), still ? Math.min(ms, 60) : ms));
const say = t => { if (hint) hint.textContent = t; };
const hex = () => Array.from({ length: 6 }, () => (Math.random() * 256 | 0).toString(16).padStart(2, '0')).join(' ');
rows.forEach(r => { r.textContent = hex(); });
async function send(dir, me) {                            // bytes run from one phone to the other
  air.dataset.dir = dir; air.classList.remove('fly'); void air.offsetWidth; air.classList.add('fly');
  const t0 = performance.now(); (function roll() { if (performance.now() - t0 > 900) return; rows.forEach(r => { r.textContent = hex(); }); setTimeout(roll, 70); })();
  await wait(820, me);
}
const charge = () => put(el('div', 'plug'), el('i'), el('span', '', 'Charging, 94%'));
const writer = () => put(el('div', 'field low'), el('span', '', 'Write a message'));
const pop = (e, from = 10) => { if (!still) e.animate([{ transform: `translateY(${from}px) scale(.96)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); return e; };
const press = async (b, me) => { b.classList.add('down'); await wait(260, me); b.classList.remove('down'); };

/* ---------- 1. pair ---------- */
async function pair(me) {
  say('One scan links the two phones. No account, no e-mail address.');
  air.className = 'air off';
  const qr = pic(QR); A.show(title('Pair a phone', 'Scan this code'), qr);
  const view = put(el('div', 'finder'), pic(QR), el('i')); B.show(title('Scan the code', 'on the phone at home'), view);
  await wait(1900, me); view.classList.add('found'); await wait(500, me);
  let ok; const yes = new Promise(r => { ok = r; }), allow = btn('big', 'Allow', () => ok()), ask = put(el('div', 'ask'), el('b', '', 'Link this phone?'), el('small', '', 'It will read your texts and calls'), allow);
  A.body.append(pop(ask)); say('The phone at home has to agree before anything is sent.');
  await Promise.race([yes, wait(taken ? 60000 : 1700, me)]); if (!taken) await press(allow, me);
  if (me !== run) throw new Stop();
  const done = () => put(el('div', 'linked'), pic('<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#2f7bea"/><path d="M12 21l6 6 11-13" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'), el('b', '', 'Linked'), el('small', '', 'The key stays on these two phones'));
  pop(A.show(done())); pop(B.show(done())); air.className = 'air'; await send('right', me); say('Linked. Only these two phones know the key.'); await wait(1500, me);
}

/* ---------- 2. a text comes in ---------- */
async function text(me) {
  air.className = 'air'; say('A text reaches the phone at home …');
  A.show(title('Phone at home', 'SIM 1 and SIM 2'), bubble('Mum, SIM 1', 'Call me tonight?', 'old'), charge()); B.show(title('Messages', 'from home'), bubble('Mum, SIM 1', 'Call me tonight?', 'old'), writer());
  await wait(700, me); A.body.lastChild.before(pop(bubble('NovaBank, SIM 1', 'Your code is 482\u00a0910'), -14)); await wait(700, me);
  await send('right', me);
  const m = bubble('NovaBank, SIM 1', 'Your code is 482\u00a0910'), copy = btn('chip', 'Copy 482 910', () => { copy.textContent = 'Copied'; }); m.append(copy); B.body.lastChild.before(pop(m)); say('… and a moment later the one in your pocket.');
  await wait(1500, me); if (!taken) { await press(copy, me); copy.click(); } await wait(1300, me);
}

/* ---------- 3. the answer goes out ---------- */
async function reply(me) {
  air.className = 'air'; say('Answer from your phone, and choose the SIM it leaves from.');
  A.show(title('Phone at home', 'SIM 1 and SIM 2'), bubble('Delivery, SIM 2', 'Are you at home?', 'old'), charge()); let sim = 2, ok; const sent = new Promise(r => { ok = r; });
  const sims = [1, 2].map(n => btn('sim', 'SIM ' + n, () => { sim = n; sims.forEach((b, i) => b.setAttribute('aria-pressed', i + 1 === n)); })); sims.forEach((b, i) => b.setAttribute('aria-pressed', i === 0)); if (taken) sims[1].click();
  const words = T('On my way, ten minutes.'), field = el('div', 'field', ''), go = btn('big', 'Send', () => ok()), pad = put(el('div', 'write'), put(el('div', 'sims'), ...sims), field, go);
  B.show(title('Delivery', 'Text from SIM 2'), bubble('', 'Are you at home?'), pad);
  await wait(900, me); if (!taken) { await press(sims[1], me); sims[1].click(); await wait(300, me); }
  for (let i = 1; i <= words.length; i++) { field.textContent = words.slice(0, i); await wait(34, me); }
  await Promise.race([sent, wait(taken ? 60000 : 700, me)]); if (!taken) await press(go, me);
  if (me !== run) throw new Stop();
  pad.remove(); B.body.append(pop(bubble('', words, 'out')), writer()); await send('left', me);
  A.body.lastChild.before(pop(bubble(`Sent as a text from SIM ${sim}`, words, 'out'))); say('The phone at home sends it as an ordinary text.'); await wait(2300, me);
}

/* ---------- 4. a call ---------- */
async function call(me) {
  air.className = 'air'; say('Someone calls the phone at home.');
  const card = (small, ...more) => put(el('div', 'ring'), el('i', 'face', 'EC'), el('b', '', 'Emily Carter'), el('small', '', small), ...more);
  A.show(card('Calling, SIM 1')); B.show(title('Messages', 'from home'), bubble('Mum, SIM 1', 'Call me tonight?', 'old'), writer()); home.classList.add('ringing'); await wait(800, me);
  await send('right', me); let ok; const act = new Promise(r => { ok = r; }), quiet = btn('big soft', 'Silence', () => ok('Silenced')), no = btn('big red', 'Reject', () => ok('Rejected'));
  B.show(card('Calling at home, SIM 1', put(el('div', 'two'), quiet, no))); mine.classList.add('ringing'); say('Silence or reject it from where you are.');
  let what = await Promise.race([act, wait(taken ? 60000 : 2200, me)]); if (!what) { await press(no, me); what = 'Rejected'; }
  if (me !== run) throw new Stop();
  mine.classList.remove('ringing'); B.show(card(`${what} by you`)); await send('left', me); home.classList.remove('ringing'); A.show(card(what === 'Rejected' ? 'Rejected from your phone' : 'Silenced from your phone')); say(what === 'Rejected' ? 'The phone at home hangs up.' : 'The phone at home goes quiet.'); await wait(2300, me);
}

const SCENES = [pair, text, reply, call];
async function play(i) {
  const me = ++run; scene = i; [home, mine].forEach(p => p.classList.remove('ringing'));
  picks.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  try { await SCENES[i](me); if (me !== run || taken || still) return; play((i + 1) % 4); } catch (e) { if (!(e instanceof Stop)) throw e; }
}
picks.forEach((b, i) => b.addEventListener('click', () => { taken = true; play(i); if (matchMedia('(max-width: 900px), (max-aspect-ratio: 1/1)').matches) box.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); }));
box.addEventListener('pointerdown', e => { if (e.isTrusted && e.target.closest('button')) taken = true; }, true);

// start when seen, rest when scrolled away
let shown = false;
document.addEventListener('sitelang', () => { if (shown) play(scene); });
new IntersectionObserver(e => { const on = e[e.length - 1].isIntersecting; if (on === shown) return; shown = on; if (on) { if (!taken) play(still ? 1 : scene); } else if (!taken) run++; }, { threshold: .25 }).observe(box);
})();
