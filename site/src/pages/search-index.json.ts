// Static search index for the clinical search: checkups, specialties, treatments, conditions, doctors, clinics and cities.
import { SPECIALTIES, DOCTORS, CITIES, cityBySlug, clinicUrl, procUrl, usd, cap } from '../data/cn';
import { CONDITIONS } from '../data/cn/conditions';

export function GET() {
  const spec = (s: string) => SPECIALTIES.find((x) => x.slug === s)!;
  const items = [
    ...SPECIALTIES.map((s) => ({ t: s.name, k: s.slug === 'health-checkups' ? 'Checkup' : 'Specialty', u: `/specialties/${s.slug}`, s: `${s.procedures.length} treatments`, a: `${s.noun} ${s.doctor} ${s.clinic}` })),
    ...SPECIALTIES.flatMap((s) => s.procedures.map((p) => ({ t: p.name, k: s.slug === 'health-checkups' ? 'Checkup' : 'Treatment', u: procUrl(s.slug, p.slug), s: `${s.name} · from ${usd(p.cn)}`, a: s.noun, sp: s.slug }))),
    ...CONDITIONS.map((c) => ({ t: c.name, k: 'Condition', u: `/search?q=${encodeURIComponent(c.name)}`, s: `Specialty: ${spec(c.spec).name}`, a: c.aka.join(' '), sp: c.spec, p: c.procs })),
    ...CITIES.map((c) => ({ t: c.name, k: 'City', u: `/locations/${c.slug}`, s: c.tagline, a: c.province })),
    ...DOCTORS.map((d) => ({ t: d.name, k: 'Doctor', u: clinicUrl(d), s: `${cap(spec(d.spec).doctor)}, ${cityBySlug(d.city).name}`, a: `${d.clinic} ${spec(d.spec).name}`, sp: d.spec, c: d.city, r: d.rating, img: d.photo, n: d.reviews })),
  ];
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
}
