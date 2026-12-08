// Single place to rename the brand. The logo mark lives in /public/brand.
export const SITE = {
  name: 'MedTour MedCure',
  short: 'MedTour',
  tagline: 'World-class medical care in China, arranged end to end.',
  email: 'care@medtour-medcure.com',
  phone: '+86 400 000 0000',
  hotline: '24/7 International Patient Line',
  year: 2026,
};

export type NavItem = { title: string; desc: string; href: string; icon: string };
export type NavColumn = { label: string; items: NavItem[] };
export type NavMenu = {
  key: string;
  label: string;
  title: string;
  subtitle: string;
  columns: NavColumn[];
  footer?: { text: string; href: string };
  feature?: { image: string; title: string; body: string; tag: string; href: string };
};

export const NAV: NavMenu[] = [
  {
    key: 'checkups',
    label: 'Health Checkups',
    title: 'Health Checkups',
    subtitle: 'Executive screening in a single morning, results in English within 24 hours',
    columns: [
      {
        label: 'Checkup Programs',
        items: [
          { title: 'Executive Health Checkup', desc: 'Head-to-toe screening, results in 24 hours', href: '/health-checkups', icon: 'pulse' },
          { title: 'Cancer Screening', desc: 'Low-dose CT, endoscopy and tumour markers', href: '/health-checkups/cancer-screening', icon: 'lab' },
          { title: 'Heart Screening', desc: 'Coronary CT, echo and stress testing', href: '/health-checkups/heart-screening', icon: 'stethoscope' },
          { title: 'Women’s Health Checkup', desc: 'Breast, cervical and bone health in one visit', href: '/health-checkups/womens-health', icon: 'people' },
        ],
      },
      {
        label: 'Plan Your Checkup',
        items: [
          { title: 'Compare Packages', desc: 'Essential, Comprehensive and Executive Plus', href: '/health-checkups#packages', icon: 'stack' },
          { title: 'Checkup + City Break', desc: 'Two or three days in Shanghai or Beijing', href: '/health-checkups/city-break', icon: 'plane' },
          { title: 'Checkup Costs', desc: 'Compare prices with private care at home', href: '/costs?treatment=checkup', icon: 'calculator' },
          { title: 'Visa-Free Checkups', desc: 'Fits inside 240-hour visa-free transit', href: '/resources/news/visa-free-transit-medical-travelers', icon: 'passport' },
        ],
      },
    ],
    footer: { text: 'Compare checkup packages', href: '/health-checkups#packages' },
  },
  {
    key: 'treatments',
    label: 'Treatments',
    title: 'Treatments',
    subtitle: 'China’s leading specialists, without the waiting list',
    columns: [
      {
        label: 'Fast Access & Specialties',
        items: [
          { title: '72-Hour Fast-Track', desc: 'Specialist review in 24h, admission in 72h', href: '/treatments/fast-track', icon: 'clock' },
          { title: 'Second Opinion & MDT Review', desc: 'Multidisciplinary review of your diagnosis', href: '/treatments/second-opinion', icon: 'stack' },
          { title: 'Cancer Care', desc: 'Surgery, proton therapy and targeted treatment', href: '/treatments/cancer-care', icon: 'ribbon' },
          { title: 'Heart & Vascular', desc: 'Interventional cardiology and cardiac surgery', href: '/treatments/cardiology', icon: 'heart' },
          { title: 'Neuroscience', desc: 'Neurosurgery, stroke and epilepsy care', href: '/treatments/neuroscience', icon: 'brain' },
          { title: 'Orthopedics & Spine', desc: 'Joint replacement and minimally invasive spine', href: '/treatments/orthopedics', icon: 'bone' },
        ],
      },
      {
        label: 'Planned Care & Recovery',
        items: [
          { title: 'Dental Care', desc: 'Implants, veneers and full-mouth restoration', href: '/treatments/dental', icon: 'tooth' },
          { title: 'Eye Care & Vision Correction', desc: 'SMILE, LASIK, cataract and lens surgery', href: '/treatments/eye-care', icon: 'eye' },
          { title: 'Aesthetic Medicine', desc: 'Board-certified surgeons, discreet recovery', href: '/treatments/aesthetics', icon: 'sparkle' },
          { title: 'Rehabilitation', desc: 'Physiotherapy programs after surgery', href: '/treatments/rehabilitation', icon: 'walk' },
          { title: 'Traditional Chinese Medicine', desc: 'Acupuncture, herbal therapy and recovery', href: '/treatments/tcm-wellness', icon: 'leaf' },
          { title: 'Recovery Travel', desc: 'Guilin, Hangzhou and Sanya retreats', href: '/treatments/recovery-travel', icon: 'mountain' },
        ],
      },
    ],
    footer: { text: 'Request a 24-hour case review', href: '/contact' },
  },
  {
    key: 'hospitals',
    label: 'Hospitals & Doctors',
    title: 'Hospitals & Doctors',
    subtitle: 'Grade 3A hospitals and senior specialists in Beijing and Shanghai',
    columns: [
      {
        label: 'Beijing',
        items: [
          { title: 'Peking Union Medical College Hospital', desc: 'Rare and complex disease', href: '/hospitals/peking-union', icon: 'shield' },
          { title: 'Fuwai Hospital', desc: 'National center for heart disease', href: '/hospitals/fuwai', icon: 'heart' },
          { title: 'Beijing Tiantan Hospital', desc: 'Neurosurgery and stroke care', href: '/hospitals/tiantan', icon: 'brain' },
          { title: 'Peking University Third Hospital', desc: 'Sports medicine and orthopedics', href: '/hospitals/peking-university-third', icon: 'bone' },
          { title: 'Peking University First Hospital', desc: 'Nephrology and urology', href: '/hospitals/peking-university-first', icon: 'stethoscope' },
        ],
      },
      {
        label: 'Shanghai',
        items: [
          { title: 'Ruijin Hospital', desc: 'Endocrinology and hematology', href: '/hospitals/ruijin', icon: 'lab' },
          { title: 'Zhongshan Hospital', desc: 'Cardiology and liver cancer', href: '/hospitals/zhongshan', icon: 'pulse' },
          { title: 'Huashan Hospital', desc: 'Neurology and neurosurgery', href: '/hospitals/huashan', icon: 'brain' },
          { title: 'Fudan University Shanghai Cancer Center', desc: 'Oncology and proton therapy', href: '/hospitals/fudan-cancer-center', icon: 'ribbon' },
          { title: 'Renji Hospital', desc: 'Gastroenterology and liver transplant', href: '/hospitals/renji', icon: 'stethoscope' },
        ],
      },
    ],
    footer: { text: 'Meet our specialists', href: '/hospitals#specialists' },
  },
  {
    key: 'costs',
    label: 'Costs',
    title: 'Costs',
    subtitle: 'Clear prices, fixed before you fly',
    columns: [
      {
        label: '',
        items: [
          { title: 'Cost Calculator', desc: 'Compare China with private care at home', href: '/costs', icon: 'calculator' },
          { title: 'Price Comparison', desc: 'Typical prices for common treatments', href: '/costs#compare', icon: 'stack' },
          { title: 'What Your Quote Includes', desc: 'Hospital, surgeon, stay and interpreter', href: '/costs#pricing', icon: 'document' },
          { title: 'Payments & Insurance', desc: 'Cards, deposits and insurer paperwork', href: '/patient-guide#payments', icon: 'wallet' },
          { title: 'Checkup Packages', desc: 'Fixed-price programs from $900', href: '/health-checkups#packages', icon: 'pulse' },
        ],
      },
    ],
    feature: {
      image: '/media/img/hospital-lobby.jpg',
      title: 'Fixed Before You Fly',
      body: 'Your itemised quote is confirmed after a medical review of your records—before you book a flight.',
      tag: 'Pricing',
      href: '/costs#pricing',
    },
  },
  {
    key: 'guide',
    label: 'Patient Guide',
    title: 'Patient Guide',
    subtitle: 'Visas, travel and every step of your treatment',
    columns: [
      {
        label: 'Before You Travel',
        items: [
          { title: 'How It Works', desc: 'From your records to your follow-up', href: '/patient-guide', icon: 'book' },
          { title: 'Visas & Entry', desc: 'Visa-free stays and invitation letters', href: '/patient-guide#visas', icon: 'passport' },
          { title: 'Concierge & Interpreters', desc: 'Transfers, hotels and medical interpreters', href: '/patient-guide/concierge', icon: 'translate' },
          { title: 'FAQ', desc: 'Answers to the questions we hear most', href: '/resources/faq', icon: 'question' },
        ],
      },
      {
        label: 'Stories & Updates',
        items: [
          { title: 'Customer Stories', desc: 'Real journeys from our international patients', href: '/resources/customer-stories', icon: 'handshake' },
          { title: 'News & Insights', desc: 'Updates from our team and partner hospitals', href: '/resources/news', icon: 'article' },
          { title: 'Events & Webinars', desc: 'Meet our care team online and in person', href: '/resources/events', icon: 'calendar' },
          { title: 'About Us', desc: 'Connecting the world to care in China', href: '/about', icon: 'logo' },
        ],
      },
    ],
    footer: { text: 'Talk to an international patient advisor', href: '/contact' },
  },
];

export const FOOTER = [
  {
    label: 'Health Checkups',
    links: [
      ['Executive Checkup', '/health-checkups'],
      ['Cancer Screening', '/health-checkups/cancer-screening'],
      ['Heart Screening', '/health-checkups/heart-screening'],
      ['Women’s Health', '/health-checkups/womens-health'],
      ['Checkup + City Break', '/health-checkups/city-break'],
    ],
  },
  {
    label: 'Treatments',
    links: [
      ['72-Hour Fast-Track', '/treatments/fast-track'],
      ['Second Opinion', '/treatments/second-opinion'],
      ['Cancer Care', '/treatments/cancer-care'],
      ['Heart & Vascular', '/treatments/cardiology'],
      ['Neuroscience', '/treatments/neuroscience'],
      ['Orthopedics & Spine', '/treatments/orthopedics'],
    ],
  },
  {
    label: 'Planned Care',
    links: [
      ['Dental Care', '/treatments/dental'],
      ['Eye Care', '/treatments/eye-care'],
      ['Aesthetic Medicine', '/treatments/aesthetics'],
      ['Rehabilitation', '/treatments/rehabilitation'],
      ['Traditional Chinese Medicine', '/treatments/tcm-wellness'],
      ['Recovery Travel', '/treatments/recovery-travel'],
    ],
  },
  {
    label: 'Hospitals & Costs',
    links: [
      ['Hospitals & Doctors', '/hospitals'],
      ['Our Specialists', '/hospitals#specialists'],
      ['Cost Calculator', '/costs'],
      ['Price Comparison', '/costs#compare'],
    ],
  },
  {
    label: 'Patient Guide',
    links: [
      ['How It Works', '/patient-guide'],
      ['Concierge & Interpreters', '/patient-guide/concierge'],
      ['FAQ', '/resources/faq'],
      ['Customer Stories', '/resources/customer-stories'],
      ['News & Insights', '/resources/news'],
      ['Events & Webinars', '/resources/events'],
    ],
  },
  {
    label: 'About',
    links: [
      ['About Us', '/about'],
      ['Vision', '/about/vision'],
      ['Press', '/about/press'],
      ['Careers', '/about/careers'],
      ['Contact', '/contact'],
    ],
  },
];
