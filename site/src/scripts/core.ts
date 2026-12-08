import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window { __lenis?: Lenis }
}

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function createLenis() {
  if (window.__lenis) return window.__lenis;
  const l = new Lenis({ lerp: 0.1, wheelMultiplier: 1.1, smoothWheel: !reducedMotion });
  l.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => l.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  window.__lenis = l;
  return l;
}

export const lenis = createLenis();
export { gsap, ScrollTrigger };

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
