import createGlobe from 'cobe';
import { lenis, reducedMotion } from './core';
import { CN_CITIES, ORIGINS, FLIGHTS } from '../data/globe';

const root = document.getElementById('loader');
if (root && new URLSearchParams(location.search).has('noloader')) {
  root.remove();
  document.body.classList.add('is-loaded');
} else if (root) run(root);

function run(root: HTMLElement) {
  const html = document.documentElement;
  html.classList.add('is-loading');
  document.body.classList.add('has-loader');
  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  lenis.stop();

  const canvas = root.querySelector<HTMLCanvasElement>('.ldr__canvas')!;
  const globeEl = root.querySelector<HTMLElement>('.ldr__globe')!;
  const statusEl = root.querySelector<HTMLElement>('[data-status]');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let size = globeEl.offsetWidth;

  const RED: [number, number, number] = [0.918, 0.173, 0];
  const INK: [number, number, number] = [0.2, 0.19, 0.18];
  const toRad = (d: number) => (d * Math.PI) / 180;
  // COBE's original tilt (theta 0.2, as in its own demo); the spin stops when China's
  // central meridian (~105°E) faces the viewer
  const CHINA_LON = 105;
  const CHINA_PHI = Math.PI - (toRad(CHINA_LON) - Math.PI / 2);
  const theta = 0.2;
  const hold = new URLSearchParams(location.search).has('holdloader');

  // The globe auto-rotates until China's meridian is centred (1.5 s after it appears),
  // then the zoom-and-fade exit plays and the page is entered.
  const SPIN = reducedMotion ? 400 : 1500;
  const SPIN_FROM = reducedMotion ? 0.1 : 0.85; // radians still to rotate at t=0
  let phi = CHINA_PHI - SPIN_FROM;

  const markers = [
    ...CN_CITIES.map((c) => ({ location: c.loc, size: c.label ? 0.05 : 0.032, id: c.id, color: RED })),
    ...ORIGINS.map((c) => ({ location: c.loc, size: 0.03, id: c.id, color: INK })),
  ];
  const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t: number) => 1 - (1 - t) * (1 - t);
  // every arc is drawn by the time China is centred; a bright "flight" head then runs
  // along each towards China
  const DRAW = 0.75;
  const flights = FLIGHTS.map((f, i) => ({ ...f, delay: 0.1 + i * 0.045, period: 1.4 + (i % 5) * 0.25 }));
  const BASE: [number, number, number] = [0.93, 0.62, 0.55];

  const arcsAt = (t: number) => {
    const out: any[] = [];
    for (const f of flights) {
      const local = t - f.delay;
      const p = local <= 0 ? 0 : local >= DRAW ? 1 : easeInOut(local / DRAW);
      out.push({ from: f.from, to: f.to, color: BASE, progress: p, ...(f.label ? { id: f.id } : {}) });
      if (local > DRAW) {
        const k = ((local - DRAW) / f.period) % 1;
        const head = easeInOut(k);
        out.push({ from: f.from, to: f.to, color: RED, progress: [Math.max(0, head - 0.16), head] });
      }
    }
    return out;
  };

  const globe = createGlobe(canvas, {
    devicePixelRatio: dpr,
    width: size * dpr,
    height: size * dpr,
    phi,
    theta,
    dark: 0,
    diffuse: 1.15,
    mapSamples: 20000,
    mapBrightness: 0.9,
    mapBaseBrightness: 0,
    baseColor: [1, 1, 1],
    markerColor: RED,
    glowColor: [0.93, 0.93, 0.92],
    markers,
    arcs: arcsAt(0),
    arcColor: RED,
    arcWidth: 0.55,
    arcHeight: 0.26,
    markerElevation: 0.012,
    opacity: 0.96,
  } as any);

  const onResize = () => {
    size = globeEl.offsetWidth;
    globe.update({ width: size * dpr, height: size * dpr } as any);
  };
  window.addEventListener('resize', onResize);

  // ---------------------------------------------------------------- timeline
  const statuses = ['Loading flights', 'Matching specialists', 'Preparing your journey', 'Welcome'];
  let t0 = 0;
  let shown = 0;
  let raf = 0;
  // COBE appends its anchor <div>s to the canvas parent on first render. CSS anchor
  // positioning only accepts anchors that precede the positioned element, so move the
  // label layer after them once they exist.
  const layer = root.querySelector<HTMLElement>('.ldr__anchored');
  let layerMoved = false;
  const tick = (now: number) => {
    if (!t0) {
      // the clock starts on the first painted frame, when the globe becomes visible
      t0 = now;
      root.classList.add('is-in');
    }
    const elapsed = now - t0;
    // decelerating spin that lands exactly on China
    const k = Math.min(1, elapsed / SPIN);
    shown = k;
    phi = CHINA_PHI - SPIN_FROM * (1 - easeOut(k));
    if (statusEl) statusEl.textContent = statuses[Math.min(3, Math.floor(k * 3.2))];
    if (k >= 1 && !hold) leave();
    globe.update({ phi, arcs: arcsAt(elapsed / 1000) } as any);
    if (!layerMoved && layer) { layerMoved = true; globeEl.append(layer); }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  let left = false;
  function leave() {
    if (left) return;
    left = true;
    root.classList.add('is-leaving');
    html.classList.remove('is-loading');
    document.body.classList.add('is-loaded');
    window.dispatchEvent(new CustomEvent('loader:done'));
    setTimeout(() => {
      lenis.start();
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      globe.destroy();
      root.remove();
    }, 1300);
  }
  // allow skipping
  if (!hold) {
    root.addEventListener('click', () => { if (shown > 0.3) leave(); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Enter') leave(); }, { once: true });
  }
}
