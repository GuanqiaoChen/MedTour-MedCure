// Content model for the information-dense build. Prices are indicative USD figures for planning only.
export type Procedure = {
  slug: string;
  name: string;
  cn: number; // indicative price in China, USD
  us: number; // typical US self-pay price, USD
  stay: string; // time in hospital or clinic
  fly: string; // cleared to fly
  time: string; // procedure time
  desc: string;
  benefits: string[];
  after: string;
  faq: [string, string][];
};

export type Specialty = {
  slug: string;
  name: string; // sidebar label, e.g. "Dentists"
  noun: string; // e.g. "dental"
  doctor: string; // e.g. "dentist"
  clinic: string; // e.g. "dental clinic"
  kind: 'surgical' | 'non-surgical';
  intro: string;
  body: string;
  topics: [string, string][];
  benefits: string[];
  tech: string[];
  procedures: Procedure[];
};

export const save = (p: { cn: number; us: number }) => Math.round((1 - p.cn / p.us) * 100);

type Row = [string, string, number, number, string, string, string, string, string[], string, [string, string][]];
export const procs = (rows: Row[]): Procedure[] =>
  rows.map(([slug, name, cn, us, stay, fly, time, desc, benefits, after, faq]) => ({ slug, name, cn, us, stay, fly, time, desc, benefits, after, faq }));
