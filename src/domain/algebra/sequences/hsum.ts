// Sumas telescópicas ligadas a las progresiones armónicas: Σ 1/(bₖ·bₖ₊₁) con bₖ en progresión
// aritmética (los productos de términos consecutivos de una progresión armónica), su fórmula en n,
// la identidad a₁a₂ + ⋯ + aₙ₋₁aₙ = (n − 1)a₁aₙ, la suma infinita y cuántos términos bastan para
// acercarse a ella.
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { RatFn } from '../../../core/numbers/ratfn';
import type { Rng } from '../../rng';
import type { Exercise, Generator, NTarget, Step, Trap } from '../../types';
import { meta } from '../../shared';
import { distinctTraps, listTex, q } from './shared';
import { hnth, hterms, niceHP } from './hp';

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;

export const harmSum: Generator = {
  id: 'ph-sum', topic: 'sequences', title: 'Sumas telescópicas',
  description: 'Sumas de inversos de productos de términos consecutivos de una progresión aritmética (productos de términos de una progresión armónica): valor, fórmula en n, suma infinita y cotas.',
  generate(r, d, seed) {
    const base = { ...meta(this, seed, d) };
    if (d === 1) return r.bool(0.55) ? written(r, base) : sigmaFinite(r, base);
    if (d === 2) return r.bool(0.55) ? formula(r, base) : hpProducts(r, base);
    return r.bool(0.5) ? infinite(r, base) : tolerance(r, base);
  },
};

/** Progresión aritmética positiva bₖ = p + (k − 1)q con p, q enteros positivos. */
function ap(r: Rng): { p: number; q: number } {
  const qq = r.int(1, 5), p = r.int(1, 7);
  return { p, q: qq };
}
const b = (p: number, qq: number, k: number) => p + (k - 1) * qq;
/** Σ_{k=1}^{n} m/(bₖ bₖ₊₁) = m·n / (p (p + n q)) */
const tsum = (p: number, qq: number, n: number, m = 1) => q(m * n, p * (p + n * qq));
/** Término del sumatorio en k: m/((qk + p − q)(qk + p)) */
function sigmaTerm(p: number, qq: number, m: number): string {
  const f1 = new Poly([q(p - qq), q(qq)]).tex('k'), f2 = new Poly([q(p), q(qq)]).tex('k');
  const w = (s: string) => (/[+-]/.test(s.slice(1)) ? `(${s})` : s);
  return `\\frac{${m}}{${w(f1)}${/[+-]/.test(f1.slice(1)) || /[+-]/.test(f2.slice(1)) ? '' : '\\,'}${w(f2)}}`;
}

/** Pasos de la descomposición y la cancelación. */
function teleSteps(p: number, qq: number, n: number | null, m = 1): Step[] {
  const mq = q(m, qq);
  const k1 = `\\frac{1}{${b(p, qq, 1)}} - \\frac{1}{${b(p, qq, 2)}}`, k2 = `\\frac{1}{${b(p, qq, 2)}} - \\frac{1}{${b(p, qq, 3)}}`;
  const coef = mq.isOne() ? '' : `${mq.tex()}`;
  const steps: Step[] = [
    { text: `Cada sumando se descompone como diferencia de dos fracciones (los factores se diferencian en $${qq}$):`, math: `\\frac{${m}}{b_k\\, b_{k+1}} = ${mq.isOne() ? '' : `${mq.tex()}\\,`}\\left(\\frac{1}{b_k} - \\frac{1}{b_{k+1}}\\right), \\qquad \\text{p. ej. } \\frac{${m}}{${b(p, qq, 1)}\\cdot ${b(p, qq, 2)}} = ${coef}\\left(${k1}\\right)` },
  ];
  if (n !== null) {
    const last = b(p, qq, n + 1);
    steps.push({ text: 'Al sumar, cada fracción negativa se cancela con la positiva siguiente (suma telescópica); solo quedan la primera y la última:', math: `${coef}\\left(${k1} + ${k2} + \\cdots + \\frac{1}{${b(p, qq, n)}} - \\frac{1}{${last}}\\right) = ${coef}\\left(\\frac{1}{${p}} - \\frac{1}{${last}}\\right) = ${tsum(p, qq, n, m).tex()}` });
  }
  return steps;
}

/** Básico: suma escrita con sus primeros sumandos y el último. */
function written(r: Rng, base: Base): Exercise {
  const { p, q: qq } = ap(r), n = r.int(5, 30), m = r.bool(0.3) ? qq : 1;
  const S = tsum(p, qq, n, m);
  const tm = (k: number) => `\\frac{${m}}{${b(p, qq, k)}\\cdot ${b(p, qq, k + 1)}}`;
  const traps: Trap<Q>[] = [
    { value: q(m).mul(q(1, p).sub(q(1, b(p, qq, n + 1)))), message: `Falta el factor $\\frac{1}{${qq}}$: $\\frac{1}{b_k} - \\frac{1}{b_{k+1}} = \\frac{${qq}}{b_k\\, b_{k+1}}$.` },
    { value: tsum(p, qq, n - 1, m), message: `Cuenta bien los sumandos: el último es el de $k = ${n}$, así que la última fracción que queda es $\\frac{1}{${b(p, qq, n + 1)}}$.` },
    { value: q(m, qq * p), message: 'Esa sería la suma infinita; aquí la suma tiene un número finito de sumandos.' },
  ];
  return {
    ...base,
    prompt: 'Calcula la suma exacta:',
    display: `${tm(1)} + ${tm(2)} + ${tm(3)} + \\cdots + ${tm(n)}`,
    answer: { kind: 'number', value: S, label: 'Suma', traps: distinctTraps(S, traps) },
    answerTex: S.tex(),
    hints: [`Los factores $${b(p, qq, 1)}, ${b(p, qq, 2)}, ${b(p, qq, 3)}, \\dots$ están en progresión aritmética de diferencia $${qq}$.`, `Escribe cada sumando como $${q(m, qq).isOne() ? '' : q(m, qq).tex()}\\left(\\frac{1}{b_k} - \\frac{1}{b_{k+1}}\\right)$ y observa qué se cancela.`],
    steps: [
      { text: `Los factores de los denominadores, $b_k = ${b(p, qq, 1)}, ${b(p, qq, 2)}, ${b(p, qq, 3)}, \\dots$, forman una progresión aritmética de diferencia $${qq}$; el último producto es $${b(p, qq, n)}\\cdot ${b(p, qq, n + 1)}$, así que hay $${n}$ sumandos.` },
      ...teleSteps(p, qq, n, m),
    ],
  };
}

/** Básico: la misma suma escrita con Σ hasta un número fijo de términos. */
function sigmaFinite(r: Rng, base: Base): Exercise {
  const { p, q: qq } = ap(r), n = r.pick([10, 12, 15, 20, 24, 25, 30, 40, 50, 99, 100]);
  const S = tsum(p, qq, n);
  const traps: Trap<Q>[] = [
    { value: q(1, p).sub(q(1, b(p, qq, n + 1))), message: `Falta el factor $\\frac{1}{${qq}}$ de la descomposición.` },
    { value: tsum(p, qq, n + 1), message: `El último sumando es el de $k = ${n}$.` },
  ];
  return {
    ...base,
    prompt: 'Calcula la suma exacta:',
    display: `\\sum_{k=1}^{${n}} ${sigmaTerm(p, qq, 1)}`,
    answer: { kind: 'number', value: S, label: 'Suma', traps: distinctTraps(S, traps) },
    answerTex: S.tex(),
    hints: ['Escribe los primeros sumandos dando valores a $k$: los factores forman una progresión aritmética.', 'Descompón cada sumando como diferencia de dos fracciones y cancela.'],
    steps: [
      { text: 'Primeros sumandos:', math: `${[1, 2, 3].map(k => `\\frac{1}{${b(p, qq, k)}\\cdot ${b(p, qq, k + 1)}}`).join(' + ')} + \\cdots + \\frac{1}{${b(p, qq, n)}\\cdot ${b(p, qq, n + 1)}}` },
      ...teleSteps(p, qq, n),
    ],
  };
}

/** Intermedio: la suma de los n primeros sumandos como expresión en n. */
function formula(r: Rng, base: Base): Exercise {
  const { p, q: qq } = ap(r), m = r.pick([1, 1, qq, 2, 3]);
  const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : x);
  const gg = gcd(gcd(m, p * p), p * qq);
  const num = new Poly([Q.ZERO, q(m / gg)]), den = new Poly([q(p * p / gg), q(p * qq / gg)]);
  const target = new RatFn(num, den);
  const traps: Trap<NTarget>[] = [
    { value: new RatFn(new Poly([Q.ZERO, q(m * qq)]), new Poly([q(p * p), q(p * qq)])), message: `Revisa el factor $${q(m, qq).tex()}$ de la descomposición: con $n = 1$ debe dar $\\frac{${m}}{${p}\\cdot ${p + qq}} = ${q(m, p * (p + qq)).tex()}$.` },
    { value: new RatFn(new Poly([Q.ZERO, q(1)]), new Poly([q(p * p), q(p * qq)])), message: `El numerador $${m}$ de cada sumando multiplica toda la suma.` },
    { value: new RatFn(Poly.const(q(m)), Poly.const(q(p * qq))), message: 'Esa es la suma infinita (un número fijo); se pide la suma de los $n$ primeros sumandos, que depende de $n$.' },
    { value: new RatFn(new Poly([q(-m), q(m)]), new Poly([q(p * (p - qq)), q(p * qq)])), message: 'Con $n$ sumandos la última fracción que queda es $\\frac{1}{b_{n+1}}$, no $\\frac{1}{b_n}$.' },
  ];
  const tex = `S_n = \\frac{${num.tex()}}{${den.tex()}}`;
  const mq = q(m, qq);
  return {
    ...base,
    prompt: 'Escribe, como expresión en $n$, la suma de los $n$ primeros sumandos:',
    display: `S_n = \\sum_{k=1}^{n} ${sigmaTerm(p, qq, m)}`,
    answer: { kind: 'nexpr', variable: 'n', target, label: '$S_n$', seq: 'S', traps: distinctTraps<NTarget>(target, traps) },
    answerTex: tex,
    hints: ['Descompón el sumando como diferencia de dos fracciones y cancela.', `Comprueba con $n = 1$: $S_1 = \\frac{${m}}{${p}\\cdot ${p + qq}}$.`],
    steps: [
      { text: `Los factores $b_k = ${b(p, qq, 1)}, ${b(p, qq, 2)}, ${b(p, qq, 3)}, \\dots$ forman una progresión aritmética de diferencia $${qq}$, con $b_{n+1} = ${new Poly([q(p), q(qq)]).tex()}$.` },
      ...teleSteps(p, qq, null, m),
      { text: 'Al sumar quedan solo la primera y la última fracción:', math: `S_n = ${mq.isOne() ? '' : mq.tex()}\\left(\\frac{1}{${p}} - \\frac{1}{${new Poly([q(p), q(qq)]).tex()}}\\right) = ${tex.slice(6)}` },
    ],
  };
}

/** Intermedio: a₁a₂ + a₂a₃ + ⋯ + aₙ₋₁aₙ en una progresión armónica, que vale (n − 1)·a₁·aₙ. */
function hpProducts(r: Rng, base: Base): Exercise {
  for (;;) {
    const h = niceHP(r, true), n = r.int(6, 25);
    const xs = hterms(h, 4), an = hnth(h, n);
    let S = Q.ZERO; for (let k = 1; k < n; k++) S = S.add(hnth(h, k).mul(hnth(h, k + 1)));
    const target = q(n - 1).mul(xs[0]).mul(an);
    if (!S.eq(target)) throw new Error('identidad de la progresión armónica');
    if (S.d > 10000n) continue;
    const traps: Trap<Q>[] = [
      { value: q(n).mul(xs[0]).mul(an), message: `Hay $${n} - 1$ productos (de $a_1a_2$ a $a_{${n - 1}}a_{${n}}$), no $${n}$.` },
      { value: q(n - 1).mul(xs[0]).mul(hnth(h, n - 1)), message: `El último término de la fórmula es $a_{${n}}$: $(n - 1)\\,a_1\\,a_n$.` },
    ];
    const D = h.q.div(h.c);
    return {
      ...base,
      prompt: `En la progresión armónica $${listTex(xs)}$, calcula $a_1a_2 + a_2a_3 + \\cdots + a_{${n - 1}}a_{${n}}$.`,
      answer: { kind: 'number', value: S, label: 'Suma', traps: distinctTraps(S, traps) },
      answerTex: S.tex(),
      hints: ['Con $d$ la diferencia de los recíprocos, $a_k a_{k+1} = \\dfrac{1}{d}\\left(a_k - a_{k+1}\\right)$, porque $\\frac{1}{a_{k+1}} - \\frac{1}{a_k} = d$.', 'La suma es telescópica: vale $\\dfrac{a_1 - a_n}{d} = (n - 1)\\,a_1 a_n$.'],
      steps: [
        { text: 'Los recíprocos forman una progresión aritmética de diferencia', math: `d = \\frac{1}{a_2} - \\frac{1}{a_1} = ${D.tex()}` },
        { text: 'Cada producto es una diferencia de términos dividida entre $d$:', math: `\\frac{1}{a_{k+1}} - \\frac{1}{a_k} = \\frac{a_k - a_{k+1}}{a_k\\, a_{k+1}} = d \\;\\Rightarrow\\; a_k\\, a_{k+1} = \\frac{a_k - a_{k+1}}{d}` },
        { text: 'Al sumar se cancelan los términos intermedios:', math: `\\sum_{k=1}^{${n - 1}} a_k a_{k+1} = \\frac{a_1 - a_{${n}}}{d} = \\frac{${xs[0].tex()} - ${an.tex()}}{${D.tex()}} = ${S.tex()}` },
        { text: `Comprobación con la identidad $(n - 1)\\,a_1 a_n$, ya que $a_1 - a_n = (n - 1)\\,d\\,a_1 a_n$:`, math: `${n - 1}\\cdot ${xs[0].tex()}\\cdot ${an.tex()} = ${target.tex()}` },
      ],
    };
  }
}

/** Avanzado: suma infinita Σ m/((qk + r)(qk + r + q)) = m/(p·q). */
function infinite(r: Rng, base: Base): Exercise {
  const { p, q: qq } = ap(r), m = r.pick([1, 1, 2, 3, qq]);
  const S = q(m, p * qq);
  const traps: Trap<Q>[] = [
    { value: q(m, p), message: `Falta el factor $\\frac{1}{${qq}}$ de la descomposición.` },
    { value: q(m, p * (p + qq)), message: 'Ese es solo el primer sumando.' },
  ];
  return {
    ...base,
    prompt: 'Calcula la suma de la serie:',
    display: `\\sum_{k=1}^{\\infty} ${sigmaTerm(p, qq, m)}`,
    answer: { kind: 'number', value: S, label: 'Suma', traps: distinctTraps(S, traps) },
    answerTex: S.tex(),
    hints: ['Calcula primero la suma de los $n$ primeros sumandos (es telescópica).', 'Después observa a qué valor se acerca cuando $n$ crece.'],
    steps: [
      ...teleSteps(p, qq, null, m),
      { text: 'Suma de los $n$ primeros sumandos:', math: `S_n = ${q(m, qq).isOne() ? '' : q(m, qq).tex()}\\left(\\frac{1}{${p}} - \\frac{1}{${new Poly([q(p), q(qq)]).tex()}}\\right)` },
      { text: `Cuando $n$ crece, $\\frac{1}{${new Poly([q(p), q(qq)]).tex()}}$ se acerca a $0$, así que la suma de la serie es`, math: `S = ${q(m, qq).isOne() ? '' : `${q(m, qq).tex()}\\cdot`} \\frac{1}{${p}} = ${S.tex()}` },
    ],
  };
}

/** Avanzado: menor n con S − Sₙ < 1/N (el resto es 1/(q(p + nq))). */
function tolerance(r: Rng, base: Base): Exercise {
  for (;;) {
    const { p, q: qq } = ap(r), N = r.pick([100, 200, 500, 1000, 2000, 5000, 10000]);
    // S − Sₙ = 1/(q(p + nq)) < 1/N  ⇔  q(p + nq) > N  ⇔  n > (N/q − p)/q
    let n = 1; while (qq * (p + n * qq) <= N) n++;
    const bound = q(N, qq).sub(q(p)).div(q(qq));
    if (n < 3) continue;
    const S = q(1, p * qq);
    const traps: Trap<Q>[] = [{ value: q(n - 1), message: `Con $n = ${n - 1}$ la diferencia es $${q(1, qq * (p + (n - 1) * qq)).tex()}$, que no es menor que $\\frac{1}{${N}}$.` }];
    return {
      ...base,
      prompt: `Sea $S_n$ la suma de los $n$ primeros sumandos de la serie de abajo y $S$ la suma de la serie. ¿Cuál es el menor $n$ para el que $S - S_n < \\frac{1}{${N}}$?`,
      display: `\\sum_{k=1}^{\\infty} ${sigmaTerm(p, qq, 1)}`,
      answer: { kind: 'number', value: q(n), label: '$n$', traps: distinctTraps(q(n), traps) },
      answerTex: String(n),
      hints: ['Calcula $S_n$ (suma telescópica) y $S$.', `La diferencia $S - S_n$ es una sola fracción; plantea la desigualdad con ella.`],
      steps: [
        ...teleSteps(p, qq, null),
        { text: 'Suma parcial y suma de la serie:', math: `S_n = ${q(1, qq).isOne() ? '' : q(1, qq).tex()}\\left(\\frac{1}{${p}} - \\frac{1}{${new Poly([q(p), q(qq)]).tex()}}\\right), \\qquad S = ${S.tex()}` },
        { text: 'La diferencia es lo que se resta en $S_n$:', math: `S - S_n = \\frac{1}{${qq === 1 ? '' : `${qq}\\,`}(${new Poly([q(p), q(qq)]).tex()})} < \\frac{1}{${N}}` },
        { text: 'Las dos fracciones tienen numerador $1$ y denominadores positivos, así que la desigualdad equivale a comparar los denominadores al revés:', math: `${qq === 1 ? '' : `${qq}\\,`}(${new Poly([q(p), q(qq)]).tex()}) > ${N}, \\qquad n > ${bound.tex()}` },
        { text: `El menor entero es $n = ${n}$. Comprobación: con $n = ${n - 1}$ la diferencia $S - S_{${n - 1}} = ${q(1, qq * (p + (n - 1) * qq)).tex()}$ todavía no es menor que $\\frac{1}{${N}}$, y con $n = ${n}$ ya lo es:`, math: `S - S_{${n}} = ${q(1, qq * (p + n * qq)).tex()} < \\frac{1}{${N}}` },
      ],
    };
  }
}
