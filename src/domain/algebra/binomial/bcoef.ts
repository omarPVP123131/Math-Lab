// Números combinatorios: valores, regla de Pascal, ecuaciones con factoriales y con números
// combinatorios, sumas de una fila del triángulo de Pascal, identidades clásicas y tres coeficientes
// consecutivos en una razón dada.
import { Q } from '../../../core/numbers/rational';
import type { Rng } from '../../rng';
import type { Exercise, Generator, Step, Trap } from '../../types';
import { meta } from '../../shared';
import { binom, C, Cq, distinct, fact, gcd, q } from './binom';

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;

export const binomCoef: Generator = {
  id: 'bn-coef', topic: 'binomial', title: 'Números combinatorios',
  description: 'Valores de C(n, k) y regla de Pascal, ecuaciones con factoriales y con números combinatorios, sumas de una fila del triángulo de Pascal, identidades y coeficientes consecutivos en una razón.',
  generate(r, d, seed) {
    const base = { ...meta(this, seed, d) };
    const k = r.int(0, 2);
    if (d === 1) return k === 0 ? value(r, base) : k === 1 ? pascal(r, base) : factorialEq(r, base);
    if (d === 2) return k === 0 ? ratioEq(r, base) : k === 1 ? quadEq(r, base) : rowSums(r, base);
    return k === 0 ? allK(r, base) : k === 1 ? identity(r, base) : ratio3(r, base);
  },
};

const FORMULA = `\\binom{n}{k} = \\frac{n!}{k!\\,(n-k)!} = \\frac{n\\,(n-1)\\cdots(n-k+1)}{k!}`;

/** n(n−1)…(n−k+1) como producto en LaTeX. */
const falling = (n: number, k: number) => Array.from({ length: k }, (_, i) => n - i).join('\\cdot ');

/** Básico: valor de C(n, k), con simetría cuando k es grande. */
function value(r: Rng, base: Base): Exercise {
  for (;;) {
    const n = r.int(7, 18), k = r.int(2, n - 2), kk = Math.min(k, n - k), v = C(n, k);
    if (v > 50000n || (k <= n / 2 && r.bool(0.35))) continue; // favorece k > n/2, donde la simetría ahorra trabajo
    const perm = Q.of(fact(n) / fact(n - kk));
    const traps: Trap<Q>[] = [
      { value: perm, message: `Ese producto cuenta las ordenaciones (variaciones); falta dividir entre $${kk}! = ${fact(kk)}$, porque en una combinación el orden no importa.` },
      { value: Q.of(fact(n) / fact(kk)), message: `Falta dividir también entre $${n - kk}!$: $\\binom{n}{k} = \\frac{n!}{k!\\,(n-k)!}$.` },
    ];
    const steps: Step[] = [];
    if (kk !== k) steps.push({ text: `Por simetría, $\\binom{n}{k} = \\binom{n}{n-k}$: elegir los $${k}$ que entran es lo mismo que elegir los $${n - k}$ que quedan fuera, y así hay menos factores.`, math: `${binom(n, k)} = ${binom(n, kk)}` });
    steps.push({ text: 'Se usa la forma abreviada de la fórmula (los factores de $(n-k)!$ se cancelan):', math: FORMULA });
    steps.push({ text: `En el numerador quedan $${kk}$ factores que empiezan en $${n}$ y bajan de uno en uno:`, math: `${binom(n, kk)} = \\frac{${falling(n, kk)}}{${falling(kk, kk)}} = \\frac{${perm.tex()}}{${fact(kk)}} = ${v}` });
    return {
      ...base,
      prompt: `Calcula el número combinatorio $${binom(n, k)}$.`,
      answer: { kind: 'number', value: Q.of(v), label: `$${binom(n, k)}$`, traps: distinct(Q.of(v), traps) },
      answerTex: v.toString(),
      hints: [kk !== k ? `Usa la simetría $${binom(n, k)} = ${binom(n, n - k)}$.` : 'Escribe solo los factores que no se cancelan.', `$\\binom{n}{k} = \\frac{n\\,(n-1)\\cdots(n-k+1)}{k!}$`],
      steps,
    };
  }
}

/** Básico: regla de Pascal (una o dos veces). */
function pascal(r: Rng, base: Base): Exercise {
  for (;;) {
    const twice = r.bool(0.35), n = r.int(8, 16), k = r.int(twice ? 2 : 1, n - (twice ? 3 : 2));
    if (twice) {
      // C(n,k−1) + 2C(n,k) + C(n,k+1) = C(n+2,k+1)
      const v = C(n + 2, k + 1);
      if (v > 200000n) continue;
      const traps: Trap<Q>[] = [
        { value: Cq(n + 1, k + 1), message: 'Has aplicado la regla de Pascal una sola vez; el resultado se puede volver a sumar.' },
        { value: Cq(n + 2, k), message: `Revisa el índice de abajo: al sumar $\\binom{n}{j} + \\binom{n}{j+1}$ queda el **mayor** de los dos, $\\binom{n+1}{j+1}$.` },
      ];
      return {
        ...base,
        prompt: `Calcula, aplicando la regla de Pascal, $${binom(n, k - 1)} + 2${binom(n, k)} + ${binom(n, k + 1)}$.`,
        answer: { kind: 'number', value: Q.of(v), traps: distinct(Q.of(v), traps) },
        answerTex: v.toString(),
        hints: ['Escribe $2\\binom{n}{k}$ como $\\binom{n}{k} + \\binom{n}{k}$ y agrupa por parejas.', 'Regla de Pascal: $\\binom{n}{j} + \\binom{n}{j+1} = \\binom{n+1}{j+1}$.'],
        steps: [
          { text: 'Regla de Pascal: dos números combinatorios vecinos de la misma fila suman el que está debajo de ambos:', math: `\\binom{n}{j} + \\binom{n}{j+1} = \\binom{n+1}{j+1}` },
          { text: 'Se separa el término central en dos y se agrupan las parejas:', math: `\\left(${binom(n, k - 1)} + ${binom(n, k)}\\right) + \\left(${binom(n, k)} + ${binom(n, k + 1)}\\right) = ${binom(n + 1, k)} + ${binom(n + 1, k + 1)}` },
          { text: 'Se aplica la regla otra vez:', math: `${binom(n + 1, k)} + ${binom(n + 1, k + 1)} = ${binom(n + 2, k + 1)}` },
          { text: 'Y se calcula:', math: `${binom(n + 2, k + 1)} = ${binom(n + 2, Math.min(k + 1, n + 1 - k))} = \\frac{${falling(n + 2, Math.min(k + 1, n + 1 - k))}}{${falling(Math.min(k + 1, n + 1 - k), Math.min(k + 1, n + 1 - k))}} = ${v}` },
        ],
      };
    }
    const v = C(n + 1, k + 1), kk = Math.min(k + 1, n - k);
    if (v > 100000n) continue;
    const traps: Trap<Q>[] = [
      { value: Cq(n + 1, k), message: `Revisa el índice de abajo: el resultado es $\\binom{n+1}{k+1}$, el **mayor** de los dos índices.` },
      { value: Cq(2 * n, 2 * k + 1), message: 'Los números combinatorios no se suman sumando sus índices; se usa la regla de Pascal.' },
    ];
    return {
      ...base,
      prompt: `Calcula, aplicando la regla de Pascal, $${binom(n, k)} + ${binom(n, k + 1)}$.`,
      answer: { kind: 'number', value: Q.of(v), traps: distinct(Q.of(v), traps) },
      answerTex: v.toString(),
      hints: ['Los dos números combinatorios son vecinos en la fila $n$ del triángulo de Pascal.', 'Regla de Pascal: $\\binom{n}{k} + \\binom{n}{k+1} = \\binom{n+1}{k+1}$.'],
      steps: [
        { text: 'Regla de Pascal: en el triángulo, cada número es la suma de los dos que tiene encima:', math: `${binom(n, k)} + ${binom(n, k + 1)} = ${binom(n + 1, k + 1)}` },
        { text: 'Se calcula el resultado (con la simetría si conviene):', math: `${binom(n + 1, k + 1)} = ${binom(n + 1, kk)} = \\frac{${falling(n + 1, kk)}}{${falling(kk, kk)}} = ${v}` },
      ],
    };
  }
}

/** Básico: ecuación con un cociente de factoriales que se reduce a una de segundo grado. */
function factorialEq(r: Rng, base: Base): Exercise {
  const n = r.int(4, 30), form = r.int(0, 2);
  // forma 0: (n+2)!/n! = (n+1)(n+2); 1: n!/(n−2)! = n(n−1); 2: (n+1)!/(n−1)! = (n+1)n
  const [lhs, f1, f2, prod] = form === 0 ? [`\\frac{(n+2)!}{n!}`, 'n + 1', 'n + 2', (n + 1) * (n + 2)]
    : form === 1 ? [`\\frac{n!}{(n-2)!}`, 'n', 'n - 1', n * (n - 1)]
    : [`\\frac{(n+1)!}{(n-1)!}`, 'n + 1', 'n', (n + 1) * n];
  // ecuación n² + b n + c = 0
  const [b, c] = form === 0 ? [3, 2 - prod] : form === 1 ? [-1, -prod] : [1, -prod];
  const disc = b * b - 4 * c, s = Math.round(Math.sqrt(disc));
  const other = (-b - s) / 2;
  const poly = `n^{2} ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}n ${c < 0 ? '-' : '+'} ${Math.abs(c)} = 0`;
  return {
    ...base,
    prompt: `Halla el número natural $n$ que cumple $${lhs} = ${prod}$.`,
    answer: { kind: 'number', value: q(n), label: '$n$', traps: distinct(q(n), [{ value: q(other), message: 'Esa raíz es negativa; $n$ debe ser un número natural (el factorial solo está definido para naturales).' }]) },
    answerTex: String(n),
    hints: ['Escribe el factorial mayor como producto hasta llegar al menor: $(m+1)! = (m+1)\\cdot m!$.', 'Queda una ecuación de segundo grado; quédate con la raíz natural.'],
    steps: [
      { text: 'El factorial mayor contiene al menor, que se cancela:', math: `${lhs} = (${f1})(${f2})` },
      { text: 'Se iguala y se desarrolla:', math: `(${f1})(${f2}) = ${prod} \\quad\\Rightarrow\\quad ${poly}` },
      { text: 'Se resuelve la ecuación de segundo grado:', math: `n = \\frac{${-b} \\pm \\sqrt{${disc}}}{2} = \\frac{${-b} \\pm ${s}}{2}, \\qquad n = ${(-b + s) / 2} \\text{ o } n = ${other}` },
      { text: `Solo vale la raíz natural: $n = ${n}$. Comprobación: $(${f1.replace(/n/g, String(n))})(${f2.replace(/n/g, String(n))}) = ${prod}$.` },
    ],
  };
}

/** Intermedio: C(n, k+1) = c·C(n, k), con c racional. */
function ratioEq(r: Rng, base: Base): Exercise {
  for (;;) {
    const k = r.int(1, 6), n = r.int(k + 3, 30);
    const c = q(n - k, k + 1);
    if (c.isOne()) continue;
    const cTex = c.tex();
    const traps: Trap<Q>[] = [
      { value: c.mul(q(k + 1)), message: `Del cociente $\\frac{n - ${k}}{${k + 1}}$ se despeja $n - ${k}$; falta sumar $${k}$.` },
      { value: c.mul(q(k)).add(q(k)), message: `El cociente es $\\frac{n - k}{k + 1}$ con $k = ${k}$: el denominador es $${k + 1}$, no $${k}$.` },
    ];
    return {
      ...base,
      prompt: `Halla el número natural $n$ que cumple $${binom('n', k + 1)} = ${cTex}\\,${binom('n', k)}$.`,
      answer: { kind: 'number', value: q(n), label: '$n$', traps: distinct(q(n), traps) },
      answerTex: String(n),
      hints: ['Divide ambos lados entre $\\binom{n}{k}$.', '$\\dfrac{\\binom{n}{k+1}}{\\binom{n}{k}} = \\dfrac{n-k}{k+1}$.'],
      steps: [
        { text: 'El cociente de dos números combinatorios vecinos es sencillo: casi todos los factores se cancelan.', math: `\\frac{${binom('n', k + 1)}}{${binom('n', k)}} = \\frac{\\frac{n!}{${k + 1}!\\,(n-${k + 1})!}}{\\frac{n!}{${k}!\\,(n-${k})!}} = \\frac{n - ${k}}{${k + 1}}` },
        { text: 'Se iguala al dato y se despeja:', math: `\\frac{n - ${k}}{${k + 1}} = ${cTex} \\quad\\Rightarrow\\quad n - ${k} = ${c.mul(q(k + 1)).tex()} \\quad\\Rightarrow\\quad n = ${n}` },
        { text: `Comprobación: $${binom(n, k + 1)} = ${C(n, k + 1)}$ y $${cTex}\\cdot ${binom(n, k)} = ${cTex}\\cdot ${C(n, k)} = ${C(n, k + 1)}$.` },
      ],
    };
  }
}

/** Intermedio: ecuaciones de segundo grado con números combinatorios. */
function quadEq(r: Rng, base: Base): Exercise {
  const n = r.int(5, 45), form = r.int(0, 3);
  // forma 0: C(n,2) = m; 1: C(n,n−2) = m; 2: C(n,1) + C(n,2) = m; 3: C(n+1,2) = m (con n+1)
  const m = form === 2 ? (n * (n + 1)) / 2 : form === 3 ? ((n + 1) * n) / 2 : (n * (n - 1)) / 2;
  const lhs = form === 0 ? binom('n', 2) : form === 1 ? binom('n', 'n-2') : form === 2 ? `${binom('n', 1)} + ${binom('n', 2)}` : binom('n+1', 2);
  const expr = form === 0 || form === 1 ? 'n(n - 1)' : 'n(n + 1)';
  const sign = form === 0 || form === 1 ? -1 : 1; // n² ± n − 2m = 0
  const disc = 1 + 8 * m, s = Math.round(Math.sqrt(disc));
  const neg = sign < 0 ? (1 - s) / 2 : (-1 - s) / 2;
  const pre: Step[] = form === 1 ? [{ text: 'Por simetría, $\\binom{n}{n-2} = \\binom{n}{2}$.' }]
    : form === 2 ? [{ text: 'Se escribe cada número combinatorio con la fórmula:', math: `${binom('n', 1)} + ${binom('n', 2)} = n + \\frac{n(n-1)}{2} = \\frac{n(n+1)}{2}` }]
    : form === 3 ? [{ text: 'Con $n + 1$ arriba:', math: `${binom('n+1', 2)} = \\frac{(n+1)\\,n}{2}` }] : [];
  return {
    ...base,
    prompt: `Halla el número natural $n$ que cumple $${lhs} = ${m}$.`,
    answer: { kind: 'number', value: q(n), label: '$n$', traps: distinct(q(n), [{ value: q(neg), message: '$n$ debe ser natural: la raíz negativa no vale.' }, { value: q(m * 2), message: 'Falta resolver la ecuación: ese número es $n(n \\pm 1)$, no $n$.' }]) },
    answerTex: String(n),
    hints: ['$\\binom{n}{2} = \\dfrac{n(n-1)}{2}$.', 'Queda una ecuación de segundo grado en $n$.'],
    steps: [
      ...pre,
      { text: 'Se plantea la ecuación:', math: `\\frac{${expr}}{2} = ${m} \\quad\\Rightarrow\\quad n^{2} ${sign < 0 ? '-' : '+'} n - ${2 * m} = 0` },
      { text: 'Se resuelve:', math: `n = \\frac{${sign < 0 ? '1' : '-1'} \\pm \\sqrt{1 + ${8 * m}}}{2} = \\frac{${sign < 0 ? '1' : '-1'} \\pm ${s}}{2}, \\qquad n = ${n} \\text{ o } n = ${neg}` },
      { text: `Solo vale el natural: $n = ${n}$.` },
    ],
  };
}

/** Intermedio: sumas de una fila del triángulo de Pascal. */
function rowSums(r: Rng, base: Base): Exercise {
  const n = r.int(6, 20), form = r.int(0, 5), N = 2n ** BigInt(n);
  const all = `${binom(n, 0)} + ${binom(n, 1)} + ${binom(n, 2)} + \\cdots + ${binom(n, n)}`;
  const ALL = { text: 'Con $a = b = 1$ en el teorema del binomio, la fila completa suma $2^{n}$:', math: `(1 + 1)^{${n}} = ${all} = 2^{${n}} = ${N}` };
  const ALT = { text: 'Con $a = 1$, $b = -1$, los de lugar par y los de lugar impar suman lo mismo:', math: `(1 - 1)^{${n}} = ${binom(n, 0)} - ${binom(n, 1)} + ${binom(n, 2)} - \\cdots = 0` };
  let prompt: string, v: bigint, traps: Trap<Q>[], steps: Step[];
  if (form === 0) {
    v = N; prompt = `Calcula $${all}$.`;
    traps = [{ value: Q.of(N - 1n), message: 'Ese valor deja fuera un sumando: la fila empieza en $\\binom{n}{0} = 1$.' }, { value: q(n * n), message: 'La suma de la fila $n$ es $2^{n}$, no $n^{2}$.' }];
    steps = [ALL];
  } else if (form === 1 || form === 2) {
    v = N / 2n;
    const even = form === 1;
    prompt = even ? `Calcula $${binom(n, 0)} + ${binom(n, 2)} + ${binom(n, 4)} + \\cdots$ (todos los de índice inferior par de la fila $${n}$).`
      : `Calcula $${binom(n, 1)} + ${binom(n, 3)} + ${binom(n, 5)} + \\cdots$ (todos los de índice inferior impar de la fila $${n}$).`;
    traps = [{ value: Q.of(N), message: 'Esa es la suma de toda la fila; aquí solo entra la mitad de los sumandos.' }, { value: Q.of(N / 2n - 1n), message: 'Los de lugar par y los de lugar impar suman **exactamente** lo mismo, $2^{n-1}$.' }];
    steps = [ALL, ALT, { text: `Así que cada mitad vale la mitad del total:`, math: `\\frac{2^{${n}}}{2} = 2^{${n - 1}} = ${v}` }];
  } else if (form === 3) {
    v = N - 2n;
    prompt = `Calcula $${binom(n, 1)} + ${binom(n, 2)} + \\cdots + ${binom(n, n - 1)}$.`;
    traps = [{ value: Q.of(N - 1n), message: `Faltan **dos** sumandos de la fila completa: $\\binom{${n}}{0}$ y $\\binom{${n}}{${n}}$, que valen $1$ cada uno.` }, { value: Q.of(N), message: 'Esa es la fila completa; aquí faltan el primero y el último.' }];
    steps = [ALL, { text: `Se restan los dos extremos, $${binom(n, 0)} = ${binom(n, n)} = 1$:`, math: `2^{${n}} - 2 = ${v}` }];
  } else if (form === 5) {
    v = N - BigInt(n) - 1n;
    prompt = `Calcula $${binom(n, 2)} + ${binom(n, 3)} + \\cdots + ${binom(n, n)}$.`;
    traps = [{ value: Q.of(N - 2n), message: `El sumando que falta al principio es $\\binom{${n}}{1} = ${n}$, no $1$.` }, { value: Q.of(N - 1n), message: `Faltan dos sumandos de la fila completa: $\\binom{${n}}{0} = 1$ y $\\binom{${n}}{1} = ${n}$.` }];
    steps = [ALL, { text: `Se restan los dos primeros sumandos de la fila, $${binom(n, 0)} = 1$ y $${binom(n, 1)} = ${n}$:`, math: `2^{${n}} - 1 - ${n} = ${v}` }];
  } else {
    v = BigInt(n);
    prompt = `La suma $\\binom{n}{0} + \\binom{n}{1} + \\cdots + \\binom{n}{n}$ vale $${N}$. Halla $n$.`;
    traps = [{ value: Q.of(N / 2n), message: 'Esa es la mitad de la suma, no $n$: la suma de la fila $n$ es $2^{n}$.' }];
    steps = [{ text: 'La fila $n$ del triángulo de Pascal suma $2^{n}$ (teorema del binomio con $a = b = 1$):', math: `(1+1)^{n} = \\binom{n}{0} + \\binom{n}{1} + \\cdots + \\binom{n}{n} = 2^{n}` }, { text: 'Se busca la potencia de $2$:', math: `2^{n} = ${N} = 2^{${n}} \\quad\\Rightarrow\\quad n = ${n}` }];
  }
  return {
    ...base, prompt,
    answer: { kind: 'number', value: Q.of(v), label: form === 4 ? '$n$' : undefined, traps: distinct(Q.of(v), traps) },
    answerTex: v.toString(),
    hints: ['Sustituye $a = b = 1$ en $(a + b)^{n} = \\sum_{k=0}^{n} \\binom{n}{k}\\, a^{n-k} b^{k}$.', form === 1 || form === 2 ? 'Prueba también con $a = 1$, $b = -1$.' : 'La fila completa suma $2^{n}$.'],
    steps,
  };
}

/** Avanzado: todos los k con C(N, ak + b) = C(N, ck + d). */
function allK(r: Rng, base: Base): Exercise {
  for (;;) {
    const N = r.int(10, 30), a = r.pick([1, 2, 3]), c = r.pick([1, 2, 3]), b = r.int(-2, 6), d = r.int(-2, 6);
    if (a === c && b === d) continue;
    const idx = (k: number) => [a * k + b, c * k + d];
    const cands = [a === c ? null : q(d - b, a - c), q(N - b - d, a + c)];
    const ok = (k: Q | null): boolean => !!k && k.isInt() && k.sign() >= 0 && idx(Number(k.n)).every(i => i >= 0 && i <= N);
    const sols = [...new Set((cands.filter(ok) as Q[]).map(k => Number(k.n)))].sort((u, v) => u - v);
    if (!sols.length) continue;
    if (sols.length < 2 && r.bool(0.5)) continue; // favorece dos soluciones válidas, pero deja casos con una descartada
    const L = (x: number, y: number) => `${x === 1 ? '' : x}k ${y < 0 ? `- ${-y}` : y > 0 ? `+ ${y}` : ''}`.trim();
    const p = L(a, b), s = L(c, d);
    const why = (k: Q) => (!k.isInt() ? 'no es entero' : k.sign() < 0 ? 'es negativo' : `da un índice fuera de $0, \\dots, ${N}$`);
    const [k1, k2] = cands;
    const steps: Step[] = [
      { text: `Dos números combinatorios de la misma fila son iguales solo si sus índices inferiores son iguales o suman $${N}$ (simetría $\\binom{n}{j} = \\binom{n}{n-j}$):`, math: `${binom(N, p)} = ${binom(N, s)} \\quad\\Rightarrow\\quad ${p} = ${s} \\quad\\text{o}\\quad (${p}) + (${s}) = ${N}` },
      !k1 ? { text: `Primer caso: $${p} = ${s}$ no tiene solución, porque $${b} \\ne ${d}$.` }
        : { text: 'Primer caso, índices iguales:', math: `${p} = ${s} \\quad\\Rightarrow\\quad k = \\frac{${d - b}}{${a - c}}${k1.isInt() || k1.tex() !== `\\frac{${d - b}}{${a - c}}` ? ` = ${k1.tex()}` : ''}` },
      { text: 'Segundo caso, índices que suman la fila:', math: `${a + c}k ${b + d < 0 ? `- ${-(b + d)}` : `+ ${b + d}`} = ${N} \\quad\\Rightarrow\\quad k = \\frac{${N - b - d}}{${a + c}}${k2!.isInt() || k2!.tex() !== `\\frac{${N - b - d}}{${a + c}}` ? ` = ${k2!.tex()}` : ''}` },
    ];
    for (const k of cands) if (k && !ok(k) && !(k.isInt() && sols.includes(Number(k.n)))) steps.push({ text: `Se descarta $k = ${k.tex()}$: ${why(k)}.` });
    if (k1 && k2 && k1.eq(k2)) steps.push({ text: 'Los dos casos dan el mismo valor.' });
    steps.push({ text: 'Comprobación de los índices:', math: sols.map(k => `k = ${k}:\\ ${binom(N, idx(k)[0])} = ${binom(N, idx(k)[1])}`).join(',\\qquad ') });
    const vals = sols.map(k => q(k));
    return {
      ...base,
      prompt: `Halla todos los enteros $k \\ge 0$ que cumplen $${binom(N, p)} = ${binom(N, s)}$. Escríbelos de menor a mayor.`,
      answer: { kind: 'sequence', values: vals, label: 'Valores de $k$' },
      answerTex: vals.map(v => v.tex()).join(',\\ '),
      hints: ['Hay dos maneras de que $\\binom{n}{j} = \\binom{n}{m}$: que $j = m$ o que $j + m = n$.', 'Comprueba que cada solución es un entero y que los dos índices quedan entre $0$ y la fila.'],
      steps,
    };
  }
}

/** Avanzado: identidades clásicas aplicadas a una fila concreta. */
function identity(r: Rng, base: Base): Exercise {
  const form = r.int(0, 3);
  if (form === 0) {
    const n = r.int(5, 14), v = BigInt(n) * 2n ** BigInt(n - 1);
    return {
      ...base,
      prompt: 'Calcula la suma:',
      display: `${binom(n, 1)} + 2${binom(n, 2)} + 3${binom(n, 3)} + \\cdots + ${n}${binom(n, n)}`,
      answer: { kind: 'number', value: Q.of(v), traps: distinct(Q.of(v), [{ value: Q.of(2n ** BigInt(n)), message: 'Esa es la suma de la fila sin los factores $k$.' }, { value: Q.of(BigInt(n) * 2n ** BigInt(n)), message: `Revisa el exponente: tras sacar el factor $${n}$ queda la fila $${n - 1}$, que suma $2^{${n - 1}}$.` }]) },
      answerTex: v.toString(),
      hints: ['Cada sumando es $k\\binom{n}{k}$. Escribe $k\\binom{n}{k} = n\\binom{n-1}{k-1}$.', 'Saca factor común $n$: queda la suma de la fila $n - 1$.'],
      steps: [
        { text: 'Cada sumando se simplifica (elegir un comité de $k$ con presidente: primero el presidente, luego los demás):', math: `k\\binom{n}{k} = k\\cdot\\frac{n!}{k!\\,(n-k)!} = n\\cdot\\frac{(n-1)!}{(k-1)!\\,(n-k)!} = n\\binom{n-1}{k-1}` },
        { text: `Se saca factor común $${n}$:`, math: `\\sum_{k=1}^{${n}} k${binom(n, 'k')} = ${n}\\sum_{k=1}^{${n}} ${binom(n - 1, 'k-1')} = ${n}\\cdot 2^{${n - 1}}` },
        { text: 'Resultado:', math: `${n}\\cdot ${2 ** (n - 1)} = ${v}` },
      ],
    };
  }
  if (form === 1) {
    const n = r.int(4, 10), v = C(2 * n, n);
    return {
      ...base,
      prompt: 'Calcula la suma de los cuadrados de toda una fila del triángulo de Pascal:',
      display: `${binom(n, 0)}^{2} + ${binom(n, 1)}^{2} + ${binom(n, 2)}^{2} + \\cdots + ${binom(n, n)}^{2}`,
      answer: { kind: 'number', value: Q.of(v), traps: distinct(Q.of(v), [{ value: Q.of(4n ** BigInt(n)), message: 'La suma de los cuadrados no es el cuadrado de la suma: $(2^{n})^{2}$ incluye también los productos cruzados.' }]) },
      answerTex: v.toString(),
      hints: [`Por simetría, $${binom(n, 'k')}^{2} = ${binom(n, 'k')}${binom(n, `${n}-k`)}$.`, `Piensa en el coeficiente de $x^{${n}}$ en $(1+x)^{${n}}(1+x)^{${n}} = (1+x)^{${2 * n}}$.`],
      steps: [
        { text: 'Por simetría, cada cuadrado es un producto de dos números combinatorios cuyos índices suman la fila:', math: `${binom(n, 'k')}^{2} = ${binom(n, 'k')}\\,${binom(n, `${n}-k`)}` },
        { text: `Esos productos son las formas de obtener $x^{${n}}$ al multiplicar dos desarrollos de $(1+x)^{${n}}$: un factor aporta $x^{k}$ y el otro $x^{${n}-k}$. Así que la suma es el coeficiente de $x^{${n}}$ en el producto:`, math: `(1+x)^{${n}}(1+x)^{${n}} = (1+x)^{${2 * n}} \\quad\\Rightarrow\\quad \\sum_{k=0}^{${n}} ${binom(n, 'k')}^{2} = ${binom(2 * n, n)}` },
        { text: 'Se calcula:', math: `${binom(2 * n, n)} = \\frac{${falling(2 * n, n)}}{${n}!} = ${v}` },
      ],
    };
  }
  if (form === 2) {
    const n = r.int(4, 10), a = r.pick([2, 3, 2, 4]), v = BigInt(1 + a) ** BigInt(n);
    return {
      ...base,
      prompt: 'Calcula la suma:',
      display: `${binom(n, 0)} + ${a}${binom(n, 1)} + ${a * a}${binom(n, 2)} + ${a ** 3}${binom(n, 3)} + \\cdots + ${a}^{${n}}${binom(n, n)}`,
      answer: { kind: 'number', value: Q.of(v), traps: distinct(Q.of(v), [{ value: Q.of(BigInt(a) ** BigInt(n) * 2n ** BigInt(n)), message: `No se puede sacar $${a}^{k}$ como factor común: cambia en cada sumando.` }, { value: Q.of(BigInt(a) ** BigInt(n)), message: 'Falta el $1$ del binomio: cada sumando es $\\binom{n}{k}\\,1^{n-k}\\,a^{k}$.' }]) },
      answerTex: v.toString(),
      hints: [`Cada sumando es $${binom(n, 'k')}\\,${a}^{k}$.`, `Compara con el teorema del binomio para $(1 + ${a})^{${n}}$.`],
      steps: [
        { text: 'Cada sumando tiene la forma de un término del binomio con $a = 1$:', math: `${binom(n, 'k')}\\,${a}^{k} = ${binom(n, 'k')}\\,1^{${n}-k}\\,${a}^{k}` },
        { text: 'Así que la suma es el desarrollo completo de un binomio:', math: `\\sum_{k=0}^{${n}} ${binom(n, 'k')}\\,${a}^{k} = (1 + ${a})^{${n}} = ${1 + a}^{${n}} = ${v}` },
      ],
    };
  }
  // fórmula del palo de hockey: C(k,k) + C(k+1,k) + … + C(m,k) = C(m+1,k+1)
  const k = r.pick([2, 3, 2]), m = r.int(k + 5, k === 2 ? 20 : 15), v = C(m + 1, k + 1);
  const terms = `${binom(k, k)} + ${binom(k + 1, k)} + ${binom(k + 2, k)} + \\cdots + ${binom(m, k)}`;
  return {
    ...base,
    prompt: 'Calcula la suma (de una misma columna del triángulo de Pascal):',
    display: terms,
    answer: { kind: 'number', value: Q.of(v), traps: distinct(Q.of(v), [{ value: Cq(m + 1, k), message: `Revisa el índice de abajo del resultado: es $${k + 1}$, uno más que el de la columna.` }, { value: Cq(m, k + 1), message: `Revisa la fila del resultado: es $${m + 1}$, una más que la del último sumando.` }]) },
    answerTex: v.toString(),
    hints: [`Sustituye $${binom(k, k)}$ por $${binom(k + 1, k + 1)}$ (los dos valen $1$) y aplica la regla de Pascal.`, 'Cada aplicación de la regla absorbe el sumando siguiente.'],
    steps: [
      { text: `Se cambia el primer sumando por otro igual, $${binom(k, k)} = ${binom(k + 1, k + 1)} = 1$, y se suma con el siguiente por la regla de Pascal:`, math: `${binom(k + 1, k + 1)} + ${binom(k + 1, k)} = ${binom(k + 2, k + 1)}` },
      { text: 'El resultado se suma con el siguiente sumando, y así sucesivamente:', math: `${binom(k + 2, k + 1)} + ${binom(k + 2, k)} = ${binom(k + 3, k + 1)}, \\quad \\dots, \\quad ${binom(m, k + 1)} + ${binom(m, k)} = ${binom(m + 1, k + 1)}` },
      { text: 'Se calcula:', math: `${binom(m + 1, k + 1)} = \\frac{${falling(m + 1, k + 1)}}{${k + 1}!} = ${v}` },
    ],
  };
}

/** Avanzado: tres números combinatorios consecutivos en una razón dada → n y k. */
function ratio3(r: Rng, base: Base): Exercise {
  for (;;) {
    const n = r.int(8, 60), k = r.int(2, n - 2);
    const [x, y, z] = [C(n, k - 1), C(n, k), C(n, k + 1)];
    const g = gcd(gcd(x, y), z), [a, b, c] = [x / g, y / g, z / g];
    if (c > 2000n || a > 2000n || b > 2000n || (a === b && b === c)) continue;
    const r1 = Q.of(b, a), r2 = Q.of(c, b);
    return {
      ...base,
      prompt: `Tres números combinatorios consecutivos de una misma fila, $\\binom{n}{k-1}$, $\\binom{n}{k}$ y $\\binom{n}{k+1}$, están en la razón $${a} : ${b} : ${c}$. Halla $n$ y $k$.`,
      answer: { kind: 'sequence', values: [q(n), q(k)], label: '$n,\\ k$ (en este orden)' },
      answerTex: `${n},\\ ${k}`,
      hints: ['Usa los cocientes de vecinos: $\\dfrac{\\binom{n}{k}}{\\binom{n}{k-1}} = \\dfrac{n-k+1}{k}$ y $\\dfrac{\\binom{n}{k+1}}{\\binom{n}{k}} = \\dfrac{n-k}{k+1}$.', 'Quedan dos ecuaciones lineales en $n$ y $k$.'],
      steps: [
        { text: 'El cociente de dos números combinatorios vecinos se simplifica:', math: `\\frac{\\binom{n}{k}}{\\binom{n}{k-1}} = \\frac{n-k+1}{k}, \\qquad \\frac{\\binom{n}{k+1}}{\\binom{n}{k}} = \\frac{n-k}{k+1}` },
        { text: 'Se igualan a los cocientes de la razón:', math: `\\frac{n-k+1}{k} = ${r1.tex()}, \\qquad \\frac{n-k}{k+1} = ${r2.tex()}` },
        { text: 'Se quitan denominadores; queda un sistema lineal:', math: `${r1.d === 1n ? 'n - k + 1' : `${r1.d}(n - k + 1)`} = ${r1.n === 1n ? '' : r1.n}k, \\qquad ${r2.d === 1n ? 'n - k' : `${r2.d}(n - k)`} = ${r2.n === 1n ? 'k + 1' : `${r2.n}(k + 1)`}` },
        { text: 'Se despeja $n$ de la primera y se sustituye en la segunda:', math: `n = ${q(r1.n + r1.d, r1.d).tex()}k - 1 \\quad\\Rightarrow\\quad k = ${k},\\ n = ${n}` },
        { text: 'Comprobación:', math: `${binom(n, k - 1)} : ${binom(n, k)} : ${binom(n, k + 1)} = ${x} : ${y} : ${z} = ${a} : ${b} : ${c}` },
      ],
    };
  }
}
