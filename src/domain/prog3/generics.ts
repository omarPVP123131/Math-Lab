// Programación 3, Unidad 3 (0.76.0): funciones genéricas (plantillas). Una función como mayor(a, b) sirve para varios
// tipos: se escribe una vez con un parámetro de tipo T (template <typename T> en C++, <T extends Comparable<T>> en Java,
// fn mayor<T: PartialOrd + Copy> en Rust) y en cada llamada T toma el tipo de los argumentos. C++ y Rust generan una
// versión de la función para cada tipo con que se usa; Java una sola (borrado de tipos) y Python no escribe tipos.
//
// - gn-trace: qué imprime un programa que llama a funciones genéricas con int, double y char: con números (básico),
//   con variables y una función de tres parámetros (normal), con llamadas anidadas y letras mayúsculas y minúsculas
//   (intermedio), y una genérica que llama a otra, con asignaciones en main (difícil).
// - gn-type: qué tipo toma T en una llamada que se agrega a main, o si no compila (argumentos de dos tipos): con
//   números (básico), variables (normal), expresiones como c + 1 o n / 2 (intermedio) y llamadas anidadas (difícil).
// - gn-inst: cuántas versiones de mayor genera el compilador de C++ (una por tipo, no por llamada), con números,
//   variables, expresiones y, en el nivel difícil, las que pide otra función genérica.
//
// C no tiene funciones genéricas: su pestaña lo explica (y muestra el programa en C++).
import type { ChoiceOption, Exercise, Generator, Step, TableSpec } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import {
  bin, call, cast, ch, code, dbl, decl, declTypes, InvalidProgram, listingOf, print, ret, run, set, typeOf, valStr,
  type CallRow, type Expr, type Func, type Program, type Stmt, type Ty,
} from '../programming/lang';
import { c, execStep, outputExercise, type Base } from '../programming/shared';
import { iff, k } from '../programming/structs/lib';
import { dropC } from '../prog2/classes';

export const NO_C_GEN = 'C no tiene funciones genéricas: se escribe una función para cada tipo (mayorInt, mayorDouble, mayorChar) o una macro, que el preprocesador copia sin revisar los tipos. Este ejercicio usa C++, Java, Python y Rust.';

const v = (name: string): Expr => ({ k: 'var', name });
/** Una función genérica: todos sus parámetros y lo que regresa son de tipo T. */
const tf = (name: string, ps: string[], body: Stmt[]): Func => ({ name, ret: 'T', params: ps.map(n => ({ t: 'T', name: n })), body, tp: true });
const declT = (name: string, init: Expr): Stmt => ({ k: 'decl', t: 'T', vars: [{ name, init }] });
/** Una llamada que regresa un valor de tipo t (el de T en esa llamada). */
const tcall = (t: Ty, f: string, ...args: Expr[]): Expr => ({ k: 'call', f, args, t });

const MAYOR = tf('mayor', ['a', 'b'], [iff(bin('>', v('a'), v('b')), [ret(v('a'))]), ret(v('b'))]);
const MENOR = tf('menor', ['a', 'b'], [iff(bin('<', v('a'), v('b')), [ret(v('a'))]), ret(v('b'))]);
const LIMITA = tf('limita', ['x', 'lo', 'hi'], [iff(bin('<', v('x'), v('lo')), [ret(v('lo'))]), iff(bin('>', v('x'), v('hi')), [ret(v('hi'))]), ret(v('x'))]);
/** mayorDe3 con una variable local de tipo T. */
const MAYOR3 = tf('mayorDe3', ['a', 'b', 'c'], [declT('m', v('a')), iff(bin('>', v('b'), v('m')), [set('m', v('b'))]), iff(bin('>', v('c'), v('m')), [set('m', v('c'))]), ret(v('m'))]);
/** mayorDe3 que llama dos veces a mayor (con su mismo T). */
const MAYOR3M = tf('mayorDe3', ['a', 'b', 'c'], [ret(call('mayor', call('mayor', v('a'), v('b')), v('c')))]);

const IDEA: Record<string, string> = {
  mayor: `${c('mayor(a, b)')} regresa el mayor de sus dos argumentos`,
  menor: `${c('menor(a, b)')} regresa el menor de sus dos argumentos`,
  limita: `${c('limita(x, lo, hi)')} regresa ${c('x')} si está entre ${c('lo')} y ${c('hi')}, ${c('lo')} si es menor y ${c('hi')} si es mayor`,
  mayorDe3: `${c('mayorDe3(a, b, c)')} regresa el mayor de los tres`,
};
const ideaOf = (fs: Func[]) => `${fs.map(f => IDEA[f.name]).join('; ')}.`.replace(/^./, x => x.toUpperCase());
const TEMPLATE = `Una función genérica se escribe una sola vez con un parámetro de tipo ${c('T')}: ${c('template <typename T>')} antes de la función en C++, ${c('static <T extends Comparable<T>> T mayor(T a, T b)')} en Java (los objetos se comparan con ${c('compareTo')}) y ${c('fn mayor<T: PartialOrd + Copy>(a: T, b: T) -> T')} en Rust; Python no escribe tipos, así que cualquier función ya sirve para todos. En cada llamada, ${c('T')} toma el tipo de los argumentos: con ${c('3')} y ${c('8')} es ${c('int')}, con ${c('2.5')} es ${c('double')} y con ${c("'q'")} es ${c('char')}.`;
const CHARS = `Dos ${c('char')} se comparan por su código: las letras siguen el orden del alfabeto, pero todas las mayúsculas (${c("'A'")} = 65 … ${c("'Z'")} = 90) van antes que las minúsculas (${c("'a'")} = 97 … ${c("'z'")} = 122).`;
const MIX = (a: Ty, b: Ty) => `Todos los argumentos de tipo ${c('T')} deben ser del mismo tipo: con ${c(a)} y ${c(b)}, ${c('T')} tendría que ser los dos a la vez y no compila (C++: «deduced conflicting types for parameter 'T'»; Java y Rust también lo rechazan). En C++ se puede escribir el tipo (por ejemplo, ${c('mayor<double>(n, 2.5)')}, y entonces ${c('n')} se convierte). Python no revisa tipos: lo ejecuta${a === 'char' || b === 'char' ? ', aunque comparar un carácter con un número da error' : ' y compara los dos números'}.`;
const VERSIONS = `C++ genera una versión de la función para cada tipo con que se usa (instanciación: ${c('mayor<int>')}, ${c('mayor<double>')}…), al compilar, y Rust hace lo mismo (monomorfización). Java genera una sola: ${c('T')} se borra (borrado de tipos) y los ${c('int')} viajan como objetos ${c('Integer')}. Python tampoco tiene versiones: es una sola función que recibe lo que sea.`;

// ── Valores y argumentos ───────────────────────────────────────────────────────────────────────────

const LOWER = 'abcdefghijklmnopqrstuvwxyz', UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
/** Un double exacto con dos decimales a lo más (x.25, x.5, x.75): todos los lenguajes lo imprimen igual. */
const dblLit = (r: Rng): Expr => { let n = r.int(1, 79); if (n % 4 === 0) n += r.int(1, 3); return dbl(n, 4); };
const litOf = (r: Rng, t: Ty, upper = false): Expr => (t === 'int' ? k(r.int(1, 30)) : t === 'double' ? dblLit(r) : ch(r.pick([...(upper && r.bool() ? UPPER : LOWER)])));

/** Variables de main: dos de cada tipo. */
const VARS: Record<Ty, [string, string]> = { int: ['n', 'm'], double: ['x', 'y'], char: ['c', 'd'] };
const declsOf = (r: Rng, upper: boolean): Stmt[] => (['int', 'double', 'char'] as Ty[]).map(t => decl(t, ...VARS[t].map(n => [n, litOf(r, t, upper)] as [string, Expr])));

/** Un argumento del tipo `t`: un literal (nivel 0), una variable o un literal (1), también una expresión (2 y 3). */
function argOf(r: Rng, t: Ty, lvl: number): Expr {
  if (lvl === 0) return litOf(r, t);
  const x = v(r.pick(VARS[t]));
  if (lvl === 1 || r.bool(0.4)) return r.bool(0.6) ? x : litOf(r, t);
  if (t === 'char') return x;
  if (t === 'int') return r.pick([
    () => bin('+', v(r.pick(VARS.int)), k(r.int(1, 5))),
    () => bin('*', k(2), v(r.pick(VARS.int))),
    () => bin('/', v(r.pick(VARS.int)), k(2)),
    () => bin('+', v(r.pick(VARS.char)), k(1)),
  ])();
  return r.pick([
    () => bin('*', v(r.pick(VARS.double)), k(2)),
    () => bin('+', v(r.pick(VARS.double)), dbl(1, 2)),
    () => cast('double', v(r.pick(VARS.int))),
    () => dbl(r.int(2, 9), 1),
  ])();
}

/** Por qué un argumento es de su tipo. */
function whyType(e: Expr, env: Map<string, Ty>): string {
  const t = typeOf(e, env);
  switch (e.k) {
    case 'lit': return e.t === 'char' ? 'va entre comillas simples' : e.t === 'double' ? 'tiene punto decimal' : 'es un entero, sin punto decimal';
    case 'var': return `${c(e.name)} se declaró ${c(t)}`;
    case 'cast': return `la conversión ${c(`(${e.t})`)} lo hace ${c(e.t)}`;
    case 'call': return `${c(e.f)} regresa ${c('T')}, que en esa llamada es ${c(t)}`;
    case 'bin': {
      const ta = typeOf(e.a, env), tb = typeOf(e.b, env);
      if (ta === 'char' || tb === 'char') return `en una operación, un ${c('char')} se convierte en ${c('int')} (su código): el resultado es ${c('int')}`;
      if (t === 'double') return `si un operando es ${c('double')}, el resultado es ${c('double')}`;
      return e.op === '/' ? `la división entre dos enteros da un entero (${c('int')})` : `una operación entre enteros da un ${c('int')}`;
    }
    default: return '';
  }
}

/** El tipo de T en una llamada con esos argumentos, o 'mix' si son de dos tipos. */
function tOf(args: Expr[], env: Map<string, Ty>): Ty | 'mix' {
  const ts = args.map(a => typeOf(a, env) as Ty);
  return ts.every(t => t === ts[0]) ? ts[0] : 'mix';
}
const valText = (x: CallRow['args'][number] | null) => (x === null ? '—' : typeof x === 'string' ? x : valStr(x));
/** La tabla de las llamadas a funciones genéricas, con el tipo que toma T y lo que regresa. */
function tTable(calls: CallRow[], gen: Set<string>): TableSpec {
  return {
    head: ['Llamada', 'T', 'Regresa'],
    rows: calls.filter(row => gen.has(row.f)).slice(0, 30).map(row => [c(`${row.f}(${row.args.map(valText).join(', ')})`), c(typeof row.args[0] === 'string' ? '?' : row.args[0].t), c(valText(row.ret))]),
  };
}
const progOf = (funcs: Func[], main: Stmt[]): Program => ({ funcs, main });
/** Se puede imprimir lo que regresa la llamada (sin argumentos repetidos). */
const printable = (e: Expr, fs: Func[], decls: Stmt[]) => !dupArgs(e) && outOf(progOf(fs, [...decls, print(true, e)])) !== null;
/** Una llamada que se puede imprimir, tras varios intentos (null si no sale). */
function pick(make: () => Expr, fs: Func[], decls: Stmt[]): Expr | null {
  for (let i = 0; i < 40; i++) { const e = make(); if (printable(e, fs, decls)) return e; }
  return null;
}
/** Alguna llamada con dos argumentos iguales (mayor(n, n)): no enseña nada. */
function dupArgs(x: unknown): boolean {
  if (!x || typeof x !== 'object') return false;
  if (Array.isArray(x)) return x.some(dupArgs);
  const o = x as Record<string, unknown>;
  if (o.k === 'call') { const as = (o.args as Expr[]).map(a => code(a, 'cpp')); if (new Set(as).size < as.length) return true; }
  return Object.values(o).some(dupArgs);
}
const outOf = (p: Program): string | null => { try { return run(p).out.replace(/\n+$/, ''); } catch { return null; } };
/** Una llamada como se escribe en C++ y Java. */
const callText = (f: string, args: Expr[]) => `${f}(${args.map(a => code(a, 'cpp')).join(', ')})`;

// ── gn-trace ───────────────────────────────────────────────────────────────────────────────────────

/** Dos límites en orden (lo < hi) del tipo t. */
function rangeOf(r: Rng, t: Ty, upper: boolean): [Expr, Expr] {
  if (t === 'int') { const lo = r.int(1, 15); return [k(lo), k(lo + r.int(3, 12))]; }
  if (t === 'double') { const lo = r.int(1, 40); let hi = lo + r.int(4, 30); if (hi % 4 === 0) hi++; return [dbl(lo % 4 ? lo : lo + 1, 4), dbl(hi, 4)]; }
  const abc = upper && r.bool() ? UPPER : LOWER, i = r.int(0, 18);
  return [ch(abc[i]), ch(abc[i + r.int(3, 7)])];
}
/** Una llamada a f con argumentos del tipo t (para limita, los límites en orden). */
function callOf(r: Rng, f: Func, t: Ty, lvl: number, upper = false): Expr {
  const one = () => (lvl === 0 ? litOf(r, t, upper) : argOf(r, t, 1));
  if (f.name !== 'limita') return tcall(t, f.name, ...f.params.map(one));
  return tcall(t, 'limita', one(), ...rangeOf(r, t, upper));
}

interface TScene { p: Program; fs: Func[]; text: string[] }

function trace0(r: Rng): TScene {
  const f = r.pick([MAYOR, MENOR]);
  const ts = r.shuffle(['int', 'double', 'char'] as Ty[]);
  return { fs: [f], p: progOf([f], ts.map(t => print(true, callOf(r, f, t, 0)))), text: [] };
}
function trace1(r: Rng): TScene {
  const f = r.pick([MAYOR, MENOR, LIMITA]);
  const ts = r.shuffle<Ty>(['int', 'double', 'char', r.pick(['int', 'double', 'char'] as Ty[])]);
  const fs = [f];
  const main = [...declsOf(r, false), ...ts.map(t => print(true, callOf(r, f, t, 1)))];
  return { fs, p: progOf(fs, main), text: [] };
}
function trace2(r: Rng): TScene {
  const [f, g] = r.pick([[MAYOR, MENOR], [MENOR, MAYOR]]);
  const ts = r.shuffle(['int', 'double', 'char', 'char'] as Ty[]);
  const main: Stmt[] = [...declsOf(r, true)];
  ts.forEach((t, i) => {
    const one = () => (t === 'char' ? (r.bool() ? v(r.pick(VARS.char)) : litOf(r, t, true)) : argOf(r, t, 1));
    // la primera (o la segunda) llamada lleva otra adentro
    main.push(print(true, i < 2 ? tcall(t, f.name, tcall(t, g.name, one(), one()), one()) : tcall(t, r.pick([f, g]).name, one(), one())));
  });
  return { fs: [MAYOR, MENOR], p: progOf([MAYOR, MENOR], main), text: [CHARS] };
}
function trace3(r: Rng): TScene {
  const viaMayor = r.bool();
  const m3 = viaMayor ? MAYOR3M : MAYOR3;
  const fs = [MAYOR, m3, LIMITA];
  const main: Stmt[] = [...declsOf(r, true)];
  const t1 = r.pick(['int', 'double'] as Ty[]), [a1] = VARS[t1];
  main.push(set(a1, tcall(t1, 'mayorDe3', v(a1), litOf(r, t1), argOf(r, t1, 1))));
  const t2: Ty = 'char';
  main.push(set('c', tcall(t2, 'mayor', v('c'), v('d'))));
  const t3: Ty = t1 === 'int' ? 'double' : 'int', [a3] = VARS[t3];
  main.push(set(a3, callOf(r, LIMITA, t3, 1)));
  main.push(print(true, `${a1} = `, v(a1)), print(true, 'c = ', v('c')), print(true, `${a3} = `, v(a3)), print(true, tcall('char', 'mayorDe3', v('d'), litOf(r, 'char', true), v('c'))));
  return { fs, p: progOf(fs, main), text: [viaMayor ? `${c('mayorDe3')} también es genérica y llama a ${c('mayor')} con su mismo ${c('T')}: si ${c('mayorDe3')} recibe tres ${c('double')}, ${c('mayor')} también.` : `Dentro de ${c('mayorDe3')}, la variable ${c('m')} es de tipo ${c('T')}: del mismo tipo que los argumentos.`, CHARS] };
}

/** Trampa: si las funciones solo trabajaran con int, cada double impreso perdería sus decimales y cada char saldría como su código. */
function intOnly(p: Program): Program {
  const env = declTypes(p.main);
  const fix = (e: string | Expr) => (typeof e === 'string' ? e : (e.k === 'call' || e.k === 'var') && ['double', 'char'].includes(typeOf(e, env)) ? cast('int', e) : e);
  return { ...p, main: p.main.map(s => (s.k === 'print' ? { ...s, parts: s.parts.map(fix) } : s)) };
}
/** Trampa: las comparaciones al revés (mayor regresaría el menor). */
function flipped(p: Program): Program {
  const flip = (x: unknown): unknown => { if (!x || typeof x !== 'object') return x; if (Array.isArray(x)) return x.map(flip); const o = x as Record<string, unknown>; const y = Object.fromEntries(Object.entries(o).map(([key, w]) => [key, flip(w)])); if (o.k === 'bin' && (o.op === '<' || o.op === '>')) y.op = o.op === '<' ? '>' : '<'; return y; };
  return { ...p, funcs: p.funcs.map(f => ({ ...f, body: flip(f.body) as Stmt[] })) };
}

function traceEx(r: Rng, d: number, base: Base): Exercise | null {
  const s = [trace0, trace1, trace2, trace3][d](r);
  if (dupArgs(s.p.main)) return null;
  const out = outOf(s.p);
  if (out === null) return null;
  const traps = [
    { prog: intOnly(s.p), message: `Esa sería la salida si la función solo trabajara con ${c('int')} (${c('int mayor(int a, int b)')}): un ${c('double')} perdería sus decimales y un ${c('char')} se imprimiría con su código. Con ${c('T')}, la función regresa un valor del mismo tipo que sus argumentos.` },
    { prog: flipped(s.p), message: 'Esa sería la salida con las comparaciones al revés. Revisa qué regresa cada función: el mayor, el menor o el valor limitado.' },
  ].flatMap(t => { const e = outOf(t.prog); return e === null || e === out ? [] : [{ expected: e, message: t.message }]; });
  const gen = new Set(s.fs.map(f => f.name));
  const ex = outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: s.p,
    hints: [`¿Qué tipo toma ${c('T')} en cada llamada? Es el de sus argumentos.`, `Las letras se comparan por su código: ¿cuál es mayor, una mayúscula o una minúscula?`],
    steps: res => [
      { text: [ideaOf(s.fs), TEMPLATE].join(' ') },
      { text: [`En cada llamada, ${c('T')} es el tipo de los argumentos, y la función regresa un valor de ese tipo (un ${c('double')} se imprime con sus decimales y un ${c('char')} como letra). Las llamadas, en el orden en que se hacen (las de adentro primero):`, ...s.text].join(' '), table: tTable(res.calls as CallRow[], gen) },
    ],
    traps,
  });
  dropC(ex.code!, NO_C_GEN);
  ex.steps = [...ex.steps.filter(x => !x.exec), ...execStep(ex.code!)];
  return ex;
}

export const gnTrace: Generator = {
  id: 'gn-trace',
  topic: 'generics',
  title: 'Rastreo con funciones genéricas',
  description: 'Salida de programas que llaman a funciones genéricas (mayor, menor, limita, mayorDe3) con int, double y char: con números (básico), con variables y una función de tres parámetros (normal), con llamadas anidadas y letras mayúsculas y minúsculas (intermedio) y con una genérica que llama a otra y asignaciones en main (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = traceEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = traceEx(r, 0, base); if (ex) return ex; }
  },
};

// ── gn-type ────────────────────────────────────────────────────────────────────────────────────────

type TAns = Ty | 'mix';
const T_LABEL: Record<TAns, string> = { int: c('int'), double: c('double'), char: c('char'), mix: 'No compila: los argumentos son de dos tipos distintos' };
const T_ORDER: TAns[] = ['int', 'double', 'char', 'mix'];

/** Argumentos para que T sea `want` (o de dos tipos, con 'mix'). */
function argsFor(r: Rng, want: TAns, lvl: number, n: number): Expr[] {
  if (want !== 'mix') {
    const args = Array.from({ length: n }, () => argOf(r, want, lvl));
    // (difícil) uno de los argumentos es otra llamada genérica
    if (lvl === 3) args[r.int(0, n - 1)] = tcall(want, r.pick(['mayor', 'menor']), argOf(r, want, 2), argOf(r, want, 1));
    return args;
  }
  const [t1, t2] = r.pick([['int', 'double'], ['double', 'int'], ['char', 'int'], ['int', 'char'], ['char', 'double']] as [Ty, Ty][]);
  const args = Array.from({ length: n }, () => argOf(r, t1, lvl));
  const j = r.int(0, n - 1);
  args[j] = lvl === 3 && r.bool() ? tcall(t2, r.pick(['mayor', 'menor']), argOf(r, t2, 2), argOf(r, t2, 1)) : argOf(r, t2, lvl);
  return args;
}

function typeEx(r: Rng, d: number, base: Base): Exercise | null {
  const want = r.bool(0.28) ? 'mix' : r.pick(['int', 'double', 'char'] as Ty[]);
  const f = d === 0 ? MAYOR : r.pick([MAYOR, MENOR, LIMITA]);
  const fs = d === 3 || f.name !== 'mayor' ? [MAYOR, MENOR, ...(f.name === 'limita' ? [LIMITA] : [])] : [MAYOR];
  const decls = d === 0 ? [] : declsOf(r, false);
  const env = declTypes(decls);
  const good = (as: Expr[]) =>
    // (la respuesta debe ser la pedida; en el nivel intermedio y el difícil, al menos un argumento es una expresión o una
    // llamada, salvo con char en el intermedio: no hay expresiones de tipo char)
    tOf(as, env) === want && !dupArgs(as) && (d < 2 || (d === 2 && want === 'char') || as.some(a => a.k === 'bin' || a.k === 'cast' || a.k === 'call' || (a.k === 'lit' && a.t === 'double' && (a as { v: { d: bigint } }).v.d === 1n)))
    // y el resultado se puede imprimir (un double entero se imprime distinto en cada lenguaje)
    && (want === 'mix' || printable(tcall(want, f.name, ...as), fs, decls));
  let args: Expr[] | null = null;
  for (let i = 0; i < 40 && !args; i++) { const as = argsFor(r, want, d, f.params.length); if (good(as)) args = as; }
  if (!args) return null;
  // main: las declaraciones y dos llamadas que sí compilan, con otros tipos
  const others = r.shuffle(['int', 'double', 'char'] as Ty[]).slice(0, 2);
  const ctx = others.map(t => pick(() => tcall(t, 'mayor', argOf(r, t, Math.min(d, 1)), argOf(r, t, Math.min(d, 1))), fs, decls));
  if (ctx.some(e => !e)) return null;
  const main: Stmt[] = [...decls, ...ctx.map(e => print(true, e!))];
  const p = progOf(fs, main);
  if (outOf(p) === null) return null;
  const added = tcall(want === 'mix' ? 'int' : want, f.name, ...args);
  const withCall = progOf(fs, [...main, print(true, added)]);
  // El intérprete debe estar de acuerdo: con dos tipos, rechaza la llamada.
  let addedOut: string | null = null, mixErr = false;
  try { addedOut = run(withCall).out.replace(/\n+$/, ''); } catch (e) { if (e instanceof InvalidProgram && /T no puede ser/.test(e.message)) mixErr = true; else return null; }
  if ((want === 'mix') !== mixErr) return null;
  const text = callText(f.name, args);
  const options: ChoiceOption[] = T_ORDER.map((t, i) => ({ id: 'abcd'[i], label: T_LABEL[t] }));
  const code = dropC(listingOf(p), NO_C_GEN);
  const table: TableSpec = { head: ['Argumento', 'Tipo', '¿Por qué?'], rows: args.map(a => [c(code_(a)), c(typeOf(a, env)), whyType(a, env)]) };
  const tys = [...new Set(args.map(a => typeOf(a, env) as Ty))];
  const verdict = want === 'mix' ? MIX(tys[0], tys[1]) : `Todos son ${c(want)}: en esa llamada ${c('T')} es ${c(want)} y ${c(f.name)} regresa un ${c(want)}.${args.some(a => a.k === 'bin' && (typeOf(a.a, env) === 'char' || typeOf(a.b, env) === 'char')) ? ` (En Rust no hay conversiones automáticas: ${c('c + 1')} se escribe ${c('c as i32 + 1')}.)` : ''}`;
  const fixed = dropC(listingOf(withCall), NO_C_GEN);
  const steps: Step[] = [
    { text: [ideaOf(fs.filter(x => x.name === f.name)), TEMPLATE].join(' ') },
    { text: `${c(text)}: ${c('T')} es el tipo de los argumentos que van en los parámetros de tipo ${c('T')} (aquí, todos). ${verdict}`, table },
    want === 'mix'
      ? { text: `El programa con la llamada (no compila en C++, Java ni Rust; Python ${tys.includes('char') ? `lo empieza a ejecutar y se detiene con ${c('TypeError')} al comparar un carácter con un número` : 'sí lo ejecuta'}):`, code: fixed }
      : { text: `El programa con la llamada imprime al final ${c(addedOut!.split('\n').pop()!)}:`, code: fixed },
  ];
  return {
    ...base,
    prompt: `Si al final de ${c('main')} se imprime ${c(text)}, ¿qué tipo toma ${c('T')} en esa llamada?`,
    given: [`${c(f.name)} es una función genérica: sus parámetros y lo que regresa son de tipo ${c('T')}.`],
    code,
    answer: { kind: 'choice', options, correct: options[T_ORDER.indexOf(want)].id },
    answerTex: want === 'mix' ? '\\text{No compila}' : `\\texttt{${want}}`,
    hints: ['¿De qué tipo es cada argumento? Fíjate en las variables declaradas, en el punto decimal y en las operaciones.', `${c('T')} solo puede ser un tipo en cada llamada: ¿son todos iguales?`],
    steps,
  };
}
const code_ = (e: Expr) => code(e, 'cpp');

export const gnType: Generator = {
  id: 'gn-type',
  topic: 'generics',
  title: '¿Qué tipo toma T?',
  description: 'Elegir qué tipo toma el parámetro T de una función genérica en una llamada (int, double o char), o ver que no compila porque sus argumentos son de dos tipos: con números (básico), con variables (normal), con expresiones como c + 1, n / 2 o (double) n (intermedio) y con llamadas anidadas (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = typeEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = typeEx(r, 0, base); if (ex) return ex; }
  },
};

// ── gn-inst ────────────────────────────────────────────────────────────────────────────────────────

const TY_ORDER: Ty[] = ['int', 'double', 'char'];
const setLabel = (ts: Ty[]) => { const xs = TY_ORDER.filter(t => ts.includes(t)).map(t => c(`mayor<${t}>`)); return `${xs.length}: ${xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`}`; };
/** El tipo que creería quien no conoce las conversiones: c + 1 sigue siendo char, 4.0 es int, n / 2 es double. */
function naiveType(e: Expr, env: Map<string, Ty>): Ty {
  if (e.k === 'lit' && e.t === 'double' && (e as { v: { d: bigint } }).v.d === 1n) return 'int';
  if (e.k === 'bin' && (typeOf(e.a, env) === 'char')) return 'char';
  if (e.k === 'bin' && e.op === '/') return 'double';
  return typeOf(e, env) as Ty;
}

function instEx(r: Rng, d: number, base: Base): Exercise | null {
  const decls = d === 0 ? [] : declsOf(r, false);
  const env = declTypes(decls);
  const n = d === 0 ? r.int(3, 4) : 4;
  // los tipos de las llamadas directas: de 1 a 3 distintos
  const kinds = r.int(1, 3);
  const pool = r.shuffle([...TY_ORDER]).slice(0, kinds);
  const ts = Array.from({ length: n }, (_, i) => (i < kinds ? pool[i] : r.pick(pool)));
  const fs = [MAYOR];
  const calls0 = r.shuffle(ts).map(t => pick(() => tcall(t, 'mayor', argOf(r, t, Math.min(d, 2)), argOf(r, t, Math.min(d, 2))), fs, decls));
  if (calls0.some(e => !e)) return null;
  const calls = calls0 as Expr[];
  const main: Stmt[] = [...decls, ...calls.map(e => print(true, e))];
  if (d === 3) {
    // mayorDe3 llama a mayor con su mismo T: pide una versión de mayor aunque main no la llame directamente
    fs.push(MAYOR3M);
    const t = r.pick(TY_ORDER);
    main.push(print(true, tcall(t, 'mayorDe3', argOf(r, t, 1), argOf(r, t, 1), argOf(r, t, 1))));
  }
  const p = progOf(fs, main);
  if (dupArgs(main)) return null;
  let res;
  try { res = run(p); } catch { return null; }
  const types = [...new Set(res.calls.filter(row => row.f === 'mayor').map(row => (row.args[0] as { t: Ty }).t))];
  const direct = calls.length;
  // distractores
  const cands: { label: string; ok: boolean }[] = [{ label: setLabel(types), ok: true }];
  const naive = [...new Set(calls.map(e => naiveType((e as { args: Expr[] }).args[0], env)))];
  const naiveD = [...new Set(calls.map(e => naiveType((e as { args: Expr[] }).args[1], env)))];
  for (const s of [naive, naiveD, [...new Set(calls.map(e => (e as { t: Ty }).t))]]) cands.push({ label: setLabel(s), ok: false });
  const callsInText = direct + (d === 3 ? 2 : 0);
  if (callsInText !== types.length) cands.push({ label: `${callsInText}: una por cada llamada a ${c('mayor')} que aparece en el programa`, ok: false });
  if (types.length !== 1) cands.push({ label: `1: una sola, que sirve para todos los tipos`, ok: false });
  for (const t of TY_ORDER) { if (!types.includes(t)) cands.push({ label: setLabel([...types, t]), ok: false }); else if (types.length > 1) cands.push({ label: setLabel(types.filter(x => x !== t)), ok: false }); }
  const seen = new Set<string>(), uniq = cands.filter(x => (seen.has(x.label) ? false : (seen.add(x.label), true)));
  const right = uniq[0];
  const wrong = uniq.slice(1).filter(x => x.label !== right.label);
  // primero los distractores de las conversiones (si hay) y los de contar llamadas; después, al azar
  const picked = r.shuffle([right, ...wrong.slice(0, 1), ...r.shuffle(wrong.slice(1)).slice(0, 2)]);
  if (picked.length < 4) return null;
  const options: ChoiceOption[] = picked.map((x, i) => ({ id: 'abcd'[i], label: x.label }));
  const code = dropC(listingOf(p), NO_C_GEN);
  const seenT = new Set<Ty>();
  const rows = res.calls.filter(row => row.f === 'mayor' || row.f === 'mayorDe3').slice(0, 30).map(row => {
    const t = (row.args[0] as { t: Ty }).t;
    const fresh = row.f === 'mayor' && !seenT.has(t);
    if (row.f === 'mayor') seenT.add(t);
    return [c(`${row.f}(${row.args.map(valText).join(', ')})`), c(t), row.f !== 'mayor' ? `(${c(`mayorDe3<${t}>`)}, que llama a ${c(`mayor<${t}>`)})` : fresh ? `Sí: ${c(`mayor<${t}>`)}` : `No: usa ${c(`mayor<${t}>`)}`];
  });
  const table: TableSpec = { head: ['Llamada', 'T', '¿Versión nueva de mayor?'], rows };
  const steps: Step[] = [
    { text: [ideaOf(fs), TEMPLATE].join(' ') },
    { text: `${VERSIONS} Aquí ${c('mayor')} se usa con ${types.length === 1 ? 'un solo tipo' : `${types.length} tipos`}: ${types.map(t => c(t)).join(', ')}.${d >= 2 ? ` Ojo con las expresiones: ${c('c + 1')} es ${c('int')} (el ${c('char')} se convierte), ${c('4.0')} es ${c('double')} y ${c('n / 2')} es ${c('int')}.` : ''}${d === 3 ? ` ${c('mayorDe3')} llama a ${c('mayor')} con su mismo ${c('T')}, así que también pide su versión de ${c('mayor')}.` : ''}`, table },
    ...execStep(code),
  ];
  return {
    ...base,
    prompt: `¿Cuántas versiones de ${c('mayor')} genera el compilador de C++ para este programa, y cuáles?`,
    given: [`${c('mayor')} es una función genérica (${c('template <typename T>')}).`],
    code,
    answer: { kind: 'choice', options, correct: options[picked.indexOf(right)].id },
    answerTex: `\\text{${types.length}}`,
    hints: [`¿Qué tipo toma ${c('T')} en cada llamada a ${c('mayor')}?`, 'Se genera una versión por cada tipo distinto, no por cada llamada.'],
    steps,
  };
}

export const gnInst: Generator = {
  id: 'gn-inst',
  topic: 'generics',
  title: 'Versiones de una plantilla',
  description: 'Contar cuántas versiones de una función genérica genera el compilador de C++ (una por cada tipo con que se usa, no por cada llamada) y decir cuáles: con números (básico), con variables (normal), con expresiones como c + 1 o 4.0 (intermedio) y también las que pide otra función genérica que la llama (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = instEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = instEx(r, 0, base); if (ex) return ex; }
  },
};

export const genericGenerators: readonly Generator[] = [gnTrace, gnType, gnInst];
// (exportado para pruebas)
export const _test = { MAYOR, MENOR, LIMITA, MAYOR3, MAYOR3M, intOnly, flipped };
