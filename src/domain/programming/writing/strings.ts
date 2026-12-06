// Funciones con cadenas (desde 0.32.0): escribir una función que recibe una cadena (char s[] en C, string
// en C++, String en Java, &str en Rust; en Python, un str) y la recorre carácter por carácter. Nivel normal:
// contar (una letra, vocales, dígitos, mayúsculas). Nivel intermedio: primera y última posición de una letra,
// palíndromo, suma de los dígitos y número de palabras. Nivel difícil: convertir a entero (como atoi), la palabra
// más larga, la racha más larga, anagramas, comparar dos cadenas (como strcmp) y cuántas letras distintas.
// Las soluciones guardan la longitud en un int antes del ciclo (strlen y length() no son int) y no leen el
// '\0' del final, para que el mismo código sirva en los cinco lenguajes.
import type { CodeParam, Generator } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { c } from '../shared';
import { writingExercise, type Args, type Task, basicFns } from './lib';

const S: CodeParam[] = [{ t: 'string', name: 's' }];
const ST: CodeParam[] = [{ t: 'string', name: 's' }, { t: 'string', name: 't' }];
const WORDS = ['casa', 'perro', 'gato', 'sol', 'luna', 'mar', 'arbol', 'libro', 'mesa', 'silla', 'agua', 'fuego', 'nube', 'rio', 'camino',
  'ciudad', 'verde', 'rojo', 'azul', 'programa', 'codigo', 'dato', 'lista', 'cadena', 'letra', 'numero', 'tarde', 'noche', 'dia', 'examen'];
const PALS = ['reconocer', 'anilina', 'oso', 'radar', 'salas', 'neuquen', 'somos', 'rotor', 'abba', 'ojo'];
/** Una frase de `n` palabras separadas por un espacio. */
const phrase = (r: Rng, n: number) => Array.from({ length: n }, () => r.pick(WORDS)).join(' ');
const one = (s: string): Args => [s];
const two = (s: string, t: string): Args => [s, t];
/** Dos ejemplos y los demás casos en desorden. */
const mix = (r: Rng, ex: Args[], rest: Args[]): Args[] => [...ex, ...r.shuffle(rest)];
/** Encabezado de las soluciones en C: strlen está en string.h. */
const H = '#include <string.h>\n';
const lit = (ch: string) => `'${ch}'`;
/** Una palabra con la letra `x` (si la hay en el vocabulario) y otra sin ella. */
const withLetter = (r: Rng, x: string) => r.pick(WORDS.filter(w => w.includes(x)));
const without = (r: Rng, x: string) => r.pick(WORDS.filter(w => !w.includes(x)));
const capital = (w: string) => w[0].toUpperCase() + w.slice(1);
const digits = (r: Rng, n: number) => Array.from({ length: n }, () => String(r.int(0, 9))).join('');

const L1: ((r: Rng) => Task)[] = [
  r => {
    const x = r.pick(['a', 'e', 'o', 'r', 'n', 's']);
    return {
      fn: 'cuentaLetra', ret: 'int', params: S, mode: 'ret',
      what: `devuelve cuántas veces aparece la letra ${c(lit(x))} (minúscula) en la cadena ${c('s')}.`,
      sol: `${H}int cuentaLetra(char s[]) {\n  int n = strlen(s);\n  int k = 0;\n  for (int i = 0; i < n; i++) {\n    if (s[i] == ${lit(x)}) k++;\n  }\n  return k;\n}`,
      tests: () => mix(r, [one(phrase(r, 4)), one(`${withLetter(r, x)} ${withLetter(r, x)}`)], [one(''), one(without(r, x)), one(x.repeat(r.int(3, 6))), one(`${x.toUpperCase()}${x}${x.toUpperCase()}`), one(phrase(r, 6))]),
      idea: `Un contador y un ciclo sobre las posiciones de 0 a la longitud menos 1, comparando cada carácter con ${c(lit(x))}. La comparación distingue mayúsculas: ${c(lit(x.toUpperCase()))} no cuenta.`,
      hints: ['Recorre la cadena con un índice, de 0 a su longitud − 1.', `Cuenta los caracteres iguales a ${lit(x)}.`],
    };
  },
  r => ({
    fn: 'cuentaVocales', ret: 'int', params: S, mode: 'ret',
    what: `devuelve cuántas vocales (${c("'a'")}, ${c("'e'")}, ${c("'i'")}, ${c("'o'")} o ${c("'u'")}, minúsculas) tiene la cadena ${c('s')}.`,
    sol: `${H}int cuentaVocales(char s[]) {\n  int n = strlen(s);\n  int k = 0;\n  for (int i = 0; i < n; i++) {\n    char ch = s[i];\n    if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') k++;\n  }\n  return k;\n}`,
    tests: () => mix(r, [one(phrase(r, 3)), one(phrase(r, 5))], [one(''), one('xyz'), one('aeiou'), one('murcielago'), one(`${capital(r.pick(WORDS))} ${r.pick(WORDS)}`)]),
    idea: `Para cada carácter se pregunta si es alguna de las cinco vocales (cinco comparaciones unidas con «o»). En Python también se puede escribir ${c('c in "aeiou"')}.`,
    hints: ['Guarda el carácter actual en una variable.', 'Es vocal si es igual a alguna de las cinco: únelas con ||.'],
  }),
  r => ({
    fn: 'cuentaDigitos', ret: 'int', params: S, mode: 'ret',
    what: `devuelve cuántos dígitos (de ${c("'0'")} a ${c("'9'")}) tiene la cadena ${c('s')}.`,
    sol: `${H}int cuentaDigitos(char s[]) {\n  int n = strlen(s);\n  int k = 0;\n  for (int i = 0; i < n; i++) {\n    if (s[i] >= '0' && s[i] <= '9') k++;\n  }\n  return k;\n}`,
    tests: () => mix(r, [one(`${r.pick(WORDS)}${digits(r, 3)}`), one(`${r.pick(WORDS)} ${r.int(1, 31)} de ${r.pick(WORDS)} ${r.int(1990, 2030)}`)], [one(''), one(r.pick(WORDS)), one(digits(r, 6)), one('a1b2c3'), one('0 9')]),
    idea: `Los dígitos son consecutivos en la tabla ASCII, así que un carácter es dígito si está entre ${c("'0'")} y ${c("'9'")}: ${c("s[i] >= '0' && s[i] <= '9'")}. Se compara con los caracteres, no con los números 0 y 9.`,
    hints: ["Un dígito está entre '0' y '9' (con comillas simples).", 'Cuenta los caracteres que cumplen las dos comparaciones.'],
  }),
  r => ({
    fn: 'cuentaMayusculas', ret: 'int', params: S, mode: 'ret',
    what: `devuelve cuántas letras mayúsculas (de ${c("'A'")} a ${c("'Z'")}) tiene la cadena ${c('s')}.`,
    sol: `${H}int cuentaMayusculas(char s[]) {\n  int n = strlen(s);\n  int k = 0;\n  for (int i = 0; i < n; i++) {\n    if (s[i] >= 'A' && s[i] <= 'Z') k++;\n  }\n  return k;\n}`,
    tests: () => mix(r, [one(`${capital(r.pick(WORDS))} ${capital(r.pick(WORDS))} ${r.pick(WORDS)}`), one(`${r.pick(WORDS).toUpperCase()} ${r.pick(WORDS)}`)], [one(''), one(r.pick(WORDS)), one('ABC'), one('aZ9'), one(`${r.int(1, 99)} ${capital(r.pick(WORDS))}`)]),
    idea: `Las mayúsculas son consecutivas en ASCII: un carácter es mayúscula si está entre ${c("'A'")} y ${c("'Z'")}. También existen ${c('isupper')} (C, C++), ${c('Character.isUpperCase')} (Java), ${c('c.isupper()')} (Python) y ${c('is_ascii_uppercase')} (Rust).`,
    hints: ["Una mayúscula está entre 'A' y 'Z'.", 'Cuenta los caracteres que cumplen las dos comparaciones.'],
  }),
];

const L2: ((r: Rng) => Task)[] = [
  r => {
    const x = r.pick(['a', 'e', 'o', 'r', 'n', 'l']);
    return {
      fn: 'primeraPosicion', ret: 'int', params: S, mode: 'ret',
      what: `devuelve la posición (desde 0) de la primera aparición de la letra ${c(lit(x))} en ${c('s')}, o ${c('-1')} si no aparece.`,
      sol: `${H}int primeraPosicion(char s[]) {\n  int n = strlen(s);\n  for (int i = 0; i < n; i++) {\n    if (s[i] == ${lit(x)}) return i;\n  }\n  return -1;\n}`,
      tests: () => mix(r, [one(phrase(r, 3)), one(`${without(r, x)} ${withLetter(r, x)}`)], [one(''), one(without(r, x)), one(`${x}${without(r, x)}`), one(`${without(r, x)}${x}`), one(x.repeat(3)), one(`${x.toUpperCase()}${without(r, x)}`)]),
      idea: `Se recorre de izquierda a derecha y se devuelve el índice en cuanto se encuentra ${c(lit(x))} (el return termina la función). Si el ciclo termina sin encontrarla, se devuelve ${c('-1')}.`,
      hints: ['Devuelve i en cuanto s[i] sea la letra.', 'Después del ciclo, devuelve −1.'],
    };
  },
  r => {
    const x = r.pick(['a', 'e', 'o', 'r', 'n', 'l']);
    return {
      fn: 'ultimaPosicion', ret: 'int', params: S, mode: 'ret',
      what: `devuelve la posición (desde 0) de la última aparición de la letra ${c(lit(x))} en ${c('s')}, o ${c('-1')} si no aparece.`,
      sol: `${H}int ultimaPosicion(char s[]) {\n  int n = strlen(s);\n  for (int i = n - 1; i >= 0; i--) {\n    if (s[i] == ${lit(x)}) return i;\n  }\n  return -1;\n}`,
      tests: () => mix(r, [one(phrase(r, 3)), one(`${withLetter(r, x)} ${without(r, x)}`)], [one(''), one(without(r, x)), one(`${x}${without(r, x)}`), one(`${without(r, x)}${x}`), one(x.repeat(4)), one(`${without(r, x)}${x.toUpperCase()}`)]),
      idea: `Se recorre de derecha a izquierda (de la longitud − 1 hasta 0) y se devuelve el primer índice donde está ${c(lit(x))}. Otra forma: recorrer de izquierda a derecha guardando la última posición vista, que empieza en ${c('-1')}.`,
      hints: ['Recorre desde el final: i empieza en la longitud − 1.', 'Si no la encuentras, devuelve −1.'],
    };
  },
  r => ({
    fn: 'esPalindromo', ret: 'int', params: S, mode: 'ret',
    what: `devuelve 1 si la cadena ${c('s')} se lee igual al derecho y al revés (es palíndromo) y 0 si no. La cadena vacía y las de un carácter son palíndromos.`,
    sol: `${H}int esPalindromo(char s[]) {\n  int n = strlen(s);\n  int i = 0;\n  int j = n - 1;\n  while (i < j) {\n    if (s[i] != s[j]) return 0;\n    i++;\n    j--;\n  }\n  return 1;\n}`,
    tests: () => {
      const p = r.shuffle([...PALS]);
      return mix(r, [one(p[0]), one(r.pick(WORDS))], [one(''), one('x'), one('ab'), one(p[1]), one(p[2]), one('abca'), one('aa'), one(`${p[3]}x`)]);
    },
    idea: `Dos índices: ${c('i')} desde el principio y ${c('j')} desde el final. Mientras ${c('i < j')}, si ${c('s[i]')} y ${c('s[j]')} son distintos no es palíndromo; si no, se acercan. Si se cruzan sin encontrar diferencias, lo es (la cadena vacía no entra al ciclo).`,
    hints: ['Compara el primer carácter con el último, el segundo con el penúltimo…', 'Con la primera diferencia ya puedes devolver 0.'],
  }),
  r => ({
    fn: 'sumaDigitos', ret: 'int', params: S, mode: 'ret',
    what: `devuelve la suma de los valores de los dígitos que aparecen en ${c('s')} (en ${c('"a1b23"')} es 1 + 2 + 3 = 6); los demás caracteres no cuentan.`,
    sol: `${H}int sumaDigitos(char s[]) {\n  int n = strlen(s);\n  int suma = 0;\n  for (int i = 0; i < n; i++) {\n    if (s[i] >= '0' && s[i] <= '9') suma += s[i] - '0';\n  }\n  return suma;\n}`,
    tests: () => mix(r, [one(`${r.pick(WORDS)}${digits(r, 3)}`), one(`${digits(r, 2)} ${r.pick(WORDS)} ${digits(r, 2)}`)], [one(''), one(r.pick(WORDS)), one('a1b23'), one('999'), one('0'), one(digits(r, 8))]),
    idea: `El valor de un dígito es su distancia a ${c("'0'")} en la tabla ASCII: ${c("'7' - '0'")} vale 7. En Python y en Rust se usa el código del carácter: ${c("ord(c) - ord('0')")} y ${c("c as i32 - '0' as i32")}.`,
    hints: ["Primero revisa que el carácter esté entre '0' y '9'.", "Su valor es s[i] − '0'."],
  }),
  r => ({
    fn: 'cuentaPalabras', ret: 'int', params: S, mode: 'ret',
    what: `devuelve cuántas palabras tiene ${c('s')}: tramos de caracteres distintos del espacio, separados por uno o más espacios (puede haber espacios al principio y al final).`,
    sol: `${H}int cuentaPalabras(char s[]) {\n  int n = strlen(s);\n  int k = 0;\n  for (int i = 0; i < n; i++) {\n    if (s[i] != ' ' && (i == 0 || s[i - 1] == ' ')) k++;\n  }\n  return k;\n}`,
    tests: () => mix(r, [one(phrase(r, 4)), one(`  ${r.pick(WORDS)}   ${r.pick(WORDS)} `)], [one(''), one('   '), one(r.pick(WORDS)), one(` ${r.pick(WORDS)}`), one(`${r.pick(WORDS)} `), one(phrase(r, 7)), one('a b c')]),
    idea: `Se cuenta el inicio de cada palabra: un carácter que no es espacio y que está al principio o después de un espacio (${c("i == 0 || s[i - 1] == ' '")}). El || no evalúa ${c('s[i - 1]')} cuando ${c('i')} es 0. Contar espacios fallaría con espacios repetidos o en los extremos.`,
    hints: ['Cuenta dónde empieza cada palabra, no los espacios.', 'Una palabra empieza en i si s[i] no es espacio y (i es 0 o s[i − 1] es espacio).'],
  }),
];

const L3: ((r: Rng) => Task)[] = [
  r => ({
    fn: 'aEntero', ret: 'int', params: S, mode: 'ret',
    what: `devuelve el número entero que representa ${c('s')}: uno o más dígitos, quizá precedidos de un signo ${c("'-'")} (como ${c('atoi')}; el valor cabe en un int). No uses funciones de conversión.`,
    sol: `${H}int aEntero(char s[]) {\n  int n = strlen(s);\n  int i = 0;\n  int signo = 1;\n  if (s[0] == '-') {\n    signo = -1;\n    i = 1;\n  }\n  int v = 0;\n  for (; i < n; i++) {\n    v = v * 10 + (s[i] - '0');\n  }\n  return signo * v;\n}`,
    tests: () => mix(r, [one(String(r.int(100, 99999))), one(String(-r.int(10, 9999)))], [one('0'), one(String(r.int(1, 9))), one('-7'), one('000120'), one('-0'), one('2147483647'), one(String(r.int(100000000, 999999999)))]),
    idea: `Esquema de Horner: cada dígito nuevo desplaza lo acumulado una posición decimal (${c('v = v * 10 + d')}), con ${c("d = s[i] - '0'")}. El signo se revisa antes y se aplica al final. Los paréntesis en ${c("v * 10 + (s[i] - '0')")} evitan que una suma intermedia se desborde con 2147483647.`,
    hints: ["Si s[0] es '-', recuerda el signo y empieza desde la posición 1.", "Para cada dígito: v = v · 10 + (s[i] − '0')."],
  }),
  r => ({
    fn: 'palabraMasLarga', ret: 'int', params: S, mode: 'ret',
    what: `devuelve la longitud de la palabra más larga de ${c('s')} (las palabras están separadas por uno o más espacios); 0 si no hay palabras.`,
    sol: `${H}int palabraMasLarga(char s[]) {\n  int n = strlen(s);\n  int mejor = 0;\n  int actual = 0;\n  for (int i = 0; i < n; i++) {\n    if (s[i] == ' ') {\n      actual = 0;\n    } else {\n      actual++;\n      if (actual > mejor) mejor = actual;\n    }\n  }\n  return mejor;\n}`,
    tests: () => mix(r, [one(phrase(r, 4)), one(`${r.pick(WORDS)}  ${r.pick(WORDS)}   ${r.pick(WORDS)}`)], [one(''), one('   '), one(r.pick(WORDS)), one(`a ${r.pick(WORDS)}`), one(`${r.pick(WORDS)} a`), one(phrase(r, 6)), one('ab cd ef')]),
    idea: `${c('actual')} cuenta las letras de la palabra en curso (vuelve a 0 en cada espacio) y ${c('mejor')} guarda el mayor valor visto. Actualizar ${c('mejor')} en cada letra, y no solo al encontrar un espacio, cubre la última palabra, que no tiene espacio después.`,
    hints: ['Lleva la longitud de la palabra actual; reiníciala en cada espacio.', 'Actualiza el máximo en cada letra, para no olvidar la última palabra.'],
  }),
  r => ({
    fn: 'rachaMasLarga', ret: 'int', params: S, mode: 'ret',
    what: `devuelve la longitud del tramo más largo de caracteres iguales consecutivos en ${c('s')} (en ${c('"aabbbc"')} es 3); 0 si la cadena está vacía.`,
    sol: `${H}int rachaMasLarga(char s[]) {\n  int n = strlen(s);\n  if (n == 0) return 0;\n  int mejor = 1;\n  int actual = 1;\n  for (int i = 1; i < n; i++) {\n    if (s[i] == s[i - 1]) actual++;\n    else actual = 1;\n    if (actual > mejor) mejor = actual;\n  }\n  return mejor;\n}`,
    tests: () => {
      const run = () => r.pick(['a', 'b', 'x', 'z', 'm']).repeat(r.int(1, 4));
      return mix(r, [one(Array.from({ length: 5 }, run).join('')), one('aabbbc')], [one(''), one('q'), one('abc'), one('zzzz'), one('abbb'), one('aaab'), one(r.pick(WORDS)), one('  x')]);
    },
    idea: `${c('actual')} es la longitud de la racha que termina en ${c('s[i]')}: crece si ${c('s[i]')} es igual al anterior y vuelve a 1 si no. ${c('mejor')} guarda la mayor. La cadena vacía se atiende aparte, porque no tiene un primer carácter.`,
    hints: ['Compara cada carácter con el anterior.', 'Si es igual, la racha crece; si no, vuelve a 1.'],
  }),
  r => ({
    fn: 'sonAnagramas', ret: 'int', params: ST, mode: 'ret',
    what: `devuelve 1 si ${c('s')} y ${c('t')} son anagramas (tienen las mismas letras, cada una el mismo número de veces, en cualquier orden) y 0 si no. Las dos cadenas tienen solo letras minúsculas de ${c("'a'")} a ${c("'z'")}.`,
    sol: `${H}int sonAnagramas(char s[], char t[]) {\n  int n = strlen(s);\n  int m = strlen(t);\n  if (n != m) return 0;\n  int cuenta[26] = {0};\n  for (int i = 0; i < n; i++) {\n    cuenta[s[i] - 'a']++;\n    cuenta[t[i] - 'a']--;\n  }\n  for (int k = 0; k < 26; k++) {\n    if (cuenta[k] != 0) return 0;\n  }\n  return 1;\n}`,
    tests: () => {
      const w = r.pick(WORDS.filter(x => x.length >= 4)), sh = r.shuffle([...w]).join('');
      return mix(r, [two('roma', 'amor'), two(w, sh)], [two('', ''), two('a', 'a'), two('ab', 'a'), two('aab', 'abb'), two('listen', 'silent'), two(w, `${w.slice(1)}z`), two('abc', 'abd')]);
    },
    idea: `Un arreglo de 26 contadores, uno por letra (${c("s[i] - 'a'")} es la posición de la letra): cada letra de ${c('s')} suma 1 y cada una de ${c('t')} resta 1. Son anagramas si al final todos valen 0. Si las longitudes difieren, no pueden serlo.`,
    hints: ["La letra s[i] corresponde a la posición s[i] − 'a' de un arreglo de 26.", 'Suma con las letras de s, resta con las de t, y revisa que todo quede en 0.'],
  }),
  r => ({
    fn: 'compara', ret: 'int', params: ST, mode: 'ret',
    what: `compara ${c('s')} y ${c('t')} en orden alfabético (por los códigos ASCII, como ${c('strcmp')}): devuelve ${c('-1')} si ${c('s')} va antes, ${c('1')} si va después y ${c('0')} si son iguales. Si una es el principio de la otra, la más corta va antes.`,
    sol: `${H}int compara(char s[], char t[]) {\n  int n = strlen(s);\n  int m = strlen(t);\n  int i = 0;\n  while (i < n && i < m) {\n    if (s[i] < t[i]) return -1;\n    if (s[i] > t[i]) return 1;\n    i++;\n  }\n  if (n < m) return -1;\n  if (n > m) return 1;\n  return 0;\n}`,
    tests: () => {
      const [a, b] = r.shuffle(WORDS.filter(w => w.length >= 3)).slice(0, 2);
      return mix(r, [two(a, b), two('casa', 'cama')], [two('', ''), two('', 'a'), two('a', ''), two('sol', 'sol'), two('sol', 'solar'), two('solar', 'sol'), two('Zeta', 'alfa'), two(b, a)]);
    },
    idea: `Se avanza mientras haya caracteres en las dos; la primera posición distinta decide (el menor código va antes, por eso ${c("'Z'")} va antes que ${c("'a'")}). Si una se acaba antes sin diferencias, decide la longitud.`,
    hints: ['Compara carácter por carácter mientras ninguna se acabe.', 'Si no hubo diferencias, compara las longitudes.'],
  }),
  r => ({
    fn: 'letrasDistintas', ret: 'int', params: S, mode: 'ret',
    what: `devuelve cuántas letras minúsculas distintas (de ${c("'a'")} a ${c("'z'")}) aparecen en ${c('s')}; los demás caracteres no cuentan.`,
    sol: `${H}int letrasDistintas(char s[]) {\n  int n = strlen(s);\n  int vista[26] = {0};\n  int k = 0;\n  for (int i = 0; i < n; i++) {\n    if (s[i] >= 'a' && s[i] <= 'z') {\n      if (vista[s[i] - 'a'] == 0) k++;\n      vista[s[i] - 'a'] = 1;\n    }\n  }\n  return k;\n}`,
    tests: () => mix(r, [one(phrase(r, 3)), one(r.pick(WORDS))], [one(''), one('aaaa'), one('abc abc'), one('Hola 123'), one('abcdefghijklmnopqrstuvwxyz'), one(phrase(r, 6))]),
    idea: `Un arreglo de 26 marcas (${c("s[i] - 'a'")} es la posición de cada letra): la primera vez que aparece una letra, su marca está en 0, así que se cuenta y se marca. Comparar cada letra con todas las anteriores también funciona, con dos ciclos.`,
    hints: ['Usa un arreglo de 26 enteros para marcar las letras vistas.', 'Cuenta una letra solo si su marca todavía está en 0.'],
  }),
];

export const pwStr: Generator = {
  id: 'pw-str',
  topic: 'writing',
  title: 'Funciones con cadenas',
  description: 'Escribir una función que recibe una cadena (char s[] en C, string en C++, String en Java, &str en Rust) y la recorre carácter por carácter, verificada con casos de prueba: contar una letra, las vocales, los dígitos o las mayúsculas (normal); primera y última posición de una letra, palíndromo, suma de los dígitos y número de palabras (intermedio); convertir a entero como atoi, la palabra más larga, la racha más larga, anagramas, comparar dos cadenas como strcmp y cuántas letras distintas (difícil).',
  basic: basicFns('cuentaLetra', 'cuentaVocales', 'cuentaMayusculas'),
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const pool = d === 1 ? L1 : d === 2 ? L2 : L3;
      const ex = writingExercise(base, r, r.pick(pool)(r));
      if (ex) return ex;
    }
  },
};
