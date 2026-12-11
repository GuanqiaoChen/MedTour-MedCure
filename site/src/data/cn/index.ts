// One import point for the information-dense build: specialties, cities, demo doctors and demo reviews.
import citiesJson from './cities.json';
import doctorsJson from './generated/doctors.json';
import reviewsJson from './generated/reviews.json';
import creditsJson from './generated/credits.json';
import { SPECIALTIES, specBySlug, ALL_PROCEDURES, save } from './specialties';
import type { Specialty, Procedure } from './types';

export { SPECIALTIES, specBySlug, ALL_PROCEDURES, save };
export type { Specialty, Procedure };

export type City = {
  slug: string; name: string; province: string; group: 'mega' | 'popular' | 'gateway' | 'coast'; tagline: string; lat: number; lon: number; pop: string; airport: string;
  photo?: string; intro: string; overview: string; climate: number[]; best: string; districts: string[]; neighbors: string[][]; crossing: string[][];
  flights: string[]; move: string; stay: number[]; consulate: string; attractions: string[][]; daytrips: string[][]; events: string[][];
  advantages: string[]; ratings: string[]; food: string;
};
export type Doctor = {
  id: string; slug: string; spec: string; city: string; first: string; last: string; name: string; gender: 'm' | 'f'; age: number; title: string;
  photo: string; clinic: string; district: string; address: string; rating: number; years: number; performed: string; languages: string[];
  firstCost: number; online: boolean; onlineCost: number; hours: string; services: string[]; focus: string[]; bio: string[]; education: string[];
  certs: string[]; abroad: string | null; verified: number; photos: string[]; reviews: number;
};
export type Review = {
  id: string; doctor: string | null; spec: string | null; city: string; proc: string | null; region: string; country: string; from: string;
  name: string; female: boolean; age: number; rating: number; date: string; text: string; avatar: string | null;
};
export type Credit = { title: string; thumb: string; page: string; license: string; artist: string; licenseUrl: string; file: string };

// Cities in display order: mega cities, popular cities (the other big cities), gateway cities, then coasts & islands.
const MEGA = ['beijing', 'shanghai', 'guangzhou', 'shenzhen'];
const POPULAR_FIRST = ['chongqing', 'xian'];
const GROUP_ORDER = ['mega', 'popular', 'gateway', 'coast'];
const regroup = (c: { slug: string; group: string }) => (MEGA.includes(c.slug) ? 'mega' : c.group === 'big' ? 'popular' : c.group);
const rank = (c: { slug: string; group: string }) => {
  const g = regroup(c);
  const within = g === 'mega' ? MEGA.indexOf(c.slug) : g === 'popular' && POPULAR_FIRST.includes(c.slug) ? POPULAR_FIRST.indexOf(c.slug) - 10 : 0;
  return GROUP_ORDER.indexOf(g) * 100 + within;
};
export const CITIES = (citiesJson as (Omit<City, 'group'> & { group: string })[])
  .map((c, i) => ({ c, i }))
  .sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i)
  .map(({ c }) => ({ ...c, group: regroup(c) }) as City);
export const MEDICAL_LOCATIONS = CITIES.filter((c) => c.slug === 'beijing' || c.slug === 'shanghai');
export const originalDoctors = doctorsJson as Doctor[];
const medicalCitySlugs = new Set(MEDICAL_LOCATIONS.map((c) => c.slug));
export const DOCTORS = originalDoctors.map((d, i): Doctor => {
  if (medicalCitySlugs.has(d.city)) return d;
  const city = MEDICAL_LOCATIONS[i % MEDICAL_LOCATIONS.length];
  const originalCity = CITIES.find((c) => c.slug === d.city)!;
  return {
    ...d,
    city: city.slug,
    district: '',
    address: `${city.name}, China`,
    bio: d.bio.map((paragraph) => paragraph.replace(`in ${d.district}, ${originalCity.name}.`, `in ${city.name}.`)),
  };
});
export const REVIEWS = reviewsJson as Review[];
export const CREDITS = creditsJson as Record<string, Credit>;

export const GROUPS: [City['group'], string][] = [['mega', 'Mega cities'], ['popular', 'Popular cities'], ['gateway', 'Gateway cities'], ['coast', 'Coasts & islands']];
export const cityBySlug = (s: string) => CITIES.find((c) => c.slug === s)!;
export const doctorById = (id: string) => DOCTORS.find((d) => d.id === id)!;
export const doctorsBySpec = (s: string) => DOCTORS.filter((d) => d.spec === s);
export const doctorsByCity = (s: string) => DOCTORS.filter((d) => d.city === s);
export const reviewsByDoctor = (id: string) => REVIEWS.filter((r) => r.doctor === id);
export const reviewsBySpec = (s: string) => REVIEWS.filter((r) => r.spec === s);
export const reviewsByCity = (s: string) => REVIEWS.filter((r) => r.city === s);
export const procBySlug = (spec: Specialty, slug: string) => spec.procedures.find((p) => p.slug === slug);

export const clinicUrl = (d: Doctor, tab = '') => `/specialties/${d.spec}/${d.slug}${tab ? '/' + tab : ''}`;
export const procUrl = (spec: string, proc: string) => `/specialties/${spec}/${proc}`;
export const cityPhoto = (c: City) => c.photo ?? `/demo/places/${c.slug}-main.jpg`;

export const usd = (n: number) => `USD ${n.toLocaleString('en-US')}`;
export const mdy = (iso: string) => { const [y, m, d] = iso.split('-'); return `${m}/${d}/${y}`; };
export const longDate = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

// Letter avatars for reviewers without a photo, in the muted palette review widgets use.
const AV = ['#c2410c', '#0f766e', '#1e3a5f', '#7c3aed', '#b45309', '#15803d', '#be123c', '#0e7490'];
export const avatarColor = (name: string) => AV[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AV.length];
export const reviewerPlace = (r: Review) => r.from;

export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const hash = (s: string) => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
// Each demo clinic prices a little above or below the national indicative price (88% - 112%).
export const clinicPrice = (d: Doctor, p: Procedure) => Math.round((p.cn * (0.88 + (hash(d.id + p.slug) % 25) / 100)) / 10) * 10;
export const cityLow = (citySlug: string, p: Procedure) => {
  const ds = DOCTORS.filter((d) => d.city === citySlug && SPECIALTIES.find((s) => s.slug === d.spec)!.procedures.includes(p));
  return ds.length ? Math.min(...ds.map((d) => clinicPrice(d, p))) : null;
};
// Reviews list 25 per page, newest first; this finds the page that shows a given review.
export const reviewUrl = (r: Review) => { const p = Math.floor(REVIEWS.indexOf(r) / 25) + 1; return `/testimonials/reviews${p > 1 ? '/page/' + p : ''}#${r.id}`; };
// Lowest and highest clinic price for a procedure across the doctors of its specialty (the "from" price on procedure pages).
export const priceSpan = (specSlug: string, procSlug: string) => {
  const s = specBySlug(specSlug); const p = s.procedures.find((x) => x.slug === procSlug)!;
  const prices = doctorsBySpec(specSlug).map((d) => clinicPrice(d, p));
  return { s, p, min: Math.min(...prices), max: Math.max(...prices) };
};
