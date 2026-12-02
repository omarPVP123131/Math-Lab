// Relaciones definidas por una regla sobre un conjunto de enteros. La regla da la justificación general
// de cada propiedad que cumple; las que no cumple se descartan con un contraejemplo hallado por enumeración.
import type { Rng } from '../../rng';
import type { Rel } from './shared';
import { emptyM } from './shared';

type Prop = 'r' | 's' | 't';

export interface Rule {
  id: string;
  /** combinación de propiedades que se pretende (rst, rt, …); el generador la comprueba en el conjunto elegido */
  combo: string;
  /** condición «a R b ⟺ …» en LaTeX, con a y b */
  cond: string;
  holds: (a: number, b: number) => boolean;
  /** hecho concreto, en texto con $…$, que muestra si a R b se cumple o no */
  fact: (a: number, b: number) => string;
  /** justificación general de cada propiedad que se cumple */
  why: Partial<Record<Prop, string>>;
  /** en las de equivalencia: qué elementos forman la clase del elemento dado (número o «a») */
  classWords?: (a: string) => string;
  items: number[];
}

/** Número entre paréntesis si es negativo (para restas y productos). */
const p = (x: number) => (x < 0 ? `(${x})` : String(x));
const sortedSample = (r: Rng, from: number, to: number, n: number) => r.sample(Array.from({ length: to - from + 1 }, (_, i) => from + i), n).sort((a, b) => a - b);
/** Opuesto escrito: «a» → «-a», «3» → «-3», «-3» → «3», «0» → «0». */
const opp = (a: string) => (a === '0' ? '0' : a.startsWith('-') ? a.slice(1) : `-${a}`);
const range = (start: number, n: number) => Array.from({ length: n }, (_, i) => start + i);

type Maker = (r: Rng, n: number) => Rule;

const mod: Maker = (r, n) => {
  const k = r.pick([2, 3, 4, 5]);
  return {
    id: 'mod', combo: 'rst', cond: `a \\equiv b \\pmod{${k}}`,
    holds: (a, b) => (a - b) % k === 0,
    fact: (a, b) => `$${a} - ${p(b)} = ${a - b}$ ${(a - b) % k === 0 ? 'es' : 'no es'} múltiplo de $${k}$`,
    why: {
      r: `$a - a = 0$ es múltiplo de $${k}$`,
      s: `si $a - b = ${k}q$, entonces $b - a = ${k}(-q)$`,
      t: `si $a - b = ${k}q$ y $b - c = ${k}q'$, entonces $a - c = (a - b) + (b - c) = ${k}(q + q')$`,
    },
    classWords: a => `los elementos que dejan el mismo resto que $${a}$ al dividir entre $${k}$`,
    items: sortedSample(r, 1, k === 5 ? 16 : 14, n),
  };
};

const lastDigit: Maker = (r, n) => ({
  id: 'mod10', combo: 'rst', cond: `a \\equiv b \\pmod{10}`,
  holds: (a, b) => (a - b) % 10 === 0,
  fact: (a, b) => `$${a} - ${p(b)} = ${a - b}$ ${(a - b) % 10 === 0 ? 'es' : 'no es'} múltiplo de $10$`,
  why: {
    r: '$a - a = 0$ es múltiplo de $10$',
    s: 'si $a - b = 10q$, entonces $b - a = 10(-q)$',
    t: "si $a - b = 10q$ y $b - c = 10q'$, entonces $a - c = 10(q + q')$",
  },
  classWords: a => `los números que terminan en la misma cifra que $${a}$`,
  items: (() => { const ds = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], Math.ceil(n / 2)); const xs = new Set<number>(); while (xs.size < n) xs.add(10 * r.int(0, 4) + r.pick(ds)); return [...xs].sort((a, b) => a - b); })(),
});

const sameParity: Maker = (r, n) => ({
  id: 'sumeven', combo: 'rst', cond: `a + b \\text{ es par}`,
  holds: (a, b) => (a + b) % 2 === 0,
  fact: (a, b) => `$${a} + ${p(b)} = ${a + b}$ ${(a + b) % 2 === 0 ? 'es par' : 'es impar'}`,
  why: {
    r: '$a + a = 2a$ es par',
    s: '$a + b = b + a$',
    t: '$a + c = (a + b) + (b + c) - 2b$, que es par si $a + b$ y $b + c$ lo son',
  },
  classWords: a => `los números de la misma paridad que $${a}$`,
  items: sortedSample(r, 1, 12, n),
});

const squares: Maker = (r, n) => {
  const base = r.sample([1, 2, 3, 4], 3);
  const xs = new Set<number>([base[0], -base[0], base[1], -base[1]]);
  while (xs.size < n) xs.add(r.pick([0, ...base, -base[2], base[2], 5, -5]));
  return {
    id: 'squares', combo: 'rst', cond: `a^{2} = b^{2}`,
    holds: (a, b) => a * a === b * b,
    fact: (a, b) => `$${p(a)}^{2} = ${a * a}$ y $${p(b)}^{2} = ${b * b}$ ${a * a === b * b ? 'son iguales' : 'son distintos'}`,
    why: { r: '$a^{2} = a^{2}$', s: 'si $a^{2} = b^{2}$, entonces $b^{2} = a^{2}$', t: 'si $a^{2} = b^{2}$ y $b^{2} = c^{2}$, entonces $a^{2} = c^{2}$' },
    classWords: a => (a === '0' ? 'solo el $0$, porque es el único número con cuadrado $0$' : `los números con el mismo cuadrado que $${a}$: $${a}$ y su opuesto, $${opp(a)}$, si está en $A$`),
    items: [...xs].sort((a, b) => a - b),
  };
};

const leq: Maker = (r, n) => ({
  id: 'leq', combo: 'rt', cond: 'a \\le b', holds: (a, b) => a <= b,
  fact: (a, b) => (a <= b ? `$${a} \\le ${b}$` : `$${a} > ${b}$`),
  why: { r: '$a \\le a$', t: 'de $a \\le b$ y $b \\le c$ se sigue $a \\le c$' },
  items: sortedSample(r, -3, 9, n),
});

const geq: Maker = (r, n) => ({
  id: 'geq', combo: 'rt', cond: 'a \\ge b', holds: (a, b) => a >= b,
  fact: (a, b) => (a >= b ? `$${a} \\ge ${b}$` : `$${a} < ${b}$`),
  why: { r: '$a \\ge a$', t: 'de $a \\ge b$ y $b \\ge c$ se sigue $a \\ge c$' },
  items: sortedSample(r, -3, 9, n),
});

const divides: Maker = (r, n) => {
  const xs = new Set<number>(r.pick([[1, 2, 4], [2, 4, 8], [1, 3, 6], [3, 6, 12], [2, 6, 12]]));
  while (xs.size < n) xs.add(r.int(1, 12));
  return {
    id: 'divides', combo: 'rt', cond: 'a \\mid b', holds: (a, b) => b % a === 0,
    fact: (a, b) => (b % a === 0 ? `$${b} = ${a} \\cdot ${b / a}$` : `$${b}$ no es múltiplo de $${a}$`),
    why: { r: '$a = a \\cdot 1$', t: "si $b = a \\cdot q$ y $c = b \\cdot q'$, entonces $c = a \\cdot (qq')$" },
    items: [...xs].sort((a, b) => a - b),
  };
};

const near: Maker = (r, n) => ({
  id: 'near', combo: 'rs', cond: '|a - b| \\le 1', holds: (a, b) => Math.abs(a - b) <= 1,
  fact: (a, b) => `$|${a} - ${p(b)}| = ${Math.abs(a - b)} ${Math.abs(a - b) <= 1 ? '\\le' : '>'} 1$`,
  why: { r: '$|a - a| = 0 \\le 1$', s: '$|a - b| = |b - a|$' },
  items: range(r.int(-2, 4), n),
});

const sameSign: Maker = (r, n) => {
  const xs = new Set<number>([0, -r.int(1, 3), r.int(1, 3)]);
  while (xs.size < n) xs.add(r.int(-4, 4));
  return {
    id: 'samesign', combo: 'st', cond: 'ab > 0', holds: (a, b) => a * b > 0,
    fact: (a, b) => `$(${a})(${b}) = ${a * b}$${a * b > 0 ? ' es positivo' : ' no es positivo'}`,
    why: { s: '$ab = ba$', t: 'si $ab > 0$ y $bc > 0$, $a$ tiene el signo de $b$ y $b$ el de $c$; así $a$ y $c$ tienen el mismo signo y $ac > 0$' },
    items: [...xs].sort((a, b) => a - b),
  };
};

const almostLeq: Maker = (r, n) => ({
  id: 'leq1', combo: 'r', cond: 'a \\le b + 1', holds: (a, b) => a <= b + 1,
  fact: (a, b) => `$${a} ${a <= b + 1 ? '\\le' : '>'} ${b} + 1 = ${b + 1}$`,
  why: { r: '$a \\le a + 1$' },
  items: range(r.int(-2, 4), n),
});

const sumOdd: Maker = (r, n) => ({
  id: 'sumodd', combo: 's', cond: 'a + b \\text{ es impar}', holds: (a, b) => Math.abs(a + b) % 2 === 1,
  fact: (a, b) => `$${a} + ${p(b)} = ${a + b}$ ${Math.abs(a + b) % 2 === 1 ? 'es impar' : 'es par'}`,
  why: { s: '$a + b = b + a$' },
  items: sortedSample(r, 1, 10, n),
});

const distinct: Maker = (r, n) => ({
  id: 'neq', combo: 's', cond: 'a \\neq b', holds: (a, b) => a !== b,
  fact: (a, b) => (a !== b ? `$${a} \\neq ${b}$` : `$${a} = ${b}$`),
  why: { s: 'si $a \\neq b$, entonces $b \\neq a$' },
  items: sortedSample(r, 1, 9, n),
});

const less: Maker = (r, n) => ({
  id: 'lt', combo: 't', cond: 'a < b', holds: (a, b) => a < b,
  fact: (a, b) => (a < b ? `$${a} < ${b}$` : `$${a} \\ge ${b}$`),
  why: { t: 'de $a < b$ y $b < c$ se sigue $a < c$' },
  items: sortedSample(r, -3, 9, n),
});

const successor: Maker = (r, n) => ({
  id: 'succ', combo: 'ninguna', cond: 'b = a + 1', holds: (a, b) => b === a + 1,
  fact: (a, b) => (b === a + 1 ? `$${b} = ${a} + 1$` : `$${b} \\neq ${a} + 1$`),
  why: {},
  items: range(r.int(-2, 4), n),
});

const double: Maker = (r, n) => {
  const xs = new Set<number>(r.pick([[1, 2, 4], [2, 4, 8], [3, 6, 12]]));
  while (xs.size < n) xs.add(r.int(1, 12));
  return {
    id: 'double', combo: 'ninguna', cond: 'b = 2a', holds: (a, b) => b === 2 * a,
    fact: (a, b) => (b === 2 * a ? `$${b} = 2 \\cdot ${a}$` : `$${b} \\neq 2 \\cdot ${a}$`),
    why: {},
    items: [...xs].sort((a, b) => a - b),
  };
};

export const PROP_RULES: Record<string, Maker[]> = {
  rst: [mod, sameParity, squares, lastDigit],
  rt: [leq, geq, divides],
  rs: [near],
  st: [sameSign],
  r: [almostLeq],
  s: [sumOdd, distinct],
  t: [less],
  ninguna: [successor, double],
};
export const EQUIVALENCE_RULES: Maker[] = [mod, sameParity, squares, lastDigit];

/** Relación en A definida por la regla. */
export function ruleRelation(rule: Rule, name = 'R'): Rel {
  const items = rule.items;
  const m = emptyM(items.length);
  items.forEach((a, i) => items.forEach((b, j) => { m[i][j] = rule.holds(a, b); }));
  return { name, A: { name: 'A', items: items.map(String) }, m };
}
