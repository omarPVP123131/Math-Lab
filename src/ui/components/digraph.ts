// Renderiza un GraphSpec (dominio) como grafo dirigido en SVG: vértices en círculo, lazos hacia fuera,
// flechas rectas y, cuando hay ida y vuelta, dos arcos separados para que se distingan.
import type { GraphSpec } from '../../domain/types';
import { esc } from '../adapters/katex';

let uid = 0;
const set = (xs: string[]) => `{${xs.join(', ')}}`;
const f = (x: number) => x.toFixed(1);

/** Descripción textual completa, para lectores de pantalla. */
export function digraphDescription(g: GraphSpec): string {
  const it = g.set.items;
  const w = (k: number) => (g.weights ? ` (peso ${g.weights[k]})` : '');
  const parts = [g.graph ? `Grafo ${g.undirected ? 'no dirigido' : 'dirigido'} ${g.rname} con vértices ${set(it)}.` : `Grafo dirigido de la relación ${g.rname} en ${g.set.name} = ${set(it)}.`];
  if (g.undirected) parts.push(g.edges.length ? `Aristas: ${g.edges.map(([i, j], k) => `${it[i]} con ${it[j]}${w(k)}`).join('; ')}.` : 'Sin aristas.');
  else parts.push(g.edges.length ? `Flechas: ${g.edges.map(([i, j], k) => (i === j ? `lazo en ${it[i]}` : `${it[i]} a ${it[j]}${w(k)}`)).join('; ')}.` : 'Sin flechas.');
  const me = (g.markEdges ?? []).map(([i, j]) => (i === j ? `lazo en ${it[i]}` : `${it[i]} a ${it[j]}`));
  const mn = (g.markNodes ?? []).map(i => it[i]);
  if (me.length) parts.push(`Resaltadas: ${me.join('; ')}.`);
  if (mn.length) parts.push(`Vértices resaltados: ${set(mn)}.`);
  return parts.join(' ');
}

export function digraphSvg(g: GraphSpec): string {
  const id = `dg${++uid}`;
  const n = g.set.items.length;
  const cx = 150, cy = 146;
  const rc = n <= 3 ? 66 : 84, rn = 14;
  const pos = g.set.items.map((_, k) => {
    const a = -Math.PI / 2 + (2 * Math.PI * k) / n;
    return [cx + rc * Math.cos(a), cy + rc * Math.sin(a)];
  });
  const has = new Set(g.edges.map(([i, j]) => `${i},${j}`));
  const on = new Set((g.markEdges ?? []).map(([i, j]) => `${i},${j}`));
  const markN = new Set(g.markNodes ?? []);
  const defs = ['', ' on'].map((c, k) => `<marker id="${id}h${k}" viewBox="0 0 10 10" refX="10" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="dg-head${c}"/></marker>`).join('');
  const LOOP = 54;
  const unit = (dx: number, dy: number) => { const l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  const rot = ([x, y]: number[], t: number) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
  const labels: string[] = [];
  const edges = g.edges.map(([i, j], e) => {
    const k = on.has(`${i},${j}`) ? 1 : 0;
    const cls = `dg-edge${k ? ' on' : ''}`;
    const [x1, y1] = pos[i], [x2, y2] = pos[j];
    if (g.weights && i !== j) {
      // El peso, en medio de la arista, un poco hacia fuera (a la izquierda de i → j si hay ida y vuelta).
      const [ux0, uy0] = unit(x2 - x1, y2 - y1), off = !g.undirected && has.has(`${j},${i}`) ? 16 : 0;
      const mx = (x1 + x2) / 2 - uy0 * off, my = (y1 + y2) / 2 + ux0 * off;
      labels.push(`<circle cx="${f(mx)}" cy="${f(my)}" r="9" class="dg-wbg"/><text x="${f(mx)}" y="${f(my + 4.5)}" class="dg-w">${g.weights[e]}</text>`);
    }
    if (g.undirected) {
      const [ux, uy] = unit(x2 - x1, y2 - y1);
      return `<line x1="${f(x1 + rn * ux)}" y1="${f(y1 + rn * uy)}" x2="${f(x2 - rn * ux)}" y2="${f(y2 - rn * uy)}" class="${cls}"/>`;
    }
    if (i === j) {
      // lazo hacia fuera del círculo
      const u = unit(x1 - cx, y1 - cy);
      const p0 = rot(u, 0.55), p3 = rot(u, -0.55), c1 = rot(u, 0.8), c2 = rot(u, -0.8);
      return `<path d="M${f(x1 + rn * p0[0])} ${f(y1 + rn * p0[1])}C${f(x1 + LOOP * c1[0])} ${f(y1 + LOOP * c1[1])} ${f(x1 + LOOP * c2[0])} ${f(y1 + LOOP * c2[1])} ${f(x1 + (rn + 1) * p3[0])} ${f(y1 + (rn + 1) * p3[1])}" class="${cls}" marker-end="url(#${id}h${k})"/>`;
    }
    const [ux, uy] = unit(x2 - x1, y2 - y1);
    if (has.has(`${j},${i}`)) {
      // ida y vuelta: cada arco se curva hacia su izquierda
      const mx = (x1 + x2) / 2 - uy * 16, my = (y1 + y2) / 2 + ux * 16;
      const [sx, sy] = unit(mx - x1, my - y1), [ex, ey] = unit(mx - x2, my - y2);
      return `<path d="M${f(x1 + rn * sx)} ${f(y1 + rn * sy)}Q${f(mx)} ${f(my)} ${f(x2 + (rn + 1) * ex)} ${f(y2 + (rn + 1) * ey)}" class="${cls}" marker-end="url(#${id}h${k})"/>`;
    }
    return `<line x1="${f(x1 + rn * ux)}" y1="${f(y1 + rn * uy)}" x2="${f(x2 - (rn + 1) * ux)}" y2="${f(y2 - (rn + 1) * uy)}" class="${cls}" marker-end="url(#${id}h${k})"/>`;
  }).join('');
  const nodes = g.set.items.map((t, k) => {
    const [x, y] = pos[k], m = markN.has(k) ? ' on' : '';
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${rn}" class="dg-node${m}"/><text x="${f(x)}" y="${f(y + 5)}" class="dg-el${m}">${esc(t)}</text>`;
  }).join('');
  // Recorte al contenido: vértices y lazos (que salen hacia fuera del círculo).
  const xs: number[] = [], ys: number[] = [];
  pos.forEach(([x, y], k) => {
    xs.push(x - rn - 2, x + rn + 2); ys.push(y - rn - 2, y + rn + 2);
    if (has.has(`${k},${k}`)) { const u = unit(x - cx, y - cy); xs.push(x + (LOOP * 0.62 + 4) * u[0] + 12, x + (LOOP * 0.62 + 4) * u[0] - 12); ys.push(y + (LOOP * 0.62 + 4) * u[1] + 12, y + (LOOP * 0.62 + 4) * u[1] - 12); }
  });
  const pad = 6, x0 = Math.min(...xs) - pad - 18, y0 = Math.min(...ys) - pad, vw = Math.max(...xs) + pad - x0, vh = Math.max(...ys) + pad - y0;
  const name = `<text x="${f(x0 + 4)}" y="${f(y0 + 18)}" class="dg-name">${esc(g.rname)}</text>`;
  const svg = `<svg class="digraph" viewBox="${f(x0)} ${f(y0)} ${f(vw)} ${f(vh)}" width="${Math.round(vw * 1.15)}" height="${Math.round(vh * 1.15)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(digraphDescription(g))}"><defs>${defs}</defs>${name}${edges}${labels.join('')}${nodes}</svg>`;
  return `<figure class="venn-fig digraph-fig">${svg}${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}</figure>`;
}
