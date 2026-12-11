// Teoría musical: núcleo de teoría (intervalos, escalas, armaduras, acordes), lectura de notas escritas
// por el estudiante y verificación de respuestas con notas.
import {
  FP, P, chord, chordKind, consonance, diatonicChord, figures, freq, intervalAbbr, intervalBetween, invert, keyOfFifths,
  localizeNotes, localizeRich, melodicDown, midi, noteName, notesToTex, parallel, parseNotes, pcode, relative, roman,
  scale, semitones, signature, transpose, type Pitch,
} from '../src/core/music/theory';
import { checkNotes } from '../src/checking/notes';
import { METERS, beatLevel, enharmonic, isBlack, keyOffset, spellKey, tapTempo, tempoTerm } from '../src/core/music/keyboard';
import { parseView, viewHash } from '../src/services/routes';
import { normalizeInput } from '../src/checking';
import { describeStaff } from '../src/domain/music/describe';
import { CLEF_BOTTOM, staffPos } from '../src/domain/music/shared';
import type { AnswerSpec } from '../src/domain/types';
import { analyzeCp, checkCp, makeCf, solveCp } from '../src/core/music/counterpoint';
import { checkFb, fbChords, figuresOf, realizeFigures } from '../src/core/music/figured';
import { voiceProgression } from '../src/core/music/harmony';

let fails = 0, total = 0;
function ok(c: boolean, what: string, extra?: unknown) { total++; if (!c) { fails++; console.log('FAIL', what, extra ?? ''); } }
const codes = (ps: Pitch[]) => ps.map(pcode).join(' ');

// ── Alturas ──
ok(midi(FP('C4')) === 60 && midi(FP('A4')) === 69 && midi(FP('B#3')) === 60 && midi(FP('Cb4')) === 59, 'MIDI del do central y enarmonías');
ok(Math.abs(freq(FP('A4')) - 440) < 1e-9 && Math.abs(freq(FP('A3')) - 220) < 1e-9, 'La4 = 440 Hz');
ok(noteName(P('F#4'), 'latin') === 'Fa♯4' && noteName(P('Bb'), 'letter') === 'B♭' && noteName(P('Ebb3'), 'latin') === 'Mi♭♭3', 'nombres en los dos sistemas');
ok(localizeNotes('Es ⟪C#4⟫.', 'both') === 'Es Do♯4 (C♯4).', 'marcas con los dos nombres', localizeNotes('Es ⟪C#4⟫.', 'both'));
ok(localizeRich('Nota ⟪G⟫ y $⟪G⟫$', 'latin') === 'Nota Sol y $\\text{Sol}$', 'marcas dentro y fuera de fórmulas', localizeRich('Nota ⟪G⟫ y $⟪G⟫$', 'latin'));
ok(notesToTex('⟪Bb3⟫', 'letter') === '\\text{B}\\flat3', 'notas en LaTeX');

// ── Intervalos ──
const iv = (a: string, b: string) => { const x = intervalBetween(P(a), P(b)); return x ? intervalAbbr(x) : null; };
ok(iv('C4', 'E4') === '3M' && iv('C4', 'Eb4') === '3m' && iv('C4', 'G4') === '5J' && iv('C4', 'F#4') === '4A' && iv('B3', 'F4') === '5d', 'intervalos simples');
ok(iv('E4', 'C5') === '6m' && iv('C4', 'C5') === '8J' && iv('C4', 'D5') === '9M' && iv('D4', 'C#5') === '7M' && iv('C#4', 'Bb4') === '7d', 'sextas, séptimas, octava y compuestos');
ok(iv('C', 'E') === '3M' && iv('A', 'C') === '3m', 'intervalos sin octava (ascendentes)');
ok(semitones({ num: 3, q: 'M' }) === 4 && semitones({ num: 5, q: 'd' }) === 6 && semitones({ num: 4, q: 'A' }) === 6 && semitones({ num: 7, q: 'd' }) === 9, 'semitonos');
ok(intervalAbbr(invert({ num: 3, q: 'M' })) === '6m' && intervalAbbr(invert({ num: 4, q: 'A' })) === '5d' && intervalAbbr(invert({ num: 5, q: 'J' })) === '4J', 'inversión: suman 9');
ok(pcode(transpose(P('E4'), { num: 3, q: 'M' })) === 'G#4' && pcode(transpose(P('F4'), { num: 4, q: 'A' })) === 'B4' && pcode(transpose(P('D4'), { num: 6, q: 'm' }, true)) === 'F#3', 'transportar hacia arriba y hacia abajo');
ok(pcode(transpose(P('B3'), { num: 2, q: 'm' })) === 'C4', 'la octava cambia en Do');
ok(consonance({ num: 5, q: 'J' }) === 'perfecta' && consonance({ num: 6, q: 'm' }) === 'imperfecta' && consonance({ num: 7, q: 'M' }) === 'disonante' && consonance({ num: 4, q: 'J' }) === 'cuarta', 'consonancias');
// Para todo intervalo válido: transportar y medir es la identidad, y la inversión completa la octava.
for (const q of ['dd', 'd', 'm', 'M', 'J', 'A'] as const) for (let num = 1; num <= 8; num++) {
  const perfect = [1, 4, 5, 8].includes(num);
  if (perfect ? q === 'm' || q === 'M' : q === 'J') continue;
  if (num === 1 && (q === 'd' || q === 'dd')) continue;
  for (const root of ['C4', 'F#4', 'Bb3', 'E4', 'Ab4']) {
    const top = transpose(P(root), { num, q });
    if (Math.abs(top.alt) > 2) continue;
    const back = intervalBetween(P(root), top);
    ok(!!back && back.num === num && back.q === q, `medir ${root} + ${num}${q}`, back);
    if (num < 8 && num > 1) ok(semitones({ num, q }) + semitones(invert({ num, q })) === 12, `${num}${q} + inversión = 12 semitonos`);
  }
}

// ── Escalas y tonalidades ──
ok(codes(scale(P('D'), 'major')) === 'D E F# G A B C#', 'Re mayor');
ok(codes(scale(P('F'), 'major')) === 'F G A Bb C D E', 'Fa mayor');
ok(codes(scale(P('A'), 'natural')) === 'A B C D E F G' && codes(scale(P('A'), 'harmonic')) === 'A B C D E F G#' && codes(scale(P('A'), 'melodic')) === 'A B C D E F# G#', 'menores de La');
ok(codes(scale(P('C#'), 'harmonic')) === 'C# D# E F# G# A B#', 'Do♯ menor armónica (sensible Si♯)');
ok(codes(scale(P('D'), 'dorian')) === 'D E F G A B C' && codes(scale(P('E'), 'phrygian')) === 'E F G A B C D' && codes(scale(P('F'), 'lydian')) === 'F G A B C D E', 'modos');
ok(codes(melodicDown(P('A4')).map(p => ({ step: p.step, alt: p.alt }))) === 'A G F E D C B A', 'melódica descendente = natural', codes(melodicDown(P('A4'))));
ok(codes(signature(3)) === 'F# C# G#' && codes(signature(-4)) === 'Bb Eb Ab Db' && signature(0).length === 0, 'armaduras');
ok(pcode(keyOfFifths(2).tonic) === 'D' && pcode(keyOfFifths(-3, true).tonic) === 'C' && pcode(keyOfFifths(6).tonic) === 'F#' && pcode(keyOfFifths(-6).tonic) === 'Gb', 'tonalidad por número de alteraciones');
ok(pcode(relative(keyOfFifths(0)).tonic) === 'A' && relative(keyOfFifths(0)).minor && pcode(relative(keyOfFifths(-1, true)).tonic) === 'F', 'relativas');
ok(pcode(parallel(keyOfFifths(1)).tonic) === 'G' && parallel(keyOfFifths(1)).minor, 'homónimas');
// La armadura de cada tonalidad mayor es la de su escala.
for (let k = -7; k <= 7; k++) {
  const sc = scale(keyOfFifths(k).tonic, 'major');
  ok(sc.filter(p => p.alt !== 0).length === Math.abs(k) && sc.every(p => p.alt === 0 || Math.sign(p.alt) === Math.sign(k)), `armadura de ${pcode(keyOfFifths(k).tonic)} mayor`);
  const mi = scale(keyOfFifths(k, true).tonic, 'natural');
  ok(mi.filter(p => p.alt !== 0).length === Math.abs(k), `armadura de ${pcode(keyOfFifths(k, true).tonic)} menor`);
}

// ── Acordes ──
ok(codes(chord(P('C'), 'M')) === 'C E G' && codes(chord(P('D'), 'm')) === 'D F A' && codes(chord(P('B'), 'dim')) === 'B D F' && codes(chord(P('Eb'), 'aug')) === 'Eb G B', 'tríadas');
ok(codes(chord(P('G'), 'V7')) === 'G B D F' && codes(chord(P('B'), 'hdim7')) === 'B D F A' && codes(chord(P('G#'), 'dim7')) === 'G# B D F', 'séptimas');
ok(chordKind(chord(P('F#'), 'm')) === 'm' && chordKind(chord(P('Ab'), 'V7')) === 'V7' && chordKind([P('E'), P('G'), P('C')]) === null, 'reconocer acordes en estado fundamental (invertido: null)');
ok(figures(0, false) === '5/3' && figures(1, false) === '6' && figures(2, false) === '6/4' && figures(1, true) === '6/5' && figures(2, true) === '4/3' && figures(3, true) === '4/2', 'cifrado del bajo', [0, 1, 2].map(i => figures(i, false)).concat([1, 2, 3].map(i => figures(i, true))));
const cM = scale(P('C'), 'major'), aH = scale(P('A'), 'harmonic');
ok(codes(diatonicChord(cM, 4, true)) === 'G B D F' && chordKind(diatonicChord(cM, 6, false)) === 'dim' && chordKind(diatonicChord(aH, 4, false)) === 'M' && chordKind(diatonicChord(aH, 2, false)) === 'aug', 'acordes de la tonalidad');
ok(roman(4, 'V7') === 'V7' && roman(1, 'm') === 'ii' && roman(6, 'dim') === 'vii°', 'números romanos', [roman(4, 'V7'), roman(1, 'm'), roman(6, 'dim')]);

// ── Lectura de lo que escribe el estudiante ──
ok(codes(parseNotes('Do# Mib Sol')) === 'C# Eb G', 'sílabas con símbolos');
ok(codes(parseNotes('C#4, Eb4; G4')) === 'C#4 Eb4 G4', 'letras con octava y separadores');
ok(codes(parseNotes('fa sostenido 3 si bemol')) === 'F#3 Bb', 'alteraciones en palabras y octava separada', codes(parseNotes('fa sostenido 3 si bemol')));
ok(codes(parseNotes('Re♯ Solx Labb')) === 'D# G## Abb', 'símbolos ♯ y doble sostenido x', codes(parseNotes('Re♯ Solx Labb')));
ok(parseNotes('ninguna').length === 0, '«ninguna»');
let threw = false; try { parseNotes('Do H Mi'); } catch { threw = true; }
ok(threw, 'nombre desconocido');

// ── Verificación ──
const spec = (target: string[], mode: 'seq' | 'set' | 'chord', octave: boolean): Extract<AnswerSpec, { kind: 'notes' }> => ({ kind: 'notes', target, mode, octave });
const st = (s: ReturnType<typeof spec>, t: string) => checkNotes(s, normalizeInput(s, 'main', t)).status;
const sc = { ...spec(['D', 'E', 'F#', 'G', 'A', 'B', 'C#'], 'seq', false), scale: true };
ok(st(sc, 'Re Mi Fa# Sol La Si Do#') === 'correct' && st(sc, 'D E F# G A B C# D') === 'correct', 'escala (con o sin la octava)');
// Repetir la primera nota al final solo vale en una escala ascendente: en una melodía o una armadura es una nota de más.
const mel = spec(['D', 'E', 'F#', 'G'], 'seq', false);
ok(st(mel, 'D E F# G') === 'correct' && st(mel, 'D E F# G D') !== 'correct', 'sucesión que no es escala: sin nota de más');
ok(st(spec([], 'seq', false), 'C') !== 'correct', 'sin alteraciones: una nota de más no pasa');
ok(st(sc, 'Re Mi Solb Sol La Si Reb') === 'partial', 'enarmonía: parcial');
ok(st(sc, 'Re Mi Fa Sol La Si Do') === 'partial', 'casi: parcial');
const set = spec(['F#', 'C#', 'G#'], 'set', false);
ok(st(set, 'Sol# Fa# Do#') === 'correct' && st(set, 'Fa# Do#') !== 'correct', 'conjunto: sin orden, completo');
const ch = spec(['E4', 'G4', 'C5'], 'chord', true);
ok(st(ch, 'Mi4 Do5 Sol4') === 'correct' && st(ch, 'Do4 Mi4 Sol4') === 'partial', 'acorde: cuenta el bajo');
const one = spec(['G#2'], 'seq', true);
ok(st(one, 'Sol#2') === 'correct' && st(one, 'Sol#3') === 'partial' && st(one, 'Lab2') === 'partial' && st(one, 'Sol#') === 'error', 'una nota con octava');
ok(st(spec([], 'seq', false), 'ninguna') === 'correct', 'sin alteraciones');
// Con octava (toda la escritura de notas): la tónica final solo vale una octava arriba; el conjunto, por altura exacta.
const sco = { ...spec(['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5'], 'seq', true), scale: true };
ok(st(sco, 'Re4 Mi4 Fa#4 Sol4 La4 Si4 Do#5') === 'correct' && st(sco, 'D4 E4 F#4 G4 A4 B4 C#5 D5') === 'correct', 'escala con octava (con o sin la tónica aguda)');
ok(st(sco, 'D4 E4 F#4 G4 A4 B4 C#5 D4') !== 'correct' && st(sco, 'D4 E4 F#4 G4 A4 B4 C#4') === 'partial' && st(sco, 'D E F# G A B C#') === 'error', 'escala con octava: la tónica en la octava equivocada no pasa');
const cho = spec(['E4', 'G4', 'C5'], 'set', true);
ok(st(cho, 'Do5 Mi4 Sol4') === 'correct' && st(cho, 'Do4 Mi4 Sol4') === 'partial' && st(cho, 'Mi4 Sol4') !== 'correct', 'acorde con octava: altura exacta, sin importar el orden');
const arm = spec(['F#5', 'C#5'], 'seq', true);
ok(st(arm, 'Fa#5 Do#5') === 'correct' && st(arm, 'F#4 C#4') === 'partial' && st(arm, 'C#5 F#5') === 'partial', 'armadura con octava: posición y orden');
ok(st(sc, '⟪D⟫,\\ ⟪E⟫,\\ ⟪F#⟫,\\ ⟪G⟫,\\ ⟪A⟫,\\ ⟪B⟫,\\ ⟪C#⟫') === 'correct', 'acepta la respuesta oficial (LaTeX con marcas)');

// ── Pentagrama ──
ok(staffPos(P('G4') as never, 'treble') === 2 && staffPos(P('F3') as never, 'bass') === 6 && staffPos(P('C4') as never, 'alto') === 4 && staffPos(P('C4') as never, 'tenor') === 6, 'posición en el pentagrama según la clave');
ok(CLEF_BOTTOM.treble === 4 * 7 + 2 && CLEF_BOTTOM.bass === 2 * 7 + 4, 'primera línea: Mi4 en sol, Sol2 en fa');
const d = describeStaff({ clefs: ['treble'], key: -2, cols: [{ n: [{ p: 'Bb4' }] }, { n: [{ p: 'E4' }] }] });
ok(d.includes('2 bemoles') && d.includes('tercera línea') && d.includes('primera línea con becuadro') && !d.includes('Si'), 'descripción sin nombres (alteración frente a la armadura)', d);

// ── Teclado de piano y metrónomo (0.50.0) ──
{
  const sk = (m: number, alt: number | null, prefer: 1 | -1 = 1) => pcode(spellKey(m, alt, prefer));
  ok(sk(60, null) === 'C4' && sk(61, null) === 'C#4' && sk(61, null, -1) === 'Db4' && sk(70, null, -1) === 'Bb4' && sk(71, null) === 'B4', 'teclas sin alteración elegida');
  ok(sk(65, 1) === 'E#4' && sk(59, -1) === 'Cb4' && sk(60, 1) === 'B#3' && sk(64, -1) === 'Fb4' && sk(62, 2) === 'C##4' && sk(62, -2) === 'Ebb4', 'la alteración elegida decide la letra (y la octava)');
  ok(sk(64, 1) === 'E4' && sk(61, 0) === 'C#4', 'si ninguna letra da la tecla con esa alteración, la escritura normal');
  for (let m = 21; m <= 108; m++) for (const a of [null, -2, -1, 0, 1, 2]) for (const pr of [1, -1] as const) { const p = spellKey(m, a, pr); if (midi(p) !== m) ok(false, 'la escritura suena como la tecla', [m, a, pr, pcode(p)]); }
  ok(enharmonic(FP('C#4')) !== null && pcode(enharmonic(FP('C#4'))!) === 'Db4' && enharmonic(FP('E4')) === null && pcode(enharmonic(FP('Bb3'))!) === 'A#3', 'enarmonía de las negras');
  ok(isBlack(61) && !isBlack(64) && isBlack(70) && !isBlack(72), 'teclas negras');
  ok(tempoTerm(30).name === 'Grave' && tempoTerm(60).name === 'Larghetto' && tempoTerm(90).name === 'Andante' && tempoTerm(120).name === 'Allegro' && tempoTerm(240).name === 'Prestissimo', 'términos de tempo');
  ok(tapTempo([0, 500, 1000, 1500]) === 120 && tapTempo([0]) === null && tapTempo([0, 1000]) === 60 && tapTempo([0, 100]) === null, 'tempo por golpes');
  const m68 = METERS.find(x => x.id === '6/8')!;
  ok(beatLevel(m68, 0) === 2 && beatLevel(m68, 3) === 1 && beatLevel(m68, 1) === 0, 'acentos en 6/8');
  ok(keyOffset('A') === 0 && keyOffset('w') === 1 && keyOffset('k') === 12 && keyOffset('ñ') === 16 && keyOffset('z') === undefined, 'teclado de la computadora como piano');
  ok(JSON.stringify(parseView('#instrumentos')) === '{"kind":"instruments"}' && viewHash({ kind: 'instruments' }) === '#instrumentos', 'dirección de la página de instrumentos');
}

// ── Contrapunto por especies ──
{
  const C = keyOfFifths(0), cf = 'C3 D3 E3 F3 E3 D3 C3'.split(' ').map(FP);
  const cps = (s: string) => s.split(' ').map(FP);
  const t1 = { key: C, cf, species: 1 as const, above: true };
  ok(checkCp(t1, cps('C4 B3 C4 A3 C4 B3 C4')).length === 0, 'contrapunto de 1.ª especie correcto', checkCp(t1, cps('C4 B3 C4 A3 C4 B3 C4')).map(i => i.text));
  const p5 = checkCp(t1, cps('G3 A3 C4 A3 C4 B3 C4'));
  ok(p5.some(i => i.code === 'par5' && i.bar === 1 && i.bar2 === 2), 'quintas paralelas en los compases 1–2', p5.map(i => i.text));
  const dis = checkCp(t1, cps('C4 G3 C4 A3 C4 B3 C4'));
  ok(dis.some(i => i.code === 'dis' && i.bar === 2), 'cuarta justa a dos voces: disonancia', dis.map(i => i.text));
  ok(checkCp(t1, cps('C4 B3 C4 A3 C4 B3')).map(i => i.code).join() === 'len', 'número de notas');
  const t4 = { key: C, cf, species: 4 as const, above: true }, s4 = cps('G4 F4 E4 D4 C4 B3 C4');
  ok(checkCp(t4, s4).length === 0, 'cuarta especie: retardos 4-3, 9-8 y 7-6', checkCp(t4, s4).map(i => i.text));
  ok(analyzeCp(t4, s4).filter(m => m.role === 'susp').map(m => m.susp).join() === '4-3,9-8,7-6,7-6,7-6', 'nombres de los retardos', analyzeCp(t4, s4).filter(m => m.role === 'susp').map(m => m.susp));
  const bad4 = checkCp(t4, cps('G4 F4 E4 D4 C4 D4 C4'));
  ok(bad4.some(i => i.code === 'susp' || i.code === 'penult'), 'cuarta especie: retardo sin resolver', bad4.map(i => i.text));
  // Búsqueda: toda solución encontrada cumple las reglas, en las cuatro especies, arriba y abajo.
  let rs = 7;
  const rand = () => { rs = (rs * 1103515245 + 12345) % 2147483648; return rs / 2147483648; };
  for (const species of [1, 2, 3, 4] as const) for (const above of [true, false]) {
    const minor = species === 2 || (species === 4 && above), key = keyOfFifths(minor ? -1 : 2, minor);
    let found = 0;
    for (let k = 0; k < 20 && found < 3; k++) {
      const c = makeCf(key, 7, (above ? 21 : 28) + key.tonic.step, rand);
      if (!c) continue;
      const sol = solveCp({ key, cf: c, species, above }, rand, { budget: 6000 });
      if (sol) { found++; ok(checkCp({ key, cf: c, species, above }, sol).length === 0, `solución correcta (especie ${species})`); }
    }
    ok(found > 0, `se encuentran soluciones (especie ${species}, ${above ? 'arriba' : 'abajo'})`);
  }
  // Calificación: cualquier contrapunto correcto vale, no solo el de la solución.
  const spec: AnswerSpec = { kind: 'notes', target: 'C4 B3 C4 A3 C4 B3 C4'.split(' '), mode: 'seq', octave: true, cp: { cf: cf.map(pcode), species: 1, above: true, fifths: 0, minor: false } };
  ok(checkNotes(spec as never, 'Do4 Si3 Do4 La3 Do4 Si3 Do4').status === 'correct', 'contrapunto: la solución oficial');
  ok(checkNotes(spec as never, 'G4 G4 G4 A4 G4 B4 C5').status !== 'correct', 'contrapunto: notas repetidas');
  ok(checkNotes(spec as never, 'G4 F4 E4 D4 C4 B3 C4').status === 'correct', 'contrapunto: otra solución correcta', checkNotes(spec as never, 'G4 F4 E4 D4 C4 B3 C4'));
  const w = checkNotes(spec as never, 'G3 A3 C4 A3 C4 B3 C4');
  ok(w.status !== 'correct' && /Compases 1–2/.test(w.message), 'contrapunto: señala el compás de la falta', w.message);
  ok(checkNotes(spec as never, 'C B C A C B C').status === 'error', 'contrapunto: pide la octava');
}

// ── Bajo cifrado ──
{
  const rz = (k: number, b: string, f: string[]) => codes(realizeFigures(k, P(b), f));
  ok(rz(0, 'C', []) === 'C E G' && rz(0, 'E', ['6']) === 'E G C' && rz(0, 'G', ['6', '4']) === 'G C E', 'cifrado: 5/3, 6 y 6/4', [rz(0, 'C', []), rz(0, 'E', ['6']), rz(0, 'G', ['6', '4'])]);
  ok(rz(0, 'G', ['7']) === 'G B D F' && rz(0, 'B', ['6', '5']) === 'B D F G' && rz(0, 'D', ['4', '3']) === 'D F G B' && rz(0, 'F', ['4', '2']) === 'F G B D', 'cifrado: 7, 6/5, 4/3 y 4/2', [rz(0, 'G', ['7']), rz(0, 'B', ['6', '5']), rz(0, 'D', ['4', '3']), rz(0, 'F', ['4', '2'])]);
  // En la menor la armadura no trae la sensible: el ♯ solo se refiere a la 3.ª; ♯6 sobre el 2.º grado (vii°6/... en 4/3).
  ok(rz(0, 'E', ['♯']) === 'E G# B' && rz(0, 'E', ['7', '♯']) === 'E G# B D' && rz(0, 'B', ['♯6', '4', '3']) === 'B D E G#', 'cifrado: alteraciones (la sensible en menor)', [rz(0, 'E', ['♯']), rz(0, 'E', ['7', '♯']), rz(0, 'B', ['♯6', '4', '3'])]);
  ok(rz(-3, 'G', ['♮']) === 'G B D' && rz(-1, 'Bb', ['6']) === 'Bb D G' && rz(2, 'C#', ['6', '5']) === 'C# E G A', 'cifrado: con armadura (♮ y bemoles)', [rz(-3, 'G', ['♮']), rz(-1, 'Bb', ['6']), rz(2, 'C#', ['6', '5'])]);
  // Ida y vuelta: el cifrado de un acorde vuelve a dar el mismo acorde.
  for (const [k, ns, inv] of [[0, 'G B D F', 1], [0, 'G B D F', 3], [-3, 'G B D', 0], [-3, 'B D F Ab', 2], [2, 'A C# E G', 1], [0, 'D F# A C', 2], [-1, 'Bb D F', 2]] as [number, string, number][]) {
    const ps = ns.split(' ').map(P), fig = figuresOf(k, ps, inv);
    const back = realizeFigures(k, ps[inv], fig);
    ok(back.length === ps.length && ps.every(q => back.some(b => b.step === q.step && b.alt === q.alt)), `cifrado de ida y vuelta: ${ns} (inv. ${inv}) → ${fig.join('/') || '5/3'}`, codes(back));
  }
  // Grados y dominantes secundarias leídos del cifrado.
  const cs = fbChords(0, false, 'C D G C'.split(' ').map(P), [[], ['♯'], ['7'], []])!;
  ok(cs.map(c => c.deg).join() === '0,1,4,0' && cs[1].secondary === true && !cs[2].secondary, 'cifrado: V/V reconocido', cs.map(c => [c.deg, c.secondary]));
  // Toda realización de voiceProgression cumple el cifrado y las reglas, y la calificación la da por buena.
  let rs = 11;
  const pick = (m: number) => { rs = (rs * 1103515245 + 12345) % 2147483648; return Math.floor(rs / 2147483648 * m); };
  const figs = [[], [], [], ['7'], []];
  const hc = fbChords(0, false, 'C A F G C'.split(' ').map(P), figs)!;
  ok(hc.map(c => c.deg).join() === '0,5,3,4,0', 'cifrado: grados I vi IV V7 I', hc.map(c => c.deg));
  const seen = new Set<string>();
  for (let t = 0; t < 12; t++) {
    const vs = voiceProgression(hc, pick);
    if (!vs) continue;
    const is = checkFb(hc, figs, vs);
    ok(!is.length, 'cifrado: realización de voiceProgression sin faltas', is.map(i => i.text));
    const spec: AnswerSpec = { kind: 'notes', target: [], mode: 'seq', octave: true, fb: { bass: vs.map(v => pcode(v[0])), figs, fifths: 0, minor: false } };
    // Las tres voces de cada acorde, en cualquier orden.
    const ans = vs.map(v => [v[3], v[1], v[2]].map(pcode).join(' ')).join(' ');
    const r = checkNotes(spec as never, ans);
    ok(r.status === 'correct', 'cifrado: se acepta cualquier realización correcta', [ans, r.message]);
    seen.add(ans);
  }
  ok(seen.size >= 2, 'cifrado: hay realizaciones distintas y todas valen', seen.size);
  // Quintas paralelas (bajo–tenor) de I a ii y una 7.ª duplicada: la falta dice el acorde y la regla.
  const sp2: AnswerSpec = { kind: 'notes', target: [], mode: 'seq', octave: true, fb: { bass: ['C3', 'D3'], figs: [[], []], fifths: 0, minor: false } };
  const par = checkNotes(sp2 as never, 'G3 C4 E4 A3 D4 F4');
  ok(par.status !== 'correct' && /quintas paralelas/i.test(par.message) && /acorde 1 al 2/.test(par.message), 'cifrado: quintas paralelas con su acorde', par.message);
  const sp3: AnswerSpec = { kind: 'notes', target: [], mode: 'seq', octave: true, fb: { bass: ['G2', 'C3'], figs: [['7'], []], fifths: 0, minor: false } };
  ok(checkNotes(sp3 as never, 'F3 B3 F4 E3 C4 E4').status !== 'correct', 'cifrado: 7.ª duplicada');
  const foreign = checkNotes(sp2 as never, 'G3 C4 E4 A3 D4 G4');
  ok(foreign.status !== 'correct' && /acorde 2/i.test(foreign.message), 'cifrado: nota ajena al cifrado', foreign.message);
  ok(checkNotes(sp2 as never, 'G C E A D F').status === 'error', 'cifrado: pide la octava');
  ok(checkNotes(sp2 as never, 'G3 C4 E4').status === 'wrong', 'cifrado: número de notas');
}

console.log(fails ? `música: ${fails} de ${total} comprobaciones fallaron` : `música: ${total} comprobaciones correctas`);
if (fails) process.exit(1);
