// Utilidades del tema «Integral definida»: primitivas de polinomios, sustitución de valores con
// paréntesis, la notación [F(x)]ₐᵇ, sumas de potencias de i y respuestas de una sola cantidad.
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { realValue } from '../../../core/real/reals';
import type { AnswerSpec, ProofPart, Trap } from '../../types';
import { distinctReals, type Real } from '../applications/shared';

export { P, T, q, lin, multiExercise, type Base, deriv, cx, fxAnswer, fxPart, distinctFx, rq, sqrtQ, quadRoots, listTex, realsPart, realPart, appExercise, choicePart, type Real } from '../applications/shared';
export { wp, wpow, ws, pf, content } from '../derivatives/shared';

/** Primitiva de un polinomio con constante 0. */
export const antideriv = (p: Poly): Poly => new Poly([Q.ZERO, ...p.c.map((c, k) => c.div(Q.of(k + 1)))]);

/** Entre paréntesis si es negativo o fraccionario: para sustituir en una potencia. */
export const parQ = (a: Q) => (a.sign() < 0 || !a.isInt() ? `\\left(${a.tex()}\\right)` : a.tex());

/**
 * Sustituye x por `a` en un polinomio y lo escribe con paréntesis: «2(2)^{4} - 3(2) + 4». Los
 * coeficientes fraccionarios se escriben como fracción delante: «\frac{1}{2}(2)^{4}».
 */
export function substTex(p: Poly, a: Q): string {
  const terms: string[] = [];
  for (let k = p.degree; k >= 0; k--) {
    const c = p.coef(k); if (c.isZero()) continue;
    const pw = k === 0 ? '' : k === 1 ? `(${a.tex()})` : `(${a.tex()})^{${k}}`;
    const abs = c.abs();
    const body = k === 0 ? abs.tex() : `${abs.isOne() ? '' : abs.tex()}${pw}`;
    terms.push(terms.length ? `${c.sign() < 0 ? ' - ' : ' + '}${body}` : `${c.sign() < 0 ? '-' : ''}${body}`);
  }
  return terms.join('') || '0';
}

/** \left[ F \right]_{a}^{b} */
export const bracket = (F: string, a: string, b: string) => `\\left[${F}\\right]_{${a}}^{${b}}`;

/** Σ_{i=1}^{n} i^j como polinomio en n (j = 0…3). */
export const POWER_SUMS: readonly Poly[] = [
  new Poly([Q.ZERO, Q.ONE]),
  new Poly([Q.ZERO, Q.of(1, 2), Q.of(1, 2)]),
  new Poly([Q.ZERO, Q.of(1, 6), Q.of(1, 2), Q.of(1, 3)]),
  new Poly([Q.ZERO, Q.ZERO, Q.of(1, 4), Q.of(1, 2), Q.of(1, 4)]),
];
/** Fórmula de Σ i^j en LaTeX. */
export const POWER_SUM_TEX = ['n', '\\frac{n(n + 1)}{2}', '\\frac{n(n + 1)(2n + 1)}{6}', '\\left[\\frac{n(n + 1)}{2}\\right]^{2}'];

/** Una sola cantidad real exacta como respuesta (no por partes). */
export function realAnswer(target: Real, traps: Trap<Real[]>[], label: string): Extract<AnswerSpec, { kind: 'reals' }> {
  if (Math.abs(realValue(target.tex) - target.v) > 1e-9 * Math.max(1, Math.abs(target.v))) throw new Error(`valor mal escrito: ${target.tex}`);
  return { kind: 'reals', targets: [target.tex], single: true, label, traps: distinctReals([target], traps) };
}

/** Parte con un polinomio en i (término de una suma, punto xᵢ). */
export function polyIPart(key: string, title: string, prompt: string, target: Poly, traps: Trap<Poly>[], name: string): ProofPart {
  const seen = [target];
  const ok = traps.filter(t => { if (seen.some(s => s.equals(t.value))) return false; seen.push(t.value); return true; });
  return { key, title, prompt, spec: { kind: 'poly', variable: 'i', target, label: `$${name} =$`, traps: ok }, answerTex: `${name} = ${target.tex('i')}` };
}

/** Parte con un número racional exacto. */
export function numberPart(key: string, title: string, prompt: string, value: Q, traps: Trap<Q>[], label: string): ProofPart {
  const seen = [value];
  const ok = traps.filter(t => { if (seen.some(s => s.eq(t.value))) return false; seen.push(t.value); return true; });
  return { key, title, prompt, spec: { kind: 'number', value, label, traps: ok }, answerTex: `${label.replace(/^\$|\s*=?\$$/g, '')} = ${value.tex()}` };
}
