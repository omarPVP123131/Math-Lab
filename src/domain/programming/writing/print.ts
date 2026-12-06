// Patrones e impresión: escribir una función void que imprime. Nivel normal: una línea o una lista (contar
// hasta n, pares, cuenta regresiva, tabla de multiplicar, una línea de símbolos). Nivel intermedio: ciclos anidados
// (triángulos, rectángulo, filas de números, divisores). Nivel difícil: patrones con espacios y condiciones
// (pirámide centrada, cuadrado hueco, tablero, equis, triángulo de Floyd). Se compara la salida exacta:
// cuentan los espacios entre valores y al inicio de una línea, no los del final.
import type { Generator } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { c } from '../shared';
import { ints, writingExercise, type Args, type Task, basicFns } from './lib';

const SYMS = ['*', '#', '+', '@', 'o'];
const sym = (r: Rng) => r.pick(SYMS);
/** Casos con un solo parámetro: dos ejemplos y los demás valores de `pool` en desorden. */
const sizes = (r: Rng, ex: [number, number], pool: number[]): Args[] => [[ex[0]], [ex[1]], ...r.shuffle(pool.filter(x => x !== ex[0] && x !== ex[1]).map(x => [x]))];
const OUT = { ret: 'void' as const, mode: 'out' as const, shown: 2 };

const L1: ((r: Rng) => Task)[] = [
  r => ({
    ...OUT, fn: 'cuentaHasta', params: ints('n'),
    what: `imprime los números de 1 a ${c('n')} en una línea, separados por un espacio (${c('n')} ≥ 1).`,
    sol: 'void cuentaHasta(int n) {\n  for (int i = 1; i <= n; i++) {\n    if (i > 1) printf(" ");\n    printf("%d", i);\n  }\n  printf("\\n");\n}',
    tests: () => sizes(r, [r.int(4, 6), r.int(8, 12)], [1, 2, 3, 15, 20]),
    idea: `Un ciclo de 1 a ${c('n')} imprime cada número; el espacio va antes de cada número salvo el primero (o después de cada uno salvo el último). Al final, un salto de línea.`,
    hints: ['Un for de 1 a n, incluido.', 'El espacio va entre números: antes de cada uno menos el primero.'],
  }),
  r => ({
    ...OUT, fn: 'pares', params: ints('n'),
    what: `imprime los números pares de 2 a ${c('n')} (incluido, si es par) en una línea, separados por un espacio (${c('n')} ≥ 2).`,
    sol: 'void pares(int n) {\n  for (int i = 2; i <= n; i += 2) {\n    if (i > 2) printf(" ");\n    printf("%d", i);\n  }\n  printf("\\n");\n}',
    tests: () => sizes(r, [r.pick([10, 12]), r.pick([15, 17])], [2, 3, 4, 9, 20, 25]),
    idea: `El ciclo empieza en 2 y avanza de 2 en 2 (${c('i += 2')}), con ${c('i <= n')}: si ${c('n')} es impar, el último par es ${c('n - 1')}. También sirve recorrer de 1 a ${c('n')} e imprimir solo los ${c('i')} con ${c('i % 2 == 0')}.`,
    hints: ['Empieza en 2 y suma 2 en cada vuelta.', 'Si n es impar, no se imprime n.'],
  }),
  r => {
    const word = r.pick(['Despegue', 'Fin', 'Listo']);
    return {
      ...OUT, fn: 'cuentaRegresiva', params: ints('n'),
      what: `imprime los números de ${c('n')} a 1, uno por línea, y después la palabra ${c(word)} en otra línea (${c('n')} ≥ 0; con 0 solo se imprime la palabra).`,
      sol: `void cuentaRegresiva(int n) {\n  for (int i = n; i >= 1; i--) {\n    printf("%d\\n", i);\n  }\n  printf("${word}\\n");\n}`,
      tests: () => sizes(r, [r.int(3, 5), r.int(7, 9)], [0, 1, 2, 10]),
      idea: `Un ciclo que empieza en ${c('n')} y baja (${c('i--')}) mientras ${c('i >= 1')}, con un salto de línea después de cada número. La palabra se imprime después del ciclo, una sola vez. Con ${c('n')} = 0 el ciclo no da vueltas.`,
      hints: ['El ciclo va hacia atrás: de n a 1.', 'La palabra va fuera del ciclo.'],
    };
  },
  r => ({
    ...OUT, fn: 'tabla', params: ints('n'),
    what: `imprime la tabla de multiplicar de ${c('n')} del 1 al 10, una línea por renglón, con el formato ${c('n x i = resultado')} (por ejemplo, ${c('3 x 4 = 12')}).`,
    sol: 'void tabla(int n) {\n  for (int i = 1; i <= 10; i++) {\n    printf("%d x %d = %d\\n", n, i, n * i);\n  }\n}',
    tests: () => sizes(r, [r.int(2, 5), r.int(6, 9)], [1, 0, 10, 12, -3]),
    idea: `Un ciclo de 1 a 10 imprime en cada vuelta ${c('n')}, el texto ${c(' x ')}, ${c('i')}, ${c(' = ')} y el producto ${c('n * i')}, con un salto de línea al final. Los espacios alrededor de ${c('x')} y de ${c('=')} forman parte de la salida.`,
    hints: ['Un for de 1 a 10.', 'Cuida los espacios del formato: n x i = r.'],
  }),
  r => {
    const s = sym(r);
    return {
      ...OUT, fn: 'linea', params: ints('n'),
      what: `imprime ${c('n')} veces el símbolo ${c(s)} seguidas, en una línea (${c('n')} ≥ 1).`,
      sol: `void linea(int n) {\n  for (int i = 0; i < n; i++) {\n    printf("${s}");\n  }\n  printf("\\n");\n}`,
      tests: () => sizes(r, [r.int(3, 6), r.int(9, 14)], [1, 2, 20, 30]),
      idea: `Un ciclo que da ${c('n')} vueltas (${c('i')} de 0 a ${c('n - 1')}) imprime el símbolo sin salto de línea; el salto va una sola vez, después del ciclo.`,
      hints: ['El símbolo se imprime dentro del ciclo, sin salto de línea.', 'El salto de línea va después del ciclo.'],
    };
  },
];

const L2: ((r: Rng) => Task)[] = [
  r => {
    const s = sym(r);
    return {
      ...OUT, fn: 'triangulo', params: ints('n'),
      what: `imprime un triángulo de ${c('n')} filas con el símbolo ${c(s)}: la fila 1 tiene un símbolo, la fila 2 dos, y así hasta ${c('n')}.`,
      sol: `void triangulo(int n) {\n  for (int i = 1; i <= n; i++) {\n    for (int j = 0; j < i; j++) {\n      printf("${s}");\n    }\n    printf("\\n");\n  }\n}`,
      tests: () => sizes(r, [3, r.int(4, 5)], [1, 2, 6, 7]),
      idea: `Dos ciclos anidados: el de afuera recorre las filas (${c('i')} de 1 a ${c('n')}) y el de adentro imprime ${c('i')} símbolos. El salto de línea va al terminar cada fila, dentro del ciclo de afuera pero fuera del de adentro.`,
      hints: ['Un ciclo para las filas y otro, dentro, para los símbolos de cada fila.', 'La fila i tiene i símbolos.'],
    };
  },
  r => {
    const s = sym(r);
    return {
      ...OUT, fn: 'trianguloInvertido', params: ints('n'),
      what: `imprime un triángulo invertido con el símbolo ${c(s)}: la primera fila tiene ${c('n')} símbolos, la siguiente uno menos, y la última uno.`,
      sol: `void trianguloInvertido(int n) {\n  for (int i = n; i >= 1; i--) {\n    for (int j = 0; j < i; j++) {\n      printf("${s}");\n    }\n    printf("\\n");\n  }\n}`,
      tests: () => sizes(r, [3, r.int(4, 5)], [1, 2, 6, 7]),
      idea: `Como el triángulo normal, pero el ciclo de las filas va de ${c('n')} a 1: la fila con ${c('i')} símbolos aparece cuando ${c('i')} baja.`,
      hints: ['El ciclo de las filas va hacia atrás.', 'Cada fila imprime i símbolos y un salto de línea.'],
    };
  },
  r => {
    const s = sym(r);
    return {
      ...OUT, fn: 'rectangulo', params: ints('alto', 'ancho'),
      what: `imprime un rectángulo lleno de ${c('alto')} filas y ${c('ancho')} columnas con el símbolo ${c(s)}.`,
      sol: `void rectangulo(int alto, int ancho) {\n  for (int i = 0; i < alto; i++) {\n    for (int j = 0; j < ancho; j++) {\n      printf("${s}");\n    }\n    printf("\\n");\n  }\n}`,
      tests: () => [[3, 5], [r.int(2, 4), r.int(6, 8)], ...r.shuffle([[1, 1], [1, 6], [5, 1], [4, 4], [6, 2]] as Args[])],
      idea: `El ciclo de afuera da ${c('alto')} vueltas (una por fila) y el de adentro ${c('ancho')} (un símbolo por columna). Intercambiarlos daría un rectángulo de ${c('ancho')} filas.`,
      hints: ['Un ciclo para las filas y otro para las columnas.', '¿Cuál de los dos parámetros es el número de filas?'],
    };
  },
  r => ({
    ...OUT, fn: 'filasDeNumeros', params: ints('n'),
    what: `imprime ${c('n')} filas: la fila ${c('i')} tiene los números de 1 a ${c('i')} separados por un espacio.`,
    sol: 'void filasDeNumeros(int n) {\n  for (int i = 1; i <= n; i++) {\n    for (int j = 1; j <= i; j++) {\n      if (j > 1) printf(" ");\n      printf("%d", j);\n    }\n    printf("\\n");\n  }\n}',
    tests: () => sizes(r, [3, r.int(4, 5)], [1, 2, 6, 9]),
    idea: `El ciclo de afuera recorre las filas; el de adentro imprime de 1 a ${c('i')}, con un espacio entre números (antes de cada uno salvo el primero de la fila).`,
    hints: ['La fila i imprime 1, 2, …, i.', 'El contador del ciclo de adentro empieza en 1 en cada fila.'],
  }),
  r => ({
    ...OUT, fn: 'divisores', params: ints('n'),
    what: `imprime en una línea los divisores positivos de ${c('n')} de menor a mayor, separados por un espacio (${c('n')} ≥ 1).`,
    sol: 'void divisores(int n) {\n  for (int d = 1; d <= n; d++) {\n    if (n % d == 0) {\n      if (d > 1) printf(" ");\n      printf("%d", d);\n    }\n  }\n  printf("\\n");\n}',
    tests: () => sizes(r, [r.pick([12, 18, 20]), r.pick([28, 30, 36])], [1, 2, r.pick([13, 17]), 100, 64]),
    idea: `Se prueba cada ${c('d')} de 1 a ${c('n')} y se imprime si ${c('n % d == 0')}. Como 1 divide a todo número, el primero que se imprime es siempre 1: el espacio puede ir antes de cada divisor mayor que 1.`,
    hints: ['d es divisor si n % d == 0.', 'El primer divisor siempre es 1.'],
  }),
];

const L3: ((r: Rng) => Task)[] = [
  r => {
    const s = sym(r);
    return {
      ...OUT, fn: 'piramide', params: ints('n'),
      what: `imprime una pirámide centrada de ${c('n')} filas con el símbolo ${c(s)}: la fila ${c('i')} (de 1 a ${c('n')}) tiene ${c('n - i')} espacios y luego ${c('2i - 1')} símbolos.`,
      sol: `void piramide(int n) {\n  for (int i = 1; i <= n; i++) {\n    for (int j = 0; j < n - i; j++) {\n      printf(" ");\n    }\n    for (int j = 0; j < 2 * i - 1; j++) {\n      printf("${s}");\n    }\n    printf("\\n");\n  }\n}`,
      tests: () => sizes(r, [3, r.int(4, 5)], [1, 2, 6]),
      idea: `Cada fila tiene dos partes: primero ${c('n - i')} espacios (que la centran) y después ${c('2 * i - 1')} símbolos (1, 3, 5, …). Son dos ciclos seguidos dentro del ciclo de las filas. Los espacios al inicio de la línea cuentan; a la derecha no hace falta imprimir ninguno.`,
      hints: ['Cada fila: espacios y luego símbolos.', 'La fila i tiene n − i espacios y 2i − 1 símbolos.'],
    };
  },
  r => {
    const s = sym(r);
    return {
      ...OUT, fn: 'cuadradoHueco', params: ints('n'),
      what: `imprime el borde de un cuadrado de ${c('n')} × ${c('n')} con el símbolo ${c(s)} y espacios en el interior (${c('n')} ≥ 1).`,
      sol: `void cuadradoHueco(int n) {\n  for (int i = 0; i < n; i++) {\n    for (int j = 0; j < n; j++) {\n      if (i == 0 || i == n - 1 || j == 0 || j == n - 1) printf("${s}");\n      else printf(" ");\n    }\n    printf("\\n");\n  }\n}`,
      tests: () => sizes(r, [4, r.int(5, 6)], [1, 2, 3, 7]),
      idea: `Se recorre cada casilla (${c('i')}, ${c('j')}) y se decide qué imprimir: el símbolo si está en el borde (primera o última fila, primera o última columna) y un espacio si no.`,
      hints: ['Recorre todas las casillas con dos ciclos.', 'Una casilla está en el borde si i o j es 0 o n − 1.'],
    };
  },
  r => {
    const [a, b] = r.pick([['#', '.'], ['X', 'O'], ['*', '-']]);
    return {
      ...OUT, fn: 'tablero', params: ints('n'),
      what: `imprime un tablero de ${c('n')} × ${c('n')} que alterna ${c(a)} y ${c(b)}, empezando con ${c(a)} en la esquina superior izquierda (sin espacios).`,
      sol: `void tablero(int n) {\n  for (int i = 0; i < n; i++) {\n    for (int j = 0; j < n; j++) {\n      if ((i + j) % 2 == 0) printf("${a}");\n      else printf("${b}");\n    }\n    printf("\\n");\n  }\n}`,
      tests: () => sizes(r, [3, r.int(4, 5)], [1, 2, 6]),
      idea: `La casilla (${c('i')}, ${c('j')}) lleva ${c(a)} cuando ${c('i + j')} es par y ${c(b)} cuando es impar: así se alternan tanto en cada fila como de una fila a la siguiente.`,
      hints: ['Mira la paridad de i + j.', 'La esquina (0, 0) tiene i + j = 0, que es par.'],
    };
  },
  r => {
    const s = r.pick(['X', '*', '#']);
    return {
      ...OUT, fn: 'equis', params: ints('n'),
      what: `imprime una equis en un cuadro de ${c('n')} × ${c('n')}: el símbolo ${c(s)} en las dos diagonales y un punto ${c('.')} en las demás casillas.`,
      sol: `void equis(int n) {\n  for (int i = 0; i < n; i++) {\n    for (int j = 0; j < n; j++) {\n      if (j == i || j == n - 1 - i) printf("${s}");\n      else printf(".");\n    }\n    printf("\\n");\n  }\n}`,
      tests: () => sizes(r, [5, r.pick([4, 6])], [1, 2, 3, 7]),
      idea: `La diagonal principal son las casillas con ${c('j == i')} y la otra, las de ${c('j == n - 1 - i')} (las columnas van de 0 a ${c('n - 1')}). Con ${c('n')} impar, las dos se cruzan en el centro.`,
      hints: ['Una casilla está en la diagonal principal si j == i.', '¿Qué cumple j en la otra diagonal?'],
    };
  },
  r => ({
    ...OUT, fn: 'floyd', params: ints('n'),
    what: `imprime el triángulo de Floyd de ${c('n')} filas: la fila ${c('i')} tiene ${c('i')} números consecutivos, separados por un espacio, continuando desde 1 (1 / 2 3 / 4 5 6 …).`,
    sol: 'void floyd(int n) {\n  int k = 1;\n  for (int i = 1; i <= n; i++) {\n    for (int j = 1; j <= i; j++) {\n      if (j > 1) printf(" ");\n      printf("%d", k);\n      k++;\n    }\n    printf("\\n");\n  }\n}',
    tests: () => sizes(r, [3, r.int(4, 5)], [1, 2, 6, 7]),
    idea: `Un contador ${c('k')} que no se reinicia guarda el siguiente número: se imprime y aumenta en cada casilla. Los ciclos dan la forma (fila ${c('i')} con ${c('i')} números) y ${c('k')} da los valores.`,
    hints: ['Usa un contador aparte que empiece en 1.', 'El contador no se reinicia al cambiar de fila.'],
  }),
];

export const pwPrint: Generator = {
  id: 'pw-print',
  topic: 'writing',
  title: 'Patrones e impresión',
  description: 'Escribir una función void que imprime, verificada con su salida exacta: una línea o una lista como contar hasta n, los pares, una cuenta regresiva o la tabla de multiplicar (normal); ciclos anidados: triángulos, rectángulos, filas de números y divisores (intermedio); patrones con espacios y condiciones: pirámide centrada, cuadrado hueco, tablero, equis y triángulo de Floyd (difícil).',
  basic: basicFns('linea', 'cuentaHasta', 'cuentaRegresiva'),
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const pool = d === 1 ? L1 : d === 2 ? L2 : L3;
      const ex = writingExercise(base, r, r.pick(pool)(r));
      if (ex) return ex;
    }
  },
};
