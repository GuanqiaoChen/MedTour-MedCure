// Client-side matching for the clinical search box and results page.
export type Item = { t: string; k: string; u: string; s: string; a?: string; sp?: string; c?: string; p?: string[]; r?: number; img?: string; n?: number };
let cache: Promise<Item[]> | null = null;
export const loadIndex = () => (cache ??= fetch('/search-index.json').then((r) => r.json()));
const BOOST: Record<string, number> = { Condition: 7, Checkup: 6, Specialty: 8, Treatment: 5, City: 4, Doctor: 0 };
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').trim();

export function rank(items: Item[], q: string): Item[] {
  const n = norm(q);
  if (!n) return [];
  const toks = n.split(/\s+/);
  const scored: [number, Item][] = [];
  for (const it of items) {
    const t = norm(it.t), a = norm(`${it.a ?? ''} ${it.s}`);
    let sc = 0;
    if (t === n) sc = 100; else if (t.startsWith(n)) sc = 80; else if (t.includes(n)) sc = 60;
    else if (a.includes(n)) sc = 45;
    else if (toks.every((w) => t.includes(w) || a.includes(w))) sc = 30;
    else if (toks.length > 1 && toks.filter((w) => w.length > 2 && (t.includes(w) || a.includes(w))).length >= toks.length - 1) sc = 12;
    if (sc) scored.push([sc + (BOOST[it.k] ?? 0), it]);
  }
  return scored.sort((x, y) => y[0] - x[0]).map((x) => x[1]);
}
export const mark = (text: string, q: string) => {
  const i = text.toLowerCase().indexOf(q.toLowerCase().trim());
  const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);
  return i < 0 || !q.trim() ? esc(text) : `${esc(text.slice(0, i))}<b>${esc(text.slice(i, i + q.trim().length))}</b>${esc(text.slice(i + q.trim().length))}`;
};
