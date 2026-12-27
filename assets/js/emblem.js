// The Galahat mark, bent out of two straight steel bars.
// The arrow flies in with its long shaft, stops, and the shaft is rolled round into the right side of the shield.
// A second bar slides in along the top edge and is folded into the left side. Then the temper colours run through the steel.
// Bars keep their length while they bend, as real ones do: only the angles between the short pieces change.
// A classic script with a dynamic import, so it also runs when index.html is opened from disk.
(async () => {
const host = document.getElementById('emblem');
const frameBox = host.querySelector('.frame');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let late = false;                                    // slow network: show the flat mark, skip the entrance later
const patience = setTimeout(() => { late = true; host.classList.add('flat'); }, Math.max(1200, 4000 - performance.now()));   // counted from the opening of the page: on a slow line this file itself comes late
const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js');
clearTimeout(patience);

/* ---------- centre lines of the logo, in its own 1000-unit grid ---------- */
const at = (x, y, corner = false) => ({ x, y, corner });
function bezier(p0, p1, p2, p3, n) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    out.push(at(a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]));
  }
  return out;
}
const HEAD = [at(804, 170, true), at(302, 409, true), at(507, 482, true), at(586, 683, true)];
const lower = bezier([224, 785], [290, 865], [390, 935], [502, 979], 26);
lower[lower.length - 1].corner = true;
const SHAFT = [at(507, 482), at(224, 785, true), ...lower, ...bezier([502, 979], [740, 870], [907, 680], [907, 470], 52), at(907, 232)];
const SIDE_BAR = [at(660, 118), at(501, 82, true), at(100, 177, true), at(100, 470), ...bezier([100, 470], [100, 560], [125, 630], [159, 692], 24)];

// long straight runs get extra points, so the colours run smoothly along them
function divide(path, closed) {
  const out = [], n = path.length;
  for (let i = 0; i < n; i++) {
    const a = path[i], b = path[(i + 1) % n]; out.push(a);
    if (i === n - 1 && !closed) break;
    const cuts = Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 34);
    for (let k = 1; k < cuts; k++) out.push(at(a.x + (b.x - a.x) * k / cuts, a.y + (b.y - a.y) * k / cuts));
  }
  return out;
}

/* ---------- cross-section: brushed faces that meet in a low ridge, polished chamfers ---------- */
const HALF = 0.25, WALL = 0.15, CHAMFER = 0.062, RISE = 0.088;
const HP = (() => {                                  // half of it: s from the centre line, z from the wall, normal, finish
  const c = Math.SQRT1_2, p = [
    { s: HALF, z: 0, ns: 1, nz: 0, r: 0.8 }, { s: HALF, z: WALL, ns: 1, nz: 0, r: 0.8 },
    { s: HALF, z: WALL, ns: c, nz: c, r: 0.3 }, { s: HALF - CHAMFER, z: WALL + CHAMFER, ns: c, nz: c, r: 0.3 }];
  const run = HALF - CHAMFER, tilt = Math.atan2(RISE, run);
  for (let i = 0; i <= 6; i++) {
    const t = i / 6, a = tilt + (0.5 - t) * 0.24;    // slightly crowned, so reflections travel across the face
    p.push({ s: run * (1 - t), z: WALL + CHAMFER + RISE * (t + 0.18 * t * (1 - t)), ns: Math.sin(a), nz: Math.cos(a), r: 1 });
  }
  return p;
})();
const PROFILE = [...HP, ...HP.slice().reverse().map(p => ({ ...p, s: -p.s, ns: -p.ns }))];
const PN = PROFILE.length, CAP = 16;

/* ---------- temper colours: blue to straw, in the direction of the logo ---------- */
const C = hex => new THREE.Color(hex);
const BARE = C('#c6cad1');
const FINAL = [[0, C('#668bdb')], [0.24, C('#88a4dc')], [0.46, C('#c6cbd3')], [0.6, C('#d9ccb4')], [0.8, C('#e2bb82')], [1, C('#dba75a')]];
const HEATING = [[0, BARE], [0.3, C('#d8b877')], [0.52, C('#b98a86')], [0.72, C('#857cc0')], [1, C('#668bdb')]];   // what steel shows as it gets hotter
function ramp(stops, t, target) {
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) {
    return target.copy(stops[i - 1][1]).lerp(stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]));
  }
  return target.copy(stops[stops.length - 1][1]);
}
const across = p => Math.min(1, Math.max(0, ((p.x - 75) / 857) * 0.86 + (1 - p.y / 1000) * 0.14));

/* ---------- one steel bar ---------- */
class Bar {
  constructor(path, { closed = false, anchor = 0, from = 0 }, material) {
    this.closed = closed; this.anchor = anchor;
    const P = this.P = divide(path, closed), n = this.n = P.length;
    const last = closed ? n : n - 1;
    this.len = []; this.head = [];
    for (let i = 0; i < last; i++) {
      const a = P[i], b = P[(i + 1) % n];
      this.len.push(Math.hypot(b.x - a.x, b.y - a.y) / 100); this.head.push(Math.atan2(-(b.y - a.y), b.x - a.x));
    }
    this.turn = P.map((_, i) => {
      if (!closed && (i === 0 || i >= last)) return 0;
      let d = this.head[i % last] - this.head[(i - 1 + last) % last];
      while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      return d;
    });
    this.x = new Float32Array(n); this.y = new Float32Array(n); this.h = new Float32Array(Math.max(1, last));
    this.s = [0]; for (let i = 0; i < n - 1; i++) this.s.push(this.s[i] + this.len[i]);
    this.length = this.s[n - 1];

    // rings: one per point, two at a corner (one for each side of the mitre)
    this.ring = []; const idx = [];
    const stitch = (a, b) => { for (let i = 0; i < PN - 1; i++) idx.push(a + i, a + i + 1, b + i, a + i + 1, b + i + 1, b + i); };
    P.forEach((p, i) => { p.r0 = this.ring.length; this.ring.push(i); if (p.corner) this.ring.push(i); });
    for (let i = 0; i < last; i++) {
      const a = P[i], b = P[(i + 1) % n];
      stitch((a.r0 + (a.corner ? 1 : 0)) * PN, b.r0 * PN);
    }
    const rings = this.ring.length, capAt = this.capAt = rings * PN, hp = HP.length;
    const caps = closed ? 0 : 2 * (CAP + 1) * hp;
    if (!closed) for (let e = 0; e < 2; e++) for (let k = 0; k < CAP; k++) for (let i = 0; i < hp - 1; i++) {
      const a = capAt + (e * (CAP + 1) + k) * hp + i, b = a + hp;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
    const count = capAt + caps, g = this.geometry = new THREE.BufferGeometry();
    const attr = (name, size) => { const a = new THREE.BufferAttribute(new Float32Array(count * size), size); g.setAttribute(name, a); return a; };
    this.pos = attr('position', 3); this.nor = attr('normal', 3); this.col = attr('color', 3);
    const uv = attr('uv', 2), fin = attr('finish', 1);
    for (let r = 0; r < rings; r++) for (let i = 0; i < PN; i++) { uv.setXY(r * PN + i, closed && r === 0 ? this.length + this.len[n - 1] : this.s[this.ring[r]], i / PN); fin.setX(r * PN + i, PROFILE[i].r); }
    // a round end takes over the coordinates of the bar on both of its sides, so a reflection runs into it without a break
    for (let v = 0; v < caps; v++) {
      const e = v < caps / 2 ? 0 : 1, i = v % hp, c = (Math.floor(v / hp) - e * (CAP + 1)) / CAP, t = e ? c : 1 - c;
      uv.setXY(capAt + v, e ? this.length : 0, (i + (PN - 1 - 2 * i) * t) / PN); fin.setX(capAt + v, HP[i].r);
    }
    g.setIndex(idx);

    // where the heat arrives first, and how far each point is tempered in the end
    const far = Math.max(from, this.length - from) || 1;
    P.forEach((p, i) => { const t = across(p); p.reach = Math.abs(this.s[i] - from) / far; p.final = ramp(FINAL, t, new THREE.Color()); p.hot = 1 - 0.72 * t; });
    this.mesh = new THREE.Mesh(g, material); this.mesh.castShadow = true; this.mesh.frustumCulled = false;
    this.bend(() => 1); this.heat(1);
  }

  // k(distance along the bar) is how far that point has been bent: 0 straight, 1 as in the logo
  bend(k) {
    const { n, P, h, x, y, len, turn, closed, anchor } = this, last = len.length;
    if (closed) P.forEach((p, i) => { x[i] = (p.x - 503) / 100; y[i] = -(p.y - 530) / 100; h[i] = this.head[i]; });
    else {
      h[anchor] = this.head[anchor];
      for (let i = anchor + 1; i < last; i++) h[i] = h[i - 1] + turn[i] * k(this.s[i]);
      for (let i = anchor - 1; i >= 0; i--) h[i] = h[i + 1] - turn[i + 1] * k(this.s[i + 1]);
      x[anchor] = (P[anchor].x - 503) / 100; y[anchor] = -(P[anchor].y - 530) / 100;
      for (let i = anchor + 1; i < n; i++) { x[i] = x[i - 1] + Math.cos(h[i - 1]) * len[i - 1]; y[i] = y[i - 1] + Math.sin(h[i - 1]) * len[i - 1]; }
      for (let i = anchor - 1; i >= 0; i--) { x[i] = x[i + 1] - Math.cos(h[i]) * len[i]; y[i] = y[i + 1] - Math.sin(h[i]) * len[i]; }
    }
    const pos = this.pos.array, nor = this.nor.array;
    const ring = (r, i, mx, my, nx, ny) => {
      let o = r * PN * 3;
      for (let q = 0; q < PN; q++, o += 3) {
        const f = PROFILE[q];
        pos[o] = x[i] + mx * f.s; pos[o + 1] = y[i] + my * f.s; pos[o + 2] = f.z;
        nor[o] = nx * f.ns; nor[o + 1] = ny * f.ns; nor[o + 2] = f.nz;
      }
    };
    for (let i = 0; i < n; i++) {
      const a = closed ? h[(i - 1 + last) % last] : h[Math.max(0, i - 1)], b = closed ? h[i] : h[Math.min(last - 1, i)];
      const mid = a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) / 2, wide = 1 / Math.max(0.2, Math.cos(b - mid));
      const mx = -Math.sin(mid), my = Math.cos(mid);
      if (P[i].corner) {
        ring(P[i].r0, i, mx * wide, my * wide, -Math.sin(a), Math.cos(a));
        ring(P[i].r0 + 1, i, mx * wide, my * wide, -Math.sin(b), Math.cos(b));
      } else ring(P[i].r0, i, mx * wide, my * wide, mx, my);
    }
    if (!closed) for (let e = 0; e < 2; e++) {      // round ends, as in the logo
      const i = e ? n - 1 : 0, out = e ? h[last - 1] : h[0] + Math.PI;
      let o = (this.capAt + e * (CAP + 1) * HP.length) * 3;
      for (let c = 0; c <= CAP; c++) {
        const f = out + Math.PI / 2 - Math.PI * c / CAP, dx = Math.cos(f), dy = Math.sin(f);
        for (const q of HP) {
          pos[o] = x[i] + dx * q.s; pos[o + 1] = y[i] + dy * q.s; pos[o + 2] = q.z;
          nor[o] = dx * q.ns; nor[o + 1] = dy * q.ns; nor[o + 2] = q.nz; o += 3;
        }
      }
    }
    this.pos.needsUpdate = this.nor.needsUpdate = true;
  }

  // f runs 0 to 1: bare steel, then the heat front travels along the bar
  heat(f) {
    const c = new THREE.Color(), hot = new THREE.Color(), out = this.col.array;
    const paint = (o, count) => { for (let v = 0; v < count; v++, o += 3) { out[o] = c.r; out[o + 1] = c.g; out[o + 2] = c.b; } };
    const shade = p => {
      const k = Math.min(1, Math.max(0, (f * 1.75 - p.reach) / 0.75));
      if (k >= 1) return c.copy(p.final);
      ramp(HEATING, k * p.hot, hot);
      return c.copy(hot).lerp(p.final, k * k * k);
    };
    this.ring.forEach((i, r) => { shade(this.P[i]); paint(r * PN * 3, PN); });
    if (!this.closed) for (let e = 0; e < 2; e++) { shade(this.P[e ? this.n - 1 : 0]); paint((this.capAt + e * (CAP + 1) * HP.length) * 3, (CAP + 1) * HP.length); }
    this.col.needsUpdate = true;
  }
}

/* ---------- brushed finish: fine lines along the bar ---------- */
function brushed() {
  const w = 256, h = 256, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const x = cv.getContext('2d'); x.fillStyle = '#bdbdbd'; x.fillRect(0, 0, w, h);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) {
    const v = 140 + rnd() * 115 | 0, l = 40 + rnd() * 190, a = rnd() * w, y = rnd() * h;
    x.fillStyle = `rgba(${v},${v},${v},.3)`; x.fillRect(a, y, l, 1); x.fillRect(a - w, y, l, 1);
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.3, 1.6); t.anisotropy = 8;
  return t;
}

/* ---------- a photographer's studio to reflect: soft-edged light boxes in a grey room ---------- */
function studio(renderer) {
  const s = new THREE.Scene(), cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const x = cv.getContext('2d'), img = x.createImageData(128, 128);
  for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) {
    const e = t => { const k = Math.min(1, Math.max(0, Math.min(t, 127 - t) / 20)); return k * k * (3 - 2 * k); };
    const o = (j * 128 + i) * 4; img.data[o] = img.data[o + 1] = img.data[o + 2] = 255; img.data[o + 3] = 255 * e(i) * e(j);
  }
  x.putImageData(img, 0, 0);
  const soft = new THREE.CanvasTexture(cv);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 d;void main(){float up=d.y*.5+.5;vec3 c=mix(vec3(.10,.115,.14),vec3(.50,.53,.57),smoothstep(.12,.95,up));c*=mix(.62,1.12,smoothstep(.8,-.7,d.x));gl_FragColor=vec4(c,1.);}'
  })));
  const box = (w, h, px, py, pz, k, tint = [1, 1, 1]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({
      map: soft, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color(k * tint[0], k * tint[1], k * tint[2]) }));
    m.position.set(px, py, pz); m.lookAt(0, 0, 0); s.add(m);
  };
  for (let i = 0; i < 3; i++) box(2.7, 15, -11 + i * 1.1, 3, 2 + i * 3.4, 5.2 - i * 0.7);   // tall window of three lights, left
  box(15, 8, -2, 11.5, 5, 4.6);                        // overhead
  box(2, 18, 11.5, 1, 6.5, 6.5, [1, 0.96, 0.9]);       // thin warm strip, right
  box(14, 1.6, 3, -11, 7, 3.2, [0.9, 0.95, 1]);        // low rim
  box(5, 5, 5.5, 7, 12, 1.5);                          // small box beside the camera
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(s, 0.012).texture;
  pm.dispose();
  return env;
}

/* ---------- the scene ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.setClearColor(0x000000, 0);
const breathe = () => new Promise(go => setTimeout(go));   // between two heavy steps the page may scroll and answer taps
await breathe();
const scene = new THREE.Scene();
scene.environment = studio(renderer);
await breathe();
const camera = new THREE.PerspectiveCamera(26, 1, 0.5, 90);

const steel = new THREE.MeshPhysicalMaterial({
  metalness: 1, roughness: 0.28, roughnessMap: brushed(), vertexColors: true, envMapIntensity: 1,
  clearcoat: 0.5, clearcoatRoughness: 0.1, side: THREE.DoubleSide
});
steel.onBeforeCompile = s => {
  // the chamfers are polished, the faces brushed; and rolled steel is never perfectly flat, so reflections bend a little along the bar
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float finish; varying float vFinish; varying vec2 vBar;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFinish = finish; vBar = uv;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFinish; varying vec2 vBar;')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor *= vFinish;')
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float u = vBar.x, v = vBar.y * 6.2832;
        vec2 wave = vec2(sin(u * 1.13 + 1.6 * sin(v)) + .55 * sin(u * 2.71 - v * 2. + 1.3), sin(u * 1.47 + v + .8) + .5 * sin(u * 3.37 + 1.2 * sin(v * 2.) + 2.1));
        normal = normalize(normal + vec3(wave * .058 * vFinish, 0.)); }`);
};
const head = new Bar(HEAD, { closed: true, from: 9 }, steel);
const shaft = new Bar(SHAFT, { anchor: 0, from: 4.1 }, steel);
const side = new Bar(SIDE_BAR, { anchor: 5, from: 9 }, steel);
const mark = new THREE.Group(), arrow = new THREE.Group();
arrow.add(head.mesh, shaft.mesh); mark.add(arrow, side.mesh);
mark.position.z = 0.55;                              // stands off the wall
scene.add(mark);
const wall = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShadowMaterial({ opacity: 0.34, color: 0x18243a }));
wall.receiveShadow = true; scene.add(wall);
const key = new THREE.DirectionalLight(0xffffff, 1.5);
key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 44 });
key.shadow.radius = 11; key.shadow.blurSamples = 18; key.shadow.bias = -0.0004;
scene.add(key, key.target);
host.appendChild(renderer.domElement);

/* ---------- the entrance, in seconds ---------- */
const clamp = t => Math.min(1, Math.max(0, t));
const smooth = t => { t = clamp(t); return t * t * t * (t * (6 * t - 15) + 10); };
const out4 = t => 1 - Math.pow(1 - clamp(t), 4);
// a bend that runs past its angle a little and springs back, like steel in a roller
const spring = t => t <= 0 ? 0 : t >= 1.7 ? 1 : t < 1 ? smooth(t) * 1.026 : 1 + 0.026 * Math.cos((t - 1) * 11) * Math.pow(1 - (t - 1) / 0.7, 2);
const AXIS = new THREE.Vector3(804 - 224, 785 - 170, 0).normalize();     // foot to tip
const EDGE = new THREE.Vector3(501 - 100, 177 - 82, 0).normalize();      // the top edge the second bar slides along
const FLY = 1.15, ROLL = 0.86, WAVE = 0.62, TURN = 0.98, SLIDE = [1.0, 1.1], FOLD = 1.06, HEAT = [2.35, 1.5], END = 4.1;
let D = 24, landed = still || late, t0 = null, warm = false, visible = true, frame = 0, quality = 1, lastFrame = 0, rang = -1e9, spun = 0;
const aim = { x: 0, y: 0 }, now = { x: 0, y: 0 }, drag = { x: 0, y: 0, vx: 0, vy: 0, on: false }, gaps = [];
const from = new THREE.Vector3(-3.4, -4.1, 6.2), look = new THREE.Vector3(), here = new THREE.Vector3();
let scrolled = 0;

function place(s) {
  const fly = out4(s / FLY), left = 1 - fly;
  arrow.position.copy(AXIS).multiplyScalar(-17 * left);
  arrow.position.z = 2.2 * left;
  arrow.quaternion.setFromAxisAngle(AXIS, -2.4 * left);
  shaft.bend(d => spring((s - ROLL - WAVE * clamp((d - 4.1) / (shaft.length - 4.1))) / TURN));
  const slide = 1 - Math.pow(1 - clamp((s - SLIDE[0]) / SLIDE[1]), 3);     // it is folded while it still slides, so its free end keeps clear of the headline
  side.mesh.visible = s > SLIDE[0];
  side.mesh.position.copy(EDGE).multiplyScalar(19 * (1 - slide));
  side.bend(d => spring((s - FOLD - 0.45 * clamp(Math.abs(d - 4) / 7)) / TURN));
  const heat = clamp((s - HEAT[0]) / HEAT[1]);
  head.heat(clamp((s - HEAT[0] - 0.25) / HEAT[1])); shaft.heat(heat); side.heat(heat);
}
// a struck bar rings: a quick shiver that dies away
function ring(ms) {
  const t = (ms - rang) / 1000; if (t > 1.3) return false;
  const a = 0.021 * Math.exp(-3.6 * t) * Math.sin(t * 46);
  shaft.bend(d => 1 + a * clamp(d / 6)); side.bend(d => 1 - a * 1.6 * clamp(Math.abs(d - 4) / 4));
  return true;
}

function render(ms) {
  frame = 0;
  if (!landed && t0 !== null) {                           // slow graphics: settle on a smaller drawing buffer
    if (lastFrame) gaps.push(ms - lastFrame);
    if (quality === 1 && gaps.length === 16 && gaps.slice().sort((a, b) => a - b)[8] > 30) { quality = 0.62; size(); }
  }
  const dt = Math.min(0.05, lastFrame ? (ms - lastFrame) / 1000 : 0.016); lastFrame = ms;
  if (!warm) { warm = true; place(landed ? END : 0); }          // the first frame compiles shaders, the clock starts after it
  else if (t0 === null) t0 = ms;
  const s = landed ? END : t0 === null ? 0 : (ms - t0) / 1000;
  if (!landed) { place(Math.min(END, s)); if (s >= END) { landed = true; host.classList.add('landed'); } }
  const ringing = landed && ring(ms);

  // the camera starts beside the bar and pulls back to face the mark
  const back = smooth(s / 2.3);
  here.set(0, 0, D); camera.position.copy(from).lerp(here, back);
  look.copy(arrow.position).multiplyScalar(0.55 * (1 - back)); look.x -= 2.3 * (1 - back); look.y += 0.5 * (1 - back); camera.lookAt(look);

  const ease = 1 - Math.pow(0.001, dt * 1.1);
  now.x += (aim.x - now.x) * ease; now.y += (aim.y - now.y) * ease;
  if (!drag.on) {
    drag.vx += -drag.x * 26 * dt; drag.vy += -drag.y * 26 * dt; const f = Math.exp(-4.2 * dt); drag.vx *= f; drag.vy *= f;
    drag.x += drag.vx * dt; drag.y += drag.vy * dt;
  }
  mark.rotation.set(now.y * 0.13 + drag.y + scrolled * 0.35, now.x * 0.2 + drag.x + scrolled * 0.75, 0);
  // the studio turns slowly round the steel, so the light keeps travelling along it
  if (landed && !still) spun += dt * clamp(4 - (ms - touched) / 6000);
  scene.environmentRotation.set(now.y * 0.18, Math.sin(spun * 0.42) * 0.5 + (1 - smooth(s / 3)) * -1.5 + now.x * 0.35 + drag.x * 0.6, 0);
  key.position.set(-6.5 - now.x * 4, 9 - now.y * 4, 13);
  renderer.render(scene, camera);

  const moving = Math.abs(aim.x - now.x) + Math.abs(aim.y - now.y) > 0.002 || drag.on || Math.abs(drag.x) + Math.abs(drag.y) + Math.abs(drag.vx) + Math.abs(drag.vy) > 0.002;
  if (visible && (!landed || moving || ringing || (!still && ms - touched < 24000))) wake();
  else lastFrame = 0;
}
let touched = performance.now() + 4000;
let built = false;                                   // nothing is drawn until the steel is compiled, see the end of this file
const wake = () => { if (built && !frame && visible) frame = requestAnimationFrame(render); };
const touch = () => { touched = performance.now(); wake(); };

function size() {
  const w = host.clientWidth, h = host.clientHeight;
  if (!w || !h) return;
  const fw = frameBox.clientWidth, fh = frameBox.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.8e6 / (w * h))) * quality);   // cap the buffer on large screens
  renderer.setSize(w, h, false);
  camera.aspect = fw / fh;
  D = Math.max(11.1, 10.7 / camera.aspect) / (2 * Math.tan(THREE.MathUtils.degToRad(13)));             // the mark is 8.6 x 9.5, with room for its shadow
  camera.setViewOffset(fw, fh, -frameBox.offsetLeft, -frameBox.offsetTop, w, h);                       // framed on .frame, drawn over the whole hero
  wake();
}
new ResizeObserver(size).observe(host);
// also asked when the mark comes back into sight: a jump to the top scrolls before the page knows that it is visible again
const turn = () => { if (!still) scrolled = clamp(scrollY / Math.max(1, host.clientHeight)); };
new IntersectionObserver(e => { visible = e[0].isIntersecting; lastFrame = 0; if (visible) { turn(); touch(); } }).observe(host);

if (!still) {
  const mouse = matchMedia('(hover: hover)').matches;
  if (mouse) addEventListener('pointermove', e => {
    aim.x = (e.clientX / innerWidth) * 2 - 1; aim.y = (e.clientY / innerHeight) * 2 - 1;
    if (visible) touch();
  }, { passive: true });
  addEventListener('scroll', () => { if (visible) { turn(); touch(); } }, { passive: true });
  // take hold of it and turn it; a tap makes it ring
  let grab = null;
  frameBox.addEventListener('pointerdown', e => { if (!landed || e.button) return; grab = { x: e.clientX, y: e.clientY, gx: drag.x, gy: drag.y, moved: 0, t: e.timeStamp }; });
  addEventListener('pointermove', e => {
    if (!grab) return;
    const dx = e.clientX - grab.x, dy = e.clientY - grab.y;
    if (!drag.on && Math.abs(dx) + Math.abs(dy) > 6) { drag.on = true; host.classList.add('held'); }
    if (!drag.on) return;
    const soft = v => 1.15 * Math.tanh(v / 1.15), x = soft(grab.gx + dx * 0.0065), y = soft(grab.gy + dy * 0.0045) * 0.6, gap = Math.max(8, e.timeStamp - grab.t) / 1000;
    drag.vx = (x - drag.x) / gap; drag.vy = (y - drag.y) / gap; drag.x = x; drag.y = y; grab.t = e.timeStamp; touch();
  }, { passive: true });
  const drop = e => { if (!grab) return; if (!drag.on && e.type === 'pointerup') rang = performance.now(); drag.on = false; grab = null; host.classList.remove('held'); touch(); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
}
size(); place(landed ? END : 0);
// the graphics driver compiles in the background, so the page can be scrolled and tapped meanwhile
renderer.compileAsync(scene, camera).catch(() => { /* then the first frame compiles */ }).then(() => {
  built = true; touch(); requestAnimationFrame(() => { host.classList.add('ready'); host.classList.remove('flat'); });
});
})().catch(e => { console.warn(e); document.getElementById('emblem').classList.add('flat'); });   // no WebGL or no network: flat mark
