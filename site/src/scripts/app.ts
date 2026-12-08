import { lenis, ScrollTrigger } from './core';

/* ------------------------------------------------------------------ header */
const hdr = document.getElementById('site-header') as HTMLElement | null;
if (hdr) {
  const darkHero = document.querySelector<HTMLElement>('[data-header-dark]');
  const threshold = () => {
    if (hdr.dataset.theme === 'dark' && darkHero) return Math.max(40, darkHero.offsetHeight * 0.55);
    return 8;
  };
  let th = threshold();
  window.addEventListener('resize', () => (th = threshold()));
  const onScroll = () => hdr.classList.toggle('is-scrolled', window.scrollY > th);
  lenis.on('scroll', onScroll);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- mega menu
  const nav = hdr.querySelector<HTMLElement>('.hdr__nav')!;
  const pill = hdr.querySelector<HTMLElement>('.hdr__pill')!;
  const frame = hdr.querySelector<HTMLElement>('.hdr__frame')!;
  const triggers = [...hdr.querySelectorAll<HTMLButtonElement>('.hdr__trigger')];
  const panels = [...hdr.querySelectorAll<HTMLElement>('.hdr__panel')];
  const zone = [hdr.querySelector('.hdr__bar')!, hdr.querySelector('.hdr__frame')!];
  let current: string | null = null;
  let closeT: number | undefined;
  let openT: number | undefined;

  const movePill = (btn: HTMLElement) => {
    const nb = nav.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    pill.style.width = `${b.width}px`;
    pill.style.transform = `translateX(${b.left - nb.left}px)`;
  };
  const open = (key: string) => {
    clearTimeout(closeT);
    const btn = triggers.find((t) => t.dataset.menu === key)!;
    const wasOpen = !!current;
    current = key;
    if (!wasOpen) pill.style.transition = 'none';
    movePill(btn);
    if (!wasOpen) { pill.offsetWidth; pill.style.transition = ''; }
    triggers.forEach((t) => t.setAttribute('aria-expanded', String(t === btn)));
    const prevH = frame.offsetHeight;
    panels.forEach((p) => p.classList.toggle('is-active', p.dataset.panel === key));
    const target = panels.find((p) => p.dataset.panel === key)!;
    const h = target.offsetHeight;
    if (wasOpen) {
      frame.style.height = `${prevH}px`;
      frame.offsetHeight;
    }
    frame.style.height = `${h}px`;
    hdr.classList.add('is-open');
  };
  const close = () => {
    current = null;
    hdr.classList.remove('is-open');
    triggers.forEach((t) => t.setAttribute('aria-expanded', 'false'));
  };
  const scheduleClose = () => { clearTimeout(openT); closeT = window.setTimeout(close, 180); };

  triggers.forEach((t) => {
    t.addEventListener('mouseenter', () => {
      clearTimeout(closeT);
      clearTimeout(openT);
      openT = window.setTimeout(() => open(t.dataset.menu!), current ? 0 : 60);
    });
    t.addEventListener('click', () => (current === t.dataset.menu ? close() : open(t.dataset.menu!)));
  });
  zone.forEach((z) => {
    z.addEventListener('mouseleave', scheduleClose);
    z.addEventListener('mouseenter', () => clearTimeout(closeT));
  });
  hdr.querySelector('.hdr__scrim')!.addEventListener('click', close);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); setMobile(false); } });
  window.addEventListener('resize', () => { if (current) { const b = triggers.find((t) => t.dataset.menu === current); b && movePill(b); } });

  // ---- mobile
  const burger = hdr.querySelector<HTMLButtonElement>('.hdr__burger')!;
  const mnav = hdr.querySelector<HTMLElement>('.mnav')!;
  const setMobile = (on: boolean) => {
    hdr.classList.toggle('is-mobile-open', on);
    burger.setAttribute('aria-expanded', String(on));
    mnav.setAttribute('aria-hidden', String(!on));
    on ? lenis.stop() : lenis.start();
  };
  burger.addEventListener('click', () => setMobile(!hdr.classList.contains('is-mobile-open')));
  hdr.querySelectorAll('.mnav__toggle').forEach((b) => b.addEventListener('click', () => b.parentElement!.classList.toggle('is-open')));
}

/* ------------------------------------------------------------------ reveal */
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
  },
  { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
);
document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((g) => {
  [...g.children].forEach((c, i) => {
    const el = c as HTMLElement;
    if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
    el.style.setProperty('--d', String(i * 90));
  });
});
document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

/* ------------------------------------------------------------------ accordion */
document.querySelectorAll<HTMLButtonElement>('.acc__q').forEach((q) =>
  q.addEventListener('click', () => {
    const item = q.closest('.acc__item')!;
    const on = !item.classList.contains('is-open');
    item.classList.toggle('is-open', on);
    q.setAttribute('aria-expanded', String(on));
    setTimeout(() => ScrollTrigger.refresh(), 520);
  }),
);

/* ------------------------------------------------------------------ cookie consent */
const consent = document.querySelector<HTMLElement>('.consent');
if (consent) {
  const KEY = 'mtmc-consent';
  const show = () => consent.classList.add('is-open');
  if (!localStorage.getItem(KEY)) setTimeout(show, document.body.classList.contains('has-loader') ? 4200 : 1400);
  consent.querySelectorAll<HTMLButtonElement>('[data-consent]').forEach((b) =>
    b.addEventListener('click', () => {
      localStorage.setItem(KEY, b.dataset.consent!);
      consent.classList.remove('is-open');
    }),
  );
  document.querySelectorAll('[data-cookie-open]').forEach((b) => b.addEventListener('click', show));
}

/* ------------------------------------------------------------------ video modal */
const vm = document.querySelector<HTMLElement>('.vmodal');
if (vm) {
  const v = vm.querySelector('video')!;
  const closeVm = () => { vm.classList.remove('is-open'); vm.setAttribute('aria-hidden', 'true'); v.pause(); lenis.start(); };
  document.querySelectorAll<HTMLElement>('[data-video-modal]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.preventDefault();
      v.src = b.dataset.videoModal!;
      vm.classList.add('is-open');
      vm.setAttribute('aria-hidden', 'false');
      lenis.stop();
      v.play().catch(() => {});
    }),
  );
  vm.addEventListener('click', (e) => { if (e.target === vm) closeVm(); });
  vm.querySelector('.vmodal__close')!.addEventListener('click', closeVm);
  window.addEventListener('keydown', (e) => e.key === 'Escape' && closeVm());
}

/* ------------------------------------------------------------------ simple carousels (prev/next scroll) */
document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((root) => {
  const track = root.querySelector<HTMLElement>('[data-carousel-track]')!;
  const prev = root.querySelector<HTMLButtonElement>('[data-carousel-prev]');
  const next = root.querySelector<HTMLButtonElement>('[data-carousel-next]');
  const step = () => (track.firstElementChild as HTMLElement)?.getBoundingClientRect().width + 32 || 400;
  const sync = () => {
    if (prev) prev.disabled = track.scrollLeft < 4;
    if (next) next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4;
  };
  prev?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  track.addEventListener('scroll', sync, { passive: true });
  sync();
});

/* ------------------------------------------------------------------ in-page anchors through lenis */
const scrollToHash = (hash: string) => {
  const t = hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)));
  if (t) lenis.scrollTo(t, { offset: -110 });
  return !!t;
};
const samePage = (u: URL) => u.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '') && u.search === location.search;
document.querySelectorAll<HTMLAnchorElement>('a[href*="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const u = new URL(a.href, location.href);
    if (samePage(u) && scrollToHash(u.hash)) e.preventDefault();
  }),
);

window.addEventListener('load', () => ScrollTrigger.refresh());
