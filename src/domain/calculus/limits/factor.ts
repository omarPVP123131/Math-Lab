// Límites de cocientes de polinomios con indeterminación 0/0: se factoriza (x − a) en el numerador y
// en el denominador con Ruffini (dos veces si la raíz es doble), se simplifica y se sustituye.
import type { Generator, Step, Trap } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { substTex } from '../../algebra/polynomials/shared';
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { type Base, P, T, q, lin, numAnswer, factorOut, limTex, linPow, wrap } from './shared';

interface Setup { a: Q; num: Poly; den: Poly; k: number }

/** Polinomio aleatorio que no se anula en a. */
function noRootAt(r: Rng, deg: number, a: Q, lead: number[], m = 5): Poly {
  for (;;) {
    const c = Array.from({ length: deg + 1 }, (_, i) => q(i === deg ? r.pick(lead) : r.int(-m, m)));
    const p = new Poly(c);
    if (!p.eval(a).isZero()) return p;
  }
}

/** Nivel normal: cuadrática entre cuadrática (o entre x − a), con un factor común x − a. */
function level1(r: Rng): Setup {
  const a = q(r.nz(-5, 5));
  const A = noRootAt(r, 1, a, [1, 1, 2, 3]);
  const B = r.bool(0.25) ? P(1) : noRootAt(r, 1, a, [1, 1, 1, 2]);
  return { a, num: lin(a).mul(A), den: lin(a).mul(B), k: 1 };
}

/** Nivel intermedio: cúbica entre cuadrática (diferencias de cubos o cúbicas con Ruffini). */
function level2(r: Rng): Setup {
  const a = q(r.nz(-4, 4));
  if (r.bool(0.35)) {
    // x³ − a³ entre x² − a² (o entre x² + b·x + c con raíz a)
    const num = P(a.pow(3).neg(), 0, 0, 1);
    const den = r.bool() ? P(a.pow(2).neg(), 0, 1) : lin(a).mul(noRootAt(r, 1, a, [1, 2]));
    return { a, num, den, k: 1 };
  }
  const A = noRootAt(r, 2, a, [1, 1, 2, -1], 4);
  const B = noRootAt(r, 1, a, [1, 2, 3]);
  return { a, num: lin(a).mul(A), den: lin(a).mul(B), k: 1 };
}

/** Nivel difícil: raíz doble (dos divisiones de Ruffini) o x⁴ − a⁴ entre x³ − a³. */
function level3(r: Rng): Setup {
  const a = q(r.nz(-3, 3));
  if (r.bool(0.3)) return { a, num: P(a.pow(4).neg(), 0, 0, 0, 1), den: P(a.pow(3).neg(), 0, 0, 1), k: 1 };
  const sq = lin(a).pow(2);
  const A = noRootAt(r, 1, a, [1, 1, 2]);
  const B = r.bool(0.3) ? P(r.pick([1, 2, 3])) : noRootAt(r, 1, a, [1, 1, 2, -1]);
  return { a, num: sq.mul(A), den: sq.mul(B), k: 2 };
}

function limitFactor(base: Base, s: Setup) {
  const { a, num, den, k } = s;
  const fn = factorOut(num, a, k), fd = factorOut(den, a, k);
  const value = fn.q.eval(a).div(fd.q.eval(a));
  const display = `${limTex(a)} \\dfrac{${T(num)}}{${T(den)}}`;
  const traps: Trap<Q>[] = [
    { value: Q.ZERO, message: 'Al sustituir sale $\\frac{0}{0}$, que es una **indeterminación**: no significa que el límite valga $0$. Factoriza y simplifica.' },
    { value: Q.ONE, message: '$\\frac{0}{0}$ no vale $1$: es una indeterminación. Factoriza $(x - a)$ arriba y abajo y simplifica.' },
  ];
  const nb = fd.q.eval(a.neg());
  if (!nb.isZero()) {
    const v = fn.q.eval(a.neg()).div(nb);
    if (!v.eq(value)) traps.push({ value: v, message: `Parece que sustituiste $x = ${a.neg().tex()}$: el límite es cuando $x \\to ${a.tex()}$.` });
  }
  // Simplificar solo una vez cuando la raíz es doble: queda otra vez 0/0 (no hay valor), así que no hay trampa.
  const one = fd.q.isConst() && fd.q.coef(0).isOne();
  const mulTex = (p: Poly) => (p.isConst() && p.coef(0).isOne() ? linPow(a, k) : `${linPow(a, k)}${wrap(p)}`);
  const simp = one ? wrap(fn.q) : `\\dfrac{${T(fn.q)}}{${T(fd.q)}}`;
  const steps: Step[] = [
    { text: `Sustituimos $x = ${a.tex()}$ en el numerador y en el denominador:`, math: `${substTex(num, a)} = 0, \\qquad ${substTex(den, a)} = 0` },
    { text: `Resulta la indeterminación $\\frac{0}{0}$. Por el teorema del factor, $${T(lin(a))}$ divide a ambos polinomios. Dividimos el numerador con Ruffini${k === 2 ? ' (dos veces: la raíz es doble)' : ''}:`, math: fn.tables.join(' \\qquad ') },
    { text: 'Y el denominador:', math: fd.tables.join(' \\qquad ') },
    { text: `Como $x \\to ${a.tex()}$ pero $x \\ne ${a.tex()}$, podemos cancelar $${linPow(a, k)}$:`, math: `${display} = ${limTex(a)} \\dfrac{${mulTex(fn.q)}}{${mulTex(fd.q)}} = ${limTex(a)} ${simp}` },
    { text: 'Ahora sí podemos sustituir, porque el denominador ya no se anula:', math: one ? `${substTex(fn.q, a)} = ${value.tex()}` : `\\dfrac{${substTex(fn.q, a)}}{${substTex(fd.q, a)}} = \\dfrac{${fn.q.eval(a).tex()}}{${fd.q.eval(a).tex()}} = ${value.tex()}` },
  ];
  return {
    ...base,
    prompt: 'Calcula el límite. Si al sustituir aparece $\\frac{0}{0}$, factoriza y simplifica.',
    display,
    answer: numAnswer(value, traps),
    answerTex: `${display} = ${value.tex()}`,
    hints: [
      'Sustituye primero: si sale $\\frac{0}{0}$, el límite es una indeterminación que hay que deshacer.',
      `Si un polinomio se anula en $x = ${a.tex()}$, es divisible entre $${T(lin(a))}$ (teorema del factor). Usa Ruffini.`,
      k === 2 ? 'Después de cancelar una vez sigue saliendo $\\frac{0}{0}$: la raíz es doble, vuelve a dividir.' : 'Cancela el factor común y vuelve a sustituir.',
    ],
    steps,
  };
}

export const limFactor: Generator = {
  id: 'lim-fact', topic: 'limits', title: 'Límites 0/0 por factorización',
  description: 'Cocientes de polinomios que dan 0/0: factor común con Ruffini, diferencias de potencias y raíces dobles.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    return limitFactor(base, d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r));
  },
};
