// Acordes: tríadas (mayor, menor, aumentada, disminuida) y acordes de séptima (de dominante, mayor, menor,
// semidisminuido y disminuido); estado fundamental e inversiones con su cifrado; acordes de cada grado de
// una tonalidad (I, ii, iii, IV, V, vi, vii°; V7, viiø7, vii°7).
import type { Clef, Generator, ProofPart } from '../types';
import type { Rng } from '../rng';
import { CHORD_SHORT, INVERSION_NAME, N, SEVENTHS, TRIADS, chord, chordKind, diatonicChord, figures, keyOfFifths, midi, roman, scale, spellable, type ChordKind, type FullPitch, type Pitch } from '../../core/music/theory';
import { OCT_NOTE, choice, musicGen, notesAnswer, notesList, notesTex, staffOf, step, txt, type Level } from './shared';

const NAT_ROOTS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const ANY_ROOTS = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'Bb', 'Eb', 'Ab', 'Db', 'F#', 'C#', 'Gb'];
const P0 = (c: string): Pitch => ({ step: 'CDEFGAB'.indexOf(c[0]), alt: c[1] === '#' ? 1 : c[1] === 'b' ? -1 : 0 });

/** Coloca las notas (bajo primero) en posición cerrada ascendente desde la octava `oct`. */
export function voice(notes: Pitch[], oct: number): FullPitch[] {
  const out: FullPitch[] = [];
  for (const p of notes) {
    let q: FullPitch = { step: p.step, alt: p.alt, oct: out.length ? out[out.length - 1].oct : oct };
    while (out.length && midi(q) <= midi(out[out.length - 1])) q = { ...q, oct: q.oct + 1 };
    out.push(q);
  }
  return out;
}
const rotate = <T,>(xs: T[], k: number) => [...xs.slice(k), ...xs.slice(0, k)];
const STRUCT: Record<string, string> = {
  M: '3.ª mayor y 5.ª justa (desde la fundamental: una 3.ª mayor y encima una 3.ª menor)',
  m: '3.ª menor y 5.ª justa (una 3.ª menor y encima una 3.ª mayor)',
  aug: '3.ª mayor y 5.ª aumentada (dos 3.ª mayores)',
  dim: '3.ª menor y 5.ª disminuida (dos 3.ª menores)',
  V7: 'tríada mayor con 7.ª menor', M7: 'tríada mayor con 7.ª mayor', m7: 'tríada menor con 7.ª menor',
  hdim7: 'tríada disminuida con 7.ª menor', dim7: 'tríada disminuida con 7.ª disminuida (tres 3.ª menores)',
};
const typesAt = (lv: Level): ChordKind[] => lv === 0 ? ['M', 'm'] : lv <= 2 ? TRIADS : [...TRIADS, ...SEVENTHS];

/** Acorde al azar según el nivel: fundamental, tipo, inversión y voces en el pentagrama. */
function randomChord(r: Rng, lv: Level, withInv: boolean) {
  const kind = lv === 3 && r.bool(0.7) ? r.pick(SEVENTHS) : r.pick(typesAt(Math.min(lv, 2) as Level));
  const root = P0(r.pick(lv === 0 ? NAT_ROOTS : ANY_ROOTS));
  const notes = chord(root, kind);
  if (!spellable(notes) || notes.some(p => Math.abs(p.alt) > (lv === 3 ? 2 : 1))) return null;
  if (lv === 0 && (notes.some(p => p.alt !== 0) || chordKind(notes) !== kind)) return null;
  const inv = withInv ? r.int(0, notes.length - 1) : 0;
  const clef: Clef = lv >= 2 && r.bool(0.4) ? 'bass' : 'treble';
  const voiced = voice(rotate(notes, inv), clef === 'bass' ? 3 : 4);
  if (voiced[voiced.length - 1].oct > (clef === 'bass' ? 4 : 5) + (voiced[voiced.length - 1].step <= 2 ? 1 : 0)) return null;
  return { kind, root, notes, inv, clef, voiced };
}
const findRoot = (notes: Pitch[], root: Pitch, inv: number) => inv === 0
  ? `Las notas están apiladas por terceras desde el bajo: la fundamental es ${N(root)}.`
  : `Las notas no están apiladas por terceras desde el bajo: se reordenan (${notesList(notes)}) y la fundamental es ${N(root)}, que no está en el bajo.`;

const quality: Generator = musicGen({
  id: 'ma-quality', topic: 'chords', title: 'Clasificar acordes',
  description: 'Tipo de una tríada o de un acorde de séptima escrito, en estado fundamental o invertido.',
  make(r, lv) {
    const c = randomChord(r, lv, lv >= 2);
    if (!c) return null;
    const pool = typesAt(lv);
    const ch = choice(r, CHORD_SHORT[c.kind], pool.filter(k => k !== c.kind).map(k => CHORD_SHORT[k]), lv === 0 ? 2 : 5);
    return {
      prompt: `¿De qué tipo es este acorde${lv >= 2 ? ' (puede estar invertido)' : ''}?`,
      staff: staffOf(c.clef, c.voiced, { chord: true }),
      answer: ch.answer,
      answerTex: txt(`${ch.id}) ${CHORD_SHORT[c.kind]}`),
      hints: [
        'Ordena las notas por terceras (como Do–Mi–Sol): la nota de abajo de esa pila es la fundamental.',
        'Mide desde la fundamental: mayor = 3.ª mayor + 5.ª justa; menor = 3.ª menor + 5.ª justa; aumentado = 3.ª mayor + 5.ª aumentada; disminuido = 3.ª menor + 5.ª disminuida.' + (lv === 3 ? ' Con séptima: la de dominante es mayor con 7.ª menor; el semidisminuido, disminuido con 7.ª menor.' : ''),
      ],
      steps: [
        step(findRoot(c.notes, c.root, c.inv)),
        step(`Desde ${N(c.root)}: ${STRUCT[c.kind]}. Es un acorde **${CHORD_SHORT[c.kind]}**: ${N(c.root)} ${CHORD_SHORT[c.kind]}.`),
      ],
    };
  },
});

const build: Generator = musicGen({
  id: 'ma-build', topic: 'chords', title: 'Construir acordes',
  description: 'Escribir las notas de un acorde (tríada o séptima) en estado fundamental o en una inversión.',
  make(r, lv) {
    const c = randomChord(r, lv, lv >= 2);
    if (!c) return null;
    const ordered = rotate(c.notes, c.inv);
    const sev = c.notes.length === 4;
    return {
      prompt: `Escribe el acorde de **${N(c.root)} ${CHORD_SHORT[c.kind]}** en ${INVERSION_NAME[c.inv]}, en posición cerrada (cada nota, la más cercana por encima de la anterior) y con el bajo en la octava ${c.voiced[0].oct}${c.clef === 'bass' ? ' (clave de fa)' : ''}. ${OCT_NOTE}`,
      answer: notesAnswer(c.voiced, 'set', true, { clef: c.clef }),
      answerTex: notesTex(c.voiced),
      hints: [`Un acorde ${CHORD_SHORT[c.kind]} tiene ${STRUCT[c.kind]}.`, ...(c.inv ? [`En ${INVERSION_NAME[c.inv]} el bajo es la ${['fundamental', '3.ª', '5.ª', '7.ª'][c.inv]} del acorde.`] : [])],
      steps: [
        step(`Desde ${N(c.root)}: ${STRUCT[c.kind]} → ${notesList(c.notes)}.`),
        ...(c.inv ? [step(`En ${INVERSION_NAME[c.inv]}, el bajo es la ${['fundamental', '3.ª', '5.ª', '7.ª'][c.inv]} (${N(ordered[0])}): ${notesList(ordered)}. Cifrado: ${figures(c.inv, sev)}.`)] : []),
        step(`En posición cerrada, desde el bajo en la octava ${c.voiced[0].oct}: **${notesList(c.voiced)}**.`, { staff: staffOf(c.clef, c.voiced, { chord: true }) }),
      ],
    };
  },
});

const inversion: Generator = musicGen({
  id: 'ma-inv', topic: 'chords', title: 'Estado, inversión y cifrado',
  description: 'Fundamental, estado (fundamental o inversión) y cifrado del bajo (6, 6/4, 7, 6/5, 4/3, 4/2) de un acorde escrito.',
  make(r, lv) {
    const c = randomChord(r, Math.max(lv, 1) as Level, true);
    if (!c) return null;
    if (lv < 3 && c.notes.length === 4) return null;
    const sev = c.notes.length === 4;
    const parts: ProofPart[] = [];
    const add = (key: string, title: string, prompt: string, ok: string, wrong: string[]) => { const ch = choice(r, ok, wrong, 4); parts.push({ key, title, prompt, spec: ch.answer, answerTex: ch.id }); };
    add('root', 'Fundamental', '¿Cuál es la fundamental del acorde?', N(c.root), c.notes.filter(p => p.step !== c.root.step || p.alt !== c.root.alt).map(p => N(p)));
    add('state', 'Estado', '¿En qué estado está?', INVERSION_NAME[c.inv], INVERSION_NAME.slice(0, sev ? 4 : 3));
    if (lv >= 1) add('fig', 'Cifrado', '¿Cuál es su cifrado (bajo cifrado)?', figures(c.inv, sev), sev ? ['7', '6/5', '4/3', '4/2'] : ['5/3', '6', '6/4', '7']);
    return {
      prompt: 'Responde sobre este acorde.',
      staff: staffOf(c.clef, c.voiced, { chord: true }),
      answer: { kind: 'proof', parts, multi: true },
      answerTex: `\\begin{aligned}&${txt('Fundamental: ')}${N(c.root)} \\\\ &${txt(`Estado: ${INVERSION_NAME[c.inv]}`)}${lv >= 1 ? ` \\\\ &${txt(`Cifrado: ${figures(c.inv, sev)}`)}` : ''}\\end{aligned}`,
      hints: ['Reordena las notas por terceras para encontrar la fundamental.', `Estado según la nota del bajo: fundamental (estado fundamental), 3.ª (1.ª inversión), 5.ª (2.ª inversión)${sev ? ', 7.ª (3.ª inversión)' : ''}. Cifrados: ${sev ? '7, 6/5, 4/3 y 4/2' : '5/3 (o nada), 6 y 6/4'}.`],
      steps: [
        step(findRoot(c.notes, c.root, c.inv)),
        step(`El bajo es ${N(c.voiced[0])}, la ${['fundamental', '3.ª', '5.ª', '7.ª'][c.inv]} del acorde: **${INVERSION_NAME[c.inv]}**.`),
        step(`El cifrado indica los intervalos sobre el bajo: **${figures(c.inv, sev)}**.`),
      ],
    };
  },
});

const degree: Generator = musicGen({
  id: 'ma-degree', topic: 'chords', title: 'Acordes de la tonalidad',
  description: 'Escribir o reconocer el acorde de cada grado (I, ii, V7, vii°…) en tonalidades mayores y menores.',
  make(r, lv) {
    const minor = lv >= 2 && r.bool(0.55);
    const k = lv === 0 ? r.int(-1, 1) : lv === 1 ? r.int(-3, 3) : r.int(-5, 5);
    const tonic = keyOfFifths(k, minor).tonic;
    const sc = scale(tonic, minor ? 'harmonic' : 'major');
    const sev = lv === 3 && r.bool(0.7);
    const deg = lv === 0 ? r.pick([0, 3, 4]) : sev ? r.pick([4, 4, 6, 1, 3]) : r.int(0, 6);
    const notes = diatonicChord(sc, deg, sev);
    const kind = chordKind(notes);
    if (!kind) return null;
    const rn = roman(deg, kind);
    const keyLbl = `${N(tonic)} ${minor ? 'menor' : 'mayor'}`;
    const intro = step(`La escala de ${keyLbl}${minor ? ' (armónica: con la sensible, como se usa para los acordes)' : ''}: ${sc.map(p => N(p)).join(', ')}.`);
    if (r.bool(0.5)) {
      return {
        prompt: `En ${keyLbl}, escribe el acorde del grado **${rn}** en estado fundamental y posición cerrada, con la fundamental en la octava 4. ${OCT_NOTE}`,
        answer: notesAnswer(voice(notes, 4), 'set', true, { clef: 'treble' }),
        answerTex: notesTex(voice(notes, 4)),
        hints: [`El acorde de un grado se forma por terceras con notas de la escala: la ${deg + 1}.ª, la ${((deg + 2) % 7) + 1}.ª y la ${((deg + 4) % 7) + 1}.ª${sev ? ` (y la ${((deg + 6) % 7) + 1}.ª)` : ''}.`, 'En menor, la 7.ª de la escala se eleva (sensible) en los acordes de V y vii°.'],
        steps: [intro, step(`Sobre ${N(sc[deg])}, por terceras dentro de la escala: ${notesList(notes)}, un acorde ${CHORD_SHORT[kind]} (${rn}). Desde la octava 4: **${notesList(voice(notes, 4))}**.`, { staff: staffOf('treble', voice(notes, 4), { chord: true }) })],
      };
    }
    const wrongDeg = [0, 1, 2, 3, 4, 5, 6].filter(i => i !== deg).map(i => { const nn = diatonicChord(sc, i, sev); const kk = chordKind(nn); return kk ? roman(i, kk) : ''; }).filter(Boolean);
    const ch = choice(r, rn, [...wrongDeg, roman(deg, kind === 'M' ? 'm' : 'M')], lv === 0 ? 3 : 5);
    return {
      prompt: `En ${keyLbl}, ¿qué grado es este acorde?`,
      staff: staffOf('treble', voice(notes, 4), { chord: true, key: k }),
      answer: ch.answer,
      answerTex: txt(`${ch.id}) ${rn}`),
      hints: ['Encuentra la fundamental (la nota de abajo, si las notas están por terceras) y cuenta qué grado es en la escala.', 'Los números romanos en mayúscula son acordes mayores; en minúscula, menores; ° disminuido y + aumentado.'],
      steps: [intro, step(`El acorde es ${notesList(notes)}: ${N(sc[deg])} ${CHORD_SHORT[kind]}, sobre el grado ${deg + 1}: **${rn}**.`)],
    };
  },
});

export const chordGenerators: readonly Generator[] = [quality, build, inversion, degree];
