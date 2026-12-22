// Piezas comunes de Programación 2, Unidad 1 (memoria dinámica y listas enlazadas, desde 0.60.0): la estructura
// Nodo, constructores breves de programas con nodos, la lista como texto («3 → 5 → NULL»), el diagrama de la
// memoria en un momento del programa y las liberaciones del final.
import type { HeapView, Step } from '../types';
import {
  bin, decl, emit, int, NUL, nf, pcmp, pdecl, pl, pnew, print, pset, pv, free, run, step, v,
  type Expr, type HeapSnap, type PExpr, type Program, type Stmt, type StructDef,
} from '../programming/lang';
import { heapView } from '../programming/stepper';
import { parseProgram } from '../programming/parse';
import { nodeMakers } from '../programming/writing/lib';
import { c } from '../programming/shared';

export const NODO: StructDef = { name: 'Nodo', fields: ['dato'], links: ['sig'] };
export const STRUCTS = [NODO];
/** Nodo de un árbol binario (Unidad 4, 0.64.0): un dato y los enlaces a los subárboles izquierdo y derecho. */
export const ARBOL: StructDef = { name: 'Nodo', fields: ['dato'], links: ['izq', 'der'] };
export const k = (x: number) => int(x);

/** Nodo nuevo: crearNodo(dato, sig) en C, new Nodo{…} en C++, new Nodo(…) en Java, Nodo(…) en Python. */
export const nd = (dato: Expr | number, sig: PExpr | string = NUL): PExpr => pnew('Nodo', typeof dato === 'number' ? int(dato) : dato, typeof sig === 'string' ? pv(sig) : sig);
/** struct Nodo *name = init; */
export const P = (name: string, init?: PExpr | string): Stmt => pdecl('Nodo', name, init ?? NUL);
export const iff = (cnd: Expr, then: Stmt[], els?: Stmt[]): Stmt => ({ k: 'if', c: cnd, then, ...(els ? { els } : {}) });
export const whileS = (cnd: Expr, body: Stmt[]): Stmt => ({ k: 'while', c: cnd, body });
/** for (int i = from; i <= to; i++) */
export const forUp = (name: string, from: number, to: number, body: Stmt[]): Stmt => ({ k: 'for', init: decl('int', [name, int(from)]), c: bin('<=', v(name), int(to)), upd: step(name), body });
/** Recorrido: for (struct Nodo *p = from; p != NULL; p = p->sig) */
export const trav = (p: string, from: string, body: Stmt[]): Stmt => ({ k: 'for', init: pdecl('Nodo', p, pv(from)), c: pcmp(p, '!='), upd: pset(p, pl(p, 'sig')), body });
/** Imprime los datos de la lista separados por espacios y un salto de línea. */
export const printList = (cab: string, p = 'p'): Stmt[] => [trav(p, cab, [print(false, nf(p, 'dato'), ' ')]), print(true)];
/** Libera toda la lista: while (cab != NULL) { aux = cab; cab = cab->sig; free(aux); } */
export const freeList = (cab: string, aux = 'aux'): Stmt => whileS(pcmp(cab, '!='), [P(aux, cab), pset(cab, pl(cab, 'sig')), free(aux)]);
/** Construye la lista insertando cada valor al inicio: cab = crearNodo(x, cab). */
export const pushAll = (cab: string, xs: number[]): Stmt[] => xs.map(x => pset(cab, nd(x, cab)));

/** La lista como texto: «3 → 5 → NULL» (o solo «NULL»). */
export const listText = (xs: number[]) => [...xs.map(String), 'NULL'].join(' → ');

/** Código en C de una instrucción, en una línea. */
export const lineC = (s: Stmt) => emit([s], 'c', false).split('\n')[0].replace(/ \{$/, '');

/**
 * La memoria como texto breve: una entrada por apuntador con la cadena de nodos que alcanza («p → [5] → [3] →
 * NULL») y, al final, los nodos que ya nada alcanza. `dangling`: un apuntador a un nodo liberado.
 */
export function memText(h: HeapSnap): string {
  const byId = new Map(h.nodes.map(n => [n.id, n]));
  const chain = (start: number | null) => {
    const out: string[] = [];
    const seen = new Set<number>();
    for (let q = start; q !== null; q = byId.get(q)?.links[0] ?? null) {
      if (seen.has(q) || !byId.has(q)) { out.push('…'); return out.join(' → '); }
      seen.add(q); out.push(`[${byId.get(q)!.vals[0]}]`);
    }
    return [...out, 'NULL'].join(' → ');
  };
  const parts = h.vars.filter(x => !x.fn).map(x => `${x.name} → ${x.to === 'x' ? 'nodo liberado' : chain(x.to)}`);
  const lost = h.nodes.filter(n => n.lost);
  if (lost.length) parts.push(`sin apuntador: ${lost.map(n => `[${n.vals[0]}]`).join(', ')}`);
  return parts.join('; ');
}

/** Memoria después de cada instrucción de main (en el orden de `main`). */
export function snaps(p: Program): HeapSnap[] {
  return run(p).mem.map(m => m.heap ?? { nodes: [], vars: [] });
}

/** Un paso con el diagrama de la memoria (cajas y flechas). */
export const heapStep = (text: string, p: Program, h: HeapSnap): Step => ({ text, heap: heapView(p, h) });
export const viewOf = (p: Program, h: HeapSnap): HeapView => heapView(p, h);

/**
 * Tabla «instrucción → memoria» para las instrucciones de main de `from` a `to` (sin las impresiones ni las
 * liberaciones del final).
 */
export function memRows(main: Stmt[], hs: HeapSnap[], from = 0, to = main.length): string[][] {
  const rows: string[][] = [];
  for (let i = from; i < to; i++) {
    const s = main[i];
    if (s.k === 'print') continue;
    // (0.86.0) Un apuntador por renglón: en una línea, con tres cadenas la tabla no cabía en un teléfono.
    rows.push([c(lineC(s)), memText(hs[i]).split('; ').join('\n\n')]);
  }
  return rows;
}

/**
 * Liberaciones del final (en C): cada nodo que todavía se alcanza desde un apuntador de main, por el camino más
 * corto (p, p->sig, p->sig->sig…), empezando por el más lejano de cada cadena para que el camino siga siendo válido.
 */
export function freesFor(h: HeapSnap): Stmt[] {
  const byId = new Map(h.nodes.map(n => [n.id, n]));
  const done = new Set<number>();
  const out: Stmt[] = [];
  for (const x of h.vars) {
    if (x.fn || typeof x.to !== 'number') continue;
    const path: { id: number; e: PExpr }[] = [];
    let e: PExpr = pv(x.name);
    for (let q: number | null = x.to; q !== null && byId.has(q) && !done.has(q) && !path.some(y => y.id === q); q = byId.get(q)!.links[0]) {
      path.push({ id: q, e });
      e = pl(e, 'sig');
    }
    for (const y of path.reverse()) { out.push(free(y.e)); done.add(y.id); }
  }
  return out;
}

/** Salida de un programa sin el salto de línea final (null si falla). */
export function outOf(p: Program): string | null {
  try { return run(p).out.replace(/\n+$/, ''); } catch { return null; }
}

/** Programa con la estructura Nodo. */
export const prog = (main: Stmt[], funcs: Program['funcs'] = []): Program => ({ structs: STRUCTS, funcs, main });

/** Nota sobre la memoria en Java, Python y Rust (para los enunciados que hablan de free). */
export const GC_NOTE = `En Java y Python la memoria de un nodo se libera sola cuando ya nada lo apunta (recolector de basura), y en Rust cuando su dueño deja de existir: ahí no se escribe ${c('free')} ni ${c('delete')}.`;

/**
 * Programa a partir de su texto en C (Programación 2, desde 0.62.0): las funciones y, como main, el cuerpo de
 * `void programa(void)` (el lector de código no ejecuta main). crearNodo(x, sig) se vuelve un nodo nuevo, que
 * cada lenguaje escribe a su manera. El texto debe definir struct Nodo y crearNodo si usa nodos.
 */
export function fromC(src: string): Program {
  const fs = nodeMakers(parseProgram(src, 'c').funcs);
  const m = fs.find(f => f.name === 'programa');
  if (!m) throw new Error('fromC: falta void programa(void)');
  return { ...(/struct Nodo/.test(src) ? { structs: /struct Nodo \*izq;/.test(src) ? [ARBOL] : STRUCTS } : {}), funcs: fs.filter(f => f !== m), main: m.body };
}

/** Encabezado en C para fromC: la estructura Nodo y crearNodo. */
export const NODO_C = `struct Nodo { int dato; struct Nodo *sig; };
struct Nodo *crearNodo(int dato, struct Nodo *sig) { struct Nodo *n = malloc(sizeof(struct Nodo)); n->dato = dato; n->sig = sig; return n; }
`;
/** Encabezado en C para fromC con árboles: la estructura Nodo con izq y der, y crearNodo. */
export const ARBOL_C = `struct Nodo { int dato; struct Nodo *izq; struct Nodo *der; };
struct Nodo *crearNodo(int dato, struct Nodo *izq, struct Nodo *der) { struct Nodo *n = malloc(sizeof(struct Nodo)); n->dato = dato; n->izq = izq; n->der = der; return n; }
`;
/** Instrucciones en C que construyen la lista `cab` con los datos dados (en ese orden, desde la cabeza). */
export const buildC = (xs: number[], cab = 'cab') => [`struct Nodo *${cab} = NULL;`, ...[...xs].reverse().map(x => `${cab} = crearNodo(${x}, ${cab});`)].join('\n');
/** Instrucciones en C que liberan la lista `cab`. */
export const freeC = (cab = 'cab') => `while (${cab} != NULL) { struct Nodo *aux = ${cab}; ${cab} = ${cab}->sig; free(aux); }`;
