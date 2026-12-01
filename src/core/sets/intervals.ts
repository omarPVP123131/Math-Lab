// Subconjuntos de ℝ como uniones finitas de intervalos con extremos racionales, en forma canónica:
// intervalos no vacíos, ordenados, disjuntos y sin dos que se toquen (se fusionan). Con esta forma,
// dos conjuntos son iguales si y solo si sus representaciones coinciden: la comparación es exacta.
import { Q } from '../numbers/rational';

/** Extremo de un intervalo: `null` representa −∞ (a la izquierda) o +∞ (a la derecha). */
export interface Interval { lo: Q | null; loC: boolean; hi: Q | null; hiC: boolean }
export type RealSet = Interval[];

export const EMPTY: RealSet = [];
export const REALS: RealSet = [{ lo: null, loC: false, hi: null, hiC: false }];

export const closed = (a: Q, b: Q): Interval => ({ lo: a, loC: true, hi: b, hiC: true });
export const open = (a: Q | null, b: Q | null): Interval => ({ lo: a, loC: false, hi: b, hiC: false });
export const point = (a: Q): Interval => ({ lo: a, loC: true, hi: a, hiC: true });
export const iv = (lo: Q | null, loC: boolean, hi: Q | null, hiC: boolean): Interval => ({ lo, loC: lo !== null && loC, hi, hiC: hi !== null && hiC });

function emptyInterval(i: Interval): boolean {
  if (i.lo === null || i.hi === null) return false;
  const c = i.lo.cmp(i.hi);
  return c > 0 || (c === 0 && !(i.loC && i.hiC));
}

/** Compara extremos izquierdos (−∞ primero; a igual valor, el cerrado empieza antes). */
function cmpLo(a: Interval, b: Interval): number {
  if (a.lo === null || b.lo === null) return a.lo === b.lo ? 0 : a.lo === null ? -1 : 1;
  return a.lo.cmp(b.lo) || (a.loC === b.loC ? 0 : a.loC ? -1 : 1);
}

/** ¿El intervalo `b`, que empieza no antes que `a`, se solapa con `a` o lo continúa sin hueco? */
function joins(a: Interval, b: Interval): boolean {
  if (a.hi === null || b.lo === null) return true;
  const c = b.lo.cmp(a.hi);
  return c < 0 || (c === 0 && (a.hiC || b.loC));
}

/** Extremo derecho mayor de dos (con +∞ y el cerrado ganando a igual valor). */
function maxHi(a: Interval, b: Interval): Pick<Interval, 'hi' | 'hiC'> {
  if (a.hi === null || b.hi === null) return { hi: null, hiC: false };
  const c = a.hi.cmp(b.hi);
  if (c !== 0) return c > 0 ? { hi: a.hi, hiC: a.hiC } : { hi: b.hi, hiC: b.hiC };
  return { hi: a.hi, hiC: a.hiC || b.hiC };
}

/** Forma canónica: descarta vacíos, ordena y fusiona intervalos que se solapan o se tocan. */
export function normalize(list: readonly Interval[]): RealSet {
  const xs = list.filter(i => !emptyInterval(i)).map(i => iv(i.lo, i.loC, i.hi, i.hiC)).sort(cmpLo);
  const out: Interval[] = [];
  for (const x of xs) {
    const last = out[out.length - 1];
    if (last && joins(last, x)) out[out.length - 1] = { ...last, ...maxHi(last, x) };
    else out.push(x);
  }
  return out;
}

export const union = (...sets: RealSet[]): RealSet => normalize(sets.flat());

/** Complemento en ℝ. */
export function complement(s: RealSet): RealSet {
  const c = normalize(s);
  const out: Interval[] = [];
  let lo: Q | null = null; let loC = false; let started = false;
  for (const i of c) {
    if (i.lo !== null) out.push(iv(started ? lo : null, loC, i.lo, !i.loC));
    else if (!started) { /* empieza en −∞: no hay hueco antes */ }
    started = true; lo = i.hi; loC = !i.hiC;
    if (i.hi === null) return normalize(out);
  }
  out.push(iv(started ? lo : null, loC, null, false));
  return normalize(out);
}

export const intersection = (a: RealSet, b: RealSet): RealSet => complement(union(complement(a), complement(b)));
export const difference = (a: RealSet, b: RealSet): RealSet => intersection(a, complement(b));

const sameQ = (a: Q | null, b: Q | null) => (a === null || b === null ? a === b : a.eq(b));
export function equals(a: RealSet, b: RealSet): boolean {
  const x = normalize(a), y = normalize(b);
  return x.length === y.length && x.every((i, k) => sameQ(i.lo, y[k].lo) && sameQ(i.hi, y[k].hi) && i.loC === y[k].loC && i.hiC === y[k].hiC);
}
export const subset = (a: RealSet, b: RealSet): boolean => equals(difference(a, b), EMPTY);
export const contains = (s: RealSet, x: Q): boolean => subset([point(x)], s);

/** Mismos extremos, ignorando si cada uno está incluido (para orientar al corregir). */
export function sameEndpoints(a: RealSet, b: RealSet): boolean {
  const ends = (s: RealSet) => normalize(s).map(i => `${i.lo ?? '-inf'}|${i.hi ?? 'inf'}`).join(';');
  return ends(a) === ends(b);
}

/** Puntos aislados que faltan para cubrir ℝ, si el conjunto es ℝ menos un número finito de puntos. */
function missingPoints(s: RealSet): Q[] | null {
  const c = complement(s);
  return c.length && c.every(i => i.lo !== null && i.hi !== null && i.lo.eq(i.hi)) ? c.map(i => i.lo!) : null;
}

const endTex = (q: Q | null, side: 'lo' | 'hi') => (q === null ? (side === 'lo' ? '-\\infty' : '\\infty') : q.tex());

/** LaTeX canónico: ∅, ℝ, ℝ \ {a, b}, o intervalos y puntos unidos con ∪. */
export function toTex(s: RealSet): string {
  const c = normalize(s);
  if (!c.length) return '\\varnothing';
  if (c.length === 1 && c[0].lo === null && c[0].hi === null) return '\\mathbb{R}';
  const miss = missingPoints(c);
  if (miss) return `\\mathbb{R}\\setminus\\{${miss.map(q => q.tex()).join(', ')}\\}`;
  const parts: string[] = [];
  let pts: Q[] = [];
  const flush = () => { if (pts.length) parts.push(`\\{${pts.map(q => q.tex()).join(', ')}\\}`); pts = []; };
  for (const i of c) {
    if (i.lo !== null && i.hi !== null && i.lo.eq(i.hi)) { pts.push(i.lo); continue; }
    flush();
    parts.push(`${i.loC ? '[' : '('}${endTex(i.lo, 'lo')},\\ ${endTex(i.hi, 'hi')}${i.hiC ? ']' : ')'}`);
  }
  flush();
  return parts.join(' \\cup ');
}

/** Texto plano equivalente (modo sin interfaz y descripciones). */
export function toPlain(s: RealSet): string {
  const c = normalize(s);
  if (!c.length) return '∅';
  if (c.length === 1 && c[0].lo === null && c[0].hi === null) return 'ℝ';
  const miss = missingPoints(c);
  if (miss) return `ℝ \\ {${miss.map(String).join(', ')}}`;
  return c.map(i => (i.lo !== null && i.hi !== null && i.lo.eq(i.hi)) ? `{${i.lo}}`
    : `${i.loC ? '[' : '('}${i.lo === null ? '-∞' : String(i.lo)}, ${i.hi === null ? '∞' : String(i.hi)}${i.hiC ? ']' : ')'}`).join(' ∪ ');
}
