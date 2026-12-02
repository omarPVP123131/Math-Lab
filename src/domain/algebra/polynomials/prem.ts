// Teoremas del residuo y del factor: residuos sin dividir (también con exponentes grandes),
// parámetros para que un binomio sea factor o deje un residuo dado, y residuos entre divisores
// de grado 2.
import type { Exercise, Generator } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { type Base, P, T, q, ri, fromRoots, lin, linTex, mono, multiExercise, numAnswer, numPart, par, plus, polyAnswer, randPoly, ruffini, substTex, termsTex } from './shared';

/** «3k», «-k», «\frac{1}{4}k» */
const lc = (c: Q, s: string) => (c.isZero() ? '' : c.isOne() ? s : c.eq(q(-1)) ? `-${s}` : `${c.tex()}${s}`);
/** Polinomio disperso: términos [coeficiente, exponente]. */
const sparse = (terms: [number, number][]) => terms.reduce((p, [c, e]) => p.add(mono(q(c), e)), Poly.ZERO);
/** Valores de cada término de p en x0, ya calculados: «-2 - 3 + 5». */
function termValues(p: Poly, x0: Q): string {
  const vals: string[] = [];
  for (let e = p.degree; e >= 0; e--) if (!p.coef(e).isZero()) { const t = p.coef(e).mul(x0.pow(e)).tex(); vals.push(vals.length ? plus(t).trim() : t); }
  return vals.join(' ');
}
function sparseTerms(r: Rng, count: number, lo: number, hi: number, cmax: number): [number, number][] {
  const exps = r.sample(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), count).sort((a, b) => b - a);
  return [...exps.map(e => [r.nz(-cmax, cmax), e] as [number, number]), [r.nz(-9, 9), 0]];
}

/** Residuo de dividir entre x − a o entre 2x − c, sin dividir. */
function remainder(r: Rng, base: Base): Exercise {
  const v = r.int(0, 2);
  let p: Poly, x0: Q, div: Poly;
  if (v === 0) { x0 = q(r.pick([1, -1])); p = sparse(sparseTerms(r, 3, 5, 60, 5)); div = lin(x0); }
  else if (v === 1) { x0 = q(r.pick([2, -2])); p = sparse(sparseTerms(r, 3, 2, 9, 3)); div = lin(x0); }
  else { const c = r.pick([1, -1, 3, -3]); x0 = q(c, 2); p = randPoly(r, r.int(3, 4), 6, 4); div = P(-c, 2); }
  const val = p.eval(x0);
  const traps = [{ value: p.eval(x0.neg()), message: `Ese es $P\\left(${x0.neg().tex()}\\right)$: hay que evaluar en el número que **anula** el divisor, $x = ${x0.tex()}$.` }];
  if (v === 2) traps.push({ value: p.eval(q(x0.n)), message: `Evaluaste en $x = ${x0.n}$, pero $${T(div)}$ se anula en $x = ${x0.tex()}$.` });
  return {
    ...base,
    prompt: 'Sin efectuar la división, halla el residuo:',
    display: `\\left(${T(p)}\\right) \\div \\left(${T(div)}\\right)`,
    answer: numAnswer(val, traps, 'Residuo $R$'),
    answerTex: val.tex(),
    hints: [
      'Teorema del residuo: el residuo de dividir $P(x)$ entre $x - a$ es $P(a)$.',
      v === 0 ? 'Las potencias de $-1$ valen $1$ con exponente par y $-1$ con exponente impar; las de $1$ valen $1$.'
        : v === 1 ? 'Calcula cada potencia de $2$ por separado y cuida los signos con base negativa.'
        : `El divisor $${T(div)}$ se anula en $x = ${x0.tex()}$: evalúa ahí.`,
    ],
    steps: [
      { text: `Teorema del residuo: el residuo de dividir $P(x)$ entre $${T(div)}$ es el valor de $P$ en el número que anula el divisor, $x = ${x0.tex()}$. No hace falta dividir.` },
      { text: 'Sustituimos y calculamos término a término:', math: `P\\left(${x0.tex()}\\right) = ${substTex(p, x0)} = ${termValues(p, x0)} = ${val.tex()}` },
      { text: 'El residuo es:', math: `R = ${val.tex()}` },
    ],
  };
}

/** k para que x − a (o bx − c) sea factor, o para que el residuo sea r. */
function findK(r: Rng, base: Base): Exercise {
  const v = r.pick(['factor', 'rem', 'nonmonic'] as const);
  const deg = r.int(3, 4);
  let x0: Q, div: Poly;
  if (v === 'nonmonic') {
    const b = r.int(2, 3);
    let c = r.nz(-5, 5);
    while (c % b === 0) c = r.nz(-5, 5);
    x0 = q(c, b); div = P(-c, b);
  } else { x0 = ri(r, deg === 4 ? -2 : -3, deg === 4 ? 2 : 3, true); div = lin(x0); }
  const target = v === 'rem' ? ri(r, -9, 9, true) : Q.ZERO;
  const j = r.int(1, deg - 1);
  let p: Poly;
  do p = randPoly(r, deg - 1, 4, 3).mul(div).add(Poly.const(target)); while (p.coef(j).isZero() || p.coef(0).isZero());
  const k = p.coef(j), rest = p.sub(mono(k, j));
  const terms = Array.from({ length: deg + 1 }, (_, i) => deg - i).map(e => (e === j ? ['k', e] : [p.coef(e), e]) as [Q | string, number]);
  const cf = x0.pow(j), rv = rest.eval(x0);
  const flip = rest.eval(x0.neg()), cff = x0.neg().pow(j);
  const traps = [{ value: target.sub(flip).div(cff), message: `Sustituiste $x = ${x0.neg().tex()}$; el divisor $${T(div)}$ se anula en $x = ${x0.tex()}$.` }];
  const thm = v === 'rem'
    ? `Teorema del residuo: el residuo de dividir entre $${T(div)}$ es $P\\left(${x0.tex()}\\right)$, así que debe cumplirse $P\\left(${x0.tex()}\\right) = ${target.tex()}$.`
    : `Teorema del factor: $${T(div)}$ es factor de $P(x)$ si y solo si $P\\left(${x0.tex()}\\right) = 0$${v === 'nonmonic' ? `, porque $${T(div)}$ se anula en $x = ${x0.tex()}$` : ''}.`;
  return {
    ...base,
    prompt: v === 'rem'
      ? `Halla $k$ para que el residuo de dividir $P(x)$ entre $${T(div)}$ sea $${target.tex()}$:`
      : `Halla $k$ para que $${T(div)}$ sea un factor de $P(x)$:`,
    display: `P(x) = ${termsTex(terms)}`,
    answer: numAnswer(k, traps, '$k$'),
    answerTex: k.tex(),
    hints: [
      v === 'rem' ? 'El residuo de dividir entre $x - a$ es $P(a)$.' : 'Un binomio es factor si el polinomio se anula en el número que anula al binomio.',
      `Sustituye $x = ${x0.tex()}$ dejando $k$ como incógnita.`,
      'Obtienes una ecuación de primer grado en $k$.',
    ],
    steps: [
      { text: thm },
      { text: `Sustituimos $x = ${x0.tex()}$:`, math: `P\\left(${x0.tex()}\\right) = ${substTex(rest, x0)} + k\\cdot ${par(x0)}^{${j}} = ${rv.tex()}${plus(lc(cf, 'k'))}` },
      { text: `Igualamos a $${target.tex()}$ y despejamos:`, math: `${rv.tex()}${plus(lc(cf, 'k'))} = ${target.tex()} \\;\\Longrightarrow\\; k = ${k.tex()}` },
      { text: `Comprobación con Ruffini para $k = ${k.tex()}$ (el último número es el residuo):`, math: ruffini(p, x0).math },
    ],
  };
}

/** Residuo de dividir entre (x − a)(x − b), con exponentes grandes. */
function quadRemainder(r: Rng, base: Base): Exercise {
  const [a0, b0] = r.pick([[1, -1], [0, 1], [0, -1], [1, 2], [-1, 2], [1, -2], [-1, -2], [0, 2]] as const);
  const a = q(a0), b = q(b0);
  const small = Math.abs(a0) === 2 || Math.abs(b0) === 2;
  const p = sparse(sparseTerms(r, 3, small ? 3 : 6, small ? 8 : 60, small ? 3 : 5));
  const va = p.eval(a), vb = p.eval(b);
  const alpha = va.sub(vb).div(a.sub(b)), beta = va.sub(alpha.mul(a));
  const R = P(beta, alpha), div = fromRoots([a, b]);
  const wa = p.eval(a.neg()), wb = p.eval(b.neg()), al2 = wa.sub(wb).div(a.sub(b));
  const flipR = P(wa.sub(al2.mul(a)), al2);
  const eq = (x: Q) => `${lc(x, '\\alpha') ? `${lc(x, '\\alpha')} + ` : ''}\\beta`;
  return {
    ...base,
    prompt: 'Sin efectuar la división, halla el residuo $R(x)$:',
    display: `\\left(${T(p)}\\right) \\div \\left(${T(div)}\\right)`,
    answer: polyAnswer(R, [{ value: flipR, message: `Evaluaste en los opuestos: el divisor se anula en $x = ${a.tex()}$ y en $x = ${b.tex()}$.` }], 'Residuo $R(x)$'),
    answerTex: T(R),
    hints: [
      'El divisor es de grado 2, así que el residuo es de grado 1 como mucho: $R(x) = \\alpha x + \\beta$.',
      `Factoriza el divisor: $${T(div)} = ${linTex(a)}${linTex(b)}$.`,
      `Escribe $P(x) = ${linTex(a)}${linTex(b)}\\,Q(x) + \\alpha x + \\beta$ y sustituye las raíces del divisor.`,
    ],
    steps: [
      { text: `Factorizamos el divisor, $${T(div)} = ${linTex(a)}${linTex(b)}$, que se anula en $x = ${a.tex()}$ y en $x = ${b.tex()}$. El residuo tiene grado menor que 2:`, math: `P(x) = ${linTex(a)}${linTex(b)}\\,Q(x) + \\alpha x + \\beta` },
      { text: 'Sustituimos las dos raíces del divisor (el primer sumando se anula):', math: `\\begin{aligned} P\\left(${a.tex()}\\right) &= ${termValues(p, a)} = ${va.tex()} &&\\Rightarrow\\; ${eq(a)} = ${va.tex()} \\\\ P\\left(${b.tex()}\\right) &= ${termValues(p, b)} = ${vb.tex()} &&\\Rightarrow\\; ${eq(b)} = ${vb.tex()} \\end{aligned}` },
      { text: 'Restamos las ecuaciones para hallar $\\alpha$ y sustituimos para hallar $\\beta$:', math: `\\alpha = \\dfrac{${va.tex()} - ${par(vb)}}{${a.tex()} - ${par(b)}} = ${alpha.tex()}, \\qquad \\beta = ${beta.tex()}` },
      { text: 'El residuo es:', math: `R(x) = ${T(R)}` },
    ],
  };
}

/** m y n con una condición de factor y otra de residuo. */
function twoParams(r: Rng, base: Base): Exercise {
  let a0 = r.nz(-3, 3), b0 = r.nz(-3, 3);
  while (b0 === a0) b0 = r.nz(-3, 3);
  const a = q(a0), b = q(b0);
  let m = 0, n = 0, c = 0;
  do { m = r.nz(-6, 6); n = r.nz(-6, 6); c = -(a0 ** 3 + m * a0 ** 2 + n * a0); } while (c === 0 || m === n);
  const p = P(c, n, m, 1), rv = p.eval(b);
  const A = a.mul(a), C = b.mul(b);
  const e1 = q(-(a0 ** 3) - c), e2 = rv.sub(b.pow(3)).sub(q(c));
  const det = A.mul(b).sub(a.mul(C));
  const sw = 'Parece que intercambiaste $m$ y $n$: $m$ acompaña a $x^{2}$ y $n$ a $x$.';
  const eqTex = (x: Q, rhs: Q) => `${lc(x.mul(x), 'm')}${plus(lc(x, 'n'))} = ${rhs.tex()}`;
  return multiExercise(base, {
    prompt: `Halla $m$ y $n$ sabiendo que $${T(lin(a))}$ es un factor de $P(x)$ y que el residuo de dividir $P(x)$ entre $${T(lin(b))}$ es $${rv.tex()}$:`,
    display: `P(x) = ${termsTex([[1, 3], ['m', 2], ['n', 1], [c, 0]])}`,
    parts: [
      numPart('m', 'Valor de m', 'El valor de $m$.', q(m), [{ value: q(n), message: sw }], '$m$'),
      numPart('n', 'Valor de n', 'El valor de $n$.', q(n), [{ value: q(m), message: sw }], '$n$'),
    ],
    hints: [
      `Teorema del factor: $P\\left(${a.tex()}\\right) = 0$. Teorema del residuo: $P\\left(${b.tex()}\\right) = ${rv.tex()}$.`,
      'Cada condición da una ecuación lineal en $m$ y $n$.',
      'Resuelve el sistema de dos ecuaciones (por reducción o por sustitución).',
    ],
    steps: [
      { text: `Por el teorema del factor, $P\\left(${a.tex()}\\right) = 0$; por el del residuo, $P\\left(${b.tex()}\\right) = ${rv.tex()}$:`, math: `\\begin{aligned} ${par(a)}^{3} + m${par(a)}^{2} + n${par(a)} ${plus(q(c).tex())} &= 0 \\\\ ${par(b)}^{3} + m${par(b)}^{2} + n${par(b)} ${plus(q(c).tex())} &= ${rv.tex()} \\end{aligned}` },
      { text: 'Simplificamos:', math: `\\begin{cases} ${eqTex(a, e1)} \\\\ ${eqTex(b, e2)} \\end{cases}` },
      { text: 'Resolvemos el sistema (regla de Cramer):', math: `m = \\dfrac{${e1.tex()}\\cdot ${par(b)} - ${par(e2)}\\cdot ${par(a)}}{${det.tex()}} = ${m}, \\qquad n = \\dfrac{${A.tex()}\\cdot ${par(e2)} - ${C.tex()}\\cdot ${par(e1)}}{${det.tex()}} = ${n}` },
      { text: 'Comprobación con Ruffini en $x = ' + a.tex() + '$ (residuo $0$):', math: ruffini(p, a).math },
    ],
  });
}

export const polyRemainder: Generator = {
  id: 'po-rem', topic: 'polynomials', title: 'Teoremas del residuo y del factor',
  description: 'Residuos sin dividir (también con exponentes grandes), parámetros para que un binomio sea factor o deje un residuo dado y residuos entre divisores de grado 2.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    if (d === 1) return remainder(r, base);
    if (d === 2) return findK(r, base);
    return r.pick([quadRemainder, twoParams])(r, base);
  },
};
