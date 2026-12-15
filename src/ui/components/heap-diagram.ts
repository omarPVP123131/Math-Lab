// Diagrama de cajas y flechas de la memoria con nodos (Programación 2, 0.60.0): cada nodo es una caja con sus
// campos enteros y una casilla por enlace, de la que sale una flecha al nodo siguiente (o «NULL»); encima de
// cada nodo, los apuntadores que lo señalan. En rojo y punteados, los nodos que ya nada alcanza (fuga); los
// apuntadores a nodos liberados (colgantes) y los que valen NULL se listan debajo. Con el paso anterior,
// marca en verde los nodos y enlaces que acaban de cambiar.
import type { HeapView } from '../../domain/types';
import { heapLayout, heapText } from '../../domain/programming/heap-view';

/** Escapa texto para SVG/HTML (sin importar KaTeX: las pruebas cargan este módulo). */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let uid = 0;
const CW = 34, LW = 22, BH = 30, GAP = 40, LBL = 16, PAD = 6;

export function heapSvg(h: HeapView, prev?: HeapView | null): string {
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
