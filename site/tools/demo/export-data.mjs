// Bundles the TypeScript specialty data and writes JSON for the Python generators.
import { build } from 'esbuild';
import { writeFileSync, mkdirSync } from 'node:fs';
const out = new URL('./.cache/', import.meta.url);
mkdirSync(out, { recursive: true });
await build({ entryPoints: ['src/data/cn/specialties.ts'], bundle: true, platform: 'node', format: 'esm', outfile: new URL('specialties.mjs', out).pathname.replace(/^\/(\w:)/, '$1') });
const m = await import(new URL('specialties.mjs', out));
const specs = m.SPECIALTIES.map((s) => ({ slug: s.slug, name: s.name, noun: s.noun, doctor: s.doctor, clinic: s.clinic, kind: s.kind, tech: s.tech, count: m.DOCTOR_COUNTS[s.slug], procedures: s.procedures.map((p) => ({ slug: p.slug, name: p.name, cn: p.cn, us: p.us })) }));
writeFileSync(new URL('specialties.json', out), JSON.stringify(specs, null, 1));
console.log(specs.length, 'specialties', specs.reduce((a, s) => a + s.count, 0), 'doctors', specs.reduce((a, s) => a + s.procedures.length, 0), 'procedures');
