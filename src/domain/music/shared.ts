// Utilidades de los generadores de Teoría musical: claves, posiciones en el pentagrama, pentagramas del
// enunciado, opciones múltiples y el envoltorio de niveles (Básico = nivel 0 escrito a mano).
import type { AnswerSpec, AudioSpec, Clef, Dur, Exercise, Generator, StaffCol, StaffSpec, Step, Tier, Topic } from '../types';
import type { Rng } from '../rng';
import { N, dia, fromDia, keyAlt, pcode, type FullPitch, type Pitch } from '../../core/music/theory';

/** Nivel interno: 0 = Básico, 1 = Normal, 2 = Intermedio, 3 = Difícil. */
export type Level = 0 | 1 | 2 | 3;
export type Body = Omit<Exercise, 'type' | 'seed' | 'difficulty'>;

/** Generador de música: `make` recibe el nivel (0–3) y puede devolver null para reintentar. */
export function musicGen(o: { id: string; topic: Topic; title: string; description: string; make(r: Rng, lv: Level): Body | null }): Generator {
  const run = (r: Rng, lv: Level, seed: number, d: Tier): Exercise => {
    for (let i = 0; i < 80; i++) { const b = o.make(r, lv); if (b) return { type: o.id, seed, difficulty: d, ...b }; }
    throw new Error(`${o.id}: no se pudo generar el ejercicio (nivel ${lv})`);
  };
  return {
    id: o.id, topic: o.topic, title: o.title, description: o.description,
    generate: (r, d, seed) => run(r, d as Level, seed, d),
    generateBasic: (r, seed) => run(r, 0, seed, 1),
  };
}

// ── Claves ───────────────────────────────────────────────────────────────────

/** Posición diatónica de la 1.ª línea (la de abajo) en cada clave (C4 = 28). */
export const CLEF_BOTTOM: Record<Clef, number> = { treble: 30, french: 32, bass: 18, baritone: 20, soprano: 28, mezzo: 26, alto: 24, tenor: 22 };
export const CLEF_NAME: Record<Clef, string> = {
  treble: 'clave de sol', french: 'clave de sol en primera línea', bass: 'clave de fa', baritone: 'clave de fa en tercera línea',
  soprano: 'clave de do en primera línea', mezzo: 'clave de do en segunda línea', alto: 'clave de do en tercera línea', tenor: 'clave de do en cuarta línea',
};
/** Línea de la clave (en la que se apoya su nota) y la nota que nombra. */
export const CLEF_LINE: Record<Clef, { line: number; note: string }> = {
  treble: { line: 2, note: 'G4' }, french: { line: 1, note: 'G4' }, bass: { line: 4, note: 'F3' }, baritone: { line: 3, note: 'F3' },
  soprano: { line: 1, note: 'C4' }, mezzo: { line: 2, note: 'C4' }, alto: { line: 3, note: 'C4' }, tenor: { line: 4, note: 'C4' },
};
/** Nombre completo, con la línea: «clave de sol en segunda línea». */
export const clefFull = (c: Clef) => c === 'treble' ? 'clave de sol en segunda línea' : c === 'bass' ? 'clave de fa en cuarta línea' : CLEF_NAME[c];

/** Posición en el pentagrama: 0 = 1.ª línea, 1 = 1.er espacio, …, 8 = 5.ª línea; negativas, debajo. */
export const staffPos = (p: FullPitch, clef: Clef) => dia(p) - CLEF_BOTTOM[clef];
export const atPos = (pos: number, clef: Clef, alt = 0): FullPitch => fromDia(pos + CLEF_BOTTOM[clef], alt);
const ORD_F = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta'];
const ORD_M = ['primer', 'segundo', 'tercer', 'cuarto'];
/** «segunda línea», «tercer espacio», «primera línea adicional inferior», «espacio sobre la quinta línea». */
export function posName(pos: number): string {
  if (pos >= 0 && pos <= 8) return pos % 2 === 0 ? `${ORD_F[pos / 2]} línea` : `${ORD_M[(pos - 1) / 2]} espacio`;
  if (pos === -1) return 'espacio bajo la primera línea';
  if (pos === 9) return 'espacio sobre la quinta línea';
  if (pos < 0) { const k = Math.floor(-pos / 2); return -pos % 2 === 0 ? `${ORD_F[k - 1]} línea adicional inferior` : `espacio bajo la ${ORD_F[k - 1]} línea adicional inferior`; }
  const k = Math.floor((pos - 8) / 2);
  return (pos - 8) % 2 === 0 ? `${ORD_F[k - 1]} línea adicional superior` : `espacio sobre la ${ORD_F[k - 1]} línea adicional superior`;
}
/** «en la segunda línea», «en el primer espacio», «en el espacio bajo la primera línea». */
export const enPos = (pos: number) => { const n = posName(pos); return /^(primer|segundo|tercer|cuarto) espacio|^espacio/.test(n) ? `en el ${n}` : `en la ${n}`; };
/** Posiciones de las alteraciones de la armadura (0 = 1.ª línea) en clave de sol; las demás se derivan. */
const SHARP_TREBLE = [8, 5, 9, 6, 3, 7, 4];
const FLAT_TREBLE = [4, 7, 3, 6, 2, 5, 1];
export function keyPositions(clef: Clef, k: number): number[] {
  const n = Math.abs(k), sharp = k > 0;
  if (clef === 'tenor') return (sharp ? [2, 6, 3, 7, 4, 8, 5] : [5, 8, 4, 7, 3, 6, 2]).slice(0, n);
  const base = (sharp ? SHARP_TREBLE : FLAT_TREBLE).slice(0, n);
  // Desplazamiento desde la clave de sol (1.ª línea = Mi4, posición 30): la misma nota en la otra clave.
  const shift = ((((30 - CLEF_BOTTOM[clef]) % 7) + 7 + 3) % 7) - 3;
  // Se conserva el dibujo de la clave de sol, desplazado al nombre de cada nota y dentro del pentagrama.
  return base.map(p => { let q = p + shift; while (q > 9) q -= 7; while (q < 0) q += 7; return q; });
}

/** Notas de la armadura con la octava en que se escriben en la clave (en orden: Fa♯5 Do♯5… en clave de sol). */
export const keyPitches = (clef: Clef, k: number): FullPitch[] => keyPositions(clef, k).map(pos => atPos(pos, clef, k > 0 ? 1 : -1));
/** Coloca las notas en orden ascendente: la primera en la octava `oct` y cada una, la más cercana por encima de la anterior. */
export function stackUp(ps: Pitch[], oct: number): FullPitch[] {
  const out: FullPitch[] = [];
  for (const p of ps) {
    let q: FullPitch = { step: p.step, alt: p.alt, oct: out.length ? out[out.length - 1].oct : oct };
    while (out.length && dia(q) <= dia(out[out.length - 1])) q = { ...q, oct: q.oct + 1 };
    out.push(q);
  }
  return out;
}
/** Igual, hacia abajo: cada nota, la más cercana por debajo de la anterior. */
export function stackDown(ps: Pitch[], oct: number): FullPitch[] {
  const out: FullPitch[] = [];
  for (const p of ps) {
    let q: FullPitch = { step: p.step, alt: p.alt, oct: out.length ? out[out.length - 1].oct : oct };
    while (out.length && dia(q) >= dia(out[out.length - 1])) q = { ...q, oct: q.oct - 1 };
    out.push(q);
  }
  return out;
}
/** Recordatorio de la octava para los enunciados. */
export const OCT_NOTE = 'Escribe cada nota con su octava (índice científico: el do central es Do4).';
/** Intervalo de posiciones razonable según el nivel (líneas adicionales en Normal y más allá). */
export const RANGE: Record<Level, [number, number]> = { 0: [0, 8], 1: [-3, 11], 2: [-4, 12], 3: [-6, 14] };

// ── Pentagramas del enunciado ────────────────────────────────────────────────

/** Notas sucesivas (o un acorde con `chord`) en una clave. */
export function staffOf(clef: Clef, notes: (FullPitch | string)[], o: { key?: number; dur?: Dur; chord?: boolean; labels?: string[]; caption?: string; marks?: number[] } = {}): StaffSpec {
  const codes = notes.map(p => typeof p === 'string' ? p : pcode(p));
  const cols: StaffCol[] = o.chord
    ? [{ n: codes.map((p, i) => ({ p, ...(o.marks?.includes(i) ? { mark: true } : {}) })), dur: o.dur ?? 'w', ...(o.labels?.[0] ? { label: o.labels[0] } : {}) }]
    : codes.map((p, i) => ({ n: [{ p, ...(o.marks?.includes(i) ? { mark: true } : {}) }], dur: o.dur ?? 'w', ...(o.labels?.[i] ? { label: o.labels[i] } : {}) }));
  return { clefs: [clef], ...(o.key ? { key: o.key } : {}), cols, ...(o.caption ? { caption: o.caption } : {}) };
}
/** Audio de notas sucesivas (melódico) o simultáneas (armónico). */
export function audioOf(notes: FullPitch[], harmonic: boolean, label?: string, beats = 1.2): AudioSpec {
  const ps = notes.map(p => pcode(p));
  return { events: harmonic ? [{ p: ps, t: 0, d: beats * 2.5 }] : ps.map((p, i) => ({ p: [p], t: i * beats, d: beats * 0.95 })), bpm: 80, ...(label ? { label } : {}) };
}

/** Altura con la alteración que pide la armadura (sin armadura, natural). */
export const inKey = (pos: number, clef: Clef, key = 0): FullPitch => { const p = atPos(pos, clef); return { ...p, alt: keyAlt(key, p.step) }; };

// ── Respuestas ───────────────────────────────────────────────────────────────

/** Opción múltiple: la correcta y hasta `max − 1` distractores distintos, barajados (a, b, c…). */
export function choice(r: Rng, correct: string, wrong: string[], max = 5): { answer: Extract<AnswerSpec, { kind: 'choice' }>; id: string } {
  const ws = [...new Set(wrong.filter(w => w !== correct))];
  const pickW = ws.length > max - 1 ? r.sample(ws, max - 1) : ws;
  const all = r.shuffle([correct, ...pickW]);
  const options = all.map((label, i) => ({ id: 'abcdefgh'[i], label }));
  const id = options[all.indexOf(correct)].id;
  return { answer: { kind: 'choice', options, correct: id }, id };
}
/** Texto en una fórmula (la respuesta final): sin caracteres especiales de LaTeX. */
export const txt = (s: string) => s.replace(/[#$%&_{}]/g, '').split('ª').map(x => `\\text{${x}}`).join('^{\\text{a}}');
/** Texto con marcas de nota (⟪C#⟫) para una fórmula: el texto va en \\text y las notas quedan como marcas. */
export const mixTex = (s: string) => s.split(/(⟪[^⟫]*⟫)/).map(part => part.startsWith('⟪') ? part : part ? txt(part) : '').join('');
/** Notas para la respuesta final (fórmula): «⟪C#4⟫,\ ⟪E4⟫». */
export const notesTex = (ps: Pitch[]) => ps.length ? ps.map(p => N(p)).join(',\\ ') : txt('ninguna');
export const notesList = (ps: Pitch[]) => ps.map(p => N(p)).join(', ');
/** Respuesta con notas. */
export function notesAnswer(ps: Pitch[], mode: 'seq' | 'set' | 'chord', octave: boolean, input?: { clef: Clef; key?: number }, label?: string): Extract<AnswerSpec, { kind: 'notes' }> {
  return { kind: 'notes', target: ps.map(p => pcode(octave ? p : { step: p.step, alt: p.alt })), mode, octave, ...(input ? { input } : {}), ...(label ? { label } : {}) };
}
export const step = (text: string, extra: Partial<Step> = {}): Step => ({ text, ...extra });
export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
