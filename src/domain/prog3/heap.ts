// Programación 3, Unidad 8 (0.82.0): montículos y colas de prioridad. Un montículo binario es un árbol binario completo
// guardado en un arreglo, nivel por nivel (los hijos de la posición i están en 2i + 1 y 2i + 2, su padre en (i - 1) / 2),
// en el que cada nodo es menor o igual que sus hijos (de mínimos) o mayor o igual (de máximos): la raíz es siempre el
// menor (o el mayor). Es lo que hay dentro de priority_queue, PriorityQueue, heapq y BinaryHeap.
//
// - pq-trace: qué imprime un programa con un montículo en un arreglo de enteros: insertar subiendo la clave (básico: una
//   subida por clave; normal: varias, de mínimos o de máximos, imprimiendo el arreglo o los intercambios de cada
//   inserción), sacar la raíz bajando la última clave (intermedio) y construir el montículo de abajo hacia arriba
//   (difícil). Las trampas son la salida del mismo programa con el error típico (no subir la clave, subir un solo nivel,
//   el orden al revés, bajar siempre por el hijo izquierdo, no bajar la clave, construir de la raíz hacia abajo).
// - pq-place: sin programa, con el arreglo del montículo: las posiciones del padre y los hijos y el nivel de una clave
//   (básico), dónde queda una clave al insertarla (normal), qué pasa al sacar la raíz (intermedio) y cómo queda al
//   construirlo de abajo hacia arriba (difícil).
// - pq-cost: cuántos niveles tiene (básico), el peor caso al insertar y al sacar (normal), el peor caso al construirlo de
//   abajo hacia arriba o insertando una por una (intermedio) y los intercambios de heapsort (difícil).
//
// Los programas usan arreglos y funciones, así que están en los cinco lenguajes (C incluido).
import type { Exercise, Generator, HeapView, ProofPart, Step, TableSpec, Trap } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { Q } from '../../core/numbers/rational';
import { arr, aset, at, bin, call, decl, exec, fn, int, print, ret, run, set, step, v, type Expr, type Func, type Program, type Stmt } from '../programming/lang';
import { c, numberSpec, outputExercise, type Base } from '../programming/shared';

/** Elemento al azar sin la inclinación de SimpleRng.pick (que favorece al primero). */
const any = <T>(r: Rng, xs: readonly T[]): T => xs[Math.floor(r.next() * xs.length)];
const I = v('i'), J = v('j'), N = v('n'), X = v('x'), H = v('h'), P = v('p');
const whileS = (cond: Expr, body: Stmt[]): Stmt => ({ k: 'while', c: cond, body });
const iff = (cond: Expr, then: Stmt[]): Stmt => ({ k: 'if', c: cond, then });
const BREAK: Stmt = { k: 'break' };
const forUp = (name: string, lim: Expr, body: Stmt[]): Stmt => ({ k: 'for', init: decl('int', [name, int(0)]), c: bin('<', v(name), lim), upd: step(name), body });

type Kind = 'min' | 'max';
const KIND_NAME: Record<Kind, string> = { min: 'montículo de mínimos', max: 'montículo de máximos' };
const IDEA = `Un montículo binario es un árbol binario completo (todos los niveles llenos, menos quizá el último, que se llena de izquierda a derecha) en el que cada nodo es menor o igual que sus hijos (montículo de mínimos) o mayor o igual (montículo de máximos): así, la raíz es siempre la clave menor (o la mayor). Se guarda en un arreglo, nivel por nivel: los hijos de la posición $i$ están en $2i + 1$ y $2i + 2$, y su padre en $\\left\\lfloor \\frac{i - 1}{2} \\right\\rfloor$. Es una cola de prioridad: lo que hay dentro de ${c('priority_queue')} en C++, ${c('PriorityQueue')} en Java, ${c('heapq')} en Python y ${c('BinaryHeap')} en Rust.`;
const ORDER: Record<Kind, string> = { min: 'cada nodo es menor que sus hijos', max: 'cada nodo es mayor que sus hijos' };
const UP_TEXT: Record<Kind, string> = {
  min: 'Para insertar, la clave nueva se pone al final del arreglo y sube: mientras sea menor que su padre, se intercambia con él.',
  max: 'Para insertar, la clave nueva se pone al final del arreglo y sube: mientras sea mayor que su padre, se intercambia con él.',
};
const DOWN_TEXT: Record<Kind, string> = {
  min: 'Para sacar la raíz (el mínimo), la última clave pasa a la raíz y baja: mientras sea mayor que alguno de sus hijos, se intercambia con el menor de los dos.',
  max: 'Para sacar la raíz (el máximo), la última clave pasa a la raíz y baja: mientras sea menor que alguno de sus hijos, se intercambia con el mayor de los dos.',
};
const BUILD_TEXT = 'Para construir el montículo con un arreglo ya lleno, se baja cada clave que tiene hijos, de la última de ellas (la posición $\\left\\lfloor \\frac{n}{2} \\right\\rfloor - 1$) hacia la raíz: cuando se baja una clave, sus dos subárboles ya son montículos.';

// ── Simulación ─────────────────────────────────────────────────────────────────────────────────────

const better = (k: Kind, a: number, b: number) => (k === 'min' ? a < b : a > b);
const parent = (i: number) => Math.floor((i - 1) / 2);
/** Un intercambio: la clave `a`, que estaba en la posición `i`, cambia con `b`, que estaba en `j`. */
interface Move { a: number; b: number; i: number; j: number }
type UpVar = 'ok' | 'none' | 'one' | 'flip';
type DownVar = 'ok' | 'left';

/** Sube la clave de la posición i. `one`: un solo nivel (un if en vez del while); `flip`: el orden al revés. */
function siftUp(h: number[], i: number, k: Kind, v: UpVar = 'ok'): Move[] {
  const mv: Move[] = [];
  if (v === 'none') return mv;
  const kk: Kind = v === 'flip' ? (k === 'min' ? 'max' : 'min') : k;
  while (i > 0 && better(kk, h[i], h[parent(i)])) {
    const p = parent(i);
    mv.push({ a: h[i], b: h[p], i, j: p });
    [h[i], h[p]] = [h[p], h[i]];
    i = p;
    if (v === 'one') break;
  }
  return mv;
}
/** Baja la clave de la posición i entre las primeras n. `left`: siempre por el hijo izquierdo. */
function siftDown(h: number[], n: number, i: number, k: Kind, v: DownVar = 'ok'): Move[] {
  const mv: Move[] = [];
  while (2 * i + 1 < n) {
    let ch = 2 * i + 1;
    if (v === 'ok' && ch + 1 < n && better(k, h[ch + 1], h[ch])) ch++;
    if (!better(k, h[ch], h[i])) break;
    mv.push({ a: h[i], b: h[ch], i, j: ch });
    [h[i], h[ch]] = [h[ch], h[i]];
    i = ch;
  }
  return mv;
}
interface InsRec { key: number; moves: Move[]; pos: number; after: number[] }
/** Inserta las claves una por una. */
function insertAll(keys: number[], k: Kind, v: UpVar = 'ok', start: number[] = []): { h: number[]; recs: InsRec[] } {
  const h = [...start], recs: InsRec[] = [];
  for (const key of keys) {
    h.push(key);
    const moves = siftUp(h, h.length - 1, k, v);
    recs.push({ key, moves, pos: moves.length ? moves[moves.length - 1].j : h.length - 1, after: [...h] });
  }
  return { h, recs };
}
interface PopRec { top: number; last: number; moves: Move[]; pos: number; after: number[] }
/** Saca la raíz: la última clave pasa a la raíz y baja (`nobaja`: no baja). */
function popTop(h: number[], k: Kind, v: DownVar | 'nobaja' = 'ok'): PopRec {
  const top = h[0], last = h.pop()!;
  let moves: Move[] = [];
  if (h.length) {
    h[0] = last;
    if (v !== 'nobaja') moves = siftDown(h, h.length, 0, k, v);
  }
  return { top, last, moves, pos: moves.length ? moves[moves.length - 1].j : 0, after: [...h] };
}
interface BuildRec { i: number; key: number; moves: Move[]; after: number[] }
/** Construye de abajo hacia arriba (`up`: el ciclo al revés, de la raíz hacia abajo). */
function build(a: number[], k: Kind, v: DownVar | 'up' = 'ok'): { h: number[]; recs: BuildRec[] } {
  const h = [...a], n = h.length, recs: BuildRec[] = [];
  const order = Array.from({ length: Math.floor(n / 2) }, (_, i) => i);
  if (v !== 'up') order.reverse();
  for (const i of order) {
    const key = h[i], moves = siftDown(h, n, i, k, v === 'left' ? 'left' : 'ok');
    recs.push({ i, key, moves, after: [...h] });
  }
  return { h, recs };
}
const isHeap = (h: number[], k: Kind) => h.every((x, i) => i === 0 || !better(k, x, h[parent(i)]));
/** n claves distintas de 1 a 99. */
const keysOf = (r: Rng, n: number, hi = 99) => r.sample(Array.from({ length: hi }, (_, i) => i + 1), n);
const level = (i: number) => Math.floor(Math.log2(i + 1));
const sumMoves = (xs: { moves: Move[] }[]) => xs.reduce((s, x) => s + x.moves.length, 0);
/** Altura de la posición i en un montículo de n claves: cuántas veces puede bajar como máximo. */
const heightAt = (i: number, n: number) => { let d = 0; while ((i + 1) * 2 ** (d + 1) <= n) d++; return d; };

// ── Textos, tablas y el árbol ──────────────────────────────────────────────────────────────────────

const listText = (xs: number[]) => xs.join(', ');
const movesText = (mv: Move[], verb: string) => (mv.length ? mv.map(m => `con ${m.b} (posición ${m.j})`).join(', ') : `no ${verb}`);
/** En prosa: «se intercambia con 34 (posición 2) y luego con 80 (posición 0)». */
const movesProse = (mv: Move[], verb: string) => (mv.length ? `se intercambia ${mv.map(m => `con ${m.b} (posición ${m.j})`).join(', luego ').replace(/, luego ([^,]*)$/, ' y luego $1')}` : `no ${verb}`);
const arrCell = (h: number[]) => c(h.join(' '));
/** El montículo como árbol (el diagrama de nodos con dos enlaces de Programación 2). */
const treeView = (h: number[]): HeapView => ({
  fields: ['clave'], links: ['izq', 'der'], vars: [],
  nodes: h.map((x, i) => ({ id: i, vals: [String(x)], links: [2 * i + 1 < h.length ? 2 * i + 1 : null, 2 * i + 2 < h.length ? 2 * i + 2 : null], lost: false })),
});
const posTable = (h: number[]): TableSpec => ({
  head: ['Posición', 'Clave', 'Hijos (posiciones)'],
  rows: h.map((x, i) => [String(i), String(x), [2 * i + 1, 2 * i + 2].filter(j => j < h.length).join(' y ') || '—']),
});
const insTable = (recs: InsRec[]): TableSpec => ({
  head: ['Inserta', 'Sube: cambia', 'Queda en', 'Arreglo'],
  rows: recs.map(x => [String(x.key), movesText(x.moves, 'sube'), String(x.pos), arrCell(x.after)]),
});
const popTable = (recs: PopRec[]): TableSpec => ({
  head: ['Sale', 'Pasa a la raíz', 'Baja: cambia', 'Arreglo'],
  rows: recs.map(x => [String(x.top), x.after.length ? String(x.last) : '—', movesText(x.moves, 'baja'), x.after.length ? arrCell(x.after) : 'vacío']),
});
const buildTable = (recs: BuildRec[]): TableSpec => ({
  head: ['Posición', 'Baja', 'Cambia', 'Arreglo'],
  rows: recs.map(x => [String(x.i), String(x.key), movesText(x.moves, 'baja'), arrCell(x.after)]),
});
const treeStep = (text: string, h: number[]): Step => ({ text, heap: treeView(h), table: posTable(h) });

// ── pq-trace ───────────────────────────────────────────────────────────────────────────────────────

type Mode = 'array' | 'swaps' | 'pop' | 'build';
interface TraceCfg { kind: Kind; keys: number[]; mode: Mode; pops: number }
interface Variant { up?: UpVar; down?: DownVar; nobaja?: boolean; upward?: boolean }

const PAR = bin('/', bin('-', I, int(1)), int(2));
const lt = (k: Kind, a: Expr, b: Expr): Expr => bin(k === 'min' ? '<' : '>', a, b);
const swap = (a: Expr, b: Expr): Stmt[] => [decl('int', ['tmp', at('t', a)]), aset('t', a, at('t', b)), aset('t', b, v('tmp'))];
const TP: [ 'int[]', string ] = ['int[]', 't'];

/** inserta(t, n, x): pone x en t[n] y la sube; con `count`, regresa cuántos intercambios hizo. */
function insertFn(k: Kind, count: boolean, u: UpVar): Func {
  const body: Stmt[] = [aset('t', N, X)];
  if (u === 'none') {
    if (count) body.push(ret(int(0)));
    return fn('inserta', count ? 'int' : 'void', [TP, ['int', 'n'], ['int', 'x']], body);
  }
  body.push(count ? decl('int', ['i', N], ['cambios', int(0)]) : decl('int', ['i', N]));
  const kk: Kind = u === 'flip' ? (k === 'min' ? 'max' : 'min') : k;
  const cond = bin('&&', bin('>', I, int(0)), lt(kk, at('t', I), at('t', PAR)));
  const inner: Stmt[] = [decl('int', ['p', PAR]), ...swap(I, P), set('i', P), ...(count ? [step('cambios')] : [])];
  body.push(u === 'one' ? iff(cond, inner) : whileS(cond, inner));
  if (count) body.push(ret(v('cambios')));
  return fn('inserta', count ? 'int' : 'void', [TP, ['int', 'n'], ['int', 'x']], body);
}
/** baja(t, n, i): baja la clave de la posición i entre las primeras n. */
function downFn(k: Kind, d: DownVar): Func {
  const C1 = bin('+', bin('*', int(2), I), int(1)), H1 = bin('+', H, int(1));
  return fn('baja', 'void', [TP, ['int', 'n'], ['int', 'i']], [whileS(bin('<', C1, N), [
    decl('int', ['h', C1]),
    ...(d === 'left' ? [] : [iff(bin('&&', bin('<', H1, N), lt(k, at('t', H1), at('t', H))), [set('h', H1)])]),
    iff(bin(k === 'min' ? '<=' : '>=', at('t', I), at('t', H)), [BREAK]),
    ...swap(I, H),
    set('i', H),
  ])]);
}
/** sacar(t, n): regresa la raíz; la última clave pasa a la raíz y baja. */
const popFn = (nobaja: boolean): Func => fn('sacar', 'int', [TP, ['int', 'n']], [
  decl('int', ['raiz', at('t', int(0))]),
  aset('t', int(0), at('t', bin('-', N, int(1)))),
  ...(nobaja ? [] : [exec('baja', v('t'), bin('-', N, int(1)), int(0))]),
  ret(v('raiz')),
]);
/** construir(t, n): baja cada clave con hijos, de la posición n / 2 - 1 a la 0 (`upward`: de la 0 hacia abajo). */
const buildFn = (upward: boolean): Func => fn('construir', 'void', [TP, ['int', 'n']], [
  upward
    ? forUp('i', bin('/', N, int(2)), [exec('baja', v('t'), N, I)])
    : { k: 'for', init: decl('int', ['i', bin('-', bin('/', N, int(2)), int(1))]), c: bin('>=', I, int(0)), upd: step('i', '--'), body: [exec('baja', v('t'), N, I)] },
]);
const printArr: Stmt[] = [forUp('i', N, [print(false, at('t', I), ' ')]), print(true)];

function traceProgram(g: TraceCfg, w: Variant = {}): Program {
  const n = g.keys.length, funcs: Func[] = [], main: Stmt[] = [];
  if (g.mode === 'build') {
    funcs.push(downFn(g.kind, w.down ?? 'ok'), buildFn(!!w.upward), popFn(!!w.nobaja));
    main.push(decl('int', ['n', int(n)]), arr('t', g.keys), exec('construir', v('t'), N), ...printArr);
    for (let q = 0; q < g.pops; q++) main.push(print(true, 'sale ', call('sacar', v('t'), N)), step('n', '--'));
    main.push(...printArr);
    return { funcs, main };
  }
  funcs.push(insertFn(g.kind, g.mode === 'swaps', w.up ?? 'ok'));
  if (g.mode === 'pop') funcs.push(downFn(g.kind, w.down ?? 'ok'), popFn(!!w.nobaja));
  main.push(arr('claves', g.keys), arr('t', Array(n).fill(0)), decl('int', ['n', int(0)]));
  const ins = at('claves', J);
  main.push(forUp('j', int(n), g.mode === 'swaps'
    ? [print(true, ins, ': ', call('inserta', v('t'), N, ins)), step('n')]
    : [exec('inserta', v('t'), N, ins), step('n')]));
  if (g.mode === 'pop') main.push(forUp('j', int(g.pops), [print(true, 'sale ', call('sacar', v('t'), N)), step('n', '--')]));
  if (g.mode !== 'swaps') main.push(...printArr);
  return { funcs, main };
}
const outOf = (p: Program) => run(p, { maxSteps: 200000 }).out.replace(/\n+$/, '');

function traceCfg(r: Rng, t: number): TraceCfg | null {
  if (t === 0) {
    const keys = keysOf(r, 5), res = insertAll(keys, 'min');
    const total = sumMoves(res.recs), most = Math.max(...res.recs.map(x => x.moves.length));
    if (total < 2 || total > 3 || most > 1) return null;
    return { kind: 'min', keys, mode: 'array', pops: 0 };
  }
  const kind: Kind = t === 1 || t === 3 ? any(r, ['min', 'max'] as const) : r.bool(0.7) ? 'min' : 'max';
  if (t === 1) {
    const keys = keysOf(r, r.int(6, 7)), res = insertAll(keys, kind);
    if (!res.recs.some(x => x.moves.length >= 2) || sumMoves(res.recs) < 4) return null;
    return { kind, keys, mode: any(r, ['array', 'swaps'] as const), pops: 0 };
  }
  if (t === 2) {
    const keys = keysOf(r, r.int(6, 7)), pops = 2, g: TraceCfg = { kind, keys, mode: 'pop', pops };
    const h = insertAll(keys, kind).h, recs = [popTop(h, kind), popTop(h, kind)];
    if (!recs.some(x => x.moves.length >= 2)) return null;
    if (outOf(traceProgram(g, { down: 'left' })) === outOf(traceProgram(g))) return null;
    return g;
  }
  const keys = keysOf(r, r.int(7, 8)), g: TraceCfg = { kind, keys, mode: 'build', pops: 1 };
  const b = build(keys, kind);
  if (sumMoves(b.recs) < 3 || isHeap(keys, kind)) return null;
  if (b.h.join() === insertAll(keys, kind).h.join() || b.h.join() === build(keys, kind, 'up').h.join()) return null;
  return g;
}

function traceEx(r: Rng, t: number, base: Base): Exercise | null {
  const g = traceCfg(r, t);
  if (!g) return null;
  const p = traceProgram(g), good = outOf(p), k = g.kind;
  const traps: { expected: string; message: string }[] = [];
  const add = (expected: string, message: string) => { if (expected !== good && !traps.some(x => x.expected === expected)) traps.push({ expected, message }); };
  const isPop = g.mode === 'pop', isBuild = g.mode === 'build';
  if (!isBuild) {
    add(outOf(traceProgram(g, { up: 'none' })), `${c('inserta')} no solo pone la clave al final: el ${c('while')} la sube mientras ${k === 'min' ? 'sea menor' : 'sea mayor'} que su padre ${c('t[(i - 1) / 2]')}.`);
    add(outOf(traceProgram(g, { up: 'one' })), `La clave puede subir más de un nivel: después de intercambiarse, ${c('i')} pasa a ser la posición del padre y se vuelve a comparar con el nuevo padre.`);
    add(outOf(traceProgram(g, { up: 'flip' })), `Eso sería un ${KIND_NAME[k === 'min' ? 'max' : 'min']}. Aquí la clave sube si es ${k === 'min' ? 'menor' : 'mayor'} que su padre (${c(k === 'min' ? 't[i] < t[(i - 1) / 2]' : 't[i] > t[(i - 1) / 2]')}).`);
  }
  if (isPop || isBuild) {
    add(outOf(traceProgram(g, { down: 'left' })), `${c('baja')} no siempre va por el hijo izquierdo: compara los dos hijos y se queda con el ${k === 'min' ? 'menor' : 'mayor'} (el ${c('if')} con ${c('h + 1')}).`);
    add(outOf(traceProgram(g, { nobaja: true })), `Después de pasar la última clave a la raíz, ${c('sacar')} la baja con ${c('baja')} hasta que vuelve a cumplirse que ${ORDER[k]}.`);
  }
  if (isBuild) {
    add(outOf(traceProgram(g, { upward: true })), `El ciclo de ${c('construir')} va hacia la raíz: de ${c('n / 2 - 1')} a 0. Si va de la raíz hacia abajo, al bajar una clave sus subárboles todavía no son montículos.`);
    const td = insertAll(g.keys, k).h, sim = [...td];
    const lines = [`${td.join(' ')} `];
    for (let q = 0; q < g.pops; q++) lines.push(`sale ${popTop(sim, k).top}`);
    lines.push(`${sim.join(' ')} `);
    add(lines.join('\n'), `Así quedaría insertando las claves una por una (subiéndolas). ${c('construir')} baja las claves de abajo hacia arriba, y el arreglo queda distinto (los dos son montículos válidos).`);
  }

  const steps = (): Step[] => {
    const s: Step[] = [];
    if (isBuild) {
      const b = build(g.keys, k), h = [...b.h], pops = Array.from({ length: g.pops }, () => popTop(h, k));
      s.push({ text: `${IDEA} El programa usa un ${KIND_NAME[k]}. ${BUILD_TEXT} Con $n = ${g.keys.length}$, ${c('construir')} baja las posiciones ${b.recs.map(x => x.i).join(', ')}, en ese orden; ${c('baja')} intercambia la clave con su hijo ${k === 'min' ? 'menor' : 'mayor'} mientras haga falta.`, table: buildTable(b.recs) });
      s.push(treeStep(`Así queda el montículo, y eso imprime el primer ciclo: ${c(b.h.join(' '))}. Se cumple que ${ORDER[k]}.`, b.h));
      s.push({ text: `${DOWN_TEXT[k]} ${c('sacar')} regresa la raíz y ${c('n--')} quita la última casilla:`, table: popTable(pops) });
      s.push({ text: `Al final, el programa imprime las ${h.length} claves que quedan: ${c(h.join(' '))}.` });
      return s;
    }
    const res = insertAll(g.keys, k);
    s.push({ text: `${IDEA} El programa usa un ${KIND_NAME[k]}: ${c('n')} es cuántas claves tiene. ${UP_TEXT[k]}`, table: insTable(res.recs) });
    if (g.mode === 'swaps') {
      s.push(treeStep(`${c('inserta')} regresa cuántas veces se intercambió la clave (cuántos niveles subió), y eso imprime el programa: ${res.recs.map(x => c(`${x.key}: ${x.moves.length}`)).join(', ')}. Así queda el montículo:`, res.h));
      return s;
    }
    if (g.mode === 'array') {
      s.push(treeStep(`Así queda el montículo; el ciclo lo imprime de la posición 0 a la ${res.h.length - 1}: ${c(res.h.join(' '))}. Se cumple que ${ORDER[k]}.`, res.h));
      return s;
    }
    const h = [...res.h], pops = Array.from({ length: g.pops }, () => popTop(h, k));
    s.push(treeStep(`Después de las inserciones, el montículo queda así: ${c(res.h.join(' '))}.`, res.h));
    s.push({ text: `${DOWN_TEXT[k]} ${c('sacar')} regresa la raíz y, en ${c('main')}, ${c('n--')} quita la última casilla:`, table: popTable(pops) });
    s.push(treeStep(`Al final quedan ${h.length} claves, y el último ciclo las imprime: ${c(h.join(' '))}.`, h));
    return s;
  };
  const prompt = isBuild
    ? `${c('construir')} convierte el arreglo ${c('t')} en un ${KIND_NAME[k]}; ${c('sacar')} regresa la raíz y deja en su lugar la última clave, que baja con ${c('baja')}. ¿Qué imprime el programa?`
    : isPop
      ? `El arreglo ${c('t')} guarda un ${KIND_NAME[k]} con ${c('n')} claves: ${c('inserta')} agrega una clave y ${c('sacar')} regresa la raíz. ¿Qué imprime el programa?`
      : g.mode === 'swaps'
        ? `El arreglo ${c('t')} guarda un ${KIND_NAME[k]} con ${c('n')} claves; ${c('inserta')} agrega una clave y regresa cuántas veces la intercambió. ¿Qué imprime el programa?`
        : `El arreglo ${c('t')} guarda un ${KIND_NAME[k]} con ${c('n')} claves; ${c('inserta')} agrega una clave. ¿Qué imprime el programa?`;
  return outputExercise(base, {
    prompt, body: p, traps, steps,
    hints: isBuild
      ? ['Dibuja el arreglo como árbol: los hijos de la posición i están en 2i + 1 y 2i + 2.', `Baja primero la posición ${Math.floor(g.keys.length / 2) - 1}, después la anterior, y así hasta la raíz; cada clave baja por su hijo ${k === 'min' ? 'menor' : 'mayor'}.`]
      : [
          'Dibuja el montículo como árbol y agrega cada clave en el primer lugar libre del último nivel (el final del arreglo).',
          `La clave nueva sube mientras sea ${k === 'min' ? 'menor' : 'mayor'} que su padre, que está en la posición (i - 1) / 2.`,
          ...(isPop ? [`Al sacar, la última clave pasa a la raíz y baja por el hijo ${k === 'min' ? 'menor' : 'mayor'}.`] : []),
        ],
  });
}

// ── pq-place ───────────────────────────────────────────────────────────────────────────────────────

const heapPrompt = (h: number[], k: Kind) => `El arreglo ${c('t')} guarda un ${KIND_NAME[k]} con ${h.length} claves (posiciones 0 a ${h.length - 1}): ${listText(h)}.`;

function placeEx(r: Rng, t: number, base: Base): Exercise | null {
  const kind: Kind = any(r, ['min', 'max'] as const);
  const mkEx = (prompt: string, parts: ProofPart[], hints: string[], steps: Step[], given?: string[]): Exercise => ({
    ...base, prompt, ...(given ? { given } : {}),
    answer: { kind: 'proof', parts, multi: true },
    answerTex: `\\begin{aligned}${parts.map(x => `&\\text{${x.title.toLowerCase().replace(/[{}\\$]/g, '')}: } ${x.answerTex}`).join(' \\\\ ')}\\end{aligned}`,
    hints, steps,
  });
  const num = (key: string, title: string, prompt: string, value: number, label: string, traps: Trap<Q>[]): ProofPart => {
    const seen = new Set([value]);
    const tr = traps.filter(x => { const n = Number(x.value.n); if (seen.has(n)) return false; seen.add(n); return true; });
    return { key, title, prompt, spec: numberSpec(Q.of(value), label, tr), answerTex: String(value) };
  };
  const tr = (value: number, message: string): Trap<Q> => ({ value: Q.of(value), message });

  if (t === 0) {
    const n = r.int(8, 11), h = insertAll(keysOf(r, n), kind).h;
    const i = r.int(3, n - 1), pi = parent(i);
    const js = Array.from({ length: n }, (_, j) => j).filter(j => 2 * j + 2 < n && j > 0);
    if (!js.length) return null;
    const j = any(r, js), q = r.int(3, n - 1);
    const parts = [
      num('padre', 'Padre', `¿En qué posición está el padre de la clave ${h[i]} (posición ${i})?`, pi, 'Posición', [
        tr(Math.floor(i / 2), 'Eso sería con las posiciones desde 1. Desde 0, el padre de $i$ está en $\\left\\lfloor \\frac{i - 1}{2} \\right\\rfloor$.'),
        tr(i - 1, 'Esa es la posición anterior en el arreglo, no el padre. El padre está en $\\left\\lfloor \\frac{i - 1}{2} \\right\\rfloor$.'),
      ]),
      num('hijo', 'Hijo derecho', `¿Qué clave es el hijo derecho de ${h[j]} (posición ${j})?`, h[2 * j + 2], 'Clave', [
        tr(h[2 * j + 1], `Ese es el hijo izquierdo (posición $2 \\cdot ${j} + 1 = ${2 * j + 1}$). El derecho está en $2i + 2$.`),
        tr(h[2 * j], 'Eso sería con las posiciones desde 1 (hijos en $2i$ y $2i + 1$). Desde 0, los hijos de $i$ están en $2i + 1$ y $2i + 2$.'),
        tr(h[j + 1], 'Esa es la clave siguiente en el arreglo: está en el mismo nivel o en el siguiente, pero no es su hijo.'),
      ]),
      num('nivel', 'Nivel', `¿En qué nivel del árbol está la clave ${h[q]} (posición ${q})? La raíz está en el nivel 0.`, level(q), 'Nivel', [
        tr(Math.floor(Math.log2(q)), `El nivel $d$ tiene las posiciones $2^d - 1$ a $2^{d+1} - 2$; la posición ${q} cae en el nivel ${level(q)}.`),
        tr(level(q) + 1, 'Los niveles se cuentan desde 0 (la raíz).'),
      ]),
    ];
    return mkEx(heapPrompt(h, kind), parts,
      ['Los hijos de la posición $i$ están en $2i + 1$ y $2i + 2$; su padre, en $\\left\\lfloor \\frac{i - 1}{2} \\right\\rfloor$.', 'El nivel 0 tiene 1 posición, el 1 tiene 2, el 2 tiene 4…: dibuja el árbol nivel por nivel.'],
      [
        { text: `${IDEA}` },
        treeStep(`Dibujado como árbol (nivel por nivel, de izquierda a derecha): el padre de la posición ${i} está en $\\left\\lfloor \\frac{${i} - 1}{2} \\right\\rfloor = ${pi}$ (la clave ${h[pi]}); los hijos de la posición ${j} están en $2 \\cdot ${j} + 1 = ${2 * j + 1}$ y $2 \\cdot ${j} + 2 = ${2 * j + 2}$, así que el derecho es ${h[2 * j + 2]}.`, h),
        { text: `El nivel $d$ tiene $2^d$ posiciones, de la $2^d - 1$ a la $2^{d+1} - 2$; equivale a $d = \\lfloor \\log_2 (i + 1) \\rfloor$. La posición ${q} está en el nivel $\\lfloor \\log_2 ${q + 1} \\rfloor = ${level(q)}$.` },
      ]);
  }

  if (t === 1) {
    const n = r.int(6, 9), h = insertAll(keysOf(r, n), kind).h;
    const cands = Array.from({ length: 99 }, (_, x) => x + 1).filter(x => !h.includes(x) && siftUp([...h, x], n, kind).length >= 2);
    if (!cands.length) return null;
    const x = any(r, cands), after = [...h, x], mv = siftUp(after, n, kind), pos = mv[mv.length - 1].j;
    const parts = [
      num('pos', `Posición de ${x}`, `¿En qué posición del arreglo queda la clave ${x}?`, pos, 'Posición', [
        tr(n, `La clave empieza en la posición ${n} (el final del arreglo), pero luego sube mientras sea ${kind === 'min' ? 'menor' : 'mayor'} que su padre.`),
        tr(parent(n), `La clave puede subir más de un nivel: después de intercambiarse, se compara con su nuevo padre.`),
      ]),
      num('cambios', 'Intercambios', `¿Cuántas veces se intercambia ${x} con su padre?`, mv.length, 'Intercambios', [tr(mv.length + 1, 'Se cuentan los intercambios, no las comparaciones: la última comparación (cuando ya no sube) no intercambia.')]),
      num('ultima', `Posición ${n}`, `¿Qué clave queda en la posición ${n} (la última)?`, after[n], 'Clave', [tr(x, `${x} empieza en la posición ${n}, pero sube; en su lugar queda el padre con el que se intercambió.`)]),
    ];
    return mkEx(`${heapPrompt(h, kind)} Se inserta la clave ${x}.`, parts,
      ['La clave nueva se pone al final del arreglo (la posición $n$).', `Compárala con su padre, en $\\left\\lfloor \\frac{i - 1}{2} \\right\\rfloor$: si es ${kind === 'min' ? 'menor' : 'mayor'}, intercámbialas y repite desde la nueva posición.`],
      [
        treeStep(`${IDEA} Este es el montículo antes de insertar:`, h),
        { text: `${UP_TEXT[kind]} ${x} empieza en la posición ${n} y ${movesProse(mv, 'sube')}: ${mv.length} intercambios. Queda en la posición ${pos}.`, table: { head: ['Posición de ' + x, 'Padre', 'Clave del padre', '¿Sube?'], rows: [...mv.map(m => [String(m.i), String(m.j), String(m.b), 'sí']), ...(pos > 0 ? [[String(pos), String(parent(pos)), String(after[parent(pos)]), 'no']] : [])] } },
        treeStep(`Así queda; en la posición ${n} quedó ${after[n]}.`, after),
      ]);
  }

  if (t === 2) {
    const n = r.int(7, 10), h = insertAll(keysOf(r, n), kind).h;
    const a = [...h], pr = popTop(a, kind), b = [...h], lf = popTop(b, kind, 'left');
    if (pr.moves.length < 2) return null;
    const lastPos = pr.pos, leftPos = lf.pos;
    if (lf.after.join() === pr.after.join() && r.bool(0.7)) return null;
    const parts = [
      num('raiz', 'Raíz nueva', '¿Qué clave queda en la raíz después de sacarla?', pr.after[0], 'Clave', [
        tr(pr.last, `${pr.last} pasa a la raíz, pero luego baja: mientras sea ${kind === 'min' ? 'mayor' : 'menor'} que alguno de sus hijos, se intercambia con el ${kind === 'min' ? 'menor' : 'mayor'}.`),
        tr(lf.after[0], `Se baja por el hijo ${kind === 'min' ? 'menor' : 'mayor'} de los dos, no siempre por el izquierdo.`),
      ]),
      num('cambios', 'Intercambios', `¿Cuántas veces se intercambia ${pr.last} al bajar?`, pr.moves.length, 'Intercambios', [tr(0, `${pr.last} no se queda en la raíz: es ${kind === 'min' ? 'mayor' : 'menor'} que sus hijos.`)]),
      num('pos', `Posición de ${pr.last}`, `La clave ${pr.last}, que estaba al final, ¿en qué posición queda?`, lastPos, 'Posición', [
        tr(0, `${pr.last} pasa a la raíz, pero baja.`), tr(leftPos, `Se baja por el hijo ${kind === 'min' ? 'menor' : 'mayor'} de los dos, no siempre por el izquierdo.`),
        tr(n - 1, 'Esa era su posición antes; ahora el montículo tiene una clave menos y la última pasa a la raíz.'),
      ]),
    ];
    return mkEx(`${heapPrompt(h, kind)} Se saca la raíz (${kind === 'min' ? 'el mínimo' : 'el máximo'}).`, parts,
      ['La última clave del arreglo pasa a la raíz y el arreglo tiene una clave menos.', `Después, esa clave baja: compara sus dos hijos y, si el ${kind === 'min' ? 'menor' : 'mayor'} de ellos es ${kind === 'min' ? 'menor' : 'mayor'} que ella, intercámbialos.`],
      [
        treeStep(`${IDEA} Este es el montículo antes de sacar la raíz, ${h[0]}:`, h),
        { text: `${DOWN_TEXT[kind]} ${pr.last} pasa a la raíz y ${movesProse(pr.moves, 'baja')}: ${pr.moves.length} intercambios. Queda en la posición ${lastPos}.`, table: { head: ['Posición de ' + pr.last, 'Hijos', 'El ' + (kind === 'min' ? 'menor' : 'mayor'), '¿Baja?'], rows: pr.moves.map(m => [String(m.i), [2 * m.i + 1, 2 * m.i + 2].filter(x => x < n - 1).map(x => `${x}`).join(' y '), `${m.b} (posición ${m.j})`, 'sí']) } },
        treeStep(`Así queda, con la clave ${pr.after[0]} en la raíz.`, pr.after),
      ]);
  }

  // Difícil: construir de abajo hacia arriba.
  const n = r.int(7, 9), keys = keysOf(r, n), b = build(keys, kind), td = insertAll(keys, kind).h;
  if (isHeap(keys, kind) || sumMoves(b.recs) < 3) return null;
  const diff = Array.from({ length: n }, (_, i) => i).filter(i => i > 0 && b.h[i] !== td[i]);
  if (!diff.length) return null;
  const q = any(r, diff), up = build(keys, kind, 'up').h;
  const parts = [
    num('raiz', 'Raíz', '¿Qué clave queda en la raíz?', b.h[0], 'Clave', [tr(keys[0], `La raíz no se queda: ${keys[0]} baja si es ${kind === 'min' ? 'mayor' : 'menor'} que alguno de sus hijos.`)]),
    num('cambios', 'Intercambios', '¿Cuántos intercambios se hacen en total?', sumMoves(b.recs), 'Intercambios', [tr(sumMoves(insertAll(keys, kind).recs), 'Esos serían insertando las claves una por una. Aquí se bajan las claves que tienen hijos, de abajo hacia arriba.')]),
    num('pos', `Posición ${q}`, `¿Qué clave queda en la posición ${q}?`, b.h[q], 'Clave', [
      tr(td[q], 'Así quedaría insertando las claves una por una (subiéndolas). Construir de abajo hacia arriba deja otro montículo, también válido.'),
      tr(up[q], 'Las claves se bajan de la última con hijos hacia la raíz, no de la raíz hacia abajo.'),
      tr(keys[q], `La clave de la posición ${q} cambia al construir el montículo.`),
    ]),
  ];
  return mkEx(`El arreglo ${c('t')} tiene ${n} claves en este orden: ${listText(keys)}. Se convierte en un ${KIND_NAME[kind]} construyéndolo de abajo hacia arriba.`, parts,
    [`Baja las posiciones ${Math.floor(n / 2) - 1}, …, 1, 0, en ese orden (las que tienen hijos).`, `Cada clave baja por su hijo ${kind === 'min' ? 'menor' : 'mayor'} mientras ${kind === 'min' ? 'sea mayor que él' : 'sea menor que él'}.`],
    [
      treeStep(`${IDEA} Así está el arreglo como árbol; todavía no es un montículo.`, keys),
      { text: `${BUILD_TEXT} Con $n = ${n}$ se bajan las posiciones ${b.recs.map(x => x.i).join(', ')}: ${sumMoves(b.recs)} intercambios.`, table: buildTable(b.recs) },
      treeStep(`Así queda el montículo: ${b.h[0]} en la raíz y ${b.h[q]} en la posición ${q}. (Insertando las claves una por una quedaría ${c(td.join(' '))}: otro montículo válido.)`, b.h),
    ],
    [`Construir de abajo hacia arriba: se baja cada clave que tiene hijos, empezando por la posición $\\left\\lfloor \\frac{n}{2} \\right\\rfloor - 1$ y terminando en la raíz.`]);
}

// ── pq-cost ────────────────────────────────────────────────────────────────────────────────────────

function costEx(r: Rng, t: number, base: Base): Exercise | null {
  const mk = (prompt: string, value: number, label: string, traps: Trap<Q>[], steps: Step[], hints: string[]): Exercise => {
    const seen = new Set([value]);
    const tr2 = traps.filter(x => { const n = Number(x.value.n); if (seen.has(n)) return false; seen.add(n); return true; });
    return { ...base, prompt, answer: numberSpec(Q.of(value), label, tr2), answerTex: String(value), hints, steps };
  };
  const tr = (value: number, message: string): Trap<Q> => ({ value: Q.of(value), message });
  const lg = (x: number) => Math.floor(Math.log2(x));

  if (t === 0) {
    if (r.bool(0.55)) {
      const n = r.int(5, 200), L = lg(n) + 1;
      return mk(`¿Cuántos niveles tiene un montículo binario con ${n} claves?`, L, 'Niveles', [
        tr(lg(n), `Ese es el número del último nivel, contando la raíz como nivel 0; los niveles son ${L}.`),
        tr(Math.ceil(Math.log2(n)), `$\\log_2 ${n}$ redondeado hacia arriba no siempre es el número de niveles: un nivel nuevo empieza en ${2 ** lg(n)} claves.`),
      ], [
        { text: `Un montículo es un árbol binario completo: el nivel $d$ tiene $2^d$ claves (1, 2, 4, 8, …), y solo el último puede estar incompleto. Con $L$ niveles caben entre $2^{L-1}$ y $2^L - 1$ claves.` },
        { text: `Como $2^{${L - 1}} = ${2 ** (L - 1)} \\le ${n} \\le ${2 ** L - 1} = 2^{${L}} - 1$, son ${L} niveles: $\\lfloor \\log_2 ${n} \\rfloor + 1 = ${lg(n)} + 1 = ${L}$. Por eso insertar y sacar cuestan $O(\\log n)$: la clave sube o baja a lo más un nivel por intercambio.` },
      ], ['Cuenta cuántas claves caben con 1, 2, 3, … niveles: 1, 3, 7, 15, …', 'Los niveles son $\\lfloor \\log_2 n \\rfloor + 1$.']);
    }
    const L = r.int(3, 9), max = 2 ** L - 1;
    return mk(`¿Cuántas claves puede tener, como máximo, un montículo binario de ${L} niveles?`, max, 'Claves', [
      tr(2 ** L, `Los niveles 0 a ${L - 1} tienen $1 + 2 + \\dots + 2^{${L - 1}} = 2^{${L}} - 1$ claves.`),
      tr(2 ** (L - 1), `Esas son solo las del último nivel; faltan las de arriba.`),
      tr(2 ** (L - 1) - 1, 'Esas son las de los niveles de arriba; falta el último.'),
    ], [
      { text: `El nivel $d$ (la raíz es el 0) tiene a lo más $2^d$ claves: ${Array.from({ length: L }, (_, d) => 2 ** d).join(', ')}.` },
      { text: `En total, $${Array.from({ length: L }, (_, d) => 2 ** d).join(' + ')} = 2^{${L}} - 1 = ${max}$.` },
    ], ['Cada nivel tiene el doble que el anterior: 1, 2, 4, …', 'Suma los niveles: $1 + 2 + \\dots + 2^{L-1} = 2^L - 1$.']);
  }

  if (t === 1) {
    const n = r.int(10, 300);
    if (r.bool(0.5)) {
      const ans = lg(n + 1);
      return mk(`Un montículo binario tiene ${n} claves. Al insertar una más, ¿cuántos intercambios hace, como máximo, la clave nueva al subir?`, ans, 'Intercambios', [
        tr(ans + 1, 'Eso cuenta los niveles; los intercambios son uno menos: la raíz no sube.'),
        tr(n, 'Subir no recorre todas las claves, solo el camino de la hoja a la raíz.'),
        tr(lg(n), `Con la clave nueva son ${n + 1} claves; la nueva queda en el último nivel de ese montículo.`),
      ], [
        { text: `La clave nueva queda en la posición ${n}, en el nivel $\\lfloor \\log_2 (${n} + 1) \\rfloor = ${ans}$ (la raíz es el nivel 0).` },
        { text: `En el peor caso (una clave menor que todas en un montículo de mínimos, o mayor que todas en uno de máximos) sube hasta la raíz: un intercambio por nivel, ${ans} intercambios. Es $O(\\log n)$: con un millón de claves, unos 20.` },
      ], ['La clave nueva va en la posición $n$ del arreglo.', 'Cada intercambio la sube un nivel; en el peor caso llega a la raíz.']);
    }
    const ans = lg(n - 1);
    return mk(`Un montículo binario tiene ${n} claves. Al sacar la raíz, la última clave pasa a la raíz y baja. ¿Cuántos intercambios hace, como máximo, al bajar?`, ans, 'Intercambios', [
      tr(lg(n), `Al sacar la raíz quedan ${n - 1} claves; la clave baja por ese montículo.`),
      tr(2 * ans, 'Esas son las comparaciones (dos por nivel: entre los hijos y con el hijo elegido). Se piden los intercambios.'),
      tr(n - 1, 'Bajar no recorre todas las claves, solo un camino de la raíz a una hoja.'),
    ], [
      { text: `Después de sacar la raíz quedan ${n - 1} claves, en $\\lfloor \\log_2 ${n - 1} \\rfloor + 1 = ${ans + 1}$ niveles.` },
      { text: `La clave que pasa a la raíz baja un nivel por intercambio; en el peor caso llega al último: ${ans} intercambios (y unas $2 \\cdot ${ans} = ${2 * ans}$ comparaciones). Es $O(\\log n)$.` },
    ], ['Cuenta cuántas claves quedan después de sacar la raíz.', 'Cada intercambio la baja un nivel.']);
  }

  if (t === 2) {
    const n = any(r, [7, 10, 12, 15, 20, 25, 31]);
    const bottom = Array.from({ length: n }, (_, i) => heightAt(i, n)).reduce((a, b) => a + b, 0);
    const top = Array.from({ length: n }, (_, i) => level(i)).reduce((a, b) => a + b, 0);
    const L = level(n - 1);
    const rows = Array.from({ length: L + 1 }, (_, d) => {
      const ps = Array.from({ length: n }, (_, i) => i).filter(i => level(i) === d);
      // Alturas iguales juntas: «5 · 1 + 3 · 0 = 5».
      const hs = ps.map(i => heightAt(i, n)), groups: [number, number][] = [];
      for (const x of hs) { const last = groups[groups.length - 1]; if (last && last[1] === x) last[0]++; else groups.push([1, x]); }
      const sum = hs.reduce((a2, b2) => a2 + b2, 0);
      const down = groups.length === 1 && groups[0][0] === 1 ? String(sum) : `$${groups.map(([cnt, x]) => `${cnt} \\cdot ${x}`).join(' + ')} = ${sum}$`;
      return [String(d), ps.length === 1 ? String(ps[0]) : `${ps[0]} a ${ps[ps.length - 1]}`, String(ps.length), down, ps.length === 1 ? String(d) : `$${ps.length} \\cdot ${d} = ${ps.length * d}$`];
    });
    const table: TableSpec = { head: ['Nivel', 'Posiciones', 'Claves', 'Bajan como máximo', 'Suben como máximo'], rows };
    const ask = r.bool(0.6) ? 'bottom' : 'top';
    return mk(ask === 'bottom'
      ? `Se construye un montículo binario con un arreglo de ${n} claves, de abajo hacia arriba: se baja cada clave que tiene hijos, de la posición $\\left\\lfloor \\frac{n}{2} \\right\\rfloor - 1$ a la raíz. ¿Cuántos intercambios se hacen, como máximo?`
      : `Se construye un montículo binario insertando ${n} claves una por una (cada una sube desde el final). ¿Cuántos intercambios se hacen, como máximo, en total?`,
    ask === 'bottom' ? bottom : top, 'Intercambios', [
      ask === 'bottom' ? tr(top, 'Esos serían insertando una por una: cada clave puede subir hasta la raíz. Al construir de abajo hacia arriba, cada clave baja a lo más hasta una hoja, y la mayoría está cerca de las hojas.') : tr(bottom, 'Esos serían construyendo de abajo hacia arriba (bajando). Insertando una por una, cada clave puede subir desde su nivel hasta la raíz.'),
      tr(n * L, `Eso supone que todas las claves recorren ${L} niveles; las de arriba recorren menos${ask === 'bottom' ? ' y las hojas no bajan' : ''}.`),
    ], [
      { text: ask === 'bottom'
        ? 'Al construir de abajo hacia arriba, una clave baja a lo más tantos niveles como haya debajo de ella (su altura): las hojas, que son la mitad o un poco más, no bajan nada.'
        : 'Al insertar una por una, la clave de la posición $i$ queda en el nivel $\\lfloor \\log_2 (i + 1) \\rfloor$ y puede subir hasta la raíz: tantos intercambios como su nivel.', table },
      { text: ask === 'bottom'
        ? `Sumando la columna «Bajan como máximo»: ${bottom} intercambios. Insertando una por una serían hasta ${top}. Construir de abajo hacia arriba cuesta $O(n)$; insertar una por una, $O(n \\log n)$.`
        : `Sumando la columna «Suben como máximo»: ${top} intercambios. Construyendo de abajo hacia arriba serían hasta ${bottom}: por eso esa forma, que cuesta $O(n)$, es mejor que insertar una por una, $O(n \\log n)$.` },
    ], ask === 'bottom'
      ? ['Dibuja el árbol de ' + n + ' claves y anota, en cada nodo, cuántos niveles hay debajo de él.', 'Suma esas alturas: cada clave baja a lo más eso.']
      : ['Dibuja el árbol y anota el nivel de cada posición (la raíz es el 0).', 'Suma los niveles: cada clave sube a lo más hasta la raíz.']);
  }

  // Difícil: heapsort.
  const n = r.int(5, 6), keys = keysOf(r, n), b = build(keys, 'max');
  if (isHeap(keys, 'max') || sumMoves(b.recs) < 2) return null;
  const h = [...b.h], rows: string[][] = [];
  let sortSw = 0;
  for (let e = n - 1; e >= 1; e--) {
    const top = h[0], last = h[e];
    [h[0], h[e]] = [h[e], h[0]];
    const mv = siftDown(h, e, 0, 'max');
    sortSw += mv.length;
    rows.push([`${top} ↔ ${last}`, movesText(mv, 'baja'), `${c(h.slice(0, e).join(' '))} | ${c(h.slice(e).join(' '))}`]);
  }
  if (sortSw < 3 || sortSw === sumMoves(b.recs)) return null;
  const which = r.bool(0.5) ? 'build' : 'sort';
  const value = which === 'build' ? sumMoves(b.recs) : sortSw;
  return mk(
    `Heapsort ordena de menor a mayor el arreglo ${listText(keys)}: primero lo convierte en un montículo de máximos, construyéndolo de abajo hacia arriba; después, mientras quedan claves en el montículo, cambia la raíz (el máximo) con la última clave del montículo, que sale de él, y baja la nueva raíz. ${which === 'build' ? '¿Cuántos intercambios hace al bajar claves mientras construye el montículo?' : '¿Cuántos intercambios hace al bajar la nueva raíz, en toda la segunda fase? No cuentes los cambios de la raíz con la última clave.'}`,
    value, 'Intercambios', which === 'build'
      ? [tr(sortSw, 'Esos son los de la segunda fase (al ordenar). Se piden los de construir el montículo.'), tr(sumMoves(insertAll(keys, 'max').recs), 'Esos serían insertando las claves una por una. Heapsort construye de abajo hacia arriba.')]
      : [tr(sortSw + n - 1, `Eso incluye los ${n - 1} cambios de la raíz con la última clave, que no se cuentan.`), tr(sumMoves(b.recs), 'Esos son los de construir el montículo. Se piden los de la segunda fase.'), tr(sumMoves(b.recs) + sortSw, 'Eso suma las dos fases; se piden solo los de la segunda.')],
    [
      { text: `${BUILD_TEXT} Con un montículo de máximos, cada clave baja por su hijo mayor. Se bajan las posiciones ${b.recs.map(x => x.i).join(', ')}: ${sumMoves(b.recs)} intercambios.`, table: buildTable(b.recs) },
      { text: `Segunda fase: la raíz es el máximo, así que se cambia con la última clave del montículo, que queda en su lugar definitivo (después de la barra); la nueva raíz baja en el montículo que queda. En total, ${sortSw} intercambios al bajar.`, table: { head: ['Cambia', 'La nueva raíz baja: cambia', 'Montículo | ordenadas'], rows } },
      { text: `El arreglo queda ordenado: ${c(h.join(' '))}. Construir cuesta $O(n)$ y cada una de las $n - 1$ bajadas, $O(\\log n)$: heapsort cuesta $O(n \\log n)$ en el peor caso y no necesita otro arreglo.` },
    ],
    which === 'build' ? [`Baja las posiciones ${Math.floor(n / 2) - 1}, …, 0, en ese orden, cada una por su hijo mayor.`, 'Cuenta un intercambio cada vez que una clave baja un nivel.'] : ['Construye primero el montículo de máximos.', 'En cada paso, cambia la raíz con la última clave del montículo (que sale), baja la nueva raíz entre las que quedan y cuenta los intercambios de esa bajada.'],
  );
}

// ── Generadores ────────────────────────────────────────────────────────────────────────────────────

const gen = (id: string, title: string, description: string, f: (r: Rng, t: number, base: Base) => Exercise | null): Generator => ({
  id, topic: 'heaps', title, description,
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; i < 300; i++) { const ex = f(r, d, base); if (ex) return ex; }
    throw new Error(`${id}: no se pudo generar`);
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let i = 0; i < 300; i++) { const ex = f(r, 0, base); if (ex) return ex; }
    throw new Error(`${id}: no se pudo generar`);
  },
});

export const pqTrace = gen('pq-trace', 'Rastreo con un montículo',
  'Qué imprime un programa con un montículo binario en un arreglo: insertar subiendo cada clave, en un montículo de mínimos (básico) o de mínimos o de máximos, imprimiendo el arreglo o los intercambios (normal); sacar la raíz bajando la última clave (intermedio) y construir el montículo de abajo hacia arriba (difícil).',
  traceEx);
export const pqPlace = gen('pq-place', '¿Cómo queda el montículo?',
  'Con el arreglo de un montículo: la posición del padre, el hijo derecho y el nivel de una clave (básico); dónde queda una clave al insertarla (normal); la raíz nueva y dónde queda la última clave al sacar la raíz (intermedio), y cómo queda al construirlo de abajo hacia arriba (difícil).',
  placeEx);
export const pqCost = gen('pq-cost', 'Niveles y costo de un montículo',
  'Cuántos niveles tiene un montículo y cuántas claves caben (básico); el peor caso al insertar y al sacar la raíz (normal); el peor caso al construirlo de abajo hacia arriba o insertando una por una (intermedio), y los intercambios de heapsort (difícil).',
  costEx);

export const heapGenerators: readonly Generator[] = [pqTrace, pqPlace, pqCost];

export const _test = { siftUp, siftDown, insertAll, popTop, build, isHeap, heightAt, traceProgram };
