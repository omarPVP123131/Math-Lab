// Recursión: escribir una función recursiva, sin ciclos (el verificador revisa ambas cosas). Nivel normal:
// factorial, suma de 1 a n, potencia y producto por sumas. Nivel intermedio: suma y cantidad de dígitos, máximo
// común divisor, Fibonacci y la representación binaria (impresa). Nivel difícil: con arreglos (suma, máximo,
// apariciones, palíndromo entre dos índices), combinaciones con el triángulo de Pascal y las torres de Hanoi
// (impresas).
import type { CodeParam, Generator } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { c } from '../shared';
import { ints, randArr, writingExercise, type Args, type Task, basicFns } from './lib';

const REC = { recursion: true };
const one = (r: Rng, ex: [number, number], pool: number[]): Args[] => [[ex[0]], [ex[1]], ...r.shuffle(pool.filter(x => x !== ex[0] && x !== ex[1]).map(x => [x]))];
const AN: CodeParam[] = [{ t: 'int[]', name: 'a' }, { t: 'int', name: 'n' }];
const an = (a: number[]): Args => [a, a.length];
const mix = (r: Rng, ex: Args[], rest: Args[]): Args[] => [...ex, ...r.shuffle(rest)];

const L1: ((r: Rng) => Task)[] = [
  r => ({
    ...REC, fn: 'factorial', ret: 'int', params: ints('n'), mode: 'ret',
    what: `devuelve ${c('n!')}, para 0 ≤ ${c('n')} ≤ 12 (0! = 1).`,
    sol: 'int factorial(int n) {\n  if (n == 0) return 1;\n  return n * factorial(n - 1);\n}',
    tests: () => one(r, [r.int(4, 6), r.int(7, 9)], [0, 1, 2, 12, 10]),
    idea: `Caso base: 0! = 1. Caso recursivo: ${c('n! = n · (n − 1)!')}. Cada llamada reduce ${c('n')} en 1, así que siempre se llega al caso base.`,
    hints: ['¿Cuánto vale 0!?', 'n! = n · (n − 1)!'],
  }),
  r => ({
    ...REC, fn: 'sumaHasta', ret: 'int', params: ints('n'), mode: 'ret',
    what: `devuelve 1 + 2 + … + ${c('n')} (${c('n')} ≥ 0; con 0, la suma es 0).`,
    sol: 'int sumaHasta(int n) {\n  if (n == 0) return 0;\n  return n + sumaHasta(n - 1);\n}',
    tests: () => one(r, [r.int(4, 6), r.int(10, 20)], [0, 1, 2, 100]),
    idea: `La suma hasta ${c('n')} es ${c('n')} más la suma hasta ${c('n − 1')}; la suma hasta 0 es 0 (caso base).`,
    hints: ['¿Cuál es el caso más pequeño?', 'sumaHasta(n) = n + sumaHasta(n − 1)'],
  }),
  r => ({
    ...REC, fn: 'potencia', ret: 'int', params: ints('b', 'e'), mode: 'ret',
    what: `devuelve ${c('b')} elevado a ${c('e')} (${c('e')} ≥ 0).`,
    sol: 'int potencia(int b, int e) {\n  if (e == 0) return 1;\n  return b * potencia(b, e - 1);\n}',
    tests: () => [[r.int(2, 5), r.int(3, 5)], [-r.int(2, 3), 3], ...r.shuffle([[r.int(2, 9), 0], [0, 0], [0, 3], [1, 20], [-1, 7], [2, 30]] as Args[])],
    idea: `${c('b⁰ = 1')} es el caso base, y ${c('bᵉ = b · bᵉ⁻¹')} el recursivo: el exponente baja en 1 en cada llamada.`,
    hints: ['b⁰ = 1.', 'bᵉ = b · bᵉ⁻¹'],
  }),
  r => ({
    ...REC, fn: 'producto', ret: 'int', params: ints('a', 'b'), mode: 'ret',
    what: `devuelve ${c('a * b')} usando solo sumas (sin ${c('*')}), con ${c('b')} ≥ 0.`,
    sol: 'int producto(int a, int b) {\n  if (b == 0) return 0;\n  return a + producto(a, b - 1);\n}',
    tests: () => [[r.int(3, 9), r.int(3, 6)], [-r.int(2, 9), r.int(2, 5)], ...r.shuffle([[r.int(2, 9), 0], [0, 5], [1, 1], [7, 1], [r.int(10, 20), r.int(20, 40)]] as Args[])],
    idea: `${c('a · b = a + a · (b − 1)')}, y ${c('a · 0 = 0')} es el caso base. Así, ${c('producto(a, b)')} suma ${c('a')} exactamente ${c('b')} veces.`,
    hints: ['a · 0 = 0.', 'a · b = a + a · (b − 1)'],
  }),
];

const L2: ((r: Rng) => Task)[] = [
  r => ({
    ...REC, fn: 'sumaDigitos', ret: 'int', params: ints('n'), mode: 'ret',
    what: `devuelve la suma de los dígitos de ${c('n')} (${c('n')} ≥ 0).`,
    sol: 'int sumaDigitos(int n) {\n  if (n < 10) return n;\n  return n % 10 + sumaDigitos(n / 10);\n}',
    tests: () => one(r, [r.int(1000, 9999), r.int(100000, 999999)], [0, r.int(1, 9), 10, 1000, r.int(10000000, 99999999)]),
    idea: `Un número de un dígito es su propia suma (caso base). Si tiene más, la suma es el último dígito (${c('n % 10')}) más la suma de los demás (${c('sumaDigitos(n / 10)')}).`,
    hints: ['Con un solo dígito, la suma es el número.', 'Último dígito + suma de los dígitos restantes.'],
  }),
  r => ({
    ...REC, fn: 'cuentaDigitos', ret: 'int', params: ints('n'), mode: 'ret',
    what: `devuelve cuántos dígitos tiene ${c('n')} (${c('n')} ≥ 0; el 0 tiene uno).`,
    sol: 'int cuentaDigitos(int n) {\n  if (n < 10) return 1;\n  return 1 + cuentaDigitos(n / 10);\n}',
    tests: () => one(r, [r.int(100, 999), r.int(100000, 999999)], [0, r.int(1, 9), 10, 99, r.int(1000000000, 2000000000)]),
    idea: `Con menos de 10 hay un dígito (incluido el 0). Si no, hay uno más que en ${c('n / 10')}, que es ${c('n')} sin su último dígito.`,
    hints: ['Un número menor que 10 tiene un dígito.', 'n tiene un dígito más que n / 10.'],
  }),
  r => ({
    ...REC, fn: 'mcd', ret: 'int', params: ints('a', 'b'), mode: 'ret',
    what: `devuelve el máximo común divisor de ${c('a')} y ${c('b')} (${c('a')} ≥ 1, ${c('b')} ≥ 0) con el algoritmo de Euclides: mcd(a, 0) = a y mcd(a, b) = mcd(b, a % b).`,
    sol: 'int mcd(int a, int b) {\n  if (b == 0) return a;\n  return mcd(b, a % b);\n}',
    tests: () => {
      const g = r.int(3, 12);
      return [[g * r.pick([4, 5, 7]), g * r.pick([6, 9, 11])], [r.pick([17, 19, 23]), r.pick([10, 12, 14])], ...r.shuffle([[r.int(2, 50), 0], [1, 1], [12, 12], [r.int(2, 9), r.int(2, 9) * 6], [r.pick([1071, 270]), r.pick([462, 192])]] as Args[])];
    },
    idea: `La definición ya es recursiva: el caso base es ${c('b == 0')} (el resultado es ${c('a')}) y el recursivo llama con ${c('(b, a % b)')}. Como ${c('a % b')} < ${c('b')}, el segundo argumento baja en cada llamada y llega a 0.`,
    hints: ['El caso base es b == 0.', 'mcd(a, b) = mcd(b, a % b)'],
  }),
  r => ({
    ...REC, fn: 'fibonacci', ret: 'int', params: ints('n'), mode: 'ret',
    what: `devuelve el término ${c('n')} de Fibonacci: F(0) = 0, F(1) = 1 y F(n) = F(n − 1) + F(n − 2), para 0 ≤ ${c('n')} ≤ 20.`,
    sol: 'int fibonacci(int n) {\n  if (n < 2) return n;\n  return fibonacci(n - 1) + fibonacci(n - 2);\n}',
    tests: () => one(r, [r.int(5, 8), r.int(10, 14)], [0, 1, 2, 20]),
    idea: `Dos casos base (F(0) = 0 y F(1) = 1, juntos en ${c('n < 2')}) y la suma de las dos llamadas anteriores. Es correcta pero lenta: F(20) hace 21891 llamadas, porque repite los mismos cálculos muchas veces.`,
    hints: ['Hay dos casos base: n = 0 y n = 1.', 'F(n) = F(n − 1) + F(n − 2)'],
  }),
  r => ({
    ...REC, fn: 'binario', ret: 'void', params: ints('n'), mode: 'out', shown: 2,
    what: `imprime la representación binaria de ${c('n')} (${c('n')} ≥ 0), sin salto de línea; por ejemplo, con 6 imprime ${c('110')}.`,
    sol: 'void binario(int n) {\n  if (n >= 2) binario(n / 2);\n  printf("%d", n % 2);\n}',
    tests: () => one(r, [r.int(5, 15), r.int(40, 100)], [0, 1, 2, 255, 256, r.int(1000, 5000)]),
    idea: `El último dígito binario es ${c('n % 2')}, y los anteriores son la representación de ${c('n / 2')}. Por eso primero se hace la llamada recursiva (que imprime los dígitos de la izquierda) y después se imprime ${c('n % 2')}: imprimir antes de llamar daría los dígitos al revés.`,
    hints: ['El último dígito es n % 2; los demás son el binario de n / 2.', 'Llama primero e imprime después.'],
  }),
];

const L3: ((r: Rng) => Task)[] = [
  r => ({
    ...REC, fn: 'sumaArreglo', ret: 'int', params: AN, mode: 'ret',
    what: `devuelve la suma de los primeros ${c('n')} elementos de ${c('a')} (${c('n')} ≥ 0).`,
    sol: 'int sumaArreglo(int a[], int n) {\n  if (n == 0) return 0;\n  return sumaArreglo(a, n - 1) + a[n - 1];\n}',
    tests: () => mix(r, [an(randArr(r, 5, 1, 20)), an(randArr(r, 6, -10, 10))], [an([r.int(1, 9)]), [[4, 5, 6], 0], an([0, 0]), an(randArr(r, 12, 1, 99))]),
    idea: `La suma de los primeros ${c('n')} es la suma de los primeros ${c('n − 1')} más el último de ellos, ${c('a[n - 1]')}; con ${c('n')} = 0 no hay elementos y la suma es 0.`,
    hints: ['Con n = 0, la suma es 0.', 'suma(a, n) = suma(a, n − 1) + a[n − 1]'],
  }),
  r => ({
    ...REC, fn: 'maximoArreglo', ret: 'int', params: AN, mode: 'ret',
    what: `devuelve el mayor de los primeros ${c('n')} elementos de ${c('a')} (${c('n')} ≥ 1).`,
    sol: 'int maximoArreglo(int a[], int n) {\n  if (n == 1) return a[0];\n  int m = maximoArreglo(a, n - 1);\n  if (a[n - 1] > m) return a[n - 1];\n  return m;\n}',
    tests: () => mix(r, [an(randArr(r, 6, 1, 50)), an(randArr(r, 5, -40, -1))], [an([r.int(-9, 9)]), an([99, 1, 2]), an([1, 2, 99]), an([5, 5, 5]), an(randArr(r, 12, -99, 99))]),
    idea: `Con un elemento, ese es el mayor. Con más, se calcula el mayor de los primeros ${c('n − 1')} (una sola llamada, guardada en ${c('m')}) y se compara con ${c('a[n - 1]')}. Llamar dos veces (en la comparación y en el return) sería correcto pero exponencialmente lento.`,
    hints: ['Con n = 1, el mayor es a[0].', 'Compara a[n − 1] con el mayor de los demás.'],
  }),
  r => ({
    ...REC, fn: 'apariciones', ret: 'int', params: [...AN, { t: 'int', name: 'x' }], mode: 'ret',
    what: `devuelve cuántas veces aparece ${c('x')} entre los primeros ${c('n')} elementos de ${c('a')}.`,
    sol: 'int apariciones(int a[], int n, int x) {\n  if (n == 0) return 0;\n  int k = apariciones(a, n - 1, x);\n  if (a[n - 1] == x) return k + 1;\n  return k;\n}',
    tests: () => {
      const a = randArr(r, 9, 1, 4);
      return mix(r, [[...an(a), a[0]], [...an(randArr(r, 6, 1, 9)), 10]], [[...an([7]), 7], [[7, 7], 0, 7], [...an([2, 2, 2]), 2], [...an(randArr(r, 12, 0, 2)), 1]]);
    },
    idea: `Con ${c('n')} = 0 no hay apariciones. Si no, se cuentan las de los primeros ${c('n − 1')} y se suma 1 si el último, ${c('a[n - 1]')}, es ${c('x')}.`,
    hints: ['Con n = 0, el resultado es 0.', 'Cuenta en los primeros n − 1 y revisa a[n − 1].'],
  }),
  r => ({
    ...REC, fn: 'palindromo', ret: 'int', params: [{ t: 'int[]', name: 'a' }, { t: 'int', name: 'i' }, { t: 'int', name: 'j' }], mode: 'ret',
    what: `devuelve ${c('1')} si los elementos de ${c('a')} de la posición ${c('i')} a la ${c('j')} se leen igual en ambos sentidos y ${c('0')} si no (se llama con ${c('i')} = 0 y ${c('j')} = n − 1).`,
    sol: 'int palindromo(int a[], int i, int j) {\n  if (i >= j) return 1;\n  if (a[i] != a[j]) return 0;\n  return palindromo(a, i + 1, j - 1);\n}',
    tests: () => {
      const p = (a: number[]): Args => [a, 0, a.length - 1];
      const h = randArr(r, 3, 1, 9);
      return mix(r, [p([...h, ...[...h].reverse()]), p([1, 2, 3, 2, 4])], [p([r.int(1, 9)]), p([5, 5]), p([5, 6]), p([...h, 0, ...[...h].reverse()]), p([1, 2, 3, 1]), p([4, 1, 1, 3])]);
    },
    idea: `Si el tramo tiene 0 o 1 elementos (${c('i >= j')}), es palíndromo. Si los extremos ${c('a[i]')} y ${c('a[j]')} son distintos, no lo es. Si son iguales, la respuesta es la del tramo interior, ${c('palindromo(a, i + 1, j - 1)')}.`,
    hints: ['Compara los extremos a[i] y a[j].', 'Si son iguales, revisa el tramo de i + 1 a j − 1.'],
  }),
  r => ({
    ...REC, fn: 'combinaciones', ret: 'int', params: ints('n', 'k'), mode: 'ret',
    what: `devuelve C(n, k) con la regla del triángulo de Pascal: C(n, 0) = C(n, n) = 1 y C(n, k) = C(n − 1, k − 1) + C(n − 1, k), para 0 ≤ ${c('k')} ≤ ${c('n')} ≤ 14.`,
    sol: 'int combinaciones(int n, int k) {\n  if (k == 0 || k == n) return 1;\n  return combinaciones(n - 1, k - 1) + combinaciones(n - 1, k);\n}',
    tests: () => [[5, 2], [r.int(7, 9), 3], ...r.shuffle([[r.int(1, 9), 0], [6, 6], [r.int(2, 9), 1], [14, 7], [10, 5]] as Args[])],
    idea: `Los bordes del triángulo de Pascal valen 1 (casos base ${c('k == 0')} y ${c('k == n')}) y cada número interior es la suma de los dos de arriba. Cada llamada baja ${c('n')} en 1 sin salirse de 0 ≤ k ≤ n, así que siempre llega a un borde.`,
    hints: ['Casos base: k == 0 o k == n.', 'C(n, k) = C(n − 1, k − 1) + C(n − 1, k)'],
  }),
  r => ({
    ...REC, fn: 'hanoi', ret: 'void', params: ints('n', 'origen', 'destino', 'auxiliar'), mode: 'out', shown: 1,
    what: `imprime los movimientos para llevar ${c('n')} discos de la torre ${c('origen')} a la torre ${c('destino')} usando ${c('auxiliar')} (torres de Hanoi): un movimiento por línea, con el formato ${c('origen -> destino')} (por ejemplo, ${c('1 -> 3')}).`,
    sol: 'void hanoi(int n, int origen, int destino, int auxiliar) {\n  if (n == 0) return;\n  hanoi(n - 1, origen, auxiliar, destino);\n  printf("%d -> %d\\n", origen, destino);\n  hanoi(n - 1, auxiliar, destino, origen);\n}',
    tests: () => [[2, 1, 3, 2], ...r.shuffle([[1, 1, 3, 2], [3, 1, 3, 2], [3, 2, 1, 3], [4, 1, 2, 3], [1, 3, 1, 2]] as Args[])],
    idea: `Para mover ${c('n')} discos: se mueven los ${c('n − 1')} de arriba a la torre auxiliar (llamada recursiva), se mueve el disco grande al destino (se imprime) y se llevan los ${c('n − 1')} de la auxiliar al destino (otra llamada). Con 0 discos no hay nada que hacer. Son ${c('2ⁿ − 1')} movimientos.`,
    hints: ['Mueve n − 1 discos a la auxiliar, el grande al destino y los n − 1 encima.', 'El caso base es n == 0: no se imprime nada.'],
  }),
];

export const pwRec: Generator = {
  id: 'pw-rec',
  topic: 'writing',
  title: 'Funciones recursivas',
  description: 'Escribir una función recursiva, sin ciclos, verificada con casos de prueba y revisando que se llame a sí misma: factorial, suma de 1 a n, potencia y producto por sumas (normal); suma y cantidad de dígitos, máximo común divisor, Fibonacci y la representación binaria (intermedio); suma, máximo y apariciones en un arreglo, palíndromo entre dos índices, combinaciones con el triángulo de Pascal y las torres de Hanoi (difícil).',
  basic: basicFns('sumaHasta', 'factorial', 'producto'),
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const pool = d === 1 ? L1 : d === 2 ? L2 : L3;
      const ex = writingExercise(base, r, r.pick(pool)(r));
      if (ex) return ex;
    }
  },
};
