// Medios aritméticos e incógnitas: interpolar k medios entre dos números, hallar x para que tres
// expresiones estén en progresión aritmética y tres términos con suma y producto dados.
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import type { Rng } from '../../rng';
import type { Exercise, Generator, Step, Trap } from '../../types';
import { meta } from '../../shared';
import { listTex, nth, par, q, terms, minus, distinctTraps } from './shared';

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;

export const arithMeans: Generator = {
  id: 'pa-means', topic: 'sequences', title: 'Medios e incógnitas',
  description: 'Interpolar medios aritméticos, hallar x para que tres expresiones estén en progresión y términos con suma y producto dados.',
  generate(r, d, seed) {
    const base = { ...meta(this, seed, d) };
    if (d === 1) return interpolate(r, base, false);
    if (d === 2) return interpolate(r, base, true);
    return r.bool(0.55) ? unknownX(r, base) : sumProduct(r, base);
  },
};

const MEANS_WORD = (k: number) => (k === 1 ? 'un medio aritmético' : `${k} medios aritméticos`);

/** Interpolar k medios entre a y b: diferencia entera (básico) o fraccionaria/negativa (intermedio). */
function interpolate(r: Rng, base: Base, hard: boolean): Exercise {
  const k = hard ? r.int(2, 5) : r.int(2, 4);
  let dd: Q;
  if (!hard) dd = q(r.int(2, 12) * (r.bool(0.8) ? 1 : -1));
  else {
    const den = k + 1;
    let num = 0; while (num === 0 || num % den === 0) num = r.int(-12, 12);
    dd = q(num, den).mul(q(r.pick([1, 1, 2])));
    if (dd.isInt()) dd = q(num, den);
  }
  const a = q(hard ? r.int(-20, 30) : r.int(-30, 40)), b = nth(a, dd, k + 2);
  const means = terms(a, dd, k + 2).slice(1, -1);
  const steps: Step[] = [
    { text: `Con los ${k} medios, la progresión tiene $${k} + 2 = ${k + 2}$ términos: $a_1 = ${a.tex()}$ y $a_{${k + 2}} = ${b.tex()}$.` },
    { text: `De $a_1$ a $a_{${k + 2}}$ hay $${k + 1}$ saltos de $d$:`, math: `d = \\frac{${b.tex()} ${minus(a)}}{${k + 1}} = ${dd.tex()}` },
    { text: 'Sumamos $d$ sucesivamente a partir de $a_1$:', math: `${listTex([a, ...means, b], false)}` },
  ];
  return {
    ...base,
    prompt: `Interpola ${MEANS_WORD(k)} entre $${a.tex()}$ y $${b.tex()}$, es decir, ${k} números que, colocados entre ambos, formen con ellos una progresión aritmética. Escríbelos en orden.`,
    answer: { kind: 'sequence', values: means, label: 'Medios aritméticos' },
    answerTex: listTex(means, false),
    hints: [`Contando los extremos hay $${k + 2}$ términos, así que entre $${a.tex()}$ y $${b.tex()}$ hay $${k + 1}$ saltos de $d$.`, `$d = \\dfrac{${b.tex()} ${minus(a)}}{${k + 1}}$; suma $d$ a partir de $${a.tex()}$.`],
    steps,
  };
}

/** Tres expresiones lineales en x en progresión aritmética: 2·(central) = (primera) + (tercera). */
function unknownX(r: Rng, base: Base): Exercise {
  for (;;) {
    const lin = () => new Poly([q(r.int(-9, 9)), q(r.nz(-4, 5))]);
    const P = lin(), M = lin(), R = lin();
    const eq = M.scale(q(2)).sub(P.add(R)); // = 0
    if (eq.degree !== 1) continue;
    const x = eq.coef(0).neg().div(eq.coef(1));
    if (x.d > 4n || x.abs().cmp(q(20)) > 0) continue;
    const vals = [P, M, R].map(p => p.eval(x));
    const dd = vals[1].sub(vals[0]);
    if (dd.isZero()) continue;
    const tx = (p: Poly) => p.tex('x');
    const lhs = M.scale(q(2));
    const steps: Step[] = [
      { text: 'Tres números están en progresión aritmética cuando la diferencia se mantiene: el segundo menos el primero es igual al tercero menos el segundo.', math: `(${tx(M)}) - (${tx(P)}) = (${tx(R)}) - (${tx(M)})` },
      { text: 'Equivale a que el término central sea la media de los otros dos:', math: `2\\,(${tx(M)}) = (${tx(P)}) + (${tx(R)}) \\;\\Rightarrow\\; ${tx(lhs)} = ${tx(P.add(R))}` },
      { text: 'Despejamos $x$:', math: `${tx(new Poly([Q.ZERO, eq.coef(1)]))} = ${eq.coef(0).neg().tex()} \\;\\Rightarrow\\; x = ${x.tex()}` },
      { text: 'Comprobación: los tres números y su diferencia.', math: `${vals.map(v => v.tex()).join(',\\ ')} \\qquad (d = ${dd.tex()})` },
    ];
    const traps: Trap<Q>[] = [];
    // Error frecuente: igualar el central a la suma (sin el factor 2).
    const noTwo = M.sub(P.add(R));
    if (noTwo.degree === 1) {
      const wrong = noTwo.coef(0).neg().div(noTwo.coef(1));
      if (!wrong.eq(x)) traps.push({ value: wrong, message: 'El término central es la **media** de los otros dos: $2\\,b = a + c$, no $b = a + c$.' });
    }
    return {
      ...base,
      prompt: `Halla $x$ para que los números $${tx(P)}$, $${tx(M)}$ y $${tx(R)}$ estén, en este orden, en progresión aritmética.`,
      answer: { kind: 'number', value: x, label: '$x$', traps: distinctTraps(x, traps) },
      answerTex: `x = ${x.tex()}`,
      hints: ['En una progresión aritmética, $a_2 - a_1 = a_3 - a_2$.', 'Equivale a $2\\,a_2 = a_1 + a_3$: resuelve esa ecuación de primer grado.'],
      steps,
    };
  }
}

/** Tres términos consecutivos con suma y producto dados (se escriben a − d, a, a + d). */
function sumProduct(r: Rng, base: Base): Exercise {
  let a = 0, d = 0, prod = 0;
  do { a = r.int(2, 15) * (r.bool(0.85) ? 1 : -1); d = r.int(1, 9); prod = (a - d) * a * (a + d); } while (prod === 0 || d === Math.abs(a));
  const S = 3 * a;
  const vals = [a - d, a, a + d].map(v => q(v));
  const steps: Step[] = [
    { text: 'Llamamos $a$ al término central y $d$ a la diferencia: los tres términos son $a - d$, $a$ y $a + d$.' },
    { text: 'Con la suma, $d$ se cancela:', math: `(a - d) + a + (a + d) = 3a = ${S} \\;\\Rightarrow\\; a = ${a}` },
    { text: 'Con el producto:', math: `(${a} - d)\\cdot ${par(q(a))}\\cdot (${a} + d) = ${prod} \\;\\Rightarrow\\; ${a * a} - d^{2} = ${prod / a} \\;\\Rightarrow\\; d^{2} = ${d * d}` },
    { text: `Entonces $d = ${d}$ o $d = -${d}$: los mismos tres números, en orden creciente o decreciente. En orden creciente:`, math: listTex(vals, false) },
  ];
  return {
    ...base,
    prompt: `Tres números en progresión aritmética suman $${S}$ y su producto es $${prod}$. Halla los tres números y escríbelos en orden creciente.`,
    answer: { kind: 'sequence', values: vals, label: 'Los tres números' },
    answerTex: listTex(vals, false),
    hints: ['Escribe los tres números como $a - d$, $a$, $a + d$.', 'La suma da $a$ directamente; sustituye en el producto para hallar $d^{2}$.'],
    steps,
  };
}
