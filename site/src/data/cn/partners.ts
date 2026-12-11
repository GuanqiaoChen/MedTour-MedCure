// Partner hospitals (five in Beijing, five in Shanghai) and the demo doctors affiliated with them.
// Hospital facts (founding year, affiliation, known-for) come from the hospital directory in ../hospitals.
// Doctors are the fictional demo doctors: every Beijing and Shanghai doctor is affiliated with the partner
// hospital that fits their specialty and also consults at their own center (their clinic page).
import { HOSPITALS as DIRECTORY, type Credit } from '../hospitals';
import { originalDoctors, type Doctor } from './index';

export type Partner = {
  slug: string; name: string; short: string; city: 'beijing' | 'shanghai'; cityName: string; district: string; founded: number;
  affiliation: string; focus: string; intro: string; known: [string, string][]; image: string; credit?: Credit; tagline: string;
  departments: string[]; checkup: boolean;
};

// Display order: Beijing first, then Shanghai, each by national standing.
const EXTRA: Record<string, { image?: string; tagline: string; departments: string[]; checkup?: boolean }> = {
  'peking-union': { tagline: 'China’s top-ranked teaching hospital for complex and rare conditions', checkup: true,
    departments: ['Internal medicine', 'General & metabolic surgery', 'Gynecology & obstetrics', 'Oncology', 'Nuclear medicine', 'International health checkups'] },
  'peking-university-third': { image: '/media/img/hospital-lobby.jpg', tagline: 'Sports medicine, reproductive medicine and eye care',
    departments: ['Sports medicine & orthopedics', 'Reproductive medicine', 'Ophthalmology', 'Plastic & reconstructive surgery', 'Oral & maxillofacial surgery'] },
  'peking-university-first': { image: '/demo/hospitals/reception.jpg', tagline: 'Founded in 1915: urology, dermatology and children’s care',
    departments: ['Urology', 'Dermatology', 'Pediatric surgery', 'Stomatology', 'Nephrology'] },
  tiantan: { tagline: 'China’s national center for neurological disease', departments: ['Neurosurgery', 'Neurology & stroke', 'Neurorehabilitation', 'Otolaryngology', 'Integrative medicine'] },
  fuwai: { image: '/media/img/operating-room.jpg', tagline: 'National Center for Cardiovascular Diseases',
    departments: ['Cardiac surgery', 'Interventional cardiology', 'Vascular surgery', 'Heart failure', 'Cardiac imaging'] },
  ruijin: { tagline: 'Shanghai’s historic teaching hospital, known for hematology and endocrinology',
    departments: ['Endocrinology & metabolic surgery', 'General surgery', 'Burns & plastic surgery', 'Ophthalmology', 'Oral & maxillofacial surgery'] },
  zhongshan: { image: '/demo/hospitals/atrium.jpg', tagline: 'Fudan University’s flagship for heart, liver and vascular care', checkup: true,
    departments: ['Cardiology', 'Vascular surgery', 'Health checkup center', 'Otolaryngology', 'Integrative medicine'] },
  huashan: { tagline: 'Neurosurgery, dermatology and sports medicine at Fudan University',
    departments: ['Neurosurgery', 'Dermatology & aesthetics', 'Hair restoration', 'Sports medicine', 'Rehabilitation'] },
  renji: { image: '/demo/hospitals/vip-suite.jpg', tagline: 'Reproductive medicine, urology and children’s surgery',
    departments: ['Reproductive medicine', 'Urology', 'Gynecology', 'Pediatric surgery', 'Stomatology'] },
  'fudan-cancer-center': { image: '/media/img/mri.jpg', tagline: 'One of China’s leading comprehensive cancer centers',
    departments: ['Surgical oncology', 'Radiation oncology', 'Medical oncology', 'Nuclear medicine & PET', 'Tumor board second opinions'] },
};

export const PARTNERS: Partner[] = Object.entries(EXTRA).map(([slug, x]) => {
  const h = DIRECTORY.find((d) => d.slug === slug)!;
  const city = h.city === 'Beijing' ? 'beijing' : 'shanghai';
  return {
    slug, name: h.name, short: h.short, city, cityName: h.city, district: h.district, founded: h.founded, affiliation: h.affiliation, focus: h.focus,
    intro: h.intro, known: h.known, image: x.image ?? h.image, credit: x.image ? undefined : h.credit, tagline: x.tagline, departments: x.departments, checkup: !!x.checkup,
  };
});

// Specialty -> partner hospital, per city.
const BY_SPEC: Record<'beijing' | 'shanghai', Record<string, string>> = {
  beijing: {
    bariatric: 'peking-union', 'general-surgery': 'peking-union', gynecology: 'peking-union', 'health-checkups': 'peking-union', 'nuclear-medicine': 'peking-union', oncology: 'peking-union',
    cardiology: 'fuwai', 'vascular-surgery': 'fuwai',
    neurosurgery: 'tiantan', rehabilitation: 'tiantan', otolaryngology: 'tiantan', 'traditional-chinese-medicine': 'tiantan',
    'fertility-clinic': 'peking-university-third', 'hair-transplant': 'peking-university-third', maxillofacial: 'peking-university-third', ophthalmologist: 'peking-university-third',
    orthopedist: 'peking-university-third', 'plastic-surgery': 'peking-university-third',
    dentistry: 'peking-university-first', dermatology: 'peking-university-first', 'pediatric-surgery': 'peking-university-first', urology: 'peking-university-first',
  },
  shanghai: {
    bariatric: 'ruijin', 'general-surgery': 'ruijin', maxillofacial: 'ruijin', ophthalmologist: 'ruijin', 'plastic-surgery': 'ruijin',
    cardiology: 'zhongshan', 'health-checkups': 'zhongshan', otolaryngology: 'zhongshan', 'traditional-chinese-medicine': 'zhongshan', 'vascular-surgery': 'zhongshan',
    dermatology: 'huashan', 'hair-transplant': 'huashan', aesthetics: 'huashan', neurosurgery: 'huashan', orthopedist: 'huashan', rehabilitation: 'huashan',
    'nuclear-medicine': 'fudan-cancer-center', oncology: 'fudan-cancer-center',
    dentistry: 'renji', 'fertility-clinic': 'renji', gynecology: 'renji', 'pediatric-surgery': 'renji', urology: 'renji',
  },
};

const RANK: Record<string, number> = { 'Chief Physician': 0, 'Associate Chief Physician': 1, 'Attending Physician': 2 };
const originalPracticeCities = new Map(originalDoctors.map((d) => [d.id, d.city]));
export const hospitalOf = (d: Doctor): Partner | undefined => {
  if (originalPracticeCities.get(d.id) !== d.city) return undefined;
  const map = BY_SPEC[d.city as 'beijing' | 'shanghai'];
  return map ? PARTNERS.find((p) => p.slug === map[d.spec]) : undefined;
};
// Partner doctors, most senior first.
export const PARTNER_DOCTORS: Doctor[] = originalDoctors.filter((d) => hospitalOf(d)).sort((a, b) => RANK[a.title] - RANK[b.title] || b.years - a.years || a.id.localeCompare(b.id));
export const doctorsAt = (slug: string) => PARTNER_DOCTORS.filter((d) => hospitalOf(d)!.slug === slug);
export const partnerBySlug = (slug: string) => PARTNERS.find((p) => p.slug === slug);
export const partnersIn = (city: string) => PARTNERS.filter((p) => p.city === city);

const slugs = new Map<string, string>();
for (const d of PARTNER_DOCTORS) {
  let s = `${d.first}-${d.last}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if ([...slugs.values()].includes(s)) s += `-${d.spec}`;
  slugs.set(d.id, s);
}
export const doctorSlug = (d: Doctor) => slugs.get(d.id)!;
export const partnerDoctorUrl = (d: Doctor) => `/hospitals/doctors/${doctorSlug(d)}`;
export const partnerUrl = (p: Partner) => `/hospitals/${p.slug}`;
