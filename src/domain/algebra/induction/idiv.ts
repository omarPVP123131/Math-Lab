// Divisibilidad por inducción: m | g(n) para todo n ≥ 1. El paso inductivo se pide como el cociente
// h(k) de la identidad g(k+1) = b·g(k) + m·h(k), que se comprueba exactamente.
import { Q } from '../../../core/numbers/rational';
import { PolyExp } from '../../../core/numbers/polyexp';
import type { Rng } from '../../rng';
import type { Difficulty, Exercise, Generator, NTarget, Step, Trap } from '../../types';
import { meta } from '../../shared';
import { type At, type Base, P, X, q, V, conclPart, exprPart, hypPart, numPart, plus, polyAt, proofExercise } from './shared';

export const inductionDiv: Generator = {
  id: 'in-div', topic: 'induction', title: 'Divisibilidad',
  description: 'Demostrar por inducción que una expresión con potencias o polinomios en n es divisible entre un entero, escribiendo g(k+1) como múltiplo de la hipótesis más un múltiplo del divisor.',
  generate(r, d, seed) {
    return divExercise(r, { ...meta(this, seed, d) }, pickDiv(r, d));
  },
};

/** m | g(n) para n ≥ 1; el paso usa g(k+1) = b·g(k) + m·h(k). */
export interface DivFam {
  m: number;
  g: PolyExp;
  gTex: At;
  /** coeficiente de g(k) en el paso inductivo */
  b: number;
  /** cómo se reescribe g(k+1) (texto con $LaTeX$) */
  how: string;
  hint: string;
}

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
/** «c·x» con signo y sin coeficiente 1: «5n», «-n», «12(k+1)». */
const cx = (c: number, x: string, o: number) => `${c === 1 ? '' : c === -1 ? '-' : c}${V(x, o)}`;
const pow = (a: number, x: string, o: number, alpha = 1, beta = 0) => `${a}^{${polyAt(P(beta, alpha), x, o)}}`;

/** aⁿ − 1 (o aⁿ + c con m | 1 + c), divisible entre un divisor de a − 1. */
function powPlusC(r: Rng): DivFam {
  for (;;) {
    const a = r.int(3, 13), divs = Array.from({ length: a - 1 }, (_, i) => i + 1).filter(m => m >= 3 && (a - 1) % m === 0);
    if (!divs.length) continue;
    const m = r.pick(divs), c = r.bool(0.4) ? -1 : m * r.int(1, 2) - 1;
    return {
      m, g: PolyExp.exp(q(1), q(a)).add(PolyExp.poly(P(c))), gTex: (x, o) => `${pow(a, x, o)}${plus(String(c))}`, b: a,
      how: `Se escribe $${a}^{k+1} = ${a}\\cdot ${a}^{k}$ y se ajusta el término independiente para que aparezca $${a}\\left(${pow(a, 'k', 0)}${plus(String(c))}\\right)$:`,
      hint: `Escribe $${a}^{k+1} = ${a}\\cdot ${a}^{k}$ y compara con $${a}$ veces la expresión en $k$.`,
    };
  }
}

/** n³ + (3j − 1)n, divisible entre 3. */
function cubic(r: Rng): DivFam {
  const c = 3 * r.int(0, 4) - 1, g = PolyExp.poly(P(0, c, 0, 1));
  return {
    m: 3, g, gTex: (x, o) => `${V(x, o)}^{3}${plus(cx(c, x, o))}`, b: 1,
    how: `Se desarrolla $(k+1)^{3} = k^{3} + 3k^{2} + 3k + 1$ y se agrupan los términos de la hipótesis:`,
    hint: 'Desarrolla $(k+1)^{3}$ con el binomio y agrupa $k^{3}$ con el término en $k$ de la hipótesis.',
  };
}

/** aⁿ + cn + e divisible entre m (como 4ⁿ + 15n − 1, múltiplo de 9). */
function linExp(r: Rng): DivFam {
  for (;;) {
    const a = r.int(2, 7), c = r.nz(-20, 20), e = r.int(-12, 12);
    const m = gcd(gcd(c * (a - 1), c + e * (1 - a)), a + c + e);
    if (m < 4 || m > 60 || a + c + e === 0 || a % m === 0 || (a - 1) % m === 0) continue;
    return {
      m, g: PolyExp.exp(q(1), q(a)).add(PolyExp.poly(P(e, c))), gTex: (x, o) => `${pow(a, x, o)}${plus(cx(c, x, o))}${e ? plus(String(e)) : ''}`, b: a,
      how: `Se escribe $${a}^{k+1} = ${a}\\cdot ${a}^{k}$ y se suma y resta lo necesario para formar $${a}$ veces la expresión de la hipótesis:`,
      hint: `Escribe $${a}^{k+1} = ${a}\\cdot ${a}^{k} = ${a}\\left(${pow(a, 'k', 0)}${plus(cx(c, 'k', 0))}${e ? plus(String(e)) : ''}\\right) - \\ldots$ y simplifica lo que sobra.`,
    };
  }
}

/** aⁿ − bⁿ, divisible entre a − b. */
function diffPow(r: Rng): DivFam {
  const a = r.int(5, 12), b = r.int(2, a - 3), m = a - b;
  return {
    m, g: PolyExp.exp(q(1), q(a)).sub(PolyExp.exp(q(1), q(b))), gTex: (x, o) => `${pow(a, x, o)} - ${pow(b, x, o)}`, b: a,
    how: `Se escribe $${a}^{k+1} = ${a}\\cdot ${a}^{k}$ y $${b}^{k+1} = ${b}\\cdot ${b}^{k} = ${a}\\cdot ${b}^{k} - ${m}\\cdot ${b}^{k}$:`,
    hint: `Suma y resta $${a}\\cdot ${b}^{k}$: así aparece $${a}\\left(${a}^{k} - ${b}^{k}\\right)$.`,
  };
}

/** a^{2n+1} + 1, divisible entre a + 1. */
function oddPow(r: Rng): DivFam {
  const a = r.int(2, 7), A = a * a;
  return {
    m: a + 1, g: PolyExp.exp(q(a), q(A)).add(PolyExp.poly(P(1))), gTex: (x, o) => `${pow(a, x, o, 2, 1)} + 1`, b: A,
    how: `Se escribe $${a}^{2k+3} = ${A}\\cdot ${a}^{2k+1}$ y se ajusta el término independiente:`,
    hint: `$${a}^{2(k+1)+1} = ${a}^{2}\\cdot ${a}^{2k+1} = ${A}\\cdot ${a}^{2k+1}$.`,
  };
}

/** a^{αn+β} + b^{γn+δ}, divisible entre |a^α − b^γ| (como 3^{2n+1} + 2^{n+2}, múltiplo de 7). */
function twoBase(r: Rng): DivFam {
  for (;;) {
    const a = r.int(2, 7), b = r.int(2, 7), al = r.int(1, 2), ga = r.int(1, 2), be = r.int(0, 2), de = r.int(0, 2);
    const A = a ** al, B = b ** ga, D = Math.abs(A - B);
    if (a === b || D < 5 || D > 60 || (a ** (al + be) + b ** (ga + de)) % D !== 0) continue;
    const g = PolyExp.exp(q(a ** be), q(A)).add(PolyExp.exp(q(b ** de), q(B)));
    const t1 = (x: string, o: number) => pow(a, x, o, al, be), t2 = (x: string, o: number) => pow(b, x, o, ga, de);
    return {
      m: D, g, gTex: (x, o) => `${t1(x, o)} + ${t2(x, o)}`, b: A,
      how: `Se escribe $${t1('k', 1)} = ${A}\\cdot ${t1('k', 0)}$ y $${t2('k', 1)} = ${B}\\cdot ${t2('k', 0)} = ${A}\\cdot ${t2('k', 0)} ${B > A ? '+' : '-'} ${D}\\cdot ${t2('k', 0)}$:`,
      hint: `Saca $${A}$ como factor: $${t1('k', 1)} = ${A}\\cdot ${t1('k', 0)}$, y escribe $${B} = ${A} ${B > A ? '+' : '-'} ${D}$ en el otro término.`,
    };
  }
}

/** nᵖ − n, divisible entre el primo p (pequeño teorema de Fermat). */
function fermat(r: Rng): DivFam {
  const p = r.pick([5, 7]);
  return {
    m: p, g: PolyExp.poly(X.pow(p).sub(X)), gTex: (x, o) => `${V(x, o)}^{${p}} - ${V(x, o)}`, b: 1,
    how: `Se desarrolla $(k+1)^{${p}}$ con el binomio: los coeficientes $\\binom{${p}}{j}$ con $1 \\le j \\le ${p - 1}$ son múltiplos de $${p}$:`,
    hint: `Desarrolla $(k+1)^{${p}} = \\sum_{j=0}^{${p}} \\binom{${p}}{j}k^{j}$: todos los coeficientes intermedios son múltiplos de $${p}$, porque $${p}$ es primo.`,
  };
}

/** aⁿ − (a − 1)n − 1, divisible entre (a − 1)². */
function square(r: Rng): DivFam {
  const a = r.int(3, 9), m = (a - 1) ** 2;
  return {
    m, g: PolyExp.exp(q(1), q(a)).add(PolyExp.poly(P(-1, 1 - a))), gTex: (x, o) => `${pow(a, x, o)} - ${cx(a - 1, x, o)} - 1`, b: a,
    how: `Se escribe $${a}^{k+1} = ${a}\\cdot ${a}^{k}$ y se forma $${a}$ veces la expresión de la hipótesis:`,
    hint: `Lo que sobra al restar $${a}\\left(${a}^{k} - ${a - 1}k - 1\\right)$ es un múltiplo de $${a - 1}^{2}$ que depende de $k$.`,
  };
}

export function pickDiv(r: Rng, d: Difficulty): DivFam {
  const k = r.int(0, 2);
  if (d === 1) return k === 0 ? powPlusC(r) : k === 1 ? cubic(r) : powPlusC(r);
  if (d === 2) return k === 0 ? linExp(r) : k === 1 ? diffPow(r) : oddPow(r);
  return k === 0 ? twoBase(r) : k === 1 ? fermat(r) : square(r);
}

/** h(k) = (g(k+1) − b·g(k))/m */
export const quotientOf = (f: DivFam) => f.g.shift(1).sub(f.g.scale(q(f.b))).scale(q(1, f.m));

function divExercise(r: Rng, base: Base, f: DivFam): Exercise {
  const { m, b, gTex } = f, n0 = 1;
  const h = quotientOf(f), hTex = h.tex('k');
  const stmt = (x: string, o: number) => `${m} \\mid ${gTex(x, o)}`;
  const v0 = f.g.eval(n0);
  for (let n = n0; n < n0 + 12; n++) {
    const v = f.g.eval(n);
    if (!v.isInt() || v.n % BigInt(m) !== 0n) throw new Error(`in-div: ${m} no divide g(${n})`);
  }
  const bTimes = b === 1 ? '' : String(b);
  const traps: Trap<NTarget>[] = [
    { value: h.scale(q(m)), message: `Esa es toda la parte que sobra, $${m}\\cdot h(k)$; falta sacar el factor $${m}$.` },
    { value: h.scale(q(-1)), message: 'Revisa el signo: lo que sobra se **suma** a la parte con la hipótesis.' },
  ];
  if (b !== 1) traps.push({ value: f.g.shift(1).sub(f.g).scale(q(1, m)), message: `El coeficiente de la hipótesis es $${b}$, no $1$: $g(k+1) = ${b}\\,g(k) + ${m}\\,h(k)$.` });
  const rest = h.scale(q(m));
  const parts = [
    numPart('base', 'Caso base', `Calcula el valor de la expresión para $n = ${n0}$ (debe ser múltiplo de $${m}$).`, v0,
      [{ value: f.g.eval(0), message: `Ese es el valor para $n = 0$; el enunciado empieza en $n = ${n0}$.` }], `Valor para $n = ${n0}$`),
    hypPart(r, stmt, n0),
    exprPart('step', 'Paso inductivo',
      `Escribe $g(k) = ${gTex('k', 0)}$. Se busca $h(k)$ tal que $${gTex('k', 1)} = ${bTimes ? `${bTimes}\\,` : ''}g(k) + ${m}\\,h(k)$. ¿Cuánto vale $h(k)$?`,
      h, hTex, traps, '$h(k)$'),
    conclPart(r, n0),
  ];
  const steps: Step[] = [
    { text: `Sea $P(n)$ el enunciado (para $n \\ge ${n0}$):`, math: stmt('n', 0) },
    { text: `**Caso base** ($n = ${n0}$):`, math: `\\left.${gTex('n', 0)}\\right|_{n=${n0}} = ${v0.tex()} = ${m}\\cdot ${v0.div(Q.of(m)).tex()}` },
    { text: `**Hipótesis de inducción:** para un entero $k \\ge ${n0}$ fijo, $${gTex('k', 0)} = ${m}t$ para algún entero $t$.` },
    { text: `**Paso inductivo:** hay que probar $${stmt('k', 1)}$. ${f.how}`, math: `${gTex('k', 1)} = ${bTimes ? `${bTimes}\\left(${gTex('k', 0)}\\right)` : gTex('k', 0)}${plus(rest.tex('k'))}` },
    { text: `Lo que sobra es múltiplo de $${m}$:`, math: `${rest.tex('k')} = ${m}\\left(${hTex}\\right), \\qquad h(k) = ${hTex}` },
    { text: 'Con la hipótesis:', math: `${gTex('k', 1)} = ${bTimes ? `${bTimes}\\cdot ` : ''}${m}t + ${m}\\left(${hTex}\\right) = ${m}\\left(${bTimes ? `${bTimes}t` : 't'}${plus(hTex)}\\right)` },
    { text: `El paréntesis es un entero, así que $${stmt('k', 1)}$. **Conclusión:** por el principio de inducción, $${m}$ divide a $${gTex('n', 0)}$ para todo entero $n \\ge ${n0}$.` },
  ];
  return proofExercise(base, {
    prompt: `Demuestra por inducción que $${gTex('n', 0)}$ es divisible entre $${m}$ para todo entero $n \\ge ${n0}$.`,
    display: stmt('n', 0),
    parts,
    hints: [`Si $${m} \\mid g(k)$, basta escribir $g(k+1)$ como ${b === 1 ? '$g(k)$' : `$${b}\\,g(k)$`} más un múltiplo de $${m}$.`, f.hint],
    steps,
  });
}
