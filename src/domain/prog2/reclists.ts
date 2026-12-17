// Programación 2, Unidad 3 (0.62.0): recursión sobre listas enlazadas. Una lista es vacía (NULL) o un nodo
// seguido de otra lista, así que una función recursiva resuelve el caso vacío (caso base) y, para el primer
// nodo, combina su dato con lo que devuelve la llamada con el resto (cab->sig).
//
// rl-trace: salida de programas con funciones recursivas sobre listas, con la tabla de llamadas: valores (suma,
// longitud, apariciones; básico), impresiones antes o después de la llamada (normal), funciones que modifican o
// regresan la lista (eliminar todas las apariciones, insertar en orden, quitar el último; intermedio) e invertir,
// mezclar dos listas ordenadas, duplicar los nodos o imprimir y devolver a la vez (difícil).
// rl-line: elegir la línea que falta en una de esas funciones; las opciones incorrectas son los errores típicos
// (caso base que no corresponde, llamar con cab en lugar de cab->sig, no enganchar lo que regresa la llamada).
// rl-write: escribir la función recursiva, sin ciclos, verificada con casos de prueba.
//
// Los programas se escriben en C y se leen al árbol de sintaxis común (fromC), que los escribe en los cinco
// lenguajes; en Rust, una lista prestada se recorre con let Some(nodo) = cab else { … } y una que se regresa se
// modifica con take().
import type { CodeParam, Exercise, Generator, Step } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { run, type Param, type Program } from '../programming/lang';
import { c, outputExercise, type Base } from '../programming/shared';
import { callTable } from '../programming/routines/lib';
import { examplesFirst, randArr, writingExercise, basicFns, type Task } from '../programming/writing/lib';
import { buildC, freeC, fromC, heapStep, listText, NODO, NODO_C, snaps } from './lib';
import { lineChoice, lineExerciseOf } from './line';

// ── Programas ─────────────────────────────────────────────────────────────────────────────────────

const HEAD = `#include <stdio.h>\n#include <stdlib.h>\n${NODO_C}`;
/** Programa: las funciones (texto en C) y las instrucciones de main; al final se libera la lista cab. */
export const srcOf = (fns: string[], body: string[], lists = ['cab']) => `${HEAD}${fns.join('\n')}\nvoid programa(void) {\n${[...body, ...lists.map(freeC)].join('\n')}\n}`;
/** Recorre e imprime la lista (con ciclo, en main). */
const printLoop = (cab = 'cab') => `for (struct Nodo *p = ${cab}; p != NULL; p = p->sig) printf("%d ", p->dato);\nprintf("\\n");`;
/** Salida de un programa sin saltos de línea al final, o null si se detiene. */
export function outOf(src: string): string | null {
  try { return run(fromC(src), { maxSteps: 20000, maxDepth: 100 }).out.replace(/\n+$/, ''); } catch { return null; }
}
const L = (r: Rng, n: number, lo = 1, hi = 9) => randArr(r, n, lo, hi);
/** Lista de n datos en la que x aparece `times` veces (y algo más). */
function withX(r: Rng, n: number, times: number): { xs: number[]; x: number } {
  for (;;) {
    const x = r.int(1, 9);
    const xs = L(r, n).map(v => (v === x ? (v % 9) + 1 : v));
    const at = r.shuffle([...Array(n).keys()]).slice(0, times);
    for (const i of at) xs[i] = x;
    if (xs.some(v => v !== x)) return { xs, x };
  }
}

// Funciones de la biblioteca (C).
export const F = {
  suma: 'int suma(struct Nodo *cab) {\n  if (cab == NULL) return 0;\n  return cab->dato + suma(cab->sig);\n}',
  longitud: 'int longitud(struct Nodo *cab) {\n  if (cab == NULL) return 0;\n  return 1 + longitud(cab->sig);\n}',
  contar: 'int contar(struct Nodo *cab, int x) {\n  if (cab == NULL) return 0;\n  if (cab->dato == x) return 1 + contar(cab->sig, x);\n  return contar(cab->sig, x);\n}',
  mayores: 'int mayores(struct Nodo *cab, int x) {\n  if (cab == NULL) return 0;\n  if (cab->dato > x) return 1 + mayores(cab->sig, x);\n  return mayores(cab->sig, x);\n}',
  sumaPares: 'int sumaPares(struct Nodo *cab) {\n  if (cab == NULL) return 0;\n  if (cab->dato % 2 == 0) return cab->dato + sumaPares(cab->sig);\n  return sumaPares(cab->sig);\n}',
  imprimir: 'void imprimir(struct Nodo *cab) {\n  if (cab == NULL) return;\n  printf("%d ", cab->dato);\n  imprimir(cab->sig);\n}',
  alReves: 'void alReves(struct Nodo *cab) {\n  if (cab == NULL) return;\n  alReves(cab->sig);\n  printf("%d ", cab->dato);\n}',
  idaVuelta: 'void idaVuelta(struct Nodo *cab) {\n  if (cab == NULL) return;\n  printf("%d ", cab->dato);\n  idaVuelta(cab->sig);\n  printf("%d ", cab->dato);\n}',
  paresAlReves: 'void paresAlReves(struct Nodo *cab) {\n  if (cab == NULL) return;\n  paresAlReves(cab->sig);\n  if (cab->dato % 2 == 0) printf("%d ", cab->dato);\n}',
  posiciones: 'int posiciones(struct Nodo *cab) {\n  if (cab == NULL) return 0;\n  int k = posiciones(cab->sig) + 1;\n  printf("%d:%d ", k, cab->dato);\n  return k;\n}',
  sumarDesde: 'void sumarDesde(struct Nodo *cab, int k) {\n  if (cab == NULL) return;\n  cab->dato = cab->dato + k;\n  sumarDesde(cab->sig, k + 1);\n}',
  eliminar: 'struct Nodo *eliminar(struct Nodo *cab, int x) {\n  if (cab == NULL) return NULL;\n  if (cab->dato == x) {\n    struct Nodo *resto = cab->sig;\n    free(cab);\n    return eliminar(resto, x);\n  }\n  cab->sig = eliminar(cab->sig, x);\n  return cab;\n}',
  insertarOrden: 'struct Nodo *insertarOrden(struct Nodo *cab, int x) {\n  if (cab == NULL) return crearNodo(x, NULL);\n  if (x <= cab->dato) return crearNodo(x, cab);\n  cab->sig = insertarOrden(cab->sig, x);\n  return cab;\n}',
  quitarUltimo: 'struct Nodo *quitarUltimo(struct Nodo *cab) {\n  if (cab == NULL) return NULL;\n  if (cab->sig == NULL) {\n    free(cab);\n    return NULL;\n  }\n  cab->sig = quitarUltimo(cab->sig);\n  return cab;\n}',
  invertir: 'struct Nodo *invertir(struct Nodo *cab) {\n  if (cab == NULL) return NULL;\n  if (cab->sig == NULL) return cab;\n  struct Nodo *resto = invertir(cab->sig);\n  cab->sig->sig = cab;\n  cab->sig = NULL;\n  return resto;\n}',
  mezclar: 'struct Nodo *mezclar(struct Nodo *a, struct Nodo *b) {\n  if (a == NULL) return b;\n  if (b == NULL) return a;\n  if (a->dato <= b->dato) {\n    a->sig = mezclar(a->sig, b);\n    return a;\n  }\n  b->sig = mezclar(a, b->sig);\n  return b;\n}',
  duplicar: 'void duplicar(struct Nodo *cab) {\n  if (cab == NULL) return;\n  cab->sig = crearNodo(cab->dato, cab->sig);\n  duplicar(cab->sig->sig);\n}',
  sumasFinal: 'int sumasFinal(struct Nodo *cab) {\n  if (cab == NULL) return 0;\n  int s = cab->dato + sumasFinal(cab->sig);\n  printf("%d ", s);\n  return s;\n}',
};
const IDEA = 'Una lista es vacía (NULL) o un nodo seguido de otra lista (cab->sig): la función resuelve la lista vacía sin llamarse (caso base) y, para una lista con nodos, usa el primer dato y lo que devuelve la llamada con el resto.';

// ── rl-trace ──────────────────────────────────────────────────────────────────────────────────────

interface Built { src: string; explain: string; hint: string; traps: { expected: string; message: string }[]; heap?: string; out?: boolean; fname: string }
const trap = (src: string, message: string) => { const o = outOf(src); return o === null ? [] : [{ expected: o, message }]; };

/** Básico: una función que devuelve un valor (la suma, la longitud o cuántos cumplen algo). */
function valueBuilt(r: Rng): Built {
  const kind = r.pick(['suma', 'longitud', 'contar', 'mayores', 'sumaPares'] as const);
  const n = r.int(3, 5);
  let xs = L(r, n), x = 0;
  if (kind === 'contar') ({ xs, x } = withX(r, n, r.int(1, 2)));
  if (kind === 'mayores') x = r.int(3, 6);
  const arg = kind === 'contar' || kind === 'mayores' ? `cab, ${x}` : 'cab';
  const src = srcOf([F[kind]], [buildC(xs), `printf("%d\\n", ${kind}(${arg}));`]);
  const what: Record<typeof kind, string> = {
    suma: `la suma de la lista vacía es 0, y la de una lista con nodos es el primer dato más la suma del resto: ${c('cab->dato + suma(cab->sig)')}`,
    longitud: `la lista vacía tiene 0 nodos, y una lista con nodos tiene uno más que el resto: ${c('1 + longitud(cab->sig)')}`,
    contar: `en la lista vacía ${c('x')} aparece 0 veces; si el primer dato es ${c('x')}, son 1 más las apariciones en el resto, y si no, solo las del resto`,
    mayores: `en la lista vacía no hay datos mayores que ${c('x')}; si el primero lo es, cuenta 1 más los del resto, y si no, solo los del resto`,
    sumaPares: 'la lista vacía suma 0; si el primer dato es par, se suma al resultado del resto, y si no, el resultado es solo el del resto',
  };
  const wrongBase = srcOf([F[kind].replace('if (cab == NULL) return 0;', 'if (cab == NULL) return 1;')], [buildC(xs), `printf("%d\\n", ${kind}(${arg}));`]);
  return {
    src, fname: kind,
    explain: `${IDEA} Aquí: ${what[kind]}.`,
    hint: 'Empieza por el final: la llamada con NULL devuelve el caso base, y cada llamada usa lo que devolvió la siguiente.',
    traps: trap(wrongBase, `Ese resultado sale si la lista vacía devolviera 1: el caso base ${c('cab == NULL')} devuelve 0.`),
  };
}

/** Normal: impresiones antes o después de la llamada recursiva. */
function printBuilt(r: Rng): Built {
  const kind = r.pick(['imprimir', 'alReves', 'idaVuelta', 'paresAlReves', 'posiciones'] as const);
  let xs = L(r, r.int(3, 5));
  if (kind === 'paresAlReves') while (xs.filter(v => v % 2 === 0).length < 2) xs = L(r, xs.length);
  const call = kind === 'posiciones' ? 'int n = posiciones(cab);\nprintf("\\n%d\\n", n);' : `${kind}(cab);\nprintf("\\n");`;
  const src = srcOf([F[kind]], [buildC(xs), call]);
  const why: Record<typeof kind, string> = {
    imprimir: `${c('imprimir')} imprime el dato antes de llamarse con el resto: los datos salen mientras las llamadas bajan, en el orden de la lista`,
    alReves: `${c('alReves')} primero se llama con el resto y después imprime: ningún dato sale hasta llegar a NULL, y salen mientras las llamadas regresan, del último al primero`,
    idaVuelta: `${c('idaVuelta')} imprime el dato al bajar (antes de la llamada) y otra vez al regresar (después): la lista de ida y luego de vuelta`,
    paresAlReves: `${c('paresAlReves')} imprime después de la llamada, así que recorre la lista del último al primero, y solo imprime los datos pares`,
    posiciones: `${c('posiciones')} imprime al regresar: el último nodo es el primero en imprimir, con ${c('k')} = 1, y cada llamada devuelve cuántos nodos hay desde ella hasta el final`,
  };
  const flip: Partial<Record<typeof kind, string>> = { imprimir: F.alReves.replace(/alReves/g, 'imprimir'), alReves: F.imprimir.replace(/imprimir/g, 'alReves') };
  return {
    src, fname: kind, out: true,
    explain: `Lo que se imprime antes de la llamada recursiva sale al bajar (del primer nodo al último); lo que se imprime después, al regresar (del último al primero). Aquí, ${why[kind]}.`,
    hint: 'Fíjate si el printf está antes o después de la llamada recursiva.',
    traps: flip[kind] ? trap(srcOf([flip[kind]!], [buildC(xs), call]), 'Ese es el orden contrario: revisa si el dato se imprime antes de la llamada (al bajar) o después (al regresar).') : [],
  };
}

/** Intermedio: funciones que modifican la lista o regresan la nueva cabeza; después se imprime con un ciclo. */
function modifyBuilt(r: Rng): Built {
  const kind = r.pick(['sumarDesde', 'eliminar', 'insertarOrden', 'quitarUltimo'] as const);
  if (kind === 'sumarDesde') {
    const xs = L(r, r.int(3, 5)), k = r.int(1, 3);
    return {
      src: srcOf([F.sumarDesde], [buildC(xs), `sumarDesde(cab, ${k});`, printLoop()]), fname: kind,
      explain: `${c('sumarDesde')} suma ${c('k')} al dato del primer nodo y se llama con el resto y ${c('k + 1')}: el primer nodo recibe ${k}, el segundo ${k + 1}, y así hasta NULL. La función cambia los nodos (no la lista), así que no necesita regresar nada.`,
      hint: 'Cada llamada recibe k una unidad mayor que la anterior.',
      traps: trap(srcOf([F.sumarDesde.replace('k + 1', 'k')], [buildC(xs), `sumarDesde(cab, ${k});`, printLoop()]), `Esa salida sumaría ${k} a todos: cada llamada pasa ${c('k + 1')} a la siguiente.`),
      heap: 'La lista al final (los mismos nodos, con los datos cambiados):',
    };
  }
  if (kind === 'eliminar') {
    const { xs, x } = withX(r, r.int(4, 6), 2);
    const body = [buildC(xs), `cab = eliminar(cab, ${x});`, printLoop()];
    const first = F.eliminar.replace('return eliminar(resto, x);', 'return resto;');
    return {
      src: srcOf([F.eliminar], body), fname: kind,
      explain: `${c('eliminar')} recibe una lista y regresa la lista sin los ${c('x')}: si el primer nodo tiene ${c('x')}, lo libera y regresa el resultado del resto; si no, se queda con el nodo y engancha en su ${c('sig')} el resto ya sin ${c('x')} (${c('cab->sig = eliminar(cab->sig, x)')}). main guarda la cabeza nueva porque el primer nodo puede desaparecer.`,
      hint: 'Elimina todas las apariciones, no solo la primera.',
      traps: trap(srcOf([first], body), `Esa salida quita solo la primera aparición: después de liberar el nodo, la función sigue con ${c('eliminar(resto, x)')}.`),
      heap: 'La memoria al final (los nodos liberados ya no están en la lista):',
    };
  }
  if (kind === 'insertarOrden') {
    const base = [...new Set(L(r, 3))].sort((a, b) => a - b);
    const ins = L(r, r.int(2, 3));
    const body = [buildC(base), ...ins.map(v => `cab = insertarOrden(cab, ${v});`), printLoop()];
    return {
      src: srcOf([F.insertarOrden], body), fname: kind,
      explain: `La lista empieza ordenada (${listText(base)}). ${c('insertarOrden')} baja por la lista mientras ${c('x')} sea mayor que el dato del nodo; en el primer nodo con un dato mayor o igual (o en NULL) crea el nodo nuevo delante de él, y al regresar cada llamada engancha el resultado en su ${c('sig')}. La lista sigue ordenada después de cada inserción.`,
      hint: 'Después de cada inserción la lista sigue de menor a mayor.',
      traps: trap(srcOf([F.insertarOrden], [buildC(base), ...ins.map(v => `cab = crearNodo(${v}, cab);`), printLoop()]), 'Esa salida inserta cada dato al inicio: insertarOrden lo coloca en su lugar para que la lista siga ordenada.'),
      heap: 'La memoria al final:',
    };
  }
  const xs = L(r, r.int(4, 5)), times = r.int(1, 2);
  const body = [buildC(xs), ...Array(times).fill('cab = quitarUltimo(cab);'), printLoop()];
  return {
    src: srcOf([F.quitarUltimo], body), fname: kind,
    explain: `${c('quitarUltimo')} baja hasta el nodo cuyo ${c('sig')} es NULL (el último), lo libera y regresa NULL; al regresar, el penúltimo guarda ese NULL en su ${c('sig')} y cada llamada regresa su mismo nodo. Se llama ${times === 1 ? 'una vez' : 'dos veces'}.`,
    hint: 'Cada llamada desde main quita un solo nodo: el último.',
    traps: trap(srcOf([F.quitarUltimo], [buildC(xs), ...Array(times).fill('cab = cab->sig;'), printLoop()]), 'Esa salida quita los primeros: quitarUltimo quita el último nodo.'),
    heap: 'La memoria al final:',
  };
}

/** Difícil: invertir, mezclar dos listas ordenadas, duplicar los nodos o imprimir y devolver. */
function hardBuilt(r: Rng): Built {
  const kind = r.pick(['invertir', 'mezclar', 'duplicar', 'sumasFinal'] as const);
  if (kind === 'invertir') {
    const xs = L(r, r.int(3, 5));
    return {
      src: srcOf([F.invertir], [buildC(xs), 'cab = invertir(cab);', printLoop()]), fname: kind,
      explain: `${c('invertir')} invierte primero el resto (${c('resto')} es su nueva cabeza, el último nodo). El nodo actual sigue apuntando con ${c('sig')} al que era el segundo, que ahora es el último del resto: ${c('cab->sig->sig = cab')} lo engancha detrás de él y ${c('cab->sig = NULL')} lo deja como el final. Cada llamada regresa la misma cabeza: el último nodo original.`,
      hint: 'El resultado es la lista al revés; ningún nodo se crea ni se libera.',
      traps: [],
      heap: 'La memoria al final (los mismos nodos, enlazados al revés):',
    };
  }
  if (kind === 'mezclar') {
    const a = L(r, r.int(2, 3)).sort((p, q) => p - q), b = L(r, r.int(2, 3)).sort((p, q) => p - q);
    const src = srcOf([F.mezclar], [buildC(a, 'a'), buildC(b, 'b'), 'struct Nodo *cab = mezclar(a, b);', printLoop()], ['cab']);
    return {
      src, fname: kind,
      explain: `Las dos listas están ordenadas (${listText(a)} y ${listText(b)}). ${c('mezclar')} se queda con el menor de los dos primeros nodos y engancha en su ${c('sig')} la mezcla de lo que queda; cuando una lista se acaba, el resultado es la otra. No se crean nodos: se reenlazan los de ambas listas.`,
      hint: 'El resultado contiene todos los datos de las dos listas, de menor a mayor.',
      traps: trap(srcOf([F.mezclar], [buildC([...a, ...b]), printLoop()]), 'Esa salida pone una lista después de la otra: mezclar compara los primeros nodos en cada llamada para que el resultado quede ordenado.'),
      heap: 'La memoria al final (a y b siguen apuntando a sus primeros nodos, ahora dentro de la mezcla):',
    };
  }
  if (kind === 'duplicar') {
    const xs = L(r, r.int(2, 4));
    return {
      src: srcOf([F.duplicar], [buildC(xs), 'duplicar(cab);', printLoop()]), fname: kind,
      explain: `${c('duplicar')} crea, detrás de cada nodo, una copia de su dato (${c('cab->sig = crearNodo(cab->dato, cab->sig)')}) y se llama con el nodo que sigue a la copia, ${c('cab->sig->sig')}: el siguiente original. Si se llamara con ${c('cab->sig')}, volvería a duplicar la copia sin terminar nunca.`,
      hint: 'Cada dato aparece dos veces seguidas.',
      traps: [],
      heap: 'La memoria al final:',
    };
  }
  const xs = L(r, r.int(3, 5));
  return {
    src: srcOf([F.sumasFinal], [buildC(xs), 'int total = sumasFinal(cab);', 'printf("\\n%d\\n", total);']), fname: kind, out: true,
    explain: `${c('sumasFinal')} imprime después de la llamada: la primera en imprimir es la del último nodo. Cada llamada imprime y devuelve la suma desde su nodo hasta el final, así que las sumas salen de la más chica a la total, y main imprime después la total.`,
    hint: 'Las sumas se imprimen al regresar, desde el último nodo.',
    traps: trap(srcOf([F.sumasFinal.replace('int s = cab->dato + sumasFinal(cab->sig);\n  printf("%d ", s);', 'printf("%d ", cab->dato);\n  int s = cab->dato + sumasFinal(cab->sig);')], [buildC(xs), 'int total = sumasFinal(cab);', 'printf("\\n%d\\n", total);']), 'Esa salida imprime los datos al bajar: aquí se imprime la suma s, y después de la llamada recursiva.'),
  };
}

function traceBuilt(r: Rng, d: number): Built {
  return d === 0 ? valueBuilt(r) : d === 1 ? printBuilt(r) : d === 2 ? modifyBuilt(r) : hardBuilt(r);
}

function traceEx(base: Base, b: Built): Exercise {
  const prog = fromC(b.src);
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: prog,
    hints: [b.hint, 'Haz la tabla de llamadas: con qué lista se llama cada una y qué devuelve.'],
    steps: res => {
      const st: Step[] = [{ text: b.explain }];
      const calls = res.calls.filter(x => x.f === b.fname);
      if (calls.length) st.push({ text: `Llamadas a ${c(b.fname)} (la sangría indica la profundidad):`, table: callTable(calls, { max: 16, out: b.out }) });
      if (b.heap) { const hs = snaps(prog); st.push(heapStep(b.heap, prog, hs[hs.length - 2])); }
      return st;
    },
    traps: b.traps,
  });
}

export const rlTrace: Generator = {
  id: 'rl-trace',
  topic: 'reclists',
  title: 'Rastrear recursión en listas',
  description: 'Salida de programas con funciones recursivas sobre listas enlazadas, con la tabla de llamadas: suma, longitud o cuántos datos cumplen algo (básico); imprimir antes o después de la llamada (normal); funciones que cambian los nodos o regresan la lista nueva: eliminar todas las apariciones, insertar en orden, quitar el último (intermedio); invertir, mezclar dos listas ordenadas, duplicar cada nodo e imprimir y devolver a la vez (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; ; i++) { try { return traceEx(base, traceBuilt(r, d)); } catch (e) { if (i > 50) throw e; } }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let i = 0; ; i++) { try { return traceEx(base, traceBuilt(r, 0)); } catch (e) { if (i > 50) throw e; } }
  },
};

// ── rl-line: completar la línea ───────────────────────────────────────────────────────────────────

interface LineCase { fname: string; fn: string; right: string; wrong: string[]; why: string; body: (r: Rng) => string[] }

const sumBody = (r: Rng) => [buildC(L(r, r.int(3, 5))), 'printf("%d\\n", suma(cab));'];
const lenBody = (r: Rng) => [buildC(L(r, r.int(3, 5))), 'printf("%d\\n", longitud(cab));'];
const printBody = (f: string) => (r: Rng) => [buildC(L(r, r.int(3, 4))), `${f}(cab);`, 'printf("\\n");'];
const cntBody = (r: Rng) => { const { xs, x } = withX(r, r.int(4, 5), 2); return [buildC(xs), `printf("%d\\n", contar(cab, ${x}));`]; };

/** Casos por nivel: la función con el hueco (la línea `right`), los errores típicos y por qué va la correcta. */
function lineCases(d: number): LineCase[] {
  const basic: LineCase[] = [
    { fname: 'suma', fn: F.suma, right: 'return 0;', wrong: ['return 1;', 'return cab->dato;', 'return suma(cab);'], why: `la lista vacía suma 0: es el caso base y no puede usar ${c('cab->dato')} (cab es NULL) ni volver a llamarse`, body: sumBody },
    { fname: 'suma', fn: F.suma, right: 'return cab->dato + suma(cab->sig);', wrong: ['return cab->dato + suma(cab);', 'return suma(cab->sig);', 'return cab->dato;'], why: `se suma el primer dato con la suma del resto, ${c('suma(cab->sig)')}: llamar con ${c('cab')} no acerca al caso base`, body: sumBody },
    { fname: 'longitud', fn: F.longitud, right: 'return 1 + longitud(cab->sig);', wrong: ['return longitud(cab->sig);', 'return 1 + longitud(cab);', 'return 1;'], why: `la lista tiene un nodo más que el resto: ${c('1 + longitud(cab->sig)')}`, body: lenBody },
    { fname: 'longitud', fn: F.longitud, right: 'if (cab == NULL) return 0;', wrong: ['if (cab->sig == NULL) return 0;', 'if (cab != NULL) return 0;', 'if (cab->dato == 0) return 0;'], why: `el caso base es la lista vacía, ${c('cab == NULL')}: preguntar por ${c('cab->sig')} deja fuera el último nodo`, body: lenBody },
  ];
  const normal: LineCase[] = [
    { fname: 'contar', fn: F.contar, right: 'if (cab->dato == x) return 1 + contar(cab->sig, x);', wrong: ['if (cab->dato == x) return contar(cab->sig, x);', 'if (cab->dato == x) return 1;', 'if (cab->dato == x) return 1 + contar(cab, x);'], why: `si el primer dato es ${c('x')}, cuenta 1 más las apariciones en el resto`, body: cntBody },
    { fname: 'imprimir', fn: F.imprimir, right: 'imprimir(cab->sig);', wrong: ['imprimir(cab);', 'imprimir(cab->sig->sig);', 'return;'], why: `después de imprimir el primer dato se imprime el resto de la lista, ${c('imprimir(cab->sig)')}`, body: printBody('imprimir') },
    { fname: 'alReves', fn: F.alReves, right: 'alReves(cab->sig);', wrong: ['alReves(cab);', 'alReves(cab->sig->sig);', 'printf("%d ", cab->dato);'], why: `antes de imprimir el dato del nodo actual se imprime al revés el resto de la lista, ${c('alReves(cab->sig)')}: así el primer dato sale al final`, body: printBody('alReves') },
    ...basic.slice(1, 3),
  ];
  const mid: LineCase[] = [
    { fname: 'eliminar', fn: F.eliminar, right: 'cab->sig = eliminar(cab->sig, x);', wrong: ['cab = eliminar(cab->sig, x);', 'cab->sig = eliminar(cab, x);', 'cab->sig = cab->sig->sig;'], why: `el nodo se queda y su ${c('sig')} pasa a ser el resto ya sin ${c('x')}: lo que regresa la llamada se engancha en ${c('cab->sig')}`, body: r => { const { xs, x } = withX(r, r.int(4, 5), 2); return [buildC(xs), `cab = eliminar(cab, ${x});`, printLoop()]; } },
    { fname: 'eliminar', fn: F.eliminar, right: 'return eliminar(resto, x);', wrong: ['return resto;', 'return eliminar(resto->sig, x);', 'return NULL;'], why: `el nodo con ${c('x')} ya se liberó, y el resultado es el resto sin ${c('x')}: también hay que eliminar las demás apariciones`, body: r => { const { xs, x } = withX(r, r.int(4, 5), 2); return [buildC(xs), `cab = eliminar(cab, ${x});`, printLoop()]; } },
    { fname: 'insertarOrden', fn: F.insertarOrden, right: 'return crearNodo(x, cab);', wrong: ['return crearNodo(x, NULL);', 'return crearNodo(x, cab->sig);', 'return crearNodo(cab->dato, cab);'], why: `el nodo nuevo va delante del primer dato mayor o igual, y apunta a él (${c('crearNodo(x, cab)')}) para no perder el resto`, body: r => { const base = [...new Set(L(r, 4))].sort((a, b) => a - b); return [buildC(base), `cab = insertarOrden(cab, ${r.int(1, 9)});`, `cab = insertarOrden(cab, ${r.int(1, 9)});`, printLoop()]; } },
    { fname: 'quitarUltimo', fn: F.quitarUltimo, right: 'cab->sig = quitarUltimo(cab->sig);', wrong: ['cab = quitarUltimo(cab->sig);', 'cab->sig = quitarUltimo(cab->sig->sig);', 'cab->sig = NULL;'], why: `el nodo actual se queda y su ${c('sig')} pasa a ser el resto sin su último nodo`, body: r => [buildC(L(r, r.int(3, 5))), 'cab = quitarUltimo(cab);', printLoop()] },
  ];
  const hard: LineCase[] = [
    { fname: 'invertir', fn: F.invertir, right: 'cab->sig->sig = cab;', wrong: ['resto->sig = cab;', 'cab->sig->sig = NULL;', 'cab->sig->sig = resto;'], why: `el que era el segundo nodo (${c('cab->sig')}) es ahora el último del resto invertido: el nodo actual se engancha detrás de él`, body: r => [buildC(L(r, r.int(3, 4))), 'cab = invertir(cab);', printLoop()] },
    { fname: 'mezclar', fn: F.mezclar, right: 'a->sig = mezclar(a->sig, b);', wrong: ['a->sig = mezclar(a, b->sig);', 'a->sig = mezclar(a->sig, b->sig);', 'a->sig = b;'], why: `el primer nodo de ${c('a')} es el menor y se queda; detrás va la mezcla de lo que queda de ${c('a')} con toda ${c('b')}`, body: r => [buildC(L(r, 3).sort((p, q) => p - q), 'a'), buildC(L(r, 3).sort((p, q) => p - q), 'b'), 'struct Nodo *cab = mezclar(a, b);', printLoop()] },
    { fname: 'duplicar', fn: F.duplicar, right: 'duplicar(cab->sig->sig);', wrong: ['duplicar(cab->sig);', 'duplicar(cab->sig->sig->sig);', 'return;'], why: `la llamada sigue con el siguiente nodo original, que está después de la copia: ${c('cab->sig->sig')}`, body: r => [buildC(L(r, r.int(3, 4))), 'duplicar(cab);', printLoop()] },
    { fname: 'sumasFinal', fn: F.sumasFinal, right: 'int s = cab->dato + sumasFinal(cab->sig);', wrong: ['int s = sumasFinal(cab->sig);', 'int s = cab->dato;', 'int s = cab->dato + sumasFinal(cab);'], why: `cada llamada suma su dato a lo que devuelve el resto: la suma desde su nodo hasta el final`, body: r => [buildC(L(r, r.int(3, 4))), 'int total = sumasFinal(cab);', 'printf("\\n%d\\n", total);'] },
  ];
  return d === 0 ? basic : d === 1 ? normal : d === 2 ? mid : hard;
}

function lineExercise(r: Rng, d: number, base: Base): Exercise | null {
  const lc = r.pick(lineCases(d));
  if (!lc.fn.includes(lc.right)) throw new Error(`rl-line: ${lc.fname} no contiene ${lc.right}`);
  const body = lc.body(r);
  const cands = [lc.right, ...r.shuffle(lc.wrong)];
  const progs = cands.map(line => fromC(srcOf([lc.fn.replace(lc.right, line)], body)));
  const e = lineChoice(r, progs);
  if (!e) return null;
  return lineExerciseOf(base, e, {
    fname: lc.fname, why: lc.why,
    intro: 'Cada llamada debe acercarse al caso base (la lista vacía) y combinar el primer nodo con lo que devuelve la llamada con el resto.',
    hints: ['¿Qué devuelve la función con la lista vacía? ¿Con qué lista se llama a sí misma?', 'Prueba cada opción con una lista de un solo nodo.'],
  });
}

export const rlLine: Generator = {
  id: 'rl-line',
  topic: 'reclists',
  title: 'Completar la recursión',
  description: 'Elegir la línea que falta en una función recursiva sobre una lista para que el programa imprima una salida dada, con las opciones escritas en el lenguaje de la pestaña: el caso base o el paso de la suma y la longitud (básico); contar, imprimir y al revés (normal); eliminar, insertar en orden y quitar el último, donde hay que enganchar lo que regresa la llamada (intermedio); invertir, mezclar, duplicar y sumas desde el final (difícil). Las opciones incorrectas no llegan al caso base, usan un campo de NULL o pierden nodos.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; ; i++) { const ex = lineExercise(r, d, base); if (ex) return ex; if (i > 200) throw new Error('rl-line sin opciones'); }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let i = 0; ; i++) { const ex = lineExercise(r, 0, base); if (ex) return ex; if (i > 200) throw new Error('rl-line sin opciones'); }
  },
};

// ── rl-write: escribir la función recursiva ───────────────────────────────────────────────────────

const DEF = `#include <stdlib.h>\nstruct Nodo {\n  int dato;\n  struct Nodo *sig;\n};\n\n`;
const MAKE = `struct Nodo *crearNodo(int dato, struct Nodo *sig) {\n  struct Nodo *n = malloc(sizeof(struct Nodo));\n  n->dato = dato;\n  n->sig = sig;\n  return n;\n}\n\n`;
const NODOS = [{ name: NODO.name, fields: NODO.fields, links: NODO.links! }];
const WP = (name: string): Param & CodeParam => ({ t: 'P', name, st: 'Nodo' });
const WI = (name: string): Param & CodeParam => ({ t: 'int', name });
const REC = { recursion: true, structs: NODOS };
type TaskFn = (r: Rng) => Task;

const wLongitud: TaskFn = r => ({
  ...REC, fn: 'longitud', ret: 'int', params: [WP('cab')], mode: 'ret',
  what: `regresa cuántos nodos tiene la lista ${c('cab')}.`,
  sol: `${DEF}${F.longitud}`,
  tests: () => examplesFirst(r, [[L(r, 3)], [[]]], [[L(r, 1)], [L(r, 6)]]),
  idea: `La lista vacía tiene 0 nodos; una lista con nodos tiene uno más que el resto: ${c('1 + longitud(cab->sig)')}.`,
  hints: ['Caso base: cab == NULL.', 'Llama con cab->sig y suma 1.'],
});
const wSuma: TaskFn = r => ({
  ...REC, fn: 'suma', ret: 'int', params: [WP('cab')], mode: 'ret',
  what: `regresa la suma de los datos de la lista ${c('cab')} (0 si está vacía).`,
  sol: `${DEF}${F.suma}`,
  tests: () => examplesFirst(r, [[L(r, 3)], [[]]], [[L(r, 1)], [L(r, 5, -9, 9)]]),
  idea: `La suma de la lista vacía es 0; la de una lista con nodos, el primer dato más la suma del resto: ${c('cab->dato + suma(cab->sig)')}.`,
  hints: ['Caso base: la lista vacía suma 0.', 'Suma cab->dato con la suma de cab->sig.'],
});
const wContar: TaskFn = r => {
  const { xs, x } = withX(r, 5, 2);
  return {
    ...REC, fn: 'contar', ret: 'int', params: [WP('cab'), WI('x')], mode: 'ret',
    what: `regresa cuántas veces aparece ${c('x')} en la lista ${c('cab')}.`,
    sol: `${DEF}${F.contar}`,
    tests: () => examplesFirst(r, [[xs, x], [L(r, 3), 10]], [[[], 4], [[7, 7, 7], 7], [L(r, 6), r.int(1, 9)]]),
    idea: `En la lista vacía hay 0 apariciones. Si el primer dato es ${c('x')}, son 1 más las del resto; si no, solo las del resto.`,
    hints: ['Caso base: cab == NULL devuelve 0.', 'Compara cab->dato con x y llama con cab->sig.'],
  };
};
const wContiene: TaskFn = r => {
  const xs = L(r, 4);
  return {
    ...REC, fn: 'contiene', ret: 'int', params: [WP('cab'), WI('x')], mode: 'ret',
    what: `regresa 1 si ${c('x')} está en la lista ${c('cab')} y 0 si no.`,
    sol: `${DEF}int contiene(struct Nodo *cab, int x) {\n  if (cab == NULL) return 0;\n  if (cab->dato == x) return 1;\n  return contiene(cab->sig, x);\n}`,
    tests: () => examplesFirst(r, [[xs, xs[2]], [xs, 10]], [[[], 3], [xs, xs[0]], [xs, xs[3]], [[5], 5]]),
    idea: `En la lista vacía no está. Si el primer dato es ${c('x')}, sí está (y no hace falta seguir); si no, la respuesta es la del resto.`,
    hints: ['Dos casos base: la lista vacía (0) y encontrarlo (1).', 'Si no es el primero, busca en cab->sig.'],
  };
};
const wMaximo: TaskFn = r => ({
  ...REC, fn: 'maximo', ret: 'int', params: [WP('cab')], mode: 'ret',
  what: `regresa el mayor dato de la lista ${c('cab')}, que tiene al menos un nodo.`,
  sol: `${DEF}int maximo(struct Nodo *cab) {\n  if (cab->sig == NULL) return cab->dato;\n  int m = maximo(cab->sig);\n  if (cab->dato > m) return cab->dato;\n  return m;\n}`,
  tests: () => examplesFirst(r, [[L(r, 4)], [L(r, 1)]], [[[9, 1, 2]], [[1, 2, 9]], [L(r, 5, -9, -1)], [L(r, 6)]]),
  idea: `Con un solo nodo (${c('cab->sig == NULL')}), ese dato es el mayor. Si hay más, se calcula el mayor del resto una sola vez (en ${c('m')}) y se compara con el primer dato. Aquí el caso base no es NULL: una lista vacía no tiene máximo.`,
  hints: ['Caso base: un solo nodo.', 'Guarda el máximo del resto en una variable.'],
});
const wUltimo: TaskFn = r => ({
  ...REC, fn: 'ultimo', ret: 'int', params: [WP('cab')], mode: 'ret',
  what: `regresa el dato del último nodo de la lista ${c('cab')}, que tiene al menos un nodo.`,
  sol: `${DEF}int ultimo(struct Nodo *cab) {\n  if (cab->sig == NULL) return cab->dato;\n  return ultimo(cab->sig);\n}`,
  tests: () => examplesFirst(r, [[L(r, 4)], [L(r, 1)]], [[L(r, 2)], [L(r, 6)]]),
  idea: `El último nodo es el que tiene ${c('sig')} en NULL: ese es el caso base. Si no, el último de la lista es el último del resto.`,
  hints: ['Caso base: cab->sig == NULL.', 'Si no, busca en cab->sig.'],
});
const wSumarATodos: TaskFn = r => ({
  ...REC, fn: 'sumarATodos', ret: 'void', params: [WP('cab'), WI('x')], mode: 'arr', arg: 0,
  what: `suma ${c('x')} al dato de cada nodo de la lista ${c('cab')}.`,
  sol: `${DEF}void sumarATodos(struct Nodo *cab, int x) {\n  if (cab == NULL) return;\n  cab->dato = cab->dato + x;\n  sumarATodos(cab->sig, x);\n}`,
  tests: () => examplesFirst(r, [[L(r, 3), r.int(1, 5)], [[], 3]], [[L(r, 1), -2], [L(r, 5), 10]]),
  idea: `Con la lista vacía no hay nada que hacer. Si no, se cambia el dato del primer nodo y se hace lo mismo con el resto. La función cambia los nodos, no a dónde apunta ${c('cab')}, así que no regresa nada.`,
  hints: ['Caso base: cab == NULL, solo return.', 'Cambia cab->dato y llama con cab->sig.'],
});
const wIguales: TaskFn = r => {
  const xs = L(r, 3);
  return {
    ...REC, fn: 'iguales', ret: 'int', params: [WP('a'), WP('b')], mode: 'ret',
    what: `regresa 1 si las listas ${c('a')} y ${c('b')} tienen los mismos datos en el mismo orden y 0 si no.`,
    sol: `${DEF}int iguales(struct Nodo *a, struct Nodo *b) {\n  if (a == NULL && b == NULL) return 1;\n  if (a == NULL || b == NULL) return 0;\n  if (a->dato != b->dato) return 0;\n  return iguales(a->sig, b->sig);\n}`,
    tests: () => examplesFirst(r, [[xs, [...xs]], [xs, [...xs.slice(0, 2), xs[2] + 1]]], [[[], []], [xs, xs.slice(0, 2)], [xs.slice(0, 2), xs], [[], [1]], [[4], [4]]]),
    idea: `Dos listas vacías son iguales; si solo una está vacía, no. Si los primeros datos difieren, no son iguales; si coinciden, la respuesta es la de los restos.`,
    hints: ['Primero el caso de las dos vacías, luego el de una sola.', 'Compara a->dato con b->dato y sigue con a->sig y b->sig.'],
  };
};
const wEliminar: TaskFn = r => {
  const { xs, x } = withX(r, 5, 2);
  return {
    ...REC, fn: 'eliminarTodos', ret: 'P', params: [WP('cab'), WI('x')], mode: 'ret',
    what: `elimina de la lista ${c('cab')} todos los nodos con el dato ${c('x')} (liberándolos) y regresa la nueva cabeza.`,
    sol: `${DEF}${F.eliminar.replace(/eliminar\(/g, 'eliminarTodos(')}`,
    tests: () => examplesFirst(r, [[xs, x], [L(r, 3), 10]], [[[], 2], [[4, 4, 4], 4], [[1, 2, 1], 1], [L(r, 6), r.int(1, 9)]]),
    idea: `La lista vacía queda vacía. Si el primer nodo tiene ${c('x')}, se guarda el resto, se libera el nodo y se regresa el resto sin ${c('x')}; si no, el nodo se queda y su ${c('sig')} pasa a ser el resto sin ${c('x')}: ${c('cab->sig = eliminarTodos(cab->sig, x)')}.`,
    hints: ['Guarda cab->sig antes de liberar cab.', 'Engancha lo que regresa la llamada en cab->sig.'],
  };
};
const wInsertar: TaskFn = r => {
  const xs = [...new Set(L(r, 4))].sort((a, b) => a - b);
  return {
    ...REC, fn: 'insertarOrden', ret: 'P', params: [WP('cab'), WI('x')], mode: 'ret',
    what: `inserta ${c('x')} en la lista ${c('cab')}, ordenada de menor a mayor, para que siga ordenada, y regresa la nueva cabeza.`,
    sol: `${DEF}${MAKE}${F.insertarOrden}`,
    tests: () => examplesFirst(r, [[xs, xs[1] + 1], [xs, 0]], [[[], 5], [xs, 10], [[3, 3], 3], [[1, 4], 4]]),
    idea: `Si la lista está vacía o ${c('x')} no es mayor que el primer dato, el nodo nuevo va al principio, apuntando a ${c('cab')}. Si no, el primer nodo se queda y ${c('x')} se inserta en el resto: ${c('cab->sig = insertarOrden(cab->sig, x)')}.`,
    hints: ['El nodo nuevo va delante del primer dato mayor o igual.', 'Engancha lo que regresa la llamada en cab->sig.'],
  };
};
const wQuitar: TaskFn = r => ({
  ...REC, fn: 'quitarUltimo', ret: 'P', params: [WP('cab')], mode: 'ret',
  what: `quita (y libera) el último nodo de la lista ${c('cab')} y regresa la nueva cabeza; si la lista está vacía, regresa ${c('NULL')}.`,
  sol: `${DEF}${F.quitarUltimo}`,
  tests: () => examplesFirst(r, [[L(r, 4)], [L(r, 1)]], [[[]], [L(r, 2)], [L(r, 6)]]),
  idea: `La lista vacía queda vacía. Si el nodo es el último (${c('cab->sig == NULL')}), se libera y la lista queda vacía. Si no, el nodo se queda y su ${c('sig')} es el resto sin su último nodo.`,
  hints: ['Dos casos base: la lista vacía y un solo nodo.', 'cab->sig = quitarUltimo(cab->sig);'],
});
const wInsertarFinal: TaskFn = r => ({
  ...REC, fn: 'insertarFinal', ret: 'P', params: [WP('cab'), WI('x')], mode: 'ret',
  what: `agrega un nodo con el dato ${c('x')} al final de la lista ${c('cab')} y regresa la cabeza (que cambia si la lista estaba vacía).`,
  sol: `${DEF}${MAKE}struct Nodo *insertarFinal(struct Nodo *cab, int x) {\n  if (cab == NULL) return crearNodo(x, NULL);\n  cab->sig = insertarFinal(cab->sig, x);\n  return cab;\n}`,
  tests: () => examplesFirst(r, [[L(r, 3), r.int(1, 9)], [[], r.int(1, 9)]], [[L(r, 1), r.int(1, 9)], [L(r, 5), 0]]),
  idea: `Al final de la lista vacía, el nodo nuevo es toda la lista. Si no, el primer nodo se queda y su ${c('sig')} es el resto con el nodo agregado al final: ${c('cab->sig = insertarFinal(cab->sig, x)')}. Sin ciclo: la recursión baja hasta el NULL del final.`,
  hints: ['Caso base: la lista vacía regresa el nodo nuevo.', 'Engancha lo que regresa la llamada en cab->sig.'],
});

const W1 = [wLongitud, wSuma, wContar, wContiene];
const W2 = [wMaximo, wUltimo, wSumarATodos, wIguales];
const W3 = [wEliminar, wInsertar, wQuitar, wInsertarFinal];

const GIVEN = [
  `La estructura ${c('Nodo')} (un ${c('dato')} entero y el enlace ${c('sig')}) ya está definida en el código inicial; la lista vacía es ${c('NULL')} (${c('nullptr')} en C++, ${c('null')} en Java, ${c('None')} en Python). En los ejemplos, la lista se escribe desde la cabeza: ${c('3 → 1 → NULL')}.`,
  `Piensa la lista como un nodo seguido de otra lista (${c('cab->sig')}): resuelve la lista vacía (o la de un nodo) sin llamarte y, si no, usa el primer nodo y lo que devuelve la llamada con el resto. Si tu función crea nodos, en C usa ${c('crearNodo')} (ya escrita) y libera con ${c('free')} los que quites; en C++, ${c('new')} y ${c('delete')}.`,
];

export const rlWrite: Generator = {
  id: 'rl-write',
  topic: 'reclists',
  title: 'Escribir recursión en listas',
  description: 'Escribir una función recursiva sobre una lista enlazada, sin ciclos, verificada con casos de prueba (vacía, de un nodo, varios): longitud, suma, contar y buscar un dato (normal); el máximo y el último (con caso base de un nodo), sumar a todos y comparar dos listas (intermedio); eliminar todas las apariciones, insertar en orden, quitar el último e insertar al final, que regresan la nueva cabeza (difícil).',
  basic: basicFns('longitud', 'suma', 'contiene'),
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

export const reclistsGenerators: readonly Generator[] = [rlTrace, rlLine, rlWrite];
// (exportado para pruebas)
export const _test = { srcOf, outOf, lineCases, traceBuilt, fromC: (s: string): Program => fromC(s) };
