// Desarrollo del binomio: desarrollos completos (con la respuesta desarrollada de verdad), filas del
// triángulo de Pascal, sumas y diferencias que cancelan términos, cálculo exacto de potencias numéricas,
// potencias de a + b√s y trinomios que son el cuadrado de un binomio.
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import type { Rng } from '../../rng';
import type { Exercise, Generator, Step, Trap } from '../../types';
import { meta } from '../../shared';
import { type Bin, binom, binTex, C, coefAt, Cq, distinct, expAt, gcd, mono, par, q, spow, type Surd } from './binom';

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;

export const binomExpand: Generator = {
  id: 'bn-expand', topic: 'binomial', title: 'Desarrollo del binomio',
  description: 'Desarrollos completos de un binomio, filas del triángulo de Pascal, sumas y diferencias de binomios, potencias numéricas exactas y potencias con radicales.',
  generate(r, d, seed) {
    const base = { ...meta(this, seed, d) };
    const k = r.int(0, 2);
    if (d === 1) return r.bool(0.75) ? simple(r, base) : pascalRow(r, base);
    if (d === 2) return k === 0 ? general(r, base) : k === 1 ? plusMinus(r, base) : numeric(r, base);
    return k === 0 ? surdPair(r, base) : k === 1 ? surdSum(r, base) : squareTrick(r, base);
  },
};

/** Desarrollo de un binomio con exponentes no negativos como polinomio en x. */
export function expand(b: Bin): Poly {
  const deg = Math.max(...Array.from({ length: b.n + 1 }, (_, k) => expAt(b, k)));
  const cs = Array.from({ length: deg + 1 }, () => Q.ZERO);
  for (let k = 0; k <= b.n; k++) cs[expAt(b, k)] = cs[expAt(b, k)].add(coefAt(b, k));
  return new Poly(cs);
}

/** Un término del desarrollo con sus factores: «\binom{5}{2}(2x)^{3}(-3)^{2}». */
function factors(b: Bin, k: number): string {
  const f1 = mono(b.A, b.e1), f2 = mono(b.B, b.e2);
  const pw = (f: string, p: number, simple: boolean) => (p === 0 ? '' : p === 1 && simple ? f : `\\left(${f}\\right)^{${p}}`);
  return `${binom(b.n, k)}${pw(f1, b.n - k, !f1.startsWith('-') && !/\d/.test(f1) && b.e1 <= 1)}${pw(f2, k, !f2.startsWith('-') && !/\d/.test(f2) && b.e2 <= 1)}`;
}

/** Pasos comunes de un desarrollo. */
function expandSteps(b: Bin, p: Poly): Step[] {
  const row = Array.from({ length: b.n + 1 }, (_, k) => C(b.n, k).toString()).join(',\\ ');
  const terms = Array.from({ length: b.n + 1 }, (_, k) => k);
  return [
    { text: `Coeficientes binomiales de la fila $${b.n}$ del triángulo de Pascal:`, math: row },
    { text: `Se aplica $(a + b)^{${b.n}} = \\sum_{k=0}^{${b.n}} \\binom{${b.n}}{k}\\, a^{${b.n}-k}\\, b^{k}$ con $a = ${mono(b.A, b.e1)}$ y $b = ${mono(b.B, b.e2)}$:`, math: terms.map(k => factors(b, k)).join(' + ').replace(/\+ -/g, '- ') },
    { text: 'Se calcula cada término:', math: terms.map(k => mono(coefAt(b, k), expAt(b, k))).join(' + ').replace(/\+ -/g, '- ') },
    { text: 'Desarrollo:', math: p.tex('x') },
  ];
}

const polySpec = (target: Poly, traps: Trap<Poly>[], label?: string) => ({ kind: 'poly' as const, variable: 'x', target, label: label ?? 'Desarrollo', expanded: true, traps: traps.filter((t, i) => !t.value.equals(target) && traps.findIndex(u => u.value.equals(t.value)) === i) });

/** Trampas habituales al desarrollar (a + b)^n. */
function expandTraps(b: Bin, p: Poly): Trap<Poly>[] {
  const dream = new Poly(Array.from({ length: Math.max(b.e1, b.e2) * b.n + 1 }, (_, e) => (e === b.e1 * b.n ? b.A.pow(b.n) : Q.ZERO).add(e === b.e2 * b.n ? b.B.pow(b.n) : Q.ZERO)));
  const noC = new Poly(p.c.map((_, e) => { let s = Q.ZERO; for (let k = 0; k <= b.n; k++) if (expAt(b, k) === e) s = s.add(b.A.pow(b.n - k).mul(b.B.pow(k))); return s; }));
  const traps: Trap<Poly>[] = [
    { value: dream, message: 'Una potencia de una suma no es la suma de las potencias: faltan todos los términos intermedios.' },
    { value: noC, message: 'Faltan los números combinatorios (la fila del triángulo de Pascal) como factores de cada término.' },
  ];
  if (b.B.sign() < 0) traps.push({ value: expand({ ...b, B: b.B.neg() }), message: 'Revisa los signos: los términos con una potencia impar del término negativo son negativos.' });
  return traps;
}

/** Básico: (x + a)^n o (a x + b)^3 desarrollado. */
function simple(r: Rng, base: Base): Exercise {
  for (;;) {
    const n = r.pick([3, 3, 3, 4, 4, 5, 6]), A = q(r.int(1, n === 3 ? 5 : n === 4 ? 3 : n === 5 ? 2 : 1)), B = q(n === 3 ? r.nz(-9, 9) : r.nz(-6, 6));
    if (gcd(A.n, B.abs().n) > 1n) continue;
    const e = n <= 4 && A.isOne() && r.bool(0.3) ? 2 : 1; // también (x^2 - 3)^3
    // también con el número delante: (3 - x)^4
    const b: Bin = r.bool(0.7) ? { A, e1: e, B, e2: 0, n } : { A: B.abs(), e1: 0, B: B.sign() < 0 ? A.neg() : A, e2: e, n }, p = expand(b);
    if (p.c.some(c => c.abs().cmp(q(100_000)) > 0)) continue;
    return {
      ...base,
      prompt: `Desarrolla $${binTex(b)}$.`,
      answer: polySpec(p, expandTraps(b, p)),
      answerTex: p.tex('x'),
      hints: [`Los coeficientes binomiales son la fila $${n}$ del triángulo de Pascal: $${Array.from({ length: n + 1 }, (_, k) => C(n, k)).join(',\\ ')}$.`, 'El exponente del primer término baja de uno en uno y el del segundo sube.'],
      steps: expandSteps(b, p),
    };
  }
}

/** Básico: coeficientes de (x + a)^n en orden (fila de Pascal con potencias). */
function pascalRow(r: Rng, base: Base): Exercise {
  const n = r.int(4, 10), a = r.pick([1, -1, 2, -2, 3, -3, 1, -1, 4, -4]);
  const b: Bin = { A: Q.ONE, e1: 1, B: q(a), e2: 0, n };
  const vals = Array.from({ length: n + 1 }, (_, k) => coefAt(b, k));
  return {
    ...base,
    prompt: `Escribe, en orden, los coeficientes del desarrollo de $${binTex(b)}$ según las potencias decrecientes de $x$, desde $x^{${n}}$ hasta el término independiente.`,
    answer: { kind: 'sequence', values: vals, label: 'Coeficientes' },
    answerTex: vals.map(v => v.tex()).join(',\\ '),
    hints: ['Construye el triángulo de Pascal hasta la fila ' + n + ': cada número es la suma de los dos que tiene encima.', Math.abs(a) === 1 ? (a < 0 ? 'Con $-1$, los signos alternan.' : 'Con $1$, los coeficientes son exactamente la fila del triángulo.') : `Multiplica cada número de la fila por la potencia de $${a}$ que le corresponde: $${a}^{0}, ${a}^{1}, ${a}^{2}, \\dots$`],
    steps: [
      { text: 'Triángulo de Pascal (cada número es la suma de los dos de encima):', math: `\\begin{array}{c} ${Array.from({ length: n + 1 }, (_, m) => Array.from({ length: m + 1 }, (_, k) => C(m, k)).join('\\quad ')).join(' \\\\ ')} \\end{array}` },
      { text: `El término de $x^{${n}-k}$ es $\\binom{${n}}{k}\\,${par(q(a))}^{k}\\,x^{${n}-k}$:`, math: vals.map((v, k) => `${C(n, k)}\\cdot ${par(q(a))}^{${k}} = ${v.tex()}`).join(',\\quad ') },
    ],
  };
}

/** Intermedio: (A x^e + B)^n con coeficientes no triviales. */
function general(r: Rng, base: Base): Exercise {
  for (;;) {
    const e = r.pick([1, 1, 2]), n = e === 2 ? r.int(3, 5) : r.int(4, 6);
    const A = e === 2 ? q(r.pick([1, 2, 1])) : r.pick([q(2), q(3), q(1, 2), q(2)]);
    const B = r.bool(0.25) ? q(r.pick([1, -1]), 2) : q(r.nz(-3, 3));
    if (A.isInt() && B.isInt() && gcd(A.n, B.abs().n) > 1n) continue;
    const b: Bin = { A, e1: e, B, e2: 0, n }, p = expand(b);
    if (p.c.some(c => c.abs().cmp(q(100_000)) > 0)) continue;
    return {
      ...base,
      prompt: `Desarrolla $${binTex(b)}$.`,
      answer: polySpec(p, expandTraps(b, p)),
      answerTex: p.tex('x'),
      hints: [`Escribe los $${n + 1}$ términos $\\binom{${n}}{k}\\,(${mono(A, e)})^{${n}-k}\\,(${B.tex()})^{k}$.`, `Recuerda elevar también el coeficiente: $(${mono(A, e)})^{m} = ${par(A)}^{m}\\,x^{${e === 1 ? 'm' : `${e}m`}}$.`],
      steps: expandSteps(b, p),
    };
  }
}

/** Intermedio: (x + a)^n ± (x − a)^n: los términos se cancelan o se duplican. */
function plusMinus(r: Rng, base: Base): Exercise {
  const n = r.int(3, 8), a = q(r.int(1, 5)), plus = r.bool(0.5), A = q(n <= 5 && a.n % 2n === 1n && r.bool(0.4) ? 2 : 1);
  const P1 = expand({ A, e1: 1, B: a, e2: 0, n }), P2 = expand({ A, e1: 1, B: a.neg(), e2: 0, n });
  const X = A.isOne() ? 'x' : `${A.tex()}x`;
  const p = plus ? P1.add(P2) : P1.add(P2.scale(q(-1)));
  const op = plus ? '+' : '-';
  const kept = plus ? 'pares' : 'impares';
  const half = new Poly(p.c.map(c => c.div(q(2))));
  return {
    ...base,
    prompt: `Desarrolla y simplifica $(${X} + ${a.tex()})^{${n}} ${op} (${X} - ${a.tex()})^{${n}}$.`,
    answer: polySpec(p, [{ value: half, message: 'Los términos que no se cancelan aparecen en los dos desarrollos: hay que **duplicarlos**.' }, { value: plus ? P1.add(P2.scale(q(-1))) : P1.add(P2), message: plus ? 'Se conservan los términos con potencia **par** de $' + a.tex() + '$, en los que los dos desarrollos coinciden.' : 'Se conservan los términos con potencia **impar** de $' + a.tex() + '$, que cambian de signo en el segundo desarrollo.' }]),
    answerTex: p.tex('x'),
    hints: [`En $(${X} - ${a.tex()})^{${n}}$ los términos con potencia impar de $${a.tex()}$ cambian de signo.`, `Al ${plus ? 'sumar' : 'restar'}, esos términos se ${plus ? 'cancelan' : 'duplican'} y los otros se ${plus ? 'duplican' : 'cancelan'}.`],
    steps: [
      { text: 'Los dos desarrollos tienen los mismos términos salvo el signo de los que llevan una potencia impar del segundo término:', math: `(${X} \\pm ${a.tex()})^{${n}} = \\sum_{k=0}^{${n}} \\binom{${n}}{k}\\,${A.isOne() ? 'x' : `(${X})`}^{${n}-k}\\,(\\pm ${a.tex()})^{k}` },
      { text: `Al ${plus ? 'sumar' : 'restar'} solo quedan, duplicados, los de $k$ ${kept}:`, math: `2\\left(${Array.from({ length: n + 1 }, (_, k) => k).filter(k => k % 2 === (plus ? 0 : 1)).map(k => `${binom(n, k)}\\,${a.tex()}^{${k}}${n - k === 0 ? '' : A.isOne() ? (n - k === 1 ? 'x' : `x^{${n - k}}`) : `(${X})^{${n - k}}`}`).join(' + ')}\\right)` },
      { text: 'Resultado:', math: p.tex('x') },
    ],
  };
}

/** Intermedio: potencia numérica exacta con el binomio (99⁴ = (100 − 1)⁴, 1.02⁵ = (1 + 0.02)⁵). */
function numeric(r: Rng, base: Base): Exercise {
  const form = r.int(0, 1);
  const n = r.int(3, 6);
  let a: Q, bb: Q, shown: string, aT: string, bT: string;
  if (form === 0) {
    const big = r.pick([10, 100, 1000, 100]), d = r.int(1, 4) * (r.bool(0.5) ? 1 : -1);
    a = q(big); bb = q(d); shown = String(big + d); aT = String(big); bT = String(d);
  } else {
    const d = r.pick([1, 2, 3, 1, 2, 5]) * (r.bool(0.6) ? 1 : -1), scale = r.pick([100, 10, 100]);
    a = Q.ONE; bb = q(d, scale); const v = q(scale + d, scale);
    shown = (Number(v.n) / Number(v.d)).toString(); aT = '1'; bT = (d / scale).toString();
  }
  const terms = Array.from({ length: n + 1 }, (_, k) => Cq(n, k).mul(a.pow(n - k)).mul(bb.pow(k)));
  const v = terms.reduce((s, t) => s.add(t), Q.ZERO);
  const dec = (x: Q) => { // decimal exacto (los denominadores son potencias de 10)
    if (x.isInt()) return x.toString();
    let d = 0; while ((x.n * 10n ** BigInt(d)) % x.d !== 0n) d++; // menor d con x·10^d entero
    const s = (x.abs().n * (10n ** BigInt(d)) / x.d).toString().padStart(d + 1, '0');
    return `${x.sign() < 0 ? '-' : ''}${s.slice(0, -d)}.${s.slice(-d)}`;
  };
  const sumTex = terms.map(t => dec(t)).join(' + ').replace(/\+ -/g, '- ');
  return {
    ...base,
    prompt: `Calcula el valor exacto de $${shown}^{${n}}$ escribiendo la base como $${aT} ${bb.sign() < 0 ? '-' : '+'} ${bT.replace('-', '')}$ y usando el teorema del binomio.`,
    answer: { kind: 'number', value: v, traps: distinct(v, [{ value: a.pow(n).add(bb.pow(n)), message: 'Una potencia de una suma no es la suma de las potencias: faltan los términos intermedios.' }, { value: terms.slice(0, 3).reduce((s, t) => s.add(t), Q.ZERO), message: 'Ese es el valor aproximado con los tres primeros términos; se pide el valor exacto, con todos.' }]) },
    answerTex: dec(v),
    hints: [`$(${aT} ${bb.sign() < 0 ? '-' : '+'} ${bT.replace('-', '')})^{${n}} = \\sum_{k=0}^{${n}} \\binom{${n}}{k}\\,${aT}^{${n}-k}\\,(${bT})^{k}$`, 'Calcula cada término por separado (son potencias de 10 y de un número pequeño) y súmalos.'],
    steps: [
      { text: 'Se aplica el teorema del binomio:', math: `${shown}^{${n}} = (${aT} ${bb.sign() < 0 ? '-' : '+'} ${bT.replace('-', '')})^{${n}} = ${Array.from({ length: n + 1 }, (_, k) => `${binom(n, k)}\\,${aT}^{${n - k}}\\,${par(bb).replace(bb.tex(), bT)}^{${k}}`).join(' + ')}` },
      { text: 'Cada término es fácil de calcular:', math: sumTex },
      { text: 'Suma:', math: `${shown}^{${n}} = ${dec(v)}` },
    ],
  };
}

const surdTex = (x: Surd, s: number) => {
  const b = x.b.isZero() ? '' : `${x.b.abs().isOne() ? '' : x.b.abs().tex()}\\sqrt{${s}}`;
  if (x.a.isZero()) return x.b.sign() < 0 ? `-${b}` : b || '0';
  return b ? `${x.a.tex()} ${x.b.sign() < 0 ? '-' : '+'} ${b}` : x.a.tex();
};

/** Avanzado: (p + q√s)^n = A + B√s → A y B. */
function surdPair(r: Rng, base: Base): Exercise {
  for (;;) {
    const s = r.pick([2, 3, 5, 2]), p = q(r.nz(-3, 3)), qq = q(r.pick([1, 1, 2, -1])), n = r.int(3, 6);
    const v = spow({ a: p, b: qq }, n, s);
    if (v.a.abs().cmp(q(100_000)) > 0 || v.b.isZero() || v.a.isZero()) continue;
    const rows = Array.from({ length: n + 1 }, (_, k) => k);
    const val = (k: number) => Cq(n, k).mul(p.pow(n - k)).mul(qq.pow(k)).mul(q(s).pow(Math.floor(k / 2)));
    return {
      ...base,
      prompt: `Escribe $\\left(${surdTex({ a: p, b: qq }, s)}\\right)^{${n}}$ en la forma $A + B\\sqrt{${s}}$ con $A$ y $B$ enteros. Responde $A$ y $B$, en este orden.`,
      answer: { kind: 'sequence', values: [v.a, v.b], label: '$A,\\ B$' },
      answerTex: `${v.a.tex()},\\ ${v.b.tex()}`,
      hints: [`Desarrolla con el binomio: $(\\sqrt{${s}})^{k}$ es entero cuando $k$ es par y lleva un $\\sqrt{${s}}$ cuando $k$ es impar.`, 'Agrupa por un lado los términos de $k$ par (forman $A$) y por otro los de $k$ impar (forman $B$).'],
      steps: [
        { text: 'Teorema del binomio:', math: `\\left(${surdTex({ a: p, b: qq }, s)}\\right)^{${n}} = \\sum_{k=0}^{${n}} \\binom{${n}}{k}\\,${par(p)}^{${n}-k}\\,\\left(${qq.isOne() ? '' : qq.eq(q(-1)) ? '-' : qq.tex()}\\sqrt{${s}}\\right)^{k}` },
        { text: `Las potencias de $\\sqrt{${s}}$ alternan: $(\\sqrt{${s}})^{2} = ${s}$, $(\\sqrt{${s}})^{3} = ${s}\\sqrt{${s}}$, …`, math: rows.map(k => `${val(k).tex()}${k % 2 ? `\\sqrt{${s}}` : ''}`).join(' + ').replace(/\+ -/g, '- ') },
        { text: 'Términos sin raíz ($k$ par) y con raíz ($k$ impar):', math: `A = ${rows.filter(k => k % 2 === 0).map(k => par(val(k))).join(' + ')} = ${v.a.tex()}, \\qquad B = ${rows.filter(k => k % 2).map(k => par(val(k))).join(' + ')} = ${v.b.tex()}` },
      ],
    };
  }
}

/** Avanzado: (p + q√s)^n + (p − q√s)^n es un entero (los términos con raíz se cancelan). */
function surdSum(r: Rng, base: Base): Exercise {
  for (;;) {
    const s = r.pick([2, 3, 5, 6, 7]), p = q(r.int(1, 5)), qq = q(r.pick([1, 1, 2])), n = r.int(3, 7);
    const v = spow({ a: p, b: qq }, n, s), ans = v.a.mul(q(2));
    if (ans.abs().cmp(q(1_000_000)) > 0) continue;
    const even = Array.from({ length: n + 1 }, (_, k) => k).filter(k => k % 2 === 0);
    const val = (k: number) => Cq(n, k).mul(p.pow(n - k)).mul(qq.pow(k)).mul(q(s).pow(k / 2));
    const x = surdTex({ a: p, b: qq }, s), y = surdTex({ a: p, b: qq.neg() }, s);
    return {
      ...base,
      prompt: `Calcula el valor exacto de $\\left(${x}\\right)^{${n}} + \\left(${y}\\right)^{${n}}$.`,
      answer: { kind: 'number', value: ans, traps: distinct(ans, [{ value: v.a, message: 'Los términos sin raíz aparecen en los **dos** desarrollos: hay que duplicarlos.' }, { value: q(2).mul(p.pow(n).add(qq.pow(n).mul(q(s).pow(Math.floor(n / 2))))), message: 'Faltan los términos intermedios del desarrollo.' }]) },
      answerTex: ans.tex(),
      hints: ['Desarrolla los dos binomios: solo cambia el signo de los términos con una potencia impar de la raíz.', 'Al sumar, los términos con raíz se cancelan y los demás se duplican.'],
      steps: [
        { text: 'Los dos desarrollos solo se diferencian en el signo de los términos con potencia impar de la raíz, que se cancelan al sumar; los de potencia par se duplican:', math: `\\left(${x}\\right)^{${n}} + \\left(${y}\\right)^{${n}} = 2\\sum_{k \\text{ par}} \\binom{${n}}{k}\\,${par(p)}^{${n}-k}\\,\\left(${qq.isOne() ? '' : qq.tex()}\\sqrt{${s}}\\right)^{k}` },
        { text: `Términos de $k$ par (con $(\\sqrt{${s}})^{2} = ${s}$):`, math: even.map(k => `${binom(n, k)}\\,${par(p)}^{${n - k}}\\,${qq.isOne() ? '' : `${qq.tex()}^{${k}}\\cdot `}${s}^{${k / 2}} = ${val(k).tex()}`).join(',\\quad ') },
        { text: 'Se suman y se duplican:', math: `2\\,(${even.map(k => val(k).tex()).join(' + ')}) = 2\\cdot ${v.a.tex()} = ${ans.tex()}` },
      ],
    };
  }
}

/** Avanzado: trinomios que son un cuadrado (x² ± 2a x + a²)^m = (x ± a)^(2m), o (1 + x)^n(1 − x)^n. */
function squareTrick(r: Rng, base: Base): Exercise {
  if (r.bool(0.5)) {
    const m = r.pick([2, 3, 2]), a = q(r.nz(-4, 4)), A = q(m === 2 && a.n % 2n !== 0n && r.bool(0.4) ? r.pick([2, 3]) : 1);
    const b: Bin = { A, e1: 1, B: a, e2: 0, n: 2 * m }, p = expand(b);
    if (p.c.some(c => c.abs().cmp(q(100_000)) > 0)) return squareTrick(r, base);
    const X = A.isOne() ? 'x' : `${A.tex()}x`;
    const tri = `${A.isOne() ? '' : A.mul(A).tex()}x^{2} ${a.sign() < 0 ? '-' : '+'} ${a.abs().mul(A).mul(q(2)).tex()}x + ${a.mul(a).tex()}`;
    return {
      ...base,
      prompt: `Desarrolla $\\left(${tri}\\right)^{${m}}$.`,
      answer: polySpec(p, [{ value: expand({ ...b, B: a.neg() }), message: `Revisa el signo: el trinomio es $(${X} ${a.sign() < 0 ? '-' : '+'} ${a.abs().tex()})^{2}$.` }]),
      answerTex: p.tex('x'),
      hints: ['El trinomio es un cuadrado perfecto.', `$${tri} = (${X} ${a.sign() < 0 ? '-' : '+'} ${a.abs().tex()})^{2}$, así que la potencia es $(${X} ${a.sign() < 0 ? '-' : '+'} ${a.abs().tex()})^{${2 * m}}$.`],
      steps: [
        { text: 'El trinomio es el cuadrado de un binomio, lo que convierte el problema en un solo binomio:', math: `\\left(${tri}\\right)^{${m}} = \\left((${X} ${a.sign() < 0 ? '-' : '+'} ${a.abs().tex()})^{2}\\right)^{${m}} = (${X} ${a.sign() < 0 ? '-' : '+'} ${a.abs().tex()})^{${2 * m}}` },
        ...expandSteps(b, p),
      ],
    };
  }
  const n = r.int(3, 6), sign = r.bool(0.5), c = r.pick([1, 1, 2, 3]), cc = c * c;
  // (c + x)^n (c − x)^n = (c² − x²)^n ; (x + c)^n (x − c)^n = (x² − c²)^n
  const b: Bin = sign ? { A: q(cc), e1: 0, B: q(-1), e2: 2, n } : { A: Q.ONE, e1: 2, B: q(-cc), e2: 0, n };
  const p = expand(b);
  if (p.c.some(x => x.abs().cmp(q(100_000)) > 0)) return squareTrick(r, base);
  const lhs = sign ? `(${c} + x)^{${n}}(${c} - x)^{${n}}` : `(x + ${c})^{${n}}(x - ${c})^{${n}}`;
  const sq = sign ? `${cc} - x^{2}` : `x^{2} - ${cc}`;
  return {
    ...base,
    prompt: `Desarrolla $${lhs}$.`,
    answer: polySpec(p, [{ value: expand({ ...b, B: q(1) }), message: `Revisa el signo: $${sign ? `(${c} + x)(${c} - x)` : `(x + ${c})(x - ${c})`} = ${sq}$.` }]),
    answerTex: p.tex('x'),
    hints: ['Antes de desarrollar, junta los dos factores: $a^{n}b^{n} = (ab)^{n}$.', `$${sign ? `(${c} + x)(${c} - x)` : `(x + ${c})(x - ${c})`} = ${sq}$`],
    steps: [
      { text: 'Se agrupan los factores (misma potencia) y se usa la suma por diferencia:', math: `${lhs} = \\left(${sign ? `(${c} + x)(${c} - x)` : `(x + ${c})(x - ${c})`}\\right)^{${n}} = \\left(${sq}\\right)^{${n}}` },
      ...expandSteps(b, p),
    ],
  };
}
