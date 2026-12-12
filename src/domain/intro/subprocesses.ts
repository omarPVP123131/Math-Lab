// Subprocesos (Introducción a la programación, Unidad 4, desde 0.58.0).
//  · is-call: qué escribe un algoritmo que llama a funciones con los datos dados. Básico: una Funcion con una
//    fórmula. Normal: con un Si adentro. Intermedio: con un ciclo adentro, o llamada dentro de un ciclo.
//    Difícil: SubProceso que escribe, llamadas anidadas, parámetro que se modifica (paso por valor). La
//    solución es la tabla de llamadas con lo que recibe y regresa cada una.
//  · is-params: parámetros y argumentos. Básico: qué valor recibe un parámetro en una llamada. Normal: los
//    argumentos se asignan por posición, no por nombre. Intermedio: paso por valor (lo que la función le hace a
//    su parámetro no cambia la variable). Difícil: cuál instrucción usa bien las funciones (número de
//    argumentos, un SubProceso no regresa valor, no se le asigna a una llamada).
//  · is-write: completar un subproceso: la fórmula de resultado, la llamada en el algoritmo principal, el
//    límite o el valor inicial de un ciclo dentro de la función, la condición de un Si. Cada opción
//    equivocada se refuta ejecutándola con datos de prueba.
import type { Exercise, Generator, Step } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { bin, call, decl, exec, int, neg, print, read, ret, run, set, v, type Expr, type Func, type Program, type Stmt } from '../programming/lang';
import { emitPseudo } from '../programming/pseudo';
import { outputTex } from '../programming/shared';
import { blankChoice, c, callsTable, followExercise, introChoice, introListing, list, numberedLines, typed, type Base } from './shared';
import { si } from './programs';

type Lvl = 1 | 2 | 3 | 4;
const lvlOf = (d: number) => (d + 1) as Lvl;

const lt = (a: Expr, b: Expr) => bin('<', a, b), gt = (a: Expr, b: Expr) => bin('>', a, b), ge = (a: Expr, b: Expr) => bin('>=', a, b);
const eq = (a: Expr, b: Expr) => bin('==', a, b), ne = (a: Expr, b: Expr) => bin('!=', a, b);
const add = (a: Expr, b: Expr) => bin('+', a, b), sub = (a: Expr, b: Expr) => bin('-', a, b), mul = (a: Expr, b: Expr) => bin('*', a, b);
const md = (a: Expr, b: Expr) => bin('%', a, b), dv = (a: Expr, b: Expr) => bin('/', a, b);
const n_ = int;
const D = (...names: string[]): Stmt => decl('int', ...names.map(x => [x] as [string]));
/** Funcion que regresa un entero. */
const F = (name: string, params: string[], body: Stmt[]): Func => ({ name, ret: 'int', params: params.map(p => ({ t: 'int', name: p })), body });
/** SubProceso (no regresa nada). */
const S = (name: string, params: string[], body: Stmt[]): Func => ({ name, ret: 'void', params: params.map(p => ({ t: 'int', name: p })), body });
const P = (name: string, from: Expr, to: Expr, body: Stmt[]): Stmt => ({ k: 'for', init: set(name, from), c: bin('<=', v(name), to), upd: { k: 'step', name, op: '++' }, body });
const W = (cnd: Expr, body: Stmt[]): Stmt => ({ k: 'while', c: cnd, body });

// ── Funciones del banco ─────────────────────────────────────────────────────────
const fArea = F('area', ['base', 'alto'], [ret(mul(v('base'), v('alto')))]);
const fResta = F('resta', ['a', 'b'], [ret(sub(v('a'), v('b')))]);
const fMayor = F('mayor', ['a', 'b'], [D('m'), si(gt(v('a'), v('b')), [set('m', v('a'))], [set('m', v('b'))]), ret(v('m'))]);
const fAbs = F('absoluto', ['x'], [si(lt(v('x'), n_(0)), [set('x', neg(v('x')))]), ret(v('x'))]);
const fPar = F('esPar', ['n'], [D('r'), si(eq(md(v('n'), n_(2)), n_(0)), [set('r', n_(1))], [set('r', n_(0))]), ret(v('r'))]);
const fDesc = F('descuento', ['precio', 'porc'], [ret(sub(v('precio'), dv(mul(v('precio'), v('porc')), n_(100))))]);
const fFact = F('factorial', ['n'], [D('k', 'f'), set('f', n_(1)), P('k', n_(1), v('n'), [set('f', mul(v('f'), v('k')))]), ret(v('f'))]);
const fSuma = F('sumaHasta', ['n'], [D('k', 's'), set('s', n_(0)), P('k', n_(1), v('n'), [set('s', add(v('s'), v('k')))]), ret(v('s'))]);
const fPot = F('potencia', ['b', 'e'], [D('k', 'p'), set('p', n_(1)), P('k', n_(1), v('e'), [set('p', mul(v('p'), v('b')))]), ret(v('p'))]);
const fCifras = F('cifras', ['n'], [D('c'), set('c', n_(0)), W(gt(v('n'), n_(0)), [set('n', dv(v('n'), n_(10))), set('c', add(v('c'), n_(1)))]), ret(v('c'))]);
const sLinea = S('linea', ['n'], [D('k'), P('k', n_(1), v('n'), [print(false, '*')]), print(true, '')]);
const fSig = F('siguiente', ['n'], [set('n', add(v('n'), n_(1))), ret(mul(v('n'), n_(2)))]);
const sMuestra = S('muestra', ['a', 'b'], [print(true, v('a'), ' - ', v('b'))]);
const fMcd = F('mcd', ['a', 'b'], [D('r'), W(ne(v('b'), n_(0)), [set('r', md(v('a'), v('b'))), set('a', v('b')), set('b', v('r'))]), ret(v('a'))]);
const fDoble = (k: number) => F(k === 2 ? 'doble' : 'triple', ['x'], [ret(mul(n_(k), v('x')))]);

const prog = (funcs: Func[], main: Stmt[]): Program => ({ funcs, main });

// ── is-call ────────────────────────────────────────────────────────────────────

interface CallItem { name: string; story: string; p: Program; input: number[]; hint: string }

function callItems(r: Rng, lvl: Lvl): CallItem[] {
  const out: CallItem[] = [];
  if (lvl === 1) {
    const k = r.pick([2, 3]), f = fDoble(k);
    out.push({
      name: 'Multiplica', story: `usa la función ${c(f.name)}`, input: [r.int(2, 12)],
      p: prog([f], [D('n'), read('n'), print(true, call(f.name, v('n'))), print(true, call(f.name, add(v('n'), n_(1))))]),
      hint: `La segunda llamada recibe ${c('n + 1')}: primero se calcula ese valor y después se llama.`,
    });
    out.push({
      name: 'Rectangulo', story: `calcula el área de un rectángulo con la función ${c('area')}`, input: [r.int(2, 9), r.int(2, 9)],
      p: prog([fArea], [D('x', 'y'), read('x'), read('y'), print(true, 'Area: ', call('area', v('x'), v('y'))), print(true, 'Doble: ', call('area', mul(n_(2), v('x')), v('y')))]),
      hint: `${c('base')} recibe el primer argumento y ${c('alto')} el segundo.`,
    });
    let x = r.int(2, 15), y = r.int(2, 15); while (x === y) y = r.int(2, 15);
    out.push({
      name: 'Restas', story: `usa la función ${c('resta')} dos veces`, input: [x, y],
      p: prog([fResta], [D('x', 'y'), read('x'), read('y'), print(true, call('resta', v('x'), v('y'))), print(true, call('resta', v('y'), v('x')))]),
      hint: `En ${c('resta(y, x)')} el parámetro ${c('a')} recibe el valor de ${c('y')}: los argumentos van en orden.`,
    });
  } else if (lvl === 2) {
    const xs = [r.int(1, 20), r.int(1, 20), r.int(1, 20)];
    out.push({
      name: 'Mayores', story: `usa la función ${c('mayor')}`, input: xs,
      p: prog([fMayor], [D('x', 'y', 'z'), read('x'), read('y'), read('z'), print(true, call('mayor', v('x'), v('y'))), print(true, call('mayor', v('y'), v('z')))]),
      hint: `${c('mayor(a, b)')} regresa el más grande de sus dos parámetros.`,
    });
    out.push({
      name: 'Absoluto', story: `usa la función ${c('absoluto')}, que cambia el signo de un número negativo`, input: [-r.int(2, 30)],
      p: prog([fAbs], [D('n'), read('n'), print(true, call('absoluto', v('n'))), print(true, v('n'))]),
      hint: `${c('x')} recibe una copia del valor de ${c('n')}: cambiar ${c('x')} no cambia ${c('n')}.`,
    });
    out.push({
      name: 'CuentaPares', story: `cuenta cuántos de tres números son pares con la función ${c('esPar')}`, input: [r.int(1, 30), r.int(1, 30), r.int(1, 30)],
      p: prog([fPar], [D('a', 'b', 'c'), read('a'), read('b'), read('c'), print(true, 'Pares: ', add(add(call('esPar', v('a')), call('esPar', v('b'))), call('esPar', v('c'))))]),
      hint: `${c('esPar')} regresa 1 si el número es par y 0 si no: la suma cuenta los pares.`,
    });
    out.push({
      name: 'Descuentos', story: `calcula precios con descuento con la función ${c('descuento')}`, input: [20 * r.int(2, 15)],
      p: prog([fDesc], [D('p'), read('p'), print(true, call('descuento', v('p'), n_(10))), print(true, call('descuento', v('p'), n_(25)))]),
      hint: `${c('porc')} es el porcentaje que se descuenta; ${c('trunc(precio * porc / 100)')} es cuánto se descuenta.`,
    });
  } else if (lvl === 3) {
    const k = r.int(3, 5);
    out.push({
      name: 'Factoriales', story: `escribe una tabla de factoriales con la función ${c('factorial')}`, input: [k],
      p: prog([fFact], [D('n', 'i'), read('n'), P('i', n_(1), v('n'), [print(true, v('i'), ' ', call('factorial', v('i')))])]),
      hint: `${c('factorial(i)')} multiplica 1 × 2 × … × i; se llama una vez en cada vuelta del ciclo.`,
    });
    out.push({
      name: 'Sumas', story: `usa la función ${c('sumaHasta')}, que suma de 1 hasta su parámetro`, input: [r.int(3, 9)],
      p: prog([fSuma], [D('a'), read('a'), print(true, call('sumaHasta', v('a'))), print(true, call('sumaHasta', sub(v('a'), n_(1))))]),
      hint: `${c('sumaHasta(n)')} es 1 + 2 + … + n.`,
    });
    const pairs: [number, number][] = [[2, 3], [3, 2], [2, 4], [4, 2], [2, 5], [5, 2], [3, 4], [4, 3], [3, 1], [5, 3]];
    out.push({
      name: 'Potencias', story: `usa la función ${c('potencia')}`, input: r.pick(pairs),
      p: prog([fPot], [D('x', 'y'), read('x'), read('y'), print(true, call('potencia', v('x'), v('y'))), print(true, call('potencia', v('y'), v('x')))]),
      hint: `${c('potencia(b, e)')} multiplica ${c('b')} por sí mismo ${c('e')} veces; el orden de los argumentos importa.`,
    });
    out.push({
      name: 'Cifras', story: `usa la función ${c('cifras')}, que cuenta las cifras de un número`, input: [r.int(10, 9999)],
      p: prog([fCifras], [D('n'), read('n'), print(true, call('cifras', v('n'))), print(true, call('cifras', mul(v('n'), n_(10)))), print(true, v('n'))]),
      hint: `Cada vuelta del ciclo de ${c('cifras')} le quita una cifra a su copia de ${c('n')}.`,
    });
  } else {
    out.push({
      name: 'Lineas', story: `dibuja con el subproceso ${c('linea')}`, input: [r.int(1, 4), r.int(1, 4)],
      p: prog([sLinea], [D('a', 'b'), read('a'), read('b'), exec('linea', v('a')), exec('linea', v('b')), exec('linea', add(v('a'), v('b')))]),
      hint: `${c('linea(n)')} escribe ${c('n')} asteriscos y cambia de renglón; no regresa nada.`,
    });
    out.push({
      name: 'PorValor', story: `usa la función ${c('siguiente')}, que modifica su parámetro`, input: [r.int(2, 20)],
      p: prog([fSig], [D('n', 'm'), read('n'), set('m', call('siguiente', v('n'))), print(true, v('n'), ' ', v('m'))]),
      hint: `El parámetro ${c('n')} de la función es una copia: la ${c('n')} del algoritmo no cambia.`,
    });
    const xs = [r.int(1, 30), r.int(1, 30), r.int(1, 30)];
    out.push({
      name: 'Anidadas', story: `usa la función ${c('mayor')} dentro de otra llamada`, input: xs,
      p: prog([fMayor], [D('a', 'b', 'c'), read('a'), read('b'), read('c'), print(true, call('mayor', call('mayor', v('a'), v('b')), v('c'))), print(true, call('mayor', v('a'), n_(15)))]),
      hint: 'Primero se calcula la llamada de adentro; su resultado es un argumento de la de afuera.',
    });
    let x = r.int(1, 9), y = r.int(1, 9); while (x === y) y = r.int(1, 9);
    out.push({
      name: 'Muestra', story: `usa el subproceso ${c('muestra')}`, input: [x, y],
      p: prog([sMuestra], [D('x', 'y'), read('x'), read('y'), exec('muestra', v('y'), v('x')), exec('muestra', add(v('x'), v('y')), v('x'))]),
      hint: `${c('a')} recibe el primer argumento, aunque se llame ${c('y')}.`,
    });
    const pairs: [number, number][] = [[12, 18], [20, 8], [36, 24], [15, 25], [42, 30], [16, 40]];
    out.push({
      name: 'MCD', story: `calcula el máximo común divisor y el mínimo común múltiplo con la función ${c('mcd')}`, input: r.pick(pairs),
      p: prog([fMcd], [D('a', 'b'), read('a'), read('b'), print(true, 'MCD: ', call('mcd', v('a'), v('b'))), print(true, 'MCM: ', dv(mul(v('a'), v('b')), call('mcd', v('a'), v('b')))), print(true, v('a'), ' ', v('b'))]),
      hint: `${c('mcd')} cambia sus parámetros (son copias): ${c('a')} y ${c('b')} del algoritmo siguen igual.`,
    });
  }
  return out;
}

/** Copia del programa con los argumentos de cada llamada de dos o más argumentos al revés. */
function swapArgs(p: Program): Program {
  const ex = (e: Expr): Expr => {
    switch (e.k) {
      case 'call': return { ...e, args: (e.args.length >= 2 ? [...e.args].reverse() : e.args).map(ex) };
      case 'bin': return { ...e, a: ex(e.a), b: ex(e.b) };
      case 'neg': case 'not': return { ...e, a: ex(e.a) };
      default: return e;
    }
  };
  const st = (s: Stmt): Stmt => {
    switch (s.k) {
      case 'print': return { ...s, parts: s.parts.map(x => (typeof x === 'string' ? x : ex(x))) };
      case 'set': return { ...s, e: ex(s.e) };
      case 'exec': return { ...s, args: (s.args.length >= 2 ? [...s.args].reverse() : s.args).map(ex) };
      case 'for': return { ...s, body: s.body.map(st) };
      case 'while': case 'do': return { ...s, body: s.body.map(st) };
      case 'if': return { ...s, then: s.then.map(st), ...(s.els ? { els: s.els.map(st) } : {}) };
      default: return s;
    }
  };
  return { ...p, main: p.main.map(st) };
}

const tryOut = (p: Program, input: number[], byRef = false) => { try { return run(p, { input, byRef }).out.replace(/\n+$/, ''); } catch { return null; } };

const CALL_TEXT = `Al llamar a un subproceso, cada parámetro recibe **una copia** del valor del argumento que está en su lugar (el primero al primero, el segundo al segundo). Una ${c('Funcion')} regresa el valor de ${c('resultado')}, que ocupa el lugar de la llamada; un ${c('SubProceso')} solo hace su trabajo (por ejemplo, escribir) y no regresa nada.`;

function callEx(r: Rng, base: Base, d: number): Exercise {
  const lvl = lvlOf(d);
  const it = r.pick(callItems(r, lvl));
  const traps: { expected: string; message: string }[] = [];
  const sw = tryOut(swapArgs(it.p), it.input);
  if (sw) traps.push({ expected: sw, message: 'Los argumentos se asignan a los parámetros por posición: el primer argumento al primer parámetro, aunque se llamen distinto.' });
  const br = tryOut(it.p, it.input, true);
  if (br) traps.push({ expected: br, message: 'El parámetro es una copia del argumento: lo que la función le hace a su parámetro no cambia la variable del algoritmo principal.' });
  return followExercise(base, {
    prompt: `El algoritmo ${it.story}. Si ${typed(it.input)}, ¿qué escribe en la pantalla?`,
    body: it.p, name: it.name, input: it.input, traps,
    hints: [it.hint, 'Para cada llamada, escribe qué valor recibe cada parámetro y qué regresa.'],
    steps: res => {
      const out = res.out.replace(/\n+$/, '');
      const steps: Step[] = [
        { text: CALL_TEXT },
        { text: 'Cada llamada, con los valores que reciben los parámetros, y lo que regresa:', table: callsTable(res.calls) },
        { text: `Así que en la pantalla queda ${c(out.replace(/\n/g, '↵'))}${out.includes('\n') ? ' (↵ es un cambio de renglón)' : ''}.` },
      ];
      return steps;
    },
  });
}

export const isCall: Generator = {
  id: 'is-call',
  topic: 'subprocesses',
  title: '¿Qué escribe? Subprocesos',
  description: 'Qué escribe un algoritmo que llama a funciones y subprocesos con los datos dados: fórmulas, funciones con Si o con ciclos, llamadas dentro de un ciclo, llamadas anidadas, SubProceso que escribe y parámetros que se modifican; la solución es la tabla de llamadas con lo que recibe y regresa cada una.',
  generate(r, d, seed) { return callEx(r, meta(this, seed, d), d); },
  generateBasic(r, seed) { return callEx(r, meta(this, seed, 1), 0); },
};

// ── is-params ──────────────────────────────────────────────────────────────────

const psLines = (p: Program, name: string) => numberedLines(emitPseudo(p, true, name).split('\n').filter(l => l.trim()));
const nl = (s: string) => c(s.replace(/\n/g, '↵'));

/** Básico: qué valor recibe un parámetro en una llamada. */
function receivesEx(r: Rng, base: Base): Exercise {
  const fns = [
    { f: fArea, story: 'el área de un rectángulo' },
    { f: F('precio', ['cantidad', 'costo'], [ret(mul(v('cantidad'), v('costo')))]), story: 'cuánto se paga por varias piezas' },
    { f: F('promedio', ['a', 'b'], [ret(dv(add(v('a'), v('b')), n_(2)))]), story: 'el promedio (sin decimales) de dos números' },
  ];
  for (let t = 0; t < 60; t++) {
    const { f, story } = r.pick(fns);
    const x = r.int(2, 12), y = r.int(2, 12), k = r.int(1, 3);
    const argForms: { e: Expr; val: number; raw?: number }[] = [
      { e: v('x'), val: x }, { e: v('y'), val: y }, { e: add(v('x'), n_(k)), val: x + k, raw: x }, { e: mul(n_(2), v('y')), val: 2 * y, raw: y },
    ];
    const [a1, a2] = r.sample(argForms, 2);
    if (a1.e.k === 'var' && a2.e.k === 'var' && a1.val === a2.val) continue;
    const which = r.int(0, 1);
    const ask = f.params[which].name;
    const mine = which ? a2 : a1, other = which ? a1 : a2;
    const res = f.name === 'promedio' ? Math.trunc((a1.val + a2.val) / 2) : a1.val * a2.val;
    const wrongs = [other.val, mine.raw, res].filter((w): w is number => w !== undefined && w !== mine.val);
    if (new Set(wrongs).size < 2) continue;
    const p = prog([f], [D('x', 'y'), read('x'), read('y'), print(true, call(f.name, a1.e, a2.e))]);
    const callTxt = `${f.name}(${emitPseudo({ funcs: [], main: [print(true, a1.e, a2.e)] }, false).replace(/^Escribir /, '')})`;
    return introChoice(r, base, {
      prompt: `La función ${c(f.name)} calcula ${story}. Si ${typed([x, y])}, ¿qué valor recibe el parámetro ${c(ask)} en la llamada ${c(callTxt)}?`,
      given: psLines(p, 'Parametros'),
      correct: String(mine.val), wrongs: [...new Set(wrongs)].map(String),
      hints: [`Los parámetros de ${c(f.name)} son ${list(f.params.map(q => c(q.name)))}, en ese orden: el primero recibe el primer argumento.`, 'Si el argumento es una expresión, primero se calcula su valor.'],
      steps: [
        { text: `En la llamada, ${list(f.params.map((q, i) => `${c(q.name)} recibe el ${i ? 'segundo' : 'primer'} argumento`))}.` },
        { text: `El argumento que va en el lugar de ${c(ask)} vale ${c(String(mine.val))} (con ${c(`x = ${x}`)} y ${c(`y = ${y}`)}). La función regresa ${c(String(res))}, pero eso no es lo que recibe el parámetro.` },
        { text: 'El algoritmo completo:', code: introListing(p, 'Parametros', [x, y]) },
      ],
    });
  }
  throw new Error('is-params: sin llamada');
}

/** Normal: los argumentos se asignan por posición aunque las variables se llamen como los parámetros. */
function positionEx(r: Rng, base: Base): Exercise {
  const fns = [
    { f: fResta, val: (a: number, b: number) => a - b },
    { f: F('cociente', ['a', 'b'], [ret(dv(v('a'), v('b')))]), val: (a: number, b: number) => Math.trunc(a / b) },
    { f: F('residuo', ['a', 'b'], [ret(md(v('a'), v('b')))]), val: (a: number, b: number) => a % b },
    { f: F('combina', ['a', 'b'], [ret(sub(mul(n_(2), v('a')), v('b')))]), val: (a: number, b: number) => 2 * a - b },
  ];
  for (let t = 0; t < 60; t++) {
    const { f, val } = r.pick(fns);
    const a = r.int(2, 30), b = r.int(2, 30);
    if (a === b) continue;
    const ok = val(b, a), bad = val(a, b);
    const wrongs = [...new Set([bad, a + b, a, b].filter(w => w !== ok))];
    if (wrongs.length < 2 || bad === ok) continue;
    const p = prog([f], [D('a', 'b'), read('a'), read('b'), print(true, call(f.name, v('b'), v('a')))]);
    return introChoice(r, base, {
      prompt: `Si ${typed([a, b])}, ¿qué escribe este algoritmo?`,
      given: psLines(p, 'Posicion'),
      correct: String(ok), wrongs: wrongs.slice(0, 3).map(String),
      hints: ['Los parámetros y las variables del algoritmo principal son variables distintas aunque tengan el mismo nombre.', 'El primer argumento va al primer parámetro.'],
      steps: [
        { text: `En ${c(`${f.name}(b, a)`)}, el **primer** parámetro de la función (${c('a')}) recibe el primer argumento, que es la ${c('b')} del algoritmo: ${c(String(b))}. El segundo (${c('b')}) recibe ${c(String(a))}.` },
        { text: `Así que la función calcula con ${c(`a = ${b}`)} y ${c(`b = ${a}`)} y regresa ${c(String(ok))}. Lo que importa es la posición, no el nombre.` },
        { text: 'El algoritmo completo:', code: introListing(p, 'Posicion', [a, b]) },
      ],
    });
  }
  throw new Error('is-params: sin función');
}

/** Intermedio: paso por valor. */
function byValueEx(r: Rng, base: Base): Exercise {
  const kind = r.int(0, 2);
  let p: Program, input: number[], wrongExtra: string[];
  if (kind === 0) {
    const n = r.int(2, 20);
    p = prog([fSig], [D('n', 'm'), read('n'), set('m', call('siguiente', v('n'))), print(true, v('n'), ' ', v('m'))]);
    input = [n]; wrongExtra = [`${n} ${2 * n}`, `${n + 1} ${2 * n}`];
  } else if (kind === 1) {
    const a = r.int(2, 20);
    p = prog([S('duplica', ['x'], [set('x', mul(v('x'), n_(2))), print(true, 'Dentro: ', v('x'))])], [D('a'), read('a'), exec('duplica', v('a')), print(true, 'Fuera: ', v('a'))]);
    input = [a]; wrongExtra = [`Dentro: ${a}\nFuera: ${a}`, `Dentro: ${a}\nFuera: ${2 * a}`];
  } else {
    const x = r.int(1, 9); let y = r.int(1, 9); while (y === x) y = r.int(1, 9);
    p = prog([S('intercambia', ['a', 'b'], [D('t'), set('t', v('a')), set('a', v('b')), set('b', v('t')), print(true, v('a'), ' ', v('b'))])], [D('x', 'y'), read('x'), read('y'), exec('intercambia', v('x'), v('y')), print(true, v('x'), ' ', v('y'))]);
    input = [x, y]; wrongExtra = [`${x} ${y}\n${x} ${y}`, `${x} ${y}\n${y} ${x}`];
  }
  const ok = tryOut(p, input)!, ref = tryOut(p, input, true)!;
  return introChoice(r, base, {
    prompt: `Si ${typed(input)}, ¿qué escribe este algoritmo?${ok.includes('\n') ? ' (↵ es un cambio de renglón)' : ''}`,
    given: psLines(p, 'PorValor'),
    correct: nl(ok), wrongs: [ref, ...wrongExtra].filter(w => w !== ok).map(nl), tex: outputTex(ok),
    hints: ['El parámetro recibe una **copia** del valor del argumento.', 'Lo que el subproceso le hace a su copia no cambia la variable del algoritmo principal.'],
    steps: [
      { text: `${CALL_TEXT}` },
      { text: 'Dentro del subproceso, el parámetro cambia; al regresar, la variable del algoritmo principal conserva su valor, porque el subproceso trabajó con una copia.', table: callsTable(run(p, { input }).calls) },
      { text: `Así que escribe ${nl(ok)}. Si el subproceso cambiara la variable original, escribiría ${nl(ref)}, que no es lo que pasa con el paso por valor.` },
      { text: 'El algoritmo completo:', code: introListing(p, 'PorValor', input) },
    ],
  });
}

/** Difícil: cuál instrucción usa bien las funciones. */
function validCallEx(r: Rng, base: Base): Exercise {
  // Una Funcion de dos parámetros y un SubProceso de uno, con nombres al azar.
  const fn = r.pick([
    { f: fArea, name: 'area' },
    { f: F('precio', ['cantidad', 'costo'], [ret(mul(v('cantidad'), v('costo')))]), name: 'precio' },
    { f: F('promedio', ['a', 'b'], [ret(dv(add(v('a'), v('b')), n_(2)))]), name: 'promedio' },
    { f: fMayor, name: 'mayor' },
  ]);
  const sp = r.pick([
    { s: sLinea, name: 'linea', what: 'los asteriscos' },
    { s: S('saluda', ['veces'], [D('k'), P('k', n_(1), v('veces'), [print(true, 'Hola')])]), name: 'saluda', what: 'los saludos' },
    { s: S('cuenta', ['n'], [D('k'), P('k', n_(1), v('n'), [print(true, v('k'))])]), name: 'cuenta', what: 'los números' },
  ]);
  const f = fn.name, g = sp.name;
  const n1 = r.int(2, 9), n2 = r.int(2, 9), n3 = r.int(2, 9);
  const p = prog([fn.f, sp.s], [D('x', 'a'), read('a'), set('x', call(f, v('a'), n_(n1))), print(true, v('x')), exec(g, v('a'))]);
  const goods = [`x <- ${f}(${n2}, ${n3})`, `Escribir ${f}(a, ${n1})`, `${g}(${n2})`, `x <- ${f}(a, a) + 1`, `${g}(a + 1)`, `x <- ${f}(${f}(a, ${n2}), ${n3})`];
  const bads: [string, string][] = [
    [`x <- ${f}(${n2})`, `${c(f)} tiene dos parámetros: la llamada debe llevar dos argumentos.`],
    [`x <- ${f}(${n2}, ${n3}, ${n1})`, `Sobra un argumento: ${c(f)} tiene dos parámetros.`],
    [`x <- ${g}(${n2})`, `${c(g)} es un ${c('SubProceso')}: no regresa ningún valor que se pueda guardar.`],
    [`Escribir ${g}(${n3})`, `${c(g)} no regresa valor: no hay nada que escribir (ella misma escribe ${sp.what}).`],
    [`${f}(${n2}, ${n3}) <- x`, 'A una llamada no se le puede asignar un valor: la flecha guarda en una variable.'],
    [`${g}(${n2}, ${n3})`, `${c(g)} tiene un solo parámetro.`],
    [`x <- ${g}(a) + 1`, `${c(g)} no regresa un número: no se puede usar en una suma.`],
  ];
  const good = r.pick(goods);
  const chosen = r.sample(bads, 3);
  return introChoice(r, base, {
    prompt: `Con los subprocesos de este algoritmo, ¿cuál de estas instrucciones está bien escrita?`,
    given: psLines(p, 'Llamadas'),
    correct: c(good), wrongs: chosen.map(([b]) => c(b)),
    hints: ['Revisa cuántos parámetros tiene cada subproceso: la llamada debe llevar un argumento por parámetro.', `Solo una ${c('Funcion')} regresa un valor que se puede guardar o escribir; un ${c('SubProceso')} se llama solo, como una instrucción.`],
    steps: [
      { text: `${c(f)} es una ${c('Funcion')} con dos parámetros que regresa un número; ${c(g)} es un ${c('SubProceso')} con un parámetro que no regresa nada. ${c(good)} respeta las dos cosas.` },
      ...chosen.map(([b, why], i) => ({ text: `${i ? '' : 'Las demás fallan: '}${c(b)} no: ${why.charAt(0).toLowerCase()}${why.slice(1)}` })),
    ],
  });
}

function paramsEx(r: Rng, base: Base, d: number): Exercise {
  const lvl = lvlOf(d);
  return lvl === 1 ? receivesEx(r, base) : lvl === 2 ? positionEx(r, base) : lvl === 3 ? byValueEx(r, base) : validCallEx(r, base);
}

export const isParams: Generator = {
  id: 'is-params',
  topic: 'subprocesses',
  title: 'Parámetros y argumentos',
  description: 'Qué valor recibe cada parámetro: los argumentos se calculan y se asignan por posición (no por nombre), el paso por valor (lo que un subproceso le hace a su parámetro no cambia la variable original) y cuál llamada está bien escrita (número de argumentos, un SubProceso no regresa valor).',
  generate(r, d, seed) { return paramsEx(r, meta(this, seed, d), d); },
  generateBasic(r, seed) { return paramsEx(r, meta(this, seed, 1), 0); },
};

// ── is-write ───────────────────────────────────────────────────────────────────

interface WriteItem {
  name: string; story: string;
  build: (x: Stmt | Expr) => Program;
  correct: Stmt | Expr; wrongs: (Stmt | Expr | { x: Stmt | Expr; why: string })[];
  inputs: number[][]; note: string; hint: string;
}
const two = (r: Rng, lo: number, hi: number): number[][] => [0, 1, 2].map(() => { const a = r.int(lo, hi); let b = r.int(lo, hi); while (b === a) b = r.int(lo, hi); return [a, b]; });

function writeItems(r: Rng, lvl: Lvl): WriteItem[] {
  const out: WriteItem[] = [];
  const main2 = (f: string): Stmt[] => [D('x', 'y'), read('x'), read('y'), print(true, call(f, v('x'), v('y')))];
  if (lvl === 1) {
    const [B, H] = r.pick([['base', 'alto'], ['b', 'h'], ['largo', 'ancho']]);
    out.push({
      name: 'Area', story: `usa la función ${c('area')}, que debe regresar el área de un rectángulo`,
      build: x => prog([F('area', [B, H], [ret(x as Expr)])], main2('area')),
      correct: mul(v(B), v(H)), wrongs: [add(v(B), v(H)), mul(n_(2), add(v(B), v(H))), mul(v(B), v(B)), mul(v(H), v(H))],
      inputs: two(r, 2, 9), note: 'El área de un rectángulo es base por altura.', hint: '¿Cómo se calcula el área de un rectángulo?',
    });
    out.push({
      name: 'Perimetro', story: `usa la función ${c('perimetro')}, que debe regresar el perímetro de un rectángulo`,
      build: x => prog([F('perimetro', [B, H], [ret(x as Expr)])], main2('perimetro')),
      correct: mul(n_(2), add(v(B), v(H))), wrongs: [mul(v(B), v(H)), add(mul(n_(2), v(B)), v(H)), add(v(B), v(H)), mul(n_(4), v(B))],
      inputs: two(r, 2, 9), note: 'El perímetro suma los cuatro lados: dos veces la base más dos veces la altura.', hint: 'Un rectángulo tiene dos lados de cada medida.',
    });
    const [Hh, Mm] = r.pick([['horas', 'min'], ['h', 'm']]);
    out.push({
      name: 'Minutos', story: `usa la función ${c('minutos')}, que debe convertir horas y minutos a minutos`,
      build: x => prog([F('minutos', [Hh, Mm], [ret(x as Expr)])], main2('minutos')),
      correct: add(mul(v(Hh), n_(60)), v(Mm)), wrongs: [add(v(Hh), v(Mm)), mul(v(Hh), n_(60)), mul(add(v(Hh), v(Mm)), n_(60)), add(mul(v(Mm), n_(60)), v(Hh))],
      inputs: [[r.int(1, 5), r.int(1, 59)], [r.int(1, 5), r.int(1, 59)], [2, 15]], note: 'Cada hora tiene 60 minutos: se convierten las horas y se suman los minutos que sobran.', hint: '¿Cuántos minutos tiene una hora?',
    });
    out.push({
      name: 'Promedio', story: `usa la función ${c('promedio')}, que debe regresar el promedio (sin decimales) de dos números`,
      build: x => prog([F('promedio', ['a', 'b'], [ret(x as Expr)])], main2('promedio')),
      correct: dv(add(v('a'), v('b')), n_(2)), wrongs: [add(v('a'), dv(v('b'), n_(2))), mul(add(v('a'), v('b')), n_(2)), dv(mul(v('a'), v('b')), n_(2)), add(v('a'), v('b'))],
      inputs: [[r.int(10, 30), r.int(31, 60)], [8, 4], [r.int(2, 9), r.int(10, 20)]], note: `Primero se suman los dos números (entre paréntesis) y después se divide entre 2: ${c('trunc((a + b) / 2)')}.`, hint: 'La división se hace antes que la suma si no hay paréntesis.',
    });
    out.push({
      name: 'Edad', story: `usa la función ${c('edad')}, que debe regresar cuántos años cumple este año una persona`,
      build: x => prog([F('edad', ['nacimiento', 'actual'], [ret(x as Expr)])], main2('edad')),
      correct: sub(v('actual'), v('nacimiento')), wrongs: [sub(v('nacimiento'), v('actual')), add(v('actual'), v('nacimiento')), sub(v('actual'), n_(1)), sub(v('nacimiento'), n_(1))],
      inputs: [[r.int(1960, 2015), 2026], [2000, 2026], [r.int(1980, 2010), r.int(2020, 2030)]], note: 'Los años cumplidos son el año actual menos el año de nacimiento.', hint: '¿Cuál de los dos años es mayor?',
    });
  } else if (lvl === 2) {
    out.push({
      name: 'Descuento', story: `calcula el precio final con la función ${c('descuento')} (precio y porcentaje de descuento)`,
      build: x => prog([fDesc], [D('p', 'd', 't'), read('p'), read('d'), x as Stmt, print(true, v('t'))]),
      correct: set('t', call('descuento', v('p'), v('d'))), wrongs: [set('t', call('descuento', v('d'), v('p'))), set('t', call('descuento', v('p'), v('p'))), set('t', sub(v('p'), v('d'))), set('t', call('descuento', v('d'), v('d')))],
      inputs: [[200, 10], [20 * r.int(2, 10), 25], [80, 50]], note: `Los argumentos van en el orden de los parámetros: primero el precio (${c('p')}), después el porcentaje (${c('d')}).`, hint: `Revisa el orden de los parámetros de ${c('descuento')}.`,
    });
    const pairs: [number, number][] = [[2, 3], [3, 2], [2, 5], [4, 3], [5, 2]];
    out.push({
      name: 'Potencia', story: `escribe una base elevada a un exponente con la función ${c('potencia')}; primero se lee la base y después el exponente`,
      build: x => prog([fPot], [D('x', 'y'), read('x'), read('y'), x as Stmt]),
      correct: print(true, call('potencia', v('x'), v('y'))), wrongs: [print(true, call('potencia', v('y'), v('x'))), print(true, call('potencia', v('x'), v('x'))), print(true, mul(v('x'), v('y'))), print(true, call('potencia', v('y'), v('y')))],
      inputs: r.sample(pairs, 3), note: `${c('potencia(b, e)')} recibe primero la base y después el exponente: ${c('potencia(x, y)')}.`, hint: 'El primer argumento va al primer parámetro.',
    });
    const k = r.int(3, 6), up = r.bool();
    out.push({
      name: 'Escalera', story: up ? `dibuja una escalera de asteriscos (1, 2, …, ${k} por renglón) con el subproceso ${c('linea')}` : `dibuja una escalera de asteriscos que baja (${k}, ${k - 1}, …, 1 por renglón) con el subproceso ${c('linea')}`,
      build: x => prog([sLinea], [D('i'), P('i', n_(1), n_(k), [x as Stmt])]),
      correct: up ? exec('linea', v('i')) : exec('linea', add(sub(n_(k), v('i')), n_(1))),
      wrongs: up ? [exec('linea', n_(k)), exec('linea', n_(1)), exec('linea', add(v('i'), n_(1))), exec('linea', sub(n_(k), v('i')))] : [exec('linea', v('i')), exec('linea', n_(k)), exec('linea', sub(n_(k), v('i'))), exec('linea', add(n_(k), v('i')))],
      inputs: [[]], note: up ? `En el renglón ${c('i')} van ${c('i')} asteriscos: ${c('linea(i)')}.` : `En el renglón ${c('i')} van ${c(`${k} - i + 1`)} asteriscos: ${k} en el primero y 1 en el último.`, hint: `¿Cuántos asteriscos lleva el renglón número ${c('i')}? Pruébalo con ${c('i = 1')} y con ${c(`i = ${k}`)}.`,
    });
    const gx = r.int(2, 9), gy = r.int(10, 20);
    out.push({
      name: 'Falta', story: `escribe cuánto le falta al primer dato para llegar al segundo, con la función ${c('resta')} (que regresa a − b)`,
      build: x => prog([fResta], [D('x', 'y'), read('x'), read('y'), x as Stmt]),
      correct: print(true, call('resta', v('y'), v('x'))), wrongs: [print(true, call('resta', v('x'), v('y'))), print(true, call('resta', v('y'), v('y'))), print(true, add(v('x'), v('y'))), print(true, call('resta', v('x'), v('x')))],
      inputs: [[gx, gy], [r.int(1, 5), r.int(6, 30)], [3, 8]], note: `Lo que le falta a ${c('x')} para llegar a ${c('y')} es ${c('y - x')}: el primer argumento va al parámetro ${c('a')}, así que es ${c('resta(y, x)')}.`, hint: `${c('resta(a, b)')} regresa ${c('a - b')}: ¿cuál de los dos datos va primero?`,
    });
  } else if (lvl === 3) {
    const sumF = (lim: Expr) => F('sumaHasta', ['n'], [D('k', 's'), set('s', n_(0)), P('k', n_(1), lim, [set('s', add(v('s'), v('k')))]), ret(v('s'))]);
    out.push({
      name: 'SumaHasta', story: `usa la función ${c('sumaHasta')}, que debe regresar 1 + 2 + … + n`,
      build: x => prog([sumF(x as Expr)], [D('a'), read('a'), print(true, call('sumaHasta', v('a')))]),
      correct: v('n'), wrongs: [sub(v('n'), n_(1)), add(v('n'), n_(1)), n_(10), mul(n_(2), v('n'))],
      inputs: [[r.int(3, 6)], [r.int(11, 14)], [4]], note: `El ciclo debe llegar hasta el parámetro ${c('n')}, que se incluye.`, hint: `El límite debe depender de lo que recibe la función.`,
    });
    const factF = (init: Stmt) => F('factorial', ['n'], [D('k', 'f'), init, P('k', n_(1), v('n'), [set('f', mul(v('f'), v('k')))]), ret(v('f'))]);
    out.push({
      name: 'Factorial', story: `usa la función ${c('factorial')}, que debe regresar 1 × 2 × … × n`,
      build: x => prog([factF(x as Stmt)], [D('a'), read('a'), print(true, call('factorial', v('a')))]),
      correct: set('f', n_(1)), wrongs: [set('f', n_(0)), set('f', v('n')), set('f', sub(v('n'), n_(1))), { x: set('f', mul(v('f'), n_(1))), why: `Antes del ciclo ${c('f')} todavía no tiene valor: no se puede multiplicar.` }],
      inputs: [[r.int(3, 5)], [3], [6]], note: `Un producto empieza en ${c('1')}: con 0 todo daría 0.`, hint: '¿Con qué valor empieza un acumulador de multiplicaciones?',
    });
    const potF = (upd: Stmt) => F('potencia', ['b', 'e'], [D('k', 'p'), set('p', n_(1)), P('k', n_(1), v('e'), [upd]), ret(v('p'))]);
    out.push({
      name: 'Potencia', story: `usa la función ${c('potencia')}, que debe regresar b elevado a e`,
      build: x => prog([potF(x as Stmt)], [D('x', 'y'), read('x'), read('y'), print(true, call('potencia', v('x'), v('y')))]),
      correct: set('p', mul(v('p'), v('b'))), wrongs: [set('p', mul(v('p'), v('e'))), set('p', add(v('p'), v('b'))), set('p', mul(v('b'), v('k'))), set('p', mul(v('p'), v('k')))],
      inputs: [[2, 3], [3, 4], [r.int(2, 5), 2]], note: `En cada una de las ${c('e')} vueltas, ${c('p')} se multiplica por la base: ${c('p <- p * b')}.`, hint: '¿Qué se multiplica en cada vuelta? Siempre la base.',
    });
    const cifF = (cnd: Expr) => F('cifras', ['n'], [D('c'), set('c', n_(0)), W(cnd, [set('n', dv(v('n'), n_(10))), set('c', add(v('c'), n_(1)))]), ret(v('c'))]);
    out.push({
      name: 'Cifras', story: `usa la función ${c('cifras')}, que debe contar las cifras de un número positivo`,
      build: x => prog([cifF(x as Expr)], [D('a'), read('a'), print(true, call('cifras', v('a')))]),
      correct: gt(v('n'), n_(0)), wrongs: [gt(v('n'), n_(10)), ge(v('n'), n_(0)), lt(v('n'), n_(0)), gt(v('n'), n_(1))],
      inputs: [[r.int(100, 999)], [r.int(1000, 9999)], [r.int(100, 199)], [r.int(10, 99)]], note: `Cada vuelta quita una cifra; hay que seguir mientras quede alguna: ${c('n > 0')}.`, hint: 'Prueba la condición cuando ya no quedan cifras (n = 0).',
    });
  } else {
    const mayorF = (cnd: Expr) => F('mayor', ['a', 'b'], [D('m'), si(cnd, [set('m', v('a'))], [set('m', v('b'))]), ret(v('m'))]);
    out.push({
      name: 'Mayor', story: `usa la función ${c('mayor')}, que debe regresar el más grande de dos números`,
      build: x => prog([mayorF(x as Expr)], main2('mayor')),
      correct: gt(v('a'), v('b')), wrongs: [lt(v('a'), v('b')), eq(v('a'), v('b')), gt(v('a'), n_(0)), gt(v('b'), v('a'))],
      inputs: [[r.int(10, 20), r.int(1, 9)], [r.int(1, 9), r.int(10, 20)], [-5, -2]], note: `Si ${c('a')} es más grande, se regresa ${c('a')}: la condición es ${c('a > b')}.`, hint: `Si la condición es verdadera, ${c('m')} toma el valor de ${c('a')}.`,
    });
    const absF = (s: Stmt) => F('absoluto', ['x'], [si(lt(v('x'), n_(0)), [s]), ret(v('x'))]);
    out.push({
      name: 'Absoluto', story: `usa la función ${c('absoluto')}, que debe regresar el número sin signo (el valor absoluto)`,
      build: x => prog([absF(x as Stmt)], [D('a'), read('a'), print(true, call('absoluto', v('a')))]),
      correct: set('x', neg(v('x'))), wrongs: [set('x', sub(v('x'), n_(1))), set('x', n_(0)), set('x', mul(v('x'), v('x'))), set('x', add(v('x'), n_(1)))],
      inputs: [[-r.int(2, 9)], [-r.int(10, 30)], [7]], note: `Un negativo se vuelve positivo cambiándole el signo: ${c('x <- -x')}.`, hint: 'Prueba con un número negativo: ¿qué debe regresar?',
    });
    const divF = F('divisores', ['n'], [D('k', 'c'), set('c', n_(0)), P('k', n_(1), v('n'), [si(eq(md(v('n'), v('k')), n_(0)), [set('c', add(v('c'), n_(1)))])]), ret(v('c'))]);
    out.push({
      name: 'Primo', story: `dice si un número es primo con la función ${c('divisores')}, que cuenta los divisores de su parámetro (un primo tiene exactamente dos: 1 y él mismo)`,
      build: x => prog([divF], [D('a'), read('a'), si(x as Expr, [print(true, 'Primo')], [print(true, 'No primo')])]),
      correct: eq(call('divisores', v('a')), n_(2)), wrongs: [eq(call('divisores', v('a')), n_(1)), gt(call('divisores', v('a')), n_(2)), eq(md(v('a'), n_(2)), n_(1)), lt(call('divisores', v('a')), n_(3))],
      inputs: [[r.pick([7, 11, 13])], [r.pick([9, 15, 21])], [2], [1]], note: `Un número es primo cuando tiene exactamente dos divisores: ${c('divisores(a) = 2')}.`, hint: 'Usa lo que regresa la función: ¿cuántos divisores tiene un primo?',
    });
    out.push({
      name: 'Mayor3', story: `escribe el mayor de tres números usando la función ${c('mayor')} (de dos números)`,
      build: x => prog([fMayor], [D('a', 'b', 'c'), read('a'), read('b'), read('c'), x as Stmt]),
      correct: print(true, call('mayor', call('mayor', v('a'), v('b')), v('c'))), wrongs: [print(true, call('mayor', v('a'), v('b'))), print(true, add(call('mayor', v('a'), v('b')), v('c'))), print(true, call('mayor', v('b'), v('c'))), print(true, call('mayor', v('a'), v('c')))],
      inputs: [[1, 2, 9], [9, 1, 2], [2, 9, 1]], note: `${c('mayor(a, b)')} da el mayor de los dos primeros; comparado con ${c('c')}, da el mayor de los tres.`, hint: 'El resultado de una llamada puede ser argumento de otra.',
    });
  }
  return out;
}

function writeEx(r: Rng, base: Base, d: number): Exercise {
  const lvl = lvlOf(d);
  const it = r.pick(writeItems(r, lvl));
  return blankChoice(r, base, {
    variants: [{ p: it.build(it.correct) }, ...r.shuffle(it.wrongs).slice(0, 3).map(w => ('why' in w && 'x' in w ? { p: it.build(w.x), why: w.why } : { p: it.build(w as Stmt | Expr) }))],
    name: it.name, inputs: it.inputs,
    prompt: `Este algoritmo ${it.story}. ¿Qué va en el hueco ${c('________')}?`,
    hints: [it.hint, 'Prueba cada opción con un dato pequeño y compara con lo que debe salir.'],
    note: it.note,
  });
}

export const isWrite: Generator = {
  id: 'is-write',
  topic: 'subprocesses',
  title: 'Completar el subproceso',
  description: 'Completar un algoritmo con subprocesos: la fórmula que regresa una función, la llamada con sus argumentos en orden, el límite o el valor inicial de un ciclo dentro de la función y la condición de un Si; cada opción equivocada se refuta ejecutándola con datos de prueba.',
  generate(r, d, seed) { return writeEx(r, meta(this, seed, d), d); },
  generateBasic(r, seed) { return writeEx(r, meta(this, seed, 1), 0); },
};
