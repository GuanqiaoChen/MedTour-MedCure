import { specBySlug } from './specialties';

export const STORE_PACKAGES = {
  checkups: {
    title: 'Health checkup packages',
    specialty: 'health-checkups',
    procedures: specBySlug('health-checkups').procedures.slice(0, 6),
    includes: ['Booked within 72 hours', 'Results in English', 'Doctor review of your results'],
  },
  petCt: {
    title: 'PET-CT Scan Packages',
    specialty: 'nuclear-medicine',
    procedures: specBySlug('nuclear-medicine').procedures.filter((p) => p.slug === 'pet-ct'),
    includes: ['Report in English', 'DICOM images'],
  },
  wellness: {
    title: 'TCM and wellness Packages',
    specialty: 'traditional-chinese-medicine',
    procedures: specBySlug('traditional-chinese-medicine').procedures.slice(0, 6),
    includes: ['Licensed TCM doctors', 'Course pricing', 'Self-care plan to take home'],
  },
};

export type StoreCategory = keyof typeof STORE_PACKAGES;
export const lowestPackagePrice = (category: StoreCategory) => Math.min(...STORE_PACKAGES[category].procedures.map((p) => p.cn));
