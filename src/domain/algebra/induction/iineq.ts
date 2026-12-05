// Desigualdades por inducción: aⁿ frente a polinomios, n! frente a potencias y polinomios, y la
// desigualdad de Bernoulli. Se pide el primer n desde el que se cumple siempre (caso base) y la
// diferencia polinómica que hace funcionar el paso inductivo.
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { shiftPoly } from '../../../core/numbers/polyexp';
import type { Rng } from '../../rng';
import type { Difficulty, Exercise, Generator, ProofPart, Step, Trap } from '../../types';
import { meta } from '../../shared';
import { type At, type Base, P, q, E, V, conclPart, hypPart, plus, polyPart, proofExercise } from './shared';

export const inductionIneq: Generator = {
  id: 'in-ineq', topic: 'induction', title: 'Desigualdades',
  description: 'Encontrar desde qué entero se cumple una desigualdad (2ⁿ > n², n! > aⁿ, Bernoulli…) y demostrarla por inducción, reduciendo el paso inductivo a una desigualdad polinómica.',
  generate(r, d, seed) {
    for (;;) {
      const f = pickIneq(r, d);
      const ex = ineqExercise(r, { ...meta(this, seed, d) }, f);
      if (ex) return ex;
    }
  },
};

/** L(n) > R(n). El paso: L(k+1) = μ(k)·L(k) > μ(k)·R(k) ≥ R(k+1). */
export interface IneqFam {
  Ltex: At;
  Rtex: At;
  L: (n: number) => Q;
  R: (n: number) => Q;
  /** μ(k) en LaTeX y la explicación de L(k+1) = μ(k)·L(k) */
  mu: string;
  split: string;
  /** polinomio que debe ser ≥ 0 y cómo se pide */
  D: Poly;
  ask: string;
  traps: Trap<Poly>[];
  /** μ(k)·R(k) − R(k+1) en LaTeX (antes de factorizar) */
  diff: string;
  hint: string;
}

/** Suma de términos c·vʲ evaluada en x + o: «(k+1)^{2} + 3». */
function termsTex(terms: [number, number][], x: string, o: number): string {
  const t = terms.filter(([c]) => c !== 0).map(([c, j]) => {
    const v = j === 0 ? '' : j === 1 ? V(x, o) : `${V(x, o)}^{${j}}`;
    if (j === 0) return String(c);
    return `${c === 1 ? '' : c === -1 ? '-' : c}${v}`;
  });
  return t.reduce((a, s) => a + plus(s));
}
/** p(x + 1) */
const shift = (p: Poly) => shiftPoly(p, 1);
/** μ·(R) con paréntesis solo si R tiene varios términos. */
const times = (mu: string, R: string) => (/[+-]/.test(R.replace(/^-/, '').replace(/\{[^}]*\}/g, '')) ? `${mu}\\left(${R}\\right)` : `${mu}\\,${R}`);
const polyOf = (terms: [number, number][]) => terms.reduce((p, [c, j]) => p.add(Poly.X.pow(j).scale(Q.of(c))), Poly.ZERO);
const fact = (n: number) => { let r = 1n; for (let i = 2n; i <= BigInt(n); i++) r *= i; return Q.of(r); };

/** aⁿ > R(n), con R polinómico. */
function expVsPoly(a: number, terms: [number, number][]): IneqFam {
  const R = polyOf(terms), Rt: At = (x, o) => termsTex(terms, x, o);
  const D = R.scale(Q.of(a)).sub(shift(R));
  return {
    Ltex: (x, o) => `${a}^{${E(x, o)}}`, Rtex: Rt, L: n => Q.of(a).pow(n), R: n => R.eval(Q.of(n)),
    mu: String(a), split: `${a}^{k+1} = ${a}\\cdot ${a}^{k}`,
    D, ask: `Escribe la diferencia $${a}\\left(${Rt('k', 0)}\\right) - \\left(${Rt('k', 1)}\\right)$ como polinomio en $k$.`,
    traps: [
      { value: D.neg(), message: 'Es la resta al revés: se necesita que lo obtenido con la hipótesis sea **mayor o igual** que el lado derecho de $P(k+1)$.' },
      { value: R.scale(Q.of(a)).sub(R), message: `El lado derecho de $P(k+1)$ es $${Rt('k', 1)}$, no $${Rt('k', 0)}$.` },
    ],
    diff: `${a}\\left(${Rt('k', 0)}\\right) - \\left(${Rt('k', 1)}\\right)`,
    hint: `Multiplica la hipótesis por $${a}$: $${a}^{k+1} > ${a}\\left(${Rt('k', 0)}\\right)$. Falta comparar esto con $${Rt('k', 1)}$.`,
  };
}

/** n! > aⁿ */
function factVsPow(a: number): IneqFam {
  const D = P(1 - a, 1);
  return {
    Ltex: (x, o) => `${V(x, o)}!`, Rtex: (x, o) => `${a}^{${E(x, o)}}`, L: fact, R: n => Q.of(a).pow(n),
    mu: '(k+1)', split: '(k+1)! = (k+1)\\cdot k!',
    D, ask: `Se tiene $(k+1)\\cdot ${a}^{k} - ${a}^{k+1} = ${a}^{k}\\cdot E(k)$. Escribe $E(k)$.`,
    traps: [
      { value: D.neg(), message: `Es al revés: $(k+1)\\cdot ${a}^{k} - ${a}\\cdot ${a}^{k} = ${a}^{k}\\left(k + 1 - ${a}\\right)$.` },
      { value: P(-a, 1), message: 'El factor que da $(k+1)!$ a partir de $k!$ es $k+1$, no $k$.' },
    ],
    diff: `(k+1)\\cdot ${a}^{k} - ${a}^{k+1} = ${a}^{k}\\left(k + 1 - ${a}\\right)`,
    hint: `$(k+1)! = (k+1)\\cdot k! > (k+1)\\cdot ${a}^{k}$; basta que $k + 1 \\ge ${a}$.`,
  };
}

/** n! > nʲ */
function factVsPoly(j: number): IneqFam {
  const R = Poly.X.pow(j), D = Poly.X.add(Poly.const(Q.ONE)).mul(R).sub(shift(R));
  return {
    Ltex: (x, o) => `${V(x, o)}!`, Rtex: (x, o) => `${V(x, o)}^{${j}}`, L: fact, R: n => Q.of(n).pow(j),
    mu: '(k+1)', split: '(k+1)! = (k+1)\\cdot k!',
    D, ask: `Escribe la diferencia $(k+1)\\,k^{${j}} - (k+1)^{${j}}$ como polinomio en $k$.`,
    traps: [
      { value: D.neg(), message: 'Es la resta al revés: lo obtenido con la hipótesis debe ser **mayor o igual** que $(k+1)^{' + j + '}$.' },
      { value: R.sub(shift(R)), message: 'Falta el factor $k+1$: $(k+1)! = (k+1)\\cdot k! > (k+1)\\,k^{' + j + '}$.' },
    ],
    diff: `(k+1)\\,k^{${j}} - (k+1)^{${j}}`,
    hint: `$(k+1)! = (k+1)\\cdot k! > (k+1)\\,k^{${j}}$. Compara esto con $(k+1)^{${j}}$.`,
  };
}

/** Bernoulli con x concreto: (1 + x)ⁿ > 1 + nx para n ≥ 2. */
function bernoulli(r: Rng): IneqFam {
  const x = r.pick([q(1, 2), q(1, 3), q(2), q(3), q(2, 3), q(1, 4)]);
  const one = Q.ONE.add(x), xt = x.tex();
  // Una base entera no necesita paréntesis: «3^{n}»; una fracción sí: «\left(\frac{3}{2}\right)^{n}».
  const base = one.isInt() ? one.tex() : `\\left(${one.tex()}\\right)`;
  const nx = (s: string, o: number) => (x.isInt() ? `${xt}${V(s, o)}` : `\\frac{${x.n === 1n ? E(s, o) : `${x.n}${V(s, o)}`}}{${x.d}}`);
  return {
    Ltex: (s, o) => `${base}^{${E(s, o)}}`, Rtex: (s, o) => `1 + ${nx(s, o)}`,
    L: n => one.pow(n), R: n => Q.ONE.add(x.mul(Q.of(n))),
    mu: one.tex(), split: `${base}^{k+1} = ${one.tex()}\\cdot ${base}^{k}`,
    D: P(0, x.mul(x)), ask: `Escribe la diferencia $${one.tex()}\\left(1 + ${nx('k', 0)}\\right) - \\left(1 + ${nx('k', 1)}\\right)$ simplificada.`,
    traps: [
      { value: P(0, x.mul(x).neg()), message: 'Es la resta al revés.' },
      { value: P(0, x), message: `Revisa el producto: $${one.tex()}\\left(1 + ${nx('k', 0)}\\right) = 1 + ${nx('k', 0)} + ${xt} + ${xt}\\cdot ${nx('k', 0)}$.` },
    ],
    diff: `${one.tex()}\\left(1 + ${nx('k', 0)}\\right) - \\left(1 + ${nx('k', 1)}\\right)`,
    hint: `Multiplica la hipótesis por $${one.tex()} > 0$ y desarrolla el producto: aparece un término $${x.mul(x).tex()}\\,k \\ge 0$.`,
  };
}

export function pickIneq(r: Rng, d: Difficulty): IneqFam {
  const k = r.int(0, 2);
  if (d === 1) return k === 2 ? bernoulli(r) : expVsPoly(r.int(2, 4), [[r.int(1, 7), 1], [r.int(-3, 9), 0]]);
  if (d === 2) return k === 0 ? factVsPow(r.int(2, 4)) : expVsPoly(r.pick([2, 3]), r.bool() ? [[1, 2], [r.int(-2, 6), 0]] : [[r.int(1, 3), 2], [r.int(0, 4), 1]]);
  if (k === 0) return expVsPoly(r.pick([2, 3]), [[r.int(1, 2), 3], [r.int(0, 3), 0]]);
  return k === 1 ? factVsPow(r.int(5, 6)) : factVsPoly(r.int(2, 3));
}

/** El ejercicio, o null si la familia no sirve (n₀ muy grande o el paso no funciona desde n₀). */
function ineqExercise(r: Rng, base: Base, f: IneqFam): Exercise | null {
  const holds = (n: number) => f.L(n).cmp(f.R(n)) > 0;
  let last = 0;
  for (let n = 1; n <= 60; n++) if (!holds(n)) last = n;
  const n0 = last + 1;
  if (n0 > 15) return null;
  // El paso necesita D(k) ≥ 0 para todo k ≥ n₀: se comprueba que D(n₀) ≥ 0 y que D no decrece desde ahí.
  const dD = shift(f.D).sub(f.D);
  for (let k = n0; k <= 400; k++) if (f.D.eval(Q.of(k)).sign() < 0 || dD.eval(Q.of(k)).sign() < 0) return null;
  if (dD.c.length && dD.coef(dD.degree).sign() < 0) return null;
  const stmt = (x: string, o: number) => `${f.Ltex(x, o)} > ${f.Rtex(x, o)}`;
  const baseP: ProofPart = {
    key: 'base', title: 'Caso base',
    prompt: 'Determina el menor entero $n_0 \\ge 1$ tal que la desigualdad se cumple para todo $n \\ge n_0$ (compara los primeros valores de ambos lados).',
    spec: { kind: 'integer', value: BigInt(n0), label: 'Primer valor $n_0$' }, answerTex: String(n0),
  };
  const parts = [
    baseP,
    hypPart(r, stmt, n0),
    polyPart('step', 'Paso inductivo', `Por la hipótesis, $${f.split} > ${times(f.mu, f.Rtex('k', 0))}$. Para llegar a $P(k+1)$ basta comprobar que esto es al menos $${f.Rtex('k', 1)}$. ${f.ask}`, f.D, f.traps),
    conclPart(r, n0, { falseFrom1: n0 > 1 }),
  ];
  const lo = Math.max(1, n0 - 5), cols = Array.from({ length: n0 - lo + 1 }, (_, i) => lo + i);
  const row = (g: (n: number) => Q) => cols.map(n => g(n).tex()).join(' & ');
  const D0 = f.D.eval(Q.of(n0));
  const steps: Step[] = [
    { text: `Se comparan ambos lados para los primeros valores de $n$: ${n0 > 1 ? `la desigualdad falla en $n = ${n0 - 1}$ y se cumple en $n = ${n0}$.` : 'se cumple desde $n = 1$.'}`, math: `\\begin{array}{c|${'c'.repeat(cols.length)}} n & ${cols.join(' & ')} \\\\ \\hline ${f.Ltex('n', 0)} & ${row(f.L)} \\\\ ${f.Rtex('n', 0)} & ${row(f.R)} \\end{array}` },
    { text: `**Caso base** ($n_0 = ${n0}$): $${f.L(n0).tex()} > ${f.R(n0).tex()}$. **Hipótesis de inducción:** para un entero $k \\ge ${n0}$ fijo,`, math: stmt('k', 0) },
    { text: `**Paso inductivo:** hay que probar $${stmt('k', 1)}$. Con la hipótesis:`, math: `${f.split} > ${times(f.mu, f.Rtex('k', 0))}` },
    { text: `Basta ver que $${times(f.mu, f.Rtex('k', 0))} \\ge ${f.Rtex('k', 1)}$, es decir, que la diferencia es mayor o igual que cero:`, math: `${f.diff}${f.diff.includes('=') ? '' : ` = ${f.D.tex('k')}`}` },
    { text: `Para $k \\ge ${n0}$ esa expresión no es negativa: vale $${D0.tex()}$ en $k = ${n0}$ y no decrece${dD.c.length > 1 ? ` (al pasar de $k$ a $k+1$ aumenta en $${dD.tex('k')} \\ge 0$)` : dD.c.length ? ` (aumenta en $${dD.tex('k')}$ en cada paso)` : ''}. Por tanto $${stmt('k', 1)}$.` },
    { text: `**Conclusión:** por el principio de inducción, $${stmt('n', 0)}$ para todo entero $n \\ge ${n0}$.${n0 > 1 ? ` No vale desde $n = 1$: falla en $n = ${n0 - 1}$.` : ''}` },
  ];
  return proofExercise(base, {
    prompt: 'Determina desde qué entero se cumple la desigualdad y demuéstrala por inducción:',
    display: stmt('n', 0),
    parts,
    hints: ['Calcula ambos lados para $n = 1, 2, 3, \\ldots$ hasta que la desigualdad empiece a cumplirse y ya no deje de hacerlo.', f.hint],
    steps,
  });
}
