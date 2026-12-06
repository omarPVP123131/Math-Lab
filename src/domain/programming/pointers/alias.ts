// Arreglos y alias: un apuntador a un arreglo (int *b = a en C y C++; int[] b = a en Java; b = a en Python;
// let b = &mut a en Rust, solo en el nivel normal: los demás no pasan el verificador de préstamos) no es una copia,
// es otro nombre para el mismo arreglo. Nivel normal: alias frente a copia elemento por elemento. Nivel intermedio: una
// función que reasigna su parámetro arreglo a un arreglo local (desde ahí sus cambios ya no llegan a main),
// el error clásico de Java. Nivel difícil: intercambiar dos apuntadores a arreglos (los arreglos no cambian) y
// una función que intercambia sus parámetros.
// Trampas: el alias tomado por copia, la reasignación tomada por copia del contenido, el intercambio de
// apuntadores tomado por intercambio de contenidos.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { arr, aset, at, decl, exec, fn, print, ptr, run, v, zeros, type Func, type Program, type Stmt } from '../lang';
import { c, outputExercise, outputStep, type Base } from '../shared';
import { k, loop } from './lib';

interface Built { prog: Program; explain: string; hint: string; traps: { prog?: Program; copy?: boolean; message: string }[] }
const I = v('i'), N = v('n');
const show = (name: string, label: string): Stmt[] => [print(false, label), loop('i', k(0), '<', N, [print(false, at(name, I), ' ')]), print(true)];
const copyLoop = (to: string, from: string): Stmt => loop('i', k(0), '<', N, [aset(to, I, at(from, I))]);
const swapLoop = (x: string, y: string): Stmt => loop('i', k(0), '<', N, [decl('int', ['t', at(x, I)]), aset(x, I, at(y, I)), aset(y, I, v('t'))]);

function level1(r: Rng): Built {
  const n = r.int(4, 5);
  const a = Array.from({ length: n }, () => r.int(1, 9));
  const j = r.int(0, n - 1), q = r.int(0, n - 1);
  const build = (alias: boolean): Program => ({ funcs: [], main: [
    // c se copia antes de tomar el alias b: así, en Rust, b (&mut a) se usa una sola vez y no se cruza con a.
    arr('a', a), decl('int', ['n', k(n)]),
    zeros('c', n), copyLoop('c', 'a'),
    ...(alias ? [ptr('b', 'a', 'name')] : [zeros('b', n), copyLoop('b', 'a')]),
    aset('b', k(j), k(100)), aset('c', k(q), k(200)),
    ...show('a', 'a: '), ...show('c', 'c: '),
  ] });
  return {
    prog: build(true),
    explain: `${c('b')} no es un arreglo nuevo: ${c('int *b = a;')} (en Java ${c('int[] b = a;')}, en Python ${c('b = a')}, en Rust ${c('let b = &mut a;')}) hace que ${c('b')} se refiera al mismo arreglo que ${c('a')}, así que ${c(`b[${j}] = 100`)} cambia ${c(`a[${j}]`)}. ${c('c')} sí es otro arreglo: el ciclo copia los valores uno por uno y ${c(`c[${q}] = 200`)} no afecta a ${c('a')}.`,
    hint: 'Copiar un arreglo requiere un ciclo; asignar el nombre solo copia la dirección (o la referencia).',
    traps: [{ prog: build(false), message: 'Esa sería la salida si int *b = a (int[] b = a en Java) copiara el arreglo. Solo copia la dirección: b y a son el mismo arreglo.' }],
  };
}

function level2(r: Rng): Built {
  const n = 3;
  const a = Array.from({ length: n }, () => r.int(1, 9));
  const before = r.int(10, 99), after = r.int(10, 99), x0 = r.int(0, n - 1), x1 = r.int(0, n - 1);
  const build = (reassign: boolean): Func => fn('cambia', 'void', [['int[]', 'x'], ['int', 'n']], [
    aset('x', k(x0), k(before)),
    zeros('otro', n),
    reassign ? ptr('x', 'otro', 'name', false) : copyLoop('x', 'otro'),
    aset('x', k(x1), k(after)),
    ...show('x', 'dentro: '),
  ]);
  const main: Stmt[] = [arr('a', a), decl('int', ['n', k(n)]), exec('cambia', v('a'), N), ...show('a', 'main: ')];
  return {
    prog: { funcs: [build(true)], main },
    explain: `${c(`x[${x0}] = ${before}`)} cambia el arreglo de main, porque al principio ${c('x')} se refiere a él. Pero ${c('x = otro;')} solo cambia a dónde apunta el parámetro ${c('x')} (que es una copia de la dirección, o de la referencia en Java): desde ahí, ${c(`x[${x1}] = ${after}`)} cambia el arreglo local ${c('otro')}, y el de main conserva lo que tenía.`,
    hint: 'Antes de x = otro, x es el arreglo de main; después, es otro.',
    traps: [
      { copy: true, message: 'Esa sería la salida si el arreglo se copiara al pasarlo. La primera asignación, antes de x = otro, sí cambia el arreglo de main.' },
      { prog: { funcs: [build(false)], main }, message: 'Esa sería la salida si x = otro copiara el contenido de otro en el arreglo de main. Solo cambia a dónde apunta x: el arreglo de main ya no se modifica.' },
    ],
  };
}

function level3(r: Rng): Built {
  const n = r.int(3, 4);
  const a = Array.from({ length: n }, () => r.int(2, 9)), b = Array.from({ length: n }, () => r.int(10, 30));
  if (r.bool()) {
    const build = (swapPtrs: boolean): Program => ({ funcs: [], main: [
      arr('a', a), arr('b', b), decl('int', ['n', k(n)]), ptr('p', 'a', 'name'), ptr('q', 'b', 'name'),
      ...(swapPtrs ? [ptr('t', 'p', 'name'), ptr('p', 'q', 'name', false), ptr('q', 't', 'name', false)] : [swapLoop('a', 'b')]),
      aset('p', k(0), k(0)),
      ...show('a', 'a: '), ...show('b', 'b: '), ...show('p', 'p: '),
    ] });
    return {
      prog: build(true),
      explain: `${c('int *t = p; p = q; q = t;')} intercambia los apuntadores: ahora ${c('p')} se refiere a ${c('b')} y ${c('q')} a ${c('a')}, pero los arreglos no se mueven ni cambian. Por eso ${c('p[0] = 0')} cambia ${c('b[0]')}.`,
      hint: 'Los arreglos se quedan donde estaban; solo cambian los nombres que los señalan.',
      traps: [{ prog: build(false), message: 'Esa sería la salida si se intercambiara el contenido de los arreglos. Solo se intercambian los apuntadores: a y b conservan sus valores (salvo lo que se cambia después a través de p).' }],
    };
  }
  const f = fn('cambia', 'void', [['int[]', 'x'], ['int[]', 'y']], [ptr('t', 'x', 'name'), ptr('x', 'y', 'name', false), ptr('y', 't', 'name', false), aset('x', k(0), k(0)), aset('y', k(0), k(1))]);
  const main: Stmt[] = [arr('a', a), arr('b', b), decl('int', ['n', k(n)]), exec('cambia', v('a'), v('b')), ...show('a', 'a: '), ...show('b', 'b: ')];
  return {
    prog: { funcs: [f], main },
    explain: `Dentro de ${c('cambia')}, intercambiar ${c('x')} y ${c('y')} solo intercambia las copias de las direcciones (las referencias en Java): ${c('x')} pasa a señalar el arreglo ${c('b')} y ${c('y')} el arreglo ${c('a')}. Los arreglos de main no se intercambian, pero ${c('x[0] = 0')} cambia ${c('b[0]')} y ${c('y[0] = 1')} cambia ${c('a[0]')}.`,
    hint: 'Sigue a qué arreglo de main señala cada parámetro después del intercambio.',
    traps: [{ copy: true, message: 'Esa sería la salida si los arreglos se copiaran al pasarlos. Los parámetros señalan los arreglos de main: x[0] = 0 y y[0] = 1 sí los modifican.' }],
  };
}

export const ppAlias: Generator = {
  id: 'pp-alias',
  topic: 'pointers',
  title: 'Arreglos y alias',
  description: 'Salida de programas donde dos nombres se refieren al mismo arreglo (int *b = a en C y C++, int[] b = a en Java): alias frente a copia (normal); una función que reasigna su parámetro a un arreglo local (intermedio); intercambiar apuntadores a arreglos, en main o dentro de una función (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      const traps: { expected: string; message: string }[] = [];
      try {
        run(b.prog);
        for (const t of b.traps) traps.push({ expected: (t.copy ? run(b.prog, { copyArrays: true }) : run(t.prog!)).out.replace(/\n+$/, ''), message: t.message });
      } catch { continue; }
      return make(base, b, traps);
    }
  },
};

function make(base: Base, b: Built, traps: { expected: string; message: string }[]) {
  const steps = (res: ReturnType<typeof run>): Step[] => [{ text: b.explain }, outputStep('Siguiendo a qué arreglo señala cada nombre, el programa imprime:', res.out.replace(/\n+$/, ''))];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Asignar un arreglo a un apuntador (o a otra variable arreglo en Java) no copia los elementos: los dos nombres señalan el mismo arreglo.'],
    steps,
    traps,
  });
}
