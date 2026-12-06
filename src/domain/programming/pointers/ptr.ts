// Apuntadores: un apuntador guarda la dirección de una variable (int *p = &a) y *p es esa variable. En Java
// no hay apuntadores: la variable compartida es un arreglo de 1 elemento (int[] a = {5}) y el «apuntador»
// otra referencia al mismo arreglo (int[] p = a), así que el programa hace lo mismo en los tres lenguajes.
// Nivel normal: modificar a través de *p y cambiar a dónde apunta p. Nivel intermedio: dos apuntadores al mismo lugar,
// compararlos (p == q) e intercambiar apuntadores frente a intercambiar valores. Nivel difícil: un apuntador al
// inicio de un arreglo con *(p + i).
// Trampa: la salida si un apuntador guardara una copia del valor.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { arr, at, bin, box, bvar, decl, deref, dset, peq, print, ptr, run, v, type Program, type Stmt } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { asCopies, iff, k, loop, memStep } from './lib';

interface Built { prog: Program; explain: string; hint: string; copyTrap: boolean; alt?: { prog: Program; message: string } }

function level1(r: Rng): Built {
  const a = r.int(2, 9), b = r.int(10, 20), s = r.int(2, 6), m = r.int(2, 3);
  const kind = r.int(0, 1);
  const main: Stmt[] = kind === 0
    ? [box('a', k(a)), box('b', k(b)), ptr('p', 'a', 'addr'), dset('p', bin('+', deref('p'), k(s))), ptr('p', 'b', 'addr', false), dset('p', k(m), '*='), print(true, 'a = ', bvar('a'), ', b = ', bvar('b'), ', *p = ', deref('p'))]
    : [box('a', k(a)), ptr('p', 'a', 'addr'), decl('int', ['x', deref('p')]), dset('p', k(s), '+='), { k: 'set', name: 'x', op: '*=', e: k(m) }, print(true, 'a = ', bvar('a'), ', x = ', v('x'), ', *p = ', deref('p'))];
  return {
    prog: { funcs: [], main },
    explain: kind === 0
      ? `${c('p')} guarda la dirección de ${c('a')}: ${c('*p = *p + ' + s)} cambia ${c('a')}. Después ${c('p = &b;')} solo cambia a dónde apunta ${c('p')} (no copia nada), y ${c('*p *= ' + m)} cambia ${c('b')}. En Java, ${c('p')} es otra referencia al mismo arreglo de 1 elemento.`
      : `${c('int x = *p;')} copia en ${c('x')} el valor de ${c('a')} en ese momento: ${c('x')} es otra variable. ${c('*p += ' + s)} cambia ${c('a')} (y ${c('*p')}), pero no ${c('x')}; ${c('x *= ' + m)} no cambia ${c('a')}.`,
    hint: 'Anota a dónde apunta p después de cada instrucción: *p es esa variable.',
    copyTrap: true,
  };
}

function level2(r: Rng): Built {
  const a = r.int(2, 9), b = r.int(10, 20);
  const kind = r.int(0, 2);
  if (kind === 0) {
    // Dos apuntadores al mismo lugar.
    const s = r.int(2, 5);
    const main: Stmt[] = [box('a', k(a)), box('b', k(b)), ptr('p', 'a', 'addr'), ptr('q', 'p', 'name'), dset('q', k(s), '+='), iff(peq('p', 'q'), [print(true, 'p y q apuntan al mismo lugar')]), ptr('p', 'b', 'addr', false), dset('q', deref('p'), '+='), iff(peq('p', 'q'), [print(true, 'siguen juntos')], [print(true, 'ya no')]), print(true, 'a = ', bvar('a'), ', b = ', bvar('b'))];
    return { prog: { funcs: [], main }, explain: `${c('q = p;')} copia la dirección: ${c('p')} y ${c('q')} apuntan a ${c('a')}, y ${c('*q += ' + s)} cambia ${c('a')}. ${c('p == q')} compara direcciones, no valores. Al hacer ${c('p = &b;')}, ${c('q')} sigue apuntando a ${c('a')}: ${c('*q += *p')} suma ${c('b')} a ${c('a')}.`, hint: 'Cambiar a dónde apunta p no mueve a q.', copyTrap: true };
  }
  const swapPtr = kind === 1;
  // Intercambiar apuntadores (las variables no cambian) o intercambiar valores (sí cambian).
  const body: Stmt[] = swapPtr
    ? [ptr('t', 'p', 'name'), ptr('p', 'q', 'name', false), ptr('q', 't', 'name', false)]
    : [decl('int', ['t', deref('p')]), dset('p', deref('q')), dset('q', v('t'))];
  const other: Stmt[] = !swapPtr
    ? [ptr('t', 'p', 'name'), ptr('p', 'q', 'name', false), ptr('q', 't', 'name', false)]
    : [decl('int', ['t', deref('p')]), dset('p', deref('q')), dset('q', v('t'))];
  const mk = (b2: Stmt[]): Program => ({ funcs: [], main: [box('a', k(a)), box('b', k(b)), ptr('p', 'a', 'addr'), ptr('q', 'b', 'addr'), ...b2, dset('p', k(1), '+='), print(true, 'a = ', bvar('a'), ', b = ', bvar('b')), print(true, '*p = ', deref('p'), ', *q = ', deref('q'))] });
  return {
    prog: mk(body),
    alt: swapPtr
      ? { prog: mk(other), message: 'Esa sería la salida si se intercambiaran los valores de a y b. int *t = p; p = q; q = t; intercambia los apuntadores: a y b no cambian, solo a cuál señala cada uno.' }
      : { prog: mk(other), message: 'Esa sería la salida si se intercambiaran los apuntadores. int t = *p; *p = *q; *q = t; cambia los valores de a y b; p sigue apuntando a a.' },
    explain: swapPtr
      ? `Se intercambian los apuntadores, no los valores: después, ${c('p')} apunta a ${c('b')} y ${c('q')} a ${c('a')}, pero ${c('a')} y ${c('b')} no cambian. Por eso ${c('*p += 1')} incrementa ${c('b')}.`
      : `Se intercambian los valores a través de los apuntadores: ${c('a')} y ${c('b')} cambian, y ${c('p')} sigue apuntando a ${c('a')}. Por eso ${c('*p += 1')} incrementa ${c('a')}.`,
    hint: swapPtr ? 'int *t = p; copia una dirección, no un número.' : 'int t = *p; copia un número; *p = *q; cambia la variable a la que apunta p.',
    copyTrap: !swapPtr,
  };
}

function level3(r: Rng): Built {
  const n = r.int(4, 6);
  const vals = Array.from({ length: n }, () => r.int(1, 9));
  const kind = r.int(0, 1);
  if (kind === 0) {
    const j = r.int(1, n - 1);
    const main: Stmt[] = [arr('a', vals), decl('int', ['n', k(n)], ['s', k(0)]), ptr('p', 'a', 'name'), loop('i', k(0), '<', v('n'), [{ k: 'set', name: 's', op: '+=', e: deref('p', v('i')) }]), dset('p', k(10), '+=', k(j)), dset('p', bin('*', deref('p'), k(2))), print(true, 's = ', v('s')), loop('i', k(0), '<', v('n'), [print(false, at('a', v('i')), ' ')]), print(true)];
    return { prog: { funcs: [], main }, explain: `${c('int *p = a;')} hace que ${c('p')} apunte al primer elemento (el nombre de un arreglo es la dirección de su elemento 0). ${c('*(p + i)')} es ${c('a[i]')}: el ciclo suma el arreglo. ${c(`*(p + ${j}) += 10`)} cambia ${c(`a[${j}]`)} y ${c('*p')} es ${c('a[0]')}. En Java, ${c('p')} es otra referencia al mismo arreglo y se escribe ${c('p[i]')}.`, hint: '*(p + i) es lo mismo que a[i]; *p es a[0].', copyTrap: false };
  }
  // Dos apuntadores a dos arreglos; luego ambos al mismo.
  const w = Array.from({ length: n }, () => r.int(1, 9));
  const mk = (move: boolean): Program => ({ funcs: [], main: [arr('a', vals), arr('b', w), decl('int', ['n', k(n)]), ptr('p', 'a', 'name'), ptr('q', 'b', 'name'), dset('q', deref('p'), '=', k(0)), ...(move ? [ptr('q', 'p', 'name', false)] : []), dset('q', k(5), '+=', k(1)), loop('i', k(0), '<', v('n'), [print(false, at('a', v('i')), ' ')]), print(true), loop('i', k(0), '<', v('n'), [print(false, at('b', v('i')), ' ')]), print(true)] });
  return { prog: mk(true), alt: { prog: mk(false), message: 'Esa sería la salida si q siguiera apuntando a b. Después de q = p; q apunta al mismo arreglo que p, es decir, a a.' }, explain: `Primero ${c('*(q + 0) = *p')} copia ${c('a[0]')} en ${c('b[0]')}. Después ${c('q = p;')} hace que ${c('q')} también apunte a ${c('a')}: ${c('*(q + 1) += 5')} cambia ${c('a[1]')}, no ${c('b[1]')}.`, hint: 'Después de q = p, q ya no se refiere a b.', copyTrap: false };
}

export const ppPointers: Generator = {
  id: 'pp-ptr',
  topic: 'pointers',
  title: 'Apuntadores',
  description: 'Salida de programas con apuntadores (int *p = &a, *p) en C y C++; en Java, la variable compartida es un arreglo de un elemento y el apuntador otra referencia a él. Modificar a través de *p y cambiar a dónde apunta (normal); dos apuntadores al mismo lugar, compararlos e intercambiar apuntadores frente a valores (intermedio); apuntadores a arreglos con *(p + i) (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      const traps: { expected: string; message: string }[] = [];
      try {
        run(b.prog);
        if (b.copyTrap) traps.push({ expected: run({ funcs: [], main: asCopies(b.prog.main) }).out.replace(/\n+$/, ''), message: COPY });
        if (b.alt) traps.push({ expected: run(b.alt.prog).out.replace(/\n+$/, ''), message: b.alt.message });
      } catch { continue; }
      return make(base, b, traps);
    }
  },
};

const COPY = 'Esa sería la salida si el apuntador guardara una copia del valor. p guarda la dirección de la variable (en Java, una referencia al mismo arreglo): lo que se haga con *p le pasa a esa variable.';

function make(base: Base, b: Built, traps: { expected: string; message: string }[]) {
  const steps = (res: ReturnType<typeof run>): Step[] => [
    { text: b.explain },
    memStep('Memoria después de cada instrucción (el valor de cada variable y a cuál apunta cada apuntador):', b.prog.main, res.mem),
  ];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Un apuntador guarda una dirección: *p no es una copia, es la variable misma.'],
    steps,
    ...(traps.length ? { traps } : {}),
  });
}
