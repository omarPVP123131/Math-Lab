// Renderiza una PlotSpec (Geometría analítica) como SVG: en el plano, con cuadrícula, ejes y la misma escala
// en los dos ejes; en el espacio, con los tres ejes en perspectiva caballera (x hacia el frente y abajo a la
// izquierda, y a la derecha, z hacia arriba). Las curvas llegan ya calculadas como poligonales.
import type { PlotItem, PlotSpec } from '../../domain/types';
import { esc } from '../adapters/katex';

let uid = 0;
const f = (x: number) => (Math.round(x * 10) / 10).toString();
const num = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : String(Math.round(v * 100) / 100)).replace('-', '−');

/** Descripción textual, para lectores de pantalla. */
export function plotDescription(p: PlotSpec): string {
  const named = p.items.filter(i => i.label).map(i => (i.t === 'pt' ? `${i.label} (${i.p.map(num).join(', ')})` : i.label!));
  const head = p.caption ?? (p.dim === 2 ? 'Gráfica en el plano cartesiano.' : 'Gráfica en el espacio de tres dimensiones.');
  let out = named.length ? `${head} Elementos: ${named.join('; ')}.` : head;
  // Gráficas para leer (con puntos huecos): los puntos son parte de la pregunta, se describen todos.
  const pts = p.items.filter((i): i is Extract<PlotItem, { t: 'pt' }> => i.t === 'pt' && !i.label);
  if (pts.some(i => i.open)) {
    const list = (open: boolean) => pts.filter(i => !!i.open === open).map(i => `(${i.p.map(num).join(', ')})`).join(', ');
    out += ` Puntos rellenos: ${list(false) || 'ninguno'}. Puntos huecos: ${list(true)}.`;
  }
  const arrows = p.items.filter(i => i.t === 'path' && i.arrow).length;
  if (arrows) out += ` ${arrows === 1 ? 'Una curva tiene flecha' : `${arrows} curvas tienen flecha`}: sigue${arrows === 1 ? '' : 'n'} indefinidamente.`;
  return out;
}

/** Paso de la cuadrícula: 1, 2, 5, 10… para que haya a lo más ~12 divisiones. */
function step(range: number): number {
  for (const s of [1, 2, 5, 10, 20, 50, 100]) if (range / s <= 12) return s;
  return 200;
}

export function plotSvg(p: PlotSpec): string {
  return p.dim === 2 ? plane(p) : space(p);
}

interface Lbl { x: number; y: number; text: string; on: string; pt?: boolean }

/**
 * Coloca las etiquetas junto a su punto sin que se encimen: prueba arriba a la derecha, arriba a
 * la izquierda, abajo a la derecha y abajo a la izquierda; las de los puntos tienen prioridad.
 */
function placeLabels(labels: Lbl[]): string {
  const boxes: [number, number, number, number][] = [];
  const hit = (b: [number, number, number, number]) => boxes.some(o => b[0] < o[2] && o[0] < b[2] && b[1] < o[3] && o[1] < b[3]);
  const order = [...labels.filter(l => l.pt), ...labels.filter(l => !l.pt)];
  return order.map(l => {
    const w = 7 * [...l.text].length + 2, h = 12;
    const cands: [number, number, boolean][] = [[l.x + 6, l.y - 6, false], [l.x - 6, l.y - 6, true], [l.x + 6, l.y + 15, false], [l.x - 6, l.y + 15, true]];
    let pick = cands[0];
    for (const c of cands) {
      const left = c[2] ? c[0] - w : c[0];
      if (!hit([left, c[1] - h + 2, left + w, c[1] + 2])) { pick = c; break; }
    }
    const left = pick[2] ? pick[0] - w : pick[0];
    boxes.push([left, pick[1] - h + 2, left + w, pick[1] + 2]);
    return `<text x="${f(pick[0])}" y="${f(pick[1])}"${pick[2] ? ' text-anchor="end"' : ''} class="gp-label${l.on}">${esc(l.text)}</text>`;
  }).join('');
}

function itemsSvg(items: PlotItem[], P: (q: number[]) => [number, number], id: string): string {
  const out: string[] = [], labels: Lbl[] = [];
  const pathD = (pts: number[][], closed?: boolean) => pts.map((q, k) => { const [x, y] = P(q); return `${k ? 'L' : 'M'}${f(x)} ${f(y)}`; }).join('') + (closed ? 'Z' : '');
  for (const it of items) {
    const on = it.mark ? ' on' : '';
    if (it.t === 'path') {
      const mk = it.arrow ? `${it.arrow !== 'end' ? ` marker-start="url(#${id}p${it.mark ? 1 : 0})"` : ''}${it.arrow !== 'start' ? ` marker-end="url(#${id}p${it.mark ? 1 : 0})"` : ''}` : '';
      out.push(`<path d="${pathD(it.pts, it.closed)}" class="gp-path${on}${it.dash ? ' dash' : ''}${it.fill ? ' fill' : ''}${it.neg ? ' neg' : ''}"${mk}/>`);
      if (it.label) {
        const at = (it.pts.length - 1) * 0.72, i0 = Math.floor(at), w = at - i0, b = it.pts[Math.min(i0 + 1, it.pts.length - 1)];
        const q = it.pts[i0].map((x, j) => x + w * (b[j] - x));
        const [x, y] = P(q);
        labels.push({ x, y, text: it.label, on });
      }
    } else if (it.t === 'vec') {
      const [x1, y1] = P(it.from), [x2, y2] = P(it.to);
      out.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" class="gp-vec${on}" marker-end="url(#${id}a${it.mark ? 1 : 0})"/>`);
      if (it.label) labels.push({ x: (x1 + x2) / 2, y: (y1 + y2) / 2, text: it.label, on });
    }
  }
  for (const it of items) if (it.t === 'pt') {
    const on = it.mark ? ' on' : '';
    const [x, y] = P(it.p);
    out.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${it.open ? 4 : 3.6}" class="gp-pt${on}${it.open ? ' open' : ''}"/>`);
    if (it.label) labels.push({ x, y, text: it.label, on, pt: true });
  }
  return out.join('') + placeLabels(labels);
}

// a: puntas de ejes y vectores; p: puntas de las curvas que siguen indefinidamente (del color de la curva).
const markers = (id: string) => `<defs>${[0, 1].map(k => `<marker id="${id}a${k}" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="gp-head${k ? ' on' : ''}"/></marker>`).join('')}${[0, 1].map(k => `<marker id="${id}p${k}" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="gp-chead${k ? ' on' : ''}"/></marker>`).join('')}</defs>`;

function plane(p: PlotSpec): string {
  const id = `gp${++uid}`;
  const [x0, x1, y0, y1] = p.box;
  const pad = 22, side = 300;
  const s = (side - 2 * pad) / Math.max(x1 - x0, y1 - y0);
  const W = 2 * pad + (x1 - x0) * s, H = 2 * pad + (y1 - y0) * s;
  const P = (q: number[]): [number, number] => [pad + (q[0] - x0) * s, pad + (y1 - q[1]) * s];
  const st = step(Math.max(x1 - x0, y1 - y0));
  const grid: string[] = [], ticks: string[] = [], fine: string[] = [];
  if (p.minor && p.minor < st) {
    for (let x = Math.ceil(x0 / p.minor) * p.minor; x <= x1 + 1e-9; x += p.minor) fine.push(`M${f(P([x, 0])[0])} ${f(pad)}V${f(H - pad)}`);
    for (let y = Math.ceil(y0 / p.minor) * p.minor; y <= y1 + 1e-9; y += p.minor) fine.push(`M${f(pad)} ${f(P([0, y])[1])}H${f(W - pad)}`);
  }
  for (let x = Math.ceil(x0 / st) * st; x <= x1 + 1e-9; x += st) {
    const [X] = P([x, 0]);
    grid.push(`M${f(X)} ${f(pad)}V${f(H - pad)}`);
    if (Math.abs(x) > 1e-9) { const yy = Math.min(Math.max(P([0, 0])[1], pad), H - pad); ticks.push(`<text x="${f(X)}" y="${f(yy + 12)}" class="gp-tick" text-anchor="middle">${num(x)}</text>`); }
  }
  for (let y = Math.ceil(y0 / st) * st; y <= y1 + 1e-9; y += st) {
    const [, Y] = P([0, y]);
    grid.push(`M${f(pad)} ${f(Y)}H${f(W - pad)}`);
    if (Math.abs(y) > 1e-9) { const xx = Math.min(Math.max(P([0, 0])[0], pad), W - pad); ticks.push(`<text x="${f(xx - 4)}" y="${f(Y + 3.5)}" class="gp-tick" text-anchor="end">${num(y)}</text>`); }
  }
  const axes: string[] = [];
  if (y0 <= 0 && y1 >= 0) { const [, Y] = P([0, 0]); axes.push(`<line x1="${f(pad - 6)}" y1="${f(Y)}" x2="${f(W - pad + 8)}" y2="${f(Y)}" class="gp-axis" marker-end="url(#${id}a0)"/><text x="${f(W - pad + 6)}" y="${f(Y - 6)}" class="gp-axname">${esc(p.axes?.[0] ?? 'x')}</text>`); }
  if (x0 <= 0 && x1 >= 0) { const [X] = P([0, 0]); axes.push(`<line x1="${f(X)}" y1="${f(H - pad + 6)}" x2="${f(X)}" y2="${f(pad - 8)}" class="gp-axis" marker-end="url(#${id}a0)"/><text x="${f(X + 6)}" y="${f(pad - 4)}" class="gp-axname">${esc(p.axes?.[1] ?? 'y')}</text>`); }
  const rings: string[] = [];
  if (p.rings?.length) rings.push(...p.rings.map(r => { const [cx0, cy0] = P([0, 0]), R = r * s; return `M${f(cx0 - R)} ${f(cy0)}a${f(R)} ${f(R)} 0 1 0 ${f(2 * R)} 0a${f(R)} ${f(R)} 0 1 0 ${f(-2 * R)} 0`; }));
  const desc = plotDescription(p);
  return `<svg class="plot" viewBox="0 0 ${f(W)} ${f(H)}" width="${f(W)}" height="${f(H)}" role="img" aria-label="${esc(desc)}"><title>${esc(desc)}</title>${markers(id)}`
    + `<clipPath id="${id}c"><rect x="${pad}" y="${pad}" width="${f(W - 2 * pad)}" height="${f(H - 2 * pad)}"/></clipPath>`
    + `${fine.length ? `<path d="${fine.join('')}" class="gp-grid gp-fine"/>` : ''}<path d="${grid.join('')}" class="gp-grid"/>${rings.length ? `<path d="${rings.join('')}" class="gp-grid gp-ring"/>` : ''}${axes.join('')}${ticks.join('')}<g clip-path="url(#${id}c)">${itemsSvg(p.items, P, id)}</g></svg>`;
}

/** Perspectiva caballera: dirección en pantalla de cada eje (por unidad). */
const EX = [-0.5, 0.38], EY = [0.92, 0], EZ = [0, -0.92];

function space(p: PlotSpec): string {
  const id = `gp${++uid}`;
  const [ax, ay, az] = p.box;
  const raw = (q: number[]): [number, number] => [q[0] * EX[0] + q[1] * EY[0] + q[2] * EZ[0], q[0] * EX[1] + q[1] * EY[1] + q[2] * EZ[1]];
  const corners: number[][] = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) corners.push([sx * ax, sy * ay, sz * az]);
  const pr = corners.map(raw);
  const minX = Math.min(...pr.map(q => q[0])), maxX = Math.max(...pr.map(q => q[0])), minY = Math.min(...pr.map(q => q[1])), maxY = Math.max(...pr.map(q => q[1]));
  const pad = 18, side = 320;
  const s = (side - 2 * pad) / Math.max(maxX - minX, maxY - minY);
  const W = 2 * pad + (maxX - minX) * s, H = 2 * pad + (maxY - minY) * s;
  const P = (q: number[]): [number, number] => { const [u, v] = raw(q); return [pad + (u - minX) * s, pad + (v - minY) * s]; };
  const axis = (a: number[], b: number[], name: string) => {
    const [x1, y1] = P(a), [x2, y2] = P(b);
    return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" class="gp-axis" marker-end="url(#${id}a0)"/><text x="${f(x2 + (name === 'x' ? -12 : 6))}" y="${f(y2 + (name === 'z' ? -2 : 14))}" class="gp-axname">${name}</text>`;
  };
  // Cuadrícula del plano xy y marcas en los ejes.
  const st = step(2 * Math.max(ax, ay, az));
  const grid: string[] = [], ticks: string[] = [];
  for (let x = -Math.floor(ax / st) * st; x <= ax + 1e-9; x += st) { const [a, b] = [P([x, -ay, 0]), P([x, ay, 0])]; grid.push(`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`); }
  for (let y = -Math.floor(ay / st) * st; y <= ay + 1e-9; y += st) { const [a, b] = [P([-ax, y, 0]), P([ax, y, 0])]; grid.push(`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`); }
  const tick = (q: number[], v: number, dx: number, dy: number) => { const [x, y] = P(q); ticks.push(`<text x="${f(x + dx)}" y="${f(y + dy)}" class="gp-tick" text-anchor="middle">${num(v)}</text>`); };
  for (let v = st; v <= ax - st / 2; v += st) tick([v, 0, 0], v, -8, 4);
  for (let v = st; v <= ay - st / 2; v += st) tick([0, v, 0], v, 0, 13);
  for (let v = st; v <= az - st / 2; v += st) tick([0, 0, v], v, -10, 4);
  const desc = plotDescription(p);
  return `<svg class="plot plot3" viewBox="0 0 ${f(W)} ${f(H)}" width="${f(W)}" height="${f(H)}" role="img" aria-label="${esc(desc)}"><title>${esc(desc)}</title>${markers(id)}`
    + `<path d="${grid.join('')}" class="gp-grid"/>${axis([-ax * 0.35, 0, 0], [ax, 0, 0], 'x')}${axis([0, -ay * 0.35, 0], [0, ay, 0], 'y')}${axis([0, 0, -az * 0.35], [0, 0, az], 'z')}${ticks.join('')}`
    + `${itemsSvg(p.items, P, id)}</svg>`;
}
