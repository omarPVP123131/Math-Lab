// Utilidades del tema «Reglas de derivación»: derivada de polinomios, escritura de factores y
// coeficientes, y respuestas de tipo función (`fx`) con trampas distintas entre sí y de la respuesta.
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { parseFx, sameFx } from '../../../core/real/fx';
import type { AnswerSpec, ProofPart, Trap } from '../../types';
import { T } from '../../algebra/polynomials/shared';

export { P, T, q, lin, mono, multiExercise, type Base } from '../../algebra/polynomials/shared';

/** Derivada de un polinomio. */
export const deriv = (p: Poly): Poly => new Poly(p.c.slice(1).map((c, i) => c.mul(Q.of(i + 1))));

/** Número de términos no nulos. */
export const nTerms = (p: Poly) => p.c.filter(c => !c.isZero()).length;

/** Entre \left( \right) si tiene varios términos o empieza con signo menos (para multiplicar). */
export const wp = (p: Poly) => (nTerms(p) > 1 || p.lead.sign() < 0 ? `\\left(${T(p)}\\right)` : T(p));

/** Entre \left( \right) si tiene varios términos (para elevar a una potencia). */
export const wpow = (p: Poly) => (nTerms(p) > 1 ? `\\left(${T(p)}\\right)` : T(p));

/** Una cadena LaTeX entre paréntesis si contiene una suma o resta después del primer carácter. */
export const ws = (s: string) => (/[+-]/.test(s.slice(1)) ? `\\left(${s}\\right)` : s);

/** c·cuerpo sin escribir 1 ni «1·»: «x», «-x», «3x», «\frac{1}{2}x». Con cuerpo vacío, el número. */
export function cx(c: Q, body: string): string {
  if (!body) return c.tex();
  if (c.isOne()) return body;
  if (c.eq(Q.ONE.neg())) return `-${body}`;
  return `${c.tex()}${body}`;
}

/** xᵏ en LaTeX: «» (k = 0), «x», «x^{3}». */
export const xp = (k: number) => (k === 0 ? '' : k === 1 ? 'x' : `x^{${k}}`);

const gcd = (a: bigint, b: bigint): bigint => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));
const lcm = (a: bigint, b: bigint): bigint => (a / gcd(a, b)) * b;

/** Contenido de un polinomio: racional positivo/negativo (signo del principal) tal que p/c tiene enteros primos entre sí. */
export function content(p: Poly): Q {
  const nz = p.c.filter(c => !c.isZero());
  if (!nz.length) return Q.ONE;
  const num = nz.reduce((g, c) => gcd(g, c.n), 0n);
  const den = nz.reduce((l, c) => lcm(l, c.d), 1n);
  const c = Q.of(num, den);
  return p.lead.sign() < 0 ? c.neg() : c;
}

/** Mínimo común denominador de los coeficientes. */
export const denLcm = (p: Poly): bigint => p.c.reduce((l, c) => lcm(l, c.d), 1n);

/**
 * Polinomio como factor delante de otra cosa: «6x», «-2x^{2}», «3(2x - 1)», «-(x + 4)», «(x^{2} + 1)».
 * Con `alone`, sin paréntesis si no hay nada que multiplicar.
 */
export function pf(p: Poly): string {
  if (nTerms(p) <= 1) return T(p);
  const c = content(p);
  const rest = T(p.scale(c.inv()));
  return cx(c, `\\left(${rest}\\right)`);
}

/** Igual que pf, pero un polinomio de varios términos sin factor común queda sin paréntesis (numeradores). */
export function pfNum(p: Poly): string {
  if (nTerms(p) <= 1) return T(p);
  const c = content(p);
  return c.isOne() ? T(p) : cx(c, `\\left(${T(p.scale(c.inv()))}\\right)`);
}

/** Respuesta de tipo función con trampas que no coinciden con ella ni entre sí en los puntos dados. */
export function fxAnswer(target: string, traps: Trap<string>[], opts: { at: number[]; name?: string; label?: string; upToConstant?: boolean }): Extract<AnswerSpec, { kind: 'fx' }> {
  return {
    kind: 'fx', variable: 'x', target, at: opts.at, name: opts.name ?? "f'(x)",
    ...(opts.label ? { label: opts.label } : {}),
    ...(opts.upToConstant ? { upToConstant: true } : {}),
    traps: distinctFx(target, traps, opts.at, opts.upToConstant),
  };
}

export function distinctFx(target: string, traps: Trap<string>[], at: readonly number[], upToConstant = false): Trap<string>[] {
  const seen = [parseFx(target)];
  const out: Trap<string>[] = [];
  for (const t of traps) {
    const a = parseFx(t.value);
    if (seen.some(s => sameFx(a, s, at, upToConstant) !== false || sameFx(s, a, at, upToConstant) !== false)) continue;
    seen.push(a);
    out.push(t);
  }
  return out;
}

export function fxPart(key: string, title: string, prompt: string, target: string, traps: Trap<string>[], opts: { at: number[]; name?: string; label?: string }): ProofPart {
  const spec = fxAnswer(target, traps, opts);
  return { key, title, prompt, spec, answerTex: `${spec.name} = ${target}` };
}

/** Pista común a todos los ejercicios del tema. */
export const SIMPLIFY = 'Cualquier forma equivalente es correcta, pero conviene simplificar: sacar factores comunes y reducir términos semejantes.';
