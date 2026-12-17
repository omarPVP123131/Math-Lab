// Árbol de llamadas (0.63.0): cada llamada a una función como un nodo, debajo de quien la hizo, en el orden en que
// se hacen (de izquierda a derecha). Durante el rastreo los nodos aparecen al hacerse la llamada; el de la función
// que se ejecuta va resaltado (y el camino desde main, abierto), el valor que devuelve aparece junto a su flecha al
// regresar y las llamadas que ya terminaron quedan en gris. Sin dependencias de KaTeX (lo importan las pruebas).
import type { CallNode } from '../../domain/types';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const f = (x: number) => String(Math.round(x * 10) / 10);

const CH = 7.6;    // ancho de un carácter (monoespaciada de 13 px)
const NH = 28;     // alto de un nodo de un renglón
const NH2 = 42;    // alto de un nodo de dos renglones (nombre y argumentos)
const LEVEL = 66;  // distancia vertical entre niveles
const GAPX = 14;   // separación mínima entre hojas
const TOP = 22;    // espacio arriba para «main»

interface Placed { x: number; y: number; w: number; lines: string[] }

/** Renglones de un nodo: una etiqueta larga va en dos (el nombre de la función y luego sus argumentos). */
function nodeLines(label: string): string[] {
  const t = shortLabel(label);
  const k = t.indexOf('(');
  return t.length > 13 && k > 0 ? [t.slice(0, k), t.slice(k)] : [t];
}

/** Etiqueta corta: los arreglos y listas largos como `{…}` / `[…]` (la completa va en el título del nodo). */
export function shortLabel(label: string): string {
  let t = label.replace(/\{[^{}]{9,}\}/g, '…').replace(/\[[^\[\]]{9,}\]/g, '…');
  t = t.replace(/(\d+ → ){2,}/g, m => `${m.split(' → ')[0]} → … → `);
  return t.length > 28 ? t.slice(0, 27) + '…' : t;
}

/** Posiciones: cada hoja en su columna y cada padre centrado sobre sus hijos (los hijos en el orden de las llamadas). */
function layout(calls: CallNode[]): { at: Placed[]; root: Placed; width: number; height: number; nh: number } {
  const kids: number[][] = calls.map(() => []);
  const roots: number[] = [];
  calls.forEach((c, i) => (c.parent >= 0 && c.parent < i ? kids[c.parent].push(i) : roots.push(i)));
  const ls = calls.map(c => nodeLines(c.label));
  const w = ls.map(l => Math.max(44, Math.max(...l.map(x => x.length)) * CH + 18));
  const at: Placed[] = calls.map((_, i) => ({ x: 0, y: 0, w: w[i], lines: ls[i] }));
  const nh = ls.some(l => l.length > 1) ? NH2 : NH;
  let next = 0;
  let depthMax = 0;
  const place = (i: number, d: number): [number, number] => {
    depthMax = Math.max(depthMax, d);
    at[i].y = TOP + 12 + d * LEVEL;
    if (!kids[i].length) {
      at[i].x = next + w[i] / 2;
      next += w[i] + GAPX;
      return [at[i].x - w[i] / 2, at[i].x + w[i] / 2];
    }
    let lo = Infinity, hi = -Infinity;
    for (const k of kids[i]) { const [a, b] = place(k, d + 1); lo = Math.min(lo, a); hi = Math.max(hi, b); }
    const first = at[kids[i][0]].x, last = at[kids[i][kids[i].length - 1]].x;
    at[i].x = (first + last) / 2;
    // Un padre más ancho que sus hijos empuja a los que siguen.
    const r = at[i].x + w[i] / 2;
    if (r + GAPX > next) next = r + GAPX;
    return [Math.min(lo, at[i].x - w[i] / 2), Math.max(hi, r)];
  };
  for (const r of roots) place(r, 0);
  const width = Math.max(next - GAPX, 60);
  const xs = roots.map(r => at[r].x);
  const root: Placed = { x: xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : width / 2, y: 0, w: 40, lines: ['main'] };
  return { at, root, width, height: TOP + 12 + depthMax * LEVEL + nh + 22, nh };
}

/** El árbol completo; `callTreeMark` decide en cada paso qué se ve. */
export function callTreeSvg(calls: CallNode[]): string {
  const { at, root, width, height, nh: NHx } = layout(calls);
  const pad = 6;
  let edges = '', nodes = '';
  calls.forEach((c, i) => {
    const p = at[i];
    const from = c.parent >= 0 && c.parent < i ? { x: at[c.parent].x, y: at[c.parent].y + NHx } : { x: root.x, y: root.y + 16 };
    const ty = p.y;
    edges += `<g class="ct-e" data-i="${i}"><line x1="${f(from.x)}" y1="${f(from.y)}" x2="${f(p.x)}" y2="${f(ty)}" class="ct-line"/>`;
    if (c.ret !== undefined) {
      // El valor devuelto, a un lado de la flecha, a media altura.
      const mx = (from.x + p.x) / 2, my = (from.y + ty) / 2;
      const right = p.x >= from.x;
      edges += `<text x="${f(mx + (right ? 6 : -6))}" y="${f(my + 4)}" class="ct-ret" text-anchor="${right ? 'start' : 'end'}">${esc('↑ ' + shortLabel(c.ret))}</text>`;
    }
    edges += '</g>';
    const y0 = p.y + NHx / 2 + 4.5 - (p.lines.length - 1) * 7.5;
    nodes += `<g class="ct-n" data-i="${i}"><rect x="${f(p.x - p.w / 2)}" y="${f(p.y)}" width="${f(p.w)}" height="${NHx}" rx="7" class="ct-box"/>`
      + p.lines.map((t, j) => `<text x="${f(p.x)}" y="${f(y0 + j * 15)}" class="ct-text${j ? ' ct-args' : ''}" text-anchor="middle">${esc(t)}</text>`).join('')
      + (shortLabel(c.label) !== c.label ? `<title>${esc(c.label)}</title>` : '') + '</g>';
  });
  const main = `<g class="ct-main"><text x="${f(root.x)}" y="${f(root.y + 12)}" text-anchor="middle" class="ct-text ct-root">main</text></g>`;
  const label = `Árbol de llamadas: ${calls.length} llamadas.`;
  return `<svg class="ct-svg" data-w="${Math.round(width + 2 * pad)}" data-h="${Math.round(height + 2 * pad)}" viewBox="${-pad} ${-pad} ${f(width + 2 * pad)} ${f(height + 2 * pad)}" width="${Math.round(width + 2 * pad)}" height="${Math.round(height + 2 * pad)}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${edges}${main}${nodes}</svg>`;
}

/** Estado de cada llamada en el paso `at`: aún no se hace, abierta (en la pila), la actual, o terminada. */
export function callStates(calls: CallNode[], at: number, cn: number | undefined): ('fut' | 'open' | 'cur' | 'done')[] {
  return calls.map((c, i) => (at < c.from ? 'fut' : i === cn ? 'cur' : c.to !== undefined && at >= c.to ? 'done' : 'open'));
}

/** Texto para lectores de pantalla: las llamadas hechas hasta el paso `at`, con sangría por nivel y lo que devolvieron. */
export function callTreeText(calls: CallNode[], at: number): string[] {
  const depth = (i: number): number => (calls[i].parent >= 0 ? 1 + depth(calls[i].parent) : 0);
  return calls.flatMap((c, i) => (at < c.from ? [] : [`${'  '.repeat(depth(i))}${c.label}${c.ret !== undefined && c.retAt !== undefined && at >= c.retAt ? ` devuelve ${c.ret}` : ''}`]));
}
