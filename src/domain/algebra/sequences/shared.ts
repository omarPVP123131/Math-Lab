// Progresiones aritméticas con racionales exactos: términos, término general, sumas y su LaTeX.
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { ExpSum } from '../../../core/numbers/expsum';
import { RatFn } from '../../../core/numbers/ratfn';
import { PolyExp } from '../../../core/numbers/polyexp';
import type { Rng } from '../../rng';
import type { Trap } from '../../types';

export const q = (n: number | bigint, d: number | bigint = 1) => Q.of(n, d);

/** a_n = a_1 + (n − 1)·d */
export const nth = (a1: Q, d: Q, n: number) => a1.add(d.mul(q(n - 1)));
/** Término general como polinomio en n: d·n + (a_1 − d). */
export const generalTerm = (a1: Q, d: Q) => new Poly([a1.sub(d), d]);
/** S_n = n(a_1 + a_n)/2 */
export const sumN = (a1: Q, d: Q, n: number) => q(n).mul(a1.add(nth(a1, d, n))).div(q(2));
/** S_n como polinomio en n: (d/2)·n² + (a_1 − d/2)·n. */
export const sumPoly = (a1: Q, d: Q) => new Poly([Q.ZERO, a1.sub(d.div(q(2))), d.div(q(2))]);

/** Factor entre paréntesis si es negativo o fraccionario: «(-3)», «\left(\frac{3}{2}\right)». */
export const par = (x: Q) => (x.sign() < 0 || !x.isInt() ? `\\left(${x.tex()}\\right)` : x.tex());
/** Sumando con su signo: «+ 4», «- 4». */
export const plus = (x: Q) => (x.sign() < 0 ? `- ${x.neg().tex()}` : `+ ${x.tex()}`);
/** Resta con su signo: «- 4», «+ 4» (si x es negativo), «- 0». */
export const minus = (x: Q) => (x.sign() < 0 ? `+ ${x.neg().tex()}` : `- ${x.tex()}`);
/** Primeros términos con puntos suspensivos: «3,\ 7,\ 11,\ \dots». */
export const listTex = (xs: Q[], dots = true) => xs.map(x => x.tex()).join(',\\ ') + (dots ? ',\\ \\dots' : '');
export const terms = (a1: Q, d: Q, k: number) => Array.from({ length: k }, (_, i) => nth(a1, d, i + 1));

/** Diferencia no nula en [−m, m] (entera) */
export const diff = (r: Rng, m: number) => q(r.nz(-m, m));

/** Paso de la diferencia: «d = a_2 - a_1 = 7 - 3 = 4». */
export const diffMath = (a1: Q, a2: Q, d: Q) => `d = a_2 - a_1 = ${a2.tex()} ${minus(a1)} = ${d.tex()}`;

/** Cálculo de un término: «a_{40} = 3 + (40 - 1)\cdot 4 = 3 + 39\cdot 4 = 159». */
export function nthMath(a1: Q, d: Q, n: number): string {
  const v = nth(a1, d, n);
  return `a_{${n}} = a_1 + (${n} - 1)\\,d = ${a1.tex()} + ${n - 1}\\cdot ${par(d)} = ${v.tex()}`;
}

/** «4n - 1» con la forma desarrollada de a_1 + (n - 1)d. */
export function generalTermMath(a1: Q, d: Q): string {
  return `a_n = a_1 + (n - 1)\\,d = ${a1.tex()} + (n - 1)\\cdot ${par(d)} = ${generalTerm(a1, d).tex()}`;
}

/**
 * Trampas útiles: se descartan las que coinciden con la respuesta y las repetidas (con ciertos
 * datos dos errores distintos dan el mismo valor; se conserva el primer mensaje).
 */
export function distinctTraps<T extends Q | Poly | ExpSum | RatFn | PolyExp>(answer: T, list: Trap<T>[]): Trap<T>[] {
  const same = (a: T, b: T) => (a instanceof Poly ? a.equals(b as Poly) : a instanceof ExpSum || a instanceof RatFn || a instanceof PolyExp ? a.equals(b) : (a as Q).eq(b as Q));
  const out: Trap<T>[] = [];
  for (const t of list) if (!same(t.value, answer) && !out.some(o => same(o.value, t.value))) out.push(t);
  return out;
}
