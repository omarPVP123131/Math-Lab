// Recorridos de matrices: salida de programas que leen una matriz dada. Nivel normal: suma de cada fila o de
// cada columna, máximo con su fila y columna. Nivel intermedio: diagonales, triángulo superior o inferior,
// recorrido por columnas. Nivel difícil: transponer en el lugar (desde j = i + 1 o, con el error clásico, desde
// j = 0), producto de matrices y rotar 90° en otra matriz.
// Las trampas son los errores de concepto: filas por columnas, índices desde 1, el otro triángulo, el
// orden por filas, la transposición doble, el giro al revés.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { at2, bin, decl, mat, mset, mzeros, print, run, set, v, type Program } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { C, F, I, J, byRows, gridStep, iff, k, loop, matOut, matValues, printMat, transpose } from './lib';

interface Built { prog: Program; m: number[][]; explain: string; hint: string; traps?: { expected: string; message: string }[]; extra?: Step[] }
const lines = (...ls: string[]) => ls.join('\n');
const dims = (rows: number, cols: number) => decl('int', ['filas', k(rows)], ['cols', k(cols)]);

function level1(r: Rng): Built {
  const rows = r.int(2, 4), cols = r.int(3, 4) + (r.bool() ? 1 : 0);
  const m = matValues(r, rows, cols, 0, 9);
  const kind = r.int(0, 2);
  const rowSums = m.map(row => row.reduce((a, b) => a + b, 0));
  const colSums = transpose(m).map(col => col.reduce((a, b) => a + b, 0));
  if (kind <= 1) {
    const byRow = kind === 0;
    const outer = byRow ? 'i' : 'j', inner = byRow ? 'j' : 'i';
    const prog: Program = { funcs: [], main: [mat('m', m), dims(rows, cols), loop(outer, k(0), '<', byRow ? F : C, [decl('int', ['s', k(0)]), loop(inner, k(0), '<', byRow ? C : F, [set('s', at2('m', I, J), '+=')]), print(true, byRow ? 'fila ' : 'columna ', v(outer), ': ', v('s'))])] };
    const other = byRow ? colSums.map((s, j) => `fila ${j}: ${s}`) : rowSums.map((s, i) => `columna ${i}: ${s}`);
    return {
      prog, m,
      explain: byRow
        ? `El ciclo externo recorre las filas; para cada una, ${c('s')} vuelve a 0 y el interno suma sus ${cols} elementos.`
        : `Ahora el ciclo externo recorre las columnas (j) y el interno baja por las filas (i): se suma cada columna. El acceso sigue siendo ${c('m[i][j]')}, fila primero.`,
      hint: byRow ? 'Una línea por fila: suma los números de cada renglón.' : 'Una línea por columna: suma de arriba hacia abajo.',
      traps: [{ expected: other.join('\n'), message: byRow ? 'Esas son las sumas de las columnas; el ciclo externo recorre las filas.' : 'Esas son las sumas de las filas; aquí el ciclo externo recorre las columnas.' }],
    };
  }
  // Máximo con su posición (único).
  let mm = m;
  while (mm.flat().filter(x => x === Math.max(...mm.flat())).length > 1) mm = matValues(r, rows, cols, 0, 30);
  const mx = Math.max(...mm.flat());
  const pi = mm.findIndex(row => row.includes(mx)), pj = mm[pi].indexOf(mx);
  const prog: Program = { funcs: [], main: [mat('m', mm), dims(rows, cols), decl('int', ['mayor', at2('m', k(0), k(0))], ['fi', k(0)], ['co', k(0)]), byRows([iff(bin('>', at2('m', I, J), v('mayor')), [set('mayor', at2('m', I, J)), set('fi', I), set('co', J)])]), print(true, 'mayor = ', v('mayor'), ' en m[', v('fi'), '][', v('co'), ']')] };
  return {
    prog, m: mm,
    explain: `Se recorre la matriz por filas guardando el mayor visto y su posición. El máximo es ${mx}, en la fila ${pi} y la columna ${pj} (contando desde 0).`,
    hint: 'Fila y columna se cuentan desde 0.',
    traps: [{ expected: `mayor = ${mx} en m[${pi + 1}][${pj + 1}]`, message: 'Los índices de fila y de columna empiezan en 0.' }, { expected: `mayor = ${mx} en m[${pj}][${pi}]`, message: 'En m[fi][co] va primero la fila y después la columna.' }],
  };
}

function level2(r: Rng): Built {
  const n = r.int(3, 5);
  const m = matValues(r, n, n, 1, 9);
  const kind = r.int(0, 2);
  if (kind === 0) {
    const d1 = m.reduce((a, row, i) => a + row[i], 0), d2 = m.reduce((a, row, i) => a + row[n - 1 - i], 0);
    const prog: Program = { funcs: [], main: [mat('m', m), decl('int', ['n', k(n)], ['p', k(0)], ['s', k(0)]), loop('i', k(0), '<', v('n'), [set('p', at2('m', I, I), '+='), set('s', at2('m', I, bin('-', bin('-', v('n'), k(1)), I)), '+=')]), print(true, 'principal = ', v('p')), print(true, 'secundaria = ', v('s'))] };
    return { prog, m, explain: `Un solo ciclo basta: la diagonal principal son las casillas ${c('m[i][i]')} y la secundaria ${c('m[i][n - 1 - i]')} (de la esquina superior derecha a la inferior izquierda).${n % 2 ? ' La casilla central está en las dos.' : ''}`, hint: 'En la diagonal secundaria, la columna es n − 1 − i.', traps: [{ expected: lines(`principal = ${d2}`, `secundaria = ${d1}`), message: 'La principal va de la esquina superior izquierda a la inferior derecha (m[i][i]).' }] };
  }
  if (kind === 1) {
    const upper = r.bool();
    const sumOf = (up: boolean) => m.reduce((a, row, i) => a + row.reduce((b, x, j) => b + ((up ? j > i : j < i) ? x : 0), 0), 0);
    const prog: Program = { funcs: [], main: [mat('m', m), decl('int', ['n', k(n)], ['s', k(0)], ['cuenta', k(0)]), loop('i', k(0), '<', v('n'), [loop('j', upper ? bin('+', I, k(1)) : k(0), '<', upper ? v('n') : I, [set('s', at2('m', I, J), '+='), { k: 'step', name: 'cuenta', op: '++' }])]), print(true, 's = ', v('s'), ', casillas = ', v('cuenta'))] };
    const cnt = n * (n - 1) / 2;
    return { prog, m, explain: upper ? `El ciclo interno empieza en ${c('j = i + 1')}: solo visita las casillas a la derecha de la diagonal, el triángulo superior (${cnt} casillas).` : `El ciclo interno va de 0 hasta ${c('j < i')}: solo visita las casillas a la izquierda de la diagonal, el triángulo inferior (${cnt} casillas).`, hint: 'Escribe qué valores toma j para i = 0, 1, 2…', traps: [{ expected: `s = ${sumOf(!upper)}, casillas = ${cnt}`, message: `Ese es el otro triángulo: con ${upper ? 'j = i + 1 … n − 1 la columna es mayor que la fila (arriba)' : 'j = 0 … i − 1 la columna es menor que la fila (abajo)'}.` }, { expected: `s = ${sumOf(upper) + d(m)}, casillas = ${cnt + n}`, message: 'La diagonal no se incluye: la comparación es estricta.' }] };
  }
  const rows = r.int(2, 3), cols = r.int(3, 4);
  const mm = matValues(r, rows, cols, 1, 9);
  const prog: Program = { funcs: [], main: [mat('m', mm), dims(rows, cols), loop('j', k(0), '<', C, [loop('i', k(0), '<', F, [print(false, at2('m', I, J), ' ')])]), print(true)] };
  return { prog, m: mm, explain: `El ciclo externo es el de las columnas: se imprime la columna 0 de arriba abajo, después la columna 1, etc. (orden por columnas). El acceso sigue siendo ${c('m[i][j]')}.`, hint: 'Mira cuál ciclo es el externo: ese índice cambia más despacio.', traps: [{ expected: mm.flat().join(' ') + ' ', message: 'Ese es el orden por filas; aquí el ciclo externo recorre las columnas.' }] };
}
const d = (m: number[][]) => m.reduce((a, row, i) => a + row[i], 0);

function level3(r: Rng): Built {
  const kind = r.int(0, 2);
  if (kind === 0) {
    const n = r.int(3, 4);
    const m = matValues(r, n, n, 1, 9);
    const half = r.bool();
    const prog: Program = { funcs: [], main: [mat('m', m), decl('int', ['n', k(n)], ['t', k(0)]), loop('i', k(0), '<', v('n'), [loop('j', half ? bin('+', I, k(1)) : k(0), '<', v('n'), [set('t', at2('m', I, J)), mset('m', I, J, at2('m', J, I)), mset('m', J, I, v('t'))])]), printMat('m', v('n'), v('n'))] };
    return { prog, m, explain: half ? `Con ${c('j = i + 1')} cada par ${c('m[i][j]')}, ${c('m[j][i]')} de lados opuestos de la diagonal se intercambia una sola vez: la matriz queda transpuesta (las filas se vuelven columnas).` : `Con ${c('j = 0')} cada par se intercambia dos veces: una cuando se visita ${c('m[i][j]')} y otra cuando se visita ${c('m[j][i]')}. La matriz termina igual que al principio; para transponer, el interno debe empezar en ${c('j = i + 1')}.`, hint: half ? 'Solo se visitan las casillas arriba de la diagonal.' : 'Sigue el par m[0][1] y m[1][0]: ¿cuántas veces se intercambia?', traps: [{ expected: matOut(half ? m : transpose(m)), message: half ? 'Desde j = i + 1, cada par se intercambia una vez: la matriz sí queda transpuesta.' : 'Desde j = 0, cada par se intercambia dos veces y la matriz vuelve a ser la original.' }] };
  }
  if (kind === 1) {
    // Producto de matrices (filas × p) · (p × cols).
    const rows = 2, p = r.int(2, 3), cols = r.int(2, 3);
    const a = matValues(r, rows, p, 0, 5), b = matValues(r, p, cols, 0, 5);
    const prog: Program = { funcs: [], main: [mat('a', a), mat('b', b), mzeros('c', rows, cols), decl('int', ['filas', k(rows)], ['p', k(p)], ['cols', k(cols)]), byRows([loop('k', k(0), '<', v('p'), [mset('c', I, J, bin('*', at2('a', I, v('k')), at2('b', v('k'), J)), '+=')])]), printMat('c')] };
    const prod = a.map((row) => b[0].map((_, j) => row.reduce((s, x, q) => s + x * b[q][j], 0)));
    return { prog, m: a, explain: `Es el producto de matrices: ${c('c[i][j]')} es la fila i de ${c('a')} por la columna j de ${c('b')}, término a término (${c('a[i][k] * b[k][j]')}) y sumado. Por ejemplo, ${c('c[0][0]')} = ${a[0].map((x, q) => `${x}·${b[q][0]}`).join(' + ')} = ${prod[0][0]}.`, hint: 'Para cada casilla de c: fila de a por columna de b.', extra: [gridStep('La matriz b:', b)] };
  }
  // Rotar 90° en el sentido de las manecillas: r[j][n - 1 - i] = m[i][j].
  const n = r.int(3, 4);
  const m = matValues(r, n, n, 1, 9);
  const prog: Program = { funcs: [], main: [mat('m', m), mzeros('r', n, n), decl('int', ['n', k(n)]), loop('i', k(0), '<', v('n'), [loop('j', k(0), '<', v('n'), [mset('r', J, bin('-', bin('-', v('n'), k(1)), I), at2('m', I, J))])]), printMat('r', v('n'), v('n'))] };
  const cw = transpose(m).map(row => [...row].reverse());
  const ccw = transpose(m).reverse();
  return { prog, m, explain: `${c('r[j][n - 1 - i] = m[i][j]')} manda la fila i de ${c('m')} a la columna ${c('n - 1 - i')} de ${c('r')}: la primera fila queda como última columna. Es un giro de 90° en el sentido de las manecillas del reloj.`, hint: 'Sigue dónde queda la fila 0 de m.', traps: [{ expected: matOut(ccw), message: 'Ese es el giro en sentido contrario: la fila 0 de m va a la última columna de r, no a la primera fila al revés.' }, { expected: matOut(cw.map(row => [...row].reverse())), message: 'Esa es solo la transpuesta; falta invertir el orden de las columnas.' }].filter(t => t.expected !== matOut(cw)) };
}

export const pmTrace: Generator = {
  id: 'pm-trace',
  topic: 'matrices',
  title: 'Recorridos de matrices',
  description: 'Salida de programas que leen una matriz: suma de filas o de columnas y máximo con su posición (normal); diagonales, triángulos y recorrido por columnas (intermedio); transponer en el lugar, producto de matrices y rotar 90° (difícil).',
  generate(r, dd, seed) {
    const base = meta(this, seed, dd);
    for (;;) {
      const b = dd === 1 ? level1(r) : dd === 2 ? level2(r) : level3(r);
      try { run(b.prog); } catch { continue; }
      return make(base, b);
    }
  },
};

function make(base: Base, b: Built) {
  const steps = (): Step[] => [gridStep('La matriz con sus índices (fila i, columna j):', b.m), ...(b.extra ?? []), { text: b.explain }];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'En m[i][j], el primer índice es la fila y el segundo la columna; ambos empiezan en 0.'],
    steps,
    ...(b.traps?.length ? { traps: b.traps } : {}),
  });
}
