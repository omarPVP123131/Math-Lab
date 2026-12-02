// Fórmulas de sumas por inducción: aritméticas, de potencias, geométricas, con i·rⁱ y telescópicas.
// Cada familia da el término general, la fórmula cerrada (exacta: PolyExp o RatFn) y su LaTeX
// evaluable en n, k o k + 1.
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { PolyExp } from '../../../core/numbers/polyexp';
import { RatFn } from '../../../core/numbers/ratfn';
import type { Rng } from '../../rng';
import type { Difficulty, Exercise, Generator, NTarget, Step, Trap } from '../../types';
import { meta } from '../../shared';
import {
  type At, type Base, P, X, q, E, V, closedSum, conclPart, exprPart, factorAt, hypPart, numPart, plus, polyAt, polyFrac, proofExercise, shiftN,
} from './shared';

export const inductionSum: Generator = {
  id: 'in-sum', topic: 'induction', title: 'Fórmulas de sumas',
  description: 'Demostrar por inducción fórmulas cerradas de sumas: aritméticas, de cuadrados y cubos, geométricas, con i·rⁱ y telescópicas.',
  generate(r, d, seed) {
    return sumExercise(r, { ...meta(this, seed, d) }, pickSum(r, d));
  },
};

/** Una familia de sumas Σ_{i=n0}^{n} f(i) = F(n). */
export interface SumFam {
  n0: number;
  /** término general, como función de i */
  f: NTarget;
  /** LaTeX del término en x + o, listo para ir tras un signo + (entre paréntesis si hace falta) */
  fTex: At;
  /** fórmula cerrada */
  F: NTarget;
  FTex: At;
  /** simplificación de F(k) + f(k + 1) hasta F(k + 1) (pasos intermedios, sin el primero ni el último) */
  mid: string[];
  hint: string;
}

/** coef · Π factorᵉ evaluado en x + o, con el denominador como fracción. */
function prodTex(coef: Q, factors: [Poly, number][], x: string, o: number): string {
  const body = factors.map(([p, e]) => {
    const t = factorAt(p, x, o);
    return e === 1 ? t : `${/^[a-z0-9]+$/.test(t) ? t : t.startsWith('\\left(') ? t : `\\left(${t}\\right)`}^{${e}}`;
  }).join('');
  const n = coef.n < 0n ? -coef.n : coef.n, sign = coef.n < 0n ? '-' : '';
  const top = n === 1n ? body : `${n}${body}`;
  return coef.d === 1n ? `${sign}${top}` : `${sign}\\frac{${top}}{${coef.d}}`;
}

/** Simplificación genérica de una fórmula polinómica: F(k + 1) desarrollado como una sola fracción. */
const polyMid = (F: PolyExp) => [polyFrac(F.shift(1).polyPart, 'k')];

function arith(r: Rng): SumFam {
  const a = r.int(1, 7), b = r.int(-4, 6);
  if (a + 2 * b === 0 && a !== 2) return arith(r);
  const L = P(b, a), f = PolyExp.poly(L), F = closedSum(f, 1);
  let FTex: At;
  if (a + 2 * b === 0) FTex = (x, o) => prodTex(q(a, 2), [[X, 2]], x, o);
  else if (a % 2 === 0 && (a + 2 * b) % 2 === 0) FTex = (x, o) => prodTex(q(1), [[X, 1], [P((a + 2 * b) / 2, a / 2), 1]], x, o);
  else FTex = (x, o) => prodTex(q(1, 2), [[X, 1], [P(a + 2 * b, a), 1]], x, o);
  return { n0: 1, f, fTex: (x, o) => factorAt(L, x, o), F, FTex, mid: polyMid(F), hint: 'Saca factor común $(k+1)$ en el lado derecho antes de desarrollar.' };
}

function squares(): SumFam {
  const f = PolyExp.poly(X.pow(2)), F = closedSum(f, 1);
  return {
    n0: 1, f, fTex: (x, o) => `${V(x, o)}^{2}`, F,
    FTex: (x, o) => prodTex(q(1, 6), [[X, 1], [P(1, 1), 1], [P(1, 2), 1]], x, o),
    mid: [`\\frac{(k+1)\\left[k(2k+1) + 6(k+1)\\right]}{6}`, `\\frac{(k+1)\\left(2k^{2} + 7k + 6\\right)}{6}`],
    hint: 'Saca factor común $(k+1)$ y factoriza el trinomio que queda: $2k^{2} + 7k + 6 = (k+2)(2k+3)$.',
  };
}

function geometric(r: Rng): SumFam {
  const b = r.int(2, 6);
  if (r.bool()) {
    // Σ_{i=0}^{n} bⁱ = (b^{n+1} − 1)/(b − 1)
    const f = PolyExp.exp(q(1), q(b)), F = closedSum(f, 0);
    const FTex: At = (x, o) => (b === 2 ? `2^{${E(x, o + 1)}} - 1` : `\\frac{${b}^{${E(x, o + 1)}} - 1}{${b - 1}}`);
    return {
      n0: 0, f, fTex: (x, o) => `${b}^{${E(x, o)}}`, F, FTex,
      mid: b === 2 ? [`2\\cdot 2^{k+1} - 1`] : [`\\frac{${b}^{k+1} - 1 + ${b - 1}\\cdot ${b}^{k+1}}{${b - 1}}`, `\\frac{${b}\\cdot ${b}^{k+1} - 1}{${b - 1}}`],
      hint: `Escribe todo con denominador común y usa $${b}^{k+1} + ${b - 1}\\cdot ${b}^{k+1} = ${b}\\cdot ${b}^{k+1} = ${b}^{k+2}$.`,
    };
  }
  // Σ_{i=1}^{n} c·b^{i−1} = c(bⁿ − 1)/(b − 1)
  const c = r.int(2, 7), f = PolyExp.exp(q(c, b), q(b)), F = closedSum(f, 1);
  const k = c % (b - 1) === 0 ? c / (b - 1) : 0;
  const FTex: At = (x, o) => (k === 1 ? `${b}^{${E(x, o)}} - 1` : k ? `${k}\\left(${b}^{${E(x, o)}} - 1\\right)` : `\\frac{${c}\\left(${b}^{${E(x, o)}} - 1\\right)}{${b - 1}}`);
  return {
    n0: 1, f, fTex: (x, o) => `${c}\\cdot ${b}^{${E(x, o - 1)}}`, F, FTex,
    mid: [`\\frac{${c}\\left(${b}^{k} - 1\\right) + ${c * (b - 1)}\\cdot ${b}^{k}}{${b - 1}}`, `\\frac{${c}\\left(${b}\\cdot ${b}^{k} - 1\\right)}{${b - 1}}`],
    hint: `Usa denominador común $${b - 1}$ y agrupa las potencias: $${b}^{k} + ${b - 1}\\cdot ${b}^{k} = ${b}^{k+1}$.`,
  };
}

function consecutive(m: number): SumFam {
  // Σ i(i+1)…(i+m−1) = n(n+1)…(n+m)/(m+1)
  const factors = Array.from({ length: m }, (_, j) => P(j, 1));
  const f = PolyExp.poly(factors.reduce((s, p) => s.mul(p), P(1))), F = closedSum(f, 1);
  const term: At = (x, o) => factors.map(p => factorAt(p, x, o)).join('');
  return {
    n0: 1, f, fTex: term, F,
    FTex: (x, o) => prodTex(q(1, m + 1), [...factors, P(m, 1)].map(p => [p, 1] as [Poly, number]), x, o),
    mid: [`${factors.map(p => factorAt(p, 'k', 1)).join('')}\\left(\\frac{k}{${m + 1}} + 1\\right)`],
    hint: `Saca factor común $${factors.map(p => factorAt(p, 'k', 1)).join('')}$: lo que queda es $\\frac{k}{${m + 1}} + 1 = \\frac{k + ${m + 1}}{${m + 1}}$.`,
  };
}

function cubes(): SumFam {
  const f = PolyExp.poly(X.pow(3)), F = closedSum(f, 1);
  const half: At = (x, o) => `\\frac{${factorAt(X, x, o)}${factorAt(P(1, 1), x, o)}}{2}`;
  return {
    n0: 1, f, fTex: (x, o) => `${V(x, o)}^{3}`, F, FTex: (x, o) => `\\left(${half(x, o)}\\right)^{2}`,
    mid: [`\\frac{(k+1)^{2}\\left[k^{2} + 4(k+1)\\right]}{4}`, `\\frac{(k+1)^{2}(k+2)^{2}}{4}`],
    hint: 'Saca factor común $\\frac{(k+1)^{2}}{4}$: queda $k^{2} + 4k + 4 = (k+2)^{2}$.',
  };
}

function oddSquares(): SumFam {
  const L = P(-1, 2), f = PolyExp.poly(L.pow(2)), F = closedSum(f, 1);
  return {
    n0: 1, f, fTex: (x, o) => `${factorAt(L, x, o)}^{2}`, F,
    FTex: (x, o) => prodTex(q(1, 3), [[X, 1], [P(-1, 2), 1], [P(1, 2), 1]], x, o),
    mid: [`\\frac{(2k+1)\\left[k(2k-1) + 3(2k+1)\\right]}{3}`, `\\frac{(2k+1)\\left(2k^{2} + 5k + 3\\right)}{3}`],
    hint: 'Saca factor común $(2k+1)$ y factoriza: $2k^{2} + 5k + 3 = (k+1)(2k+3)$.',
  };
}

function oddCubes(): SumFam {
  const L = P(-1, 2), f = PolyExp.poly(L.pow(3)), F = closedSum(f, 1);
  return {
    n0: 1, f, fTex: (x, o) => `${factorAt(L, x, o)}^{3}`, F,
    FTex: (x, o) => prodTex(q(1), [[X, 2], [P(-1, 0, 2), 1]], x, o),
    mid: polyMid(F),
    hint: 'Desarrolla $k^{2}(2k^{2}-1) + (2k+1)^{3}$ y compáralo con $(k+1)^{2}\\left(2(k+1)^{2} - 1\\right)$ desarrollado.',
  };
}

function iPow(r: Rng, sq: boolean): SumFam {
  const b = sq ? 2 : r.pick([2, 3]);
  const f = new PolyExp([{ r: q(b), p: sq ? X.pow(2) : X }]), F = closedSum(f, 1);
  const fTex: At = (x, o) => `${V(x, o)}${sq ? '^{2}' : ''}\\cdot ${b}^{${E(x, o)}}`;
  let FTex: At;
  if (sq) FTex = (x, o) => `${factorAt(P(3, -2, 1), x, o)}\\cdot 2^{${E(x, o + 1)}} - 6`;
  else if (b === 2) FTex = (x, o) => `${factorAt(P(-1, 1), x, o)}\\cdot 2^{${E(x, o + 1)}} + 2`;
  else FTex = (x, o) => `\\frac{${factorAt(P(-1, 2), x, o)}\\cdot 3^{${E(x, o + 1)}} + 3}{4}`;
  return {
    n0: 1, f, fTex, F, FTex, mid: [F.shift(1).tex('k')],
    hint: `Escribe $${b}^{k+2} = ${b}\\cdot ${b}^{k+1}$ y agrupa los términos que llevan $${b}^{k+1}$.`,
  };
}

/** Σ_{i=1}^{n} 1/((ai + b)(ai + a + b)) = n/((a + b)(an + a + b)), con a + b ≥ 1 (a = 1, b = 0: 1/(i(i+1))). */
function telescoping(a: number, b: number): SumFam {
  const c = a + b, A = P(b, a), B = P(c, a);
  const f = new RatFn(P(1), A.mul(B)), F = new RatFn(X, B.scale(q(c)));
  const cc = c === 1 ? '' : String(c);
  const den = `${cc}${factorAt(B, 'k', 0)}${factorAt(B, 'k', 1)}`;
  return {
    n0: 1, f, fTex: (x, o) => `\\frac{1}{${factorAt(A, x, o)}${factorAt(B, x, o)}}`, F,
    FTex: (x, o) => `\\frac{${polyAt(X, x, o)}}{${c === 1 ? polyAt(B, x, o) : `${c}${factorAt(B, x, o)}`}}`,
    mid: [
      `\\frac{k${factorAt(B, 'k', 1)} + ${c}}{${den}}`,
      `\\frac{${P(c, 2 * a + b, a).tex('k')}}{${den}}`,
      `\\frac{${factorAt(B, 'k', 0)}(k+1)}{${den}}`,
    ],
    hint: `El término siguiente es $\\frac{1}{${factorAt(B, 'k', 0)}${factorAt(B, 'k', 1)}}$: usa el denominador común $${den}$ y factoriza el numerador, que tiene el factor $${B.tex('k')}$.`,
  };
}

/** Σ_{i=2}^{n} 1/(i² − 1) = (n − 1)(3n + 2)/(4n(n + 1)). */
function telescoping2(): SumFam {
  const f = new RatFn(P(1), P(-1, 0, 1)), F = new RatFn(P(-1, 1).mul(P(2, 3)), P(0, 4).mul(P(1, 1)));
  const N = P(-1, 1).mul(P(2, 3)).mul(P(2, 1)).add(P(4, 4));
  return {
    n0: 2, f, fTex: (x, o) => `\\frac{1}{${V(x, o)}^{2} - 1}`, F,
    FTex: (x, o) => `\\frac{${factorAt(P(-1, 1), x, o)}${factorAt(P(2, 3), x, o)}}{4${factorAt(X, x, o)}${factorAt(P(1, 1), x, o)}}`,
    mid: [
      `\\frac{(k-1)(3k+2)}{4k(k+1)} + \\frac{1}{k(k+2)}`,
      `\\frac{(k-1)(3k+2)(k+2) + 4(k+1)}{4k(k+1)(k+2)}`,
      `\\frac{${N.tex('k')}}{4k(k+1)(k+2)}`,
      `\\frac{k^{2}(3k+5)}{4k(k+1)(k+2)}`,
    ],
    hint: 'Antes de sumar, simplifica $(k+1)^{2} - 1 = k(k+2)$; el denominador común es $4k(k+1)(k+2)$.',
  };
}

function telescopingAny(r: Rng): SumFam {
  const a = r.int(2, 5);
  return telescoping(a, r.int(1 - a, 2));
}

export function pickSum(r: Rng, d: Difficulty): SumFam {
  const k = r.int(0, 2);
  if (d === 1) return k === 0 ? arith(r) : k === 1 ? squares() : geometric(r);
  if (d === 2) { const j = r.int(0, 4); return j === 0 ? consecutive(2) : j === 1 ? cubes() : j === 2 ? oddSquares() : j === 3 ? iPow(r, false) : telescoping(1, r.int(0, 3)); }
  const j = r.int(0, 4);
  return j === 0 ? consecutive(3) : j === 1 ? telescopingAny(r) : j === 2 ? iPow(r, true) : j === 3 ? oddCubes() : telescoping2();
}

/** Suma de dos funciones de n (para la trampa «se sumó f(k) en lugar de f(k+1)»). */
function addN(a: NTarget, b: NTarget): NTarget {
  if (a instanceof PolyExp && b instanceof PolyExp) return a.add(b);
  const ra = a instanceof RatFn ? a : new RatFn((a as PolyExp).polyPart, P(1));
  const rb = b instanceof RatFn ? b : new RatFn((b as PolyExp).polyPart, P(1));
  return new RatFn(ra.num.mul(rb.den).add(rb.num.mul(ra.den)), ra.den.mul(rb.den));
}

function sumExercise(r: Rng, base: Base, s: SumFam): Exercise {
  const { n0, fTex, FTex } = s;
  const sum = (top: string) => `\\sum_{i=${n0}}^{${top}} ${fTex('i', 0)}`;
  const stmt = (x: string, o: number) => `${sum(E(x, o))} = ${FTex(x, o)}`;
  const v0 = s.F.eval(n0);
  const first = [0, 1, 2].map(j => s.f.eval(n0 + j).tex()).reduce((a, t) => a + plus(t));
  const next = shiftN(s.F, 1);
  const traps: Trap<NTarget>[] = [
    { value: s.F, message: `Falta sumar el término siguiente, $${fTex('k', 1)}$.` },
    { value: addN(s.F, s.f), message: `Sumaste $${fTex('k', 0)}$, que ya está incluido en la suma hasta $k$; el término siguiente es $${fTex('k', 1)}$.` },
  ];
  const parts = [
    numPart('base', 'Caso base', `Calcula el valor de ambos lados para $n = ${n0}$ (deben coincidir).`, v0,
      [{ value: s.F.eval(n0 + 1), message: `Ese es el valor para $n = ${n0 + 1}$; el caso base es el primer valor de $n$, $n = ${n0}$.` }], `Valor para $n = ${n0}$`),
    hypPart(r, stmt, n0),
    exprPart('step', 'Paso inductivo',
      `Se suma a ambos lados de la hipótesis el término siguiente, $${fTex('k', 1)}$. Simplifica el lado derecho, $${FTex('k', 0)}${plus(fTex('k', 1))}$, y escribe el resultado en función de $k$.`,
      next, FTex('k', 1), traps, `Lado derecho para $n = k+1$`),
    conclPart(r, n0),
  ];
  const steps: Step[] = [
    { text: `Sea $P(n)$ el enunciado (para $n \\ge ${n0}$):`, math: stmt('n', 0) },
    { text: `**Caso base** ($n = ${n0}$): la suma tiene un solo término y la fórmula da lo mismo.`, math: `${sum(String(n0))} = ${v0.tex()}, \\qquad \\left.${FTex('n', 0)}\\right|_{n=${n0}} = ${v0.tex()}` },
    { text: `**Hipótesis de inducción:** para un entero $k \\ge ${n0}$ fijo se supone`, math: stmt('k', 0) },
    { text: `**Paso inductivo:** hay que probar $P(k+1)$:`, math: stmt('k', 1) },
    { text: 'La suma hasta $k+1$ es la suma hasta $k$ más el término siguiente; con la hipótesis:', math: `${sum('k+1')} = ${sum('k')}${plus(fTex('k', 1))} = ${FTex('k', 0)}${plus(fTex('k', 1))}` },
    { text: 'Se simplifica hasta llegar al lado derecho de $P(k+1)$:', math: `${FTex('k', 0)}${plus(fTex('k', 1))} = ${[...s.mid, FTex('k', 1)].join(' = ')}` },
    { text: `**Conclusión:** $P(${n0})$ es verdadera y $P(k) \\Rightarrow P(k+1)$ para todo $k \\ge ${n0}$; por el principio de inducción, la fórmula vale para todo entero $n \\ge ${n0}$.` },
  ];
  return proofExercise(base, {
    prompt: `Demuestra por inducción que, para todo entero $n \\ge ${n0}$, se cumple la fórmula:`,
    display: stmt('n', 0),
    given: [`Es decir: $${first} + \\cdots${plus(fTex('n', 0))} = ${FTex('n', 0)}$.`],
    parts,
    hints: [`Separa el último término: $${sum('k+1')} = ${sum('k')}${plus(fTex('k', 1))}$.`, s.hint],
    steps,
  });
}
