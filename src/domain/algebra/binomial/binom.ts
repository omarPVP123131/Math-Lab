// Utilidades del teorema del binomio: números combinatorios exactos (bigint), binomios
// (A·x^e1 + B·x^e2)^n con exponentes enteros (también negativos) y su LaTeX.
import { Q } from '../../../core/numbers/rational';
import type { Trap } from '../../types';

export const q = (n: number | bigint, d: number | bigint = 1) => Q.of(n, d);

/** n! exacto. */
export function fact(n: number): bigint {
  let r = 1n;
  for (let i = 2; i <= n; i++) r *= BigInt(i);
  return r;
}

/** Número combinatorio C(n, k) exacto; 0 fuera de 0 ≤ k ≤ n. */
export function C(n: number, k: number): bigint {
  if (k < 0 || k > n || n < 0) return 0n;
  k = Math.min(k, n - k);
  let r = 1n;
  for (let i = 1; i <= k; i++) r = (r * BigInt(n - k + i)) / BigInt(i);
  return r;
}
export const Cq = (n: number, k: number) => Q.of(C(n, k));

/** LaTeX de un número combinatorio. */
export const binom = (n: number | string, k: number | string) => `\\binom{${n}}{${k}}`;

/** Binomio (A·x^e1 + B·x^e2)^n. */
export interface Bin { A: Q; e1: number; B: Q; e2: number; n: number }

/** Exponente de x en el término k (desde 0): e1(n − k) + e2·k. */
export const expAt = (b: Bin, k: number) => b.e1 * (b.n - k) + b.e2 * k;
/** Coeficiente del término k (desde 0): C(n, k)·A^(n−k)·B^k. */
export const coefAt = (b: Bin, k: number) => Cq(b.n, k).mul(b.A.pow(b.n - k)).mul(b.B.pow(k));

/** Índice k (desde 0) del término con x^r, o null si ningún término tiene ese exponente. */
export function kFor(b: Bin, r: number): number | null {
  for (let k = 0; k <= b.n; k++) if (expAt(b, k) === r) return k;
  return null;
}
/** Coeficiente de x^r en el desarrollo (0 si no aparece). Suma por si varios términos dieran el mismo exponente. */
export function coefOf(b: Bin, r: number): Q {
  let s = Q.ZERO;
  for (let k = 0; k <= b.n; k++) if (expAt(b, k) === r) s = s.add(coefAt(b, k));
  return s;
}

/** x^e en LaTeX (e ≥ 1). */
const xp = (e: number, v = 'x') => (e === 1 ? v : `${v}^{${e}}`);

/** Monomio c·x^e en LaTeX, con su signo (c ≠ 0); los exponentes negativos se escriben como fracción. */
export function mono(c: Q, e: number, v = 'x'): string {
  if (e === 0) return c.tex();
  const s = c.sign() < 0 ? '-' : '', a = c.abs();
  if (e < 0) {
    // c/x^k: el numerador de c arriba y su denominador junto a la potencia
    const num = a.n.toString(), den = a.d === 1n ? xp(-e, v) : `${a.d}${xp(-e, v)}`;
    return `${s}\\frac{${num}}{${den}}`;
  }
  if (a.isOne()) return `${s}${xp(e, v)}`;
  return `${s}${a.tex()}${xp(e, v)}`;
}

/** Suma de dos monomios: «2x^{2} - \frac{1}{x}». */
export function sum2(c1: Q, e1: number, c2: Q, e2: number, v = 'x'): string {
  const m2 = mono(c2, e2, v);
  return `${mono(c1, e1, v)} ${m2.startsWith('-') ? `- ${m2.slice(1)}` : `+ ${m2}`}`;
}

/** LaTeX del binomio elevado: «\left(2x^{2} - \frac{1}{x}\right)^{9}». */
export const binTex = (b: Bin, v = 'x') => `\\left(${sum2(b.A, b.e1, b.B, b.e2, v)}\\right)^{${b.n}}`;

/** Paréntesis si el valor es negativo o fraccionario (para potencias y productos). */
export const par = (x: Q) => (x.sign() < 0 || !x.isInt() ? `\\left(${x.tex()}\\right)` : x.tex());

/** Término general T_{k+1} = C(n,k)·(A x^e1)^(n−k)·(B x^e2)^k en LaTeX, con k concreto. */
export function termMath(b: Bin, k: number, v = 'x'): string {
  const f1 = mono(b.A, b.e1, v), f2 = mono(b.B, b.e2, v);
  const w = (f: string, p: number) => (p === 0 ? '' : p === 1 ? (f.startsWith('-') ? `\\left(${f}\\right)` : f) : `\\left(${f}\\right)^{${p}}`);
  const parts = [binom(b.n, k), w(f1, b.n - k), w(f2, k)].filter(Boolean);
  return parts.join('\\,');
}

/** Término general simbólico con k. */
export function generalTerm(b: Bin, v = 'x'): string {
  const f1 = mono(b.A, b.e1, v), f2 = mono(b.B, b.e2, v);
  return `T_{k+1} = ${binom(b.n, 'k')}\\left(${f1}\\right)^{${b.n} - k}\\left(${f2}\\right)^{k}`;
}

/** Exponente de x en el término general como expresión en k: «18 - 3k». */
export function expInK(b: Bin): string {
  const c0 = b.e1 * b.n, c1 = b.e2 - b.e1; // e1(n − k) + e2 k = e1 n + (e2 − e1) k
  const kk = c1 === 0 ? '' : `${Math.abs(c1) === 1 ? '' : Math.abs(c1)}k`;
  if (c0 === 0) return c1 === 0 ? '0' : `${c1 < 0 ? '-' : ''}${kk}`;
  return c1 === 0 ? `${c0}` : `${c0} ${c1 < 0 ? '-' : '+'} ${kk}`;
}

/** Quita trampas iguales a la respuesta o repetidas. */
export function distinct(answer: Q, traps: Trap<Q>[]): Trap<Q>[] {
  const out: Trap<Q>[] = [];
  for (const t of traps) if (!t.value.eq(answer) && !out.some(o => o.value.eq(t.value))) out.push(t);
  return out;
}

/** Números de la forma a + b√s (s libre de cuadrados), con aritmética exacta. */
export interface Surd { a: Q; b: Q }
export const smul = (x: Surd, y: Surd, s: number): Surd => ({ a: x.a.mul(y.a).add(x.b.mul(y.b).mul(q(s))), b: x.a.mul(y.b).add(x.b.mul(y.a)) });
export function spow(x: Surd, n: number, s: number): Surd {
  let r: Surd = { a: Q.ONE, b: Q.ZERO };
  for (let i = 0; i < n; i++) r = smul(r, x, s);
  return r;
}

/** Máximo común divisor (enteros no negativos). */
export const gcd = (a: bigint, b: bigint): bigint => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));
