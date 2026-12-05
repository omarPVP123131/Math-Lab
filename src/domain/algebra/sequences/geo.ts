// Progresiones geométricas con racionales exactos: términos, sumas y su LaTeX.
import { Q } from '../../../core/numbers/rational';
import type { Rng } from '../../rng';
import { q } from './shared';

export const gnth = (a1: Q, r: Q, n: number) => a1.mul(r.pow(n - 1));
export const gterms = (a1: Q, r: Q, k: number) => Array.from({ length: k }, (_, i) => gnth(a1, r, i + 1));
/** Sₙ = a₁(1 − rⁿ)/(1 − r), con r ≠ 1 */
export const gsum = (a1: Q, r: Q, n: number) => a1.mul(Q.ONE.sub(r.pow(n))).div(Q.ONE.sub(r));

/** Potencia con paréntesis si la base es negativa o fraccionaria: 2^{n}, \left(-\frac{1}{2}\right)^{n}. */
export const powTex = (b: Q, e: string | number) => `${b.sign() < 0 || !b.isInt() ? `\\left(${b.tex()}\\right)` : b.tex()}^{${e}}`;

/** c · bᵉ, omitiendo el coeficiente 1 y escribiendo −bᵉ para −1. */
export function scaledPow(c: Q, b: Q, e: string | number): string {
  const p = powTex(b, e);
  if (c.isOne()) return p;
  if (c.eq(Q.ONE.neg())) return `-${p}`;
  return `${c.tex()}\\cdot ${p}`;
}

/** aₙ = a₁·rⁿ⁻¹ */
export const termTex = (a1: Q, r: Q) => scaledPow(a1, r, 'n - 1');

/** Sₙ como K(rⁿ − 1) si r > 1, o K(1 − rⁿ) si r < 1, con K > 0 cuando a₁ > 0. */
export function sumTex(a1: Q, r: Q): string {
  const up = r.cmp(Q.ONE) > 0;
  const K = up ? a1.div(r.sub(Q.ONE)) : a1.div(Q.ONE.sub(r));
  const inner = up ? `${powTex(r, 'n')} - 1` : `1 - ${powTex(r, 'n')}`;
  if (K.isOne()) return inner;
  if (K.eq(Q.ONE.neg())) return `-\\left(${inner}\\right)`;
  return `${K.tex()}\\left(${inner}\\right)`;
}

/** Fórmula de Sₙ en la forma cómoda según r (sin fracciones negativas en el denominador). */
export const SUM_FORMULA = (r: Q) => (r.cmp(Q.ONE) > 0 ? 'S_n = \\frac{a_1\\,(r^{n} - 1)}{r - 1}' : 'S_n = \\frac{a_1\\,(1 - r^{n})}{1 - r}');

/** Sustitución numérica en la fórmula de Sₙ. */
export function sumMath(a1: Q, r: Q, n: number): string {
  const up = r.cmp(Q.ONE) > 0, rn = r.pow(n);
  const num = up ? `${a1.tex()}\\left(${powTex(r, n)} - 1\\right)` : `${a1.tex()}\\left(1 - ${powTex(r, n)}\\right)`;
  const den = up ? r.sub(Q.ONE) : Q.ONE.sub(r);
  const numVal = up ? a1.mul(rn.sub(Q.ONE)) : a1.mul(Q.ONE.sub(rn));
  return `S_{${n}} = \\frac{${num}}{${den.tex()}} = ${den.isOne() ? '' : `\\frac{${numVal.tex()}}{${den.tex()}} = `}${gsum(a1, r, n).tex()}`;
}

export const ratioMath = (x1: Q, x2: Q, r: Q) => `r = \\frac{a_2}{a_1} = \\frac{${x2.tex()}}{${x1.tex()}} = ${r.tex()}`;

/** rᵍ = v ⇒ r: raíz única si g es impar; si es par, las dos y la elegida según el signo. */
export function rootMath(g: number, v: Q, r: Q): string {
  if (g % 2) return `r^{${g}} = ${v.tex()} \\;\\Rightarrow\\; r = \\sqrt[${g}]{${v.tex()}} = ${r.tex()}`;
  return `r^{${g}} = ${v.tex()} \\;\\Rightarrow\\; r = ${r.abs().tex()} \\ \\text{o}\\ r = ${r.abs().neg().tex()}`;
}

/** Suma escrita con sus signos: 5 - 10 + 20 - 40 + \cdots + 1280 */
export function writtenSum(xs: Q[], last: Q): string {
  const sg = (x: Q) => (x.sign() < 0 ? `- ${x.neg().tex()}` : `+ ${x.tex()}`);
  return `${xs[0].tex()} ${xs.slice(1).map(sg).join(' ')} + \\cdots ${sg(last)}`;
}

/** Razón al azar de una lista y un primer término que deja enteros los k primeros términos. */
export function niceStart(r: Rng, ratio: Q, k: number, mags: [number, number] = [1, 6], positive = false): Q {
  const m = r.int(mags[0], mags[1]) * (positive || r.bool(0.75) ? 1 : -1);
  return q(m).mul(q(ratio.d).pow(k - 1));
}

export const R = (s: string) => { const [n, d] = s.split('/').map(Number); return q(n, d ?? 1); };

/** Raíz cuadrada racional exacta, o null si no es un cuadrado perfecto. */
export function sqrtQ(x: Q): Q | null {
  if (x.sign() < 0) return null;
  const rt = (v: bigint) => { if (v < 2n) return v; let a = BigInt(Math.floor(Math.sqrt(Number(v)))); while (a * a > v) a--; while ((a + 1n) * (a + 1n) <= v) a++; return a; };
  const a = rt(x.n), b = rt(x.d);
  return a * a === x.n && b * b === x.d ? Q.of(a, b) : null;
}

export const signWord = (r: Q) => (r.sign() < 0 ? 'negativa' : 'positiva');

/** Aproximación decimal para orientarse (los cálculos son exactos). */
export function approx(x: Q | number): string {
  const v = typeof x === 'number' ? x : x.toNumber();
  const a = Math.abs(v);
  const s = a >= 1000 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : v.toFixed(2);
  return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
}
