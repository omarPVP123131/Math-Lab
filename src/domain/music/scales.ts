// Escalas y grados: escribir escalas mayores, menores (natural, armónica y melódica) y modales; reconocer una
// escala escrita; nombres y números de los grados (tónica, supertónica… sensible o subtónica).
import type { Generator } from '../types';
import type { Rng } from '../rng';
import { N, SCALE_NAME, degreeName, fifthsOf, intervalBetween, keyOfFifths, melodicDown, midi, scale, signature, spellable, transpose, type FullPitch, type Pitch, type ScaleKind } from '../../core/music/theory';
import { OCT_NOTE, choice, musicGen, notesAnswer, notesList, notesTex, stackDown, stackUp, staffOf, step, txt, type Level } from './shared';

type Kind = Exclude<ScaleKind, 'chromatic' | 'wholetone'>;
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const MODE_OF: Partial<Record<Kind, [number, string]>> = { dorian: [1, 'el 2.º grado'], phrygian: [2, 'el 3.er grado'], lydian: [3, 'el 4.º grado'], mixolydian: [4, 'el 5.º grado'], locrian: [6, 'el 7.º grado'] };
const PATTERN: Partial<Record<Kind, string>> = { major: 'T–T–S–T–T–T–S', natural: 'T–S–T–T–S–T–T', harmonic: 'T–S–T–T–S–T½–S (de la 6.ª a la 7.ª, un tono y medio)', melodic: 'T–S–T–T–T–T–S al subir' };

/** Tónica y tipo de escala según el nivel (las tónicas salen de tonalidades con armadura de hasta 7 alteraciones). */
function pickScale(r: Rng, lv: Level): { tonic: Pitch; kind: Kind } | null {
  if (lv === 0) return { tonic: keyOfFifths(r.int(-1, 1)).tonic, kind: 'major' };
  if (lv === 1) return r.bool(0.6) ? { tonic: keyOfFifths(r.int(-5, 5)).tonic, kind: 'major' } : { tonic: keyOfFifths(r.int(-3, 3), true).tonic, kind: 'natural' };
  if (lv === 2) return r.bool(0.25) ? { tonic: keyOfFifths(r.int(-7, 7)).tonic, kind: 'major' } : { tonic: keyOfFifths(r.int(-5, 5), true).tonic, kind: r.pick(['natural', 'harmonic', 'melodic'] as Kind[]) };
  const kind = r.pick(['harmonic', 'melodic', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian'] as Kind[]);
  const tonic = kind === 'harmonic' || kind === 'melodic' ? keyOfFifths(r.int(-6, 7), true).tonic : r.pick(['C', 'D', 'E', 'F', 'G', 'A', 'B', 'Bb', 'Eb', 'F#', 'C#', 'Ab'].map(c => ({ step: 'CDEFGAB'.indexOf(c[0]), alt: c[1] === '#' ? 1 : c[1] === 'b' ? -1 : 0 })));
  const sc = scale(tonic, kind);
  return spellable(sc) && sc.every(p => Math.abs(p.alt) <= (kind === 'harmonic' ? 2 : 1)) ? { tonic, kind } : null;
}
const at4 = (p: Pitch): FullPitch => ({ step: p.step, alt: p.alt, oct: 4 });
const scaleStaff = (notes: Pitch[], start: FullPitch, labels?: string[]) => {
  // Las notas suben desde la tónica en la 4.ª octava.
  let prev = start; const out: FullPitch[] = [start];
  for (const p of notes.slice(1)) { let q: FullPitch = { step: p.step, alt: p.alt, oct: prev.oct }; if (midi(q) <= midi(prev)) q = { ...q, oct: q.oct + 1 }; out.push(q); prev = q; }
  return staffOf('treble', out, { dur: 'w', labels });
};
/** Explicación de cómo se forma la escala. */
function howTo(tonic: Pitch, kind: Kind): string {
  const nat = scale(tonic, kind === 'major' || kind === 'lydian' || kind === 'mixolydian' ? 'major' : 'natural');
  const k = fifthsOf({ tonic, minor: kind !== 'major' && kind !== 'lydian' && kind !== 'mixolydian' });
  const sig = k === null ? '' : ` La armadura de ${N(tonic)} ${kind === 'major' || kind === 'lydian' || kind === 'mixolydian' ? 'mayor' : 'menor'} tiene ${k === 0 ? 'ninguna alteración' : `${Math.abs(k)} ${k > 0 ? (k === 1 ? 'sostenido' : 'sostenidos') : (k === -1 ? 'bemol' : 'bemoles')} (${notesList(signature(k))})`}.`;
  switch (kind) {
    case 'major': return `La escala mayor sigue el patrón ${PATTERN.major} (T = tono, S = semitono).${sig}`;
    case 'natural': return `La menor natural sigue el patrón ${PATTERN.natural}: usa la armadura de su relativa mayor.${sig}`;
    case 'harmonic': return `La menor armónica es la natural (${notesList(nat)}) con la 7.ª elevada medio tono, para que sea sensible (a un semitono de la tónica).${sig}`;
    case 'melodic': return `La menor melódica ascendente es la natural (${notesList(nat)}) con la 6.ª y la 7.ª elevadas medio tono; al bajar se toca como la natural.${sig}`;
    default: {
      const [deg, which] = MODE_OF[kind]!;
      const parent = transpose(tonic, intervalBetween(scale({ step: 0, alt: 0 }, 'major')[deg], { step: 0, alt: 0 })!);
      return `El modo ${SCALE_NAME[kind].replace(/a$/, 'o')} empieza en ${which} de una escala mayor: tiene las mismas notas que ${N(parent)} mayor, de ${N(tonic)} a ${N(tonic)}. Su nota característica: ${{ dorian: 'la 6.ª mayor (en un modo menor)', phrygian: 'la 2.ª menor', lydian: 'la 4.ª aumentada', mixolydian: 'la 7.ª menor (en un modo mayor)', locrian: 'la 5.ª disminuida' }[kind as 'dorian']}.`;
    }
  }
}
const scaleLabel = (tonic: Pitch, kind: Kind) => `${N(tonic)} ${kind in MODE_OF ? `${SCALE_NAME[kind]} (modo)` : SCALE_NAME[kind]}`;

const build: Generator = musicGen({
  id: 'me-build', topic: 'scales', title: 'Escribir escalas',
  description: 'Escribir escalas mayores, menores natural, armónica y melódica (ascendente y descendente) y modos.',
  make(r, lv) {
    const s = pickScale(r, lv);
    if (!s) return null;
    const down = s.kind === 'melodic' && lv === 3 && r.bool(0.5);
    const notes = down ? melodicDown(s.tonic) : scale(s.tonic, s.kind);
    if (!spellable(notes)) return null;
    // Con octava: la ascendente empieza en la tónica de la 4.ª octava; la descendente, en la de la 5.ª.
    const full = down ? stackDown(notes, 5) : stackUp(notes, 4);
    return {
      prompt: `Escribe la escala de **${scaleLabel(s.tonic, s.kind)}**${down ? `, descendente, desde ${N(full[0])} hasta ${N(full[full.length - 1])} (8 notas)` : `, ascendente, desde ${N(full[0])} hasta la séptima nota`}. Usa sostenidos y bemoles; no armadura. ${OCT_NOTE}`,
      answer: { ...notesAnswer(full, 'seq', true, { clef: 'treble' }), ...(down ? {} : { scale: true }) },
      answerTex: notesTex(full),
      hints: [howTo(s.tonic, s.kind), 'Cada nota de la escala lleva un nombre distinto (no se repite ninguna letra): Do, Re, Mi… con las alteraciones que hagan falta.'],
      steps: [
        step(howTo(s.tonic, s.kind)),
        ...(down ? [step('Al bajar, la menor melódica deja la 6.ª y la 7.ª como en la natural (sin elevarlas).')] : []),
        step(`La escala: **${notesList(full)}**.`, { staff: staffOf('treble', full, { dur: 'w', labels: full.map((_, i) => down ? '' : ROMAN[i]) }) }),
      ],
    };
  },
});

const identify: Generator = musicGen({
  id: 'me-identify', topic: 'scales', title: 'Reconocer escalas',
  description: 'Decir qué escala (tónica y tipo) está escrita en el pentagrama.',
  make(r, lv) {
    const s = pickScale(r, lv);
    if (!s) return null;
    const notes = scale(s.tonic, s.kind);
    if (!spellable(notes)) return null;
    const kinds: Kind[] = lv <= 1 ? ['major', 'natural'] : lv === 2 ? ['major', 'natural', 'harmonic', 'melodic'] : ['major', 'natural', 'harmonic', 'melodic', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian'];
    const wrong = kinds.filter(k => k !== s.kind).map(k => scaleLabel(s.tonic, k));
    // Distractor: la escala que empieza en otra nota con las mismas alteraciones (relativa).
    if (s.kind === 'natural') wrong.push(scaleLabel(transpose(s.tonic, { num: 3, q: 'm' }), 'major'));
    if (s.kind === 'major') wrong.push(scaleLabel(transpose(s.tonic, { num: 3, q: 'm' }, true), 'natural'));
    const c = choice(r, scaleLabel(s.tonic, s.kind), wrong, lv === 0 ? 3 : 5);
    return {
      prompt: '¿Qué escala está escrita? (La primera nota es la tónica.)',
      staff: scaleStaff(notes, at4(notes[0])),
      answer: c.answer,
      answerTex: txt(`${c.id}) `) + scaleLabel(s.tonic, s.kind).replace(/ (.*)$/, (_, rest: string) => `\\ ${txt(rest)}`),
      hints: ['Mira la 3.ª nota: si está a una 3.ª mayor de la tónica, la escala es mayor (o lidia o mixolidia); si es menor, es menor (o dórica, frigia o locria).', 'En las menores, mira la 6.ª y la 7.ª: natural (las dos menores), armónica (7.ª mayor) o melódica (6.ª y 7.ª mayores).'],
      steps: [
        step(`Desde la tónica ${N(s.tonic)}: 3.ª ${intervalBetween(s.tonic, notes[2])!.q === 'M' ? 'mayor' : 'menor'}, 6.ª ${intervalBetween(s.tonic, notes[5])!.q === 'M' ? 'mayor' : 'menor'} y 7.ª ${intervalBetween(s.tonic, notes[6])!.q === 'M' ? 'mayor' : 'menor'}.`),
        step(`${howTo(s.tonic, s.kind)} Es **${scaleLabel(s.tonic, s.kind)}**.`),
      ],
    };
  },
});

const DEG_SHORT = (i: number, leading: boolean) => `${ROMAN[i]} (${degreeName(i, leading)})`;

const degrees: Generator = musicGen({
  id: 'me-degree', topic: 'scales', title: 'Grados de la escala',
  description: 'Nombres de los grados (tónica, dominante, sensible…) y la nota de cada grado en una tonalidad.',
  make(r, lv) {
    const minor = lv >= 2 && r.bool(0.6);
    const k = lv === 0 ? r.int(-1, 1) : lv === 1 ? r.int(-4, 4) : r.int(-6, 6);
    const tonic = keyOfFifths(k, minor).tonic;
    const kind: Kind = minor ? (lv === 3 && r.bool(0.4) ? 'natural' : 'harmonic') : 'major';
    const sc = scale(tonic, kind);
    const deg = lv === 0 ? r.pick([0, 3, 4]) : r.int(lv === 1 ? 1 : 0, 6);
    const leading = intervalBetween(sc[6], tonic)?.num === 2 && intervalBetween(sc[6], tonic)?.q === 'm';
    const keyLbl = `${N(tonic)} ${minor ? `menor${kind === 'natural' ? ' (natural)' : ' (armónica)'}` : 'mayor'}`;
    const steps = [step(`La escala de ${keyLbl}: ${sc.map((p, i) => `${ROMAN[i]} ${N(p)}`).join(', ')}.`), step(`Los grados se llaman: I tónica, II supertónica, III mediante, IV subdominante, V dominante, VI superdominante y VII sensible (si está a medio tono de la tónica) o subtónica (si está a un tono).`)];
    if (r.bool(0.5)) {
      const up = stackUp(sc, 4);
      return {
        prompt: `En ${keyLbl}, con la escala ascendente que empieza en ${N(up[0])}, ¿qué nota es la **${degreeName(deg, leading)}** (grado ${ROMAN[deg]})? ${OCT_NOTE}`,
        answer: notesAnswer([up[deg]], 'seq', true, { clef: 'treble' }),
        answerTex: notesTex([up[deg]]),
        hints: [`Escribe la escala de ${keyLbl} desde ${N(up[0])} y cuenta los grados desde la tónica (I); la octava sube al pasar por Do.`, steps[1].text],
        steps: [...steps, step(`La ${degreeName(deg, leading)} es **${N(up[deg])}**.`, { staff: staffOf('treble', up, { dur: 'w', labels: up.map((_, i) => ROMAN[i]) }) })],
      };
    }
    const wrong = [0, 1, 2, 3, 4, 5, 6].filter(i => i !== deg).map(i => DEG_SHORT(i, leading));
    if (deg === 6) wrong.push(DEG_SHORT(6, !leading));
    const c = choice(r, DEG_SHORT(deg, leading), wrong, lv === 0 ? 3 : 5);
    return {
      prompt: `En ${keyLbl}, ¿qué grado es ${N(sc[deg])}?`,
      answer: c.answer,
      answerTex: txt(`${c.id}) ${DEG_SHORT(deg, leading)}`),
      hints: [`Escribe la escala de ${keyLbl} y busca ${N(sc[deg])}.`, steps[1].text],
      steps: [...steps, step(`${N(sc[deg])} es el grado ${ROMAN[deg]}: la **${degreeName(deg, leading)}**.${deg === 6 ? ` ${leading ? 'Está a medio tono de la tónica: es sensible.' : 'Está a un tono de la tónica: es subtónica (en la menor natural no hay sensible).'}` : ''}`)],
    };
  },
});

export const scaleGenerators: readonly Generator[] = [build, identify, degrees];
