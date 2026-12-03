// Utilidades del tema «Aplicaciones de la derivada»: números con raíces escritos de forma simplificada
// (√12 = 2√3, ∛1600 = 2∛200, (2 ± √3)/3), tablas de signos con extremos irracionales y respuestas de
// tipo «lista de reales».
import { Q } from '../../../core/numbers/rational';
import type { Exercise, ProofPart, Step, Trap } from '../../types';
import type { Rng } from '../../rng';
import { multiExercise, type Base } from '../../algebra/polynomials/shared';
import { realValue, sameReals } from '../../../core/real/reals';

export { P, T, q, lin, multiExercise, type Base } from '../../algebra/polynomials/shared';
export { deriv, cx, fxAnswer, fxPart, distinctFx } from '../derivatives/shared';

/** Un número real exacto: su LaTeX y su valor. */
export interface Real { tex: string; v: number; q?: Q }

export const rq = (x: Q): Real => ({ tex: x.tex(), v: x.toNumber(), q: x });

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** n = c²·m con m libre de cuadrados (n > 0 entero). */
export function sqrtSplit(n: number): { c: number; m: number } {
  let c = 1, m = n;
  for (let k = 2; k * k <= m; k++) while (m % (k * k) === 0) { m /= k * k; c *= k; }
  return { c, m };
}

/** n = c³·m con m libre de cubos (n > 0 entero). */
export function cbrtSplit(n: number): { c: number; m: number } {
  let c = 1, m = n;
  for (let k = 2; k * k * k <= m; k++) while (m % (k * k * k) === 0) { m /= k * k * k; c *= k; }
  return { c, m };
}

/** (num/den)·ʳ√m en LaTeX: «2\sqrt[3]{200}», «\frac{5\sqrt[3]{4}}{2}», «-\frac{\sqrt{6}}{3}». */
export function rootTex(num: number, den: number, m: number, index = 2): string {
  const g = gcd(num, den); num /= g; den /= g;
  if (den < 0) { num = -num; den = -den; }
  const sign = num < 0 ? '-' : '';
  const a = Math.abs(num);
  if (m === 1) return den === 1 ? `${num}` : `${sign}\\frac{${a}}{${den}}`;
  const rad = index === 2 ? `\\sqrt{${m}}` : `\\sqrt[${index}]{${m}}`;
  const top = `${a === 1 ? '' : a}${rad}`;
  return den === 1 ? `${sign}${top}` : `${sign}\\frac{${top}}{${den}}`;
}

/** ∛n simplificado (n entero positivo). */
export function cbrt(n: number, factor: Q = Q.ONE): Real {
  const { c, m } = cbrtSplit(n);
  const k = factor.mul(Q.of(c));
  return { tex: rootTex(Number(k.n), Number(k.d), m, 3), v: k.toNumber() * Math.cbrt(m) };
}

/** ∛x simplificado para x racional positivo: ∛(n/d) = ∛(n·d²)/d. */
export const cbrtQ = (x: Q, factor: Q = Q.ONE): Real => cbrt(Number(x.n * x.d * x.d), factor.div(Q.of(x.d)));

/** √x simplificado para x racional positivo, multiplicado por `factor`. */
export function sqrtQ(x: Q, factor: Q = Q.ONE): Real {
  // √(n/d) = √(n·d)/d
  const { c, m } = sqrtSplit(Number(x.n * x.d));
  const k = factor.mul(Q.of(c, x.d));
  return { tex: rootTex(Number(k.n), Number(k.d), m), v: k.toNumber() * Math.sqrt(m) };
}

/** Raíces reales de A x² + B x + C (enteros, discriminante > 0), simplificadas y de menor a mayor. */
export function quadRoots(A: number, B: number, C: number): Real[] {
  const D = B * B - 4 * A * C;
  if (D <= 0) throw new Error('discriminante no positivo');
  const { c, m } = sqrtSplit(D);
  if (m === 1) return [Q.of(-B - c, 2 * A), Q.of(-B + c, 2 * A)].sort((x, y) => x.cmp(y)).map(rq);
  let g = gcd(gcd(B, c), 2 * A);
  if (A < 0) g = -g;
  const b = -B / g, k = c / g, d = (2 * A) / g;
  const one = (s: 1 | -1): Real => {
    const v = (b + s * k * Math.sqrt(m)) / d;
    if (b === 0) return { tex: rootTex(s * k, d, m), v };
    const rad = `${k === 1 ? '' : k}\\sqrt{${m}}`;
    const top = `${b} ${s > 0 ? '+' : '-'} ${rad}`;
    return { tex: d === 1 ? top : `\\frac{${top}}{${d}}`, v };
  };
  return [one(-1), one(1)].sort((x, y) => x.v - y.v);
}

/** Lista de reales en LaTeX para la respuesta: «x = 1,\ x = 3», o «\text{ninguno}». */
export const listTex = (xs: readonly Real[]) => (xs.length ? xs.map(x => `x = ${x.tex}`).join(',\\ ') : '\\text{ninguno}');

/** Trampas de una lista de reales: distintas de la respuesta y entre sí. */
export function distinctReals(target: readonly Real[], traps: Trap<Real[]>[]): Trap<string[]>[] {
  const seen: number[][] = [target.map(x => x.v)];
  const out: Trap<string[]>[] = [];
  for (const t of traps) {
    const v = t.value.map(x => x.v);
    if (seen.some(s => sameReals(v, s))) continue;
    seen.push(v);
    out.push({ value: t.value.map(x => x.tex), message: t.message });
  }
  return out;
}

/** Parte con una lista de reales (puntos críticos, extremos, puntos de inflexión). */
export function realsPart(key: string, title: string, prompt: string, target: readonly Real[], traps: Trap<Real[]>[], noun: [string, string]): ProofPart {
  // Comprobación interna: los LaTeX se leen y valen lo que dicen.
  for (const x of target) if (Math.abs(realValue(x.tex) - x.v) > 1e-9 * Math.max(1, Math.abs(x.v))) throw new Error(`valor mal escrito: ${x.tex}`);
  return { key, title, prompt, spec: { kind: 'reals', targets: target.map(x => x.tex), noun, traps: distinctReals(target, traps) }, answerTex: listTex(target) };
}

/** Parte con un solo número real (una dimensión, un valor mínimo). */
export function realPart(key: string, title: string, prompt: string, target: Real, traps: Trap<Real[]>[], label: string, unitTex = ''): ProofPart {
  if (Math.abs(realValue(target.tex) - target.v) > 1e-9 * Math.max(1, Math.abs(target.v))) throw new Error(`valor mal escrito: ${target.tex}`);
  return { key, title, prompt, spec: { kind: 'reals', targets: [target.tex], single: true, label, traps: distinctReals([target], traps) }, answerTex: `${target.tex}${unitTex ? `\\ ${unitTex}` : ''}` };
}

/**
 * Tabla de signos de un producto de factores en los intervalos que determinan los puntos dados
 * (ordenados). `row` nombra la última fila; `behave` añade una fila con el comportamiento (↗, ∪…).
 */
export function signTable(points: readonly Real[], factors: readonly { tex: string; f: (x: number) => number }[], row: string, behave?: { name: string; up: string; down: string }): { table: string; signs: number[] } {
  const v = points.map(p => p.v);
  const tests = v.length === 0 ? [0] : [v[0] - 1, ...v.slice(1).map((x, i) => (x + v[i]) / 2), v[v.length - 1] + 1];
  const cols = tests.map((_, i) => `(${i === 0 ? '-\\infty' : points[i - 1].tex},\\ ${i === tests.length - 1 ? '\\infty' : points[i].tex})`);
  const sym = (s: number) => (s > 0 ? '+' : '-');
  const rows = factors.map(fc => `${fc.tex} & ${tests.map(t => sym(Math.sign(fc.f(t)))).join(' & ')}`);
  const signs = tests.map(t => factors.reduce((s, fc) => s * Math.sign(fc.f(t)), 1));
  rows.push(`${row} & ${signs.map(sym).join(' & ')}`);
  if (behave) rows.push(`${behave.name} & ${signs.map(s => (s > 0 ? behave.up : behave.down)).join(' & ')}`);
  const table = `\\begin{array}{c|${'c'.repeat(tests.length)}} & ${cols.join(' & ')} \\\\ \\hline ${rows.join(' \\\\ ')} \\end{array}`;
  return { table, signs };
}

/** Respuesta por partes cuyo resumen final omite las partes de opción múltiple (se ven en la solución). */
export function appExercise(base: Base, o: { prompt: string; display?: string; given?: string[]; parts: ProofPart[]; hints: string[]; steps: Step[] }): Exercise {
  const ex = multiExercise(base, o);
  const lines = o.parts.filter(p => p.spec.kind !== 'choice').map(p => `&\\text{${p.title}: } ${p.answerTex}`);
  return { ...ex, answerTex: `\\begin{aligned}${lines.join(' \\\\ ')}\\end{aligned}` };
}

/** Parte de opción múltiple: las opciones se barajan y se identifican como a, b, c, d. */
export function choicePart(r: Rng, key: string, title: string, prompt: string, correct: string, wrong: string[]): ProofPart {
  const all = r.shuffle([{ ok: true, label: correct }, ...wrong.map(label => ({ ok: false, label }))]);
  const options = all.map((o, i) => ({ id: 'abcdef'[i], label: o.label }));
  const id = options[all.findIndex(o => o.ok)].id;
  return { key, title, prompt, spec: { kind: 'choice', options, correct: id }, answerTex: id };
}
