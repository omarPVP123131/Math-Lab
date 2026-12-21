// Programación 3, Unidad 6 (0.80.0): complejidad de algoritmos, el primer tema de estructuras de datos. Cuántas
// operaciones hace un algoritmo en función del tamaño n de los datos, y cómo crece ese número (notación O grande).
//
// - cx-count: una función cuenta(n) que regresa cuántas veces se ejecuta cont++: qué imprime el programa, la fórmula
//   exacta T(n) (un polinomio en n) y su orden. Un ciclo (básico); dos ciclos seguidos o uno dentro de otro (normal);
//   un ciclo interno que depende del externo, con sumas como 0 + 1 + … + (n - 1) (intermedio), y tres ciclos
//   (difícil). T(n) no se escribe a mano: se interpola con lo que regresa el intérprete para n = 1…4 y se comprueba
//   con n = 5…9.
// - cx-order: el orden de una función, de O(1) a O(2^n): ciclos con límite fijo, seguidos, anidados, que multiplican o
//   dividen el contador, que dependen del externo, con i·i <= n y funciones recursivas. Las trampas son las clásicas
//   (dos ciclos seguidos no son O(n²); un ciclo interno con límite fijo no multiplica por n; n + n/2 + n/4 + … es O(n)).
// - cx-time: comparar algoritmos con su orden: cuánto tarda con más datos (básico y normal), cuántos datos procesa en un
//   tiempo dado (intermedio) y desde qué n un algoritmo es mejor que otro (difícil). Sin programa.
//
// Los programas son los mismos en los cinco lenguajes (ciclos y funciones: C también los tiene).
import type { ChoiceOption, Exercise, Generator, ProofPart, Step, Trap } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { Q } from '../../core/numbers/rational';
import { Poly } from '../../core/numbers/poly';
import { bin, call, decl, fn, int, listingOf, print, ret, run, set, step, type Expr, type Func, type Program, type Stmt } from '../programming/lang';
import { c, choiceSpec, execStep, numberSpec, type Base } from '../programming/shared';

const v = (name: string): Expr => ({ k: 'var', name });
const N = v('n');
const forD = (x: string, from: Expr, cond: Expr, body: Stmt[], upd: Stmt = step(x)): Stmt => ({ k: 'for', init: decl('int', [x, from]), c: cond, upd, body });
const whileS = (cond: Expr, body: Stmt[]): Stmt => ({ k: 'while', c: cond, body });
const iff = (cond: Expr, then: Stmt[]): Stmt => ({ k: 'if', c: cond, then });
const inc = (k: number): Stmt => (k === 1 ? step('cont') : set('cont', int(k), '+='));
const incText = (k: number) => (k === 1 ? 'cont++' : `cont += ${k}`);
/** Elemento al azar sin la inclinación de SimpleRng.pick (que favorece al primero). */
const any = <T>(r: Rng, xs: readonly T[]): T => xs[Math.floor(r.next() * xs.length)];
const P = (...cs: (number | Q)[]) => new Poly(cs.map(x => (typeof x === 'number' ? Q.of(x) : x)));
const X = Poly.X;
const half = Q.of(1, 2);

const IDEA = `Para comparar algoritmos no se miden segundos (dependen de la computadora): se cuentan las operaciones que hacen en función del tamaño $n$ de los datos. $T(n)$ es ese número; aquí, cuántas veces se ejecuta ${c('cont++')} (o ${c('cont += 2')}, que suma 2).`;
const BIG_O = 'La notación O grande dice cómo crece $T(n)$ cuando $n$ es grande: se queda el término que más crece y se quita su constante. Así, $3n + 5$ es $O(n)$, $\\frac{n(n-1)}{2} = \\frac{1}{2}n^2 - \\frac{1}{2}n$ es $O(n^2)$ y $10$ es $O(1)$.';

/** Programa con la función `name(n)` y un main que imprime sus valores para cada n de `ns`. */
function progOf(f: Func, ns: number[]): Program {
  return { funcs: [f], main: ns.map(x => print(true, `${f.name}(${x}) = `, call(f.name, int(x)))) };
}
/** Lo que regresa la función para cada n (con el intérprete). */
function valuesOf(f: Func, ns: number[]): number[] {
  const out = run({ funcs: [f], main: ns.map(x => print(true, call(f.name, int(x)))) }, { maxSteps: 400000, maxDepth: 400 }).out;
  return out.trim().split('\n').map(Number);
}
/** Función de conteo: int cont = start; …; return cont. */
const counter = (body: Stmt[], start = 0, name = 'cuenta'): Func => fn(name, 'int', [['int', 'n']], [decl('int', ['cont', int(start)]), ...body, ret(v('cont'))]);

/** Polinomio que pasa por los puntos (Lagrange). */
function interpolate(xs: number[], ys: number[]): Poly {
  let p = Poly.ZERO;
  xs.forEach((xi, i) => {
    let term = Poly.const(Q.of(ys[i]));
    xs.forEach((xj, j) => { if (j !== i) term = term.mul(P(-xj, 1)).scale(Q.ONE.div(Q.of(xi - xj))); });
    p = p.add(term);
  });
  return p;
}
const evalN = (p: Poly, n: number) => p.eval(Q.of(n)).toNumber();
const texOf = (p: Poly) => p.tex('n');

// ── cx-count ───────────────────────────────────────────────────────────────────────────────────────

interface CountT {
  body: Stmt[];
  start: number;
  /** la fórmula que dice la explicación (se compara con la interpolada) */
  T: Poly;
  /** explicación de la fórmula (sin el resultado, que se agrega) */
  why: string;
  traps: Trap<Poly>[];
  /** valores de n más chicos (tres ciclos) */
  small?: boolean;
}

/** Un ciclo: i = a mientras i < n (o <=), con cont += k y cont empezando en s. */
function single(r: Rng): CountT {
  const [a, op, d] = any(r, [[0, '<', 0], [1, '<=', 0], [0, '<=', 1], [1, '<', -1]] as const);
  const k = any(r, [1, 1, 2, 3]), s = any(r, [0, 0, 1, 2]);
  const laps = P(d, 1), last = op === '<' ? 'n - 1' : 'n';
  const T = laps.scale(Q.of(k)).add(P(s));
  const traps: Trap<Poly>[] = [];
  if (d !== 0) traps.push({ value: X.scale(Q.of(k)).add(P(s)), message: `Cuenta bien las vueltas: ${c('i')} toma los valores ${a}, ${a + 1}, …, $${last}$, que son $${texOf(laps)}$, no $n$.` });
  if (k !== 1) traps.push({ value: laps.add(P(s)), message: `En cada vuelta ${c(incText(k))} suma ${k}, no 1.` });
  if (s !== 0) traps.push({ value: laps.scale(Q.of(k)), message: `${c('cont')} empieza en ${s}, no en 0: ese ${s} también está en el resultado.` });
  return {
    body: [forD('i', int(a), bin(op, v('i'), N), [inc(k)])], start: s, traps, T,
    why: `El ciclo da una vuelta por cada valor de ${c('i')}: ${a}, ${a + 1}, …, $${last}$, es decir, $${texOf(laps)}$ vueltas. En cada una ${c(incText(k))} suma ${k}${s ? `, y ${c('cont')} empieza en ${s}` : ''}: $T(n) = ${k === 1 ? '' : `${k}`}${k === 1 || d === 0 ? texOf(laps) : `(${texOf(laps)})`}${s ? ` + ${s}` : ''}$.`,
  };
}

/** Dos ciclos seguidos, o uno dentro de otro (con un límite que es n o un número fijo). */
function twoLoops(r: Rng): CountT {
  const kind = any(r, ['seq', 'seq', 'rect', 'rect', 'fixed', 'outer'] as const);
  if (kind === 'seq') {
    const k1 = any(r, [1, 1, 2]), k2 = any(r, [1, 2, 3]), [op2, d2] = any(r, [['<', 0], ['<', 0], ['<=', 1]] as const);
    const l2 = P(d2, 1), T = X.scale(Q.of(k1)).add(l2.scale(Q.of(k2)));
    return {
      body: [forD('i', int(0), bin('<', v('i'), N), [inc(k1)]), forD('j', int(0), bin(op2, v('j'), N), [inc(k2)])], start: 0, T,
      traps: [{ value: X.mul(l2).scale(Q.of(k1 * k2)), message: 'Los ciclos van uno después del otro, no uno dentro del otro: sus operaciones se suman, no se multiplican.' }, { value: X.add(l2), message: `Cada ciclo suma lo que dice su ${c('cont')}: ${c(incText(k1))} y ${c(incText(k2))}.` }],
      why: `Los dos ciclos van uno después del otro: el primero da $n$ vueltas con ${c(incText(k1))} ($${k1 === 1 ? '' : k1}n$) y el segundo $${texOf(l2)}$ vueltas con ${c(incText(k2))}. Se suman: $T(n) = ${k1 === 1 ? '' : k1}n + ${k2 === 1 ? '' : k2}${k2 === 1 || d2 === 0 ? texOf(l2) : `(${texOf(l2)})`}$.`,
    };
  }
  if (kind === 'rect') {
    const [op1, d1] = any(r, [['<', 0], ['<', 0], ['<=', 1]] as const), k = any(r, [1, 1, 2]);
    const l1 = P(d1, 1), T = l1.mul(X).scale(Q.of(k));
    return {
      body: [forD('i', int(0), bin(op1, v('i'), N), [forD('j', int(0), bin('<', v('j'), N), [inc(k)])])], start: 0, T,
      traps: [{ value: l1.add(X).scale(Q.of(k)), message: 'El ciclo de j está dentro del de i: por cada vuelta del de fuera, el de dentro da todas las suyas. Las vueltas se multiplican.' }],
      why: `El ciclo de ${c('i')} da $${texOf(l1)}$ vueltas, y en cada una el de ${c('j')} da $n$ vueltas${k === 1 ? '' : ` con ${c(incText(k))}`}: se multiplican, $T(n) = ${k === 1 ? '' : k}${d1 ? `(${texOf(l1)})` : 'n'} \\cdot n$.`,
    };
  }
  if (kind === 'fixed') {
    const m = r.int(3, 6), k = any(r, [1, 1, 2]);
    return {
      body: [forD('i', int(0), bin('<', v('i'), N), [forD('j', int(0), bin('<', v('j'), int(m)), [inc(k)])])], start: 0, T: X.scale(Q.of(m * k)),
      traps: [{ value: X.mul(X).scale(Q.of(k)), message: `El ciclo de dentro siempre da ${m} vueltas (${c(`j < ${m}`)}): no depende de n.` }],
      why: `El ciclo de ${c('i')} da $n$ vueltas, y en cada una el de ${c('j')} da siempre ${m} (su límite es un número, no $n$)${k === 1 ? '' : ` con ${c(incText(k))}`}: $T(n) = ${m * k}n$.`,
    };
  }
  const k = any(r, [1, 2]);
  return {
    body: [forD('i', int(0), bin('<', v('i'), N), [step('cont'), forD('j', int(0), bin('<', v('j'), N), [inc(k)])])], start: 0, T: X.add(X.mul(X).scale(Q.of(k))),
    traps: [{ value: X.mul(X).scale(Q.of(k)), message: `También cuenta el ${c('cont++')} del ciclo de fuera: se ejecuta $n$ veces.` }],
    why: `En cada una de las $n$ vueltas del ciclo de ${c('i')} se ejecuta ${c('cont++')} una vez y el ciclo de ${c('j')} completo ($n$ vueltas${k === 1 ? '' : ` con ${c(incText(k))}`}): $T(n) = n + ${k === 1 ? '' : k}n \\cdot n$.`,
  };
}

/** Ciclo interno que depende de i: sumas 0 + 1 + … + (n - 1) y parecidas. */
function triangle(r: Rng): CountT {
  const kinds = [
    { from: int(0), cond: bin('<', v('j'), v('i')), laps: 'i', sum: '0 + 1 + 2 + \\dots + (n - 1)', T: P(0, -1, 1).scale(half), swap: P(0, 1, 1).scale(half) },
    { from: int(0), cond: bin('<=', v('j'), v('i')), laps: 'i + 1', sum: '1 + 2 + \\dots + n', T: P(0, 1, 1).scale(half), swap: P(0, -1, 1).scale(half) },
    { from: v('i'), cond: bin('<', v('j'), N), laps: 'n - i', sum: 'n + (n - 1) + \\dots + 1', T: P(0, 1, 1).scale(half), swap: P(0, -1, 1).scale(half) },
    { from: bin('+', v('i'), int(1)), cond: bin('<', v('j'), N), laps: 'n - i - 1', sum: '(n - 1) + (n - 2) + \\dots + 0', T: P(0, -1, 1).scale(half), swap: P(0, 1, 1).scale(half) },
    { from: int(0), cond: bin('<', v('j'), bin('*', int(2), v('i'))), laps: '2i', sum: '0 + 2 + 4 + \\dots + 2(n - 1)', T: P(0, -1, 1), swap: P(0, 1, 1) },
  ];
  const t = any(r, kinds), k = any(r, [1, 1, 2]), extra = r.bool(0.4);
  const inner = t.T.scale(Q.of(k));
  const T = extra ? inner.add(X) : inner;
  const loop = forD('i', int(0), bin('<', v('i'), N), [forD('j', t.from, t.cond, [inc(k)])]);
  const tail = forD('m', int(0), bin('<', v('m'), N), [step('cont')]);
  const plus = (p: Poly) => (extra ? p.add(X) : p);
  return {
    body: extra ? [loop, tail] : [loop], start: 0, T,
    traps: [
      { value: plus(X.mul(X).scale(Q.of(k))), message: `El ciclo de ${c('j')} no siempre da $n$ vueltas: da $${t.laps}$, que cambia con ${c('i')}. Hay que sumar las vueltas de cada ${c('i')}: $${t.sum}$.` },
      { value: plus(t.swap.scale(Q.of(k))), message: 'Revisa la primera y la última vuelta del ciclo de fuera: ¿cuántas vueltas da el de dentro con i = 0 y con i = n - 1?' },
      ...(k !== 1 ? [{ value: plus(t.T), message: `Cada vuelta del ciclo de dentro suma ${k} (${c(incText(k))}).` }] : []),
    ],
    why: `Con cada valor de ${c('i')} (de 0 a $n - 1$), el ciclo de ${c('j')} da $${t.laps}$ vueltas, que cambian con ${c('i')}. Se suman: $${t.sum} = ${texOf(t.T)}$ (la suma $1 + 2 + \\dots + m = \\frac{m(m+1)}{2}$)${k === 1 ? '' : `, y cada vuelta suma ${k}`}${extra ? `. Después, el ciclo de ${c('m')} da $n$ vueltas más` : ''}: $T(n) = ${texOf(T)}$.`,
  };
}

/** Tres ciclos, o dos con operaciones en los dos niveles. */
function three(r: Rng): CountT {
  const kind = any(r, ['cube', 'cubeTri', 'choose', 'outerTri'] as const);
  if (kind === 'cube') return {
    body: [forD('i', int(0), bin('<', v('i'), N), [forD('j', int(0), bin('<', v('j'), N), [forD('k', int(0), bin('<', v('k'), N), [step('cont')])])])], start: 0, small: true, T: X.pow(3),
    traps: [{ value: X.scale(Q.of(3)), message: 'Los tres ciclos están uno dentro del otro: sus vueltas se multiplican, no se suman.' }, { value: X.mul(X), message: 'Son tres ciclos anidados, cada uno con n vueltas: $n \\cdot n \\cdot n$.' }],
    why: `Los tres ciclos dan $n$ vueltas cada uno y están uno dentro del otro: $T(n) = n \\cdot n \\cdot n = n^3$.`,
  };
  if (kind === 'cubeTri') return {
    body: [forD('i', int(0), bin('<', v('i'), N), [forD('j', int(0), bin('<', v('j'), N), [forD('k', int(0), bin('<', v('k'), v('j')), [step('cont')])])])], start: 0, small: true, T: X.mul(P(0, -1, 1)).scale(half),
    traps: [{ value: X.pow(3), message: `El ciclo de ${c('k')} da $j$ vueltas, no $n$: depende de ${c('j')}.` }, { value: P(0, -1, 1).scale(half), message: `Falta el ciclo de ${c('i')}: todo lo de ${c('j')} y ${c('k')} se repite $n$ veces.` }],
    why: `Para un valor de ${c('i')}, los ciclos de ${c('j')} y ${c('k')} dan $0 + 1 + \\dots + (n - 1) = \\frac{n(n-1)}{2}$ vueltas (el de ${c('k')} da $j$). El ciclo de ${c('i')} repite eso $n$ veces: $T(n) = n \\cdot \\frac{n(n-1)}{2} = ${texOf(X.mul(P(0, -1, 1)).scale(half))}$.`,
  };
  if (kind === 'choose') {
    const T = X.mul(P(-1, 1)).mul(P(-2, 1)).scale(Q.of(1, 6));
    return {
      body: [forD('i', int(0), bin('<', v('i'), N), [forD('j', int(0), bin('<', v('j'), v('i')), [forD('k', int(0), bin('<', v('k'), v('j')), [step('cont')])])])], start: 0, small: true, T,
      traps: [{ value: X.pow(3), message: 'Los ciclos de dentro no dan n vueltas: el de j da i y el de k da j.' }, { value: X.mul(P(-1, 1)).mul(P(-2, 1)), message: 'Cada combinación i > j > k se cuenta una sola vez: hay que dividir entre 6 (las formas de ordenar tres valores).' }],
      why: `Cada vuelta del ciclo más interno corresponde a tres valores distintos $i > j > k$ entre 0 y $n - 1$, y cada trío se cuenta una sola vez. Son las formas de elegir 3 de $n$: $T(n) = \\binom{n}{3} = \\frac{n(n-1)(n-2)}{6} = ${texOf(T)}$.`,
    };
  }
  return {
    body: [forD('i', int(0), bin('<', v('i'), N), [step('cont'), forD('j', int(0), bin('<', v('j'), v('i')), [inc(2)])])], start: 0, T: X.mul(X),
    traps: [{ value: X.add(P(0, -1, 1).scale(half)), message: `El ciclo de ${c('j')} suma 2 en cada vuelta (${c('cont += 2')}).` }, { value: P(0, -1, 1), message: `Falta el ${c('cont++')} del ciclo de fuera: suma $n$ más.` }],
    why: `El ${c('cont++')} del ciclo de fuera se ejecuta $n$ veces. El ciclo de ${c('j')} da $i$ vueltas: $0 + 1 + \\dots + (n - 1) = \\frac{n(n-1)}{2}$ en total, y cada una suma 2: $n(n-1)$. Así, $T(n) = n + n(n - 1) = n^2$.`,
  };
}

const ORD_OPTS = (): ChoiceOption[] => [{ id: 'a', label: '$O(1)$' }, { id: 'b', label: '$O(n)$' }, { id: 'c', label: '$O(n^2)$' }, { id: 'd', label: '$O(n^3)$' }];

function countEx(r: Rng, d: number, base: Base): Exercise | null {
  const t = d === 0 ? single(r) : d === 1 ? twoLoops(r) : d === 2 ? triangle(r) : (r.bool(0.75) ? three(r) : triangle(r));
  const f = counter(t.body, t.start);
  const xs = [1, 2, 3, 4], check = [5, 6, 7, 8, 9];
  let T: Poly;
  try {
    T = interpolate(xs, valuesOf(f, xs));
    const ys = valuesOf(f, check);
    if (check.some((n, i) => evalN(T, n) !== ys[i])) return null;
  } catch { return null; }
  if (!T.equals(t.T)) throw new Error(`cx-count: la explicación dice ${texOf(t.T)} y el programa cuenta ${texOf(T)}`);
  if (T.degree < 1 || T.degree > 3) return null;
  const n0 = t.small ? r.int(4, 7) : r.int(5, 12);
  const val = valuesOf(f, [n0])[0];
  const p = progOf(f, [n0]);
  const code = listingOf(p);
  const opts = ORD_OPTS(), right = ['a', 'b', 'c', 'd'][T.degree];
  const traps = t.traps.filter((x, i) => !x.value.equals(T) && t.traps.findIndex(y => y.value.equals(x.value)) === i);
  const valTraps: Trap<Q>[] = traps.map(x => ({ value: x.value.eval(Q.of(n0)), message: x.message }));
  const parts: ProofPart[] = [
    { key: 'valor', title: `cuenta(${n0})`, prompt: `Lo que imprime el programa: el valor de ${c(`cuenta(${n0})`)}.`, spec: numberSpec(Q.of(val), c(`cuenta(${n0})`), valTraps), answerTex: String(val) },
    { key: 'T', title: '$T(n)$', prompt: 'La fórmula de $T(n)$, lo que regresa la función para cualquier $n \\ge 1$ (un polinomio en $n$; por ejemplo, $3n + 2$ o $n(n-1)/2$).', spec: { kind: 'poly', variable: 'n', target: T, label: '$T(n) =$', ...(traps.length ? { traps } : {}) }, answerTex: `T(n) = ${texOf(T)}` },
    { key: 'O', title: 'Orden', prompt: 'El orden de $T(n)$ en notación O grande.', spec: choiceSpec(opts, right), answerTex: right },
  ];
  const rows = [1, 2, 3, 4, 5].map(n => [`$${n}$`, String(valuesOf(f, [n])[0])]);
  const lead = ['1', 'n', 'n^2', 'n^3'][T.degree];
  const steps: Step[] = [
    { text: `${IDEA} Primero se prueba con valores chicos de $n$ (cada fila es lo que regresaría ${c('cuenta(n)')}):`, table: { head: ['$n$', c('cuenta(n)')], rows } },
    { text: `${t.why} Comprobación con la tabla: $T(3) = ${evalN(T, 3)}$ y $T(5) = ${evalN(T, 5)}$. Con $n = ${n0}$: $T(${n0}) = ${val}$, que es lo que imprime el programa.` },
    { text: `${BIG_O} Aquí el término que más crece es $${lead}$: $T(n) = ${texOf(T)}$ es $O(${lead})$.` },
    ...execStep(code),
  ];
  return {
    ...base,
    prompt: `La función ${c('cuenta(n)')} regresa cuántas operaciones hace: cada ${c('cont++')} cuenta una (${c('cont += 2')} cuenta dos). ¿Qué imprime el programa? Escribe también $T(n)$, lo que regresa la función para cualquier $n \\ge 1$, y su orden.`,
    code,
    answer: { kind: 'proof', parts, multi: true },
    answerTex: `\\begin{aligned}&\\texttt{cuenta(${n0})} = ${val} \\\\ &T(n) = ${texOf(T)} \\\\ &O(${lead})\\end{aligned}`,
    hints: [
      'Empieza por el ciclo de dentro: ¿cuántas vueltas da para un valor fijo del de fuera? Si depende de i, haz una tabla con i = 0, 1, 2, …',
      'Ciclos seguidos: se suman. Uno dentro de otro: se multiplican (o, si el de dentro depende de i, se suman sus vueltas para cada i). Recuerda $1 + 2 + \\dots + m = \\frac{m(m+1)}{2}$.',
    ],
    steps,
  };
}

export const cxCount: Generator = {
  id: 'cx-count',
  topic: 'complexity',
  title: 'Contar operaciones',
  description: 'Cuántas operaciones hace una función en función de n: lo que imprime, la fórmula exacta T(n) y su orden. Un ciclo (básico); dos ciclos seguidos o uno dentro de otro (normal); un ciclo interno que depende del externo, con sumas como 0 + 1 + … + (n - 1) (intermedio), y tres ciclos anidados (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; i < 40; i++) { const ex = countEx(r, d, base); if (ex) return ex; }
    throw new Error('cx-count: no se pudo generar');
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let i = 0; i < 40; i++) { const ex = countEx(r, 0, base); if (ex) return ex; }
    throw new Error('cx-count: no se pudo generar');
  },
};

// ── cx-order ───────────────────────────────────────────────────────────────────────────────────────

export type Cls = '1' | 'log' | 'sqrt' | 'n' | 'nlog' | 'n2' | 'n3' | '2n';
export const CLASSES: Cls[] = ['1', 'log', 'sqrt', 'n', 'nlog', 'n2', 'n3', '2n'];
export const CLS_TEX: Record<Cls, string> = { '1': 'O(1)', log: 'O(\\log n)', sqrt: 'O(\\sqrt{n})', n: 'O(n)', nlog: 'O(n \\log n)', n2: 'O(n^2)', n3: 'O(n^3)', '2n': 'O(2^n)' };
const GROW: Record<Cls, string> = {
  '1': 'no cambia: no depende de $n$',
  log: 'aumenta solo en 1 (una vuelta o una llamada más) cada vez que $n$ se duplica',
  sqrt: 'se multiplica por $\\sqrt{2} \\approx 1.4$ cuando $n$ se multiplica por 2 (por 2 cuando $n$ se multiplica por 4)',
  n: 'se duplica cuando $n$ se duplica',
  nlog: 'algo más que se duplica cuando $n$ se duplica ($n \\log n$)',
  n2: 'se multiplica por 4 cuando $n$ se duplica',
  n3: 'se multiplica por 8 cuando $n$ se duplica',
  '2n': 'se duplica cada vez que $n$ aumenta en 1',
};

export interface OrdT { f: Func; cls: Cls; traps: Cls[]; why: string; lvl: number; arg: number }

const counterOrd = (body: Stmt[], cls: Cls, traps: Cls[], why: string, lvl: number, arg = 16): OrdT => ({ f: counter(body, 0), cls, traps, why, lvl, arg });

/** Todas las plantillas de cx-order (con su nivel mínimo). */
export function orderTemplates(r: Rng): OrdT[] {
  const C = r.int(5, 20), m = r.int(3, 8), st = any(r, [2, 3]);
  const I = v('i'), J = v('j');
  const rec = (name: string, body: Stmt[]): Func => fn(name, 'int', [['int', 'n']], body);
  return [
    counterOrd([forD('i', int(0), bin('<', I, int(C)), [step('cont')])], '1', ['n', 'n2'], `El ciclo da siempre ${C} vueltas (${c(`i < ${C}`)}), sea cual sea $n$: el número de operaciones no crece con $n$.`, 0),
    counterOrd([forD('i', int(0), bin('<', I, N), [step('cont')])], 'n', ['1', 'n2'], 'Un ciclo que da $n$ vueltas, con una operación en cada una: $T(n) = n$.', 0),
    counterOrd([forD('i', int(0), bin('<', I, N), [step('cont')], set('i', int(st), '+='))], 'n', ['log', '1'], `${c('i')} avanza de ${st} en ${st}: el ciclo da unas $n/${st}$ vueltas. Es una fracción de $n$, pero sigue creciendo en proporción a $n$: $O(n/${st}) = O(n)$ (las constantes no cuentan).`, 0),
    counterOrd([forD('i', int(0), bin('<', I, N), [forD('j', int(0), bin('<', J, N), [step('cont')])])], 'n2', ['n', 'n3'], 'Dos ciclos de $n$ vueltas, uno dentro del otro: $T(n) = n \\cdot n = n^2$.', 0),
    counterOrd([forD('i', int(0), bin('<', I, N), [step('cont')]), forD('j', int(0), bin('<', J, N), [step('cont')])], 'n', ['n2', '1'], 'Los dos ciclos van uno después del otro, no uno dentro del otro: $T(n) = n + n = 2n$, que es $O(n)$.', 1),
    counterOrd([forD('i', int(0), bin('<', I, N), [forD('j', int(0), bin('<', J, int(m)), [step('cont')])])], 'n', ['n2', '1'], `El ciclo de dentro siempre da ${m} vueltas (su límite es un número): $T(n) = ${m}n$, que es $O(n)$.`, 1),
    counterOrd([decl('int', ['i', int(1)]), whileS(bin('<', I, N), [set('i', int(2), '*='), step('cont')])], 'log', ['n', 'sqrt'], `${c('i')} se duplica en cada vuelta (1, 2, 4, 8, …) hasta llegar a $n$: el ciclo da unas $\\log_2 n$ vueltas (las veces que se puede duplicar 1 antes de pasar a $n$).`, 1),
    counterOrd([decl('int', ['i', N]), whileS(bin('>', I, int(1)), [set('i', int(2), '/='), step('cont')])], 'log', ['n', 'sqrt'], `${c('i')} empieza en $n$ y se divide entre 2 en cada vuelta: el ciclo da unas $\\log_2 n$ vueltas (las veces que se puede partir $n$ a la mitad).`, 1),
    { ...counterOrd([forD('i', int(0), bin('<', I, N), [forD('j', int(0), bin('<', J, N), [forD('k', int(0), bin('<', v('k'), N), [step('cont')])])])], 'n3', ['n2', 'n'], 'Tres ciclos de $n$ vueltas, uno dentro de otro: $T(n) = n^3$.', 1), arg: 8 },
    counterOrd([forD('i', int(0), bin('<', I, N), [forD('j', int(1), bin('<', J, N), [step('cont')], set('j', int(2), '*='))])], 'nlog', ['n2', 'log'], `El ciclo de fuera da $n$ vueltas, y en cada una el de dentro (que duplica ${c('j')}) da unas $\\log_2 n$: $T(n) \\approx n \\log_2 n$.`, 2),
    counterOrd([forD('i', int(1), bin('<', I, N), [forD('j', int(0), bin('<', J, N), [step('cont')])], set('i', int(2), '*='))], 'nlog', ['n2', 'n'], `El ciclo de fuera duplica ${c('i')}: da unas $\\log_2 n$ vueltas, y en cada una el de dentro da $n$. $T(n) \\approx n \\log_2 n$.`, 2),
    counterOrd([decl('int', ['k', int(1)]), whileS(bin('<=', bin('*', v('k'), v('k')), N), [step('k'), step('cont')])], 'sqrt', ['n', 'log'], `El ciclo sigue mientras $k^2 \\le n$, es decir, mientras $k \\le \\sqrt{n}$: da unas $\\sqrt{n}$ vueltas.`, 2),
    counterOrd([forD('i', int(0), bin('<', I, N), [forD('j', int(0), bin('<', J, I), [step('cont')])])], 'n2', ['nlog', 'n'], 'El ciclo de dentro da $i$ vueltas: $0 + 1 + \\dots + (n - 1) = \\frac{n(n-1)}{2}$. Es más o menos la mitad de $n^2$, pero la constante $\\frac{1}{2}$ no cambia el orden: $O(n^2)$.', 2),
    { f: rec('llamadas', [iff(bin('<=', N, int(1)), [ret(int(1))]), ret(bin('+', bin('+', int(1), call('llamadas', bin('-', N, int(1)))), call('llamadas', bin('-', N, int(1)))))]), cls: '2n', traps: ['n', 'n2'], why: `Cada llamada con $n > 1$ hace dos llamadas con $n - 1$: el número de llamadas se duplica en cada nivel. ${c('llamadas(n)')} cuenta las llamadas: $2^n - 1$.`, lvl: 3, arg: 10 },
    { f: rec('llamadas', [iff(bin('<=', N, int(0)), [ret(int(1))]), ret(bin('+', int(1), call('llamadas', bin('-', N, int(1)))))]), cls: 'n', traps: ['2n', 'log'], why: `Cada llamada hace una sola llamada con $n - 1$: hay una llamada por cada valor de $n$ hasta 0. ${c('llamadas(n)')} regresa $n + 1$.`, lvl: 3, arg: 10 },
    { f: rec('llamadas', [iff(bin('<=', N, int(1)), [ret(int(1))]), ret(bin('+', int(1), call('llamadas', bin('/', N, int(2)))))]), cls: 'log', traps: ['n', 'nlog'], why: 'Cada llamada hace una sola llamada con la mitad de $n$: hay tantas llamadas como veces se puede partir $n$ a la mitad, unas $\\log_2 n$ (como en la búsqueda binaria).', lvl: 3, arg: 16 },
    counterOrd([forD('i', N, bin('>', I, int(0)), [forD('j', int(0), bin('<', J, I), [step('cont')])], set('i', int(2), '/='))], 'n', ['nlog', 'n2'], `Parece $n \\log n$ (el de fuera da $\\log_2 n$ vueltas), pero el de dentro da $i$ vueltas, y ${c('i')} se parte a la mitad: $n + \\frac{n}{2} + \\frac{n}{4} + \\dots < 2n$. Es $O(n)$.`, 3),
    counterOrd([forD('i', int(0), bin('<', I, N), [forD('j', int(0), bin('<', J, N), [step('cont')])]), forD('k', int(0), bin('<', v('k'), N), [step('cont')])], 'n2', ['n3', 'n'], 'Los dos ciclos anidados hacen $n^2$ operaciones y el ciclo de después, $n$: $T(n) = n^2 + n$. Se queda el término que más crece: $O(n^2)$.', 3),
  ];
}

function orderEx(r: Rng, d: number, base: Base): Exercise | null {
  const all = orderTemplates(r);
  const pool = r.bool(0.7) ? all.filter(t => t.lvl === d) : all.filter(t => t.lvl <= d);
  const t = any(r, pool.length ? pool : all);
  const rest = CLASSES.filter(x => x !== t.cls && !t.traps.includes(x));
  const shown = [t.cls, ...t.traps, any(r, rest)];
  const ordered = CLASSES.filter(x => shown.includes(x));
  const ids = ['a', 'b', 'c', 'd'];
  const options: ChoiceOption[] = ordered.map((x, i) => ({ id: ids[i], label: `$${CLS_TEX[x]}$` }));
  const right = ids[ordered.indexOf(t.cls)];
  const ns = t.cls === '2n' ? [4, 5, 6, 7, 8] : t.cls === 'n3' ? [2, 4, 8, 16] : [4, 8, 16, 32, 64];
  let vals: number[];
  try { vals = valuesOf(t.f, ns); } catch { return null; }
  const code = listingOf(progOf(t.f, [t.arg]));
  const name = t.f.name;
  return {
    ...base,
    prompt: `${name === 'cuenta' ? `La función ${c('cuenta(n)')} regresa cuántas veces se ejecuta ${c('cont++')}.` : `La función ${c('llamadas(n)')} regresa cuántas llamadas hace (contando la primera).`} ¿Cuál es su orden en notación O grande?`,
    code,
    answer: choiceSpec(options, right),
    answerTex: CLS_TEX[t.cls],
    hints: [
      'Fíjate en cómo cambia el contador de cada ciclo: si suma uno, el ciclo da del orden de n vueltas; si se multiplica o se divide entre 2, del orden de log n. Para una función recursiva, cuenta cuántas llamadas hace cada una.',
      'Ciclos seguidos: se queda el que más crece. Uno dentro de otro: se multiplican. Las constantes no cuentan: O(2n) = O(n) y O(n²/2) = O(n²).',
    ],
    steps: [
      { text: `${t.why} Por eso es $${CLS_TEX[t.cls]}$.` },
      { text: `Lo que regresa ${c(`${name}(n)`)} con varios valores de $n$: ${GROW[t.cls]}.`, table: { head: ['$n$', c(`${name}(n)`)], rows: ns.map((n, i) => [`$${n}$`, String(vals[i])]) } },
      { text: `${BIG_O} De menor a mayor: $O(1) < O(\\log n) < O(\\sqrt{n}) < O(n) < O(n \\log n) < O(n^2) < O(n^3) < O(2^n)$.` },
      ...execStep(code),
    ],
  };
}

export const cxOrder: Generator = {
  id: 'cx-order',
  topic: 'complexity',
  title: 'Notación O grande',
  description: 'El orden de una función en notación O grande, de O(1) a O(2^n): un ciclo con límite fijo, un ciclo, uno que avanza de 2 en 2 y dos anidados (básico); ciclos seguidos, un ciclo interno con límite fijo, ciclos que duplican o parten a la mitad y tres anidados (normal); n log n, raíz de n y un ciclo interno que depende del externo (intermedio), y funciones recursivas y n + n/2 + n/4 + … (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; i < 40; i++) { const ex = orderEx(r, d, base); if (ex) return ex; }
    throw new Error('cx-order: no se pudo generar');
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let i = 0; i < 40; i++) { const ex = orderEx(r, 0, base); if (ex) return ex; }
    throw new Error('cx-order: no se pudo generar');
  },
};

// ── cx-time ────────────────────────────────────────────────────────────────────────────────────────

const POW: Record<'n' | 'n2' | 'n3', number> = { n: 1, n2: 2, n3: 3 };
const fmt = (x: number) => x.toLocaleString('en-US').replace(/,/g, '\\,');

function timeEx(r: Rng, d: number, base: Base): Exercise | null {
  const unit = any(r, ['ms', 's'] as const), unitName = unit === 'ms' ? 'milisegundos' : 'segundos';
  const many = (x: number) => `${x} ${x === 1 ? unitName.slice(0, -1) : unitName}`;
  const hintsScale = ['Si el tiempo es proporcional a $f(n)$, entonces $\\frac{t_2}{t_1} = \\frac{f(n_2)}{f(n_1)}$.', 'Con $O(n^2)$, multiplicar $n$ por $k$ multiplica el tiempo por $k^2$; con $O(n^3)$, por $k^3$; con $O(\\log n)$, solo suma.'];
  const mk = (prompt: string, value: Q, label: string, traps: Trap<Q>[], steps: Step[], hints = hintsScale): Exercise => ({
    ...base, prompt, answer: numberSpec(value, label, traps), answerTex: value.isInt() ? String(value.n) : value.tex(), hints, steps,
  });
  if (d <= 1) {
    const cls = d === 0 ? any(r, ['n', 'n2'] as const) : any(r, ['n2', 'n3', 'log'] as const);
    const t = r.int(1, 9);
    if (cls === 'log') {
      const a = any(r, [8, 10]), m = any(r, [2, 3]), b = a * m;
      const ans = t * m;
      return mk(
        `Un algoritmo de orden $O(\\log n)$ (como la búsqueda binaria) tarda ${many(t)} con $n = 2^{${a}} = ${fmt(2 ** a)}$ datos. Si su tiempo es proporcional a $\\log_2 n$, ¿cuánto tarda, en ${unitName}, con $n = 2^{${b}}$ datos?`,
        Q.of(ans), `Tiempo (${unit})`,
        [{ value: Q.of(t * 2 ** (b - a)), message: 'Eso sería si el tiempo fuera proporcional a $n$. Con $O(\\log n)$ cuenta el exponente: $\\log_2 2^{k} = k$.' }],
        [{ text: `$\\log_2 2^{${a}} = ${a}$ y $\\log_2 2^{${b}} = ${b}$: el logaritmo se multiplica por $${b}/${a} = ${m}$, aunque $n$ se multiplicó por $2^{${b - a}}$. El tiempo: $${t} \\cdot ${m} = ${ans}$ ${unit}.` },
          { text: 'Por eso los algoritmos $O(\\log n)$ son tan rápidos: duplicar los datos solo agrega una vuelta.' }],
      );
    }
    const n1 = any(r, [100, 200, 500, 1000, 2000]), k = d === 0 ? any(r, [2, 3, 4, 5, 10]) : cls === 'n3' ? any(r, [2, 3, 4, 10]) : any(r, [3, 4, 5, 10]);
    const p = POW[cls], ans = t * k ** p, n2 = n1 * k;
    return mk(
      `Un algoritmo de orden $${CLS_TEX[cls]}$ tarda ${many(t)} con $n = ${fmt(n1)}$ datos. Si su tiempo es proporcional a $${cls === 'n' ? 'n' : `n^${p}`}$, ¿cuánto tarda, en ${unitName}, con $n = ${fmt(n2)}$ datos?`,
      Q.of(ans), `Tiempo (${unit})`,
      [...(p > 1 ? [{ value: Q.of(t * k), message: `Eso sería con $O(n)$. Con $${CLS_TEX[cls]}$, multiplicar $n$ por ${k} multiplica el tiempo por $${k}^${p} = ${k ** p}$.` }] : [{ value: Q.of(t * k * k), message: `Eso sería con $O(n^2)$. Con $O(n)$, el tiempo se multiplica por lo mismo que $n$: por ${k}.` }]),
        { value: Q.of(t + k ** p), message: 'El tiempo se multiplica, no se suma.' }],
      [{ text: `$n$ se multiplica por $\\frac{${fmt(n2)}}{${fmt(n1)}} = ${k}$. Si el tiempo es proporcional a $${cls === 'n' ? 'n' : `n^${p}`}$, se multiplica por $${p === 1 ? k : `${k}^${p} = ${k ** p}`}$: $${t} \\cdot ${k ** p} = ${ans}$ ${unit}.` },
        { text: p === 1 ? `Con $O(n)$ el tiempo crece al mismo ritmo que los datos: ${k} veces más datos, ${k} veces más tiempo.` : `Con $${CLS_TEX[cls]}$ el tiempo crece mucho más rápido que los datos: ${k} veces más datos, ${k ** p} veces más tiempo (no ${k}).` }],
    );
  }
  if (d === 2) {
    if (r.bool(0.35)) {
      const [a, b] = any(r, [[8, 16], [10, 20], [10, 15], [6, 12]] as const);
      const t = any(r, [1, 2, 3, 4, 5]) * (a === 10 && b === 15 ? 2 : 1);
      const ans = Q.of(t * 2 ** (b - a) * b, a);
      if (!ans.isInt()) return null;
      return mk(
        `Un ordenamiento de orden $O(n \\log n)$ (como mergesort) tarda ${many(t)} con $n = 2^{${a}}$ datos. Si su tiempo es proporcional a $n \\log_2 n$, ¿cuánto tarda, en ${unitName}, con $n = 2^{${b}}$ datos?`,
        ans, `Tiempo (${unit})`,
        [{ value: Q.of(t * 2 ** (b - a)), message: `Falta el factor del logaritmo: $\\log_2 n$ también cambia, de ${a} a ${b}.` }, { value: Q.of(t * 4 ** (b - a)), message: 'Eso sería con $O(n^2)$.' }],
        [{ text: `$n \\log_2 n$ vale $2^{${a}} \\cdot ${a}$ y después $2^{${b}} \\cdot ${b}$. El cociente: $2^{${b - a}} \\cdot \\frac{${b}}{${a}}$. El tiempo: $${t} \\cdot 2^{${b - a}} \\cdot \\frac{${b}}{${a}} = ${ans.n}$ ${unit}.` },
          { text: `Casi lo mismo que con $O(n)$ (${t * 2 ** (b - a)} ${unit}): el logaritmo crece despacio. Con $O(n^2)$ habrían sido $${t} \\cdot 4^{${b - a}} = ${fmt(t * 4 ** (b - a))}$ ${unit}.` }],
      );
    }
    const cls = any(r, ['n', 'n2', 'n2', 'n3'] as const), p = POW[cls];
    const n1 = any(r, [100, 500, 1000, 2000]), k = cls === 'n3' ? any(r, [2, 3, 10]) : any(r, [2, 3, 4, 5, 10]), t = r.int(1, 5);
    const budget = t * k ** p, ans = n1 * k;
    return mk(
      `Un algoritmo de orden $${CLS_TEX[cls]}$ tarda ${many(t)} con $n = ${fmt(n1)}$ datos. Si su tiempo es proporcional a $${cls === 'n' ? 'n' : `n^${p}`}$, ¿cuál es el $n$ más grande que procesa en ${many(budget)}?`,
      Q.of(ans), '$n$',
      [...(p > 1 ? [{ value: Q.of(n1 * budget / t), message: `Eso sería con $O(n)$. Con $${CLS_TEX[cls]}$, si el tiempo se multiplica por ${budget / t}, $n$ solo se multiplica por $\\sqrt${p === 3 ? '[3]' : ''}{${budget / t}} = ${k}$.` }] : []), { value: Q.of(n1 * k ** p * k), message: 'El tiempo crece más rápido que $n$: si el tiempo se multiplica por algo, $n$ se multiplica por menos.' }],
      [{ text: `El tiempo puede multiplicarse por $\\frac{${budget}}{${t}} = ${budget / t}$. Como el tiempo es proporcional a $${cls === 'n' ? 'n' : `n^${p}`}$, $n$ se multiplica por $${p === 1 ? budget / t : `\\sqrt${p === 3 ? '[3]' : ''}{${budget / t}} = ${k}`}$: $n = ${fmt(n1)} \\cdot ${k} = ${fmt(ans)}$.` },
        { text: `Comprobación: con $n = ${fmt(ans)}$, $n$ se multiplicó por ${k} y el tiempo por $${p === 1 ? k : `${k}^${p} = ${k ** p}`}$: $${t} \\cdot ${k ** p} = ${budget}$ ${unit}, justo el tiempo disponible.` }],
      ['Si $t$ es proporcional a $n^p$ y el tiempo se multiplica por $m$, entonces $n$ se multiplica por $\\sqrt[p]{m}$.', 'Por eso, con un algoritmo $O(n^2)$, una computadora 100 veces más rápida solo procesa 10 veces más datos en el mismo tiempo.'],
    );
  }
  // Difícil: desde qué n un algoritmo hace menos operaciones que otro.
  if (r.bool(0.5)) {
    const a = any(r, [10, 20, 30, 50, 100]), b = any(r, [0, 100, 200, 500]), q = any(r, [1, 2, 3, 5]);
    let n = 1; while (!(q * n * n > a * n + b)) n++;
    if (n < 4) return null;
    const A = `${a}n${b ? ` + ${b}` : ''}`, B = `${q === 1 ? '' : q}n^2`;
    return mk(
      `El algoritmo A hace $${A}$ operaciones y el B hace $${B}$ con $n$ datos. ¿Cuál es el menor $n$ entero con el que A hace menos operaciones que B?`,
      Q.of(n), '$n$',
      [{ value: Q.of(n - 1), message: `Con $n = ${n - 1}$, A hace ${a * (n - 1) + b} operaciones y B ${q * (n - 1) ** 2}: B todavía no hace más que A.` }, { value: Q.of(n + 1), message: `Con $n = ${n}$ ya se cumple: A hace ${a * n + b} y B ${q * n * n}.` }],
      [{ text: `Se busca el primer $n$ con $${B} > ${A}$. Con $n = ${n - 1}$: B hace $${q * (n - 1) ** 2}$ y A $${a * (n - 1) + b}$ (todavía no). Con $n = ${n}$: B hace $${q * n * n}$ y A $${a * n + b}$: ya. El menor $n$ es ${n}.` },
        { text: 'Para $n$ chicos B puede ser mejor (su constante es menor), pero desde ese $n$ en adelante A siempre gana: $O(n)$ crece más despacio que $O(n^2)$. Por eso el orden importa cuando los datos son muchos.' }],
      ['Prueba con valores de $n$ y compara las dos cantidades; o resuelve la desigualdad de segundo grado y toma el primer entero que la cumple.', 'Las constantes deciden con pocos datos; el orden decide con muchos.'],
    );
  }
  const a = any(r, [4, 8, 10, 16, 20, 32]), q = any(r, [1, 2]);
  let k = 1; while (!(q * 2 ** k > a * k)) k++;
  const n = 2 ** k;
  if (k < 3) return null;
  return mk(
    `El algoritmo A hace $${a}\\,n \\log_2 n$ operaciones y el B hace $${q === 1 ? '' : q}n^2$ con $n$ datos. Considera solo potencias de 2 ($n = 2, 4, 8, 16, \\dots$). ¿Cuál es la menor con la que A hace menos operaciones que B?`,
    Q.of(n), '$n$',
    [{ value: Q.of(n / 2), message: `Con $n = ${n / 2}$, A hace ${a * (n / 2) * (k - 1)} y B ${q * (n / 2) ** 2}: A todavía no hace menos.` }, { value: Q.of(k), message: `Ese es el exponente: la respuesta es $n = 2^{${k}}$.` }],
    [{ text: `Con $n = 2^k$, $\\log_2 n = k$: A hace $${a} \\cdot 2^k \\cdot k$ y B $${q === 1 ? '' : `${q} \\cdot `}2^{2k}$. Dividiendo entre $2^k$: A es menor cuando $${q === 1 ? '' : `${q} \\cdot `}2^k > ${a}k$. Con $k = ${k - 1}$: $${q * 2 ** (k - 1)} \\le ${a * (k - 1)}$; con $k = ${k}$: $${q * 2 ** k} > ${a * k}$. La menor potencia es $n = 2^{${k}} = ${n}$.` },
      { text: 'Desde ahí A siempre gana: $n \\log n$ crece más despacio que $n^2$. Con pocos datos B puede ser mejor porque su constante es menor; con muchos, decide el orden.' }],
    ['Con $n = 2^k$, $\\log_2 n = k$: compara $a \\cdot 2^k \\cdot k$ con $q \\cdot 4^k$, o divide las dos entre $2^k$.', 'Las constantes deciden con pocos datos; el orden decide con muchos.'],
  );
}

export const cxTime: Generator = {
  id: 'cx-time',
  topic: 'complexity',
  title: 'Comparar algoritmos',
  description: 'Usar el orden de un algoritmo para comparar: cuánto tarda con más datos si es O(n) u O(n²) (básico) u O(n³) u O(log n) (normal); cuántos datos procesa en un tiempo dado, y cuánto tarda uno O(n log n) (intermedio), y desde qué n un algoritmo hace menos operaciones que otro (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; i < 40; i++) { const ex = timeEx(r, d, base); if (ex) return ex; }
    throw new Error('cx-time: no se pudo generar');
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let i = 0; i < 40; i++) { const ex = timeEx(r, 0, base); if (ex) return ex; }
    throw new Error('cx-time: no se pudo generar');
  },
};

export const complexityGenerators: readonly Generator[] = [cxCount, cxOrder, cxTime];

export const _test = { interpolate, valuesOf, orderTemplates, counter };
