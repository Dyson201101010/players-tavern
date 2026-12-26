import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import * as T from 'three';
import { RoundedBoxGeometry as Box } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
gsap.registerPlugin(ScrollTrigger);
const H = document.documentElement, mq = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => mq.matches || H.classList.contains('rm');
let lenis, ctx, items = [], R, last = 0, dirty = true;
const M = (c, e = 0) => new T.MeshStandardMaterial({ color: c, metalness: .35, roughness: .35, emissive: c, emissiveIntensity: e });
const ac = M('#a8714a'), cream = M('#f1e4d0'), ink = M('#2b211b'), glow = M('#ffb877', .9), red = M('#ef4444', .5);
function add(g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o;
}
const S = (r) => new T.SphereGeometry(r, 24, 16), C = (a, b, h) => new T.CylinderGeometry(a, b, h, 32);
const Q = Math.PI / 2;
const build = {
  pad(g) {
    add(g, new Box(3, 1.5, .7, 4, .35), ac);
    for (const s of [-1, 1]) add(g, new T.CapsuleGeometry(.45, .8, 8, 20), ac, s * 1.25, -.65, 0, 0, 0, s * .45);
    add(g, new Box(.7, .22, .2, 2, .06), ink, -.8, .2, .4); add(g, new Box(.22, .7, .2, 2, .06), ink, -.8, .2, .4);
    for (const [x, y] of [[.8, .45], [1.08, .18], [.52, .18], [.8, -.1]]) add(g, S(.13), glow, x, y, .4);
    for (const x of [-.4, .4]) add(g, C(.24, .3, .2), ink, x, -.38, .42, Q);
  },
  head(g) {
    add(g, new T.TorusGeometry(1.35, .16, 14, 48, Math.PI), ink, 0, 0);
    for (const s of [-1, 1]) {
      add(g, C(.62, .62, .5), ac, s * 1.35, -.3, 0, 0, 0, Q);
      add(g, new T.TorusGeometry(.4, .06, 10, 32), glow, s * 1.62, -.3, 0, 0, Q);
      add(g, C(.5, .5, .2), cream, s * 1.03, -.3, 0, 0, 0, Q);
    }
    add(g, C(.06, .06, 1.2), ink, -1.05, -.95, .4, 0, -.6, 1.1); add(g, S(.17), glow, -.55, -1.2, .7);
  },
  bell(g) {
    const pts = [[0, 1.2], [.45, 1.1], [.75, .65], [.85, -.2], [1.05, -.65], [1.35, -.9], [1.2, -1]].map((p) => new T.Vector2(...p));
    const m = ac.clone(); m.side = T.DoubleSide; g.userData.m = m;
    add(g, new T.LatheGeometry(pts, 40), m); add(g, new T.TorusGeometry(.24, .08, 10, 24), cream, 0, 1.35);
    add(g, S(.3), cream, 0, -1.1); add(g, S(.32), red, .85, .85, .5);
  },
  dice(g) {
    add(g, new Box(2.1, 2.1, 2.1, 4, .3), cream);
    const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]] };
    P[5] = [...P[4], [0, 0]]; P[6] = [...P[4], [-1, 0], [1, 0]];
    [[1, 0, 0], [6, 0, Math.PI], [2, 0, Q], [5, 0, -Q], [3, -Q, 0], [4, Q, 0]].forEach(([n, rx, ry]) => {
      const f = new T.Group(); f.rotation.set(rx, ry, 0); g.add(f);
      for (const [x, y] of P[n]) add(f, S(.17), n === 1 ? red : ac, x * .55, y * .55, 1.02).scale.z = .4;
    });
  },
  cat(g) {
    add(g, S(1.15), cream, 0, .25).scale.set(1.15, .95, .95);
    for (const s of [-1, 1]) add(g, new T.ConeGeometry(.42, .75, 4), ac, s * .82, 1.28, 0, 0, 0, -s * .4);
    add(g, S(.85), ink, 0, .2, .55).scale.set(1.05, .72, .7);
    for (const s of [-1, 1]) add(g, S(.15), glow, s * .38, .3, 1.17).scale.y = 1.4;
    add(g, S(.07), red, 0, .02, 1.2); add(g, C(.04, .04, .5), ink, 0, 1.55); add(g, S(.14), glow, 0, 1.85);
    add(g, new Box(1.3, .7, .9, 3, .28), ac, 0, -1.15); add(g, new T.TorusGeometry(.5, .11, 10, 24, 4), ac, .85, -.95, -.3);
  },
  net(g) {
    const P = [];
    for (let i = 0; i < 26; i++) {
      const v = new T.Vector3(Math.sin(i * 2.4) * (.4 + (i % 5) * .15), (i / 25 - .5) * 1.8, Math.cos(i * 3.7) * .7);
      P.push(v); add(g, S(.035 + (i % 4) * .012), i % 3 ? ac : glow, v.x * 2.6, v.y * 2.4, v.z);
    }
    const L = [];
    g.children.forEach((a, i) => g.children.slice(i + 1).forEach((b) => a.position.distanceTo(b.position) < 2 && L.push(a.position, b.position)));
    g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(L), new T.LineBasicMaterial({ color: '#c98d5f', transparent: true, opacity: .55 })));
  },
};
const clamp = (v) => Math.min(1, Math.max(0, v));
function draw(it, t) {
  const { el, cv, g, kind, scene, cam } = it, dpr = Math.min(devicePixelRatio, 1.75);
  const w = Math.round(el.clientWidth * dpr), h = Math.round(el.clientHeight * dpr);
  if (!w || !h) return;
  const r = el.getBoundingClientRect(), s = still();
  let p = s ? .5 : clamp((innerHeight - r.top) / (innerHeight + r.height));
  if (s) t = 0;
  const bob = Math.sin(t * 1.4 + it.i) * .09;
  g.position.y = kind === 'net' ? 0 : bob;
  if (kind === 'pad') { const q = s ? 0 : clamp(scrollY / innerHeight); g.rotation.set(.25 + q * .6, -.45 + q * 3, -.12); g.scale.setScalar(.95 + q * .35); }
  else if (kind === 'head') g.rotation.set(.1, -.6 + p * 1.6 + Math.sin(t * .6) * .15, Math.sin(t * .8) * .08);
  else if (kind === 'bell') {
    it.seen ??= t; const k = s ? 1 : clamp((t - it.seen) / .8) - 1;
    g.scale.setScalar(s ? 1 : 1 + 2.7 * k * k * k + 1.7 * k * k);
    g.rotation.set(0, p * 1.5 - .7, Math.sin(t * 3) * .12);
  } else if (kind === 'dice') g.rotation.set(.5 + p * 6, .6 + p * 8, .2);
  else if (kind === 'cat') g.rotation.set(.05, Math.sin(t * .5) * .25 + (p - .5) * 2.4, 0);
  else { g.rotation.set((p - .5) * .5, (p - .5) * 1.2 + Math.sin(t * .2) * .15, 0); g.scale.x = Math.max(.55, w / h * .9); }
  if (!s) {
    const dx = ptr.cx - (r.left + r.width / 2), dy = ptr.cy - (r.top + r.height / 2), near = kind !== 'net' && Math.hypot(dx, dy) < 160 ? 1 : 0;
    it.hot = (it.hot || 0) + (near - (it.hot || 0)) * .1;
    g.rotation.y += ptr.x * .35 + drag.a + it.hot * dx * .004; g.rotation.x += ptr.y * .2 - it.hot * dy * .003;
    if (kind !== 'pad' && kind !== 'net') g.scale.setScalar((kind === 'bell' ? g.scale.x : 1) * (1 + it.hot * .14));
    else if (kind === 'pad') g.scale.multiplyScalar(1 + it.hot * .1);
  }
  cam.aspect = w / h; cam.updateProjectionMatrix();
  const cw = R.domElement.width, ch = R.domElement.height;
  if (w > cw || h > ch) R.setSize(Math.max(w, cw), Math.max(h, ch), false);
  R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.render(scene, cam);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const c = cv.getContext('2d'); c.clearRect(0, 0, w, h);
  c.drawImage(R.domElement, 0, R.domElement.height - h, w, h, 0, 0, w, h);
  el.classList.add('on');
}
function frame(time) {
  lenis?.raf(time * 1000);
  if (document.hidden || H.classList.contains('splash') || (still() && !dirty) || time - last < 1 / 62) return;
  const dt = Math.min(.05, time - last); last = time; world(time, dt); dirty = false;
  for (const it of items) if (it.vis) draw(it, time);
}
function three() {
  try { R = new T.WebGLRenderer({ alpha: true, antialias: true }); } catch { return; }
  R.setPixelRatio(1); R.setScissorTest(true);
  R.domElement.addEventListener('webglcontextlost', () => { items.forEach((i) => { i.el.classList.remove('on'); i.cv.remove(); }); items = []; });
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const it = items.find((i) => i.el === e.target); if (!it) return;
    it.vis = e.isIntersecting; if (!it.vis) it.seen = undefined; dirty = true;
  }));
  document.querySelectorAll('[data-fx]').forEach((el, i) => {
    const kind = el.dataset.fx, scene = new T.Scene(), g = new T.Group(), cam = new T.PerspectiveCamera(30, 1, .1, 50);
    cam.position.z = kind === 'net' ? 9.5 : 8.6; build[kind](g);
    const d = new T.DirectionalLight('#fff', 2.2); d.position.set(3, 4, 6);
    scene.add(g, new T.HemisphereLight('#fff4e6', '#4a3526', 1.8), d);
    const cv = document.createElement('canvas'); el.append(cv);
    items.push({ el, cv, g, kind, scene, cam, i, vis: false }); io.observe(el);
  });
}
function theme() {
  const c = getComputedStyle(H).getPropertyValue('--ac').trim();
  if (c) { ac.color.set(c); ac.emissive.set(c); items.forEach((i) => { const m = i.g.userData.m; if (m) m.color.set(c); }); }
  if (c && W) { W.u.c.value.set(c); W.line.color.set(c); }
  dirty = true;
}
let on;
function motion() {
  dirty = true;
  if (on === !still()) return;
  on = !still();
  if (!on) { ctx?.revert(); lenis?.destroy(); ctx = lenis = null; return; }
  lenis = new Lenis({ anchors: { offset: -72 }, allowNestedScroll: true, prevent: (n) => !!n.closest?.('.sheet') });
  lenis.on('scroll', ScrollTrigger.update);
  ctx = gsap.context(() => {
    const tween = (el, a, b, start = 'top 96%', end = 'top 68%', trigger = el) =>
      gsap.fromTo(el, a, { ...b, ease: 'none', scrollTrigger: { trigger, start, end, scrub: .4 } });
    document.querySelectorAll('main section h2').forEach((e) => tween(e, { x: -24, opacity: .2, clipPath: 'inset(-20% 100% -20% -5%)' }, { x: 0, opacity: 1, clipPath: 'inset(-20% -10% -20% -5%)' }));
    document.querySelectorAll('#intro>.card,.botc').forEach((e) => tween(e, { scale: .94, clipPath: 'inset(14% 10% 14% 10% round 28px)' }, { scale: 1, clipPath: 'inset(-8% -8% -8% -8% round 28px)' }, 'top 96%', 'top 60%'));
    document.querySelectorAll('#zg>*').forEach((e, i) => tween(e, { '--fy': 24 + i * 16 + 'px' }, { '--fy': '0px' }, 'top bottom', 'top 70%', '#zg'));
    document.querySelectorAll('.hero>h1,.hero>p').forEach((e, i) => tween(e, { y: 0, opacity: 1 }, { y: -30 - i * 18, opacity: .3 }, 'top top', 'bottom top', '.hero'));
  });
}
/* ---- scroll-driven world: camera, morphing particles, gates, light ---- */
const ptr = { x: 0, y: 0, tx: 0, ty: 0, cx: -999, cy: -999 }, drag = { a: 0, v: 0, x: null };
let W;
const SEL = ['.hero', '#intro', '#news', '#rules', '#tools', '#bot', '#zone'];
function shape(k, i, n) {
  const u = i / n, a = i * 2.39996, r = ((i * 7919) % 101) / 101, z = ((i * 104729) % 97) / 97 - .5;
  const ball = (R0) => { const y = 1 - 2 * u, q = Math.sqrt(1 - y * y); return [Math.cos(a) * q * R0, y * R0, Math.sin(a) * q * R0]; };
  if (k === 0) return [Math.cos(a) * (4 + r * 1.6), Math.sin(a) * (4 + r * 1.6), z * 5]; // tavern portal
  if (k === 1) { const x = (r - .5) * 18, d = (u - .5) * 12; return [x, -3.4 + Math.sin(x * .8 + d) * .6, d]; } // wave floor
  if (k === 2) return [((i % 14) - 6.5) * 1.25, (r - .5) * 12, z * 4]; // news streams
  if (k === 3) return [((i % 24) - 11.5) * .65, (Math.floor(i / 24) / (n / 24) - .5) * 9, -2]; // orderly grid
  if (k === 4) { const p = [(r - .5) * 6, (((i * 31) % 89) / 89 - .5) * 6, z * 6]; p[i % 3] = i % 2 ? 3 : -3; return p; } // dice cube
  if (k === 5) return ball(3.8); // bot orb
  return i % 3 ? ball(5.5) : [Math.cos(a) * 7.5, Math.sin(a) * 1.4, Math.sin(a) * 4]; // community orbit
}
function makeWorld() {
  let r; try { r = new T.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' }); } catch { return; }
  const cv = r.domElement; cv.id = 'world'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
  const n = innerWidth < 700 ? 900 : 2200, shapes = SEL.map((_, k) => new Float32Array(Array.from({ length: n }, (_, i) => shape(k, i, n)).flat()));
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(shapes[0].slice(), 3)); geo.setAttribute('to', new T.BufferAttribute(shapes[1].slice(), 3));
  const u = { m: { value: 0 }, t: { value: 0 }, c: { value: new T.Color() }, l: { value: new T.Vector3() }, o: { value: .6 }, d: { value: 1 } };
  const mat = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec3 to;uniform float m,t,d;uniform vec3 l;varying float a,g;void main(){vec3 p=mix(position,to,m);p.y+=sin(t+p.x*1.7)*.09;vec4 v=modelViewMatrix*vec4(p,1.);float f=abs(-v.z-10.);gl_PointSize=(2.2+f*.75)*d*10./max(2.,-v.z);a=1./(1.+f*.3);g=1./(1.+distance(p,l)*.35);gl_Position=projectionMatrix*v;}',
    fragmentShader: 'uniform vec3 c;uniform float o;varying float a,g;void main(){float k=length(gl_PointCoord-.5);if(k>.5)discard;gl_FragColor=vec4(mix(c,vec3(1.,.72,.4),g),smoothstep(.5,.15,k)*a*o*(.75+g));}' });
  const scene = new T.Scene(), pts = new T.Points(geo, mat), gates = new T.Group(), line = new T.LineBasicMaterial({ transparent: true, opacity: .16 });
  pts.frustumCulled = false;
  for (let i = 0; i < 7; i++) {
    const s = 6 + (i % 2), g = new T.LineLoop(new T.BufferGeometry().setFromPoints(new T.EllipseCurve(0, 0, s, s).getPoints(6).slice(0, 6).map((p) => new T.Vector3(p.x, p.y, 0))), line);
    g.position.z = -i * 5; gates.add(g);
  }
  scene.add(pts, gates);
  W = { r, cv, u, geo, shapes, scene, pts, gates, line, cam: new T.PerspectiveCamera(50, 1, .1, 60), pos: 0, seg: 0, q: Math.min(devicePixelRatio, 1.5), slow: 0 };
  cv.addEventListener('webglcontextlost', () => { cv.remove(); W = null; });
  sizeWorld();
}
function sizeWorld() {
  if (!W) return;
  W.r.setPixelRatio(W.q); W.r.setSize(innerWidth, innerHeight, false); W.u.d.value = W.q;
  W.cam.aspect = innerWidth / innerHeight; W.cam.updateProjectionMatrix(); dirty = true;
}
function sectionPos() {
  const mid = innerHeight / 2, c = SEL.map((s) => { const b = document.querySelector(s).getBoundingClientRect(); return b.top + Math.min(b.height, innerHeight) / 2; });
  if (scrollY < 2) return 0;
  if (scrollY + innerHeight > H.scrollHeight - 2) return c.length - 1;
  let i = 0; while (i < c.length - 2 && c[i + 1] < mid) i++;
  return i + clamp((mid - c[i]) / (c[i + 1] - c[i] || 1));
}
function world(t, dt) {
  const s = still(), k = 1 - Math.exp(-dt * 8);
  ptr.x += ((s ? 0 : ptr.tx) - ptr.x) * k; ptr.y += ((s ? 0 : ptr.ty) - ptr.y) * k;
  if (drag.x === null) { drag.a += drag.v; drag.v *= .92; drag.a *= .96; }
  H.style.setProperty('--mx', ptr.x.toFixed(3)); H.style.setProperty('--my', ptr.y.toFixed(3));
  if (!W) return;
  const goal = sectionPos(); W.pos += (goal - W.pos) * (s ? 1 : k);
  const seg = Math.min(SEL.length - 2, Math.floor(W.pos)), f = W.pos - seg, e = f * f * (3 - 2 * f);
  if (seg !== W.seg) {
    W.seg = seg;
    for (const [name, j] of [['position', seg], ['to', seg + 1]]) { const a = W.geo.attributes[name]; a.array.set(W.shapes[j]); a.needsUpdate = true; }
  }
  const tt = s ? 0 : t;
  W.u.m.value = e; W.u.t.value = tt;
  W.u.l.value.set(Math.sin(W.pos * 2) * 4 + ptr.x * 3, Math.cos(W.pos * 1.5) * 3 - ptr.y * 3, 1);
  W.u.o.value = .62 - .2 * Math.min(1, W.pos); // quieter behind reading sections
  W.cam.position.set(Math.sin(W.pos * 1.1) * 1.4 + ptr.x * .9, Math.sin(W.pos * .7) * .6 - ptr.y * .6, 10 - Math.sin(f * Math.PI) * 2.2);
  W.cam.lookAt(0, 0, 0);
  W.pts.rotation.y = Math.sin(tt * .08) * .15 + drag.a; W.pts.rotation.z = W.pos === 0 ? tt * .04 : 0;
  W.gates.children.forEach((g, i) => { g.position.z = 4 - ((i * 5 - W.pos * 9 + 700) % 35); g.rotation.z = W.pos * .5 + i * .3 + tt * .03; });
  W.r.render(W.scene, W.cam); W.cv.dataset.s = W.pos.toFixed(2);
  // adaptive quality: lower resolution, then particle count, if frames stay slow
  W.slow = dt > .024 ? W.slow + 1 : Math.max(0, W.slow - 1);
  if (W.slow > 45) { W.slow = 0; if (W.q > .75) { W.q = Math.max(.75, W.q - .25); sizeWorld(); } else W.geo.setDrawRange(0, W.geo.attributes.position.count >> 1); }
}
addEventListener('pointermove', (e) => {
  ptr.cx = e.clientX; ptr.cy = e.clientY;
  if (e.pointerType === 'mouse') { ptr.tx = e.clientX / innerWidth * 2 - 1; ptr.ty = e.clientY / innerHeight * 2 - 1; }
  const c = e.target.closest?.('.card,.link');
  if (c) { const b = c.getBoundingClientRect(); c.style.setProperty('--px', e.clientX - b.left + 'px'); c.style.setProperty('--py', e.clientY - b.top + 'px'); }
}, { passive: true });
addEventListener('touchstart', (e) => { if (e.target.closest('.sheet,input,textarea,select')) return; const p = e.touches[0]; drag.x = p.clientX; ptr.cx = p.clientX; ptr.cy = p.clientY; }, { passive: true });
addEventListener('touchmove', (e) => {
  if (drag.x === null) return;
  const p = e.touches[0]; drag.v = (p.clientX - drag.x) * .006; drag.a += drag.v; drag.x = p.clientX; ptr.cx = p.clientX; ptr.cy = p.clientY;
  ptr.tx = p.clientX / innerWidth * 2 - 1; ptr.ty = p.clientY / innerHeight * 2 - 1;
}, { passive: true });
for (const ev of ['touchend', 'touchcancel']) addEventListener(ev, () => { drag.x = null; ptr.tx = ptr.ty = 0; ptr.cx = ptr.cy = -999; });
addEventListener('resize', sizeWorld);
three(); makeWorld(); theme(); motion();
gsap.ticker.add(frame);
new MutationObserver(() => { motion(); theme(); }).observe(H, { attributes: true, attributeFilter: ['class', 'data-theme', 'style', 'data-tone'] });
mq.addEventListener('change', motion);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
addEventListener('resize', () => { dirty = true; });
addEventListener('scroll', () => { if (still()) dirty = false; }, { passive: true });
let tm; new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(() => { dirty = true; ScrollTrigger.refresh(); }, 200); }).observe(document.body);
