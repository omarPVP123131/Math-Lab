// Funciones con matrices (desde 0.33.0): escribir una función que recibe una matriz de enteros (int m[][C]
// en C y C++, con el número de columnas en la firma; int[][] en Java; una lista de listas en Python;
// &[[i32; C]] en Rust) y la recorre con dos índices. Cada ejercicio fija el número de columnas (3 o 4) y
// las pruebas usan matrices con ese número de columnas (y distintos renglones, salvo las cuadradas).
// Nivel normal: suma de todos los elementos, cuántos son pares, suma de un renglón y de una columna.
// Nivel intermedio: el máximo, la traza, la diagonal secundaria, el renglón de mayor suma, multiplicar por un número
// (la función modifica la matriz) y la suma del borde. Nivel difícil: simétrica, triangular superior, cuadrado
// mágico, transponer en su lugar y puntos silla.
import type { CodeParam, Generator } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { c } from '../shared';
import { writingExercise, type Args, type Task, basicFns } from './lib';

type M = number[][];
/** Matriz de f × cols con valores en [lo, hi]. */
const rand = (r: Rng, f: number, cols: number, lo: number, hi: number): M => Array.from({ length: f }, () => Array.from({ length: cols }, () => r.int(lo, hi)));
const fill = (f: number, cols: number, x: number): M => Array.from({ length: f }, () => Array(cols).fill(x));
/** Parámetros: la matriz y sus renglones y columnas. */
const MFC = (k: number): CodeParam[] => [{ t: 'int[][]', name: 'm', cols: k }, { t: 'int', name: 'f' }, { t: 'int', name: 'c' }];
/** Parámetros de una matriz cuadrada de n × n. */
const MN = (k: number): CodeParam[] => [{ t: 'int[][]', name: 'm', cols: k }, { t: 'int', name: 'n' }];
const fc = (m: M): Args => [m, m.length, m[0].length];
const sq = (m: M): Args => [m, m.length];
/** Dos ejemplos y los demás casos en desorden. */
const mix = (r: Rng, ex: Args[], rest: Args[]): Args[] => [...ex, ...r.shuffle(rest)];
const transpose = (m: M): M => m[0].map((_, j) => m.map(row => row[j]));
const symmetric = (r: Rng, n: number): M => { const m = rand(r, n, n, -5, 9); for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) m[i][j] = m[j][i]; return m; };
const identity = (n: number): M => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
const upper = (r: Rng, n: number): M => rand(r, n, n, -5, 9).map((row, i) => row.map((x, j) => (j < i ? 0 : x)));
/** La misma matriz con un elemento debajo de la diagonal (o fuera de ella) cambiado. */
const spoil = (r: Rng, m: M): M => { const n = m.length, i = r.int(1, n - 1), j = r.int(0, i - 1), x = m.map(row => row.slice()); x[i][j] += r.pick([1, 2, -1, 3]); return x; };
const LO_SHU: M = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
const DURER: M = [[16, 3, 2, 13], [5, 10, 11, 8], [9, 6, 7, 12], [4, 15, 14, 1]];
/** Un cuadrado mágico de n × n (rotado o reflejado, y con una constante sumada a todo). */
const magic = (r: Rng, n: number): M => {
  let m = n === 3 ? LO_SHU : DURER;
  for (let k = r.int(0, 3); k > 0; k--) m = transpose(m).map(row => row.reverse());
  if (r.int(0, 1)) m = m.map(row => row.slice().reverse());
  const add = r.int(0, 5);
  return m.map(row => row.map(x => x + add));
};
/** Cuadrado latino: renglones y columnas suman lo mismo, pero las diagonales no. */
const latin = (n: number): M => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => ((i + j) % n) + 1));
const swap2 = (r: Rng, m: M): M => { const x = m.map(row => row.slice()); const n = m.length; const [a, b] = [r.int(0, n - 1), r.int(0, n - 1)]; const t = x[0][a]; x[0][a] = x[n - 1][b]; x[n - 1][b] = t; return x; };
const mHead = (fn: string, k: number, rest = 'int f, int c') => `int ${fn}(int m[][${k}], ${rest})`;

const L1: ((r: Rng, k: number) => Task)[] = [
  (r, k) => ({
    fn: 'sumaTotal', ret: 'int', params: MFC(k), mode: 'ret',
    what: `devuelve la suma de todos los elementos de la matriz ${c('m')}, de ${c('f')} renglones y ${c('c')} columnas.`,
    sol: `${mHead('sumaTotal', k)} {\n  int s = 0;\n  for (int i = 0; i < f; i++) {\n    for (int j = 0; j < c; j++) {\n      s += m[i][j];\n    }\n  }\n  return s;\n}`,
    tests: () => mix(r, [fc(rand(r, 2, k, 0, 9)), fc(rand(r, 3, k, -9, 9))], [fc(rand(r, 1, k, 1, 9)), fc(fill(2, k, 0)), fc(rand(r, 4, k, -20, -1)), fc(rand(r, 4, k, -50, 50)), fc(fill(3, k, 7))]),
    idea: `Dos ciclos anidados: el de afuera recorre los renglones (${c('i')} de 0 a ${c('f - 1')}) y el de adentro las columnas (${c('j')} de 0 a ${c('c - 1')}); cada elemento ${c('m[i][j]')} se suma a un acumulador que empieza en 0.`,
    hints: ['Usa dos ciclos: uno para los renglones y, dentro, uno para las columnas.', 'Acumula m[i][j] en una variable que empieza en 0.'],
  }),
  (r, k) => ({
    fn: 'cuentaPares', ret: 'int', params: MFC(k), mode: 'ret',
    what: `devuelve cuántos elementos pares tiene la matriz ${c('m')}, de ${c('f')} renglones y ${c('c')} columnas (el 0 y los negativos pares también cuentan).`,
    sol: `${mHead('cuentaPares', k)} {\n  int k = 0;\n  for (int i = 0; i < f; i++) {\n    for (int j = 0; j < c; j++) {\n      if (m[i][j] % 2 == 0) k++;\n    }\n  }\n  return k;\n}`,
    tests: () => mix(r, [fc(rand(r, 2, k, 1, 9)), fc(rand(r, 3, k, -9, 9))], [fc(fill(1, k, 3)), fc(fill(2, k, 0)), fc(rand(r, 4, k, -9, -1)), fc(rand(r, 3, k, 10, 30).map(row => row.map(x => 2 * x))), fc(rand(r, 4, k, -30, 30))]),
    idea: `Se recorre toda la matriz con dos ciclos y se cuenta cada elemento con residuo 0 al dividirlo entre 2: ${c('m[i][j] % 2 == 0')}. Con negativos el residuo puede ser −1 en C, C++, Java y Rust, por eso se compara con 0 y no con 1.`,
    hints: ['Recorre todos los elementos con dos ciclos anidados.', 'Un número es par si m[i][j] % 2 == 0.'],
  }),
  (r, k) => {
    const sumRow = (m: M): Args => [m, k, r.int(0, m.length - 1)];
    return {
      fn: 'sumaRenglon', ret: 'int', params: [{ t: 'int[][]', name: 'm', cols: k }, { t: 'int', name: 'c' }, { t: 'int', name: 'r' }], mode: 'ret',
      what: `devuelve la suma de los elementos del renglón ${c('r')} de la matriz ${c('m')}, que tiene ${c('c')} columnas (los renglones se cuentan desde 0).`,
      sol: `${mHead('sumaRenglon', k, 'int c, int r')} {\n  int s = 0;\n  for (int j = 0; j < c; j++) {\n    s += m[r][j];\n  }\n  return s;\n}`,
      tests: () => {
        const big = rand(r, 4, k, -9, 9);
        return mix(r, [sumRow(rand(r, 3, k, 0, 9)), sumRow(rand(r, 4, k, -9, 9))], [[big, k, 0], [big, k, 3], [rand(r, 1, k, -9, 9), k, 0], sumRow(fill(3, k, 0)), sumRow(rand(r, 2, k, -40, 40))]);
      },
      idea: `El renglón ${c('r')} está fijo: basta un ciclo sobre las columnas (${c('j')} de 0 a ${c('c - 1')}) que sume ${c('m[r][j]')}. No hace falta recorrer los demás renglones.`,
      hints: ['El índice del renglón no cambia: siempre es r.', 'Recorre las columnas j de 0 a c − 1 y suma m[r][j].'],
    };
  },
  (r, k) => {
    const sumCol = (m: M): Args => [m, m.length, r.int(0, k - 1)];
    return {
      fn: 'sumaColumna', ret: 'int', params: [{ t: 'int[][]', name: 'm', cols: k }, { t: 'int', name: 'f' }, { t: 'int', name: 'j' }], mode: 'ret',
      what: `devuelve la suma de los elementos de la columna ${c('j')} de la matriz ${c('m')}, que tiene ${c('f')} renglones (las columnas se cuentan desde 0).`,
      sol: `${mHead('sumaColumna', k, 'int f, int j')} {\n  int s = 0;\n  for (int i = 0; i < f; i++) {\n    s += m[i][j];\n  }\n  return s;\n}`,
      tests: () => {
        const big = rand(r, 4, k, -9, 9);
        return mix(r, [sumCol(rand(r, 3, k, 0, 9)), sumCol(rand(r, 4, k, -9, 9))], [[big, 4, 0], [big, 4, k - 1], [rand(r, 1, k, -9, 9), 1, r.int(0, k - 1)], sumCol(fill(2, k, 5)), sumCol(rand(r, 3, k, -40, 40))]);
      },
      idea: `Ahora la columna ${c('j')} está fija y cambia el renglón: un ciclo con ${c('i')} de 0 a ${c('f - 1')} que sume ${c('m[i][j]')}. El primer índice es siempre el renglón y el segundo la columna.`,
      hints: ['La columna no cambia: siempre es j.', 'Recorre los renglones i de 0 a f − 1 y suma m[i][j].'],
    };
  },
];

const L2: ((r: Rng, k: number) => Task)[] = [
  (r, k) => ({
    fn: 'maximo', ret: 'int', params: MFC(k), mode: 'ret',
    what: `devuelve el elemento más grande de la matriz ${c('m')}, de ${c('f')} renglones y ${c('c')} columnas (puede haber negativos).`,
    sol: `${mHead('maximo', k)} {\n  int mx = m[0][0];\n  for (int i = 0; i < f; i++) {\n    for (int j = 0; j < c; j++) {\n      if (m[i][j] > mx) mx = m[i][j];\n    }\n  }\n  return mx;\n}`,
    tests: () => {
      const last = rand(r, 3, k, 0, 9); last[2][k - 1] = 50;
      const first = rand(r, 2, k, 0, 9); first[0][0] = 40;
      return mix(r, [fc(rand(r, 2, k, 0, 30)), fc(rand(r, 3, k, -9, 9))], [fc(rand(r, 3, k, -30, -1)), fc(last), fc(first), fc(rand(r, 1, k, -9, 9)), fc(fill(2, k, -4))]);
    },
    idea: `El máximo empieza en el primer elemento, ${c('m[0][0]')} (no en 0: si todos son negativos, 0 no estaría en la matriz), y se compara con cada elemento; si uno es mayor, pasa a ser el máximo.`,
    hints: ['Empieza con mx = m[0][0], no con 0.', 'Recorre todos los elementos y actualiza mx cuando encuentres uno mayor.'],
  }),
  (r, k) => ({
    fn: 'traza', ret: 'int', params: MN(k), mode: 'ret',
    what: `devuelve la traza de la matriz cuadrada ${c('m')} de ${c('n')} × ${c('n')}: la suma de los elementos de la diagonal principal (${c('m[0][0]')}, ${c('m[1][1]')}, …).`,
    sol: `${mHead('traza', k, 'int n')} {\n  int s = 0;\n  for (int i = 0; i < n; i++) {\n    s += m[i][i];\n  }\n  return s;\n}`,
    tests: () => mix(r, [sq(rand(r, k, k, 0, 9)), sq(rand(r, k, k, -9, 9))], [sq(identity(k)), sq(fill(k, k, 0)), sq(rand(r, k, k, -30, -1)), sq(upper(r, k)), sq(fill(k, k, 3))]),
    idea: `En la diagonal principal el renglón y la columna son iguales, así que basta un ciclo: ${c('m[i][i]')} con ${c('i')} de 0 a ${c('n - 1')}. Dos ciclos con ${c('if (i == j)')} también funcionan, pero recorren toda la matriz.`,
    hints: ['En la diagonal principal, el renglón y la columna son el mismo número.', 'Un solo ciclo basta: suma m[i][i].'],
  }),
  (r, k) => ({
    fn: 'diagonalSecundaria', ret: 'int', params: MN(k), mode: 'ret',
    what: `devuelve la suma de la diagonal secundaria de la matriz cuadrada ${c('m')} de ${c('n')} × ${c('n')}: la que va de la esquina superior derecha (${c('m[0][n - 1]')}) a la inferior izquierda (${c('m[n - 1][0]')}).`,
    sol: `${mHead('diagonalSecundaria', k, 'int n')} {\n  int s = 0;\n  for (int i = 0; i < n; i++) {\n    s += m[i][n - 1 - i];\n  }\n  return s;\n}`,
    tests: () => mix(r, [sq(rand(r, k, k, 0, 9)), sq(rand(r, k, k, -9, 9))], [sq(identity(k)), sq(identity(k).map(row => row.reverse())), sq(fill(k, k, 0)), sq(rand(r, k, k, -30, -1)), sq(magic(r, k))]),
    idea: `En la diagonal secundaria, el renglón ${c('i')} y la columna suman ${c('n - 1')}: el elemento del renglón ${c('i')} es ${c('m[i][n - 1 - i]')}. Con ${c('i = 0')} es la última columna y con ${c('i = n - 1')}, la primera.`,
    hints: ['En el renglón i, la diagonal secundaria está en la columna n − 1 − i.', 'Un ciclo sobre i basta.'],
  }),
  (r, k) => ({
    fn: 'renglonMayor', ret: 'int', params: MFC(k), mode: 'ret',
    what: `devuelve el índice (desde 0) del renglón de ${c('m')} cuya suma es la mayor. Si hay empate, el primero de ellos. La matriz tiene ${c('f')} renglones y ${c('c')} columnas.`,
    sol: `${mHead('renglonMayor', k)} {\n  int mejor = 0;\n  int maxS = 0;\n  for (int i = 0; i < f; i++) {\n    int s = 0;\n    for (int j = 0; j < c; j++) {\n      s += m[i][j];\n    }\n    if (i == 0 || s > maxS) {\n      maxS = s;\n      mejor = i;\n    }\n  }\n  return mejor;\n}`,
    tests: () => {
      const tie = rand(r, 3, k, 0, 9); tie[2] = tie[1].slice().reverse(); tie[0] = tie[0].map(() => 0);
      return mix(r, [fc(rand(r, 3, k, 0, 9)), fc(rand(r, 4, k, -9, 9))], [fc(rand(r, 1, k, -9, 9)), fc(fill(3, k, 2)), fc(tie), fc(rand(r, 4, k, -30, -1)), fc(rand(r, 2, k, -9, 9))]);
    },
    idea: `Para cada renglón se calcula su suma con un ciclo interno (el acumulador vuelve a 0 en cada renglón) y se compara con la mayor encontrada; se guarda también el índice. Con ${c('>')} (y no ${c('>=')}) gana el primero en un empate.`,
    hints: ['Calcula la suma de cada renglón; reinicia el acumulador antes del ciclo interno.', 'Guarda la mayor suma y su renglón; actualízalos solo si la nueva suma es estrictamente mayor.'],
  }),
  (r, k) => ({
    fn: 'multiplica', ret: 'void', params: [...MFC(k), { t: 'int', name: 'x' }], mode: 'arr', arg: 0,
    what: `multiplica cada elemento de la matriz ${c('m')} (de ${c('f')} renglones y ${c('c')} columnas) por ${c('x')}. No devuelve nada: modifica la matriz que recibe.`,
    sol: `void multiplica(int m[][${k}], int f, int c, int x) {\n  for (int i = 0; i < f; i++) {\n    for (int j = 0; j < c; j++) {\n      m[i][j] *= x;\n    }\n  }\n}`,
    tests: () => mix(r, [[...fc(rand(r, 2, k, 0, 9)), r.int(2, 5)], [...fc(rand(r, 3, k, -9, 9)), -2]], [[...fc(rand(r, 1, k, -9, 9)), 0], [...fc(rand(r, 2, k, -9, 9)), 1], [...fc(rand(r, 3, k, -9, 9)), -1], [...fc(fill(2, k, 0)), 7], [...fc(rand(r, 4, k, 0, 20)), 10]]),
    idea: `La matriz se pasa por referencia (en C y C++, su dirección; en Java, Python y Rust, una referencia), así que los cambios dentro de la función se ven afuera: basta ${c('m[i][j] *= x')} en dos ciclos. En Rust el parámetro debe ser ${c('&mut')}.`,
    hints: ['Los cambios a m[i][j] dentro de la función se ven fuera de ella.', 'Recorre todos los elementos y multiplica cada uno por x.'],
  }),
  (r, k) => ({
    fn: 'sumaBorde', ret: 'int', params: MFC(k), mode: 'ret',
    what: `devuelve la suma de los elementos del borde de la matriz ${c('m')} (primer y último renglón, primera y última columna), de ${c('f')} renglones y ${c('c')} columnas. Cada elemento se suma una sola vez, aunque esté en una esquina.`,
    sol: `${mHead('sumaBorde', k)} {\n  int s = 0;\n  for (int i = 0; i < f; i++) {\n    for (int j = 0; j < c; j++) {\n      if (i == 0 || i == f - 1 || j == 0 || j == c - 1) s += m[i][j];\n    }\n  }\n  return s;\n}`,
    tests: () => mix(r, [fc(rand(r, 3, k, 0, 9)), fc(rand(r, 4, k, -9, 9))], [fc(rand(r, 1, k, 1, 9)), fc(rand(r, 2, k, -9, 9)), fc(fill(4, k, 1)), fc(fill(3, k, 0)), fc(rand(r, 4, k, -30, 30))]),
    idea: `Se recorre toda la matriz y se suma solo lo que está en el borde: el renglón es 0 o ${c('f - 1')}, o la columna es 0 o ${c('c - 1')}. Así ninguna esquina se cuenta dos veces (sumar los cuatro lados por separado sí las repite) y funciona aunque haya un solo renglón.`,
    hints: ['Un elemento está en el borde si i es 0 o f − 1, o si j es 0 o c − 1.', 'Con una sola condición unida con || cada esquina se suma una vez.'],
  }),
];

const L3: ((r: Rng, k: number) => Task)[] = [
  (r, k) => ({
    fn: 'esSimetrica', ret: 'int', params: MN(k), mode: 'ret',
    what: `devuelve ${c('1')} si la matriz cuadrada ${c('m')} de ${c('n')} × ${c('n')} es simétrica (${c('m[i][j] == m[j][i]')} para todo ${c('i')} y ${c('j')}) y ${c('0')} si no.`,
    sol: `${mHead('esSimetrica', k, 'int n')} {\n  for (int i = 0; i < n; i++) {\n    for (int j = 0; j < i; j++) {\n      if (m[i][j] != m[j][i]) return 0;\n    }\n  }\n  return 1;\n}`,
    tests: () => { const s = symmetric(r, k); return mix(r, [sq(s), sq(spoil(r, symmetric(r, k)))], [sq(identity(k)), sq(fill(k, k, 0)), sq(spoil(r, s)), sq(symmetric(r, k)), sq(transpose(spoil(r, symmetric(r, k)))), sq(rand(r, k, k, 1, 9).map((row, i) => row.map((x, j) => (i === j ? x : i + j))))]); },
    idea: `Se compara cada elemento con su reflejo respecto a la diagonal; al primer par distinto, ya no es simétrica (${c('return 0')}). Basta revisar debajo de la diagonal (${c('j < i')}): cada par se compara una vez y la diagonal no hace falta. Solo si todo coincide se devuelve 1, después de los ciclos.`,
    hints: ['Compara m[i][j] con m[j][i].', 'Devuelve 0 en cuanto encuentres un par distinto; el 1 va después de los ciclos.'],
  }),
  (r, k) => ({
    fn: 'esTriangularSuperior', ret: 'int', params: MN(k), mode: 'ret',
    what: `devuelve ${c('1')} si la matriz cuadrada ${c('m')} de ${c('n')} × ${c('n')} es triangular superior (todos los elementos debajo de la diagonal principal valen 0) y ${c('0')} si no. Lo que está en la diagonal o arriba de ella puede valer cualquier cosa.`,
    sol: `${mHead('esTriangularSuperior', k, 'int n')} {\n  for (int i = 1; i < n; i++) {\n    for (int j = 0; j < i; j++) {\n      if (m[i][j] != 0) return 0;\n    }\n  }\n  return 1;\n}`,
    tests: () => mix(r, [sq(upper(r, k)), sq(spoil(r, upper(r, k)))], [sq(identity(k)), sq(fill(k, k, 0)), sq(fill(k, k, 1)), sq(transpose(upper(r, k)).map((row, i) => row.map((x, j) => (i === j ? x : x + (j < i ? 1 : 0))))), sq(upper(r, k)), sq(spoil(r, fill(k, k, 0)))]),
    idea: `Debajo de la diagonal están los elementos con columna menor que el renglón (${c('j < i')}). Se revisan solo esos y, si alguno no es 0, se devuelve 0 de inmediato; si ninguno falla, 1.`,
    hints: ['Debajo de la diagonal principal, la columna es menor que el renglón: j < i.', 'Devuelve 0 si alguno de esos elementos no es 0.'],
  }),
  (r, k) => ({
    fn: 'esCuadradoMagico', ret: 'int', params: MN(k), mode: 'ret',
    what: `devuelve ${c('1')} si la matriz cuadrada ${c('m')} de ${c('n')} × ${c('n')} es un cuadrado mágico (todos sus renglones, todas sus columnas y las dos diagonales suman lo mismo) y ${c('0')} si no.`,
    sol: `${mHead('esCuadradoMagico', k, 'int n')} {\n  int obj = 0;\n  for (int j = 0; j < n; j++) {\n    obj += m[0][j];\n  }\n  for (int i = 0; i < n; i++) {\n    int sr = 0;\n    int sc = 0;\n    for (int j = 0; j < n; j++) {\n      sr += m[i][j];\n      sc += m[j][i];\n    }\n    if (sr != obj || sc != obj) return 0;\n  }\n  int d1 = 0;\n  int d2 = 0;\n  for (int i = 0; i < n; i++) {\n    d1 += m[i][i];\n    d2 += m[i][n - 1 - i];\n  }\n  if (d1 != obj || d2 != obj) return 0;\n  return 1;\n}`,
    tests: () => mix(r, [sq(magic(r, k)), sq(latin(k))], [sq(magic(r, k)), sq(fill(k, k, 4)), sq(swap2(r, magic(r, k))), sq(identity(k)), sq(magic(r, k).map(row => row.map(x => x * 2))), sq(transpose(latin(k)).map(row => row.reverse()))]),
    idea: `La suma del primer renglón es el objetivo. Un ciclo sobre ${c('i')} calcula a la vez la suma del renglón ${c('i')} (${c('m[i][j]')}) y la de la columna ${c('i')} (${c('m[j][i]')}); después se suman las dos diagonales (${c('m[i][i]')} y ${c('m[i][n - 1 - i]')}). Cualquier suma distinta del objetivo da 0. Un cuadrado latino (cada renglón es el anterior recorrido) tiene renglones y columnas iguales, pero no sus diagonales.`,
    hints: ['Toma como objetivo la suma del primer renglón.', 'Revisa cada renglón, cada columna y las dos diagonales; si alguna suma es distinta, devuelve 0.'],
  }),
  (r, k) => ({
    fn: 'transpone', ret: 'void', params: MN(k), mode: 'arr', arg: 0,
    what: `transpone en su lugar la matriz cuadrada ${c('m')} de ${c('n')} × ${c('n')}: cada ${c('m[i][j]')} intercambia su valor con ${c('m[j][i]')}, y los renglones pasan a ser columnas. No devuelve nada: modifica la matriz que recibe.`,
    sol: `void transpone(int m[][${k}], int n) {\n  for (int i = 0; i < n; i++) {\n    for (int j = i + 1; j < n; j++) {\n      int t = m[i][j];\n      m[i][j] = m[j][i];\n      m[j][i] = t;\n    }\n  }\n}`,
    tests: () => mix(r, [sq(rand(r, k, k, 0, 9)), sq(rand(r, k, k, -9, 9))], [sq(identity(k)), sq(symmetric(r, k)), sq(upper(r, k)), sq(fill(k, k, 2)), sq(rand(r, k, k, -30, 30))]),
    idea: `Se intercambia cada elemento de arriba de la diagonal con su reflejo, usando una variable temporal. El ciclo interno empieza en ${c('j = i + 1')}: si recorriera toda la matriz, cada par se intercambiaría dos veces y la matriz quedaría igual que al principio.`,
    hints: ['Intercambia m[i][j] con m[j][i] usando una variable temporal.', 'Recorre solo arriba de la diagonal (j > i); si no, cada par se intercambia dos veces.'],
  }),
  (r, k) => ({
    fn: 'puntosSilla', ret: 'int', params: MFC(k), mode: 'ret',
    what: `devuelve cuántos puntos silla tiene la matriz ${c('m')}, de ${c('f')} renglones y ${c('c')} columnas: elementos que son el menor de su renglón y, a la vez, el mayor de su columna (con empates, también cuentan).`,
    sol: `${mHead('puntosSilla', k)} {\n  int k = 0;\n  for (int i = 0; i < f; i++) {\n    for (int j = 0; j < c; j++) {\n      int ok = 1;\n      for (int t = 0; t < c; t++) {\n        if (m[i][t] < m[i][j]) ok = 0;\n      }\n      for (int t = 0; t < f; t++) {\n        if (m[t][j] > m[i][j]) ok = 0;\n      }\n      if (ok == 1) k++;\n    }\n  }\n  return k;\n}`,
    tests: () => {
      // Una matriz con un punto silla seguro: el renglón 0 es grande y su mínimo es el máximo de su columna.
      const s = rand(r, 3, k, 0, 5); s[0] = s[0].map(() => r.int(7, 9)); s[0][r.int(0, k - 1)] = 6;
      return mix(r, [fc(s), fc(rand(r, 3, k, 0, 9))], [fc(fill(2, k, 1)), fc(rand(r, 1, k, 0, 9)), fc(rand(r, 4, k, -9, 9)), fc(identity(k).slice(0, 3)), fc(rand(r, 2, k, 0, 3))]);
    },
    idea: `Para cada elemento se revisa su renglón (ninguno menor) y su columna (ninguno mayor) con dos ciclos más; una bandera empieza en 1 y pasa a 0 si algo falla. Se usan ${c('<')} y ${c('>')} estrictos para que los empates no lo descarten. En una matriz con todos iguales, todos son puntos silla.`,
    hints: ['Para m[i][j], revisa todo su renglón y toda su columna.', 'Usa una bandera: empieza en 1 y pon 0 si algún elemento del renglón es menor o alguno de la columna es mayor.'],
  }),
];

const GIVEN = (k: number) => `La matriz tiene ${k} columnas: en C y C++ se recibe como ${c(`int m[][${k}]`)} (el número de columnas va en la firma), en Java como ${c('int[][] m')}, en Python como una lista de listas y en Rust como ${c(`&[[i32; ${k}]]`)}.`;

export const pwMat: Generator = {
  id: 'pw-mat',
  topic: 'writing',
  title: 'Funciones con matrices',
  description: 'Escribir una función que recibe una matriz de enteros (int m[][C] en C y C++, int[][] en Java, lista de listas en Python, &[[i32; C]] en Rust) y la recorre con dos índices, verificada con casos de prueba: suma total, cuántos pares, suma de un renglón o de una columna (normal); máximo, traza, diagonal secundaria, renglón de mayor suma, multiplicar por un número y suma del borde (intermedio); simétrica, triangular superior, cuadrado mágico, transponer en su lugar y puntos silla (difícil).',
  basic: basicFns('sumaTotal', 'sumaRenglon', 'sumaColumna'),
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const pool = d === 1 ? L1 : d === 2 ? L2 : L3;
      const k = r.pick([3, 4]);
      const ex = writingExercise(base, r, r.pick(pool)(r, k), [GIVEN(k)]);
      if (ex) return ex;
    }
  },
};
