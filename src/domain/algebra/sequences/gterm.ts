// Término general de una progresión geométrica: un término concreto, la fórmula aₙ = a₁·rⁿ⁻¹,
// términos a partir de otros dos no consecutivos, x para que tres expresiones estén en progresión
// y el primer término que supera una cota (con logaritmos).
import { Q } from '../../../core/numbers/rational';
import { ExpSum } from '../../../core/numbers/expsum';
import type { Rng } from '../../rng';
import type { Exercise, Generator, Step, Trap } from '../../types';
import { meta } from '../../shared';
import { distinctTraps, listTex, par, q } from './shared';
import { approx, gnth, gterms, niceStart, powTex, R, ratioMath, rootMath, signWord, sqrtQ, termTex } from './geo';

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;

export const geoTerm: Generator = {
  id: 'pg-term', topic: 'sequences', title: 'Término general (geométrica)',
  description: 'Términos y la fórmula a_n = a_1·r^(n−1) de una progresión geométrica, términos a partir de otros dos, incógnitas y cotas con logaritmos.',
  generate(r, d, seed) {
    const base = { ...meta(this, seed, d) };
    if (d === 1) return r.bool(0.6) ? nthTerm(r, base) : position(r, base);
    if (d === 2) return r.bool(0.5) ? formula(r, base) : fromTwo(r, base);
    return r.bool(0.5) ? unknownX(r, base) : firstAbove(r, base);
  },
};

const JUMPS = 'entre $a_1$ y $a_n$ hay $n - 1$ multiplicaciones por $r$, no $n$';
const NOT_ARITH = 'En una progresión geométrica cada término se **multiplica** por $r$; sumar $(n - 1)$ veces es propio de la aritmética.';

/** Básico: aₙ a partir de los primeros términos, con razón entera (también negativa). */
function nthTerm(r: Rng, base: Base): Exercise {
  const ratio = q(r.pick([2, 3, -2, -3, 2, 4, -4, 5]));
  const a1 = q(r.nz(-7, 9)), n = ratio.abs().cmp(q(3)) > 0 ? r.int(5, 7) : r.int(6, 10);
  const xs = gterms(a1, ratio, 4), an = gnth(a1, ratio, n);
  const traps: Trap<Q>[] = [
    { value: gnth(a1, ratio, n + 1), message: `Parece que usaste $a_1\\cdot r^{n}$: ${JUMPS}.` },
    { value: a1.add(ratio.mul(q(n - 1))), message: NOT_ARITH },
    { value: a1.mul(ratio).pow(n - 1), message: 'Solo se eleva la razón: $a_1\\cdot r^{n-1}$, no $(a_1\\, r)^{n-1}$.' },
  ];
  if (ratio.sign() < 0) traps.push({ value: an.neg(), message: `Revisa el signo: con $r < 0$ los términos alternan de signo; $r^{${n - 1}}$ es ${(n - 1) % 2 ? 'negativo' : 'positivo'}.` });
  const steps: Step[] = [
    { text: 'La razón es el cociente entre un término y el anterior:', math: ratioMath(xs[0], xs[1], ratio) },
    { text: `De $a_1$ a $a_{${n}}$ se multiplica por $r$ exactamente $${n} - 1 = ${n - 1}$ veces:`, math: `a_{${n}} = a_1\\cdot r^{${n - 1}} = ${a1.tex()}\\cdot ${powTex(ratio, n - 1)} = ${a1.tex()}\\cdot ${par(ratio.pow(n - 1))} = ${an.tex()}` },
  ];
  return {
    ...base,
    prompt: `Halla el término $a_{${n}}$ de la progresión geométrica $${listTex(xs)}$`,
    answer: { kind: 'number', value: an, label: `$a_{${n}}$`, traps: distinctTraps(an, traps) },
    answerTex: an.tex(),
    hints: ['Calcula la razón $r = \\dfrac{a_2}{a_1}$.', `Usa $a_n = a_1\\cdot r^{n-1}$ con $n = ${n}$.`],
    steps,
  };
}

/** Básico: qué lugar ocupa un valor. */
function position(r: Rng, base: Base): Exercise {
  const ratio = q(r.pick([2, 3, -2, -3, 2]));
  const a1 = q(r.int(1, 6) * (r.bool(0.8) ? 1 : -1)), n = r.int(7, 11);
  const xs = gterms(a1, ratio, 4), x = gnth(a1, ratio, n), p = x.div(a1);
  const traps: Trap<Q>[] = [{ value: q(n - 1), message: `Casi: $r^{${n - 1}}$ da el número de multiplicaciones por $r$; la posición es uno más.` }];
  const steps: Step[] = [
    { text: 'Razón:', math: ratioMath(xs[0], xs[1], ratio) },
    { text: `Buscamos $n$ tal que $a_n = ${x.tex()}$:`, math: `${a1.tex()}\\cdot ${powTex(ratio, 'n-1')} = ${x.tex()} \\;\\Rightarrow\\; ${powTex(ratio, 'n-1')} = ${p.tex()}` },
    { text: `Como $${p.tex()} = ${powTex(ratio, n - 1)}$, igualamos exponentes:`, math: `n - 1 = ${n - 1} \\;\\Rightarrow\\; n = ${n}` },
  ];
  return {
    ...base,
    prompt: `En la progresión geométrica $${listTex(xs)}$, ¿qué lugar ocupa el término $${x.tex()}$?`,
    answer: { kind: 'number', value: q(n), label: '$n$', traps: distinctTraps(q(n), traps) },
    answerTex: String(n),
    hints: ['Plantea $a_1\\cdot r^{n-1} = $ valor y despeja la potencia.', `Escribe $${p.tex()}$ como potencia de $${ratio.tex()}$.`],
    steps,
  };
}

const FRACTION_RATIOS = ['1/2', '-1/2', '1/3', '-1/3', '2/3', '-2/3', '3/2', '-3/2', '3/4', '4/3', '5/2', '2/5'];

/** Intermedio: la fórmula de aₙ con razón fraccionaria; cualquier forma equivalente es válida. */
function formula(r: Rng, base: Base): Exercise {
  const ratio = R(r.pick(FRACTION_RATIOS));
  const a1 = niceStart(r, ratio, 4, [1, 5]);
  const xs = gterms(a1, ratio, 4), target = ExpSum.geometric(a1, ratio);
  const traps: Trap<ExpSum>[] = [
    { value: ExpSum.geometric(a1.mul(ratio), ratio), message: `Con $n = 1$ tu fórmula no da $a_1 = ${a1.tex()}$: el exponente es $n - 1$, no $n$.` },
    { value: ExpSum.geometric(a1, ratio.inv()), message: 'La razón está invertida: $r = \\dfrac{a_2}{a_1}$, no $\\dfrac{a_1}{a_2}$.' },
  ];
  if (ratio.sign() < 0) traps.push({ value: ExpSum.geometric(a1, ratio.neg()), message: 'Falta el signo de la razón: los términos alternan de signo, así que $r < 0$.' });
  const steps: Step[] = [
    { text: 'Razón (el cociente se mantiene en todos los pares consecutivos):', math: `${ratioMath(xs[0], xs[1], ratio)}, \\qquad \\frac{a_3}{a_2} = \\frac{${xs[2].tex()}}{${xs[1].tex()}} = ${ratio.tex()}` },
    { text: 'Sustituimos en la fórmula del término general:', math: `a_n = a_1\\cdot r^{n-1} = ${termTex(a1, ratio)}` },
    { text: 'Comprobación con el cuarto término:', math: `a_4 = ${a1.tex()}\\cdot ${powTex(ratio, 3)} = ${xs[3].tex()}` },
  ];
  return {
    ...base,
    prompt: `Escribe el término general $a_n$ de la progresión geométrica $${listTex(xs)}$`,
    answer: { kind: 'nexpr', variable: 'n', target, label: '$a_n$', seq: 'a', traps: distinctTraps(target, traps) },
    answerTex: `a_n = ${termTex(a1, ratio)}`,
    hints: ['Calcula $r = \\dfrac{a_2}{a_1}$; puede ser una fracción o negativa.', 'Usa $a_n = a_1\\cdot r^{n-1}$; se escribe con potencias, p. ej. 3*(1/2)^(n-1).'],
    steps,
  };
}

/** Intermedio: aₖ conocidos aₚ y a_q no consecutivos; con salto par se indica el signo de r. */
function fromTwo(r: Rng, base: Base): Exercise {
  for (;;) {
    const ratio = R(r.pick(['2', '-2', '3', '-3', '1/2', '-1/2', '2/3', '-3/2', '3/2']));
    const p = r.int(2, 4), g = r.int(2, 4), qq = p + g;
    let k = r.int(1, qq + 3); if (k === p || k === qq) continue;
    const a1 = niceStart(r, ratio, Math.max(qq, k), [1, 3]);
    const ap = gnth(a1, ratio, p), aq = gnth(a1, ratio, qq), ak = gnth(a1, ratio, k);
    if (ak.abs().cmp(q(5000)) > 0 || ap.abs().cmp(q(5000)) > 0 || aq.abs().cmp(q(5000)) > 0) continue;
    const v = aq.div(ap);
    const even = g % 2 === 0;
    const traps: Trap<Q>[] = [];
    if (even) traps.push({ value: ap.mul(ratio.neg().pow(k - p)), message: `Con exponente par, $r^{${g}} = ${v.tex()}$ tiene dos soluciones; el enunciado pide la razón ${signWord(ratio)}.` });
    traps.push({ value: ap.mul(ratio.pow(k - p + 1)), message: `Entre $a_{${p}}$ y $a_{${k}}$ hay $${Math.abs(k - p)}$ pasos: el exponente de $r$ es $${k} - ${p} = ${k - p}$.` });
    traps.push({ value: ap.mul(v.div(q(g)).pow(k - p)), message: `De $r^{${g}} = ${v.tex()}$ se saca la raíz ${g === 2 ? 'cuadrada' : g === 3 ? 'cúbica' : 'cuarta'}; no se divide entre ${g}.` });
    const steps: Step[] = [
      { text: `De $a_{${p}}$ a $a_{${qq}}$ se multiplica por $r$ un total de $${qq} - ${p} = ${g}$ veces:`, math: `a_{${qq}} = a_{${p}}\\cdot r^{${g}} \\;\\Rightarrow\\; r^{${g}} = \\frac{${aq.tex()}}{${ap.tex()}} = ${v.tex()}` },
      { text: even ? `Con exponente par hay dos razones reales; el enunciado indica la ${signWord(ratio)}:` : 'Con exponente impar la raíz real es única:', math: `${rootMath(g, v, ratio)}${even ? ` \\;\\Rightarrow\\; r = ${ratio.tex()}` : ''}` },
      { text: `De $a_{${p}}$ a $a_{${k}}$ hay $${k - p}$ pasos${k < p ? ' (hacia atrás: se divide entre $r$)' : ''}:`, math: `a_{${k}} = a_{${p}}\\cdot ${k - p === 1 ? 'r' : `r^{${k - p}}`} = ${ap.tex()}\\cdot ${powTex(ratio, k - p)} = ${ak.tex()}` },
    ];
    return {
      ...base,
      prompt: `En una progresión geométrica${even ? ` de razón ${signWord(ratio)}` : ''}, $a_{${p}} = ${ap.tex()}$ y $a_{${qq}} = ${aq.tex()}$. Halla $a_{${k}}$.`,
      answer: { kind: 'number', value: ak, label: `$a_{${k}}$`, traps: distinctTraps(ak, traps) },
      answerTex: ak.tex(),
      hints: [`$a_{${qq}} = a_{${p}}\\cdot r^{${g}}$: despeja $r^{${g}}$.`, `Después $a_{${k}} = a_{${p}}\\cdot ${k - p === 1 ? 'r' : `r^{${k - p}}`}$${k < p ? ' (exponente negativo: se divide)' : ''}.`],
      steps,
    };
  }
}

/** Avanzado: x + a, x + b, c·x + e en progresión geométrica (ecuación de segundo grado; todas las soluciones). */
function unknownX(r: Rng, base: Base): Exercise {
  for (;;) {
    const a = r.int(-9, 9), b = r.int(-9, 9), c = r.pick([2, 3, -1, 4]), e = r.int(-12, 12);
    // (x + b)² = (x + a)(c x + e)  ⇔  (1 − c) x² + (2b − e − ac) x + (b² − ae) = 0
    let A = 1 - c, B = 2 * b - e - a * c, C = b * b - a * e;
    if (A === 0) continue;
    if (A < 0) { A = -A; B = -B; C = -C; } // se escribe con coeficiente principal positivo
    const disc = B * B - 4 * A * C;
    if (disc <= 0) continue;
    const s = sqrtQ(q(disc)); if (!s) continue;
    const roots = [q(-B).sub(s).div(q(2 * A)), q(-B).add(s).div(q(2 * A))].sort((u, v) => u.cmp(v));
    if (roots.some(x => x.d > 3n || x.abs().cmp(q(15)) > 0)) continue;
    // en una progresión geométrica ningún término es 0
    const vals = roots.map(x => [x.add(q(a)), x.add(q(b)), q(c).mul(x).add(q(e))]);
    if (vals.some(vs => vs.some(v => v.isZero()))) continue;
    if (roots.some(x => x.isZero())) continue;
    const lin = (k: number, m: number) => `${k === 1 ? '' : k === -1 ? '-' : k}x ${m < 0 ? `- ${-m}` : m > 0 ? `+ ${m}` : ''}`.trim();
    const E = [lin(1, a), lin(1, b), lin(c, e)];
    const poly = `${A === 1 ? '' : A === -1 ? '-' : A}x^2 ${B < 0 ? `- ${B === -1 ? '' : -B}x` : B > 0 ? `+ ${B === 1 ? '' : B}x` : ''} ${C < 0 ? `- ${-C}` : C > 0 ? `+ ${C}` : ''} = 0`.replace(/\s+/g, ' ');
    const steps: Step[] = [
      { text: 'Tres números no nulos están en progresión geométrica cuando el cociente se mantiene; equivale a que el cuadrado del central sea el producto de los extremos:', math: `\\frac{${E[1]}}{${E[0]}} = \\frac{${E[2]}}{${E[1]}} \\;\\Rightarrow\\; (${E[1]})^2 = (${E[0]})(${E[2]})` },
      { text: 'Desarrollamos y pasamos todo a un miembro:', math: poly },
      { text: 'Resolvemos la ecuación de segundo grado:', math: `\\Delta = ${B * B} ${-4 * A * C < 0 ? '-' : '+'} ${Math.abs(4 * A * C)} = ${disc} \\;\\Rightarrow\\; x = ${roots[0].tex()} \\ \\text{o}\\ x = ${roots[1].tex()}` },
      ...roots.map((x, i) => ({ text: `Comprobación con $x = ${x.tex()}$ (ningún término es nulo):`, math: `${vals[i].map(v => v.tex()).join(',\\ ')} \\qquad \\left(r = ${vals[i][1].div(vals[i][0]).tex()}\\right)` })),
    ];
    return {
      ...base,
      prompt: `Halla todos los valores de $x$ para los que $${E[0]}$, $${E[1]}$ y $${E[2]}$ son, en este orden, tres términos consecutivos de una progresión geométrica. Escríbelos de menor a mayor.`,
      answer: { kind: 'sequence', values: roots, label: 'Valores de $x$' },
      answerTex: roots.map(x => x.tex()).join(',\\ '),
      hints: ['El cuadrado del término central es igual al producto de los otros dos: $b^2 = a\\,c$.', 'Sale una ecuación de segundo grado; comprueba que ninguna solución anula un término.'],
      steps,
    };
  }
}

/** Avanzado: primer término que supera una cota (crecimiento exponencial; logaritmos). */
function firstAbove(r: Rng, base: Base): Exercise {
  for (;;) {
    const ratio = R(r.pick(['2', '3', '3/2', '5/4', '6/5', '4/3', '5/3']));
    const a1 = q(r.int(2, 30) * (ratio.isInt() ? 1 : Number(ratio.d)));
    const M = q(r.pick([1000, 5000, 10000, 20000, 50000, 100000, 1000000]));
    let n = 1; while (gnth(a1, ratio, n).cmp(M) <= 0) n++;
    if (n < 6 || n > 45) continue;
    const t = Math.log(M.div(a1).toNumber()) / Math.log(ratio.toNumber());
    if (Math.abs(t - Math.round(t)) < 0.05) continue; // evita casos al límite de la aproximación
    const prev = gnth(a1, ratio, n - 1), cur = gnth(a1, ratio, n);
    const traps: Trap<Q>[] = [
      { value: q(n - 1), message: `Ese es el último término que **no** supera la cota: $a_{${n - 1}} \\approx ${approx(prev)} \\le ${M.tex()}$.` },
      { value: q(Math.floor(t)), message: `$${approx(t)}$ es el valor de $n - 1$, no de $n$; además hay que pasar al entero siguiente.` },
    ];
    const steps: Step[] = [
      { text: 'Planteamos la desigualdad con el término general:', math: `${a1.tex()}\\cdot ${powTex(ratio, 'n-1')} > ${M.tex()} \\;\\Rightarrow\\; ${powTex(ratio, 'n-1')} > ${M.div(a1).tex()}` },
      { text: 'Tomamos logaritmos (la función logaritmo es creciente y $\\log r > 0$, así que la desigualdad se mantiene):', math: `n - 1 > \\frac{\\log ${par(M.div(a1))}}{\\log ${par(ratio)}} \\approx ${approx(t)} \\;\\Rightarrow\\; n > ${approx(t + 1)}` },
      { text: `El menor entero que lo cumple es $n = ${n}$. Comprobación:`, math: `a_{${n - 1}} \\approx ${approx(prev)} \\le ${M.tex()} < a_{${n}} \\approx ${approx(cur)}` },
    ];
    return {
      ...base,
      prompt: `En la progresión geométrica $${listTex(gterms(a1, ratio, 3))}$, ¿cuál es el primer término que supera $${M.tex()}$? Responde con su lugar $n$.`,
      answer: { kind: 'number', value: q(n), label: '$n$', traps: distinctTraps(q(n), traps) },
      answerTex: String(n),
      hints: [`Plantea $a_1\\cdot r^{n-1} > ${M.tex()}$ con $r = ${ratio.tex()}$.`, 'Despeja la potencia y toma logaritmos; $n$ es el menor entero que cumple la desigualdad.'],
      steps,
    };
  }
}
