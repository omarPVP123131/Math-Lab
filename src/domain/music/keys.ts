// Armaduras y tonalidades: leer una armadura (mayor y relativa menor), escribir las alteraciones de una
// armadura en orden, y tonalidades relativas, homónimas, vecinas y enarmónicas (círculo de quintas).
import type { Clef, Generator } from '../types';
import { N, fifthsOf, keyOfFifths, relative, signature, transpose, type Key } from '../../core/music/theory';
import { CLEF_NAME, choice, keyPitches, musicGen, notesAnswer, notesList, notesTex, plural, step, txt, type Level } from './shared';

const RANGE_K: Record<Level, number> = { 0: 2, 1: 4, 2: 6, 3: 7 };
const accWord = (k: number) => k === 0 ? 'ninguna alteración' : plural(Math.abs(k), k > 0 ? 'sostenido' : 'bemol', k > 0 ? 'sostenidos' : 'bemoles');
const ORDER_TXT = 'Orden de los sostenidos: Fa, Do, Sol, Re, La, Mi, Si (cada uno una 5.ª arriba del anterior). Orden de los bemoles: Si, Mi, La, Re, Sol, Do, Fa (el orden inverso).';
const RULE = 'Con sostenidos, la tónica mayor está medio tono arriba del último sostenido. Con bemoles, la tónica mayor es el penúltimo bemol (con un bemol, Fa mayor). La relativa menor está una 3.ª menor abajo de la mayor.';
const keyLabel = (k: Key) => `${N(k.tonic)} ${k.minor ? 'menor' : 'mayor'}`;
const pairLabel = (k: number) => `${keyLabel(keyOfFifths(k))} / ${keyLabel(keyOfFifths(k, true))}`;
const keyTex = (k: Key) => `${N(k.tonic)}\\ ${txt(k.minor ? 'menor' : 'mayor')}`;

const read: Generator = musicGen({
  id: 'mk-read', topic: 'keys', title: 'Leer la armadura',
  description: 'Reconocer la tonalidad mayor y su relativa menor a partir de la armadura.',
  make(r, lv) {
    const k = r.int(-RANGE_K[lv], RANGE_K[lv]);
    const clef: Clef = lv <= 1 ? 'treble' : r.pick(['treble', 'bass', 'alto'] as Clef[]);
    const wrong = [k - 1, k + 1, -k, k + 2, k - 2, k + 7, k - 7].filter(x => x >= -7 && x <= 7 && x !== k).map(pairLabel);
    // Error típico: tomar el último sostenido como tónica.
    const c = choice(r, pairLabel(k), wrong, lv === 0 ? 3 : 5);
    const maj = keyOfFifths(k), min = keyOfFifths(k, true);
    return {
      prompt: `¿Qué tonalidades (la mayor y su relativa menor) tienen esta armadura${clef !== 'treble' ? ` (en ${clef === 'bass' ? 'clave de fa' : 'clave de do en tercera'})` : ''}?`,
      staff: { clefs: [clef], key: k, cols: [] },
      answer: c.answer,
      answerTex: `${txt(`${c.id}) `)}${keyTex(maj)},\\ ${keyTex(min)}`,
      hints: [ORDER_TXT, RULE],
      steps: [
        step(`La armadura tiene ${accWord(k)}${k ? `: ${notesList(signature(k))}` : ''}.`),
        step(k === 0 ? 'Sin alteraciones: Do mayor y su relativa La menor.' : k > 0 ? `El último sostenido es ${N(signature(k)[k - 1])}; medio tono arriba está ${N(maj.tonic)}: **${keyLabel(maj)}**.` : k === -1 ? `Con un solo bemol (${N('Bb')}) la tonalidad es **${N('F')} mayor**.` : `El penúltimo bemol es ${N(signature(k)[-k - 2])}: **${keyLabel(maj)}**.`),
        step(`Su relativa menor está una 3.ª menor abajo: **${keyLabel(min)}**.`),
      ],
    };
  },
});

const write: Generator = musicGen({
  id: 'mk-write', topic: 'keys', title: 'Escribir la armadura',
  description: 'Escribir en orden los sostenidos o bemoles de la armadura de una tonalidad mayor o menor.',
  make(r, lv) {
    const k = r.int(-RANGE_K[lv], RANGE_K[lv]);
    const minor = lv >= 1 && r.bool(0.5);
    const key = keyOfFifths(k, minor);
    const sig = signature(k);
    // Con octava: la línea o el espacio donde va cada alteración en la clave (Fa♯5, Do♯5… en clave de sol).
    const clef: Clef = lv <= 1 ? 'treble' : r.pick(['treble', 'bass'] as Clef[]);
    const full = keyPitches(clef, k);
    if (full.some((p, i) => p.step !== sig[i].step || p.alt !== sig[i].alt)) return null;
    return {
      prompt: `Escribe, en orden, las alteraciones de la armadura de **${keyLabel(key)}** en ${CLEF_NAME[clef]}, cada una con la octava de la línea o el espacio donde se escribe (el do central es Do4). Si no tiene, escribe «ninguna».`,
      answer: { ...notesAnswer(full, 'seq', true, { clef }), label: 'Alteraciones' },
      answerTex: notesTex(full),
      hints: [ORDER_TXT + ' En clave de sol los sostenidos van en Fa5, Do5, Sol5, Re5, La4, Mi5, Si4 y los bemoles en Si4, Mi5, La4, Re5, Sol4, Do5, Fa4; en clave de fa, los sostenidos en Fa3, Do3, Sol3, Re3, La2, Mi3, Si2 y los bemoles en Si2, Mi3, La2, Re3, Sol2, Do3, Fa3.', minor ? `Una tonalidad menor tiene la armadura de su relativa mayor, que está una 3.ª menor arriba.` : RULE],
      steps: [
        ...(minor ? [step(`La relativa mayor de ${keyLabel(key)} está una 3.ª menor arriba: ${keyLabel(relative(key))}. Tienen la misma armadura.`)] : []),
        step(`${keyLabel(minor ? relative(key) : key)} tiene ${accWord(k)} (en el círculo de quintas está a ${plural(Math.abs(k), 'quinta', 'quintas')} de Do, hacia ${k >= 0 ? 'los sostenidos' : 'los bemoles'}).`.replace('Do', N('C'))),
        step(k === 0 ? 'No lleva alteraciones.' : `En orden: ${notesList(sig)}. En ${CLEF_NAME[clef]} se escriben así: **${notesList(full)}**.`, k === 0 ? {} : { staff: { clefs: [clef], key: k, cols: [] } }),
      ],
    };
  },
});

type Rel = 'relative' | 'parallel' | 'neighbors' | 'enharmonic' | 'dominant' | 'subdominant';
const related: Generator = musicGen({
  id: 'mk-related', topic: 'keys', title: 'Tonalidades relativas, homónimas y vecinas',
  description: 'Relativa, homónima, tonalidades vecinas (de la dominante y la subdominante) y tonalidades enarmónicas.',
  make(r, lv) {
    const kinds: Rel[][] = [['relative'], ['relative', 'parallel', 'dominant'], ['relative', 'parallel', 'dominant', 'subdominant', 'enharmonic'], ['neighbors', 'enharmonic', 'parallel', 'subdominant']];
    const rel = r.pick(kinds[lv]);
    let k = r.int(-RANGE_K[lv], RANGE_K[lv]);
    if (rel === 'enharmonic') k = r.pick([-7, -6, -5, 5, 6, 7]);
    const minor = lv >= 1 && r.bool(0.5);
    const key = keyOfFifths(k, minor);
    const sameMode = (kk: number) => keyOfFifths(kk, minor);
    const label = keyLabel(key);
    const near = (kk: number) => [kk - 1, kk + 1, kk + 3, kk - 3, -kk].filter(x => x >= -7 && x <= 7);
    let q: string, ok: string, wrong: string[], expl: string;
    // Solo tonalidades reales (hasta 7 alteraciones): ni Do♭ menor ni Re♯ mayor, como respuesta ni como distractor.
    let theoretical = false;
    const kl = (kk: Key) => fifthsOf(kk) === null ? '' : keyLabel(kk);
    const okl = (kk: Key) => { if (fifthsOf(kk) === null) theoretical = true; return keyLabel(kk); };
    switch (rel) {
      case 'relative': {
        const rk = relative(key);
        q = `¿Cuál es la tonalidad relativa de ${label}?`; ok = okl(rk);
        wrong = [kl({ tonic: key.tonic, minor: !minor }), kl({ tonic: transpose(key.tonic, { num: 3, q: 'm' }, minor), minor: !minor }), kl({ tonic: transpose(key.tonic, { num: 3, q: 'M' }, !minor), minor: !minor }), kl({ tonic: transpose(key.tonic, { num: 6, q: 'M' }), minor: !minor })];
        expl = `La relativa tiene la misma armadura y el otro modo; la ${minor ? 'mayor está una 3.ª menor arriba' : 'menor está una 3.ª menor abajo'}: **${ok}**.`;
        break;
      }
      case 'parallel': {
        q = `¿Cuál es la tonalidad homónima de ${label}?`; ok = okl({ tonic: key.tonic, minor: !minor });
        wrong = [kl(relative(key)), ...near(k).map(x => kl(keyOfFifths(x, !minor)))];
        expl = `La homónima tiene la misma tónica y el otro modo: **${ok}**. Su armadura está 3 quintas ${minor ? 'hacia los sostenidos' : 'hacia los bemoles'} en el círculo de quintas.`;
        break;
      }
      case 'dominant': case 'subdominant': {
        const dk = k + (rel === 'dominant' ? 1 : -1);
        if (dk < -7 || dk > 7) return null;
        const t = sameMode(dk);
        q = `¿Cuál es la tonalidad vecina de la ${rel === 'dominant' ? 'dominante' : 'subdominante'} de ${label} (en el mismo modo)?`; ok = okl(t);
        wrong = [k - (rel === 'dominant' ? 1 : -1), k + 2, k - 2, k + 3].filter(x => x >= -7 && x <= 7).map(x => kl(sameMode(x)));
        expl = `La tonalidad de la ${rel === 'dominant' ? 'dominante' : 'subdominante'} está una 5.ª ${rel === 'dominant' ? 'arriba' : 'abajo'} y su armadura tiene una alteración ${rel === 'dominant' ? 'más hacia los sostenidos' : 'más hacia los bemoles'}: **${ok}**.`;
        break;
      }
      case 'neighbors': {
        // Las cinco vecinas: la relativa, la dominante y la subdominante con sus relativas. ¿Cuál no es vecina?
        if (k >= 7 || k <= -7) return null;
        const vec = [relative(key), sameMode(k + 1), sameMode(k - 1), relative(sameMode(k + 1)), relative(sameMode(k - 1))];
        const not = r.pick([{ tonic: key.tonic, minor: !minor }, sameMode(k + 2 <= 7 ? k + 2 : k - 2), relative(sameMode(k + 2 <= 7 ? k + 2 : k - 2))]);
        q = `¿Cuál de estas tonalidades **no** es vecina de ${label}?`; ok = okl(not);
        wrong = vec.map(keyLabel);
        expl = `Las tonalidades vecinas difieren en una alteración como máximo: la relativa (${keyLabel(vec[0])}), la dominante (${keyLabel(vec[1])}) y su relativa (${keyLabel(vec[3])}), la subdominante (${keyLabel(vec[2])}) y su relativa (${keyLabel(vec[4])}). **${ok}** no está entre ellas.`;
        break;
      }
      case 'enharmonic': {
        const ek = k > 0 ? k - 12 : k + 12;
        if (ek < -7 || ek > 7) return null;
        const e = sameMode(ek);
        q = `¿Qué tonalidad es enarmónica de ${label} (suena igual, con otra armadura)?`; ok = okl(e);
        wrong = [kl(relative(key)), kl(sameMode(ek + 1 <= 7 ? ek + 1 : ek - 1)), kl(sameMode(-k)), kl({ tonic: e.tonic, minor: !minor })];
        expl = `${label} tiene ${accWord(k)}; su enarmónica tiene ${accWord(ek)} (entre las dos suman 12): **${ok}**.`;
        break;
      }
    }
    if (theoretical) return null;
    const c = choice(r, ok, wrong.filter(w => w && (w !== label || rel === 'neighbors')), lv === 0 ? 3 : 5);
    const okKey = c.answer.options.find(o => o.id === c.id)!.label;
    return {
      prompt: q,
      answer: c.answer,
      answerTex: `${txt(`${c.id}) `)}${okKey.replace(/ (mayor|menor)$/, (_, m: string) => `\\ ${txt(m)}`).replace(/\*\*/g, '')}`,
      hints: [RULE, 'Relativa: misma armadura, otro modo. Homónima: misma tónica, otro modo. Vecinas: las que difieren en una alteración (dominante, subdominante y las relativas de las tres). Enarmónicas: suenan igual y se escriben distinto.'],
      steps: [step(`${label} tiene ${accWord(k)}${k ? ` (${notesList(signature(k))})` : ''}.`), step(expl)],
    };
  },
});

export const keyGenerators: readonly Generator[] = [read, write, related];
