// Problemas con el binomio: suma de coeficientes, restos de potencias grandes y últimas cifras,
// n y a a partir de coeficientes, coeficientes en progresión aritmética y problemas en dos pasos.
import { Q } from '../../../core/numbers/rational';
import type { Rng } from '../../rng';
import type { Exercise, Generator, Step } from '../../types';
import { meta } from '../../shared';
import { type Bin, binom, binTex, C, coefAt, Cq, distinct, expInK, gcd, generalTerm, kFor, mono, par, q, sum2 } from './binom';

const xpow = (m: number) => (m === 1 ? 'x' : `x^{${m}}`);

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;

export const binomProblems: Generator = {
  id: 'bn-problems', topic: 'binomial', title: 'Problemas con el binomio',
  description: 'Suma de coeficientes, restos de potencias grandes y últimas cifras, n y a a partir de coeficientes, coeficientes en progresión aritmética y problemas en dos pasos.',
  generate(r, d, seed) {
    const base = { ...meta(this, seed, d) };
    const k = r.int(0, 2);
    if (d === 1) return r.bool(0.5) ? sumCoef(r, base) : remainder(r, base);
    if (d === 2) return k === 0 ? findAn(r, base) : k === 1 ? (r.bool(0.5) ? remainderPow(r, base) : lastDigits(r, base)) : evenSum(r, base);
    return k === 0 ? apCoef(r, base) : k === 1 ? twoStep(r, base) : findA(r, base);
  },
};

const mod = (a: bigint, m: bigint) => ((a % m) + m) % m;

/** Normal: suma de los coeficientes de (A x^e + B)^n (o con dos variables). */
function sumCoef(r: Rng, base: Base): Exercise {
  for (;;) {
    const A = q(r.int(1, 5)), B = q(r.nz(-5, 5)), n = r.int(3, 12), two = r.bool(0.4), e = r.pick([1, 1, 2]);
    const S = A.add(B).pow(n);
    if (gcd(A.n, B.abs().n) > 1n || A.add(B).isZero() || S.abs().cmp(q(1_000_000_000)) > 0 || A.add(B).abs().isOne() && r.bool(0.6)) continue;
    const expr = two ? `\\left(${mono(A, 1, 'x')} ${B.sign() < 0 ? '-' : '+'} ${mono(B.abs(), 1, 'y')}\\right)^{${n}}` : binTex({ A, e1: e, B, e2: 0, n });
    return {
      ...base,
      prompt: `Halla la suma de todos los coeficientes del desarrollo de $${expr}$.`,
      answer: { kind: 'number', value: S, label: 'Suma de los coeficientes', traps: distinct(S, [{ value: Q.of(2n ** BigInt(n)), message: 'Esa es la suma de los números combinatorios de la fila; los coeficientes incluyen también las potencias de los números del binomio.' }, { value: A.pow(n).add(B.pow(n)), message: 'Esos son solo el primer y el último coeficiente.' }]) },
      answerTex: S.tex(),
      hints: ['Si en el desarrollo sustituyes cada variable por $1$, cada término se reduce a su coeficiente.', two ? 'Sustituye $x = y = 1$ en el binomio, sin desarrollar.' : 'Sustituye $x = 1$ en el binomio, sin desarrollar.'],
      steps: [
        { text: `Al sustituir ${two ? '$x = y = 1$' : '$x = 1$'}, cada término del desarrollo queda reducido a su coeficiente; por tanto, la suma de los coeficientes es el valor del binomio en ese punto:`, math: `${two ? `\\left(${A.tex()}\\cdot 1 ${B.sign() < 0 ? '-' : '+'} ${B.abs().tex()}\\cdot 1\\right)^{${n}}` : `\\left(${A.tex()}\\cdot 1${e === 2 ? '^{2}' : ''} ${B.sign() < 0 ? '-' : '+'} ${B.abs().tex()}\\right)^{${n}}`} = ${par(A.add(B))}^{${n}} = ${S.tex()}` },
        { text: `No hace falta desarrollar el binomio: sus ${n + 1} coeficientes suman $${S.tex()}$.` },
      ],
    };
  }
}

/** Normal: resto de a^N entre m con a = m t ± 1. */
function remainder(r: Rng, base: Base): Exercise {
  const m = r.int(3, 12), t = r.int(1, 4), plus = r.bool(0.5), N = r.int(10, 99);
  const a = m * t + (plus ? 1 : -1), res = plus ? 1 : N % 2 === 0 ? 1 : m - 1;
  const steps: Step[] = [
    { text: `Se escribe la base como múltiplo de $${m}$ ${plus ? 'más' : 'menos'} $1$:`, math: `${a}^{${N}} = (${m * t} ${plus ? '+' : '-'} 1)^{${N}}` },
    { text: `En el desarrollo, todos los términos menos el último llevan una potencia de $${m * t}$ y son múltiplos de $${m}$:`, math: `(${m * t} ${plus ? '+' : '-'} 1)^{${N}} = ${m * t}^{${N}} ${plus ? '+' : '-'} ${binom(N, 1)}\\,${m * t}^{${N - 1}} + \\cdots + ${binom(N, N - 1)}\\,${m * t}\\,(${plus ? '' : '-'}1)^{${N - 1}} + (${plus ? '' : '-'}1)^{${N}}` },
    { text: `Así que el resto es el de $(${plus ? '' : '-'}1)^{${N}} = ${plus || N % 2 === 0 ? 1 : -1}$${!plus && N % 2 ? `; como el resto debe estar entre $0$ y $${m - 1}$, se suma $${m}$: $-1 + ${m} = ${m - 1}$` : ''}.` },
  ];
  return {
    ...base,
    prompt: `Halla el resto de dividir $${a}^{${N}}$ entre $${m}$.`,
    answer: { kind: 'number', value: q(res), label: 'Resto', traps: distinct(q(res), [{ value: q(-1), message: `El resto de una división entera está entre $0$ y $${m - 1}$: $-1$ equivale a $${m - 1}$.` }, ...(plus ? [] : [{ value: q(N % 2 ? 1 : m - 1), message: `Revisa la paridad del exponente: $(-1)^{${N}} = ${N % 2 ? -1 : 1}$.` }])]) },
    answerTex: String(res),
    hints: [`$${a} = ${m * t} ${plus ? '+' : '-'} 1$, y $${m * t}$ es múltiplo de $${m}$.`, `Desarrolla $(${m * t} ${plus ? '+' : '-'} 1)^{${N}}$: solo el último término no es múltiplo de $${m}$.`],
    steps,
  };
}

/** Intermedio: n y a a partir de los coeficientes de x y x² en (1 + a x)^n. */
function findAn(r: Rng, base: Base): Exercise {
  const n = r.int(4, 15), a = r.nz(-4, 4), c1 = n * a, c2 = (n * (n - 1) / 2) * a * a;
  const ratio = q(c2, c1 * c1); // (n − 1)/(2n)
  return {
    ...base,
    prompt: `En el desarrollo de $(1 + ax)^{n}$, el coeficiente de $x$ es $${c1}$ y el de $x^{2}$ es $${c2}$. Halla $n$ y $a$.`,
    answer: { kind: 'sequence', values: [q(n), q(a)], label: '$n,\\ a$ (en este orden)' },
    answerTex: `${n},\\ ${a}`,
    hints: ['Con el término general: el coeficiente de $x$ es $na$ y el de $x^{2}$ es $\\binom{n}{2}a^{2} = \\frac{n(n-1)}{2}a^{2}$.', 'Divide el segundo entre el cuadrado del primero: $a$ desaparece.'],
    steps: [
      { text: 'Coeficientes de $x$ y de $x^{2}$:', math: `${binom('n', 1)}\\,a = na = ${c1}, \\qquad ${binom('n', 2)}\\,a^{2} = \\frac{n(n-1)}{2}\\,a^{2} = ${c2}` },
      { text: 'Se divide el segundo entre el cuadrado del primero para eliminar $a$:', math: `\\frac{n(n-1)a^{2}/2}{n^{2}a^{2}} = \\frac{n-1}{2n} = \\frac{${c2}}{${c1 * c1}} = ${ratio.tex()}` },
      { text: 'Se despeja $n$:', math: `${ratio.d}(n - 1) = ${ratio.n * 2n}n \\quad\\Rightarrow\\quad n = ${n}` },
      { text: 'Y $a$ sale del primer dato:', math: `a = \\frac{${c1}}{${n}} = ${a}` },
    ],
  };
}

/** Intermedio: resto de a^N entre m con a^e = m t ± 1. */
function remainderPow(r: Rng, base: Base): Exercise {
  for (;;) {
    const a = r.int(2, 6), e = r.pick([2, 3, 4]), plus = r.bool(0.5), N = r.int(20, 200);
    const pe = a ** e, m = plus ? pe - 1 : pe + 1;
    if (m > 400 || m <= a) continue;
    const Q0 = Math.floor(N / e), R0 = N % e;
    const sgn = plus ? 1 : Q0 % 2 === 0 ? 1 : -1;
    const res = Number(mod(BigInt(sgn) * BigInt(a) ** BigInt(R0), BigInt(m)));
    const check = Number(mod(BigInt(a) ** BigInt(N), BigInt(m)));
    if (check !== res) throw new Error('resto');
    return {
      ...base,
      prompt: `Halla el resto de dividir $${a}^{${N}}$ entre $${m}$.`,
      answer: { kind: 'number', value: q(res), label: 'Resto', traps: distinct(q(res), [{ value: q(sgn * a ** R0), message: `El resto debe estar entre $0$ y $${m - 1}$.` }, { value: q(1), message: `$${N}$ no es múltiplo de $${e}$: sobra un factor $${a}^{${R0}}$.` }]) },
      answerTex: String(res),
      hints: [`$${a}^{${e}} = ${pe} = ${m} ${plus ? '+' : '-'} 1$.`, `Escribe $${a}^{${N}} = ${a}^{${R0}}\\cdot\\left(${a}^{${e}}\\right)^{${Q0}}$ y desarrolla $(${m} ${plus ? '+' : '-'} 1)^{${Q0}}$.`],
      steps: [
        { text: `Una potencia de la base está junto a un múltiplo de $${m}$: $${a}^{${e}} = ${pe} = ${m} ${plus ? '+' : '-'} 1$. Se divide el exponente entre $${e}$: $${N} = ${e}\\cdot ${Q0} + ${R0}$.`, math: `${a}^{${N}} = ${R0 ? `${a}^{${R0}}\\cdot ` : ''}\\left(${a}^{${e}}\\right)^{${Q0}} = ${R0 ? `${a ** R0}\\cdot ` : ''}(${m} ${plus ? '+' : '-'} 1)^{${Q0}}` },
        { text: `En el desarrollo de $(${m} ${plus ? '+' : '-'} 1)^{${Q0}}$ todos los términos son múltiplos de $${m}$ salvo el último, $(${plus ? '' : '-'}1)^{${Q0}} = ${sgn}$:`, math: `${a}^{${N}} = ${m}\\cdot M ${R0 ? `+ ${a ** R0}\\cdot (${sgn})` : `+ (${sgn})`}` },
        { text: `Resto (entre $0$ y $${m - 1}$):`, math: `${sgn * a ** R0}${sgn * a ** R0 < 0 ? ` + ${m}` : ''} = ${res}` },
      ],
    };
  }
}

/** Intermedio: resto entre m² de (m t ± 1)^N (las dos últimas cifras cuando m = 10). */
function lastDigits(r: Rng, base: Base): Exercise {
  const m = r.pick([10, 10, 10, 7, 5, 3, 6]), t = r.int(1, m === 10 ? 9 : 3), plus = r.bool(0.6), N = r.int(12, 199);
  const a = m * t + (plus ? 1 : -1), M = m * m;
  const sgn = plus || N % 2 === 0 ? 1 : -1;
  const res = Number(mod(BigInt(sgn) * (1n - BigInt(plus ? -1 : 1) * BigInt(N) * BigInt(m * t)), BigInt(M)));
  if (Number(mod(BigInt(a) ** BigInt(N), BigInt(M))) !== res) throw new Error('cifras');
  const two = m === 10;
  const lin = plus ? `1 + ${N}\\cdot ${m * t}` : `${sgn < 0 ? '-' : ''}\\left(1 - ${N}\\cdot ${m * t}\\right)`;
  return {
    ...base,
    prompt: two ? `Halla las dos últimas cifras de $${a}^{${N}}$ (responde el número que forman, entre $0$ y $99$).` : `Halla el resto de dividir $${a}^{${N}}$ entre $${M}$.`,
    answer: { kind: 'number', value: q(res), label: two ? 'Dos últimas cifras' : 'Resto', traps: distinct(q(res), [{ value: q(plus ? 1 : sgn > 0 ? 1 : M - 1), message: `Con divisor $${M} = ${m}^{2}$ el penúltimo término del desarrollo **no** es múltiplo: $\\binom{${N}}{1}\\cdot ${m * t}$ solo tiene un factor $${m}$.` }]) },
    answerTex: String(res),
    hints: [`$${a} = ${m * t} ${plus ? '+' : '-'} 1$. En el desarrollo, los términos con $${m * t}^{2}$ o más son múltiplos de $${M}$.`, `Solo quedan los dos últimos términos: $\\binom{${N}}{1}\\,${m * t}\\,(${plus ? '' : '-'}1)^{${N - 1}} + (${plus ? '' : '-'}1)^{${N}}$.`],
    steps: [
      { text: `Se escribe $${a} = ${m * t} ${plus ? '+' : '-'} 1$ y se desarrolla. Todos los términos con $${m * t}^{2}$ o una potencia mayor son múltiplos de $${M}$, así que solo cuentan los dos últimos:`, math: `${a}^{${N}} = (${m * t} ${plus ? '+' : '-'} 1)^{${N}} = ${M}\\cdot M + ${binom(N, 1)}\\cdot ${m * t}\\cdot (${plus ? '' : '-'}1)^{${N - 1}} + (${plus ? '' : '-'}1)^{${N}}` },
      { text: 'Los dos términos que cuentan:', math: `${lin} = ${sgn * (1 - (plus ? -1 : 1) * N * m * t)}` },
      { text: `Se reduce entre $${M}$ (resto entre $0$ y $${M - 1}$):`, math: `${sgn * (1 - (plus ? -1 : 1) * N * m * t)} = ${M}\\cdot (${Math.floor(sgn * (1 - (plus ? -1 : 1) * N * m * t) / M)}) + ${res}` },
      ...(two ? [{ text: `Las dos últimas cifras son $${String(res).padStart(2, '0')}$.` }] : []),
    ],
  };
}

/** Intermedio: suma de los coeficientes de las potencias pares de x. */
function evenSum(r: Rng, base: Base): Exercise {
  for (;;) {
    const A = q(r.int(1, 4)), B = q(r.nz(-4, 4)), n = r.int(4, 10), even = r.bool(0.6);
    if (gcd(A.n, B.abs().n) > 1n) continue;
    const f1 = A.add(B).pow(n), fm = B.sub(A).pow(n);
    const v = even ? f1.add(fm).div(q(2)) : f1.sub(fm).div(q(2));
    if (v.abs().cmp(q(500_000_000)) > 0 || v.isZero()) continue;
    const b: Bin = { A, e1: 1, B, e2: 0, n };
    return {
      ...base,
      prompt: `En el desarrollo de $${binTex(b)}$, halla la suma de los coeficientes de las potencias ${even ? 'pares' : 'impares'} de $x$${even ? ' (incluido el término independiente)' : ''}.`,
      answer: { kind: 'number', value: v, traps: distinct(v, [{ value: f1, message: 'Esa es la suma de **todos** los coeficientes ($x = 1$).' }, { value: f1.div(q(2)), message: 'Las potencias pares y las impares no suman lo mismo: hay que usar también $x = -1$.' }, { value: even ? f1.sub(fm).div(q(2)) : f1.add(fm).div(q(2)), message: `Esa es la suma de las potencias ${even ? 'impares' : 'pares'}.` }]) },
      answerTex: v.tex(),
      hints: ['Si $P(x)$ es el desarrollo, $P(1)$ es la suma de todos los coeficientes.', `$P(-1)$ cambia el signo de las potencias impares: combina $P(1)$ y $P(-1)$.`],
      steps: [
        { text: 'Sea $P(x)$ el desarrollo, $P(x) = p_0 + p_1x + p_2x^{2} + \\cdots$. Con $x = 1$ y $x = -1$:', math: `P(1) = p_0 + p_1 + p_2 + \\cdots = ${par(A.add(B))}^{${n}} = ${f1.tex()}, \\qquad P(-1) = p_0 - p_1 + p_2 - \\cdots = ${par(B.sub(A))}^{${n}} = ${fm.tex()}` },
        { text: even ? 'Al sumar, las potencias impares se cancelan y las pares se duplican:' : 'Al restar, las potencias pares se cancelan y las impares se duplican:', math: `\\frac{P(1) ${even ? '+' : '-'} P(-1)}{2} = \\frac{${f1.tex()} ${even ? '+' : '-'} ${par(fm)}}{2} = ${v.tex()}` },
      ],
    };
  }
}

/** Difícil: n para que tres coeficientes consecutivos de (1 + x)^n estén en progresión aritmética. */
function apCoef(r: Rng, base: Base): Exercise {
  // términos T_j, T_{j+1}, T_{j+2}: C(n, j−1), C(n, j), C(n, j+1); n² − (4j + 1)n + 4j² − 2 = 0, Δ = 8j + 9
  const j = r.pick([2, 5, 9, 14, 20, 27, 35, 44]), s = Math.round(Math.sqrt(8 * j + 9));
  const roots = [((4 * j + 1) - s) / 2, ((4 * j + 1) + s) / 2], valid = roots.filter(n => n >= j + 1);
  const powers = r.bool(0.5), pre = r.bool(0.5) ? '(1 + x)' : '(x + 1)';
  const desc = powers ? `los coeficientes de $x^{${j - 1}}$, $x^{${j}}$ y $x^{${j + 1}}$` : `los coeficientes de los términos $T_{${j}}$, $T_{${j + 1}}$ y $T_{${j + 2}}$`;
  const steps: Step[] = [
    { text: powers ? `En $${pre}^{n}$ el coeficiente de $x^{k}$ es $\\binom{n}{k}$:` : `En $${pre}^{n}$ el término $T_{k+1}$ tiene coeficiente $\\binom{n}{k}$, así que los tres coeficientes son:`, math: `${binom('n', j - 1)},\\quad ${binom('n', j)},\\quad ${binom('n', j + 1)}` },
    { text: 'Están en progresión aritmética si el central es la media de los otros dos. Se divide entre el central usando los cocientes de vecinos:', math: `2${binom('n', j)} = ${binom('n', j - 1)} + ${binom('n', j + 1)} \\quad\\Rightarrow\\quad 2 = \\frac{${j}}{n - ${j - 1}} + \\frac{n - ${j}}{${j + 1}}` },
    { text: `Se multiplica por $(n - ${j - 1})\\cdot ${j + 1}$ y se ordena:`, math: `n^{2} - ${4 * j + 1}n + ${4 * j * j - 2} = 0` },
    { text: 'Se resuelve:', math: `n = \\frac{${4 * j + 1} \\pm \\sqrt{${8 * j + 9}}}{2} = \\frac{${4 * j + 1} \\pm ${s}}{2}, \\qquad n = ${roots[0]} \\text{ o } n = ${roots[1]}` },
  ];
  if (valid.length < 2) steps.push({ text: `Se descarta $n = ${roots[0]}$: con ese exponente no existe $${binom(roots[0], j + 1)}$ (hacen falta al menos $${j + 2}$ términos, es decir, $n \\ge ${j + 1}$).` });
  steps.push({ text: 'Comprobación:', math: valid.map(n => `n = ${n}:\\ ${C(n, j - 1)},\\ ${C(n, j)},\\ ${C(n, j + 1)}\\ (\\text{diferencia } ${C(n, j) - C(n, j - 1)})`).join(',\\qquad ') });
  const vals = valid.map(n => q(n));
  return {
    ...base,
    prompt: `En el desarrollo de $${pre}^{n}$, ${desc} están en progresión aritmética. Halla todos los valores posibles de $n$, de menor a mayor.`,
    answer: { kind: 'sequence', values: vals, label: 'Valores de $n$' },
    answerTex: vals.map(v => v.tex()).join(',\\ '),
    hints: ['Tres números están en progresión aritmética cuando el central es la media de los otros dos: $2b = a + c$.', 'Divide entre el coeficiente central; los cocientes de números combinatorios vecinos son fracciones sencillas en $n$.'],
    steps,
  };
}

/** Difícil: primero n (a partir de un dato), después el término independiente. */
function twoStep(r: Rng, base: Base): Exercise {
  for (;;) {
    const e1 = r.pick([1, 2, 1, 3]), e2 = -r.pick([1, 2, 1]), n = r.int(5, 15);
    const A = q(r.pick([1, 2, 1, 3])), B = q(r.pick([1, -1, 2, -2, 3, -3]));
    const b: Bin = { A, e1, B, e2, n }, k = kFor(b, 0);
    if (k === null) continue;
    const c = coefAt(b, k);
    if (c.abs().cmp(q(50_000_000)) > 0) continue;
    const form = r.int(0, 2);
    const data = form === 0 ? `la suma de los números combinatorios $\\binom{n}{0} + \\binom{n}{1} + \\cdots + \\binom{n}{n}$ vale $${2n ** BigInt(n)}$`
      : form === 1 ? `el coeficiente binomial del tercer término, $\\binom{n}{2}$, vale $${C(n, 2)}$`
      : `el desarrollo tiene $${n + 1}$ términos`;
    const findN: Step = form === 0 ? { text: 'Primero $n$: la fila $n$ del triángulo de Pascal suma $2^{n}$.', math: `2^{n} = ${2n ** BigInt(n)} \\quad\\Rightarrow\\quad n = ${n}` }
      : form === 1 ? { text: 'Primero $n$:', math: `\\frac{n(n-1)}{2} = ${C(n, 2)} \\quad\\Rightarrow\\quad n^{2} - n - ${2n * C(n, 2)} = 0 \\quad\\Rightarrow\\quad n = ${n} \\ (\\text{la otra raíz, } ${1 - n}\\text{, es negativa})` }
      : { text: `Primero $n$: el desarrollo de una potencia $n$ tiene $n + 1$ términos, así que $n = ${n}$.` };
    const sumB = sum2(A, e1, B, e2);
    return {
      ...base,
      prompt: `En el desarrollo de $\\left(${sumB}\\right)^{n}$, ${data}. Halla el término independiente de $x$.`,
      answer: { kind: 'number', value: c, label: 'Término independiente', traps: distinct(c, [{ value: Cq(n, k), message: 'Faltan las potencias de los coeficientes del binomio.' }, { value: c.neg(), message: 'Revisa el signo.' }, ...(k + 1 <= n ? [{ value: coefAt(b, k + 1), message: `Revisa $k$: el independiente es el de $k = ${k}$.` }] : [])]) },
      answerTex: c.tex(),
      hints: [form === 0 ? 'La suma de toda la fila $n$ del triángulo de Pascal es $2^{n}$.' : form === 1 ? '$\\binom{n}{2} = \\frac{n(n-1)}{2}$.' : 'Una potencia $n$ da $n + 1$ términos.', 'Con $n$ conocido, iguala a $0$ el exponente de $x$ del término general.'],
      steps: [
        findN,
        { text: 'Término general:', math: generalTerm(b) },
        { text: `Exponente de $x$: $${expInK(b)} = 0$, de donde $k = ${k}$.` },
        { text: `Término independiente, $T_{${k + 1}}$:`, math: `${binom(n, k)}\\,${par(A)}^{${n - k}}\\,${par(B)}^{${k}} = ${C(n, k)}\\cdot ${A.pow(n - k).tex()}\\cdot ${par(B.pow(k))} = ${c.tex()}` },
      ],
    };
  }
}

/** Difícil: el parámetro a > 0 a partir de un coeficiente. */
function findA(r: Rng, base: Base): Exercise {
  for (;;) {
    const a = r.pick([q(2), q(3), q(1, 2), q(4), q(3, 2), q(5), q(2, 3)]), n = r.int(4, 10);
    if (r.bool(0.5)) {
      // coeficiente de x^m en (x + a)^n: C(n, m) a^(n−m)
      const m = r.int(1, n - 2), p = n - m, c = Cq(n, m).mul(a.pow(p));
      if (c.abs().cmp(q(10_000_000)) > 0 || p > 4) continue;
      return {
        ...base,
        prompt: `En el desarrollo de $(x + a)^{${n}}$, con $a > 0$, el coeficiente de $${xpow(m)}$ es $${c.tex()}$. Halla $a$.`,
        answer: { kind: 'number', value: a, label: '$a$', traps: distinct(a, [{ value: c.div(Cq(n, m)), message: `Eso es $a^{${p}}$; falta sacar la raíz ${p === 2 ? 'cuadrada' : `de índice $${p}$`}.` }, ...(p % 2 === 0 ? [{ value: a.neg(), message: 'El enunciado pide $a > 0$.' }] : [])]) },
        answerTex: a.tex(),
        hints: [`El término con $${xpow(m)}$ es el de $k = ${p}$: $\\binom{${n}}{${p}}\\,${xpow(m)}\\,a^{${p}}$.`, `Despeja $a^{${p}}$ y saca la raíz.`],
        steps: [
          { text: `En $(x + a)^{${n}}$, el término con $${xpow(m)}$ es $T_{${p + 1}}$ ($k = ${p}$):`, math: `${binom(n, p)}\\,${xpow(m)}\\,a^{${p}}` },
          { text: 'Se iguala el coeficiente al dato:', math: `${C(n, p)}\\,a^{${p}} = ${c.tex()} \\quad\\Rightarrow\\quad a^{${p}} = ${a.pow(p).tex()}` },
          { text: `Se saca la raíz${p % 2 === 0 ? ' (positiva, porque $a > 0$)' : ''}:`, math: `a = ${p === 2 ? `\\sqrt{${a.pow(p).tex()}}` : `\\sqrt[${p}]{${a.pow(p).tex()}}`} = ${a.tex()}` },
        ],
      };
    }
    // término independiente de (a x^e + 1/x^f)^n
    const e = r.pick([1, 2]), f = r.pick([1, 2]);
    const b: Bin = { A: a, e1: e, B: Q.ONE, e2: -f, n }, k = kFor(b, 0);
    if (k === null || n - k === 0 || n - k > 4) continue;
    const p = n - k, c = coefAt(b, k);
    if (c.abs().cmp(q(10_000_000)) > 0) continue;
    return {
      ...base,
      prompt: `En el desarrollo de $${binTex({ ...b, A: Q.ONE }).replace(mono(Q.ONE, e), `a${e === 1 ? 'x' : `x^{${e}}`}`)}$, con $a > 0$, el término independiente vale $${c.tex()}$. Halla $a$.`,
      answer: { kind: 'number', value: a, label: '$a$', traps: distinct(a, [{ value: c.div(Cq(n, k)), message: `Eso es $a^{${p}}$; falta sacar la raíz.` }, ...(p % 2 === 0 ? [{ value: a.neg(), message: 'El enunciado pide $a > 0$.' }] : [])]) },
      answerTex: a.tex(),
      hints: ['Iguala a $0$ el exponente de $x$ del término general para saber qué término es.', `Ese término vale $\\binom{${n}}{k}\\,a^{${n} - k}$; despeja $a$.`],
      steps: [
        { text: 'Término general:', math: `T_{k+1} = ${binom(n, 'k')}\\left(a${e === 1 ? 'x' : `x^{${e}}`}\\right)^{${n}-k}\\left(${mono(Q.ONE, -f)}\\right)^{k}` },
        { text: `Exponente de $x$: $${expInK(b)} = 0$, de donde $k = ${k}$.` },
        { text: 'Se iguala el término independiente al dato:', math: `${binom(n, k)}\\,a^{${p}} = ${C(n, k)}\\,a^{${p}} = ${c.tex()} \\quad\\Rightarrow\\quad a^{${p}} = ${a.pow(p).tex()}` },
        { text: `Se saca la raíz${p % 2 === 0 ? ' (positiva, porque $a > 0$)' : ''}:`, math: `a = ${p === 1 ? a.tex() : p === 2 ? `\\sqrt{${a.pow(p).tex()}}` : `\\sqrt[${p}]{${a.pow(p).tex()}}`}${p === 1 ? '' : ` = ${a.tex()}`}` },
      ],
    };
  }
}
