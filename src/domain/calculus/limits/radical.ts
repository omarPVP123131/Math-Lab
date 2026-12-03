// Límites 0/0 con raíces cuadradas: se multiplica por el conjugado (en el numerador, en el
// denominador o en ambos), se usa (√u − √v)(√u + √v) = u − v, se cancela (x − a) y se sustituye.
// Los radicandos valen cuadrados perfectos en x = a, así que el resultado es siempre racional.
import type { Generator, Step, Trap } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { type Base, P, T, q, lin, numAnswer, limTex, wrap, times, prodNums } from './shared';
import { substTex } from '../../algebra/polynomials/shared';

/** Parte del cociente: una diferencia de raíces √u − √v (v puede ser constante s²) o un polinomio. */
type Side =
  | { k: 'rad'; u: Poly; v: Poly; s: Q }   // √u(a) = √v(a) = s
  | { k: 'poly'; p: Poly };

const isConst = (p: Poly) => p.degree <= 0;
const sqrtTex = (p: Poly, s: Q) => (isConst(p) ? s.tex() : `\\sqrt{${T(p)}}`);
const sideTex = (x: Side) => (x.k === 'poly' ? T(x.p) : `${sqrtTex(x.u, x.s)} - ${sqrtTex(x.v, x.s)}`);
const conjTex = (x: Extract<Side, { k: 'rad' }>) => `${sqrtTex(x.u, x.s)} + ${sqrtTex(x.v, x.s)}`;
/** Lo que queda al multiplicar por el conjugado: u − v (o el polinomio). */
const reduced = (x: Side) => (x.k === 'poly' ? x.p : x.u.sub(x.v));
const quot = (p: Poly, a: Q) => p.divmod(lin(a)).q;

/** √(p·x + c) con p·a + c = s². */
function linRad(r: Rng, a: Q, s: Q): Poly {
  const p = q(r.pick([1, 1, 2, 3, 4, -1]));
  return new Poly([s.mul(s).sub(p.mul(a)), p]);
}
/** √(x² + c) con a² + c = s² y c ≠ 0 (por ejemplo a = 4, s = 5, c = 9). */
const PYTH: [number, number][] = [[3, 5], [4, 5], [5, 13], [6, 10], [8, 10], [12, 13], [2, 3], [1, 2], [2, 4], [3, 4], [1, 3]];

function rad(r: Rng, a: Q, both: boolean): Extract<Side, { k: 'rad' }> {
  const s = q(r.int(1, 5));
  const u = linRad(r, a, s);
  let v = Poly.const(s.mul(s));
  if (both) { do v = linRad(r, a, s); while (v.equals(u)); }
  return { k: 'rad', u, v, s };
}

interface Setup { a: Q; num: Side; den: Side }

function level1(r: Rng): Setup {
  const a = q(r.int(-4, 6));
  const R = rad(r, a, false), L: Side = { k: 'poly', p: lin(a) };
  return r.bool(0.7) ? { a, num: R, den: L } : { a, num: L, den: R };
}

function level2(r: Rng): Setup {
  const kind = r.pick(['quadDen', 'twoRad', 'pyth'] as const);
  if (kind === 'pyth') {
    const [x0, s0] = r.pick(PYTH);
    const a = q(r.bool() ? x0 : -x0), s = q(s0);
    const u = P(s0 * s0 - x0 * x0, 0, 1);
    return { a, num: { k: 'rad', u, v: Poly.const(s.mul(s)), s }, den: { k: 'poly', p: lin(a) } };
  }
  const a = q(r.int(-4, 5));
  if (kind === 'twoRad') return { a, num: rad(r, a, true), den: { k: 'poly', p: lin(a) } };
  let b = r.int(-5, 5);
  if (q(b).eq(a)) b += 1;
  return { a, num: rad(r, a, false), den: { k: 'poly', p: lin(a).mul(lin(q(b))) } };
}

function level3(r: Rng): Setup {
  const a = q(r.int(-3, 6));
  if (r.bool(0.6)) {
    let num = rad(r, a, false), den = rad(r, a, r.bool(0.3));
    while (num.u.equals(den.u) && num.s.eq(den.s)) den = rad(r, a, false);
    return { a, num, den };
  }
  let b = r.int(-5, 5);
  if (q(b).eq(a)) b -= 1;
  return { a, num: rad(r, a, true), den: { k: 'poly', p: lin(a).mul(lin(q(b))) } };
}

function limitRadical(base: Base, { a, num, den }: Setup) {
  const display = `${limTex(a)} \\dfrac{${sideTex(num)}}{${sideTex(den)}}`;
  const rn = reduced(num), rd = reduced(den);
  const kn = quot(rn, a), kd = quot(rd, a);
  // Valor: [u−v]/(x−a) en a, por el conjugado del otro lado, entre lo análogo.
  const cn = num.k === 'rad' ? num.s.mul(q(2)) : Q.ONE;
  const cd = den.k === 'rad' ? den.s.mul(q(2)) : Q.ONE;
  const value = kn.eval(a).mul(cd).div(kd.eval(a).mul(cn));
  const conjs = [num, den].filter((x): x is Extract<Side, { k: 'rad' }> => x.k === 'rad');
  const both = conjs.length === 2;
  const conjProduct = conjs.map(c => `\\left(${conjTex(c)}\\right)`).join('');
  const sideAfter = (x: Side, other: Side) =>
    times(quot(reduced(x), a), `(${T(lin(a))})${other.k === 'rad' ? `\\left(${conjTex(other)}\\right)` : ''}`);
  const steps: Step[] = [
    { text: `Al sustituir $x = ${a.tex()}$, numerador y denominador valen $0$: es la indeterminación $\\frac{0}{0}$.` },
    {
      text: both ? 'Hay raíces arriba y abajo: multiplicamos y dividimos por los **dos** conjugados.' : `Multiplicamos y dividimos por el conjugado de la parte con raíces, $${conjTex(conjs[0])}$:`,
      math: `${display} = ${limTex(a)} \\dfrac{\\left(${sideTex(num)}\\right)${conjProduct}}{\\left(${sideTex(den)}\\right)${conjProduct}}`,
    },
    ...conjs.map(c => ({
      text: 'Por la diferencia de cuadrados, $(\\sqrt{u} - \\sqrt{v})(\\sqrt{u} + \\sqrt{v}) = u - v$:',
      math: `\\left(${sideTex(c)}\\right)\\left(${conjTex(c)}\\right) = ${wrap(c.u)} - ${isConst(c.v) ? c.s.mul(c.s).tex() : wrap(c.v)} = ${T(reduced(c))} = ${times(quot(reduced(c), a), `(${T(lin(a))})`)}`,
    })),
    {
      text: 'Factorizamos y dejamos sin desarrollar los conjugados:',
      math: `${limTex(a)} \\dfrac{${sideAfter(num, den)}}{${sideAfter(den, num)}}`,
    },
    {
      text: `Cancelamos $(${T(lin(a))})$, que es distinto de cero mientras $x \\to ${a.tex()}$:`,
      math: `${limTex(a)} \\dfrac{${times(kn, den.k === 'rad' ? `\\left(${conjTex(den)}\\right)` : '')}}{${times(kd, num.k === 'rad' ? `\\left(${conjTex(num)}\\right)` : '')}}`,
    },
    {
      text: `Sustituimos $x = ${a.tex()}$: cada conjugado vale el doble de la raíz (${conjs.map(c => `$${conjTex(c)} = ${c.s.tex()} + ${c.s.tex()} = ${c.s.mul(q(2)).tex()}$`).join(' y ')}).`,
      math: `\\dfrac{${kn.isConst() ? prodNums([kn.coef(0), cd]) : `\\left(${substTex(kn, a)}\\right)${cd.isOne() ? '' : `\\cdot ${cd.tex()}`}`}}{${kd.isConst() ? prodNums([kd.coef(0), cn]) : `\\left(${substTex(kd, a)}\\right)${cn.isOne() ? '' : `\\cdot ${cn.tex()}`}`}} = ${value.tex()}`,
    },
  ];
  const traps: Trap<Q>[] = [
    { value: Q.ZERO, message: '$\\frac{0}{0}$ es una indeterminación, no $0$: multiplica por el conjugado.' },
    { value: Q.ONE, message: '$\\frac{0}{0}$ no vale $1$: es una indeterminación. Multiplica por el conjugado.' },
  ];
  // Error típico: el conjugado vale s + s = 2s, no s.
  if (num.k === 'rad') traps.push({ value: value.mul(q(2)), message: `Revisa el conjugado: en $x = ${a.tex()}$ vale $${num.s.tex()} + ${num.s.tex()} = ${num.s.mul(q(2)).tex()}$, no $${num.s.tex()}$.` });
  if (den.k === 'rad') traps.push({ value: value.div(q(2)), message: `Revisa el conjugado del denominador: en $x = ${a.tex()}$ vale $${den.s.mul(q(2)).tex()}$, no $${den.s.tex()}$.` });
  traps.push({ value: value.neg(), message: 'Revisa el signo: al desarrollar $u - v$ resta **todo** el segundo radicando.' });
  return {
    ...base,
    prompt: 'Calcula el límite racionalizando: multiplica por el conjugado de la expresión con raíces.',
    display,
    answer: numAnswer(value, traps),
    answerTex: `${display} = ${value.tex()}`,
    hints: [
      'Sustituye: si sale $\\frac{0}{0}$, hay que transformar la expresión antes de evaluar.',
      'El conjugado de $\\sqrt{u} - b$ es $\\sqrt{u} + b$; su producto es $u - b^{2}$, sin raíces.',
      both ? 'Con raíces en el numerador y en el denominador, multiplica por los dos conjugados. No desarrolles los conjugados que no simplificas.' : `Después de multiplicar aparece el factor $${T(lin(a))}$ arriba y abajo: cancélalo y sustituye.`,
    ],
    steps,
  };
}

export const limRadical: Generator = {
  id: 'lim-rad', topic: 'limits', title: 'Límites 0/0 con radicales',
  description: 'Racionalización con el conjugado: una o dos raíces, radicandos cuadráticos y raíces en el numerador y el denominador.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    return limitRadical(base, d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r));
  },
};
