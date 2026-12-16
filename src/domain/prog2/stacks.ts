// Programación 2, Unidad 2: pilas y colas (desde 0.61.0), con arreglo y con lista enlazada.
// - Pila con arreglo: tope es el índice del último dato (-1 si está vacía); push(pila, tope, x) regresa el tope nuevo
//   y pop(pila, tope) imprime el dato de la cima y regresa el tope nuevo.
// - Cola con arreglo: frente y fin (el primero y el último); encolar(cola, fin, x) regresa el fin nuevo y
//   desencolar(cola, frente) imprime el del frente y regresa el frente nuevo. La cola circular avanza con % N.
// - Con lista: la pila es la cabeza (push y pop trabajan en la cabeza) y la cola también (encolar engancha al final,
//   desencolar quita la cabeza). Las funciones regresan la nueva cabeza, como en la Unidad 1.
// Tipos:
// - sq-trace: qué imprime un programa que usa una pila o una cola. Trampa: la salida con la otra disciplina (LIFO o
//   FIFO); en la cola circular, frente y fin sin el % N; al convertir a binario, los residuos en el orden en que salen.
// - sq-line: la instrucción que falta en push, pop, encolar o desencolar para que el programa imprima una salida
//   dada; cada opción se escribe en el lenguaje de la pestaña y las incorrectas dan otra salida o un error.
// - sq-write: escribir funciones de pilas y colas con lista, verificadas con casos de prueba.
import type { ChoiceOption, CodeLang, CodeListing, CodeParam, Exercise, Generator, Step, TableSpec } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import {
  at, aset, bin, call, decl, free, HeapError, NUL, InvalidProgram, listingOf, nf, pa, pcall, pcmp, pl, print, pset, pv, ret, run, set, step, v, zeros, lset,
  type Expr, type Func, type Param, type Program, type Stmt,
} from '../programming/lang';
import { c, outputExercise, outputTex, type Base } from '../programming/shared';
import { holeOf } from '../programming/blanks';
import { emitPython, NoPython } from '../programming/python';
import { emitRust, NoRust } from '../programming/rust';
import { examplesFirst, randArr, writingExercise, basicFns, type Task } from '../programming/writing/lib';
import { heapStep, iff, k, lineC, nd, NODO, P, snaps, STRUCTS, whileS } from './lib';

// ── Estructuras ────────────────────────────────────────────────────────────────────────────────────

/** pilaA y colaA: con arreglo; circ: cola circular con arreglo; pilaL y colaL: con lista enlazada. */
export type Kind = 'pilaA' | 'colaA' | 'circ' | 'pilaL' | 'colaL';
/** Operación: meter (push o encolar) un dato, o sacar (pop o desencolar). */
export interface Op { put: boolean; x: number }

/** Capacidad de los arreglos (sin reusar casillas) y tamaño de la cola circular. */
export const CAP = 8;
export const CIRC = 4;

const IA = (name: string): Param => ({ t: 'int[]', name });
const IN = (name: string): Param => ({ t: 'int', name });
const PN = (name: string): Param => ({ t: 'P', name, st: 'Nodo' });
const Fi = (name: string, params: Param[], body: Stmt[]): Func => ({ name, ret: 'int', params, body });
const Fp = (name: string, params: Param[], body: Stmt[]): Func => ({ name, ret: 'P', rst: 'Nodo', params, body });
const mod = (e: Expr, n: number) => bin('%', e, k(n));
const inc1 = (x: string) => bin('+', v(x), k(1));

/** Nombre de la estructura (variable de main y parámetro) y de sus funciones. */
export const NAMES: Record<Kind, { s: string; put: string; take: string; idx?: [string, string] }> = {
  pilaA: { s: 'pila', put: 'push', take: 'pop', idx: ['tope', 'tope'] },
  colaA: { s: 'cola', put: 'encolar', take: 'desencolar', idx: ['fin', 'frente'] },
  circ: { s: 'cola', put: 'encolar', take: 'desencolar', idx: ['fin', 'frente'] },
  pilaL: { s: 'pila', put: 'push', take: 'pop' },
  colaL: { s: 'cola', put: 'encolar', take: 'desencolar' },
};
export const isStack = (kd: Kind) => kd === 'pilaA' || kd === 'pilaL';
export const isList = (kd: Kind) => kd === 'pilaL' || kd === 'colaL';

/** Cuerpos de las dos funciones de cada estructura (meter y sacar), en ese orden. */
export function bodies(kd: Kind): [Stmt[], Stmt[]] {
  switch (kd) {
    case 'pilaA': return [
      [step('tope'), aset('pila', v('tope'), v('x')), ret(v('tope'))],
      [print(false, at('pila', v('tope')), ' '), step('tope', '--'), ret(v('tope'))],
    ];
    case 'colaA': return [
      [step('fin'), aset('cola', v('fin'), v('x')), ret(v('fin'))],
      [print(false, at('cola', v('frente')), ' '), step('frente'), ret(v('frente'))],
    ];
    case 'circ': return [
      [set('fin', mod(inc1('fin'), CIRC)), aset('cola', v('fin'), v('x')), ret(v('fin'))],
      [print(false, at('cola', v('frente')), ' '), set('frente', mod(inc1('frente'), CIRC)), ret(v('frente'))],
    ];
    case 'pilaL': return [
      [ret(pa(nd(v('x'), 'pila')))],
      [print(false, nf('pila', 'dato'), ' '), P('resto', pl('pila', 'sig')), free('pila'), ret(pa('resto'))],
    ];
    case 'colaL': return [
      [P('nuevo', nd(v('x'))), iff(pcmp('cola', '=='), [ret(pa('nuevo'))]), P('p', 'cola'), whileS(pcmp(pl('p', 'sig'), '!='), [pset('p', pl('p', 'sig'))]), lset('p', 'sig', 'nuevo'), ret(pa('cola'))],
      [print(false, nf('cola', 'dato'), ' '), P('resto', pl('cola', 'sig')), free('cola'), ret(pa('resto'))],
    ];
  }
}

/** Las dos funciones, con la instrucción `at` de una de ellas cambiada (para las opciones de sq-line). */
export function funcsOf(kd: Kind, swap?: { f: 0 | 1; at: number; s: Stmt }): Func[] {
  const n = NAMES[kd];
  const [b0, b1] = bodies(kd).map((b, i) => (swap && swap.f === i ? b.map((s, j) => (j === swap.at ? swap.s : s)) : b));
  if (isList(kd)) return [Fp(n.put, [PN(n.s), IN('x')], b0), Fp(n.take, [PN(n.s)], b1)];
  return [Fi(n.put, [IA(n.s), IN(n.idx![0]), IN('x')], b0), Fi(n.take, [IA(n.s), IN(n.idx![1])], b1)];
}

/** Instrucción de main para una operación. */
function opStmt(kd: Kind, o: Op): Stmt {
  const n = NAMES[kd];
  if (isList(kd)) return pset(n.s, o.put ? pcall(n.put, pv(n.s), k(o.x)) : pcall(n.take, pv(n.s)));
  const [fi, fr] = n.idx!;
  return o.put ? set(fi, call(n.put, v(n.s), v(fi), k(o.x))) : set(fr, call(n.take, v(n.s), v(fr)));
}

/** Declaraciones del inicio de main. */
function decls(kd: Kind): Stmt[] {
  switch (kd) {
    case 'pilaA': return [zeros('pila', CAP), decl('int', ['tope', k(-1)])];
    case 'colaA': return [zeros('cola', CAP), decl('int', ['frente', k(0)], ['fin', k(-1)])];
    case 'circ': return [zeros('cola', CIRC), decl('int', ['frente', k(0)], ['fin', k(CIRC - 1)], ['n', k(0)])];
    default: return [P(NAMES[kd].s)];
  }
}

/** Ciclo final que vacía la estructura (cada sacar imprime su dato). */
function drain(kd: Kind): Stmt {
  const n = NAMES[kd];
  switch (kd) {
    case 'pilaA': return whileS(bin('>=', v('tope'), k(0)), [opStmt(kd, { put: false, x: 0 })]);
    case 'colaA': return whileS(bin('<=', v('frente'), v('fin')), [opStmt(kd, { put: false, x: 0 })]);
    case 'circ': return whileS(bin('>', v('n'), k(0)), [opStmt(kd, { put: false, x: 0 }), step('n', '--')]);
    default: return whileS(pcmp(n.s, '!='), [opStmt(kd, { put: false, x: 0 })]);
  }
}

/** main: declaraciones, operaciones (en la cola circular, cada una lleva la cuenta n), salto de línea si alguna sacó, y el vaciado. */
export function mainOf(kd: Kind, ops: Op[]): Stmt[] {
  const body = ops.flatMap(o => (kd === 'circ' ? [opStmt(kd, o), step('n', o.put ? '++' : '--')] : [opStmt(kd, o)]));
  const mid = ops.some(o => !o.put) ? [print(true)] : [];
  const tail = kd === 'circ' ? [print(true, 'frente = ', v('frente'), ', fin = ', v('fin'))] : [];
  return [...decls(kd), ...body, ...mid, drain(kd), print(true), ...tail];
}

export const programOf = (kd: Kind, ops: Op[], swap?: Parameters<typeof funcsOf>[1]): Program =>
  ({ funcs: funcsOf(kd, swap), main: mainOf(kd, ops), ...(isList(kd) ? { structs: STRUCTS } : {}) });

/** Simulación: el contenido después de cada operación (de la cima o el frente al fondo o al final) y lo que sale. */
export function simulate(stack: boolean, ops: Op[]): { states: number[][]; out: number[]; rest: number[] } {
  let s: number[] = [];
  const states: number[][] = [], out: number[] = [];
  for (const o of ops) {
    if (o.put) s = [...s, o.x];
    else { out.push(stack ? s[s.length - 1] : s[0]); s = stack ? s.slice(0, -1) : s.slice(1); }
    states.push(s);
  }
  return { states, out, rest: stack ? [...s].reverse() : s };
}

/** Operaciones al azar: `puts` datos distintos, nunca sacar de vacía, al menos `takes` sacadas antes del final. */
export function randomOps(r: Rng, puts: number, takes: number, lo = 1, hi = 20): Op[] {
  for (;;) {
    const xs: number[] = [];
    while (xs.length < puts) { const x = r.int(lo, hi); if (!xs.includes(x)) xs.push(x); }
    const ops: Op[] = [];
    let size = 0, t = 0, i = 0;
    while (i < xs.length || t < takes) {
      const canTake = size > 0 && t < takes, canPut = i < xs.length;
      if (!canTake && !canPut) break;
      if (canPut && (!canTake || r.int(0, 2) > 0)) { ops.push({ put: true, x: xs[i++] }); size++; } else { ops.push({ put: false, x: 0 }); size--; t++; }
    }
    if (t === takes && size >= 1 && ops[ops.length - 1].put) return ops;
  }
}

const listTxt = (xs: number[]) => (xs.length ? xs.join(' ') : '(vacía)');

/** Estado de la estructura como texto (de la cima o el frente hacia el otro extremo). */
function stateTxt(kd: Kind, s: number[]): string {
  if (!s.length) return '(vacía)';
  return isStack(kd) ? `${[...s].reverse().join(' ')}  (cima: ${s[s.length - 1]})` : `${s.join(' ')}  (frente: ${s[0]})`;
}

const LIFO = 'En una pila el último dato que entra es el primero que sale (LIFO): push lo pone en la cima y pop saca el de la cima.';
const FIFO = 'En una cola el primero que entra es el primero que sale (FIFO), como en una fila: encolar pone el dato al final y desencolar saca el del frente.';

// ── sq-trace: ¿qué imprime? ────────────────────────────────────────────────────────────────────────

interface Built { prog: Program; explain: string; hint: string; table?: TableSpec; heapAt?: number; traps: { expected: string; message: string }[] }

const outOf = (p: Program): string | null => { try { return run(p).out.replace(/\n+$/, ''); } catch { return null; } };

/** Tabla de las operaciones: instrucción (en C), lo que imprime y cómo queda la estructura. */
function opsTable(kd: Kind, ops: Op[], p: Program): TableSpec {
  const sim = simulate(isStack(kd), ops);
  const n = NAMES[kd];
  const head = ['Instrucción (en C)', 'Imprime', isStack(kd) ? 'Pila (de la cima al fondo)' : 'Cola (del frente al final)'];
  const opLines = p.main.filter(s => (s.k === 'set' || s.k === 'pset') && (s.k === 'set' ? s.e.k === 'call' : s.e.k === 'pcall'));
  let j = 0;
  const rows = ops.map((o, i) => [c(lineC(opLines[i])), o.put ? '' : String(sim.out[j++]), stateTxt(kd, sim.states[i])]);
  rows.push([`ciclo que vacía la ${n.s}`, listTxt(sim.rest), '(vacía)']);
  return { head, rows };
}

function opposite(kd: Kind): Kind | null {
  return kd === 'pilaA' ? 'colaA' : kd === 'colaA' ? 'pilaA' : kd === 'pilaL' ? 'colaL' : kd === 'colaL' ? 'pilaL' : null;
}

function discTrap(kd: Kind, ops: Op[]): { expected: string; message: string }[] {
  const o = opposite(kd);
  if (!o) return [];
  const e = outOf(programOf(o, ops));
  return e ? [{ expected: e, message: isStack(kd) ? 'Esa sería la salida si fuera una cola: el primero que entra saldría primero. En una pila sale primero el último que entró (el de la cima).' : 'Esa sería la salida si fuera una pila: saldría primero el último que entró. En una cola sale primero el que lleva más tiempo (el del frente).' }] : [];
}

function plain(kd: Kind, ops: Op[]): Built {
  const p = programOf(kd, ops);
  const n = NAMES[kd];
  const how = kd === 'pilaA'
    ? `${c('tope')} es el índice del dato de la cima (empieza en ${c('-1')}: pila vacía). ${c('push')} sube ${c('tope')} y guarda el dato ahí; ${c('pop')} imprime ${c('pila[tope]')} y baja ${c('tope')} (el dato se queda en el arreglo, pero ya no cuenta).`
    : kd === 'colaA'
      ? `${c('frente')} es el índice del primero y ${c('fin')} el del último (la cola está vacía cuando ${c('frente > fin')}). ${c('encolar')} sube ${c('fin')} y guarda el dato ahí; ${c('desencolar')} imprime ${c('cola[frente]')} y sube ${c('frente')}.`
      : kd === 'pilaL'
        ? `La pila es un apuntador al nodo de la cima. ${c('push')} crea un nodo que apunta a la cima actual y lo regresa como nueva cima; ${c('pop')} imprime el dato de la cima, la libera y regresa el nodo siguiente.`
        : `La cola es un apuntador al nodo del frente. ${c('encolar')} recorre hasta el último nodo y engancha ahí el nuevo; ${c('desencolar')} imprime el dato del frente, lo libera y regresa el nodo siguiente.`;
  const built: Built = {
    prog: p,
    explain: `${isStack(kd) ? LIFO : FIFO} ${how}`,
    hint: isStack(kd) ? 'Sale primero el último que entró.' : 'Sale primero el que entró primero.',
    table: opsTable(kd, ops, p),
    traps: discTrap(kd, ops),
  };
  if (isList(kd)) built.heapAt = decls(kd).length + ops.length - 1;
  void n;
  return built;
}

/** Cola circular de 4 casillas: más operaciones que casillas, así que frente y fin dan la vuelta. */
function circular(r: Rng): Built {
  for (;;) {
    const ops = randomOps(r, r.int(5, 7), r.int(2, 4));
    let size = 0, maxSize = 0;
    for (const o of ops) { size += o.put ? 1 : -1; maxSize = Math.max(maxSize, size); }
    const puts = ops.filter(o => o.put).length;
    if (maxSize > CIRC || puts <= CIRC) continue;
    const p = programOf('circ', ops);
    // Sin el % 4: los índices seguirían creciendo (en la trampa, solo la última línea cambia).
    // Al final cada dato salió una vez: frente avanzó `puts` veces desde 0 y fin, `puts` veces desde CIRC - 1.
    const frenteNo = puts, finNo = CIRC - 1 + puts;
    const frente = puts % CIRC, fin = (CIRC - 1 + puts) % CIRC;
    const out = outOf(p);
    if (!out) continue;
    const lines = out.split('\n');
    const trapNo = [...lines.slice(0, -1), `frente = ${frenteNo}, fin = ${finNo}`].join('\n');
    const sim = simulate(false, ops);
    const rows: string[][] = [];
    let fr = 0, fi = CIRC - 1, j = 0;
    ops.forEach((o, i) => {
      if (o.put) fi = (fi + 1) % CIRC; else fr = (fr + 1) % CIRC;
      rows.push([o.put ? `encolar ${o.x}` : `desencolar → ${sim.out[j++]}`, `${fr}, ${fi}`, stateTxt('circ', sim.states[i])]);
    });
    rows.push(['vaciar', `${frente}, ${fin}`, '(vacía)']);
    return {
      prog: p,
      explain: `${FIFO} En la cola circular, ${c('frente')} y ${c('fin')} avanzan con ${c(`(i + 1) % ${CIRC}`)}: después de la casilla ${CIRC - 1} sigue la 0, así que las casillas se reusan. ${c('n')} cuenta los datos (la cola está vacía con ${c('n == 0')}). Se encolaron ${puts} datos en total: ${c('fin')} avanzó ${puts} veces desde ${CIRC - 1} y ${c('frente')}, ${puts} veces desde 0 (cada dato sale una vez).`,
      hint: `Después de la casilla ${CIRC - 1}, el índice vuelve a 0.`,
      table: { head: ['Operación', 'frente, fin', 'Cola (del frente al final)'], rows },
      traps: [{ expected: trapNo, message: `Esos serían frente y fin sin el % ${CIRC}: en la cola circular, después de la casilla ${CIRC - 1} el índice vuelve a 0.` }],
    };
  }
}

/** Convertir a binario (u octal) con una pila: los residuos salen al revés de como se calculan. */
function toBase(r: Rng): Built {
  const b = r.int(0, 3) === 0 ? 8 : 2;
  const n0 = b === 2 ? r.int(9, 60) : r.int(70, 500);
  const pushF = funcsOf('pilaA');
  const p: Program = {
    funcs: pushF,
    main: [zeros('pila', CAP), decl('int', ['tope', k(-1)], ['n', k(n0)]),
      whileS(bin('>', v('n'), k(0)), [set('tope', call('push', v('pila'), v('tope'), mod(v('n'), b))), set('n', bin('/', v('n'), k(b)))]),
      whileS(bin('>=', v('tope'), k(0)), [set('tope', call('pop', v('pila'), v('tope')))]), print(true)],
  };
  const digits: number[] = [];
  for (let n = n0; n > 0; n = Math.floor(n / b)) digits.push(n % b);
  const rows = digits.map((d, i) => { const n = Math.floor(n0 / b ** i); return [String(n), `${n} % ${b} = ${d}`, [...digits.slice(0, i + 1)].reverse().join(' ')]; });
  return {
    prog: p,
    explain: `El primer ciclo mete en la pila los residuos de dividir entre ${b} (de la cifra menos significativa a la más significativa) y el segundo los saca: como sale primero el último que entró, se imprimen de la más significativa a la menos, que es como se escribe el número. ${n0} en base ${b} es ${[...digits].reverse().join('')}.`,
    hint: 'El primer residuo es la última cifra del número.',
    table: { head: ['n', 'Residuo que entra', 'Pila (de la cima al fondo)'], rows },
    traps: [{ expected: `${digits.join(' ')} `, message: 'Ese es el orden en que se calculan los residuos. La pila los regresa al revés: sale primero el último que entró.' }],
  };
}

/** Pasar los datos de una pila a otra: el orden se invierte, así que salen en el orden en que entraron. */
function twoStacks(r: Rng): Built {
  const xs = randomOps(r, r.int(4, 5), 0).map(o => o.x);
  const fs = funcsOf('pilaA');
  const p: Program = {
    funcs: fs,
    main: [zeros('a', CAP), zeros('b', CAP), decl('int', ['ta', k(-1)], ['tb', k(-1)]),
      ...xs.map(x => set('ta', call('push', v('a'), v('ta'), k(x)))),
      whileS(bin('>=', v('ta'), k(0)), [set('tb', call('push', v('b'), v('tb'), at('a', v('ta')))), step('ta', '--')]),
      whileS(bin('>=', v('tb'), k(0)), [set('tb', call('pop', v('b'), v('tb')))]), print(true)],
  };
  return {
    prog: p,
    explain: `Los datos entran a la pila ${c('a')} en el orden ${xs.join(', ')}; la cima de ${c('a')} es ${xs[xs.length - 1]}. El segundo ciclo los pasa a ${c('b')} empezando por la cima de ${c('a')}, así que en ${c('b')} quedan al revés: su cima es ${xs[0]}, el primero que entró a ${c('a')}. Al vaciar ${c('b')} salen en el orden original: dos pilas seguidas se comportan como una cola.`,
    hint: 'Cada pila invierte el orden; dos inversiones lo dejan igual.',
    table: { head: ['Momento', 'Pila a (cima → fondo)', 'Pila b (cima → fondo)'], rows: [['después de los push', [...xs].reverse().join(' '), '(vacía)'], ['después de pasar los datos', '(vacía)', xs.join(' ')]] },
    traps: [{ expected: `${[...xs].reverse().join(' ')} `, message: `Esa sería la salida de vaciar ${'`a`'} directamente. Al pasar los datos a ${'`b`'} se invierten otra vez.` }],
  };
}

function traceBuilt(r: Rng, d: number): Built {
  if (d === 0) {
    const xs = randomOps(r, r.int(3, 4), 0, 1, 9);
    return plain('pilaA', xs);
  }
  if (d === 1) return plain(r.bool() ? 'pilaA' : 'colaA', randomOps(r, r.int(4, 5), r.int(1, 2)));
  if (d === 2) return plain(r.bool() ? 'pilaL' : 'colaL', randomOps(r, r.int(4, 6), r.int(2, 3)));
  const kind = r.int(0, 2);
  return kind === 0 ? circular(r) : kind === 1 ? toBase(r) : twoStacks(r);
}

function traceEx(base: Base, b: Built): Exercise {
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Lleva en una tabla cómo queda la estructura después de cada operación.'],
    steps: () => {
      const st: Step[] = [{ text: b.explain }];
      if (b.table) st.push({ text: 'Operación por operación:', table: b.table });
      if (b.heapAt !== undefined) st.push(heapStep('La memoria antes del ciclo que la vacía (la cabeza es la cima o el frente):', b.prog, snaps(b.prog)[b.heapAt]));
      return st;
    },
    traps: b.traps,
  });
}

export const sqTrace: Generator = {
  id: 'sq-trace',
  topic: 'stacks',
  title: 'Rastrear pilas y colas',
  description: 'Salida de programas que usan una pila o una cola: con arreglo (tope, frente y fin) y operaciones mezcladas (normal); con lista enlazada, con el diagrama de la memoria (intermedio); cola circular que da la vuelta, convertir a binario u octal con una pila y pasar una pila a otra (difícil). La trampa es la salida con la otra disciplina (LIFO o FIFO).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { try { return traceEx(base, traceBuilt(r, d)); } catch { /* otro intento */ } }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { try { return traceEx(base, traceBuilt(r, 0)); } catch { /* otro intento */ } }
  },
};

// ── sq-line: completar la línea ───────────────────────────────────────────────────────────────────

interface Blank { f: 0 | 1; at: number; wrong: Stmt[]; why: string }
const LANGS5: CodeLang[] = ['c', 'cpp', 'java', 'py', 'rs'];
const NAME5: Record<CodeLang, string> = { c: 'C', cpp: 'C++', java: 'Java', py: 'Python', rs: 'Rust' };

/** Hueco en el return de pop o desencolar con lista: regresa el nodo que seguía (ya se liberó el de la cabeza). */
const takeReturn = (name: string): Blank => ({
  f: 1, at: 3,
  wrong: [ret(pa(NUL)), ret(pa(pl('resto', 'sig'))), ret(pa(nd(k(0), 'resto')))],
  why: `${c(name)} regresa ${c('resto')}, el nodo que seguía al que se liberó: es la nueva cabeza`,
});

/** Huecos posibles de cada estructura: la función (0 meter, 1 sacar), la instrucción y las opciones incorrectas. */
function blanksOf(kd: Kind): Blank[] {
  switch (kd) {
    case 'pilaA': return [
      { f: 0, at: 0, wrong: [set('tope', bin('+', v('tope'), k(2))), set('tope', k(0)), set('tope', v('x'))], why: `${c('push')} primero sube ${c('tope')} a la casilla libre que sigue a la cima` },
      { f: 0, at: 1, wrong: [aset('pila', v('tope'), v('tope')), aset('pila', k(0), v('x')), aset('pila', bin('+', v('tope'), k(1)), v('x'))], why: `${c('push')} guarda el dato en la casilla nueva de la cima, ${c('pila[tope]')}, después de subir ${c('tope')}` },
      { f: 0, at: 2, wrong: [ret(k(0)), ret(v('x')), ret(bin('+', v('tope'), k(1)))], why: `${c('push')} regresa el tope nuevo, que main guarda en ${c('tope')}` },
      { f: 1, at: 1, wrong: [step('tope'), set('tope', k(-1)), set('tope', bin('-', v('tope'), k(2)))], why: `${c('pop')} baja ${c('tope')} una casilla: la cima pasa a ser el dato de abajo` },
      { f: 1, at: 2, wrong: [ret(k(-1)), ret(bin('-', v('tope'), k(1))), ret(bin('+', v('tope'), k(1)))], why: `${c('pop')} regresa el tope nuevo, ya bajado` },
      { f: 1, at: 0, wrong: [print(false, at('pila', k(0)), ' '), print(false, v('tope'), ' '), print(false, at('pila', bin('+', v('tope'), k(1))), ' ')], why: `${c('pop')} imprime el dato de la cima, ${c('pila[tope]')}, antes de bajar ${c('tope')}` },
    ];
    case 'colaA': return [
      { f: 0, at: 1, wrong: [aset('cola', k(0), v('x')), aset('cola', v('fin'), v('fin')), aset('cola', bin('+', v('fin'), k(1)), v('x'))], why: `${c('encolar')} guarda el dato en la casilla nueva del final, ${c('cola[fin]')}, después de subir ${c('fin')}` },
      { f: 0, at: 2, wrong: [ret(k(0)), ret(v('x')), ret(bin('+', v('fin'), k(1)))], why: `${c('encolar')} regresa el fin nuevo, que main guarda en ${c('fin')}` },
      { f: 1, at: 1, wrong: [set('frente', k(0)), set('frente', bin('+', v('frente'), k(2))), step('frente', '--')], why: `${c('desencolar')} sube ${c('frente')} una casilla: el primero de la cola pasa a ser el que seguía` },
      { f: 1, at: 2, wrong: [ret(k(0)), ret(bin('+', v('frente'), k(1))), ret(bin('-', v('frente'), k(1)))], why: `${c('desencolar')} regresa el frente nuevo, ya avanzado` },
      { f: 1, at: 0, wrong: [print(false, at('cola', k(0)), ' '), print(false, v('frente'), ' '), print(false, at('cola', bin('+', v('frente'), k(1))), ' ')], why: `${c('desencolar')} imprime el dato del frente, ${c('cola[frente]')}, antes de avanzar` },
    ];
    case 'circ': return [
      { f: 0, at: 0, wrong: [set('fin', inc1('fin')), set('fin', mod(inc1('fin'), CIRC - 1)), set('fin', mod(v('fin'), CIRC))], why: `${c('encolar')} avanza ${c('fin')} a la casilla siguiente y, después de la última (${CIRC - 1}), vuelve a 0: ${c(`(fin + 1) % ${CIRC}`)}` },
      { f: 1, at: 1, wrong: [set('frente', inc1('frente')), set('frente', mod(inc1('frente'), CIRC - 1)), set('frente', mod(v('frente'), CIRC))], why: `${c('desencolar')} avanza ${c('frente')} a la casilla siguiente y, después de la última (${CIRC - 1}), vuelve a 0: ${c(`(frente + 1) % ${CIRC}`)}` },
      { f: 0, at: 1, wrong: [aset('cola', k(0), v('x')), aset('cola', mod(inc1('fin'), CIRC), v('x')), aset('cola', v('fin'), v('fin'))], why: `${c('encolar')} guarda el dato en la casilla a la que acaba de avanzar ${c('fin')}` },
    ];
    case 'pilaL': return [
      { f: 0, at: 0, wrong: [ret(pa(nd(v('x')))), ret(pa(nd(k(0), 'pila'))), ret(pa(nd(v('x'), pl('pila', 'sig'))))], why: `${c('push')} crea un nodo con el dato ${c('x')} cuyo ${c('sig')} es la cima actual y lo regresa: es la nueva cima` },
      takeReturn('pop'),
    ];
    case 'colaL': return [
      { f: 0, at: 3, wrong: [whileS(pcmp('p', '!='), [pset('p', pl('p', 'sig'))]), whileS(pcmp(pl('p', 'sig'), '=='), [pset('p', pl('p', 'sig'))]), whileS(pcmp(pl('p', 'sig', 'sig'), '!='), [pset('p', pl('p', 'sig'))])], why: `${c('encolar')} avanza hasta el último nodo, el que tiene ${c('sig')} en ${c('NULL')}: el ciclo se detiene ahí, no en ${c('NULL')}, porque necesita cambiar su ${c('sig')}` },
      { f: 0, at: 4, wrong: [lset('cola', 'sig', 'nuevo'), lset('nuevo', 'sig', 'p'), pset('cola', 'nuevo')], why: `${c('encolar')} engancha el nodo nuevo en el ${c('sig')} del último nodo, al que llegó ${c('p')}` },
      { f: 0, at: 5, wrong: [ret(pa('nuevo')), ret(pa('p')), ret(pa(pl('cola', 'sig')))], why: `${c('encolar')} regresa el frente, que no cambia cuando la cola ya tenía nodos` },
      takeReturn('desencolar'),
    ];
  }
}

/** Lo que hace el programa con una opción: su salida, o el error con el que se detiene. null: no sirve como opción. */
function outcome(p: Program, py = false): string | null {
  try {
    const out = run(p, { maxSteps: 20000, ...(py ? { py: true, pyIndex: true } : {}) }).out.replace(/\n+$/, '');
    return out.trim() ? `imprime ${c(out.replace(/\n/g, ' ⏎ '))}` : 'no imprime nada';
  } catch (e) {
    if (e instanceof HeapError) return e.kind === 'null' ? 'se detiene: usa un campo de NULL' : null;
    if (e instanceof InvalidProgram) {
      if (/demasiados pasos/.test(e.message)) return 'no termina';
      if (/índice fuera/.test(e.message)) return 'se detiene: se sale del arreglo';
    }
    return null;
  }
}

interface LineEx { listing: CodeListing; options: ChoiceOption[]; correct: string; labels: Record<CodeLang, string[] | null>; results: string[]; target: string; order: number[] }

/** Las opciones en cada lenguaje: el listado con el hueco y el texto de cada opción (null si no se puede). */
function lineVersions(progs: Program[]): { listing: CodeListing; labels: Record<CodeLang, string[] | null> } | null {
  const ls = progs.map(p => listingOf(p));
  const labels = {} as Record<CodeLang, string[] | null>;
  const listing: Partial<CodeListing> & Record<string, string> = {};
  // Python y Rust se escriben directamente: listingOf los descarta si el programa se detiene, y aquí detenerse
  // (salirse del arreglo, usar NULL) es justo lo que hace alguna opción, igual en los cinco lenguajes.
  const other = (l: 'py' | 'rs') => progs.map(p => {
    try { return { text: l === 'py' ? emitPython(p, true) : emitRust(p, true) }; } catch (e) {
      if (e instanceof NoPython || e instanceof NoRust) return { why: `Este programa no tiene versión en ${NAME5[l]}: ${e.message}.` };
      throw e;
    }
  });
  const oth = { py: other('py'), rs: other('rs') };
  for (const l of LANGS5) {
    const texts = l === 'py' || l === 'rs' ? oth[l].map(x => x.text) : ls.map(x => x[l]);
    const why = l === 'py' || l === 'rs' ? oth[l].find(x => x.why)?.why : undefined;
    if (texts.some(t => t === undefined)) { labels[l] = null; listing[l === 'py' ? 'noPy' : 'noRs'] = why ?? `Este ejercicio no tiene versión en ${NAME5[l]}.`; continue; }
    const hole = holeOf(texts as string[], 0);
    if (!hole || hole.count !== 1) {
      if (l === 'c' || l === 'cpp' || l === 'java') return null;
      labels[l] = null; listing[l === 'py' ? 'noPy' : 'noRs'] = `Este ejercicio no tiene versión en ${NAME5[l]}: ahí las opciones cambian más de una línea del programa.`; continue;
    }
    labels[l] = hole.labels;
    listing[l] = hole.blanked;
  }
  return { listing: listing as unknown as CodeListing, labels };
}

function lineEx(r: Rng, kd: Kind, b: Blank, ops: Op[]): LineEx | null {
  const right = bodies(kd)[b.f][b.at];
  const cand = [right, ...r.shuffle(b.wrong)];
  const progs = cand.map(s => programOf(kd, ops, { f: b.f, at: b.at, s }));
  const res = progs.map(p => outcome(p));
  if (res.some(x => x === null) || new Set(res).size !== res.length) return null;
  if (!res[0]!.startsWith('imprime')) return null;
  const order = r.shuffle([0, 1, 2, 3]);
  const shown = order.map(i => progs[i]);
  const ver = lineVersions([progs[0], ...order.filter(i => i !== 0).map(i => progs[i])]);
  if (!ver) return null;
  // Las etiquetas vienen en el orden [correcta, incorrectas…]; se reordenan como se muestran.
  const perm = [0, ...order.filter(i => i !== 0)];
  const lab = (l: CodeLang) => (ver.labels[l] ? order.map(i => ver.labels[l]![perm.indexOf(i)]) : null);
  const labels = Object.fromEntries(LANGS5.map(l => [l, lab(l)])) as Record<CodeLang, string[] | null>;
  // En Python, un índice negativo lee el final de la lista: si alguna opción hace otra cosa, no hay versión en Python.
  if (labels.py && shown.some((p, i) => outcome(p, true) !== res[order[i]])) {
    labels.py = null;
    delete (ver.listing as Partial<CodeListing>).py;
    ver.listing.noPy = 'Este ejercicio no tiene versión en Python: ahí un índice negativo (a[-1]) lee el último elemento de la lista en lugar de ser un error, y alguna opción haría otra cosa.';
  }
  const options: ChoiceOption[] = order.map((_, i) => {
    const langLabel: Partial<Record<CodeLang, string>> = {};
    for (const l of LANGS5) if (l !== 'c' && labels[l] && labels[l]![i] !== labels.c![i]) langLabel[l] = c(labels[l]![i]);
    return { id: 'abcd'[i], label: c(labels.c![i]), ...(Object.keys(langLabel).length ? { langLabel } : {}) };
  });
  const target = run(progs[0]).out.replace(/\n+$/, '');
  return { listing: ver.listing, options, correct: options[order.indexOf(0)].id, labels, results: order.map(i => res[i]!), target, order };
}

function lineKind(r: Rng, d: number): Kind {
  if (d === 0) return 'pilaA';
  if (d === 1) return r.bool() ? 'pilaA' : 'colaA';
  if (d === 2) return r.int(0, 2) === 0 ? 'pilaL' : 'colaL';
  return r.int(0, 2) === 0 ? 'colaL' : 'circ';
}

function lineOps(r: Rng, kd: Kind): Op[] {
  if (kd === 'circ') {
    for (;;) {
      const ops = randomOps(r, r.int(5, 6), r.int(2, 3));
      let size = 0, ok = true;
      for (const o of ops) { size += o.put ? 1 : -1; if (size > CIRC) ok = false; }
      if (ok && ops.filter(o => o.put).length > CIRC) return ops;
    }
  }
  return randomOps(r, r.int(3, 5), r.int(1, 2));
}

function lineExercise(r: Rng, d: number, base: Base): Exercise | null {
  const kd = lineKind(r, d);
  let pool = blanksOf(kd);
  if (d === 0) pool = pool.filter(b => b.at !== 2);
  const b = r.pick(pool);
  const ops = lineOps(r, kd);
  const e = lineEx(r, kd, b, ops);
  if (!e) return null;
  const n = NAMES[kd];
  const fname = b.f === 0 ? n.put : n.take;
  const okIx = e.options.findIndex(o => o.id === e.correct);
  const rows = (l: CodeLang) => e.options.map((o, i) => [`${o.id})`, c(e.labels[l]![i]), e.results[i]]);
  const byLang: NonNullable<Step['byLang']> = {};
  for (const l of ['cpp', 'java', 'py', 'rs'] as const) {
    if (e.labels[l] && e.labels[l]!.some((x, i) => x !== e.labels.c![i])) byLang[l] = { table: { head: ['Opción', 'Código', 'Con esa línea, el programa'], rows: rows(l) } };
  }
  const steps: Step[] = [
    { text: `${isStack(kd) ? LIFO : FIFO} En el hueco, ${b.why}.` },
    { text: 'Se prueba cada opción en el hueco:', table: { head: ['Opción', 'Código', 'Con esa línea, el programa'], rows: rows('c') }, ...(Object.keys(byLang).length ? { byLang } : {}) },
    { text: `Solo la opción ${e.correct}) da exactamente la salida pedida.${isList(kd) ? '' : ` ${isStack(kd) ? 'La pila' : 'La cola'} vive en el arreglo de main: la función lo cambia directamente y regresa el índice nuevo, que main guarda.`}` },
  ];
  void okIx;
  return {
    ...base,
    prompt: `¿Qué instrucción falta en ${c(fname)} para que el programa imprima la salida de abajo?`,
    display: outputTex(e.target),
    code: e.listing,
    answer: { kind: 'choice', options: e.options, correct: e.correct },
    answerTex: `\\texttt{${e.labels.c![okIx].replace(/[{}%&#_]/g, m => `\\${m}`).replace(/ /g, '~')}}`,
    hints: [isStack(kd) ? 'Recuerda qué indica la variable de la pila: la cima.' : 'Recuerda qué indica cada variable de la cola: el frente y el final.', 'Prueba cada opción con las primeras operaciones de main.'],
    steps,
  };
}

export const sqLine: Generator = {
  id: 'sq-line',
  topic: 'stacks',
  title: 'Completar la línea',
  description: 'Elegir la instrucción que falta en push, pop, encolar o desencolar para que el programa imprima una salida dada, con las opciones escritas en el lenguaje de la pestaña: pila con arreglo (básico), pila o cola con arreglo (normal), pila o cola con lista enlazada (intermedio), cola circular y encolar en una lista (difícil). Las opciones incorrectas son errores típicos que dan otra salida o detienen el programa.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = lineExercise(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = lineExercise(r, 0, base); if (ex) return ex; }
  },
};

// ── sq-write: escribir funciones ───────────────────────────────────────────────────────────────────

const DEF = `#include <stdlib.h>\nstruct Nodo {\n  int dato;\n  struct Nodo *sig;\n};\n\n`;
const MAKE = `struct Nodo *crearNodo(int dato, struct Nodo *sig) {\n  struct Nodo *n = malloc(sizeof(struct Nodo));\n  n->dato = dato;\n  n->sig = sig;\n  return n;\n}\n\n`;
const NODOS = [{ name: NODO.name, fields: NODO.fields, links: NODO.links! }];
const WP = (name: string): Param & CodeParam => ({ t: 'P', name, st: 'Nodo' });
const WI = (name: string): Param & CodeParam => ({ t: 'int', name });
const L = (r: Rng, n: number, lo = 1, hi = 9) => randArr(r, n, lo, hi);
type TaskFn = (r: Rng) => Task;

const wPush: TaskFn = r => ({
  fn: 'push', ret: 'P', params: [WP('pila'), WI('x')], mode: 'ret', structs: NODOS,
  what: `mete el dato ${c('x')} en la pila ${c('pila')} (la lista empieza en la cima) y regresa la nueva cima.`,
  sol: `${DEF}${MAKE}struct Nodo *push(struct Nodo *pila, int x) {\n  return crearNodo(x, pila);\n}`,
  tests: () => examplesFirst(r, [[L(r, 3), r.int(1, 9)], [[], r.int(1, 9)]], [[L(r, 1), r.int(1, 9)], [L(r, 4), 0]]),
  idea: `La cima es el primer nodo de la lista: el nodo nuevo apunta a la cima actual (${c('crearNodo(x, pila)')}) y pasa a ser la cima. No hay que recorrer nada.`,
  hints: ['La cima es la cabeza de la lista.', 'Regresa el nodo nuevo.'],
});
const wCima: TaskFn = r => ({
  fn: 'cima', ret: 'int', params: [WP('pila')], mode: 'ret', structs: NODOS,
  what: `regresa el dato de la cima de la pila ${c('pila')}, sin sacarlo (la pila tiene al menos un dato).`,
  sol: `${DEF}int cima(struct Nodo *pila) {\n  return pila->dato;\n}`,
  tests: () => examplesFirst(r, [[L(r, 3)], [L(r, 1)]], [[L(r, 4)], [[5, 5, 1]]]),
  idea: `La cima es el primer nodo: su dato es ${c('pila->dato')}. Mirar la cima no cambia la pila.`,
  hints: ['La cima es el nodo al que apunta pila.', 'No hace falta un ciclo.'],
});
const wVacia: TaskFn = r => ({
  fn: 'estaVacia', ret: 'int', params: [WP('pila')], mode: 'ret', structs: NODOS,
  what: `regresa 1 si la pila ${c('pila')} no tiene datos y 0 si tiene.`,
  sol: `${DEF}int estaVacia(struct Nodo *pila) {\n  if (pila == NULL) return 1;\n  return 0;\n}`,
  tests: () => examplesFirst(r, [[[]], [L(r, 2)]], [[L(r, 1)], [L(r, 4)]]),
  idea: `La pila vacía es el apuntador en ${c('NULL')} (${c('nullptr')}, ${c('null')}, ${c('None')}): no hay cima.`,
  hints: ['Compara con NULL.', 'Regresa 1 o 0.'],
});
const wTam: TaskFn = r => ({
  fn: 'tamano', ret: 'int', params: [WP('cola')], mode: 'ret', structs: NODOS,
  what: `regresa cuántos datos hay en la cola ${c('cola')} (del frente al final).`,
  sol: `${DEF}int tamano(struct Nodo *cola) {\n  int n = 0;\n  for (struct Nodo *p = cola; p != NULL; p = p->sig) {\n    n++;\n  }\n  return n;\n}`,
  tests: () => examplesFirst(r, [[L(r, 3)], [[]]], [[L(r, 1)], [L(r, 6)]]),
  idea: `Se recorre la cola desde el frente con ${c('p = p->sig')} hasta ${c('NULL')}, contando un nodo por vuelta.`,
  hints: ['Recorre desde el frente hasta NULL.', 'La cola vacía tiene 0 datos.'],
});
const wPop: TaskFn = r => ({
  fn: 'pop', ret: 'P', params: [WP('pila')], mode: 'ret', structs: NODOS,
  what: `saca el dato de la cima de la pila ${c('pila')} (liberando su nodo) y regresa la nueva cima; si la pila está vacía, regresa ${c('NULL')}.`,
  sol: `${DEF}struct Nodo *pop(struct Nodo *pila) {\n  if (pila == NULL) return NULL;\n  struct Nodo *resto = pila->sig;\n  free(pila);\n  return resto;\n}`,
  tests: () => examplesFirst(r, [[L(r, 3)], [L(r, 1)]], [[[]], [L(r, 4)]]),
  idea: `La nueva cima es el nodo que sigue a la cima. Se guarda ${c('pila->sig')} antes de liberar la cima (después ya no se puede leer) y se regresa lo guardado. En Java y Python basta regresar ${c('pila.sig')}.`,
  hints: ['Guarda el siguiente antes del free.', 'Revisa primero la pila vacía.'],
});
const wEncolar: TaskFn = r => ({
  fn: 'encolar', ret: 'P', params: [WP('cola'), WI('x')], mode: 'ret', structs: NODOS,
  what: `mete el dato ${c('x')} al final de la cola ${c('cola')} (la lista empieza en el frente) y regresa el frente, que cambia si la cola estaba vacía.`,
  sol: `${DEF}${MAKE}struct Nodo *encolar(struct Nodo *cola, int x) {\n  struct Nodo *nuevo = crearNodo(x, NULL);\n  if (cola == NULL) return nuevo;\n  struct Nodo *p = cola;\n  while (p->sig != NULL) {\n    p = p->sig;\n  }\n  p->sig = nuevo;\n  return cola;\n}`,
  tests: () => examplesFirst(r, [[L(r, 3), r.int(1, 9)], [[], r.int(1, 9)]], [[L(r, 1), r.int(1, 9)], [L(r, 4), r.int(1, 9)]]),
  idea: `En una cola se entra por el final. Si está vacía, el nodo nuevo es el frente; si no, se avanza hasta el último nodo (el de ${c('sig == NULL')}) y se engancha ahí. (Con un apuntador extra al final no habría que recorrer.)`,
  hints: ['Caso aparte: la cola vacía.', 'Detente en el último nodo, no en NULL.'],
});
const wFondo: TaskFn = r => ({
  fn: 'fondo', ret: 'int', params: [WP('pila')], mode: 'ret', structs: NODOS,
  what: `regresa el dato del fondo de la pila ${c('pila')} (el primero que entró), que tiene al menos un dato.`,
  sol: `${DEF}int fondo(struct Nodo *pila) {\n  struct Nodo *p = pila;\n  while (p->sig != NULL) {\n    p = p->sig;\n  }\n  return p->dato;\n}`,
  tests: () => examplesFirst(r, [[L(r, 4)], [L(r, 1)]], [[L(r, 3)], [[2, 2, 7]]]),
  idea: `La cima es el primer nodo, así que el fondo (el que entró primero) es el último: se avanza mientras haya siguiente (${c('p->sig != NULL')}).`,
  hints: ['El fondo es el último nodo de la lista.', 'Detente en él, no en NULL.'],
});
const wVaciar: TaskFn = r => ({
  fn: 'vaciar', ret: 'P', params: [WP('pila')], mode: 'ret', structs: NODOS,
  what: `saca todos los datos de la pila ${c('pila')}, liberando cada nodo, y regresa la pila vacía (${c('NULL')}).`,
  sol: `${DEF}struct Nodo *vaciar(struct Nodo *pila) {\n  while (pila != NULL) {\n    struct Nodo *aux = pila;\n    pila = pila->sig;\n    free(aux);\n  }\n  return NULL;\n}`,
  tests: () => examplesFirst(r, [[L(r, 3)], [[]]], [[L(r, 1)], [L(r, 5)]]),
  idea: `Es hacer pop hasta que no quede nada: se guarda la cima, la pila avanza al siguiente y se libera lo guardado. En Java y Python basta regresar ${c('null')} o ${c('None')}: el recolector libera los nodos.`,
  hints: ['Guarda el nodo antes de avanzar y libéralo después.', 'Al final la pila es NULL.'],
});
const wPopHasta: TaskFn = r => {
  const xs = L(r, 5);
  return {
    fn: 'popHasta', ret: 'P', params: [WP('pila'), WI('x')], mode: 'ret', structs: NODOS,
    what: `saca (y libera) datos de la cima de la pila ${c('pila')} hasta que la cima sea ${c('x')} (que se queda) o la pila quede vacía, y regresa la nueva cima.`,
    sol: `${DEF}struct Nodo *popHasta(struct Nodo *pila, int x) {\n  while (pila != NULL && pila->dato != x) {\n    struct Nodo *aux = pila;\n    pila = pila->sig;\n    free(aux);\n  }\n  return pila;\n}`,
    tests: () => examplesFirst(r, [[xs, xs[2]], [xs, 10]], [[xs, xs[0]], [[], 3], [[4, 6, 4], 4], [xs, xs[4]]]),
    idea: `Mientras haya cima y no sea ${c('x')}, se hace pop: se guarda la cima, la pila avanza y se libera lo guardado. La condición revisa ${c('pila != NULL')} antes de leer ${c('pila->dato')}.`,
    hints: ['Un while con dos condiciones unidas con &&.', 'Si x no está, la pila queda vacía.'],
  };
};
const wSinRepetir: TaskFn = r => {
  const xs = L(r, 4);
  return {
    fn: 'encolarSinRepetir', ret: 'P', params: [WP('cola'), WI('x')], mode: 'ret', structs: NODOS,
    what: `mete el dato ${c('x')} al final de la cola ${c('cola')} solo si todavía no está en ella, y regresa el frente.`,
    sol: `${DEF}${MAKE}struct Nodo *encolarSinRepetir(struct Nodo *cola, int x) {\n  if (cola == NULL) return crearNodo(x, NULL);\n  struct Nodo *p = cola;\n  while (p->sig != NULL) {\n    if (p->dato == x) return cola;\n    p = p->sig;\n  }\n  if (p->dato == x) return cola;\n  p->sig = crearNodo(x, NULL);\n  return cola;\n}`,
    tests: () => examplesFirst(r, [[xs, 10], [xs, xs[1]]], [[[], 4], [xs, xs[3]], [[7], 7], [xs, xs[0]]]),
    idea: `Se recorre la cola buscando ${c('x')}; si aparece, la cola no cambia. Si se llega al último nodo sin encontrarlo (revisando también el último), el nodo nuevo se engancha ahí. La cola vacía recibe el nodo como frente.`,
    hints: ['Revisa también el dato del último nodo.', 'Si ya está, regresa la cola sin cambios.'],
  };
};

const W1 = [wPush, wCima, wVacia, wTam];
const W2 = [wPop, wEncolar, wFondo];
const W3 = [wVaciar, wPopHasta, wSinRepetir];

const GIVEN = [
  `La estructura ${c('Nodo')} (un ${c('dato')} entero y el enlace ${c('sig')}) ya está definida en el código inicial. Una pila es un apuntador al nodo de la cima (cada nodo apunta al de abajo) y una cola, un apuntador al nodo del frente (cada nodo apunta al que sigue en la fila); la vacía es ${c('NULL')} (${c('nullptr')} en C++, ${c('null')} en Java, ${c('None')} en Python).`,
  `En los ejemplos, la lista se escribe desde la cima o el frente: ${c('3 → 1 → NULL')}. Si tu función crea nodos, en C usa ${c('crearNodo')} (ya escrita) y libera con ${c('free')} los que saques; en C++, ${c('new')} y ${c('delete')}.`,
];

export const sqWrite: Generator = {
  id: 'sq-write',
  topic: 'stacks',
  title: 'Escribir pilas y colas',
  description: 'Escribir una función de una pila o una cola hecha con lista enlazada, verificada con casos de prueba (vacía, de un dato, varios): push, la cima, si está vacía y el tamaño (normal); pop, encolar al final y el fondo de la pila (intermedio); vaciar la pila, sacar hasta un dato y encolar sin repetir (difícil). En C y C++ se califica también que libere lo que saca.',
  basic: basicFns('push', 'cima', 'estaVacia'),
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const pool = d === 1 ? W1 : d === 2 ? W2 : W3;
      const ex = writingExercise(base, r, r.pick(pool)(r), GIVEN);
      if (ex) return ex;
    }
  },
};

export const stacksGenerators: readonly Generator[] = [sqTrace, sqLine, sqWrite];
// (exportado para pruebas)
export const _test = { simulate, randomOps, programOf, blanksOf, outcome, bodies };
