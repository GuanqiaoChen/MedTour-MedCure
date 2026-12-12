// Single place to rename the brand. The logo mark lives in /public/brand.
export const SITE = {
  name: 'MedTour MedCure',
  short: 'MedTour',
  tagline: 'Find trusted top-hospital doctors in China and save up to 80%',
  email: 'care@medtour-medcure.com',
  phone: '+86 400 000 0000',
  hotline: '24/7 International Patient Line',
  // WhatsApp Business number, digits only with country code (e.g. '8613800000000'). While empty, the WhatsApp button
  // opens the on-site coordinator chat preview (/chat); once set, it opens WhatsApp with a pre-filled message.
  whatsapp: '',
  // Where the patient video covers link to until each video has its own URL (a channel or playlist).
  youtube: 'https://www.youtube.com/',
  // Social profiles linked at the bottom of the home page. Placeholders until the brand accounts exist.
  social: {
    facebook: 'https://www.facebook.com/',
    tiktok: 'https://www.tiktok.com/',
    youtube: 'https://www.youtube.com/',
    instagram: 'https://www.instagram.com/',
    x: 'https://x.com/',
  },
  year: 2026,
};

// Primary navigation, worded like the reference site's top menu. Items with children open a dropdown on hover;
// a child's pages also mark its parent as the current section.
export const NAV: [string, string, [string, string][]?][] = [
  ['Home', '/'],
  ['Specialties', '/specialties'],
  ['Locations', '/locations'],
  ['Hospitals & Doctors', '/hospitals', [['Partner hospitals', '/hospitals'], ['Partner doctors', '/hospitals/doctors'], ['Online consultation', '/online-consultation']]],
  ['Testimonials', '/testimonials'],
  ['Pricing', '/pricing', [['Pricing overview', '/pricing'], ['Store', '/store']]],
  ['Blog', '/blog', [['All articles', '/blog'], ['Visit China: travel guide', '/china']]],
  ['About us', '/about-us'],
  ['FAQ', '/faq'],
];

export const FOOTER: { title: string; links: [string, string, boolean?][] }[] = [
  { title: 'Explore', links: [['Home', '/'], ['About us', '/about-us'], ['Testimonials', '/testimonials'], ['Frequent questions', '/faq', true], ['Shortcut menu', '/sitemap']] },
  { title: 'Patients', links: [['Search city', '/locations'], ['Search specialty', '/specialties'], ['Submit a review', '/submit-review'], ['Services', '/services'], ['Get a free quote', '/contact', true]] },
  { title: 'Doctors', links: [['Join our network', '/contact?topic=doctors'], ['Contact', '/contact'], ['Image credits', '/image-credits']] },
  { title: 'Legal', links: [['Terms & conditions', '/terms'], ['Legal disclaimer', '/legal-disclaimer'], ['Privacy policy', '/privacy']] },
];
