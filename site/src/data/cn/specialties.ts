import { SPEC_A } from './spec-a';
import { SPEC_B } from './spec-b';
import type { Specialty, Procedure } from './types';

export * from './types';

// Sidebar order follows an alphabetical list, as on the reference site.
export const SPECIALTIES: Specialty[] = [...SPEC_A, ...SPEC_B].sort((a, b) => a.name.localeCompare(b.name));

export const specBySlug = (slug: string) => SPECIALTIES.find((s) => s.slug === slug)!;

export const ALL_PROCEDURES: { spec: Specialty; proc: Procedure }[] = SPECIALTIES.flatMap((spec) => spec.procedures.map((proc) => ({ spec, proc })));

// Demo doctor count per specialty: 196 in total, matching the reference site's listing size.
export const DOCTOR_COUNTS: Record<string, number> = {
  'health-checkups': 14, bariatric: 6, cardiology: 10, dentistry: 18, dermatology: 6, 'fertility-clinic': 9,
  'general-surgery': 8, gynecology: 8, 'hair-transplant': 6, maxillofacial: 4, aesthetics: 6, neurosurgery: 7,
  'nuclear-medicine': 3, oncology: 12, ophthalmologist: 12, orthopedist: 16, otolaryngology: 6, 'pediatric-surgery': 3,
  'plastic-surgery': 10, 'traditional-chinese-medicine': 12, rehabilitation: 8, urology: 8, 'vascular-surgery': 4,
};
