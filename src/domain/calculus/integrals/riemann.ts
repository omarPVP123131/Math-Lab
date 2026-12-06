// Sumas de Riemann de un polinomio en [a, b] con n subintervalos iguales. Nivel normal: extremos derechos,
// como f(x) = 2x² + 1 en [0, 4] con n = 8 (Δx = 1/2, xᵢ = i/2, R₈ = 55). Nivel intermedio: extremos izquierdos
// o puntos medios, también con cúbicas y con a < 0. Nivel difícil: Rₙ para n cualquiera con las fórmulas de
// Σ iʲ y su límite cuando n → ∞, que es la integral definida.
import type { AnswerSpec, Generator, ProofPart, Step, Trap } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { parseFx, sameFx } from '../../../core/real/fx';
import { P, T, q, antideriv, substTex, bracket, POWER_SUMS, POWER_SUM_TEX, polyIPart, numberPart, multiExercise } from './shared';

type Rule = 'right' | 'left' | 'mid';
const RULE: Record<Rule, { name: string; sym: string; off: Q; xi: string; where: string }> = {
  right: { name: 'extremos derechos', sym: 'R', off: Q.ZERO, xi: 'a + i\\,\\Delta x', where: 'el extremo derecho de cada subintervalo' },
  left: { name: 'extremos izquierdos', sym: 'L', off: Q.of(-1), xi: 'a + (i - 1)\\,\\Delta x', where: 'el extremo izquierdo de cada subintervalo' },
  mid: { name: 'puntos medios', sym: 'M', off: Q.of(-1, 2), xi: 'a + \\left(i - \\frac{1}{2}\\right)\\Delta x', where: 'el punto medio de cada subintervalo' },
};
const N_AT = [1, 2, 3, 4, 5, 8, 10, 20];

/** Suma Σ_{i=1}^{n} p(i) exacta, con las fórmulas de las sumas de potencias. */
const sumPoly = (p: Poly, n: number) => p.c.reduce((s, c, j) => s.add(c.mul(POWER_SUMS[j].eval(Q.of(n)))), Q.ZERO);

/** c·iʲ/nᵏ en LaTeX, sin signo: «\frac{128i^{2}}{n^{3}}», «\frac{1}{3n^{2}}», «4». */
function inTex(c: Q, j: number, k: number): string {
  const a = c.abs();
  const ip = j === 0 ? '' : j === 1 ? 'i' : `i^{${j}}`;
  const np = k === 0 ? '' : k === 1 ? 'n' : `n^{${k}}`;
  const num = `${a.n === 1n && ip ? '' : a.n}${ip}`;
  const den = `${a.d === 1n && np ? '' : a.d}${np}`;
  return den === '1' ? num : `\\frac{${num}}{${den}}`;
}
const signed = (terms: { c: Q; tex: string }[]) => terms.filter(t => !t.c.isZero()).map((t, i) => (i === 0 ? (t.c.sign() < 0 ? '-' : '') : t.c.sign() < 0 ? ' - ' : ' + ') + t.tex).join('') || '0';

/** f en el punto xᵢ escrito como polinomio en i: «2\left(\frac{1}{2}i\right)^{2} + 1». */
const fAtTex = (f: Poly, xi: Poly) => { const t = xi.tex('i'); return T(f).replace(/x/g, t === 'i' ? 'i' : `\\left(${t}\\right)`); };

function pickF(r: Rng, cubic: boolean): Poly {
  for (;;) {
    const f = cubic
      ? P(r.int(-3, 4), r.int(-3, 3), r.int(-2, 2), r.pick([1, -1, 2]))
      : P(r.int(-2, 6), r.int(-4, 4), r.pick([1, 2, 3, -1, 2]));
    if (!f.coef(1).isZero() || !f.coef(0).isZero()) return f;
  }
}

function fxN(target: string, traps: Trap<string>[], name: string, label: string): Extract<AnswerSpec, { kind: 'fx' }> {
  const seen = [parseFx(target, 'n')];
  const ok = traps.filter(t => { const a = parseFx(t.value, 'n'); if (seen.some(s => sameFx(a, s, N_AT) !== false)) return false; seen.push(a); return true; });
  return { kind: 'fx', variable: 'n', target, at: N_AT, name, label, traps: ok };
}

export const intRiemann: Generator = {
  id: 'int-riem',
  topic: 'integrals',
  title: 'Sumas de Riemann',
  description: 'Suma de Riemann de un polinomio con extremos derechos, izquierdos o puntos medios: Δx, los puntos xᵢ, la suma escrita con Σ y su valor exacto; con n cualquiera, Rₙ y su límite.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    return d === 3 ? general(r, base) : concrete(r, d, base);
  },
};

function concrete(r: Rng, d: 1 | 2, base: ReturnType<typeof meta>) {
  const rule: Rule = d === 1 ? 'right' : r.pick(['left', 'mid', 'mid', 'left', 'right']);
  const f = pickF(r, d === 2 && (rule === 'right' || r.bool(0.3)));
  let n = 8, dx = Q.of(1, 2), a = 0;
  for (;;) {
    n = r.pick([4, 5, 6, 8, 8, 10]);
    dx = r.pick([Q.of(1, 2), Q.ONE, Q.of(1, 4), Q.of(1, 3), Q.of(1, 2)]);
    const w = dx.mul(Q.of(n));
    if (w.isInt() && w.toNumber() >= 2 && w.toNumber() <= 8) break;
  }
  a = d === 1 ? r.pick([0, 0, 0, 1, -1, 2]) : r.pick([0, -1, -2, 1, -3]);
  const A = q(a), w = dx.mul(Q.of(n)), B = A.add(w);
  const R = RULE[rule], S = `${R.sym}_{${n}}`;
  const xiOf = (ru: Rule) => P(A.add(RULE[ru].off.mul(dx)), dx);
  const xi = xiOf(rule);
  const fxi = f.compose(xi), term = fxi.scale(dx);
  const value = sumPoly(term, n);
  const valOf = (ru: Rule) => sumPoly(f.compose(xiOf(ru)).scale(dx), n);
  const F = antideriv(f), I = F.eval(B).sub(F.eval(A));
  const others = (['right', 'left', 'mid'] as Rule[]).filter(x => x !== rule);

  const xs = Array.from({ length: n }, (_, k) => xi.eval(Q.of(k + 1)));
  const ys = xs.map(x => f.eval(x));
  const powers = term.c.map((_, j) => j).filter(j => !term.coef(j).isZero()).reverse();
  const sumsLine = powers.filter(j => j > 0).reverse().map(j => `\\sum_{i=1}^{${n}} ${j === 1 ? 'i' : `i^{${j}}`} = ${POWER_SUMS[j].eval(Q.of(n)).tex()}`).join(',\\quad ');
  const linear = signed(powers.map(j => ({ c: term.coef(j), tex: j === 0 ? `${term.coef(j).abs().isOne() ? '' : term.coef(j).abs().tex()}\\cdot ${n}`.replace(/^\\cdot /, '') : `${term.coef(j).abs().isOne() ? '' : term.coef(j).abs().tex()}\\sum_{i=1}^{${n}} ${j === 1 ? 'i' : `i^{${j}}`}` })));
  const numeric = signed(powers.map(j => ({ c: term.coef(j), tex: `${term.coef(j).abs().isOne() ? '' : `${term.coef(j).abs().tex()}\\cdot `}${POWER_SUMS[j].eval(Q.of(n)).tex()}` })));

  const parts: ProofPart[] = [
    numberPart('dx', 'Ancho de los subintervalos', 'Ancho $\\Delta x$ de cada subintervalo', dx, [
      { value: Q.of(n).div(w), message: `$\\Delta x = \\frac{b - a}{n}$: la longitud del intervalo entre el número de subintervalos, no al revés.` },
      { value: w, message: `Esa es la longitud de todo el intervalo; hay que repartirla en $n = ${n}$ partes.` },
    ], '$\\Delta x =$'),
    polyIPart('xi', 'Puntos de evaluación', `Punto $x_i$ en el que se evalúa $f$ (${R.name}), en función de $i$`, xi, [
      ...others.map(o => ({ value: xiOf(o), message: `Ese es el punto de los ${RULE[o].name}. Con ${R.name}, $x_i = ${R.xi}$.` })),
      ...(a !== 0 ? [{ value: P(Q.ZERO, dx).add(P(RULE[rule].off.mul(dx))), message: `Falta sumar el extremo izquierdo del intervalo, $a = ${a}$: el primer subintervalo empieza en $${a}$, no en $0$.` }] : []),
      { value: P(A.add(RULE[rule].off.mul(w)), w), message: 'Cada paso mide $\\Delta x$, no la longitud total $b - a$.' },
    ], 'x_i'),
    polyIPart('term', 'Término de la suma', 'Término general $f(x_i)\\,\\Delta x$ de la suma, en función de $i$', term, [
      { value: fxi, message: 'Ese es $f(x_i)$: falta multiplicar por el ancho $\\Delta x$ (cada término es el área de un rectángulo).' },
      ...others.map(o => ({ value: f.compose(xiOf(o)).scale(dx), message: `Has usado los ${RULE[o].name}; aquí se piden ${R.name}.` })),
    ], 'f(x_i)\\,\\Delta x'),
    numberPart('sum', 'Valor de la suma', `Valor exacto de la suma $${S}$`, value, [
      { value: value.div(dx), message: `Falta multiplicar por $\\Delta x = ${dx.tex()}$: esa es la suma de las alturas, no de las áreas.` },
      ...others.map(o => ({ value: valOf(o), message: `Ese es el valor con ${RULE[o].name}; aquí se piden ${R.name}.` })),
      { value: I, message: `Ese es el valor exacto de la integral, $\\int_{${a}}^{${B.tex()}} f(x)\\,dx$. La suma de Riemann con $n = ${n}$ solo la aproxima.` },
    ], `$${S} =$`),
  ];

  const steps: Step[] = [
    { text: `Dividimos $[${a},\\ ${B.tex()}]$ en $n = ${n}$ subintervalos iguales:`, math: `\\Delta x = \\frac{b - a}{n} = \\frac{${B.tex()} - ${a < 0 ? `(${a})` : a}}{${n}} = ${dx.tex()}` },
    { text: `Con ${R.name} se evalúa $f$ en ${R.where}:`, math: `x_i = ${R.xi} = ${xi.tex('i')},\\quad i = 1, 2, \\ldots, ${n}` },
    { text: 'La suma escrita término a término (las alturas $f(x_i)$ por el ancho común):', math: `${S} = \\Delta x\\left[${xs.map(x => `f\\left(${x.tex()}\\right)`).join(' + ')}\\right] = ${dx.tex()}\\left[${ys.map(y => (y.sign() < 0 ? `\\left(${y.tex()}\\right)` : y.tex())).join(' + ')}\\right]` },
    { text: 'Con notación sigma, sustituimos $x_i$ en $f$ y multiplicamos por $\\Delta x$:', math: `f(x_i)\\,\\Delta x = \\left[${fAtTex(f, xi)}\\right]${dx.isOne() ? '' : `\\cdot ${dx.tex()}`} = ${term.tex('i')}` },
    { text: 'Por linealidad, la suma se reparte en sumas de potencias de $i$:', math: `${S} = \\sum_{i=1}^{${n}} \\left(${term.tex('i')}\\right) = ${linear}` },
    ...(sumsLine ? [{ text: 'Con las fórmulas $\\sum i = \\frac{n(n + 1)}{2}$, $\\sum i^{2} = \\frac{n(n + 1)(2n + 1)}{6}$ y $\\sum i^{3} = \\left[\\frac{n(n + 1)}{2}\\right]^{2}$:', math: sumsLine }] : []),
    { text: 'Sustituimos y operamos:', math: `${S} = ${numeric} = ${value.tex()}` },
    { text: `Como comparación, la integral exacta es $\\int_{${a}}^{${B.tex()}} f(x)\\,dx = ${bracket(T(F), String(a), B.tex())} = ${I.tex()}$. La suma es solo una aproximación, que mejora al aumentar $n$.`, math: `${S} = ${value.tex()} \\qquad\\text{frente a}\\qquad \\int_{${a}}^{${B.tex()}} f(x)\\,dx = ${I.tex()}` },
  ];

  return multiExercise(base, {
    prompt: `Aproxima el área bajo la gráfica de $f$ en el intervalo $[${a},\\ ${B.tex()}]$ con una suma de Riemann de $n = ${n}$ subintervalos iguales y ${R.name}. Escribe la suma con notación sigma y calcula su valor exacto.`,
    display: `f(x) = ${T(f)}`,
    parts,
    hints: [
      '$\\Delta x = \\frac{b - a}{n}$; los subintervalos son $[a,\\ a + \\Delta x]$, $[a + \\Delta x,\\ a + 2\\Delta x]$, …',
      `Con ${R.name}, $x_i = ${R.xi}$. La suma es $\\sum_{i=1}^{n} f(x_i)\\,\\Delta x$.`,
      'Desarrolla $f(x_i)\\,\\Delta x$ como polinomio en $i$ y usa $\\sum i = \\frac{n(n + 1)}{2}$ y $\\sum i^{2} = \\frac{n(n + 1)(2n + 1)}{6}$.',
    ],
    steps,
  });
}

function general(r: Rng, base: ReturnType<typeof meta>) {
  const f = pickF(r, r.bool(0.3));
  const a = r.pick([0, 0, 1, -1, 0, 2]), w = r.pick([1, 2, 3, 4, 2]);
  const A = q(a), W = q(w), B = A.add(W);
  // f(a + w·y) = Σ gⱼ yʲ con y = i/n; f(xᵢ)Δx = Σ eⱼ iʲ/n^{j+1} con eⱼ = w·gⱼ.
  const g = f.compose(P(A, W));
  const e = g.c.map(c => c.mul(W));
  const deg = g.degree;
  // Rₙ = Σⱼ eⱼ·Sⱼ(n)/n^{j+1} = Σₜ rₜ/nᵗ
  const rt = Array.from({ length: deg + 1 }, () => Q.ZERO);
  e.forEach((ej, j) => POWER_SUMS[j].c.forEach((s, k) => { if (k >= 1) rt[j + 1 - k] = rt[j + 1 - k].add(ej.mul(s)); }));
  const Rn = signed(rt.map((c, t) => ({ c, tex: inTex(c, 0, t) })));
  const F = antideriv(f), I = F.eval(B).sub(F.eval(A));
  if (!I.eq(rt[0])) throw new Error('límite distinto de la integral');
  const fb = f.eval(B), fa = f.eval(A);
  // Lₙ = Rₙ − Δx·(f(b) − f(a))
  const lt = rt.slice(); lt[1] = lt[1].sub(W.mul(fb.sub(fa)));
  const Ln = signed(lt.map((c, t) => ({ c, tex: inTex(c, 0, t) })));
  const noDx = `\\frac{n}{${w}}\\left(${Rn}\\right)`;
  const R1 = rt.reduce((s, c) => s.add(c), Q.ZERO);
  const xiTex = a === 0 ? inTex(W, 1, 1) : `${a} + ${inTex(W, 1, 1)}`;
  const termTex = signed(e.map((c, j) => ({ c, tex: inTex(c, j, j + 1) })));
  const fxiTex = signed(g.c.map((c, j) => ({ c, tex: inTex(c, j, j) })));
  const split = signed(e.map((c, j) => ({ c, tex: `${inTex(c, 0, j + 1)}\\sum_{i=1}^{n} ${j === 0 ? '1' : j === 1 ? 'i' : `i^{${j}}`}` })));
  const formulas = signed(e.map((c, j) => ({ c, tex: `${inTex(c, 0, j + 1)}\\cdot ${POWER_SUM_TEX[j]}` })));

  const parts: ProofPart[] = [
    { key: 'dx', title: 'Ancho de los subintervalos', prompt: 'Ancho $\\Delta x$ en función de $n$', spec: fxN(`\\frac{${w}}{n}`, [
      { value: `\\frac{n}{${w}}`, message: '$\\Delta x = \\frac{b - a}{n}$, no al revés.' },
      { value: `\\frac{${B.tex()}}{n}`, message: `En el numerador va la longitud $b - a = ${w}$, no $b$.` },
    ], '\\Delta x', '$\\Delta x =$'), answerTex: `\\Delta x = \\frac{${w}}{n}` },
    { key: 'rn', title: 'Suma de Riemann', prompt: 'Suma $R_n$ con extremos derechos, simplificada, en función de $n$', spec: fxN(Rn, [
      { value: Ln, message: 'Esa es la suma con extremos izquierdos, $x_i = a + (i - 1)\\Delta x$. Se piden los derechos: $x_i = a + i\\,\\Delta x$.' },
      { value: noDx, message: `Falta multiplicar cada altura por $\\Delta x = \\frac{${w}}{n}$.` },
      { value: rt[0].tex(), message: 'Ese es el límite de la suma cuando $n \\to \\infty$; $R_n$ depende de $n$.' },
    ], 'R_n', '$R_n =$'), answerTex: `R_n = ${Rn}` },
    numberPart('lim', 'Límite de la suma', 'Límite $\\lim_{n \\to \\infty} R_n$ (el área exacta)', rt[0], [
      { value: R1, message: 'Ese es $R_1$ (sustituir $n = 1$). En el límite, los términos con $n$ en el denominador tienden a $0$.' },
      { value: F.eval(B), message: `Ese es solo $F(${B.tex()})$; el área es $F(b) - F(a)$.` },
      { value: rt[0].neg(), message: 'Revisa el signo.' },
    ], '$\\lim_{n \\to \\infty} R_n =$'),
  ];

  const steps: Step[] = [
    { text: `Dividimos $[${a},\\ ${B.tex()}]$ en $n$ subintervalos iguales y tomamos extremos derechos:`, math: `\\Delta x = \\frac{${B.tex()} - ${a < 0 ? `(${a})` : a}}{n} = \\frac{${w}}{n},\\qquad x_i = a + i\\,\\Delta x = ${xiTex}` },
    { text: 'Sustituimos $x_i$ en $f$ y desarrollamos:', math: `f(x_i) = ${T(f).replace(/x/g, `\\left(${xiTex}\\right)`)} = ${fxiTex}` },
    { text: 'Cada término de la suma es el área de un rectángulo, $f(x_i)\\,\\Delta x$:', math: `f(x_i)\\,\\Delta x = ${termTex}` },
    { text: 'Por linealidad (lo que no depende de $i$ sale de la suma):', math: `R_n = \\sum_{i=1}^{n} f(x_i)\\,\\Delta x = ${split}` },
    { text: 'Con las fórmulas de las sumas de potencias ($\\sum_{i=1}^{n} 1 = n$):', math: `R_n = ${formulas}` },
    { text: 'Simplificamos, dividiendo cada término entre la potencia de $n$:', math: `R_n = ${Rn}` },
    { text: 'Cuando $n \\to \\infty$, los términos con $n$ en el denominador tienden a $0$:', math: `\\lim_{n \\to \\infty} R_n = ${rt[0].tex()}` },
    { text: 'Comprobación con el teorema fundamental del cálculo:', math: `\\int_{${a}}^{${B.tex()}} \\left(${T(f)}\\right)dx = ${bracket(T(F), String(a), B.tex())} = ${substTex(F, B)} - \\left(${substTex(F, A)}\\right) = ${I.tex()}` },
  ];

  return multiExercise(base, {
    prompt: `Para $f$ en el intervalo $[${a},\\ ${B.tex()}]$, halla la suma de Riemann $R_n$ con $n$ subintervalos iguales y extremos derechos, simplificada como función de $n$, y calcula el área exacta como $\\lim_{n \\to \\infty} R_n$.`,
    display: `f(x) = ${T(f)}`,
    parts,
    hints: [
      '$\\Delta x = \\frac{b - a}{n}$ y, con extremos derechos, $x_i = a + i\\,\\Delta x$.',
      'Desarrolla $f(x_i)\\,\\Delta x$ en potencias de $i$; lo que solo depende de $n$ sale de la suma.',
      '$\\sum_{i=1}^{n} i = \\frac{n(n + 1)}{2}$, $\\sum_{i=1}^{n} i^{2} = \\frac{n(n + 1)(2n + 1)}{6}$, $\\sum_{i=1}^{n} i^{3} = \\left[\\frac{n(n + 1)}{2}\\right]^{2}$.',
    ],
    steps,
  });
}
