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
  if (document.hidden || H.classList.contains('splash') || (still() && !dirty) || time - last < 1 / 32) return;
  last = time; dirty = false;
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
    document.querySelectorAll('main section h2').forEach((e) => tween(e, { x: -24, opacity: .2 }, { x: 0, opacity: 1 }));
    document.querySelectorAll('#intro>.card,.botc').forEach((e) => tween(e, { scale: .94 }, { scale: 1 }));
    document.querySelectorAll('#zg>*').forEach((e, i) => tween(e, { '--fy': 24 + i * 16 + 'px' }, { '--fy': '0px' }, 'top bottom', 'top 70%', '#zg'));
    document.querySelectorAll('.hero>h1,.hero>p').forEach((e, i) => tween(e, { y: 0, opacity: 1 }, { y: -30 - i * 18, opacity: .3 }, 'top top', 'bottom top', '.hero'));
  });
}
three(); theme(); motion();
gsap.ticker.add(frame);
new MutationObserver(() => { motion(); theme(); }).observe(H, { attributes: true, attributeFilter: ['class', 'data-theme', 'style', 'data-tone'] });
mq.addEventListener('change', motion);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
addEventListener('resize', () => { dirty = true; });
addEventListener('scroll', () => { if (still()) dirty = false; }, { passive: true });
let tm; new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(() => { dirty = true; ScrollTrigger.refresh(); }, 200); }).observe(document.body);
