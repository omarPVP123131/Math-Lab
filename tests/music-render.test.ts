// Pentagramas de Teoría musical leídos como los leería un alumno: se dibuja cada pentagrama de cada
// ejercicio (enunciado y pasos de la solución), se lee el SVG con tests/staff-reader.ts (sin usar las tablas
// del dibujo) y se compara con lo que el ejercicio quiere mostrar: claves, armadura, compás, notas con su
// octava y alteración, figuras, puntillos, silencios y barras.
import { GENERATORS, makeExercise } from '../src/domain/registry';
import { layoutStaff, splitSystems } from '../src/ui/components/staff';
import { P, pcode } from '../src/core/music/theory';
import type { StaffSpec } from '../src/domain/types';
import { readStaff, readSystems, type ReadItem } from './staff-reader';
import { lintStaff } from './staff-lint';

const N = Number(process.env.N ?? 12);
const ONLY = process.env.ONLY?.split(',');
let fails = 0, staffs = 0;
const seen = new Map<string, number>();
function fail(key: string, ...msg: unknown[]) {
  fails++;
  const n = (seen.get(key) ?? 0) + 1; seen.set(key, n);
  if (n <= 3) console.log('FALLO', ...msg);
}

const norm = (p: string) => pcode(P(p) as never);
type Want = { bar: string } | { rest: string } | { notes: string[]; dur: string; dots: number; marks: string[]; fig?: string };
function expected(spec: StaffSpec): Want[] {
  const out: Want[] = [];
  for (const c of spec.cols) {
    if (c.bar) { out.push({ bar: c.bar }); continue; }
    if (c.rest) { out.push({ rest: `${c.dur ?? 'w'}${'.'.repeat(c.dots ?? 0)}` }); continue; }
    // Silencio en un solo pentagrama (el contrapunto de 4.ª especie empieza con silencio de blanca).
    if (c.rs !== undefined) out.push({ rest: `${c.dur ?? 'w'}` });
    if (!c.n?.length) continue;
    // Figura de la columna: la más corta de sus notas (cada nota puede tener la suya, como la redonda del cantus).
    const ORDER = ['32', '16', '8', 'q', 'h', 'w'];
    const cd = c.n.map(n => n.d ?? c.dur ?? 'w').sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))[0];
    out.push({ notes: c.n.map(n => `${norm(n.p)}@${n.s ?? 0}${(n.d ?? c.dur ?? 'w') !== cd ? `:${n.d ?? c.dur ?? 'w'}` : ''}`).sort(), dur: cd, dots: c.dots ?? 0, marks: c.n.filter(n => n.mark).map(n => norm(n.p)).sort(), ...(c.fig?.length ? { fig: c.fig.join('/') } : {}) });
  }
  return out;
}
function got(items: ReadItem[]): Want[] {
  return items.map(i => 'bar' in i ? { bar: i.bar } : 'rest' in i ? { rest: `${i.rest}${'.'.repeat(i.dots)}` } : { notes: i.notes.map(n => `${norm(n.p)}@${n.s}${n.d ? `:${n.d}` : ''}`).sort(), dur: i.dur, dots: i.dots, marks: i.notes.filter(n => n.mark).map(n => norm(n.p)).sort(), ...(i.fig?.length ? { fig: i.fig.join('/') } : {}) });
}
const show = (w: Want[]) => w.map(x => 'bar' in x ? '|' : 'rest' in x ? `r${x.rest}` : `${x.notes.join('+')}:${x.dur}${'.'.repeat(x.dots)}${x.marks.length ? '*' : ''}${x.fig ? `[${x.fig}]` : ''}`).join(' ');

export function checkStaff(spec: StaffSpec, where: string, type: string) {
  staffs++;
  const L = layoutStaff(spec);
  const r = readStaff(L.svg);
  for (const p of r.problems) fail(`${type} ${p}`, where, '—', p);
  for (const p of lintStaff(L.svg)) fail(`${type} visual: ${p}`, where, '— visual:', p);
  if (r.clefs.join() !== spec.clefs.join()) fail(`${type} clave`, where, `clave leída ${r.clefs.join('+')}, debía ser ${spec.clefs.join('+')}`);
  if (r.key !== (spec.key ?? 0)) fail(`${type} armadura`, where, `armadura leída ${r.key}, debía ser ${spec.key ?? 0}`);
  if (String(r.time ?? '') !== String(spec.time ?? '')) fail(`${type} compás`, where, `compás leído ${r.time}, debía ser ${spec.time}`);
  const w = show(expected(spec)), g = show(got(r.items));
  if (w !== g) fail(`${type} notas`, where, `\n   debía: ${w}\n   se lee: ${g}`);
  // Partido en renglones (pantalla angosta): se tiene que leer lo mismo, y cada renglón cabe salvo que sea un
  // solo compás (o una sola nota) que por sí solo no cabe.
  for (const maxW of [220, 420]) {
    const sys = splitSystems(spec, maxW);
    if (sys.length < 2) continue;
    staffs++;
    const svgs = sys.map(x => layoutStaff(x).svg);
    const rs = readSystems(svgs);
    for (const p of rs.problems) fail(`${type} renglones ${p}`, where, `— en renglones de ${maxW}:`, p);
    svgs.forEach((sv, i) => { for (const p of lintStaff(sv)) fail(`${type} renglones visual: ${p}`, where, `— renglón ${i + 1} de ${maxW}:`, p); });
    sys.forEach((x, i) => { const notes = x.cols.filter(c => !c.bar).length; if (layoutStaff(x).width > maxW && x.cols.filter(c => c.bar).length > 1 && notes > 1) fail(`${type} renglón ancho`, where, `renglón ${i + 1} mide ${layoutStaff(x).width} > ${maxW}`); });
    if (String(rs.time ?? '') !== String(spec.time ?? '')) fail(`${type} renglones compás`, where, `compás ${rs.time}`);
    const gs = show(got(rs.items));
    if (w !== gs) fail(`${type} renglones notas`, where, `en renglones de ${maxW}\n   debía: ${w}\n   se lee: ${gs}`);
  }
}

for (const g of GENERATORS.filter(x => /^m[a-z]-/.test(x.id) && (!ONLY || ONLY.includes(x.id)))) {
  for (const d of [1, 2, 3, 4] as const) for (let s = 1; s <= N; s++) {
    const ex = makeExercise(g.id, d, s);
    const id = `${g.id}/${d}/${s}`;
    if (ex.staff) checkStaff(ex.staff, `${id} enunciado`, g.id);
    ex.steps.forEach((st, i) => { if (st.staff) checkStaff(st.staff, `${id} paso ${i + 1}`, g.id); });
  }
}

// La armadura de cada tonalidad en cada clave, como la leería un músico.
for (const clef of ['treble', 'french', 'bass', 'baritone', 'soprano', 'mezzo', 'alto', 'tenor'] as const)
  for (let k = -7; k <= 7; k++) checkStaff({ clefs: [clef], key: k, cols: [{ n: [{ p: 'C4' }] }] }, `armadura ${k} en ${clef}`, `armadura-${clef}`);
// Ligaduras de prolongación a través de la barra: la nota ligada conserva su alteración sin repetirla, y las
// figuras de cada pentagrama (blancas sobre la redonda del cantus, silencio de blanca en un solo pentagrama).
checkStaff({ clefs: ['treble', 'bass'], cols: [
  { dur: 'h', rs: 0, n: [{ p: 'C3', s: 1, d: 'w' }] }, { dur: 'h', n: [{ p: 'F#4', s: 0, tie: true }] }, { bar: 'single' },
  { dur: 'h', n: [{ p: 'F#4', s: 0 }, { p: 'D3', s: 1, d: 'w' }] }, { dur: 'h', n: [{ p: 'Bb4', s: 0, tie: true }] }, { bar: 'single' },
  { dur: 'h', n: [{ p: 'Bb4', s: 0 }, { p: 'E3', s: 1, d: 'w' }] }, { dur: 'h', n: [{ p: 'A4', s: 0 }] }, { bar: 'final' },
] }, 'ligaduras y figuras por pentagrama', 'ligaduras');

for (const [k, n] of seen) if (n > 3) console.log(`   … ${k}: ${n} fallos en total`);
console.log(`pentagramas: ${staffs} leídos, ${fails} fallos`);
if (fails) process.exit(1);
