// Diagrama de la memoria con nodos (Programación 2, 0.60.0): dónde va cada nodo y su versión en texto. Los
// nodos se acomodan en filas siguiendo el primer enlace (una lista enlazada queda en una fila, de izquierda a
// derecha): cada fila empieza en el nodo al que apunta un apuntador (en el orden de las variables) y, al final,
// los nodos que ya nada alcanza (fugas). La interfaz lo dibuja como cajas y flechas (heap-diagram.ts); el modo
// sin interfaz y los lectores de pantalla usan el texto.
import type { HeapView } from '../types';

export interface HeapLayout {
  /** ids de los nodos de cada fila, en orden */
  rows: number[][];
  /** fila y columna de cada nodo */
  pos: Map<number, [number, number]>;
}

export function heapLayout(h: HeapView): HeapLayout {
  const byId = new Map(h.nodes.map(n => [n.id, n]));
  const rows: number[][] = [];
  const pos = new Map<number, [number, number]>();
  const chain = (start: number) => {
    const row: number[] = [];
    for (let q: number | null = start; q !== null && byId.has(q) && !pos.has(q); q = byId.get(q)!.links[0] ?? null) {
      pos.set(q, [rows.length, row.length]);
      row.push(q);
    }
    if (row.length) rows.push(row);
  };
  // Primero los apuntadores de la función actual, después los de las demás.
  for (const v of [...h.vars.filter(x => !x.fn), ...h.vars.filter(x => x.fn)]) if (typeof v.to === 'number') chain(v.to);
  // Nodos alcanzables desde otros nodos ya acomodados (enlaces que no son el primero).
  for (let changed = true; changed;) {
    changed = false;
    for (const n of h.nodes) if (pos.has(n.id)) for (const l of n.links.slice(1)) if (l !== null && byId.has(l) && !pos.has(l)) { chain(l); changed = true; }
  }
  // Los demás (fugas): primero los que no tienen quién los apunte.
  const pointed = new Set(h.nodes.flatMap(n => n.links.filter((l): l is number => l !== null)));
  for (const n of h.nodes) if (!pos.has(n.id) && !pointed.has(n.id)) chain(n.id);
  for (const n of h.nodes) if (!pos.has(n.id)) chain(n.id);
  return { rows, pos };
}

/** Un nodo como texto: «[3]» o, con varios campos, «[3|8]». */
export const nodeText = (h: HeapView, id: number) => `[${h.nodes.find(n => n.id === id)?.vals.join('|') ?? '?'}]`;

const varName = (v: HeapView['vars'][number]) => (v.fn ? `${v.name} (${v.fn})` : v.name);

/** El diagrama en texto: una línea por fila de nodos y una con los apuntadores. */
export function heapText(h: HeapView): string[] {
  if (isTree(h)) return treeText(h);
  const { rows } = heapLayout(h);
  const byId = new Map(h.nodes.map(n => [n.id, n]));
  const lines = rows.map(row => {
    const last = byId.get(row[row.length - 1])!;
    const nx = last.links[0];
    const tail = last.links.length === 0 ? '' : nx === null || nx === undefined ? ' → NULL' : ` → ${nodeText(h, nx)} (ya dibujado)`;
    const lost = row.every(id => byId.get(id)!.lost) ? '  (fuga: ya nada apunta a estos nodos)' : '';
    return row.map(id => nodeText(h, id)).join(' → ') + tail + lost;
  });
  const vars = h.vars.map(v => `${varName(v)} ${v.to === null ? '= NULL' : v.to === 'x' ? '→ nodo ya liberado (apuntador colgante)' : `→ ${nodeText(h, v.to)}`}`);
  return [...(lines.length ? lines : ['(no hay nodos)']), ...(vars.length ? [`Apuntadores: ${vars.join('; ')}`] : [])];
}

// ── Árboles (Programación 2, Unidad 4, 0.64.0) ─────────────────────────────────────────────────────
// Un nodo con dos enlaces (izq, der) se dibuja como árbol: cada nodo en la columna de su lugar en inorden y en
// el renglón de su profundidad, así que un árbol de búsqueda queda ordenado de izquierda a derecha.

/** ¿Los nodos tienen dos enlaces (izquierdo y derecho)? Entonces la memoria se dibuja como árbol. */
export const isTree = (h: Pick<HeapView, 'links'>) => h.links.length === 2;

export interface TreeLayout {
  /** columna (orden en inorden, con un hueco entre árboles) y profundidad de cada nodo */
  pos: Map<number, [number, number]>;
  /** raíces en orden: las que señalan los apuntadores y después las de los nodos que ya nada alcanza */
  roots: number[];
  /** enlaces a un nodo que ya se dibujó desde otro lado (dos enlaces al mismo nodo, a mitad de un cambio) */
  cross: [number, number, number][];
  cols: number;
  depth: number;
}

export function treeLayout(h: HeapView): TreeLayout {
  const byId = new Map(h.nodes.map(n => [n.id, n]));
  const pointed = new Set(h.nodes.flatMap(n => n.links.filter((l): l is number => l !== null && l !== n.id)));
  const pos = new Map<number, [number, number]>();
  const cross: [number, number, number][] = [];
  const roots: number[] = [];
  let col = 0, depth = 0;
  const walk = (id: number, d: number) => {
    const n = byId.get(id)!;
    pos.set(id, [-1, d]);
    depth = Math.max(depth, d);
    const [l, r] = n.links;
    const sub = (q: number | null | undefined, k: number) => {
      if (q === null || q === undefined || !byId.has(q)) return;
      if (pos.has(q)) cross.push([id, k, q]); else walk(q, d + 1);
    };
    sub(l, 0);
    pos.set(id, [col++, d]);
    sub(r, 1);
  };
  const tree = (id: number) => { if (pos.has(id)) return; if (roots.length) col++; roots.push(id); walk(id, 0); };
  // Primero los árboles que señalan los apuntadores (main antes que las funciones), después los demás.
  const vs = [...h.vars.filter(x => x.fn === 'main' || !x.fn), ...h.vars.filter(x => x.fn && x.fn !== 'main')];
  for (const v of vs) if (typeof v.to === 'number' && byId.has(v.to) && !pointed.has(v.to)) tree(v.to);
  for (const n of h.nodes) if (!pointed.has(n.id)) tree(n.id);
  // Lo que queda solo se alcanza desde sí mismo (un ciclo): se dibuja desde cualquiera de sus nodos.
  for (const n of h.nodes) tree(n.id);
  return { pos, roots, cross, cols: col, depth };
}

/**
 * Un árbol en una línea: la raíz y, entre paréntesis, sus subárboles izquierdo y derecho («5(3, 8(7, -))»); una
 * hoja es solo su dato y un subárbol vacío es «-». Es lo mismo que imprime imprimirArbol en los programas de prueba.
 */
export function treeShape(h: Pick<HeapView, 'nodes'>, id: number | null, seen = new Set<number>()): string {
  if (id === null) return '-';
  const n = h.nodes.find(x => x.id === id);
  if (!n || seen.has(id)) return '…';
  seen.add(id);
  const [l, r] = n.links;
  const v = n.vals[0];
  return l === null && r === null ? `${v}` : `${v}(${treeShape(h, l ?? null, seen)}, ${treeShape(h, r ?? null, seen)})`;
}

/** El árbol en texto: una línea por árbol, los apuntadores y, en un recorrido, los nodos ya visitados en orden. */
export function treeText(h: HeapView): string[] {
  const { roots } = treeLayout(h);
  const byId = new Map(h.nodes.map(n => [n.id, n]));
  const lines = roots.map(id => `${byId.get(id)!.lost ? 'Fuga (ya nada apunta a estos nodos): ' : 'Árbol: '}${treeShape(h, id)}`);
  const vars = h.vars.map(v => `${varName(v)} ${v.to === null ? '= NULL' : v.to === 'x' ? '→ nodo ya liberado (apuntador colgante)' : `→ ${nodeText(h, v.to)}`}`);
  const seen = h.seen?.length ? [`Visitados en orden: ${h.seen.filter(id => byId.has(id)).map(id => byId.get(id)!.vals[0]).join(', ')}`] : [];
  return [...(lines.length ? lines : ['(árbol vacío: no hay nodos)']), ...seen, ...(vars.length ? [`Apuntadores: ${vars.join('; ')}`] : [])];
}
