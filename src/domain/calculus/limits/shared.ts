// Utilidades del tema «Dominio y límites»: factores lineales, tabla de signos exacta (para dominios
// con raíces cuadradas, logaritmos y cocientes), factorización repetida con Ruffini y escritura de
// límites. Todo se calcula con racionales: no hay redondeo en ninguna respuesta.
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { iv, normalize, point, type Interval, type RealSet } from '../../../core/sets/intervals';
import { lin, ruffini, T } from '../../algebra/polynomials/shared';

export { P, T, q, par, lin, arg, ri, multiExercise, numPart, numAnswer, type Base } from '../../algebra/polynomials/shared';

/** Factor de una tabla de signos: polinomio de grado 1 elevado a `e`. */
export interface Fac { p: Poly; e: number }

/** Raíz de un polinomio de grado 1. */
export const rootOf = (p: Poly): Q => p.coef(0).neg().div(p.coef(1));

/** «(x - 3)», «(2x + 1)^{2}»; sin paréntesis si es «x» y no hay potencia. */
export function facTex(f: Fac): string {
  const t = T(f.p);
  const body = t === 'x' && f.e === 1 ? 'x' : `(${t})`;
  return f.e === 1 ? body : `${body}^{${f.e}}`;
}

/** Producto de factores en LaTeX (sin paréntesis si solo hay uno de exponente 1). */
export function prodTex(fs: readonly Fac[]): string {
  if (fs.length === 1 && fs[0].e === 1) return T(fs[0].p);
  // «x(x + 5)» y no «(x + 5)x»
  return [...fs].sort((f, g) => Number(facTex(g) === 'x') - Number(facTex(f) === 'x')).map(facTex).join('');
}

const sgn = (f: Fac, x: Q) => { const v = f.p.eval(x).sign(); return f.e % 2 === 0 ? (v === 0 ? 0 : 1) : v; };

/**
 * Conjunto donde el cociente Π num / Π den es > 0 (`strict`) o ≥ 0, excluidos los ceros del
 * denominador, y la tabla de signos (LaTeX) que lo justifica. Los factores no deben compartir raíz.
 */
export function signSet(num: readonly Fac[], den: readonly Fac[], strict: boolean): { set: RealSet; table: string; points: Q[] } {
  const pts: Q[] = [];
  for (const f of [...num, ...den]) { const r = rootOf(f.p); if (!pts.some(x => x.eq(r))) pts.push(r); }
  pts.sort((a, b) => a.cmp(b));
  const all = [...num, ...den];
  const tests: Q[] = pts.length === 0 ? [Q.ZERO] : [pts[0].sub(Q.ONE), ...pts.slice(1).map((x, i) => x.add(pts[i]).div(Q.of(2))), pts[pts.length - 1].add(Q.ONE)];
  const parts: Interval[] = [];
  const signs = tests.map(t => all.reduce((s, f) => s * sgn(f, t), 1));
  tests.forEach((_, i) => {
    if (signs[i] > 0) parts.push(iv(i === 0 ? null : pts[i - 1], false, i === tests.length - 1 ? null : pts[i], false));
  });
  if (!strict) for (const r of pts) if (!den.some(f => rootOf(f.p).eq(r))) parts.push(point(r));
  const cols = tests.map((_, i) => `(${i === 0 ? '-\\infty' : pts[i - 1].tex()},\\ ${i === tests.length - 1 ? '\\infty' : pts[i].tex()})`);
  const sym = (s: number) => (s > 0 ? '+' : '-');
  const rows = all.map(f => `${facTex(f)} & ${tests.map(t => sym(sgn(f, t))).join(' & ')}`);
  rows.push(`\\text{cociente} & ${signs.map(sym).join(' & ')}`);
  const table = `\\begin{array}{c|${'c'.repeat(tests.length)}} & ${cols.join(' & ')} \\\\ \\hline ${rows.join(' \\\\ ')} \\end{array}`;
  return { set: normalize(parts), table, points: pts };
}

/**
 * Divide p entre (x − a) `times` veces con Ruffini (debe ser exacto): cociente final y una tabla por división.
 */
export function factorOut(p: Poly, a: Q, times: number): { q: Poly; tables: string[] } {
  let cur = p;
  const tables: string[] = [];
  for (let i = 0; i < times; i++) {
    const r = ruffini(cur, a);
    if (!r.r.isZero()) throw new Error('la división no es exacta');
    tables.push(r.math);
    cur = r.q;
  }
  return { q: cur, tables };
}

/** «(x - a)» o «(x - a)^{k}». */
export const linPow = (a: Q, k: number) => (k === 1 ? `(${T(lin(a))})` : `(${T(lin(a))})^{${k}}`);

/** Polinomio entre paréntesis si tiene más de un término. */
export const wrap = (p: Poly) => (p.c.filter(c => !c.isZero()).length > 1 ? `\\left(${T(p)}\\right)` : T(p));

/** k·(resto) sin escribir el factor 1 ni «1·»: «(x - 3)», «-(x - 3)», «2(x - 3)», «(x + 1)(x - 3)». */
export function times(k: Poly, rest: string): string {
  if (k.isConst()) {
    const c = k.coef(0);
    if (!rest) return c.tex();
    if (c.isOne()) return rest;
    if (c.eq(Q.ONE.neg())) return `-${rest}`;
    return `${c.tex()}${rest}`;
  }
  return `${wrap(k)}${rest}`;
}

/** Producto de números en LaTeX, sin los factores 1 («2\cdot 4», «1» si no queda ninguno). */
export function prodNums(xs: readonly Q[]): string {
  const ys = xs.filter(x => !x.isOne());
  if (!ys.length) return '1';
  return ys.map((x, i) => (i > 0 && x.sign() < 0 ? `\\left(${x.tex()}\\right)` : x.tex())).join('\\cdot ');
}

/** \lim_{v \to a} */
export const limTex = (a: Q, v = 'x') => `\\lim_{${v} \\to ${a.tex()}}`;
