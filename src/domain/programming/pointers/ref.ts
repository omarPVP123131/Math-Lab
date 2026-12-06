// Paso por referencia: la función recibe la variable misma y no una copia. Cada lenguaje lo escribe
// distinto: en C, un apuntador (void f(int *x), *x = …, f(&a)); en C++, una referencia (void f(int &x),
// x = …, f(a)); en Java no existe para un int, y se usa un arreglo de 1 elemento (void f(int[] x),
// x[0] = …). Nivel normal: una función con un parámetro por referencia y otro por valor. Nivel intermedio: el intercambio
// que sí intercambia y funciones con dos resultados (cociente y residuo, mínimo y máximo). Nivel difícil: la
// misma variable pasada dos veces (alias) y contadores por referencia dentro de un ciclo.
// Trampa: la salida si los parámetros fueran por valor (el error de olvidar el & o el *).
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { bin, box, bvar, call, decl, exec, fn, print, rarg, ret, rset, rstep, run, rvar, set, v, type Program, type Stmt } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { callsStep } from '../routines/lib';
import { iff, k, loop } from './lib';

interface Built { prog: Program; explain: string; hint: string }
const NOTE = `En C se escribe con un apuntador (${c('int *x')}, ${c('*x')} y la llamada con ${c('&a')}); en C++, con una referencia (${c('int &x')}: dentro de la función se usa ${c('x')} y se llama con ${c('a')}); en Java no hay paso por referencia de un int, así que la variable es un arreglo de un elemento.`;

function level1(r: Rng): Built {
  const a = r.int(2, 9), d = r.int(2, 5);
  if (r.bool()) {
    const f = fn('aumenta', 'void', [['int&', 'x'], ['int', 'd']], [rset('x', v('d'), '+='), set('d', k(0))]);
    const main: Stmt[] = [box('a', k(a)), decl('int', ['d', k(d)]), exec('aumenta', rarg('a'), v('d')), print(true, 'a = ', bvar('a'), ', d = ', v('d')), exec('aumenta', rarg('a'), v('d')), print(true, 'a = ', bvar('a'), ', d = ', v('d'))];
    return { prog: { funcs: [f], main }, explain: `${c('x')} es la misma variable ${c('a')} de main: ${c(`x += d`)} la cambia y el cambio se queda. ${c('d')} se pasa por valor: ${c('d = 0;')} solo cambia la copia. ${NOTE}`, hint: 'Cada llamada suma d a la a de main; la d de main no cambia.' };
  }
  const m = r.int(2, 3);
  const f = fn('siguiente', 'int', [['int&', 'x']], [rstep('x'), ret(bin('*', rvar('x'), k(m)))]);
  const main: Stmt[] = [box('a', k(a)), decl('int', ['y', call('siguiente', rarg('a'))]), print(true, 'a = ', bvar('a'), ', y = ', v('y')), set('y', call('siguiente', rarg('a'))), print(true, 'a = ', bvar('a'), ', y = ', v('y'))];
  return { prog: { funcs: [f], main }, explain: `${c('siguiente')} incrementa la variable que recibe por referencia y además devuelve un valor: cada llamada aumenta ${c('a')} en 1 y devuelve el nuevo valor por ${m}. ${NOTE}`, hint: 'La función hace dos cosas: cambia a y devuelve un número.' };
}

function level2(r: Rng): Built {
  const kind = r.int(0, 2);
  if (kind === 0) {
    const a = r.int(1, 9), b = r.int(10, 30);
    const f = fn('intercambia', 'void', [['int&', 'x'], ['int&', 'y']], [decl('int', ['t', rvar('x')]), rset('x', rvar('y')), rset('y', v('t'))]);
    const main: Stmt[] = [box('a', k(a)), box('b', k(b)), exec('intercambia', rarg('a'), rarg('b')), print(true, 'a = ', bvar('a'), ', b = ', bvar('b')), box('c', k(r.int(31, 50))), exec('intercambia', rarg('b'), rarg('c')), print(true, 'a = ', bvar('a'), ', b = ', bvar('b'), ', c = ', bvar('c'))];
    return { prog: { funcs: [f], main }, explain: `Con los parámetros por referencia el intercambio sí funciona: ${c('x')} y ${c('y')} son las variables de main. La segunda llamada intercambia ${c('b')} (que ya tenía el valor original de ${c('a')}) con ${c('c')}. ${NOTE}`, hint: 'Después de la primera llamada, b ya vale lo que valía a.' };
  }
  if (kind === 1) {
    const a = r.int(20, 99), b = r.int(3, 9);
    const f = fn('divide', 'void', [['int', 'a'], ['int', 'b'], ['int&', 'q'], ['int&', 'r']], [rset('q', bin('/', v('a'), v('b'))), rset('r', bin('%', v('a'), v('b')))]);
    const main: Stmt[] = [box('q', k(0)), box('r', k(0)), exec('divide', k(a), k(b), rarg('q'), rarg('r')), print(true, `${a} = ${b} * `, bvar('q'), ' + ', bvar('r')), exec('divide', bvar('q'), k(2), rarg('q'), rarg('r')), print(true, 'q = ', bvar('q'), ', r = ', bvar('r'))];
    return { prog: { funcs: [f], main }, explain: `Una función solo puede devolver un valor con ${c('return')}; con parámetros por referencia entrega dos: el cociente en ${c('q')} y el residuo en ${c('r')}. En la segunda llamada, ${c('a')} recibe una copia del valor de ${c('q')} y después la función escribe el nuevo cociente en la misma ${c('q')}. ${NOTE}`, hint: 'q y r de main reciben los resultados.' };
  }
  const xs = [r.int(1, 30), r.int(1, 30), r.int(1, 30)];
  const f = fn('extremos', 'void', [['int', 'a'], ['int', 'b'], ['int', 'c'], ['int&', 'mn'], ['int&', 'mx']], [rset('mn', v('a')), rset('mx', v('a')), iff(bin('<', v('b'), rvar('mn')), [rset('mn', v('b'))]), iff(bin('>', v('b'), rvar('mx')), [rset('mx', v('b'))]), iff(bin('<', v('c'), rvar('mn')), [rset('mn', v('c'))]), iff(bin('>', v('c'), rvar('mx')), [rset('mx', v('c'))])]);
  const main: Stmt[] = [box('menor', k(-1)), box('mayor', k(-1)), exec('extremos', k(xs[0]), k(xs[1]), k(xs[2]), rarg('menor'), rarg('mayor')), print(true, 'menor = ', bvar('menor'), ', mayor = ', bvar('mayor'), ', rango = ', bin('-', bvar('mayor'), bvar('menor')))];
  return { prog: { funcs: [f], main }, explain: `${c('extremos')} recibe tres números por valor y dos variables por referencia, donde escribe el menor y el mayor. ${NOTE}`, hint: 'Los -1 iniciales se sobrescriben dentro de la función.' };
}

function level3(r: Rng): Built {
  if (r.bool()) {
    // Alias: la misma variable en los dos parámetros.
    const x = r.int(2, 6), y = r.int(2, 6), s = r.int(1, 3), m = r.int(2, 3);
    const f = fn('ajusta', 'void', [['int&', 'a'], ['int&', 'b']], [rset('a', k(s), '+='), rset('b', k(m), '*=')]);
    const main: Stmt[] = [box('x', k(x)), box('y', k(y)), exec('ajusta', rarg('x'), rarg('y')), print(true, 'x = ', bvar('x'), ', y = ', bvar('y')), exec('ajusta', rarg('x'), rarg('x')), print(true, 'x = ', bvar('x'))];
    return { prog: { funcs: [f], main }, explain: `En ${c('ajusta(x, x)')} los dos parámetros son la misma variable ${c('x')} (un alias): primero se le suma ${s} y después se multiplica por ${m} el resultado. No son dos copias independientes. ${NOTE}`, hint: 'Con ajusta(x, x), a y b son dos nombres para la misma variable.' };
  }
  // Contadores por referencia en un ciclo.
  const n = r.int(6, 12), m = r.int(3, 4);
  const f = fn('clasifica', 'void', [['int', 'v'], ['int&', 'multiplos'], ['int&', 'otros']], [iff(bin('==', bin('%', v('v'), k(m)), k(0)), [rstep('multiplos')], [rstep('otros')])]);
  const main: Stmt[] = [box('multiplos', k(0)), box('otros', k(0)), loop('i', k(1), '<=', k(n), [exec('clasifica', v('i'), rarg('multiplos'), rarg('otros'))]), print(true, `multiplos de ${m}: `, bvar('multiplos')), print(true, 'otros: ', bvar('otros'))];
  return { prog: { funcs: [f], main }, explain: `Cada llamada incrementa uno de los dos contadores de main, que recibe por referencia: al final cuentan los múltiplos de ${m} entre 1 y ${n} y los demás. En C, ${c('(*multiplos)++')} necesita los paréntesis: ${c('*multiplos++')} movería el apuntador. ${NOTE}`, hint: `Cuenta los múltiplos de ${m} de 1 a ${n}.` };
}

export const ppReference: Generator = {
  id: 'pp-ref',
  topic: 'pointers',
  title: 'Paso por referencia',
  description: 'Salida de programas con parámetros por referencia: int *x en C, int &x en C++ y un arreglo de un elemento en Java. Un parámetro por referencia junto a uno por valor (normal); el intercambio que sí intercambia y funciones con dos resultados (intermedio); la misma variable en dos parámetros y contadores por referencia en un ciclo (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      let out: string, val: string;
      try { out = run(b.prog).out.replace(/\n+$/, ''); val = run(b.prog, { refAsValue: true }).out.replace(/\n+$/, ''); } catch { continue; }
      if (val === out) continue;
      return make(base, b, val);
    }
  },
};

function make(base: Base, b: Built, val: string) {
  const steps = (res: ReturnType<typeof run>): Step[] => [
    { text: b.explain },
    callsStep('Llamadas (cada parámetro por referencia con el valor de su variable al llamar) y lo que imprime cada una:', res.calls, { out: true }),
  ];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Un parámetro por referencia es otro nombre para la variable de quien llama: lo que la función le hace se queda.'],
    steps,
    traps: [{ expected: val, message: 'Esa sería la salida si los parámetros fueran por valor (como si faltara el & en C++ o el * en C): con paso por referencia, la función cambia las variables de main.' }],
  });
}
