// Blog content: the existing editorial posts plus generated city guides, specialty Q&As, tips and videos.
import { POSTS } from '../posts';
import { STORIES } from '../stories';
import { CITIES, SPECIALTIES, cityPhoto, originalDoctors, save, usd } from './index';

export type Block = string | { h: string } | { q: string } | { list: string[] } | { img: string; cap?: string } | { video: string; poster: string };
export type Kind = 'blog' | 'articles' | 'videos' | 'qa' | 'tips';
export type Article = { slug: string; kind: Kind; topic: string; title: string; excerpt: string; date: string; image: string; author: string; body: Block[]; keywords: string[] };

export const KINDS: [Kind | 'all', string, string][] = [['all', 'Blog', '/blog'], ['articles', 'Articles', '/blog/articles'], ['videos', 'Videos', '/blog/videos'], ['qa', 'Q&A', '/blog/qa'], ['tips', 'Tips', '/blog/tips']];
export const TOPICS = ['Travel planning', 'Treatments', 'Health checkups', 'Costs', 'Destinations', 'Patient stories', 'News'];

const kindOf = { news: 'blog', insight: 'articles', press: 'blog', guide: 'tips' } as const;
const topicOf = { news: 'News', insight: 'Treatments', press: 'News', guide: 'Travel planning' } as const;
const AUTHORS = ['Editorial team', 'Patient care team', 'Medical review team'];

const fromPosts: Article[] = POSTS.map((p, i) => ({
  slug: p.slug, kind: kindOf[p.type], topic: p.slug.includes('cost') || p.slug.includes('paying') ? 'Costs' : p.slug.includes('checkup') ? 'Health checkups' : topicOf[p.type],
  title: p.title, excerpt: p.excerpt, date: p.date, image: p.image ?? '/media/img/hospital-lobby.jpg', author: p.author ?? AUTHORS[i % 3],
  body: p.body as Block[], keywords: p.title.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 5).slice(0, 5),
}));

const day = (n: number) => { const d = new Date(Date.UTC(2026, 10, 30) - n * 86400000 * 3); return d.toISOString().slice(0, 10); };

const cityGuides: Article[] = CITIES.map((c, i) => {
  const docs = originalDoctors.filter((d) => d.city === c.slug);
  const specs = [...new Set(docs.map((d) => SPECIALTIES.find((s) => s.slug === d.spec)!.name))];
  return {
    slug: `medical-travel-guide-${c.slug}`, kind: 'articles', topic: 'Destinations', title: `Medical travel guide to ${c.name}: hospitals, hotels and getting around`,
    excerpt: `${c.tagline}. What to know before you travel to ${c.name} for treatment: arriving, where to stay, costs and what to see during recovery.`,
    date: day(i + 2), image: cityPhoto(c), author: AUTHORS[i % 3], keywords: [c.name, c.province, 'medical travel', 'hospitals', 'travel guide'],
    body: [
      c.intro, c.overview,
      { h: 'Treatment in ' + c.name },
      `Our network in ${c.name} includes ${docs.length} verified ${docs.length === 1 ? 'doctor' : 'doctors'} in ${specs.join(', ').toLowerCase()}.`,
      { img: `/demo/places/${c.slug}-1.jpg`, cap: c.attractions[0][0] },
      { h: 'Arriving' },
      `${c.name} is served by ${c.airport}. Common international routes include ${c.flights.slice(0, 5).join(', ')}.`,
      { list: c.neighbors.map((n) => `${n[0]}: ${n[1]}${n[2] ? ', ' + n[2] : ''}`) },
      { h: 'Getting around and where to stay' },
      `${c.move} Hotels near the main hospital districts (${c.districts.slice(0, 3).join(', ')}) range from about USD ${c.stay[0]} to ${c.stay[1]} a night.`,
      { img: `/demo/places/${c.slug}-2.jpg`, cap: c.attractions[1][0] },
      { h: 'During your recovery' },
      { list: c.attractions.slice(0, 5).map((a) => `${a[0]}: ${a[1]}`) },
      `${c.food} The best time to visit is ${c.best.toLowerCase()}.`,
    ],
  };
});

const specQa: Article[] = SPECIALTIES.map((s, i) => {
  const p0 = [...s.procedures].sort((a, b) => save(b) - save(a))[0];
  const docs = originalDoctors.filter((d) => d.spec === s.slug);
  return {
    slug: `${s.slug}-in-china-questions`, kind: 'qa', topic: s.slug === 'health-checkups' ? 'Health checkups' : 'Treatments',
    title: `${s.name} in China: your questions answered`, excerpt: `${s.intro} We answer the questions patients ask most often before traveling.`,
    date: day(i * 1.3 + 1), image: `/demo/specialties/${s.slug}.jpg`, author: 'Medical review team', keywords: [s.name, s.noun, 'China', 'prices', 'questions'],
    body: [
      s.intro, s.body,
      { h: 'How much can I save?' },
      `Savings reach about ${save(p0)}% for ${p0.name.toLowerCase()}: around ${usd(p0.cn)} in China compared with about ${usd(p0.us)} in the US.`,
      { list: s.procedures.map((p) => `${p.name}: ${usd(p.cn)} (save ${save(p)}%)`) },
      { h: 'How many doctors are in your network?' },
      `${docs.length} verified doctors in ${new Set(docs.map((d) => d.city)).size} cities.`,
      ...s.procedures.flatMap((p) => p.faq.slice(0, 1).flatMap(([q, a]) => [{ h: q } as Block, a])),
    ],
  };
});

const TIPS: [string, string, string[]][] = [
  ['Ten things to pack for medical travel to China', 'From your records to a power adapter, a checklist for a smooth trip.', ['Passport and visa documents', 'Medical records and imaging on CD or a link', 'Medication list and medicines in original packaging', 'Loose, comfortable clothes for after treatment', 'Power adapter (types A and I)', 'A card that works abroad and some cash', 'Travel insurance documents', 'Translation app downloaded offline', 'Compression stockings for long flights', 'Phone numbers of your coordinator']],
  ['How to pay in China as a foreign visitor', 'Mobile wallets now accept foreign cards. Here is how to set them up.', ['Download Alipay or WeChat Pay before you travel', 'Link a Visa or Mastercard', 'Carry a little cash for small shops', 'Hospitals accept cards and bank transfers', 'Keep itemized invoices for insurance']],
  ['Flying after surgery: what you need to know', 'When it is safe to fly, and how to reduce the risk of blood clots.', ['Follow the cleared-to-fly time on each procedure page', 'Walk the aisle every hour', 'Drink water and avoid alcohol', 'Wear compression stockings', 'Ask for an aisle seat and wheelchair assistance']],
  ['Choosing between Shanghai, Beijing and Guangzhou', 'Three hubs, three strengths. How to decide where to go.', ['Shanghai: most English-speaking doctors and proton therapy', 'Beijing: most top-tier hospitals for complex cases', 'Guangzhou: direct flights from Europe, Africa and Oceania', 'All three: direct long-haul flights and consulates']],
  ['Getting your records ready for a remote review', 'What a specialist needs to give you a useful opinion quickly.', ['Recent imaging in DICOM format', 'Radiology and pathology reports', 'Lab results from the last three months', 'A short summary of your symptoms and treatment so far', 'Your questions, written down']],
  ['Staying connected in China', 'SIM cards, eSIMs and apps that work.', ['Buy a local SIM at the airport or use an eSIM', 'Some foreign apps need a roaming plan', 'Download maps and translation apps', 'Save your coordinator’s number']],
];
const tips: Article[] = TIPS.map(([title, excerpt, list], i) => ({
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''), kind: 'tips', topic: 'Travel planning', title, excerpt, date: day(i * 4 + 3),
  image: ['/media/img/pharmacy.jpg', '/media/img/hospital-lobby.jpg', '/media/img/ward.jpg', '/media/img/shanghai-lujiazui-fog.jpg', '/media/img/radiology-review.jpg', '/media/img/nurses-station.jpg'][i],
  author: AUTHORS[(i + 1) % 3], keywords: ['tips', 'travel', 'China'], body: [excerpt, { list }, 'Questions? Our coordinators can help you plan every step.'],
}));

const videos: Article[] = [
  ['shanghai-at-night-video', 'Shanghai at night: where many patients recover', '/media/video/city-night.mp4', '/media/video/city-night-poster.jpg'],
  ['a-day-at-the-hospital-video', 'A day at the hospital: what to expect on arrival', '/media/video/hero.mp4', '/media/video/hero-poster.jpg'],
  ['china-skylines-video', 'From the air: China’s medical travel cities', '/media/video/skyline.mp4', '/media/video/skyline-poster.jpg'],
].map(([slug, title, video, poster], i) => ({
  slug, kind: 'videos' as Kind, topic: 'Destinations', title, excerpt: 'A short video from our team. No sound.', date: day(i * 6 + 5), image: poster, author: 'Editorial team',
  keywords: ['video', 'China'], body: [{ video, poster }, 'A short look at the places our patients stay and are treated in.'],
}));

// Patient stories reuse the illustrative stories; hospital names are left out, as on the testimonials page.
const stories: Article[] = STORIES.map((st, i) => ({
  slug: `patient-story-${st.slug}`, kind: 'articles' as Kind, topic: 'Patient stories', title: `${st.patient} from ${st.origin.split(',')[0]}: ${st.headline.charAt(0).toLowerCase()}${st.headline.slice(1)}`,
  excerpt: st.summary, date: day(i * 5 + 2), image: st.image, author: 'Patient care team', keywords: [st.treatment, 'patient story', st.origin.split(', ').pop()!, 'China'],
  body: [st.summary, { h: 'In their words' }, { q: st.quote }, { h: 'How it went' }, ...st.body, { list: st.stats.map((x) => `${x.value}: ${x.label}`) },
    'Illustrative story: the patient, details and figures are examples for this design preview.'],
}));

export const ARTICLES: Article[] = [...fromPosts, ...cityGuides, ...specQa, ...tips, ...videos, ...stories].sort((a, b) => b.date.localeCompare(a.date));
export const articleBySlug = (s: string) => ARTICLES.find((a) => a.slug === s);
export const recent = (n = 2, skip?: string) => ARTICLES.filter((a) => a.slug !== skip).slice(0, n);
