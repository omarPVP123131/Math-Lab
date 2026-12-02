// Progresiones armónicas con racionales exactos: aₖ = c / (p + (k − 1)q), es decir, los recíprocos
// (p + (k − 1)q)/c forman una progresión aritmética de primer término p/c y diferencia q/c.
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { RatFn } from '../../../core/numbers/ratfn';
import type { Rng } from '../../rng';
import { q } from './shared';

export interface HP { c: Q; p: Q; q: Q }

/** denominador p + (k − 1)q del término k */
export const hden = (h: HP, k: number) => h.p.add(h.q.mul(q(k - 1)));
export const hnth = (h: HP, k: number) => h.c.div(hden(h, k));
export const hterms = (h: HP, k: number) => Array.from({ length: k }, (_, i) => hnth(h, i + 1));
/** recíproco 1/aₖ (término k de la progresión aritmética asociada) */
export const hrec = (h: HP, k: number) => hden(h, k).div(h.c);
/** diferencia de la progresión aritmética de los recíprocos */
export const hdiff = (h: HP) => h.q.div(h.c);

/** Ningún término se anula ni deja de existir: p + (k − 1)q ≠ 0 para todo entero k ≥ 1. */
export function hvalid(h: HP): boolean {
  if (h.q.isZero()) return !h.p.isZero();
  const k = Q.ONE.sub(h.p.div(h.q)); // raíz de p + (k − 1)q
  return !(k.isInt() && k.sign() > 0);
}

/** término general como función racional: c / (q·n + (p − q)) */
export const hGeneral = (h: HP) => new RatFn(Poly.const(h.c), new Poly([h.p.sub(h.q), h.q]));

/** LaTeX de aₙ = c/(qn + p − q) con coeficientes enteros si es posible. */
export function hGeneralTex(h: HP): string {
  const L = lcm(lcm(h.c.d, h.p.d), h.q.d);
  const s = Q.of(L);
  const num = h.c.mul(s), den = new Poly([h.p.sub(h.q).mul(s), h.q.mul(s)]);
  const sg = den.coef(1).sign() < 0 ? -1 : 1; // denominador con coeficiente principal positivo
  const n2 = sg < 0 ? num.neg() : num, d2 = sg < 0 ? den.scale(Q.ONE.neg()) : den;
  return `\\frac{${n2.tex()}}{${d2.tex()}}`.replace('\\frac{-', '-\\frac{');
}

function gcd(a: bigint, b: bigint): bigint { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; }
export function lcm(a: bigint, b: bigint): bigint { return (a / gcd(a, b)) * b; }

/**
 * Progresión armónica «bonita»: c de una lista y p, q enteros, sin términos nulos ni indefinidos.
 * Con `positive` todos los términos son positivos y decrecientes.
 */
export function niceHP(r: Rng, positive = false): HP {
  for (;;) {
    const c = q(r.pick([1, 1, 2, 3, 4, 5, 6, 12, 60]));
    const p = q(r.int(1, 9) * (positive || r.bool(0.85) ? 1 : -1)), dq = q(positive ? r.int(1, 6) : r.nz(-5, 7));
    const h = { c, p, q: dq };
    if (!hvalid(h)) continue;
    // los cuatro primeros términos no deben ser todos iguales en valor absoluto a enteros triviales
    if (hterms(h, 3).every(t => t.isInt()) && c.isOne()) continue;
    return h;
  }
}

/** Lista de recíprocos con su diferencia: «\frac{1}{a_k}: 2,\ 5,\ 8,\ \dots» */
export const recListTex = (h: HP, k: number) => Array.from({ length: k }, (_, i) => hrec(h, i + 1).tex()).join(',\\ ');

/** Recíproco con paréntesis: «\frac{1}{a_n}» */
export const RECIP = (s = 'n') => `\\frac{1}{a_{${s}}}`;
