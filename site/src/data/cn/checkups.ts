// Health Screening Programs [Year 2027]: our checkup programs, the tests each one covers and their prices.
// One source for the Health Checkups page (full comparison), the Health Checkups + Tourism page (summary)
// and the Pricing page (price range). Prices are per person in USD and include the doctor's fee.

export type Program = {
  key: string; name: string; short: string; group: 'program' | 'panel'; hours?: string;
  // price rows as in the comparison table: [label, price]; the first row is the headline price
  prices: [string, number][];
};

export const PROGRAMS: Program[] = [
  { key: 'regular', name: 'Regular Program', short: 'Regular', group: 'program', hours: '2 - 3', prices: [['', 260], ['Female', 380]] },
  { key: 'standard', name: 'Standard Program', short: 'Standard', group: 'program', hours: '3 - 4', prices: [['', 520], ['Female', 660], ['Male with EST', 720]] },
  { key: 'standard-wellness', name: 'Standard Wellness Program', short: 'Standard Wellness', group: 'program', hours: '3 - 4', prices: [['', 880], ['Female', 990]] },
  { key: 'comprehensive', name: 'Comprehensive Program', short: 'Comprehensive', group: 'program', hours: '4 - 6', prices: [['Male', 1040], ['Female', 1240], ['Female (Under 40)', 1020]] },
  { key: 'comprehensive-advanced', name: 'Comprehensive Advanced Program', short: 'Comprehensive Advanced', group: 'program', hours: '4 - 6', prices: [['Male', 1180], ['Female', 1320], ['Female (Under 40)', 1120]] },
  { key: 'vitality', name: 'Vitality Program', short: 'Vitality', group: 'program', hours: '4 - 6', prices: [['Male', 1960], ['Female', 2150], ['Female (Under 40)', 1920]] },
  { key: 'senior', name: 'Senior Program 55 - 69', short: 'Senior 55-69 Y', group: 'program', hours: '6 - 8', prices: [['Male', 1460], ['Female', 1680], ['Male (No EST)', 1280]] },
  { key: 'senior-70', name: 'Senior Program 70+ / 80+', short: 'Senior 70 + Y|Senior 80 + Y', group: 'program', hours: '6 - 8', prices: [['Male', 1360], ['Female', 1380], ['Female (Over 80)', 1160]] },
  { key: 'micronutrients', name: 'Micronutrients Panel', short: 'Micronutrients', group: 'panel', prices: [['', 820]] },
  { key: 'micronutrients-senior', name: 'Micronutrients Panel (with a Senior program)', short: 'Micronutrients Plus Senior', group: 'panel', prices: [['', 740]] },
  { key: 'hormone', name: 'Hormone Panel', short: 'Hormone Panel', group: 'panel', prices: [['', 700]] },
  { key: 'hormone-plus', name: 'Hormone Panel (with a checkup program)', short: 'Hormone Panel Plus', group: 'panel', prices: [['', 660]] },
];

// Test rows. level 0 = main item, 1 = bullet, 2 = sub-item. cells: one character per program column, in PROGRAMS order:
// '.' not included, 'o' included, 'g' included (green mark: wellness, vitality and panel tests). notes: column -> note.
export type TestRow = { label: string; level: 0 | 1 | 2; cells?: string; notes?: Record<number, string>; tag?: string };
const r = (label: string, level: 0 | 1 | 2, cells?: string, notes?: Record<number, string>, tag?: string): TestRow => ({ label, level, cells, notes, tag });
const ALL8 = 'oooooooo....';
export const TESTS: TestRow[] = [
  r('Vital signs and physical examination', 0, ALL8),
  r('Biological age', 0, '...ooooo....'),
  r('Blood tests', 0),
  r('Complete blood count (CBC)', 1, ALL8),
  r('Fasting blood sugar', 1, ALL8),
  r('HbA1c', 1, ALL8),
  r('Lipid (fats) profile', 1),
  r('Cholesterol, HDL and triglyceride', 2, ALL8),
  r('Cholesterol/HDL ratio', 2, ALL8),
  r('LDL cholesterol', 2, ALL8),
  r('Gout: uric acid', 1, ALL8),
  r('Kidney function panel', 1),
  r('Creatinine', 2, ALL8),
  r('BUN', 2, 'oo.ooooo....'),
  r('Liver function panel', 1),
  r('SGOT (AST) and SGPT (ALT)', 2, ALL8),
  r('Alkaline phosphatase (ALP)', 2, '.ooooooo....'),
  r('Total bilirubin, albumin, globulin', 2, '...ooooo....'),
  r('Direct bilirubin, total protein', 2, '...ooooo....'),
  r('Gamma GT (GGT)', 2, '.o.ooooo....'),
  r('Thyroid panel: TSH and free T4', 1, '...ooooo..g.'),
  r('Free T3', 2, '.....g....gg'),
  r('Hepatitis screening', 1),
  r('HBsAg and HBsAb', 2, '.o.oooo.....'),
  r('Anti-HCV', 2, '...oooo.....'),
  r('Tumor markers', 1),
  r('CEA for GI cancer', 2, '...ooooo....'),
  r('AFP for liver cancer', 2, '...ooooo....'),
  r('PSA for prostate cancer', 2, '...ooooo....', { 3: 'Male only', 4: 'Male only', 5: 'Male only', 6: 'Male only', 7: 'Male only' }),
  r('CA 125', 2, '.....g......', { 5: 'Female only' }),
  r('Vitamin B12', 0, '......oog...'),
  r('25-OH vitamin D3/D2 by LC-MS/MS', 0, '..g.ogoog...'),
  r('Electrolytes: sodium, potassium', 0, '.......o....'),
  r('Calcium', 0, '..g...oog...'),
  r('Urine examination', 0, ALL8),
  r('Stool examination with occult blood', 0, ALL8),
  r('Electrocardiogram (EKG)', 0, ALL8),
  r('Exercise stress test (EST)', 0, '.o.oooo.....', { 1: 'Male with EST only', 3: 'Male only', 4: 'Male only', 5: 'Male only', 6: 'Male only' }),
  r('Chest X-ray', 0, ALL8),
  r('Ultrasound whole abdomen', 0, '.ooooooo....'),
  r('Digital mammogram with breast ultrasound', 0, '...ooooo....', { 3: 'Female over 40', 4: 'Female over 40', 5: 'Female over 40', 6: 'Female only', 7: 'Female under 80' }),
  r('Pap smear and pelvic exam + HPV (co-test)', 0, 'ooooooo.....', { 0: 'Female only', 1: 'Female only', 2: 'Female only', 3: 'Female only', 4: 'Female only', 5: 'Female only', 6: 'Female only' }),
  r('Bone density: L-spine and hip', 0, '......oo....', { 6: 'Female only' }),
  r('Ankle-brachial index (ABI)', 0, '......oo....'),
  r('Microalbuminuria', 0, '......oo....'),
  r('Eye exam (acuity and tonometry) by an ophthalmologist at the checkup center', 0, '...ooo......'),
  r('Advanced eye exam (acuity, tonometry, OCT and widefield retinal imaging) by an ophthalmologist at the eye center', 0, '......oo....'),
  r('Audiometry', 0, '......oo....'),
  r('Vitamins and antioxidants', 1),
  ...['Vitamin A', 'Vitamin C', 'Vitamin E', 'Gamma tocopherol', 'Beta carotene', 'Alpha carotene', 'Coenzyme Q10', 'Lycopene'].map((t) => r(t, 2, '..g.....gg..')),
  r('Trace minerals', 1),
  ...['Chromium', 'Copper', 'Ferritin', 'Magnesium', 'Selenium', 'Zinc', 'Iron'].map((t) => r(t, 2, '........gg..')),
  r('Hormone levels', 1),
  r('Estradiol (E2)', 2, '.....g....gg'),
  r('Luteinizing hormone (LH)', 2, '.....g....gg'),
  r('FSH', 2, '.....g....gg'),
  r('Progesterone', 2, '.....g....gg', { 5: 'Female only' }),
  r('DHEA-S', 2, '.....g....gg'),
  r('Free testosterone', 2, '.....g....gg', { 5: 'Male only' }),
  r('IGF-1', 2, '.....g....gg'),
  r('Insulin', 2, '.....g....gg'),
  r('Cortisol', 2, '.....g....gg'),
  r('IGFBP-3 (blood)', 2, '..........gg'),
  r('Total testosterone', 2, '.....g......', { 5: 'Female only' }),
  r('Folate', 0, '........gg..'),
  r('Lipoprotein (a)', 0, '.....g......', undefined, 'For first-time testing'),
  r('C-reactive protein (CRP)', 0, '.....g......'),
  r('Homocysteine', 0, '.....g......'),
  r('Body composition analysis', 0, '.....g......'),
];

export const has = (row: TestRow, col: number) => !!row.cells && row.cells[col] !== '.';
export const programPrices = PROGRAMS.flatMap((p) => p.prices.map(([, v]) => v));
export const CHECKUP_MIN = Math.min(...PROGRAMS.filter((p) => p.group === 'program').flatMap((p) => p.prices.map(([, v]) => v)));
export const CHECKUP_MAX = Math.max(...PROGRAMS.filter((p) => p.group === 'program').flatMap((p) => p.prices.map(([, v]) => v)));
export const VALID_UNTIL = '31 December 2027';
// A picture of the full program sheet for visitors to save; re-export it whenever PROGRAMS or TESTS change (tools/demo/checkups/README.md).
export const PROGRAMS_DOWNLOAD = { href: '/downloads/health-screening-programs-2027.png', file: 'Medical-Tourism-China-Health-Screening-Programs-2027.png' };

// Booking links, grouped as on the comparison page: each opens a quote request for that package.
export const PACKAGES: [string, [string, number][]][] = [
  ['Regular Program', [['Regular Program (Male)', 260], ['Regular Program (Female)', 380]]],
  ['Standard Program', [['Standard Program (Male)', 520], ['Standard Program (Female)', 660], ['Standard Program with Stress Test (Male)', 720]]],
  ['Standard Wellness Program', [['Standard Wellness Program (Male)', 880], ['Standard Wellness Program (Female)', 990]]],
  ['Comprehensive Program', [['Comprehensive Program (Male)', 1040], ['Comprehensive Program - Female (Under 40)', 1020], ['Comprehensive Program - Female (Over 40)', 1240]]],
  ['Comprehensive Advanced Program', [['Comprehensive Advanced Program - Male', 1180], ['Comprehensive Advanced Program - Female (Under 40)', 1120], ['Comprehensive Advanced Program - Female (Over 40)', 1320]]],
  ['Vitality Program', [['Vitality Program (Male)', 1960], ['Vitality Program (Female Under 40)', 1920], ['Vitality Program (Female Over 40)', 2150]]],
  ['Senior Program 55 - 69', [['Senior Male', 1460], ['Senior Male Without Stress Test', 1280], ['Senior Female', 1680]]],
  ['Senior Program 70+ / 80+', [['Senior 70+ Male', 1360], ['Senior 70+ Female', 1380], ['Senior 80+ Female (Over 80)', 1160]]],
  ['Micronutrient and Hormone Panels', [['Micronutrients Panel', 820], ['Micronutrients Panel (with a Senior program)', 740], ['Hormone Panel', 700], ['Hormone Panel (with a checkup program)', 660]]],
];

// Check-up add-ons: booked with a program on the same visit. proc links to the procedure page when there is one.
export const ADDONS: { name: string; price: number; proc?: string }[] = [
  { name: 'Exercise stress test', price: 180 },
  { name: 'Bone density: L-spine and hip', price: 90 },
  { name: 'Breast cancer screening: digital mammogram with breast ultrasound', price: 160 },
  { name: 'Ultrasound whole abdomen', price: 90 },
  { name: 'Electrocardiogram (ECG or EKG)', price: 30 },
  { name: 'Low-dose chest CT for lung cancer screening***', price: 150 },
  { name: 'H. pylori breath test (C-13)', price: 40 },
  { name: 'Painless gastroscopy and colonoscopy', price: 450, proc: 'gastroscopy-colonoscopy' },
  { name: 'Heart screening with coronary CT angiography', price: 900, proc: 'heart-screening' },
  { name: 'Whole-body MRI', price: 700, proc: 'whole-body-mri' },
];
