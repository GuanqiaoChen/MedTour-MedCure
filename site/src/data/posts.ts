// Sample editorial content — replace with real articles before launch.
export type PostType = 'news' | 'insight' | 'press' | 'guide';
export type Post = {
  slug: string;
  type: PostType;
  title: string;
  excerpt: string;
  date: string; // ISO
  image?: string;
  mock?: 'report';
  author?: string;
  body: (string | { h: string } | { q: string } | { list: string[] })[];
};

export const TYPE_LABEL: Record<PostType, string> = { news: 'News', insight: 'Insight', press: 'Press', guide: 'Guide' };

export const fmtDate = (iso: string) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();

export const POSTS: Post[] = [
  {
    slug: 'visa-free-transit-medical-travelers',
    type: 'news',
    title: '240-Hour Visa-Free Transit: What It Means for Medical Travelers',
    excerpt: 'Eligible travelers can now spend up to ten days in China without a visa. Here is how short procedures and checkups fit inside that window.',
    date: '2026-11-28',
    image: '/media/img/guilin-pagodas-dusk.jpg',
    body: [
      'China’s extended visa-free transit policy allows citizens of eligible countries to stay for up to 240 hours when traveling onward to a third country. For many medical travelers, that window is long enough for an executive health checkup, dental work, or vision correction—plus a few days of recovery.',
      { h: 'Who is eligible' },
      'Eligibility depends on your passport, your port of entry and your onward ticket. Rules change, so our concierge team confirms the latest requirements for every patient before we book anything.',
      { h: 'What fits inside ten days' },
      { list: ['Executive health checkups, with results reviewed in English within 24 hours', 'Most dental treatments that do not require a second-stage implant visit', 'SMILE and LASIK vision correction, including follow-up checks', 'Second-opinion consultations with in-person specialist review'] },
      'Longer treatments—such as surgery requiring extended rehabilitation—still need a medical visa. We prepare hospital invitation letters for those patients.',
      { q: 'For short procedures, the 240-hour window removes the biggest hurdle our patients used to face: the visa application itself.' },
    ],
  },
  {
    slug: 'now-in-practice-november-2026',
    type: 'news',
    title: 'Now in Practice: November 2026',
    excerpt: 'Our monthly report on patients served, average time-to-specialist, and what is new across our partner hospitals.',
    date: '2026-11-24',
    mock: 'report',
    body: [
      'Every month we publish a snapshot of how our patients moved through care: how quickly they saw a specialist, where they came from, and what they told us afterwards.',
      { h: 'Highlights this month' },
      { list: ['Median time from first message to specialist appointment: 4 days', 'Fast-track admissions completed within 72 hours of case approval: 100%', 'New interpreter coverage for Arabic and Russian at two Shanghai hospitals'] },
      'We will keep publishing these numbers so patients can judge our service on evidence, not marketing.',
    ],
  },
  {
    slug: 'fast-track-admission-shanghai',
    type: 'news',
    title: 'Fast-Track Admission Now Available at Six Partner Hospitals in Shanghai',
    excerpt: 'International patients with urgent needs can now be admitted through dedicated international departments in Shanghai.',
    date: '2026-11-19',
    image: '/media/img/shanghai-skyline-dusk.jpg',
    body: [
      'Our 72-hour fast-track program now covers six partner hospitals in Shanghai, alongside our existing network in Beijing.',
      'Patients referred through the program are assigned a care coordinator within one hour, a specialist review within 24 hours, and—where clinically appropriate—admission within 72 hours.',
      { h: 'How it works' },
      'Your coordinator collects records, arranges translation, and books transfers from the airport directly to the hospital. Families receive daily updates in their own language.',
    ],
  },
  {
    slug: 'prepare-medical-records-second-opinion',
    type: 'insight',
    title: 'How to Prepare Your Medical Records for an International Second Opinion',
    excerpt: 'The right files—in the right format—can shorten a specialist review from weeks to days.',
    date: '2026-11-10',
    image: '/media/img/radiology-review.jpg',
    body: [
      'A second opinion is only as good as the information behind it. Before a multidisciplinary team can review your case, they need complete, readable records.',
      { h: 'What to collect' },
      { list: ['Imaging in original DICOM format, not just reports or photos of screens', 'Pathology reports and, for cancer cases, tissue block or slide availability', 'Your full medication list with doses', 'Discharge summaries from any hospital stay in the last two years'] },
      { h: 'Translation' },
      'We translate every record into Chinese for the reviewing team and return the specialist report to you in English—or your preferred language.',
      { q: 'Most delays in second opinions come from missing images. Send the originals and the review moves quickly.' },
    ],
  },
  {
    slug: 'emergency-care-gulf-expansion',
    type: 'press',
    title: 'We Expand Our 72-Hour Fast-Track Program to Patients from the Gulf',
    excerpt: 'Patients from the UAE, Saudi Arabia and Qatar gain direct access to fast-track admission in Beijing and Shanghai.',
    date: '2026-10-30',
    image: '/media/img/operating-room.jpg',
    body: [
      'Today we are extending our 72-hour fast-track program to patients traveling from the Gulf region, with Arabic-speaking coordinators available around the clock.',
      'The program combines rapid specialist review, medical escort options and direct admission to partner hospitals’ international departments.',
    ],
  },
  {
    slug: 'executive-health-checkup-guide',
    type: 'insight',
    title: 'Executive Health Checkups in China: What a One-Day Screening Includes',
    excerpt: 'From low-dose CT to cardiac MRI, here is what a comprehensive one-day screening covers—and how results are delivered.',
    date: '2026-10-21',
    image: '/media/img/mri.jpg',
    body: [
      'Comprehensive health checkups are one of the most popular reasons international patients visit China. Large hospitals run dedicated screening centers where an entire panel can be completed in a single morning.',
      { h: 'A typical premium panel' },
      { list: ['Blood panels including tumor markers and metabolic tests', 'Low-dose chest CT and abdominal ultrasound', 'Cardiac assessment: ECG, echocardiogram and, optionally, coronary CTA', 'Gastroscopy and colonoscopy under sedation'] },
      'Results are reviewed by a physician the next day, with an English report and a consultation to explain findings.',
    ],
  },
  {
    slug: 'recovering-in-guilin',
    type: 'insight',
    title: 'Recovering in Guilin: Why Landscape Matters After Surgery',
    excerpt: 'Quiet rivers, gentle walks and clean air: how we design recovery stays around the Li River.',
    date: '2026-10-08',
    image: '/media/img/li-river.jpg',
    body: [
      'Recovery is part of treatment. For patients who need a week or two before flying home, we arrange stays in calm, accessible places with hospital support nearby.',
      'Guilin and Yangshuo are a short flight from Shenzhen and Guangzhou, and their river landscapes are ideal for gentle daily walks that support rehabilitation.',
    ],
  },
  {
    slug: 'english-speaking-coordinators-beijing',
    type: 'press',
    title: 'New Program Places English-Speaking Care Coordinators in Beijing Hospitals',
    excerpt: 'On-site coordinators now accompany international patients through every appointment.',
    date: '2026-09-26',
    image: '/media/img/beijing-forbidden-city.jpg',
    body: [
      'Our coordinators are now present on-site at partner hospitals in Beijing, guiding patients from registration to discharge.',
      'Each coordinator is trained in medical interpretation and works alongside the hospital’s international department.',
    ],
  },
  {
    slug: 'paying-for-care-in-china',
    type: 'guide',
    title: 'Paying for Care in China: Cards, Mobile Wallets and Insurance',
    excerpt: 'How international patients pay hospitals, settle deposits, and claim from insurers back home.',
    date: '2026-09-12',
    image: '/media/img/pharmacy.jpg',
    body: [
      'Hospitals in China increasingly accept international cards, and mobile wallets now support foreign-issued cards for everyday payments.',
      { h: 'Deposits and invoices' },
      'Inpatient care usually requires a deposit on admission. We provide an itemized estimate in advance and an English invoice package for your insurer afterwards.',
    ],
  },
  {
    slug: 'proton-therapy-shanghai-questions',
    type: 'insight',
    title: 'Proton Therapy in Shanghai: Questions to Ask Before You Travel',
    excerpt: 'Proton therapy suits some cancers better than others. Start with these questions for your oncologist.',
    date: '2026-08-30',
    image: '/media/img/ward.jpg',
    body: [
      'Proton therapy delivers radiation with high precision, which can reduce damage to surrounding tissue for certain tumors.',
      { h: 'Questions for your oncologist' },
      { list: ['Is my tumor type and location suitable for proton therapy?', 'How many sessions would be required, and over what period?', 'What follow-up can be arranged at home?'] },
      'Our medical team can arrange a remote review of your case with a proton center before you commit to travel.',
    ],
  },
];

export const postBySlug = (s: string) => POSTS.find((p) => p.slug === s);
