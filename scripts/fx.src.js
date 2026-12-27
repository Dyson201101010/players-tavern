// Text-driven motion only (no 3D): smooth scroll, scroll-linked reveals, pointer/touch interaction.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
gsap.registerPlugin(ScrollTrigger);
const H = document.documentElement, mq = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => mq.matches || H.classList.contains('rm');
let lenis, ctx, on;

// hero title: one span per letter, words kept unbroken, original text exposed to screen readers
const h1 = document.querySelector('.hero h1');
let letters = [], pos = [];
function split() {
  if (!h1 || h1.querySelector('.ch')) return;
  h1.setAttribute('aria-label', h1.textContent.trim().replace(/\s+/g, ' '));
  const walk = (node) => [...node.childNodes].forEach((n) => {
    if (n.nodeType === 1) return walk(n);
    if (n.nodeType !== 3 || !n.textContent.trim()) return;
    const f = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach((word) => {
      if (!word.trim()) return f.append(word);
      const w = document.createElement('span'); w.className = 'wd'; w.setAttribute('aria-hidden', 'true');
      for (const c of word) { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.append(s); }
      f.append(w);
    });
    n.replaceWith(f);
  });
  walk(h1);
  letters = [...h1.querySelectorAll('.ch')].map((el) => ({ el, y: gsap.quickTo(el, 'y', { duration: .55, ease: 'power3' }) }));
}
// letters rise softly near the pointer or finger
let px = null, py = 0, raf = 0;
function wave() {
  raf = 0;
  if (!on || !h1) return;
  const box = h1.getBoundingClientRect();
  if (box.bottom < 0) return;
  if (!pos.length) pos = letters.map(({ el }) => [el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight / 2]);
  const o = letters[0]?.el.offsetParent?.getBoundingClientRect();
  letters.forEach((l, i) => {
    const near = px === null || !o ? 0 : Math.max(0, 1 - Math.hypot(px - o.left - pos[i][0], py - o.top - pos[i][1]) / 120);
    l.y(-12 * near * near);
    l.el.classList.toggle('lit', near > .45);
  });
}
const ask = () => { raf ||= requestAnimationFrame(wave); };
function point(e) {
  const p = e.touches ? e.touches[0] : e;
  if (!p) return;
  px = p.clientX; py = p.clientY; ask();
  const t = e.target.closest?.('h2,.card,.link');
  if (t) { const b = t.getBoundingClientRect(); t.style.setProperty('--px', px - b.left + 'px'); t.style.setProperty('--py', py - b.top + 'px'); }
}
const leave = () => { px = null; ask(); };
addEventListener('pointermove', point, { passive: true });
addEventListener('touchstart', point, { passive: true });
addEventListener('touchmove', point, { passive: true });
addEventListener('touchend', leave);
addEventListener('touchcancel', leave);
H.addEventListener('pointerleave', leave);
addEventListener('resize', () => { pos = []; });

function build() {
  ctx?.revert();
  ctx = gsap.context(() => {
    // every tween is scrubbed, so it plays backwards when the reader scrolls up
    const tween = (el, from, to, start = 'clamp(top 98%)', end = 'clamp(top 76%)', trigger = el) =>
      gsap.fromTo(el, from, { ...to, ease: 'sine.out', scrollTrigger: { trigger, start, end, scrub: .8 } });
    document.querySelectorAll('main section h2').forEach((h) => {
      tween(h, { y: 26, opacity: 0 }, { y: 0, opacity: 1 });
      const s = h.querySelector('span');
      if (s) tween(s, { '--hl': '0%' }, { '--hl': '100%' }, 'clamp(top 85%)', 'clamp(top 50%)', h);
    });
    document.querySelectorAll('#intro .card p, #intro .card li, .botc p, .botc li, #zone > p, #tools > p, #news > p')
      .forEach((e) => tween(e, { y: 18, opacity: .15 }, { y: 0, opacity: 1 }));
    document.querySelectorAll('#zg>*').forEach((e, i) => tween(e, { '--fy': 20 + i * 14 + 'px' }, { '--fy': '0px' }, 'clamp(top bottom)', 'clamp(top 72%)', '#zg'));
    document.querySelectorAll('.hero>h1,.hero>p').forEach((e, i) => tween(e, { y: 0, opacity: 1 }, { y: -26 - i * 16, opacity: .25 }, 'top top', 'bottom top', '.hero'));
  });
}
function motion() {
  if (on === !still()) return;
  on = !still();
  if (!on) { ctx?.revert(); lenis?.destroy(); ctx = lenis = null; gsap.set(letters.map((l) => l.el), { clearProps: 'transform' }); return; }
  split();
  lenis = new Lenis({ lerp: .09, anchors: { offset: -72 }, allowNestedScroll: true, prevent: (n) => !!n.closest?.('.sheet') });
  lenis.on('scroll', ScrollTrigger.update);
  build();
}
gsap.ticker.add((t) => lenis?.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
motion();
new MutationObserver(motion).observe(H, { attributes: true, attributeFilter: ['class'] });
// a language switch re-renders some text, so rebuild the reveals
new MutationObserver(() => setTimeout(() => { pos = []; if (on) build(); }, 400)).observe(H, { attributes: true, attributeFilter: ['lang'] });
mq.addEventListener('change', motion);
let tm; new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(() => ScrollTrigger.refresh(), 200); }).observe(document.body);

// hover and touch feedback for every block; .tch works the same for mouse and finger
const HOT = 'main section, main .card, main .link, main .dwrap, main li, .blk, .btn, .chipb, .hero>p, footer button';
const glow = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'glow' }));
let hot = new Set(), off;
function mark(target) {
  const next = new Set();
  for (let e = target; e && e.closest; e = e.parentElement) if (e.matches(HOT)) next.add(e);
  hot.forEach((e) => next.has(e) || e.classList.remove('tch'));
  next.forEach((e) => e.classList.add('tch'));
  hot = next;
}
function track(e) {
  clearTimeout(off);
  const p = e.touches ? e.touches[0] : e;
  if (!p) return;
  glow.style.transform = `translate(${p.clientX}px,${p.clientY}px)`;
  glow.classList.add('on');
  mark(e.target);
}
const release = () => { off = setTimeout(() => { glow.classList.remove('on'); mark(null); }, 700); };
addEventListener('pointermove', (e) => e.pointerType === 'mouse' && track(e), { passive: true });
addEventListener('pointerdown', (e) => {
  track(e);
  if (still()) return;
  const r = document.body.appendChild(Object.assign(document.createElement('i'), { className: 'rip' }));
  r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
  setTimeout(() => r.remove(), 700);
}, { passive: true });
addEventListener('touchstart', track, { passive: true });
addEventListener('touchmove', track, { passive: true });
addEventListener('touchend', release);
addEventListener('touchcancel', release);
H.addEventListener('pointerleave', release);
