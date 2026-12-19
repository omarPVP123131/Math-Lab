// Programación 2, Unidad 6 (0.69.0): encapsulamiento. Una clase con un atributo privado, que solo se lee con su
// getter y se cambia con su setter; el setter valida el valor (si no es válido, no cambia nada) y el constructor y
// los demás métodos usan el setter, así que el objeto nunca queda con un valor no válido.
//
// - en-trace: qué imprime un programa con setters que validan: un objeto (normal, con su equivalente en C) o dos, y
//   un constructor que recibe un valor no válido (intermedio); una referencia y métodos que usan el setter (difícil:
//   también ciclos y métodos que reciben otro objeto).
// - en-line: la instrucción que falta en un método (la asignación del setter, su condición, el constructor o un
//   método que debería usar el setter) para que el programa imprima una salida dada.
// - en-errors: qué error tiene un programa: usa el atributo privado fuera de la clase (no compila), el setter no
//   valida, el constructor guarda el valor sin validarlo, el setter no guarda nada (el parámetro se llama igual que
//   el atributo y falta this); o ninguno.
//
// Los ejercicios usan C++, Java, Python (self.__saldo, con una nota sobre lo que hace Python) y Rust (la estructura en
// un mod, con pub en lo que se usa desde fuera). La pestaña de C explica que C no tiene private (salvo el rastreo
// del nivel normal, que muestra el equivalente con una estructura y funciones).
import type { ChoiceOption, Exercise, Generator, Step } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import {
  bin, fld, fn, fset, listingOf, mcall, mexec, obj, onew, oself, optr, print, ret, run, salias, set, sref, v,
  type CallRow, type Expr, type ORef, type Program, type RunOptions, type Stmt, type StructDef,
} from '../programming/lang';
import { c, execStep, outputExercise, type Base } from '../programming/shared';
import { callsStep } from '../programming/routines/lib';
import { iff, k, loop } from '../programming/structs/lib';
import { dropC, lineCpp, objNames, objTable, outcome as objOutcome, recv, REFS } from './classes';
import { lineChoice, lineExerciseOf } from './line';
import { enWrite } from './cwrite';

// ── Las clases ─────────────────────────────────────────────────────────────────────────────────────

/**
 * Variante de la clase. Errores a propósito: `noValid`, el setter guarda sin revisar; `direct`, el constructor guarda
 * el valor inicial sin usar el setter; `shadow`, el setter asigna el parámetro a sí mismo (falta this); `clamp`, el
 * setter ajusta al límite en lugar de rechazar (solo para las opciones incorrectas). `line` reemplaza una instrucción.
 */
interface Opt { noValid?: boolean; direct?: boolean; shadow?: boolean; clamp?: boolean; line?: { at: LineAt; s: Stmt } }
type LineAt = 'assign' | 'cond' | 'ctor' | 'op';

interface Op { m: string; p: string; sign: '+' | '-' }
interface EKls {
  st: string;
  /** el atributo privado y el nombre del objeto dentro de los métodos */
  f: string; self: string;
  lo: number; hi?: number;
  /** valor que el constructor guarda antes de llamar al setter */
  start: number;
  /** los dos métodos que cambian el atributo con el setter: f = f + p o f = f - p */
  ops: [Op, Op];
  /** valores: uno válido o uno no válido para el setter; el argumento de un método */
  good: (r: Rng) => number; bad: (r: Rng) => number; step: (r: Rng) => number;
  /** método que recibe otro objeto */
  pair?: 'transfiere' | 'iguala';
  idea: string;
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const getN = (K: EKls) => `get${cap(K.f)}`;
const setN = (K: EKls) => `set${cap(K.f)}`;
const validText = (K: EKls) => (K.hi === undefined ? c(`${K.f} >= ${K.lo}`) : `entre ${K.lo} y ${K.hi}`);
const isValid = (K: EKls, x: number) => x >= K.lo && (K.hi === undefined || x <= K.hi);
/** La condición del setter sobre el parámetro x. */
const validCond = (K: EKls, x: Expr): Expr => (K.hi === undefined ? bin('>=', x, k(K.lo)) : bin('&&', bin('>=', x, k(K.lo)), bin('<=', x, k(K.hi))));

function def(K: EKls, o: Opt = {}): StructDef {
  const S = oself(K.self), f = K.f;
  const pick = (at: LineAt, s: Stmt) => (o.line?.at === at ? o.line.s : s);
  const assign = pick('assign', o.shadow ? set(f, v(f)) : fset(S, f, v(f)));
  const setBody: Stmt[] = o.noValid ? [assign]
    : o.clamp ? [iff(bin('<', v(f), k(K.lo)), [fset(S, f, k(K.lo))], K.hi === undefined ? [assign] : [iff(bin('>', v(f), k(K.hi)), [fset(S, f, k(K.hi))], [assign])])]
      : o.line?.at === 'cond' ? [{ ...(o.line.s as Extract<Stmt, { k: 'if' }>), then: [assign] }]
        : [iff(validCond(K, v(f)), [assign])];
  const ctor = fn(K.st, 'void', [['int', 'inicial']], o.direct ? [fset(S, f, v('inicial'))] : [fset(S, f, k(K.start)), pick('ctor', mexec(S, setN(K), v('inicial')))]);
  const ops = K.ops.map((op, i) => { const st = mexec(S, setN(K), bin(op.sign, fld(S, f), v(op.p))); return fn(op.m, 'void', [['int', op.p]], [i === 0 ? pick('op', st) : st]); });
  const methods = [fn(getN(K), 'int', [], [ret(fld(S, f))]), fn(setN(K), 'void', [['int', f]], setBody), ...ops];
  if (K.pair === 'transfiere') {
    const m = 'm';
    methods.push(fn('transfiere', 'void', [['S&', 'otra', K.st], ['int', m]], [iff(bin('&&', bin('>', v(m), k(0)), bin('<=', v(m), fld(S, f))), [mexec(S, setN(K), bin('-', fld(S, f), v(m))), mexec(optr('otra'), K.ops[0].m, v(m))])]));
  }
  if (K.pair === 'iguala') methods.push(fn('iguala', 'void', [['S&', 'otro', K.st]], [mexec(S, setN(K), mcall(optr('otro'), getN(K)))]));
  return { name: K.st, fields: [f], cls: true, self: K.self, priv: true, ctor, methods };
}

const CUENTA: EKls = {
  st: 'Cuenta', f: 'saldo', self: 'c', lo: 0, start: 0,
  ops: [{ m: 'deposita', p: 'm', sign: '+' }, { m: 'retira', p: 'm', sign: '-' }],
  good: r => r.int(1, 20) * 10, bad: r => -r.int(1, 5) * 10, step: r => r.int(2, 12) * 10,
  pair: 'transfiere',
  idea: `El saldo es privado: desde fuera solo se lee con ${c('getSaldo()')} y se cambia con ${c('setSaldo(x)')}, que lo guarda solo si ${c('x >= 0')} (si no, no cambia nada). ${c('deposita')} y ${c('retira')} calculan el nuevo saldo y también lo guardan con el setter, así que un retiro mayor que el saldo no se hace.`,
};
const TERMOSTATO: EKls = {
  st: 'Termostato', f: 'temp', self: 't', lo: 10, hi: 30, start: 20,
  ops: [{ m: 'sube', p: 'g', sign: '+' }, { m: 'baja', p: 'g', sign: '-' }],
  good: r => r.int(11, 29), bad: r => (r.bool() ? r.int(31, 40) : r.int(0, 9)), step: r => r.int(2, 9),
  pair: 'iguala',
  idea: `La temperatura es privada: ${c('setTemp(x)')} la guarda solo si está entre 10 y 30 (si no, se queda como estaba). El constructor empieza en 20 y llama al setter con el valor inicial; ${c('sube')} y ${c('baja')} también pasan por el setter.`,
};
const ALUMNO: EKls = {
  st: 'Alumno', f: 'calif', self: 'al', lo: 0, hi: 100, start: 0,
  ops: [{ m: 'suma', p: 'p', sign: '+' }, { m: 'resta', p: 'p', sign: '-' }],
  good: r => r.int(5, 19) * 5, bad: r => (r.bool() ? r.int(21, 25) * 5 : -r.int(1, 4) * 5), step: r => r.int(1, 6) * 5,
  idea: `La calificación es privada: ${c('setCalif(x)')} la guarda solo si está entre 0 y 100. El constructor empieza en 0 y usa el setter; ${c('suma')} y ${c('resta')} calculan la nueva calificación y la guardan con el setter, que rechaza la que se sale del rango.`,
};
const BOCINA: EKls = {
  st: 'Bocina', f: 'volumen', self: 'bo', lo: 0, hi: 10, start: 5,
  ops: [{ m: 'subir', p: 'n', sign: '+' }, { m: 'bajar', p: 'n', sign: '-' }],
  good: r => r.int(1, 9), bad: r => (r.bool() ? r.int(11, 15) : -r.int(1, 3)), step: r => r.int(1, 5),
  pair: 'iguala',
  idea: `El volumen es privado: ${c('setVolumen(x)')} lo guarda solo si está entre 0 y 10. El constructor empieza en 5 y usa el setter; ${c('subir')} y ${c('bajar')} también pasan por el setter, así que nunca se sale del rango.`,
};
const EKLASSES = [CUENTA, TERMOSTATO, ALUMNO, BOCINA];

const NO_C_EN = 'C no tiene clases ni private: los campos de una struct siempre se pueden usar desde fuera. Lo más que se hace es escribir funciones como getSaldo y setSaldo y usarlas por costumbre; este ejercicio usa C++, Java, Python y Rust.';
const PRIV_NOTE = (K: EKls) => `${c(`private int ${K.f};`)} en C++ y Java; en Python, ${c(`self.__${K.f}`)} (Python solo le cambia el nombre); en Rust, la estructura va en un ${c('mod')} y el campo no lleva ${c('pub')}.`;

// ── Programas ──────────────────────────────────────────────────────────────────────────────────────

interface Scene { K: EKls; main: Stmt[]; prog: (o?: Opt) => Program; alias?: { name: string; to: string } }

/** Valor para el setter o el constructor: no válido con probabilidad `pBad`. */
const val = (r: Rng, K: EKls, pBad: number) => (r.bool(pBad) ? K.bad(r) : K.good(r));
/** Una llamada que cambia el objeto: el setter o uno de los dos métodos. */
function call(r: Rng, K: EKls, o: ORef, pBad: number): Stmt {
  const w = r.int(0, 2);
  if (w === 0) return mexec(o, setN(K), k(val(r, K, pBad)));
  return mexec(o, K.ops[w - 1].m, k(K.step(r)));
}
const show = (K: EKls, n: string, o: ORef): Stmt => print(true, `${n}: ${K.f} = `, mcall(o, getN(K)));

/**
 * Un programa: `n` objetos (el constructor recibe un valor no válido con probabilidad `badCtor`), `ops` llamadas,
 * `alias` una referencia a uno, `pair` una llamada con otro objeto y `loops` un ciclo. Imprime al final (y a la
 * mitad, si `mid`) con el getter.
 */
function scene(r: Rng, K: EKls, o: { n: number; ops: number; badCtor: number; pBad: number; alias?: boolean; pair?: boolean; loops?: boolean; mid?: boolean }): Scene {
  const names = ['a', 'b'].slice(0, o.n);
  const main: Stmt[] = names.map(n => onew(K.st, n, k(val(r, K, o.badCtor))));
  let alias: Scene['alias'];
  const ops = (m: number, from: string[]) => { for (let i = 0; i < m; i++) main.push(call(r, K, recv(main, r.pick(from)), o.pBad)); };
  const before = o.alias ? r.int(1, Math.max(1, o.ops - 2)) : o.ops;
  ops(before, names);
  if (o.mid) main.push(...names.map(n => show(K, n, obj(n))));
  let use = names;
  if (o.alias) {
    const to = r.pick(names);
    alias = { name: 'r', to };
    main.push(salias(K.st, 'r', to));
    // Después de la referencia solo se usan ella y el otro objeto (así también se escribe en Rust).
    use = ['r', ...names.filter(n => n !== to)];
    ops(o.ops - before, use);
  }
  if (o.pair && K.pair && use.length > 1) {
    const [x, y] = r.shuffle([...use]);
    main.push(mexec(recv(main, x), K.pair, sref(recv(main, y)), ...(K.pair === 'transfiere' ? [k(K.step(r))] : [])));
  }
  if (o.loops) {
    const op = r.pick(K.ops);
    main.push(loop('i', k(1), '<=', k(r.int(2, 4)), [mexec(recv(main, r.pick(use)), op.m, bin('*', v('i'), k(K.lo === 0 && K.hi === undefined ? 10 : K.hi! >= 100 ? 5 : 1)))]));
  }
  const shown = [...objNames(main)].sort((x, y) => Number(y === alias?.name) - Number(x === alias?.name)).filter(n => !(alias && n === alias.to));
  main.push(...shown.map(n => show(K, n, recv(main, n))));
  if (alias) main.push(show(K, alias.to, obj(alias.to)));
  return { K, main, prog: (opt = {}) => ({ structs: [def(K, opt)], funcs: [], main }), ...(alias ? { alias } : {}) };
}

/** Cuántas veces un valor no válido llega al setter (para saber si el programa prueba la validación). */
function rejects(p: Program): number {
  const res = run(p);
  const K = EKLASSES.find(x => x.st === p.structs![0].name)!;
  const num = (a: CallRow['args'][number]) => (typeof a !== 'string' && a.t === 'int' ? Number(a.v.n) : NaN);
  return res.calls.filter(cr => cr.f === setN(K) && !isValid(K, num(cr.args[0]))).length;
}

/** Variantes con las confusiones típicas: el setter no valida, el constructor no valida, el setter ajusta al límite, la referencia como otro objeto. */
function misreadings(s: Scene): { prog: Program; opts?: RunOptions; message: string }[] {
  const { K } = s, sn = c(setN(K));
  const out: { prog: Program; opts?: RunOptions; message: string }[] = [
    { prog: s.prog({ noValid: true }), message: `Esa sería la salida si ${sn} guardara cualquier valor. Lo guarda solo si es válido (${validText(K)}); si no, el atributo se queda como estaba.` },
    { prog: s.prog({ direct: true }), message: `Esa sería la salida si el constructor guardara el valor inicial tal cual. Lo pasa por ${sn}: si no es válido, se queda el valor con que empieza (${K.start}).` },
    { prog: s.prog({ clamp: true }), message: `Esa sería la salida si ${sn} ajustara un valor no válido al límite más cercano. No lo ajusta: lo rechaza y el atributo no cambia.` },
  ];
  if (s.alias) out.push({ prog: s.prog(), opts: { copyStructs: true }, message: `Esa sería la salida si ${c(s.alias.name)} fuera otro objeto: se refiere al mismo que ${c(s.alias.to)}. ${REFS(K.st)}` });
  return out;
}

const callRows = (p: Program) => run(p).calls.slice(0, 40) as CallRow[];

// ── en-trace ───────────────────────────────────────────────────────────────────────────────────────

function traceScene(r: Rng, d: number): Scene {
  if (d === 0) return scene(r, r.pick(EKLASSES), { n: 1, ops: 3, badCtor: 0, pBad: 0.5 });
  if (d === 1) return scene(r, r.pick(EKLASSES), { n: r.int(1, 2), ops: 4, badCtor: 0.3, pBad: 0.4, mid: r.bool() });
  if (d === 2) return scene(r, r.pick(EKLASSES), { n: 2, ops: 4, badCtor: 0.5, pBad: 0.4, alias: true });
  const K = r.pick(EKLASSES.filter(x => x.pair));
  return scene(r, K, { n: 2, ops: 3, badCtor: 0.4, pBad: 0.3, alias: r.bool(), pair: true, loops: true });
}

function traceEx(r: Rng, d: number, base: Base): Exercise | null {
  const s = traceScene(r, d);
  const p = s.prog();
  let out: string;
  try { out = run(p).out.replace(/\n+$/, ''); } catch { return null; }
  if (!rejects(p)) return null;
  const traps = misreadings(s).flatMap(t => { try { return [{ expected: run(t.prog, t.opts ?? {}).out.replace(/\n+$/, ''), message: t.message }]; } catch { return []; } }).filter(t => t.expected !== out);
  if (!traps.length) return null;
  const ex = outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: p,
    hints: [`El setter solo guarda un valor válido (${validText(s.K)}); si no lo es, no cambia nada.`, 'El constructor y los métodos también usan el setter: revisa cada valor que le llega.'],
    steps: res => [
      { text: `${s.K.idea} ${s.alias ? `${c(s.alias.name)} no es otro objeto: se refiere a ${c(s.alias.to)}.` : ''}`.trim() },
      { text: `Así se declara privado: ${PRIV_NOTE(s.K)} Fuera de la clase, ${c(`a.${s.K.f}`)} no se puede usar.` },
      callsStep('Llamadas al constructor y a los métodos, con lo que regresa cada una:', res.calls.slice(0, 40) as CallRow[]),
      ...(s.main.some(x => x.k === 'for') ? [] : [{ text: 'Los objetos después de cada instrucción:', table: objTable(p) }]),
    ],
    traps,
  });
  if (d > 1) {
    // Sin versión en C: el rastreo se vuelve a hacer para que la pestaña de C no tenga líneas ni diagramas de C.
    dropC(ex.code!, NO_C_EN);
    ex.steps = [...ex.steps.filter(x => !x.exec), ...execStep(ex.code!)];
  }
  return ex;
}

export const enTrace: Generator = {
  id: 'en-trace',
  topic: 'encapsulation',
  title: 'Rastreo con getters y setters',
  description: 'Salida de programas con un atributo privado que solo cambia con un setter que valida (si el valor no es válido, no cambia nada): un objeto y llamadas al setter y a métodos que lo usan, con su equivalente en C (normal); además un constructor que recibe un valor no válido y dos objetos (intermedio); una referencia al mismo objeto (difícil: también ciclos y métodos que reciben otro objeto).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = traceEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = traceEx(r, 0, base); if (ex) return ex; }
  },
};

// ── en-line ────────────────────────────────────────────────────────────────────────────────────────

interface LineCase { at: LineAt; right: Stmt; wrong: Stmt[]; fname: string; why: string }

/** Dónde va el hueco, por nivel (se elige una vez y después se buscan programas en los que las opciones se distingan). */
const lineAts = (d: number): LineAt[] => (d === 0 ? ['assign', 'op'] : d === 1 ? ['assign', 'cond', 'op'] : ['cond', 'ctor', 'op']);

function lineCase(K: EKls, at: LineAt): LineCase {
  const S = oself(K.self), f = K.f, sn = setN(K), op = K.ops[0];
  const assign: LineCase = {
    at: 'assign', fname: sn, right: fset(S, f, v(f)),
    wrong: [set(f, v(f)), fset(S, f, v(f), '-='), fset(S, f, v(f), '+=')],
    why: `se guarda el parámetro en el atributo: ${c(`this->${f} = ${f};`)} (${c(`self.${f}`)} en Python y Rust). Sin ${c('this')}, ${c(`${f} = ${f};`)} asigna el parámetro a sí mismo y el atributo no cambia`,
  };
  const cond: LineCase = {
    at: 'cond', fname: sn, right: iff(validCond(K, v(f)), []),
    wrong: K.hi === undefined
      ? [iff(bin('>', v(f), k(K.lo)), []), iff(bin('<', v(f), k(K.lo)), []), iff(bin('>=', fld(S, f), k(K.lo)), [])]
      : [iff(bin('||', bin('>=', v(f), k(K.lo)), bin('<=', v(f), k(K.hi))), []), iff(bin('&&', bin('>', v(f), k(K.lo)), bin('<', v(f), k(K.hi))), []), iff(bin('&&', bin('>=', fld(S, f), k(K.lo)), bin('<=', fld(S, f), k(K.hi))), [])],
    why: `el setter revisa el valor nuevo (el parámetro ${c(f)}, no el atributo) y lo guarda solo si es válido: ${validText(K)}, con los límites incluidos`,
  };
  const ctor: LineCase = {
    at: 'ctor', fname: K.st, right: mexec(S, sn, v('inicial')),
    wrong: [fset(S, f, v('inicial')), mexec(S, sn, k(K.start)), mexec(S, sn, bin('+', fld(S, f), v('inicial')))],
    why: `el constructor también usa el setter (${c(`${sn}(inicial)`)}): así un valor inicial no válido se rechaza y se queda ${K.start}; guardarlo directo se saltaría la validación`,
  };
  const opc: LineCase = {
    at: 'op', fname: op.m, right: mexec(S, sn, bin('+', fld(S, f), v(op.p))),
    wrong: [fset(S, f, v(op.p), '+='), mexec(S, sn, v(op.p)), mexec(S, sn, bin('-', fld(S, f), v(op.p)))],
    why: `${c(op.m)} calcula el valor nuevo (${c(`${f} + ${op.p}`)}) y lo guarda con el setter, que lo rechaza si no es válido; ${c(`${f} += ${op.p}`)} se saltaría la validación`,
  };
  return { assign, cond, ctor, op: opc }[at];
}

function lineExercise(r: Rng, d: number, base: Base, at: LineAt): Exercise | null {
  const K = r.pick(EKLASSES);
  const lc = lineCase(K, at);
  const s = scene(r, K, d <= 1
    ? { n: 1, ops: d === 0 ? 3 : 4, badCtor: lc.at === 'ctor' ? 1 : 0.3, pBad: 0.5, mid: d === 1 }
    : { n: 2, ops: 4, badCtor: lc.at === 'ctor' ? 0.7 : 0.4, pBad: 0.4, mid: d === 3 && r.bool() });
  // Que el programa use el método del hueco.
  if (lc.at === 'op' && !s.main.some(x => x.k === 'mexec' && x.m === K.ops[0].m)) return null;
  const progs = [lc.right, ...r.shuffle(lc.wrong)].map(st => s.prog({ line: { at: lc.at, s: st } }));
  const e = lineChoice(r, progs, NO_C_EN);
  if (!e) return null;
  return lineExerciseOf(base, e, {
    fname: lc.fname, why: lc.why,
    intro: `${K.idea}`,
    hints: [`El atributo es privado y el setter lo guarda solo si es válido (${validText(K)}).`, 'Prueba cada opción con los valores no válidos del programa: ¿cuál los rechaza?'],
  });
}

export const enLine: Generator = {
  id: 'en-line',
  topic: 'encapsulation',
  title: 'Completar el setter',
  description: 'Elegir la instrucción que falta en una clase con un atributo privado para que el programa imprima una salida dada: la asignación del setter (con this) o un método que debe usar el setter (básico y normal); la condición que valida el valor y el constructor que usa el setter (intermedio y difícil). Las opciones incorrectas se saltan la validación, revisan el atributo en lugar del parámetro u olvidan this.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    let at = r.pick(lineAts(d));
    // Si con ese hueco no salen opciones que se distingan, se cambia el hueco.
    for (let i = 1; ; i++) { const ex = lineExercise(r, d, base, at); if (ex) return ex; if (i % 150 === 0) at = r.pick(lineAts(d)); if (i > 1500) throw new Error('en-line sin opciones'); }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    let at = r.pick(lineAts(0));
    // Si con ese hueco no salen opciones que se distingan, se cambia el hueco.
    for (let i = 1; ; i++) { const ex = lineExercise(r, 0, base, at); if (ex) return ex; if (i % 150 === 0) at = r.pick(lineAts(0)); if (i > 1500) throw new Error('en-line sin opciones'); }
  },
};

// ── en-errors ──────────────────────────────────────────────────────────────────────────────────────

type Kind = 'ok' | 'private' | 'noValid' | 'direct' | 'shadow';
const KIND_LABEL: Record<Kind, string> = {
  ok: 'No tiene errores: imprime lo esperado',
  private: 'Usa el atributo privado fuera de la clase: no compila',
  noValid: 'El setter guarda el valor sin revisar si es válido',
  direct: 'El constructor guarda el valor inicial sin usar el setter (sin validarlo)',
  shadow: 'El setter no guarda nada: el parámetro se llama igual que el atributo y falta this (self en Python)',
};

/** El error del programa: se elige una vez y después se buscan programas en los que se note. */
function errorKind(r: Rng, d: number): Kind {
  const pool: Kind[] = d === 0 ? ['private', 'noValid', 'shadow'] : ['private', 'noValid', 'direct', 'shadow'];
  return r.int(0, 5) === 0 ? 'ok' : r.pick(pool);
}

function errorsEx(r: Rng, d: number, base: Base, kind: Kind): Exercise | null {
  const K = r.pick(d === 3 ? EKLASSES.filter(x => x.pair) : EKLASSES);
  const s = scene(r, K, d === 0 ? { n: 1, ops: 3, badCtor: 1, pBad: 0.5 }
    : d === 1 ? { n: 1, ops: 4, badCtor: 1, pBad: 0.5 }
      : d === 2 ? { n: 2, ops: 4, badCtor: 0.7, pBad: 0.4 }
        : { n: 2, ops: 3, badCtor: 0.7, pBad: 0.4, pair: true, loops: true });
  const good = s.prog();
  let bad: Program;
  if (kind === 'private') {
    // Un renglón que imprime con el getter lo imprime leyendo el atributo directamente.
    const ix = good.main.map((x, i) => (x.k === 'print' ? i : -1)).filter(i => i >= 0);
    const at = r.pick(ix);
    const pr = good.main[at] as Extract<Stmt, { k: 'print' }>;
    const n = (pr.parts[0] as string).replace(/:.*$/, '');
    bad = { ...good, main: good.main.map((x, i) => (i === at ? print(true, `${n}: ${K.f} = `, fld(recv(good.main, n), K.f)) : x)) };
  } else bad = kind === 'ok' ? good : s.prog({ [kind]: true });
  const g = objOutcome(good), b = objOutcome(bad);
  if (g.kind !== 'out' || !rejects(good)) return null;
  if (kind === 'private' ? b.kind !== 'private' : b.kind !== 'out') return null;
  if (kind !== 'private' && kind !== 'ok' && b.out === g.out) return null;
  const others = r.shuffle((Object.keys(KIND_LABEL) as Kind[]).filter(x => x !== kind && (d > 0 || x !== 'direct'))).slice(0, 3);
  const all = r.shuffle([kind, ...others]);
  const options: ChoiceOption[] = all.map((x, i) => ({ id: 'abcd'[i], label: KIND_LABEL[x] }));
  const code = dropC(listingOf(bad), NO_C_EN);
  const f = c(K.f), sn = c(setN(K));
  const explain: Record<Kind, string> = {
    ok: `El programa está bien: el atributo es privado, se lee con ${c(getN(K))} y solo cambia con ${sn}, que rechaza los valores no válidos (${validText(K)}). El constructor y los métodos también usan el setter.`,
    private: `${f} es privado: fuera de la clase no se puede usar, ni para leerlo. ${c(`a.${K.f}`)} en main no compila en C++, Java ni Rust («${K.f} is private», «has private access», «field is private»); en Python, ${c(`a.__${K.f}`)} da AttributeError (el nombre real es ${c(`_${K.st}__${K.f}`)}). Se lee con el getter: ${c(`a.${getN(K)}()`)}.`,
    noValid: `${sn} guarda el valor sin revisarlo: le falta ${c(`if (${K.hi === undefined ? `${K.f} >= ${K.lo}` : `${K.f} >= ${K.lo} && ${K.f} <= ${K.hi}`})`)}. Como el constructor y los métodos usan el setter, los valores no válidos del programa quedan guardados.`,
    direct: `El constructor guarda el valor inicial directo (${c(`${K.f} = inicial;`)}) y se salta la validación: debe empezar en ${K.start} y llamar a ${c(`${setN(K)}(inicial)`)}, que rechaza un valor no válido.`,
    shadow: `En ${sn}, el parámetro se llama igual que el atributo, así que ${c(`${K.f} = ${K.f};`)} asigna el parámetro a sí mismo: el atributo nunca cambia (ni desde los métodos, que usan el setter). Va ${c(`this->${K.f} = ${K.f};`)} en C++, ${c(`this.${K.f} = ${K.f};`)} en Java y ${c(`self.${K.f} = ${K.f}`)} en Python y Rust.`,
  };
  const steps: Step[] = [{ text: explain[kind] }];
  if (kind === 'ok') steps.push(...execStep(code));
  else steps.push({ text: 'El programa corregido, que imprime lo esperado:', code: dropC(listingOf(good), NO_C_EN) }, callsStep('Llamadas del programa corregido, con lo que regresa cada una:', callRows(good)));
  return {
    ...base,
    prompt: '¿Qué error tiene el programa?',
    given: ['El programa debería imprimir estos renglones:', ...g.out!.split('\n').map(c)],
    code,
    answer: { kind: 'choice', options, correct: options[all.indexOf(kind)].id },
    answerTex: `\\text{${KIND_LABEL[kind].replace(/:.*$/, '')}}`,
    hints: ['Fuera de la clase, un atributo privado solo se usa con el getter y el setter.', 'Revisa el setter (¿valida? ¿usa this?) y el constructor (¿usa el setter?).'],
    steps,
  };
}

export const enErrors: Generator = {
  id: 'en-errors',
  topic: 'encapsulation',
  title: 'Errores de encapsulamiento',
  description: 'Identificar el error de un programa con un atributo privado que debería imprimir algo: lo usa fuera de la clase (no compila), el setter no valida, el constructor guarda el valor sin el setter o el setter no guarda nada porque falta this; o ver que no tiene. Con un objeto (normal e intermedio), dos objetos y métodos que reciben otro objeto y ciclos (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d), kind = errorKind(r, d);
    for (;;) { const ex = errorsEx(r, d, base, kind); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1), kind = errorKind(r, 0);
    for (;;) { const ex = errorsEx(r, 0, base, kind); if (ex) return ex; }
  },
};

export const encapsulationGenerators: readonly Generator[] = [enTrace, enLine, enErrors, enWrite];
// (exportado para pruebas)
export const _test = { EKLASSES, def, rejects, lineCpp };
