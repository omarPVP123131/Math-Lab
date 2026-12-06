// Funciones con arreglos: escribir una función que recibe un arreglo de int y su tamaño. Nivel normal: un
// recorrido que acumula (suma, máximo, mínimo, promedio, cuántos pares, cuántos mayores que x). Nivel intermedio:
// posición del máximo, apariciones, ¿está ordenado?, e invertir o rotar el arreglo en su lugar (se compara
// cómo queda). Nivel difícil: ordenar, segundo mayor, el más frecuente, búsqueda binaria, la mayor suma de
// elementos consecutivos y mover los ceros al final conservando el orden.
import type { CodeParam, Generator } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { c } from '../shared';
import { randArr, writingExercise, type Args, type Task, basicFns } from './lib';

const AN: CodeParam[] = [{ t: 'int[]', name: 'a' }, { t: 'int', name: 'n' }];
const ANX: CodeParam[] = [...AN, { t: 'int', name: 'x' }];
/** Caso (a, n). */
const an = (a: number[]): Args => [a, a.length];
/** Dos ejemplos y los demás casos en desorden. */
const mix = (r: Rng, ex: Args[], rest: Args[]): Args[] => [...ex, ...r.shuffle(rest)];
const sorted = (a: number[]) => [...a].sort((x, y) => x - y);
const distinct = (r: Rng, n: number, lo: number, hi: number) => r.shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, n);

const L1: ((r: Rng) => Task)[] = [
  r => ({
    fn: 'suma', ret: 'int', params: AN, mode: 'ret',
    what: `devuelve la suma de los ${c('n')} elementos del arreglo ${c('a')}.`,
    sol: 'int suma(int a[], int n) {\n  int s = 0;\n  for (int i = 0; i < n; i++) s += a[i];\n  return s;\n}',
    tests: () => mix(r, [an(randArr(r, 5, 1, 20)), an(randArr(r, 6, -10, 10))], [an([r.int(-9, 9)]), an([0, 0, 0]), an(randArr(r, 10, 50, 99)), an([-5, -5, -5, -5])]),
    idea: `Un acumulador que empieza en 0 y un ciclo que recorre los índices de 0 a ${c('n - 1')} (${c('i < n')}), sumando ${c('a[i]')}.`,
    hints: ['Recorre i de 0 a n − 1.', 'Acumula a[i] en una variable que empieza en 0.'],
  }),
  r => ({
    fn: 'maximo', ret: 'int', params: AN, mode: 'ret',
    what: `devuelve el mayor elemento del arreglo ${c('a')} de ${c('n')} elementos (${c('n')} ≥ 1).`,
    sol: 'int maximo(int a[], int n) {\n  int m = a[0];\n  for (int i = 1; i < n; i++) {\n    if (a[i] > m) m = a[i];\n  }\n  return m;\n}',
    tests: () => mix(r, [an(randArr(r, 6, 1, 50)), an(randArr(r, 5, -40, -1))], [an([r.int(-9, 9)]), an([99, 1, 2, 3]), an([1, 2, 3, 99]), an([7, 7, 7]), an(randArr(r, 9, -50, 50))]),
    idea: `El máximo provisional empieza en ${c('a[0]')} (no en 0: si todos son negativos, 0 no está en el arreglo) y se compara con cada uno de los demás.`,
    hints: ['Empieza con m = a[0].', 'Si algún a[i] es mayor que m, actualiza m.'],
  }),
  r => ({
    fn: 'minimo', ret: 'int', params: AN, mode: 'ret',
    what: `devuelve el menor elemento del arreglo ${c('a')} de ${c('n')} elementos (${c('n')} ≥ 1).`,
    sol: 'int minimo(int a[], int n) {\n  int m = a[0];\n  for (int i = 1; i < n; i++) {\n    if (a[i] < m) m = a[i];\n  }\n  return m;\n}',
    tests: () => mix(r, [an(randArr(r, 6, 1, 50)), an(randArr(r, 5, -40, 40))], [an([r.int(-9, 9)]), an([1, 50, 60, 70]), an([50, 60, 70, 1]), an([4, 4, 4]), an(randArr(r, 9, 100, 200))]),
    idea: `El mínimo provisional empieza en ${c('a[0]')} (empezar en 0 fallaría si todos son positivos) y se reemplaza por cada elemento menor.`,
    hints: ['Empieza con m = a[0].', 'Si algún a[i] es menor que m, actualiza m.'],
  }),
  r => ({
    fn: 'promedio', ret: 'int', params: AN, mode: 'ret',
    what: `devuelve el promedio entero (la suma dividida entre ${c('n')}, con división entera) de los elementos de ${c('a')}, que son positivos (${c('n')} ≥ 1).`,
    sol: 'int promedio(int a[], int n) {\n  int s = 0;\n  for (int i = 0; i < n; i++) s += a[i];\n  return s / n;\n}',
    tests: () => mix(r, [an(randArr(r, 4, 1, 20)), an(randArr(r, 5, 50, 100))], [an([r.int(1, 99)]), an([1, 2]), an([5, 5, 5, 5]), an([10, 1, 1, 1, 1, 1, 1])]),
    idea: `Primero se suma todo y después se divide una sola vez entre ${c('n')}; como ambos son ${c('int')}, la división descarta la parte decimal (7 / 2 = 3). Dividir cada elemento antes de sumar perdería los residuos.`,
    hints: ['Suma todos los elementos.', 'Divide la suma entre n al final.'],
  }),
  r => ({
    fn: 'cuentaPares', ret: 'int', params: AN, mode: 'ret',
    what: `devuelve cuántos elementos pares tiene el arreglo ${c('a')} (pueden ser negativos o cero).`,
    sol: 'int cuentaPares(int a[], int n) {\n  int k = 0;\n  for (int i = 0; i < n; i++) {\n    if (a[i] % 2 == 0) k++;\n  }\n  return k;\n}',
    tests: () => mix(r, [an(randArr(r, 6, 1, 30)), an(randArr(r, 7, -20, 20))], [an([1, 3, 5]), an([0]), an([-4, -3, -2, -1]), an([2, 4, 6, 8, 10]), an([r.int(1, 9) * 2 + 1])]),
    idea: `Un contador que aumenta cuando ${c('a[i] % 2 == 0')}. Con negativos, el residuo puede ser −1 (−3 % 2 = −1): por eso se pregunta si es 0; preguntar ${c('a[i] % 2 != 1')} contaría como pares a los impares negativos.`,
    hints: ['Un número es par si su residuo entre 2 es 0.', 'Cuidado: −3 % 2 vale −1, no 1.'],
  }),
  r => ({
    fn: 'cuentaMayores', ret: 'int', params: ANX, mode: 'ret',
    what: `devuelve cuántos elementos del arreglo ${c('a')} son estrictamente mayores que ${c('x')}.`,
    sol: 'int cuentaMayores(int a[], int n, int x) {\n  int k = 0;\n  for (int i = 0; i < n; i++) {\n    if (a[i] > x) k++;\n  }\n  return k;\n}',
    tests: () => {
      const a = randArr(r, 7, 1, 20);
      return mix(r, [[...an(a), a[r.int(0, 6)]], [...an(randArr(r, 6, -10, 10)), 0]], [[...an([5, 5, 5]), 5], [...an([1, 2, 3]), 0], [...an([1, 2, 3]), 3], [...an([r.int(1, 9)]), -1], [...an(randArr(r, 9, 1, 100)), 50]]);
    },
    idea: `Un contador y un recorrido; la comparación es ${c('a[i] > x')} (con ${c('>=')} contaría también los iguales a ${c('x')}).`,
    hints: ['Cuenta los a[i] con a[i] > x.', 'Los elementos iguales a x no cuentan.'],
  }),
];

const L2: ((r: Rng) => Task)[] = [
  r => ({
    fn: 'posicionMaximo', ret: 'int', params: AN, mode: 'ret',
    what: `devuelve la posición (índice, desde 0) del mayor elemento de ${c('a')}; si se repite, la de su primera aparición (${c('n')} ≥ 1).`,
    sol: 'int posicionMaximo(int a[], int n) {\n  int p = 0;\n  for (int i = 1; i < n; i++) {\n    if (a[i] > a[p]) p = i;\n  }\n  return p;\n}',
    tests: () => mix(r, [an(distinct(r, 6, 1, 40)), an([3, 9, 2, 9, 1])], [an([r.int(1, 9)]), an([9, 1, 2]), an([1, 2, 9]), an([-5, -2, -9]), an([4, 4, 4, 4]), an(randArr(r, 10, 1, 30))]),
    idea: `Se guarda la posición ${c('p')} del mayor visto hasta ahora y se compara ${c('a[i]')} con ${c('a[p]')}. Con ${c('>')} (no ${c('>=')}) un empate no cambia ${c('p')}, así que queda la primera aparición.`,
    hints: ['Guarda la posición, no el valor.', 'Con > en lugar de >=, los empates conservan la primera posición.'],
  }),
  r => ({
    fn: 'apariciones', ret: 'int', params: ANX, mode: 'ret',
    what: `devuelve cuántas veces aparece ${c('x')} en el arreglo ${c('a')}.`,
    sol: 'int apariciones(int a[], int n, int x) {\n  int k = 0;\n  for (int i = 0; i < n; i++) {\n    if (a[i] == x) k++;\n  }\n  return k;\n}',
    tests: () => {
      const a = randArr(r, 9, 1, 5);
      return mix(r, [[...an(a), a[0]], [...an(randArr(r, 6, 1, 9)), 10]], [[...an([7]), 7], [...an([7]), 3], [...an([2, 2, 2, 2]), 2], [...an([-1, 0, -1, 0]), -1], [...an(randArr(r, 12, 0, 3)), r.int(0, 3)]]);
    },
    idea: `Un recorrido completo con un contador que aumenta cuando ${c('a[i] == x')} (con dos signos de igual: ${c('=')} sería una asignación).`,
    hints: ['Compara cada a[i] con x.', 'Usa == para comparar.'],
  }),
  r => ({
    fn: 'estaOrdenado', ret: 'int', params: AN, mode: 'ret',
    what: `devuelve ${c('1')} si los elementos de ${c('a')} están en orden no decreciente (cada uno es menor o igual que el siguiente) y ${c('0')} si no.`,
    sol: 'int estaOrdenado(int a[], int n) {\n  for (int i = 0; i < n - 1; i++) {\n    if (a[i] > a[i + 1]) return 0;\n  }\n  return 1;\n}',
    tests: () => mix(r, [an(sorted(randArr(r, 6, 1, 50))), an([3, 8, 5, 10, 12])], [an([r.int(1, 9)]), an([1, 1, 1]), an([1, 2, 3, 4, 0]), an([9, 1, 2, 3]), an([-3, -1, 0, 0, 7]), an([5, 4])]),
    idea: `Se comparan los pares de vecinos ${c('a[i]')} y ${c('a[i + 1]')}; el ciclo llega hasta ${c('i < n - 1')} para que ${c('a[i + 1]')} no se salga del arreglo. En cuanto un par está al revés, se devuelve 0; si ninguno lo está, 1. Con un solo elemento no hay pares y está ordenado.`,
    hints: ['Compara cada elemento con el siguiente.', 'El último índice válido para i + 1 es n − 1: el ciclo termina en i < n − 1.'],
  }),
  r => ({
    fn: 'invierte', ret: 'void', params: AN, mode: 'arr', arg: 0,
    what: `invierte el orden de los elementos de ${c('a')} en el mismo arreglo (el primero queda al final y viceversa), sin usar otro arreglo.`,
    sol: 'void invierte(int a[], int n) {\n  int i = 0;\n  int j = n - 1;\n  while (i < j) {\n    int t = a[i];\n    a[i] = a[j];\n    a[j] = t;\n    i++;\n    j--;\n  }\n}',
    tests: () => mix(r, [an(randArr(r, 5, 1, 9)), an(randArr(r, 6, 10, 99))], [an([r.int(1, 9)]), an([1, 2]), an([4, 4, 4]), an(randArr(r, 9, -9, 9))]),
    idea: `Dos índices, ${c('i')} desde el inicio y ${c('j')} desde el final, intercambian sus elementos (con una variable auxiliar) y se acercan hasta cruzarse. Recorrer todo el arreglo intercambiando lo dejaría como estaba: cada par se intercambiaría dos veces.`,
    hints: ['Intercambia a[0] con a[n − 1], a[1] con a[n − 2]…', 'Detente a la mitad: mientras i < j.'],
  }),
  r => ({
    fn: 'rotaIzquierda', ret: 'void', params: AN, mode: 'arr', arg: 0,
    what: `rota los elementos de ${c('a')} una posición a la izquierda en el mismo arreglo: cada elemento pasa a la posición anterior y el primero pasa al final.`,
    sol: 'void rotaIzquierda(int a[], int n) {\n  int primero = a[0];\n  for (int i = 0; i < n - 1; i++) a[i] = a[i + 1];\n  a[n - 1] = primero;\n}',
    tests: () => mix(r, [an(distinct(r, 5, 1, 9)), an(randArr(r, 6, 10, 99))], [an([r.int(1, 9)]), an([1, 2]), an([3, 3, 3]), an(randArr(r, 8, -9, 9))]),
    idea: `Se guarda el primero, se recorre el arreglo copiando cada ${c('a[i + 1]')} en ${c('a[i]')} (de izquierda a derecha, para no pisar valores que aún se necesitan) y al final se pone el primero en ${c('a[n - 1]')}.`,
    hints: ['Guarda a[0] antes de moverlos.', 'a[i] = a[i + 1] para i de 0 a n − 2.'],
  }),
];

const L3: ((r: Rng) => Task)[] = [
  r => ({
    fn: 'ordena', ret: 'void', params: AN, mode: 'arr', arg: 0,
    what: `ordena los elementos de ${c('a')} de menor a mayor, en el mismo arreglo, con el método que prefieras (burbuja, selección, inserción…).`,
    sol: 'void ordena(int a[], int n) {\n  for (int i = 0; i < n - 1; i++) {\n    for (int j = 0; j < n - 1 - i; j++) {\n      if (a[j] > a[j + 1]) {\n        int t = a[j];\n        a[j] = a[j + 1];\n        a[j + 1] = t;\n      }\n    }\n  }\n}',
    tests: () => mix(r, [an(randArr(r, 6, 1, 50)), an(randArr(r, 7, -20, 20))], [an([r.int(1, 9)]), an([2, 1]), an([1, 2, 3, 4]), an([5, 4, 3, 2, 1]), an([3, 1, 3, 1, 3]), an(randArr(r, 12, 0, 99))]),
    idea: `Con burbuja: cada pasada compara vecinos y los intercambia si están al revés; tras la pasada ${c('i')}, los ${c('i + 1')} mayores ya están en su lugar al final, por eso el ciclo de adentro llega hasta ${c('n - 1 - i')}. Selección (llevar el menor de lo que falta a la posición ${c('i')}) o inserción también sirven.`,
    hints: ['Burbuja: compara a[j] con a[j + 1] y si están al revés, intercámbialos.', 'Repite las pasadas n − 1 veces.'],
  }),
  r => ({
    fn: 'segundoMayor', ret: 'int', params: AN, mode: 'ret',
    what: `devuelve el segundo mayor elemento de ${c('a')}, cuyos ${c('n')} elementos son distintos (${c('n')} ≥ 2), recorriendo el arreglo una sola vez y sin modificarlo.`,
    sol: 'int segundoMayor(int a[], int n) {\n  int m1 = a[0];\n  int m2 = a[1];\n  if (m2 > m1) {\n    m1 = a[1];\n    m2 = a[0];\n  }\n  for (int i = 2; i < n; i++) {\n    if (a[i] > m1) {\n      m2 = m1;\n      m1 = a[i];\n    } else if (a[i] > m2) {\n      m2 = a[i];\n    }\n  }\n  return m2;\n}',
    tests: () => mix(r, [an(distinct(r, 6, 1, 50)), an(distinct(r, 7, -40, 40))], [an([1, 2]), an([2, 1]), an([9, 8, 1, 2, 3]), an([1, 2, 3, 8, 9]), an([-5, -9, -1, -7]), an(distinct(r, 12, 0, 99))]),
    idea: `Se guardan el mayor ${c('m1')} y el segundo ${c('m2')}, ordenando primero los dos primeros elementos. Con cada nuevo ${c('a[i]')}: si supera al mayor, el mayor anterior pasa a ser el segundo; si solo supera al segundo, lo reemplaza. Empezar ambos en 0 fallaría con negativos.`,
    hints: ['Guarda el mayor y el segundo mayor a la vez.', 'Si a[i] supera al mayor, el mayor anterior pasa a ser el segundo.'],
  }),
  r => ({
    fn: 'masFrecuente', ret: 'int', params: AN, mode: 'ret',
    what: `devuelve el valor que más veces aparece en ${c('a')}; si hay empate, el menor de ellos (${c('n')} ≥ 1).`,
    sol: 'int masFrecuente(int a[], int n) {\n  int mejor = a[0];\n  int veces = 0;\n  for (int i = 0; i < n; i++) {\n    int k = 0;\n    for (int j = 0; j < n; j++) {\n      if (a[j] == a[i]) k++;\n    }\n    if (k > veces || (k == veces && a[i] < mejor)) {\n      mejor = a[i];\n      veces = k;\n    }\n  }\n  return mejor;\n}',
    tests: () => mix(r, [an([3, 1, 3, 2, 1, 3]), an(randArr(r, 10, 1, 5))], [an([r.int(1, 9)]), an([5, 4, 3]), an([2, 2, 7, 7]), an([7, 7, 2, 2]), an([-1, -1, 0, 0, 0]), an(randArr(r, 12, 1, 4))]),
    idea: `Para cada ${c('a[i]')} se cuentan sus apariciones con un segundo ciclo; se guarda el valor con más apariciones, y en un empate se prefiere el menor. Ordenar primero también funciona, pero modificaría el arreglo.`,
    hints: ['Para cada elemento, cuenta cuántas veces aparece.', 'En un empate, quédate con el valor menor.'],
  }),
  r => ({
    fn: 'buscaBinaria', ret: 'int', params: ANX, mode: 'ret',
    what: `devuelve la posición de ${c('x')} en el arreglo ${c('a')}, que está ordenado de menor a mayor y no tiene repetidos, o ${c('-1')} si no está; usa búsqueda binaria.`,
    sol: 'int buscaBinaria(int a[], int n, int x) {\n  int lo = 0;\n  int hi = n - 1;\n  while (lo <= hi) {\n    int mid = (lo + hi) / 2;\n    if (a[mid] == x) return mid;\n    if (a[mid] < x) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}',
    tests: () => {
      const a = sorted(distinct(r, 9, 1, 60));
      return mix(r, [[...an(a), a[r.int(1, 7)]], [...an(a), a[0] + 1 === a[1] ? 61 : a[0] + 1]], [[...an(a), a[0]], [...an(a), a[8]], [...an(a), 0], [...an(a), 99], [...an([5]), 5], [...an([5]), 4], [...an([2, 4]), 4]]);
    },
    idea: `Se mantiene el intervalo ${c('[lo, hi]')} donde podría estar ${c('x')}. En cada vuelta se mira el centro: si es ${c('x')}, se devuelve; si es menor, ${c('x')} solo puede estar a la derecha (${c('lo = mid + 1')}); si es mayor, a la izquierda (${c('hi = mid - 1')}). Cuando el intervalo queda vacío (${c('lo > hi')}), no está.`,
    hints: ['Mantén dos índices lo y hi y mira el elemento del centro.', 'La condición del ciclo es lo <= hi.'],
  }),
  r => ({
    fn: 'sumaMaxima', ret: 'int', params: AN, mode: 'ret',
    what: `devuelve la mayor suma de elementos consecutivos de ${c('a')} (al menos un elemento; puede haber negativos).`,
    sol: 'int sumaMaxima(int a[], int n) {\n  int mejor = a[0];\n  int actual = 0;\n  for (int i = 0; i < n; i++) {\n    actual += a[i];\n    if (actual > mejor) mejor = actual;\n    if (actual < 0) actual = 0;\n  }\n  return mejor;\n}',
    tests: () => mix(r, [an([2, -5, 3, 4, -1, 2, -6, 1]), an(randArr(r, 9, -9, 9))], [an([r.int(1, 9)]), an([-3, -1, -2]), an([1, 2, 3]), an([5, -10, 5]), an([-2, 0, -1]), an(randArr(r, 14, -20, 20))]),
    idea: `Algoritmo de Kadane: ${c('actual')} es la mejor suma que termina en ${c('a[i]')}; si se vuelve negativa, conviene empezar de nuevo (vale 0). ${c('mejor')} guarda la mayor vista, y empieza en ${c('a[0]')} para que, si todos son negativos, se devuelva el mayor de ellos. Probar todos los tramos con dos ciclos también funciona.`,
    hints: ['Prueba todos los tramos a[i..j] con dos ciclos, o usa el algoritmo de Kadane.', 'Si todos son negativos, la respuesta es el mayor de ellos.'],
  }),
  r => ({
    fn: 'cerosAlFinal', ret: 'void', params: AN, mode: 'arr', arg: 0,
    what: `mueve todos los ceros de ${c('a')} al final del mismo arreglo, conservando el orden de los demás elementos.`,
    sol: 'void cerosAlFinal(int a[], int n) {\n  int k = 0;\n  for (int i = 0; i < n; i++) {\n    if (a[i] != 0) {\n      a[k] = a[i];\n      k++;\n    }\n  }\n  for (int i = k; i < n; i++) a[i] = 0;\n}',
    tests: () => mix(r, [an([0, 3, 0, 5, 7, 0, 2]), an(randArr(r, 8, 0, 4))], [an([0]), an([4]), an([0, 0, 0]), an([1, 2, 3]), an([5, 0]), an([-1, 0, -2, 0])]),
    idea: `${c('k')} es la siguiente posición libre del frente: cada elemento distinto de 0 se copia en ${c('a[k]')} (en el orden en que aparece) y ${c('k')} avanza. Al final, las posiciones de ${c('k')} en adelante se llenan con ceros.`,
    hints: ['Copia los distintos de 0 al frente, en orden.', 'Después llena con ceros lo que queda.'],
  }),
];

export const pwArr: Generator = {
  id: 'pw-arr',
  topic: 'writing',
  title: 'Funciones con arreglos',
  description: 'Escribir una función que recibe un arreglo de int y su tamaño, verificada con casos de prueba: un recorrido que acumula, como la suma, el máximo, el mínimo, el promedio o cuántos cumplen una condición (normal); posición del máximo, apariciones, si está ordenado, e invertir o rotar el arreglo en su lugar (intermedio); ordenar, segundo mayor, el más frecuente, búsqueda binaria, la mayor suma consecutiva y mover los ceros al final (difícil).',
  basic: basicFns('suma', 'promedio', 'cuentaPares'),
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const pool = d === 1 ? L1 : d === 2 ? L2 : L3;
      const ex = writingExercise(base, r, r.pick(pool)(r));
      if (ex) return ex;
    }
  },
};
