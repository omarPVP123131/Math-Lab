// Arreglos de estructuras: un arreglo de registros (alumnos con id y nota, productos con código, precio y
// cantidad) que se recorre con g[i].campo. Nivel normal: filtrar y contar (los que aprueban), con una nota igual
// al límite. Nivel intermedio: el registro con el mayor (o menor) valor de un cálculo, con un empate. Nivel difícil: ordenar
// el arreglo por un campo con el método de la burbuja, intercambiando registros completos.
// Trampas: > en lugar de >= (la nota igual al límite), el último del empate en vez del primero, y ordenar
// solo el campo (intercambiar las notas sin los id).
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { bin, decl, fld, fset, obj, print, sarr, set, sswap, step, v, type Expr, type Program, type Stmt } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { ALUMNO, PRODUCTO, iff, k, loop, outOf } from './lib';

interface Built { prog: Program; explain: string; hint: string; traps: { prog: Program; message: string }[]; table?: Step }
const I = v('i'), N = v('n');
const g = (i: Expr, f: string) => fld(obj('g', i), f);

function level1(r: Rng): Built {
  const n = r.int(4, 6), lim = r.pick([60, 70]);
  let notas: number[];
  do notas = Array.from({ length: n }, () => r.int(lim - 25, lim + 25)); while (!notas.includes(lim) || notas.filter(x => x > lim).length < 1 || notas.filter(x => x < lim).length < 1);
  const rows = notas.map((x, i) => [101 + i, x]);
  const build = (op: '>=' | '>'): Program => ({ structs: [ALUMNO], funcs: [], main: [
    sarr('Alumno', 'g', rows), decl('int', ['n', k(n)], ['aprobados', k(0)], ['suma', k(0)]),
    loop('i', k(0), '<', N, [set('suma', g(I, 'nota'), '+='), iff(bin(op, g(I, 'nota'), k(lim)), [print(false, g(I, 'id'), ' '), step('aprobados')])]),
    print(true),
    print(true, 'aprobados: ', v('aprobados')),
    print(true, 'promedio: ', bin('/', v('suma'), N)),
  ] });
  const sum = notas.reduce((a, b) => a + b, 0);
  return {
    prog: build('>='),
    explain: `El ciclo recorre los ${n} alumnos: suma cada ${c('g[i].nota')} y, si es al menos ${lim}, imprime su ${c('id')} (no su posición ${c('i')}) y lo cuenta. La suma es ${sum} y el promedio, con división entera, ${sum} / ${n} = ${Math.trunc(sum / n)}.`,
    hint: `La condición es >= ${lim}: una nota de exactamente ${lim} también aprueba.`,
    traps: [{ prog: build('>'), message: `Esa sería la salida con > en lugar de >=: el alumno con nota exactamente ${lim} también cuenta.` }],
    table: { text: 'El arreglo:', table: { head: ['i', c('g[i].id'), c('g[i].nota'), `¿${c(`nota >= ${lim}`)}?`], rows: rows.map(([id, x], i) => [`${i}`, `${id}`, `${x}`, x >= lim ? 'sí' : 'no']) } },
  };
}

function level2(r: Rng): Built {
  const n = r.int(4, 5);
  const most = r.bool();
  let rows: number[][], vals: number[];
  for (;;) {
    rows = Array.from({ length: n }, (_, i) => [11 + i * 11, r.int(2, 9) * 5, r.int(1, 12)]);
    vals = rows.map(([, p, q]) => p * q);
    const best = most ? Math.max(...vals) : Math.min(...vals);
    if (vals.filter(x => x === best).length === 2) break;
  }
  const op = most ? '>' : '<';
  const value = (i: Expr) => bin('*', g(i, 'precio'), g(i, 'cantidad'));
  const build = (strict: boolean): Program => ({ structs: [PRODUCTO], funcs: [], main: [
    sarr('Producto', 'g', rows), decl('int', ['n', k(n)], ['b', k(0)], ['total', k(0)]),
    loop('i', k(0), '<', N, [
      set('total', value(I), '+='),
      iff(bin(strict ? op : (`${op}=` as '>=' | '<='), value(I), value(v('b'))), [set('b', I)]),
    ]),
    print(true, 'total: ', v('total')),
    print(true, most ? 'mayor valor: ' : 'menor valor: ', g(v('b'), 'codigo'), ' (', value(v('b')), ')'),
  ] });
  const best = most ? Math.max(...vals) : Math.min(...vals);
  const first = vals.indexOf(best), last = vals.lastIndexOf(best);
  return {
    prog: build(true),
    explain: `El valor de cada producto es ${c('precio * cantidad')}. ${c('b')} guarda la posición del ${most ? 'mayor' : 'menor'} visto hasta ahora; con ${c(op)} estricto, un empate no la cambia, así que gana el primero: los productos ${rows[first][0]} y ${rows[last][0]} empatan con ${best}, y queda ${rows[first][0]}. Se imprime ${c('g[b].codigo')}, no la posición.`,
    hint: `Calcula precio * cantidad de cada producto; con ${op} un empate no cambia b.`,
    traps: [{ prog: build(false), message: `Esa sería la salida con ${op}= en lugar de ${op}: con la comparación estricta, el empate lo gana el primero que aparece.` }],
    table: { text: 'Valor de cada producto:', table: { head: ['i', c('codigo'), c('precio'), c('cantidad'), c('precio * cantidad')], rows: rows.map(([cod, p, q], i) => [`${i}`, `${cod}`, `${p}`, `${q}`, `${p * q}`]) } },
  };
}

function level3(r: Rng): Built {
  const n = r.int(4, 5);
  const desc = r.bool();
  let notas: number[];
  do notas = Array.from({ length: n }, () => r.int(40, 100)); while (new Set(notas).size < n);
  const rows = notas.map((x, i) => [101 + i, x]);
  const build = (whole: boolean): Program => {
    const J = v('j'), J1 = bin('+', J, k(1));
    const swap: Stmt[] = whole ? [sswap('Alumno', 'g', J, J1)] : [decl('int', ['t', g(J, 'nota')]), fset(obj('g', J), 'nota', g(J1, 'nota')), fset(obj('g', J1), 'nota', v('t'))];
    return { structs: [ALUMNO], funcs: [], main: [
      sarr('Alumno', 'g', rows), decl('int', ['n', k(n)]),
      loop('i', k(0), '<', bin('-', N, k(1)), [loop('j', k(0), '<', bin('-', bin('-', N, k(1)), I), [iff(bin(desc ? '<' : '>', g(J, 'nota'), g(J1, 'nota')), swap)])]),
      loop('i', k(0), '<', N, [print(true, g(I, 'id'), ' ', g(I, 'nota'))]),
    ] };
  };
  // Pasadas de la burbuja, para la tabla de la solución.
  const cur = rows.map(x => x.slice()), passes: string[][] = [];
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1 - i; j++) if (desc ? cur[j][1] < cur[j + 1][1] : cur[j][1] > cur[j + 1][1]) [cur[j], cur[j + 1]] = [cur[j + 1], cur[j]];
    passes.push([`${i}`, cur.map(([id, x]) => `${id}: ${x}`).join(', ')]);
  }
  return {
    prog: build(true),
    explain: `Es el método de la burbuja ${desc ? 'de mayor a menor' : 'de menor a mayor'} nota: compara vecinos y, si están en el orden equivocado, intercambia los registros completos (en C y C++ ${c('struct Alumno t = g[j];')} copia el registro; en Java se intercambian las referencias). Cada id viaja con su nota.`,
    hint: 'Al final, las notas quedan ordenadas y cada id sigue junto a su nota.',
    traps: [{ prog: build(false), message: 'Esa sería la salida si solo se intercambiaran las notas: los id se quedarían en su lugar y quedarían junto a notas que no son suyas. El programa intercambia los registros completos.' }],
    table: { text: 'El arreglo (id: nota) después de cada pasada del ciclo externo:', table: { head: ['i', 'Arreglo'], rows: [['inicio', rows.map(([id, x]) => `${id}: ${x}`).join(', ')], ...passes] } },
  };
}

export const psArray: Generator = {
  id: 'ps-array',
  topic: 'structs',
  title: 'Arreglos de estructuras',
  description: 'Salida de programas que recorren un arreglo de registros con g[i].campo: filtrar, contar y promediar alumnos (normal); el producto de mayor o menor valor, con un empate (intermedio); ordenar por un campo con la burbuja, intercambiando registros completos (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      if (!outOf(b.prog)) continue;
      const traps = b.traps.flatMap(t => { const o = outOf(t.prog); return o ? [{ expected: o, message: t.message }] : []; });
      const main = outOf(b.prog);
      if (!traps.some(t => t.expected !== main)) continue;
      return make(base, b, traps);
    }
  },
};

function make(base: Base, b: Built, traps: { expected: string; message: string }[]) {
  const steps = (): Step[] => [...(b.table ? [b.table] : []), { text: b.explain }];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'g[i].campo es el campo del registro que está en la posición i.'],
    steps,
    traps,
  });
}
