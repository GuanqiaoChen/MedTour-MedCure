import { gsap, ScrollTrigger, lenis, clamp, range, reducedMotion } from './core';

const desktop = () => window.matchMedia('(min-width: 1001px)').matches;

/* ------------------------------------------------ counters */
const countIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target as HTMLElement;
    countIO.unobserve(el);
    const to = Number(el.dataset.countTo);
    const suffix = el.dataset.suffix || '';
    const obj = { v: 0 };
    gsap.to(obj, { v: to, duration: reducedMotion ? 0 : 1.8, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(obj.v) + suffix) });
  });
}, { threshold: 0.6 });
document.querySelectorAll('[data-count-to]').forEach((el) => countIO.observe(el));

/* ------------------------------------------------ stagger ladder */
const cards = document.querySelector<HTMLElement>('[data-stagger]');
if (cards) {
  ScrollTrigger.create({
    trigger: cards,
    start: 'top bottom',
    end: 'bottom 35%',
    scrub: true,
    onUpdate: (st) => {
      const step = desktop() ? 8 + st.progress * 52 : 0;
      cards.style.setProperty('--step', `${step}px`);
    },
  });
}

/* ------------------------------------------------ full image → blur */
const flow = document.querySelector<HTMLElement>('[data-flow]');
if (flow) {
  ScrollTrigger.create({
    trigger: flow,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (st) => {
      const p = st.progress;
      const b = range(p, 0.12, 0.34);
      flow.style.setProperty('--blur', `${(b * 44).toFixed(1)}px`);
      flow.style.setProperty('--veil', (b * 0.62).toFixed(3));
      flow.style.setProperty('--zoom', (1 + p * 0.06).toFixed(4));
    },
  });
}

/* ------------------------------------------------ pagoda layer */
// The pagoda lives in the page's bottom layer (.pz__stage, sticky) from "How it works"
// down to the video spotlight. It scrolls in with the page, holds in the middle of the
// screen while the sections scroll over it (the page never stops), comes apart and back
// together on the way, and leaves with the last section. It blurs wherever content above
// overlaps it.
const pz = document.querySelector<HTMLElement>('[data-pz]');
if (pz) {
  const canvas = pz.querySelector<HTMLCanvasElement>('.pz__canvas')!;
  const forced = new URLSearchParams(location.search).get('explode');
  let pagoda: Awaited<ReturnType<typeof import('./pagoda').createPagoda>> | null = null;
  let progress = 0;

  // 0 = intact, 1 = apart (spread + flipped/shifted), 2 = reassembled
  const cycle = (p: number) => {
    if (p < 0.06) return 0;
    if (p < 0.36) return (p - 0.06) / 0.3;
    if (p < 0.5) return 1;
    if (p < 0.88) return 1 + (p - 0.5) / 0.38;
    return 2;
  };
  const apply = () => {
    if (!pagoda) return;
    pagoda.state.explode = forced !== null ? Number(forced) : cycle(progress);
    pagoda.state.rotation = progress * Math.PI * 1.35;
  };
  // runs while the stage holds: from the top of "How it works" reaching the top of the
  // screen until the end of the layer reaches the bottom of the screen
  ScrollTrigger.create({
    trigger: pz, start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate: (st) => { progress = st.progress; apply(); },
  });

  // ---- dynamic blur: how much of the tower is covered by content in the upper layer
  const blockers = [...pz.querySelectorAll<HTMLElement>(
    '.story__left > *, .story__gallery, .cc__left > *, .cc__card, .stats__left > *, .stats__card, .rail__title, .rail__card',
  )];
  const MAX_BLUR = 16;
  let blur = 0;
  const onFrame = (r: { x0: number; y0: number; x1: number; y1: number }) => {
    const c = canvas.getBoundingClientRect();
    const x0 = Math.max(0, c.left + r.x0), x1 = Math.min(window.innerWidth, c.left + r.x1);
    const y0 = Math.max(0, c.top + r.y0), y1 = Math.min(window.innerHeight, c.top + r.y1);
    const area = Math.max(1, (x1 - x0) * (y1 - y0));
    let covered = 0;
    if (x1 > x0 && y1 > y0) {
      for (const el of blockers) {
        const b = el.getBoundingClientRect();
        if (b.bottom <= y0 || b.top >= y1 || b.right <= x0 || b.left >= x1 || b.height === 0) continue;
        covered += (Math.min(x1, b.right) - Math.max(x0, b.left)) * (Math.min(y1, b.bottom) - Math.max(y0, b.top));
      }
    }
    // a small graze (e.g. the end of a line of text) keeps the tower sharp
    const k = clamp((covered / area - 0.03) / 0.22);
    const target = reducedMotion ? 0 : k * k * (3 - 2 * k) * MAX_BLUR;
    blur += (target - blur) * 0.12;
    if (Math.abs(target - blur) < 0.05) blur = target;
    canvas.style.filter = blur > 0.1 ? `blur(${blur.toFixed(2)}px)` : '';
    // fade as well as blur, so text above stays easy to read
    canvas.style.opacity = String(1 - 0.6 * (blur / MAX_BLUR));
  };

  // lazy-load three.js + the model when the layer approaches
  const boot = async () => {
    const { createPagoda } = await import('./pagoda');
    pagoda = await createPagoda(canvas, { lite: window.innerWidth < 900, onFrame });
    apply();
    const vis = new IntersectionObserver(([e]) => (e.isIntersecting ? pagoda!.start() : pagoda!.stop()), { rootMargin: '10% 0px' });
    vis.observe(pz);
  };
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); boot(); } }, { rootMargin: '150% 0px' });
  near.observe(pz);

  window.addEventListener('pointermove', (e) => {
    if (!pagoda) return;
    pagoda.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  }, { passive: true });
}

/* ------------------------------------------------ "How it works" conveyor gallery */
// The four steps scroll upward on their own in an endless loop (the set is rendered
// twice); the step list on the left follows the panel in the middle of the gallery.
// Hovering pauses it; clicking a step brings that panel to the middle.
const story = document.querySelector<HTMLElement>('[data-story]');
const gallery = story?.querySelector<HTMLElement>('[data-belt]');
if (story && gallery) {
  const belt = gallery.querySelector<HTMLElement>('.story__belt')!;
  const items = [...story.querySelectorAll<HTMLElement>('.story__list li')];
  const panels = [...belt.querySelectorAll<HTMLElement>('.story__panel')];
  const n = items.length;
  const SPEED = reducedMotion ? 0 : 64; // px per second
  const pos = { y: 0 };
  let loop = 0;
  let hovering = false;
  let jumping = false;
  let active = 0;
  let raf = 0;
  let last = 0;

  const measure = () => { loop = panels[n].offsetTop - panels[0].offsetTop; };
  measure();
  new ResizeObserver(measure).observe(belt);
  const wrap = (y: number) => (loop > 0 ? ((y % loop) + loop) % loop : y);
  const centreOf = (k: number) => panels[k].offsetTop + panels[k].offsetHeight / 2;

  const setActive = (i: number) => {
    if (i === active) return;
    active = i;
    items.forEach((el, k) => el.classList.toggle('is-active', k === i));
  };
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (!hovering && !jumping) pos.y = wrap(pos.y + SPEED * dt);
    belt.style.transform = `translate3d(0, ${(-pos.y).toFixed(2)}px, 0)`;
    // the panel crossing the middle of the gallery is the active step
    const mid = pos.y + gallery.clientHeight / 2;
    let best = 0, dist = Infinity;
    for (let k = 0; k < panels.length; k++) {
      const d = Math.abs(centreOf(k) - mid);
      if (d < dist) { dist = d; best = k; }
    }
    const i = best % n;
    setActive(i);
    const p = panels[best];
    items[i]?.style.setProperty('--p', String(clamp((mid - p.offsetTop) / p.offsetHeight)));
  };
  const run = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
  const halt = () => { cancelAnimationFrame(raf); raf = 0; };
  new IntersectionObserver(([e]) => (e.isIntersecting ? run() : halt())).observe(story);

  gallery.addEventListener('pointerenter', () => { hovering = true; });
  gallery.addEventListener('pointerleave', () => { hovering = false; });
  gallery.addEventListener('focusin', () => { hovering = true; });
  gallery.addEventListener('focusout', () => { hovering = false; });

  items.forEach((li, i) =>
    li.querySelector('button')!.addEventListener('click', () => {
      // nearest copy of panel i, brought to the middle of the gallery
      const base = centreOf(i) - gallery.clientHeight / 2;
      const target = [base - loop, base, base + loop].reduce((a, b) => (Math.abs(b - pos.y) < Math.abs(a - pos.y) ? b : a));
      jumping = true;
      gsap.to(pos, { y: target, duration: 1.1, ease: 'power2.inOut', onComplete: () => { pos.y = wrap(pos.y); jumping = false; } });
    }),
  );
}

/* ------------------------------------------------ card carousel (autoplay) */
// "World-class medicine": one normal screen. The slides advance by themselves; each
// slide's chart draws when it becomes active. Phones show all slides stacked.
const cc = document.querySelector<HTMLElement>('[data-cc]');
if (cc) {
  const lis = [...cc.querySelectorAll<HTMLElement>('.cc__list li')];
  const slides = [...cc.querySelectorAll<HTMLElement>('.cc__slide')];
  const n = slides.length;
  const DURATION = 3.2; // seconds per slide
  let cur = 0;
  let t = 0;
  let raf = 0;
  let last = 0;
  const show = (i: number) => {
    cur = i;
    lis.forEach((el, k) => { el.classList.toggle('is-active', k === i); if (k !== i) el.style.setProperty('--p', '0'); });
    slides.forEach((el, k) => el.classList.toggle('is-active', k === i));
  };
  // start from a blank card so the first chart draws in front of the visitor
  slides[0]?.classList.remove('is-active');
  let started = false;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    if (!desktop()) return;
    if (!started) { started = true; show(0); }
    t += reducedMotion ? 0 : dt;
    if (t >= DURATION) { t = 0; show((cur + 1) % n); }
    lis[cur]?.style.setProperty('--p', String(clamp(t / DURATION)));
  };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
    else { cancelAnimationFrame(raf); raf = 0; }
  }, { threshold: 0.35 }).observe(cc);
}

/* ------------------------------------------------ spotlight scale */
const spot = document.querySelector<HTMLElement>('[data-spot] .spot__frame');
if (spot) {
  ScrollTrigger.create({
    trigger: spot,
    start: 'top bottom',
    end: 'top 20%',
    scrub: true,
    onUpdate: (st) => spot.style.setProperty('--s', String(0.94 + st.progress * 0.06)),
  });
}

window.addEventListener('loader:done', () => ScrollTrigger.refresh());
