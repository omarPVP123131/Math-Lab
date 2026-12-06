// Exponenciales de base a: (a^{u})' = a^{u}·ln a·u'. Nivel normal: 2^{x² + bx}; nivel intermedio: bases 3, 5, 7, 10
// o fraccionarias (ln(1/2) = −ln 2) con exponentes cúbicos; nivel difícil: a^{√(x² + k)} y x·a^{bx²}
// (cadena con raíz, o producto con exponencial).
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Poly } from '../../../core/numbers/poly';
import { type Base, P, T, q, deriv, wp, pf, cx, fxAnswer, SIMPLIFY } from './shared';

const AT = [-1.5, -1, -0.5, -0.25, 0.25, 0.5, 1, 1.5];

interface Case {
  f: string; target: string; steps: Step[];
  traps: { value: string; message: string }[];
  hint: string;
}

const LN_A = (a: number) => `Falta el factor $\\ln ${a}$: $\\left(a^{u}\\right)' = a^{u}\\ln a\\cdot u'$. Solo cuando la base es $e$ ese factor vale $1$.`;
const POWER = 'La variable está en el **exponente**, no en la base: la regla $x^{n} \\to n x^{n-1}$ no se aplica aquí.';

/** a^{g(x)} con a entero o fracción unitaria 1/b. */
function polyExponent(r: Rng, d: number): Case {
  let g: Poly, a: number, inv = false;
  if (d === 1) {
    a = 2;
    g = r.bool(0.4) ? P(0, -1, 1) : P(0, r.nz(-4, 4), r.pick([1, 1, 2, -1]));
    if (r.bool(0.4)) a = r.pick([3, 5]);
  } else {
    a = r.pick([3, 5, 7, 10, 2, 3]);
    inv = r.bool(0.3);
    g = r.bool() ? P(0, r.nz(-4, 4), 0, r.pick([1, -1, 2])) : P(r.nz(-3, 3), r.nz(-5, 5), r.pick([1, 2, 3, -1]));
  }
  const B = inv ? `\\left(\\frac{1}{${a}}\\right)` : String(a);
  const G = T(g), dg = deriv(g);
  const pow = `${B}^{${G}}`;
  // Con base 1/a: ln(1/a) = −ln a, y el signo se absorbe en el polinomio.
  const front = inv ? dg.neg() : dg;
  const target = `${pf(front)}\\cdot ${pow}\\ln ${a}`;
  const steps: Step[] = [
    { text: `Es una exponencial de base $${inv ? `\\frac{1}{${a}}` : a}$ con exponente $u(x) = ${G}$. Regla: $\\left(a^{u}\\right)' = a^{u}\\ln a\\cdot u'$ (la regla de la cadena aporta $u'$).`, math: `u'(x) = ${T(dg)}` },
    { text: 'Aplicamos la regla:', math: `f'(x) = ${pow}\\cdot\\ln ${inv ? `\\frac{1}{${a}}` : a}\\cdot ${wp(dg)}` },
    ...(inv ? [{ text: `Como $\\ln \\frac{1}{${a}} = \\ln 1 - \\ln ${a} = -\\ln ${a}$, el signo pasa al polinomio:`, math: `f'(x) = ${target}` }]
      : [{ text: 'Ordenamos los factores (el polinomio delante):', math: `f'(x) = ${target}` }]),
    { text: `Comprobación rápida: $${pow} > 0$ y $\\ln ${a} > 0$, así que el signo de $f'(x)$ es el de $${T(front)}$.` },
  ];
  const lnA = inv ? `\\left(-\\ln ${a}\\right)` : `\\ln ${a}`;
  return {
    f: pow, target, steps,
    hint: `$\\left(a^{u}\\right)' = a^{u}\\ln a\\cdot u'$ con $a = ${inv ? `\\frac{1}{${a}}` : a}$ y $u = ${G}$.`,
    traps: [
      { value: `${pf(dg)}\\cdot ${pow}`, message: LN_A(a) },
      { value: `${wp(g)}\\cdot ${B}^{${T(g.sub(P(1)))}}\\cdot ${wp(dg)}`, message: POWER },
      { value: `${wp(g)}\\cdot ${B}^{${T(g.sub(P(1)))}}`, message: POWER },
      { value: `${pow}\\cdot ${lnA}`, message: `Falta la regla de la cadena: multiplica por la derivada del exponente, $u'(x) = ${T(dg)}$.` },
      ...(inv ? [{ value: `${pf(dg)}\\cdot ${pow}\\ln ${a}`, message: `Revisa el signo: $\\ln \\frac{1}{${a}} = -\\ln ${a}$.` }] : []),
    ],
  };
}

/** a^{√(x² + k)}. */
function sqrtExponent(r: Rng): Case {
  const a = r.pick([2, 3, 5, 10]), k = r.int(1, 9);
  const S = `\\sqrt{x^{2} + ${k}}`;
  const pow = `${a}^{${S}}`;
  const target = `\\frac{x\\cdot ${pow}\\ln ${a}}{${S}}`;
  return {
    f: pow, target,
    hint: `El exponente es $u = ${S}$; su derivada sale con la regla de la cadena: $u' = \\frac{2x}{2${S}}$.`,
    steps: [
      { text: `Exponencial de base $${a}$ con exponente $u(x) = ${S} = \\left(x^{2} + ${k}\\right)^{1/2}$. Derivamos el exponente con la regla de la cadena:`, math: `u'(x) = \\frac{1}{2}\\left(x^{2} + ${k}\\right)^{-1/2}\\cdot 2x = \\frac{x}{${S}}` },
      { text: "Regla de la exponencial: $\\left(a^{u}\\right)' = a^{u}\\ln a\\cdot u'$.", math: `f'(x) = ${pow}\\cdot\\ln ${a}\\cdot\\frac{x}{${S}} = ${target}` },
      { text: 'El dominio es todo $\\mathbb{R}$ porque $x^{2} + ' + k + ' > 0$ siempre; el signo de $f\'(x)$ es el de $x$.' },
    ],
    traps: [
      { value: `\\frac{x\\cdot ${pow}}{${S}}`, message: LN_A(a) },
      { value: `${pow}\\ln ${a}`, message: `Falta la regla de la cadena: multiplica por la derivada del exponente, $\\frac{x}{${S}}$.` },
      { value: `${pow}\\ln ${a}\\cdot\\frac{1}{2${S}}`, message: `La derivada de $${S}$ también lleva la cadena: $\\frac{1}{2${S}}\\cdot 2x = \\frac{x}{${S}}$.` },
      { value: `${S}\\cdot ${a}^{${S} - 1}`, message: POWER },
    ],
  };
}

/** x·a^{bx²}: producto y cadena. */
function productExponent(r: Rng): Case {
  const a = r.pick([2, 3, 5]), b = r.pick([1, -1, 2]);
  const E = cx(q(b), 'x^{2}');
  const pow = `${a}^{${E}}`;
  const two = 2 * b;
  const target = `${pow}\\left(1 ${two < 0 ? '-' : '+'} ${cx(q(Math.abs(two)), 'x^{2}')}\\ln ${a}\\right)`;
  return {
    f: `x\\cdot ${pow}`, target,
    hint: `Es un producto: $u = x$, $v = ${pow}$. Para $v'$ usa $\\left(a^{w}\\right)' = a^{w}\\ln a\\cdot w'$.`,
    steps: [
      { text: 'Es un producto $u\\cdot v$ con $u = x$ y una exponencial de base $' + a + '$:', math: `u = x, \\qquad v = ${pow}` },
      { text: `Derivamos: $u' = 1$ y, con la regla de la exponencial y la cadena (el exponente $${E}$ tiene derivada $${cx(q(two), 'x')}$):`, math: `v' = ${pow}\\ln ${a}\\cdot ${two < 0 ? `\\left(${cx(q(two), 'x')}\\right)` : cx(q(two), 'x')}` },
      { text: "Regla del producto $(uv)' = u'v + uv'$:", math: `f'(x) = 1\\cdot ${pow} + x\\cdot ${pow}\\ln ${a}\\cdot ${two < 0 ? `\\left(${cx(q(two), 'x')}\\right)` : cx(q(two), 'x')}` },
      { text: `Sacamos $${pow}$ como factor común:`, math: `f'(x) = ${target}` },
    ],
    traps: [
      { value: `${pow}\\left(1 ${two < 0 ? '-' : '+'} ${cx(q(Math.abs(two)), 'x^{2}')}\\right)`, message: LN_A(a) },
      { value: `${pow}\\ln ${a}\\cdot ${cx(q(two), 'x')}`, message: "La derivada de un producto **no** es el producto de las derivadas: $(uv)' = u'v + uv'$." },
      { value: `${pow}\\left(1 + x\\ln ${a}\\right)`, message: `Falta la regla de la cadena en el exponente: la derivada de $${E}$ es $${cx(q(two), 'x')}$.` },
      { value: `x\\cdot ${pow}\\ln ${a}\\cdot ${cx(q(two), 'x')}`, message: "Falta un término: la regla del producto tiene dos sumandos, $u'v + uv'$." },
    ],
  };
}

export const derExponential: Generator = {
  id: 'der-exp', topic: 'derivatives', title: 'Exponencial de base a',
  description: "(aᵘ)' = aᵘ·ln a·u': bases enteras y fraccionarias, exponentes polinómicos o con raíz, y productos.",
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const c = d < 3 ? polyExponent(r, d) : (r.bool() ? sqrtExponent(r) : productExponent(r));
    return {
      ...base,
      prompt: 'Deriva la función y simplifica el resultado.',
      display: `f(x) = ${c.f}`,
      answer: fxAnswer(c.target, c.traps, { at: AT }),
      answerTex: `f'(x) = ${c.target}`,
      hints: [
        "Para una base constante $a > 0$: $\\left(a^{u}\\right)' = a^{u}\\ln a\\cdot u'$. Si $a = e$, $\\ln e = 1$.",
        c.hint,
        SIMPLIFY,
      ],
      steps: c.steps,
    };
  },
};
