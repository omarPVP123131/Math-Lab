// Suma de términos de una progresión aritmética: S_n, sumas escritas con puntos suspensivos,
// múltiplos en un intervalo, número de términos para una suma dada y la fórmula de S_n.
import { Poly } from '../../../core/numbers/poly';
import { Q } from '../../../core/numbers/rational';
import type { Rng } from '../../rng';
import type { Exercise, Generator, Step, Trap } from '../../types';
import { meta } from '../../shared';
import { diff, diffMath, listTex, nth, nthMath, par, plus, q, sumN, sumPoly, terms, minus, distinctTraps } from './shared';

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;

export const arithSum: Generator = {
  id: 'pa-sum', topic: 'sequences', title: 'Suma de términos',
  description: 'Suma de los n primeros términos, sumas con puntos suspensivos, múltiplos en un intervalo y número de términos.',
  generate(r, d, seed) {
    const base = { ...meta(this, seed, d) };
    if (d === 1) return firstN(r, base);
    if (d === 2) return r.bool(0.55) ? written(r, base) : multiples(r, base);
    return r.bool(0.5) ? howMany(r, base) : formula(r, base);
  },
};

/** Polinomio como sumando: «+ 4n - 1» o «- 4n + 7». */
const polyPlus = (p: Poly) => { const t = p.tex(); return t.startsWith('-') ? `- ${t.slice(1)}` : `+ ${t}`; };

const SUM = 'S_n = \\frac{n\\,(a_1 + a_n)}{2}';
const sumMath = (n: number, a1: Q, an: Q) => `S_{${n}} = \\frac{${n}\\,(${a1.tex()} ${plus(an)})}{2} = \\frac{${n}\\cdot ${par(a1.add(an))}}{2} = ${q(n).mul(a1.add(an)).div(q(2)).tex()}`;
const halfTrap = (n: number, a1: Q, an: Q): Trap<Q> => ({ value: q(n).mul(a1.add(an)), message: 'Falta dividir entre 2: cada pareja $a_1 + a_n$ se cuenta una sola vez.' });

/** Básico: suma de los n primeros términos. */
function firstN(r: Rng, base: Base): Exercise {
  const a1 = q(r.int(-10, 25)), dd = diff(r, 8), n = r.int(10, 40);
  const xs = terms(a1, dd, 4), an = nth(a1, dd, n), s = sumN(a1, dd, n);
  const wrongAn = a1.add(dd.mul(q(n)));
  const traps: Trap<Q>[] = [
    halfTrap(n, a1, an),
    { value: q(n).mul(a1.add(wrongAn)).div(q(2)), message: 'Revisa $a_n$: entre $a_1$ y $a_n$ hay $n - 1$ saltos de $d$.' },
  ].filter(t => !t.value.eq(s));
  return {
    ...base,
    prompt: `Calcula la suma de los $${n}$ primeros términos de la progresión aritmética $${listTex(xs)}$`,
    answer: { kind: 'number', value: s, label: `$S_{${n}}$`, traps: distinctTraps(s, traps) },
    answerTex: `S_{${n}} = ${s.tex()}`,
    hints: [`Necesitas el último término sumado, $a_{${n}}$.`, `Usa $${SUM}$.`],
    steps: [
      { text: 'Diferencia:', math: diffMath(xs[0], xs[1], dd) },
      { text: 'Último término sumado:', math: nthMath(a1, dd, n) },
      { text: 'El primero y el último suman lo mismo que el segundo y el penúltimo, y así sucesivamente: la suma es el número de términos por la media de los extremos.', math: sumMath(n, a1, an) },
    ],
  };
}

/** Intermedio: suma escrita «7 + 11 + 15 + ⋯ + 203». */
function written(r: Rng, base: Base): Exercise {
  const a1 = q(r.int(-12, 30)), dd = diff(r, 9), n = r.int(12, 45);
  const xs = terms(a1, dd, 3), an = nth(a1, dd, n), s = sumN(a1, dd, n);
  const shown = `${xs.map(x => x.tex()).join(' + ').replace(/\+ -/g, '- ')} + \\cdots ${plus(an)}`;
  const traps: Trap<Q>[] = [
    { value: q(n - 1).mul(a1.add(an)).div(q(2)), message: `Revisa cuántos términos hay: $\\dfrac{a_n - a_1}{d}$ cuenta los saltos y el número de términos es uno más.` },
    halfTrap(n, a1, an),
  ].filter(t => !t.value.eq(s));
  return {
    ...base,
    prompt: 'Calcula la suma (los sumandos están en progresión aritmética):',
    display: shown,
    answer: { kind: 'number', value: s, label: 'Suma', traps: distinctTraps(s, traps) },
    answerTex: s.tex(),
    hints: ['Primero cuenta los términos: plantea $a_1 + (n - 1)\\,d = ' + an.tex() + '$.', `Después usa $${SUM}$.`],
    steps: [
      { text: 'Diferencia:', math: diffMath(xs[0], xs[1], dd) },
      { text: `Número de términos: el último, $${an.tex()}$, es $a_n$ para`, math: `n - 1 = \\frac{${an.tex()} ${minus(a1)}}{${dd.tex()}} = ${n - 1} \\;\\Rightarrow\\; n = ${n}` },
      { text: 'Suma:', math: sumMath(n, a1, an) },
    ],
  };
}

/** Intermedio: suma de los múltiplos de k comprendidos entre A y B. */
function multiples(r: Rng, base: Base): Exercise {
  const k = r.pick([3, 4, 6, 7, 8, 9, 11, 12, 13]);
  let A = 0, B = 0, first = 0, last = 0;
  do {
    A = r.int(10, 150); B = A + r.int(150, 600);
    first = Math.ceil(A / k) * k; last = Math.floor(B / k) * k;
  } while (first === A || last === B); // extremos que no son múltiplos: sin dudas sobre «entre»
  const n = (last - first) / k + 1;
  const a1 = q(first), an = q(last), s = sumN(a1, q(k), n);
  const traps: Trap<Q>[] = [
    { value: q(n - 1).mul(a1.add(an)).div(q(2)), message: 'Revisa cuántos múltiplos hay: se cuentan los saltos de $' + k + '$ y uno más.' },
    halfTrap(n, a1, an),
  ].filter(t => !t.value.eq(s));
  return {
    ...base,
    prompt: `Calcula la suma de todos los múltiplos de $${k}$ comprendidos entre $${A}$ y $${B}$.`,
    answer: { kind: 'number', value: s, label: 'Suma', traps: distinctTraps(s, traps) },
    answerTex: s.tex(),
    hints: [`Los múltiplos de $${k}$ forman una progresión aritmética de diferencia $${k}$: busca el primero y el último.`, 'Cuenta los términos y usa $S_n = \\frac{n\\,(a_1 + a_n)}{2}$.'],
    steps: [
      { text: `El primer múltiplo de $${k}$ mayor que $${A}$ y el último menor que $${B}$:`, math: `a_1 = ${first} = ${k}\\cdot ${first / k},\\quad a_n = ${last} = ${k}\\cdot ${last / k}` },
      { text: `Forman una progresión aritmética de diferencia $d = ${k}$; el número de términos es`, math: `n = \\frac{${last} - ${first}}{${k}} + 1 = ${n}` },
      { text: 'Suma:', math: sumMath(n, a1, an) },
    ],
  };
}

/** Avanzado: cuántos términos hay que sumar para obtener una suma dada (ecuación de segundo grado). */
function howMany(r: Rng, base: Base): Exercise {
  // a_1 > 0 y d > 0: la otra raíz es negativa (véase la solución).
  const a1 = q(r.int(1, 15)), dd = q(r.int(1, 6)), n = r.int(6, 30);
  const xs = terms(a1, dd, 4), s = sumN(a1, dd, n);
  // S = n/2 (2a_1 + (n-1)d)  ⇒  d n² + (2a_1 - d) n - 2S = 0
  const A = dd, B = a1.mul(q(2)).sub(dd), C = s.mul(q(2)).neg();
  const disc = B.mul(B).sub(A.mul(C).mul(q(4)));
  const root = A.mul(q(2 * n)).add(B); // √Δ = 2dn + (2a_1 − d)
  const other = B.neg().sub(root).div(A.mul(q(2)));
  const eq = new Poly([C, B, A]).tex('n');
  const steps: Step[] = [
    { text: 'Diferencia:', math: diffMath(xs[0], xs[1], dd) },
    { text: 'Escribimos la suma con $a_n = a_1 + (n - 1)\\,d$:', math: `S_n = \\frac{n\\,(2a_1 + (n - 1)\\,d)}{2} = \\frac{n\\,(${a1.mul(q(2)).tex()} + (n - 1)\\cdot ${par(dd)})}{2} = ${s.tex()}` },
    { text: 'Multiplicamos por 2 y ordenamos: queda una ecuación de segundo grado en $n$.', math: `${eq} = 0` },
    { text: 'Discriminante (es un cuadrado perfecto):', math: `\\Delta = ${par(B)}^{2} - 4\\cdot ${par(A)}\\cdot ${par(C)} = ${disc.tex()} = ${root.tex()}^{2}` },
    { text: 'Soluciones:', math: `n = \\frac{${B.neg().tex()} + ${root.tex()}}{${A.mul(q(2)).tex()}} = ${n},\\quad n = \\frac{${B.neg().tex()} - ${root.tex()}}{${A.mul(q(2)).tex()}} = ${other.tex()}` },
    { text: `El número de términos es un entero positivo: se descarta $${other.tex()}$ y quedan $${n}$ términos.`, math: `S_{${n}} = \\frac{${n}\\,(${a1.tex()} + ${nth(a1, dd, n).tex()})}{2} = ${s.tex()}` },
  ];
  return {
    ...base,
    prompt: `¿Cuántos términos de la progresión aritmética $${listTex(xs)}$ hay que sumar, empezando por el primero, para obtener $${s.tex()}$?`,
    answer: { kind: 'number', value: q(n), label: 'Número de términos $n$' },
    answerTex: `n = ${n}`,
    hints: ['Escribe $S_n$ en función de $n$ con $S_n = \\frac{n\\,(2a_1 + (n - 1)\\,d)}{2}$.', `Iguala a $${s.tex()}$: obtendrás una ecuación de segundo grado en $n$. Solo vale la solución entera positiva.`],
    steps,
  };
}

/** Avanzado: fórmula de S_n en función de n (polinomio de grado 2, a veces con fracciones). */
function formula(r: Rng, base: Base): Exercise {
  const a1 = q(r.int(-8, 15)), dd = diff(r, 7);
  const xs = terms(a1, dd, 4), target = sumPoly(a1, dd);
  const steps: Step[] = [
    { text: 'Diferencia y término general:', math: `${diffMath(xs[0], xs[1], dd)},\\quad a_n = ${a1.tex()} + (n - 1)\\cdot ${par(dd)} = ${new Poly([a1.sub(dd), dd]).tex()}` },
    { text: 'Sustituimos en $S_n = \\frac{n\\,(a_1 + a_n)}{2}$:', math: `S_n = \\frac{n\\,(${a1.tex()} ${polyPlus(new Poly([a1.sub(dd), dd]))})}{2} = \\frac{n\\,(${new Poly([a1.add(a1).sub(dd), dd]).tex()})}{2} = ${target.tex()}` },
    { text: 'Comprobación con los primeros términos:', math: `S_1 = ${target.eval(q(1)).tex()} = a_1,\\quad S_2 = ${target.eval(q(2)).tex()} = ${xs[0].tex()} ${plus(xs[1])}` },
  ];
  const traps: Trap<Poly>[] = [
    { value: target.scale(q(2)), message: 'Falta dividir entre 2.' },
    { value: new Poly([a1.sub(dd), dd]), message: 'Eso es el término general $a_n$; se pide la suma $S_n$ de los $n$ primeros términos.' },
  ].filter(t => !t.value.equals(target));
  return {
    ...base,
    prompt: `Halla una expresión, en función de $n$, de la suma $S_n$ de los $n$ primeros términos de la progresión aritmética $${listTex(xs)}$`,
    answer: { kind: 'poly', variable: 'n', target, label: '$S_n$', seq: 'S', traps: distinctTraps(target, traps) },
    answerTex: `S_n = ${target.tex()}`,
    hints: ['Halla primero el término general $a_n$.', 'Sustituye en $S_n = \\frac{n\\,(a_1 + a_n)}{2}$ y desarrolla: el resultado es de grado 2 en $n$.'],
    steps,
  };
}

