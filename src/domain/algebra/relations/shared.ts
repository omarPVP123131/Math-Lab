// Relaciones en un conjunto finito: propiedades, contraejemplos, clausuras, clases de equivalencia
// y sus representaciones (pares, matriz, grafo dirigido). Todo se decide por enumeración.
import { canon, cmpCanon, type SetVal } from '../../../core/parsing';
import type { Rng } from '../../rng';
import type { GraphSpec, Step } from '../../types';

export interface Rel {
  name: string;
  A: { name: string; items: string[] };
  /** `m[i][j]`: items[i] está relacionado con items[j] */
  m: boolean[][];
}

export type Matrix = boolean[][];
export type Pair = [number, number];

export const REL_NAMES = ['R', 'S'];

export const emptyM = (n: number): Matrix => Array.from({ length: n }, () => Array<boolean>(n).fill(false));
export const copyM = (m: Matrix): Matrix => m.map(r => [...r]);
export const pairsOf = (m: Matrix): Pair[] => m.flatMap((row, i) => row.flatMap((v, j) => (v ? [[i, j] as Pair] : [])));
export const fromPairs = (n: number, ps: Pair[]): Matrix => { const m = emptyM(n); for (const [i, j] of ps) m[i][j] = true; return m; };
export const size = (m: Matrix) => pairsOf(m).length;
export const sameM = (a: Matrix, b: Matrix) => a.every((r, i) => r.every((v, j) => v === b[i][j]));
/** Pares de `b` que no están en `a`. */
export const added = (a: Matrix, b: Matrix): Pair[] => pairsOf(b).filter(([i, j]) => !a[i][j]);

export const numbersSet = (n: number, from = 1) => ({ name: 'A', items: Array.from({ length: n }, (_, i) => String(i + from)) });

// ── Propiedades ───────────────────────────────────────────────────────────────

/** Índice sin lazo, o -1 si es reflexiva. */
export const noLoop = (m: Matrix) => m.findIndex((r, i) => !r[i]);
/** Par (a, b) sin su inverso, o null si es simétrica. */
export function asymPair(m: Matrix): Pair | null {
  for (const [i, j] of pairsOf(m)) if (!m[j][i]) return [i, j];
  return null;
}
/**
 * Cadena (a, b), (b, c) sin el par (a, c), o null si es transitiva. Se prefieren contraejemplos con
 * a ≠ c salvo que solo haya del tipo (a, b), (b, a) sin (a, a).
 */
export function brokenChain(m: Matrix): [number, number, number] | null {
  let loopCase: [number, number, number] | null = null;
  for (const [i, j] of pairsOf(m)) for (let k = 0; k < m.length; k++) {
    if (m[j][k] && !m[i][k]) { if (i !== k) return [i, j, k]; loopCase ??= [i, j, k]; }
  }
  return loopCase;
}
export const isReflexive = (m: Matrix) => noLoop(m) < 0;
export const isSymmetric = (m: Matrix) => asymPair(m) === null;
export const isTransitive = (m: Matrix) => brokenChain(m) === null;
export const isEquivalence = (m: Matrix) => isReflexive(m) && isSymmetric(m) && isTransitive(m);

export interface Props { r: boolean; s: boolean; t: boolean }
export const propsOf = (m: Matrix): Props => ({ r: isReflexive(m), s: isSymmetric(m), t: isTransitive(m) });

// ── Clausuras ─────────────────────────────────────────────────────────────────

export const reflexiveClosure = (m: Matrix) => m.map((r, i) => r.map((v, j) => v || i === j));
export const symmetricClosure = (m: Matrix) => m.map((r, i) => r.map((v, j) => v || m[j][i]));
/** Una ronda: se agrega (a, c) para cada cadena (a, b), (b, c) de la relación actual. */
export function transitiveRound(m: Matrix): Matrix {
  const out = copyM(m);
  for (const [i, j] of pairsOf(m)) for (let k = 0; k < m.length; k++) if (m[j][k]) out[i][k] = true;
  return out;
}
/** Rondas sucesivas hasta que no aparecen pares nuevos (la última es la clausura transitiva). */
export function transitiveRounds(m: Matrix): Matrix[] {
  const rounds: Matrix[] = [];
  let cur = m;
  for (;;) {
    const next = transitiveRound(cur);
    if (sameM(next, cur)) return rounds;
    rounds.push(next); cur = next;
  }
}
export const transitiveClosure = (m: Matrix) => transitiveRounds(m).at(-1) ?? copyM(m);
/** Clausura de equivalencia: componentes conexas del grafo sin orientación, cada una completa. */
export const equivalenceClosure = (m: Matrix) => fromBlocks(m.length, components(m));

/** Componentes conexas (ignorando la orientación), ordenadas por su menor índice. */
export function components(m: Matrix): number[][] {
  const n = m.length, seen = Array<boolean>(n).fill(false), out: number[][] = [];
  for (let s = 0; s < n; s++) {
    if (seen[s]) continue;
    const comp: number[] = [], stack = [s]; seen[s] = true;
    while (stack.length) {
      const v = stack.pop()!; comp.push(v);
      for (let w = 0; w < n; w++) if ((m[v][w] || m[w][v]) && !seen[w]) { seen[w] = true; stack.push(w); }
    }
    out.push(comp.sort((a, b) => a - b));
  }
  return out;
}
/** Relación de equivalencia cuyas clases son los bloques dados. */
export function fromBlocks(n: number, blocks: number[][]): Matrix {
  const m = emptyM(n);
  for (const b of blocks) for (const i of b) for (const j of b) m[i][j] = true;
  return m;
}
/** Clase de equivalencia del índice i (elementos relacionados con él). */
export const classOf = (m: Matrix, i: number) => m.map((_, k) => k).filter(k => m[k][i]);
/** Clases de una relación de equivalencia, ordenadas por su menor elemento. */
export const classes = (m: Matrix) => components(m);

// ── Representaciones ──────────────────────────────────────────────────────────

const sortNum = (xs: string[]) => [...new Set(xs)].sort(cmpCanon);
export const pairTex = (A: string[], [i, j]: Pair) => `(${A[i]}, ${A[j]})`;
export const pairsListTex = (A: string[], ps: Pair[]) => ps.map(p => pairTex(A, p)).join(',\\ ');
export const setTex = (xs: string[]) => (xs.length ? `\\{${sortNum(xs).join(', ')}\\}` : '\\varnothing');
export const elemsTex = (A: string[], idx: number[]) => setTex(idx.map(i => A[i]));
export const pairSetTex = (A: string[], ps: Pair[]) => (ps.length ? `\\{${pairsListTex(A, ps)}\\}` : '\\varnothing');
export const quotientTex = (A: string[], blocks: number[][]) => `\\{${blocks.map(b => elemsTex(A, b)).join(',\\ ')}\\}`;

/**
 * «R = {(1, 1), (1, 2), …}». Con más de `perRow` pares se reparte en filas alineadas,
 * para que quepa en pantallas estrechas.
 */
export function relTex(r: Rel, perRow = 4): string {
  const ps = pairsOf(r.m);
  if (!ps.length) return `${r.name} = \\varnothing`;
  if (ps.length <= perRow + 1) return `${r.name} = \\{${pairsListTex(r.A.items, ps)}\\}`;
  const rows: string[] = [];
  for (let k = 0; k < ps.length; k += perRow) rows.push(pairsListTex(r.A.items, ps.slice(k, k + perRow)));
  return `\\begin{aligned} ${r.name} = \\{ & ${rows.join(',\\\\ & ')} \\} \\end{aligned}`;
}

/** Matriz de la relación con los elementos como encabezados de filas y columnas. */
export function matrixTex(r: Rel): string {
  const A = r.A.items;
  return `M_{${r.name}} = \\begin{array}{c|${'c'.repeat(A.length)}} & ${A.join(' & ')} \\\\ \\hline ${A.map((a, i) => `${a} & ${r.m[i].map(v => (v ? 1 : 0)).join(' & ')}`).join(' \\\\ ')} \\end{array}`;
}

export function graphSpec(r: Rel, marks: { edges?: Pair[]; nodes?: number[]; caption?: string } = {}): GraphSpec {
  const g: GraphSpec = { rname: r.name, set: { name: r.A.name, items: [...r.A.items] }, edges: pairsOf(r.m) };
  if (marks.edges?.length) g.markEdges = marks.edges.map(([i, j]) => [i, j]);
  if (marks.nodes?.length) g.markNodes = [...marks.nodes];
  if (marks.caption) g.caption = marks.caption;
  return g;
}

// ── Respuestas en forma canónica ──────────────────────────────────────────────

const atom = (v: string): SetVal => ({ k: 'atom', v });
export const pairSetCanon = (A: string[], ps: Pair[]) => canon({ k: 'set', items: ps.map(([i, j]) => ({ k: 'tuple' as const, items: [atom(A[i]), atom(A[j])] })) });
export const pairCanon = (A: string[], [i, j]: Pair) => canon({ k: 'tuple', items: [atom(A[i]), atom(A[j])] });
export const elemsCanon = (A: string[], idx: number[]) => canon({ k: 'set', items: idx.map(i => atom(A[i])) });
export const quotientCanon = (A: string[], blocks: number[][]) => canon({ k: 'set', items: blocks.map(b => ({ k: 'set' as const, items: b.map(i => atom(A[i])) })) });

// ── Generación ────────────────────────────────────────────────────────────────

/** Relación aleatoria en n elementos con exactamente las propiedades pedidas. */
export function randomRelation(rng: Rng, n: number, want: Props, maxPairs: number): Matrix {
  for (let k = 0; k < 20000; k++) {
    let m = emptyM(n);
    const p = rng.pick([0.25, 0.35, 0.45]);
    for (let i = 0; i < n; i++) m[i][i] = want.r ? true : rng.bool(0.5);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      if (want.s) { const v = rng.bool(p); m[i][j] = m[j][i] = v; } else { m[i][j] = rng.bool(p); m[j][i] = rng.bool(p); }
    }
    if (want.t) m = transitiveClosure(m);
    const pr = propsOf(m), sz = size(m);
    const offDiag = pairsOf(m).filter(([i, j]) => i !== j).length;
    if (pr.r === want.r && pr.s === want.s && pr.t === want.t && sz >= 2 && sz <= maxPairs && offDiag >= 1 && sz < n * n) return m;
  }
  throw new Error('No se encontró una relación con esas propiedades');
}

/** Partición aleatoria de n índices en `k` bloques no vacíos, con al menos un bloque de 2 o más. */
export function randomPartition(rng: Rng, n: number, k: number): number[][] {
  for (;;) {
    const label = rng.shuffle([...Array.from({ length: k }, (_, i) => i), ...Array.from({ length: n - k }, () => rng.int(0, k - 1))]);
    const blocks = Array.from({ length: k }, (_, b) => label.map((l, i) => (l === b ? i : -1)).filter(i => i >= 0));
    if (blocks.every(b => b.length) && blocks.some(b => b.length > 1)) return blocks.sort((a, b) => a[0] - b[0]);
  }
}

// ── Explicaciones ─────────────────────────────────────────────────────────────

export type View = 'pairs' | 'graph' | 'matrix';

const andList = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`);

/** Paso de la propiedad reflexiva. */
export function reflexiveStep(r: Rel, view: View): Step {
  const A = r.A.items, i = noLoop(r.m);
  const where = view === 'graph' ? ' (en el grafo, cada vértice tiene un lazo)' : view === 'matrix' ? ' (en la matriz, la diagonal está llena de unos)' : '';
  if (i < 0) return { text: `**Reflexiva**: debe estar $(a, a)$ para todo $a \\in ${r.A.name}$. Están $${andList(A.map((_, k) => pairTex(A, [k, k])))}$${where}: **es reflexiva**.` };
  const why = view === 'graph' ? ` (en el grafo, $${A[i]}$ no tiene lazo)` : view === 'matrix' ? ` (en la matriz hay un $0$ en la diagonal, fila $${A[i]}$)` : '';
  return { text: `**Reflexiva**: debe estar $(a, a)$ para todo $a \\in ${r.A.name}$. Falta $${pairTex(A, [i, i])}$${why}: **no es reflexiva**.` };
}

/** Paso de la propiedad simétrica. */
export function symmetricStep(r: Rel, view: View): Step {
  const A = r.A.items, bad = asymPair(r.m);
  const head = `**Simétrica**: si $(a, b) \\in ${r.name}$, también debe estar $(b, a)$.`;
  if (bad) return { text: `${head} Pero $${pairTex(A, bad)} \\in ${r.name}$ y $${pairTex(A, [bad[1], bad[0]])} \\notin ${r.name}$${view === 'graph' ? ' (la flecha no tiene vuelta)' : view === 'matrix' ? ` (en la matriz, la fila $${A[bad[0]]}$, columna $${A[bad[1]]}$ tiene un $1$ y la fila $${A[bad[1]]}$, columna $${A[bad[0]]}$, un $0$)` : ''}: **no es simétrica**.` };
  const couples = pairsOf(r.m).filter(([i, j]) => i < j);
  if (!couples.length) return { text: `${head} Todos los pares son de la forma $(a, a)$, así que se cumple: **es simétrica**.` };
  return { text: `${head} Los pares con $a \\neq b$ van con su inverso: $${couples.map(([i, j]) => `${pairTex(A, [i, j])}, ${pairTex(A, [j, i])}`).join(';\\ ')}$${view === 'matrix' ? ' (la matriz es simétrica respecto a la diagonal)' : ''}: **es simétrica**.` };
}

/** Cadenas (a, b), (b, c) con a ≠ b y b ≠ c: las demás se cumplen siempre. */
export function chains(m: Matrix): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (const [i, j] of pairsOf(m)) if (i !== j) for (let k = 0; k < m.length; k++) if (k !== j && m[j][k]) out.push([i, j, k]);
  return out;
}

/** Paso de la propiedad transitiva. */
export function transitiveStep(r: Rel): Step {
  const A = r.A.items, bad = brokenChain(r.m);
  const head = `**Transitiva**: si $(a, b) \\in ${r.name}$ y $(b, c) \\in ${r.name}$, debe estar $(a, c)$.`;
  if (bad) {
    const [i, j, k] = bad;
    const loop = i === k ? ` Observe que con $c = a$ la condición exige el lazo $${pairTex(A, [i, i])}$.` : '';
    return { text: `${head} Pero $${pairTex(A, [i, j])} \\in ${r.name}$ y $${pairTex(A, [j, k])} \\in ${r.name}$, mientras que $${pairTex(A, [i, k])} \\notin ${r.name}$: **no es transitiva**.${loop}` };
  }
  const cs = chains(r.m);
  if (!cs.length) return { text: `${head} No hay dos pares encadenados $(a, b), (b, c)$ con $a \\neq b$ y $b \\neq c$ (si $a = b$ o $b = c$, el par $(a, c)$ es uno de los dos dados), así que se cumple: **es transitiva**.` };
  const shown = cs.slice(0, 6).map(([i, j, k]) => `${pairTex(A, [i, j])}, ${pairTex(A, [j, k])} \\Rightarrow ${pairTex(A, [i, k])}`);
  return {
    text: `${head} Basta revisar las cadenas con $a \\neq b$ y $b \\neq c$ (en las demás, $(a, c)$ es uno de los dos pares dados). ${cs.length > 6 ? `Hay ${cs.length}; por ejemplo:` : 'Todas tienen su par $(a, c)$:'}`,
    math: shown.join(',\\quad '),
  };
}

export const PROP_NAME = { r: 'reflexiva', s: 'simétrica', t: 'transitiva' } as const;

/** «es reflexiva y simétrica, pero no transitiva». */
export function propsSentence(p: Props): string {
  const yes = (['r', 's', 't'] as const).filter(k => p[k]).map(k => PROP_NAME[k]);
  const no = (['r', 's', 't'] as const).filter(k => !p[k]).map(k => PROP_NAME[k]);
  if (!no.length) return 'es reflexiva, simétrica y transitiva: **es una relación de equivalencia**';
  if (!yes.length) return 'no es reflexiva, ni simétrica, ni transitiva';
  return `es ${andList(yes)}, pero no ${no.length === 1 ? no[0] : `${no[0]} ni ${no[1]}`}`;
}

// ── Opciones de propiedades ───────────────────────────────────────────────────

/** Identificador de una combinación: letras de las propiedades que cumple («rst», «rs», …, «ninguna»). */
export const comboId = (p: Props) => (p.r ? 'r' : '') + (p.s ? 's' : '') + (p.t ? 't' : '') || 'ninguna';
export const COMBO_ORDER = ['rst', 'rs', 'rt', 'st', 'r', 's', 't', 'ninguna'];
export const COMBO_LABEL: Record<string, string> = {
  rst: 'Reflexiva, simétrica y transitiva (de equivalencia)',
  rs: 'Reflexiva y simétrica, pero no transitiva',
  rt: 'Reflexiva y transitiva, pero no simétrica',
  st: 'Simétrica y transitiva, pero no reflexiva',
  r: 'Solo reflexiva',
  s: 'Solo simétrica',
  t: 'Solo transitiva',
  ninguna: 'Ninguna de las tres',
};
export const comboProps = (id: string): Props => ({ r: id.includes('r'), s: id.includes('s'), t: id.includes('t') && id !== 'ninguna' });

/** La combinación correcta y las tres que difieren en una sola propiedad, en orden fijo. */
export function comboOptions(p: Props): { id: string; label: string }[] {
  const ids = new Set([comboId(p), comboId({ ...p, r: !p.r }), comboId({ ...p, s: !p.s }), comboId({ ...p, t: !p.t })]);
  return COMBO_ORDER.filter(id => ids.has(id)).map(id => ({ id, label: COMBO_LABEL[id] }));
}
