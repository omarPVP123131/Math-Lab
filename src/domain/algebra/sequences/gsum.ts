// Suma de términos de una progresión geométrica: Sₙ con datos, la fórmula de Sₙ, cuántos términos
// dan una suma, a₁ y r a partir de dos sumas y la menor n con Sₙ por encima de una cota.
import { Q } from '../../../core/numbers/rational';
import { ExpSum } from '../../../core/numbers/expsum';
import type { Rng } from '../../rng';
import type { Exercise, Generator, Step, Trap } from '../../types';
import { meta } from '../../shared';
import { distinctTraps, listTex, q } from './shared';
import { approx, gnth, gsum, gterms, niceStart, powTex, R, ratioMath, rootMath, signWord, SUM_FORMULA, sumMath, sumTex, writtenSum } from './geo';

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;

export const geoSum: Generator = {
  id: 'pg-sum', topic: 'sequences', title: 'Suma de términos (geométrica)',
  description: 'La suma S_n de una progresión geométrica: con datos, su fórmula en n, el número de términos, a_1 y r a partir de dos sumas y cotas.',
  generate(r, d, seed) {
    const base = { ...meta(this, seed, d) };
    if (d === 1) return r.bool(0.5) ? sumOfN(r, base) : writtenOut(r, base);
    if (d === 2) return r.bool(0.5) ? sumFormula(r, base) : howMany(r, base);
    return r.bool(0.55) ? fromTwoSums(r, base) : sumAbove(r, base);
  },
};

const sumTraps = (a1: Q, ratio: Q, n: number): Trap<Q>[] => [
  { value: gsum(a1, ratio, n - 1), message: `Esa es la suma de $${n - 1}$ términos: en la fórmula aparece $r^{n}$, no $r^{n-1}$.` },
  { value: gnth(a1, ratio, n), message: `Ese es el término $a_{${n}}$, no la suma de los ${n} primeros.` },
  { value: q(n).mul(a1.add(gnth(a1, ratio, n))).div(q(2)), message: '$\\dfrac{n\\,(a_1 + a_n)}{2}$ solo vale para progresiones **aritméticas**.' },
  { value: a1.mul(ratio.pow(n).sub(Q.ONE)).div(Q.ONE.sub(ratio)), message: 'Revisa los signos: o bien $\\dfrac{a_1(1 - r^n)}{1 - r}$, o bien $\\dfrac{a_1(r^n - 1)}{r - 1}$; no se mezclan.' },
];

/** Básico: Sₙ de una progresión dada por sus primeros términos (razón entera, también negativa). */
function sumOfN(r: Rng, base: Base): Exercise {
  const ratio = q(r.pick([2, 3, -2, -3, 2, 4]));
  const a1 = q(r.nz(-6, 9)), n = ratio.abs().cmp(q(3)) > 0 ? r.int(5, 6) : r.int(6, 10);
  const xs = gterms(a1, ratio, 4), S = gsum(a1, ratio, n);
  const steps: Step[] = [
    { text: 'Razón:', math: ratioMath(xs[0], xs[1], ratio) },
    { text: `Fórmula de la suma de los $n$ primeros términos (con $r \\ne 1$):`, math: SUM_FORMULA(ratio) },
    { text: `Sustituimos $a_1 = ${a1.tex()}$, $r = ${ratio.tex()}$ y $n = ${n}$:`, math: sumMath(a1, ratio, n) },
  ];
  return {
    ...base,
    prompt: `Calcula la suma de los ${n} primeros términos de la progresión geométrica $${listTex(xs)}$`,
    answer: { kind: 'number', value: S, label: `$S_{${n}}$`, traps: distinctTraps(S, sumTraps(a1, ratio, n)) },
    answerTex: S.tex(),
    hints: ['Calcula la razón $r = \\dfrac{a_2}{a_1}$.', `Usa $S_n = \\dfrac{a_1(r^n - 1)}{r - 1}$ con $n = ${n}$.`],
    steps,
  };
}

/** Básico: suma escrita hasta un último término; primero hay que averiguar cuántos términos son. */
function writtenOut(r: Rng, base: Base): Exercise {
  const ratio = q(r.pick([2, 3, -2, 2, 3]));
  const a1 = q(r.int(1, 7) * (r.bool(0.8) ? 1 : -1)), n = r.int(6, 10);
  const xs = gterms(a1, ratio, 4), last = gnth(a1, ratio, n), S = gsum(a1, ratio, n);
  const steps: Step[] = [
    { text: 'Razón:', math: ratioMath(xs[0], xs[1], ratio) },
    { text: 'Número de términos: el último es $a_n$.', math: `${a1.tex()}\\cdot ${powTex(ratio, 'n-1')} = ${last.tex()} \\;\\Rightarrow\\; ${powTex(ratio, 'n-1')} = ${last.div(a1).tex()} = ${powTex(ratio, n - 1)} \\;\\Rightarrow\\; n = ${n}` },
    { text: 'Suma:', math: sumMath(a1, ratio, n) },
  ];
  return {
    ...base,
    prompt: 'Calcula la suma:',
    display: writtenSum(xs.slice(0, 3), last),
    answer: { kind: 'number', value: S, label: 'Suma', traps: distinctTraps(S, sumTraps(a1, ratio, n)) },
    answerTex: S.tex(),
    hints: [`Es una progresión geométrica de razón $${ratio.tex()}$: averigua qué lugar ocupa $${last.tex()}$.`, 'Con $n$ conocido, aplica $S_n = \\dfrac{a_1(r^n - 1)}{r - 1}$.'],
    steps,
  };
}

/** Intermedio: Sₙ como expresión en n (cualquier forma equivalente). */
function sumFormula(r: Rng, base: Base): Exercise {
  const ratio = R(r.pick(['2', '3', '-2', '1/2', '1/3', '-1/2', '3/2', '2/3', '4']));
  const a1 = niceStart(r, ratio, 3, [1, 6]);
  const xs = gterms(a1, ratio, 4), target = ExpSum.geometricSum(a1, ratio);
  const traps: Trap<ExpSum>[] = [
    { value: ExpSum.geometricSum(a1.div(ratio), ratio), message: `Con $n = 1$ tu fórmula no da $S_1 = a_1 = ${a1.tex()}$: en la fórmula aparece $r^n$, no $r^{n-1}$.` },
    { value: ExpSum.geometric(a1, ratio), message: 'Eso es el término general $a_n$; se pide la suma de los $n$ primeros términos.' },
    { value: new ExpSum([{ c: a1.div(ratio.sub(Q.ONE)), r: Q.ONE }, { c: a1.div(ratio.sub(Q.ONE)), r: ratio }]), message: 'Revisa los signos del numerador: $a_1(r^n - 1)$ entre $r - 1$.' },
  ];
  const steps: Step[] = [
    { text: 'Razón:', math: ratioMath(xs[0], xs[1], ratio) },
    { text: 'Sustituimos en la fórmula de la suma:', math: `${SUM_FORMULA(ratio)} = ${ratio.cmp(Q.ONE) > 0 ? `\\frac{${a1.tex()}\\left(${powTex(ratio, 'n')} - 1\\right)}{${ratio.sub(Q.ONE).tex()}}` : `\\frac{${a1.tex()}\\left(1 - ${powTex(ratio, 'n')}\\right)}{${Q.ONE.sub(ratio).tex()}}`} = ${sumTex(a1, ratio)}` },
    { text: 'Comprobación con los primeros términos:', math: `S_1 = ${target.eval(1).tex()}, \\quad S_2 = ${xs[0].tex()} + ${xs[1].sign() < 0 ? `(${xs[1].tex()})` : xs[1].tex()} = ${target.eval(2).tex()}, \\quad S_3 = ${target.eval(3).tex()}` },
  ];
  return {
    ...base,
    prompt: `Escribe, como expresión en $n$, la suma $S_n$ de los $n$ primeros términos de la progresión geométrica $${listTex(xs)}$`,
    answer: { kind: 'nexpr', variable: 'n', target, label: '$S_n$', seq: 'S', traps: distinctTraps(target, traps) },
    answerTex: `S_n = ${sumTex(a1, ratio)}`,
    hints: ['Calcula $r$ y sustituye en $S_n = \\dfrac{a_1(r^n - 1)}{r - 1}$ dejando $n$ como letra.', 'Comprueba tu fórmula con $n = 1$ ($S_1 = a_1$) y $n = 2$.'],
    steps,
  };
}

/** Intermedio: cuántos términos hay que sumar para obtener una suma dada. */
function howMany(r: Rng, base: Base): Exercise {
  const ratio = R(r.pick(['2', '3', '-2', '1/2', '-3', '4', '1/3', '2', '3/2']));
  const n = ratio.isInt() ? r.int(4, ratio.abs().cmp(q(3)) > 0 ? 6 : 9) : r.int(4, 7);
  const a1 = niceStart(r, ratio, n, [1, 9], true);
  const xs = gterms(a1, ratio, 3), S = gsum(a1, ratio, n);
  const up = ratio.cmp(Q.ONE) > 0;
  const pw = up ? S.mul(ratio.sub(Q.ONE)).div(a1).add(Q.ONE) : Q.ONE.sub(S.mul(Q.ONE.sub(ratio)).div(a1));
  const steps: Step[] = [
    { text: 'Razón:', math: ratioMath(xs[0], xs[1], ratio) },
    { text: `Planteamos $S_n = ${S.tex()}$:`, math: `${up ? `\\frac{${a1.tex()}\\left(${powTex(ratio, 'n')} - 1\\right)}{${ratio.sub(Q.ONE).tex()}}` : `\\frac{${a1.tex()}\\left(1 - ${powTex(ratio, 'n')}\\right)}{${Q.ONE.sub(ratio).tex()}}`} = ${S.tex()}` },
    { text: 'Despejamos la potencia:', math: `${powTex(ratio, 'n')} = ${pw.tex()}` },
    { text: `Como $${pw.tex()} = ${powTex(ratio, n)}$:`, math: `n = ${n}` },
  ];
  const traps: Trap<Q>[] = [{ value: q(n - 1), message: `Revisa el exponente: en la suma aparece $r^{n}$, y $${pw.tex()} = ${powTex(ratio, n)}$.` }, { value: q(n + 1), message: `Con ${n + 1} términos la suma sería $${gsum(a1, ratio, n + 1).tex()}$.` }];
  return {
    ...base,
    prompt: `¿Cuántos términos de la progresión geométrica $${listTex(xs)}$ hay que sumar, empezando por el primero, para obtener $${S.tex()}$?`,
    answer: { kind: 'number', value: q(n), label: '$n$', traps: distinctTraps(q(n), traps) },
    answerTex: String(n),
    hints: ['Iguala la fórmula de $S_n$ a la suma dada.', `Despeja $${powTex(ratio, 'n')}$ y escribe el resultado como potencia de $${ratio.tex()}$.`],
    steps,
  };
}

/** Avanzado: a₁ y r a partir de dos sumas parciales (S₃ y S₆, o a₁ + a₂ y a₃ + a₄ con el signo de r). */
function fromTwoSums(r: Rng, base: Base): Exercise {
  const ratio = R(r.pick(['2', '3', '-2', '1/2', '-3', '2/3', '-1/2', '3/2']));
  const a1 = niceStart(r, ratio, 6, [1, 4]);
  const xs = gterms(a1, ratio, 4);
  const pairs = r.bool(0.5);
  let given: string, steps: Step[], hints: string[];
  if (pairs) {
    const A = xs[0].add(xs[1]), B = xs[2].add(xs[3]), v = B.div(A);
    if (A.isZero()) return fromTwoSums(r, base);
    given = `$a_1 + a_2 = ${A.tex()}$ y $a_3 + a_4 = ${B.tex()}$, y la razón es ${signWord(ratio)}`;
    steps = [
      { text: 'Escribimos todo en función de $a_1$ y $r$; el segundo par es el primero multiplicado por $r^2$:', math: `a_3 + a_4 = a_1 r^2 + a_1 r^3 = r^2\\,(a_1 + a_1 r) = r^2\\,(a_1 + a_2)` },
      { text: 'Dividimos una igualdad entre la otra:', math: `r^2 = \\frac{${B.tex()}}{${A.tex()}} = ${v.tex()}` },
      { text: `Hay dos razones reales; el enunciado pide la ${signWord(ratio)}:`, math: `${rootMath(2, v, ratio)} \\;\\Rightarrow\\; r = ${ratio.tex()}` },
      { text: 'Primer término:', math: `a_1\\,(1 + r) = ${A.tex()} \\;\\Rightarrow\\; a_1 = \\frac{${A.tex()}}{${Q.ONE.add(ratio).tex()}} = ${a1.tex()}` },
      { text: 'Los cuatro primeros términos (comprobación: las dos sumas coinciden):', math: listTex(xs, false) },
    ];
    hints = ['$a_3 + a_4 = r^2\\,(a_1 + a_2)$: divide una suma entre la otra.', 'Con $r$ conocida, despeja $a_1$ de $a_1(1 + r)$.'];
  } else {
    if (ratio.eq(q(-1))) return fromTwoSums(r, base);
    const S3 = gsum(a1, ratio, 3), S6 = gsum(a1, ratio, 6), v = S6.sub(S3).div(S3);
    if (S3.isZero()) return fromTwoSums(r, base);
    given = `$S_3 = ${S3.tex()}$ y $S_6 = ${S6.tex()}$`;
    steps = [
      { text: 'Los términos 4.º a 6.º son los tres primeros multiplicados por $r^3$:', math: `S_6 - S_3 = a_4 + a_5 + a_6 = r^3\\,(a_1 + a_2 + a_3) = r^3\\, S_3` },
      { text: 'Despejamos $r^3$ (raíz cúbica única):', math: `r^3 = \\frac{${S6.tex()} - ${S3.sign() < 0 ? `(${S3.tex()})` : S3.tex()}}{${S3.tex()}} = ${v.tex()} \\;\\Rightarrow\\; r = ${ratio.tex()}` },
      { text: 'Primer término a partir de $S_3 = a_1(1 + r + r^2)$:', math: `a_1 = \\frac{${S3.tex()}}{1 ${ratio.sign() < 0 ? '-' : '+'} ${ratio.abs().tex()} + ${ratio.pow(2).tex()}} = ${a1.tex()}` },
      { text: 'Los cuatro primeros términos:', math: listTex(xs, false) },
    ];
    hints = ['$S_6 - S_3 = a_4 + a_5 + a_6 = r^3\\,S_3$.', 'Despeja $r$ y después $a_1$ de $S_3 = a_1(1 + r + r^2)$.'];
  }
  return {
    ...base,
    prompt: `En una progresión geométrica, ${given}. Halla los cuatro primeros términos, en orden.`,
    answer: { kind: 'sequence', values: xs, label: '$a_1,\\ a_2,\\ a_3,\\ a_4$' },
    answerTex: listTex(xs, false),
    hints,
    steps,
  };
}

/** Avanzado: menor número de términos cuya suma supera una cota (logaritmos). */
function sumAbove(r: Rng, base: Base): Exercise {
  for (;;) {
    const ratio = R(r.pick(['2', '3', '3/2', '5/4', '4/3']));
    const a1 = q(r.int(1, 9) * (ratio.isInt() ? 1 : Number(ratio.d)));
    const M = q(r.pick([1000, 2000, 5000, 10000, 50000, 100000]));
    let n = 1; while (gsum(a1, ratio, n).cmp(M) <= 0) n++;
    if (n < 6 || n > 40) continue;
    const K = a1.div(ratio.sub(Q.ONE)); // S_n = K (rⁿ − 1)
    const bound = M.div(K).add(Q.ONE);
    const t = Math.log(bound.toNumber()) / Math.log(ratio.toNumber());
    if (Math.abs(t - Math.round(t)) < 0.05) continue;
    const traps: Trap<Q>[] = [
      { value: q(n - 1), message: `Con ${n - 1} términos la suma es $${approx(gsum(a1, ratio, n - 1))}$, que aún no supera $${M.tex()}$.` },
    ];
    let m = 1; while (gnth(a1, ratio, m).cmp(M) <= 0) m++;
    if (m !== n) traps.push({ value: q(m), message: `Ese es el primer **término** mayor que $${M.tex()}$; se pide que lo supere la **suma**.` });
    const steps: Step[] = [
      { text: 'Suma de los $n$ primeros términos:', math: `S_n = \\frac{${a1.tex()}\\left(${powTex(ratio, 'n')} - 1\\right)}{${ratio.sub(Q.ONE).tex()}} = ${sumTex(a1, ratio)}` },
      { text: 'Planteamos la desigualdad y despejamos la potencia:', math: `${sumTex(a1, ratio)} > ${M.tex()} \\;\\Rightarrow\\; ${powTex(ratio, 'n')} > ${bound.tex()}` },
      { text: 'Tomamos logaritmos ($\\log r > 0$):', math: `n > \\frac{\\log ${bound.isInt() ? bound.tex() : `\\left(${bound.tex()}\\right)`}}{\\log ${ratio.isInt() ? ratio.tex() : `\\left(${ratio.tex()}\\right)`}} \\approx ${approx(t)}` },
      { text: `El menor entero es $n = ${n}$. Comprobación:`, math: `S_{${n - 1}} \\approx ${approx(gsum(a1, ratio, n - 1))} \\le ${M.tex()} < S_{${n}} \\approx ${approx(gsum(a1, ratio, n))}` },
    ];
    return {
      ...base,
      prompt: `¿Cuántos términos de la progresión geométrica $${listTex(gterms(a1, ratio, 3))}$ hay que sumar, como mínimo, para que la suma supere $${M.tex()}$?`,
      answer: { kind: 'number', value: q(n), label: '$n$', traps: distinctTraps(q(n), traps) },
      answerTex: String(n),
      hints: [`Escribe $S_n$ en función de $n$ con $r = ${ratio.tex()}$.`, 'Plantea $S_n > $ cota, despeja $r^n$ y toma logaritmos.'],
      steps,
    };
  }
}
