import { animate, inView, scroll, stagger } from 'motion';
import { mountHero } from './hero.js';
import { mountTerminal } from './terminal.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = [0.22, 1, 0.36, 1];
document.documentElement.classList.add('js');

/* ---------- hero: shader rings + wordmark ---------- */
const heroEl = $('#hero');
const hero = mountHero($('#hero-gl'));

const wm = $('.wordmark-text');
wm.innerHTML = [...wm.textContent].map((c) => `<span class="ch">${c}</span>`).join('');

if (reduce) {
  document.documentElement.classList.add('still');
} else {
  animate('.wordmark-mark', { opacity: [0, 1], scale: [0.6, 1], rotate: [-90, 0] }, { duration: 1.2, ease: EASE });
  animate('.wordmark-text .ch', { opacity: [0, 1], y: [40, 0], filter: ['blur(12px)', 'blur(0px)'] },
    { duration: 0.9, delay: stagger(0.06, { startDelay: 0.25 }), ease: EASE });
  animate('.reveal-hero', { opacity: [0, 1], y: [18, 0] },
    { duration: 0.8, delay: stagger(0.1, { startDelay: 0.6 }), ease: EASE });

  // hero recedes as you scroll past it; rings open up
  scroll((p) => {
    if (hero) hero.scroll = p;
    $('.hero-inner').style.transform = `translateY(${p * -80}px) scale(${1 - p * 0.06})`;
    $('.hero-inner').style.opacity = String(1 - p * 1.4);
  }, { target: heroEl, offset: ['start start', 'end start'] });

  inView('.reveal', (a) => {
    const el = a instanceof Element ? a : a.target; // v11 passes the entry, later versions the element
    animate(el, { opacity: [0, 1], y: [28, 0] }, { duration: 0.8, ease: EASE });
  }, { margin: '0px 0px -12% 0px' });

  inView('.grid', (a) => {
    const el = a instanceof Element ? a : a.target;
    animate($$('.card', el), { opacity: [0, 1], y: [36, 0], scale: [0.97, 1] },
      { duration: 0.8, delay: stagger(0.08), ease: EASE });
  }, { margin: '0px 0px -10% 0px' });
}

/* ---------- showcase: live terminal, driven by the steps ---------- */
const keycap = $('#keycap');
let showVisible = false;
function showKey(label) {
  if (!showVisible || reduce) return;
  const k = document.createElement('kbd');
  k.textContent = label;
  keycap.appendChild(k);
  while (keycap.children.length > 4) keycap.firstChild.remove();
  animate(k, { opacity: [0, 1], y: [14, 0], scale: [0.8, 1] }, { duration: 0.35, ease: EASE });
  setTimeout(() => animate(k, { opacity: 0, y: -10 }, { duration: 0.4 }).then(() => k.remove()), 1300);
}

// The terminal is drawn to a canvas in JetBrains Mono — wait for the face
// (with Vietnamese glyphs) so the first frames don't fall back to a system font.
const fontsReady = Promise.race([
  Promise.all([
    document.fonts.load('400 32px "JetBrains Mono"', 'Khói ạ ━╭'),
    document.fonts.load('700 32px "JetBrains Mono"', 'Khói ạ ━╭'),
  ]),
  new Promise((r) => setTimeout(r, 2500)),
]);

fontsReady.then(() => {
  const term = mountTerminal($('#term'), { onKey: showKey });
  const steps = $$('.step');
  const dots = $$('.dots li');
  const select = (i) => {
    steps.forEach((s, j) => s.classList.toggle('on', j === i));
    dots.forEach((d, j) => d.classList.toggle('on', j === i));
    term.setScene(i);
  };
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) select(+e.target.dataset.scene);
  }, { rootMargin: matchMedia('(max-width: 960px)').matches ? '-72% 0px -22% 0px' : '-45% 0px -45% 0px' });
  steps.forEach((s) => io.observe(s));
  new IntersectionObserver(([e]) => { showVisible = e.isIntersecting; }).observe($('#term'));
  if (!reduce) animate('#term', { opacity: [0, 1] }, { duration: 1 });
});

/* ---------- copy buttons ---------- */
for (const box of $$('[data-copy]')) {
  const btn = $('.copy', box);
  btn.addEventListener('click', async () => {
    const text = $('code', box).textContent;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const r = document.createRange(); r.selectNodeContents($('code', box));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      document.execCommand('copy'); sel.removeAllRanges();
    }
    btn.textContent = 'Đã chép ✓';
    btn.classList.add('ok');
    if (!reduce) animate(btn, { scale: [0.9, 1] }, { duration: 0.3, ease: EASE });
    setTimeout(() => { btn.textContent = 'Sao chép'; btn.classList.remove('ok'); }, 1800);
  });
}

/* ---------- nav: solid once past the hero ---------- */
const nav = $('.nav');
new IntersectionObserver(([e]) => nav.classList.toggle('solid', !e.isIntersecting),
  { rootMargin: '-64px 0px 0px 0px', threshold: 0.02 }).observe($('.hero-inner'));
