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
