// Interactions shared by sub-pages. Every block is feature-detected, so this module is safe on any page.
import { ScrollTrigger, lenis } from './core';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const refresh = () => requestAnimationFrame(() => ScrollTrigger.refresh());

/* ------------------------------------------------ quote carousel */
$$('[data-quotes]').forEach((root) => {
  const slides = $$('.quote', root);
  const dots = $$('.quotes__dots i', root);
  if (slides.length < 2) { $('.quotes__nav', root)?.setAttribute('hidden', ''); return; }
  let i = 0;
  let timer = 0;
  const go = (n: number) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
    dots.forEach((d, k) => d.classList.toggle('is-active', k === i));
  };
  const auto = () => { clearInterval(timer); timer = window.setInterval(() => go(i + 1), 7000); };
  $('[data-quote-prev]', root)?.addEventListener('click', () => { go(i - 1); auto(); });
  $('[data-quote-next]', root)?.addEventListener('click', () => { go(i + 1); auto(); });
  auto();
});

/* ------------------------------------------------ "view more" / "load more" lists */
$$('[data-more]').forEach((root) => {
  const step = Number(root.dataset.more) || 6;
  const btn = $<HTMLButtonElement>('[data-more-btn]', root);
  const items = () => $$('[data-more-item]', root).filter((el) => !el.classList.contains('is-filtered'));
  const update = (shown: number) => {
    const list = items();
    $$('[data-more-item]', root).forEach((el) => el.classList.add('is-hidden'));
    list.forEach((el, k) => el.classList.toggle('is-hidden', k >= shown));
    if (btn) btn.hidden = list.length <= shown;
    const empty = $('[data-more-empty]', root);
    if (empty) empty.hidden = list.length > 0;
    refresh();
  };
  let shown = step;
  btn?.addEventListener('click', () => { shown += step; update(shown); });
  (root as any).__moreReset = () => { shown = step; update(shown); };
  update(shown);
});

/* ------------------------------------------------ news tabs (with ?tab= preselect) */
const tabs = $('[data-tabs]');
if (tabs) {
  const list = $(tabs.dataset.tabs!)!;
  const set = (type: string) => {
    $$('.tab', tabs).forEach((t) => t.classList.toggle('is-active', t.dataset.tab === type));
    $$('[data-more-item]', list).forEach((el) => el.classList.toggle('is-filtered', type !== 'all' && el.dataset.type !== type));
    (list as any).__moreReset?.();
    const url = new URL(location.href);
    if (type === 'all') url.searchParams.delete('tab'); else url.searchParams.set('tab', type);
    history.replaceState(null, '', url);
  };
  $$('.tab', tabs).forEach((t) => t.addEventListener('click', () => set(t.dataset.tab!)));
  const pre = new URLSearchParams(location.search).get('tab');
  if (pre && $(`.tab[data-tab="${pre}"]`, tabs)) {
    set(pre);
    requestAnimationFrame(() => lenis.scrollTo(tabs, { offset: -140, duration: 1.2 }));
  }
}

/* ------------------------------------------------ cost calculator */
const calc = $('[data-calc]');
if (calc) {
  type Proc = { id: string; name: string; cn: number; days: number; home: Record<string, number> };
  const data = JSON.parse($('#calc-data')!.textContent!) as { procs: Proc[]; travel: Record<string, number>; hotel: number };
  const procSel = $<HTMLSelectElement>('[name="procedure"]', calc)!;
  const segBtns = $$<HTMLButtonElement>('.seg button', calc);
  const comp = $<HTMLInputElement>('[name="companion"]', calc)!;
  let country = 'US';
  const pre = new URLSearchParams(location.search).get('treatment');
  if (pre && data.procs.some((x) => x.id === pre)) procSel.value = pre;
  const money = (n: number) => '$' + (Math.round(n / 10) * 10).toLocaleString('en-US');
  const out = (k: string) => $(`[data-out="${k}"]`, calc)!;
  const run = () => {
    const p = data.procs.find((x) => x.id === procSel.value)!;
    const home = p.home[country];
    const flights = data.travel[country] * (comp.checked ? 2 : 1);
    const hotel = data.hotel * p.days;
    const china = p.cn + flights + hotel;
    const save = Math.max(0, Math.round((1 - china / home) * 100));
    out('save').firstChild!.textContent = String(save);
    out('home').textContent = money(home);
    out('china').textContent = money(china);
    out('treat').textContent = money(p.cn);
    out('flights').textContent = money(flights);
    out('hotel').textContent = money(hotel);
    out('days').textContent = `${p.days} nights`;
    out('country').textContent = ({ US: 'United States', UK: 'United Kingdom', AU: 'Australia', AE: 'UAE' } as Record<string, string>)[country];
    const max = Math.max(home, china);
    $<HTMLElement>('[data-bar="home"]', calc)!.style.transform = `scaleX(${home / max})`;
    $<HTMLElement>('[data-bar="china"]', calc)!.style.transform = `scaleX(${china / max})`;
    $<HTMLAnchorElement>('[data-calc-quote]', calc)!.href = `/contact?type=quote&treatment=${encodeURIComponent(p.name)}`;
  };
  segBtns.forEach((b) => b.addEventListener('click', () => { country = b.dataset.country!; segBtns.forEach((x) => x.classList.toggle('is-active', x === b)); run(); }));
  procSel.addEventListener('change', run);
  comp.addEventListener('change', run);
  run();
}

/* ------------------------------------------------ contact form */
const form = $<HTMLFormElement>('[data-contact-form]');
if (form) {
  const q = new URLSearchParams(location.search);
  const type = q.get('type');
  const treatment = q.get('treatment');
  const pkg = q.get('package');
  const typeSel = $<HTMLSelectElement>('[name="inquiry"]', form)!;
  const treatSel = $<HTMLSelectElement>('[name="treatment"]', form)!;
  if (type && [...typeSel.options].some((o) => o.value === type)) typeSel.value = type;
  if (treatment) {
    const match = [...treatSel.options].find((o) => o.value === treatment || o.textContent === treatment);
    if (match) treatSel.value = match.value;
  }
  if (pkg) {
    const msg = $<HTMLTextAreaElement>('[name="message"]', form)!;
    msg.value = `I’m interested in the “${pkg}” package.\n\n`;
  }
  const title = $('[data-contact-title]');
  if (title && type === 'quote') title.innerHTML = 'Get a quote<span class="headline-muted">in two business days</span>';
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    // No backend in this build: wire this to your CRM or form service before launch.
    form.classList.add('is-sent');
    refresh();
  });
}

/* ------------------------------------------------ contact media carousel */
$$('[data-ct-car]').forEach((root) => {
  const slides = $$('.ct-car__slide', root);
  const dots = $$('.ct-car__dots i', root);
  let i = 0;
  const go = (n: number) => {
    i = n % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
    dots.forEach((d, k) => { d.classList.toggle('is-active', k === i); d.classList.toggle('is-done', k < i); });
  };
  go(0);
  setInterval(() => go(i + 1), 5000);
});

/* ------------------------------------------------ table of contents highlight */
const toc = $('[data-toc]');
if (toc) {
  const links = $$<HTMLAnchorElement>('a[href^="#"]', toc);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  links.forEach((l) => { const t = document.querySelector(l.getAttribute('href')!); if (t) io.observe(t); });
}
