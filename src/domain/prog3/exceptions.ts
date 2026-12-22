// Programación 3, Unidad 2 (0.75.0): excepciones. Una función que no puede hacer lo que se le pide (retirar más de lo
// que hay, agregar una cantidad negativa) lanza una excepción con throw; quien la llama la atrapa con try / catch, o no,
// y entonces sigue hacia quien llamó a esa función. Las excepciones son objetos de clases que heredan unas de otras:
// un catch de la base atrapa también a las hijas, y se usa el primer catch que coincide.
//
// - ex-trace: qué imprime un programa: un try con dos llamadas (básico); un ciclo con un try y dos catch (normal); una
//   función sin try entre main y la que lanza (intermedio); una función con catch que vuelve a lanzar y finally
//   (difícil).
// - ex-catch: qué bloque catch atrapa la excepción que se lanza, o ninguno (el programa se detiene): uno o dos catch en main
//   (básico), dos o tres, quizá el de cualquier excepción (normal), y también uno en la función de en medio (intermedio), con
//   finally (difícil).
// - ex-errors: qué error tiene un programa que procesa una lista de datos: falta un catch, el try encierra todo el
//   ciclo, o el catch de la base va antes que el de la hija; o ninguno.
//
// C++, Java y Python tienen excepciones (C++ sin finally: se escribe con catch (...) y throw;). C no las tiene y Rust
// usa Result: sus pestañas lo explican (la de C muestra el programa en C++).
import type { ChoiceOption, Exercise, Generator, Step, TableSpec } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import {
  at, bin, call, ctch, decl, fn, InvalidProgram, listingOf, pexc, print, ret, rethrow, run, set, thr, tryS, Uncaught, v,
  type CallRow, type Catch, type ExcDef, type Expr, type Func, type Program, type RunOptions, type Stmt,
} from '../programming/lang';
import { c, execStep, outputExercise, type Base } from '../programming/shared';
import { callsStep } from '../programming/routines/lib';
import { iff, k, loop } from '../programming/structs/lib';
import { dropC } from '../prog2/classes';

export const NO_C_EX = 'C no tiene excepciones: una función que puede fallar regresa un código (por ejemplo, 0 si todo salió bien y otro número para cada error) y quien la llama tiene que revisarlo después de cada llamada. Este ejercicio usa C++, Java y Python; la pestaña de Rust explica cómo se hace allá.';

// ── Las familias ───────────────────────────────────────────────────────────────────────────────────

/** Lo que pasa en una llamada: regresa (ok) o lanza la excepción de la hija 0 o la 1. */
type Want = 'ok' | 0 | 1;
interface EFam {
  base: ExcDef; kids: [ExcDef, ExcDef];
  /** la función que lanza: su nombre, el estado (primer parámetro y variable de main) y el dato */
  f: string; st: string; x: string;
  /** el arreglo de datos de main y lo que imprime el catch propio de cada hija (seguido del dato) */
  arr: string; say: [string, string];
  init: (r: Rng) => number;
  /** lo que pasa con el estado cur y el dato x, y cómo queda el estado si regresa */
  sim: (cur: number, x: number) => Want;
  next: (cur: number, x: number) => number;
  /** un dato que da ese resultado con el estado cur (null si no hay) */
  pick: (r: Rng, cur: number, w: Want) => number | null;
  body: Stmt[];
  idea: string;
}

const BANCO: EFam = {
  base: { name: 'ErrorBanco', msg: 'error en la cuenta' },
  kids: [{ name: 'MontoInvalido', base: 'ErrorBanco', msg: 'monto incorrecto' }, { name: 'SaldoInsuficiente', base: 'ErrorBanco', msg: 'saldo insuficiente' }],
  f: 'retira', st: 'saldo', x: 'monto', arr: 'montos', say: ['no se acepta ', 'no alcanza para '],
  init: r => 10 * r.int(5, 15),
  sim: (cur, x) => (x <= 0 ? 0 : x > cur ? 1 : 'ok'),
  next: (cur, x) => cur - x,
  pick: (r, cur, w) => (w === 0 ? r.pick([0, -10, -20, -50]) : w === 1 ? cur + 10 * r.int(1, 8) : cur < 10 ? null : 10 * r.int(1, Math.min(6, Math.floor(cur / 10)))),
  body: [iff(bin('<=', v('monto'), k(0)), [thr('MontoInvalido')]), iff(bin('>', v('monto'), v('saldo')), [thr('SaldoInsuficiente')]), ret(bin('-', v('saldo'), v('monto')))],
  idea: `${c('retira(saldo, monto)')} regresa lo que queda del saldo; si el monto no es positivo lanza ${c('MontoInvalido')}, y si es mayor que el saldo, ${c('SaldoInsuficiente')}.`,
};
const INVENTARIO: EFam = {
  base: { name: 'ErrorInventario', msg: 'error de inventario' },
  kids: [{ name: 'CantidadInvalida', base: 'ErrorInventario', msg: 'cantidad incorrecta' }, { name: 'SinEspacio', base: 'ErrorInventario', msg: 'no hay espacio' }],
  f: 'agrega', st: 'hay', x: 'n', arr: 'cantidades', say: ['no se agrega ', 'no caben '],
  init: r => r.int(10, 35),
  sim: (cur, x) => (x <= 0 ? 0 : cur + x > 50 ? 1 : 'ok'),
  next: (cur, x) => cur + x,
  pick: (r, cur, w) => (w === 0 ? r.pick([0, -1, -2, -5]) : w === 1 ? 50 - cur + r.int(1, 15) : cur >= 50 ? null : r.int(1, Math.min(12, 50 - cur))),
  body: [iff(bin('<=', v('n'), k(0)), [thr('CantidadInvalida')]), iff(bin('>', bin('+', v('hay'), v('n')), k(50)), [thr('SinEspacio')]), ret(bin('+', v('hay'), v('n')))],
  idea: `${c('agrega(hay, n)')} regresa cuántas piezas hay después de agregar ${c('n')}; si ${c('n')} no es positivo lanza ${c('CantidadInvalida')}, y si pasarían de 50 (lo que cabe), ${c('SinEspacio')}.`,
};
const NOTAS: EFam = {
  base: { name: 'ErrorNota', msg: 'nota incorrecta' },
  kids: [{ name: 'NotaNegativa', base: 'ErrorNota', msg: 'nota menor que 0' }, { name: 'NotaAlta', base: 'ErrorNota', msg: 'nota mayor que 100' }],
  f: 'suma', st: 'total', x: 'nota', arr: 'notas', say: ['negativa: ', 'demasiado alta: '],
  init: r => 10 * r.int(0, 3),
  sim: (_cur, x) => (x < 0 ? 0 : x > 100 ? 1 : 'ok'),
  next: (cur, x) => cur + x,
  pick: (r, _cur, w) => (w === 0 ? -5 * r.int(1, 10) : w === 1 ? 100 + 5 * r.int(1, 10) : 5 * r.int(10, 20)),
  body: [iff(bin('<', v('nota'), k(0)), [thr('NotaNegativa')]), iff(bin('>', v('nota'), k(100)), [thr('NotaAlta')]), ret(bin('+', v('total'), v('nota')))],
  idea: `${c('suma(total, nota)')} regresa el total más la nota; si la nota es menor que 0 lanza ${c('NotaNegativa')}, y si es mayor que 100, ${c('NotaAlta')}.`,
};
const FAMS = [BANCO, INVENTARIO, NOTAS];

const fnF = (F: EFam): Func => fn(F.f, 'int', [['int', F.st], ['int', F.x]], F.body);
const progOf = (F: EFam, funcs: Func[], main: Stmt[]): Program => ({ excs: [F.base, ...F.kids], funcs: [fnF(F), ...funcs], main });
const callF = (F: EFam, a: Expr): Stmt => set(F.st, call(F.f, v(F.st), a));
const show = (F: EFam, pre = `${F.st} = `) => print(true, pre, v(F.st));
const kid = (F: EFam, w: 0 | 1) => F.kids[w].name;
/** Datos que dan esos resultados, uno tras otro (el estado cambia con cada uno que regresa). */
function valuesFor(r: Rng, F: EFam, cur: number, ws: Want[]): number[] | null {
  const xs: number[] = [];
  for (const w of ws) { const x = F.pick(r, cur, w); if (x === null || F.sim(cur, x) !== w) return null; xs.push(x); if (w === 'ok') cur = F.next(cur, x); }
  return xs;
}
/** Resultados al azar con al menos una excepción y una llamada que regresa. */
function outcomes(r: Rng, n: number, need: Want[] = []): Want[] {
  for (let t = 0; t < 50; t++) {
    const ws = Array.from({ length: n }, () => r.pick(['ok', 'ok', 0, 1] as Want[]));
    if (ws.includes('ok') && ws.some(w => w !== 'ok') && need.every(w => ws.includes(w))) return ws;
  }
  return need.length ? [...need, ...Array.from({ length: Math.max(0, n - need.length) }, () => 'ok' as Want)].slice(0, n) : ['ok', 1, ...Array.from({ length: n - 2 }, () => 'ok' as Want)];
}
const label = (x: Catch) => `catch (${x.ex ?? 'Exception'} ${x.v})`;
/** El catch como se escribe en cada lenguaje (C muestra el de C++). */
const labelIn = (x: Catch) => ({ cpp: x.ex ? `catch (const ${x.ex} &${x.v})` : `catch (const exception &${x.v})`, py: `except ${x.ex ?? 'Exception'} as ${x.v}` });
const HIER = (F: EFam) => `${c(F.kids[0].name)} y ${c(F.kids[1].name)} heredan de ${c(F.base.name)}, que hereda de la clase de excepciones del lenguaje (${c('exception')} en C++, ${c('RuntimeException')} en Java, ${c('Exception')} en Python); cada una redefine su mensaje (${c('what()')}, ${c('getMessage()')}, ${c('__str__')}).`;
const SYNTAX = `Se lanza con ${c('throw X();')} en C++, ${c('throw new X();')} en Java y ${c('raise X()')} en Python. En cuanto se lanza, la función deja de ejecutarse (no llega a su ${c('return')}, así que la asignación que esperaba su valor no se hace) y se busca un ${c('catch')}: primero en el ${c('try')} que la encierra, en orden, y el primero cuya clase es la de la excepción o una de sus bases la atrapa. Después del ${c('catch')}, el programa sigue con lo que va después del ${c('try')}.`;
const RETHROW = `Dentro de un ${c('catch')}, ${c('throw;')} (C++), ${c('throw e;')} (Java) o ${c('raise')} (Python) vuelve a lanzar la misma excepción, para que la atrape quien llamó a la función.`;
const FINALLY = `El ${c('finally')} se ejecuta siempre al salir del ${c('try')}: si todo salió bien, si un ${c('catch')} atrapó la excepción y también si la excepción sigue hacia afuera. C++ no tiene ${c('finally')}: el listado lo escribe con un ${c('catch (...)')} que ejecuta ese bloque y vuelve a lanzar la excepción, y lo repite después del ${c('try')}.`;
const PROPAGATE = `Si la función donde se lanza no tiene un ${c('try')} que la atrape, termina ahí y la excepción sigue en la que la llamó, y así hasta ${c('main')}; si nadie la atrapa, el programa se detiene con un error.`;

const outOf = (p: Program, opts: RunOptions = {}): string | null => { try { return run(p, opts).out.replace(/\n+$/, ''); } catch { return null; } };
/** El programa sin excepciones: cada throw de la función regresa el estado como estaba (trampa). */
const noThrow = (p: Program, F: EFam): Program => ({ ...p, funcs: p.funcs.map(f => (f.name === F.f ? { ...f, body: f.body.map(s => (s.k === 'if' ? { ...s, then: [ret(v(F.st))] } : s)) } : f)) });

// ── ex-trace ───────────────────────────────────────────────────────────────────────────────────────

interface TScene { F: EFam; p: Program; level: number; text: string[]; traps: { prog: Program; message: string }[] }

/** El catch propio de una hija (con el dato que no se pudo usar) o el de la base (o de cualquiera) con el mensaje. */
const kidCatch = (F: EFam, w: 0 | 1, x: Expr): Catch => ctch(kid(F, w), [print(true, F.say[w], x)]);
const baseCatch = (F: EFam, pre = 'error: ', any = false): Catch => ctch(any ? null : F.base.name, [pexc(pre)]);

function trace0(r: Rng, F: EFam): TScene | null {
  const init = F.init(r);
  const ws = r.pick([['ok', 'ok'], ['ok', 0], ['ok', 1], [0, 'ok'], [1, 'ok'], [1, 0]] as Want[][]);
  const xs = valuesFor(r, F, init, ws);
  if (!xs) return null;
  const main: Stmt[] = [decl('int', [F.st, k(init)]), print(true, 'inicio'), tryS([callF(F, k(xs[0])), show(F), callF(F, k(xs[1])), show(F)], [baseCatch(F)]), show(F, `fin: ${F.st} = `)];
  const p = progOf(F, [], main);
  return {
    F, p, level: 0,
    text: [`${c('main')} llama dos veces a ${c(F.f)} dentro de un ${c('try')}; su ${c('catch')} es de ${c(F.base.name)}, así que atrapa a las dos hijas.`],
    traps: [
      { prog: noThrow(p, F), message: 'Esa sería la salida si, al lanzarse la excepción, el programa siguiera con la siguiente instrucción como si nada. En cuanto se lanza, lo que falta del try ya no se ejecuta y se salta al catch.' },
      { prog: { ...p, main: main.slice(0, -1) }, message: `Esa sería la salida si el programa terminara al atrapar la excepción: después del ${c('catch')} sigue con lo que va después del ${c('try')}.` },
    ],
  };
}

function trace1(r: Rng, F: EFam): TScene | null {
  const init = F.init(r), n = r.int(3, 4);
  const xs = valuesFor(r, F, init, outcomes(r, n));
  if (!xs) return null;
  const w = r.int(0, 1) as 0 | 1, i = v('i'), x = at(F.arr, i);
  const form = r.int(0, 2);
  const catches = form === 0 ? [kidCatch(F, w, x), baseCatch(F)] : form === 1 ? [kidCatch(F, 0, x), kidCatch(F, 1, x)] : [kidCatch(F, w, x), baseCatch(F, 'error: ', true)];
  const main: Stmt[] = [{ k: 'arr', name: F.arr, init: xs } as Stmt, decl('int', [F.st, k(init)]), loop('i', k(0), '<', k(n), [tryS([callF(F, x), show(F)], catches)]), show(F, `final: ${F.st} = `)];
  const p = progOf(F, [], main);
  const traps = [{ prog: noThrow(p, F), message: 'Esa sería la salida si, al lanzarse la excepción, el programa siguiera con la siguiente instrucción como si nada. En cuanto se lanza, la asignación no se hace, lo que falta del try ya no se ejecuta y se salta al catch.' }];
  if (form !== 1) traps.push({ prog: { ...p, main: main.map(s => (s.k === 'for' ? { ...s, body: [tryS([callF(F, x), show(F)], catches.slice(1))] } : s)) }, message: `Esa sería la salida si el ${c('catch')} de ${c(catches[1].ex ?? 'cualquier excepción')} atrapara también a ${c(kid(F, w))}. Se usa el primero que coincide, y el de ${c(kid(F, w))} va antes.` });
  return {
    F, p, level: 1,
    text: [`El ${c('try')} está dentro del ciclo: si un dato lanza una excepción, se atrapa, y el ciclo sigue con el siguiente dato.`, form === 1 ? `Hay un ${c('catch')} para cada hija.` : `El primer ${c('catch')} es de ${c(kid(F, w))}; el segundo, de ${form === 0 ? c(F.base.name) : 'cualquier excepción'}, atrapa las demás.`],
    traps,
  };
}

function trace2(r: Rng, F: EFam): TScene | null {
  const init = F.init(r), g = `${F.f}Dos`;
  // dos o tres llamadas a la función de en medio, cada una con dos datos
  const m = r.int(2, 3);
  let cur = init;
  const pairs: number[][] = [];
  let thrown = false;
  for (let j = 0; j < m; j++) {
    const ws = r.pick([['ok', 'ok'], ['ok', 0], ['ok', 1], [0, 'ok'], [1, 'ok']] as Want[][]);
    const xs = valuesFor(r, F, cur, ws);
    if (!xs) return null;
    pairs.push(xs);
    if (ws.every(w => w === 'ok')) cur = F.next(F.next(cur, xs[0]), xs[1]); else thrown = true;
  }
  if (!thrown) return null;
  const mid = fn(g, 'int', [['int', F.st], ['int', 'a'], ['int', 'b']], [callF(F, v('a')), show(F, 'primero: '), callF(F, v('b')), show(F, 'segundo: '), ret(v(F.st))]);
  const w = r.int(0, 1) as 0 | 1;
  const catches = [ctch(kid(F, w), [pexc('aviso: ')]), baseCatch(F)];
  const main: Stmt[] = [decl('int', [F.st, k(init)]), ...pairs.map(xs => tryS([set(F.st, call(g, v(F.st), k(xs[0]), k(xs[1]))), show(F)], catches)), show(F, `final: ${F.st} = `)];
  const p = progOf(F, [mid], main);
  return {
    F, p, level: 2,
    text: [`${c(g)} llama dos veces a ${c(F.f)} sin ${c('try')}: si una lanza una excepción, ${c(g)} termina ahí (no llega a su ${c('return')}) y la excepción sigue en ${c('main')}. Lo que ${c(g)} cambió en su parámetro ${c(F.st)} se pierde: es una copia, y ${c(`${F.st} = ${g}(…)`)} no se hace.`, PROPAGATE],
    traps: [{ prog: noThrow(p, F), message: `Esa sería la salida si, al lanzarse la excepción, ${c(g)} siguiera como si nada. En cuanto se lanza, ${c(g)} termina y la excepción llega al ${c('try')} de ${c('main')}.` }],
  };
}

function trace3(r: Rng, F: EFam): TScene | null {
  const init = F.init(r), n = r.int(3, 4);
  const xs = valuesFor(r, F, init, outcomes(r, n, [0, 1]));
  if (!xs) return null;
  const w = r.int(0, 1) as 0 | 1, g = 'intenta';
  const mid = fn(g, 'int', [['int', F.st], ['int', F.x]], [
    tryS([callF(F, v(F.x)), print(true, 'ok ', v(F.x))], [ctch(kid(F, w), [print(true, F.say[w], v(F.x))]), ctch(F.base.name, [pexc('se pasa: '), rethrow()])], [print(true, 'revisado ', v(F.x))]),
    ret(v(F.st)),
  ]);
  const i = v('i');
  const any = r.bool();
  const main: Stmt[] = [{ k: 'arr', name: F.arr, init: xs } as Stmt, decl('int', [F.st, k(init)]), loop('i', k(0), '<', k(n), [tryS([set(F.st, call(g, v(F.st), at(F.arr, i)))], [baseCatch(F, 'main: ', any)])]), show(F, `final: ${F.st} = `)];
  const p = progOf(F, [mid], main);
  const strip = (body: (x: Stmt) => Stmt) => ({ ...p, funcs: p.funcs.map(f => (f.name === g ? { ...f, body: f.body.map(body) } : f)) });
  return {
    F, p, level: 3,
    text: [`${c(g)} atrapa ${c(kid(F, w))} (y el dato se ignora); el ${c('catch')} de ${c(F.base.name)} atrapa la otra, imprime su mensaje y la vuelve a lanzar, así que también llega a ${c('main')}.`, RETHROW, FINALLY],
    traps: [
      { prog: strip(s => (s.k === 'try' ? { ...s, fin: undefined } as Stmt : s)), message: `Esa sería la salida sin el ${c('finally')}. Se ejecuta siempre al salir del ${c('try')}: si todo salió bien, si se atrapó la excepción y también si sale hacia ${c('main')}.` },
      { prog: strip(s => (s.k === 'try' ? { ...s, catches: s.catches.map(x => ({ ...x, body: x.body.filter(y => y.k !== 'rethrow') })) } as Stmt : s)), message: `Esa sería la salida si el ${c('catch')} de ${c(F.base.name)} no volviera a lanzar la excepción. Con ${c('throw;')} (${c('raise')} en Python) sigue hacia ${c('main')}, y ${c(g)} no llega a su ${c('return')}.` },
    ],
  };
}

function traceEx(r: Rng, d: number, base: Base): Exercise | null {
  const F = r.pick(FAMS);
  const s = [trace0, trace1, trace2, trace3][d](r, F);
  if (!s) return null;
  const out = outOf(s.p);
  if (out === null || out.split('\n').length > 16) return null;
  const traps = s.traps.flatMap(t => { const e = outOf(t.prog); return e === null || e === out ? [] : [{ expected: e, message: t.message }]; });
  const ex = outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: s.p,
    hints: [`¿Con qué datos lanza ${c(F.f)} una excepción, y de qué clase?`, `Cuando se lanza, lo que falta del ${c('try')} (y de las funciones de en medio) ya no se ejecuta: ¿qué ${c('catch')} la atrapa, y qué sigue después?`],
    steps: res => [
      { text: [F.idea, HIER(F)].join(' ') },
      { text: [SYNTAX, ...s.text].join(' ') },
      callsStep(`Llamadas, con lo que regresa cada una (o la excepción que lanza: entonces no regresa nada):`, res.calls.slice(0, 40) as CallRow[]),
    ],
    traps,
  });
  dropC(ex.code!, NO_C_EX);
  ex.steps = [...ex.steps.filter(x => !x.exec), ...execStep(ex.code!)];
  return ex;
}

export const exTrace: Generator = {
  id: 'ex-trace',
  topic: 'exceptions',
  title: 'Rastreo con excepciones',
  description: 'Salida de programas con una función que lanza excepciones (de dos clases hijas de una base) y try / catch: un try con dos llamadas (básico), un try dentro de un ciclo con dos catch (normal), una función sin try entre main y la que lanza (intermedio) y una función que atrapa una, vuelve a lanzar la otra y tiene finally (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = traceEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = traceEx(r, 0, base); if (ex) return ex; }
  },
};

// ── ex-catch ───────────────────────────────────────────────────────────────────────────────────────

/** Los catch de un try en orden válido (de la hija a la base y al de cualquier excepción), al menos uno. */
function catchSet(r: Rng, F: EFam, pool: (string | null)[], n: number): (string | null)[] {
  const rank = (x: string | null) => (x === null ? 2 : x === F.base.name ? 1 : 0);
  for (let t = 0; t < 40; t++) {
    const xs = r.shuffle(pool).slice(0, n).sort((a, b) => rank(a) - rank(b));
    if (xs.length) return xs;
  }
  return [F.base.name];
}

interface Where { fn: string; c: Catch }

function catchEx(r: Rng, d: number, base: Base): Exercise | null {
  const F = r.pick(FAMS);
  const init = F.init(r), w = r.int(0, 1) as 0 | 1;
  const x = F.pick(r, init, w);
  if (x === null) return null;
  const B = F.base.name, K = F.kids.map(y => y.name);
  const mk = (ex: string | null, who: string) => ctch(ex, [pexc(`${who}: `)]);
  const funcs: Func[] = [];
  let main: Stmt[];
  const all: Where[] = [];
  const g = 'procesa';
  let finText = '';
  if (d <= 1) {
    // (0.86.0) En el normal, los cuatro casos con la misma probabilidad: la atrapa el primer catch, uno después del de
    // la otra hija, el de la base o el de cualquier excepción (antes, casi la mitad eran del primero).
    const Kx = K[w], Ko = K[1 - w];
    const sc = r.pick(['first', 'later', 'base', 'any'] as const);
    const set0: (string | null)[] = d === 0 ? catchSet(r, F, [K[0], K[1], B], r.int(1, 2))
      : sc === 'first' ? r.pick([[Kx, Ko], [Kx, B], [Kx, Ko, B], [Kx, null], [Kx, B, null]])
      : sc === 'later' ? r.pick([[Ko, Kx], [Ko, Kx, B], [Ko, Kx, null]])
      : sc === 'base' ? r.pick([[Ko, B], [Ko, B, null]])
      : [Ko, null];
    const cs = set0.map(ex => mk(ex, 'main'));
    cs.forEach(cc => all.push({ fn: 'main', c: cc }));
    main = [decl('int', [F.st, k(init)]), tryS([callF(F, k(x)), show(F)], cs), print(true, 'fin')];
  } else {
    const inner = mk(r.bool(0.45) ? r.pick([K[w], B]) : K[1 - w], g);
    const fin = d === 3 && r.bool(0.7) ? [print(true, 'fin de procesa')] : undefined;
    if (fin) finText = ` El ${c('finally')} de ${c(g)} se ejecuta en cualquier caso, pero no atrapa la excepción: solo los ${c('catch')} la atrapan.`;
    funcs.push(fn(g, 'int', [['int', F.st], ['int', F.x]], [tryS([callF(F, v(F.x)), print(true, 'listo')], [inner], fin), ret(v(F.st))]));
    all.push({ fn: g, c: inner });
    const set1 = catchSet(r, F, [K[0], K[1], B, ...(d === 3 ? [null] : [])], r.int(1, 2));
    const cs = set1.map(ex => mk(ex, 'main'));
    cs.forEach(cc => all.push({ fn: 'main', c: cc }));
    main = [decl('int', [F.st, k(init)]), tryS([set(F.st, call(g, v(F.st), k(x))), show(F)], cs), print(true, 'fin')];
  }
  const p = progOf(F, funcs, main);
  // Quién la atrapa: el primer paso del rastreo en la línea de un catch.
  const set_ = new Set<object>(all.map(y => y.c));
  let hit: Catch | null = null, stops = false;
  try { run(p, { onStep: e => { if (!hit && e.k === 'note' && set_.has(e.s)) hit = e.s as Catch; } }); } catch (e) { if (e instanceof Uncaught) stops = true; else return null; }
  if (!hit && !stops) return null;
  const X = K[w];
  const NONE = 'Ninguno: el programa se detiene con un error';
  const optLabel = (y: Where) => `El ${c(label(y.c))} de ${c(y.fn)}${y.c.ex === null ? ' (cualquier excepción)' : ''}`;
  const optIn = (y: Where) => { const L = labelIn(y.c), any = y.c.ex === null ? ' (cualquier excepción)' : ''; return { cpp: `El ${c(L.cpp)} de ${c(y.fn)}${any}`, py: `El ${c(L.py)} de ${c(y.fn)}${any}` }; };
  const cands: { id: string; text: string; ok: boolean; lang?: { cpp: string; py: string } }[] = all.map((y, i) => ({ id: `c${i}`, text: optLabel(y), ok: y.c === hit, lang: optIn(y) }));
  cands.push({ id: 'none', text: NONE, ok: stops });
  // (una idea equivocada frecuente: la función que la lanza no la atrapa, porque no tiene try)
  cands.push({ id: 'self', text: `La atrapa ${c(F.f)}, la función que la lanza`, ok: false });
  if (d === 3 && funcs[0] && (funcs[0].body[0] as { fin?: Stmt[] }).fin) cands.push({ id: 'fin', text: `El ${c('finally')} de ${c(g)}`, ok: false, lang: { cpp: `El bloque que hace de ${c('finally')} en ${c(g)} (${c('catch (...)')})`, py: `El ${c('finally')} de ${c(g)}` } });
  // A lo más cuatro opciones: la correcta y otras al azar.
  const right = cands.find(y => y.ok)!;
  const picked = r.shuffle([right, ...r.shuffle(cands.filter(y => !y.ok)).slice(0, 3)]);
  const options: ChoiceOption[] = picked.map((y, i) => ({ id: 'abcd'[i], label: y.text, ...(y.lang ? { langLabel: { cpp: y.lang.cpp, c: y.lang.cpp, py: y.lang.py } } : {}) }));
  const correct = options[picked.indexOf(right)].id;
  // La tabla: cada catch en el orden en que se revisan (primero los de la función donde se lanza la excepción).
  const order = [...all.filter(y => y.fn !== 'main'), ...all.filter(y => y.fn === 'main')];
  let found = false;
  const rows = order.map(y => {
    let why: string, yes = 'No';
    if (found) why = 'No se revisa: ya la atrapó uno de antes.';
    else if (y.c.ex === null) { why = 'Sí: atrapa cualquier excepción.'; yes = 'Sí'; }
    else if (y.c.ex === X) { why = 'Sí: es la misma clase.'; yes = 'Sí'; }
    else if (y.c.ex === B) { why = `Sí: ${c(X)} hereda de ${c(B)}.`; yes = 'Sí'; }
    else why = `No: ${c(X)} no es ${c(y.c.ex)} ni hereda de ella.`;
    if (yes === 'Sí') found = true;
    return [`${c(label(y.c))} de ${c(y.fn)}`, yes, why];
  });
  const table: TableSpec = { head: ['Bloque', `¿Atrapa ${X}?`, '¿Por qué?'], rows };
  const code = dropC(listingOf(p), NO_C_EX);
  const call0 = `${F.f}(${init}, ${x})`;
  const where = funcs.length ? `${c(F.f)} la lanza dentro de ${c(g)}: primero se revisan los ${c('catch')} del ${c('try')} de ${c(g)} y, si ninguno coincide, ${c(g)} termina y se revisan los de ${c('main')}.` : `${c(F.f)} la lanza dentro del ${c('try')} de ${c('main')}: se revisan sus ${c('catch')} en orden.`;
  const steps: Step[] = [
    { text: [F.idea, HIER(F)].join(' ') },
    { text: `${c(call0)} lanza ${c(X)}. ${where} El primero cuya clase es ${c(X)} o una de sus bases la atrapa (un ${c('catch')} de cualquier excepción es ${c('catch (const exception &e)')} en C++, ${c('catch (Exception e)')} en Java y ${c('except Exception')} en Python).${finText} ${stops ? `Ninguno la atrapa: el programa se detiene con un error (en C++, «terminate called after throwing an instance of '${X}'»; en Java, «Exception in thread "main" ${X}»; en Python, el rastreo con ${c(X)}).` : ''}`.trim(), table },
    ...execStep(code),
  ];
  return {
    ...base,
    prompt: `¿Qué bloque atrapa la excepción que lanza ${c(call0)}?`,
    given: [`${c(K[0])} y ${c(K[1])} heredan de ${c(B)}.`],
    code,
    answer: { kind: 'choice', options, correct },
    answerTex: `\\text{${stops ? 'Ninguno' : `catch (${(hit as Catch | null)?.ex ?? 'Exception'})`}}`,
    hints: [`¿Qué excepción lanza ${c(call0)}?`, `Revisa los ${c('catch')} en orden, empezando por el ${c('try')} más cercano a donde se lanza: atrapa el primero de esa clase o de una base.`],
    steps,
  };
}

export const exCatch: Generator = {
  id: 'ex-catch',
  topic: 'exceptions',
  title: '¿Qué catch la atrapa?',
  description: 'Elegir qué bloque catch atrapa la excepción que lanza una llamada, según su clase y las de los catch, o si ninguno y el programa se detiene: uno o dos catch en main (básico), dos o tres, entre ellos quizá el de cualquier excepción (normal), también un catch en la función de en medio (intermedio) y con finally (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = catchEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = catchEx(r, 0, base); if (ex) return ex; }
  },
};

// ── ex-errors ──────────────────────────────────────────────────────────────────────────────────────

type Kind = 'ok' | 'noCatch' | 'outside' | 'order';
const KIND_LABEL = (F: EFam, anyB: boolean): Record<Kind, string> => ({
  ok: 'No tiene errores: imprime lo esperado',
  noCatch: `Ningún ${c('catch')} atrapa ${c(F.kids[0].name)}: el programa se detiene con un error`,
  outside: `El ${c('try')} encierra todo el ciclo: la primera excepción lo termina y los demás datos ya no se procesan`,
  order: `El ${c('catch')} de ${anyB ? 'cualquier excepción' : c(F.base.name)} va antes que el de ${c(F.kids[1].name)}: ese nunca se usa (en Java no compila)`,
});

function errorKind(r: Rng, d: number): Kind { return r.bool(1 / 6) ? 'ok' : r.pick((d === 0 ? ['noCatch', 'outside'] : ['noCatch', 'outside', 'order']) as Kind[]); }

function errorsEx(r: Rng, d: number, base: Base, kind: Kind): Exercise | null {
  const F = r.pick(FAMS);
  const init = F.init(r), n = [4, 4, 5, 6][d];
  // (difícil) a veces el segundo catch es el de cualquier excepción en lugar del de la base
  const anyB = d === 3 && r.bool();
  const ws = outcomes(r, n, [0, 1]);
  // la primera excepción no es el último dato (si no, encerrar el ciclo no cambiaría nada)
  if (ws.findIndex(w => w !== 'ok') >= n - 1) return null;
  const xs = valuesFor(r, F, init, ws);
  if (!xs) return null;
  const i = v('i'), x = at(F.arr, i);
  // (el catch no usa el dato montos[i]: si el try encierra el ciclo, i ya no existe en el catch)
  const good = [ctch(kid(F, 1), [pexc('aviso: ')]), baseCatch(F, 'error: ', anyB)];
  const body = [callF(F, x), show(F)];
  const mainOf = (loopBody: Stmt[], wrap?: Catch[]): Stmt[] => {
    const lp = loop('i', k(0), '<', k(n), loopBody);
    return [{ k: 'arr', name: F.arr, init: xs } as Stmt, decl('int', [F.st, k(init)]), ...(wrap ? [tryS([lp], wrap)] : [lp]), show(F, `final: ${F.st} = `)];
  };
  const gp = progOf(F, [], mainOf([tryS(body, good)]));
  const gout = outOf(gp);
  if (gout === null || gout.split('\n').length > 12) return null;
  const bp = kind === 'ok' ? gp : kind === 'noCatch' ? progOf(F, [], mainOf([tryS(body, [good[0]])])) : kind === 'outside' ? progOf(F, [], mainOf(body, good)) : progOf(F, [], mainOf([tryS(body, [good[1], good[0]])]));
  // El programa con el error: se detiene (noCatch) o imprime otra cosa.
  let bout: string | null = null, stopped = false;
  try { bout = run(bp, { lateCatch: true }).out.replace(/\n+$/, ''); } catch (e) { if (e instanceof Uncaught) stopped = true; else if (!(e instanceof InvalidProgram)) throw e; else return null; }
  if (kind === 'ok' ? bout !== gout : kind === 'noCatch' ? !stopped : bout === null || bout === gout) return null;
  const L = KIND_LABEL(F, anyB);
  const others = r.shuffle((Object.keys(L) as Kind[]).filter(y => y !== kind && (d > 0 || y !== 'order'))).slice(0, 3);
  const all = r.shuffle([kind, ...others]);
  const options: ChoiceOption[] = all.map((y, j) => ({ id: 'abcd'[j], label: L[y] }));
  const code = dropC(listingOf(bp), NO_C_EX);
  const K0 = F.kids[0].name, K1 = F.kids[1].name, B = F.base.name, BB = anyB ? 'cualquier excepción' : c(B);
  const firstBad = ws.findIndex(w => w !== 'ok');
  const explain: Record<Kind, string> = {
    ok: `El programa está bien. ${F.idea} El ${c('try')} está dentro del ciclo: cada dato que lanza una excepción se atrapa (${c(K1)} con su propio ${c('catch')}; ${c(K0)}, con el de ${BB}) y el ciclo sigue con el siguiente.`,
    noCatch: `El único ${c('catch')} es de ${c(K1)}, y ${c(F.f)} también lanza ${c(K0)} (con ${c(String(xs[ws.indexOf(0)]))}): esa no la atrapa nadie, así que sale de ${c('main')} y el programa se detiene con un error. Falta un ${c('catch')} de ${c(K0)} o de la base, ${c(B)} (o de cualquier excepción), después del de ${c(K1)}.`,
    outside: `El ${c('try')} encierra todo el ${c('for')}: con la primera excepción (el dato ${c(String(xs[firstBad]))}) se sale del ciclo para ir al ${c('catch')}, y después se sigue con lo que va después del ${c('try')}: los datos que faltaban ya no se procesan. Para que cada dato tenga su oportunidad, el ${c('try')} va dentro del ciclo.`,
    order: `Se usa el primer ${c('catch')} que coincide, y el de ${BB} atrapa también a ${c(K1)}${anyB ? '' : ' (es su hija)'}: el de ${c(K1)}, que va después, nunca se usa. En Java no compila («exception ${K1} has already been caught»); en C++ compila con un aviso y en Python sin aviso, pero con ${c(K1)} se imprime ${c('error: ')} en lugar de ${c('aviso: ')}. El ${c('catch')} más específico va antes que el más general.`,
  };
  const steps: Step[] = [{ text: explain[kind] }];
  if (kind === 'ok') steps.push(...execStep(code));
  else steps.push({ text: 'El programa corregido, que imprime lo esperado:', code: dropC(listingOf(gp), NO_C_EX) }, callsStep('Llamadas del programa corregido, con lo que regresa cada una (o la excepción que lanza):', run(gp).calls.slice(0, 40) as CallRow[]));
  return {
    ...base,
    prompt: '¿Qué error tiene el programa?',
    given: [`${c(K0)} y ${c(K1)} heredan de ${c(B)}. El programa debería imprimir estos renglones:`, ...gout.split('\n').map(c)],
    code,
    answer: { kind: 'choice', options, correct: options[all.indexOf(kind)].id },
    answerTex: `\\text{${L[kind].replace(/:.*$/, '').replace(/`/g, '')}}`,
    hints: [`¿Con qué datos lanza ${c(F.f)} una excepción, y de qué clase? ¿Hay un ${c('catch')} que la atrape?`, `¿Dónde empieza y termina el ${c('try')}? ¿En qué orden están los ${c('catch')}?`],
    steps,
  };
}

export const exErrors: Generator = {
  id: 'ex-errors',
  topic: 'exceptions',
  title: 'Errores con excepciones',
  description: 'Identificar el error de un programa que procesa una lista de datos con una función que lanza excepciones: falta un catch y el programa se detiene, el try encierra todo el ciclo y la primera excepción lo termina, o (desde el nivel normal) el catch de la base va antes que el de la hija y este nunca se usa; o ver que no tiene.',
  generate(r, d, seed) {
    const base = meta(this, seed, d), kind = errorKind(r, d);
    for (;;) { const ex = errorsEx(r, d, base, kind); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1), kind = errorKind(r, 0);
    for (;;) { const ex = errorsEx(r, 0, base, kind); if (ex) return ex; }
  },
};

export const exceptionGenerators: readonly Generator[] = [exTrace, exCatch, exErrors];
// (exportado para pruebas)
export const _test = { FAMS, noThrow };
