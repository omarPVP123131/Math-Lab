// Programación 3, Unidad 4 (0.77.0): colecciones, primera parte: listas. Una lista guarda valores en orden y crece o se
// encoge mientras el programa corre: vector<int> en C++, ArrayList<Integer> en Java, una lista de Python y Vec<i32> en
// Rust. Son clases genéricas de la biblioteca: el tipo de sus elementos va entre < > (en Java, una clase: Integer).
//
// - li-trace: qué imprime un programa que usa listas: agregar al final y leer posiciones (básico); insertar, quitar y
//   cambiar en una posición (normal); recorrer con un for de cada elemento y llenar otra lista (intermedio); quitar
//   dentro de un ciclo, sin saltarse elementos (difícil).
// - li-final: cómo queda la lista después de varias operaciones con posiciones (las de después se recorren al insertar
//   o quitar): con posiciones fijas (básico y normal), con posiciones calculadas con el tamaño (intermedio) y también
//   con valores tomados de la lista (difícil).
// - li-errors: qué error tiene un programa que recorre una lista con índices: llega a una posición que no existe (se
//   detiene), nunca procesa la posición 0, se salta elementos al quitar, o ninguno.
//
// C no tiene listas en su biblioteca: su pestaña lo explica (y muestra el programa en C++).
import type { ChoiceOption, Exercise, Generator, Step, TableSpec } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import {
  bin, decl, InvalidProgram, ladd, ldel, lfor, lget, list, listingOf, lput, lsize, print, run, set, step, Uncaught,
  type Expr, type FrameView, type Program, type Stmt,
} from '../programming/lang';
import { c, execStep, outputExercise, type Base } from '../programming/shared';
import { iff, k } from '../programming/structs/lib';
import { dropC } from '../prog2/classes';

export const NO_C_LIST = 'C no tiene listas que crezcan solas: se usa un arreglo con malloc y realloc (como en Programación 2) o una lista enlazada, y uno mismo lleva la cuenta del tamaño. Este ejercicio usa C++, Java, Python y Rust.';

const v = (name: string): Expr => ({ k: 'var', name });
const whileS = (cond: Expr, body: Stmt[]): Stmt => ({ k: 'while', c: cond, body });
const forS = (init: Stmt, cond: Expr, upd: Stmt, body: Stmt[]): Stmt => ({ k: 'for', init, c: cond, upd, body });
const BRK: Stmt = { k: 'break' };
const sizeMinus = (name: string, n: number): Expr => (n === 0 ? lsize(name) : bin('-', lsize(name), k(n)));

const IDEA = `Una lista guarda valores en orden y crece o se encoge mientras el programa corre: ${c('vector<int>')} en C++, ${c('ArrayList<Integer>')} en Java, una lista de Python (${c('[3, 8]')}) y ${c('Vec<i32>')} en Rust. Son clases genéricas: el tipo de los elementos va entre ${c('< >')} (en Java tiene que ser una clase, ${c('Integer')}, no ${c('int')}). Las posiciones empiezan en 0: la última es el tamaño menos 1.`;
const OPS = `Agregar al final: ${c('push_back')}, ${c('add')}, ${c('append')}, ${c('push')}. Insertar en la posición ${c('i')}: ${c('insert')} (en Java, ${c('add(i, x)')}); el que estaba ahí y los de después se recorren un lugar a la derecha. Quitar el de la posición ${c('i')}: ${c('erase')}, ${c('remove(i)')}, ${c('del v[i]')}; los de después se recorren un lugar a la izquierda. Cambiar el de la posición ${c('i')}: ${c('v.at(i) = x')}, ${c('v.set(i, x)')}, ${c('v[i] = x')}.`;
const RANGE_TEXT = `Una posición que no existe detiene el programa: en C++, ${c('v.at(i)')} lanza ${c('out_of_range')} (con ${c('v[i]')} no se revisa y el resultado no está definido); en Java, ${c('IndexOutOfBoundsException')}; en Python, ${c('IndexError')}, y en Rust, un pánico («index out of bounds»).`;

// ── Valores ────────────────────────────────────────────────────────────────────────────────────────

/** n valores distintos entre lo y hi. */
const distinct = (r: Rng, n: number, lo = 1, hi = 30) => r.sample(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), n);
const listText = (xs: readonly (number | string)[]) => c(`[${xs.join(', ')}]`);
const outOf = (p: Program): string | null => { try { return run(p).out.replace(/\n+$/, ''); } catch { return null; } };

/**
 * Las listas después de cada instrucción que las cambia, con lo que hizo. null si alguna lista tiene valores repetidos o
 * una instrucción no cambia nada (no se podría decir en qué posición trabajó).
 */
function opsRows(p: Program, max = 24): { rows: string[][]; more: boolean } | null {
  const rows: string[][] = [];
  const last = new Map<string, string[]>();
  let ok = true, count = 0;
  const cells = (st: FrameView[], name: string) => st[0].vars.find(x => x.name === name)?.cells ?? [];
  try {
    run(p, {
      onStep: (e, stack) => {
        if (e.k !== 'run' || !ok) return;
        const s = e.s;
        if (s.k !== 'list' && s.k !== 'ladd' && s.k !== 'ldel' && s.k !== 'lput') return;
        const after = cells(stack(), s.name);
        if (new Set(after).size !== after.length) { ok = false; return; }
        const before = last.get(s.name) ?? [];
        last.set(s.name, after);
        if (s.k === 'list') return;
        const diff = (() => { let i = 0; while (i < before.length && i < after.length && before[i] === after[i]) i++; return i; })();
        let what: string;
        if (s.k === 'ladd') what = !s.i ? `agrega ${c(after[after.length - 1])} al final` : `inserta ${c(after[diff])} en la posición ${diff}`;
        else if (s.k === 'ldel') what = `quita el ${c(before[diff])} (posición ${diff})`;
        else {
          if (diff >= after.length) { ok = false; return; }
          what = `cambia el de la posición ${diff} (${c(before[diff])}) por ${c(after[diff])}`;
        }
        if (++count <= max) rows.push([c(s.name), what, listText(after)]);
      },
    });
  } catch (e) { if (!(e instanceof Uncaught)) return null; }
  return ok ? { rows, more: count > max } : null;
}
const opsTable = (o: { rows: string[][] }): TableSpec => ({ head: ['Lista', 'Qué hace', 'Queda'], rows: o.rows });

/** Programa con listas: C repite el de C++ (y lo explica). */
const codeOf = (p: Program) => dropC(listingOf(p), NO_C_LIST);

// ── Trampas (programas con el error de quien no conoce la regla) ───────────────────────────────────

/** Recorre el programa y cambia cada instrucción con f (que regresa la misma, otra, o varias). */
function mapStmts(body: Stmt[], f: (s: Stmt) => Stmt[]): Stmt[] {
  return body.flatMap(s0 => {
    const s = { ...s0 } as Stmt;
    if (s.k === 'if') { s.then = mapStmts(s.then, f); if (s.els) s.els = mapStmts(s.els, f); }
    if (s.k === 'while' || s.k === 'for' || s.k === 'lfor' || s.k === 'do') s.body = mapStmts(s.body, f);
    return f(s);
  });
}
const mapProg = (p: Program, f: (s: Stmt) => Stmt[]): Program => ({ ...p, main: mapStmts(p.main, f) });
/** Cambia cada expresión del programa con g. */
function mapExprs(x: unknown, g: (e: Expr) => Expr | null): unknown {
  if (!x || typeof x !== 'object') return x;
  if (Array.isArray(x)) return x.map(y => mapExprs(y, g));
  // (solo los nodos del programa: un número racional se queda como está)
  if (Object.getPrototypeOf(x) !== Object.prototype) return x;
  const o = x as Record<string, unknown>;
  const y = Object.fromEntries(Object.entries(o).map(([key, w]) => [key, mapExprs(w, g)]));
  if (o.k === 'lget') return g(y as Expr) ?? y;
  return y;
}
/** Agregar pone el valor al principio. */
const frontAdd = (p: Program) => mapProg(p, s => (s.k === 'ladd' && !s.i ? [ladd(s.name, s.e, k(0))] : [s]));
/** Insertar en i lo pone después del que está en i (en i + 1). */
const afterAdd = (p: Program) => mapProg(p, s => (s.k === 'ladd' && s.i ? [ladd(s.name, s.e, bin('+', s.i, k(1)))] : [s]));
/** Las posiciones contadas desde 1: v[i] sería el elemento i - 1. */
const fromOne = (p: Program) => ({ ...p, main: mapExprs(p.main, e => (e.k === 'lget' ? lget(e.name, bin('-', e.i, k(1))) : null)) as Stmt[] });
/** Quitar el valor i (el primero que vale i) en vez de la posición i; si no está, la trampa no sirve (se detiene). */
function byValue(p: Program): Program {
  let n = 0;
  return mapProg(p, s => {
    if (s.k !== 'ldel') return [s];
    const q = `q${++n}`, f = `f${n}`;
    return [decl('int', [f, k(0)]), forS(decl('int', [q, k(0)]), bin('<', v(q), lsize(s.name)), step(q), [iff(bin('==', lget(s.name, v(q)), s.i), [ldel(s.name, v(q)), set(f, k(1)), BRK])]),
      iff(bin('==', v(f), k(0)), [print(true, lget(s.name, k(99)))])];
  });
}

// ── li-trace ───────────────────────────────────────────────────────────────────────────────────────

interface TScene { p: Program; text: string[]; traps: { prog: Program; message: string }[] }

function trace0(r: Rng): TScene {
  const xs = distinct(r, 3), [a, b] = distinct(r, 2, 31, 60);
  const i = r.int(0, 2);
  const main: Stmt[] = [
    list('v', xs), ladd('v', k(a)), print(true, 'tam = ', lsize('v')), print(true, `v[${i}] = `, lget('v', k(i))),
    ladd('v', k(b)), print(true, 'ultimo = ', lget('v', sizeMinus('v', 1))), print(true, 'tam = ', lsize('v')),
  ];
  const p = { funcs: [], main };
  return {
    p, text: [`El tamaño crece con cada valor agregado, y el último está en la posición ${c('tam - 1')}.`],
    traps: [
      { prog: frontAdd(p), message: `Esa sería la salida si agregar pusiera el valor al principio: ${c('push_back')}, ${c('add')}, ${c('append')} y ${c('push')} lo ponen al final.` },
      { prog: fromOne(p), message: 'Esa sería la salida contando las posiciones desde 1: en una lista, como en un arreglo, la primera es la posición 0.' },
    ],
  };
}
/** Insertar, quitar y cambiar en una posición, con dos impresiones intermedias y la lista completa al final. */
function trace1(r: Rng): TScene {
  // (algunos valores pequeños: quitar la posición i se puede confundir con quitar el valor i)
  const small = distinct(r, 2, 0, 4);
  const xs = r.shuffle([...small, ...distinct(r, 3, 5, 30)]);
  const ops = r.shuffle(['ins', 'del', 'set'] as const);
  const main: Stmt[] = [list('v', xs)];
  let n = xs.length;
  const fresh = distinct(r, 3, 31, 60);
  ops.forEach((op, j) => {
    if (op === 'ins') { main.push(ladd('v', k(fresh[j]), k(r.int(1, n - 1)))); n++; }
    if (op === 'del') { const pos = r.pick(small.filter(x => x < n).length ? small.filter(x => x < n) : [1]); main.push(ldel('v', k(pos))); n--; }
    if (op === 'set') { const pos = r.int(0, n - 1); main.push(lput('v', k(pos), bin('+', lget('v', k(pos)), k(r.int(2, 9) * 10)))); }
    if (j === 1) main.push(print(true, `v[1] = `, lget('v', k(1))));
  });
  main.push(print(true, 'tam = ', lsize('v')), lfor('x', 'v', [print(false, v('x'), ' ')]), print(true, ''));
  const p = { funcs: [], main };
  return {
    p, text: [`Después de insertar o quitar, cada posición se refiere a la lista como quedó: los de después ya se recorrieron.`],
    traps: [
      { prog: afterAdd(p), message: `Esa sería la salida si insertar en la posición ${c('i')} pusiera el valor después del que está en ${c('i')}: lo pone en la posición ${c('i')}, y el que estaba ahí se recorre a la derecha.` },
      { prog: byValue(p), message: `Esa sería la salida si se quitara el valor y no la posición: ${c('erase(v.begin() + i)')}, ${c('remove(i)')} (con un ${c('int')}), ${c('del v[i]')} y ${c('remove(i)')} quitan el elemento de la posición ${c('i')}. (Para quitar un valor: ${c('remove(Integer.valueOf(x))')} en Java, ${c('v.remove(x)')} en Python.)` },
    ],
  };
}
/** Recorrer con un for de cada elemento: una suma y otra lista con los que cumplen una condición. */
function trace2(r: Rng): TScene {
  const xs = distinct(r, r.int(5, 6), 1, 40);
  const t = r.int(12, 28);
  const cond = r.pick([bin('==', bin('%', v('x'), k(2)), k(0)), bin('>', v('x'), k(t)), bin('==', bin('%', v('x'), k(3)), k(0))]);
  const rev = r.bool();
  const main: Stmt[] = [
    list('v', xs), list('w'), decl('int', ['s', k(0)]),
    lfor('x', 'v', [iff(cond, [ladd('w', v('x'))], [set('s', v('x'), '+=')])]),
    print(true, 's = ', v('s')), print(true, 'w tiene ', lsize('w'), ' elementos'),
    rev ? forS(decl('int', ['i', sizeMinus('w', 1)]), bin('>=', v('i'), k(0)), step('i', '--'), [print(false, lget('w', v('i')), ' ')])
      : forS(decl('int', ['i', k(0)]), bin('<', v('i'), lsize('w')), step('i'), [print(false, lget('w', v('i')), ' ')]),
    print(true, ''),
  ];
  const p = { funcs: [], main };
  const fwd: Program = { ...p, main: p.main.map(s => (s.k === 'for' ? forS(decl('int', ['i', k(0)]), bin('<', v('i'), lsize('w')), step('i'), [print(false, lget('w', v('i')), ' ')]) : s)) };
  return {
    p, text: [`El ${c('for')} de cada elemento (${c('for (int x : v)')}, ${c('for x in v')}, ${c('for &x in &v')}) toma los valores de la lista en orden, sin índices.`],
    traps: rev ? [{ prog: fwd, message: 'Esa sería la salida recorriendo la lista del primero al último: el último ciclo empieza en el tamaño menos 1 y baja hasta 0.' }]
      : [{ prog: frontAdd(p), message: `Esa sería la salida si agregar pusiera el valor al principio: ${c('push_back')}, ${c('add')}, ${c('append')} y ${c('push')} lo ponen al final, así que ${c('w')} queda en el mismo orden que ${c('v')}.` }],
  };
}
/** Condición para quitar un elemento en el nivel difícil (y en li-errors). */
function delCond(r: Rng): { e: (x: Expr) => Expr; text: string; test: (x: number) => boolean } {
  const t = r.int(10, 25);
  return r.pick([
    { e: (x: Expr) => bin('==', bin('%', x, k(2)), k(0)), text: 'los números pares', test: (x: number) => x % 2 === 0 },
    { e: (x: Expr) => bin('>', x, k(t)), text: `los mayores que ${t}`, test: (x: number) => x > t },
    { e: (x: Expr) => bin('<', x, k(t)), text: `los menores que ${t}`, test: (x: number) => x < t },
  ]);
}
/** Datos con al menos dos seguidos que se quitan (el error de saltarse uno se nota) y alguno que se queda. */
function delData(r: Rng, test: (x: number) => boolean, n: number): number[] | null {
  for (let tries = 0; tries < 40; tries++) {
    const xs = distinct(r, n, 1, 40);
    const pair = xs.some((x, i) => i > 0 && test(x) && test(xs[i - 1]));
    const keep = xs.filter(x => !test(x)).length;
    if (pair && keep >= 2 && keep < n - 1) return xs;
  }
  return null;
}
/** Quitar dentro de un while: si se quita, i no avanza (el siguiente ya se recorrió a la posición i). */
const delLoop = (cond: (x: Expr) => Expr): Stmt[] => [decl('int', ['i', k(0)]), whileS(bin('<', v('i'), lsize('v')), [iff(cond(lget('v', v('i'))), [ldel('v', v('i'))], [step('i')])])];
/** El error: i avanza siempre (un for). */
const delSkip = (cond: (x: Expr) => Expr): Stmt[] => [forS(decl('int', ['i', k(0)]), bin('<', v('i'), lsize('v')), step('i'), [iff(cond(lget('v', v('i'))), [ldel('v', v('i'))])])];

function trace3(r: Rng): TScene | null {
  const dc = delCond(r);
  const xs = delData(r, dc.test, r.int(6, 7));
  if (!xs) return null;
  const head: Stmt[] = [list('v', xs), decl('int', ['n', lsize('v')])];
  const tail: Stmt[] = [print(true, 'se quitaron ', bin('-', v('n'), lsize('v'))), lfor('x', 'v', [print(false, v('x'), ' ')]), print(true, '')];
  const p = { funcs: [], main: [...head, ...delLoop(dc.e), ...tail] };
  return {
    p, text: [`Al quitar el de la posición ${c('i')}, el siguiente se recorre a la posición ${c('i')}: por eso ${c('i')} solo avanza cuando no se quita nada.`],
    traps: [{ prog: { funcs: [], main: [...head, ...delSkip(dc.e), ...tail] }, message: `Esa sería la salida si ${c('i')} avanzara también después de quitar: el elemento que se recorre a la posición ${c('i')} ya no se revisaría.` }],
  };
}

function traceEx(r: Rng, d: number, base: Base): Exercise | null {
  const s = [trace0, trace1, trace2, trace3][d](r);
  if (!s) return null;
  const out = outOf(s.p);
  if (out === null) return null;
  const rows = opsRows(s.p);
  if (!rows) return null;
  const traps = s.traps.flatMap(t => { const e = outOf(t.prog); return e === null || e === out ? [] : [{ expected: e, message: t.message }]; });
  const ex = outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: s.p,
    hints: ['Las posiciones empiezan en 0. Después de insertar o quitar, ¿qué hay en cada posición?', 'Escribe cómo queda la lista después de cada instrucción que la cambia.'],
    steps: () => [
      { text: [IDEA, OPS].join(' ') },
      { text: [`Cómo queda cada lista después de cada instrucción que la cambia${rows.more ? ' (las primeras)' : ''}:`, ...s.text].join(' '), table: opsTable(rows) },
    ],
    traps,
  });
  dropC(ex.code!, NO_C_LIST);
  ex.steps = [...ex.steps.filter(x => !x.exec), ...execStep(ex.code!)];
  return ex;
}

export const liTrace: Generator = {
  id: 'li-trace',
  topic: 'lists',
  title: 'Rastreo con listas',
  description: 'Salida de programas que usan listas (vector, ArrayList, list, Vec): agregar al final y leer posiciones (básico); insertar, quitar y cambiar en una posición (normal); recorrer con un for de cada elemento y llenar otra lista (intermedio), y quitar elementos dentro de un ciclo sin saltarse ninguno (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = traceEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = traceEx(r, 0, base); if (ex) return ex; }
  },
};

// ── li-final ───────────────────────────────────────────────────────────────────────────────────────

/** Una posición: fija o contada desde el final (tamaño - n). */
type Pos = number | { end: number };
/** Un valor: un número o la suma de dos elementos de la lista (o el doble de uno). */
type Val = number | { at: Pos; plus?: Pos; twice?: boolean };
type Op = { op: 'add'; x: Val } | { op: 'ins'; i: Pos; x: Val } | { op: 'del'; i: Pos } | { op: 'set'; i: Pos; x: Val };

const posExpr = (p: Pos): Expr => (typeof p === 'number' ? k(p) : sizeMinus('v', p.end));
const valExpr = (x: Val): Expr => (typeof x === 'number' ? k(x) : x.twice ? bin('*', lget('v', posExpr(x.at)), k(2)) : bin('+', lget('v', posExpr(x.at)), lget('v', posExpr(x.plus!))));
const opStmt = (o: Op): Stmt => (o.op === 'add' ? ladd('v', valExpr(o.x)) : o.op === 'ins' ? ladd('v', valExpr(o.x), posExpr(o.i)) : o.op === 'del' ? ldel('v', posExpr(o.i)) : lput('v', posExpr(o.i), valExpr(o.x)));

/** Los modelos de quien se equivoca. */
type Model = 'ok' | 'noShift' | 'byValue' | 'after' | 'front' | 'setIns' | 'skipLast';
/**
 * Lo que cree cada modelo que queda (null si el modelo no da una lista: una posición que no existe).
 * noShift: las posiciones fijas se refieren siempre a la lista del principio (los demás no se recorren).
 */
function simulate(xs0: number[], ops: Op[], m: Model): number[] | null {
  type El = { x: number; o: number | null };
  const xs: El[] = xs0.map((x, o) => ({ x, o }));
  const at = (p: Pos): number | null => {
    if (typeof p !== 'number') return xs.length - p.end;
    if (m !== 'noShift') return p;
    const j = xs.findIndex(e => e.o === p);
    return j < 0 ? null : j;
  };
  const get = (p: Pos) => { const j = at(p); return j === null || j < 0 || j >= xs.length ? null : xs[j].x; };
  const val = (x: Val): number | null => {
    if (typeof x === 'number') return x;
    const a = get(x.at);
    if (a === null) return null;
    if (x.twice) return 2 * a;
    const b = get(x.plus!);
    return b === null ? null : a + b;
  };
  const list = m === 'skipLast' ? ops.slice(0, -1) : ops;
  for (const o of list) {
    if (o.op === 'add') { const x = val(o.x); if (x === null) return null; if (m === 'front') xs.unshift({ x, o: null }); else xs.push({ x, o: null }); continue; }
    const x = o.op === 'del' ? 0 : val(o.x);
    if (x === null) return null;
    let j = at(o.i);
    if (o.op === 'ins') {
      if (j === null) j = xs.length;
      if (m === 'after') j++;
      if (j < 0 || j > xs.length) return null;
      xs.splice(j, 0, { x, o: null });
    } else if (o.op === 'del') {
      if (m === 'byValue') { const pv = typeof o.i === 'number' ? o.i : null; const q = pv === null ? -1 : xs.findIndex(e => e.x === pv); if (q < 0) return null; xs.splice(q, 1); continue; }
      if (j === null || j < 0 || j >= xs.length) return null;
      xs.splice(j, 1);
    } else {
      if (j === null || j < 0 || j > xs.length || (j === xs.length && m !== 'setIns')) return null;
      if (m === 'setIns') xs.splice(j, 0, { x, o: null }); else xs[j] = { x, o: xs[j].o };
    }
  }
  return xs.map(e => e.x);
}
const MODEL_WHY: Record<Exclude<Model, 'ok'>, string> = {
  noShift: 'como si las posiciones fueran siempre las de la lista del principio: después de insertar o quitar, los de después se recorren',
  byValue: `como si quitar en ${c('i')} quitara el valor ${c('i')}: quita el elemento de la posición ${c('i')}`,
  after: `como si insertar en ${c('i')} pusiera el valor después del que está en ${c('i')}: queda en la posición ${c('i')}`,
  front: 'como si agregar pusiera el valor al principio: lo pone al final',
  setIns: `como si cambiar el de la posición ${c('i')} insertara otro: lo reemplaza, y el tamaño no cambia`,
  skipLast: 'sin la última instrucción',
};

function finalOps(r: Rng, d: number, n0: number): Op[] {
  const out: Op[] = [];
  let n = n0;
  const fresh = distinct(r, 6, 31, 60);
  const kinds: Op['op'][] = d === 0 ? r.shuffle(['add', r.pick(['set', 'del'] as const)]) : d === 1 ? r.shuffle(['ins', 'del', r.pick(['set', 'add'] as const)]) : r.shuffle(['ins', 'del', 'set', 'add', ...(d === 3 ? [r.pick(['ins', 'del'] as const)] : [])]);
  const pos = (max: number, end = false): Pos => (d >= 2 && r.bool(0.45) ? { end: r.int(end ? 0 : 1, Math.min(2, max)) } : r.int(0, max - 1));
  kinds.forEach((op, j) => {
    const x: Val = d === 3 && r.bool(0.5) && n >= 2 ? (r.bool() ? { at: r.int(0, n - 1), twice: true } : { at: r.int(0, n - 1), plus: { end: 1 } }) : fresh[j];
    if (op === 'add') { out.push({ op, x }); n++; }
    if (op === 'ins') { const i = pos(n, true); out.push({ op, i: typeof i === 'number' ? Math.max(1, i) : i, x }); n++; }
    if (op === 'del') { out.push({ op, i: pos(n) }); n--; }
    // (cambiar en v.size() - k no compila en Rust: v[v.len() - 1] = x pide v prestado dos veces)
    if (op === 'set') out.push({ op, i: r.int(0, n - 1), x });
  });
  return out;
}

function finalEx(r: Rng, d: number, base: Base): Exercise | null {
  // (valores pequeños mezclados con los demás: quitar la posición i se puede confundir con quitar el valor i)
  const n0 = d === 0 ? 3 : r.int(4, 5);
  const xs = r.shuffle([...distinct(r, 2, 0, 4), ...distinct(r, n0 - 2, 5, 30)]);
  const ops = finalOps(r, d, n0);
  const p: Program = { funcs: [], main: [list('v', xs), ...ops.map(opStmt)] };
  // El intérprete y la simulación deben coincidir, sin valores repetidos.
  let real: number[];
  try {
    let got: string[] = [];
    run(p, { onStep: (e, stack) => { if (e.k === 'run') got = stack()[0].vars.find(x => x.name === 'v')?.cells ?? got; } });
    real = got.map(Number);
  } catch (e) { if (e instanceof InvalidProgram || e instanceof Uncaught) return null; throw e; }
  const sim = simulate(xs, ops, 'ok');
  if (!sim || sim.join() !== real.join()) return null;
  const rows = opsRows(p);
  if (!rows || !real.length) return null;
  const wrong: { m: Model; xs: number[] }[] = [];
  const seen = new Set([real.join()]);
  for (const m of r.shuffle(['noShift', 'byValue', 'after', 'front', 'setIns'] as Model[]).concat(['skipLast'])) {
    const w = simulate(xs, ops, m);
    if (!w || !w.length || seen.has(w.join())) continue;
    seen.add(w.join()); wrong.push({ m, xs: w });
  }
  if (wrong.length < 3) return null;
  const picks = wrong.slice(0, 3);
  const all = r.shuffle([{ m: 'ok' as Model, xs: real }, ...picks]);
  const options: ChoiceOption[] = all.map((o, i) => ({ id: 'abcd'[i], label: listText(o.xs) }));
  const correct = options[all.findIndex(o => o.m === 'ok')].id;
  const code = codeOf(p);
  const whyWrong = picks.map(o => `${listText(o.xs)} sería ${MODEL_WHY[o.m as Exclude<Model, 'ok'>]}`);
  const steps: Step[] = [
    { text: [IDEA, OPS].join(' ') },
    { text: `La lista empieza como ${listText(xs)}. Después de cada instrucción (cada posición se refiere a la lista como va en ese momento${d >= 2 ? `; ${c('v.size() - 1')} es la última` : ''}):`, table: opsTable(rows) },
    { text: `Queda ${listText(real)}. ${whyWrong.join('; ')}.`.replace(/^./, x => x.toUpperCase()) },
    ...execStep(code),
  ];
  return {
    ...base,
    prompt: `¿Cómo queda la lista ${c('v')} al final del programa?`,
    code,
    answer: { kind: 'choice', options, correct },
    answerTex: `\\texttt{[${real.join(', ')}]}`,
    hints: ['Escribe la lista después de cada instrucción: al insertar o quitar, los de después se recorren.', `¿Quitar en la posición ${c('i')} es lo mismo que quitar el valor ${c('i')}?`],
    steps,
  };
}

export const liFinal: Generator = {
  id: 'li-final',
  topic: 'lists',
  title: '¿Cómo queda la lista?',
  description: 'Elegir cómo queda una lista después de agregar, insertar, quitar y cambiar elementos por su posición (al insertar o quitar, los de después se recorren): dos operaciones con posiciones fijas (básico), tres (normal), posiciones calculadas con el tamaño (intermedio) y también valores tomados de la lista (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = finalEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = finalEx(r, 0, base); if (ex) return ex; }
  },
};

// ── li-errors ──────────────────────────────────────────────────────────────────────────────────────

type Goal = 'print' | 'sum' | 'rev' | 'del';
type Bug = 'range' | 'start' | 'skip' | 'none';
const BUG_ORDER: Bug[] = ['range', 'start', 'skip', 'none'];
const BUG_LABEL: Record<Bug, string> = {
  range: 'El ciclo llega a una posición que no existe (la del tamaño de la lista): el programa se detiene con un error',
  start: 'El ciclo nunca procesa el elemento de la posición 0',
  skip: `Después de quitar un elemento, ${c('i')} avanza y se salta el que se recorrió a esa posición`,
  none: 'Ninguno: hace lo que debe',
};

/** El programa con ese error (o sin ninguno) para esa tarea. */
function goalProg(goal: Goal, bug: Bug, xs: number[], dc: ReturnType<typeof delCond>): Program {
  const each = (body: Stmt[]): Stmt => {
    if (goal === 'rev') return forS(decl('int', ['i', bug === 'range' ? lsize('v') : sizeMinus('v', 1)]), bin(bug === 'start' ? '>' : '>=', v('i'), k(0)), step('i', '--'), body);
    return forS(decl('int', ['i', k(bug === 'start' ? 1 : 0)]), bin(bug === 'range' ? '<=' : '<', v('i'), lsize('v')), step('i'), body);
  };
  const main: Stmt[] = [list('v', xs)];
  if (goal === 'print' || goal === 'rev') main.push(each([print(true, lget('v', v('i')))]));
  else if (goal === 'sum') main.push(decl('int', ['s', k(0)]), each([set('s', lget('v', v('i')), '+=')]), print(true, 'suma: ', v('s')));
  else {
    if (bug === 'skip') main.push(...delSkip(dc.e));
    else main.push(decl('int', ['i', k(bug === 'start' ? 1 : 0)]), whileS(bin(bug === 'range' ? '<=' : '<', v('i'), lsize('v')), [iff(dc.e(lget('v', v('i'))), [ldel('v', v('i'))], [step('i')])]));
    main.push(print(true, 'quedan ', lsize('v')), lfor('x', 'v', [print(true, v('x'))]));
  }
  return { funcs: [], main };
}
const GOAL_TEXT = (goal: Goal, dc: ReturnType<typeof delCond>) => ({
  print: `imprimir los elementos de ${c('v')}, uno en cada renglón`,
  sum: `sumar los elementos de ${c('v')} e imprimir la suma`,
  rev: `imprimir los elementos de ${c('v')} del último al primero, uno en cada renglón`,
  del: `quitar de ${c('v')} ${dc.text} e imprimir cuántos quedan y cuáles son`,
}[goal]);

function errorsEx(r: Rng, d: number, base: Base): Exercise | null {
  // Primero el error (cada uno igual de probable), luego una tarea en la que puede estar.
  // (con next(): en el nivel básico, pick se inclina hacia las primeras)
  const bugs: Bug[] = d >= 2 ? BUG_ORDER : ['range', 'start', 'none'];
  const bug = bugs[Math.floor(r.next() * bugs.length)];
  const goal: Goal = bug === 'skip' ? 'del' : d === 0 ? r.pick(['print', 'sum']) : d === 1 ? r.pick(['print', 'sum', 'rev']) : d === 2 ? r.pick(['del', 'rev', 'sum']) : r.pick(['del', 'rev']);
  const dc = delCond(r);
  let xs: number[] | null = null;
  for (let tries = 0; tries < 40 && !xs; tries++) {
    xs = goal === 'del' ? delData(r, dc.test, r.int(5, 6)) : distinct(r, r.int(4, 5), 1, 40);
    // (el de la posición 0 se quita: el error de empezar en 1 cambia la salida)
    if (xs && goal === 'del' && !dc.test(xs[0])) xs = null;
  }
  if (!xs) return null;
  const p = goalProg(goal, bug, xs, dc), good = goalProg(goal, 'none', xs, dc);
  const want = outOf(good);
  if (want === null) return null;
  let got: string | null = null, stops = false;
  try { got = run(p).out.replace(/\n+$/, ''); } catch (e) { if (e instanceof Uncaught) { stops = true; got = e.out.replace(/\n+$/, ''); } else return null; }
  if ((bug === 'range') !== stops || (bug !== 'none' && !stops && got === want)) return null;
  const options: ChoiceOption[] = BUG_ORDER.map((b, i) => ({ id: 'abcd'[i], label: BUG_LABEL[b] }));
  const code = codeOf(p);
  const shown = (o: string) => (o ? c(o.split('\n').join(' / ')) : 'nada');
  const explain: Record<Bug, string> = {
    range: goal === 'rev'
      ? `El ciclo empieza en ${c('i = v.size()')}, y la última posición es ${c('v.size() - 1')}: la primera lectura, ${c('v[v.size()]')}, no existe. ${RANGE_TEXT} Debe empezar en ${c('v.size() - 1')}.`
      : `Con ${c('i <= v.size()')}, la última vuelta usa ${c('v[v.size()]')}, que no existe (la última posición es ${c('v.size() - 1')}). ${RANGE_TEXT} ${got ? `Antes de detenerse imprime ${shown(got)}.` : 'Se detiene antes de imprimir.'} La condición debe ser ${c('i < v.size()')}.`,
    start: goal === 'rev'
      ? `Con ${c('i > 0')}, el ciclo termina antes de ${c('i = 0')}: el primer elemento (${c(String(xs[0]))}) nunca se procesa, e imprime ${shown(got!)} en vez de ${shown(want)}. La condición debe ser ${c('i >= 0')}.`
      : `${c('i')} empieza en 1: el elemento de la posición 0 (${c(String(xs[0]))}) nunca se procesa, e imprime ${shown(got!)} en vez de ${shown(want)}. Debe empezar en 0.`,
    skip: `Al quitar el de la posición ${c('i')}, el siguiente se recorre a la posición ${c('i')}, pero el ${c('for')} hace ${c('i++')} de todos modos: ese elemento ya no se revisa. Imprime ${shown(got!)} en vez de ${shown(want)}. Después de quitar, ${c('i')} no debe avanzar (con un ${c('while')} y ${c('i++')} solo en el ${c('else')}).`,
    none: goal === 'del'
      ? `No tiene errores: el ${c('while')} solo avanza ${c('i')} cuando no quita, así que revisa cada elemento, y nunca pasa de ${c('v.size() - 1')}. Imprime ${shown(want)}.`
      : `No tiene errores: ${goal === 'rev' ? `va de ${c('v.size() - 1')} a 0` : `va de 0 a ${c('v.size() - 1')}`}, todas las posiciones que existen. Imprime ${shown(want)}.`,
  };
  const steps: Step[] = [
    { text: `${IDEA} En un ciclo con índices, ${c('i')} va de 0 a ${c('v.size() - 1')} (del último al primero: de ${c('v.size() - 1')} a 0).${goal === 'del' ? ` ${OPS}` : ''}` },
    { text: explain[bug] },
    ...(bug === 'none' ? [] : [{ text: 'El programa corregido:', code: codeOf(good) }]),
    ...execStep(code),
  ];
  return {
    ...base,
    prompt: `Este programa debería ${GOAL_TEXT(goal, dc)}. ¿Qué error tiene?`,
    code,
    answer: { kind: 'choice', options, correct: options[BUG_ORDER.indexOf(bug)].id },
    answerTex: `\\text{${{ range: 'Se sale de la lista', start: 'No procesa la posición 0', skip: 'Se salta elementos', none: 'Ninguno' }[bug]}}`,
    hints: [`¿Qué valores toma ${c('i')} en la primera y en la última vuelta? La última posición es ${c('v.size() - 1')}.`, goal === 'del' ? `Después de quitar el de la posición ${c('i')}, ¿qué elemento queda en la posición ${c('i')}?` : '¿Se procesa el primer elemento? ¿Y el último?'],
    steps,
  };
}

export const liErrors: Generator = {
  id: 'li-errors',
  topic: 'lists',
  title: 'Errores al recorrer una lista',
  description: 'Identificar el error de un programa que recorre una lista con índices: llega a la posición del tamaño, que no existe, y se detiene; nunca procesa la posición 0; o, al quitar elementos dentro del ciclo, se salta el que se recorre; o ver que no tiene: imprimir y sumar (básico), también del último al primero (normal) y quitar los que cumplen una condición (intermedio y difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = errorsEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = errorsEx(r, 0, base); if (ex) return ex; }
  },
};

export const listGenerators: readonly Generator[] = [liTrace, liFinal, liErrors];
/** Para las pruebas. */
export const _test = { simulate, opsRows, byValue, goalProg, delCond };
