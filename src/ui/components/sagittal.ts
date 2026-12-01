// Renderiza un ArrowSpec (dominio) como diagrama sagital en SVG: dos óvalos con sus elementos
// y una flecha desde cada elemento del dominio hasta su imagen.
import type { ArrowSpec } from '../../domain/types';
import { esc } from '../adapters/katex';

let uid = 0;
const set = (xs: string[]) => `{${xs.join(', ')}}`;

/** Descripción textual completa, para lectores de pantalla. */
export function sagittalDescription(a: ArrowSpec): string {
  const parts = [`Diagrama sagital de la función ${a.fname}, de ${a.from.name} = ${set(a.from.items)} en ${a.to.name} = ${set(a.to.items)}.`];
  parts.push(`Flechas: ${a.from.items.map((x, i) => `${x} a ${a.to.items[a.map[i]]}`).join('; ')}.`);
  const mf = (a.markFrom ?? []).map(i => a.from.items[i]), mt = (a.markTo ?? []).map(j => a.to.items[j]);
  if (mf.length || mt.length) parts.push(`Resaltados: ${[mf.length ? `en ${a.from.name}, ${set(mf)}` : '', mt.length ? `en ${a.to.name}, ${set(mt)}` : ''].filter(Boolean).join('; ')}.`);
  return parts.join(' ');
}

export function sagittalSvg(a: ArrowSpec): string {
  const id = `sg${++uid}`;
  const rows = Math.max(a.from.items.length, a.to.items.length);
  const step = 32;
  const W = 300, top = 44, H = top + rows * step + 22;
  const cy = top + (rows * step) / 2;
  const L = 78, R = 222, rx = 46, ry = (rows * step) / 2 + 12;
  const yOf = (k: number, n: number) => cy + (k - (n - 1) / 2) * step;
  const ptL = a.from.items.map((_, i) => [L + 10, yOf(i, a.from.items.length)]);
  const ptR = a.to.items.map((_, j) => [R - 10, yOf(j, a.to.items.length)]);
  const markF = new Set(a.markFrom ?? []), markT = new Set(a.markTo ?? []);
  const anyMark = markF.size > 0 || markT.size > 0;
  const onArrow = (i: number) => anyMark && (markF.size ? markF.has(i) : true) && (markT.size ? markT.has(a.map[i]) : true);
  const defs = ['', ' on'].map((c, k) => `<marker id="${id}h${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="sg-head${c}"/></marker>`).join('');
  const arrows = a.from.items.map((_, i) => {
    const [x1, y1] = ptL[i], [x2, y2] = ptR[a.map[i]];
    const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    const on = onArrow(i);
    return `<line x1="${(x1 + ux * 6).toFixed(1)}" y1="${(y1 + uy * 6).toFixed(1)}" x2="${(x2 - ux * 7).toFixed(1)}" y2="${(y2 - uy * 7).toFixed(1)}" class="sg-arrow${on ? ' on' : ''}" marker-end="url(#${id}h${on ? 1 : 0})"/>`;
  }).join('');
  const dot = ([x, y]: number[], on: boolean) => `<circle cx="${x}" cy="${y}" r="3.6" class="sg-dot${on ? ' on' : ''}"/>`;
  const label = (t: string, x: number, y: number, anchor: 'end' | 'start', on: boolean) =>
    `<text x="${x}" y="${y + 5}" text-anchor="${anchor}" class="sg-el${/^[a-z]$/.test(t) ? ' sg-var' : ''}${on ? ' on' : ''}">${esc(t)}</text>`;
  const left = a.from.items.map((t, i) => dot(ptL[i], markF.has(i)) + label(t, ptL[i][0] - 10, ptL[i][1], 'end', markF.has(i))).join('');
  const right = a.to.items.map((t, j) => dot(ptR[j], markT.has(j)) + label(t, ptR[j][0] + 10, ptR[j][1], 'start', markT.has(j))).join('');
  const sets = `<ellipse cx="${L}" cy="${cy}" rx="${rx}" ry="${ry}" class="sg-set"/><ellipse cx="${R}" cy="${cy}" rx="${rx}" ry="${ry}" class="sg-set"/>` +
    `<text x="${L}" y="${cy - ry - 8}" class="sg-name">${esc(a.from.name)}</text><text x="${R}" y="${cy - ry - 8}" class="sg-name">${esc(a.to.name)}</text>` +
    `<text x="${W / 2}" y="${cy - ry - 8}" class="sg-name sg-fn">${esc(a.fname)}</text>`;
  const svg = `<svg class="sagittal" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(sagittalDescription(a))}"><defs>${defs}</defs>${sets}${arrows}${left}${right}</svg>`;
  return `<figure class="venn-fig sagittal-fig">${svg}${a.caption ? `<figcaption>${esc(a.caption)}</figcaption>` : ''}</figure>`;
}
