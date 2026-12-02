// Raíces de polinomios con coeficientes enteros: teorema de las raíces racionales, Ruffini y
// fórmula general para el factor de grado 2 que queda (raíces racionales, irracionales o complejas).
import type { Exercise, Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { CS } from '../../../core/complex/complex';
import { type Base, P, T, q, intLin, linTex, rationalRootSteps, rootsAnswer, rootsTex, solveQuad } from './shared';

/** Raíz racional n/d con d > 1 y |n| ≤ 5, irreducible. */
function fracRoot(r: Rng, avoid: Q[]): Q {
  for (;;) {
    const d = r.int(2, 3), n = r.nz(-5, 5);
    const x = q(n, d);
    if (!x.isInt() && !avoid.some(a => a.eq(x))) return x;
  }
}
/** Entero de [−m, m] distinto de 0 y de los de `avoid`. */
function intRoot(r: Rng, m: number, avoid: Q[]): Q {
  for (;;) { const x = q(r.nz(-m, m)); if (!avoid.some(a => a.eq(x))) return x; }
}

/** Factor cuadrático mónico con raíces p ± √m (irracionales) o p ± si (complejas). */
function quadFactor(r: Rng, kind: 'irr' | 'cx'): Poly {
  const p = r.int(-3, 3);
  if (kind === 'irr') { const m = r.pick([2, 3, 5, 6, 7]); return P(p * p - m, -2 * p, 1); }
  const s = r.int(1, 3);
  return P(p * p + s * s, -2 * p, 1);
}

/**
 * Ejercicio de raíces: P = signo · Π (factores lineales primitivos) · cuadrático.
 * Los pasos buscan las raíces racionales con Ruffini y resuelven el factor de grado 2 con la fórmula.
 */
function rootsExercise(base: Base, o: { rats: Q[]; quad: Poly | null; sign?: number; complexOk: boolean; hint: string; prompt: string }): Exercise {
  let p = o.rats.reduce((acc, x) => acc.mul(intLin(x)), Poly.const(q(o.sign ?? 1)));
  if (o.quad) p = p.mul(o.quad);
  const { steps: rs, found, rest } = rationalRootSteps(p);
  const quad = solveQuad(rest);
  const all: CS[] = [];
  const add = (z: CS) => { if (!all.some(w => w.eq(z))) all.push(z); };
  found.forEach(x => add(CS.of(x)));
  quad.roots.forEach(add);
  // Factorización: los factores lineales de las raíces racionales (con su multiplicidad) y el cuadrático.
  const mult = new Map<string, { x: Q; k: number }>();
  for (const x of o.rats) { const e = mult.get(x.tex()); if (e) e.k++; else mult.set(x.tex(), { x, k: 1 }); }
  const lins = [...mult.values()].sort((a, b) => a.x.toNumber() - b.x.toNumber()).map(({ x, k }) => `${linTex(x)}${k > 1 ? `^{${k}}` : ''}`).join('');
  const fact = `${(o.sign ?? 1) < 0 ? '-' : ''}${lins}${o.quad ? `\\left(${T(o.quad)}\\right)` : ''}`;
  const multiple = [...mult.values()].some(e => e.k > 1);
  const steps: Step[] = [
    ...rs,
    ...quad.steps,
    {
      text: `Factorización${o.quad && quad.kind !== 'rational' ? ` (el factor de grado 2 no se descompone con coeficientes ${quad.kind === 'complex' ? 'reales' : 'racionales'})` : ''}:`,
      math: `P(x) = ${fact}`,
    },
    { text: `Raíces distintas${multiple ? ' (la raíz múltiple se escribe una vez)' : ''}:`, math: rootsTex(all) },
  ];
  return {
    ...base,
    prompt: o.prompt,
    display: `P(x) = ${T(p)}`,
    answer: rootsAnswer(all),
    answerTex: rootsTex(all),
    hints: [
      'Teorema de las raíces racionales: los candidatos son $\\pm\\frac{p}{q}$ con $p$ divisor del término independiente y $q$ del coeficiente principal.',
      'Cuando encuentres una raíz, divide con Ruffini: el cociente tiene un grado menos y sus raíces son las que faltan.',
      o.hint,
    ],
    steps,
  };
}

export const polyRoots: Generator = {
  id: 'po-roots', topic: 'polynomials', title: 'Raíces racionales y factorización',
  description: 'Teorema de las raíces racionales, Ruffini y fórmula general: raíces enteras, fraccionarias, irracionales, complejas y múltiples.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    if (d === 1) {
      // Cúbica mónica con tres raíces enteras distintas.
      const rats: Q[] = [];
      while (rats.length < 3) rats.push(intRoot(r, 6, rats));
      return rootsExercise(base, { rats, quad: null, complexOk: false, prompt: 'Halla todas las raíces del polinomio (son enteras):', hint: 'Cuando quede un factor de grado 2, resuélvelo con la fórmula general o factorizándolo.' });
    }
    if (d === 2) {
      if (r.bool()) {
        // Cúbica no mónica: una raíz fraccionaria y dos enteras.
        const f = fracRoot(r, []), rats = [f];
        while (rats.length < 3) rats.push(intRoot(r, 4, rats));
        return rootsExercise(base, { rats, quad: null, sign: r.pick([1, -1]), complexOk: false, prompt: 'Halla todas las raíces racionales del polinomio:', hint: 'El coeficiente principal no es 1: también hay candidatos fraccionarios.' });
      }
      // Una o dos raíces enteras y un par irracional p ± √m.
      const rats: Q[] = [intRoot(r, 4, [])];
      if (r.bool()) rats.push(intRoot(r, 4, rats));
      return rootsExercise(base, { rats, quad: quadFactor(r, 'irr'), complexOk: false, prompt: 'Halla todas las raíces reales del polinomio, en forma exacta:', hint: 'El factor de grado 2 que queda tiene raíces irracionales: déjalas con radicales.' });
    }
    const v = r.int(0, 2);
    if (v === 0) {
      // Cuártica: raíz fraccionaria, raíz entera y par complejo.
      const f = fracRoot(r, []);
      return rootsExercise(base, { rats: [f, intRoot(r, 3, [f])], quad: quadFactor(r, 'cx'), complexOk: true, prompt: 'Halla todas las raíces del polinomio en $\\mathbb{C}$:', hint: 'El factor de grado 2 que queda tiene discriminante negativo: sus raíces son complejas conjugadas.' });
    }
    if (v === 1) {
      // Cuártica con una raíz doble y un par complejo.
      const x = intRoot(r, 3, []);
      return rootsExercise(base, { rats: [x, x], quad: quadFactor(r, 'cx'), complexOk: true, prompt: 'Halla todas las raíces distintas del polinomio en $\\mathbb{C}$ (escribe una sola vez las múltiples):', hint: 'Si una raíz anula también el cociente, es múltiple: vuelve a dividir entre el mismo binomio.' });
    }
    // Quíntica: dos raíces racionales (una doble) y un par irracional.
    const f = fracRoot(r, []), x = intRoot(r, 2, [f]);
    return rootsExercise(base, { rats: [f, x, x], quad: quadFactor(r, 'irr'), complexOk: false, prompt: 'Halla todas las raíces distintas del polinomio, en forma exacta (escribe una sola vez las múltiples):', hint: 'Una de las raíces es doble: después de dividir, compruébala otra vez en el cociente.' });
  },
};
