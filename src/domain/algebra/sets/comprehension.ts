// Conjuntos de enteros descritos por comprensión, con su extensión exacta.
// Cada familia produce una descripción en LaTeX, sus elementos y una explicación paso a paso.
// Todas las condiciones definen conjuntos finitos: las familias con predicado acotan
// explícitamente los valores posibles, y tests/comprehension.test.ts lo comprueba.
import type { Rng } from '../../rng';
import type { Difficulty, Step } from '../../types';

export type Domain = 'N' | 'Z';

export interface Described {
  /** familia que produjo la descripción */
  family: string;
  /** LaTeX del conjunto por comprensión, sin nombre: \{x \in \mathbb{Z} \mid \dots\} */
  tex: string;
  /** elementos, ordenados de menor a mayor y sin repetidos */
  members: number[];
  /** dominio de la variable; ℕ exige aclarar la convención */
  domain: Domain;
  /** predicado equivalente sobre el dominio (no existe en las descripciones por imagen) */
  pred?: (x: number) => boolean;
  /** explicación de cómo se obtiene la extensión */
  explain: Step[];
  /** pista específica de la familia */
  hint: string;
}

export const N_NOTE = 'Se toma $\\mathbb{N} = \\{1, 2, 3, \\dots\\}$.';
const DOM_TEX: Record<Domain, string> = { N: '\\mathbb{N}', Z: '\\mathbb{Z}' };
/** Cota de búsqueda: todas las familias con predicado tienen sus elementos en este intervalo. */
export const SEARCH = 200;

export const listTex = (xs: number[]) => (xs.length ? `\\{${xs.join(', ')}\\}` : '\\varnothing');
const builder = (d: Domain, cond: string) => `\\{x \\in ${DOM_TEX[d]} \\mid ${cond}\\}`;
const solve = (d: Domain, pred: (x: number) => boolean) => {
  const out: number[] = [];
  for (let x = d === 'N' ? 1 : -SEARCH; x <= SEARCH; x++) if (pred(x)) out.push(x);
  return out;
};
const uniqSorted = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);

/** Polinomio en x con coeficientes enteros [a_n, ..., a_0], con signos y unos omitidos. */
export function polyTex(cs: number[], v = 'x'): string {
  const n = cs.length - 1; let out = '';
  cs.forEach((c, i) => {
    if (c === 0) return;
    const p = n - i;
    const mono = p === 0 ? '' : p === 1 ? v : `${v}^{${p}}`;
    const abs = Math.abs(c);
    const coef = p > 0 && abs === 1 ? '' : String(abs);
    const sign = c < 0 ? (out ? ' - ' : '-') : out ? ' + ' : '';
    out += sign + coef + mono;
  });
  return out || '0';
}
/** «x - 3», «x + 2», «x» */
const shift = (a: number, v = 'x') => (a === 0 ? v : a > 0 ? `${v} - ${a}` : `${v} + ${-a}`);
const lt = (strict: boolean) => (strict ? '<' : '\\le');

// ─────────────────────────── familias ───────────────────────────

export type Family = (r: Rng, d: Difficulty) => Described;

const interval: Family = r => {
  if (r.bool(0.35)) {
    const b = r.int(4, 8), strict = r.bool();
    const pred = (x: number) => (strict ? x < b : x <= b);
    const m = solve('N', pred);
    return { family: 'interval', domain: 'N', tex: builder('N', `x ${lt(strict)} ${b}`), members: m, pred,
      hint: 'Los naturales empiezan en $1$.',
      explain: [{ text: `Los naturales que cumplen $x ${lt(strict)} ${b}$ van desde $1$ hasta $${m[m.length - 1]}$.` }] };
  }
  const a = r.int(-5, 1), len = r.int(3, 6);
  const s1 = r.bool(), s2 = r.bool();
  const lo = a, hi = a + len;
  const pred = (x: number) => (s1 ? x > lo : x >= lo) && (s2 ? x < hi : x <= hi);
  const m = solve('Z', pred);
  return { family: 'interval', domain: 'Z', tex: builder('Z', `${lo} ${lt(s1)} x ${lt(s2)} ${hi}`), members: m, pred,
    hint: 'Fíjese en si cada extremo está incluido ($\\le$) o excluido ($<$).',
    explain: [{ text: `Con $${lt(s1)}$, el extremo $${lo}$ ${s1 ? 'queda excluido' : 'se incluye'}; con $${lt(s2)}$, el extremo $${hi}$ ${s2 ? 'queda excluido' : 'se incluye'}. Los enteros que cumplen la condición van de $${m[0]}$ a $${m[m.length - 1]}$.` }] };
};

const multiples: Family = r => {
  const m = r.pick([2, 3, 4, 5, 6]), k = r.int(3, 5), b = m * k + r.int(0, m - 1);
  const pred = (x: number) => x % m === 0 && x <= b;
  const ms = solve('N', pred);
  return { family: 'multiples', domain: 'N', tex: builder('N', `x \\text{ es múltiplo de } ${m},\\ x \\le ${b}`), members: ms, pred,
    hint: `Los múltiplos de $${m}$ son $${m}, ${2 * m}, ${3 * m}, \\dots$`,
    explain: [{ text: `Los múltiplos naturales de $${m}$ son $${m}k$ con $k = 1, 2, 3, \\dots$; nos quedamos con los que no superan $${b}$:`, math: ms.map((x, i) => `${m}\\cdot ${i + 1} = ${x}`).join(',\\quad ') }] };
};

const divisors: Family = r => {
  const n = r.pick([6, 8, 10, 12, 15, 16, 18, 20, 24, 28, 30]);
  const pred = (x: number) => n % x === 0;
  const ms = solve('N', pred);
  const pairs = ms.filter(x => x * x <= n).map(x => `${n} = ${x}\\cdot ${n / x}`);
  return { family: 'divisors', domain: 'N', tex: builder('N', `x \\text{ es divisor de } ${n}`), members: ms, pred,
    hint: `Busque las parejas de factores cuyo producto es $${n}$.`,
    explain: [{ text: `Escribimos $${n}$ como producto de dos naturales de todas las formas posibles; cada factor es un divisor:`, math: pairs.join(',\\quad ') }] };
};

const parity: Family = r => {
  const even = r.bool(), a = r.int(-6, -1), b = r.int(3, 8);
  const pred = (x: number) => Math.abs(x % 2) === (even ? 0 : 1) && x >= a && x <= b;
  const ms = solve('Z', pred);
  return { family: 'parity', domain: 'Z', tex: builder('Z', `x \\text{ es ${even ? 'par' : 'impar'}},\\ ${a} \\le x \\le ${b}`), members: ms, pred,
    hint: even ? 'El $0$ es par, y también lo son los negativos como $-2$ o $-4$.' : 'Los impares negativos también cuentan: $-1, -3, \\dots$',
    explain: [{ text: `Entre $${a}$ y $${b}$ (ambos incluidos), los enteros ${even ? 'pares' : 'impares'} son los que ${even ? '' : 'no '}son divisibles entre $2$.` }] };
};

const primes: Family = r => {
  const b = r.int(10, 30), strict = r.bool();
  const isPrime = (x: number) => { if (x < 2) return false; for (let k = 2; k * k <= x; k++) if (x % k === 0) return false; return true; };
  const pred = (x: number) => isPrime(x) && (strict ? x < b : x <= b);
  const ms = solve('N', pred);
  return { family: 'primes', domain: 'N', tex: builder('N', `x \\text{ es primo},\\ x ${lt(strict)} ${b}`), members: ms, pred,
    hint: 'El $1$ no es primo; el $2$ es el único primo par.',
    explain: [{ text: `Un primo tiene exactamente dos divisores ($1$ y él mismo). El $1$ no es primo. Revisando hasta $${b}$${strict ? ' (sin incluirlo)' : ''}:` }] };
};

const squares: Family = r => {
  const c = r.int(5, 40), strict = r.bool();
  const pred = (x: number) => (strict ? x * x < c : x * x <= c);
  const ms = solve('Z', pred);
  const k = ms[ms.length - 1];
  return { family: 'squares', domain: 'Z', tex: builder('Z', `x^{2} ${lt(strict)} ${c}`), members: ms, pred,
    hint: 'Si $x$ cumple la condición, $-x$ también: el conjunto es simétrico respecto de $0$.',
    explain: [{ text: `$${k}^2 = ${k * k}$ cumple la condición y $${k + 1}^2 = ${(k + 1) ** 2}$ no. Como $(-x)^2 = x^2$, los enteros válidos son los de valor absoluto a lo sumo $${k}$.` }] };
};

const absval: Family = r => {
  const a = r.nz(-4, 4), rad = r.int(1, 3), strict = r.bool(0.3);
  const pred = (x: number) => (strict ? Math.abs(x - a) < rad : Math.abs(x - a) <= rad);
  const ms = solve('Z', pred);
  return { family: 'absval', domain: 'Z', tex: builder('Z', `\\left|${shift(a)}\\right| ${lt(strict)} ${rad}`), members: ms, pred,
    hint: `$|x - a| \\le r$ significa que la distancia de $x$ a $a$ es a lo sumo $r$.`,
    explain: [{ text: `La condición dice que la distancia entre $x$ y $${a}$ es ${strict ? 'menor que' : 'a lo sumo'} $${rad}$:`, math: `${lt(strict) === '<' ? `${a - rad} < x < ${a + rad}` : `${a - rad} \\le x \\le ${a + rad}`}` }] };
};

const quadEq: Family = (r, d) => {
  if (d === 3 && r.bool(0.5)) {
    // (2x - p)(x - q) = 0 con p impar: solo q es entero.
    const p = r.pick([-5, -3, -1, 1, 3, 5]), q = r.nz(-4, 4);
    const cs = [2, -(p + 2 * q), p * q];
    const dom: Domain = r.bool(0.4) ? 'N' : 'Z';
    const pred = (x: number) => 2 * x * x + cs[1] * x + cs[2] === 0;
    const ms = solve(dom, pred);
    return { family: 'quadEq', domain: dom, tex: builder(dom, `${polyTex(cs)} = 0`), members: ms, pred,
      hint: `Factorice y compruebe si cada raíz pertenece a $${DOM_TEX[dom]}$.`,
      explain: [{ text: 'Factorizamos:', math: `${polyTex(cs)} = (2x ${p < 0 ? '+' : '-'} ${Math.abs(p)})(${shift(q)}) = 0 \\;\\Rightarrow\\; x = \\tfrac{${p}}{2} \\ \\text{o}\\ x = ${q}` },
        { text: `$\\tfrac{${p}}{2}$ no es entero${dom === 'N' && q < 1 ? ` y $${q}$ no es natural` : ''}, así que ${ms.length ? `solo queda $${ms.join(', ')}$` : 'el conjunto es vacío'}.` }] };
  }
  let r1 = r.int(-5, 5), r2 = r.int(-5, 5); while (r2 === r1) r2 = r.int(-5, 5);
  const cs = [1, -(r1 + r2), r1 * r2];
  const pred = (x: number) => x * x + cs[1] * x + cs[2] === 0;
  const ms = solve('Z', pred);
  return { family: 'quadEq', domain: 'Z', tex: builder('Z', `${polyTex(cs)} = 0`), members: ms, pred,
    hint: 'Busque dos números cuyo producto sea el término independiente y cuya suma sea el opuesto del coeficiente de $x$.',
    explain: [{ text: 'Factorizamos el trinomio:', math: `${polyTex(cs)} = (${shift(r1)})(${shift(r2)}) = 0 \\;\\Rightarrow\\; x = ${r1}\\ \\text{o}\\ x = ${r2}` }] };
};

const quadIneq: Family = r => {
  const r1 = r.int(-4, 2), r2 = r1 + r.int(2, 5), strict = r.bool(0.4);
  const cs = [1, -(r1 + r2), r1 * r2];
  const pred = (x: number) => { const v = x * x + cs[1] * x + cs[2]; return strict ? v < 0 : v <= 0; };
  const ms = solve('Z', pred);
  return { family: 'quadIneq', domain: 'Z', tex: builder('Z', `${polyTex(cs)} ${lt(strict)} 0`), members: ms, pred,
    hint: 'Un trinomio con coeficiente principal positivo es negativo entre sus raíces.',
    explain: [{ text: 'Factorizamos y estudiamos el signo:', math: `${polyTex(cs)} = (${shift(r1)})(${shift(r2)})` },
      { text: `El producto es ${strict ? 'negativo' : 'menor o igual que cero'} cuando $x$ está entre las raíces${strict ? ' (sin incluirlas)' : ' (incluidas)'}:`, math: `${r1} ${lt(strict)} x ${lt(strict)} ${r2}` }] };
};

const cubic: Family = r => {
  const k = r.int(1, 4), c = k * k;
  const dom: Domain = r.bool(0.3) ? 'N' : 'Z';
  const pred = (x: number) => x * x * x === c * x;
  const ms = solve(dom, pred);
  return { family: 'cubic', domain: dom, tex: builder(dom, `x^{3} = ${c === 1 ? '' : c}x`), members: ms, pred,
    hint: 'No divida entre $x$: se perdería la solución $x = 0$. Factorice.',
    explain: [{ text: 'Pasamos todo a un lado y factorizamos:', math: `x^{3} - ${c === 1 ? '' : c}x = x(x - ${k})(x + ${k}) = 0 \\;\\Rightarrow\\; x \\in \\{-${k}, 0, ${k}\\}` },
      ...(dom === 'N' ? [{ text: `En $\\mathbb{N}$ solo es válido $${k}$ (ni $0$ ni $-${k}$ son naturales).` }] : [])] };
};

const combo: Family = r => {
  if (r.bool()) {
    const n = r.pick([12, 18, 20, 24, 30, 36]);
    const pred = (x: number) => n % x === 0 && x % 2 === 0;
    const ms = solve('N', pred);
    return { family: 'combo', domain: 'N', tex: builder('N', `x \\text{ es divisor de } ${n} \\text{ y es par}`), members: ms, pred,
      hint: `Liste primero los divisores de $${n}$ y después quédese con los pares.`,
      explain: [{ text: `Divisores de $${n}$:`, math: listTex(solve('N', x => n % x === 0)) }, { text: 'De ellos, los pares:' }] };
  }
  const c = r.int(10, 40);
  const pred = (x: number) => x * x < c && Math.abs(x % 2) === 1;
  const ms = solve('Z', pred);
  return { family: 'combo', domain: 'Z', tex: builder('Z', `x^{2} < ${c} \\text{ y } x \\text{ es impar}`), members: ms, pred,
    hint: 'Resuelva primero $x^2 < c$ y después filtre los impares.',
    explain: [{ text: `Enteros con $x^2 < ${c}$:`, math: listTex(solve('Z', x => x * x < c)) }, { text: 'De ellos, los impares:' }] };
};

/** Descripción por imagen: \{f(k) \mid k \in \mathbb{Z},\ a \le k \le b\}. */
const image: Family = (r, d) => {
  const fs: [string, (k: number) => number][] = d === 3
    ? [['k^{2}', k => k * k], ['k^{2} - 1', k => k * k - 1], ['k^{2} + k', k => k * k + k], ['\\left|k\\right| + 1', k => Math.abs(k) + 1]]
    : [['2k + 1', k => 2 * k + 1], ['2k', k => 2 * k], ['3k - 1', k => 3 * k - 1], ['k + 4', k => k + 4], ['5k', k => 5 * k]];
  const [ft, f] = r.pick(fs);
  const a = d === 3 ? r.int(-3, -1) : r.int(-2, 1), b = a + r.int(3, d === 3 ? 5 : 4);
  const ks: number[] = []; for (let k = a; k <= b; k++) ks.push(k);
  const ms = uniqSorted(ks.map(f));
  const repeated = ms.length < ks.length;
  return { family: 'image', domain: 'Z', tex: `\\{${ft} \\mid k \\in \\mathbb{Z},\\ ${a} \\le k \\le ${b}\\}`, members: ms,
    hint: 'Sustituya cada valor de $k$ y recuerde que en un conjunto no se repiten elementos.',
    explain: [{ text: 'Sustituimos cada valor de $k$:', math: ks.map(k => `${k}\\mapsto ${f(k)}`).join(',\\quad ') },
      ...(repeated ? [{ text: 'Algunos valores se repiten; en un conjunto cada elemento aparece una sola vez.' }] : [])] };
};

/** Familias por nombre (coincide con `Described.family`). */
export const FAMILY: Record<string, Family> = { interval, multiples, divisors, parity, primes, squares, absval, quadEq, quadIneq, cubic, combo, image };

/** Familias por nivel de dificultad. */
export const FAMILIES: Record<Difficulty, Family[]> = {
  1: [interval, multiples, divisors, parity],
  2: [primes, squares, absval, quadEq, image],
  3: [quadIneq, cubic, combo, quadEq, image, squares],
};

/** Genera una descripción con entre `min` y `max` elementos. */
export function describe(r: Rng, d: Difficulty, min = 1, max = 12, pool = FAMILIES[d]): Described {
  let last: Described | null = null;
  for (let i = 0; i < 100; i++) {
    const x = r.pick(pool)(r, d);
    last = x;
    if (x.members.length >= min && x.members.length <= max) return x;
  }
  return last!;
}

export const sameSet = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);
