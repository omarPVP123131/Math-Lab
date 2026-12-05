// Teorema fundamental del álgebra y raíces conjugadas: completar las raíces a partir de una raíz
// compleja, construir el polinomio de menor grado con raíces dadas y hallar coeficientes reales
// desconocidos.
import type { Exercise, Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Poly } from '../../../core/numbers/poly';
import { Surd } from '../../../core/numbers/surd';
import { CS } from '../../../core/complex/complex';
import { type Base, P, T, q, intLin, lin, linTex, longDivision, multiExercise, numPart, polyAnswer, rootsAnswer, rootsTex, solveQuad, termsTex } from './shared';

/** Raíz compleja p + si (s ≥ 1) y su factor real x² − 2px + p² + s². */
function complexRoot(r: Rng) {
  const p = r.int(-3, 3), s = r.int(1, 3);
  return { z: CS.of(p, s), quad: P(p * p + s * s, -2 * p, 1), p, s };
}
/** Raíz irracional p + √m y su factor racional x² − 2px + p² − m. */
function surdRoot(r: Rng) {
  const p = r.int(-3, 3), m = BigInt(r.pick([2, 3, 5, 7]));
  return { z: CS.of(Surd.rat(p).add(Surd.sqrtInt(m))), zc: CS.of(Surd.rat(p).sub(Surd.sqrtInt(m))), quad: P(p * p - Number(m), -2 * p, 1) };
}
/** «(x - z)(x - z̄) = x² − 2Re(z)x + |z|²» como paso. */
function conjStep(z: CS, quad: Poly): Step {
  return { text: `Multiplicamos los factores de la pareja de conjugadas: es un polinomio con coeficientes reales, $x^{2} - (z + \\overline{z})x + z\\overline{z}$.`, math: `\\left(x - \\left(${z.tex()}\\right)\\right)\\left(x - \\left(${z.conj().tex()}\\right)\\right) = ${T(quad)}` };
}
const intRootQ = (r: Rng, m: number) => q(r.nz(-m, m));

/** Todas las raíces de una cúbica real conocida una raíz compleja. */
function completeCubic(r: Rng, base: Base): Exercise {
  const { z, quad } = complexRoot(r);
  const x0 = r.bool(0.3) ? q(r.pick([1, -1, 3, -3, 5]), 2) : intRootQ(r, 5);
  const p = intLin(x0).mul(quad);
  const div = longDivision(p, quad);
  const all = [z, z.conj(), CS.of(x0)];
  return {
    ...base,
    prompt: `Sabiendo que $${z.tex()}$ es raíz de $P(x)$, halla todas sus raíces:`,
    display: `P(x) = ${T(p)}`,
    answer: rootsAnswer(all),
    answerTex: rootsTex(all),
    hints: [
      'Los coeficientes son reales: el conjugado de una raíz compleja también es raíz.',
      'Multiplica $(x - z)(x - \\overline{z})$: obtienes un factor cuadrático real.',
      'Divide $P(x)$ entre ese factor: el cociente da la raíz que falta.',
    ],
    steps: [
      { text: `Como los coeficientes de $P$ son reales, el conjugado $${z.conj().tex()}$ también es raíz.` },
      conjStep(z, quad),
      { text: `Dividimos $P(x)$ entre $${T(quad)}$:` },
      ...div.steps,
      { text: `La división es exacta y el cociente es $${T(div.q)}$, que se anula en $x = ${x0.tex()}$:`, math: `P(x) = \\left(${T(div.q)}\\right)\\left(${T(quad)}\\right)` },
      { text: 'Las raíces son:', math: rootsTex(all) },
    ],
  };
}

/** Polinomio mónico de menor grado con coeficientes reales o racionales y raíces dadas. */
function buildPoly(r: Rng, base: Base): Exercise {
  const v = r.int(0, 3);
  let target: Poly, given: CS[], field: string, steps: Step[], traps: { value: Poly; message: string }[] = [], deg: number;
  const x0 = intRootQ(r, 4);
  const signTrap = (other: Poly, mult = 1) => ({ value: lin(x0.neg()).pow(mult).mul(other), message: `Si $${x0.tex()}$ es raíz, el factor es $${linTex(x0)}$, no $${linTex(x0.neg())}$.` });
  if (v === 0 || v === 3) {
    const { z, quad } = complexRoot(r);
    const mult = v === 3 ? 2 : 1;
    target = lin(x0).pow(mult).mul(quad); given = [CS.of(x0), z]; field = 'reales'; deg = 2 + mult;
    traps = [signTrap(quad, mult)];
    steps = [
      { text: `Con coeficientes reales, si $${z.tex()}$ es raíz también lo es su conjugada $${z.conj().tex()}$. El menor grado posible es ${deg}${mult === 2 ? `, porque $${x0.tex()}$ es raíz doble` : ''}.` },
      conjStep(z, quad),
      { text: 'Multiplicamos todos los factores:', math: `${linTex(x0)}${mult === 2 ? '^{2}' : ''}\\left(${T(quad)}\\right) = ${T(target)}` },
    ];
  } else if (v === 1) {
    const { z, zc, quad } = surdRoot(r);
    target = lin(x0).mul(quad); given = [CS.of(x0), z]; field = 'racionales'; deg = 3;
    traps = [signTrap(quad)];
    steps = [
      { text: `Con coeficientes racionales, si $${z.tex()}$ es raíz también lo es $${zc.tex()}$ (se cambia el signo de la raíz cuadrada). El menor grado posible es 3.` },
      { text: 'Multiplicamos los factores de la pareja: $(x - p - \\sqrt{m})(x - p + \\sqrt{m}) = (x - p)^{2} - m$.', math: `\\left(x - \\left(${z.tex()}\\right)\\right)\\left(x - \\left(${zc.tex()}\\right)\\right) = ${T(quad)}` },
      { text: 'Multiplicamos por el factor de la raíz racional:', math: `${linTex(x0)}\\left(${T(quad)}\\right) = ${T(target)}` },
    ];
  } else {
    const s = r.int(1, 3), im = CS.of(0, s), iq = P(s * s, 0, 1);
    const { z, zc, quad } = surdRoot(r);
    target = iq.mul(quad); given = [im, z]; field = 'racionales'; deg = 4;
    steps = [
      { text: `Con coeficientes racionales (que también son reales), $${im.tex()}$ obliga a incluir $${im.conj().tex()}$ y $${z.tex()}$ obliga a incluir $${zc.tex()}$. El menor grado posible es 4.` },
      { text: 'Factor de la pareja imaginaria:', math: `\\left(x - ${im.tex()}\\right)\\left(x + ${im.tex()}\\right) = ${T(iq)}` },
      { text: 'Factor de la pareja irracional, $(x - p)^{2} - m$:', math: `\\left(x - \\left(${z.tex()}\\right)\\right)\\left(x - \\left(${zc.tex()}\\right)\\right) = ${T(quad)}` },
      { text: 'Multiplicamos:', math: `\\left(${T(iq)}\\right)\\left(${T(quad)}\\right) = ${T(target)}` },
    ];
  }
  const list = given.map(z => z.tex());
  return {
    ...base,
    prompt: `Halla el polinomio mónico de menor grado, con coeficientes ${field}, que tiene entre sus raíces${v === 3 ? ` a $${list[0]}$ como raíz **doble** y a $${list[1]}$` : ' a los números'}:`,
    display: list.join(',\\qquad '),
    answer: polyAnswer(target, traps, 'Polinomio'),
    answerTex: T(target),
    hints: [
      field === 'reales' ? 'Con coeficientes reales, las raíces complejas aparecen por parejas conjugadas.' : 'Con coeficientes racionales, $p + \\sqrt{m}$ obliga a que $p - \\sqrt{m}$ también sea raíz (y las complejas van con su conjugada).',
      'Multiplica primero cada pareja: $(x - z)(x - \\overline{z}) = x^{2} - (z + \\overline{z})x + z\\overline{z}$ tiene coeficientes reales.',
      'Escribe el resultado desarrollado y con coeficiente principal $1$.',
    ],
    steps: [...steps, { text: `Polinomio de grado ${deg}:`, math: T(target) }],
  };
}
/** Coeficientes reales desconocidos y raíz real, o todas las raíces de una cuártica. */
function hard(r: Rng, base: Base): Exercise {
  const { z, quad } = complexRoot(r);
  if (r.bool()) {
    const x0 = intRootQ(r, 4);
    const p = lin(x0).mul(quad), m = p.coef(2), n = p.coef(1), c = p.coef(0), N = quad.coef(0);
    return multiExercise(base, {
      prompt: `El polinomio $P(x)$, con $m$ y $n$ reales, tiene la raíz $${z.tex()}$. Halla $m$, $n$ y la raíz real:`,
      display: `P(x) = ${termsTex([[1, 3], ['m', 2], ['n', 1], [c, 0]])}`,
      parts: [
        numPart('m', 'Valor de m', 'El valor de $m$.', m, [], '$m$'),
        numPart('n', 'Valor de n', 'El valor de $n$.', n, [], '$n$'),
        numPart('x', 'Raíz real', 'La raíz real de $P(x)$.', x0, [{ value: x0.neg(), message: `Revisa el signo: el término independiente de $(x - r)\\left(${T(quad)}\\right)$ es $${N.isOne() ? '-' : `-${N.tex()}`}r$.` }], 'Raíz real'),
      ],
      hints: [
        `Como $m$ y $n$ son reales, $${z.conj().tex()}$ también es raíz.`,
        `Entonces $P(x) = (x - r)\\left(${T(quad)}\\right)$, con $r$ la raíz real.`,
        'Compara el término independiente para hallar $r$; después desarrolla para hallar $m$ y $n$.',
      ],
      steps: [
        { text: `Los coeficientes son reales, así que $${z.conj().tex()}$ también es raíz.` },
        conjStep(z, quad),
        { text: 'Con la raíz real $r$, el polinomio se factoriza así; comparamos los términos independientes:', math: `P(x) = (x - r)\\left(${T(quad)}\\right) \\;\\Longrightarrow\\; -${N.tex()}\\,r = ${c.tex()} \\;\\Longrightarrow\\; r = ${x0.tex()}` },
        { text: 'Desarrollamos para obtener $m$ y $n$:', math: `${linTex(x0)}\\left(${T(quad)}\\right) = ${T(p)} \\;\\Longrightarrow\\; m = ${m.tex()},\\quad n = ${n.tex()}` },
      ],
    });
  }
  // Cuártica real: el otro factor cuadrático tiene raíces enteras, irracionales o complejas.
  const k = r.int(0, 2);
  let other: Poly;
  if (k === 0) { const a = r.nz(-4, 4); let b = r.nz(-4, 4); while (b === a) b = r.nz(-4, 4); other = P(a * b, -(a + b), 1); }
  else if (k === 1) other = surdRoot(r).quad;
  else { let o = complexRoot(r); while (o.quad.equals(quad)) o = complexRoot(r); other = o.quad; }
  const p = quad.mul(other);
  const div = longDivision(p, quad);
  const sol = solveQuad(div.q);
  const all = [z, z.conj(), ...sol.roots];
  return {
    ...base,
    prompt: `Sabiendo que $${z.tex()}$ es raíz de $P(x)$, halla todas sus raíces en $\\mathbb{C}$:`,
    display: `P(x) = ${T(p)}`,
    answer: rootsAnswer(all),
    answerTex: rootsTex(all),
    hints: [
      'Los coeficientes son reales: el conjugado de la raíz dada también es raíz.',
      'Divide $P(x)$ entre $(x - z)(x - \\overline{z})$; el cociente es de grado 2.',
      'Resuelve el cociente con la fórmula general.',
    ],
    steps: [
      { text: `Los coeficientes son reales, así que $${z.conj().tex()}$ también es raíz.` },
      conjStep(z, quad),
      { text: `Dividimos $P(x)$ entre $${T(quad)}$:` },
      ...div.steps,
      ...sol.steps,
      { text: 'Las cuatro raíces son:', math: rootsTex(all) },
    ],
  };
}

export const polyFta: Generator = {
  id: 'po-fta', topic: 'polynomials', title: 'Raíces complejas conjugadas',
  description: 'Teorema fundamental del álgebra: completar las raíces a partir de una raíz compleja, polinomio de menor grado con raíces dadas y coeficientes reales desconocidos.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    if (d === 1) return completeCubic(r, base);
    if (d === 2) return buildPoly(r, base);
    return hard(r, base);
  },
};
