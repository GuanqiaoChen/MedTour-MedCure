// The four reasons on the homepage, each explained on its own page (/why-us/[slug]).
export type Why = {
  slug: string; title: string; short: string; icon: string; image: string; lead: string;
  stats: [string, string][]; sections: [string, string][]; steps?: [string, string][]; checks: string[]; links: [string, string][];
};

export const WHY: Why[] = [
  {
    slug: 'world-class-care', title: 'World-class medical care and doctors', short: 'World-class care', icon: 'award', image: '/media/img/doctors-consult.jpg',
    lead: 'We work only with Grade 3A hospitals, China’s highest hospital tier, and with senior specialists who treat more patients in a year than many doctors abroad see in a decade.',
    stats: [['Grade 3A', 'partner hospitals only'], ['10', 'partner hospitals in Beijing and Shanghai'], ['8+ yrs', 'minimum specialist experience']],
    sections: [
      ['What Grade 3A means', 'China grades its hospitals on three levels, and “3A” is the top of the top level. A Grade 3A hospital must meet national standards for specialist staffing, equipment, research, infection control and patient safety, and it is inspected again on a regular cycle. Most are university teaching hospitals, so the doctor who treats you is usually also teaching and publishing in the same field.'],
      ['Volume builds expertise', 'Leading Chinese hospitals perform some of the highest surgical volumes in the world, from cardiac surgery at Fuwai Hospital to neurosurgery at Tiantan and Huashan. High volume is one of the strongest predictors of good outcomes for complex procedures, and it is why waiting lists abroad can become a short trip to China.'],
      ['Modern technology', 'Robotic surgery, proton therapy, PET-MR imaging, femtosecond lasers and hybrid operating rooms are widely available in our partner hospitals, often in newer facilities than patients are used to at home.'],
      ['How we choose doctors', 'Every doctor in our network holds a valid license and specialist certification, has at least eight years of experience in the specialty, practises in a licensed hospital, works with interpreters for international patients and gives written quotes. We review patient feedback every year and remove doctors who fall short.'],
    ],
    checks: ['Valid license and specialist certification', 'Senior titles: chief and associate chief physicians', 'Grade 3A teaching hospitals', 'English reports to take home', 'Patient feedback reviewed every year'],
    links: [['Meet our partner hospitals', '/hospitals'], ['Meet our partner doctors', '/hospitals/doctors'], ['How we verify doctors', '/about-us#verification']],
  },
  {
    slug: 'seen-within-72-hours', title: 'Seen by a doctor in China within 72 hours, no waiting', short: 'Seen within 72 hours', icon: 'clock', image: '/media/img/nurses-station.jpg',
    lead: 'Consultations, scans and checkups are booked before you fly. Most patients see their specialist within 72 hours of arriving, and outpatient procedures are often done the same week.',
    stats: [['72 h', 'from arrival to your first consultation'], ['24 h', 'typical turnaround for checkup results'], ['1 week', 'many outpatient procedures, start to finish']],
    sections: [
      ['Why there is no waiting list', 'Large Chinese teaching hospitals run high-capacity outpatient departments and imaging centers, and their international departments keep appointment slots for patients traveling from abroad. Because we send your reports ahead, the specialist has already reviewed your case when you walk in.'],
      ['Before you fly', 'Send us your reports, scans and questions. A coordinator matches you with the right specialist, arranges an online consultation if you want one, and books your appointments, tests and hospital bed before you buy a ticket.'],
      ['When you arrive', 'Your coordinator meets you at the airport, takes you to your hotel and goes with you to every appointment. Tests are usually done on the same day as your first consultation, so a treatment plan and written quote follow within a day or two.'],
    ],
    steps: [['Day 0', 'Send your reports; we reply within one working day.'], ['Before travel', 'Online consultation, quote and appointment booking.'], ['Day 1', 'Airport pickup and hotel check-in.'], ['Day 2 - 3', 'First consultation and tests with your interpreter.'], ['Day 3 - 7', 'Treatment, with follow-up visits as needed.']],
    checks: ['Appointments booked before you fly', 'Reports reviewed in advance', 'Same-day tests in most cases', 'Written treatment plan and quote', 'Online follow-up after you return home'],
    links: [['Book an online consultation', '/online-consultation'], ['Health checkup packages', '/specialties/health-checkups'], ['Get a free quote', '/contact']],
  },
  {
    slug: 'low-cost', title: 'Ultra-low cost, no sky-high medical bills abroad', short: 'Ultra-low cost', icon: 'wallet', image: '/media/img/pharmacy.jpg',
    lead: 'Treatment at our partner hospitals typically costs 50 - 80% less than self-pay prices in the US. Even with flights and a hotel, most patients save thousands of dollars.',
    stats: [['50 - 80%', 'typical saving against US self-pay prices'], ['Written', 'quotes before you travel'], ['Itemized', 'invoices you can claim on insurance']],
    sections: [
      ['Why care costs less in China', 'Prices at public hospitals in China are set within national fee schedules, and doctors’ salaries, building costs and drug prices are much lower than in the US, Europe or the Gulf. The equipment and techniques are the same; the bill is not.'],
      ['Transparent pricing', 'Every quote lists what is included: consultations, tests, the procedure, the hospital stay, implants or devices where needed, and follow-up visits. You know the total before you travel, and you pay the hospital directly.'],
      ['What patients typically save', 'A dental implant starts at about {dentistry/dental-implant} in China, a knee replacement at about {orthopedist/knee-replacement} and an executive health checkup at about {health-checkups/executive-checkup}, against several times that abroad. See the full price list for more treatments.'],
    ],
    checks: ['Free, written quotes', 'Pay the hospital directly', 'Itemized invoices for insurance claims', 'Prices confirmed in writing before you travel'],
    links: [['See our prices', '/pricing'], ['Compare specialties and prices', '/specialties'], ['Get a free quote', '/contact']],
  },
  {
    slug: 'escort-and-interpreter', title: 'Escort and interpreter throughout your care', short: 'Escort and interpreter', icon: 'translate', image: '/media/img/patient-care.jpg',
    lead: 'A personal coordinator and a medical interpreter stay with you from the airport to your last appointment, so you never face a language barrier or an unfamiliar system alone.',
    stats: [['1', 'personal coordinator for your whole trip'], ['EN · RU · AR', 'and more languages with our interpreters'], ['24/7', 'international patient line']],
    sections: [
      ['Your coordinator', 'Your coordinator plans the trip with you, books appointments and the hotel, meets you at the airport, and handles payments, pharmacy visits and discharge paperwork. If anything changes, your coordinator rearranges it.'],
      ['Medical interpreters', 'Interpreters trained in medical terminology join every consultation, test and procedure. They translate in both directions, so you can ask every question, and they help you understand your consent forms and reports.'],
      ['After you return home', 'You leave with English reports and imaging on disc or online. Your doctor follows up by video with the same interpreter, and your coordinator remains your contact for questions, prescriptions and later visits.'],
    ],
    checks: ['Airport pickup and drop-off', 'Interpreter at every appointment', 'Hotel and visa invitation letters', 'English reports and follow-up', 'Help for companions and family'],
    links: [['Chat with a coordinator', '/chat'], ['Our services', '/services'], ['Plan your trip to China', '/china']],
  },
];

export const whyBySlug = (s: string) => WHY.find((w) => w.slug === s);
