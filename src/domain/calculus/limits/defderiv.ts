// Derivada en un punto a partir de la definición: f'(a) = lim_{h→0} (f(a + h) − f(a)) / h.
// Polinomios (se desarrolla f(a + h)), funciones racionales (se restan fracciones) y raíces
// cuadradas (se multiplica por el conjugado). El resultado es siempre racional.
import type { Generator, Step, Trap } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { type Base, P, T, q, par, numAnswer } from './shared';
import { substTex } from '../../algebra/polynomials/shared';

const H = (p: Poly) => p.tex('h');
const DEF = (a: Q) => `f'(${a.tex()}) = \\lim_{h \\to 0} \\dfrac{f(${a.tex()} + h) - f(${a.tex()})}{h}`;
const LIM = '\\lim_{h \\to 0}';
/** «(a + h)» con a escrito tal cual: (2 + h), (-3 + h). */
const ah = (a: Q) => `(${a.tex()} + h)`;

interface Out { f: string; a: Q; value: Q; steps: Step[]; traps: Trap<Q>[] }

/** f polinómica de grado 2 o 3. */
function polyCase(r: Rng, deg: 2 | 3): Out {
  const a = q(r.nz(-3, 3));
  const c = Array.from({ length: deg + 1 }, (_, i) => q(i === deg ? r.pick([1, 2, 3, -1, -2]) : r.int(-6, 6)));
  const f = new Poly(c);
  const fa = f.eval(a);
  const shifted = f.compose(P(a, 1));           // f(a + h) como polinomio en h
  const diff = shifted.sub(Poly.const(fa));     // sin término independiente
  const quo = new Poly(diff.c.slice(1));         // (f(a+h) − f(a)) / h
  const value = quo.eval(Q.ZERO);
  const fah = T(f).replace(/x/g, ah(a));
  const deriv = new Poly(f.c.slice(1).map((x, i) => x.mul(q(i + 1))));
  return {
    f: T(f), a, value,
    steps: [
      { text: 'Definición de la derivada en un punto:', math: DEF(a) },
      { text: `Valor de la función en $x = ${a.tex()}$:`, math: `f(${a.tex()}) = ${substTex(f, a)} = ${fa.tex()}` },
      { text: `Sustituimos $x = ${a.tex()} + h$ y desarrollamos${deg === 3 ? ' (cubo de un binomio: $(p + h)^{3} = p^{3} + 3p^{2}h + 3ph^{2} + h^{3}$)' : ''}:`, math: `f${ah(a)} = ${fah} = ${H(shifted)}` },
      { text: `Restamos $f(${a.tex()})$: el término independiente se cancela y todos los términos que quedan tienen $h$.`, math: `f${ah(a)} - f(${a.tex()}) = ${H(diff)} = h\\left(${H(quo)}\\right)` },
      { text: 'Dividimos entre $h$ (que es distinto de $0$ dentro del límite) y tomamos el límite:', math: `f'(${a.tex()}) = ${LIM} \\left(${H(quo)}\\right) = ${value.tex()}` },
      { text: 'Comprobación con las reglas de derivación:', math: `f'(x) = ${T(deriv)} \\;\\Longrightarrow\\; f'(${a.tex()}) = ${value.tex()}` },
    ],
    traps: [
      { value: fa, message: `Ese es $f(${a.tex()})$, el valor de la función, no el de su derivada.` },
      { value: quo.eval(Q.ONE), message: 'Al final, $h \\to 0$: los términos que conservan $h$ desaparecen. Parece que sustituiste $h = 1$.' },
    ],
  };
}

/** f(x) = (p·x + c) / (x + b) (con p = 0, f = c / (x + b)). */
function ratCase(r: Rng): Out {
  const a = q(r.int(-3, 4));
  const b = r.int(1, 5) - Number(a.n);          // a + b > 0
  const p = r.bool(0.4) ? 0 : r.nz(-3, 3);
  let c = r.nz(-6, 6);
  while (p * b === c) c = r.nz(-6, 6);          // si p·b = c la función es constante
  const B = q(b), A = a.add(B), num = P(c, p), den = P(b, 1);
  const fa = num.eval(a).div(A);
  const k = q(p * b - c);                       // f(a+h) − f(a) = k·h / ((a+b)(a+b+h))
  const value = k.div(A.mul(A));
  const fTex = `\\dfrac{${T(num)}}{${T(den)}}`;
  const Ah = `${A.tex()} + h`;
  const numAh = num.compose(P(a, 1)).tex('h');
  return {
    f: fTex, a, value,
    steps: [
      { text: 'Definición de la derivada en un punto:', math: DEF(a) },
      { text: 'Evaluamos:', math: `f(${a.tex()}) = \\dfrac{${substTex(num, a)}}{${substTex(den, a)}} = ${fa.tex()}, \\qquad f${ah(a)} = \\dfrac{${numAh}}{${Ah}}` },
      {
        text: 'Restamos las fracciones con denominador común:',
        math: `f${ah(a)} - f(${a.tex()}) = \\dfrac{${numAh}}{${Ah}} - \\dfrac{${num.eval(a).tex()}}{${A.tex()}} = \\dfrac{${p === 0 ? `${A.tex()}\\cdot ${par(q(c))}` : `${A.tex()}\\left(${numAh}\\right)`} - ${par(num.eval(a))}\\left(${Ah}\\right)}{${A.tex()}\\left(${Ah}\\right)} = \\dfrac{${H(P(0, k))}}{${A.tex()}\\left(${Ah}\\right)}`,
      },
      { text: 'Dividimos entre $h$ y cancelamos:', math: `\\dfrac{f${ah(a)} - f(${a.tex()})}{h} = \\dfrac{${k.tex()}}{${A.tex()}\\left(${Ah}\\right)}` },
      { text: 'Tomamos el límite cuando $h \\to 0$:', math: `f'(${a.tex()}) = ${LIM} \\dfrac{${k.tex()}}{${A.tex()}\\left(${Ah}\\right)} = \\dfrac{${k.tex()}}{${A.tex()}^{2}} = ${value.tex()}` },
    ],
    traps: [
      { value: value.neg(), message: 'Revisa el signo al restar las fracciones: el segundo numerador se resta completo.' },
      { value: fa, message: `Ese es $f(${a.tex()})$, no $f'(${a.tex()})$.` },
      { value: k.div(A), message: `Al hacer $h \\to 0$, el denominador $${A.tex()}\\left(${Ah}\\right)$ vale $${A.tex()}^{2}$, no $${A.tex()}$.` },
    ],
  };
}

/** f(x) = √(p·x + c) con p·a + c = s². */
function sqrtCase(r: Rng): Out {
  const a = q(r.int(-3, 6));
  const s = q(r.int(1, 5));
  const p = q(r.pick([1, 2, 3, 4, 5, -1, -2]));
  const u = new Poly([s.mul(s).sub(p.mul(a)), p]);
  const value = p.div(s.mul(q(2)));
  const inner = u.compose(P(a, 1)).tex('h');    // s² + p·h
  const sq = s.mul(s).tex();
  return {
    f: `\\sqrt{${T(u)}}`, a, value,
    steps: [
      { text: 'Definición de la derivada en un punto:', math: DEF(a) },
      { text: 'Evaluamos:', math: `f(${a.tex()}) = \\sqrt{${sq}} = ${s.tex()}, \\qquad f${ah(a)} = \\sqrt{${T(u).replace(/x/g, ah(a))}} = \\sqrt{${inner}}` },
      { text: 'Al sustituir $h = 0$ sale $\\frac{0}{0}$. Multiplicamos por el conjugado:', math: `\\dfrac{\\sqrt{${inner}} - ${s.tex()}}{h}\\cdot\\dfrac{\\sqrt{${inner}} + ${s.tex()}}{\\sqrt{${inner}} + ${s.tex()}} = \\dfrac{\\left(${inner}\\right) - ${sq}}{h\\left(\\sqrt{${inner}} + ${s.tex()}\\right)} = \\dfrac{${H(P(0, p))}}{h\\left(\\sqrt{${inner}} + ${s.tex()}\\right)}` },
      { text: 'Cancelamos $h$ y tomamos el límite:', math: `f'(${a.tex()}) = ${LIM} \\dfrac{${p.tex()}}{\\sqrt{${inner}} + ${s.tex()}} = \\dfrac{${p.tex()}}{${s.tex()} + ${s.tex()}} = ${value.tex()}` },
      { text: 'Comprobación con la regla de la cadena:', math: `f'(x) = \\dfrac{${p.tex()}}{2\\sqrt{${T(u)}}} \\;\\Longrightarrow\\; f'(${a.tex()}) = \\dfrac{${p.tex()}}{2\\cdot ${s.tex()}} = ${value.tex()}` },
    ],
    traps: [
      ...(p.isOne() ? [] : [{ value: Q.ONE.div(s.mul(q(2))), message: `Al restar los radicandos queda $${H(P(0, p))}$, no $h$: falta el factor $${p.tex()}$.` }]),
      { value: p.div(s), message: `El conjugado en $h = 0$ vale $${s.tex()} + ${s.tex()} = ${s.mul(q(2)).tex()}$.` },
      { value: s, message: `Ese es $f(${a.tex()})$, no $f'(${a.tex()})$.` },
    ],
  };
}

export const limDefDeriv: Generator = {
  id: 'lim-def', topic: 'limits', title: 'Derivada por definición',
  description: "f'(a) como límite del cociente incremental: polinomios, funciones racionales y raíces cuadradas.",
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const o = d === 1 ? polyCase(r, 2) : d === 2 ? (r.bool() ? polyCase(r, 3) : ratCase(r)) : (r.bool(0.6) ? sqrtCase(r) : ratCase(r));
    return {
      ...base,
      prompt: `Calcula $f'(${o.a.tex()})$ usando la **definición** de derivada (límite del cociente incremental).`,
      display: `f(x) = ${o.f}`,
      answer: numAnswer(o.value, o.traps),
      answerTex: `f'(${o.a.tex()}) = ${o.value.tex()}`,
      hints: [
        `Escribe la definición: $${DEF(o.a)}$.`,
        `Calcula por separado $f(${o.a.tex()})$ y $f(${o.a.tex()} + h)$; al restar, todo lo que queda debe tener un factor $h$.`,
        'Con fracciones, usa denominador común; con raíces, multiplica por el conjugado. Cancela $h$ antes de hacer $h \\to 0$.',
      ],
      steps: o.steps,
    };
  },
};
