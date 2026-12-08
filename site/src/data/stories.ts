// Illustrative patient stories for layout purposes — replace with real, consented stories before launch.
export type Story = {
  slug: string;
  patient: string;
  origin: string;
  treatment: string;
  hospital: string;
  headline: string;
  summary: string;
  image: string;
  stats: { value: string; label: string }[];
  quote: string;
  body: string[];
};

export const STORIES: Story[] = [
  {
    slug: 'knee-replacement-seattle',
    patient: 'Mark T.',
    origin: 'Seattle, United States',
    treatment: 'Total knee replacement',
    hospital: 'Peking University Third Hospital',
    headline: '62% lower cost than his quote at home',
    summary: 'A retired engineer had his knee replaced in Beijing and was walking the Great Wall trail six weeks later.',
    image: '/media/img/patient-care.jpg',
    stats: [{ value: '62%', label: 'lower total cost' }, { value: '6 wks', label: 'back to hiking' }, { value: '11 days', label: 'first call to surgery' }],
    quote: 'I expected to manage everything myself. Instead someone met me at the airport and stayed with me through every appointment.',
    body: [
      'After two years of worsening knee pain, Mark was told he would wait months for surgery, with out-of-pocket costs he could not justify.',
      'Our team arranged a remote review of his imaging with an orthopedic team in Beijing within three days. Eleven days after his first message, he was in surgery.',
      'He spent his recovery in a rehabilitation program near the hospital, then flew home with an English discharge summary and a physiotherapy plan his local clinic could follow.',
    ],
  },
  {
    slug: 'second-opinion-dubai',
    patient: 'Aisha R.',
    origin: 'Dubai, United Arab Emirates',
    treatment: 'Oncology second opinion',
    hospital: 'Fudan University Shanghai Cancer Center',
    headline: '9 days from first call to treatment',
    summary: 'A multidisciplinary review refined her diagnosis and opened a less invasive treatment path.',
    image: '/media/img/radiology-review.jpg',
    stats: [{ value: '48 h', label: 'MDT review' }, { value: '9 days', label: 'to treatment' }, { value: '24/7', label: 'Arabic support' }],
    quote: 'Having surgeons, oncologists and radiologists look at my case together gave me confidence I had not felt in months.',
    body: [
      'Aisha came to us with a diagnosis and a recommendation for extensive surgery. She wanted another set of eyes before deciding.',
      'Within 24 hours, a multidisciplinary team reviewed her scans and pathology and proposed a different, less invasive approach.',
      'She traveled to Shanghai with her sister, and an Arabic-speaking coordinator was with them from arrival to discharge.',
    ],
  },
  {
    slug: 'emergency-cardiac-lagos',
    patient: 'Daniel O.',
    origin: 'Lagos, Nigeria',
    treatment: '72-hour fast-track cardiac care',
    hospital: 'Fuwai Hospital',
    headline: 'Admitted to a cardiac center in 52 hours',
    summary: 'When a valve condition became urgent, our fast-track program arranged transfer and admission in just over two days.',
    image: '/media/img/operating-room.jpg',
    stats: [{ value: '52 h', label: 'to admission' }, { value: '1 h', label: 'to coordinator' }, { value: '100%', label: 'records translated' }],
    quote: 'Every hour mattered. They handled the hospital, the flights and the paperwork while my family focused on me.',
    body: [
      'Daniel’s cardiologist advised urgent valve surgery that was not available locally in time.',
      'His family contacted our 72-hour line at night. A coordinator replied within the hour, records were translated overnight, and a cardiac team accepted his case the next morning.',
      'He was admitted 52 hours after the first call and returned home three weeks later.',
    ],
  },
  {
    slug: 'dental-restoration-sydney',
    patient: 'Emma L.',
    origin: 'Sydney, Australia',
    treatment: 'Full-arch dental restoration',
    hospital: 'Partner dental center, Shanghai',
    headline: 'Full-arch restoration over two short trips',
    summary: 'Implants placed on the first visit, final bridge fitted on the second—with a few days in Hangzhou in between.',
    image: '/media/img/doctors-consult.jpg',
    stats: [{ value: '2', label: 'short trips' }, { value: '58%', label: 'below home quotes' }, { value: '10 yr', label: 'implant warranty' }],
    quote: 'The clinic was spotless, the dentist explained every step in English, and I finally have a smile I like.',
    body: [
      'Emma had been quoted a price at home that would have taken years to save for.',
      'We matched her with a dental center in Shanghai that specializes in implant restoration, and planned the work across two trips.',
    ],
  },
  {
    slug: 'executive-checkup-almaty',
    patient: 'Viktor S.',
    origin: 'Almaty, Kazakhstan',
    treatment: 'Executive health checkup',
    hospital: 'Peking Union Medical College Hospital',
    headline: 'Results in 24 hours—and an early finding',
    summary: 'A one-day screening identified an early-stage condition that was treated during the same trip.',
    image: '/media/img/mri.jpg',
    stats: [{ value: '1 day', label: 'full screening' }, { value: '24 h', label: 'to results' }, { value: '5 days', label: 'total stay' }],
    quote: 'I came for a checkup and left with peace of mind. The speed was remarkable.',
    body: [
      'Viktor booked a premium screening panel as part of a business trip to Beijing.',
      'The low-dose CT revealed an early finding. A specialist consultation was arranged the next day and treatment completed before he flew home.',
    ],
  },
  {
    slug: 'smile-guilin-madrid',
    patient: 'Sofia M.',
    origin: 'Madrid, Spain',
    treatment: 'SMILE vision correction',
    hospital: 'Partner eye hospital, Shenzhen',
    headline: 'Clear vision, then a week on the Li River',
    summary: 'A 15-minute procedure, a next-day check, and a recovery trip she will never forget.',
    image: '/media/img/li-river.jpg',
    stats: [{ value: '15 min', label: 'procedure' }, { value: '20/20', label: 'next-day vision' }, { value: '7 days', label: 'in Guilin' }],
    quote: 'I woke up the next morning and could read the street signs. Then I spent a week watching the mountains.',
    body: [
      'Sofia combined vision correction with a trip she had always wanted to take.',
      'After her procedure and next-day check in Shenzhen, she flew to Guilin for a week of gentle travel planned around her eye-drop schedule.',
    ],
  },
  {
    slug: 'spine-surgery-manchester',
    patient: 'James W.',
    origin: 'Manchester, United Kingdom',
    treatment: 'Minimally invasive spine surgery',
    hospital: 'Peking University Third Hospital',
    headline: 'Surgery in 11 days instead of a 14-month wait',
    summary: 'A minimally invasive procedure ended years of sciatica and got him back to work in a month.',
    image: '/media/img/ward.jpg',
    stats: [{ value: '11 days', label: 'to surgery' }, { value: '3 days', label: 'in hospital' }, { value: '4 wks', label: 'back to work' }],
    quote: 'The waiting list at home was over a year. I was back at my desk in a month.',
    body: [
      'James had lived with sciatica for three years and faced a long wait for surgery.',
      'After a remote review of his MRI, a spine team in Beijing offered a minimally invasive procedure with a short hospital stay.',
    ],
  },
  {
    slug: 'rehabilitation-kuala-lumpur',
    patient: 'Nur H.',
    origin: 'Kuala Lumpur, Malaysia',
    treatment: 'Post-stroke rehabilitation',
    hospital: 'Partner rehabilitation center, Beijing',
    headline: 'Six weeks of rehab that combined physio and acupuncture',
    summary: 'An integrated program helped her regain independent walking after a stroke.',
    image: '/media/img/nurse-station-2.jpg',
    stats: [{ value: '6 wks', label: 'program' }, { value: '5×', label: 'sessions per week' }, { value: '2', label: 'family members hosted' }],
    quote: 'The therapists pushed me, the acupuncture helped, and my family could stay right beside me.',
    body: [
      'Nur’s family wanted an intensive rehabilitation program they could take part in.',
      'We arranged a six-week stay combining physiotherapy, occupational therapy and acupuncture, with family accommodation on site.',
    ],
  },
];

export const storyBySlug = (s: string) => STORIES.find((x) => x.slug === s);
