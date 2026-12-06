// Armonía cromática y modulación: dominantes secundarias (V/x, V7/x, vii°7/x), sexta napolitana, sextas
// aumentadas (italiana, francesa y alemana) y modulación a tonalidades vecinas (por la alteración nueva, por
// acorde pivote) y enarmónica por el acorde de séptima disminuida.
import type { Generator, StaffSpec } from '../types';
import { CHORD_SHORT, N, chord, chordKind, keyOfFifths, keyName, midi, pcode, transpose, type ChordKind, type FullPitch, type Interval, type Key, type Pitch } from '../../core/music/theory';
import { degreeChord, hchord, keyScale, romanFig, samePc, voiceProgression, type HChord } from '../../core/music/harmony';
import { OCT_NOTE, choice, mixTex, musicGen, notesAnswer, notesList, notesTex, staffOf, step, txt, type Level } from './shared';
import { voice } from './chords';
import { KEY_MAX, keyLbl, satbAudio, satbStaff } from './harmony';

const I = (s: string): Interval => ({ num: Number(s.slice(0, -1)), q: s.slice(-1) as Interval['q'] });
const spell = (ps: Pitch[]) => ps.every(p => Math.abs(p.alt) <= 2);
const chordName = (ps: Pitch[]) => { const k = chordKind(ps); return k ? `${N(ps[0])} ${CHORD_SHORT[k]}` : notesList(ps); };

/** Acorde cerrado en el pentagrama de sol (bajo en el de fa si `bass`). */
function closedStaff(ps: Pitch[], k: number, bass?: Pitch, labels?: string[]): StaffSpec {
  const up = voice(ps, 4);
  const n = up.map(p => ({ p: pcode(p) }));
  const b = bass ? (() => { let q: FullPitch = { step: bass.step, alt: bass.alt, oct: 3 }; if (midi(q) > 57) q = { ...q, oct: 2 }; return [{ p: pcode(q), s: 1 }]; })() : [];
  return { clefs: bass ? ['treble', 'bass'] : ['treble'], ...(k ? { key: k } : {}), cols: [{ n: [...n, ...b], dur: 'w', ...(labels?.[0] ? { label: labels[0] } : {}) }] };
}

// ── Dominantes secundarias ───────────────────────────────────────────────────

type SecKind = 'V' | 'V7' | 'vii°7' | 'viiø7' | 'vii°';
const SEC_CHORD: Record<SecKind, ChordKind> = { V: 'M', V7: 'V7', 'vii°7': 'dim7', 'viiø7': 'hdim7', 'vii°': 'dim' };
const SEC_POOL: Record<Level, SecKind[]> = { 0: ['V', 'V7'], 1: ['V', 'V7'], 2: ['V', 'V7', 'vii°7'], 3: ['V', 'V7', 'vii°7', 'viiø7', 'vii°'] };
/** Grados que pueden tonicizarse: solo acordes mayores o menores (en menor, III, iv, V y VI; el vii° es disminuido). */
const targetsOf = (key: Key, lv: Level) => key.minor ? [2, 3, 4, 5] : lv === 0 ? [4] : lv === 1 ? [1, 3, 4, 5] : [1, 2, 3, 4, 5];

function secondary(key: Key, kind: SecKind, t: number) {
  const target = degreeChord(key, t);
  const tk = chordKind(target)!;
  const root = kind.startsWith('V') ? transpose(target[0], I('5J')) : transpose(target[0], I('2m'), true);
  const notes = chord(root, SEC_CHORD[kind]);
  return { notes, target, tk, label: `${kind}/${romanFig(t, tk, 0)}`, tRoman: romanFig(t, tk, 0) };
}

const sec: Generator = musicGen({
  id: 'mh-sec', topic: 'chromatic', title: 'Dominantes secundarias',
  description: 'Escribir, reconocer y resolver dominantes secundarias: V/x, V7/x y, en Intermedio y Difícil, vii°7/x y viiø7/x.',
  make(r, lv) {
    const minor = lv >= 2 && r.bool(0.35);
    const k = lv === 0 ? r.int(-1, 1) : r.int(-KEY_MAX[lv], KEY_MAX[lv]);
    const key = keyOfFifths(k, minor);
    let kind = r.pick(SEC_POOL[lv]);
    const t = r.pick(targetsOf(key, lv));
    const tq = chordKind(degreeChord(key, t));
    if (kind === 'viiø7' && tq !== 'M') kind = 'vii°7';
    const s = secondary(key, kind, t);
    if (!spell(s.notes)) return null;
    const mode = lv === 0 ? r.pick(['build', 'id'] as const) : r.pick(['build', 'id', 'res'] as const);
    const how = kind.startsWith('V')
      ? `La dominante de ${s.tRoman} (${chordName(s.target)}) se construye una 5.ª justa arriba de ${N(s.target[0])}: sobre ${N(s.notes[0])}, un acorde ${CHORD_SHORT[SEC_CHORD[kind]]}.`
      : `El ${kind} de ${s.tRoman} (${chordName(s.target)}) se construye sobre su sensible, medio tono debajo de la fundamental: ${N(s.notes[0])}, un acorde ${CHORD_SHORT[SEC_CHORD[kind]]}.`;
    const sc = keyScale(key);
    const foreign = s.notes.filter(p => !sc.some(q => samePc(p, q)));
    const alt = foreign.length ? ` Las notas ajenas a ${keyLbl(key)} (${notesList(foreign)}) delatan la tonicización: ${foreign.some(p => samePc(p, transpose(s.target[0], I('2m'), true))) ? `${N(transpose(s.target[0], I('2m'), true))} es la sensible de ${N(s.target[0])}` : 'son alteraciones cromáticas'}.` : '';
    // Sin notas ajenas a la tonalidad (p. ej. V/IV = I en mayor) el acorde no se distingue de uno diatónico.
    if (!foreign.length) return null;
    const hints = ['V/x es el acorde que funciona como dominante del grado x: se construye en la tonalidad de ese grado, como si fuera su tónica.', 'La fundamental de V/x está una 5.ª justa arriba de la de x; la de vii°7/x, medio tono abajo (su sensible).'];
    if (mode === 'build') {
      return {
        prompt: `En ${keyLbl(key)}, escribe las notas del **${s.label}** en estado fundamental y posición cerrada, con la fundamental en la octava 4. ${OCT_NOTE}`,
        answer: notesAnswer(voice(s.notes, 4), 'set', true, { clef: 'treble', key: k }),
        answerTex: notesTex(voice(s.notes, 4)),
        hints,
        steps: [step(`El grado ${s.tRoman} de ${keyLbl(key)} es ${chordName(s.target)}.`), step(how, { staff: closedStaff(s.notes, k, undefined, [s.label]) }), step(`Notas: **${notesList(voice(s.notes, 4))}**.${alt}`)],
      };
    }
    if (mode === 'res') {
      const wrong = targetsOf(key, 3).filter(x => x !== t).map(x => { const tt = degreeChord(key, x); return `${chordName(tt)} (${romanFig(x, chordKind(tt)!, 0)})`; });
      const ok = `${chordName(s.target)} (${s.tRoman})`;
      const ch = choice(r, ok, wrong, lv <= 1 ? 4 : 5);
      return {
        prompt: `En ${keyLbl(key)} suena ${chordName(s.notes)} (${notesList(s.notes)}). Como dominante secundaria, ¿a qué acorde resuelve normalmente?`,
        staff: closedStaff(s.notes, k),
        answer: ch.answer, answerTex: mixTex(`${ch.id}) ${ok}`),
        hints,
        steps: [step(kind.startsWith('V') ? `La fundamental de ${chordName(s.notes)}, ${N(s.notes[0])}, está una 5.ª justa arriba de ${N(s.target[0])}: es su dominante (un acorde ${CHORD_SHORT[SEC_CHORD[kind]]}).` : how), step(`Es el **${s.label}**: resuelve en ${s.tRoman}, **${chordName(s.target)}**, como una dominante en su tónica.${alt}`, { staff: closedStaff(s.target, k) })],
      };
    }
    // Reconocer: el acorde en el pentagrama con la armadura.
    const others = targetsOf(key, 3).filter(x => x !== t).map(x => `${kind}/${romanFig(x, chordKind(degreeChord(key, x))!, 0)}`);
    const otherKinds = SEC_POOL[3].filter(x => x !== kind).map(x => `${x}/${s.tRoman}`);
    const ch = choice(r, s.label, [...others.slice(0, 3), ...otherKinds.slice(0, 2)], lv === 0 ? 3 : 5);
    return {
      prompt: `En ${keyLbl(key)}, ¿qué dominante secundaria es este acorde?`,
      staff: closedStaff(s.notes, k),
      answer: ch.answer, answerTex: txt(`${ch.id}) ${s.label}`),
      hints,
      steps: [step(`Las notas son ${notesList(s.notes)}: ${chordName(s.notes)}.${alt}`), step(how), step(`Es el **${s.label}**.`, { staff: closedStaff(s.notes, k, undefined, [s.label]) })],
    };
  },
});

// ── Napolitana y sextas aumentadas ───────────────────────────────────────────

type Chrom = 'N6' | 'It' | 'Fr' | 'Ger';
const CHROM_NAME: Record<Chrom, string> = { N6: 'sexta napolitana (N6)', It: 'sexta aumentada italiana (It+6)', Fr: 'sexta aumentada francesa (Fr+6)', Ger: 'sexta aumentada alemana (Al+6)' };
const CHROM_POOL: Record<Level, Chrom[]> = { 0: ['N6'], 1: ['N6', 'It'], 2: ['N6', 'It', 'Fr', 'Ger'], 3: ['N6', 'It', 'Fr', 'Ger'] };
/** Notas (bajo primero) del acorde cromático en la tonalidad. */
function chromNotes(key: Key, c: Chrom): Pitch[] {
  const t = key.tonic, b6 = transpose(t, I('6m')), s4 = transpose(t, I('4A'));
  switch (c) {
    case 'N6': { const r = transpose(t, I('2m')); return [transpose(t, I('4J')), transpose(r, I('5J')), r]; }   // 1.ª inversión: bajo en el 4.º grado
    case 'It': return [b6, t, s4];
    case 'Fr': return [b6, t, transpose(t, I('2M')), s4];
    case 'Ger': return [b6, t, transpose(t, I('3m')), s4];
  }
}
const CHROM_HOW: Record<Chrom, string> = {
  N6: 'acorde mayor sobre el 2.º grado rebajado (♭II), casi siempre en primera inversión, con el 4.º grado en el bajo; función de subdominante, va a V (a menudo pasando por el I6/4 cadencial)',
  It: '6.º grado rebajado en el bajo, tónica y 4.º grado elevado: la sexta aumentada entre el bajo y el 4.º elevado se abre a la octava de la dominante',
  Fr: 'como la italiana, con el 2.º grado añadido (que forma una 3.ª mayor y un tritono con las otras notas)',
  Ger: 'como la italiana, con el 3.er grado menor (♭3) añadido; suena igual que una séptima de dominante, pero se escribe y resuelve distinto',
};

const chrom: Generator = musicGen({
  id: 'mh-chrom', topic: 'chromatic', title: 'Napolitana y sextas aumentadas',
  description: 'Escribir y reconocer la sexta napolitana y las sextas aumentadas italiana, francesa y alemana, y su resolución.',
  make(r, lv) {
    const c = r.pick(CHROM_POOL[lv]);
    const minor = lv === 0 ? true : r.bool(0.6);
    const k = lv === 0 ? r.int(-1, 1) : r.int(-KEY_MAX[lv], KEY_MAX[lv]);
    const key = keyOfFifths(k, minor);
    const ns = chromNotes(key, c);
    if (!spell(ns)) return null;
    const res = c === 'N6' ? 'V (o el I6/4 cadencial y luego V)' : c === 'Ger' ? 'I6/4 cadencial y luego V (directo a V daría quintas paralelas)' : 'V: el bajo baja medio tono y el 4.º elevado sube medio tono, ambos a la dominante';
    const how = `${CHROM_NAME[c][0].toUpperCase() + CHROM_NAME[c].slice(1)}: ${CHROM_HOW[c]}.`;
    const lbl = (x: Chrom) => CHROM_NAME[x];
    const hints = ['Busca las notas ajenas a la tonalidad: el 2.º grado rebajado indica la napolitana; el 6.º rebajado en el bajo junto con el 4.º elevado, una sexta aumentada.', 'Italiana: 3 notas (♭6, 1, ♯4); francesa: añade el 2.º grado; alemana: añade el ♭3.'];
    if (r.bool(0.5) || lv === 0 && r.bool(0.3)) {
      const upper = ns.slice(1), bass = ns[0];
      const distract = [...CHROM_POOL[3].filter(x => x !== c).map(lbl), 'séptima de dominante (V7)', 'subdominante en primera inversión (iv6 o IV6)'];
      const ch = choice(r, lbl(c), distract, lv === 0 ? 3 : 5);
      return {
        prompt: `En ${keyLbl(key)}, ¿qué acorde cromático es este?`,
        staff: closedStaff(upper, k, bass),
        answer: ch.answer, answerTex: txt(`${ch.id}) ${lbl(c)}`),
        hints,
        steps: [
          step(`Bajo ${N(bass)} y arriba ${notesList(upper)}. En ${keyLbl(key)}, ${c === 'N6' ? `${N(ns[2])} es el 2.º grado rebajado` : `${N(bass)} es el 6.º grado rebajado y ${N(ns[ns.length - 1])} el 4.º elevado`}.`),
          step(how, { staff: closedStaff(upper, k, bass, [c === 'N6' ? 'N6' : `${c === 'Ger' ? 'Al' : c}+6`]) }),
          step(`Resuelve normalmente a ${res}.`),
        ],
      };
    }
    return {
      prompt: `En ${keyLbl(key)}, escribe las notas de la **${lbl(c)}**${c === 'N6' ? ' (en primera inversión, como se usa)' : ''} en posición cerrada desde el bajo (cada nota, la más cercana por encima de la anterior), con el bajo en la octava 4. ${OCT_NOTE}`,
      answer: notesAnswer(voice(ns, 4), 'set', true, { clef: 'treble', key: k }),
      answerTex: notesTex(voice(ns, 4)),
      hints,
      steps: [
        step(how),
        step(c === 'N6' ? `El 2.º grado de ${keyLbl(key)} rebajado es ${N(ns[2])}; su acorde mayor: ${notesList([ns[2], ns[0], ns[1]])}, con ${N(ns[0])} en el bajo.` : `6.º grado rebajado ${N(ns[0])}, tónica ${N(ns[1])}${c === 'Fr' ? `, 2.º grado ${N(ns[2])}` : c === 'Ger' ? `, 3.er grado menor ${N(ns[2])}` : ''} y 4.º elevado ${N(ns[ns.length - 1])}.`, { staff: closedStaff(ns.slice(1), k, ns[0]) }),
        step(`En posición cerrada desde el bajo en la octava 4: **${notesList(voice(ns, 4))}**. Resuelve a ${res}.`, { staff: staffOf('treble', voice(ns, 4), { chord: true, ...(k ? { key: k } : {}) }) }),
      ],
    };
  },
});

// ── Modulación ───────────────────────────────────────────────────────────────

/** Tonalidades vecinas (misma armadura ±1 y sus relativas). */
function neighbors(key: Key): { key: Key; rel: string }[] {
  const t = key.tonic;
  const M = (p: Pitch) => ({ tonic: p, minor: false }), m = (p: Pitch) => ({ tonic: p, minor: true });
  if (!key.minor) return [
    { key: M(transpose(t, I('5J'))), rel: 'la dominante' }, { key: M(transpose(t, I('4J'))), rel: 'la subdominante' }, { key: m(transpose(t, I('6M'))), rel: 'la relativa menor' },
    { key: m(transpose(t, I('2M'))), rel: 'la relativa de la subdominante' }, { key: m(transpose(t, I('3M'))), rel: 'la relativa de la dominante' },
  ];
  return [
    { key: m(transpose(t, I('5J'))), rel: 'la dominante (menor)' }, { key: m(transpose(t, I('4J'))), rel: 'la subdominante' }, { key: M(transpose(t, I('3m'))), rel: 'la relativa mayor' },
    { key: M(transpose(t, I('6m'))), rel: 'la relativa de la subdominante' }, { key: M(transpose(t, I('7m'))), rel: 'la relativa de la dominante' },
  ];
}
/** Acordes (tríadas) comunes a dos tonalidades, con su grado en cada una. */
function commonChords(a: Key, b: Key): { notes: Pitch[]; da: number; db: number }[] {
  const out: { notes: Pitch[]; da: number; db: number }[] = [];
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
    const x = degreeChord(a, i), y = degreeChord(b, j);
    if (x.every((p, q) => samePc(p, y[q])) && chordKind(x) && chordKind(x) !== 'dim' && chordKind(x) !== 'aug') out.push({ notes: x, da: i, db: j });
  }
  return out;
}
const rom = (key: Key, d: number) => romanFig(d, chordKind(degreeChord(key, d))!, 0);

const modulation: Generator = musicGen({
  id: 'mh-mod', topic: 'chromatic', title: 'Modulación',
  description: 'Reconocer a qué tonalidad vecina modula un fragmento, encontrar el acorde pivote y reinterpretar el acorde de séptima disminuida.',
  make(r, lv) {
    const minor = lv >= 2 && r.bool(0.35);
    const k = r.int(-KEY_MAX[lv] + (lv === 0 ? 0 : 1), KEY_MAX[lv] - (lv === 0 ? 0 : 1));
    const key = keyOfFifths(k, minor);
    const mode = lv <= 1 ? 'frag' : lv === 2 ? r.pick(['frag', 'pivot'] as const) : r.pick(['frag', 'pivot', 'dim7'] as const);
    const nbs = neighbors(key).slice(0, lv === 0 ? 3 : 5);
    if (mode === 'dim7') {
      // vii°7 de una menor; una de sus notas se reescribe enarmónicamente y pasa a ser la sensible de otra tonalidad.
      const lt = transpose(key.tonic, I('7M'));
      const d7 = chord(lt, 'dim7');
      if (!spell(d7)) return null;
      const m = r.int(1, 3);
      const q = d7[m];
      const q2: Pitch = q.alt <= 0 ? { step: (q.step + 6) % 7, alt: 0 } : { step: (q.step + 1) % 7, alt: 0 };
      // misma altura con el nombre vecino
      const pcq = (((([0, 2, 4, 5, 7, 9, 11][q.step] + q.alt) % 12) + 12) % 12);
      const base = [0, 2, 4, 5, 7, 9, 11][q2.step];
      let a2 = pcq - base; if (a2 > 6) a2 -= 12; if (a2 < -6) a2 += 12;
      const qq: Pitch = { step: q2.step, alt: a2 };
      if (Math.abs(a2) > 1) return null;
      const newTonic = transpose(qq, I('2m'));
      const newChord = chord(qq, 'dim7');
      if (!spell(newChord) || !spell([newTonic])) return null;
      // Tónicas imposibles (Mi♯, Si♯, Fa♭) no sirven como respuesta.
      if (['E1', 'B1', 'F-1'].includes(`${'CDEFGAB'[newTonic.step]}${newTonic.alt}`) || Math.abs(newTonic.alt) > 1) return null;
      const ok = `${N(newTonic)} menor (o mayor)`;
      // Distractores: las otras resoluciones del mismo acorde y la tónica medio tono abajo, siempre con el nombre
      // usual de la tonalidad (nada de «Sol♭♭ menor» o «Mi♯ menor», que delatarían la respuesta).
      const pcOf = (p: Pitch) => ((([0, 2, 4, 5, 7, 9, 11][p.step] + p.alt) % 12) + 12) % 12;
      const STD: Pitch[] = [[0, 0], [0, 1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]].map(([step, alt]) => ({ step, alt }));
      const okPc = pcOf(newTonic);
      const wrongPcs = [pcOf(key.tonic), ...d7.map(p => (pcOf(p) + 1) % 12), (pcq + 11) % 12, (pcq + 2) % 12].filter((x, i, a) => x !== okPc && a.indexOf(x) === i);
      const wrong = wrongPcs.map(x => `${N(x === pcOf(key.tonic) ? key.tonic : STD[x])} menor (o mayor)`);
      const ch = choice(r, ok, wrong, 5);
      return {
        prompt: `En ${keyLbl(key)}, el acorde ${notesList(d7)} es el vii°7. Si ${N(q)} se reescribe como ${N(qq)} y pasa a ser la fundamental, ¿hacia qué tonalidad lleva el acorde reinterpretado?`,
        staff: closedStaff(d7, k),
        answer: ch.answer, answerTex: mixTex(`${ch.id}) ${ok}`),
        hints: ['El acorde de séptima disminuida divide la octava en cuatro 3.ª menores: cualquiera de sus notas, bien escrita, puede ser la fundamental (la sensible).', 'Si una nota pasa a ser la fundamental del acorde, la tónica nueva está medio tono arriba de ella.'],
        steps: [
          step(`${notesList(d7)}: séptima disminuida sobre ${N(lt)}, la sensible de ${N(key.tonic)}.`),
          step(`Reescrito con ${N(qq)}, el acorde queda ${notesList(newChord)}: una séptima disminuida sobre ${N(qq)}, que ahora es la fundamental.`, { staff: closedStaff(newChord, k) }),
          step(`${N(qq)} es la sensible de ${N(newTonic)}: el acorde es el vii°7 de **${ok}**, una modulación enarmónica.`),
        ],
      };
    }
    const nb = r.pick(nbs);
    const commons = commonChords(key, nb.key).filter(c => !(c.da === 0 && c.db === 0));
    if (!commons.length) return null;
    if (mode === 'pivot') {
      const c = r.pick(commons);
      // Un distractor no puede pertenecer a las dos tonalidades en ninguna de sus formas: en menor cuentan
      // también los acordes de la menor natural (v, VII), y los disminuidos también pueden ser comunes.
      const diat = (kk: Key) => {
        const sc = keyScale(kk);
        const nat = kk.minor ? [0, 1, 2, 3, 4, 5, 6].map(d => [0, 2, 4].map(j => sc[(d + j) % 7])) : [];
        return [...[0, 1, 2, 3, 4, 5, 6].map(d => degreeChord(kk, d)), ...nat].filter(x => chordKind(x));
      };
      const has = (list: Pitch[][], x: Pitch[]) => list.some(y => y.every((p, i) => samePc(p, x[i])));
      const dA = diat(key), dB = diat(nb.key);
      const wrong = [...new Set([...dA, ...dB].filter(x => !(has(dA, x) && has(dB, x))).map(chordName))];
      const ch = choice(r, chordName(c.notes), wrong, lv === 2 ? 4 : 5);
      return {
        prompt: `¿Cuál de estos acordes sirve de acorde pivote (común) para modular de ${keyName(key)} a ${keyName(nb.key)}?`,
        answer: ch.answer, answerTex: mixTex(`${ch.id}) ${chordName(c.notes)}`),
        hints: ['Un acorde pivote pertenece a las dos tonalidades: todas sus notas están en ambas escalas.', `Compara las escalas: ${keyName(nb.key)} es ${nb.rel} de ${keyName(key)}.`],
        steps: [
          step(`Escalas: ${keyName(key)}: ${notesList(keyScale(key))}; ${keyName(nb.key)}: ${notesList(keyScale(nb.key))}${nb.key.minor ? ' (con la sensible en V y vii°)' : ''}.`),
          step(`Acordes comunes: ${commons.map(x => `${chordName(x.notes)} (${rom(key, x.da)} en ${keyName(key)} = ${rom(nb.key, x.db)} en ${keyName(nb.key)})`).join('; ')}.`),
          step(`De las opciones, el común es **${chordName(c.notes)}**: ${rom(key, c.da)} en ${keyName(key)} y ${rom(nb.key, c.db)} en ${keyName(nb.key)}.`),
        ],
      };
    }
    // Fragmento: I – pivote – V7 – I de la tonalidad nueva.
    const c = r.pick(commons);
    const cs: HChord[] = [hchord(key, 0, false, 0)!, hchord(key, c.da, false, 0)!, hchord(nb.key, 4, true, 0)!, hchord(nb.key, 0, false, 0)!];
    if (cs.some(x => !x)) return null;
    const vs = voiceProgression(cs, m => r.int(0, m - 1));
    if (!vs) return null;
    const labels = [rom(key, 0), `${rom(key, c.da)} = ${rom(nb.key, c.db)}`, 'V7', 'I'].map((x, i) => i >= 2 ? romanFig(i === 2 ? 4 : 0, cs[i].kind, 0) : x);
    const nsc = keyScale(nb.key), osc = keyScale(key);
    const newNotes = [...nsc, transpose(nb.key.tonic, I('7M'))].filter(p => !osc.some(q => samePc(p, q)));
    const uniq = newNotes.filter((p, i) => newNotes.findIndex(q => samePc(p, q)) === i);
    const ch = choice(r, keyName(nb.key), [...neighbors(key).map(x => keyName(x.key)), keyName(key)].filter(x => x !== keyName(nb.key)), lv === 0 ? 4 : 5);
    return {
      prompt: `El fragmento empieza en ${keyLbl(key)}. ¿A qué tonalidad modula?`,
      staff: satbStaff(vs, k), audio: satbAudio(vs, 'Fragmento'),
      answer: ch.answer, answerTex: mixTex(`${ch.id}) ${keyName(nb.key)}`),
      hints: ['Busca las alteraciones que no están en la armadura: suelen ser la sensible de la tonalidad nueva.', 'El fragmento termina con una cadencia V7 → I en la tonalidad nueva.'],
      steps: [
        step(`Alteraciones nuevas: ${uniq.length ? notesList(uniq) : 'ninguna (la tonalidad nueva comparte la armadura)'}. El penúltimo acorde, ${chordName(cs[2].notes)}, es una séptima de dominante que resuelve en ${chordName(cs[3].notes)}.`),
        step(`Análisis: ${labels.join(' – ')}. El segundo acorde es el pivote (${rom(key, c.da)} en ${keyName(key)} y ${rom(nb.key, c.db)} en ${keyName(nb.key)}).`, { staff: satbStaff(vs, k, labels), audio: satbAudio(vs, 'Fragmento') }),
        step(`Modula a **${keyName(nb.key)}**, ${nb.rel} de ${keyName(key)}.`),
      ],
    };
  },
});

export const chromaticGenerators: readonly Generator[] = [sec, chrom, modulation];
