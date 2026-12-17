// Diagrama de cajas y flechas de la memoria con nodos (Programación 2, 0.60.0): cada nodo es una caja con sus
// campos enteros y una casilla por enlace, de la que sale una flecha al nodo siguiente (o «NULL»); encima de
// cada nodo, los apuntadores que lo señalan. En rojo y punteados, los nodos que ya nada alcanza (fuga); los
// apuntadores a nodos liberados (colgantes) y los que valen NULL se listan debajo. Con el paso anterior,
// marca en verde los nodos y enlaces que acaban de cambiar. Desde 0.64.0, los nodos con dos enlaces (izq, der) se
// dibujan como árbol (treeSvg): círculos por profundidad, el nodo de la llamada actual resaltado, los de las
// llamadas que esperan con un aro tenue y, en un recorrido, el orden en que se visitó (imprimió) cada nodo.
import type { HeapView } from '../../domain/types';
import { heapLayout, heapText, isTree, treeLayout, treeText } from '../../domain/programming/heap-view';

/** Escapa texto para SVG/HTML (sin importar KaTeX: las pruebas cargan este módulo). */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let uid = 0;
const CW = 34, LW = 22, BH = 30, GAP = 40, LBL = 16, PAD = 6;

export function heapSvg(h: HeapView, prev?: HeapView | null): string {
  if (isTree(h)) return treeSvg(h, prev);
  const id = `hp${++uid}`;
  const { rows, pos } = heapLayout(h);
  const byId = new Map(h.nodes.map(n => [n.id, n]));
  const nf = Math.max(1, h.fields.length), nl = Math.max(1, h.links.length);
  const NW = nf * CW + nl * LW;
  const old = new Map((prev?.nodes ?? []).map(n => [n.id, n]));
  // Apuntadores sobre cada nodo.
  const over = new Map<number, string[]>();
  for (const v of h.vars) if (typeof v.to === 'number' && byId.has(v.to)) over.set(v.to, [...(over.get(v.to) ?? []), v.fn ? `${v.name} (${v.fn})` : v.name]);
  const rowTop: number[] = [];
  let y = PAD;
  rows.forEach(r => {
    const labels = Math.max(0, ...r.map(i => over.get(i)?.length ?? 0));
    rowTop.push(y + labels * LBL + (labels ? 10 : 0));
    y = rowTop[rowTop.length - 1] + BH + (r.some(i => byId.get(i)!.lost) ? 22 : 12);
  });
  const X = (c: number) => PAD + c * (NW + GAP);
  const width = Math.max(140, PAD * 2 + Math.max(0, ...rows.map(r => r.length)) * (NW + GAP) + 10);
  const parts: string[] = [];
  const arrow = (d: string, ch: boolean) => `<path class="hp-arrow${ch ? ' ch' : ''}" d="${d}" marker-end="url(#${id}a)"/>`;
  rows.forEach((r, ri) => r.forEach((nid, ci) => {
    const n = byId.get(nid)!, o = old.get(nid);
    const x = X(ci), top = rowTop[ri];
    const isNew = !!prev && !o;
    const cls = `hp-node${n.lost ? ' lost' : ''}${isNew ? ' ch' : ''}`;
    parts.push(`<rect class="${cls}" x="${x}" y="${top}" width="${NW}" height="${BH}" rx="3"/>`);
    n.vals.forEach((val, k) => {
      const cx = x + k * CW;
      if (k) parts.push(`<line class="hp-sep" x1="${cx}" y1="${top}" x2="${cx}" y2="${top + BH}"/>`);
      const chv = !!prev && (!o || o.vals[k] !== val);
      parts.push(`<text class="hp-val${chv ? ' ch' : ''}" x="${cx + CW / 2}" y="${top + BH / 2 + 4}" text-anchor="middle">${esc(val)}</text>`);
    });
    n.links.forEach((l, k) => {
      const lx = x + nf * CW + k * LW;
      parts.push(`<line class="hp-sep" x1="${lx}" y1="${top}" x2="${lx}" y2="${top + BH}"/>`);
      const sx = lx + LW / 2, sy = top + BH / 2;
      const chl = !!prev && !!o && o.links[k] !== l;
      if (l === null) {
        // NULL: una diagonal en la casilla y, si es el último de su fila, el texto «NULL».
        parts.push(`<line class="hp-null" x1="${lx + 3}" y1="${top + BH - 3}" x2="${lx + LW - 3}" y2="${top + 3}"/>`);
        if (ci === r.length - 1 && k === 0) parts.push(arrow(`M${sx} ${sy}H${x + NW + GAP - 30}`, chl), `<text class="hp-nul" x="${x + NW + GAP - 27}" y="${sy + 4}">NULL</text>`);
        return;
      }
      parts.push(`<circle class="hp-dot" cx="${sx}" cy="${sy}" r="3"/>`);
      const tp = pos.get(l);
      if (!tp) return;
      const [tr, tc] = tp;
      const tx = X(tc), ty = rowTop[tr];
      if (tr === ri && tc === ci + 1) { parts.push(arrow(`M${sx} ${sy}H${tx - 1}`, chl)); return; }
      // A otro lugar. En la misma fila (hacia atrás): una curva por debajo que llega al borde inferior del destino.
      // A una fila de abajo: llega al borde superior; a una de arriba, al inferior. Los puntos de control quedan
      // fuera de las cajas para que la punta de la flecha no tape los datos.
      const mx = tx + NW / 2;
      if (tr === ri) { const cy = ty + BH + 26; parts.push(arrow(`M${sx} ${sy}C${sx} ${cy} ${mx} ${cy} ${mx} ${ty + BH + 1}`, chl)); return; }
      if (tr > ri) { parts.push(arrow(`M${sx} ${sy}C${sx} ${top + BH + 24} ${mx} ${ty - 24} ${mx} ${ty - 1}`, chl)); return; }
      parts.push(arrow(`M${sx} ${sy}C${sx} ${top - 24} ${mx} ${ty + BH + 24} ${mx} ${ty + BH + 1}`, chl));
    });
    if (n.lost) parts.push(`<text class="hp-lost" x="${x + NW / 2}" y="${top + BH + 15}" text-anchor="middle">fuga</text>`);
    (over.get(nid) ?? []).forEach((name, k, all) => {
      const ly = top - 10 - (all.length - 1 - k) * LBL;
      parts.push(`<text class="hp-var" x="${x + 4}" y="${ly}">${esc(name)}</text>`);
    });
    if (over.get(nid)?.length) parts.push(arrow(`M${x + 10} ${top - 8}V${top - 1}`, false));
  }));
  const height = Math.max(y, 24) + 4;
  const svg = rows.length
    ? `<svg viewBox="0 0 ${width} ${height}" width="${width}" class="hp-svg" role="img" aria-label="${esc(heapText(h).join('. '))}"><defs><marker id="${id}a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="hp-head"/></marker></defs>${parts.join('')}</svg>`
    : '<p class="hp-empty">No hay nodos en el montón.</p>';
  const loose = h.vars.filter(v => typeof v.to !== 'number' || !byId.has(v.to));
  const list = loose.length
    ? `<ul class="hp-loose">${loose.map(v => `<li><code>${esc(v.fn ? `${v.name} (${v.fn})` : v.name)}</code> ${v.to === null ? '= <code>NULL</code>' : '→ <span class="hp-dang">nodo ya liberado (apuntador colgante)</span>'}</li>`).join('')}</ul>`
    : '';
  return `<div class="hp">${svg}${list}</div>`;
}

const TR = 16, TDX = 42, TDY = 62, CHW = 7.8, TL = 15;

/** Diagrama de un árbol (o de varios, y de los nodos sueltos): cada nodo en su columna de inorden y su profundidad. */
function treeSvg(h: HeapView, prev?: HeapView | null): string {
  const id = `hp${++uid}`;
  const { pos } = treeLayout(h);
  const byId = new Map(h.nodes.map(n => [n.id, n]));
  const old = new Map((prev?.nodes ?? []).map(n => [n.id, n]));
  const inFn = h.vars.some(v => v.fn);
  // Rótulos: los apuntadores de la función actual y los de main; los de las llamadas que esperan, un aro tenue.
  const labels = new Map<number, string[]>();
  const cur = new Set<number>(), path = new Set<number>();
  for (const v of h.vars) {
    if (typeof v.to !== 'number' || !byId.has(v.to)) continue;
    if (!v.fn || v.fn === 'main') labels.set(v.to, [...(labels.get(v.to) ?? []), v.fn ? `${v.name} (main)` : v.name]);
    if (!v.fn && inFn) cur.add(v.to);
    if (v.fn && v.fn !== 'main') path.add(v.to);
  }
  const order = new Map((h.seen ?? []).map((nid, k) => [nid, k + 1] as [number, number]));
  const side = new Map<number, 0 | 1>();
  for (const n of h.nodes) n.links.forEach((l, k) => { if (l !== null && !side.has(l)) side.set(l, k as 0 | 1); });
  const X = (nid: number) => pos.get(nid)![0] * TDX;
  const Y = (nid: number) => pos.get(nid)![1] * TDY;
  let x0 = -TR - 4, x1 = TR + 4, y0 = -TR - 4, y1 = TR + 4;
  const fit = (ax: number, ay: number, bx = ax, by = ay) => { x0 = Math.min(x0, ax, bx); x1 = Math.max(x1, ax, bx); y0 = Math.min(y0, ay, by); y1 = Math.max(y1, ay, by); };
  const edges: string[] = [], nodes: string[] = [], texts: string[] = [];
  const arrow = (ax: number, ay: number, bx: number, by: number, ch: boolean) => {
    const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1;
    const sx = ax + (dx / d) * TR, sy = ay + (dy / d) * TR, ex = bx - (dx / d) * (TR + 2), ey = by - (dy / d) * (TR + 2);
    edges.push(`<path class="hp-arrow${ch ? ' ch' : ''}" d="M${sx.toFixed(1)} ${sy.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}" marker-end="url(#${id}a)"/>`);
  };
  for (const n of h.nodes) {
    if (!pos.has(n.id)) continue;
    const cx = X(n.id), cy = Y(n.id), o = old.get(n.id);
    fit(cx - TR - 4, cy - TR - 4, cx + TR + 4, cy + TR + 4);
    n.links.forEach((l, k) => {
      const dir = k === 0 ? -1 : 1;
      const chl = !!prev && !!o && o.links[k] !== l;
      if (l === null || !pos.has(l)) {
        // NULL: un trazo corto con una barra al final (como «tierra»).
        const ax = cx + dir * TR * 0.72, ay = cy + TR * 0.72, bx = ax + dir * 9, by = ay + 9;
        edges.push(`<path class="hp-null${chl ? ' ch' : ''}" d="M${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}M${(bx - 4).toFixed(1)} ${(by + 4 * dir).toFixed(1)}L${(bx + 4).toFixed(1)} ${(by - 4 * dir).toFixed(1)}"/>`);
        fit(bx - 5, by + 5);
        return;
      }
      arrow(cx, cy, X(l), Y(l), chl);
    });
    const cls = `hp-tn${n.lost ? ' lost' : ''}${prev && !o ? ' ch' : ''}${cur.has(n.id) ? ' cur' : path.has(n.id) ? ' path' : ''}${order.has(n.id) ? ' seen' : ''}`;
    if (cur.has(n.id)) nodes.push(`<circle class="hp-ring" cx="${cx}" cy="${cy}" r="${TR + 5}"/>`);
    nodes.push(`<circle class="${cls}" cx="${cx}" cy="${cy}" r="${TR}"/>`);
    const val = n.vals[0] ?? '?', chv = !!prev && (!o || o.vals[0] !== val);
    texts.push(`<text class="hp-val${chv ? ' ch' : ''}" x="${cx}" y="${cy + 4.5}" text-anchor="middle">${esc(val)}</text>`);
    const k = order.get(n.id);
    if (k !== undefined) {
      const bx = cx + TR * 0.85, by = cy - TR * 0.85;
      texts.push(`<circle class="hp-ord" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="7.5"/><text class="hp-ordn" x="${bx.toFixed(1)}" y="${(by + 3.5).toFixed(1)}" text-anchor="middle">${k}</text>`);
    }
    if (n.lost) { texts.push(`<text class="hp-lost" x="${cx}" y="${cy + TR + 13}" text-anchor="middle">fuga</text>`); fit(cx, cy + TR + 16); }
    // Rótulos del lado contrario a la flecha que llega: un hijo izquierdo los lleva a la izquierda; uno derecho, a la derecha.
    const names = labels.get(n.id) ?? [];
    const sd = side.get(n.id);
    names.forEach((name, j) => {
      const ly = cy - TR - 4 - (names.length - 1 - j) * TL;
      const w = name.length * CHW;
      if (sd === undefined) { texts.push(`<text class="hp-var" x="${cx}" y="${ly}" text-anchor="middle">${esc(name)}</text>`); fit(cx - w / 2, ly - 12, cx + w / 2, ly); }
      else if (sd === 0) { const tx = cx - TR + 2; texts.push(`<text class="hp-var" x="${tx}" y="${ly}" text-anchor="end">${esc(name)}</text>`); fit(tx - w, ly - 12, tx, ly); }
      else { const tx = cx + TR - 2; texts.push(`<text class="hp-var" x="${tx}" y="${ly}">${esc(name)}</text>`); fit(tx, ly - 12, tx + w, ly); }
    });
  }
  const w = Math.ceil(x1 - x0 + 8), ht = Math.ceil(y1 - y0 + 8);
  const svg = h.nodes.length
    ? `<svg viewBox="${(x0 - 4).toFixed(0)} ${(y0 - 4).toFixed(0)} ${w} ${ht}" width="${w}" class="hp-svg hp-tree" role="img" aria-label="${esc(treeText(h).join('. '))}"><defs><marker id="${id}a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="hp-head"/></marker></defs>${edges.join('')}${nodes.join('')}${texts.join('')}</svg>`
    : '<p class="hp-empty">Árbol vacío: no hay nodos en el montón.</p>';
  const loose = h.vars.filter(v => typeof v.to !== 'number' || !byId.has(v.to));
  const list = loose.length
    ? `<ul class="hp-loose">${loose.map(v => `<li><code>${esc(v.fn ? `${v.name} (${v.fn})` : v.name)}</code> ${v.to === null ? '= <code>NULL</code>' : '→ <span class="hp-dang">nodo ya liberado (apuntador colgante)</span>'}</li>`).join('')}</ul>`
    : '';
  const legend = h.nodes.length && (cur.size || order.size)
    ? `<p class="hp-legend">${cur.size ? '<span class="hp-lg-cur"></span> nodo de la llamada actual' : ''}${path.size ? ' · <span class="hp-lg-path"></span> llamadas que esperan' : ''}${order.size ? ' · <span class="hp-lg-ord">1</span> orden de visita' : ''}</p>`.replace('<p class="hp-legend"> · ', '<p class="hp-legend">')
    : '';
  return `<div class="hp">${svg}${legend}${list}</div>`;
}
