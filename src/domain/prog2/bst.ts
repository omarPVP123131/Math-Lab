// Programación 2, Unidad 4 (0.64.0): árboles binarios de búsqueda. En cada nodo, los datos del subárbol izquierdo
// son menores y los del derecho mayores (o iguales): insertar y buscar bajan por un solo camino, comparando con
// cada nodo, y eliminar un nodo con dos hijos lo reemplaza por su sucesor (el mínimo de su subárbol derecho).
//
// bs-trace: salida de programas que insertan, buscan y eliminan, con el árbol dibujado antes y después de cada
// cambio (y paso a paso en el rastreo): el preorden después de insertar (básico); buscar imprimiendo el camino
// (normal); insertar sin repetidos (intermedio); eliminar una hoja, un nodo con un hijo o uno con dos (difícil).
// bs-line: la línea que falta en insertar, buscar, mínimo y máximo, imprimir un rango o eliminar.
// bs-write: escribir buscar, mínimo, máximo, insertar, contar en un rango, el nivel de un dato, eliminar, quitar el
// mínimo y el k-ésimo menor, verificadas con casos de prueba.
import type { Exercise, Generator, Step } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { c, type Base } from '../programming/shared';
import { writingExercise, basicFns, type Task } from '../programming/writing/lib';
import { bstOf, type BstNode } from '../programming/harness';
import { fromC } from './lib';
import { lineChoice, lineExerciseOf } from './line';
import { seq, T, TDEF, TI, TMAKE, TNODOS, TP, TREE_GIVEN, traceTree, treeSrc, treeTests, outOf } from './trees';

const trap = (src: string, message: string) => { const o = outOf(src); return o === null ? [] : [{ expected: o, message }]; };
const pre = (t: BstNode | null, out: number[] = []): number[] => { if (t) { out.push(t.v); pre(t.l, out); pre(t.r, out); } return out; };
const inord = (t: BstNode | null, out: number[] = []): number[] => { if (t) { inord(t.l, out); out.push(t.v); inord(t.r, out); } return out; };
const line = (xs: number[]) => xs.join(' ');
const find = (t: BstNode | null, x: number): BstNode | null => (!t ? null : x === t.v ? t : find(x < t.v ? t.l : t.r, x));
const kids = (n: BstNode) => (n.l ? 1 : 0) + (n.r ? 1 : 0);
const minOf = (t: BstNode): number => (t.l ? minOf(t.l) : t.v);
const del = (t: BstNode | null, x: number): BstNode | null => {
  if (!t) return null;
  if (x < t.v) { t.l = del(t.l, x); return t; }
  if (x > t.v) { t.r = del(t.r, x); return t; }
  if (!t.l) return t.r;
  if (!t.r) return t.l;
  t.v = minOf(t.r); t.r = del(t.r, t.v); return t;
};

/** Tabla de inserciones: el camino de cada dato desde la raíz y dónde queda (`dups`: los repetidos no se insertan). */
function insertTable(ins: number[], dups = false): Step {
  let t: BstNode | null = null;
  const rows: string[][] = [];
  for (const x of ins) {
    const path: number[] = [];
    let where = 'raíz';
    let q = t, parent: BstNode | null = null, side = '';
    while (q) {
      path.push(q.v);
      if (dups && x === q.v) { where = 'ya está: no se inserta'; break; }
      parent = q; side = x < q.v ? 'izq.' : 'der.';
      q = x < q.v ? q.l : q.r;
    }
    if (!q && parent) where = `hijo ${side} de ${parent.v}`;
    if (!(dups && where.startsWith('ya'))) {
      const ins1 = (n: BstNode | null): BstNode => { if (!n) return { v: x, l: null, r: null }; if (x < n.v) n.l = ins1(n.l); else n.r = ins1(n.r); return n; };
      t = ins1(t);
    }
    rows.push([String(x), path.length ? path.join(' → ') : '—', where]);
  }
  return { text: `Cada inserción baja desde la raíz: a la izquierda si el dato es menor que el nodo, a la derecha si no${dups ? ' (y si es igual, no se inserta)' : ''}.`, table: { head: ['Dato', 'Camino', 'Queda'], rows } };
}

// ── bs-trace ──────────────────────────────────────────────────────────────────────────────────────

/** Básico: insertar y recorrer en preorden. */
function insertEx(base: Base, r: Rng): Exercise {
  const ins = seq(r, r.int(5, 7), 3, 4);
  const t = bstOf(ins);
  return traceTree(base, {
    src: treeSrc([T.preorden], ins, ['preorden(raiz);', 'printf("\\n");']), ins, pre: insertTable(ins),
    explain: `El preorden imprime cada nodo al llegar a él (raíz, subárbol izquierdo, subárbol derecho), así que sigue la forma del árbol: la raíz sale primero y después todo lo que es menor que ella.`,
    hint: 'Inserta los datos uno por uno, siempre desde la raíz, y después recorre: raíz, izquierdo, derecho.',
    traps: [
      { expected: line(inord(t)), message: 'Esos son los datos ordenados (el inorden): el preorden imprime la raíz antes que sus subárboles.' },
      { expected: line(ins), message: 'Ese es el orden de las inserciones: el preorden sigue la forma del árbol.' },
    ],
    fname: 'preorden', out: true,
  });
}

/** Normal: buscar un dato que está y uno que no, imprimiendo el camino. */
function searchEx(base: Base, r: Rng): Exercise {
  const ins = seq(r, r.int(6, 7), 3, 4);
  const t = bstOf(ins)!;
  const deep = ins.filter(x => { let d = 0; for (let q: BstNode | null = t; q && q.v !== x; q = x < q.v ? q.l : q.r) d++; return d >= 2; });
  const x = r.pick(deep.length ? deep : ins.slice(1));
  let y = r.int(1, 20);
  while (ins.includes(y)) y = r.int(1, 20);
  const body = [`int r = buscar(raiz, ${x});`, 'printf("-> %d\\n", r);', `r = buscar(raiz, ${y});`, 'printf("-> %d\\n", r);'];
  const preo = pre(t);
  const linear = `${line(preo.slice(0, preo.indexOf(x) + 1))} -> 1\n${line(preo)} -> 0`;
  return traceTree(base, {
    src: treeSrc([T.buscar], ins, body), ins,
    explain: `${c('buscar')} imprime cada nodo por el que pasa y baja por un solo camino: si el dato buscado es menor que el nodo, sigue por la izquierda; si es mayor, por la derecha. Encuentra el ${x} y devuelve 1; el ${y} no está: el camino termina en un enlace NULL y devuelve 0. En los dos casos solo visita unos cuantos nodos (a lo más la altura del árbol).`,
    hint: 'Compara con la raíz y baja por un solo lado; no se visitan los dos subárboles.',
    traps: [{ expected: linear, message: 'Esa salida revisa los nodos en preorden, uno por uno: en un árbol de búsqueda basta bajar por un camino, comparando.' }],
    fname: 'buscar', out: true,
  });
}

/** Intermedio: insertar sin repetidos, con datos repetidos en la secuencia. */
function noDupEx(base: Base, r: Rng): Exercise {
  const xs = seq(r, r.int(5, 6), 3, 4);
  const ins = xs.slice();
  for (let k = 0; k < 2; k++) ins.splice(r.int(2, ins.length), 0, r.pick(xs.slice(0, 4)));
  const which = r.bool();
  const body = which ? ['preorden(raiz);', 'printf("\\n");', 'printf("%d\\n", contar(raiz));'] : ['inorden(raiz);', 'printf("\\n");', 'printf("%d %d\\n", minimo(raiz), maximo(raiz));'];
  const fns = which ? [T.preorden, T.contar] : [T.inorden, T.minimo, T.maximo];
  return traceTree(base, {
    src: treeSrc(fns, ins, body, T.insertarSin), ins, pre: insertTable(ins, true),
    explain: `Este ${c('insertar')} solo baja a la derecha si el dato es mayor (${c('else if (x > raiz->dato)')}): cuando encuentra un nodo con el mismo dato no entra a ningún if y regresa el árbol sin cambios, así que los repetidos no se insertan. ${which ? 'El preorden y la cuenta de nodos son los del árbol sin repetidos.' : `El inorden sale ordenado y sin repetidos; el mínimo es el nodo más a la izquierda y el máximo, el más a la derecha.`}`,
    hint: 'Cuando el dato ya está, la función no crea ningún nodo.',
    traps: trap(treeSrc(fns, ins, body), 'Esa salida inserta los repetidos (a la derecha): aquí un dato igual al del nodo no entra a ninguno de los dos if.'),
  }, 'El árbol después de las inserciones (los repetidos no se insertaron):');
}

/** Difícil: eliminar un nodo con dos hijos y después otro (hoja o con un hijo). */
function deleteEx(base: Base, r: Rng): Exercise {
  for (;;) {
    const ins = seq(r, r.int(6, 7), 3, 4);
    const t = bstOf(ins)!;
    const two = ins.filter(v => kids(find(t, v)!) === 2);
    if (!two.length) continue;
    const x = r.pick(two);
    const succ = minOf(find(t, x)!.r!);
    const t2 = del(bstOf(ins), x)!;
    const rest = ins.filter(v => v !== x && find(t2, v) && kids(find(t2, v)!) < 2);
    if (!rest.length) continue;
    const y = r.pick(rest);
    const ky = kids(find(t2, y)!);
    const body = [`raiz = eliminar(raiz, ${x});`, 'preorden(raiz);', 'printf("\\n");', `raiz = eliminar(raiz, ${y});`, 'preorden(raiz);', 'printf("\\n");'];
    const fns = [T.minimo, T.eliminar, T.preorden];
    const predFns = [T.minimo, T.maximo, T.eliminar.replace('raiz->dato = minimo(raiz->der);\n    raiz->der = eliminar(raiz->der, raiz->dato);', 'raiz->dato = maximo(raiz->izq);\n    raiz->izq = eliminar(raiz->izq, raiz->dato);'), T.preorden];
    const n = ins.length;
    return traceTree(base, {
      src: treeSrc(fns, ins, body), ins,
      explain: `Para eliminar, ${c('eliminar')} baja como buscar hasta el nodo con el dato. El ${x} tiene dos hijos: no se puede quitar sin perder un subárbol, así que su dato se reemplaza por el de su sucesor, el mínimo de su subárbol derecho (${succ}), y después se elimina ese ${succ} del subárbol derecho (allí tiene a lo más un hijo). El ${y} ${ky === 0 ? 'es una hoja: se libera y su padre queda apuntando a NULL' : `tiene un solo hijo: se libera y su padre queda apuntando a ese hijo (${c('return d')} o ${c('return i')} engancha el subárbol)`}. Cada preorden recorre el árbol como quedó.`,
      hint: 'Dos hijos: el nodo toma el dato del menor de su subárbol derecho, y ese otro nodo es el que se quita.',
      traps: trap(treeSrc(predFns, ins, body), `Esa salida usa el predecesor (el máximo del subárbol izquierdo); este programa usa el sucesor: ${c('minimo(raiz->der)')}.`),
      after: [{ at: n + 1, text: `Después de eliminar el ${x} (el nodo se queda con el dato ${succ} y se quita el nodo que lo tenía):` }, { at: n + 4, text: `Después de eliminar el ${y}:` }],
    });
  }
}

const bsAt = (base: Base, r: Rng, d: number) => (d === 0 ? insertEx(base, r) : d === 1 ? searchEx(base, r) : d === 2 ? noDupEx(base, r) : deleteEx(base, r));

export const bsTrace: Generator = {
  id: 'bs-trace',
  topic: 'bst',
  title: 'Insertar, buscar y eliminar',
  description: 'Salida de programas con un árbol binario de búsqueda, con el árbol dibujado antes y después de cada cambio y la tabla del camino de cada inserción: el preorden después de insertar (básico); buscar un dato que está y uno que no, imprimiendo el camino (normal); insertar sin repetidos y después recorrer, contar o dar el mínimo y el máximo (intermedio); eliminar un nodo con dos hijos (por su sucesor) y después una hoja o un nodo con un hijo (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; ; i++) { try { return bsAt(base, r, d); } catch (e) { if (i > 50) throw e; } }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let i = 0; ; i++) { try { return bsAt(base, r, 0); } catch (e) { if (i > 50) throw e; } }
  },
};

// ── bs-line ───────────────────────────────────────────────────────────────────────────────────────

/** `body`: las instrucciones de main después de las inserciones (null si el árbol no sirve para el caso). */
interface Case { fname: string; fn: string; right: string; wrong: string[]; why: string; extra?: string[]; ins?: (r: Rng) => number[]; body: (r: Rng, ins: number[]) => string[] | null; insert?: boolean }

const pr = ['preorden(raiz);', 'printf("\\n");'];
const absent = (r: Rng, ins: number[]) => { let y = r.int(1, 20); while (ins.includes(y)) y = r.int(1, 20); return y; };
const searches = (r: Rng, ins: number[]) => [`int r = buscar(raiz, ${r.pick(ins.slice(2))});`, 'printf("-> %d\\n", r);', `r = buscar(raiz, ${absent(r, ins)});`, 'printf("-> %d\\n", r);'];
const withDups = (r: Rng) => { const xs = seq(r, 5, 3, 4); const ins = xs.slice(); ins.splice(r.int(2, 5), 0, xs[r.int(0, 2)]); ins.splice(r.int(3, 6), 0, xs[r.int(1, 3)]); return ins; };
const between = (r: Rng, ins: number[]) => { const s = ins.slice().sort((a, b) => a - b); const i = r.int(1, s.length - 3); return [s[i], s[i + r.int(1, 2)]] as const; };

function bsCases(d: number): Case[] {
  const basic: Case[] = [
    { fname: 'insertar', fn: T.insertar, insert: true, right: 'raiz->izq = insertar(raiz->izq, x);', wrong: ['insertar(raiz->izq, x);', 'raiz = insertar(raiz->izq, x);', 'raiz->izq = crearNodo(x, NULL, NULL);'], why: `un dato menor va en el subárbol izquierdo: se inserta allí y se engancha lo que regresa la llamada en ${c('raiz->izq')} (si estaba vacío, el nodo nuevo); sin la asignación el nodo nuevo queda suelto, y crearlo ahí mismo perdería el subárbol que ya estaba`, extra: [T.preorden], body: () => pr },
    { fname: 'insertar', fn: T.insertar, insert: true, right: 'raiz->der = insertar(raiz->der, x);', wrong: ['insertar(raiz->der, x);', 'raiz = insertar(raiz->der, x);', 'raiz->der = crearNodo(x, NULL, NULL);'], why: `un dato mayor o igual va en el subárbol derecho, y lo que regresa la llamada se engancha en ${c('raiz->der')}; crear el nodo ahí mismo perdería el subárbol que ya estaba`, extra: [T.preorden], body: () => pr },
    { fname: 'buscar', fn: T.buscar, right: 'return buscar(raiz->izq, x);', wrong: ['return buscar(raiz->der, x);', 'return buscar(raiz, x);', 'return 0;'], why: `si el dato es menor que el nodo, solo puede estar en el subárbol izquierdo`, body: searches },
    { fname: 'buscar', fn: T.buscar, right: 'if (x == raiz->dato) return 1;', wrong: ['if (x != raiz->dato) return 1;', 'if (x < raiz->dato) return 1;', 'if (x > raiz->dato) return 1;'], why: `al llegar al nodo con el dato, la búsqueda termina con éxito: devuelve 1`, body: searches },
  ];
  const normal: Case[] = [
    { fname: 'minimo', fn: T.minimo, right: 'return minimo(raiz->izq);', wrong: ['return minimo(raiz->der);', 'return raiz->dato;', 'return minimo(raiz);'], why: `el mínimo está siempre a la izquierda: se baja por ${c('raiz->izq')} hasta el nodo que ya no tiene hijo izquierdo`, body: () => ['printf("%d\\n", minimo(raiz));'] },
    { fname: 'maximo', fn: T.maximo, right: 'return maximo(raiz->der);', wrong: ['return maximo(raiz->izq);', 'return raiz->dato;', 'return raiz->der->dato;'], why: `si el nodo tiene hijo derecho, hay datos mayores: el máximo se busca bajando siempre a la derecha hasta el nodo sin hijo derecho`, body: () => ['printf("%d\\n", maximo(raiz));'] },
    { fname: 'rango', fn: T.rango, right: 'if (a <= raiz->dato && raiz->dato <= b) printf("%d ", raiz->dato);', wrong: ['if (a < raiz->dato && raiz->dato < b) printf("%d ", raiz->dato);', 'if (a <= raiz->dato || raiz->dato <= b) printf("%d ", raiz->dato);', 'if (a <= raiz->dato && raiz->dato < b) printf("%d ", raiz->dato);'], why: `se imprimen los datos entre ${c('a')} y ${c('b')}, incluidos los extremos: las dos condiciones a la vez (${c('&&')})`, body: (r, ins) => { const [a, b] = between(r, ins); return [`rango(raiz, ${a}, ${b});`, 'printf("\\n");']; } },
    { fname: 'rango', fn: T.rango, right: 'if (a < raiz->dato) rango(raiz->izq, a, b);', wrong: ['if (a < raiz->dato) rango(raiz->der, a, b);', 'if (a < raiz->dato) printf("%d ", raiz->dato);', 'if (a < raiz->dato) return;'], why: `si ${c('a')} es menor que el dato del nodo, puede haber datos del rango en el subárbol izquierdo (ahí están los menores): hay que bajar por él antes de imprimir el nodo`, body: (r, ins) => { const [a, b] = between(r, ins); return [`rango(raiz, ${a}, ${b});`, 'printf("\\n");']; } },
  ];
  const cr = `int contarRango(struct Nodo *raiz, int a, int b) {
  if (raiz == NULL) return 0;
  if (raiz->dato < a) return contarRango(raiz->der, a, b);
  if (raiz->dato > b) return contarRango(raiz->izq, a, b);
  return 1 + contarRango(raiz->izq, a, b) + contarRango(raiz->der, a, b);
}`;
  const mid: Case[] = [
    { fname: 'insertar', fn: T.insertarSin, insert: true, right: 'else if (x > raiz->dato) raiz->der = insertar(raiz->der, x);', wrong: ['else if (x >= raiz->dato) raiz->der = insertar(raiz->der, x);', 'else if (x < raiz->dato) raiz->der = insertar(raiz->der, x);', 'else if (x == raiz->dato) raiz->der = insertar(raiz->der, x);'], why: `solo se baja a la derecha si el dato es mayor: si es igual no entra a ningún if y el repetido no se inserta`, extra: [T.preorden], ins: withDups, body: () => pr },
    { fname: 'contarRango', fn: cr, right: 'if (raiz->dato < a) return contarRango(raiz->der, a, b);', wrong: ['if (raiz->dato < a) return 1;', 'if (raiz->dato < a) return 0;', 'if (raiz->dato < a) return 1 + contarRango(raiz->der, a, b);'], why: `si el nodo es menor que ${c('a')}, él y todo su subárbol izquierdo quedan fuera del rango; solo pueden estar en el derecho`, body: (r, ins) => { const [a, b] = between(r, ins); return [`printf("%d\\n", contarRango(raiz, ${a}, ${b}));`]; } },
    { fname: 'contarRango', fn: cr, right: 'return 1 + contarRango(raiz->izq, a, b) + contarRango(raiz->der, a, b);', wrong: ['return contarRango(raiz->izq, a, b) + contarRango(raiz->der, a, b);', 'return 1 + contarRango(raiz->izq, a, b);', 'return 1 + contarRango(raiz->der, a, b);'], why: `el nodo está en el rango: cuenta 1 y puede haber más en los dos subárboles`, body: (r, ins) => { const s = ins.slice().sort((x, y) => x - y); const i = r.int(0, Math.max(0, s.length - 4)); const [a, b] = [s[i], s[Math.min(s.length - 1, i + r.int(3, 4))]]; return [`printf("%d\\n", contarRango(raiz, ${a}, ${b}));`]; } },
    { fname: 'eliminar', fn: T.eliminar, right: 'raiz->izq = eliminar(raiz->izq, x);', wrong: ['raiz = eliminar(raiz->izq, x);', 'raiz->izq = NULL;', 'raiz->izq = eliminar(raiz->izq, raiz->dato);'], why: `si el dato es menor, está en el subárbol izquierdo: se elimina allí y se engancha lo que regresa la llamada en ${c('raiz->izq')}`, extra: [T.minimo, T.preorden], body: (r, ins) => { const s = ins.slice().sort((a, b) => a - b); return [`raiz = eliminar(raiz, ${s[r.int(0, 1)]});`, ...pr]; } },
  ];
  // Eliminar: el dato que se quita se elige para que las opciones incorrectas den salidas distintas.
  const delWith = (pick: (n: BstNode) => boolean) => (r: Rng, ins: number[]) => { const t = bstOf(ins); const ok = ins.filter(v => pick(find(t, v)!)); return ok.length ? [`raiz = eliminar(raiz, ${r.pick(ok)});`, ...pr] : null; };
  const full = (n: BstNode | null) => !!n && !!n.l && !!n.r;
  /** Un orden de inserción cuyo árbol tiene algún nodo que cumple `ok` (si no aparece, el último intento; `body` lo descarta). */
  const insWhere = (ok: (n: BstNode) => boolean) => (r: Rng) => {
    let s: number[] = [];
    for (let k = 0; k < 60; k++) { s = seq(r, r.int(6, 7), 3, 4); const t = bstOf(s); if (s.some(v => ok(find(t, v)!))) break; }
    return s;
  };
  const hard: Case[] = [
    { fname: 'eliminar', fn: T.eliminar, right: 'raiz->dato = minimo(raiz->der);', wrong: ['raiz->dato = minimo(raiz->izq);', 'raiz->dato = raiz->der->dato;', 'raiz->dato = x;'], why: `un nodo con dos hijos toma el dato de su sucesor, el mínimo de su subárbol derecho: así todo lo de la izquierda sigue siendo menor y lo de la derecha, mayor`, extra: [T.minimo, T.preorden], ins: insWhere(n => full(n) && !!n.r!.l), body: delWith(n => full(n) && !!n.r!.l) },
    { fname: 'eliminar', fn: T.eliminar, right: 'raiz->der = eliminar(raiz->der, raiz->dato);', wrong: ['raiz->der = eliminar(raiz->der, x);', 'raiz->der = NULL;', 'raiz->der = eliminar(raiz->der, raiz->der->dato);'], why: `después de copiar el dato del sucesor hay que quitar ese nodo, que está en el subárbol derecho, y enganchar lo que queda en ${c('raiz->der')}`, extra: [T.minimo, T.preorden], ins: insWhere(n => full(n) && !!n.r!.l), body: delWith(n => full(n) && !!n.r!.l) },
    { fname: 'eliminar', fn: T.eliminar, right: 'struct Nodo *d = raiz->der;', wrong: ['struct Nodo *d = raiz->izq;', 'struct Nodo *d = raiz->der->der;', 'struct Nodo *d = raiz->der->izq;'], why: `sin hijo izquierdo, el nodo se reemplaza por su subárbol derecho completo: se guarda antes de liberar el nodo y se regresa`, extra: [T.minimo, T.preorden], ins: insWhere(n => !n.l && full(n.r)), body: delWith(n => !n.l && full(n.r)) },
    { fname: 'eliminar', fn: T.eliminar, right: 'struct Nodo *i = raiz->izq;', wrong: ['struct Nodo *i = raiz->der;', 'struct Nodo *i = raiz->izq->izq;', 'struct Nodo *i = raiz->izq->der;'], why: `sin hijo derecho, el nodo se reemplaza por su subárbol izquierdo completo`, extra: [T.minimo, T.preorden], ins: insWhere(n => !!n.l && !n.r && full(n.l)), body: delWith(n => !!n.l && !n.r && full(n.l)) },
  ];
  return d === 0 ? basic : d === 1 ? normal : d === 2 ? mid : hard;
}

function bsLineEx(base: Base, r: Rng, d: number): Exercise | null {
  const lc = r.pick(bsCases(d));
  if (!lc.fn.includes(lc.right)) throw new Error(`bs-line: ${lc.fname} no contiene ${lc.right}`);
  const ins = lc.ins ? lc.ins(r) : seq(r, r.int(6, 7), 3, 4);
  const body = lc.body(r, ins);
  if (!body) return null;
  const cands = [lc.right, ...r.shuffle(lc.wrong)];
  const progs = cands.map(l => {
    const f = lc.fn.replace(lc.right, l);
    return fromC(lc.insert ? treeSrc(lc.extra ?? [], ins, body, f) : treeSrc([...(lc.extra ?? []), f], ins, body));
  });
  const e = lineChoice(r, progs);
  if (!e) return null;
  return lineExerciseOf(base, e, {
    fname: lc.fname, why: lc.why,
    intro: 'En un árbol de búsqueda los menores están a la izquierda y los mayores a la derecha: insertar, buscar y eliminar bajan por un solo camino comparando con cada nodo.',
    hints: ['Dibuja el árbol con las inserciones de main.', 'Prueba cada opción: ¿baja por el lado correcto? ¿engancha lo que regresa la llamada?'],
  });
}

function bsLineAt(base: Base, r: Rng, d: number): Exercise {
  for (let i = 0; ; i++) { const ex = bsLineEx(base, r, d); if (ex) return ex; if (i > 200) throw new Error('bs-line sin opciones'); }
}

export const bsLine: Generator = {
  id: 'bs-line',
  topic: 'bst',
  title: 'Completar el árbol de búsqueda',
  description: 'Elegir la línea que falta en una función de un árbol binario de búsqueda para que el programa imprima una salida dada, con las opciones en el lenguaje de la pestaña: enganchar la llamada en insertar y el paso de buscar (básico); el mínimo, el máximo e imprimir un rango (normal); insertar sin repetidos, contar en un rango con poda y bajar en eliminar (intermedio); los casos de eliminar: el sucesor de un nodo con dos hijos y el subárbol que reemplaza a un nodo con un hijo (difícil).',
  generate(r, d, seed) { return bsLineAt(meta(this, seed, d), r, d); },
  generateBasic(r, seed) { return bsLineAt(meta(this, seed, 1), r, 0); },
};

// ── bs-write ──────────────────────────────────────────────────────────────────────────────────────

type TaskFn = (r: Rng) => Task;
const S = (r: Rng, n: number) => seq(r, n, 3, 4);
const sortedOf = (r: Rng, n: number) => seq(r, n, 1, 9).sort((a, b) => a - b);

const wBuscar: TaskFn = r => {
  const xs = S(r, 6);
  return {
    fn: 'buscar', ret: 'int', params: [TP('raiz'), TI('x')], mode: 'ret', structs: TNODOS,
    what: `regresa 1 si el dato ${c('x')} está en el árbol de búsqueda ${c('raiz')} y 0 si no. Aprovecha el orden: baja por un solo camino.`,
    sol: `${TDEF}int buscar(struct Nodo *raiz, int x) {\n  if (raiz == NULL) return 0;\n  if (x == raiz->dato) return 1;\n  if (x < raiz->dato) return buscar(raiz->izq, x);\n  return buscar(raiz->der, x);\n}`,
    tests: () => treeTests(r, [[xs, xs[xs.length - 1]], [xs, 20], [S(r, 7), xs[0]]], [[[], 5], [[5], 5], [[5], 4], [xs, xs[0]], [sortedOf(r, 4), 0]]),
    idea: `Si el árbol está vacío, el dato no está. Si es el de la raíz, sí. Si es menor, solo puede estar en el subárbol izquierdo; si es mayor, en el derecho: cada paso descarta la mitad del árbol (si está equilibrado).`,
    hints: ['Compara con raiz->dato y baja por un solo lado.', 'El árbol vacío no contiene nada.'],
  };
};
const wMinimo: TaskFn = r => ({
  fn: 'minimo', ret: 'int', params: [TP('raiz')], mode: 'ret', structs: TNODOS,
  what: `regresa el menor dato del árbol de búsqueda ${c('raiz')}, que tiene al menos un nodo.`,
  sol: `${TDEF}int minimo(struct Nodo *raiz) {\n  if (raiz == NULL) return -1;\n  if (raiz->izq == NULL) return raiz->dato;\n  return minimo(raiz->izq);\n}`,
  tests: () => treeTests(r, [[S(r, 6)], [S(r, 7)], [S(r, 5)]], [[[r.int(1, 9)]], [sortedOf(r, 4)], [sortedOf(r, 4).reverse()]]),
  idea: `En un árbol de búsqueda, los menores están a la izquierda: el mínimo es el nodo al que se llega bajando siempre por ${c('izq')} hasta que ya no hay hijo izquierdo.`,
  hints: ['Si no hay hijo izquierdo, la raíz es el mínimo.', 'No hace falta ver el subárbol derecho.'],
});
const wMaximo: TaskFn = r => ({
  fn: 'maximo', ret: 'int', params: [TP('raiz')], mode: 'ret', structs: TNODOS,
  what: `regresa el mayor dato del árbol de búsqueda ${c('raiz')}, que tiene al menos un nodo.`,
  sol: `${TDEF}int maximo(struct Nodo *raiz) {\n  if (raiz == NULL) return -1;\n  if (raiz->der == NULL) return raiz->dato;\n  return maximo(raiz->der);\n}`,
  tests: () => treeTests(r, [[S(r, 6)], [S(r, 7)], [S(r, 5)]], [[[r.int(1, 9)]], [sortedOf(r, 4)], [sortedOf(r, 4).reverse()]]),
  idea: `Los mayores están a la derecha: el máximo es el nodo al que se llega bajando siempre por ${c('der')} hasta que ya no hay hijo derecho.`,
  hints: ['Si no hay hijo derecho, la raíz es el máximo.', 'Un árbol torcido a la izquierda tiene el máximo en la raíz.'],
});
const wInsertar: TaskFn = r => {
  const xs = S(r, 5);
  return {
    fn: 'insertar', ret: 'P', params: [TP('raiz'), TI('x')], mode: 'ret', structs: TNODOS,
    what: `inserta el dato ${c('x')} en el árbol de búsqueda ${c('raiz')} (en un nodo nuevo, como hoja; si ya está, va a la derecha) y regresa la raíz (que cambia si el árbol estaba vacío).`,
    sol: `${TDEF}${TMAKE}struct Nodo *insertar(struct Nodo *raiz, int x) {\n  if (raiz == NULL) return crearNodo(x, NULL, NULL);\n  if (x < raiz->dato) raiz->izq = insertar(raiz->izq, x);\n  else raiz->der = insertar(raiz->der, x);\n  return raiz;\n}`,
    tests: () => treeTests(r, [[xs, 20], [xs, 0], [S(r, 6), r.int(1, 19)]], [[[], 7], [[5], 3], [[5], 5], [xs, xs[2]]]),
    idea: `El árbol vacío se vuelve un nodo nuevo (la nueva raíz). Si no, el dato baja al subárbol que le toca y lo que regresa la llamada se engancha en ${c('raiz->izq')} o ${c('raiz->der')}; la raíz no cambia.`,
    hints: ['Caso base: regresa el nodo nuevo.', 'raiz->izq = insertar(raiz->izq, x) engancha el nodo nuevo.'],
  };
};
const wRango: TaskFn = r => {
  const xs = S(r, 7);
  const s = xs.slice().sort((a, b) => a - b);
  return {
    fn: 'contarRango', ret: 'int', params: [TP('raiz'), TI('a'), TI('b')], mode: 'ret', structs: TNODOS,
    what: `regresa cuántos datos del árbol de búsqueda ${c('raiz')} están entre ${c('a')} y ${c('b')}, incluidos ellos (${c('a <= b')}).`,
    sol: `${TDEF}int contarRango(struct Nodo *raiz, int a, int b) {\n  if (raiz == NULL) return 0;\n  if (raiz->dato < a) return contarRango(raiz->der, a, b);\n  if (raiz->dato > b) return contarRango(raiz->izq, a, b);\n  return 1 + contarRango(raiz->izq, a, b) + contarRango(raiz->der, a, b);\n}`,
    tests: () => treeTests(r, [[xs, s[1], s[4]], [xs, s[2] + 1, 20], [S(r, 6), 0, 10]], [[[], 1, 9], [[5], 5, 5], [xs, s[3], s[3]], [xs, 30, 40]]),
    idea: `Si el nodo es menor que ${c('a')}, él y su subárbol izquierdo quedan fuera: se cuenta solo en el derecho (y al revés si es mayor que ${c('b')}). Si está en el rango, cuenta 1 más lo de los dos subárboles.`,
    hints: ['Los extremos cuentan: a <= dato <= b.', 'Puedes podar: un nodo menor que a no tiene nada útil a su izquierda.'],
  };
};
const wNivelDe: TaskFn = r => {
  const xs = S(r, 7);
  return {
    fn: 'nivelDe', ret: 'int', params: [TP('raiz'), TI('x')], mode: 'ret', structs: TNODOS,
    what: `regresa en qué nivel del árbol de búsqueda ${c('raiz')} está el dato ${c('x')} (la raíz está en el nivel 1, sus hijos en el 2…) y 0 si no está.`,
    sol: `${TDEF}int nivelDe(struct Nodo *raiz, int x) {\n  if (raiz == NULL) return 0;\n  if (x == raiz->dato) return 1;\n  int n;\n  if (x < raiz->dato) n = nivelDe(raiz->izq, x);\n  else n = nivelDe(raiz->der, x);\n  if (n == 0) return 0;\n  return n + 1;\n}`,
    tests: () => treeTests(r, [[xs, xs[xs.length - 1]], [xs, xs[1]], [xs, 20]], [[[], 3], [[5], 5], [xs, xs[0]], [sortedOf(r, 4), 0]]),
    idea: `Se busca como siempre, bajando por un solo lado; cada nivel que se baja suma 1. Si la búsqueda llega a NULL, el dato no está y hay que regresar 0 (no sumarle 1).`,
    hints: ['La raíz está en el nivel 1.', 'Si el subárbol devuelve 0, regresa 0.'],
  };
};
const wEliminar: TaskFn = r => {
  const xs = S(r, 7);
  const t = bstOf(xs)!;
  const two = xs.filter(v => kids(find(t, v)!) === 2);
  const leaf = xs.filter(v => kids(find(t, v)!) === 0);
  const one = xs.filter(v => kids(find(t, v)!) === 1);
  return {
    fn: 'eliminar', ret: 'P', params: [TP('raiz'), TI('x')], mode: 'ret', structs: TNODOS, alloc: false,
    what: `quita del árbol de búsqueda ${c('raiz')} el nodo con el dato ${c('x')} (liberándolo) y regresa la raíz del árbol que queda; si ${c('x')} no está, el árbol no cambia. Un nodo con dos hijos toma el dato de su sucesor (el mínimo de su subárbol derecho), y se quita ese otro nodo.`,
    sol: `${TDEF}int minimo(struct Nodo *raiz) {\n  if (raiz == NULL) return -1;\n  if (raiz->izq == NULL) return raiz->dato;\n  return minimo(raiz->izq);\n}\n\nstruct Nodo *eliminar(struct Nodo *raiz, int x) {\n  if (raiz == NULL) return NULL;\n  if (x < raiz->dato) raiz->izq = eliminar(raiz->izq, x);\n  else if (x > raiz->dato) raiz->der = eliminar(raiz->der, x);\n  else {\n    if (raiz->izq == NULL) {\n      struct Nodo *d = raiz->der;\n      free(raiz);\n      return d;\n    }\n    if (raiz->der == NULL) {\n      struct Nodo *i = raiz->izq;\n      free(raiz);\n      return i;\n    }\n    raiz->dato = minimo(raiz->der);\n    raiz->der = eliminar(raiz->der, raiz->dato);\n  }\n  return raiz;\n}`,
    tests: () => treeTests(r, [[xs, two.length ? r.pick(two) : xs[0]], [xs, leaf.length ? r.pick(leaf) : xs[1]], [xs, one.length ? r.pick(one) : xs[2]]], [[[], 4], [[5], 5], [xs, 20], [xs, xs[0]], [[5, 3], 5], [[5, 8], 5]]),
    idea: `Se baja como en buscar, enganchando lo que regresa la llamada. Al encontrar el nodo: sin hijo izquierdo, se libera y se regresa su subárbol derecho (y al revés); con dos hijos, toma el dato del mínimo de su subárbol derecho y se elimina ese dato del subárbol derecho.`,
    hints: ['Tres casos: sin hijo izquierdo, sin hijo derecho, con los dos.', 'Guarda el hijo antes de liberar el nodo.'],
  };
};
const wEliminarMin: TaskFn = r => ({
  fn: 'eliminarMinimo', ret: 'P', params: [TP('raiz')], mode: 'ret', structs: TNODOS, alloc: false,
  what: `quita (y libera) el nodo con el menor dato del árbol de búsqueda ${c('raiz')} y regresa la raíz del árbol que queda (${c('NULL')} si queda vacío o ya lo estaba).`,
  sol: `${TDEF}struct Nodo *eliminarMinimo(struct Nodo *raiz) {\n  if (raiz == NULL) return NULL;\n  if (raiz->izq == NULL) {\n    struct Nodo *d = raiz->der;\n    free(raiz);\n    return d;\n  }\n  raiz->izq = eliminarMinimo(raiz->izq);\n  return raiz;\n}`,
  tests: () => treeTests(r, [[S(r, 6)], [S(r, 7)], [S(r, 5)]], [[[]], [[r.int(1, 9)]], [sortedOf(r, 4)], [sortedOf(r, 4).reverse()]]),
  idea: `El mínimo es el nodo sin hijo izquierdo al que se llega bajando por la izquierda; puede tener un hijo derecho, que toma su lugar. Cada nodo del camino engancha lo que regresa la llamada en ${c('raiz->izq')}.`,
  hints: ['El mínimo puede tener hijo derecho: no lo pierdas.', 'Si la raíz no tiene hijo izquierdo, ella es el mínimo.'],
});
const wKesimo: TaskFn = r => {
  const xs = S(r, 7);
  return {
    fn: 'kesimo', ret: 'int', params: [TP('raiz'), TI('k')], mode: 'ret', structs: TNODOS,
    what: `regresa el ${c('k')}-ésimo menor dato del árbol de búsqueda ${c('raiz')} (con ${c('k = 1')}, el mínimo); ${c('k')} está entre 1 y el número de nodos.`,
    sol: `${TDEF}int contar(struct Nodo *raiz) {\n  if (raiz == NULL) return 0;\n  return 1 + contar(raiz->izq) + contar(raiz->der);\n}\n\nint kesimo(struct Nodo *raiz, int k) {\n  if (raiz == NULL) return -1;\n  int n = contar(raiz->izq);\n  if (k <= n) return kesimo(raiz->izq, k);\n  if (k == n + 1) return raiz->dato;\n  return kesimo(raiz->der, k - n - 1);\n}`,
    tests: () => treeTests(r, [[xs, 3], [xs, 6], [S(r, 6), 1]], [[[r.int(1, 9)], 1], [xs, 7], [sortedOf(r, 4), 2], [sortedOf(r, 4).reverse(), 4]]),
    idea: `En inorden los datos salen ordenados: el ${c('k')}-ésimo es el ${c('k')}-ésimo del inorden. Si el subárbol izquierdo tiene ${c('n')} nodos, con ${c('k <= n')} está allí; con ${c('k == n + 1')} es la raíz; si no, es el ${c('k - n - 1')}-ésimo del derecho.`,
    hints: ['Escribe una función auxiliar que cuente los nodos.', 'También sirve un inorden con un contador.'],
  };
};

const BS1 = [wBuscar, wMinimo, wMaximo];
const BS2 = [wInsertar, wRango, wNivelDe];
const BS3 = [wEliminar, wEliminarMin, wKesimo];

export const bsWrite: Generator = {
  id: 'bs-write',
  topic: 'bst',
  title: 'Escribir funciones de árboles de búsqueda',
  description: 'Escribir una función sobre un árbol binario de búsqueda, verificada con casos de prueba (árbol vacío, una hoja, árboles torcidos, datos que no están): buscar un dato, el mínimo y el máximo (normal); insertar, contar los datos de un rango y el nivel de un dato (intermedio); eliminar un dato (por su sucesor si tiene dos hijos), quitar el mínimo y el k-ésimo menor (difícil). En C y C++ se califica también que libere lo que quita.',
  basic: basicFns('buscar', 'minimo'),
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; i < 200; i++) {
      const t = r.pick(d === 1 ? BS1 : d === 2 ? BS2 : BS3)(r);
      const ex = writingExercise(base, r, t, TREE_GIVEN);
      if (ex) return ex;
    }
    throw new Error('bs-write: ninguna tarea dio un ejercicio');
  },
};

export const bstGenerators: readonly Generator[] = [bsTrace, bsLine, bsWrite];
