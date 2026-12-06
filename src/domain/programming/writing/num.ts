// Funciones numéricas: escribir una función que recibe enteros y devuelve un entero. Nivel normal: decisiones
// sin ciclos (mayor de tres, valor absoluto, signo, año bisiesto, días del mes, mediana de tres). Nivel intermedio:
// ciclos sobre los dígitos o un rango (suma y cantidad de dígitos, número invertido, factorial, potencia,
// divisores, máximo común divisor, suma de un rango). Nivel difícil: primos, perfectos, Fibonacci, Collatz,
// palíndromos, combinaciones y la suma de los primos hasta n (con una función auxiliar).
import type { Generator } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { c } from '../shared';
import { examplesFirst, ints as I, writingExercise, type Task, basicFns } from './lib';


const L1: ((r: Rng) => Task)[] = [
  r => ({
    fn: 'mayor', ret: 'int', params: I('a', 'b', 'c'), mode: 'ret',
    what: `devuelve el mayor de los tres enteros ${c('a')}, ${c('b')} y ${c('c')}.`,
    sol: 'int mayor(int a, int b, int c) {\n  int m = a;\n  if (b > m) m = b;\n  if (c > m) m = c;\n  return m;\n}',
    tests: () => {
      const x = r.int(10, 60);
      return examplesFirst(r, [[x, x + r.int(5, 20), x - r.int(1, 9)], [r.int(-9, -1), r.int(-20, -10), r.int(-30, -21)]],
        [[r.int(1, 9), r.int(10, 20), r.int(21, 40)], [r.int(30, 40), r.int(10, 20), r.int(1, 9)], [7, 7, 7], [5, 9, 9], [-4, 0, -8]]);
    },
    idea: `Se guarda el primero como el mayor provisional y se compara con cada uno de los otros dos: si alguno es mayor, toma su lugar. Así funciona también con valores repetidos o negativos (inicializar el mayor con 0 fallaría si los tres son negativos).`,
    hints: ['Empieza suponiendo que el mayor es a.', 'Compara el mayor provisional con b y después con c.'],
  }),
  r => ({
    fn: 'absoluto', ret: 'int', params: I('x'), mode: 'ret',
    what: `devuelve el valor absoluto de ${c('x')}, sin usar ${c('abs')}.`,
    sol: 'int absoluto(int x) {\n  if (x < 0) return -x;\n  return x;\n}',
    tests: () => examplesFirst(r, [[-r.int(5, 99)], [r.int(5, 99)]], [[0], [-1], [1], [-r.int(100, 9999)]]),
    idea: `Si ${c('x')} es negativo, su valor absoluto es ${c('-x')}; si no, es el mismo ${c('x')}.`,
    hints: ['¿Qué hay que hacer con un número negativo?', 'if (x < 0) …'],
  }),
  r => ({
    fn: 'signo', ret: 'int', params: I('x'), mode: 'ret',
    what: `devuelve ${c('1')} si ${c('x')} es positivo, ${c('-1')} si es negativo y ${c('0')} si es cero.`,
    sol: 'int signo(int x) {\n  if (x > 0) return 1;\n  if (x < 0) return -1;\n  return 0;\n}',
    tests: () => examplesFirst(r, [[r.int(2, 99)], [-r.int(2, 99)]], [[0], [1], [-1], [r.int(100, 5000)]]),
    idea: 'Tres casos excluyentes: positivo, negativo y cero. Con dos comparaciones basta; el último caso es lo que queda.',
    hints: ['Hay tres resultados posibles.', 'Compara x con 0.'],
  }),
  r => ({
    fn: 'bisiesto', ret: 'int', params: I('anio'), mode: 'ret',
    what: `devuelve ${c('1')} si ${c('anio')} es bisiesto y ${c('0')} si no. Un año es bisiesto si es múltiplo de 4, salvo los múltiplos de 100 que no son múltiplos de 400.`,
    sol: 'int bisiesto(int anio) {\n  if (anio % 400 == 0) return 1;\n  if (anio % 100 == 0) return 0;\n  if (anio % 4 == 0) return 1;\n  return 0;\n}',
    tests: () => examplesFirst(r, [[r.pick([2024, 2016, 2008, 1996])], [r.pick([2023, 2019, 2021, 1999])]], [[1900], [2000], [2100], [2400], [r.pick([1600, 1200])], [r.pick([1800, 1700])]]),
    idea: `Conviene revisar del caso más particular al más general: múltiplo de 400 (sí es), múltiplo de 100 (no es), múltiplo de 4 (sí es), cualquier otro (no es). En una sola condición: ${c('(anio % 4 == 0 && anio % 100 != 0) || anio % 400 == 0')}.`,
    hints: ['Usa el residuo % para saber si es múltiplo.', 'Revisa primero 400, luego 100 y luego 4.'],
  }),
  r => ({
    fn: 'diasDelMes', ret: 'int', params: I('mes'), mode: 'ret',
    what: `devuelve cuántos días tiene el mes ${c('mes')} (de 1 a 12) en un año no bisiesto.`,
    sol: 'int diasDelMes(int mes) {\n  if (mes == 2) return 28;\n  if (mes == 4 || mes == 6 || mes == 9 || mes == 11) return 30;\n  return 31;\n}',
    tests: () => examplesFirst(r, [[r.pick([1, 3, 5, 7, 8, 10, 12])], [r.pick([4, 6, 9, 11])]], [[2], [12], [r.pick([4, 6, 9, 11])], [r.pick([7, 8])], [1]]),
    idea: 'Febrero tiene 28 días; abril, junio, septiembre y noviembre tienen 30; los demás, 31.',
    hints: ['Hay solo tres resultados: 28, 30 y 31.', 'Agrupa los meses de 30 días con ||.'],
  }),
  r => ({
    fn: 'mediana', ret: 'int', params: I('a', 'b', 'c'), mode: 'ret',
    what: `devuelve el valor de en medio de ${c('a')}, ${c('b')} y ${c('c')} (el que queda en medio al ordenarlos).`,
    sol: 'int mediana(int a, int b, int c) {\n  if ((a >= b && a <= c) || (a <= b && a >= c)) return a;\n  if ((b >= a && b <= c) || (b <= a && b >= c)) return b;\n  return c;\n}',
    tests: () => {
      const [x, y, z] = [r.int(1, 30), r.int(31, 60), r.int(61, 90)];
      return examplesFirst(r, [[y, x, z], [z, y, x]], [[x, y, z], [x, z, y], [z, x, y], [y, z, x], [5, 5, 2], [4, 9, 9], [6, 6, 6], [-3, 0, -7]]);
    },
    idea: `Un valor está en medio si es mayor o igual que uno de los otros y menor o igual que el otro. Se prueba con ${c('a')}, luego con ${c('b')}, y si ninguno lo está, es ${c('c')}. Con valores repetidos (${c('5, 5, 2')}) la mediana es el repetido.`,
    hints: ['¿Cuándo está a en medio de b y c?', 'Hay dos formas: b ≤ a ≤ c o c ≤ a ≤ b.'],
  }),
];

const L2: ((r: Rng) => Task)[] = [
  r => ({
    fn: 'sumaDigitos', ret: 'int', params: I('n'), mode: 'ret',
    what: `devuelve la suma de los dígitos de ${c('n')} (${c('n')} ≥ 0).`,
    sol: 'int sumaDigitos(int n) {\n  int s = 0;\n  while (n > 0) {\n    s += n % 10;\n    n /= 10;\n  }\n  return s;\n}',
    tests: () => examplesFirst(r, [[r.int(1000, 9999)], [r.int(100000, 999999)]], [[0], [r.int(1, 9)], [r.pick([1000, 50000, 700])], [r.int(10000000, 99999999)]]),
    idea: `${c('n % 10')} es el último dígito y ${c('n / 10')} quita ese dígito (división entera). Se repite mientras queden dígitos (${c('n > 0')}), sumando cada último dígito.`,
    hints: ['¿Cómo obtienes el último dígito de un número?', 'n % 10 da el último dígito; n / 10 lo quita.'],
  }),
  r => ({
    fn: 'cuentaDigitos', ret: 'int', params: I('n'), mode: 'ret',
    what: `devuelve cuántos dígitos tiene ${c('n')} (${c('n')} ≥ 0; el 0 tiene un dígito).`,
    sol: 'int cuentaDigitos(int n) {\n  int k = 1;\n  while (n >= 10) {\n    n /= 10;\n    k++;\n  }\n  return k;\n}',
    tests: () => examplesFirst(r, [[r.int(100, 999)], [r.int(100000, 999999)]], [[0], [r.int(1, 9)], [10], [9], [r.pick([1000, 99999, 100000])], [r.int(1000000000, 2000000000)]]),
    idea: `Cada ${c('n /= 10')} quita un dígito. Empezando en 1 (todo número tiene al menos un dígito), se cuenta cuántas veces se puede dividir mientras ${c('n')} tenga más de uno (${c('n >= 10')}). Así el 0 da 1, que es el caso que falla con ${c('while (n > 0)')}.`,
    hints: ['Dividir entre 10 quita un dígito.', 'Cuidado con n = 0: tiene un dígito.'],
  }),
  r => ({
    fn: 'invierte', ret: 'int', params: I('n'), mode: 'ret',
    what: `devuelve el número con los dígitos de ${c('n')} al revés (${c('n')} ≥ 0); por ejemplo, de ${c('1200')} resulta ${c('21')}.`,
    sol: 'int invierte(int n) {\n  int r = 0;\n  while (n > 0) {\n    r = r * 10 + n % 10;\n    n /= 10;\n  }\n  return r;\n}',
    tests: () => examplesFirst(r, [[r.int(1000, 9999)], [r.int(10000, 99999) * 10]], [[0], [r.int(1, 9)], [r.pick([1200, 3400, 500])], [r.pick([12321, 4554])], [r.int(10000000, 99999999)]]),
    idea: `Se van pasando los dígitos de ${c('n')} a ${c('r')}, del último al primero: ${c('r * 10')} hace lugar a la derecha y ${c('+ n % 10')} agrega el último dígito de ${c('n')}, que después se quita con ${c('n /= 10')}. Los ceros del final de ${c('n')} quedan al inicio de ${c('r')} y no cuentan.`,
    hints: ['Toma los dígitos de n de derecha a izquierda.', 'r = r * 10 + n % 10 agrega un dígito a la derecha de r.'],
  }),
  r => ({
    fn: 'factorial', ret: 'int', params: I('n'), mode: 'ret',
    what: `devuelve ${c('n!')} = 1 · 2 · … · n, para 0 ≤ ${c('n')} ≤ 12 (0! = 1).`,
    sol: 'int factorial(int n) {\n  int f = 1;\n  for (int i = 2; i <= n; i++) f *= i;\n  return f;\n}',
    tests: () => examplesFirst(r, [[r.int(4, 6)], [r.int(7, 9)]], [[0], [1], [2], [12], [r.int(10, 11)]]),
    idea: `Se acumula el producto en ${c('f')}, que empieza en 1 (el neutro de la multiplicación; con 0 el resultado sería siempre 0). Con ${c('n')} = 0 o 1 el ciclo no da ninguna vuelta y se devuelve 1. 12! = 479001600 es el mayor factorial que cabe en un ${c('int')}.`,
    hints: ['Multiplica todos los números de 1 a n.', '¿Con qué valor debe empezar un producto?'],
  }),
  r => ({
    fn: 'potencia', ret: 'int', params: I('b', 'e'), mode: 'ret',
    what: `devuelve ${c('b')} elevado a ${c('e')} (${c('e')} ≥ 0; ${c('b')} puede ser negativo), sin usar ${c('pow')}.`,
    sol: 'int potencia(int b, int e) {\n  int p = 1;\n  for (int i = 0; i < e; i++) p *= b;\n  return p;\n}',
    tests: () => examplesFirst(r, [[r.int(2, 5), r.int(3, 6)], [-r.int(2, 3), r.pick([3, 5])]], [[r.int(2, 9), 0], [0, 0], [0, r.int(1, 5)], [1, r.int(10, 30)], [-1, r.int(10, 11)], [-2, 4], [2, 30]]),
    idea: `Se multiplica ${c('b')} por sí mismo ${c('e')} veces, empezando en 1. Con ${c('e')} = 0 el ciclo no da vueltas y el resultado es 1 (también ${c('0')} elevado a ${c('0')}, por convención).`,
    hints: ['b^e es b multiplicado e veces.', 'El acumulador empieza en 1.'],
  }),
  r => ({
    fn: 'cuentaDivisores', ret: 'int', params: I('n'), mode: 'ret',
    what: `devuelve cuántos divisores positivos tiene ${c('n')} (${c('n')} ≥ 1).`,
    sol: 'int cuentaDivisores(int n) {\n  int k = 0;\n  for (int d = 1; d <= n; d++) {\n    if (n % d == 0) k++;\n  }\n  return k;\n}',
    tests: () => examplesFirst(r, [[r.pick([12, 18, 20, 28, 30])], [r.pick([13, 17, 19, 23])]], [[1], [2], [r.pick([36, 49, 64, 100])], [r.pick([360, 720, 840])], [r.pick([97, 101])]]),
    idea: `Se prueban todos los candidatos de 1 a ${c('n')}: ${c('d')} divide a ${c('n')} si el residuo ${c('n % d')} es 0. Hay que incluir a 1 y al propio ${c('n')}.`,
    hints: ['d es divisor de n si n % d == 0.', 'Recorre d desde 1 hasta n (incluido).'],
  }),
  r => ({
    fn: 'mcd', ret: 'int', params: I('a', 'b'), mode: 'ret',
    what: `devuelve el máximo común divisor de ${c('a')} y ${c('b')} (ambos ≥ 1), con el algoritmo de Euclides o como prefieras.`,
    sol: 'int mcd(int a, int b) {\n  while (b != 0) {\n    int r = a % b;\n    a = b;\n    b = r;\n  }\n  return a;\n}',
    tests: () => {
      const g = r.int(3, 12);
      return examplesFirst(r, [[g * r.pick([4, 5, 7]), g * r.pick([6, 9, 11])], [r.pick([17, 19, 23]), r.pick([10, 12, 14])]], [[1, 1], [r.int(2, 50), 1], [12, 12], [r.int(2, 9), r.int(2, 9) * 6], [r.pick([1071, 270]), r.pick([462, 192])]]);
    },
    idea: `Euclides: mcd(a, b) = mcd(b, a % b), y cuando el segundo llega a 0, el primero es el máximo común divisor. Por ejemplo, mcd(48, 18) = mcd(18, 12) = mcd(12, 6) = mcd(6, 0) = 6. También funciona probar divisores de mayor a menor, aunque es más lento.`,
    hints: ['mcd(a, b) = mcd(b, a % b).', 'Repite mientras b no sea 0; al final, el resultado está en a.'],
  }),
  r => ({
    fn: 'sumaRango', ret: 'int', params: I('a', 'b'), mode: 'ret',
    what: `devuelve la suma de los enteros de ${c('a')} a ${c('b')}, ambos incluidos; si ${c('a')} > ${c('b')}, devuelve 0.`,
    sol: 'int sumaRango(int a, int b) {\n  int s = 0;\n  for (int i = a; i <= b; i++) s += i;\n  return s;\n}',
    tests: () => examplesFirst(r, [[r.int(1, 5), r.int(10, 20)], [-r.int(3, 9), r.int(2, 9)]], [[r.int(1, 9), 0], [7, 7], [5, 4], [-10, -5], [1, 100], [r.int(50, 60), r.int(30, 40)]]),
    idea: `Un ciclo de ${c('a')} hasta ${c('b')} (con ${c('<=')}, para incluir a ${c('b')}) que acumula cada valor. Si ${c('a')} > ${c('b')}, la condición es falsa desde el principio y se devuelve el 0 inicial, sin tratar ese caso aparte.`,
    hints: ['Recorre i desde a hasta b, incluido.', 'Si a > b, el ciclo no da vueltas.'],
  }),
];

const L3: ((r: Rng) => Task)[] = [
  r => ({
    fn: 'esPrimo', ret: 'int', params: I('n'), mode: 'ret',
    what: `devuelve ${c('1')} si ${c('n')} es primo y ${c('0')} si no (${c('n')} ≥ 0; 0 y 1 no son primos).`,
    sol: 'int esPrimo(int n) {\n  if (n < 2) return 0;\n  for (int d = 2; d * d <= n; d++) {\n    if (n % d == 0) return 0;\n  }\n  return 1;\n}',
    tests: () => examplesFirst(r, [[r.pick([13, 29, 31, 37])], [r.pick([15, 21, 27, 33])]], [[0], [1], [2], [3], [4], [r.pick([49, 121, 169])], [r.pick([7919, 7907, 10007])], [r.pick([9991, 10001])]]),
    idea: `Un número es primo si es al menos 2 y ningún ${c('d')} entre 2 y su raíz lo divide: si ${c('n = d · e')} con ${c('d')} ≤ ${c('e')}, entonces ${c('d · d')} ≤ ${c('n')}, así que basta probar mientras ${c('d * d <= n')}. En cuanto aparece un divisor se devuelve 0; si el ciclo termina sin encontrarlo, es primo. Hay que tratar aparte 0 y 1.`,
    hints: ['n es primo si no tiene divisores entre 2 y n − 1.', 'Basta probar d mientras d * d <= n.'],
  }),
  r => ({
    fn: 'esPerfecto', ret: 'int', params: I('n'), mode: 'ret',
    what: `devuelve ${c('1')} si ${c('n')} es perfecto (la suma de sus divisores menores que él es igual a ${c('n')}, como 6 = 1 + 2 + 3) y ${c('0')} si no (${c('n')} ≥ 1).`,
    sol: 'int esPerfecto(int n) {\n  int s = 0;\n  for (int d = 1; d < n; d++) {\n    if (n % d == 0) s += d;\n  }\n  if (s == n) return 1;\n  return 0;\n}',
    tests: () => examplesFirst(r, [[r.pick([28, 496])], [r.pick([12, 20, 30])]], [[1], [6], [r.pick([8128])], [r.pick([2, 3, 4])], [r.pick([24, 36])], [r.pick([495, 497])]]),
    idea: `Se suman los divisores propios (de 1 a ${c('n - 1')}) y se compara la suma con ${c('n')}. El 1 no es perfecto: no tiene divisores propios y su suma es 0.`,
    hints: ['Suma los d entre 1 y n − 1 que dividen a n.', 'Compara la suma con n al final.'],
  }),
  r => ({
    fn: 'fibonacci', ret: 'int', params: I('n'), mode: 'ret',
    what: `devuelve el término ${c('n')} de Fibonacci (F(0) = 0, F(1) = 1 y cada término es la suma de los dos anteriores), para 0 ≤ ${c('n')} ≤ 45.`,
    sol: 'int fibonacci(int n) {\n  int a = 0;\n  int b = 1;\n  for (int i = 0; i < n; i++) {\n    int t = a + b;\n    a = b;\n    b = t;\n  }\n  return a;\n}',
    tests: () => examplesFirst(r, [[r.int(6, 10)], [r.int(15, 20)]], [[0], [1], [2], [45], [r.int(30, 40)]]),
    idea: `Se guardan los dos últimos términos, ${c('a')} = F(i) y ${c('b')} = F(i + 1), y en cada vuelta avanzan un lugar: el nuevo ${c('b')} es ${c('a + b')} y el nuevo ${c('a')} es el ${c('b')} anterior (por eso se necesita la variable auxiliar ${c('t')}). Tras ${c('n')} vueltas, ${c('a')} = F(n). La versión recursiva directa sería demasiado lenta para n = 45.`,
    hints: ['Guarda los dos términos anteriores en dos variables.', 'Cada vuelta: t = a + b; a = b; b = t;'],
  }),
  r => ({
    fn: 'pasosCollatz', ret: 'int', params: I('n'), mode: 'ret',
    what: `devuelve cuántos pasos tarda ${c('n')} (${c('n')} ≥ 1) en llegar a 1 con la regla de Collatz: si es par se divide entre 2, y si es impar se multiplica por 3 y se suma 1.`,
    sol: 'int pasosCollatz(int n) {\n  int k = 0;\n  while (n != 1) {\n    if (n % 2 == 0) n /= 2;\n    else n = 3 * n + 1;\n    k++;\n  }\n  return k;\n}',
    tests: () => examplesFirst(r, [[r.pick([6, 7, 12])], [r.pick([27, 97])]], [[1], [2], [r.pick([16, 32, 64])], [r.pick([3, 5])], [r.int(100, 999)]]),
    idea: `Un ciclo ${c('while (n != 1)')} aplica la regla y cuenta los pasos. Con ${c('n')} = 1 no hay ningún paso. Por ejemplo, 6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1 son 8 pasos.`,
    hints: ['Repite mientras n no sea 1.', 'Cuenta cada vez que cambias n.'],
  }),
  r => ({
    fn: 'esCapicua', ret: 'int', params: I('n'), mode: 'ret',
    what: `devuelve ${c('1')} si ${c('n')} es capicúa (se lee igual al revés, como 12321) y ${c('0')} si no (${c('n')} ≥ 0).`,
    sol: 'int esCapicua(int n) {\n  int r = 0;\n  int m = n;\n  while (m > 0) {\n    r = r * 10 + m % 10;\n    m /= 10;\n  }\n  if (r == n) return 1;\n  return 0;\n}',
    tests: () => examplesFirst(r, [[r.pick([12321, 45654, 7887])], [r.pick([12345, 4563, 1231])]], [[0], [r.int(1, 9)], [10], [r.pick([1001, 11, 22])], [r.pick([1210, 120])], [r.pick([123454321, 98766789])]]),
    idea: `Se invierte el número en ${c('r')} (sobre una copia ${c('m')}, para no perder ${c('n')}) y se compara con el original. Un número que termina en 0 (salvo el 0) nunca es capicúa: al invertirlo, el 0 desaparece.`,
    hints: ['Invierte el número y compáralo con el original.', 'Trabaja sobre una copia de n.'],
  }),
  r => ({
    fn: 'combinaciones', ret: 'int', params: I('n', 'k'), mode: 'ret',
    what: `devuelve el número de combinaciones C(n, k) = n! / (k! (n − k)!), para 0 ≤ ${c('k')} ≤ ${c('n')} ≤ 28, sin desbordar un ${c('int')}.`,
    sol: 'int combinaciones(int n, int k) {\n  if (k > n - k) k = n - k;\n  int r = 1;\n  for (int i = 1; i <= k; i++) {\n    r = r * (n - k + i) / i;\n  }\n  return r;\n}',
    tests: () => examplesFirst(r, [[5, 2], [r.int(8, 10), 3]], [[r.int(1, 9), 0], [7, 7], [r.int(2, 9), 1], [28, 14], [20, 10], [25, r.int(3, 6)]]),
    idea: `Con factoriales se desborda: 28! no cabe en un ${c('int')}. En cambio, C(n, k) se construye de a un factor: tras la vuelta ${c('i')}, ${c('r')} = C(n − k + i, i), y ${c('r * (n - k + i) / i')} siempre es exacto. Usar ${c('k')} = min(k, n − k) reduce las vueltas y el tamaño de los productos (C(28, 14) = 40116600).`,
    hints: ['28! no cabe en un int: no calcules factoriales.', 'r = r * (n − k + i) / i, para i de 1 a k.'],
  }),
  r => ({
    fn: 'sumaPrimos', ret: 'int', params: I('n'), mode: 'ret',
    what: `devuelve la suma de todos los primos menores o iguales que ${c('n')} (${c('n')} ≥ 0). Puedes escribir una función auxiliar.`,
    sol: 'int primo(int x) {\n  for (int d = 2; d * d <= x; d++) {\n    if (x % d == 0) return 0;\n  }\n  return 1;\n}\n\nint sumaPrimos(int n) {\n  int s = 0;\n  for (int i = 2; i <= n; i++) {\n    if (primo(i) == 1) s += i;\n  }\n  return s;\n}',
    tests: () => examplesFirst(r, [[10], [r.int(20, 40)]], [[0], [1], [2], [3], [r.pick([97, 100])], [r.int(150, 200)]]),
    idea: `Conviene separar el problema: una función auxiliar ${c('primo(x)')} decide si ${c('x')} es primo, y ${c('sumaPrimos')} recorre de 2 a ${c('n')} sumando los que lo son. Para ${c('n')} < 2 no hay primos y la suma es 0.`,
    hints: ['Escribe primero una función que diga si un número es primo.', 'Recorre i de 2 a n y suma los primos.'],
  }),
];

export const pwNum: Generator = {
  id: 'pw-num',
  topic: 'writing',
  title: 'Funciones numéricas',
  description: 'Escribir una función que recibe enteros y devuelve un entero, verificada con casos de prueba: decisiones sin ciclos como el mayor o la mediana de tres, el signo o el año bisiesto (normal); ciclos sobre dígitos o rangos: suma de dígitos, número invertido, factorial, potencia, divisores, máximo común divisor (intermedio); primos, números perfectos, Fibonacci, Collatz, capicúas, combinaciones y la suma de primos con una función auxiliar (difícil).',
  basic: basicFns('absoluto', 'mayor', 'signo'),
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const pool = d === 1 ? L1 : d === 2 ? L2 : L3;
      const ex = writingExercise(base, r, r.pick(pool)(r));
      if (ex) return ex;
    }
  },
};

