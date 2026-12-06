// Arreglos y referencias en funciones: la función recibe un arreglo (que ya se comparte) y, además, una o
// más variables por referencia donde deja resultados. Nivel normal: duplicar los elementos con *(x + i) y
// acumular la suma en una referencia. Nivel intermedio: posición y valor del máximo en dos referencias, y usar la
// posición en main. Nivel difícil: quitar del arreglo los elementos que pasan de un límite (compactarlo) y
// actualizar su tamaño, que se pasa por referencia.
// Trampa: la salida si las variables se pasaran por valor (el arreglo sí se modifica de todos modos).
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { arr, aset, at, bin, box, bvar, decl, deref, dset, exec, fn, print, rarg, rset, run, rvar, v, type Expr, type Program, type Stmt } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { callsStep } from '../routines/lib';
import { iff, k, loop } from './lib';

interface Built { prog: Program; explain: string; hint: string }
const I = v('i');
const showN = (n: Expr): Stmt[] => [loop('i', k(0), '<', n, [print(false, at('a', I), ' ')]), print(true)];
const NOTE = `El arreglo no necesita nada especial: en los tres lenguajes la función recibe la dirección (o la referencia) del arreglo de main. Las variables int sí: ${c('int *x')} en C, ${c('int &x')} en C++ y un arreglo de un elemento en Java.`;

function level1(r: Rng): Built {
  const n = r.int(3, 5), m = r.int(2, 3);
  const a = Array.from({ length: n }, () => r.int(1, 9));
  const f = fn('escala', 'void', [['int[]', 'x'], ['int', 'n'], ['int&', 'suma']], [
    rset('suma', k(0)),
    loop('i', k(0), '<', v('n'), [dset('x', k(m), '*=', I), rset('suma', deref('x', I), '+=')]),
  ]);
  const main: Stmt[] = [arr('a', a), decl('int', ['n', k(n)]), box('s', k(-1)), exec('escala', v('a'), v('n'), rarg('s')), print(true, 's = ', bvar('s')), ...showN(v('n'))];
  return { prog: { funcs: [f], main }, explain: `${c(`*(x + i) *= ${m}`)} (en Java ${c(`x[i] *= ${m}`)}) multiplica cada elemento del arreglo de main, y la suma de los nuevos valores queda en ${c('s')} porque ${c('suma')} es la misma variable. ${NOTE}`, hint: `Primero se multiplica cada elemento por ${m} y después se suma el nuevo valor.` };
}

function level2(r: Rng): Built {
  const n = r.int(4, 6);
  let a: number[];
  do a = Array.from({ length: n }, () => r.int(1, 30)); while (new Set(a).size < n);
  const f = fn('maximo', 'void', [['int[]', 'x'], ['int', 'n'], ['int&', 'pos'], ['int&', 'val']], [
    rset('pos', k(0)), rset('val', at('x', k(0))),
    loop('i', k(1), '<', v('n'), [iff(bin('>', at('x', I), rvar('val')), [rset('pos', I), rset('val', at('x', I))])]),
  ]);
  const main: Stmt[] = [arr('a', a), decl('int', ['n', k(n)]), box('p', k(0)), box('m', k(0)),
    exec('maximo', v('a'), v('n'), rarg('p'), rarg('m')), print(true, 'max = ', bvar('m'), ' en ', bvar('p')),
    aset('a', bvar('p'), k(0)),
    exec('maximo', v('a'), v('n'), rarg('p'), rarg('m')), print(true, 'max = ', bvar('m'), ' en ', bvar('p')), ...showN(v('n'))];
  return { prog: { funcs: [f], main }, explain: `La función entrega dos resultados en ${c('p')} y ${c('m')}: la posición y el valor del máximo. Main usa la posición para borrar ese máximo (${c('a[p] = 0')}), así que la segunda llamada encuentra el segundo mayor. ${NOTE}`, hint: 'Después de poner 0 en la posición del máximo, el nuevo máximo es el segundo mayor.' };
}

function level3(r: Rng): Built {
  const n = r.int(5, 7), lim = r.int(10, 20);
  let a: number[];
  do a = Array.from({ length: n }, () => r.int(1, 30)); while (a.filter(x => x > lim).length < 2 || a.filter(x => x <= lim).length < 2);
  const f = fn('filtra', 'void', [['int[]', 'x'], ['int&', 'n'], ['int', 'lim']], [
    decl('int', ['j', k(0)]),
    loop('i', k(0), '<', rvar('n'), [iff(bin('<=', at('x', I), v('lim')), [aset('x', v('j'), at('x', I)), { k: 'step', name: 'j', op: '++' }])]),
    rset('n', v('j')),
  ]);
  const main: Stmt[] = [arr('a', a), box('n', k(n)), exec('filtra', v('a'), rarg('n'), k(lim)), print(true, 'quedan ', bvar('n')), ...showN(bvar('n'))];
  return { prog: { funcs: [f], main }, explain: `${c('filtra')} recorre el arreglo y copia hacia adelante (en la posición ${c('j')}) los elementos que no pasan de ${lim}; al final escribe en ${c('n')}, que es la variable de main, cuántos quedaron. Main imprime solo esos ${c('n')} elementos; las casillas de después conservan lo que tenían, pero ya no se imprimen. ${NOTE}`, hint: `Los elementos ≤ ${lim} se recorren hacia el principio, en el mismo orden.` };
}

export const ppFunctions: Generator = {
  id: 'pp-fn',
  topic: 'pointers',
  title: 'Arreglos y referencias en funciones',
  description: 'Salida de programas cuyas funciones reciben un arreglo y además variables por referencia para sus resultados: modificar el arreglo con *(x + i) y devolver la suma (normal); posición y valor del máximo (intermedio); compactar un arreglo y actualizar su tamaño por referencia (difícil).',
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
    callsStep('Llamadas y lo que imprime main después de cada una:', res.calls, { out: true }),
  ];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'El arreglo se comparte siempre; una variable int solo si se pasa por referencia.'],
    steps,
    traps: [{ expected: val, message: 'Esa sería la salida si las variables int se pasaran por valor: el arreglo sí cambiaría, pero los resultados no llegarían a main.' }],
  });
}
