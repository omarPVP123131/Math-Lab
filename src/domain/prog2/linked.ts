// Programación 2, Unidad 1: listas enlazadas (desde 0.60.0). La lista es un apuntador a su primer nodo (la
// cabeza, cab); cada nodo apunta al siguiente y el último a NULL. Las funciones que pueden cambiar el primer nodo
// regresan la nueva cabeza: cab = insertarInicio(cab, 5).
// - ll-trace: qué imprime un programa que construye una lista y la recorre (imprimir, sumar, contar, modificar,
//   buscar). Trampa: la salida si los nodos quedaran en el orden en que se crean.
// - ll-ops: cómo queda la lista después de una serie de operaciones (insertar al inicio, al final y en orden,
//   eliminar el primero o un valor, invertir). Trampas: errores típicos de cada operación.
// - ll-write: escribir una función sobre listas, verificada con casos de prueba (writing/lib.ts).
import type { CodeParam, Exercise, Generator } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import {
  bin, decl, exec, fn, NUL, nf, nset, pa, pcall, pcmp, pl, print, pset, pv, free, lset, ret, set, step, v,
  type Func, type Param, type Program, type Stmt,
} from '../programming/lang';
import { c, outputExercise, type Base } from '../programming/shared';
import { examplesFirst, randArr, writingExercise, basicFns, type Args, type Task } from '../programming/writing/lib';
import { forUp, freeList, heapStep, iff, k, listText, nd, NODO, outOf, P, printList, prog, pushAll, snaps, trav, whileS } from './lib';

const PN = (name: string): Param & CodeParam => ({ t: 'P', name, st: 'Nodo' });
const IN = (name: string): Param & CodeParam => ({ t: 'int', name });
const say = (...parts: Parameters<typeof print>[1][]) => print(true, ...parts);

// ── ll-trace: recorridos ───────────────────────────────────────────────────────────────────────────

interface Built { prog: Program; explain: string; hint: string; alt?: { prog: Program; message: string } }
const ORDER = 'Esa sería la salida si los nodos quedaran en el orden en que se crean. Cada crearNodo(x, cab) pone el nodo nuevo al inicio de la lista, así que la lista queda en orden inverso.';

/** El mismo programa con la lista construida en el orden en que se crean los nodos (la trampa). */
const inOrder = (xs: number[], rest: Stmt[], funcs: Func[] = []): Program => prog([P('cab'), ...pushAll('cab', [...xs].reverse()), ...rest], funcs);

function distinct(r: Rng, n: number, lo: number, hi: number): number[] {
  const out: number[] = [];
  while (out.length < n) { const x = r.int(lo, hi); if (!out.includes(x)) out.push(x); }
  return out;
}

function trav0(r: Rng): Built {
  const xs = distinct(r, 3, 1, 9);
  const rest = [...printList('cab'), freeList('cab')];
  return {
    prog: prog([P('cab'), ...pushAll('cab', xs), ...rest]),
    alt: { prog: inOrder(xs, rest), message: ORDER },
    explain: `${c('cab')} empieza en ${c('NULL')} (lista vacía) y cada ${c('cab = crearNodo(x, cab)')} pone un nodo nuevo antes del primero: la lista queda ${listText([...xs].reverse())}. El ${c('for')} la recorre desde la cabeza siguiendo ${c('p = p->sig')} hasta ${c('NULL')}; al final se libera nodo por nodo.`,
    hint: 'Insertar al inicio invierte el orden: el último que se crea queda primero.',
  };
}

function trav1(r: Rng): Built {
  const n = r.int(3, 5), m = r.int(2, 4), b = r.int(0, 3);
  const vals = Array.from({ length: n }, (_, i) => (i + 1) * m + b);
  const build: Stmt[] = [P('cab'), forUp('i', 1, n, [pset('cab', nd(bin('+', bin('*', v('i'), k(m)), k(b)), 'cab'))])];
  const list = [...vals].reverse();
  if (r.bool()) {
    const rest: Stmt[] = [decl('int', ['s', k(0)]), trav('p', 'cab', [print(false, nf('p', 'dato'), ' '), set('s', nf('p', 'dato'), '+=')]), print(true), say('suma = ', v('s')), freeList('cab')];
    return {
      prog: prog([...build, ...rest]),
      alt: { prog: inOrder(vals, rest), message: ORDER },
      explain: `El ciclo crea los nodos con ${vals.join(', ')}, cada uno al inicio: la lista queda ${listText(list)}. El recorrido imprime cada dato y los suma: ${vals.reduce((x, y) => x + y, 0)}.`,
      hint: 'El último nodo creado es la cabeza.',
    };
  }
  const t = vals[r.int(0, n - 2)];
  const rest: Stmt[] = [decl('int', ['cuenta', k(0)]), trav('p', 'cab', [iff(bin('>', nf('p', 'dato'), k(t)), [print(false, nf('p', 'dato'), ' '), step('cuenta')])]), print(true), say('mayores que ', k(t), ': ', v('cuenta')), freeList('cab')];
  return {
    prog: prog([...build, ...rest]),
    alt: { prog: inOrder(vals, rest), message: ORDER },
    explain: `La lista queda ${listText(list)} (cada nodo nuevo va al inicio). El recorrido imprime, en ese orden, los datos mayores que ${t} y los cuenta: ${vals.filter(x => x > t).length}.`,
    hint: 'Recorre la lista desde la cabeza: es el orden inverso al de creación.',
  };
}

function trav2(r: Rng): Built {
  const xs = Array.from({ length: r.int(4, 5) }, () => r.int(1, 12));
  const list = [...xs].reverse();
  const kind = r.int(0, 2);
  if (kind === 0) {
    const t = r.int(3, 9);
    const contar = fn('contar', 'int', [['P', 'cab', 'Nodo'], ['int', 'x']], [decl('int', ['n', k(0)]), trav('p', 'cab', [iff(bin('>=', nf('p', 'dato'), v('x')), [step('n')])]), ret(v('n'))]);
    const suma = fn('suma', 'int', [['P', 'cab', 'Nodo']], [decl('int', ['s', k(0)]), trav('p', 'cab', [set('s', nf('p', 'dato'), '+=')]), ret(v('s'))]);
    const rest: Stmt[] = [...printList('cab'), say('contar = ', { k: 'call', f: 'contar', args: [pa('cab'), k(t)], t: 'int' }), say('suma = ', { k: 'call', f: 'suma', args: [pa('cab')], t: 'int' }), freeList('cab')];
    return {
      prog: prog([P('cab'), ...pushAll('cab', xs), ...rest], [contar, suma]),
      alt: { prog: inOrder(xs, rest, [contar, suma]), message: ORDER },
      explain: `La lista queda ${listText(list)}. ${c('contar(cab, ' + t + ')')} recorre la lista y cuenta los datos mayores o iguales que ${t} (${xs.filter(x => x >= t).length}); ${c('suma(cab)')} suma todos (${xs.reduce((a, b) => a + b, 0)}). Las funciones reciben la cabeza y la recorren con su propio apuntador ${c('p')}: la lista no cambia.`,
      hint: 'contar y suma solo leen la lista.',
    };
  }
  if (kind === 1) {
    const s = r.int(1, 5);
    const f = fn('sumarATodos', 'void', [['P', 'cab', 'Nodo'], ['int', 'x']], [trav('p', 'cab', [nset('p', 'dato', v('x'), '+=')])]);
    const rest: Stmt[] = [exec('sumarATodos', pa('cab'), k(s)), ...printList('cab'), say(nf('cab', 'dato')), freeList('cab')];
    return {
      prog: prog([P('cab'), ...pushAll('cab', xs), ...rest], [f]),
      alt: { prog: inOrder(xs, rest, [f]), message: ORDER },
      explain: `La lista queda ${listText(list)}. ${c('sumarATodos')} recibe la dirección del primer nodo y cambia cada nodo de la lista (no copias): queda ${listText(list.map(x => x + s))}, y ${c('cab->dato')} es ${list[0] + s}.`,
      hint: 'La función cambia los nodos de quien llama: recibe sus direcciones.',
    };
  }
  const rest: Stmt[] = [trav('p', 'cab', [iff(bin('==', bin('%', nf('p', 'dato'), k(2)), k(0)), [nset('p', 'dato', k(2), '/=')], [nset('p', 'dato', bin('+', bin('*', nf('p', 'dato'), k(3)), k(1)))])]), ...printList('cab'), freeList('cab')];
  return {
    prog: prog([P('cab'), ...pushAll('cab', xs), ...rest]),
    alt: { prog: inOrder(xs, rest), message: ORDER },
    explain: `La lista queda ${listText(list)}. El recorrido cambia cada nodo: los pares se dividen entre 2 y los impares pasan a ${c('3 * dato + 1')}. Queda ${listText(list.map(x => (x % 2 === 0 ? x / 2 : 3 * x + 1)))}.`,
    hint: 'Primero arma la lista (al revés del orden de creación); después aplica la regla a cada nodo.',
  };
}

function trav3(r: Rng): Built {
  const kind = r.int(0, 2);
  if (kind === 0) {
    const xs = Array.from({ length: r.int(5, 6) }, () => r.int(1, 9));
    const list = [...xs].reverse();
    const ups = list.slice(1).filter((x, i) => list[i] < x).length;
    const rest: Stmt[] = [...printList('cab'), decl('int', ['sube', k(0)]), P('p', 'cab'), whileS(pcmp(pl('p', 'sig'), '!='), [iff(bin('<', nf('p', 'dato'), nf(pl('p', 'sig'), 'dato')), [step('sube')]), pset('p', pl('p', 'sig'))]), say('sube = ', v('sube')), freeList('cab')];
    return {
      prog: prog([P('cab'), ...pushAll('cab', xs), ...rest]),
      alt: { prog: inOrder(xs, rest), message: ORDER },
      explain: `La lista queda ${listText(list)}. El ciclo compara cada nodo con el siguiente (${c('p->dato < p->sig->dato')}) mientras haya siguiente (${c('p->sig != NULL')}), y cuenta las veces que el dato sube: ${ups}.`,
      hint: 'El ciclo se detiene en el último nodo, no en NULL: así p->sig siempre existe.',
    };
  }
  if (kind === 1) {
    const xs = distinct(r, r.int(4, 5), 1, 9);
    const list = [...xs].reverse();
    const y = r.pick(list.slice(1)), z = r.pick([0, 10, 11, 12].filter(x => !xs.includes(x)));
    const pos = fn('posicion', 'int', [['P', 'cab', 'Nodo'], ['int', 'x']], [decl('int', ['i', k(0)]), P('p', 'cab'), whileS(bin('&&', pcmp('p', '!='), bin('!=', nf('p', 'dato'), v('x'))), [pset('p', pl('p', 'sig')), step('i')]), iff(pcmp('p', '=='), [ret(k(-1))]), ret(v('i'))]);
    const call = (x: number) => ({ k: 'call' as const, f: 'posicion', args: [pa('cab'), k(x)], t: 'int' as const });
    const rest: Stmt[] = [...printList('cab'), say(call(y), ' ', call(z)), freeList('cab')];
    return {
      prog: prog([P('cab'), ...pushAll('cab', xs), ...rest], [pos]),
      alt: { prog: inOrder(xs, rest, [pos]), message: ORDER },
      explain: `La lista queda ${listText(list)}. ${c('posicion')} avanza contando hasta encontrar el dato o llegar a ${c('NULL')}: ${y} está en la posición ${list.indexOf(y)} (desde 0) y ${z} no está (${c('-1')}). La condición revisa ${c('p != NULL')} antes de leer ${c('p->dato')}.`,
      hint: 'La cabeza es la posición 0.',
    };
  }
  // Inserciones alternadas: al inicio o justo después de la cabeza.
  const n = r.int(4, 5), m = r.int(1, 3);
  const body: Stmt[] = [iff(bin('==', bin('%', v('i'), k(2)), k(1)), [pset('cab', nd(bin('*', v('i'), k(m)), 'cab'))], [lset('cab', 'sig', nd(bin('*', v('i'), k(m)), pl('cab', 'sig')))])];
  const sim: number[] = [];
  for (let i = 1; i <= n; i++) { if (i % 2 === 1) sim.unshift(i * m); else sim.splice(1, 0, i * m); }
  const rest = [...printList('cab'), freeList('cab')];
  const allHead: number[] = [];
  for (let i = 1; i <= n; i++) allHead.unshift(i * m);
  return {
    prog: prog([P('cab'), forUp('i', 1, n, body), ...rest]),
    alt: { prog: prog([P('cab'), ...pushAll('cab', Array.from({ length: n }, (_, i) => (i + 1) * m)), ...rest]), message: 'Esa sería la salida si todos los nodos se insertaran al inicio. Con i par, cab->sig = crearNodo(…, cab->sig) mete el nodo nuevo entre el primero y el segundo: la cabeza no cambia.' },
    explain: `Con ${c('i')} impar el nodo nuevo va al inicio (cambia la cabeza); con ${c('i')} par, ${c('cab->sig = crearNodo(x, cab->sig)')} lo mete después del primero: el nuevo apunta al que era el segundo y el primero apunta al nuevo. Queda ${listText(sim)}${sim.join() === allHead.join() ? '' : ''}.`,
    hint: 'Con i par la cabeza no cambia: el nodo nuevo queda en la segunda posición.',
  };
}

function travEx(base: Base, b: Built): Exercise {
  const traps: { expected: string; message: string }[] = [];
  if (b.alt) { const o = outOf(b.alt.prog); if (o) traps.push({ expected: o, message: b.alt.message }); }
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Dibuja la lista como cajas unidas por flechas, desde cab hasta NULL.'],
    steps: () => {
      const hs = snaps(b.prog);
      // Las instrucciones que construyen la lista: struct Nodo *cab, cab = … y el for que la llena.
      const isBuild = (s: Stmt) => (s.k === 'pdecl' && s.name === 'cab') || (s.k === 'pset' && s.name === 'cab') || (s.k === 'for' && s.init?.k === 'decl');
      const i = b.prog.main.findIndex(s => !isBuild(s));
      const at = Math.max(i - 1, 0);
      return [{ text: b.explain }, heapStep('La lista ya construida, antes de recorrerla:', b.prog, hs[at])];
    },
    ...(traps.length ? { traps } : {}),
  });
}

export const llTrace: Generator = {
  id: 'll-trace',
  topic: 'linked',
  title: 'Recorrer una lista',
  description: 'Salida de programas que construyen una lista enlazada insertando al inicio y la recorren (for de p = cab a NULL), con el diagrama de la lista: imprimirla, sumarla y contar (normal); funciones que la recorren para contar, sumar o modificar cada nodo (intermedio); comparar cada nodo con el siguiente, buscar la posición de un dato e insertar después de la cabeza (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? trav1(r) : d === 2 ? trav2(r) : trav3(r);
      try { return travEx(base, b); } catch { continue; }
    }
  },
  generateBasic(r, seed) { return travEx(meta(this, seed, 1), trav0(r)); },
};

// ── ll-ops: operaciones ────────────────────────────────────────────────────────────────────────────

const F = (name: string, params: Param[], body: Stmt[]): Func => ({ name, ret: 'P', rst: 'Nodo', params, body });
export const OPS: Record<string, Func> = {
  insertarInicio: F('insertarInicio', [PN('cab'), IN('x')], [ret(pa(nd(v('x'), 'cab')))]),
  insertarFinal: F('insertarFinal', [PN('cab'), IN('x')], [
    P('nuevo', nd(v('x'))),
    iff(pcmp('cab', '=='), [ret(pa('nuevo'))]),
    P('p', 'cab'),
    whileS(pcmp(pl('p', 'sig'), '!='), [pset('p', pl('p', 'sig'))]),
    lset('p', 'sig', 'nuevo'),
    ret(pa('cab')),
  ]),
  eliminarPrimero: F('eliminarPrimero', [PN('cab')], [
    iff(pcmp('cab', '=='), [ret(pa(NUL))]),
    P('resto', pl('cab', 'sig')),
    free('cab'),
    ret(pa('resto')),
  ]),
  eliminar: F('eliminar', [PN('cab'), IN('x')], [
    iff(pcmp('cab', '=='), [ret(pa(NUL))]),
    iff(bin('==', nf('cab', 'dato'), v('x')), [P('resto', pl('cab', 'sig')), free('cab'), ret(pa('resto'))]),
    P('p', 'cab'),
    whileS(bin('&&', pcmp(pl('p', 'sig'), '!='), bin('!=', nf(pl('p', 'sig'), 'dato'), v('x'))), [pset('p', pl('p', 'sig'))]),
    iff(pcmp(pl('p', 'sig'), '!='), [P('q', pl('p', 'sig')), lset('p', 'sig', pl('q', 'sig')), free('q')]),
    ret(pa('cab')),
  ]),
  insertarOrden: F('insertarOrden', [PN('cab'), IN('x')], [
    iff(bin('||', pcmp('cab', '=='), bin('<=', v('x'), nf('cab', 'dato'))), [ret(pa(nd(v('x'), 'cab')))]),
    P('p', 'cab'),
    whileS(bin('&&', pcmp(pl('p', 'sig'), '!='), bin('<', nf(pl('p', 'sig'), 'dato'), v('x'))), [pset('p', pl('p', 'sig'))]),
    lset('p', 'sig', nd(v('x'), pl('p', 'sig'))),
    ret(pa('cab')),
  ]),
  invertir: F('invertir', [PN('cab')], [
    P('ant'),
    whileS(pcmp('cab', '!='), [P('siguiente', pl('cab', 'sig')), lset('cab', 'sig', 'ant'), pset('ant', 'cab'), pset('cab', 'siguiente')]),
    ret(pa('ant')),
  ]),
};
type OpName = 'insertarInicio' | 'insertarFinal' | 'eliminarPrimero' | 'eliminar' | 'insertarOrden' | 'invertir';
interface Op { f: OpName; x?: number }
const ORDER_OF: OpName[] = ['insertarInicio', 'insertarFinal', 'insertarOrden', 'eliminarPrimero', 'eliminar', 'invertir'];

/** Lo que hace cada operación (y sus versiones equivocadas, para las trampas). */
type Sem = Partial<Record<OpName, (l: number[], x: number) => number[]>>;
const SEM: Required<Sem> = {
  insertarInicio: (l, x) => [x, ...l],
  insertarFinal: (l, x) => [...l, x],
  eliminarPrimero: l => l.slice(1),
  eliminar: (l, x) => { const i = l.indexOf(x); return i < 0 ? l : [...l.slice(0, i), ...l.slice(i + 1)]; },
  insertarOrden: (l, x) => { const i = l.findIndex(y => x <= y); return i < 0 ? [...l, x] : [...l.slice(0, i), x, ...l.slice(i)]; },
  invertir: l => [...l].reverse(),
};
const MISTAKES: { sem: Sem; message: string }[] = [
  { sem: { insertarFinal: SEM.insertarInicio }, message: 'Esa sería la salida si insertarFinal pusiera el nodo al inicio. Avanza hasta el último nodo (el de sig == NULL) y engancha ahí el nuevo.' },
  { sem: { insertarInicio: SEM.insertarFinal }, message: 'Esa sería la salida si insertarInicio pusiera el nodo al final. El nodo nuevo apunta a la cabeza actual y pasa a ser la cabeza.' },
  { sem: { eliminar: (l, x) => l.filter(y => y !== x) }, message: 'Esa sería la salida si eliminar quitara todas las veces que aparece el valor. Se detiene en la primera.' },
  { sem: { eliminarPrimero: l => l.slice(0, -1) }, message: 'Esa sería la salida si eliminarPrimero quitara el último. Quita la cabeza: la nueva cabeza es el segundo nodo.' },
  { sem: { invertir: l => l }, message: 'Esa sería la salida si invertir no cambiara la lista. Voltea cada enlace: el último nodo pasa a ser la cabeza.' },
  { sem: { insertarOrden: (l, x) => { const i = l.findIndex(y => x < y); return i < 0 ? [...l, x] : [...l.slice(0, i), x, ...l.slice(i)]; } }, message: 'Esa sería la salida con < en lugar de <=: un valor repetido iría después de los iguales.' },
];

function simulate(start: number[], ops: Op[], sem: Sem = {}): number[][] {
  const out: number[][] = [];
  let l = start;
  for (const o of ops) { l = (sem[o.f] ?? SEM[o.f])(l, o.x ?? 0); out.push(l); }
  return out;
}

function opStmt(o: Op): Stmt {
  return pset('cab', o.x === undefined ? pcall(o.f, pv('cab')) : pcall(o.f, pv('cab'), k(o.x)));
}

function opsPlan(r: Rng, d: number): { start: number[]; ops: Op[] } {
  const val = () => r.int(1, 9);
  if (d === 0) return { start: [], ops: Array.from({ length: 3 }, () => ({ f: r.pick(['insertarInicio', 'insertarFinal'] as OpName[]), x: val() })) };
  if (d === 1) {
    const ops: Op[] = Array.from({ length: r.int(4, 5) }, (_, i) => (i > 1 && r.int(0, 2) === 0 ? { f: 'eliminarPrimero' as OpName } : { f: r.pick(['insertarInicio', 'insertarFinal'] as OpName[]), x: val() }));
    return { start: [], ops };
  }
  if (d === 2) {
    if (r.bool()) {
      const ops: Op[] = Array.from({ length: r.int(4, 5) }, () => ({ f: 'insertarOrden' as OpName, x: val() }));
      const after = simulate([], ops).at(-1)!;
      ops.push({ f: 'eliminar', x: r.pick(after) });
      return { start: [], ops };
    }
    const start = distinct(r, 4, 1, 9);
    const absent = r.pick([10, 11, 12]);
    const ops: Op[] = r.shuffle([{ f: 'eliminar' as OpName, x: r.pick(start.slice(1)) }, { f: 'eliminar' as OpName, x: absent }, { f: 'insertarFinal' as OpName, x: val() }]);
    ops.splice(r.int(0, ops.length), 0, { f: 'eliminar', x: start[0] });
    return { start, ops };
  }
  const start = Array.from({ length: 3 }, val);
  const pool: Op[] = [{ f: 'invertir' }, { f: 'insertarFinal', x: val() }, { f: 'insertarInicio', x: val() }, { f: 'eliminar', x: r.pick(start) }, { f: 'eliminarPrimero' }];
  const ops = r.shuffle(pool).slice(0, 4);
  if (!ops.some(o => o.f === 'invertir')) ops[r.int(0, 3)] = { f: 'invertir' };
  return { start, ops };
}

const opText = (o: Op) => `cab = ${o.f}(cab${o.x === undefined ? '' : `, ${o.x}`})`;
const OP_WHAT: Record<OpName, string> = {
  insertarInicio: 'crea un nodo que apunta a la cabeza y lo regresa como nueva cabeza',
  insertarFinal: 'avanza hasta el último nodo y engancha el nuevo en su sig (si la lista está vacía, el nuevo es la cabeza)',
  insertarOrden: 'avanza mientras el siguiente sea menor y mete el nodo nuevo ahí (antes del primero mayor o igual)',
  eliminarPrimero: 'guarda el segundo nodo, libera la cabeza y regresa el segundo',
  eliminar: 'busca el primer nodo con ese dato, enlaza el anterior con el siguiente y lo libera (si no está, no cambia nada)',
  invertir: 'voltea cada enlace con tres apuntadores (ant, cab, siguiente) y regresa el que era el último',
};

function opsEx(r: Rng, d: number, base: Base): Exercise | null {
  const { start, ops } = opsPlan(r, d);
  const states = simulate(start, ops);
  const fin = states.at(-1)!;
  if (fin.length < 2) return null;
  const used = ORDER_OF.filter(f => ops.some(o => o.f === f));
  const funcs = used.map(f => OPS[f]);
  const main: Stmt[] = [P('cab'), ...pushAll('cab', [...start].reverse()), ...ops.map(opStmt), ...printList('cab'), freeList('cab')];
  const p = prog(main, funcs);
  const traps = MISTAKES.filter(m => ops.some(o => o.f in m.sem)).map(m => ({ expected: simulate(start, ops, m.sem).at(-1)!.join(' '), message: m.message }));
  const hs = snaps(p);
  const lastOp = 1 + start.length + ops.length - 1;
  const ex = outputExercise(base, {
    prompt: '¿Cómo queda la lista? Escribe lo que imprime el programa.',
    body: p,
    hints: ['Aplica las operaciones una por una sobre el dibujo de la lista.', 'Cada función regresa la nueva cabeza: cab = f(cab, …) la guarda.'],
    steps: () => [
      { text: `Lo que hace cada función: ${used.map(f => `${c(f)} ${OP_WHAT[f]}`).join('; ')}.` },
      { text: 'La lista después de cada operación:', table: { head: ['Instrucción', 'Lista'], rows: [...(start.length ? [[c(`(lista inicial)`), listText(start)]] : []), ...ops.map((o, i) => [c(opText(o)), listText(states[i])])] } },
      heapStep('La lista al final, antes de imprimirla:', p, hs[lastOp]),
    ],
    traps,
  });
  return ex;
}

export const llOps: Generator = {
  id: 'll-ops',
  topic: 'linked',
  title: 'Operaciones con listas',
  description: 'Cómo queda una lista enlazada después de una serie de operaciones (cada función regresa la nueva cabeza: cab = f(cab, x)): insertar al inicio y al final, y eliminar el primero (normal); insertar en orden y eliminar un valor, presente, ausente o en la cabeza (intermedio); combinarlas con invertir la lista (difícil). Las trampas son los errores típicos de cada operación.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { try { const ex = opsEx(r, d, base); if (ex) return ex; } catch { /* otro intento */ } }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { try { const ex = opsEx(r, 0, base); if (ex) return ex; } catch { /* otro intento */ } }
  },
};

// ── ll-write: escribir funciones ───────────────────────────────────────────────────────────────────

const DEF = `#include <stdlib.h>\nstruct Nodo {\n  int dato;\n  struct Nodo *sig;\n};\n\n`;
const MAKE = `struct Nodo *crearNodo(int dato, struct Nodo *sig) {\n  struct Nodo *n = malloc(sizeof(struct Nodo));\n  n->dato = dato;\n  n->sig = sig;\n  return n;\n}\n\n`;
const NODOS = [{ name: NODO.name, fields: NODO.fields, links: NODO.links! }];
const L = (r: Rng, n: number, lo = 1, hi = 9) => randArr(r, n, lo, hi);
type TaskFn = (r: Rng) => Task;

const suma: TaskFn = r => ({
  fn: 'suma', ret: 'int', params: [PN('cab')], mode: 'ret', structs: NODOS,
  what: `regresa la suma de los datos de la lista ${c('cab')} (0 si está vacía).`,
  sol: `${DEF}int suma(struct Nodo *cab) {\n  int s = 0;\n  for (struct Nodo *p = cab; p != NULL; p = p->sig) {\n    s += p->dato;\n  }\n  return s;\n}`,
  tests: () => examplesFirst(r, [[L(r, 3)], [L(r, 4)], [L(r, 5, -5, 9)]], [[[]], [[r.int(1, 9)]], [[-3, -4]]]),
  idea: `Un apuntador ${c('p')} empieza en la cabeza y avanza con ${c('p = p->sig')} hasta ${c('NULL')}, sumando ${c('p->dato')}. Con la lista vacía, el ciclo no da ninguna vuelta y regresa 0.`,
  hints: ['for (p = cab; p != NULL; p = p->sig) recorre todos los nodos.', 'La lista vacía es cab == NULL.'],
});
const longitud: TaskFn = r => ({
  fn: 'longitud', ret: 'int', params: [PN('cab')], mode: 'ret', structs: NODOS,
  what: `regresa cuántos nodos tiene la lista ${c('cab')}.`,
  sol: `${DEF}int longitud(struct Nodo *cab) {\n  int n = 0;\n  while (cab != NULL) {\n    n++;\n    cab = cab->sig;\n  }\n  return n;\n}`,
  tests: () => examplesFirst(r, [[L(r, 3)], [L(r, 5)], [L(r, 2)]], [[[]], [[r.int(1, 9)]], [L(r, 7)]]),
  idea: `Se cuenta un nodo por vuelta mientras ${c('cab != NULL')}. Mover el parámetro ${c('cab')} no cambia la lista de quien llama: es una copia del apuntador.`,
  hints: ['Cuenta mientras el apuntador no sea NULL.', 'La lista vacía tiene 0 nodos.'],
});
const contarMayores: TaskFn = r => {
  const x = r.int(3, 6);
  return {
    fn: 'contarMayores', ret: 'int', params: [PN('cab'), IN('x')], mode: 'ret', structs: NODOS,
    what: `regresa cuántos datos de la lista ${c('cab')} son mayores que ${c('x')}.`,
    sol: `${DEF}int contarMayores(struct Nodo *cab, int x) {\n  int n = 0;\n  for (struct Nodo *p = cab; p != NULL; p = p->sig) {\n    if (p->dato > x) n++;\n  }\n  return n;\n}`,
    tests: () => examplesFirst(r, [[L(r, 5), x], [L(r, 4), x + 1], [L(r, 6), x - 1]], [[[], x], [[x, x], x], [[x + 1], x]]),
    idea: `Se recorre la lista y se cuenta cada ${c('p->dato > x')} (estrictamente mayor: los iguales no cuentan).`,
    hints: ['Recorre con p desde cab hasta NULL.', 'Mayor estricto: > y no >=.'],
  };
};
const contiene: TaskFn = r => {
  const xs = L(r, 4);
  return {
    fn: 'contiene', ret: 'int', params: [PN('cab'), IN('x')], mode: 'ret', structs: NODOS,
    what: `regresa 1 si el valor ${c('x')} está en la lista ${c('cab')} y 0 si no.`,
    sol: `${DEF}int contiene(struct Nodo *cab, int x) {\n  for (struct Nodo *p = cab; p != NULL; p = p->sig) {\n    if (p->dato == x) return 1;\n  }\n  return 0;\n}`,
    tests: () => examplesFirst(r, [[xs, xs[2]], [xs, 10], [L(r, 5), r.int(1, 9)]], [[[], 3], [[7], 7], [xs, xs[xs.length - 1]], [xs, xs[0]]]),
    idea: `Se recorre la lista y se regresa 1 en cuanto se encuentra ${c('x')}; si el ciclo termina sin encontrarlo, 0.`,
    hints: ['Puedes regresar 1 desde dentro del ciclo.', 'El 0 va después del ciclo, no dentro.'],
  };
};
const maximo: TaskFn = r => ({
  fn: 'maximo', ret: 'int', params: [PN('cab')], mode: 'ret', structs: NODOS,
  what: `regresa el mayor dato de la lista ${c('cab')}, que tiene al menos un nodo.`,
  sol: `${DEF}int maximo(struct Nodo *cab) {\n  int m = cab->dato;\n  for (struct Nodo *p = cab->sig; p != NULL; p = p->sig) {\n    if (p->dato > m) m = p->dato;\n  }\n  return m;\n}`,
  tests: () => examplesFirst(r, [[L(r, 4)], [L(r, 5)], [L(r, 3, -9, 9)]], [[[r.int(1, 9)]], [[-5, -2, -8]], [[3, 9, 9, 1]], [[9, 1, 2]], [[1, 2, 9]]]),
  idea: `El primer dato es el mayor hasta ahora; después se recorre desde ${c('cab->sig')} y se actualiza si aparece uno mayor. Empezar con 0 falla si todos son negativos.`,
  hints: ['Empieza con m = cab->dato.', 'Prueba con una lista de puros negativos.'],
});
const insertarInicio: TaskFn = r => ({
  fn: 'insertarInicio', ret: 'P', params: [PN('cab'), IN('x')], mode: 'ret', structs: NODOS,
  what: `agrega un nodo con el dato ${c('x')} al inicio de la lista ${c('cab')} y regresa la nueva cabeza.`,
  sol: `${DEF}${MAKE}struct Nodo *insertarInicio(struct Nodo *cab, int x) {\n  return crearNodo(x, cab);\n}`,
  tests: () => examplesFirst(r, [[L(r, 3), r.int(1, 9)], [[], r.int(1, 9)], [L(r, 1), r.int(1, 9)]], [[L(r, 4), 0]]),
  idea: `El nodo nuevo apunta a la cabeza actual (${c('crearNodo(x, cab)')}) y es la nueva cabeza; funciona igual con la lista vacía (apunta a ${c('NULL')}).`,
  hints: ['El sig del nodo nuevo es la cabeza actual.', 'Regresa el nodo nuevo.'],
});
const insertarFinal: TaskFn = r => ({
  fn: 'insertarFinal', ret: 'P', params: [PN('cab'), IN('x')], mode: 'ret', structs: NODOS,
  what: `agrega un nodo con el dato ${c('x')} al final de la lista ${c('cab')} y regresa la cabeza (que cambia si la lista estaba vacía).`,
  sol: `${DEF}${MAKE}struct Nodo *insertarFinal(struct Nodo *cab, int x) {\n  struct Nodo *nuevo = crearNodo(x, NULL);\n  if (cab == NULL) return nuevo;\n  struct Nodo *p = cab;\n  while (p->sig != NULL) {\n    p = p->sig;\n  }\n  p->sig = nuevo;\n  return cab;\n}`,
  tests: () => examplesFirst(r, [[L(r, 3), r.int(1, 9)], [[], r.int(1, 9)], [L(r, 4), r.int(1, 9)]], [[L(r, 1), r.int(1, 9)]]),
  idea: `Si la lista está vacía, el nodo nuevo es la cabeza. Si no, se avanza hasta el último nodo (el que tiene ${c('sig == NULL')}, por eso la condición es ${c('p->sig != NULL')}) y se engancha ahí.`,
  hints: ['Caso aparte: la lista vacía.', 'Detente en el último nodo, no en NULL: necesitas cambiar su sig.'],
});
const eliminarPrimero: TaskFn = r => ({
  fn: 'eliminarPrimero', ret: 'P', params: [PN('cab')], mode: 'ret', structs: NODOS,
  what: `quita el primer nodo de la lista ${c('cab')} (liberándolo) y regresa la nueva cabeza; si la lista está vacía, regresa ${c('NULL')}.`,
  sol: `${DEF}struct Nodo *eliminarPrimero(struct Nodo *cab) {\n  if (cab == NULL) return NULL;\n  struct Nodo *resto = cab->sig;\n  free(cab);\n  return resto;\n}`,
  tests: () => examplesFirst(r, [[L(r, 3)], [L(r, 1)], [L(r, 4)]], [[[]]]),
  idea: `Se guarda ${c('cab->sig')} antes de liberar ${c('cab')} (después ya no se puede leer) y se regresa lo guardado. En Java y Python basta regresar ${c('cab.sig')}.`,
  hints: ['Guarda el segundo nodo antes del free.', 'Revisa la lista vacía primero.'],
});
const sumarATodos: TaskFn = r => {
  const x = r.int(1, 5);
  return {
    fn: 'sumarATodos', ret: 'void', params: [PN('cab'), IN('x')], mode: 'arr', arg: 0, structs: NODOS,
    what: `suma ${c('x')} al dato de cada nodo de la lista ${c('cab')}.`,
    sol: `${DEF}void sumarATodos(struct Nodo *cab, int x) {\n  for (struct Nodo *p = cab; p != NULL; p = p->sig) {\n    p->dato += x;\n  }\n}`,
    tests: () => examplesFirst(r, [[L(r, 3), x], [L(r, 4), x + 1], [L(r, 2), -x]], [[[], x], [[0], x]]),
    idea: `La función recibe la dirección del primer nodo: cambiar ${c('p->dato')} cambia los nodos de quien llama. No regresa nada porque la cabeza no cambia.`,
    hints: ['Recorre con p y cambia p->dato.', 'La cabeza no cambia: no hace falta regresarla.'],
  };
};
const ultimo: TaskFn = r => ({
  fn: 'ultimo', ret: 'int', params: [PN('cab')], mode: 'ret', structs: NODOS,
  what: `regresa el dato del último nodo de la lista ${c('cab')}, que tiene al menos un nodo.`,
  sol: `${DEF}int ultimo(struct Nodo *cab) {\n  struct Nodo *p = cab;\n  while (p->sig != NULL) {\n    p = p->sig;\n  }\n  return p->dato;\n}`,
  tests: () => examplesFirst(r, [[L(r, 4)], [L(r, 3)], [L(r, 5)]], [[[r.int(1, 9)]], [[2, 2, 7]]]),
  idea: `Se avanza mientras haya un siguiente (${c('p->sig != NULL')}): el ciclo se detiene en el último nodo. Con ${c('p != NULL')} se pasaría de largo hasta ${c('NULL')}.`,
  hints: ['El último nodo es el que tiene sig == NULL.', 'Detente en él, no después.'],
});
const posicion: TaskFn = r => {
  const xs = L(r, 5);
  return {
    fn: 'posicion', ret: 'int', params: [PN('cab'), IN('x')], mode: 'ret', structs: NODOS,
    what: `regresa la posición (desde 0) de la primera vez que aparece ${c('x')} en la lista ${c('cab')}, o -1 si no está.`,
    sol: `${DEF}int posicion(struct Nodo *cab, int x) {\n  int i = 0;\n  for (struct Nodo *p = cab; p != NULL; p = p->sig) {\n    if (p->dato == x) return i;\n    i++;\n  }\n  return -1;\n}`,
    tests: () => examplesFirst(r, [[xs, xs[2]], [xs, 10], [xs, xs[0]]], [[[], 4], [[5, 3, 5], 5], [xs, xs[4]]]),
    idea: `Se lleva un contador junto con el recorrido y se regresa en cuanto se encuentra el dato; si se llega a ${c('NULL')}, -1.`,
    hints: ['La cabeza es la posición 0.', 'Regresa la primera aparición.'],
  };
};
const eliminar: TaskFn = r => {
  const xs = L(r, 4);
  return {
    fn: 'eliminar', ret: 'P', params: [PN('cab'), IN('x')], mode: 'ret', structs: NODOS,
    what: `quita (y libera) el primer nodo con el dato ${c('x')} de la lista ${c('cab')} y regresa la cabeza; si no está, la lista no cambia.`,
    sol: `${DEF}struct Nodo *eliminar(struct Nodo *cab, int x) {\n  if (cab == NULL) return NULL;\n  if (cab->dato == x) {\n    struct Nodo *resto = cab->sig;\n    free(cab);\n    return resto;\n  }\n  struct Nodo *p = cab;\n  while (p->sig != NULL && p->sig->dato != x) {\n    p = p->sig;\n  }\n  if (p->sig != NULL) {\n    struct Nodo *q = p->sig;\n    p->sig = q->sig;\n    free(q);\n  }\n  return cab;\n}`,
    tests: () => examplesFirst(r, [[xs, xs[2]], [xs, xs[0]], [xs, 10]], [[[], 3], [[4], 4], [[2, 5, 2], 2], [xs, xs[3]]]),
    idea: `Si es la cabeza, la nueva cabeza es ${c('cab->sig')}. Si no, se avanza con ${c('p')} hasta el nodo anterior al que se quita (mirando ${c('p->sig->dato')}), se enlaza ese con el siguiente del que se quita y después se libera.`,
    hints: ['Necesitas el nodo anterior: compara p->sig->dato.', 'Casos: lista vacía, el valor en la cabeza, en medio, al final y ausente.'],
  };
};
const invertir: TaskFn = r => ({
  fn: 'invertir', ret: 'P', params: [PN('cab')], mode: 'ret', structs: NODOS,
  what: `invierte la lista ${c('cab')} cambiando los enlaces (sin crear nodos) y regresa la nueva cabeza.`,
  sol: `${DEF}struct Nodo *invertir(struct Nodo *cab) {\n  struct Nodo *ant = NULL;\n  while (cab != NULL) {\n    struct Nodo *siguiente = cab->sig;\n    cab->sig = ant;\n    ant = cab;\n    cab = siguiente;\n  }\n  return ant;\n}`,
  tests: () => examplesFirst(r, [[L(r, 4)], [L(r, 2)], [L(r, 5)]], [[[]], [[r.int(1, 9)]]]),
  idea: `Con tres apuntadores: ${c('ant')} (lo ya invertido), ${c('cab')} (el nodo actual) y ${c('siguiente')} (lo que falta). En cada vuelta se guarda el siguiente, el actual pasa a apuntar a ${c('ant')} y los dos avanzan. Al final, ${c('ant')} es la nueva cabeza.`,
  hints: ['Guarda cab->sig antes de cambiarlo.', 'Al terminar, cab es NULL y ant es la nueva cabeza.'],
});
const insertarOrden: TaskFn = r => {
  const xs = L(r, 4).sort((a, b) => a - b);
  return {
    fn: 'insertarOrden', ret: 'P', params: [PN('cab'), IN('x')], mode: 'ret', structs: NODOS,
    what: `inserta un nodo con el dato ${c('x')} en la lista ordenada de menor a mayor ${c('cab')}, de modo que siga ordenada, y regresa la cabeza.`,
    sol: `${DEF}${MAKE}struct Nodo *insertarOrden(struct Nodo *cab, int x) {\n  if (cab == NULL || x <= cab->dato) return crearNodo(x, cab);\n  struct Nodo *p = cab;\n  while (p->sig != NULL && p->sig->dato < x) {\n    p = p->sig;\n  }\n  p->sig = crearNodo(x, p->sig);\n  return cab;\n}`,
    tests: () => examplesFirst(r, [[xs, r.int(xs[0], xs[3])], [xs, 0], [xs, 10]], [[[], 5], [[3], 3], [[1, 4, 4, 8], 4]]),
    idea: `Si va antes del primero (o la lista está vacía), es la nueva cabeza. Si no, se avanza mientras el siguiente sea menor que ${c('x')} y el nodo nuevo se mete entre ${c('p')} y ${c('p->sig')}.`,
    hints: ['Caso aparte: va antes de la cabeza.', 'El nodo nuevo apunta a p->sig y p apunta al nuevo.'],
  };
};
const eliminarTodos: TaskFn = r => {
  const x = r.int(1, 4);
  return {
    fn: 'eliminarTodos', ret: 'P', params: [PN('cab'), IN('x')], mode: 'ret', structs: NODOS,
    what: `quita (y libera) todos los nodos con el dato ${c('x')} de la lista ${c('cab')} y regresa la cabeza.`,
    sol: `${DEF}struct Nodo *eliminarTodos(struct Nodo *cab, int x) {\n  while (cab != NULL && cab->dato == x) {\n    struct Nodo *aux = cab;\n    cab = cab->sig;\n    free(aux);\n  }\n  if (cab == NULL) return NULL;\n  struct Nodo *p = cab;\n  while (p->sig != NULL) {\n    if (p->sig->dato == x) {\n      struct Nodo *q = p->sig;\n      p->sig = q->sig;\n      free(q);\n    } else {\n      p = p->sig;\n    }\n  }\n  return cab;\n}`,
    tests: () => examplesFirst(r, [[[x, 5, x, 7], x], [[6, x, x, 8], x], [[5, 6, 7], x]], [[[], x], [[x, x], x], [[9, x], x]]),
    idea: `Primero se quitan los ${c('x')} del inicio (la cabeza cambia). Después, con ${c('p')} en un nodo que se queda, se mira ${c('p->sig')}: si hay que quitarlo se salta y se libera (sin avanzar, porque el nuevo siguiente también puede ser ${c('x')}); si no, se avanza.`,
    hints: ['Cuidado con varios x seguidos: no avances después de quitar uno.', 'Los x del inicio cambian la cabeza.'],
  };
};

const W1 = [suma, longitud, contarMayores, contiene, maximo, insertarInicio];
const W2 = [insertarFinal, eliminarPrimero, sumarATodos, ultimo, posicion];
const W3 = [eliminar, invertir, insertarOrden, eliminarTodos];

const GIVEN = [
  `La estructura ${c('Nodo')} (un ${c('dato')} entero y el enlace ${c('sig')} al siguiente nodo) ya está definida en el código inicial; en Java y Python es una clase con su constructor. La lista es un apuntador a su primer nodo (${c('cab')}), y la lista vacía es ${c('NULL')} (${c('nullptr')} en C++, ${c('null')} en Java, ${c('None')} en Python).`,
  `En los ejemplos, una lista se escribe con flechas: ${c('3 → 1 → NULL')}. Si tu función crea nodos, en C usa ${c('crearNodo')} (ya escrita, con ${c('malloc')}) y libera con ${c('free')} los que quites; en C++, ${c('new')} y ${c('delete')}.`,
];

export const llWrite: Generator = {
  id: 'll-write',
  topic: 'linked',
  title: 'Escribir funciones con listas',
  description: 'Escribir una función sobre una lista enlazada, verificada con casos de prueba (lista vacía, de un nodo, el valor al inicio o al final): suma, longitud, contar mayores, buscar un valor, el máximo e insertar al inicio (normal); insertar al final, eliminar el primero, sumar a todos, el último y la posición de un valor (intermedio); eliminar un valor, invertir, insertar en orden y eliminar todas las apariciones (difícil). En C y C++ se califica también que libere lo que quita.',
  basic: basicFns('suma', 'longitud'),
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const pool = d === 1 ? W1 : d === 2 ? W2 : W3;
      const t = r.pick(pool)(r);
      const ex = writingExercise(base, r, t, GIVEN);
      if (ex) return ex;
    }
  },
};

export const linkedGenerators: readonly Generator[] = [llTrace, llOps, llWrite];
export type { Args };
