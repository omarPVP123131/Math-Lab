// Programación 3, Unidad 9 (0.83.0): grafos. Un grafo tiene vértices (aquí 0, 1, …, n - 1) unidos por aristas (sin
// dirección) o por flechas (grafo dirigido). Se guarda en una matriz de adyacencia (g[i][j] = 1 si hay arista o flecha de
// i a j) o en listas de adyacencia (los vecinos de cada vértice). Se recorre en profundidad (DFS: se sigue un camino
// hasta el fondo y se regresa) o en anchura (BFS: por capas, con una cola), y con pesos el camino más corto se busca con
// el algoritmo de Dijkstra.
//
// - gf-trace: qué imprime un programa con la matriz de adyacencia: los vecinos de cada vértice en un grafo dirigido
//   (básico), el recorrido en profundidad recursivo (normal), el recorrido en anchura con una cola en un arreglo
//   (intermedio) y las distancias con BFS en un grafo dirigido o las componentes conexas (difícil). Las trampas son la
//   salida del mismo programa con el error típico (leer la columna en vez de la fila, imprimir al salir de la llamada,
//   marcar al sacar de la cola, olvidar la dirección de las flechas, llamar sin revisar si ya tiene componente) o la del
//   otro recorrido.
// - gf-repr: sin programa: grados y número de aristas (básico), grados de entrada y de salida (normal), la matriz y las
//   listas de adyacencia: aristas y memoria (intermedio), y caminos de longitud 2 y vértices alcanzables (difícil).
// - gf-search: sin programa, el recorrido a mano: distancias con BFS (básico), el orden y el padre en DFS (normal) y en
//   BFS (intermedio), y Dijkstra: la distancia, el vértice anterior en el camino y en qué orden se fija (difícil).
//
// Los programas usan una matriz y arreglos de enteros, así que están en los cinco lenguajes (C incluido).
import type { Exercise, Generator, GraphSpec, ProofPart, Step, TableSpec, Trap } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { Q } from '../../core/numbers/rational';
import { arr, aset, at, at2, bin, decl, exec, fn, int, mat, print, run, step, v, type Expr, type Func, type Program, type Stmt } from '../programming/lang';
import { c, numberSpec, outputExercise, type Base } from '../programming/shared';

/** Elemento al azar sin la inclinación de SimpleRng.pick (que favorece al primero). */
const any = <T>(r: Rng, xs: readonly T[]): T => xs[Math.floor(r.next() * xs.length)];
const N = v('n'), V = v('v'), W = v('w'), I = v('i'), G = v('g');
const whileS = (cond: Expr, body: Stmt[]): Stmt => ({ k: 'while', c: cond, body });
const iff = (cond: Expr, then: Stmt[]): Stmt => ({ k: 'if', c: cond, then });
const forTo = (name: string, lim: Expr, body: Stmt[]): Stmt => ({ k: 'for', init: decl('int', [name, int(0)]), c: bin('<', v(name), lim), upd: step(name), body });
const eq = (a: Expr, b: Expr) => bin('==', a, b);
const and = (a: Expr, b: Expr) => bin('&&', a, b);

const IDEA = 'Un grafo tiene vértices (aquí 0, 1, 2, …) unidos por aristas, que no tienen dirección, o por flechas, si es un grafo dirigido.';
const MATRIX = `En la matriz de adyacencia, ${c('g[i][j]')} vale 1 si hay arista (o flecha) de $i$ a $j$, y 0 si no: la fila $i$ dice a qué vértices se llega desde $i$. En un grafo sin dirección la matriz es simétrica.`;
const DFS_TEXT = 'El recorrido en profundidad (DFS) visita un vértice y, enseguida, el primer vecino que no ha visitado, y desde él otra vez lo mismo: sigue un camino hasta que ya no hay vecinos nuevos y entonces regresa al vértice anterior.';
const BFS_TEXT = 'El recorrido en anchura (BFS) usa una cola: saca el primer vértice de la cola, lo visita y forma al final de la cola a sus vecinos que todavía no han entrado. Así visita primero los vértices a una arista del inicio, después los que están a dos, y así.';

// ── Grafos y recorridos ────────────────────────────────────────────────────────────────────────────

type Adj = number[][];
const nbrs = (A: Adj, x: number) => A[x].flatMap((e, j) => (e ? [j] : []));
const zero = (n: number): Adj => Array.from({ length: n }, () => Array(n).fill(0));
/** Aristas `[i, j]` con i < j (sin dirección) o todas las flechas. */
const edgesOf = (A: Adj, undirected: boolean): [number, number][] => A.flatMap((row, i) => row.flatMap((e, j) => (e && (!undirected || i < j) ? [[i, j] as [number, number]] : [])));
const symm = (A: Adj): Adj => A.map((row, i) => row.map((e, j) => (e || A[j][i] ? 1 : 0)));

/** Grafo sin dirección conexo: un árbol al azar más `extra` aristas. */
function connected(r: Rng, n: number, extra: number): Adj {
  const A = zero(n), perm = r.shuffle(Array.from({ length: n }, (_, i) => i));
  for (let k = 1; k < n; k++) { const a = perm[k], b = perm[r.int(0, k - 1)]; A[a][b] = A[b][a] = 1; }
  const free = edgesOf(symm(zero(n).map((row, i) => row.map((_, j) => (i < j && !A[i][j] ? 1 : 0)))), true);
  for (const [a, b] of r.sample(free, Math.min(extra, free.length))) A[a][b] = A[b][a] = 1;
  return A;
}
/** Grafo dirigido con m flechas al azar (sin lazos). */
function directed(r: Rng, n: number, m: number): Adj {
  const A = zero(n), all: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) all.push([i, j]);
  for (const [a, b] of r.sample(all, m)) A[a][b] = 1;
  return A;
}
interface DfsRec { v: number; from: number; depth: number }
/** DFS recursivo con los vecinos de menor a mayor: el orden de visita (preorden), el de salida (posorden) y quién llamó. */
function dfs(A: Adj, s: number, seen: boolean[] = Array(A.length).fill(false)): { order: number[]; post: number[]; recs: DfsRec[] } {
  const order: number[] = [], post: number[] = [], recs: DfsRec[] = [];
  const go = (x: number, from: number, depth: number) => {
    seen[x] = true; order.push(x); recs.push({ v: x, from, depth });
    for (const y of nbrs(A, x)) if (!seen[y]) go(y, x, depth + 1);
    post.push(x);
  };
  go(s, -1, 0);
  return { order, post, recs };
}
interface BfsRow { v: number; added: number[]; queue: number[] }
/** BFS con los vecinos de menor a mayor; `late`: marca al sacar de la cola (y repite vértices). */
function bfs(A: Adj, s: number, late = false): { order: number[]; dist: number[]; parent: number[]; rows: BfsRow[] } {
  const n = A.length, dist = Array(n).fill(-1), parent = Array(n).fill(-1), seen = Array(n).fill(false), order: number[] = [], rows: BfsRow[] = [];
  const q = [s];
  dist[s] = 0;
  if (!late) seen[s] = true;
  let head = 0;
  while (head < q.length && q.length < n * n + 5) {
    const x = q[head++];
    if (late) seen[x] = true;
    order.push(x);
    const added: number[] = [];
    for (const y of nbrs(A, x)) if (!seen[y] && (late || dist[y] === -1)) {
      if (!late) seen[y] = true;
      if (dist[y] === -1) { dist[y] = dist[x] + 1; parent[y] = x; }
      q.push(y); added.push(y);
    }
    rows.push({ v: x, added, queue: q.slice(head) });
  }
  return { order, dist, parent, rows };
}
/** Componentes conexas: la etiqueta (desde 1) de cada vértice, en el orden del programa. */
function components(A: Adj): number[] {
  const comp = Array(A.length).fill(0);
  let k = 0;
  for (let x = 0; x < A.length; x++) if (!comp[x]) { k++; const seen = comp.map(y => y !== 0); for (const y of dfs(A, x, seen).order) comp[y] = k; }
  return comp;
}
/** Dijkstra: distancias, anterior en el camino, orden en que se fija cada vértice y cuántos caminos más cortos hay. */
function dijkstra(A: Adj, Wt: Adj, s: number): { dist: number[]; prev: number[]; fixed: number[]; ways: number[]; rows: { v: number; d: number; upd: string[] }[] } {
  const n = A.length, dist = Array(n).fill(Infinity), prev = Array(n).fill(-1), done = Array(n).fill(false), ways = Array(n).fill(0), fixed: number[] = [], rows: { v: number; d: number; upd: string[] }[] = [];
  dist[s] = 0; ways[s] = 1;
  for (let k = 0; k < n; k++) {
    let x = -1;
    for (let y = 0; y < n; y++) if (!done[y] && dist[y] < Infinity && (x < 0 || dist[y] < dist[x])) x = y;
    if (x < 0) break;
    done[x] = true; fixed.push(x);
    const upd: string[] = [];
    for (const y of nbrs(A, x)) if (!done[y]) {
      const nd = dist[x] + Wt[x][y];
      if (nd < dist[y]) { upd.push(`${y}: ${dist[y] === Infinity ? '∞' : dist[y]} → ${nd}`); dist[y] = nd; prev[y] = x; ways[y] = ways[x]; }
      else if (nd === dist[y]) ways[y] += ways[x];
    }
    rows.push({ v: x, d: dist[x], upd });
  }
  return { dist, prev, fixed, ways, rows };
}

// ── Textos, figuras y tablas ───────────────────────────────────────────────────────────────────────

const list = (xs: number[]) => (xs.length ? xs.join(', ') : 'ninguno');
const edgeText = (A: Adj, undirected: boolean, Wt?: Adj) => edgesOf(A, undirected).map(([i, j]) => `${i}${undirected ? '–' : '→'}${j}${Wt ? ` (${Wt[i][j]})` : ''}`).join(', ');
const figure = (A: Adj, undirected: boolean, opts: { Wt?: Adj; nodes?: number[]; caption?: string } = {}): GraphSpec => {
  const edges = edgesOf(A, undirected);
  return {
    rname: 'G', set: { name: 'V', items: A.map((_, i) => String(i)) }, edges, graph: true,
    ...(undirected ? { undirected: true as const } : {}),
    ...(opts.Wt ? { weights: edges.map(([i, j]) => opts.Wt![i][j]) } : {}),
    ...(opts.nodes ? { markNodes: opts.nodes } : {}),
    ...(opts.caption ? { caption: opts.caption } : {}),
  };
};
const matrixTable = (A: Adj): TableSpec => ({ head: ['', ...A.map((_, j) => String(j))], rows: A.map((row, i) => [String(i), ...row.map(String)]) });
const matrixTex = (A: Adj) => `\\begin{pmatrix} ${A.map(row => row.join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;
const dfsTable = (recs: DfsRec[], A: Adj): TableSpec => ({
  head: ['Visita', 'Llega desde', 'Vecinos (en orden)'],
  rows: recs.map(x => [`${'· '.repeat(x.depth)}${x.v}`, x.from < 0 ? '— (el inicio)' : String(x.from), list(nbrs(A, x.v))]),
});
const bfsTable = (rows: BfsRow[], dist?: number[]): TableSpec => ({
  head: ['Sale de la cola', ...(dist ? ['Distancia'] : []), 'Entran a la cola', 'Cola después'],
  rows: rows.map(x => [String(x.v), ...(dist ? [String(dist[x.v])] : []), list(x.added), x.queue.length ? x.queue.join(' ') : 'vacía']),
});

// ── gf-trace ───────────────────────────────────────────────────────────────────────────────────────

type Mode = 'nbrs' | 'dfs' | 'bfs' | 'dist' | 'comp';
interface TraceCfg { A: Adj; mode: Mode; s: number }
interface Variant { col?: boolean; post?: boolean; late?: boolean; nocheck?: boolean; undirected?: boolean }

const GP = (n: number): [ 'int[][]', string, number ] => ['int[][]', 'g', n];
const isEdge = (a: Expr, b: Expr) => eq(at2('g', a, b), int(1));

function traceProgram(g: TraceCfg, w: Variant = {}): Program {
  const n = g.A.length, A = w.undirected ? symm(g.A) : g.A;
  const main: Stmt[] = [decl('int', ['n', int(n)]), mat('g', A)];
  const funcs: Func[] = [];
  if (g.mode === 'nbrs') {
    main.push(forTo('i', N, [print(false, I, ':'), forTo('j', N, [iff(eq(w.col ? at2('g', v('j'), I) : at2('g', I, v('j')), int(1)), [print(false, ' ', v('j'))])]), print(true)]));
    return { funcs, main };
  }
  if (g.mode === 'dfs') {
    const visit = print(false, V, ' ');
    funcs.push(fn('dfs', 'void', [GP(n), ['int', 'n'], ['int[]', 'visto'], ['int', 'v']], [
      aset('visto', V, int(1)),
      ...(w.post ? [] : [visit]),
      forTo('w', N, [iff(and(isEdge(V, W), eq(at('visto', W), int(0))), [exec('dfs', G, N, v('visto'), W)])]),
      ...(w.post ? [visit] : []),
    ]));
    main.push(arr('visto', Array(n).fill(0)), exec('dfs', G, N, v('visto'), int(g.s)), print(true));
    return { funcs, main };
  }
  if (g.mode === 'bfs' || g.mode === 'dist') {
    const dist = g.mode === 'dist', cap = w.late ? n * n + 1 : n;
    const enqueue: Stmt[] = [aset('cola', v('fin'), W), step('fin')];
    const body: Stmt[] = [
      arr('cola', Array(cap).fill(0)),
      ...(dist ? [] : [arr('visto', Array(n).fill(0))]),
      decl('int', ['ini', int(0)], ['fin', int(0)]),
      aset('cola', v('fin'), v('s')), step('fin'),
      ...(dist ? [aset('dist', v('s'), int(0))] : w.late ? [] : [aset('visto', v('s'), int(1))]),
      whileS(bin('<', v('ini'), v('fin')), [
        decl('int', ['v', at('cola', v('ini'))]), step('ini'),
        ...(dist ? [] : [...(w.late ? [aset('visto', V, int(1))] : []), print(false, V, ' ')]),
        forTo('w', N, [iff(and(isEdge(V, W), dist ? eq(at('dist', W), int(-1)) : eq(at('visto', W), int(0))),
          dist ? [aset('dist', W, bin('+', at('dist', V), int(1))), ...enqueue] : [...(w.late ? [] : [aset('visto', W, int(1))]), ...enqueue])]),
      ]),
    ];
    funcs.push(fn(dist ? 'distancias' : 'bfs', 'void', [GP(n), ['int', 'n'], ['int', 's'], ...(dist ? [['int[]', 'dist'] as ['int[]', string]] : [])], body));
    if (dist) main.push(arr('dist', Array(n).fill(-1)), exec('distancias', G, N, int(g.s), v('dist')), forTo('i', N, [print(true, I, ': ', at('dist', I))]));
    else main.push(exec('bfs', G, N, int(g.s)), print(true));
    return { funcs, main };
  }
  // Componentes conexas.
  funcs.push(fn('marca', 'void', [GP(n), ['int', 'n'], ['int[]', 'comp'], ['int', 'v'], ['int', 'c']], [
    aset('comp', V, v('c')),
    forTo('w', N, [iff(and(isEdge(V, W), eq(at('comp', W), int(0))), [exec('marca', G, N, v('comp'), W, v('c'))])]),
  ]));
  const call: Stmt[] = [step('c'), exec('marca', G, N, v('comp'), V, v('c'))];
  main.push(arr('comp', Array(n).fill(0)), decl('int', ['c', int(0)]),
    forTo('v', N, w.nocheck ? call : [iff(eq(at('comp', V), int(0)), call)]),
    print(true, 'componentes: ', v('c')),
    forTo('i', N, [print(false, at('comp', I), ' ')]), print(true));
  return { funcs, main };
}
const outOf = (p: Program) => run(p, { maxSteps: 400000 }).out.replace(/\n+$/, '');

function traceCfg(r: Rng, t: number): TraceCfg | null {
  if (t === 0) {
    const n = r.int(4, 5), A = directed(r, n, r.int(n + 1, n + 3));
    if (A.every((row, i) => row.every((e, j) => e === A[j][i]))) return null;
    if (A.some(row => row.every(e => !e)) && r.bool(0.5)) return null;
    return { A, mode: 'nbrs', s: 0 };
  }
  if (t === 1 || t === 2) {
    const n = r.int(6, 7), A = connected(r, n, r.int(2, 3)), s = r.int(0, n - 1);
    const d = dfs(A, s).order, b = bfs(A, s).order;
    if (d.join() === b.join()) return null;
    if (t === 2 && bfs(A, s, true).order.length === n) return null;
    return { A, mode: t === 1 ? 'dfs' : 'bfs', s };
  }
  // Se elige el caso una vez y se reintenta dentro de él (las distancias se descartan más seguido).
  if (r.bool(0.5)) {
    for (let k = 0; k < 300; k++) {
      const n = r.int(5, 6), A = directed(r, n, r.int(n + 1, n + 3)), s = r.int(0, n - 1), d = bfs(A, s).dist;
      if (!d.some(x => x < 0) || Math.max(...d) < 2 || bfs(symm(A), s).dist.join() === d.join()) continue;
      return { A, mode: 'dist', s };
    }
    return null;
  }
  // Dos o tres componentes.
  const n = 7, k = r.int(2, 3), sizes = k === 2 ? any(r, [[3, 4], [2, 5], [4, 3]]) : any(r, [[2, 2, 3], [3, 2, 2], [1, 3, 3], [2, 3, 2]]);
  const perm = r.shuffle(Array.from({ length: n }, (_, i) => i)), A = zero(n);
  let at0 = 0;
  for (const sz of sizes) {
    const part = perm.slice(at0, at0 + sz); at0 += sz;
    const sub = connected(r, sz, sz >= 3 ? r.int(0, 1) : 0);
    for (let i = 0; i < sz; i++) for (let j = 0; j < sz; j++) if (sub[i][j]) A[part[i]][part[j]] = 1;
  }
  const comp = components(A);
  if (comp.every((x, i) => i === 0 || x >= comp[i - 1])) return null;
  return { A, mode: 'comp', s: 0 };
}

function traceEx(r: Rng, t: number, base: Base): Exercise | null {
  const g = traceCfg(r, t);
  if (!g) return null;
  const p = traceProgram(g), good = outOf(p), n = g.A.length, und = g.mode !== 'nbrs' && g.mode !== 'dist';
  const traps: { expected: string; message: string }[] = [];
  const add = (expected: string, message: string) => { if (expected !== good && !traps.some(x => x.expected === expected)) traps.push({ expected, message }); };
  const orderLine = (xs: number[]) => xs.map(x => `${x} `).join('');
  if (g.mode === 'nbrs') add(outOf(traceProgram(g, { col: true })), `Eso lee la columna ${c('g[j][i]')}: los vértices que tienen una flecha hacia ${c('i')}. La fila ${c('g[i][j]')} da las flechas que salen de ${c('i')}.`);
  if (g.mode === 'dfs') {
    add(outOf(traceProgram(g, { post: true })), `${c('dfs')} imprime el vértice al entrar, antes del ciclo que visita a sus vecinos; así sería si lo imprimiera al terminar con ellos.`);
    add(orderLine(bfs(g.A, g.s).order), `Ese es el recorrido en anchura (por capas). ${c('dfs')} se llama a sí misma con el primer vecino sin visitar antes de pasar al siguiente: sigue un camino hasta el fondo.`);
  }
  if (g.mode === 'bfs') {
    add(outOf(traceProgram(g, { late: true })), `${c('visto[w] = 1')} se marca al formar a ${c('w')} en la cola, no al sacarlo: así ningún vértice entra dos veces.`);
    add(orderLine(dfs(g.A, g.s).order), `Ese es el recorrido en profundidad. Con la cola, se visitan primero todos los vecinos del inicio, en orden, y después los vecinos de ellos.`);
  }
  if (g.mode === 'dist') {
    add(outOf(traceProgram(g, { undirected: true })), `Las flechas tienen dirección: ${c('g[v][w] == 1')} es una flecha de ${c('v')} a ${c('w')}, y no sirve para ir de ${c('w')} a ${c('v')}.`);
    const dd = Array(n).fill(-1);
    for (const x of dfs(g.A, g.s).recs) dd[x.v] = x.depth;
    add(dd.map((x, i) => `${i}: ${x}`).join('\n'), `Esa es la profundidad en el recorrido en profundidad. Con la cola, cada vértice recibe la distancia de quien lo descubre primero, y los vértices se descubren por capas: es el camino con menos flechas.`);
  }
  if (g.mode === 'comp') add(outOf(traceProgram(g, { nocheck: true })), `${c('main')} solo llama a ${c('marca')} con los vértices que todavía no tienen componente (${c('comp[v] == 0')}); si no, cada vértice contaría como una componente nueva.`);

  const steps = (): Step[] => {
    const s: Step[] = [{ text: `${IDEA} ${MATRIX}`, graph: figure(g.A, und), table: matrixTable(g.A) }];
    if (g.mode === 'nbrs') {
      s.push({ text: 'El programa recorre cada fila e imprime las columnas donde hay un 1: los vértices a los que llega una flecha desde $i$.', table: { head: ['Vértice', 'Fila', 'Imprime'], rows: g.A.map((row, i) => [String(i), c(row.join(' ')), c(`${i}:${nbrs(g.A, i).map(j => ` ${j}`).join('')}`)]) } });
      return s;
    }
    if (g.mode === 'dfs') {
      const d = dfs(g.A, g.s);
      s.push({ text: `${DFS_TEXT} En el programa, ${c('dfs')} marca el vértice, lo imprime y se llama con cada vecino sin visitar, de menor a mayor. Empieza en ${g.s}; los puntos indican qué tan honda va la llamada:`, table: dfsTable(d.recs, g.A) });
      s.push({ text: `Imprime los vértices en el orden en que los visita: ${c(d.order.join(' '))}.` });
      return s;
    }
    if (g.mode === 'bfs' || g.mode === 'dist') {
      const b = bfs(g.A, g.s);
      s.push({ text: `${BFS_TEXT} La cola es el arreglo ${c('cola')}: ${c('ini')} señala al primero y ${c('fin')} al lugar donde entra el siguiente. ${g.mode === 'dist' ? `Cuando ${c('w')} entra a la cola, su distancia es la de ${c('v')} más 1; ${c('-1')} quiere decir que todavía no se ha descubierto.` : `${c('visto')} marca los vértices que ya entraron.`} Empieza en ${g.s}:`, table: bfsTable(b.rows, g.mode === 'dist' ? b.dist : undefined) });
      s.push({ text: g.mode === 'dist'
        ? `Los vértices a los que no se llega siguiendo las flechas desde ${g.s} se quedan con ${c('-1')}: ${list(b.dist.flatMap((x, i) => (x < 0 ? [i] : [])))}. El programa imprime la distancia de cada vértice, del 0 al ${n - 1}.`
        : `Imprime los vértices en el orden en que salen de la cola: ${c(b.order.join(' '))}.`, ...(g.mode === 'dist' ? { table: { head: ['Vértice', 'Distancia desde ' + g.s], rows: b.dist.map((x, i) => [String(i), String(x)]) } } : {}) });
      return s;
    }
    const comp = components(g.A), k = Math.max(...comp);
    s.push({ text: `Una componente conexa es un grupo de vértices unidos entre sí por caminos, sin aristas hacia fuera. ${c('main')} recorre los vértices en orden; cuando uno no tiene componente (${c('comp[v] == 0')}), empieza una nueva y ${c('marca')} le pone el número ${c('c')} a todo lo que alcanza (un recorrido en profundidad).`, table: { head: ['Componente', 'Empieza en', 'Vértices'], rows: Array.from({ length: k }, (_, q) => { const vs = comp.flatMap((x, i) => (x === q + 1 ? [i] : [])); return [String(q + 1), String(vs[0]), list(vs)]; }) } });
    s.push({ text: `Hay ${k} componentes, y la última línea es la componente de cada vértice, del 0 al ${n - 1}: ${c(comp.join(' '))}.` });
    return s;
  };
  const prompt = g.mode === 'nbrs'
    ? `La matriz ${c('g')} guarda un grafo dirigido: ${c('g[i][j]')} vale 1 si hay una flecha de ${c('i')} a ${c('j')}. ¿Qué imprime el programa?`
    : g.mode === 'dfs'
      ? `La matriz ${c('g')} guarda un grafo sin dirección (${c('g[i][j]')} vale 1 si hay arista entre ${c('i')} y ${c('j')}); ${c('dfs')} lo recorre en profundidad. ¿Qué imprime el programa?`
      : g.mode === 'bfs'
        ? `La matriz ${c('g')} guarda un grafo sin dirección; ${c('bfs')} lo recorre en anchura con la cola ${c('cola')}. ¿Qué imprime el programa?`
        : g.mode === 'dist'
          ? `La matriz ${c('g')} guarda un grafo dirigido (${c('g[i][j]')} vale 1 si hay una flecha de ${c('i')} a ${c('j')}); ${c('distancias')} calcula, con un recorrido en anchura, cuántas flechas hay en el camino más corto desde ${c('s')}. ¿Qué imprime el programa?`
          : `La matriz ${c('g')} guarda un grafo sin dirección; el programa cuenta sus componentes conexas y le pone a cada vértice el número de su componente. ¿Qué imprime el programa?`;
  return outputExercise(base, {
    prompt, body: p, traps, steps,
    hints: g.mode === 'nbrs'
      ? ['Cada línea es una fila de la matriz: el vértice y las columnas donde hay un 1.', `La fila ${c('i')} dice a dónde llegan las flechas que salen de ${c('i')}.`]
      : [
          'Dibuja el grafo: une los vértices i y j cuando g[i][j] vale 1.',
          g.mode === 'dfs' ? 'Desde cada vértice, ve al primer vecino (el de número menor) que no hayas visitado; cuando ya no haya, regresa al anterior.'
            : g.mode === 'comp' ? 'Junta los vértices que están unidos por caminos; las componentes se numeran en el orden de su vértice más chico.'
              : 'Lleva la cola en una tabla: saca al primero y forma al final a sus vecinos que todavía no han entrado, de menor a mayor.',
        ],
  });
}

// ── gf-repr ────────────────────────────────────────────────────────────────────────────────────────

const tr = (value: number, message: string): Trap<Q> => ({ value: Q.of(value), message });
function num(key: string, title: string, prompt: string, value: number, label: string, traps: Trap<Q>[]): ProofPart {
  const seen = new Set([value]);
  const tt = traps.filter(x => { const k = Number(x.value.n); if (seen.has(k)) return false; seen.add(k); return true; });
  return { key, title, prompt, spec: numberSpec(Q.of(value), label, tt), answerTex: String(value) };
}
const proofEx = (base: Base, prompt: string, parts: ProofPart[], hints: string[], steps: Step[], extra: Partial<Exercise> = {}): Exercise => ({
  ...base, prompt, ...extra,
  answer: { kind: 'proof', parts, multi: true },
  answerTex: `\\begin{aligned}${parts.map(x => `&\\text{${x.title.toLowerCase().replace(/[{}\\$]/g, '')}: } ${x.answerTex}`).join(' \\\\ ')}\\end{aligned}`,
  hints, steps,
});

function reprEx(r: Rng, t: number, base: Base): Exercise | null {
  if (t === 0) {
    const n = r.int(5, 7), A = connected(r, n, r.int(1, 3)), m = edgesOf(A, true).length;
    const deg = A.map(row => row.reduce((a, b) => a + b, 0)), x = any(r, deg.flatMap((d, i) => (d >= 2 ? [i] : [])));
    if (x === undefined) return null;
    const parts = [
      num('grado', `Grado de ${x}`, `¿Cuál es el grado de ${x}, $\\deg(${x})$ (cuántas aristas tocan a ${x})?`, deg[x], 'Grado', [tr(deg[x] + 1, `El grado cuenta las aristas que tocan a ${x}, es decir, a sus vecinos; ${x} mismo no se cuenta.`)]),
      num('aristas', 'Aristas', '¿Cuántas aristas tiene el grafo?', m, 'Aristas', [tr(2 * m, 'Esa es la suma de los grados: cada arista se cuenta dos veces, una en cada extremo.')]),
      num('suma', 'Suma de grados', 'La suma de los grados de todos los vértices, $\\sum \\deg(v)$.', 2 * m, 'Suma', [tr(m, 'Cada arista suma 1 al grado de cada uno de sus dos extremos: la suma de los grados es el doble de las aristas.')]),
    ];
    return proofEx(base, `Un grafo sin dirección tiene los vértices 0 a ${n - 1} y las aristas ${edgeText(A, true)}.`, parts,
      ['El grado de un vértice es cuántas aristas lo tocan (cuántos vecinos tiene).', 'Cada arista toca a dos vértices.'],
      [
        { text: `${IDEA} El grado de un vértice, $\\deg(v)$, es cuántas aristas lo tocan.`, graph: figure(A, true, { nodes: [x] }), table: { head: ['Vértice', 'Vecinos', 'Grado'], rows: A.map((_, i) => [String(i), list(nbrs(A, i)), String(deg[i])]) } },
        { text: `El vértice ${x} tiene grado ${deg[x]}. Hay ${m} aristas, y la suma de los grados es $${deg.join(' + ')} = ${2 * m} = 2 \\cdot ${m}$: cada arista suma 1 en cada extremo, así que $\\sum \\deg(v) = 2m$ siempre (el lema del apretón de manos).` },
      ], { graph: figure(A, true) });
  }
  if (t === 1) {
    const n = r.int(5, 6), A = directed(r, n, r.int(n + 2, n + 4)), m = edgesOf(A, false).length;
    const out = A.map(row => row.reduce((a, b) => a + b, 0)), inn = A.map((_, j) => A.reduce((a, row) => a + row[j], 0));
    const xs = A.map((_, i) => i).filter(i => out[i] !== inn[i]);
    if (!xs.length) return null;
    const x = any(r, xs);
    const parts = [
      num('salida', `Salida de ${x}`, `¿Cuál es el grado de salida de ${x} (cuántas flechas salen de ${x})?`, out[x], 'Grado', [tr(inn[x], 'Esas son las flechas que llegan a ' + x + ' (grado de entrada).'), tr(out[x] + inn[x], 'Eso cuenta las que salen y las que llegan; se piden solo las que salen.')]),
      num('entrada', `Entrada de ${x}`, `¿Cuál es el grado de entrada de ${x} (cuántas flechas llegan a ${x})?`, inn[x], 'Grado', [tr(out[x], 'Esas son las flechas que salen de ' + x + '.')]),
      num('unos', 'Unos en la matriz', '¿Cuántos 1 tiene la matriz de adyacencia del grafo?', m, 'Unos', [tr(2 * m, 'En un grafo dirigido cada flecha es un solo 1 (fila de donde sale, columna a donde llega); la matriz no es simétrica.')]),
    ];
    return proofEx(base, `Un grafo dirigido tiene los vértices 0 a ${n - 1} y las flechas ${edgeText(A, false)}.`, parts,
      ['En un grafo dirigido, cada vértice tiene grado de salida (flechas que salen) y de entrada (flechas que llegan).', 'En la matriz, la fila de un vértice tiene sus flechas de salida y la columna, las de entrada.'],
      [
        { text: `${IDEA} En un grafo dirigido, el grado de salida cuenta las flechas que salen de un vértice y el de entrada, las que llegan. ${MATRIX}`, graph: figure(A, false, { nodes: [x] }), table: matrixTable(A) },
        { text: `Las flechas que salen de ${x} son los 1 de su fila (${out[x]}); las que llegan, los 1 de su columna (${inn[x]}). Cada flecha es un 1 en la matriz: ${m} en total, y es también la suma de los grados de salida (y la de los de entrada).`, table: { head: ['Vértice', 'Salida', 'Entrada'], rows: A.map((_, i) => [String(i), String(out[i]), String(inn[i])]) } },
      ], { graph: figure(A, false) });
  }
  if (t === 2) {
    const n = r.int(5, 7), A = connected(r, n, r.int(1, 4)), m = edgesOf(A, true).length, x = r.int(0, n - 1);
    const deg = A.map(row => row.reduce((a, b) => a + b, 0));
    const parts = [
      num('aristas', 'Aristas', '¿Cuántas aristas tiene el grafo?', m, 'Aristas', [tr(2 * m, 'Esos son los 1 de la matriz. En un grafo sin dirección cada arista aparece dos veces: en la fila $i$, columna $j$, y en la fila $j$, columna $i$.')]),
      num('grado', `Grado de ${x}`, `¿Cuál es el grado de ${x}?`, deg[x], 'Grado', [tr(2 * deg[x], `Eso cuenta los 1 de la fila y de la columna de ${x}. En un grafo sin dirección son los mismos vecinos (la matriz es simétrica): el grado es la suma de su fila.`), tr(n - deg[x], `Esos son los 0 de la fila de ${x}; el grado cuenta los 1.`)]),
      num('casillas', 'Casillas', '¿Cuántas casillas ocupa la matriz de adyacencia?', n * n, 'Casillas', [tr(2 * m, 'Esas son las casillas con 1; la matriz guarda también los 0.'), tr(n, 'La matriz tiene una fila y una columna por vértice.')]),
      num('listas', 'Listas', '¿Cuántos vecinos se guardan en total en las listas de adyacencia (una lista por vértice)?', 2 * m, 'Vecinos', [tr(m, 'Sin dirección, cada arista aparece en dos listas: la de cada extremo.'), tr(n * n, 'Las listas guardan solo los vecinos, no los 0.')]),
    ];
    return proofEx(base, `Esta es la matriz de adyacencia de un grafo sin dirección con los vértices 0 a ${n - 1}: $${matrixTex(A)}$.`, parts,
      ['Cada 1 en la fila $i$ es un vecino de $i$; la matriz es simétrica.', 'La matriz tiene $n \\times n$ casillas; las listas guardan un vecino por cada 1.'],
      [
        { text: `${MATRIX} Las listas de adyacencia guardan, para cada vértice, solo sus vecinos.`, graph: figure(A, true), table: { head: ['Vértice', 'Lista de vecinos', 'Grado'], rows: A.map((_, i) => [String(i), list(nbrs(A, i)), String(deg[i])]) } },
        { text: `La matriz tiene ${2 * m} unos y, como cada arista aparece dos veces, ${m} aristas. Ocupa $${n} \\times ${n} = ${n * n}$ casillas; las listas guardan ${2 * m} vecinos. Con pocos vecinos por vértice, las listas ocupan mucho menos ($O(n + m)$ contra $O(n^2)$); la matriz responde en $O(1)$ si dos vértices son vecinos.` },
      ]);
  }
  // Difícil: caminos de longitud 2 (A²) y alcanzables.
  const n = r.int(5, 6), A = directed(r, n, r.int(n + 2, n + 5));
  const A2 = A.map((row, i) => row.map((_, j) => A[i].reduce((s2, e, k) => s2 + e * A[k][j], 0)));
  const pairs: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (A2[i][j] >= 2 && i !== j) pairs.push([i, j]);
  if (!pairs.length) return null;
  const [a, b] = any(r, pairs), via = A[a].flatMap((e, k) => (e && A[k][b] ? [k] : []));
  const reach = bfs(A, a).dist, R = reach.filter((d, i) => d > 0 && i !== a).length;
  if (reach.every(d => d >= 0) && r.bool(0.6)) return null;
  const parts = [
    num('caminos', `De ${a} a ${b}`, `¿Cuántos caminos de exactamente 2 flechas van de ${a} a ${b}?`, A2[a][b], 'Caminos', [tr(A[a][b], `Eso es la casilla $A_{${a}${b}}$ (una sola flecha). Los caminos de dos flechas pasan por un vértice intermedio $k$ con $${a} \\to k \\to ${b}$.`), tr(1, `Hay más de un vértice intermedio posible.`)]),
    num('alcanza', 'Alcanzables', `¿A cuántos vértices (sin contar al ${a}) se puede llegar desde ${a} siguiendo las flechas?`, R, 'Vértices', [tr(A[a].reduce((x, y) => x + y, 0), `Esos son los que están a una flecha; también cuentan los que están a dos o más.`), tr(bfs(symm(A), a).dist.filter((d, i) => d > 0 && i !== a).length, 'Eso ignora la dirección de las flechas.'), tr(bfs(A.map((row, i) => row.map((_, j) => A[j][i])), a).dist.filter((d, i) => d > 0 && i !== a).length, `Esos son los vértices desde los que se llega a ${a}; se pide a cuántos se llega saliendo de ${a}.`), tr(n - 1, `No a todos se llega: a algunos vértices no llega ningún camino de flechas que salga de ${a}.`)]),
  ];
  return proofEx(base, `Esta es la matriz de adyacencia $A$ de un grafo dirigido con los vértices 0 a ${n - 1} ($A_{ij} = 1$ si hay una flecha de $i$ a $j$): $A = ${matrixTex(A)}$.`, parts,
    [`Un camino de dos flechas de ${a} a ${b} pasa por un $k$ con $A_{${a}k} = 1$ y $A_{k${b}} = 1$.`, 'Para los alcanzables, haz un recorrido (en anchura o en profundidad) siguiendo las flechas.'],
    [
      { text: `${MATRIX}`, graph: figure(A, false, { nodes: [a, b] }) },
      { text: `Un camino $${a} \\to k \\to ${b}$ necesita un 1 en la fila ${a}, columna $k$, y otro en la fila $k$, columna ${b}: es el producto de la fila ${a} por la columna ${b}, la casilla $(A^2)_{${a}${b}}$ del cuadrado de la matriz. Aquí $k$ puede ser ${list(via)}: ${A2[a][b]} caminos.`, table: { head: ['$k$', `$A_{${a}k}$`, `$A_{k${b}}$`, 'Producto'], rows: A.map((_, k) => [String(k), String(A[a][k]), String(A[k][b]), String(A[a][k] * A[k][b])]) } },
      { text: `Desde ${a}, siguiendo las flechas (un recorrido en anchura), se llega a ${list(reach.flatMap((d, i) => (d > 0 && i !== a ? [i] : [])))}: ${R} vértices.`, table: { head: ['Vértice', 'Flechas desde ' + a], rows: reach.map((d, i) => [String(i), d < 0 ? 'no se llega' : String(d)]) } },
    ]);
}

// ── gf-search ──────────────────────────────────────────────────────────────────────────────────────

function searchEx(r: Rng, t: number, base: Base): Exercise | null {
  const rule = 'Los vecinos se revisan de menor a mayor.';
  if (t <= 2) {
    const n = r.int(6, 8), A = connected(r, n, r.int(2, 4)), s = r.int(0, n - 1);
    const b = bfs(A, s), d = dfs(A, s);
    if (b.order.join() === d.order.join()) return null;
    const ddepth = Array(n).fill(0), dpar = Array(n).fill(-1);
    for (const x of d.recs) { ddepth[x.v] = x.depth; dpar[x.v] = x.from; }
    const prompt = `Un grafo sin dirección tiene los vértices 0 a ${n - 1} y las aristas ${edgeText(A, true)}.`;
    const bfsStep: Step = { text: `${BFS_TEXT} Empezando en ${s}:`, table: bfsTable(b.rows, b.dist) };
    const dfsStep: Step = { text: `${DFS_TEXT} Empezando en ${s} (los puntos indican qué tan hondo va el camino):`, table: dfsTable(d.recs, A) };
    if (t === 0) {
      const far = A.map((_, i) => i).filter(i => b.dist[i] >= 2 && ddepth[i] !== b.dist[i]);
      if (!far.length) return null;
      const x = any(r, far), maxd = Math.max(...b.dist), k = r.int(2, maxd), cnt = b.dist.filter(z => z === k).length;
      const parts = [
        num('dist', `Distancia a ${x}`, `¿Cuántas aristas tiene el camino más corto de ${s} a ${x}?`, b.dist[x], 'Aristas', [tr(ddepth[x], 'Eso es lo que se baja en el recorrido en profundidad, que no busca el camino más corto: el recorrido en anchura (por capas) sí lo encuentra.')]),
        num('capa', `A distancia ${k}`, `¿Cuántos vértices están exactamente a ${k} aristas de ${s}?`, cnt, 'Vértices', [tr(b.dist.filter(z => z > 0 && z <= k).length, `Eso cuenta los que están a ${k} o menos.`)]),
      ];
      return proofEx(base, `${prompt} Se recorre en anchura desde ${s}.`, parts,
        ['El recorrido en anchura visita por capas: primero los vecinos de ' + s + ', después los vecinos de ellos, y así.', 'La capa de un vértice es su distancia: cuántas aristas tiene el camino más corto.'],
        [bfsStep, { text: `Así queda cada vértice por capas; la distancia a ${x} es ${b.dist[x]}, y a distancia ${k} hay ${cnt} vértices.`, graph: figure(A, true, { nodes: [s, x] }), table: { head: ['Distancia', 'Vértices'], rows: Array.from({ length: maxd + 1 }, (_, q) => [String(q), list(b.dist.flatMap((z, i) => (z === q ? [i] : [])))]) } }],
        { given: [rule], graph: figure(A, true) });
    }
    const isDfs = t === 1, ord = isDfs ? d.order : b.order, other = isDfs ? b.order : d.order;
    const ks = ord.map((_, i) => i).filter(i => i >= 2 && ord[i] !== other[i]);
    const par = isDfs ? dpar : b.parent, opar = isDfs ? b.parent : dpar;
    const xs = A.map((_, i) => i).filter(i => i !== s && par[i] !== opar[i]);
    if (!ks.length || !xs.length) return null;
    const k = any(r, ks), x = any(r, xs);
    const parts = [
      num('k', `Lugar ${k + 1}`, `¿Qué vértice se visita en el lugar ${k + 1} (${s} es el primero)?`, ord[k], 'Vértice', [tr(other[k], isDfs ? 'Ese sería el recorrido en anchura (por capas). En profundidad se sigue un camino hasta el fondo antes de regresar.' : 'Ese sería el recorrido en profundidad. En anchura se visitan primero todos los vecinos del inicio.')]),
      num('padre', `Padre de ${x}`, `¿Desde qué vértice se llega a ${x} por primera vez (su padre en el árbol del recorrido)?`, par[x], 'Vértice', [tr(opar[x], isDfs ? 'Así sería en el recorrido en anchura.' : 'Así sería en el recorrido en profundidad.')]),
    ];
    return proofEx(base, `${prompt} Se recorre ${isDfs ? 'en profundidad' : 'en anchura'} desde ${s}.`, parts,
      [isDfs ? 'Desde cada vértice, ve al primer vecino (el menor) que no hayas visitado; si no queda ninguno, regresa al anterior.' : 'Lleva la cola: saca al primero y forma al final a sus vecinos que no han entrado, de menor a mayor.', 'El padre de un vértice es el vértice desde el que se descubrió.'],
      [isDfs ? dfsStep : bfsStep, { text: `Orden de visita: ${ord.join(', ')}. En el lugar ${k + 1} está ${ord[k]}; a ${x} se llega desde ${par[x]}. Las aristas de padre a hijo forman el árbol del recorrido. En la figura se marcan el inicio, ${s}, y el vértice ${x}.`, graph: figure(A, true, { nodes: [s, x] }) }],
      { given: [rule], graph: figure(A, true) });
  }
  // Difícil: Dijkstra.
  const n = r.int(5, 6), A = connected(r, n, r.int(2, 3)), Wt = zero(n);
  for (const [i, j] of edgesOf(A, true)) Wt[i][j] = Wt[j][i] = r.int(1, 9);
  const s = r.int(0, n - 1), dj = dijkstra(A, Wt, s);
  if (new Set(dj.dist).size !== n || dj.ways.some(w => w !== 1)) return null;
  const b = bfs(A, s);
  const hopW = (x: number) => { let w = 0, y = x; while (b.parent[y] >= 0) { w += Wt[b.parent[y]][y]; y = b.parent[y]; } return w; };
  const xs = A.map((_, i) => i).filter(i => i !== s && hopW(i) !== dj.dist[i] && dj.prev[i] !== s);
  if (!xs.length) return null;
  const x = any(r, xs), pos = dj.fixed.indexOf(x) + 1;
  const path: number[] = [];
  for (let y = x; y >= 0; y = dj.prev[y]) path.unshift(y);
  const parts = [
    num('dist', `Distancia a ${x}`, `¿Cuánto pesa el camino más corto de ${s} a ${x}?`, dj.dist[x], 'Peso', [
      tr(hopW(x), 'Ese es el camino con menos aristas, pero no el más ligero: hay que sumar los pesos.'),
      ...(A[s][x] ? [tr(Wt[s][x], `Esa es la arista directa de ${s} a ${x}; un camino con más aristas pesa menos.`)] : []),
    ]),
    num('prev', `Antes de ${x}`, `En ese camino, ¿qué vértice está justo antes de ${x}?`, dj.prev[x], 'Vértice', [tr(b.parent[x], 'Ese es el anterior en el camino con menos aristas.'), tr(s, `${s} es el inicio, pero el camino más ligero no va directo: pasa por otros vértices.`), ...(pos >= 3 ? [tr(dj.fixed[pos - 2], `Ese es el vértice que Dijkstra fijó justo antes de ${x}, no necesariamente el anterior en su camino.`)] : [])]),
    num('orden', `Orden de ${x}`, `¿En qué lugar fija Dijkstra la distancia de ${x} (${s} es el primero)?`, pos, 'Lugar', [tr(b.order.indexOf(x) + 1, 'Ese es su lugar en el recorrido en anchura. Dijkstra fija primero el vértice con la distancia más chica, no el más cercano en aristas.'), tr(pos - 1, `El inicio, ${s}, es el primero que se fija (con distancia 0): cuenta en el orden.`)]),
  ];
  return proofEx(base, `Un grafo sin dirección tiene los vértices 0 a ${n - 1} y las aristas, con su peso entre paréntesis, ${edgeText(A, true, Wt)}. Se buscan los caminos más cortos desde ${s} con el algoritmo de Dijkstra.`, parts,
    ['Lleva una tabla de distancias: al principio, 0 para ' + s + ' e infinito para los demás.', 'En cada paso, fija el vértice no fijado con la distancia más chica y mejora a sus vecinos: distancia del fijado + peso de la arista.'],
    [
      { text: 'El algoritmo de Dijkstra busca los caminos más cortos (los de menor peso total) desde un vértice, cuando los pesos no son negativos. Empieza con distancia 0 en el inicio e infinito en los demás. En cada paso fija el vértice no fijado con la distancia más chica (ya no puede mejorar) y revisa a sus vecinos: si llegar por él cuesta menos, actualiza su distancia y su anterior.', graph: figure(A, true, { Wt, nodes: [s] }) },
      { text: `Los pasos, desde ${s}:`, table: { head: ['Paso', 'Se fija', 'Distancia', 'Mejora a'], rows: dj.rows.map((row, i) => [String(i + 1), String(row.v), String(row.d), row.upd.join('; ') || 'nadie']) } },
      { text: `A ${x} se llega con peso ${dj.dist[x]} por el camino ${path.join(' → ')}; el anterior es ${dj.prev[x]} y se fija en el lugar ${pos}. (El camino con menos aristas pesaría ${hopW(x)}.)`, graph: figure(A, true, { Wt, nodes: path }) },
    ], { graph: figure(A, true, { Wt }) });
}

// ── Generadores ────────────────────────────────────────────────────────────────────────────────────

const gen = (id: string, title: string, description: string, f: (r: Rng, t: number, base: Base) => Exercise | null): Generator => ({
  id, topic: 'graphs', title, description,
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; i < 400; i++) { const ex = f(r, d, base); if (ex) return ex; }
    throw new Error(`${id}: no se pudo generar`);
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let i = 0; i < 400; i++) { const ex = f(r, 0, base); if (ex) return ex; }
    throw new Error(`${id}: no se pudo generar`);
  },
});

export const gfTrace = gen('gf-trace', 'Rastreo con un grafo',
  'Qué imprime un programa con la matriz de adyacencia de un grafo: los vecinos de cada vértice en un grafo dirigido (básico), el recorrido en profundidad recursivo (normal), el recorrido en anchura con una cola (intermedio), y las distancias con un recorrido en anchura en un grafo dirigido o las componentes conexas (difícil).',
  traceEx);
export const gfRepr = gen('gf-repr', 'Grados, matriz y listas',
  'Grados y número de aristas de un grafo (básico); grados de entrada y de salida de un grafo dirigido (normal); con la matriz de adyacencia, las aristas y lo que ocupan la matriz y las listas de adyacencia (intermedio), y los caminos de dos flechas y los vértices alcanzables (difícil).',
  reprEx);
export const gfSearch = gen('gf-search', 'Recorridos y caminos más cortos',
  'Recorrer un grafo a mano: distancias con el recorrido en anchura (básico), el orden de visita y el padre en el recorrido en profundidad (normal) y en anchura (intermedio), y el algoritmo de Dijkstra: el peso del camino más corto, el vértice anterior y en qué orden se fija (difícil).',
  searchEx);

export const graphGenerators: readonly Generator[] = [gfTrace, gfRepr, gfSearch];

export const _test = { dfs, bfs, components, dijkstra, traceProgram, symm };
