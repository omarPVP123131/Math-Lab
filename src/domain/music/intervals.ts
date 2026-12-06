// Intervalos: clasificar (número y cualidad), construir sobre o bajo una nota, inversión, semitonos,
// consonancia, intervalos compuestos y enarmonía. Básico: notas naturales sobre la clave de sol, intervalos
// mayores, menores y justos. Normal: también hacia abajo y en clave de fa (con el tritono). Intermedio:
// alteraciones, aumentados y disminuidos. Difícil: compuestos, dobles alteraciones y enarmonía.
import type { Clef, Generator, ProofPart } from '../types';
import type { Rng } from '../rng';
import { ACC_WORD, N, consonance, intervalAbbr, intervalBetween, intervalLabel, intervalName, invert, midi, semitones, simple, spellable, transpose, validInterval, type FullPitch, type Interval, type Quality } from '../../core/music/theory';
import { RANGE, atPos, choice, musicGen, notesAnswer, notesTex, plural, staffOf, staffPos, step, txt, type Level } from './shared';

const NAMES_UP = (a: FullPitch, n: number) => Array.from({ length: Math.min(n, 9) }, (_, i) => N({ step: (a.step + i) % 7, alt: 0 })).join(', ');

/** Explicación de un intervalo entre dos notas (a, la grave; b, la aguda). */
export function explain(a: FullPitch, b: FullPitch, iv: Interval): string[] {
  const n = iv.num, s = midi(b) - midi(a), sn = simple(iv).num;
  const num = n <= 8
    ? `Número: de ${N({ step: a.step, alt: a.alt })} a ${N({ step: b.step, alt: b.alt })} se cuentan ${n} notas (${NAMES_UP(a, n)}), contando las dos: es una **${intervalName(iv).split(' ')[0]}**.`
    : `Número: de ${N(a)} a ${N(b)} se cuentan ${n} notas: es una **${intervalName(iv).split(' ')[0]}** (compuesta: una ${sn}.ª más una octava).`;
  const ref = sn === 8 ? 12 : semitones({ num: sn, q: [1, 4, 5, 8].includes(sn) ? 'J' : 'M' });
  const extra = n > 8 ? ` (sin la octava, ${s - 12 * Math.floor((n - 1) / 7)})` : '';
  return [num, `Cualidad: tiene ${plural(s, 'semitono', 'semitonos')}${extra}. La ${sn === 1 ? 'el unísono justo' : `${sn}.ª ${[1, 4, 5, 8].includes(sn) ? 'justa' : 'mayor'}`} tiene ${ref}, así que es **${intervalName(iv)}** (${intervalAbbr(iv)}).`];
}

/** Notas y cualidades permitidas por nivel. */
function randomInterval(r: Rng, lv: Level, clef: Clef): { a: FullPitch; b: FullPitch; iv: Interval } | null {
  const [lo, hi] = RANGE[Math.min(lv, 2) as Level];
  const pos = r.int(lo, hi - (lv === 3 ? 0 : 2));
  const altA = lv >= 2 && r.bool(0.45) ? r.pick([1, -1]) : 0;
  const a = atPos(pos, clef, altA);
  const num = lv === 3 && r.bool(0.5) ? r.int(9, 13) : r.int(2, 8);
  const pq = (n: number) => [1, 4, 5, 8].includes(((n - 1) % 7) + 1);
  let qs: Quality[] = pq(num) ? ['J'] : ['M', 'm'];
  if (lv >= 2) qs = pq(num) ? ['J', 'J', 'A', 'd'] : ['M', 'm', 'M', 'm', 'A', 'd'];
  const iv: Interval = { num, q: r.pick(qs) };
  if (!validInterval(iv)) return null;
  const b = transpose(a, iv) as FullPitch;
  if (!spellable([b]) || (lv < 3 && Math.abs(b.alt) > 1)) return null;
  if (lv <= 1 && b.alt !== 0) {
    // En Básico y Normal, notas naturales: se toma el intervalo que forman.
    const bn = { ...b, alt: 0 };
    const real = intervalBetween(a, bn);
    if (!real) return null;
    if (lv === 0 && (real.q === 'A' || real.q === 'd')) return null;
    if (staffPos(bn, clef) > hi + 1) return null;
    return { a, b: bn, iv: real };
  }
  if (staffPos(b, clef) > (lv === 3 ? 16 : hi + 1)) return null;
  return { a, b, iv };
}
const wrongIntervals = (iv: Interval): string[] => {
  const out: Interval[] = [];
  for (const q of ['M', 'm', 'J', 'A', 'd'] as Quality[]) out.push({ num: iv.num, q });
  for (const dn of [-1, 1]) for (const q of ['M', 'm', 'J'] as Quality[]) out.push({ num: iv.num + dn, q });
  return out.filter(x => x.num >= 1 && validInterval(x) && !(x.num === iv.num && x.q === iv.q)).map(intervalLabel);
};
const clefFor = (r: Rng, lv: Level): Clef => lv === 0 ? 'treble' : r.pick(['treble', 'bass'] as Clef[]);

const classify: Generator = musicGen({
  id: 'mi-name', topic: 'intervals', title: 'Clasificar intervalos',
  description: 'Número y cualidad (mayor, menor, justo, aumentado, disminuido) de un intervalo escrito, simple o compuesto.',
  make(r, lv) {
    const clef = clefFor(r, lv);
    const x = randomInterval(r, lv, clef);
    if (!x) return null;
    const harmonic = r.bool(0.5);
    const down = lv >= 1 && !harmonic && r.bool(0.4);
    const notes = down ? [x.b, x.a] : [x.a, x.b];
    const c = choice(r, intervalLabel(x.iv), wrongIntervals(x.iv), lv === 0 ? 4 : 5);
    return {
      prompt: `¿Qué intervalo forman estas notas (${harmonic ? 'intervalo armónico' : down ? 'intervalo melódico descendente' : 'intervalo melódico'})?`,
      staff: staffOf(clef, notes, { chord: harmonic }),
      answer: c.answer,
      answerTex: txt(`${c.id}) ${intervalLabel(x.iv)}`),
      hints: [
        'Primero el número: cuenta las notas de la grave a la aguda, incluidas las dos (Do–Mi: Do, Re, Mi = 3.ª). Las alteraciones no cambian el número.',
        'Después la cualidad, por los semitonos: 2.ª mayor = 2, 3.ª mayor = 4, 4.ª justa = 5, 5.ª justa = 7, 6.ª mayor = 9, 7.ª mayor = 11, 8.ª = 12. Un semitono menos que mayor es menor; uno más que mayor o justo, aumentado; uno menos que menor o justo, disminuido.',
      ],
      steps: [
        ...(down ? [step(`El intervalo es descendente: se mide desde la nota más grave, ${N(x.a)}, hasta ${N(x.b)}.`)] : []),
        ...explain(x.a, x.b, x.iv).map(t => step(t)),
      ],
    };
  },
});

const build: Generator = musicGen({
  id: 'mi-build', topic: 'intervals', title: 'Construir intervalos',
  description: 'Escribir la nota que forma un intervalo dado, ascendente o descendente, desde una nota.',
  make(r, lv) {
    const clef = clefFor(r, lv);
    const x = randomInterval(r, lv, clef);
    if (!x) return null;
    const down = lv >= 1 && r.bool(0.45);
    const given = down ? x.b : x.a, want = down ? x.a : x.b;
    return {
      prompt: `Escribe la nota que está una **${intervalName(x.iv)}** ${down ? 'por debajo' : 'por encima'} de ${N(given)}.`,
      staff: staffOf(clef, [given]),
      answer: notesAnswer([want], 'seq', true, { clef }),
      answerTex: notesTex([want]),
      hints: [
        `Primero el nombre: ${down ? 'baja' : 'sube'} ${x.iv.num - 1} ${x.iv.num - 1 === 1 ? 'nota' : 'notas'} (una ${x.iv.num}.ª abarca ${x.iv.num} notas, contando las dos).`,
        `Después ajusta con alteraciones hasta tener ${plural(semitones(x.iv), 'semitono', 'semitonos')}.`,
      ],
      steps: [
        step(`Nombre: desde ${N({ step: given.step, alt: given.alt })}, una ${x.iv.num}.ª ${down ? 'abajo' : 'arriba'} cae en ${N({ step: want.step, alt: 0 })}.`),
        step(`Una ${intervalName(x.iv)} tiene ${plural(semitones(x.iv), 'semitono', 'semitonos')}. ${want.alt === 0 ? `${N({ ...want, alt: 0 })} ya está a esa distancia: no lleva alteración.` : `Entre ${N(given)} y ${N({ ...want, alt: 0 })} hay ${plural(Math.abs(midi({ ...want, alt: 0 }) - midi(given)), 'semitono', 'semitonos')}: hace falta ${want.alt === 1 || want.alt === -1 ? 'un' : ''} ${ACC_WORD[want.alt]} para ${(down ? -1 : 1) * want.alt > 0 ? 'alejarla' : 'acercarla'}.`.replace(/  +/g, ' ')}`),
        step(`La nota es **${N(want)}**.`, { staff: staffOf(clef, down ? [want, given] : [given, want], { labels: (down ? [want, given] : [given, want]).map(p => N(p)) }) }),
      ],
    };
  },
});

const ENH: [string, string][] = [['4A', '5d'], ['2A', '3m'], ['3M', '4d'], ['6A', '7m'], ['5A', '6m'], ['7d', '6M'], ['2m', '1A'], ['3m', '2A'], ['6m', '5A'], ['4J', '3A'], ['5J', '6d'], ['7M', '8d']];
const I = (s: string): Interval => ({ num: Number(s.slice(0, -1)), q: s.slice(-1) as Quality });

const props: Generator = musicGen({
  id: 'mi-invert', topic: 'intervals', title: 'Inversión, semitonos y consonancia',
  description: 'Inversión de un intervalo, semitonos, consonancias perfectas e imperfectas, intervalos compuestos y enarmónicos.',
  make(r, lv) {
    const clef = clefFor(r, lv);
    const x = randomInterval(r, Math.min(lv, 2) as Level, clef);
    if (!x || x.iv.num > 7) return null;
    const iv = x.iv, inv = invert(iv);
    const parts: ProofPart[] = [];
    const add = (key: string, title: string, prompt: string, ok: string, wrong: string[]) => { const c = choice(r, ok, wrong, 4); parts.push({ key, title, prompt, spec: c.answer, answerTex: c.id }); };
    const steps = explain(x.a, x.b, iv).map(t => step(t));
    let a = x.a, b = x.b;
    if (lv === 3) {
      // Intervalo compuesto y enarmónico.
      b = { ...x.b, oct: x.b.oct + 1 };
      const comp: Interval = { num: iv.num + 7, q: iv.q };
      const pair = ENH.find(([p, q]) => p === intervalAbbr(iv) || q === intervalAbbr(iv));
      add('simple', 'Intervalo simple', `El intervalo escrito es compuesto. ¿Cuál es su intervalo simple equivalente?`, intervalLabel(iv), wrongIntervals(iv));
      parts.push({ key: 'semi', title: 'Semitonos', prompt: '¿Cuántos semitonos tiene el intervalo compuesto?', spec: { kind: 'integer', value: BigInt(semitones(comp)), label: 'Semitonos' }, answerTex: String(semitones(comp)) });
      if (pair) {
        const other = I(pair[0] === intervalAbbr(iv) ? pair[1] : pair[0]);
        add('enh', 'Enarmonía', `¿Qué intervalo simple suena igual (es enarmónico) que el intervalo simple equivalente, pero se escribe con otro número?`, intervalLabel(other), [intervalLabel(inv), ...wrongIntervals(iv)].filter(l => !l.endsWith(`(${intervalAbbr(other)})`)));
        steps.push(step(`Es compuesto: ${comp.num} = ${iv.num} + 7, una ${iv.num}.ª más una octava; tiene ${semitones(iv)} + 12 = ${semitones(comp)} semitonos.`), step(`Enarmonía: la ${intervalName(other)} también tiene ${semitones(other)} semitonos, pero abarca otro número de notas.`));
      } else steps.push(step(`Es compuesto: ${comp.num} = ${iv.num} + 7, una ${iv.num}.ª más una octava; tiene ${semitones(iv)} + 12 = ${semitones(comp)} semitonos.`));
    } else {
      add('inv', 'Inversión', '¿Cuál es la inversión de este intervalo (la nota grave pasa una octava arriba)?', intervalLabel(inv), [intervalLabel({ num: inv.num, q: iv.q }), ...wrongIntervals(inv)].filter(l => validLabel(l)));
      if (lv <= 1) parts.push({ key: 'semi', title: 'Semitonos', prompt: '¿Cuántos semitonos tiene la inversión?', spec: { kind: 'integer', value: BigInt(semitones(inv)), label: 'Semitonos' }, answerTex: String(semitones(inv)) });
      if (lv >= 1) {
        const cons = consonance(iv);
        const label = cons === 'perfecta' ? 'consonancia perfecta' : cons === 'imperfecta' ? 'consonancia imperfecta' : cons === 'cuarta' ? 'consonancia perfecta (la 4.ª justa; disonante sobre el bajo en armonía)' : 'disonancia';
        // La 4.ª justa es consonancia perfecta en melodía y disonante sobre el bajo: sus opciones no pueden ser
        // «consonancia perfecta» ni «disonancia» a secas, que también serían en parte ciertas.
        add('cons', 'Consonancia', 'El intervalo original es…', label, cons === 'cuarta' ? ['consonancia imperfecta', 'disonancia en cualquier contexto, como la 2.ª y la 7.ª'] : ['consonancia perfecta', 'consonancia imperfecta', 'disonancia']);
        steps.push(step(`Consonancias perfectas: unísono, 4.ª, 5.ª y 8.ª justas (la 4.ª justa se trata como disonancia cuando se forma con el bajo). Imperfectas: 3.ª y 6.ª mayores y menores. Las 2.ª y 7.ª y los intervalos aumentados y disminuidos son disonancias: es **${label}**.`));
      }
      steps.push(step(`Inversión: los números suman 9 (${iv.num} + ${inv.num} = 9) y la cualidad se invierte (mayor ↔ menor, aumentado ↔ disminuido; el justo sigue justo): **${intervalName(inv)}**${lv <= 1 ? `, con ${semitones(inv)} semitonos (12 − ${semitones(iv)})` : ''}.`));
    }
    if (parts.length < 2) return null;
    return {
      prompt: lv === 3 ? `Responde sobre este intervalo armónico.` : `Este intervalo es una **${intervalName(iv)}**. Responde sobre él.`,
      staff: staffOf(clef, [a, b], { chord: true }),
      answer: { kind: 'proof', parts, multi: true },
      answerTex: `\\begin{aligned}${parts.map(p => `&${txt(`${p.title}: ${p.spec.kind === 'choice' ? (p.spec as { options: { id: string; label: string }[] }).options.find(o => o.id === p.answerTex)!.label : p.answerTex}`)}`).join(' \\\\ ')}\\end{aligned}`,
      hints: ['Para invertir, la nota grave sube una octava (o la aguda baja una): los números suman 9 y la cualidad se invierte; los semitonos suman 12.', 'Un intervalo compuesto es un simple más una o varias octavas: resta 7 al número.'],
      steps,
    };
  },
});
/** Excluye etiquetas de intervalos imposibles (p. ej. «quinta mayor»). */
function validLabel(l: string): boolean { const m = /\((\d+)([A-Za-z]+)\)$/.exec(l); return !!m && validInterval({ num: Number(m[1]), q: m[2] as Quality }); }

export const intervalGenerators: readonly Generator[] = [classify, build, props];
