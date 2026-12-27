// The sample steel hall in 3D with its day scrubber. Used on the home page and on the TLI Steel Inspector page.
// Needs tli-hall.js (the sample project) before it, and #view, #tag, #bands, #head and #scrub in the page.
(() => {
const $ = id => document.getElementById(id);
const HALL = window.TLI_HALL, DAYS = 50, TODAY = 38;
const STAGE = ['#b87c1a', '#983a2a', '#9a70c8', '#2354c7'];      // in the shop, painted, shipped, erected
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const WORDS = {
  en: { num: 'en-GB', day: n => `Day ${n}`, of: `of ${DAYS}`, wait: 'Not started', at: (s, n) => `${s}, day ${n}`,
        say: (n, a, b) => `Day ${n}: ${a} of ${b} tonnes erected`, stage: ['In the shop', 'Painted', 'Shipped', 'Erected'],
        KL: 'Column', MK: 'Rafter', AS: 'Purlin', KS: 'Girt', CP: 'Bracing', KR: 'Tie beam', VK: 'Crane beam', RK: 'Wind post' },
  tr: { num: 'tr-TR', day: n => `${n}. gün`, of: `/ ${DAYS}`, wait: 'Başlanmadı', at: (s, n) => `${s}, ${n}. gün`,
        say: (n, a, b) => `${n}. gün: ${b} tonun ${a} tonu monte edildi`, stage: ['Atölyede', 'Boyandı', 'Sevk edildi', 'Monte edildi'],
        KL: 'Kolon', MK: 'Makas', AS: 'Aşık', KS: 'Kuşak', CP: 'Çapraz', KR: 'Kiriş', VK: 'Vinç kirişi', RK: 'Rüzgar kolonu' }
};
let w = WORDS.en;

/* ---------- where each assembly is on a given day ---------- */
// day list: drawing, started, fit-up, welding, cleaning, blasting, paint, finished, packed, shipped, erected
const GATES = HALL.asm.map(a => [a[2][1], a[2][6], a[2][9], a[2][10]].map(d => d + 1));
const TONNES = HALL.asm.reduce((s, a) => s + a[1], 0) / 1000;
const stageOf = (i, d) => { let s = -1; for (let k = 0; k < 4; k++) if (d >= GATES[i][k]) s = k; return s; };
function tonnesOn(d) {
  const t = [0, 0, 0, 0];
  HALL.asm.forEach((a, i) => { const s = stageOf(i, d); if (s >= 0) t[s] += a[1] / 1000; });
  return t;
}

/* ---------- the bands: erected at the bottom, then shipped, painted, in the shop ---------- */
{
  const steps = 200, rows = [];
  for (let i = 0; i <= steps; i++) rows.push(tonnesOn(Math.round(i / steps * DAYS)));
  // each day is a step in the data; a light running mean keeps the edge from looking like stairs
  const soft = rows.map((_, i) => [0, 1, 2, 3].map(k => {
    let s = 0, n = 0;
    for (let j = Math.max(0, i - 4); j <= Math.min(steps, i + 4); j++) { s += rows[j][k]; n++; }
    return s / n;
  }));
  const shapes = [3, 2, 1, 0].map(k => {
    let up = '', down = '';
    soft.forEach((r, i) => {
      let base = 0;
      for (let q = 3; q > k; q--) base += r[q];
      const x = (i / steps * 1000).toFixed(1), y = v => (100 - v / TONNES * 100).toFixed(2);
      up += `${i ? 'L' : 'M'}${x} ${y(base + r[k])}`; down = `L${x} ${y(base)}` + down;
    });
    return `<path d="${up}${down}Z" fill="${STAGE[k]}" stroke="#e4e7eb" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`;
  }).join('');
  $('bands').innerHTML = `<clipPath id="past"><rect id="past-r" x="0" y="-5" width="0" height="110"/></clipPath><g opacity=".26">${shapes}</g><g clip-path="url(#past)">${shapes}</g>`;
}

/* ---------- the day ---------- */
let day = still ? TODAY : 0, onDay = () => {};
const scrub = $('scrub');
const num = v => v.toLocaleString(w.num, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
function readout() {
  const n = Math.max(1, Math.round(day)), t = tonnesOn(day);
  $('day-n').textContent = w.day(n); $('day-t').textContent = w.of;
  t.forEach((v, k) => { $('k' + k).textContent = `${num(v)} t`; });
  scrub.setAttribute('aria-valuetext', w.say(n, num(t[3]), num(TONNES)));
}
function setDay(d) {
  day = Math.min(DAYS, Math.max(0, d));
  $('head').style.left = day / DAYS * 100 + '%';
  $('past-r').setAttribute('width', day / DAYS * 1000);
  readout(); onDay();
}
let playing = !still, begun = false;
scrub.addEventListener('input', () => { playing = false; setDay(+scrub.value); });
function play() {
  if (!playing || begun) return;
  begun = true;
  const t0 = performance.now(), run = 4600;
  (function step(now) {
    if (!playing) return;
    const t = Math.min(1, (now - t0) / run), e = t < .5 ? 2 * t * t : 1 - Math.pow(2 - 2 * t, 2) / 2;
    setDay(TODAY * Math.max(0, e)); scrub.value = day;
    if (t < 1) requestAnimationFrame(step); else playing = false;
  })(t0);
}
window.TLIHall = { setLang(l) { w = WORDS[l] || WORDS.en; readout(); } };
setDay(day);

/* ---------- the hall: built once its section comes near ---------- */
async function build() {
const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js');
const view = $('view'), box = view.querySelector('.frame'), tag = $('tag');

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const breathe = () => new Promise(go => setTimeout(go));   // between two heavy steps the page may scroll and answer taps
await breathe();
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(24, 1, 1, 400);

// soft studio light, brighter from above left
{
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(40, 40, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(.62, .65, .7), side: THREE.BackSide })));
  const panel = (pw, ph, x, y, z, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  panel(26, 18, -8, 18, 6, 2.6); panel(10, 20, -18, 4, 8, 1.8); panel(22, 12, 16, -4, 10, .28);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(s, .04).texture; pm.dispose();
}
const key = new THREE.DirectionalLight(0xffffff, 1.7);
key.position.set(-22, 40, 26); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .04;
Object.assign(key.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 5, far: 110 });
scene.add(key);

const world = new THREE.Group(); scene.add(world);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.ShadowMaterial({ opacity: .2, color: 0x18243a }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; world.add(ground);
{
  const p = [];                                                     // the column grid, as on the drawing
  for (let i = 0; i < 7; i++) p.push(-18 + i * 6, .02, -15.5, -18 + i * 6, .02, 15.5);
  for (const z of [-12, 12]) p.push(-21.5, .02, z, 21.5, .02, z);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  world.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xa9b2bf })));
}

/* pieces: one instanced mesh per section, coloured per piece */
const names = Object.keys(HALL.prof);
function section([h, b, tw, tf]) {
  if (!tf) return new THREE.CylinderGeometry(h / 2000, h / 2000, 1, 12, 1).rotateX(Math.PI / 2).translate(0, 0, .5);
  const sh = h / 2000, sb = b / 2000, sw = tw / 2000, f = tf / 1000;
  const s = new THREE.Shape([[-sb, -sh], [sb, -sh], [sb, -sh + f], [sw, -sh + f], [sw, sh - f], [sb, sh - f], [sb, sh], [-sb, sh], [-sb, sh - f], [-sw, sh - f], [-sw, -sh + f], [-sb, -sh + f]].map(q => new THREE.Vector2(...q)));
  return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
}
const steel = new THREE.MeshStandardMaterial({ metalness: .28, roughness: .46, envMapIntensity: .95 });
const V = (x, y, z) => new THREE.Vector3(x, z, -y);                  // drawing axes (z up) to screen axes (y up)
const lots = new Map(), pieces = HALL.asm.map(() => []), axes = [];
HALL.asm.forEach((a, i) => a[3].forEach((q, n) => {
  const m = new THREE.Matrix4(), plate = q[0] < 0;
  let z, y, at, size;
  if (plate) {
    z = V(q[4], q[5], q[6]).normalize(); y = V(q[7], q[8], q[9]).normalize();
    at = V(q[1], q[2], q[3]).multiplyScalar(.001); size = [q[10] / 1000, q[11] / 1000, q[12] / 1000];
  } else {
    at = V(q[1], q[2], q[3]).multiplyScalar(.01); const end = V(q[4], q[5], q[6]).multiplyScalar(.01);
    z = end.clone().sub(at); size = [1, 1, z.length()]; z.normalize(); y = V(q[7], q[8], q[9]).normalize();
    if (n === 0) axes[i] = [at.clone(), end];
  }
  const x = y.clone().cross(z).normalize(); y = z.clone().cross(x);
  m.makeBasis(x.multiplyScalar(size[0]), y.multiplyScalar(size[1]), z.multiplyScalar(size[2])).setPosition(at);
  if (!lots.has(q[0])) lots.set(q[0], []);
  lots.get(q[0]).push({ i, m });
}));
lots.forEach((list, k) => {
  const mesh = new THREE.InstancedMesh(k < 0 ? new THREE.BoxGeometry(1, 1, 1) : section(HALL.prof[names[k]]), steel, list.length);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  list.forEach((e, n) => { mesh.setMatrixAt(n, e.m); mesh.setColorAt(n, new THREE.Color()); pieces[e.i].push({ mesh, n, m: e.m }); });
  world.add(mesh);
});

const PLAN = new THREE.Color('#d5dae1'), INK = new THREE.Color('#12161d'), TINT = STAGE.map(c => new THREE.Color(c));
const c = new THREE.Color(), lifted = new THREE.Matrix4();
let hot = -1;
function paint() {
  pieces.forEach((list, i) => {
    const g = GATES[i]; c.copy(PLAN);
    for (let k = 0; k < 4; k++) { const t = Math.min(1, Math.max(0, (day - g[k] + .5) / .9)); if (t) c.lerp(TINT[k], t); }
    if (i === hot) c.copy(INK);
    const u = day - g[3] + 1.1, lift = u > 0 && u < 1.1 ? 1.5 * Math.sin(Math.PI * u / 1.1) : 0;   // the crane sets it down
    for (const p of list) {
      p.mesh.setColorAt(p.n, c);
      if (lift || p.up) { lifted.copy(p.m); lifted.elements[13] += lift; p.mesh.setMatrixAt(p.n, lifted); p.up = !!lift; p.mesh.instanceMatrix.needsUpdate = true; }
      p.mesh.instanceColor.needsUpdate = true;
    }
  });
}

/* camera: stands off the near corner; drag turns the hall */
let calmDown = false;
const turn = { to: 0, at: 0, lean: 0, leanTo: 0 };
let W = 1, H = 1, frame = 0, visible = true, dirty = true;
const corners = [];
for (const x of [-18.4, 18.4]) for (const z of [-12.6, 12.6]) for (const y of [0, 8.4]) corners.push(new THREE.Vector3(x, y, z));
for (const x of [-18.4, 18.4]) corners.push(new THREE.Vector3(x, 10.4, 0));
const MID = new THREE.Vector3(0, 4.2, 0), FROM = new THREE.Vector3(.74, .4, .86).normalize();
function fit() {
  W = view.clientWidth; H = view.clientHeight;
  if (!W || !H) return;
  const fw = box.clientWidth, fh = box.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.4e6 / (W * H))));
  renderer.setSize(W, H, false);
  camera.aspect = fw / fh; camera.clearViewOffset();
  // always the same distance, only the zoom changes: the hall has the same shape on every screen, so hall-pale.webp lies exactly on it
  camera.zoom = 1;
  camera.position.copy(FROM).multiplyScalar(65.9).add(MID); camera.lookAt(MID);
  camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  let x = 0, lo = 1, hi = -1;
  for (const p of corners) { const q = p.clone().project(camera); x = Math.max(x, Math.abs(q.x)); lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); }
  camera.zoom = .93 / Math.max(x, (hi - lo) / 2); const shift = (hi + lo) / 2 * camera.zoom;
  camera.setViewOffset(fw, fh, -box.offsetLeft, -box.offsetTop - shift * fh / 2, W, H);
  dirty = true; wake();
}
function render() {
  frame = 0;
  turn.at += (turn.to - turn.at) * .12; turn.lean += (turn.leanTo - turn.lean) * .06;
  world.rotation.y = turn.at + turn.lean;
  if (dirty) { paint(); dirty = false; }
  renderer.render(scene, camera);
  if (visible && (dirty || Math.abs(turn.to - turn.at) + Math.abs(turn.leanTo - turn.lean) > .0004)) wake();
}
function wake() { if (!frame) frame = requestAnimationFrame(render); }
onDay = () => { dirty = true; if (hot >= 0) label(); if (visible) wake(); };

/* point at a piece: the nearest member within reach of the pointer */
const a2 = new THREE.Vector3(), b2 = new THREE.Vector3();
function nearest(px, py, reach) {
  let best = -1, score = reach;
  axes.forEach(([a, b], i) => {
    a2.copy(a).applyMatrix4(world.matrixWorld).project(camera); b2.copy(b).applyMatrix4(world.matrixWorld).project(camera);
    const ax = (a2.x + 1) / 2 * W, ay = (1 - a2.y) / 2 * H, bx = (b2.x + 1) / 2 * W, by = (1 - b2.y) / 2 * H;
    const dx = bx - ax, dy = by - ay, k = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
    const d = Math.hypot(px - ax - dx * k, py - ay - dy * k) + (a2.z + (b2.z - a2.z) * k - .97) * 60;   // of two equals, the closer one
    if (d < score) { score = d; best = i; }
  });
  return best;
}
let at = [0, 0];
function label() {
  const a = HALL.asm[hot], s = stageOf(hot, day);
  tag.innerHTML = '<b></b><span></span>';
  tag.firstChild.textContent = `${a[0]}, ${w[a[0].slice(0, 2)]}`;
  tag.lastChild.textContent = `${names[a[3][0][0]]}, ${a[1].toLocaleString(w.num)} kg. ${s < 0 ? w.wait : w.at(w.stage[s], GATES[hot][s])}`;
  tag.hidden = false;
  const x = Math.min(W - tag.offsetWidth - 12, Math.max(12, at[0] + 18)), y = Math.max(12, at[1] - tag.offsetHeight - 14);
  tag.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}
function pick(e, reach) {
  const r = view.getBoundingClientRect(); at = [e.clientX - r.left, e.clientY - r.top];
  const i = nearest(at[0], at[1], reach);
  if (i !== hot) { hot = i; dirty = true; wake(); }
  if (hot >= 0) label(); else tag.hidden = true;
}
const cv = renderer.domElement; let drag = null;
cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, from: turn.to, moved: false }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => {
  if (drag) {
    if (Math.abs(e.clientX - drag.x) > 4) drag.moved = true;
    if (drag.moved) { turn.to = drag.from + (e.clientX - drag.x) * .006; hot = -1; tag.hidden = true; dirty = true; wake(); }
  } else if (e.pointerType === 'mouse') pick(e, 12);
});
cv.addEventListener('pointerup', e => { if (drag && !drag.moved) pick(e, e.pointerType === 'mouse' ? 12 : 26); drag = null; });
cv.addEventListener('pointercancel', () => { drag = null; });
cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && hot >= 0) { hot = -1; tag.hidden = true; dirty = true; wake(); } });
if (!still && matchMedia('(hover: hover)').matches) {
  addEventListener('pointermove', e => { if (!calmDown) return; turn.leanTo = (e.clientX / innerWidth - .5) * -.09; if (visible) wake(); }, { passive: true });
}

await breathe();
await renderer.compileAsync(scene, camera).catch(() => { /* then the first frame compiles */ });
view.appendChild(cv);
new ResizeObserver(fit).observe(view);
new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) wake(); }).observe(view);
fit(); render();
requestAnimationFrame(() => {
  view.classList.add('ready'); setTimeout(() => { calmDown = true; }, 700);   // no leaning after the pointer while the picture gives way to the scene
  // the days start to run once the hall is properly in sight
  const eye = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { eye.disconnect(); play(); } }, { threshold: .45 });
  eye.observe(view);
});
}
// on the home page the logo comes first: building the hall at the same time would make its entrance stutter
const calm = () => new Promise(go => {
  const mark = document.getElementById('emblem'); if (!mark) return go();
  const look = setInterval(() => { if (/landed|flat/.test(mark.className) || scrollY > innerHeight * .45) { clearInterval(look); go(); } }, 120);
});
const near = new IntersectionObserver(e => {
  if (!e.some(x => x.isIntersecting)) return;
  near.disconnect();
  calm().then(build).catch(() => { $('view').classList.add('flat'); playing = false; setDay(TODAY); scrub.value = TODAY; });   // no WebGL or no network: a still picture
}, { rootMargin: '600px 0px' });
near.observe($('view'));
})();
