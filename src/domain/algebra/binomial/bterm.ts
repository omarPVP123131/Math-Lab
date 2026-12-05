// Término general del binomio: coeficiente de un término o de una potencia de x, término independiente,
// términos centrales, potencias que no aparecen, productos por otro binomio y el mayor coeficiente.
import { Q } from '../../../core/numbers/rational';
import type { Rng } from '../../rng';
import type { Exercise, Generator, Step, Trap } from '../../types';
import { meta } from '../../shared';
import { type Bin, binom, binTex, C, gcd, coefAt, coefOf, Cq, distinct, expAt, expInK, generalTerm, kFor, mono, par, q, sum2, termMath } from './binom';

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;

export const binomTerm: Generator = {
  id: 'bn-term', topic: 'binomial', title: 'Término general',
  description: 'Coeficiente de un término o de una potencia de x en el desarrollo de un binomio, término independiente, términos centrales, potencias que no aparecen, productos de binomios y el mayor coeficiente.',
  generate(r, d, seed) {
    const base = { ...meta(this, seed, d) };
    const k = r.int(0, 2);
    if (d === 1) return r.bool(0.5) ? kthTerm(r, base) : coefXr(r, base);
    if (d === 2) return k === 0 ? independent(r, base) : k === 1 ? coefMixed(r, base) : middle(r, base);
    return k === 0 ? exists(r, base) : k === 1 ? product(r, base) : greatest(r, base);
  },
};

const ORD = ['primer', 'segundo', 'tercer', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno', 'décimo', 'undécimo', 'duodécimo'];
const TERM_IDEA = 'En el desarrollo de $(a + b)^{n}$, el término de lugar $k + 1$ es $T_{k+1} = \\binom{n}{k}\\, a^{n-k}\\, b^{k}$: el exponente de $b$ es **uno menos** que el lugar.';

/** Pasos para calcular el coeficiente del término k (desde 0) con todos los factores a la vista. */
function coefSteps(b: Bin, k: number): Step[] {
  const c = coefAt(b, k), e = expAt(b, k);
  const fa = b.n - k === 0 ? '' : `${par(b.A)}^{${b.n - k}}`, fb = k === 0 ? '' : `${par(b.B)}^{${k}}`;
  return [
    { text: `Término de lugar $${k + 1}$ ($k = ${k}$):`, math: `T_{${k + 1}} = ${termMath(b, k)}` },
    { text: 'Se separan los números de las potencias de $x$:', math: `${binom(b.n, k)}${fa ? `\\cdot ${fa}` : ''}${fb ? `\\cdot ${fb}` : ''} = ${C(b.n, k)}${fa ? `\\cdot ${b.A.pow(b.n - k).tex()}` : ''}${fb ? `\\cdot ${par(b.B.pow(k))}` : ''} = ${c.tex()}` },
    { text: `Así que el término es $${e === 0 ? c.tex() : mono(c, e)}$${e === 0 ? ' (sin $x$)' : ''} y su coeficiente es $${c.tex()}$.` },
  ];
}

/** Binomio de primer grado (A x + B)^n o (A + B x)^n con coeficientes enteros pequeños o mitades. */
function linear(r: Rng, nMin: number, nMax: number): { b: Bin; xFirst: boolean } {
  const xFirst = r.bool(0.7);
  const A = q(r.pick([1, 1, 2, 3, 2]));
  let B = r.bool(0.15) ? q(r.pick([1, -1, 3, -3]), 2) : q(r.nz(-5, 5));
  while (B.isInt() && gcd(A.n, B.abs().n) > 1n) B = q(r.nz(-5, 5)); // sin factor común: (2x − 2) sería 2(x − 1)
  const n = r.int(nMin, nMax);
  return { b: xFirst ? { A, e1: 1, B, e2: 0, n } : { A: B, e1: 0, B: A, e2: 1, n }, xFirst };
}

/** Básico: coeficiente del término de lugar m. */
function kthTerm(r: Rng, base: Base): Exercise {
  for (;;) {
    const { b } = linear(r, 5, 10), m = r.int(2, b.n);
    const k = m - 1, c = coefAt(b, k);
    if (c.abs().cmp(q(10_000_000)) > 0) continue;
    const traps: Trap<Q>[] = [
      { value: coefAt(b, m), message: `${TERM_IDEA} Para el término $${m}$ es $k = ${k}$, no $k = ${m}$.` },
      { value: Cq(b.n, k).mul(b.B.pow(k)), message: `Falta la potencia del primer término: $${par(b.A)}^{${b.n - k}}$.` },
      { value: Cq(b.n, k).mul(b.A.pow(k)).mul(b.B.pow(b.n - k)), message: 'Los exponentes están cambiados: el primer término del binomio lleva el exponente $n - k$ y el segundo, $k$.' },
      { value: c.neg(), message: `Revisa el signo: $${par(b.B)}^{${k}}$ es ${k % 2 ? 'negativo' : 'positivo'}.` },
    ];
    return {
      ...base,
      prompt: `Halla el coeficiente del ${ORD[m - 1]} término ($T_{${m}}$) del desarrollo de $${binTex(b)}$, ordenado como está escrito el binomio.`,
      answer: { kind: 'number', value: c, label: `Coeficiente de $T_{${m}}$`, traps: distinct(c, traps) },
      answerTex: c.tex(),
      hints: [TERM_IDEA, `Con $n = ${b.n}$ y $k = ${k}$: $T_{${m}} = ${termMath(b, k)}$.`],
      steps: [{ text: TERM_IDEA }, ...coefSteps(b, k)],
    };
  }
}

/** Básico: coeficiente de x^r en (A x + B)^n o (A + B x)^n. */
function coefXr(r: Rng, base: Base): Exercise {
  for (;;) {
    const { b, xFirst } = linear(r, 5, 10), rr = r.int(1, b.n - 1);
    const k = kFor(b, rr)!, c = coefAt(b, k);
    if (c.abs().cmp(q(10_000_000)) > 0) continue;
    const traps: Trap<Q>[] = [
      { value: Cq(b.n, rr), message: 'Ese es solo el número combinatorio; faltan las potencias de los coeficientes del binomio.' },
      { value: Cq(b.n, k).mul(b.A.pow(k)).mul(b.B.pow(b.n - k)), message: `Los exponentes están cambiados: la $x$ ${xFirst ? 'del primer término lleva el exponente $n - k$' : 'del segundo término lleva el exponente $k$'}.` },
      { value: c.neg(), message: 'Revisa el signo de la potencia del término negativo.' },
    ];
    return {
      ...base,
      prompt: `Halla el coeficiente de $x^{${rr}}$ en el desarrollo de $${binTex(b)}$.`,
      answer: { kind: 'number', value: c, label: `Coeficiente de $x^{${rr}}$`, traps: distinct(c, traps) },
      answerTex: c.tex(),
      hints: ['Escribe el término general $T_{k+1}$ y mira qué potencia de $x$ tiene.', `Busca el $k$ para el que la potencia es $x^{${rr}}$.`],
      steps: [
        { text: 'Término general:', math: generalTerm(b) },
        { text: `La potencia de $x$ en $T_{k+1}$ es $x^{${expInK(b)}}$. Se iguala a $${rr}$:`, math: `${expInK(b)} = ${rr} \\quad\\Rightarrow\\quad k = ${k}` },
        ...coefSteps(b, k),
      ],
    };
  }
}

/** Binomio (A x^e1 + B x^e2) con e1 > 0 > e2. */
function mixed(r: Rng, nMin: number, nMax: number): Bin {
  const e1 = r.pick([1, 2, 2, 3, 1]), e2 = -r.pick([1, 1, 2, 3]);
  const A = q(r.pick([1, 1, 2, 3])), B = r.bool(0.2) ? q(r.pick([1, -1]), 2) : q(r.pick([1, -1, 2, -2, 3, -3]));
  return { A, e1, B, e2, n: r.int(nMin, nMax) };
}

/** Intermedio: término independiente. */
function independent(r: Rng, base: Base): Exercise {
  for (;;) {
    const b = mixed(r, 4, 15), k = kFor(b, 0);
    if (k === null) continue;
    const c = coefAt(b, k);
    if (c.abs().cmp(q(50_000_000)) > 0) continue;
    const traps: Trap<Q>[] = [
      { value: coefAt(b, k + 1), message: `Ese es el término siguiente: el independiente tiene $k = ${k}$ (es el término $T_{${k + 1}}$).` },
      ...(k > 0 ? [{ value: coefAt(b, k - 1), message: `Ese es el término anterior: el independiente tiene $k = ${k}$.` }] : []),
      { value: Cq(b.n, k), message: 'Faltan las potencias de los coeficientes del binomio.' },
      { value: c.neg(), message: 'Revisa el signo de la potencia del término negativo.' },
    ];
    return {
      ...base,
      prompt: `Halla el término independiente de $x$ en el desarrollo de $${binTex(b)}$.`,
      answer: { kind: 'number', value: c, label: 'Término independiente', traps: distinct(c, traps) },
      answerTex: c.tex(),
      hints: ['El término independiente es el que tiene $x^{0}$.', 'Escribe la potencia de $x$ del término general en función de $k$ e iguálala a $0$.'],
      steps: [
        { text: 'Término general:', math: generalTerm(b) },
        { text: `Se reúnen las potencias de $x$: $x^{${b.e1 === 1 ? `${b.n} - k` : `${b.e1 === -1 ? '-' : b.e1}(${b.n} - k)`}}\\cdot x^{${b.e2 === 1 ? '' : b.e2 === -1 ? '-' : b.e2}k} = x^{${expInK(b)}}$. El término independiente tiene exponente $0$:`, math: `${expInK(b)} = 0 \\quad\\Rightarrow\\quad k = ${k}` },
        ...coefSteps(b, k),
      ],
    };
  }
}

/** Intermedio: coeficiente de x^r (r ≠ 0) en un binomio con potencias negativas. */
function coefMixed(r: Rng, base: Base): Exercise {
  for (;;) {
    const b = mixed(r, 5, 12);
    const exps = Array.from({ length: b.n + 1 }, (_, k) => expAt(b, k)).filter(e => e !== 0);
    const rr = r.pick(exps), k = kFor(b, rr)!, c = coefAt(b, k);
    if (c.abs().cmp(q(50_000_000)) > 0) continue;
    const traps: Trap<Q>[] = [
      { value: Cq(b.n, k), message: 'Faltan las potencias de los coeficientes del binomio.' },
      { value: c.neg(), message: 'Revisa el signo de la potencia del término negativo.' },
      ...(k < b.n ? [{ value: coefAt(b, k + 1), message: `Revisa el valor de $k$: para $${rr === 1 ? 'x' : `x^{${rr}}`}$ es $k = ${k}$.` }] : []),
    ];
    const rTex = rr < 0 ? `x^{${rr}} = ${mono(Q.ONE, rr)}` : `x^{${rr}}`;
    return {
      ...base,
      prompt: `Halla el coeficiente de $${rTex}$ en el desarrollo de $${binTex(b)}$.`,
      answer: { kind: 'number', value: c, label: `Coeficiente de $x^{${rr}}$`, traps: distinct(c, traps) },
      answerTex: c.tex(),
      hints: ['Las potencias de $x$ con exponente negativo están en el denominador: $\\frac{1}{x^{m}} = x^{-m}$.', `Iguala el exponente de $x$ del término general a $${rr}$.`],
      steps: [
        { text: 'Término general, escribiendo la fracción como potencia de exponente negativo:', math: generalTerm(b) },
        { text: `Exponente de $x$: $${expInK(b)}$. Se iguala a $${rr}$:`, math: `${expInK(b)} = ${rr} \\quad\\Rightarrow\\quad k = ${k}` },
        ...coefSteps(b, k),
      ],
    };
  }
}

/** Intermedio: coeficiente(s) del término (o de los términos) central(es). */
function middle(r: Rng, base: Base): Exercise {
  for (;;) {
    const b = r.bool(0.5) ? mixed(r, 6, 11) : linear(r, 6, 11).b;
    if (b.n % 2 === 0) {
      const k = b.n / 2, c = coefAt(b, k);
      if (c.abs().cmp(q(50_000_000)) > 0) continue;
      return {
        ...base,
        prompt: `Halla el coeficiente del término central del desarrollo de $${binTex(b)}$.`,
        answer: { kind: 'number', value: c, label: 'Coeficiente del término central', traps: distinct(c, [{ value: coefAt(b, k + 1), message: `Con $n = ${b.n}$ hay $${b.n + 1}$ términos; el central es el $T_{${k + 1}}$, es decir, $k = ${k}$.` }, { value: Cq(b.n, k), message: 'Faltan las potencias de los coeficientes del binomio.' }]) },
        answerTex: c.tex(),
        hints: [`El desarrollo tiene $n + 1 = ${b.n + 1}$ términos.`, `El central deja $${k}$ términos a cada lado: es $T_{${k + 1}}$.`],
        steps: [
          { text: `Con exponente $${b.n}$ el desarrollo tiene $${b.n + 1}$ términos, un número impar: hay un único término central, el $T_{${k + 1}}$, con $${k}$ términos antes y $${k}$ después.` },
          ...coefSteps(b, k),
        ],
      };
    }
    const k = (b.n - 1) / 2, c1 = coefAt(b, k), c2 = coefAt(b, k + 1);
    if (c1.abs().cmp(q(50_000_000)) > 0 || c2.abs().cmp(q(50_000_000)) > 0) continue;
    return {
      ...base,
      prompt: `El desarrollo de $${binTex(b)}$ tiene dos términos centrales. Halla sus coeficientes, en el orden del desarrollo.`,
      answer: { kind: 'sequence', values: [c1, c2], label: 'Coeficientes de los términos centrales' },
      answerTex: `${c1.tex()},\\ ${c2.tex()}`,
      hints: [`El desarrollo tiene $n + 1 = ${b.n + 1}$ términos, un número par.`, `Los centrales son $T_{${k + 1}}$ y $T_{${k + 2}}$.`],
      steps: [
        { text: `Con exponente $${b.n}$ el desarrollo tiene $${b.n + 1}$ términos, un número par: los centrales son $T_{${k + 1}}$ y $T_{${k + 2}}$ ($k = ${k}$ y $k = ${k + 1}$).` },
        ...coefSteps(b, k), ...coefSteps(b, k + 1),
        { text: `Coeficientes, en orden: $${c1.tex()}$ y $${c2.tex()}$.` },
      ],
    };
  }
}

/** Avanzado: coeficiente de x^r, que puede no aparecer (respuesta 0). */
function exists(r: Rng, base: Base): Exercise {
  for (;;) {
    const b = mixed(r, 6, 14);
    const lo = expAt(b, b.n), hi = expAt(b, 0), step = b.e1 - b.e2;
    const present = r.bool(0.5);
    const rr = present ? expAt(b, r.int(0, b.n)) : r.int(lo + 1, hi - 1);
    if (!present && (rr - lo) % step === 0) continue; // debe faltar de verdad
    const k = kFor(b, rr), c = coefOf(b, rr);
    if (c.abs().cmp(q(50_000_000)) > 0) continue;
    const kExact = q(b.e1 * b.n - rr, step);
    const steps: Step[] = [
      { text: 'Término general:', math: generalTerm(b) },
      { text: `Exponente de $x$: $${expInK(b)}$. Para obtener $x^{${rr}}$:`, math: `${expInK(b)} = ${rr} \\quad\\Rightarrow\\quad k = \\frac{${b.e1 * b.n - rr}}{${step}}${kExact.isInt() ? ` = ${kExact.tex()}` : ''}` },
    ];
    if (k === null) steps.push({ text: `$k$ tiene que ser un entero entre $0$ y $${b.n}$, y $${kExact.tex()}$ no lo es: ningún término tiene $x^{${rr}}$, así que su coeficiente es $0$. (Los exponentes van de $${step}$ en $${step}$: $${Array.from({ length: Math.min(b.n + 1, 6) }, (_, j) => expAt(b, j)).join(',\\ ')}${b.n + 1 > 6 ? ',\\ \\dots' : ''}$.)` });
    else steps.push(...coefSteps(b, k));
    const traps: Trap<Q>[] = k === null ? [] : [{ value: Q.ZERO, message: `Sí hay un término con $x^{${rr}}$: el de $k = ${k}$.` }, { value: Cq(b.n, k), message: 'Faltan las potencias de los coeficientes del binomio.' }, { value: c.neg(), message: 'Revisa el signo.' }];
    return {
      ...base,
      prompt: `Halla el coeficiente de $x^{${rr}}$ en el desarrollo de $${binTex(b)}$. Si ningún término tiene $x^{${rr}}$, responde $0$.`,
      answer: { kind: 'number', value: c, label: `Coeficiente de $x^{${rr}}$`, traps: distinct(c, traps) },
      answerTex: c.tex(),
      hints: [`Iguala el exponente de $x$ del término general a $${rr}$.`, 'El valor de $k$ debe ser un entero entre $0$ y $n$; si no lo es, ese término no existe.'],
      steps,
    };
  }
}

/** Avanzado: coeficiente en un producto de binomios. */
function product(r: Rng, base: Base): Exercise {
  for (;;) {
    if (r.bool(0.5)) {
      // (u + v x^s)(A x + B)^n
      const { b } = linear(r, 5, 9), u = q(r.nz(-4, 4)), v = q(r.nz(-4, 4)), s = r.pick([1, 2, 1]);
      const rr = r.int(s, b.n);
      const c1 = coefOf(b, rr), c2 = coefOf(b, rr - s), c = u.mul(c1).add(v.mul(c2));
      if (c.isZero() || c.abs().cmp(q(10_000_000)) > 0) continue;
      const k1 = kFor(b, rr)!, k2 = kFor(b, rr - s)!;
      return {
        ...base,
        prompt: `Halla el coeficiente de $x^{${rr}}$ en el desarrollo de $\\left(${sum2(u, 0, v, s)}\\right)${binTex(b)}$.`,
        answer: { kind: 'number', value: c, label: `Coeficiente de $x^{${rr}}$`, traps: distinct(c, [{ value: u.mul(c1), message: `Falta la contribución de $${mono(v, s)}$ multiplicado por el término con $x^{${rr - s}}$.` }, { value: v.mul(c2), message: `Falta la contribución de $${u.tex()}$ multiplicado por el término con $x^{${rr}}$.` }, { value: c1.add(c2), message: 'Cada coeficiente del binomio se multiplica por el número que lo acompaña en el primer factor.' }]) },
        answerTex: c.tex(),
        hints: [`Al multiplicar, $x^{${rr}}$ sale de dos maneras: $${u.tex()}$ por el término con $x^{${rr}}$, y $${mono(v, s)}$ por el término con $x^{${rr - s}}$.`, 'Calcula esos dos coeficientes del binomio con el término general.'],
        steps: [
          { text: `El término en $x^{${rr}}$ del producto se forma de dos maneras:`, math: `${u.tex()}\\cdot\\left(\\text{coef. de } x^{${rr}}\\right) + ${par(v)}\\cdot\\left(\\text{coef. de } x^{${rr - s}}\\right)` },
          { text: `En $${binTex(b)}$, el coeficiente de $x^{j}$ es el del término de $k = ${b.e1 === 1 ? `${b.n} - j` : 'j'}$:`, math: `x^{${rr}}:\\ ${binom(b.n, k1)}\\,${par(b.A)}^{${b.n - k1}}\\,${par(b.B)}^{${k1}} = ${c1.tex()}, \\qquad x^{${rr - s}}:\\ ${binom(b.n, k2)}\\,${par(b.A)}^{${b.n - k2}}\\,${par(b.B)}^{${k2}} = ${c2.tex()}` },
          { text: 'Se combinan:', math: `${u.tex()}\\cdot ${par(c1)} + ${par(v)}\\cdot ${par(c2)} = ${c.tex()}` },
        ],
      };
    }
    // (1 + x)^m (1 − x)^n
    const m = r.int(3, 9), n = r.int(3, 9), rr = r.int(2, Math.min(5, m + n - 1));
    let c = Q.ZERO; const parts: string[] = [], vals: string[] = [];
    for (let i = 0; i <= rr; i++) {
      const j = rr - i; if (i > m || j > n) continue;
      const t = Cq(m, i).mul(Cq(n, j)).mul(q(j % 2 ? -1 : 1));
      c = c.add(t); parts.push(`${binom(m, i)}${binom(n, j)}(-1)^{${j}}`); vals.push(par(t));
    }
    if (c.isZero() && r.bool(0.7)) continue;
    return {
      ...base,
      prompt: `Halla el coeficiente de $x^{${rr}}$ en el desarrollo de $(1 + x)^{${m}}(1 - x)^{${n}}$.`,
      answer: { kind: 'number', value: c, label: `Coeficiente de $x^{${rr}}$`, traps: distinct(c, [{ value: Cq(m, rr).add(Cq(n, rr).mul(q(rr % 2 ? -1 : 1))), message: `Los coeficientes no se suman: cada término $x^{${rr}}$ del producto sale de multiplicar $x^{i}$ del primer factor por $x^{${rr}-i}$ del segundo.` }, { value: Cq(m, rr).mul(Cq(n, rr)), message: 'No basta con multiplicar los dos coeficientes de $x^{' + rr + '}$: hay que sumar todos los productos $x^{i}\\cdot x^{' + rr + '-i}$.' }]) },
      answerTex: c.tex(),
      hints: [`$x^{${rr}}$ sale de multiplicar $x^{i}$ de $(1+x)^{${m}}$ por $x^{${rr}-i}$ de $(1-x)^{${n}}$, para $i = 0, 1, \\dots, ${rr}$.`, 'En $(1 - x)^{n}$, el coeficiente de $x^{j}$ es $\\binom{n}{j}(-1)^{j}$.'],
      steps: [
        { text: 'Coeficientes de cada factor:', math: `(1 + x)^{${m}}:\\ ${binom(m, 'i')}, \\qquad (1 - x)^{${n}}:\\ ${binom(n, 'j')}(-1)^{j}` },
        { text: `Se suman todos los productos con $i + j = ${rr}$:`, math: parts.join(' + ') },
        { text: 'Valores:', math: `${vals.join(' + ')} = ${c.tex()}` },
      ],
    };
  }
}

/** Avanzado: el mayor coeficiente de (1 + a x)^n con a > 0. */
function greatest(r: Rng, base: Base): Exercise {
  for (;;) {
    const a = r.pick([q(2), q(3), q(1, 2), q(2, 3), q(3, 2), q(4)]), n = r.int(6, 20);
    const cs = Array.from({ length: n + 1 }, (_, k) => Cq(n, k).mul(a.pow(k)));
    let best = 0; cs.forEach((c, k) => { if (c.cmp(cs[best]) > 0) best = k; });
    const max = cs[best];
    if (max.cmp(q(500_000_000)) > 0 || best === 0 || best === n) continue;
    const tie = best + 1 <= n && cs[best + 1].eq(max);
    // c_{k+1}/c_k = (n − k)/(k + 1)·a > 1  ⇔  k < (n a − 1)/(a + 1)
    const K = a.mul(q(n)).sub(Q.ONE).div(a.add(Q.ONE));
    const b: Bin = { A: Q.ONE, e1: 0, B: a, e2: 1, n };
    return {
      ...base,
      prompt: `En el desarrollo de $${binTex(b)}$, ¿cuál es el mayor coeficiente?`,
      answer: { kind: 'number', value: max, label: 'Mayor coeficiente', traps: distinct(max, [{ value: cs[Math.floor(n / 2)], message: 'El mayor número combinatorio está en el centro, pero las potencias de $' + a.tex() + '$ desplazan el máximo: compara cada coeficiente con el siguiente.' }, { value: Cq(n, Math.floor(n / 2)), message: 'Ese es el mayor número combinatorio de la fila, sin las potencias del coeficiente.' }, { value: cs[n], message: 'El último coeficiente no es el mayor: los números combinatorios bajan al final.' }]) },
      answerTex: max.tex(),
      hints: ['Llama $c_k = \\binom{n}{k}\\,a^{k}$ y estudia el cociente $\\dfrac{c_{k+1}}{c_k}$.', 'Los coeficientes crecen mientras ese cociente sea mayor que $1$.'],
      steps: [
        { text: 'Coeficiente de $x^{k}$:', math: `c_k = ${binom(n, 'k')}\\,${par(a)}^{k}` },
        { text: 'Cociente entre un coeficiente y el anterior:', math: `\\frac{c_{k+1}}{c_k} = \\frac{${n} - k}{k + 1}\\cdot ${a.tex()}` },
        { text: 'Los coeficientes crecen mientras ese cociente supera $1$:', math: `\\frac{${n} - k}{k + 1}\\cdot ${a.tex()} > 1 \\quad\\Rightarrow\\quad k < ${K.tex()}${K.isInt() ? '' : ` \\approx ${K.toNumber().toFixed(2)}`}` },
        { text: tie ? `Para $k = ${best}$ el cociente vale exactamente $1$: $c_{${best}} = c_{${best + 1}}$ y los dos son el máximo.` : `Así que crecen hasta $c_{${best}}$ y después decrecen: el máximo es $c_{${best}}$.`, math: `c_{${best}} = ${binom(n, best)}\\,${par(a)}^{${best}} = ${C(n, best)}\\cdot ${a.pow(best).tex()} = ${max.tex()}` },
      ],
    };
  }
}
