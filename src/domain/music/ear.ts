// Entrenamiento auditivo: reconocer de oído intervalos (melódicos y armónicos), acordes y escalas. El audio
// se sintetiza en el navegador; la solución muestra lo que sonó en el pentagrama.
import type { AudioSpec, Generator } from '../types';
import { CHORD_SHORT, N, SCALE_NAME, chord, midi, pcode, scale, transpose, type ChordKind, type FullPitch, type Interval, type Quality, type ScaleKind } from '../../core/music/theory';
import { audioOf, choice, musicGen, notesList, staffOf, step, txt } from './shared';
import { voice } from './chords';

const BY_SEMI = ['unísono', '2.ª menor', '2.ª mayor', '3.ª menor', '3.ª mayor', '4.ª justa', 'tritono (4.ª aumentada o 5.ª disminuida)', '5.ª justa', '6.ª menor', '6.ª mayor', '7.ª menor', '7.ª mayor', 'octava', '9.ª menor', '9.ª mayor', '10.ª menor', '10.ª mayor'];
const SPELL: Record<number, Interval> = { 1: iv('2m'), 2: iv('2M'), 3: iv('3m'), 4: iv('3M'), 5: iv('4J'), 6: iv('4A'), 7: iv('5J'), 8: iv('6m'), 9: iv('6M'), 10: iv('7m'), 11: iv('7M'), 12: iv('8J'), 13: iv('9m'), 14: iv('9M'), 15: iv('10m'), 16: iv('10M') };
function iv(s: string): Interval { return { num: Number(s.slice(0, -1)), q: s.slice(-1) as Quality }; }
const CHARACTER: Record<number, string> = {
  1: 'muy tensa y cerrada (la del tiburón)', 2: 'un paso de escala, abierto', 3: 'sonido menor, algo melancólico', 4: 'sonido mayor, luminoso', 5: 'firme, como un llamado', 6: 'muy inestable, «pide» resolver',
  7: 'hueca y estable', 8: 'dulce pero tensa', 9: 'amplia y cálida', 10: 'tensa, como la de un acorde de dominante', 11: 'muy tensa, casi una octava', 12: 'la misma nota más aguda',
  13: 'una 2.ª menor más una octava: muy disonante', 14: 'una 2.ª mayor más una octava', 15: 'una 3.ª menor más una octava', 16: 'una 3.ª mayor más una octava',
};
const LOW: FullPitch[] = ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'Bb3', 'C4', 'D4', 'Eb4', 'E4', 'F4', 'G4'].map(c => ({ step: 'CDEFGAB'.indexOf(c[0]), alt: c[1] === 'b' ? -1 : 0, oct: Number(c.slice(-1)) }));
const clefOf = (ps: FullPitch[]) => ps.reduce((s, p) => s + midi(p), 0) / ps.length < 60 ? 'bass' as const : 'treble' as const;

const interval: Generator = musicGen({
  id: 'mo-int', topic: 'ear', title: 'Intervalos al oído',
  description: 'Reconocer de oído intervalos melódicos (ascendentes y descendentes) y armónicos.',
  make(r, lv) {
    const pools = [[2, 4, 7, 12], [1, 2, 3, 4, 5, 7, 9, 12], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]];
    const s = r.pick(pools[lv]);
    const a = r.pick(LOW);
    const b = transpose(a, SPELL[s]) as FullPitch;
    const mode = lv === 0 ? 'up' : lv === 1 ? r.pick(['up', 'harm'] as const) : r.pick(['up', 'down', 'harm'] as const);
    const notes = mode === 'down' ? [b, a] : [a, b];
    const audio: AudioSpec = audioOf(notes, mode === 'harm', mode === 'harm' ? 'Intervalo armónico' : `Intervalo melódico ${mode === 'down' ? 'descendente' : 'ascendente'}`);
    const pool = pools[lv].filter(x => x !== s);
    const near = [...pool].sort((x, y) => Math.abs(x - s) - Math.abs(y - s));
    const c = choice(r, BY_SEMI[s], near.slice(0, lv === 0 ? 2 : 4).map(x => BY_SEMI[x]), lv === 0 ? 3 : 5);
    return {
      prompt: `Escucha el intervalo ${mode === 'harm' ? 'armónico (las dos notas a la vez)' : `melódico ${mode === 'down' ? 'descendente' : 'ascendente'}`} y di cuál es. Puedes escucharlo las veces que quieras.`,
      audio,
      answer: c.answer,
      answerTex: txt(`${c.id}) ${BY_SEMI[s]}`),
      hints: [`Canta mentalmente la escala desde la nota ${mode === 'down' ? 'aguda hacia abajo' : 'grave hacia arriba'} hasta alcanzar la otra: el número de notas es el número del intervalo.`, 'Las 3.ª y 6.ª mayores suenan luminosas; las menores, más oscuras. Las 4.ª, 5.ª y 8.ª justas suenan huecas y estables; el tritono, muy inestable.'],
      steps: [
        step(`Sonaron ${notesList(notes)}: ${s} ${s === 1 ? 'semitono' : 'semitonos'}.`, { staff: staffOf(clefOf(notes), notes, { chord: mode === 'harm', labels: mode === 'harm' ? [] : notes.map(p => N(p)) }), audio }),
        step(`Es una **${BY_SEMI[s]}**: ${CHARACTER[s]}.`),
      ],
    };
  },
});

const chordEar: Generator = musicGen({
  id: 'mo-chord', topic: 'ear', title: 'Acordes al oído',
  description: 'Reconocer de oído acordes mayores, menores, aumentados, disminuidos y de séptima.',
  make(r, lv) {
    const pools: ChordKind[][] = [['M', 'm'], ['M', 'm', 'aug', 'dim'], ['M', 'm', 'aug', 'dim', 'V7'], ['M', 'm', 'aug', 'dim', 'V7', 'M7', 'm7', 'hdim7', 'dim7']];
    const kind = r.pick(pools[lv]);
    const root = r.pick(LOW.slice(3, 11));
    const notes = chord(root, kind);
    const inv = lv >= 2 && notes.length === 3 && r.bool(0.35) ? r.int(1, 2) : 0;
    const voiced = voice([...notes.slice(inv), ...notes.slice(0, inv)], root.oct);
    const arp = lv <= 1 || r.bool(0.5);
    const ps = voiced.map(p => pcode(p));
    const audio: AudioSpec = { events: [...(arp ? ps.map((p, i) => ({ p: [p], t: i * 0.7, d: 0.7 })) : []), { p: ps, t: arp ? ps.length * 0.7 + 0.3 : 0, d: 2.6 }], bpm: 80, label: arp ? 'Arpegio y acorde' : 'Acorde' };
    const STRUCT: Record<string, string> = { M: '3.ª mayor abajo y 3.ª menor arriba: brillante y estable', m: '3.ª menor abajo y 3.ª mayor arriba: oscuro pero estable', aug: 'dos 3.ª mayores: suspendido, como un sueño', dim: 'dos 3.ª menores: tenso y cerrado', V7: 'mayor con 7.ª menor: tenso, pide resolver', M7: 'mayor con 7.ª mayor: suave, de jazz', m7: 'menor con 7.ª menor: suave y oscuro', hdim7: 'disminuido con 7.ª menor', dim7: 'tres 3.ª menores: muy tenso y simétrico' };
    const c = choice(r, CHORD_SHORT[kind], pools[lv].filter(k => k !== kind).map(k => CHORD_SHORT[k]), lv === 0 ? 2 : 5);
    return {
      prompt: `Escucha el acorde${arp ? ' (primero arpegiado y después las notas juntas)' : ''} y di de qué tipo es.`,
      audio,
      answer: c.answer,
      answerTex: txt(`${c.id}) ${CHORD_SHORT[kind]}`),
      hints: ['Mayor: brillante; menor: oscuro; aumentado: suspendido, sin reposo; disminuido: tenso y cerrado.', ...(lv >= 2 ? ['Un acorde de cuatro notas con una 7.ª menor sobre un acorde mayor es el de séptima de dominante: suena tenso y pide resolver.'] : [])],
      steps: [
        step(`Sonó ${notesList(voiced)}${inv ? ` (en ${inv === 1 ? 'primera' : 'segunda'} inversión)` : ''}.`, { staff: staffOf(clefOf(voiced), voiced, { chord: true }), audio }),
        step(`Es un acorde **${CHORD_SHORT[kind]}** de ${N({ step: root.step, alt: root.alt })}: ${STRUCT[kind]}.`),
      ],
    };
  },
});

const scaleEar: Generator = musicGen({
  id: 'mo-scale', topic: 'ear', title: 'Escalas al oído',
  description: 'Reconocer de oído escalas mayores, menores (natural, armónica, melódica) y modos.',
  make(r, lv) {
    const pools: Exclude<ScaleKind, 'chromatic' | 'wholetone'>[][] = [['major', 'natural'], ['major', 'natural', 'harmonic'], ['major', 'natural', 'harmonic', 'melodic'], ['major', 'natural', 'harmonic', 'melodic', 'dorian', 'mixolydian', 'lydian', 'phrygian']];
    const kind = r.pick(pools[lv]);
    const tonic = r.pick(LOW.slice(5, 12));
    const notes = [...scale(tonic, kind), transpose(tonic, iv('8J'))] as FullPitch[];
    const audio = audioOf(notes, false, 'Escala ascendente', 0.55);
    const c = choice(r, SCALE_NAME[kind], pools[lv].filter(k => k !== kind).map(k => SCALE_NAME[k]), lv === 0 ? 2 : 5);
    const CH: Record<string, string> = { major: 'la 3.ª, la 6.ª y la 7.ª son mayores: suena luminosa', natural: 'la 3.ª, la 6.ª y la 7.ª son menores', harmonic: 'menor con la 7.ª mayor: el salto de un tono y medio entre la 6.ª y la 7.ª le da un color «árabe»', melodic: 'empieza menor (3.ª menor) y termina como mayor (6.ª y 7.ª mayores)', dorian: 'menor con la 6.ª mayor', mixolydian: 'mayor con la 7.ª menor', lydian: 'mayor con la 4.ª aumentada', phrygian: 'menor con la 2.ª menor, de color español' };
    return {
      prompt: 'Escucha la escala ascendente y di de qué tipo es.',
      audio,
      answer: c.answer,
      answerTex: txt(`${c.id}) ${SCALE_NAME[kind]}`),
      hints: ['Fíjate primero en la 3.ª nota: ¿suena mayor o menor?', 'Después, en las notas de arriba: ¿la 7.ª está a medio tono de la tónica final (sensible)? ¿Hay un salto grande entre la 6.ª y la 7.ª?'],
      steps: [
        step(`Sonó la escala ${notesList(notes)}.`, { staff: staffOf(clefOf(notes), notes), audio }),
        step(`Es la escala **${SCALE_NAME[kind]}**: ${CH[kind]}.`),
      ],
    };
  },
});

export const earGenerators: readonly Generator[] = [interval, chordEar, scaleEar];
