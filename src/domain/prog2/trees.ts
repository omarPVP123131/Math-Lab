// Programación 2, Unidad 4 (0.64.0): árboles binarios. Un árbol es vacío (NULL) o un nodo con un dato y dos
// subárboles, el izquierdo y el derecho; las funciones sobre árboles son recursivas como las de listas, pero con
// dos llamadas (una por subárbol). Los árboles de los programas se arman insertando datos en un árbol de búsqueda
// (insertar), así que la forma depende del orden de las inserciones.
//
// bt-trace: salida de programas con recorridos y funciones recursivas sobre un árbol, con el diagrama del árbol y
// la tabla de llamadas: preorden, inorden y posorden (básico); contar, sumar, altura, hojas y cuántos son mayores
// que x (normal); imprimir con la profundidad, de mayor a menor, las hojas o cuántos hijos tiene cada nodo
// (intermedio); por niveles, el espejo y la suma de cada camino de la raíz a una hoja (difícil).
// bt-line: la línea que falta en una de esas funciones; las opciones incorrectas son los errores típicos (caso base
// que no corresponde, un solo subárbol, el subárbol equivocado, olvidar el 1 del nodo actual).
// bt-write: escribir la función, verificada con casos de prueba (árbol vacío, una hoja, árboles torcidos).
//
// Los programas se escriben en C y se leen al árbol de sintaxis común (fromC), que los escribe en los cinco
// lenguajes; en Rust el árbol prestado se recibe como &Option<Box<Nodo>> (let Some(nodo) = raiz else …), el que se
// regresa o se libera se recibe por valor y se rearma con take().
import type { CodeParam, Exercise, Generator, Step } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { run, type Param } from '../programming/lang';
import { c, outputExercise, type Base } from '../programming/shared';
import { callTable } from '../programming/routines/lib';
import { examplesFirst, writingExercise, basicFns, type Args, type Task } from '../programming/writing/lib';
import { bstOf, type BstNode } from '../programming/harness';
import { ARBOL, ARBOL_C, fromC, heapStep, snaps } from './lib';
import { lineChoice, lineExerciseOf } from './line';

// ── Programas ─────────────────────────────────────────────────────────────────────────────────────

const HEAD = `#include <stdio.h>\n#include <stdlib.h>\n${ARBOL_C}`;

// Funciones de la biblioteca (C). insertar va siempre (arma el árbol) y liberar al final (lo libera en posorden).
export const T = {
  insertar: `struct Nodo *insertar(struct Nodo *raiz, int x) {
  if (raiz == NULL) return crearNodo(x, NULL, NULL);
  if (x < raiz->dato) raiz->izq = insertar(raiz->izq, x);
  else raiz->der = insertar(raiz->der, x);
  return raiz;
}`,
  insertarSin: `struct Nodo *insertar(struct Nodo *raiz, int x) {
  if (raiz == NULL) return crearNodo(x, NULL, NULL);
  if (x < raiz->dato) raiz->izq = insertar(raiz->izq, x);
  else if (x > raiz->dato) raiz->der = insertar(raiz->der, x);
  return raiz;
}`,
  liberar: `void liberar(struct Nodo *raiz) {
  if (raiz == NULL) return;
  liberar(raiz->izq);
  liberar(raiz->der);
  free(raiz);
}`,
  preorden: `void preorden(struct Nodo *raiz) {
  if (raiz == NULL) return;
  printf("%d ", raiz->dato);
  preorden(raiz->izq);
  preorden(raiz->der);
}`,
  inorden: `void inorden(struct Nodo *raiz) {
  if (raiz == NULL) return;
  inorden(raiz->izq);
  printf("%d ", raiz->dato);
  inorden(raiz->der);
}`,
  posorden: `void posorden(struct Nodo *raiz) {
  if (raiz == NULL) return;
  posorden(raiz->izq);
  posorden(raiz->der);
  printf("%d ", raiz->dato);
}`,
  contar: `int contar(struct Nodo *raiz) {
  if (raiz == NULL) return 0;
  return 1 + contar(raiz->izq) + contar(raiz->der);
}`,
  suma: `int suma(struct Nodo *raiz) {
  if (raiz == NULL) return 0;
  return raiz->dato + suma(raiz->izq) + suma(raiz->der);
}`,
  altura: `int altura(struct Nodo *raiz) {
  if (raiz == NULL) return 0;
  int a = altura(raiz->izq);
  int b = altura(raiz->der);
  if (a > b) return a + 1;
  return b + 1;
}`,
  hojas: `int hojas(struct Nodo *raiz) {
  if (raiz == NULL) return 0;
  if (raiz->izq == NULL && raiz->der == NULL) return 1;
  return hojas(raiz->izq) + hojas(raiz->der);
}`,
  mayores: `int mayores(struct Nodo *raiz, int x) {
  if (raiz == NULL) return 0;
  if (raiz->dato > x) return 1 + mayores(raiz->izq, x) + mayores(raiz->der, x);
  return mayores(raiz->izq, x) + mayores(raiz->der, x);
}`,
  profundidad: `void profundidad(struct Nodo *raiz, int d) {
  if (raiz == NULL) return;
  profundidad(raiz->izq, d + 1);
  printf("%d:%d ", raiz->dato, d);
  profundidad(raiz->der, d + 1);
}`,
  alReves: `void alReves(struct Nodo *raiz) {
  if (raiz == NULL) return;
  alReves(raiz->der);
  printf("%d ", raiz->dato);
  alReves(raiz->izq);
}`,
  imprimirHojas: `void imprimirHojas(struct Nodo *raiz) {
  if (raiz == NULL) return;
  if (raiz->izq == NULL && raiz->der == NULL) printf("%d ", raiz->dato);
  imprimirHojas(raiz->izq);
  imprimirHojas(raiz->der);
}`,
  hijos: `void hijos(struct Nodo *raiz) {
  if (raiz == NULL) return;
  int n = 0;
  if (raiz->izq != NULL) n++;
  if (raiz->der != NULL) n++;
  printf("%d:%d ", raiz->dato, n);
  hijos(raiz->izq);
  hijos(raiz->der);
}`,
  nivel: `void nivel(struct Nodo *raiz, int k) {
  if (raiz == NULL) return;
  if (k == 1) printf("%d ", raiz->dato);
  nivel(raiz->izq, k - 1);
  nivel(raiz->der, k - 1);
}`,
  espejo: `void espejo(struct Nodo *raiz) {
  if (raiz == NULL) return;
  struct Nodo *t = raiz->izq;
  raiz->izq = raiz->der;
  raiz->der = t;
  espejo(raiz->izq);
  espejo(raiz->der);
}`,
  caminos: `void caminos(struct Nodo *raiz, int s) {
  if (raiz == NULL) return;
  s = s + raiz->dato;
  if (raiz->izq == NULL && raiz->der == NULL) printf("%d ", s);
  caminos(raiz->izq, s);
  caminos(raiz->der, s);
}`,
  buscar: `int buscar(struct Nodo *raiz, int x) {
  if (raiz == NULL) return 0;
  printf("%d ", raiz->dato);
  if (x == raiz->dato) return 1;
  if (x < raiz->dato) return buscar(raiz->izq, x);
  return buscar(raiz->der, x);
}`,
  minimo: `int minimo(struct Nodo *raiz) {
  if (raiz == NULL) return -1;
  if (raiz->izq == NULL) return raiz->dato;
  return minimo(raiz->izq);
}`,
  maximo: `int maximo(struct Nodo *raiz) {
  if (raiz == NULL) return -1;
  if (raiz->der == NULL) return raiz->dato;
  return maximo(raiz->der);
}`,
  eliminar: `struct Nodo *eliminar(struct Nodo *raiz, int x) {
  if (raiz == NULL) return NULL;
  if (x < raiz->dato) raiz->izq = eliminar(raiz->izq, x);
  else if (x > raiz->dato) raiz->der = eliminar(raiz->der, x);
  else {
    if (raiz->izq == NULL) {
      struct Nodo *d = raiz->der;
      free(raiz);
      return d;
    }
    if (raiz->der == NULL) {
      struct Nodo *i = raiz->izq;
      free(raiz);
      return i;
    }
    raiz->dato = minimo(raiz->der);
    raiz->der = eliminar(raiz->der, raiz->dato);
  }
  return raiz;
}`,
  rango: `void rango(struct Nodo *raiz, int a, int b) {
  if (raiz == NULL) return;
  if (a < raiz->dato) rango(raiz->izq, a, b);
  if (a <= raiz->dato && raiz->dato <= b) printf("%d ", raiz->dato);
  if (raiz->dato < b) rango(raiz->der, a, b);
}`,
};

/**
 * Programa: insertar (o `insert`), las funciones `fns` y liberar; main arma el árbol raiz insertando `ins` en
 * orden, ejecuta `body` y lo libera.
 */
export const treeSrc = (fns: string[], ins: number[], body: string[], insert = T.insertar) =>
  `${HEAD}${[insert, ...fns, T.liberar].join('\n')}\nvoid programa(void) {\n${['struct Nodo *raiz = NULL;', ...ins.map(x => `raiz = insertar(raiz, ${x});`), ...body, 'liberar(raiz);'].join('\n')}\n}`;

/** Salida de un programa sin saltos de línea al final, o null si se detiene. */
export function outOf(src: string): string | null {
  try { return run(fromC(src), { maxSteps: 20000, maxDepth: 100 }).out.replace(/\n+$/, ''); } catch { return null; }
}
const trap = (src: string, message: string) => { const o = outOf(src); return o === null ? [] : [{ expected: o, message }]; };

const heightOf = (t: BstNode | null): number => (t ? 1 + Math.max(heightOf(t.l), heightOf(t.r)) : 0);
/** `n` datos distintos entre 1 y `hi` cuyo árbol de búsqueda tiene altura entre minH y maxH. */
export function seq(r: Rng, n: number, minH: number, maxH: number, hi = 19): number[] {
  for (;;) {
    const xs = r.shuffle(Array.from({ length: hi }, (_, i) => i + 1)).slice(0, n);
    const h = heightOf(bstOf(xs));
    if (h >= minH && h <= maxH) return xs;
  }
}
/** Recorridos del árbol de búsqueda de `xs` (para las trampas y las explicaciones). */
const walk = (t: BstNode | null, o: 'pre' | 'in' | 'pos', out: number[] = []): number[] => {
  if (!t) return out;
  if (o === 'pre') out.push(t.v);
  walk(t.l, o, out);
  if (o === 'in') out.push(t.v);
  walk(t.r, o, out);
  if (o === 'pos') out.push(t.v);
  return out;
};
const line = (xs: number[]) => xs.map(x => `${x} `).join('').replace(/ $/, '');

/** Programa ya armado de un ejercicio de rastreo. */
export interface Built {
  src: string; ins: number[]; explain: string; hint: string;
  traps: { expected: string; message: string }[];
  /** función cuya tabla de llamadas se muestra (con la columna de lo que imprime si `out`) */
  fname?: string; out?: boolean;
  /** diagramas de la memoria después de la instrucción `at` de main (contando desde 0) */
  after?: { at: number; text: string }[];
  /** paso extra (p. ej. la tabla de inserciones) antes de la explicación */
  pre?: Step;
}

const IDEA = 'Un árbol es vacío (NULL) o un nodo con un dato y dos subárboles, el izquierdo y el derecho: la función resuelve el árbol vacío sin llamarse (caso base) y, para un nodo, se llama con cada subárbol y combina lo que devuelven con el dato del nodo.';

export function traceTree(base: Base, b: Built, intro = 'El árbol que arman las inserciones (cada dato baja desde la raíz: a la izquierda si es menor que el nodo, a la derecha si no):'): Exercise {
  const prog = fromC(b.src);
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: prog,
    hints: [b.hint, 'Dibuja el árbol: inserta los datos uno por uno, siempre desde la raíz.'],
    steps: res => {
      const hs = snaps(prog);
      const st: Step[] = [heapStep(intro, prog, hs[b.ins.length])];
      if (b.pre) st.push(b.pre);
      st.push({ text: b.explain });
      for (const a of b.after ?? []) st.push(heapStep(a.text, prog, hs[a.at]));
      const calls = b.fname ? res.calls.filter(x => x.f === b.fname) : [];
      if (calls.length) st.push({ text: `Llamadas a ${c(b.fname!)} (la sangría indica la profundidad; cada llamada recibe un subárbol, escrito como raíz(izquierdo, derecho), y ${c('-')} es el vacío):`, table: callTable(calls, { max: 16, out: b.out }) });
      return st;
    },
    traps: b.traps,
  });
}

// ── bt-trace ──────────────────────────────────────────────────────────────────────────────────────

const ORDER = {
  preorden: 'Preorden visita primero la raíz, después todo el subárbol izquierdo y al final el derecho (raíz, izquierdo, derecho): cada dato se imprime al llegar a su nodo, antes de bajar a sus hijos.',
  inorden: 'Inorden visita el subárbol izquierdo, después la raíz y al final el derecho (izquierdo, raíz, derecho): en un árbol de búsqueda, los datos salen de menor a mayor.',
  posorden: 'Posorden visita los dos subárboles antes que la raíz (izquierdo, derecho, raíz): un dato se imprime al regresar de sus hijos, así que la raíz sale al final.',
};

/** Básico: un recorrido (preorden, inorden o posorden). */
function orderBuilt(r: Rng): Built {
  const kind = r.pick(['preorden', 'inorden', 'posorden'] as const);
  const ins = seq(r, r.int(5, 6), 3, 4);
  const body = [`${kind}(raiz);`, 'printf("\\n");'];
  const t = bstOf(ins);
  const other = (['preorden', 'inorden', 'posorden'] as const).filter(k => k !== kind);
  const code = { preorden: 'pre', inorden: 'in', posorden: 'pos' } as const;
  return {
    src: treeSrc([T[kind]], ins, body), ins, fname: kind, out: true,
    explain: ORDER[kind],
    hint: `Fíjate dónde está el printf: antes de las dos llamadas, entre ellas o después.`,
    traps: [
      ...other.map(k => ({ expected: line(walk(t, code[k])), message: `Ese es el recorrido en ${k}: en ${c(kind)} el ${c('printf')} va ${kind === 'preorden' ? 'antes de las dos llamadas' : kind === 'inorden' ? 'entre las dos llamadas' : 'después de las dos llamadas'}.` })),
      { expected: line(ins), message: 'Ese es el orden en que se insertaron los datos: el recorrido sigue la forma del árbol, no el orden de las inserciones.' },
    ],
  };
}

/** Normal: una función que devuelve un valor (cuántos nodos, la suma, la altura, las hojas o los mayores que x). */
function valueBuilt(r: Rng): Built {
  const kind = r.pick(['contar', 'suma', 'altura', 'hojas', 'mayores'] as const);
  const ins = seq(r, r.int(5, 7), 3, 4);
  const x = kind === 'mayores' ? r.pick(ins.slice().sort((a, b) => a - b).slice(1, -1)) : 0;
  const callE = kind === 'mayores' ? `mayores(raiz, ${x})` : `${kind}(raiz)`;
  const body = [`printf("%d\\n", ${callE});`];
  const what: Record<typeof kind, string> = {
    contar: `el árbol vacío tiene 0 nodos, y uno con raíz tiene 1 (la raíz) más los nodos de sus dos subárboles: ${c('1 + contar(raiz->izq) + contar(raiz->der)')}`,
    suma: `el árbol vacío suma 0, y uno con raíz suma su dato más las sumas de los dos subárboles`,
    altura: `el árbol vacío tiene altura 0; uno con raíz tiene 1 más la altura del subárbol más alto: la altura es cuántos nodos hay en el camino más largo de la raíz a una hoja`,
    hojas: `una hoja es un nodo sin hijos (los dos enlaces en NULL) y cuenta 1; un nodo con algún hijo no cuenta, pero suma las hojas de sus dos subárboles`,
    mayores: `cada nodo cuenta 1 si su dato es mayor que ${c(String(x))} (estrictamente), más los mayores de sus dos subárboles; la función revisa todos los nodos`,
  };
  const traps = kind === 'contar' ? trap(treeSrc([T.contar.replace('return 1 + contar', 'return contar')], ins, body), 'Ese resultado sale si no se cuenta el nodo actual: cada nodo suma 1.')
    : kind === 'suma' ? trap(treeSrc([T.suma.replace(' + suma(raiz->der)', '')], ins, body), 'Esa es la suma de un solo lado: hay que sumar los dos subárboles.')
    : kind === 'altura' ? [{ expected: String(heightOf(bstOf(ins)) - 1), message: 'Eso cuenta las aristas (los enlaces) del camino más largo; esta función cuenta los nodos: el árbol vacío tiene altura 0 y una hoja, 1.' }]
    : kind === 'hojas' ? trap(treeSrc([T.hojas.replace('&&', '||')], ins, body), 'Ese resultado cuenta también los nodos con un solo hijo: una hoja no tiene ningún hijo (los dos enlaces en NULL).')
    : trap(treeSrc([T.mayores.replace('raiz->dato > x', 'raiz->dato >= x')], ins, body), `Ese resultado cuenta también el ${x}: se piden los mayores, no los mayores o iguales.`);
  return {
    src: treeSrc([T[kind]], ins, body), ins, fname: kind,
    explain: `${IDEA} Aquí: ${what[kind]}.`,
    hint: 'Empieza por las hojas: sus dos llamadas reciben NULL y devuelven el caso base.',
    traps,
  };
}

/** Intermedio: funciones que imprimen con más información (profundidad, al revés, solo las hojas, los hijos). */
function printBuilt(r: Rng): Built {
  const kind = r.pick(['profundidad', 'alReves', 'imprimirHojas', 'hijos'] as const);
  const ins = seq(r, r.int(5, 7), 3, 4);
  const body = [kind === 'profundidad' ? 'profundidad(raiz, 0);' : `${kind}(raiz);`, 'printf("\\n");'];
  const t = bstOf(ins);
  const why: Record<typeof kind, string> = {
    profundidad: `${c('profundidad')} es un inorden que también imprime la profundidad de cada nodo: la raíz se llama con 0 y cada hijo con ${c('d + 1')}. Los datos salen de menor a mayor, cada uno con su nivel`,
    alReves: `${c('alReves')} visita primero el subárbol derecho, después la raíz y al final el izquierdo: es un inorden al revés, así que en un árbol de búsqueda los datos salen de mayor a menor`,
    imprimirHojas: `${c('imprimirHojas')} recorre el árbol en preorden pero solo imprime los nodos sin hijos (las hojas), que salen de izquierda a derecha`,
    hijos: `${c('hijos')} recorre en preorden e imprime cada dato con cuántos hijos tiene (0 en una hoja, 1 o 2)`,
  };
  const traps = kind === 'profundidad' ? trap(treeSrc([T.profundidad.replace('  profundidad(raiz->izq, d + 1);\n  printf("%d:%d ", raiz->dato, d);', '  printf("%d:%d ", raiz->dato, d);\n  profundidad(raiz->izq, d + 1);')], ins, body), 'Ese es el orden de un preorden: aquí el printf está entre las dos llamadas (inorden).')
    : kind === 'alReves' ? [{ expected: line(walk(t, 'in')), message: 'Ese es el inorden normal (de menor a mayor): aquí se visita primero el subárbol derecho.' }]
    : kind === 'imprimirHojas' ? trap(treeSrc([T.imprimirHojas.replace('&&', '||')], ins, body), 'Esa salida incluye nodos con un solo hijo: una hoja no tiene ningún hijo.')
    : trap(treeSrc([T.hijos.replace('  printf("%d:%d ", raiz->dato, n);\n  hijos(raiz->izq);', '  hijos(raiz->izq);\n  printf("%d:%d ", raiz->dato, n);')], ins, body), 'Ese es el orden de un inorden: aquí el printf va antes de las dos llamadas (preorden).');
  return {
    src: treeSrc([T[kind]], ins, body), ins, fname: kind, out: true,
    explain: `Lo que se imprime antes de las llamadas sale al llegar al nodo (preorden); entre ellas, después de todo el subárbol izquierdo (inorden). Aquí, ${why[kind]}.`,
    hint: 'Sigue el orden de las llamadas: todo el subárbol izquierdo (o el derecho) termina antes de pasar al otro.',
    traps,
  };
}

/** Difícil: por niveles, el espejo y la suma de cada camino de la raíz a una hoja. */
function hardBuilt(r: Rng): Built {
  const kind = r.pick(['nivel', 'espejo', 'caminos'] as const);
  const ins = seq(r, r.int(5, 7), 3, 4);
  if (kind === 'nivel') {
    const body = ['int h = altura(raiz);', 'for (int k = 1; k <= h; k++) {', 'nivel(raiz, k);', 'printf("\\n");', '}'];
    return {
      src: treeSrc([T.altura, T.nivel], ins, body), ins,
      explain: `Recorrido por niveles: ${c('nivel(raiz, k)')} imprime solo los nodos que están a ${c('k')} niveles de la raíz (cada llamada baja un nivel con ${c('k - 1')} e imprime cuando ${c('k')} llega a 1), de izquierda a derecha. main la llama con k = 1, 2, … hasta la altura: un renglón por nivel.`,
      hint: 'El renglón k tiene los nodos de profundidad k − 1, de izquierda a derecha.',
      traps: trap(treeSrc([T.altura, T.nivel.replace('  nivel(raiz->izq, k - 1);\n  nivel(raiz->der, k - 1);', '  nivel(raiz->der, k - 1);\n  nivel(raiz->izq, k - 1);')], ins, body), 'Esa salida recorre cada nivel de derecha a izquierda: la función baja primero por el subárbol izquierdo.'),
    };
  }
  if (kind === 'espejo') {
    const body = ['espejo(raiz);', 'preorden(raiz);', 'printf("\\n");'];
    return {
      src: treeSrc([T.espejo, T.preorden], ins, body), ins, fname: 'preorden', out: true,
      explain: `${c('espejo')} intercambia los dos hijos de cada nodo (con un apuntador auxiliar ${c('t')}) y repite en cada subárbol: el árbol queda reflejado, con los mayores a la izquierda. Después, el preorden recorre el árbol ya reflejado: raíz, el nuevo izquierdo (el que era el derecho) y el nuevo derecho.`,
      hint: 'Dibuja el árbol reflejado y haz el preorden sobre ese dibujo.',
      traps: [{ expected: line(walk(bstOf(ins), 'pre')), message: 'Ese es el preorden del árbol original: espejo cambia los enlaces de todos los nodos antes de recorrerlo.' }],
      after: [{ at: ins.length + 1, text: 'El árbol después de espejo (mismos nodos, enlaces intercambiados):' }],
    };
  }
  const body = ['caminos(raiz, 0);', 'printf("\\n");'];
  return {
    src: treeSrc([T.caminos], ins, body), ins, fname: 'caminos', out: true,
    explain: `${c('caminos')} acumula en ${c('s')} la suma de los datos desde la raíz: cada llamada recibe la suma del camino hasta su padre y le agrega su dato. Al llegar a una hoja imprime la suma de ese camino completo; las hojas salen de izquierda a derecha. Como ${c('s')} es un parámetro (una copia), lo que suma un lado no afecta al otro.`,
    hint: 'Cada hoja tiene un solo camino desde la raíz: suma los datos de ese camino.',
    traps: trap(treeSrc([T.imprimirHojas], ins, ['imprimirHojas(raiz);', 'printf("\\n");']), 'Esos son los datos de las hojas: se imprime la suma de todo el camino desde la raíz.'),
  };
}

const btBuilt = (r: Rng, d: number) => (d === 0 ? orderBuilt(r) : d === 1 ? valueBuilt(r) : d === 2 ? printBuilt(r) : hardBuilt(r));

export const btTrace: Generator = {
  id: 'bt-trace',
  topic: 'trees',
  title: 'Rastrear recorridos de árboles',
  description: 'Salida de programas que arman un árbol binario con inserciones y lo recorren con funciones recursivas, con el diagrama del árbol y la tabla de llamadas: preorden, inorden y posorden (básico); contar los nodos, sumar, la altura, las hojas y cuántos son mayores que un valor (normal); imprimir con la profundidad, de mayor a menor, solo las hojas o cuántos hijos tiene cada nodo (intermedio); por niveles, el espejo y la suma de cada camino de la raíz a una hoja (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; ; i++) { try { return traceTree(base, btBuilt(r, d)); } catch (e) { if (i > 50) throw e; } }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let i = 0; ; i++) { try { return traceTree(base, btBuilt(r, 0)); } catch (e) { if (i > 50) throw e; } }
  },
};

// ── bt-line: completar la línea ───────────────────────────────────────────────────────────────────

/** Una función con el hueco (la línea `right`), los errores típicos, por qué va la correcta y qué hace main. */
interface LineCase { fname: string; fn: string; right: string; wrong: string[]; why: string; body: (r: Rng) => string[]; extra?: string[]; insert?: string }

const pr = (f: string) => [`${f}(raiz);`, 'printf("\\n");'];
const val = (call: string) => [`printf("%d\\n", ${call});`];

function lineEx(base: Base, r: Rng, lc: LineCase, intro: string, hints: string[]): Exercise | null {
  if (!lc.fn.includes(lc.right)) throw new Error(`línea: ${lc.fname} no contiene ${lc.right}`);
  const ins = seq(r, r.int(5, 7), 3, 4);
  const body = lc.body(r);
  const cands = [lc.right, ...r.shuffle(lc.wrong)];
  const progs = cands.map(l => fromC(treeSrc([...(lc.extra ?? []), lc.fn.replace(lc.right, l)], ins, body, lc.insert)));
  const e = lineChoice(r, progs);
  if (!e) return null;
  return lineExerciseOf(base, e, { fname: lc.fname, why: lc.why, intro, hints });
}

function btCases(d: number): LineCase[] {
  const basic: LineCase[] = [
    { fname: 'preorden', fn: T.preorden, right: 'if (raiz == NULL) return;', wrong: ['if (raiz->izq == NULL) return;', 'if (raiz != NULL) return;', 'if (raiz == NULL || raiz->der == NULL) return;'], why: `el caso base es el árbol vacío, ${c('raiz == NULL')}: preguntar por ${c('raiz->izq')} deja sin imprimir los nodos sin hijo izquierdo, y si se llama con NULL, leer ${c('raiz->izq')} detiene el programa`, body: () => pr('preorden') },
    { fname: 'inorden', fn: T.inorden, right: 'inorden(raiz->der);', wrong: ['inorden(raiz->izq);', 'inorden(raiz);', 'return;'], why: `después de imprimir la raíz falta todo el subárbol derecho, ${c('inorden(raiz->der)')}: llamarse con ${c('raiz')} nunca llega al caso base`, body: () => pr('inorden') },
    { fname: 'contar', fn: T.contar, right: 'return 1 + contar(raiz->izq) + contar(raiz->der);', wrong: ['return contar(raiz->izq) + contar(raiz->der);', 'return 1 + contar(raiz->izq);', 'return 2 + contar(raiz->izq) + contar(raiz->der);'], why: `un árbol tiene un nodo (la raíz) más los de sus dos subárboles`, body: () => val('contar(raiz)') },
    { fname: 'suma', fn: T.suma, right: 'return raiz->dato + suma(raiz->izq) + suma(raiz->der);', wrong: ['return suma(raiz->izq) + suma(raiz->der);', 'return raiz->dato + suma(raiz->izq);', 'return raiz->dato + suma(raiz->der);'], why: `la suma es el dato de la raíz más las sumas de los dos subárboles`, body: () => val('suma(raiz)') },
  ];
  const normal: LineCase[] = [
    { fname: 'posorden', fn: T.posorden, right: 'posorden(raiz->der);', wrong: ['posorden(raiz->izq);', 'posorden(raiz);', 'printf("%d ", raiz->dato);'], why: `en posorden se recorren los dos subárboles antes de imprimir el dato: falta el derecho, ${c('posorden(raiz->der)')}`, body: () => pr('posorden') },
    { fname: 'altura', fn: T.altura, right: 'if (a > b) return a + 1;', wrong: ['if (a > b) return a;', 'if (a > b) return a + 2;', 'if (a > b) return 1;'], why: `la altura es 1 (el nodo) más la del subárbol más alto: si ${c('a > b')}, ${c('a + 1')}`, body: () => val('altura(raiz)') },
    { fname: 'hojas', fn: T.hojas, right: 'return hojas(raiz->izq) + hojas(raiz->der);', wrong: ['return hojas(raiz->izq);', 'return hojas(raiz->der);', 'return 1 + hojas(raiz->izq) + hojas(raiz->der);'], why: `un nodo con hijos no es hoja: no cuenta, pero hay que sumar las hojas de sus dos subárboles`, body: () => val('hojas(raiz)') },
    { fname: 'mayores', fn: T.mayores, right: 'if (raiz->dato > x) return 1 + mayores(raiz->izq, x) + mayores(raiz->der, x);', wrong: ['if (raiz->dato > x) return mayores(raiz->izq, x) + mayores(raiz->der, x);', 'if (raiz->dato > x) return 1;', 'if (raiz->dato > x) return 1 + mayores(raiz->der, x);'], why: `si el dato es mayor que ${c('x')}, cuenta 1 más los mayores de los dos subárboles (la función no aprovecha el orden: revisa todo el árbol)`, body: r => val(`mayores(raiz, ${r.int(6, 12)})`) },
  ];
  const mid: LineCase[] = [
    { fname: 'profundidad', fn: T.profundidad, right: 'profundidad(raiz->izq, d + 1);', wrong: ['profundidad(raiz->izq, d);', 'profundidad(raiz->der, d + 1);', 'profundidad(raiz->izq, d - 1);'], why: `el hijo izquierdo está un nivel más abajo: se llama con ${c('d + 1')}, igual que el derecho`, body: () => ['profundidad(raiz, 0);', 'printf("\\n");'] },
    { fname: 'alReves', fn: T.alReves, right: 'alReves(raiz->der);', wrong: ['alReves(raiz->izq);', 'alReves(raiz);', 'return;'], why: `para que salgan de mayor a menor, primero se recorre el subárbol derecho (los mayores), después la raíz y al final el izquierdo`, body: () => pr('alReves') },
    { fname: 'imprimirHojas', fn: T.imprimirHojas, right: 'if (raiz->izq == NULL && raiz->der == NULL) printf("%d ", raiz->dato);', wrong: ['if (raiz->izq == NULL || raiz->der == NULL) printf("%d ", raiz->dato);', 'if (raiz->izq == NULL && raiz->der != NULL) printf("%d ", raiz->dato);', 'if (raiz->izq != NULL && raiz->der != NULL) printf("%d ", raiz->dato);'], why: `solo se imprimen los nodos sin hijos: los dos enlaces en NULL`, body: () => pr('imprimirHojas') },
    { fname: 'altura', fn: T.altura, right: 'if (raiz == NULL) return 0;', wrong: ['if (raiz == NULL) return 1;', 'if (raiz == NULL) return -1;', 'if (raiz == NULL) return 2;'], why: `el árbol vacío tiene altura 0, así una hoja tiene altura 1 (cuenta los nodos del camino más largo)`, body: () => val('altura(raiz)') },
  ];
  const hard: LineCase[] = [
    { fname: 'nivel', fn: T.nivel, right: 'nivel(raiz->izq, k - 1);', wrong: ['nivel(raiz->izq, k);', 'nivel(raiz->izq, k + 1);', 'nivel(raiz->der, k - 1);'], why: `al bajar a un hijo falta un nivel menos para llegar: ${c('k - 1')}`, extra: [T.altura], body: () => ['int h = altura(raiz);', 'for (int k = 1; k <= h; k++) {', 'nivel(raiz, k);', 'printf("\\n");', '}'] },
    { fname: 'caminos', fn: T.caminos, right: 's = s + raiz->dato;', wrong: ['s = raiz->dato;', 's = s + 1;', 's = s - raiz->dato;'], why: `cada nodo agrega su dato a la suma del camino que trae desde la raíz`, body: () => ['caminos(raiz, 0);', 'printf("\\n");'] },
    { fname: 'espejo', fn: T.espejo, right: 'espejo(raiz->izq);', wrong: ['espejo(raiz->der);', 't = raiz->izq;', 'inorden(raiz->izq);'], why: `después de intercambiar los hijos hay que reflejar los dos subárboles: falta ${c('espejo(raiz->izq)')}; llamar dos veces con el derecho lo dejaría como estaba (el inorden del espejo sale de mayor a menor)`, extra: [T.inorden], body: () => ['espejo(raiz);', 'inorden(raiz);', 'printf("\\n");'] },
    { fname: 'hijos', fn: T.hijos, right: 'if (raiz->der != NULL) n++;', wrong: ['if (raiz->izq != NULL) n++;', 'if (raiz->der == NULL) n++;', 'if (raiz != NULL) n++;'], why: `${c('n')} cuenta los hijos: uno por cada enlace que no es NULL`, body: () => pr('hijos') },
  ];
  return d === 0 ? basic : d === 1 ? normal : d === 2 ? mid : hard;
}

const BT_INTRO = 'Cada llamada debe resolver el árbol vacío sin llamarse y, para un nodo, llamarse con sus dos subárboles (raiz->izq y raiz->der).';
const BT_HINTS = ['Dibuja el árbol y prueba cada opción con un nodo que tenga un solo hijo.', '¿Qué hace la función con NULL? ¿Visita los dos subárboles?'];

function btLineAt(base: Base, r: Rng, d: number): Exercise {
  for (let i = 0; ; i++) { const ex = lineEx(base, r, r.pick(btCases(d)), BT_INTRO, BT_HINTS); if (ex) return ex; if (i > 200) throw new Error('bt-line sin opciones'); }
}

export const btLine: Generator = {
  id: 'bt-line',
  topic: 'trees',
  title: 'Completar la función del árbol',
  description: 'Elegir la línea que falta en una función recursiva sobre un árbol binario para que el programa imprima una salida dada, con las opciones en el lenguaje de la pestaña: el caso base de un recorrido, la llamada que falta en inorden o el paso de contar y sumar (básico); posorden, la altura, las hojas y los mayores que un valor (normal); la profundidad, de mayor a menor, imprimir las hojas y el caso base de la altura (intermedio); por niveles, la suma de los caminos, el espejo y contar los hijos (difícil).',
  generate(r, d, seed) { return btLineAt(meta(this, seed, d), r, d); },
  generateBasic(r, seed) { return btLineAt(meta(this, seed, 1), r, 0); },
};

// ── bt-write: escribir funciones con árboles ──────────────────────────────────────────────────────

export const TDEF = `#include <stdlib.h>\nstruct Nodo {\n  int dato;\n  struct Nodo *izq;\n  struct Nodo *der;\n};\n\n`;
export const TMAKE = `struct Nodo *crearNodo(int dato, struct Nodo *izq, struct Nodo *der) {\n  struct Nodo *n = malloc(sizeof(struct Nodo));\n  n->dato = dato;\n  n->izq = izq;\n  n->der = der;\n  return n;\n}\n\n`;
export const TNODOS = [{ name: ARBOL.name, fields: ARBOL.fields, links: ARBOL.links! }];
export const TP = (name: string): Param & CodeParam => ({ t: 'P', name, st: 'Nodo' });
export const TI = (name: string): Param & CodeParam => ({ t: 'int', name });
type TaskFn = (r: Rng) => Task;

/** Casos de prueba de árboles (cada árbol es el orden de inserción): los normales y los extremos de siempre. */
export function treeTests(r: Rng, normal: Args[], edge: Args[]): Args[] { return examplesFirst(r, normal, edge); }
const S = (r: Rng, n: number, minH = 3, maxH = 4) => seq(r, n, minH, maxH);
/** Árbol torcido: los datos en orden (todos a la derecha) o al revés (todos a la izquierda). */
const chain = (r: Rng, n: number) => { const xs = seq(r, n, 1, 9).sort((a, b) => a - b); return r.bool() ? xs : xs.reverse(); };

const wContar: TaskFn = r => ({
  fn: 'contar', ret: 'int', params: [TP('raiz')], mode: 'ret', structs: TNODOS,
  what: `regresa cuántos nodos tiene el árbol ${c('raiz')} (0 si está vacío).`,
  sol: `${TDEF}int contar(struct Nodo *raiz) {\n  if (raiz == NULL) return 0;\n  return 1 + contar(raiz->izq) + contar(raiz->der);\n}`,
  tests: () => treeTests(r, [[S(r, 5)], [S(r, 7)], [S(r, 6)]], [[[]], [[r.int(1, 9)]], [chain(r, 4)]]),
  idea: `El árbol vacío tiene 0 nodos; uno con raíz tiene 1 más los nodos de sus dos subárboles: ${c('1 + contar(raiz->izq) + contar(raiz->der)')}.`,
  hints: ['Caso base: raiz == NULL.', 'Cuenta la raíz y llama con los dos subárboles.'],
});
const wSuma: TaskFn = r => ({
  fn: 'suma', ret: 'int', params: [TP('raiz')], mode: 'ret', structs: TNODOS,
  what: `regresa la suma de los datos del árbol ${c('raiz')} (0 si está vacío).`,
  sol: `${TDEF}int suma(struct Nodo *raiz) {\n  if (raiz == NULL) return 0;\n  return raiz->dato + suma(raiz->izq) + suma(raiz->der);\n}`,
  tests: () => treeTests(r, [[S(r, 5)], [S(r, 6)], [S(r, 7)]], [[[]], [[r.int(1, 9)]], [chain(r, 3)]]),
  idea: `La suma del árbol vacío es 0; la de uno con raíz es su dato más las sumas de los dos subárboles.`,
  hints: ['Caso base: el árbol vacío suma 0.', 'raiz->dato + suma(izquierdo) + suma(derecho).'],
});
const wHojas: TaskFn = r => ({
  fn: 'hojas', ret: 'int', params: [TP('raiz')], mode: 'ret', structs: TNODOS,
  what: `regresa cuántas hojas (nodos sin hijos) tiene el árbol ${c('raiz')}.`,
  sol: `${TDEF}int hojas(struct Nodo *raiz) {\n  if (raiz == NULL) return 0;\n  if (raiz->izq == NULL && raiz->der == NULL) return 1;\n  return hojas(raiz->izq) + hojas(raiz->der);\n}`,
  tests: () => treeTests(r, [[S(r, 6)], [S(r, 5)], [S(r, 7)]], [[[]], [[r.int(1, 9)]], [chain(r, 4)]]),
  idea: `El árbol vacío no tiene hojas; un nodo con los dos enlaces en NULL es una hoja (cuenta 1); cualquier otro nodo suma las hojas de sus subárboles.`,
  hints: ['Una hoja: raiz->izq == NULL && raiz->der == NULL.', 'Un árbol torcido tiene una sola hoja.'],
});
const wMayores: TaskFn = r => {
  const x = r.int(7, 12);
  return {
    fn: 'mayores', ret: 'int', params: [TP('raiz'), TI('x')], mode: 'ret', structs: TNODOS,
    what: `regresa cuántos datos del árbol ${c('raiz')} son mayores que ${c('x')}.`,
    sol: `${TDEF}int mayores(struct Nodo *raiz, int x) {\n  if (raiz == NULL) return 0;\n  int n = mayores(raiz->izq, x) + mayores(raiz->der, x);\n  if (raiz->dato > x) n++;\n  return n;\n}`,
    tests: () => treeTests(r, [[S(r, 6), x], [S(r, 7), x - 2], [S(r, 5), x + 2]], [[[], x], [[x], x], [[x + 1], x], [chain(r, 4), 0]]),
    idea: `Se cuentan los mayores de los dos subárboles y se suma 1 si el dato de la raíz es mayor que ${c('x')} (estrictamente).`,
    hints: ['Mayor estricto: > y no >=.', 'Revisa los dos subárboles.'],
  };
};
const wAltura: TaskFn = r => ({
  fn: 'altura', ret: 'int', params: [TP('raiz')], mode: 'ret', structs: TNODOS,
  what: `regresa la altura del árbol ${c('raiz')}: cuántos nodos hay en el camino más largo de la raíz a una hoja (0 si está vacío, 1 si es una sola hoja).`,
  sol: `${TDEF}int altura(struct Nodo *raiz) {\n  if (raiz == NULL) return 0;\n  int a = altura(raiz->izq);\n  int b = altura(raiz->der);\n  if (a > b) return a + 1;\n  return b + 1;\n}`,
  tests: () => treeTests(r, [[S(r, 6)], [S(r, 7, 4, 5)], [S(r, 5)]], [[[]], [[r.int(1, 9)]], [chain(r, 4)], [chain(r, 5)]]),
  idea: `El árbol vacío tiene altura 0; uno con raíz tiene 1 más la altura del más alto de sus dos subárboles.`,
  hints: ['Calcula la altura de cada subárbol y quédate con la mayor.', 'Un árbol torcido de n nodos tiene altura n.'],
});
const wSumaHojas: TaskFn = r => ({
  fn: 'sumaHojas', ret: 'int', params: [TP('raiz')], mode: 'ret', structs: TNODOS,
  what: `regresa la suma de los datos de las hojas (nodos sin hijos) del árbol ${c('raiz')}.`,
  sol: `${TDEF}int sumaHojas(struct Nodo *raiz) {\n  if (raiz == NULL) return 0;\n  if (raiz->izq == NULL && raiz->der == NULL) return raiz->dato;\n  return sumaHojas(raiz->izq) + sumaHojas(raiz->der);\n}`,
  tests: () => treeTests(r, [[S(r, 6)], [S(r, 7)], [S(r, 5)]], [[[]], [[r.int(1, 9)]], [chain(r, 4)]]),
  idea: `Como contar las hojas, pero una hoja aporta su dato en lugar de 1.`,
  hints: ['Una hoja regresa raiz->dato.', 'Los nodos internos solo suman lo de sus subárboles.'],
});
const wNivel: TaskFn = r => {
  const k = r.int(2, 3);
  return {
    fn: 'contarNivel', ret: 'int', params: [TP('raiz'), TI('k')], mode: 'ret', structs: TNODOS,
    what: `regresa cuántos nodos hay en el nivel ${c('k')} del árbol ${c('raiz')} (la raíz está en el nivel 1, sus hijos en el 2…).`,
    sol: `${TDEF}int contarNivel(struct Nodo *raiz, int k) {\n  if (raiz == NULL) return 0;\n  if (k == 1) return 1;\n  return contarNivel(raiz->izq, k - 1) + contarNivel(raiz->der, k - 1);\n}`,
    tests: () => treeTests(r, [[S(r, 7), k], [S(r, 6), k + 1], [S(r, 6), 1]], [[[], 1], [[5], 2], [chain(r, 4), 3], [S(r, 5), 6]]),
    idea: `El nivel ${c('k')} del árbol es el nivel ${c('k - 1')} de cada subárbol: al bajar se llama con ${c('k - 1')} y, cuando ${c('k')} vale 1, el nodo actual está en el nivel pedido.`,
    hints: ['Si k == 1, el nodo cuenta 1.', 'Baja a los dos hijos con k - 1.'],
  };
};
const wUnHijo: TaskFn = r => ({
  fn: 'unHijo', ret: 'int', params: [TP('raiz')], mode: 'ret', structs: TNODOS,
  what: `regresa cuántos nodos del árbol ${c('raiz')} tienen exactamente un hijo.`,
  sol: `${TDEF}int unHijo(struct Nodo *raiz) {\n  if (raiz == NULL) return 0;\n  int n = unHijo(raiz->izq) + unHijo(raiz->der);\n  if (raiz->izq == NULL && raiz->der != NULL) n++;\n  if (raiz->izq != NULL && raiz->der == NULL) n++;\n  return n;\n}`,
  tests: () => treeTests(r, [[S(r, 6)], [S(r, 7)], [S(r, 5)]], [[[]], [[r.int(1, 9)]], [chain(r, 4)], [[5, 3, 8]]]),
  idea: `Un nodo tiene exactamente un hijo si uno de sus enlaces es NULL y el otro no; se cuenta en cada nodo y se suman los de los dos subárboles.`,
  hints: ['Un hijo: (izq NULL y der no) o (izq no y der NULL).', 'Un árbol torcido de n nodos tiene n − 1.'],
});
const wIguales: TaskFn = r => {
  const a = S(r, 5);
  const same = r.shuffle(a.slice());
  return {
    fn: 'iguales', ret: 'int', params: [TP('a'), TP('b')], mode: 'ret', structs: TNODOS,
    what: `regresa 1 si los árboles ${c('a')} y ${c('b')} son iguales (la misma forma y los mismos datos en cada lugar) y 0 si no.`,
    sol: `${TDEF}int iguales(struct Nodo *a, struct Nodo *b) {\n  if (a == NULL && b == NULL) return 1;\n  if (a == NULL || b == NULL) return 0;\n  if (a->dato != b->dato) return 0;\n  if (iguales(a->izq, b->izq) == 0) return 0;\n  return iguales(a->der, b->der);\n}`,
    tests: () => treeTests(r, [[a, a.slice()], [a, same], [S(r, 6), S(r, 6)]], [[[], []], [[], [4]], [[4], [4]], [[4], [5]], [[5, 3], [5, 8]], [a, a.slice(0, -1)]]),
    idea: `Dos árboles vacíos son iguales; si solo uno es vacío, no. Si los dos tienen raíz, deben tener el mismo dato y ser iguales sus subárboles izquierdos y sus subárboles derechos.`,
    hints: ['Primero los casos con NULL.', 'Los mismos datos insertados en otro orden pueden dar otra forma.', 'La función regresa un entero: para combinar las dos llamadas, compara cada resultado con 0 (en Java, && solo acepta booleanos).'],
  };
};
const wEspejo: TaskFn = r => ({
  fn: 'espejo', ret: 'void', params: [TP('raiz')], mode: 'arr', arg: 0, structs: TNODOS,
  what: `refleja el árbol ${c('raiz')}: intercambia los hijos izquierdo y derecho de todos los nodos.`,
  sol: `${TDEF}void espejo(struct Nodo *raiz) {\n  if (raiz == NULL) return;\n  struct Nodo *t = raiz->izq;\n  raiz->izq = raiz->der;\n  raiz->der = t;\n  espejo(raiz->izq);\n  espejo(raiz->der);\n}`,
  tests: () => treeTests(r, [[S(r, 5)], [S(r, 6)], [S(r, 7)]], [[[]], [[r.int(1, 9)]], [chain(r, 3)]]),
  idea: `En cada nodo se intercambian los dos enlaces con un apuntador auxiliar y después se refleja cada subárbol. No se crean nodos: cambian los enlaces.`,
  hints: ['Guarda raiz->izq en un auxiliar antes de sobrescribirlo.', 'Después llama con los dos hijos.'],
});
const wCaminoMax: TaskFn = r => ({
  fn: 'caminoMax', ret: 'int', params: [TP('raiz')], mode: 'ret', structs: TNODOS,
  what: `regresa la mayor suma de los datos de un camino de la raíz a una hoja del árbol ${c('raiz')} (0 si está vacío).`,
  sol: `${TDEF}int caminoMax(struct Nodo *raiz) {\n  if (raiz == NULL) return 0;\n  int a = caminoMax(raiz->izq);\n  int b = caminoMax(raiz->der);\n  if (a > b) return raiz->dato + a;\n  return raiz->dato + b;\n}`,
  tests: () => treeTests(r, [[S(r, 6)], [S(r, 7)], [S(r, 5)]], [[[]], [[r.int(1, 9)]], [chain(r, 4)], [[10, 2, 15, 1, 3]]]),
  idea: `Como la altura, pero cada nodo suma su dato en lugar de 1: el mejor camino desde la raíz es su dato más el mejor camino de uno de sus subárboles (el de mayor suma).`,
  hints: ['Compara los dos subárboles y quédate con la mayor suma.', 'Con datos positivos, un subárbol vacío vale 0.'],
});
const wQuitarHojas: TaskFn = r => ({
  fn: 'quitarHojas', ret: 'P', params: [TP('raiz')], mode: 'ret', structs: TNODOS,
  what: `quita (y libera) todas las hojas del árbol ${c('raiz')} y regresa la raíz del árbol que queda (${c('NULL')} si el árbol era una sola hoja o estaba vacío).`,
  sol: `${TDEF}struct Nodo *quitarHojas(struct Nodo *raiz) {\n  if (raiz == NULL) return NULL;\n  if (raiz->izq == NULL && raiz->der == NULL) {\n    free(raiz);\n    return NULL;\n  }\n  raiz->izq = quitarHojas(raiz->izq);\n  raiz->der = quitarHojas(raiz->der);\n  return raiz;\n}`,
  alloc: false,
  tests: () => treeTests(r, [[S(r, 6)], [S(r, 7)], [S(r, 5)]], [[[]], [[r.int(1, 9)]], [chain(r, 4)], [[5, 3, 8]]]),
  idea: `Una hoja se libera y su padre recibe NULL; un nodo interno se queda y engancha lo que regresan las llamadas con sus subárboles (${c('raiz->izq = quitarHojas(raiz->izq)')}). Solo se quitan las hojas del árbol original: un nodo que queda sin hijos no se quita.`,
  hints: ['Engancha lo que regresan las llamadas en raiz->izq y raiz->der.', 'Libera la hoja antes de regresar NULL.'],
});

const BT1 = [wContar, wSuma, wHojas, wMayores];
const BT2 = [wAltura, wSumaHojas, wNivel, wUnHijo];
const BT3 = [wIguales, wEspejo, wCaminoMax, wQuitarHojas];

export const TREE_GIVEN = [
  `La estructura ${c('Nodo')} (un ${c('dato')} entero y los enlaces ${c('izq')} y ${c('der')} a los subárboles izquierdo y derecho) ya está definida en el código inicial; en Java y Python es una clase con su constructor. El árbol es un apuntador a su raíz (${c('raiz')}), y el árbol vacío es ${c('NULL')} (${c('nullptr')} en C++, ${c('null')} en Java, ${c('None')} en Python).`,
  `En los ejemplos, un árbol se escribe con su raíz y, entre paréntesis, sus subárboles izquierdo y derecho: ${c('5(3, 8(7, -))')} es la raíz 5 con la hoja 3 a la izquierda y, a la derecha, el 8, que solo tiene el hijo izquierdo 7; ${c('-')} es un subárbol vacío. Los árboles de las pruebas son de búsqueda (los menores a la izquierda).`,
];

export const btWrite: Generator = {
  id: 'bt-write',
  topic: 'trees',
  title: 'Escribir funciones con árboles',
  description: 'Escribir una función recursiva sobre un árbol binario, verificada con casos de prueba (árbol vacío, una sola hoja, árboles torcidos): contar los nodos, sumar, contar las hojas y los mayores que un valor (normal); la altura, la suma de las hojas, cuántos nodos hay en un nivel y cuántos tienen un solo hijo (intermedio); si dos árboles son iguales, el espejo, el camino de mayor suma y quitar las hojas, que regresa el árbol nuevo (difícil). En C y C++ se califica también que libere lo que quita.',
  basic: basicFns('contar', 'suma'),
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; i < 200; i++) {
      const t = r.pick(d === 1 ? BT1 : d === 2 ? BT2 : BT3)(r);
      const ex = writingExercise(base, r, t, TREE_GIVEN);
      if (ex) return ex;
    }
    throw new Error('bt-write: ninguna tarea dio un ejercicio');
  },
};

export const treesGenerators: readonly Generator[] = [btTrace, btLine, btWrite];
