// Hospital directory. `logo` points to a single-colour emblem mask made from the hospital's official logo;
// hospitals without one keep a typographic mark. Names and logos are shown for planning purposes.
export type Credit = { author: string; license: string; licenseUrl: string; source: string; note?: string };
export type Hospital = {
  slug: string;
  name: string;
  short: string;
  sub: string;
  city: 'Beijing' | 'Shanghai';
  district: string;
  mark: string;
  style?: 'serif' | 'caps';
  focus: string;
  founded: number;
  affiliation: string;
  intro: string;
  known: [string, string][]; // [specialty, one line]
  image: string;
  credit?: Credit; // Wikimedia Commons photos need an attribution line
  logo?: string;
};

const BY_SA_3 = 'https://creativecommons.org/licenses/by-sa/3.0/';
const BY_SA_4 = 'https://creativecommons.org/licenses/by-sa/4.0/';
const COMMONS = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

export const HOSPITALS: Hospital[] = [
  {
    slug: 'peking-union', name: 'Peking Union Medical College Hospital', short: 'PUMCH', sub: 'Beijing · Est. 1921', city: 'Beijing', district: 'Dongcheng, Beijing', mark: 'seal', style: 'serif', focus: 'Rare & complex disease',
    founded: 1921, affiliation: 'Chinese Academy of Medical Sciences & Peking Union Medical College',
    intro: 'Founded in 1921, Peking Union Medical College Hospital is one of China’s best-known teaching hospitals and has long ranked first in the Fudan University hospital rankings. It is a leading centre for rare and complex conditions that need several specialties working together.',
    known: [['Rare & complex disease', 'Multidisciplinary diagnosis for conditions that remain unexplained elsewhere.'], ['Internal medicine', 'Long-established rheumatology, endocrinology and gastroenterology departments.'], ['Women’s health', 'Obstetrics and gynaecology, including gynaecological oncology.'], ['Health checkups', 'Comprehensive screening backed by every specialty on one campus.']],
    image: '/media/img/hospitals/peking-union.jpg', logo: '/media/logos/peking-union.png',
    credit: { author: 'Rewindat (Pan Xuan)', license: 'CC BY-SA 3.0', licenseUrl: BY_SA_3, source: COMMONS('20130902-Beijing-PUMCH_北京协和医院_2.JPG') },
  },
  {
    slug: 'ruijin', name: 'Ruijin Hospital', short: 'Ruijin', sub: 'Shanghai Jiao Tong University', city: 'Shanghai', district: 'Huangpu, Shanghai', mark: 'shield', focus: 'Endocrinology & hematology',
    founded: 1907, affiliation: 'Shanghai Jiao Tong University School of Medicine',
    intro: 'Ruijin Hospital opened in 1907 as St. Marie Hospital and is now a major teaching hospital of Shanghai Jiao Tong University School of Medicine. It is internationally known for its work in haematology and endocrinology.',
    known: [['Haematology', 'Home of the Shanghai Institute of Hematology and its pioneering leukaemia research.'], ['Endocrinology', 'Diabetes, thyroid and metabolic care.'], ['Burns & plastic surgery', 'A long history in burn care and reconstruction.'], ['Digestive surgery', 'Gastrointestinal and minimally invasive surgery.']],
    image: '/media/img/hospitals/ruijin.jpg',
    credit: { author: 'Legolas1024', license: 'CC BY-SA 4.0', licenseUrl: BY_SA_4, source: COMMONS('St._Marie_Hospital,_Shanghai.jpg'), note: 'cropped' },
  },
  {
    slug: 'fuwai', name: 'Fuwai Hospital', short: 'Fuwai', sub: 'National Center for Cardiovascular Diseases', city: 'Beijing', district: 'Xicheng, Beijing', mark: 'heart', style: 'caps', focus: 'Cardiac surgery',
    founded: 1956, affiliation: 'Chinese Academy of Medical Sciences',
    intro: 'Fuwai Hospital, founded in 1956, is home to China’s National Center for Cardiovascular Diseases. Its surgical teams perform one of the highest volumes of cardiovascular surgery of any hospital in the world.',
    known: [['Cardiac surgery', 'Valve repair, bypass and congenital heart surgery.'], ['Interventional cardiology', 'Coronary stenting and structural heart procedures.'], ['Heart failure', 'Advanced heart failure care and transplantation.'], ['Cardiac imaging', 'CT, MRI and echocardiography for precise diagnosis.']],
    image: '/media/img/surgeons.jpg',
  },
  {
    slug: 'zhongshan', name: 'Zhongshan Hospital', short: 'Zhongshan', sub: 'Fudan University', city: 'Shanghai', district: 'Xuhui, Shanghai', mark: 'cross', focus: 'Cardiology & liver cancer',
    founded: 1937, affiliation: 'Fudan University',
    intro: 'Zhongshan Hospital opened in 1937 and was named in memory of Dr. Sun Yat-sen. Today it is one of Shanghai’s largest teaching hospitals, affiliated with Fudan University, with leading programs in cardiology and liver cancer.',
    known: [['Cardiology', 'Home of the Shanghai Institute of Cardiovascular Diseases.'], ['Liver cancer', 'Surgery and research through Fudan University’s Liver Cancer Institute.'], ['Digestive endoscopy', 'Advanced endoscopic diagnosis and minimally invasive treatment.'], ['Thoracic surgery', 'Lung and oesophageal surgery.']],
    image: '/media/img/hospital-lobby.jpg',
  },
  {
    slug: 'tiantan', name: 'Beijing Tiantan Hospital', short: 'Tiantan', sub: 'Capital Medical University', city: 'Beijing', district: 'Fengtai, Beijing', mark: 'ring', style: 'serif', focus: 'Neurosurgery',
    founded: 1956, affiliation: 'Capital Medical University',
    intro: 'Beijing Tiantan Hospital, founded in 1956, is a teaching hospital of Capital Medical University and home to the China National Clinical Research Center for Neurological Diseases. It moved to a new, purpose-built campus in 2018.',
    known: [['Neurosurgery', 'Brain tumour, skull base and vascular neurosurgery.'], ['Stroke care', 'Rapid diagnosis and treatment of stroke and cerebrovascular disease.'], ['Neurology', 'Epilepsy, movement disorders and neuro-immunology.'], ['Neuro-oncology', 'Multidisciplinary care for gliomas and other brain tumours.']],
    image: '/media/img/hospitals/tiantan.jpg',
    credit: { author: 'N509FZ', license: 'CC BY-SA 4.0', licenseUrl: BY_SA_4, source: COMMONS('Inpatient_buildings_of_Beijing_Tiantan_Hospital_(20211210143431).jpg') },
  },
  {
    slug: 'huashan', name: 'Huashan Hospital', short: 'Huashan', sub: 'Fudan University', city: 'Shanghai', district: 'Jing’an, Shanghai', mark: 'leaf', style: 'caps', focus: 'Neurology & dermatology',
    founded: 1907, affiliation: 'Fudan University',
    intro: 'Huashan Hospital traces its history to 1907 and is a teaching hospital of Fudan University. It is best known for neurology, neurosurgery, dermatology and hand surgery.',
    known: [['Neurology', 'Parkinson’s disease, epilepsy and neuromuscular disorders.'], ['Neurosurgery', 'Brain tumour and functional neurosurgery.'], ['Dermatology', 'One of China’s best-known dermatology departments.'], ['Hand surgery', 'Hand and microsurgery, including nerve reconstruction.']],
    image: '/media/img/hospitals/huashan.jpg', logo: '/media/logos/huashan.png',
    credit: { author: 'Livelikerw', license: 'CC BY-SA 3.0', licenseUrl: BY_SA_3, source: COMMONS('Huashan_Hospital_Shanghai.JPG') },
  },
  {
    slug: 'peking-university-third', name: 'Peking University Third Hospital', short: 'PKU Third', sub: 'Beijing', city: 'Beijing', district: 'Haidian, Beijing', mark: 'square', focus: 'Sports medicine & reproductive health',
    founded: 1958, affiliation: 'Peking University Health Science Center',
    intro: 'Peking University Third Hospital opened in 1958 in Beijing’s university district. It is renowned for sports medicine and reproductive medicine—mainland China’s first IVF baby was born here in 1988.',
    known: [['Sports medicine', 'Arthroscopic knee, shoulder and ligament surgery.'], ['Reproductive medicine', 'IVF and fertility care.'], ['Orthopaedics & spine', 'Joint replacement and spinal surgery.'], ['Rehabilitation', 'Sports injury rehabilitation alongside surgery.']],
    image: '/media/img/patient-care.jpg', logo: '/media/logos/peking-university-third.png',
  },
  {
    slug: 'fudan-cancer-center', name: 'Fudan University Shanghai Cancer Center', short: 'FUSCC', sub: 'Shanghai', city: 'Shanghai', district: 'Xuhui & Pudong, Shanghai', mark: 'ribbon', focus: 'Oncology',
    founded: 1931, affiliation: 'Fudan University',
    intro: 'Fudan University Shanghai Cancer Center was founded in 1931 as the Sino-Belgian Radium Institute, one of China’s first specialist cancer hospitals. It treats every major cancer type, with campuses in Xuhui and Pudong.',
    known: [['Breast cancer', 'Surgery, systemic therapy and reconstruction.'], ['Lung & thoracic cancer', 'Minimally invasive thoracic oncology.'], ['Radiation oncology', 'Radiotherapy, with proton and heavy-ion therapy at its Pudong centre.'], ['Multidisciplinary care', 'Tumour boards for complex and rare cancers.']],
    image: '/media/img/radiology-review.jpg', logo: '/media/logos/fudan-cancer-center.png',
  },
  {
    slug: 'peking-university-first', name: 'Peking University First Hospital', short: 'PKU First', sub: 'Beijing · Est. 1915', city: 'Beijing', district: 'Xicheng, Beijing', mark: 'cross', style: 'caps', focus: 'Nephrology & urology',
    founded: 1915, affiliation: 'Peking University Health Science Center',
    intro: 'Founded in 1915, Peking University First Hospital is one of China’s oldest teaching hospitals. It is known for nephrology, urology and paediatrics.',
    known: [['Nephrology', 'Kidney disease, including glomerular disease and dialysis.'], ['Urology', 'Urological cancers and minimally invasive surgery.'], ['Paediatrics', 'Specialist care for children.'], ['Dermatology', 'General and specialist dermatology.']],
    image: '/media/img/doctors-consult.jpg', logo: '/media/logos/peking-university-first.png',
  },
  {
    slug: 'renji', name: 'Renji Hospital', short: 'Renji', sub: 'Shanghai Jiao Tong University', city: 'Shanghai', district: 'Pudong & Huangpu, Shanghai', mark: 'seal', focus: 'Gastroenterology & rheumatology',
    founded: 1844, affiliation: 'Shanghai Jiao Tong University School of Medicine',
    intro: 'Renji Hospital was founded in 1844 as Shanghai’s first Western-style hospital and is now a teaching hospital of Shanghai Jiao Tong University School of Medicine. It is known for gastroenterology, rheumatology and liver transplantation.',
    known: [['Gastroenterology', 'Digestive disease and endoscopy.'], ['Rheumatology', 'Lupus and other autoimmune conditions.'], ['Liver transplantation', 'Adult and paediatric liver transplant programs.'], ['Urology', 'Urological surgery, including andrology.']],
    image: '/media/img/nurses-station.jpg',
  },
];

export const hospitalBySlug = (slug: string) => HOSPITALS.find((h) => h.slug === slug);
