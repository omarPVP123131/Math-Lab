// Programación 2, Unidad 5 (0.67.0): escribir funciones que leen y escriben archivos de texto, calificadas con casos
// de prueba. Cada caso trae los archivos que existen al empezar (el programa de prueba los crea antes de llamar a la
// función) y, si la función escribe archivos, después se compara lo que quedó en cada uno, renglón por renglón.
//
// fa-write: leer hasta el final y regresar un número (sumar, contar los mayores que k, el máximo con negativos);
// escribir otro archivo (copiar los mayores que k, una tabla de cuadrados, los nombres de los aprobados); el total de
// cada registro, agregar al final con "a" sin borrar lo anterior y repartir en dos archivos.
// La función se escribe en C, C++, Java o Python; en Rust se muestra la solución (el editor todavía no lee archivos en
// Rust).
import type { Generator } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { c } from '../programming/shared';
import { writingExercise, basicFns, type Args, type Task } from '../programming/writing/lib';

type TaskFn = (r: Rng) => Task;
type Case = { args: Args; files: Record<string, string> };

/** El contenido de un archivo: un renglón por registro, con sus campos separados por un espacio. */
const text = (rows: (number | string)[][]) => rows.map(x => x.join(' ')).join('\n') + (rows.length ? '\n' : '');
const nums = (r: Rng, n: number, lo: number, hi: number) => Array.from({ length: n }, () => r.int(lo, hi));
const col = (xs: number[]) => text(xs.map(x => [x]));
const NAMES = ['Ana', 'Luis', 'Eva', 'Mario', 'Sofia', 'Pablo', 'Tere', 'Hugo', 'Rosa', 'Iker', 'Lupe', 'Beto', 'Nora', 'Raul'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio'];
const names = (r: Rng, n: number) => r.shuffle([...NAMES]).slice(0, n);

const GIVEN = 'La función abre los archivos por su nombre (en la carpeta del programa). En cada prueba, los archivos que se indican ya existen con ese contenido; los que escribe la función se revisan renglón por renglón al terminar.';

// ── Leer hasta el final y regresar un número ─────────────────────────────────────────────────────────
const wSuma: TaskFn = r => ({
  fn: 'sumaArchivo', ret: 'int', params: [], mode: 'ret', io: true,
  what: `regresa la suma de los números de ${c('datos.txt')}, que tiene un número por renglón (si está vacío, la suma es 0).`,
  sol: `int sumaArchivo(void) {\n  int x, s = 0;\n  FILE *ent = fopen("datos.txt", "r");\n  while (fscanf(ent, "%d", &x) == 1) {\n    s += x;\n  }\n  fclose(ent);\n  return s;\n}`,
  cases: (): Case[] => [col(nums(r, 5, 1, 30)), col(nums(r, 6, -9, 20)), col(nums(r, 4, 10, 99)), '', col([r.int(1, 50)]), col(nums(r, 7, 1, 9))].map(t => ({ args: [], files: { 'datos.txt': t } })),
  shown: 2,
  idea: `Se abre ${c('datos.txt')} para leer y se lee un número por vuelta hasta que ya no quede ninguno (la lectura es la condición del ciclo), sumando cada uno. Al terminar se cierra el archivo y se regresa la suma.`,
  hints: ['Lee en la condición del ciclo: while (fscanf(ent, "%d", &x) == 1).', 'No olvides cerrar el archivo antes del return.'],
});
const wMayores: TaskFn = r => {
  const k = r.int(10, 20);
  return {
    fn: 'contarMayores', ret: 'int', params: [{ t: 'int', name: 'k' }], mode: 'ret', io: true,
    what: `regresa cuántos números de ${c('datos.txt')} (uno por renglón) son mayores que ${c('k')}.`,
    sol: `int contarMayores(int k) {\n  int x, n = 0;\n  FILE *ent = fopen("datos.txt", "r");\n  while (fscanf(ent, "%d", &x) == 1) {\n    if (x > k) n++;\n  }\n  fclose(ent);\n  return n;\n}`,
    cases: (): Case[] => {
      const a = nums(r, 6, 1, 30), b = nums(r, 5, 1, 30);
      return [{ args: [k], files: { 'datos.txt': col([...a.slice(0, 5), k]) } }, { args: [k + 3], files: { 'datos.txt': col(b) } },
        { args: [k], files: { 'datos.txt': '' } }, { args: [0], files: { 'datos.txt': col(nums(r, 4, 1, 9)) } },
        { args: [100], files: { 'datos.txt': col(a) } }, { args: [k], files: { 'datos.txt': col([k, k, k + 1]) } }];
    },
    shown: 2,
    idea: `Se recorre ${c('datos.txt')} número por número y se cuenta cada uno que sea mayor que ${c('k')} (un número igual a ${c('k')} no cuenta).`,
    hints: ['Mayor que k: x > k (no >=).', 'Con el archivo vacío, el ciclo no da ninguna vuelta.'],
  };
};
const wMaximo: TaskFn = r => ({
  fn: 'maximoArchivo', ret: 'int', params: [], mode: 'ret', io: true,
  what: `regresa el mayor de los números de ${c('datos.txt')} (uno por renglón; tiene al menos uno y puede haber negativos).`,
  sol: `int maximoArchivo(void) {\n  int x, m;\n  FILE *ent = fopen("datos.txt", "r");\n  fscanf(ent, "%d", &m);\n  while (fscanf(ent, "%d", &x) == 1) {\n    if (x > m) m = x;\n  }\n  fclose(ent);\n  return m;\n}`,
  cases: (): Case[] => [col(nums(r, 6, 1, 60)), col(nums(r, 5, -20, 40)), col(nums(r, 4, -30, -1)), col([r.int(-9, 9)]), col([7, 7, 3]), col(nums(r, 6, 1, 9).sort((a, b) => b - a))].map(t => ({ args: [], files: { 'datos.txt': t } })),
  shown: 2,
  idea: `El primer número es el mayor por ahora (no 0: si todos son negativos, 0 no está en el archivo). Después se leen los demás y cada uno que sea mayor lo reemplaza.`,
  hints: ['Lee el primer número antes del ciclo y úsalo como máximo inicial.', 'Prueba con un archivo donde todos sean negativos.'],
});

// ── Escribir otro archivo ────────────────────────────────────────────────────────────────────────────
const wCopiar: TaskFn = r => {
  const k = r.int(10, 20);
  return {
    fn: 'copiarMayores', ret: 'int', params: [{ t: 'int', name: 'k' }], mode: 'ret', io: true, shows: [{ file: 'salida.txt', cols: ['int'] }],
    what: `copia a ${c('salida.txt')} (desde cero, un número por renglón y en el mismo orden) los números de ${c('datos.txt')} que son mayores que ${c('k')}, y regresa cuántos copió.`,
    sol: `int copiarMayores(int k) {\n  int x, n = 0;\n  FILE *ent = fopen("datos.txt", "r");\n  FILE *sal = fopen("salida.txt", "w");\n  while (fscanf(ent, "%d", &x) == 1) {\n    if (x > k) {\n      fprintf(sal, "%d\\n", x);\n      n++;\n    }\n  }\n  fclose(ent);\n  fclose(sal);\n  return n;\n}`,
    cases: (): Case[] => [{ args: [k], files: { 'datos.txt': col([...nums(r, 5, 1, 30), k]) } }, { args: [k], files: { 'datos.txt': col(nums(r, 6, 1, 30)) } },
      { args: [k], files: { 'datos.txt': '' } }, { args: [50], files: { 'datos.txt': col(nums(r, 4, 1, 40)) } }, { args: [0], files: { 'datos.txt': col(nums(r, 3, 1, 9)) } },
      { args: [k], files: { 'datos.txt': col(nums(r, 4, 1, 30)), 'salida.txt': col([1, 2, 3]) } }],
    shown: 2,
    idea: `Se abren los dos archivos: ${c('datos.txt')} para leer y ${c('salida.txt')} para escribir (con "w" se borra lo que tuviera). Cada número mayor que ${c('k')} se escribe en su propio renglón (con su salto de línea) y se cuenta. Al final se cierran los dos: lo escrito llega al archivo al cerrarlo.`,
    hints: ['Escribe con el salto de línea: fprintf(sal, "%d\\n", x).', 'Si no hay ninguno, salida.txt debe quedar vacío (pero debe existir).'],
  };
};
const wTabla: TaskFn = r => ({
  fn: 'escribirTabla', ret: 'void', params: [{ t: 'int', name: 'n' }], mode: 'out', io: true, shows: [{ file: 'salida.txt', cols: ['int', 'int'] }],
  what: `escribe en ${c('salida.txt')} (desde cero) ${c('n')} renglones: en el renglón ${c('i')} (de 1 a ${c('n')}) van ${c('i')} y su cuadrado, separados por un espacio (con ${c('n = 0')} el archivo queda vacío).`,
  sol: `void escribirTabla(int n) {\n  FILE *sal = fopen("salida.txt", "w");\n  for (int i = 1; i <= n; i++) {\n    fprintf(sal, "%d %d\\n", i, i * i);\n  }\n  fclose(sal);\n}`,
  cases: (): Case[] => [r.int(3, 5), r.int(6, 8), 0, 1, 2].map(n => ({ args: [n], files: {} })).concat([{ args: [3], files: { 'salida.txt': text([[9, 9], [9, 9], [9, 9], [9, 9]]) } }]),
  shown: 2,
  idea: `Se abre ${c('salida.txt')} con "w" (lo crea, o lo deja vacío si ya existía) y un ciclo de 1 a ${c('n')} escribe un renglón por vuelta: el número, un espacio, su cuadrado y el salto de línea. Al final se cierra.`,
  hints: ['El ciclo va de 1 a n, incluido n.', 'Con "w", lo que tenía el archivo se borra al abrirlo.'],
});

// ── Registros con nombres ────────────────────────────────────────────────────────────────────────────
const wAprobados: TaskFn = r => {
  const min = r.pick([60, 70]);
  const regs = (n: number) => names(r, n).map(x => [x, r.int(min - 25, 100)] as [string, number]);
  return {
    fn: 'aprobados', ret: 'int', params: [{ t: 'int', name: 'minimo' }], mode: 'ret', io: true, shows: [{ file: 'aprobados.txt', cols: ['str'] }],
    what: `lee ${c('datos.txt')}, donde cada renglón tiene un nombre (una palabra) y una calificación, escribe en ${c('aprobados.txt')} (desde cero, uno por renglón) los nombres de quienes tienen al menos ${c('minimo')} y regresa cuántos son.`,
    sol: `int aprobados(int minimo) {\n  int nota, n = 0;\n  char nombre[20];\n  FILE *ent = fopen("datos.txt", "r");\n  FILE *sal = fopen("aprobados.txt", "w");\n  while (fscanf(ent, "%s %d", nombre, &nota) == 2) {\n    if (nota >= minimo) {\n      fprintf(sal, "%s\\n", nombre);\n      n++;\n    }\n  }\n  fclose(ent);\n  fclose(sal);\n  return n;\n}`,
    cases: (): Case[] => {
      const a = regs(5); a[r.int(0, 4)][1] = min;
      return [{ args: [min], files: { 'datos.txt': text(a) } }, { args: [min], files: { 'datos.txt': text(regs(6)) } },
        { args: [min], files: { 'datos.txt': '' } }, { args: [101], files: { 'datos.txt': text(regs(3)) } }, { args: [0], files: { 'datos.txt': text(regs(2)) } },
        { args: [min], files: { 'datos.txt': text([[r.pick(NAMES), min - 1]]) } }];
    },
    shown: 2,
    idea: `Cada vuelta lee un renglón completo: el nombre en una cadena y la calificación en un entero (en C, ${c('fscanf(ent, "%s %d", nombre, &nota)')}: la cadena va sin ${c('&')}). Si la calificación llega a ${c('minimo')} (o la pasa), el nombre se escribe en su renglón y se cuenta.`,
    hints: ['Al menos minimo: nota >= minimo (quien tiene justo minimo aprueba).', 'En C el nombre se guarda en char nombre[20]; en C++ y Java, en un string.'],
  };
};
const wTotales: TaskFn = r => {
  const reg = () => [r.int(100, 999), r.int(0, 50), r.int(0, 50), r.int(0, 50)];
  return {
    fn: 'totales', ret: 'int', params: [], mode: 'ret', io: true, shows: [{ file: 'totales.txt', cols: ['int', 'int'] }],
    what: `lee ${c('datos.txt')}, donde cada renglón tiene una clave y tres cantidades, escribe en ${c('totales.txt')} (desde cero) un renglón por registro con su clave y la suma de sus tres cantidades, y regresa el mayor de esos totales (0 si no hay registros).`,
    sol: `int totales(void) {\n  int clave, a, b, c, t, mayor = 0;\n  FILE *ent = fopen("datos.txt", "r");\n  FILE *sal = fopen("totales.txt", "w");\n  while (fscanf(ent, "%d %d %d %d", &clave, &a, &b, &c) == 4) {\n    t = a + b + c;\n    fprintf(sal, "%d %d\\n", clave, t);\n    if (t > mayor) mayor = t;\n  }\n  fclose(ent);\n  fclose(sal);\n  return mayor;\n}`,
    cases: (): Case[] => [text([reg(), reg(), reg()]), text([reg(), reg(), reg(), reg()]), '', text([reg()]), text([[r.int(100, 999), 0, 0, 0], reg()])].map(t => ({ args: [], files: { 'datos.txt': t } })),
    shown: 2,
    idea: `Cada vuelta lee los cuatro números del renglón (la lectura completa es la condición del ciclo), calcula el total, escribe la clave y el total en ${c('totales.txt')} y actualiza el mayor. Como las cantidades no son negativas, el mayor puede empezar en 0 (y así queda si el archivo está vacío).`,
    hints: ['Lee los cuatro valores en la condición: fscanf(…) == 4.', 'Escribe la clave, un espacio, el total y el salto de línea.'],
  };
};

// ── Agregar al final y repartir en dos archivos ─────────────────────────────────────────────────────
const wAgregar: TaskFn = r => {
  const prev = (n: number) => r.shuffle([...MONTHS]).slice(0, n).map(m => [m, r.int(10, 200)] as [string, number]);
  return {
    fn: 'agregarTotal', ret: 'void', params: [], mode: 'out', io: true, shows: [{ file: 'resumen.txt', cols: ['str', 'int'] }],
    what: `agrega al final de ${c('resumen.txt')}, sin borrar lo que ya tiene, un renglón con la palabra ${c('total')}, un espacio y la suma de los números de ${c('datos.txt')} (uno por renglón).`,
    sol: `void agregarTotal(void) {\n  int x, s = 0;\n  FILE *ent = fopen("datos.txt", "r");\n  while (fscanf(ent, "%d", &x) == 1) {\n    s += x;\n  }\n  fclose(ent);\n  FILE *sal = fopen("resumen.txt", "a");\n  fprintf(sal, "total %d\\n", s);\n  fclose(sal);\n}`,
    cases: (): Case[] => [{ args: [], files: { 'datos.txt': col(nums(r, 4, 1, 50)), 'resumen.txt': text(prev(2)) } }, { args: [], files: { 'datos.txt': col(nums(r, 5, 1, 50)), 'resumen.txt': text(prev(3)) } },
      { args: [], files: { 'datos.txt': '', 'resumen.txt': text(prev(1)) } }, { args: [], files: { 'datos.txt': col(nums(r, 3, 1, 9)), 'resumen.txt': '' } }, { args: [], files: { 'datos.txt': col([r.int(1, 99)]), 'resumen.txt': text(prev(4)) } }],
    shown: 2,
    idea: `Primero se suman los números de ${c('datos.txt')} (y se cierra). Después se abre ${c('resumen.txt')} con "a": la escritura empieza al final y lo que ya tenía se conserva (con "w" se borraría). Se escribe ${c('total')}, la suma y el salto de línea, y se cierra.`,
    hints: ['El modo es "a" (agregar), no "w".', 'Escribe el texto fijo y el número: fprintf(sal, "total %d\\n", s).'],
  };
};
const wSeparar: TaskFn = r => ({
  fn: 'separar', ret: 'int', params: [], mode: 'ret', io: true, shows: [{ file: 'pares.txt', cols: ['int'] }, { file: 'impares.txt', cols: ['int'] }],
  what: `reparte los números de ${c('datos.txt')} (uno por renglón): los pares van a ${c('pares.txt')} y los impares a ${c('impares.txt')} (los dos desde cero, uno por renglón y en el mismo orden). Regresa cuántos pares hubo.`,
  sol: `int separar(void) {\n  int x, n = 0;\n  FILE *ent = fopen("datos.txt", "r");\n  FILE *par = fopen("pares.txt", "w");\n  FILE *imp = fopen("impares.txt", "w");\n  while (fscanf(ent, "%d", &x) == 1) {\n    if (x % 2 == 0) {\n      fprintf(par, "%d\\n", x);\n      n++;\n    } else {\n      fprintf(imp, "%d\\n", x);\n    }\n  }\n  fclose(ent);\n  fclose(par);\n  fclose(imp);\n  return n;\n}`,
  cases: (): Case[] => [col(nums(r, 6, 1, 40)), col(nums(r, 5, -15, 30)), '', col([2, 4, 6].map(x => x * r.int(1, 5))), col([1, 3, 5].map(x => x + 2 * r.int(0, 5))), col([0, -3])].map(t => ({ args: [], files: { 'datos.txt': t } })),
  shown: 2,
  idea: `Se abren tres archivos: uno para leer y dos para escribir. Cada número se escribe en uno de los dos según su residuo entre 2 (${c('x % 2 == 0')} también funciona con los negativos y con el 0) y se cuentan los pares. Al final se cierran los tres.`,
  hints: ['Usa x % 2 == 0 para saber si es par (con negativos, x % 2 puede ser -1).', 'Cierra los tres archivos.'],
});

const W1 = [wSuma, wMayores, wMaximo];
const W2 = [wCopiar, wTabla, wAprobados];
const W3 = [wTotales, wAgregar, wSeparar];

export const faWrite: Generator = {
  id: 'fa-write',
  topic: 'files',
  title: 'Escribir funciones con archivos',
  description: 'Escribir una función que lee y escribe archivos de texto, verificada con casos de prueba que crean los archivos antes de llamarla (incluido un archivo vacío): sumar, contar los mayores que k y el máximo con negativos (básico y normal); copiar a otro archivo los que cumplen una condición, escribir una tabla y los nombres de los aprobados (intermedio); el total de cada registro, agregar al final con "a" sin borrar y repartir en dos archivos (difícil). Se califica en C, C++, Java y Python, renglón por renglón.',
  basic: basicFns('sumaArchivo', 'contarMayores'),
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; i < 200; i++) {
      const t = r.pick(d === 1 ? W1 : d === 2 ? W2 : W3)(r);
      const ex = writingExercise(base, r, t, [GIVEN]);
      if (ex) return ex;
    }
    throw new Error('fa-write: ninguna tarea dio un ejercicio');
  },
};
