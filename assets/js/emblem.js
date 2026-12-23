// The Galahat mark as three pieces of tempered steel mounted on a wall.
// Geometry follows the logo's own centre lines (1000-unit grid, 50-unit stroke).
// A classic script with a dynamic import, so it also runs when index.html is opened from disk.
(async () => {
const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js');

const host = document.getElementById('emblem');
const frameBox = host.querySelector('.frame');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- centre lines ---------- */
const L = (x, y) => ({ x, y, corner: true });
function bezier(p0, p1, p2, p3, n) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    const t = i / n, u = 1 - t;
    out.push({
      x: u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      y: u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
      corner: false
    });
  }
  return out;
}
const smoothPoint = (x, y) => ({ x, y, corner: false });

const shieldLeft = [L(660, 118), L(501, 82), L(100, 177), smoothPoint(100, 470),
  ...bezier([100, 470], [100, 560], [125, 630], [159, 692], 26)];

const arrow = [L(804, 170), L(302, 409), L(507, 482), L(586, 683)];

const lowerCurve = bezier([224, 785], [290, 865], [390, 935], [502, 979], 24);
lowerCurve[lowerCurve.length - 1].corner = true;
const shieldRight = [L(507, 482), L(224, 785), ...lowerCurve,
  ...bezier([502, 979], [740, 870], [907, 680], [907, 470], 44), smoothPoint(907, 232)];

// The shield opens from the foot of the arrow: the shaft runs on into the right side,
// the left side starts next to it. Lengths are in logo units.
const shieldLeftUp = shieldLeft.slice().reverse();
const span = path => path.reduce((s, p, i) => i ? s + Math.hypot(p.x - path[i - 1].x, p.y - path[i - 1].y) : 0, 0);
const SHAFT = Math.hypot(507 - 224, 482 - 785);
function upTo(path, length) {
  const out = [path[0]];
  for (let i = 1, run = 0; i < path.length; i++) {
    const a = path[i - 1], b = path[i], d = Math.hypot(b.x - a.x, b.y - a.y);
    if (run + d >= length - 0.01) {
      const k = Math.min(1, (length - run) / d);
      out.push(smoothPoint(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k));
      return out;
    }
    out.push(b); run += d;
  }
  return out;
}

/* ---------- cross-section: a ridged bar, like a blade ---------- */
const HALF = 0.25, SIDE = 0.15, R = 0.035, RIDGE = 0.36;
function halfProfile() {
  // from the outer foot to the ridge; s = distance from centre line
  const p = [{ s: HALF, z: 0, ns: 1, nz: 0 }, { s: HALF, z: SIDE, ns: 1, nz: 0 }];
  const rise = RIDGE - (SIDE + R * 0.7), run = HALF - R;
  const len = Math.hypot(rise, run), fs = rise / len, fz = run / len;
  p.push({ s: HALF - R * 0.35, z: SIDE + R * 0.5, ns: 0.8, nz: 0.6 });
  // the face is very slightly crowned so reflections travel across it
  for (let i = 0; i <= 5; i++) {
    const t = i / 5, bend = (0.5 - t) * 0.2;
    const ns = fs + bend, nz = fz, m = Math.hypot(ns, nz);
    p.push({ s: (HALF - R) * (1 - t), z: SIDE + R * 0.7 + rise * t, ns: ns / m, nz: nz / m });
  }
  return p;
}
const HP = halfProfile();
const PROFILE = [
  ...HP.map(p => ({ s: p.s, z: p.z, ns: p.ns, nz: p.nz })),
  ...HP.slice().reverse().map(p => ({ s: -p.s, z: p.z, ns: -p.ns, nz: p.nz }))
];

/* ---------- temper colours, blue to straw, same direction as the logo ---------- */
const STOPS = [
  [0.00, new THREE.Color('#4a72c4')],
  [0.26, new THREE.Color('#7391c9')],
  [0.48, new THREE.Color('#c6c9cf')],
  [0.60, new THREE.Color('#d3c6b2')],
  [0.80, new THREE.Color('#d9ae6c')],
  [1.00, new THREE.Color('#cf9340')]
];
// heat 0 is bare steel, 1 is fully tempered; the colours run across from the blue side
const BARE = new THREE.Color('#c2c7cf');
let heat = 1;
function temper(ux, uy, target) {
  const t = Math.min(1, Math.max(0, ((ux - 75) / 857) * 0.86 + (1 - uy / 1000) * 0.14));
  tempered(t, target);
  if (heat < 1) {
    const k = Math.min(1, Math.max(0, (heat * 1.4 - t) / 0.4));
    target.lerp(BARE, 1 - k * k * (3 - 2 * k));
  }
  return target;
}
function tempered(t, target) {
  for (let i = 1; i < STOPS.length; i++) {
    if (t <= STOPS[i][0]) {
      const k = (t - STOPS[i - 1][0]) / (STOPS[i][0] - STOPS[i - 1][0]);
      return target.copy(STOPS[i - 1][1]).lerp(STOPS[i][1], k);
    }
  }
  return target.copy(STOPS[STOPS.length - 1][1]);
}

/* ---------- sweep the section along a centre line ---------- */
function sweep(path, { closed = false, capStart = false, capEnd = false }) {
  const P = path.map(p => ({ x: (p.x - 503) / 100, y: -(p.y - 530) / 100, ux: p.x, uy: p.y, corner: p.corner }));
  const pos = [], nor = [], col = [], uv = [], idx = [];
  const c = new THREE.Color();
  const n = P.length;
  const dir = (a, b) => { const d = Math.hypot(b.x - a.x, b.y - a.y); return { x: (b.x - a.x) / d, y: (b.y - a.y) / d }; };
  const left = d => ({ x: -d.y, y: d.x });

  function ring(p, m, scale, nrm, u) {
    const base = pos.length / 3;
    temper(p.ux, p.uy, c);
    for (let i = 0; i < PROFILE.length; i++) {
      const q = PROFILE[i];
      pos.push(p.x + m.x * q.s * scale, p.y + m.y * q.s * scale, q.z);
      nor.push(nrm.x * q.ns, nrm.y * q.ns, q.nz);
      col.push(c.r, c.g, c.b);
      uv.push(u, i / (PROFILE.length - 1));
    }
    return base;
  }
  function stitch(a, b) {
    for (let i = 0; i < PROFILE.length - 1; i++) {
      idx.push(a + i, a + i + 1, b + i, a + i + 1, b + i + 1, b + i);
    }
  }
  function joint(i) {
    const prev = closed ? P[(i - 1 + n) % n] : P[i - 1];
    const next = closed ? P[(i + 1) % n] : P[i + 1];
    const din = prev ? dir(prev, P[i]) : null, dout = next ? dir(P[i], next) : null;
    const a = left(din || dout), b = left(dout || din);
    let m = { x: a.x + b.x, y: a.y + b.y };
    const l = Math.hypot(m.x, m.y); m = { x: m.x / l, y: m.y / l };
    const scale = 1 / (m.x * a.x + m.y * a.y);
    return { a, b, m, scale };
  }
  function cap(p, out) {
    const N = left(out), steps = 18, rows = [];
    temper(p.ux, p.uy, c);
    for (let k = 0; k <= steps; k++) {
      const f = Math.PI * k / steps;
      const d = { x: N.x * Math.cos(f) + out.x * Math.sin(f), y: N.y * Math.cos(f) + out.y * Math.sin(f) };
      rows.push(pos.length / 3);
      HP.forEach((q, i) => {
        pos.push(p.x + d.x * q.s, p.y + d.y * q.s, q.z);
        nor.push(d.x * q.ns, d.y * q.ns, q.nz);
        col.push(c.r, c.g, c.b);
        uv.push(k / steps * 0.2, i / HP.length);
      });
    }
    for (let k = 0; k < steps; k++) for (let i = 0; i < HP.length - 1; i++) {
      const a = rows[k] + i, b = rows[k + 1] + i;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }

  let u = 0;
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p = P[i], q = P[(i + 1) % n];
    const jp = joint(i), jq = joint((i + 1) % n);
    const len = Math.hypot(q.x - p.x, q.y - p.y);
    // long straight runs are subdivided so the temper gradient stays smooth
    const cuts = Math.max(1, Math.round(len / 0.35));
    let prevRing = ring(p, jp.m, jp.scale, p.corner ? jp.b : jp.m, u);
    const na = left(dir(p, q));
    for (let k = 1; k <= cuts; k++) {
      const t = k / cuts;
      let next;
      if (k === cuts) next = ring(q, jq.m, jq.scale, q.corner ? jq.a : jq.m, u + len);
      else {
        // interpolate the mitred ring positions towards the next joint
        const mid = { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, ux: p.ux + (q.ux - p.ux) * t, uy: p.uy + (q.uy - p.uy) * t };
        const m = {
          x: jp.m.x * jp.scale * (1 - t) + jq.m.x * jq.scale * t,
          y: jp.m.y * jp.scale * (1 - t) + jq.m.y * jq.scale * t
        };
        next = ring(mid, m, 1, na, u + len * t);
      }
      stitch(prevRing, next);
      prevRing = next;
    }
    u += len;
  }
  if (capStart) { const d = dir(P[1], P[0]); cap(P[0], d); }
  if (capEnd) { const d = dir(P[n - 2], P[n - 1]); cap(P[n - 1], d); }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/* ---------- brushed finish ---------- */
function brushed() {
  const s = 256, cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const x = cv.getContext('2d');
  x.fillStyle = '#c4c4c4'; x.fillRect(0, 0, s, s);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) {
    const v = 150 + rnd() * 105 | 0;
    x.fillStyle = `rgba(${v},${v},${v},.35)`;
    x.fillRect(rnd() * s - 60, rnd() * s, 60 + rnd() * 160, 1);
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(0.35, 1.5);
  t.anisotropy = 8;
  return t;
}

/* ---------- a photographer's studio to reflect ---------- */
function studio(renderer) {
  const s = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(24, 24, 24),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.26, 0.28, 0.31), side: THREE.BackSide }));
  s.add(room);
  const panel = (w, h, x, y, z, k, tint = [1, 1, 1]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(k * tint[0], k * tint[1], k * tint[2]), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  panel(7, 11, -10, 3, 4.5, 3.6);                   // tall softbox, left
  panel(12, 7, -3, 10, 4.5, 4.2);                   // softbox overhead
  panel(1.1, 15, 10.4, 0, 5.6, 5, [1, 0.97, 0.93]); // thin strip, right
  panel(9, 14, 11, -2, 1, 0.1);                     // flags: give the metal its darks
  panel(16, 8, 3, -11, 3, 0.09);
  panel(11, 1, 2, -9.6, 6.2, 2.6, [0.92, 0.96, 1]); // low rim
  panel(14, 14, 0, 0, 11.5, 0.5);                   // the room in front
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(s, 0.025).texture;
  pm.dispose();
  return env;
}

function start() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 80);

  const steel = new THREE.MeshPhysicalMaterial({
    metalness: 1, roughness: 0.34, roughnessMap: brushed(), vertexColors: true,
    clearcoat: 0.55, clearcoatRoughness: 0.12, envMapIntensity: 1.05, side: THREE.DoubleSide
  });

  const mark = new THREE.Group();
  const bar = () => {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), steel);
    m.castShadow = true;
    return m;
  };
  const head = bar(), right = bar(), left = bar();
  const flight = new THREE.Group();                  // the arrow and its shaft, one piece
  flight.add(head, right);
  mark.add(flight, left);
  const shape = (m, path, opt) => { m.geometry.dispose(); m.geometry = sweep(path, opt); };
  mark.position.z = 0.62;                            // stands off the wall
  scene.add(mark);

  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.36, color: 0x18243a }));
  wall.receiveShadow = true;
  scene.add(wall);

  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
  key.shadow.radius = 9; key.shadow.blurSamples = 16; key.shadow.bias = -0.0004;
  scene.add(key, key.target);

  host.appendChild(renderer.domElement);

  const aim = { x: 0, y: 0 }, now = { x: 0, y: 0 };
  const clamp = t => Math.min(1, Math.max(0, t));
  const AXIS = new THREE.Vector3(804 - 224, 785 - 170, 0).normalize();   // foot to tip
  const FULL = { right: span(shieldRight), left: span(shieldLeftUp) };
  const FLY = 0.95, GROW = [0.66, 1.2], HEAT = [1.05, 1.35];             // seconds: start, duration
  let t0 = null, landed = still, visible = true, frame = 0;
  let quality = 1, last = 0;
  const gaps = [];

  function place(ms) {
    const s = landed ? 99 : ms / 1000;
    // the arrow flies in along its own axis, rolling level, and runs a touch past its mark
    const f = clamp(s / FLY) - 1, back = 1.1;
    const k = -(f * f * ((back + 1) * f + back));
    flight.position.copy(AXIS).multiplyScalar(-13.5 * k);
    flight.position.z = 3.6 * Math.max(0, k);
    flight.quaternion.setFromAxisAngle(AXIS, 1.25 * k);

    // the shield grows out of the foot of the shaft, both ways round
    const g = clamp((s - GROW[0]) / GROW[1]), e = g < 0.5 ? 4 * g * g * g : 1 - Math.pow(2 - 2 * g, 3) / 2;
    heat = clamp((s - HEAT[0]) / HEAT[1]);
    const extra = (FULL.right - SHAFT) * e;
    shape(right, upTo(shieldRight, extra > 32 ? SHAFT + extra : SHAFT), { capEnd: true });
    left.visible = e > 0.004;
    if (left.visible) shape(left, upTo(shieldLeftUp, Math.max(6, FULL.left * e)), { capStart: true, capEnd: true });
    if (!head.geometry.index || heat > 0) shape(head, arrow, { closed: true });
    return heat === 1;
  }
  function render(ms) {
    frame = 0;
    // if the intro runs slowly on this GPU, settle on a smaller drawing buffer
    if (!landed && t0 > 0) {
      if (last) gaps.push(ms - last);
      last = ms;
      if (quality === 1 && gaps.length === 14 && gaps.slice().sort((a, b) => a - b)[7] > 34) { quality = 0.66; size(); }
    }
    // the first frame compiles shaders and can be slow, so the clock starts on the second
    if (t0 === null) { t0 = -1; place(0); }
    else if (t0 === -1) t0 = ms;
    if (t0 > 0 && !landed && place(ms - t0)) landed = true;
    now.x += (aim.x - now.x) * 0.075;
    now.y += (aim.y - now.y) * 0.075;
    mark.rotation.set(now.y * 0.16, now.x * 0.24, 0);
    key.position.set(-6.5 - now.x * 5, 9 - now.y * 5, 13);
    renderer.render(scene, camera);
    const moving = Math.abs(aim.x - now.x) + Math.abs(aim.y - now.y) > 0.0015;
    if (visible && (!landed || moving)) wake();
  }
  function wake() { if (!frame) frame = requestAnimationFrame(render); }

  function size() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    const fw = frameBox.clientWidth, fh = frameBox.clientHeight;
    // cap the drawing buffer so large or dense screens stay smooth
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / (w * h))) * quality);
    renderer.setSize(w, h, false);
    camera.aspect = fw / fh;
    // keep the 8.6 x 9.5 mark inside the box with room for its shadow
    const need = Math.max(11.3, 10.9 / camera.aspect);
    camera.position.set(0, 0, need / (2 * Math.tan(THREE.MathUtils.degToRad(13))));
    camera.lookAt(0, 0, 0);
    // the camera is framed on .frame, then widened to cover the whole hero
    camera.setViewOffset(fw, fh, -frameBox.offsetLeft, -frameBox.offsetTop, w, h);
    wake();
  }
  new ResizeObserver(size).observe(host);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) wake(); }).observe(host);

  if (!still) {
    if (matchMedia('(hover: hover)').matches) {
      addEventListener('pointermove', e => {
        aim.x = (e.clientX / innerWidth) * 2 - 1;
        aim.y = (e.clientY / innerHeight) * 2 - 1;
        if (visible) wake();
      }, { passive: true });
    }
    addEventListener('scroll', () => {
      // on touch screens the scroll moves the light instead of a pointer
      if (!visible) return;
      const s = Math.min(1, scrollY / Math.max(1, innerHeight));
      if (!matchMedia('(hover: hover)').matches) aim.x = s * 1.6;
      aim.y = Math.max(aim.y, s * 1.4);
      wake();
    }, { passive: true });
  }

  if (still) place(0);
  size();
  requestAnimationFrame(() => host.classList.add('ready'));
}

start();
})().catch(() => document.getElementById('emblem').classList.add('flat'));   // no WebGL or no network: flat mark
