// Recta tangente (y normal) a la gráfica de f en x = a: y − f(a) = f′(a)(x − a). Nivel normal: polinomio,
// como x³ − 2x en x = 1. Nivel intermedio: producto con e^{k(x−a)}, producto con ln x en x = 1, raíz
// √(x² + k) o cociente de lineales, todos con valores exactos racionales. Nivel difícil: tangente y normal.
import type { Generator, Step, Trap } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { type Base, P, T, q, lin, deriv, multiExercise, fxAnswer, fxPart, cx } from './shared';

const AT = [0.25, 0.5, 1.5, 2, 2.5, 3, 4, 5];

interface Case {
  /** f(x) en LaTeX */
  f: string;
  a: Q;
  y0: Q;
  m: Q;
  /** f′(x) en LaTeX (para la trampa de no evaluar la pendiente) */
  fp: string;
  /** pasos para derivar */
  derive: Step[];
  /** cálculo de f(a) y f′(a) */
  evalF: string;
  evalFp: string;
}

const par = (x: Q) => (x.sign() < 0 ? `\\left(${x.tex()}\\right)` : x.tex());
const wpp = (p: Poly) => (p.c.filter(c => !c.isZero()).length > 1 ? `\\left(${T(p)}\\right)` : T(p));
/** Sustituye x por a en el LaTeX de un polinomio, con paréntesis: «(2)^{3} - 2(2)». */
const subst = (p: Poly, a: Q) => {
  const terms: string[] = [];
  for (let k = p.degree; k >= 0; k--) {
    const c = p.coef(k); if (c.isZero()) continue;
    const pw = k === 0 ? '' : k === 1 ? `(${a.tex()})` : `(${a.tex()})^{${k}}`;
    const abs = c.abs();
    const body = k === 0 ? abs.tex() : `${abs.isOne() ? '' : abs.tex()}${pw}`;
    terms.push(terms.length ? `${c.sign() < 0 ? ' - ' : ' + '}${body}` : `${c.sign() < 0 ? '-' : ''}${body}`);
  }
  return terms.join('') || '0';
};

function polynomial(r: Rng): Case {
  for (;;) {
    const p = r.bool(0.7) ? P(r.int(-4, 4), r.int(-5, 5), r.int(-3, 3), r.pick([1, -1, 2])) : P(r.int(-3, 3), r.int(-4, 4), r.pick([1, -1, 2, -2, 3]));
    const a = q(r.int(-2, 3));
    const dp = deriv(p);
    if (dp.eval(a).isZero() && r.bool(0.8)) continue;
    return {
      f: T(p), a, y0: p.eval(a), m: dp.eval(a), fp: T(dp),
      derive: [{ text: 'Derivamos término a término:', math: `f'(x) = ${T(dp)}` }],
      evalF: `f(${a.tex()}) = ${subst(p, a)} = ${p.eval(a).tex()}`,
      evalFp: `f'(${a.tex()}) = ${subst(dp, a)} = ${dp.eval(a).tex()}`,
    };
  }
}

/** p(x)·e^{k(x − a)}: en x = a la exponencial vale 1. */
function expProduct(r: Rng): Case {
  const p = r.bool(0.5) ? P(r.int(-3, 3), r.pick([1, 2, -1, 3])) : P(r.int(-3, 3), r.int(-3, 3), r.pick([1, -1, 2]));
  const k = r.pick([1, 2, -1, 3, -2]);
  const a = q(r.pick([0, 1, 1, -1, 2]));
  const g = P(a.mul(q(-k)), q(k));
  const E = `e^{${T(g)}}`;
  const dp = deriv(p), inner = dp.add(p.scale(q(k)));
  return {
    f: `${wpp(p)}${E}`, a, y0: p.eval(a), m: inner.eval(a), fp: `${E}\\left(${T(inner)}\\right)`,
    derive: [
      { text: `Regla del producto con $u = ${T(p)}$ y $v = ${E}$; por la regla de la cadena, $v' = ${k === 1 ? '' : k === -1 ? '-' : k}${E}$.`, math: `f'(x) = ${wpp(dp).replace(/^(-?)1$/, '$1')}${E} + ${wpp(p)}${k === 1 ? '' : `\\cdot ${k < 0 ? `\\left(${k}\\right)` : k}`}${E} = ${E}\\left(${T(inner)}\\right)` },
    ],
    evalF: `f(${a.tex()}) = ${wpp(p).replace(/x/g, `(${a.tex()})`)}\\,e^{0} = ${p.eval(a).tex()}`,
    evalFp: `f'(${a.tex()}) = e^{0}\\left(${subst(inner, a)}\\right) = ${inner.eval(a).tex()}`,
  };
}

/** p(x)·ln x en x = 1: f(1) = 0 y f′(1) = p(1). */
function lnProduct(r: Rng): Case {
  for (;;) {
    const p = r.bool(0.5) ? P(r.int(-3, 3), r.pick([1, 2, 3, -1])) : P(r.int(-2, 2), r.int(-2, 2), r.pick([1, 2, -1]));
    const one = q(1);
    if (p.eval(one).isZero()) continue;
    const dp = deriv(p);
    const fp = `${dp.isConst() ? (dp.coef(0).isOne() ? '' : dp.coef(0).eq(q(-1)) ? '-' : dp.coef(0).tex()) : wpp(dp)}\\ln x + \\frac{${T(p)}}{x}`;
    return {
      f: `${wpp(p)}\\ln x`, a: one, y0: Q.ZERO, m: p.eval(one), fp,
      derive: [{ text: `Regla del producto con $u = ${T(p)}$ y $v = \\ln x$, $v' = \\frac{1}{x}$:`, math: `f'(x) = ${fp}` }],
      evalF: `f(1) = ${wpp(p).replace(/x/g, '(1)')}\\ln 1 = 0 \\qquad (\\ln 1 = 0)`,
      evalFp: `f'(1) = ${dp.isConst() ? dp.coef(0).tex() : `(${subst(dp, one)})`}\\cdot 0 + \\frac{${subst(p, one)}}{1} = ${p.eval(one).tex()}`,
    };
  }
}

/** √(bx + c) en un punto donde bx + c = s². */
function rootLinear(r: Rng): Case {
  for (;;) {
    const b = r.pick([1, 2, 3, 4, 5, -1, -2, 6, 8]), a0 = r.int(-3, 4), s = r.int(1, 5);
    const c = s * s - b * a0;
    if (c === 0 || Math.abs(c) > 30) continue;
    const a = q(a0), lin2 = P(c, b);
    return {
      f: `\\sqrt{${T(lin2)}}`, a, y0: q(s), m: q(b, 2 * s), fp: `\\frac{${b}}{2\\sqrt{${T(lin2)}}}`,
      derive: [{ text: `Regla de la cadena: $\\left(\\sqrt{u}\\right)' = \\frac{u'}{2\\sqrt{u}}$ con $u = ${T(lin2)}$, $u' = ${b}$:`, math: `f'(x) = \\frac{${b}}{2\\sqrt{${T(lin2)}}}` }],
      evalF: `f(${a.tex()}) = \\sqrt{${subst(lin2, a)}} = \\sqrt{${s * s}} = ${s}`,
      evalFp: `f'(${a.tex()}) = \\frac{${b}}{2\\sqrt{${s * s}}} = \\frac{${b}}{${2 * s}} = ${q(b, 2 * s).tex()}`,
    };
  }
}

/** √(x² + k) en un punto donde x² + k es un cuadrado perfecto. */
function root(r: Rng): Case {
  let a0 = 0, s = 0, k = 0;
  do { a0 = r.nz(-6, 6); s = r.int(Math.abs(a0) + 1, 10); k = s * s - a0 * a0; } while (k > 64);
  const a = q(a0);
  return {
    f: `\\sqrt{x^{2} + ${k}}`, a, y0: q(s), m: q(a0, s), fp: `\\frac{x}{\\sqrt{x^{2} + ${k}}}`,
    derive: [{ text: 'Regla de la cadena: $\\left(\\sqrt{u}\\right)\' = \\frac{u\'}{2\\sqrt{u}}$ con $u = x^{2} + ' + k + '$, $u\' = 2x$:', math: `f'(x) = \\frac{2x}{2\\sqrt{x^{2} + ${k}}} = \\frac{x}{\\sqrt{x^{2} + ${k}}}` }],
    evalF: `f(${a.tex()}) = \\sqrt{${par(a)}^{2} + ${k}} = \\sqrt{${s * s}} = ${s}`,
    evalFp: `f'(${a.tex()}) = \\frac{${a.tex()}}{${s}}`,
  };
}

/** (αx + β)/(x + δ): f′ = (αδ − β)/(x + δ)². */
function quotient(r: Rng): Case {
  for (;;) {
    const al = r.pick([1, 2, 3, -1, -2]), be = r.int(-5, 5), de = r.int(-3, 3);
    const det = al * de - be;
    const a = q(r.int(-2, 3));
    if (det === 0 || a.add(q(de)).isZero()) continue;
    const num = P(be, al), den = P(de, 1);
    const den2 = de === 0 ? 'x^{2}' : `\\left(${T(den)}\\right)^{2}`;
    const uv = al === 1 ? wpp(den) : al === -1 ? `-${wpp(den)}` : `${al < 0 ? `(${al})` : al}${wpp(den)}`;
    const y0 = num.eval(a).div(den.eval(a)), m = q(det).div(den.eval(a).pow(2));
    return {
      f: `\\frac{${T(num)}}{${T(den)}}`, a, y0, m, fp: `\\frac{${det}}{${den2}}`,
      derive: [{ text: "Regla del cociente: $\\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^{2}}$:", math: `f'(x) = \\frac{${uv} - ${wpp(num)}\\cdot 1}{${den2}} = ${det < 0 ? '-' : ''}\\frac{${Math.abs(det)}}{${den2}}` }],
      evalF: `f(${a.tex()}) = \\frac{${subst(num, a)}}{${subst(den, a)}} = ${y0.tex()}`,
      evalFp: `f'(${a.tex()}) = ${det < 0 ? '-' : ''}\\frac{${Math.abs(det)}}{(${den.eval(a).tex()})^{2}} = ${m.tex()}`,
    };
  }
}

/** y − y0 = m(x − a) sin «− (−1)» ni «(x)»: «y + 1 = 4x», «y - 11 = 10(x - 3)». */
const pointSlopeTex = (m: Q, a: Q, y0: Q) => {
  const left = y0.isZero() ? 'y' : y0.sign() < 0 ? `y + ${y0.neg().tex()}` : `y - ${y0.tex()}`;
  const right = m.isZero() ? '0' : a.isZero() ? cx(m, 'x') : cx(m, `\\left(${T(lin(a))}\\right)`);
  return `${left} = ${right}`;
};

/** y = m(x − a) + y0 desarrollado. */
const lineTex = (m: Q, a: Q, y0: Q) => T(P(y0.sub(m.mul(a)), m));

export const appTangent: Generator = {
  id: 'app-tan', topic: 'applications', title: 'Recta tangente y normal',
  description: 'Ecuación de la recta tangente (y, en el nivel difícil, la normal) a la gráfica de f en x = a, con polinomios, exponenciales, logaritmos, raíces y cocientes.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    let c: Case;
    for (;;) {
      c = d === 1 ? polynomial(r) : r.pick([expProduct, lnProduct, root, rootLinear, quotient])(r);
      if (d < 3 || !c.m.isZero()) break;
    }
    const { a, y0, m } = c;
    const target = lineTex(m, a, y0);
    const xa = T(lin(a));
    const pointSlope = pointSlopeTex(m, a, y0);
    const traps: Trap<string>[] = [
      { value: T(P(0, m)), message: `La recta debe pasar por el punto $(${a.tex()},\\ ${y0.tex()})$: no basta con la pendiente.` },
      { value: T(P(m, y0)), message: `Intercambiaste los papeles: la pendiente es $f'(${a.tex()}) = ${m.tex()}$ y el punto es $(${a.tex()},\\ f(${a.tex()})) = (${a.tex()},\\ ${y0.tex()})$.` },
      { value: T(P(y0.add(m.mul(a)), m)), message: `En $y - y_0 = m(x - x_0)$ va $x - x_0 = ${xa}$: revisa el signo al sustituir $x_0 = ${a.tex()}$.` },
      { value: T(P(y0, m)), message: `Al desarrollar $${par(m)}\\left(${xa}\\right)$ falta el término $${m.mul(a).neg().tex()}$.` },
      { value: `\\left(${c.fp}\\right)\\left(${xa}\\right) + ${par(y0)}`, message: `La pendiente es un número: hay que evaluar $f'(x)$ en $x = ${a.tex()}$. La recta tangente es $y = mx + b$.` },
    ];
    const steps: Step[] = [
      { text: `El punto de tangencia es $(${a.tex()},\\ f(${a.tex()}))$:`, math: c.evalF },
      ...c.derive,
      { text: `La pendiente de la tangente es la derivada en $x = ${a.tex()}$:`, math: c.evalFp },
      { text: 'Forma punto-pendiente $y - y_0 = m(x - x_0)$:', math: pointSlope },
      { text: 'Despejamos $y$ y simplificamos:', math: `y = ${target}` },
    ];
    if (d < 3) {
      return {
        ...base,
        prompt: `Halla la ecuación de la recta tangente a la gráfica de $f$ en $x = ${a.tex()}$. Escríbela en la forma $y = mx + b$.`,
        display: `f(x) = ${c.f}`,
        answer: fxAnswer(target, traps, { at: AT, name: 'y', label: 'Recta tangente: $y =$' }),
        answerTex: `y = ${target}`,
        hints: [
          `Calcula el punto $(${a.tex()},\\ f(${a.tex()}))$ y la pendiente $m = f'(${a.tex()})$.`,
          'Usa la forma punto-pendiente $y - y_0 = m(x - x_0)$ y despeja $y$.',
        ],
        steps,
      };
    }
    const mn = m.inv().neg();
    const normal = lineTex(mn, a, y0);
    steps.push(
      { text: `La normal es perpendicular a la tangente: su pendiente es $-\\frac{1}{m} = ${mn.tex()}$ (el producto de las pendientes es $-1$).`, math: `${pointSlopeTex(mn, a, y0)} \\quad\\Longrightarrow\\quad y = ${normal}` },
    );
    const ntraps: Trap<string>[] = [
      { value: lineTex(m.inv(), a, y0), message: 'Falta el signo: la pendiente de la normal es $-\\frac{1}{m}$, no $\\frac{1}{m}$.' },
      { value: lineTex(m.neg(), a, y0), message: 'La pendiente de la normal es $-\\frac{1}{m}$ (recíproco y con signo cambiado), no $-m$.' },
      { value: target, message: 'Esa es la recta tangente. La normal pasa por el mismo punto pero es perpendicular a ella.' },
      { value: T(P(0, mn)), message: `La normal también pasa por el punto $(${a.tex()},\\ ${y0.tex()})$.` },
    ];
    return multiExercise(base, {
      prompt: `Halla las ecuaciones de la recta tangente y de la recta normal a la gráfica de $f$ en $x = ${a.tex()}$, en la forma $y = mx + b$.`,
      display: `f(x) = ${c.f}`,
      parts: [
        fxPart('tan', 'Recta tangente', 'Recta tangente: $y = mx + b$', target, traps, { at: AT, name: 'y' }),
        fxPart('norm', 'Recta normal', 'Recta normal: $y = mx + b$', normal, ntraps, { at: AT, name: 'y' }),
      ],
      hints: [
        `Calcula el punto $(${a.tex()},\\ f(${a.tex()}))$ y la pendiente $m = f'(${a.tex()})$.`,
        'La normal pasa por el mismo punto con pendiente $-\\frac{1}{m}$.',
      ],
      steps,
    });
  },
};
