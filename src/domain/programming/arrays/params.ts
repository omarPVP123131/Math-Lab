// Arreglos como parámetros: una función que recibe un arreglo trabaja sobre el mismo arreglo de quien la
// llama (C y C++ reciben la dirección del primer elemento y Java una copia de la referencia), así que sus
// cambios se ven al regresar; un int, en cambio, se copia. Nivel normal: una función void que modifica los
// elementos y su parámetro n. Nivel intermedio: intercambiar dos elementos del arreglo (funciona) frente a
// intercambiar dos int (no funciona). Nivel difícil: llamadas repetidas sobre el arreglo ya modificado (sumas
// acumuladas dos veces, rotar en un ciclo, contar y borrar).
// Trampas: la salida si el arreglo se copiara (como un int) y, en el nivel intermedio, si los int también se
// modificaran.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { arr, aset, at, bin, call, decl, exec, fn, print, ret, run, set, v, type Func, type Program, type Stmt } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { callsStep } from '../routines/lib';
import { I, N, each, forI, iff, k, values } from './lib';

interface Built { prog: Program; explain: string; hint: string; byRef?: boolean }

/** muestra(a, n): imprime el arreglo en una línea. */
const muestra = fn('muestra', 'void', [['int[]', 'a'], ['int', 'n']], [each([print(false, at('a', I), ' ')]), print(true)]);
const show = (name = 'a', n = 'n') => exec('muestra', v(name), v(n));

function level1(r: Rng): Built {
  const n = r.int(4, 6);
  const a = values(r, n, 1, 9);
  const kind = r.int(0, 2);
  const m = r.int(2, 4);
  const body: Stmt[] = kind === 0 ? [each([aset('a', I, k(m), '*=')])]
    : kind === 1 ? [each([aset('a', I, k(m), '+=')])]
      : [forI(k(0), '<', N, [aset('a', I, k(0))], { by: 2 })];
  const name = ['multiplica', 'suma', 'borraPares'][kind];
  const what = [`multiplica cada elemento por ${m}`, `suma ${m} a cada elemento`, 'pone en 0 los elementos de índice par'][kind];
  const f = fn(name, 'void', [['int[]', 'a'], ['int', 'n']], [...body, set('n', k(0))]);
  const main: Stmt[] = [arr('a', a), decl('int', ['n', k(n)]), show(), exec(name, v('a'), v('n')), show(), print(true, 'n = ', v('n'))];
  return {
    prog: { funcs: [muestra, f], main },
    explain: `${c(name)} ${what}. El parámetro ${c('a')} no es una copia del arreglo: se refiere al mismo arreglo de main, así que los cambios se ven al regresar. En cambio ${c('n')} es un int y se pasa por valor: ${c('n = 0;')} solo cambia la copia de la función.`,
    hint: 'Un arreglo como parámetro no se copia; un int sí.',
  };
}

function level2(r: Rng): Built {
  const n = r.int(4, 6);
  const a = values(r, n, 1, 30, true);
  let i = r.int(0, n - 1), j = r.int(0, n - 1);
  while (j === i) j = r.int(0, n - 1);
  if (i > j) [i, j] = [j, i];
  const swapArr = fn('intercambia', 'void', [['int[]', 'a'], ['int', 'i'], ['int', 'j']], [decl('int', ['t', at('a', v('i'))]), aset('a', v('i'), at('a', v('j'))), aset('a', v('j'), v('t'))]);
  const swapInt = fn('intercambiaValores', 'void', [['int', 'x'], ['int', 'y']], [decl('int', ['t', v('x')]), set('x', v('y')), set('y', v('t'))]);
  const main: Stmt[] = [
    arr('a', a), decl('int', ['n', k(n)], ['p', k(i)], ['q', k(j)]),
    exec('intercambia', v('a'), v('p'), v('q')),
    show(),
    exec('intercambiaValores', v('p'), v('q')),
    print(true, 'p = ', v('p'), ', q = ', v('q')),
  ];
  if (r.bool()) main.push(exec('intercambia', v('a'), k(0), bin('-', N, k(1))), show());
  return {
    prog: { funcs: [muestra, swapArr, swapInt], main },
    explain: `${c('intercambia(a, p, q)')} sí cambia el arreglo: recibe el mismo arreglo de main e intercambia ${c(`a[${i}]`)} y ${c(`a[${j}]`)}. ${c('intercambiaValores(p, q)')} solo intercambia sus copias ${c('x')} y ${c('y')}: ${c('p')} y ${c('q')} siguen valiendo ${i} y ${j}. Para intercambiar dos variables sueltas hacen falta apuntadores (C) o referencias (C++).`,
    hint: 'Lo que la función modifica dentro de un arreglo se queda; lo que modifica en un parámetro int se pierde.',
    byRef: true,
  };
}

function level3(r: Rng): Built {
  const n = r.int(4, 5);
  const kind = r.int(0, 2);
  if (kind === 0) {
    // Sumas acumuladas dos veces: la segunda llamada parte del arreglo ya acumulado.
    const a = values(r, n, 1, 5);
    const f = fn('acumula', 'int', [['int[]', 'a'], ['int', 'n']], [forI(k(1), '<', N, [aset('a', I, at('a', bin('-', I, k(1))), '+=')]), ret(at('a', bin('-', N, k(1))))]);
    const main: Stmt[] = [arr('a', a), decl('int', ['n', k(n)]), decl('int', ['x', call('acumula', v('a'), v('n'))]), show(), decl('int', ['y', call('acumula', v('a'), v('n'))]), show(), print(true, 'x = ', v('x'), ', y = ', v('y'))];
    return {
      prog: { funcs: [muestra, f], main },
      explain: `La primera llamada convierte ${c('a')} en sus sumas acumuladas y devuelve el total. La segunda no parte del arreglo original sino del ya modificado: acumula otra vez las sumas, y su resultado es mayor.`,
      hint: 'Después de la primera llamada, el arreglo de main ya no es el original.',
    };
  }
  if (kind === 1) {
    // Rotar a la izquierda dentro de un ciclo.
    const a = values(r, n, 1, 9, true);
    const times = r.int(2, 3);
    const f = fn('rota', 'void', [['int[]', 'a'], ['int', 'n']], [decl('int', ['t', at('a', k(0))]), forI(k(0), '<', bin('-', N, k(1)), [aset('a', I, at('a', bin('+', I, k(1))))]), aset('a', bin('-', N, k(1)), v('t'))]);
    const main: Stmt[] = [arr('a', a), decl('int', ['n', k(n)]), forI(k(1), '<=', k(times), [exec('rota', v('a'), v('n')), show()], { name: 'r' })];
    return {
      prog: { funcs: [muestra, f], main },
      explain: `${c('rota')} recorre todos los elementos una posición a la izquierda y pone el primero al final. Como el arreglo se comparte, cada llamada rota el resultado de la anterior: tras ${times} llamadas, el arreglo está rotado ${times} posiciones.`,
      hint: 'Cada llamada parte de lo que dejó la anterior.',
    };
  }
  // Contar y borrar: la segunda llamada ya no encuentra nada.
  let a: number[];
  const x = r.int(1, 4);
  do a = values(r, n + 2, 1, 4); while (a.filter(y => y === x).length < 2);
  const f: Func = fn('cuentaYBorra', 'int', [['int[]', 'a'], ['int', 'n'], ['int', 'x']], [decl('int', ['c', k(0)]), each([iff(bin('==', at('a', I), v('x')), [aset('a', I, k(0)), { k: 'step', name: 'c', op: '++' }])]), ret(v('c'))]);
  const main: Stmt[] = [arr('a', a), decl('int', ['n', k(n + 2)]), print(true, 'primera: ', call('cuentaYBorra', v('a'), v('n'), k(x))), print(true, 'segunda: ', call('cuentaYBorra', v('a'), v('n'), k(x))), show()];
  return {
    prog: { funcs: [muestra, f], main },
    explain: `La primera llamada cuenta los ${x} y los cambia por 0 en el arreglo de main. La segunda recibe el mismo arreglo, que ya no tiene ningún ${x}: devuelve 0.`,
    hint: 'La función modifica el arreglo mientras cuenta: la segunda llamada ve esos cambios.',
  };
}

export const paParams: Generator = {
  id: 'pa-param',
  topic: 'arrays',
  title: 'Arreglos como parámetros',
  description: 'Salida de programas que pasan arreglos a funciones, que sí los modifican (a diferencia de los int, que se copian): una función void que cambia los elementos y su parámetro n (normal), intercambiar dos elementos frente a intercambiar dos int (intermedio), llamadas repetidas sobre el arreglo ya modificado (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      let out: string, copy: string, both: string | null = null;
      try {
        out = run(b.prog).out.replace(/\n+$/, '');
        copy = run(b.prog, { copyArrays: true }).out.replace(/\n+$/, '');
        if (b.byRef) both = run(b.prog, { byRef: true }).out.replace(/\n+$/, '');
      } catch { continue; }
      if (copy === out) continue;
      const traps = [{ expected: copy, message: 'Esa sería la salida si el arreglo se copiara al pasarlo, como un int. Pero la función recibe el mismo arreglo (su dirección en C y C++, su referencia en Java): sus cambios se ven en main.' }];
      if (both && both !== out) traps.push({ expected: both, message: 'Esa sería la salida si los int también se pasaran por referencia. El arreglo sí se modifica, pero p y q son int: la función recibe copias.' });
      return make(base, b, traps);
    }
  },
};

function make(base: Base, b: Built, traps: { expected: string; message: string }[]) {
  const steps = (res: ReturnType<typeof run>): Step[] => [
    { text: b.explain },
    callsStep('Llamadas (con el arreglo como estaba al llamar) y lo que imprime cada una:', res.calls, { out: true }),
  ];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'En C, C++ y Java, un arreglo que se pasa a una función no se copia: la función trabaja sobre el mismo arreglo.'],
    steps,
    traps,
  });
}
