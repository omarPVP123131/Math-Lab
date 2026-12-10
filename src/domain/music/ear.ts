// Entrenamiento auditivo: reconocer de oído intervalos (melódicos y armónicos), acordes y escalas. El audio
// se sintetiza en el navegador; la solución muestra lo que sonó en el pentagrama.
import type { AudioSpec, Dur, Generator, StaffCol, StaffSpec } from '../types';
import { CHORD_SHORT, N, SCALE_NAME, chord, degreeName, intervalBetween, keyOfFifths, keyName, midi, pcode, scale, transpose, type ChordKind, type FullPitch, type Interval, type Pitch, type Quality, type ScaleKind } from '../../core/music/theory';
import { degreeChord, keyScale, leadingTone } from '../../core/music/harmony';
import { OCT_NOTE, audioOf, choice, musicGen, notesAnswer, notesList, notesTex, staffOf, step, txt, type Level } from './shared';
import { voice } from './chords';
import { CADENCE_EXPLAIN, CADENCE_NAME, cadenceProgression, rn, satbAudio, satbStaff, type Cadence } from './harmony';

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

// ── Cadencias al oído ────────────────────────────────────────────────────────

const EAR_CAD: Record<Level, Cadence[]> = { 0: ['pac', 'plagal', 'half'], 1: ['pac', 'plagal', 'half', 'deceptive'], 2: ['pac', 'iac', 'plagal', 'half', 'deceptive'], 3: ['pac', 'iac', 'plagal', 'half', 'deceptive', 'phrygian'] };
/** En Básico y Normal no se distingue la auténtica perfecta de la imperfecta. */
const earCadName = (c: Cadence, lv: Level) => lv <= 1 && c === 'pac' ? 'auténtica (V-I)' : CADENCE_NAME[c];

const cadEar: Generator = musicGen({
  id: 'mo-cad', topic: 'ear', title: 'Cadencias al oído',
  description: 'Reconocer de oído la cadencia final de un fragmento a cuatro voces: auténtica, plagal, semicadencia, rota y, en Difícil, frigia.',
  make(r, lv) {
    const cad = r.pick(EAR_CAD[lv]);
    const minor = cad === 'phrygian' || (lv >= 2 && r.bool(0.3));
    const k = r.int(-2, 2);
    const key = keyOfFifths(k, minor);
    const pr = cadenceProgression(r, Math.min(lv, 2) as Level, cad, key);
    if (!pr) return null;
    const labels = pr.cs.map((c, i) => rn(c, pr.ds[i].d));
    const audio = satbAudio(pr.vs, 'Fragmento');
    // La frigia es una semicadencia: si es la respuesta, «semicadencia» no puede ser otra opción.
    const ch = choice(r, earCadName(cad, lv), EAR_CAD[lv].filter(x => x !== cad && !(cad === 'phrygian' && x === 'half')).map(x => earCadName(x, lv)), lv === 0 ? 3 : 5);
    return {
      prompt: `Escucha el fragmento (en ${keyName(key)}) y di con qué cadencia termina.`,
      audio,
      answer: ch.answer, answerTex: txt(`${ch.id}) ${earCadName(cad, lv)}`),
      hints: ['¿El final suena conclusivo (auténtica o plagal) o suspensivo (semicadencia)? ¿O la música va a un acorde inesperado (rota)?', 'La plagal suena como un «amén»; la auténtica tiene la sensible subiendo a la tónica.'],
      steps: [
        step(`Sonó: ${labels.join(' – ')}.`, { staff: satbStaff(pr.vs, k, labels), audio }),
        step(`Cadencia **${earCadName(cad, lv)}**: ${CADENCE_EXPLAIN[cad]}.`),
      ],
    };
  },
});

// ── Grados de la escala al oído ──────────────────────────────────────────────

const ORDN = ['1.º', '2.º', '3.º', '4.º', '5.º', '6.º', '7.º'];
const degLabel = (d: number) => `${ORDN[d]} (${degreeName(d, true)})`;

const degreeEar: Generator = musicGen({
  id: 'mo-degree', topic: 'ear', title: 'Grados al oído',
  description: 'Después de una cadencia que establece la tonalidad, reconocer de oído el grado de una nota (o de tres, en Difícil).',
  make(r, lv) {
    const minor = lv >= 2 && r.bool(0.4);
    const k = lv === 0 ? 0 : lv === 1 ? r.int(-1, 1) : r.int(-2, 2);
    const key = keyOfFifths(k, minor);
    const sc = keyScale(key).map((p, i) => minor && i === 6 ? leadingTone(key) : p);
    const at4 = (p: Pitch, d: number): FullPitch => { let q: FullPitch = { step: p.step, alt: p.alt, oct: 4 }; if (d > 0 && midi(q) < midi({ ...key.tonic, oct: 4 } as FullPitch)) q = { ...q, oct: 5 }; return q; };
    const pool = lv === 0 ? [0, 2, 4] : [0, 1, 2, 3, 4, 5, 6];
    const n = lv === 3 ? 3 : 1;
    const degs: number[] = [r.pick(pool)];
    while (degs.length < n) { const d = (degs[degs.length - 1] + r.pick([-2, -1, 1, 2, 3]) + 7) % 7; degs.push(d); }
    const notes = degs.map(d => at4(sc[d], d));
    if (notes.some((p, i) => i && Math.abs(midi(p) - midi(notes[i - 1])) > 9)) return null;
    // Cadencia I – IV – V – I (acordes cerrados) y después la nota.
    const cad = [0, 3, 4, 0].map(d => voice(degreeChord(key, d), 3).map(p => midi(p) > 64 ? { ...p, oct: p.oct - 1 } : p));
    const audio: AudioSpec = { events: [...cad.map((c, i) => ({ p: c.map(p => pcode(p)), t: i, d: 0.95, v: 0.8 })), ...notes.map((p, i) => ({ p: [pcode(p)], t: 5 + i * 1.1, d: 1 }))], bpm: 84, label: 'Cadencia y nota' };
    const ok = n === 1 ? degLabel(degs[0]) : degs.map(d => d + 1).join(' – ');
    const wrong = n === 1 ? pool.filter(d => d !== degs[0]).map(d => degLabel(d)) : Array.from({ length: 8 }, () => degs.map((d, i) => i === 0 ? d + 1 : ((d + r.pick([-1, 1, 2]) + 7) % 7) + 1).join(' – '));
    const ch = choice(r, ok, wrong, lv === 0 ? 3 : 5);
    return {
      prompt: `Escucha la cadencia (I – IV – V – I en ${keyName(key)}) y después ${n === 1 ? 'una nota' : 'tres notas'}. ¿Qué ${n === 1 ? 'grado es' : 'grados son'}?`,
      audio,
      answer: ch.answer, answerTex: txt(`${ch.id}) ${n === 1 ? `grado ${degs[0] + 1} (${degreeName(degs[0], true)})` : `grados ${ok}`}`),
      hints: ['Canta la tónica (la última nota grave de la cadencia) y sube o baja por la escala hasta la nota.', 'El 7.º grado (sensible) «pide» subir a la tónica; el 4.º tiende a bajar al 3.º; el 5.º suena estable.'],
      steps: [
        step(`${n === 1 ? 'La nota' : 'Las notas'}: ${notesList(notes)}.`, { staff: staffOf(notes.some(p => midi(p) < 60) ? 'bass' : 'treble', notes, { key: k, labels: degs.map(d => ORDN[d]) }), audio }),
        step(`En ${keyName(key)}: ${degs.map(d => `${N(sc[d])} es el ${ORDN[d]} grado (${degreeName(d, true)})`).join('; ')}.`),
      ],
    };
  },
});

// ── Comparar lo escrito con lo que suena ─────────────────────────────────────

const melodyEar: Generator = musicGen({
  id: 'mo-melody', topic: 'ear', title: 'Comparar melodía',
  description: 'Escuchar una melodía y encontrar la nota que suena distinta de la escrita en el pentagrama.',
  make(r, lv) {
    const len = [5, 6, 8, 8][lv];
    const k = [0, r.int(-1, 1), r.int(-2, 2), r.int(-3, 3)][lv];
    const key = keyOfFifths(k, false);
    const sc = keyScale(key);
    const dia = (p: FullPitch) => p.oct * 7 + p.step;
    const mv = (p: FullPitch, s: number): FullPitch => { const d = dia(p) + s, st = ((d % 7) + 7) % 7; return { step: st, alt: sc.find(x => x.step === st)!.alt, oct: Math.floor(d / 7) }; };
    const mel: FullPitch[] = [mv({ step: sc[0].step, alt: sc[0].alt, oct: 4 }, r.pick([0, 2, 4]))];
    while (mel.length < len) { const q = mv(mel[mel.length - 1], r.pick([-2, -1, -1, 1, 1, 2, 3, -3])); if (midi(q) >= 62 && midi(q) <= 79) mel.push(q); }
    const pos = r.int(1, len - 1);
    const ranges: [number, number][] = [[2, 4], [1, 3], [1, 2], [1, 1]];
    const chrom = lv === 3 && r.bool(0.4);
    const played = [...mel];
    if (chrom) { const p = mel[pos]; if (Math.abs(p.alt) > 0) return null; played[pos] = { ...p, alt: r.pick([-1, 1]) }; }
    else played[pos] = mv(mel[pos], r.pick([-1, 1]) * r.int(...ranges[lv]));
    if (midi(played[pos]) < 60 || midi(played[pos]) > 81 || midi(played[pos]) === midi(mel[pos]) || (pos + 1 < len && midi(played[pos]) === midi(mel[pos + 1])) || midi(played[pos]) === midi(mel[pos - 1])) return null;
    const cols = (ps: FullPitch[], mark?: number): StaffCol[] => [...ps.flatMap((p, i) => [...(i && i % 4 === 0 ? [{ bar: 'single' as const }] : []), { n: [{ p: pcode(p), ...(i === mark ? { mark: true } : {}) }], dur: 'q' as Dur, label: String(i + 1) }]), { bar: 'final' }];
    const written: StaffSpec = { clefs: ['treble'], ...(k ? { key: k } : {}), cols: cols(mel) };
    const audio = audioOf(played, false, 'Melodía', 0.75);
    return {
      prompt: `Escucha la melodía y compárala con la escrita: una nota suena distinta. ¿Cuál es (1–${len})?`,
      staff: written, audio,
      answer: { kind: 'integer', value: BigInt(pos + 1), label: 'Número de la nota' },
      answerTex: String(pos + 1),
      hints: ['Sigue las notas con la vista mientras escuchas; fíjate en la dirección de cada paso (sube o baja) y en si es un paso o un salto.', ...(lv === 3 ? ['La diferencia puede ser de solo medio tono (una alteración).'] : [])],
      steps: [
        step(`Escrito: ${notesList(mel)}. Sonó: ${notesList(played)}.`, { staff: { ...written, cols: cols(played, pos) }, audio }),
        step(`La nota ${pos + 1} debía ser ${N(mel[pos])} y sonó ${N(played[pos])}: la respuesta es **${pos + 1}**.`),
      ],
    };
  },
});

// ── Dictado melódico escrito ─────────────────────────────────────────────────

const DICT: Record<Level, { len: number; k: number; minor: number; moves: number[] }> = {
  0: { len: 5, k: 1, minor: 0, moves: [-1, 1] },
  1: { len: 6, k: 2, minor: 0, moves: [-2, -1, -1, 1, 1, 2] },
  2: { len: 7, k: 3, minor: 0.4, moves: [-4, -3, -2, -1, -1, 1, 1, 2, 3, 4] },
  3: { len: 8, k: 4, minor: 0.5, moves: [-7, -5, -4, -3, -2, -1, -1, 1, 1, 2, 3, 4, 5, 7] },
};
const DEG_NAME = ['tónica', '2.º grado', '3.º grado', '4.º grado', '5.º grado', '6.º grado', '7.º grado'];

const dictation: Generator = musicGen({
  id: 'mo-dict', topic: 'ear', title: 'Dictado melódico',
  description: 'Escuchar una melodía (después del acorde de tónica) y escribir todas sus notas con su octava; la primera nota se da escrita. Pasos, terceras y saltos por el acorde; en menor, con la sensible.',
  make(r, lv) {
    const c = DICT[lv];
    const minor = r.bool(c.minor), k = lv === 0 ? r.pick([0, 0, 1, -1]) : r.int(-c.k, c.k), key = keyOfFifths(k, minor);
    const sc = keyScale(key), lt = leadingTone(key);
    const bass = lv === 3 && r.bool(0.3);
    const tonicOct = bass ? 3 : 4;
    const td = tonicOct * 7 + key.tonic.step;
    const at = (d: number): FullPitch => { const deg = ((d - td) % 7 + 7) % 7; return { step: ((d % 7) + 7) % 7, alt: sc[deg].alt, oct: Math.floor(d / 7) }; };
    const [lo, hi] = bass ? [40, 64] : [59, 81];
    const ds: number[] = [td + r.pick(lv === 0 ? [0] : [0, 2, 4])];
    for (let i = 1; i < c.len; i++) {
      const prev = ds[i - 1], ps = i > 1 ? prev - ds[i - 2] : 0;
      const last = i === c.len - 1;
      let opts = c.moves.filter(m => {
        const d = prev + m;
        if (Math.abs(ps) >= 3 && Math.sign(m) === Math.sign(ps)) return false;          // tras un salto, cambia de dirección
        if (Math.abs(m) >= 3 && ![0, 2, 4].includes(((d - td) % 7 + 7) % 7)) return false; // los saltos van a notas del acorde de tónica
        if (minor && ((prev - td) % 7 + 7) % 7 === 6) return d === prev + 1;            // la sensible sube a la tónica
        return true;
      });
      if (last) opts = opts.filter(m => ((prev + m - td) % 7 + 7) % 7 === 0);
      if (!opts.length) return null;
      ds.push(prev + r.pick(opts));
    }
    const mel = ds.map((d, i) => {
      const p = at(d);
      // En menor, el 7.º grado que va a la tónica es la sensible (elevado).
      if (minor && ((d - td) % 7 + 7) % 7 === 6 && ds[i + 1] === d + 1) return { ...p, alt: lt.alt };
      return p;
    });
    if (mel.some(p => midi(p) < lo || midi(p) > hi)) return null;
    for (let i = 1; i < mel.length; i++) {
      const [a, b] = midi(mel[i]) >= midi(mel[i - 1]) ? [mel[i - 1], mel[i]] : [mel[i], mel[i - 1]];
      const v = intervalBetween(a, b);
      if (!v || !['J', 'M', 'm'].includes(v.q) || midi(mel[i]) === midi(mel[i - 1])) return null;
    }
    if (minor && lv >= 2 && !mel.some(p => p.step === lt.step && p.alt === lt.alt) && r.bool(0.7)) return null;
    const clef = bass ? 'bass' as const : 'treble' as const;
    const ks = k ? { key: k } : {};
    const chordD = [0, 2, 4].map(x => at(td + x - (bass ? 0 : 7)));
    const beat = lv <= 1 ? 1 : 0.8;
    const audio: AudioSpec = {
      events: [
        { p: chordD.map(p => pcode(p)), t: 0, d: 1.8, v: 0.6 },
        ...mel.map((p, i) => ({ p: [pcode(p)], t: 3 + i * beat, d: (i === mel.length - 1 ? 2 : 0.95) * beat })),
      ],
      bpm: lv <= 1 ? 72 : 84, label: 'Acorde de tónica y melodía',
    };
    const full = (labels: boolean): StaffSpec => ({
      clefs: [clef], ...ks,
      cols: [...mel.flatMap((p, i) => [...(i && i % 4 === 0 ? [{ bar: 'single' as const }] : []), { n: [{ p: pcode(p) }], dur: (i === mel.length - 1 ? 'h' : 'q') as Dur, ...(labels ? { label: degName(i) } : {}) }]), { bar: 'final' }],
    });
    const degName = (i: number) => String((((ds[i] - td) % 7 + 7) % 7) + 1);
    const moves = mel.slice(1).map((p, i) => {
      const a = mel[i], st = ds[i + 1] - ds[i];
      const [x, y] = midi(p) >= midi(a) ? [a, p] : [p, a];
      const v = intervalBetween(x, y)!;
      return `${N(a)}→${N(p)}: ${Math.abs(st) === 1 ? 'grado conjunto' : `salto de ${v.num}.ª`} ${st > 0 ? 'arriba' : 'abajo'}`;
    });
    return {
      prompt: `Escucha el acorde de tónica de ${keyName(key)} y después la melodía (${mel.length} notas). Escribe todas las notas de la melodía, también la primera, que ya está escrita en el pentagrama. ${OCT_NOTE}`,
      staff: { clefs: [clef], ...ks, cols: [{ n: [{ p: pcode(mel[0]) }], dur: 'q', label: '1' }, { bar: 'final' }], caption: 'Primera nota de la melodía' },
      audio,
      answer: notesAnswer(mel, 'seq', true, { clef, ...ks }, 'Melodía'),
      answerTex: notesTex(mel),
      hints: [
        'Canta la tónica del acorde y ubica la primera nota respecto de ella. Luego, para cada nota, decide si sube o baja y si es un paso (grado conjunto) o un salto.',
        lv >= 2 ? `Los saltos van a notas del acorde de tónica (${notesList(chordD.map(p => ({ step: p.step, alt: p.alt })))}).${minor ? ' En menor, la sensible (7.º grado elevado) sube a la tónica.' : ''}` : 'La melodía avanza por grados de la escala y termina en la tónica.',
      ],
      steps: [
        step(`Primera nota: ${N(mel[0])} (${DEG_NAME[(((ds[0] - td) % 7) + 7) % 7]}). Movimientos: ${moves.join('; ')}.`),
        step(`La melodía (bajo cada nota, su grado en ${keyName(key)}): ${notesList(mel)}.`, { staff: full(true), audio: { ...audio, label: 'Melodía' } }),
      ],
    };
  },
});

// ── Compás al oído ───────────────────────────────────────────────────────────

type Meter = '2/4' | '3/4' | '4/4' | '6/8' | '9/8';
const METERS: Record<Level, Meter[]> = { 0: ['2/4', '3/4'], 1: ['2/4', '3/4', '4/4'], 2: ['2/4', '3/4', '4/4', '6/8'], 3: ['2/4', '3/4', '4/4', '6/8', '9/8'] };
const METER_EXPLAIN: Record<Meter, string> = {
  '2/4': 'binario simple: un acento cada dos tiempos (FUERTE – débil)', '3/4': 'ternario simple: un acento cada tres tiempos (FUERTE – débil – débil), como un vals',
  '4/4': 'cuaternario simple: FUERTE – débil – semifuerte – débil', '6/8': 'binario compuesto: dos tiempos, cada uno dividido en tres corcheas',
  '9/8': 'ternario compuesto: tres tiempos, cada uno dividido en tres corcheas',
};
/** Duración (en negras) a figura con puntillo. */
const FIGS: [number, Dur, number][] = [[4, 'w', 0], [3, 'h', 1], [2, 'h', 0], [1.5, 'q', 1], [1, 'q', 0], [0.75, '8', 1], [0.5, '8', 0], [0.25, '16', 0]];

const meterEar: Generator = musicGen({
  id: 'mo-meter', topic: 'ear', title: 'Compás al oído',
  description: 'Reconocer de oído el compás de un fragmento rítmico por sus acentos: binario, ternario o cuaternario; simple o compuesto.',
  make(r, lv) {
    const meter = r.pick(METERS[lv]);
    const compound = meter.endsWith('/8');
    const beats = compound ? Number(meter[0]) / 3 : Number(meter[0]);
    const beatLen = compound ? 1.5 : 1;
    const simplePats = lv <= 1 ? [[1], [1], [0.5, 0.5]] : [[1], [0.5, 0.5], [0.75, 0.25], [0.25, 0.25, 0.25, 0.25], [0.5, 0.25, 0.25]];
    const compPats = [[1.5], [1, 0.5], [0.5, 0.5, 0.5], [0.5, 1]];
    const sc = scale({ step: 0, alt: 0 }, 'major');
    const notes: { d: number; t: number; v: number; bar: number }[] = [];
    let t = 0;
    for (let bar = 0; bar < 4; bar++) {
      for (let b = 0; b < beats; b++) {
        if (!compound && lv >= 1 && b + 1 < beats && b % 2 === 0 && r.bool(0.2)) { notes.push({ d: 2, t, v: b === 0 ? 1 : 0.7, bar }); t += 2; b++; continue; }
        const pat = r.pick(compound ? compPats : simplePats);
        pat.forEach((d, i) => { notes.push({ d, t, v: i === 0 ? (b === 0 ? 1 : beats === 4 && b === 2 ? 0.62 : 0.45) : 0.32, bar }); t += d; });
      }
    }
    const total = beats * beatLen * 4;
    if (Math.abs(t - total) > 1e-9) return null;
    let p: FullPitch = { step: 0, alt: 0, oct: 5 };
    const pitches = notes.map((_, i) => { if (i) { const d = p.oct * 7 + p.step + r.pick([-1, 1, -2, 2]); const st = ((d % 7) + 7) % 7; const q = { step: st, alt: sc[st].alt, oct: Math.floor(d / 7) }; if (midi(q) >= 64 && midi(q) <= 79) p = q; } return p; });
    const audio: AudioSpec = {
      events: [...notes.map((n, i) => ({ p: [pcode(pitches[i])], t: n.t, d: n.d * 0.9, v: n.v })), ...(lv <= 1 ? [0, 1, 2, 3].map(b => ({ p: ['C3'], t: b * beats * beatLen, d: beatLen * 0.9, v: 0.7 })) : [])],
      bpm: compound ? 66 : 92, label: 'Fragmento rítmico',
    };
    const cols: StaffCol[] = [];
    notes.forEach((n, i) => {
      if (i && notes[i - 1].bar !== n.bar) cols.push({ bar: 'single' });
      const f = FIGS.find(x => Math.abs(x[0] - n.d) < 1e-9);
      cols.push({ n: [{ p: pcode(pitches[i]) }], dur: f ? f[1] : 'q', ...(f && f[2] ? { dots: f[2] } : {}) });
    });
    cols.push({ bar: 'final' });
    const [num, den] = meter.split('/').map(Number) as [number, number];
    const ch = choice(r, meter, METERS[Math.max(lv, 1) as Level].filter(x => x !== meter), lv === 0 ? 3 : 5);
    return {
      prompt: 'Escucha el fragmento y fíjate en los acentos. ¿En qué compás está?',
      audio,
      answer: ch.answer, answerTex: txt(`${ch.id}) ${meter}`),
      hints: ['Marca el pulso con la mano y cuenta cuántos pulsos hay entre dos acentos fuertes.', ...(lv >= 2 ? ['Si cada pulso se divide naturalmente en tres (ta-ta-ta), el compás es compuesto (6/8, 9/8).'] : [])],
      steps: [
        step(`El fragmento escrito en ${meter}:`, { staff: { clefs: ['treble'], time: [num, den], cols }, audio }),
        step(`Compás de **${meter}**: ${METER_EXPLAIN[meter]}.`),
      ],
    };
  },
});

export const earGenerators: readonly Generator[] = [interval, chordEar, scaleEar, cadEar, degreeEar, melodyEar, dictation, meterEar];
