// Programación 2, Unidad 3 (0.62.0): divide y vencerás y vuelta atrás (backtracking).
//
// dv-trace: salida de programas que parten un arreglo en mitades: búsqueda binaria recursiva que imprime lo, mid y
// hi (básico); búsqueda de un valor que no está, el máximo o la suma por mitades y la potencia rápida (normal);
// mergesort, que imprime cada tramo después de mezclarlo (intermedio); quicksort, que imprime el arreglo después
// de cada partición (difícil).
// dv-back: salida de programas de vuelta atrás: todas las cadenas de n dígitos binarios (básico), todos los
// subconjuntos incluyendo o excluyendo primero (normal), los subconjuntos con una suma dada, con poda (intermedio),
// permutaciones y combinaciones (difícil). La trampa es el orden que sale al probar las opciones al revés.
// dv-write: escribir la función recursiva, sin ciclos, verificada con casos de prueba.
//
// Los programas se escriben en C y se leen al árbol de sintaxis común (fromC), que los escribe en los cinco
// lenguajes.
import type { CodeParam, Exercise, Generator, Step, TableSpec } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { run, valStr, type CallRow, type Param } from '../programming/lang';
import { c, outputExercise, type Base } from '../programming/shared';
import { examplesFirst, randArr, writingExercise, basicFns, type Args, type Task } from '../programming/writing/lib';
import { fromC } from './lib';

const HEAD = '#include <stdio.h>\n';
const srcOf = (fns: string[], body: string[]) => `${HEAD}${fns.join('\n')}\nvoid programa(void) {\n${body.join('\n')}\n}`;
const arrC = (name: string, xs: number[]) => `int ${name}[${xs.length}] = {${xs.join(', ')}};`;
const L = (r: Rng, n: number, lo = 1, hi = 9) => randArr(r, n, lo, hi);
/** n valores distintos entre lo y hi. */
const distinct = (r: Rng, n: number, lo: number, hi: number) => r.shuffle([...Array(hi - lo + 1).keys()].map(i => i + lo)).slice(0, n);
const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);

/**
 * Tabla de llamadas sin los arreglos (que no cambian de una llamada a otra o se ven en la salida): «buscar(0, 8)».
 * La sangría (·) indica la profundidad.
 */
function callsTable(calls: CallRow[], fname: string, max = 16): TableSpec {
  const rows = calls.filter(x => x.f === fname);
  const shown = rows.length > max ? [...rows.slice(0, max - 2), null, rows[rows.length - 1]] : rows;
  const d0 = Math.min(...rows.map(x => x.depth));
  const ret = rows.some(x => x.ret);
  const head = ['#', 'Llamada', ...(ret ? ['Devuelve'] : [])];
  return {
    head,
    rows: shown.map(x => x === null ? head.map(() => '…') : [
      `${rows.indexOf(x) + 1}`,
      `${'· '.repeat(x.depth - d0)}${c(`${x.f}(${x.args.filter(a => typeof a !== 'string' || !a.startsWith('{')).map(a => (typeof a === 'string' ? a : valStr(a))).join(', ')})`)}`,
      ...(ret ? [x.ret ? c(valStr(x.ret)) : '—'] : []),
    ]),
  };
}

interface Built { src: string; explain: string; hint: string; fname: string; traps?: { expected: string; message: string }[] }
function outOf(src: string): string | null {
  try { return run(fromC(src), { maxSteps: 50000, maxDepth: 100 }).out.replace(/\n+$/, ''); } catch { return null; }
}
const trap = (src: string, message: string) => { const o = outOf(src); return o === null ? [] : [{ expected: o, message }]; };

function outEx(base: Base, b: Built, hint2: string): Exercise {
  const prog = fromC(b.src);
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: prog,
    hints: [b.hint, hint2],
    steps: res => {
      const st: Step[] = [{ text: b.explain }];
      if (res.calls.some(x => x.f === b.fname)) st.push({ text: `Llamadas a ${c(b.fname)}, en el orden en que empiezan (sin el arreglo, que es el mismo en todas):`, table: callsTable(res.calls, b.fname) });
      return st;
    },
    traps: b.traps ?? [],
  });
}

// ── dv-trace: divide y vencerás ───────────────────────────────────────────────────────────────────

const BUSCAR = 'int buscar(int a[], int lo, int hi, int x) {\n  if (lo > hi) return -1;\n  int mid = (lo + hi) / 2;\n  printf("%d %d %d\\n", lo, mid, hi);\n  if (a[mid] == x) return mid;\n  if (x < a[mid]) return buscar(a, lo, mid - 1, x);\n  return buscar(a, mid + 1, hi, x);\n}';
const MAXIMO = 'int maximo(int a[], int lo, int hi) {\n  if (lo == hi) return a[lo];\n  int mid = (lo + hi) / 2;\n  int m1 = maximo(a, lo, mid);\n  int m2 = maximo(a, mid + 1, hi);\n  int m = m1;\n  if (m2 > m) m = m2;\n  printf("%d-%d: %d\\n", lo, hi, m);\n  return m;\n}';
const SUMA = 'int suma(int a[], int lo, int hi) {\n  if (lo == hi) return a[lo];\n  int mid = (lo + hi) / 2;\n  int s1 = suma(a, lo, mid);\n  int s2 = suma(a, mid + 1, hi);\n  int s = s1 + s2;\n  printf("%d-%d: %d\\n", lo, hi, s);\n  return s;\n}';
const POTENCIA = 'int potencia(int b, int e) {\n  if (e == 0) return 1;\n  int m = potencia(b, e / 2);\n  int r = m * m;\n  if (e % 2 == 1) r = r * b;\n  printf("%d^%d = %d\\n", b, e, r);\n  return r;\n}';
export const MERGE = 'void mezclar(int a[], int lo, int mid, int hi) {\n  int aux[8];\n  int i = lo, j = mid + 1, t = 0;\n  while (i <= mid && j <= hi) {\n    if (a[i] <= a[j]) {\n      aux[t] = a[i];\n      i++;\n    } else {\n      aux[t] = a[j];\n      j++;\n    }\n    t++;\n  }\n  while (i <= mid) {\n    aux[t] = a[i];\n    i++;\n    t++;\n  }\n  while (j <= hi) {\n    aux[t] = a[j];\n    j++;\n    t++;\n  }\n  for (int k = 0; k < t; k++) a[lo + k] = aux[k];\n}';
const ORDENAR = 'void ordenar(int a[], int lo, int hi) {\n  if (lo >= hi) return;\n  int mid = (lo + hi) / 2;\n  ordenar(a, lo, mid);\n  ordenar(a, mid + 1, hi);\n  mezclar(a, lo, mid, hi);\n  for (int k = lo; k <= hi; k++) printf("%d ", a[k]);\n  printf("\\n");\n}';
const PARTICION = 'int particion(int a[], int lo, int hi) {\n  int piv = a[hi];\n  int i = lo;\n  for (int j = lo; j < hi; j++) {\n    if (a[j] < piv) {\n      int t = a[i];\n      a[i] = a[j];\n      a[j] = t;\n      i++;\n    }\n  }\n  int t = a[i];\n  a[i] = a[hi];\n  a[hi] = t;\n  return i;\n}';
const QUICK = (n: number) => `void quick(int a[], int lo, int hi) {\n  if (lo >= hi) return;\n  int p = particion(a, lo, hi);\n  printf("%d: ", a[p]);\n  for (int k = 0; k < ${n}; k++) printf("%d ", a[k]);\n  printf("\\n");\n  quick(a, lo, p - 1);\n  quick(a, p + 1, hi);\n}`;

function searchBuilt(r: Rng, found: boolean): Built {
  const n = r.int(7, 10);
  const a = sorted(distinct(r, n, 1, 40));
  let x = r.pick(a);
  if (!found) { do { x = r.int(0, 41); } while (a.includes(x)); }
  const call = [`int pos = buscar(a, 0, ${n - 1}, ${x});`, 'printf("%d\\n", pos);'];
  const src = srcOf([BUSCAR], [arrC('a', a), ...call]);
  return {
    src, fname: 'buscar',
    explain: `El arreglo está ordenado. Cada llamada mira el elemento de en medio, ${c('mid = (lo + hi) / 2')} (división entera), e imprime ${c('lo mid hi')}. Si ${c('a[mid]')} es ${c(String(x))}, lo encontró; si ${c(String(x))} es menor, sigue solo en la mitad izquierda (${c('hi = mid - 1')}); si es mayor, en la derecha (${c('lo = mid + 1')}). ${found ? 'La última línea es la posición que devuelve.' : `Como ${c(String(x))} no está, el tramo se vacía (${c('lo > hi')}) y devuelve -1, sin imprimir esa última llamada.`}`,
    hint: 'Cada llamada descarta la mitad del tramo: anota lo, mid y hi en cada una.',
    traps: trap(srcOf([BUSCAR.replace('int mid = (lo + hi) / 2;', 'int mid = (lo + hi + 1) / 2;')], [arrC('a', a), ...call]), `Esa salida redondea ${c('mid')} hacia arriba: la división entera ${c('(lo + hi) / 2')} trunca.`),
  };
}

function halvesBuilt(r: Rng): Built {
  const kind = r.int(0, 2);
  if (kind === 2) {
    const b = r.int(2, 3), e = r.int(5, b === 2 ? 13 : 9);
    return {
      src: srcOf([POTENCIA], [`int p = potencia(${b}, ${e});`, 'printf("%d\\n", p);']), fname: 'potencia',
      explain: `Potencia rápida: ${c('bᵉ')} es el cuadrado de ${c('b^(e/2)')}, por ${c('b')} una vez más si ${c('e')} es impar. Cada llamada divide el exponente entre 2, así que hay unas ${c('log₂ e')} llamadas en lugar de ${c('e')}. Las líneas se imprimen al regresar: primero la de exponente 1.`,
      hint: 'Las llamadas bajan con e / 2 hasta e = 0; las impresiones salen al regresar.',
    };
  }
  const n = r.int(4, 6);
  const a = L(r, n, 1, 30);
  const f = kind === 0 ? MAXIMO : SUMA, name = kind === 0 ? 'maximo' : 'suma';
  return {
    src: srcOf([f], [arrC('a', a), `int res = ${name}(a, 0, ${n - 1});`, 'printf("%d\\n", res);']), fname: name,
    explain: `Divide y vencerás: ${c(name)} parte el tramo ${c('lo..hi')} en dos mitades (${c('lo..mid')} y ${c('mid+1..hi')}), resuelve cada una con una llamada y combina los resultados (${kind === 0 ? 'el mayor de los dos' : 'la suma de los dos'}). Un tramo de un solo elemento es el caso base y no imprime. Cada tramo imprime después de sus dos mitades: primero la mitad izquierda completa, luego la derecha y al final el tramo.`,
    hint: 'Dibuja el árbol de tramos: cada tramo se imprime después de sus dos mitades.',
  };
}

function mergeBuilt(r: Rng): Built {
  const n = r.int(5, 7);
  const a = L(r, n, 1, 30);
  return {
    src: srcOf([MERGE, ORDENAR], [arrC('a', a), `ordenar(a, 0, ${n - 1});`]), fname: 'ordenar',
    explain: `Mergesort: ${c('ordenar')} parte el tramo en dos mitades, ordena cada una (dos llamadas) y las mezcla: ${c('mezclar')} toma siempre el menor de los primeros de cada mitad. Después de mezclar imprime el tramo, ya ordenado. Los tramos de un elemento no imprimen; el orden de las líneas es el del árbol de llamadas: la mitad izquierda completa, la derecha y el tramo. La última línea es todo el arreglo ordenado.`,
    hint: 'Solo se imprimen los tramos de dos o más elementos, ya ordenados.',
    traps: trap(srcOf([MERGE, ORDENAR.replace('  ordenar(a, lo, mid);\n  ordenar(a, mid + 1, hi);\n  mezclar(a, lo, mid, hi);\n  for (int k = lo; k <= hi; k++) printf("%d ", a[k]);\n  printf("\\n");', '  for (int k = lo; k <= hi; k++) printf("%d ", a[k]);\n  printf("\\n");\n  ordenar(a, lo, mid);\n  ordenar(a, mid + 1, hi);\n  mezclar(a, lo, mid, hi);')], [arrC('a', a), `ordenar(a, 0, ${n - 1});`]), 'Esa salida imprime cada tramo antes de ordenarlo: aquí se imprime después de mezclar sus dos mitades.'),
  };
}

function quickBuilt(r: Rng): Built {
  const n = r.int(5, 7);
  const a = distinct(r, n, 1, 30);
  return {
    src: srcOf([PARTICION, QUICK(n)], [arrC('a', a), `quick(a, 0, ${n - 1});`]), fname: 'quick',
    explain: `Quicksort: ${c('particion')} toma como pivote el último elemento del tramo, ${c('a[hi]')}; recorre el tramo y pasa a la izquierda (intercambiando con ${c('a[i]')}) cada elemento menor que el pivote, y al final pone el pivote en ${c('a[i]')}: queda en su lugar definitivo, con los menores a su izquierda. ${c('quick')} imprime el pivote y todo el arreglo después de cada partición y luego ordena cada lado. Los tramos de un elemento no se parten.`,
    hint: 'En cada partición el pivote es el último del tramo, y queda en su lugar definitivo.',
  };
}

function traceBuilt(r: Rng, d: number): Built {
  if (d === 0) return searchBuilt(r, true);
  if (d === 1) return r.int(0, 2) === 0 ? searchBuilt(r, false) : halvesBuilt(r);
  if (d === 2) return mergeBuilt(r);
  return quickBuilt(r);
}

export const dvTrace: Generator = {
  id: 'dv-trace',
  topic: 'divide',
  title: 'Rastrear divide y vencerás',
  description: 'Salida de programas que parten un arreglo en mitades, con la tabla de llamadas: búsqueda binaria recursiva que imprime lo, mid y hi (básico); un valor que no está, el máximo o la suma por mitades y la potencia rápida (normal); mergesort, que imprime cada tramo después de mezclarlo (intermedio); quicksort con el último elemento como pivote, que imprime el arreglo después de cada partición (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; ; i++) { try { return outEx(base, traceBuilt(r, d), 'Haz el árbol de llamadas: cada una trabaja con un tramo lo..hi del arreglo.'); } catch (e) { if (i > 50) throw e; } }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let i = 0; ; i++) { try { return outEx(base, traceBuilt(r, 0), 'Haz el árbol de llamadas: cada una trabaja con un tramo lo..hi del arreglo.'); } catch (e) { if (i > 50) throw e; } }
  },
};

// ── dv-back: vuelta atrás ─────────────────────────────────────────────────────────────────────────

const printArr = (name: string, n: string) => `for (int q = 0; q < ${n}; q++) printf("%d ", ${name}[q]);\n    printf("\\n");`;
const CADENAS = (first: number, second: number) => `void generar(int a[], int i, int n) {\n  if (i == n) {\n    ${printArr('a', 'n')}\n    return;\n  }\n  a[i] = ${first};\n  generar(a, i + 1, n);\n  a[i] = ${second};\n  generar(a, i + 1, n);\n}`;
const SUBCONJ = (incluirPrimero: boolean) => {
  const inc = '  elegidos[t] = v[i];\n  subconjuntos(v, n, i + 1, elegidos, t + 1);';
  const exc = '  subconjuntos(v, n, i + 1, elegidos, t);';
  return `void subconjuntos(int v[], int n, int i, int elegidos[], int t) {\n  if (i == n) {\n    printf("{ ");\n    ${printArr('elegidos', 't').replace('printf("\\n");', 'printf("}\\n");')}\n    return;\n  }\n${incluirPrimero ? `${inc}\n${exc}` : `${exc}\n${inc}`}\n}`;
};
const OBJETIVO = 'int objetivo(int v[], int n, int i, int suma, int meta, int elegidos[], int t) {\n  if (suma == meta) {\n    ' + printArr('elegidos', 't') + '\n    return 1;\n  }\n  if (i == n || suma > meta) return 0;\n  elegidos[t] = v[i];\n  int con = objetivo(v, n, i + 1, suma + v[i], meta, elegidos, t + 1);\n  int sin = objetivo(v, n, i + 1, suma, meta, elegidos, t);\n  return con + sin;\n}';
const PERMUTAR = 'void permutar(int v[], int n, int perm[], int usado[], int i) {\n  if (i == n) {\n    ' + printArr('perm', 'n') + '\n    return;\n  }\n  for (int j = 0; j < n; j++) {\n    if (usado[j] == 0) {\n      usado[j] = 1;\n      perm[i] = v[j];\n      permutar(v, n, perm, usado, i + 1);\n      usado[j] = 0;\n    }\n  }\n}';
const COMBINAR = 'void combinar(int v[], int n, int k, int i, int elegidos[], int t) {\n  if (t == k) {\n    ' + printArr('elegidos', 'k') + '\n    return;\n  }\n  if (n - i < k - t) return;\n  elegidos[t] = v[i];\n  combinar(v, n, k, i + 1, elegidos, t + 1);\n  combinar(v, n, k, i + 1, elegidos, t);\n}';
const zerosC = (name: string, n: number) => `int ${name}[${n}] = {${Array(n).fill(0).join(', ')}};`;

function backBuilt(r: Rng, d: number): Built {
  if (d === 0) {
    const n = r.int(2, 3);
    const [p, q] = distinct(r, 2, 0, 9);
    const body = [zerosC('a', n), `generar(a, 0, ${n});`];
    return {
      src: srcOf([CADENAS(p, q)], body), fname: 'generar',
      explain: `${c('generar')} decide el dígito de la posición ${c('i')}: primero pone ${p} y genera todo lo que sigue, y después pone ${q} y vuelve a generar todo lo que sigue. Cuando ${c('i == n')} ya se decidieron todos y se imprime la cadena. Salen las ${2 ** n} cadenas, y la posición 0 es la que cambia más despacio.`,
      hint: `Todas las cadenas que empiezan con ${p} salen antes que las que empiezan con ${q}.`,
      traps: trap(srcOf([CADENAS(q, p)], body), `Ese es el orden si primero se probara ${q}: la función prueba ${p} antes que ${q} en cada posición.`),
    };
  }
  if (d === 1) {
    const v = distinct(r, 3, 1, 9);
    const inc = r.bool();
    const body = [arrC('v', v), zerosC('elegidos', 3), 'subconjuntos(v, 3, 0, elegidos, 0);'];
    return {
      src: srcOf([SUBCONJ(inc)], body), fname: 'subconjuntos',
      explain: `Para cada elemento ${c('v[i]')} hay dos decisiones: incluirlo (se anota en ${c('elegidos[t]')} y ${c('t')} crece) o no incluirlo. La función prueba primero ${inc ? 'incluirlo' : 'no incluirlo'} y después ${inc ? 'no incluirlo' : 'incluirlo'}, y cada camino completo (${c('i == n')}) imprime un subconjunto: son 2³ = 8. Al volver de una llamada no hace falta borrar nada: con ${c('t')} sin aumentar, el siguiente elegido escribe encima.`,
      hint: `El primer subconjunto que se imprime es ${inc ? 'el que tiene todos los elementos' : 'el vacío'}.`,
      traps: trap(srcOf([SUBCONJ(!inc)], body), `Ese es el orden si primero se probara ${inc ? 'no incluir' : 'incluir'} el elemento.`),
    };
  }
  if (d === 2) {
    for (let tries = 0; tries < 500; tries++) {
      const v = distinct(r, 5, 1, 9);
      const meta = r.int(8, 15);
      const body = [arrC('v', v), zerosC('elegidos', 5), `int total = objetivo(v, 5, 0, 0, ${meta}, elegidos, 0);`, 'printf("total: %d\\n", total);'];
      const src = srcOf([OBJETIVO], body);
      const out = outOf(src);
      if (!out) continue;
      const sols = out.split('\n').length - 1;
      if (sols < 2 || sols > 4) continue;
      return {
        src, fname: 'objetivo',
        explain: `Vuelta atrás con poda: se busca qué elementos de ${c('v')} suman ${meta}. Para cada ${c('v[i]')} se prueba primero tomarlo (suma + v[i]) y después no tomarlo. Si la suma llega a ${meta}, se imprimen los elegidos y esa rama termina (devuelve 1). Si ya no quedan elementos o la suma se pasó de ${meta}, la rama se corta sin seguir (poda) y devuelve 0. La función devuelve cuántas soluciones encontró; main imprime ese total al final.`,
        hint: 'Las soluciones salen en el orden en que se encuentran: primero las que toman los primeros elementos.',
      };
    }
    throw new Error('dv-back: no se encontró un objetivo con 2 a 4 soluciones');
  }
  if (r.bool()) {
    const v = distinct(r, 3, 1, 9);
    return {
      src: srcOf([PERMUTAR], [arrC('v', v), zerosC('perm', 3), zerosC('usado', 3), 'permutar(v, 3, perm, usado, 0);']), fname: 'permutar',
      explain: `${c('permutar')} decide qué elemento va en la posición ${c('i')}: prueba cada ${c('v[j]')} que no esté usado, lo marca (${c('usado[j] = 1')}), completa las posiciones siguientes y lo desmarca (${c('usado[j] = 0')}) para probar el siguiente: eso es la vuelta atrás. Salen las 3! = 6 permutaciones, en el orden de las posiciones de ${c('v')}.`,
      hint: 'Primero salen las dos permutaciones que empiezan con v[0].',
    };
  }
  const n = r.int(4, 5), k = n === 4 ? 2 : r.int(2, 3);
  const v = distinct(r, n, 1, 9);
  return {
    src: srcOf([COMBINAR], [arrC('v', v), zerosC('elegidos', k), `combinar(v, ${n}, ${k}, 0, elegidos, 0);`]), fname: 'combinar',
    explain: `${c('combinar')} elige ${k} de los ${n} elementos sin importar el orden: para cada ${c('v[i]')} prueba primero tomarlo y después no tomarlo. Cuando ya tiene ${k} (${c('t == k')}), imprime. La poda ${c('n - i < k - t')} corta la rama cuando ya no quedan suficientes elementos para completar ${k}. Son C(${n}, ${k}) = ${n === 4 ? 6 : 10} combinaciones.`,
    hint: 'Las combinaciones salen en el orden de v: primero todas las que tienen a v[0].',
  };
}

export const dvBack: Generator = {
  id: 'dv-back',
  topic: 'divide',
  title: 'Rastrear vuelta atrás',
  description: 'Salida de programas de vuelta atrás (backtracking), que prueban cada opción, siguen y la deshacen: todas las cadenas de n dígitos (básico); todos los subconjuntos, incluyendo o excluyendo primero cada elemento (normal); los subconjuntos con una suma dada, con poda, y cuántos son (intermedio); permutaciones con un arreglo de usados y combinaciones con poda (difícil). La trampa es el orden que sale al probar las opciones al revés.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; ; i++) { try { return outEx(base, backBuilt(r, d), 'Sigue el árbol de decisiones: cada llamada prueba sus opciones en orden y regresa.'); } catch (e) { if (i > 50) throw e; } }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let i = 0; ; i++) { try { return outEx(base, backBuilt(r, 0), 'Sigue el árbol de decisiones: cada llamada prueba sus opciones en orden y regresa.'); } catch (e) { if (i > 50) throw e; } }
  },
};

// ── dv-write ──────────────────────────────────────────────────────────────────────────────────────

const A: Param & CodeParam = { t: 'int[]', name: 'a' };
const I = (name: string): Param & CodeParam => ({ t: 'int', name });
const REC = { recursion: true };
type TaskFn = (r: Rng) => Task;
const range = (a: number[]): Args => [a, 0, a.length - 1];

const wBinaria: TaskFn = r => {
  const a = sorted(distinct(r, 8, 1, 40));
  return {
    ...REC, fn: 'busquedaBinaria', ret: 'int', params: [A, I('lo'), I('hi'), I('x')], mode: 'ret',
    what: `regresa la posición de ${c('x')} en el tramo ${c('a[lo..hi]')} del arreglo ordenado ${c('a')}, o ${c('-1')} si no está, mirando el elemento de en medio y siguiendo solo en una mitad.`,
    sol: 'int busquedaBinaria(int a[], int lo, int hi, int x) {\n  if (lo > hi) return -1;\n  int mid = (lo + hi) / 2;\n  if (a[mid] == x) return mid;\n  if (x < a[mid]) return busquedaBinaria(a, lo, mid - 1, x);\n  return busquedaBinaria(a, mid + 1, hi, x);\n}',
    tests: () => examplesFirst(r, [[...range(a), a[5]], [...range(a), 0]], [[...range(a), a[0]], [...range(a), a[7]], [...range(a), 41], [[7], 0, 0, 7], [[1, 3], 0, 1, 2]]),
    idea: `El tramo vacío (${c('lo > hi')}) no contiene a ${c('x')}. Si no, se compara con ${c('a[mid]')}, ${c('mid = (lo + hi) / 2')}: si es igual, ya está; si ${c('x')} es menor, solo puede estar a la izquierda (${c('lo..mid-1')}); si es mayor, a la derecha (${c('mid+1..hi')}).`,
    hints: ['Caso base: lo > hi devuelve -1.', 'Compara x con a[mid] y sigue en una sola mitad.'],
  };
};
const wMaximo: TaskFn = r => ({
  ...REC, fn: 'maximo', ret: 'int', params: [A, I('lo'), I('hi')], mode: 'ret',
  what: `regresa el mayor elemento del tramo ${c('a[lo..hi]')} (con ${c('lo <= hi')}), partiéndolo en dos mitades.`,
  sol: 'int maximo(int a[], int lo, int hi) {\n  if (lo == hi) return a[lo];\n  int mid = (lo + hi) / 2;\n  int m1 = maximo(a, lo, mid);\n  int m2 = maximo(a, mid + 1, hi);\n  if (m1 > m2) return m1;\n  return m2;\n}',
  tests: () => examplesFirst(r, [range(L(r, 6, -20, 40)), range(L(r, 1))], [range([9, 1, 2]), range([1, 2, 9]), range(L(r, 7, -40, -1)), [[5, 8, 1, 9], 1, 2]]),
  idea: `Un tramo de un elemento (${c('lo == hi')}) tiene a ese como máximo. Si no, se calcula el máximo de cada mitad, ${c('lo..mid')} y ${c('mid+1..hi')}, y se regresa el mayor de los dos.`,
  hints: ['Caso base: lo == hi.', 'Dos llamadas: una con cada mitad.'],
});
const wSuma: TaskFn = r => ({
  ...REC, fn: 'sumaRango', ret: 'int', params: [A, I('lo'), I('hi')], mode: 'ret',
  what: `regresa la suma del tramo ${c('a[lo..hi]')} (0 si ${c('lo > hi')}), partiéndolo en dos mitades.`,
  sol: 'int sumaRango(int a[], int lo, int hi) {\n  if (lo > hi) return 0;\n  if (lo == hi) return a[lo];\n  int mid = (lo + hi) / 2;\n  return sumaRango(a, lo, mid) + sumaRango(a, mid + 1, hi);\n}',
  tests: () => examplesFirst(r, [range(L(r, 6, -9, 20)), [[4, 5], 1, 0]], [range(L(r, 1)), range(L(r, 7)), [[3, 1, 4, 1, 5], 1, 3]]),
  idea: `El tramo vacío suma 0 y uno de un elemento, ese elemento. Si no, la suma es la de la mitad izquierda más la de la derecha.`,
  hints: ['Dos casos base: lo > hi y lo == hi.', 'Suma lo que devuelven las dos mitades.'],
});
const wPotencia: TaskFn = r => ({
  ...REC, fn: 'potencia', ret: 'int', params: [I('b'), I('e')], mode: 'ret',
  what: `regresa ${c('bᵉ')} (con ${c('e >= 0')}) con la potencia rápida: calcula ${c('b^(e/2)')} una sola vez, lo eleva al cuadrado y, si ${c('e')} es impar, multiplica una vez más por ${c('b')}.`,
  sol: 'int potencia(int b, int e) {\n  if (e == 0) return 1;\n  int m = potencia(b, e / 2);\n  if (e % 2 == 0) return m * m;\n  return m * m * b;\n}',
  tests: () => examplesFirst(r, [[2, 10], [3, 5]], [[r.int(2, 9), 0], [5, 1], [2, 25], [-2, 7], [7, 8]]),
  idea: `${c('b⁰ = 1')}. Si ${c('e')} es par, ${c('bᵉ = (b^(e/2))²')}; si es impar, ${c('bᵉ = (b^(e/2))² · b')} (con la división entera). Guardar ${c('b^(e/2)')} en una variable evita llamar dos veces: así hay unas ${c('log₂ e')} llamadas.`,
  hints: ['Caso base: e == 0.', 'Guarda potencia(b, e / 2) en una variable.'],
});
const wContar: TaskFn = r => {
  const a = L(r, 8, 1, 4);
  return {
    ...REC, fn: 'contar', ret: 'int', params: [A, I('lo'), I('hi'), I('x')], mode: 'ret',
    what: `regresa cuántas veces aparece ${c('x')} en el tramo ${c('a[lo..hi]')} (0 si ${c('lo > hi')}), partiéndolo en dos mitades.`,
    sol: 'int contar(int a[], int lo, int hi, int x) {\n  if (lo > hi) return 0;\n  if (lo == hi) {\n    if (a[lo] == x) return 1;\n    return 0;\n  }\n  int mid = (lo + hi) / 2;\n  return contar(a, lo, mid, x) + contar(a, mid + 1, hi, x);\n}',
    tests: () => examplesFirst(r, [[...range(a), a[0]], [...range(a), 7]], [[[5], 0, 0, 5], [[5], 0, 0, 4], [[2, 2, 2], 0, 2, 2], [[1, 2], 1, 0, 1]]),
    idea: `En un tramo vacío hay 0; en uno de un elemento, 1 si es ${c('x')} y 0 si no. Si no, se suman las apariciones en cada mitad.`,
    hints: ['Casos base: tramo vacío y tramo de un elemento.', 'Suma lo que devuelven las dos mitades.'],
  };
};
const wPrimera: TaskFn = r => {
  const a = sorted(L(r, 9, 1, 6));
  return {
    ...REC, fn: 'primera', ret: 'int', params: [A, I('lo'), I('hi'), I('x')], mode: 'ret',
    what: `regresa la primera posición de ${c('x')} en el tramo ${c('a[lo..hi]')} del arreglo ordenado ${c('a')} (que puede tener repetidos), o ${c('-1')} si no está, con búsqueda binaria.`,
    sol: 'int primera(int a[], int lo, int hi, int x) {\n  if (lo > hi) return -1;\n  int mid = (lo + hi) / 2;\n  if (a[mid] < x) return primera(a, mid + 1, hi, x);\n  if (a[mid] > x) return primera(a, lo, mid - 1, x);\n  int antes = primera(a, lo, mid - 1, x);\n  if (antes != -1) return antes;\n  return mid;\n}',
    tests: () => examplesFirst(r, [[...range(a), a[4]], [...range([1, 3, 3, 3, 5]), 3]], [[...range(a), 0], [...range(a), 7], [...range([2, 2, 2, 2]), 2], [[4], 0, 0, 4], [...range([1, 2, 4, 4]), 3]]),
    idea: `Como en la búsqueda binaria, se descarta la mitad donde no puede estar. Si ${c('a[mid] == x')}, puede haber otro antes: se busca en ${c('lo..mid-1')} y, si no aparece ahí, la primera es ${c('mid')}.`,
    hints: ['Si a[mid] es x, todavía busca a la izquierda.', 'Si a la izquierda no está, la respuesta es mid.'],
  };
};
const wSubconjuntos: TaskFn = r => {
  const a = distinct(r, 5, 1, 9);
  const s = a[0] + a[2];
  return {
    ...REC, fn: 'contarSubconjuntos', ret: 'int', params: [A, I('n'), I('s')], mode: 'ret',
    what: `regresa cuántos subconjuntos de los primeros ${c('n')} elementos de ${c('a')} (todos positivos) suman exactamente ${c('s')}. El subconjunto vacío suma 0.`,
    sol: 'int contarSubconjuntos(int a[], int n, int s) {\n  if (s == 0) return 1;\n  if (n == 0 || s < 0) return 0;\n  return contarSubconjuntos(a, n - 1, s - a[n - 1]) + contarSubconjuntos(a, n - 1, s);\n}',
    tests: () => examplesFirst(r, [[a, 5, s], [[1, 2, 3], 3, 3]], [[a, 5, 0], [a, 5, 100], [[4], 1, 4], [[4], 1, 3], [[1, 2, 3, 4, 5, 6], 6, 7]]),
    idea: `Vuelta atrás: el último elemento, ${c('a[n - 1]')}, se toma (falta sumar ${c('s - a[n - 1]')} con los demás) o no se toma (falta ${c('s')}); se suman las dos cuentas. Si ya no falta nada (${c('s == 0')}), es una solución; si faltan pero no quedan elementos, o ${c('s')} quedó negativa, esa rama no cuenta.`,
    hints: ['Si s == 0 hay exactamente una forma: no tomar nada más.', 'Suma las dos opciones: tomar a[n − 1] o no.'],
  };
};
const wCaminos: TaskFn = r => ({
  ...REC, fn: 'caminos', ret: 'int', params: [I('f'), I('c')], mode: 'ret',
  what: `regresa de cuántas formas se llega de la esquina (0, 0) de una cuadrícula a la casilla (${c('f')}, ${c('c')}) moviéndose solo una casilla hacia abajo o hacia la derecha.`,
  sol: 'int caminos(int f, int c) {\n  if (f == 0 || c == 0) return 1;\n  return caminos(f - 1, c) + caminos(f, c - 1);\n}',
  tests: () => examplesFirst(r, [[2, 2], [1, 3]], [[0, r.int(0, 5)], [r.int(1, 5), 0], [3, 3], [4, 5], [6, 2]]),
  idea: `A una casilla de la primera fila o columna se llega de una sola forma. A cualquier otra se llega desde la de arriba o desde la de la izquierda: el número de caminos es la suma de los de esas dos.`,
  hints: ['Caso base: f == 0 o c == 0.', 'caminos(f − 1, c) + caminos(f, c − 1)'],
});
const wExiste: TaskFn = r => {
  const a = distinct(r, 5, 2, 12);
  return {
    ...REC, fn: 'existeSuma', ret: 'int', params: [A, I('n'), I('s')], mode: 'ret',
    what: `regresa 1 si algún subconjunto de los primeros ${c('n')} elementos de ${c('a')} (todos positivos) suma exactamente ${c('s')}, y 0 si no.`,
    sol: 'int existeSuma(int a[], int n, int s) {\n  if (s == 0) return 1;\n  if (n == 0 || s < 0) return 0;\n  if (existeSuma(a, n - 1, s - a[n - 1]) == 1) return 1;\n  return existeSuma(a, n - 1, s);\n}',
    tests: () => examplesFirst(r, [[a, 5, a[1] + a[3]], [[2, 4, 6], 3, 5]], [[a, 5, 0], [a, 5, 1], [[7], 1, 7], [a, 5, a.reduce((p, q) => p + q, 0)], [[3, 5], 2, 4]]),
    idea: `Se prueba tomar el último elemento: si así se puede completar ${c('s - a[n - 1]')} con los demás, ya existe y no hace falta probar lo otro. Si no, se prueba sin tomarlo. ${c('s == 0')} es una solución; sin elementos o con ${c('s')} negativa, no la hay.`,
    hints: ['Si con el elemento ya hay solución, regresa 1 sin probar la otra rama.', 'Casos base: s == 0, y n == 0 o s < 0.'],
  };
};

const W1 = [wBinaria, wMaximo, wSuma];
const W2 = [wPotencia, wContar, wPrimera];
const W3 = [wSubconjuntos, wCaminos, wExiste];

const GIVEN = [`Los arreglos se pasan con los índices del tramo: ${c('lo')} y ${c('hi')} son la primera y la última posición que se consideran. Divide el problema en partes más pequeñas del mismo tipo y resuelve sin llamarte solo los casos más chicos.`];

export const dvWrite: Generator = {
  id: 'dv-write',
  topic: 'divide',
  title: 'Escribir divide y vencerás',
  description: 'Escribir una función recursiva, sin ciclos, verificada con casos de prueba: búsqueda binaria, el máximo y la suma por mitades (normal); potencia rápida, contar por mitades y la primera aparición con búsqueda binaria (intermedio); contar los subconjuntos con una suma dada, contar caminos en una cuadrícula y decidir si existe un subconjunto con una suma (difícil).',
  basic: basicFns('busquedaBinaria', 'maximo', 'sumaRango'),
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let tries = 0; tries < 200; tries++) {
      const pool = d === 1 ? W1 : d === 2 ? W2 : W3;
      const ex = writingExercise(base, r, r.pick(pool)(r), GIVEN);
      if (ex) return ex;
    }
    throw new Error(`${this.id}: no se pudo generar el ejercicio`);
  },
};

export const divideGenerators: readonly Generator[] = [dvTrace, dvBack, dvWrite];
// (exportado para pruebas)
export const _test = { traceBuilt, backBuilt, srcOf, outOf };
