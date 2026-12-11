// Verificación de respuestas con notas (Teoría musical). La ortografía cuenta: una nota enarmónica
// (Do♯ en lugar de Re♭) suena igual pero no es la respuesta, y el mensaje lo explica.
import type { AnswerSpec } from '../domain/types';
import type { CheckResult } from './check';
import { N, P, keyOfFifths, parseNotes, pc, pcode, type FullPitch, type Pitch } from '../core/music/theory';
import { checkCp, cpLength } from '../core/music/counterpoint';
import { checkFb, fbChords, groupUpper } from '../core/music/figured';

type NotesSpec = Extract<AnswerSpec, { kind: 'notes' }>;

const key = (p: Pitch, oct: boolean) => pcode(oct ? p : { step: p.step, alt: p.alt });
const sound = (p: Pitch, oct: boolean) => `${pc(p)}${oct ? `/${p.oct}` : ''}`;
const count = (n: number) => `${n} ${n === 1 ? 'nota' : 'notas'}`;
const list = (ps: Pitch[]) => ps.map(p => N(p)).join(', ');

export function checkNotes(spec: NotesSpec, text: string): CheckResult {
  let got: Pitch[];
  try { got = parseNotes(text); } catch (e) { return { status: 'error', message: (e as Error).message }; }
  const want = spec.target.map(P);
  if (!got.length && want.length) return { status: 'error', message: 'Escribe las notas, separadas por espacios o comas.' };
  if (spec.octave && got.some(p => p.oct === undefined)) return { status: 'error', message: 'Indica también la octava de cada nota (do central = Do4), por ejemplo «Sol4» o «G4».' };
  const oct = spec.octave;
  if (spec.cp) return checkCounterpoint(spec.cp, got as FullPitch[]);
  if (spec.fb) return checkFigured(spec.fb, got as FullPitch[]);
  // Solo en las escalas: si se escribe la tónica al final, se acepta (la escala «completa» hasta la octava;
  // con octava, la tónica debe ir una octava arriba de la inicial).
  if (spec.scale && spec.mode === 'seq' && want.length && got.length === want.length + 1) {
    const last = got[got.length - 1], top = oct ? { ...want[0], oct: want[0].oct! + 1 } : want[0];
    if (key(last, oct) === key(top, oct)) got = got.slice(0, -1);
  }
  if (spec.mode === 'chord' && oct) {
    // Bajo: la nota más grave; el resto, sin importar el orden ni la octava.
    const low = [...got].sort((a, b) => (a.oct! * 7 + a.step) - (b.oct! * 7 + b.step))[0];
    got = [low, ...got.filter(p => p !== low)];
  }
  const gk = got.map(p => key(p, oct)), wk = want.map(p => key(p, oct));
  const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);
  const sorted = (a: string[]) => [...a].sort();
  // En un acorde sin octava solo importan las clases de nota (sin repetir) y cuál va en el bajo.
  const uniq = (a: string[]) => [...new Set(a)];
  if (spec.mode === 'seq' ? same(gk, wk)
    : spec.mode === 'set' ? same(sorted(uniq(gk)), sorted(wk)) && uniq(gk).length === gk.length
      : gk[0] === wk[0] && same(sorted(uniq(oct ? gk.map(k => k.replace(/-?\d+$/, '')) : gk)), sorted(uniq(oct ? wk.map(k => k.replace(/-?\d+$/, '')) : wk)))) {
    return { status: 'correct', message: '¡Correcto!' };
  }
  if (!want.length) return { status: 'wrong', message: 'No es correcto: no lleva ninguna alteración. Escribe «ninguna».' };
  const gs = got.map(p => sound(p, oct)), ws = want.map(p => sound(p, oct));
  // Mismos sonidos, otra ortografía.
  const sameSound = spec.mode === 'seq' ? same(gs, ws) : same(sorted(gs), sorted(ws));
  if (sameSound) return { status: 'partial', message: `Suenan igual, pero la ortografía no es la correcta: ${want.length === 1 ? 'la nota es' : 'las notas son'} ${list(want)}. Cada nota debe llevar el nombre que le corresponde (enarmonía).` };
  if (oct) {
    const g2 = got.map(p => key(p, false)), w2 = want.map(p => key(p, false));
    const okNames = spec.mode === 'seq' ? same(g2, w2) : same(sorted(g2), sorted(w2));
    if (okNames) return { status: 'partial', message: 'Los nombres de las notas son correctos, pero no la octava de alguna: recuerda que el do central es Do4 (C4).' };
  }
  if (spec.mode !== 'seq' && got.length !== want.length && spec.mode !== 'chord') return { status: 'wrong', message: `No es correcto: se ${want.length === 1 ? 'espera' : 'esperan'} ${count(want.length)} y escribiste ${count(got.length)}.` };
  if (spec.mode === 'seq') {
    if (got.length !== want.length) return { status: 'wrong', message: `No es correcto: se ${want.length === 1 ? 'espera' : 'esperan'} ${count(want.length)} y escribiste ${count(got.length)}.` };
    if (same(sorted(gk), sorted(wk))) return { status: 'partial', message: 'Son las notas correctas, pero no en el orden que se pide.' };
    const bad = wk.map((w, i) => (w === gk[i] ? -1 : i)).filter(i => i >= 0);
    const ord = bad.map(i => `${i + 1}.ª`);
    return { status: bad.length < want.length ? 'partial' : 'wrong', message: bad.length < want.length ? `Vas bien, pero ${ord.length === 1 ? `la ${ord[0]} nota no es correcta` : `las notas ${ord.slice(0, -1).join(', ')} y ${ord[ord.length - 1]} no son correctas`}.` : 'No es correcto: ninguna nota está en su lugar.' };
  }
  if (spec.mode === 'chord') {
    const g2 = uniq(gk.map(k => k.replace(/-?\d+$/, ''))), w2 = uniq(wk.map(k => k.replace(/-?\d+$/, '')));
    if (same(sorted(g2), sorted(w2))) return { status: 'partial', message: `Son las notas del acorde, pero el bajo (la nota más grave) debe ser ${N(want[0].oct === undefined ? want[0] : { step: want[0].step, alt: want[0].alt })}.` };
  }
  const hits = gk.filter(k => wk.includes(k)).length;
  return { status: hits ? 'partial' : 'wrong', message: hits ? `${hits === 1 ? 'Una nota es correcta' : `${hits} notas son correctas`}, pero no todas.` : 'No es correcto.' };
}

/**
 * Contrapunto: vale cualquier solución que cumpla las reglas de la especie. Si hay faltas, se señalan las
 * primeras con su compás (parcial si son pocas y el número de notas es el correcto).
 */
function checkCounterpoint(c: NonNullable<NotesSpec['cp']>, got: FullPitch[]): CheckResult {
  const task = { key: keyOfFifths(c.fifths, c.minor), cf: c.cf.map(P) as FullPitch[], species: c.species, above: c.above, ...(c.rhythm ? { rhythm: c.rhythm } : {}) };
  const L = cpLength(c.species, task.cf.length, c.rhythm);
  if (got.length !== L) return { status: 'wrong', message: `No es correcto: se ${L === 1 ? 'espera' : 'esperan'} ${count(L)} y escribiste ${count(got.length)}.` };
  const issues = checkCp(task, got);
  if (!issues.length) return { status: 'correct', message: '¡Correcto! Tu contrapunto cumple todas las reglas de la especie.' };
  const shown = issues.slice(0, 3).map(i => i.text).join(' ');
  const more = issues.length > 3 ? ` (y ${issues.length - 3} ${issues.length - 3 === 1 ? 'falta más' : 'faltas más'})` : '';
  return { status: issues.length <= 2 ? 'partial' : 'wrong', message: `${issues.length === 1 ? 'Tiene una falta' : `Tiene ${issues.length} faltas`}: ${shown}${more}` };
}

/**
 * Bajo cifrado: se escriben tenor, contralto y soprano de cada acorde (tres notas por acorde, en cualquier orden).
 * Vale cualquier realización que cumpla las reglas; si no, se dicen las primeras faltas con su acorde.
 */
function checkFigured(f: NonNullable<NotesSpec['fb']>, got: FullPitch[]): CheckResult {
  const bass = f.bass.map(P) as FullPitch[];
  const n = bass.length;
  const vs = groupUpper(bass, got);
  if (!vs) return { status: 'wrong', message: `No es correcto: se esperan ${count(3 * n)} (tenor, contralto y soprano de cada uno de los ${n} acordes) y escribiste ${count(got.length)}.` };
  const cs = fbChords(f.fifths, f.minor, bass, f.figs);
  if (!cs) return { status: 'error', message: 'No se pudo leer el cifrado de este ejercicio.' };
  const issues = checkFb(cs, f.figs, vs);
  if (!issues.length) return { status: 'correct', message: '¡Correcto! Tu realización cumple el cifrado y las reglas de la conducción de voces.' };
  const shown = issues.slice(0, 3).map(i => i.text).join(' ');
  const more = issues.length > 3 ? ` (y ${issues.length - 3} ${issues.length - 3 === 1 ? 'falta más' : 'faltas más'})` : '';
  return { status: issues.length <= 2 ? 'partial' : 'wrong', message: `${issues.length === 1 ? 'Tiene una falta' : `Tiene ${issues.length} faltas`}: ${shown}${more}` };
}
