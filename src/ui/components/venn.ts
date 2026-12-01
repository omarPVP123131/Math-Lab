// Renderiza un VennSpec (dominio) como SVG. Soporta 2 o 3 conjuntos.
import type { VennSpec } from '../../domain/types';
import { regionCode, regionLabel, rows } from '../../core/sets/sets';
import { esc } from '../adapters/katex';

let uid = 0;
type Circle = [number, number, number];
const GEO = {
  2: {
    H: 210,
    circles: [[118, 112, 66], [182, 112, 66]] as Circle[],
    labels: [[62, 50], [238, 50]],
    centers: { '10': [88, 112], '11': [150, 112], '01': [212, 112], '00': [262, 196] } as Record<string, number[]>,
  },
  3: {
    H: 226,
    circles: [[122, 92, 60], [178, 92, 60], [150, 142, 60]] as Circle[],
    labels: [[58, 46], [242, 46], [150, 218]],
    centers: { '100': [92, 80], '010': [208, 80], '001': [150, 172], '110': [150, 64], '101': [112, 134], '011': [188, 134], '111': [150, 108], '000': [262, 210] } as Record<string, number[]>,
  },
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Descripción textual completa del diagrama, para lectores de pantalla: regiones sombreadas y,
 * si las hay, las etiquetas de cada región («solo en A: 5»).
 */
export function vennDescription(spec: VennSpec): string {
  const rws = rows(spec.vars);
  const parts = [`Diagrama de Venn de ${spec.vars.length === 2 ? spec.vars.join(' y ') : `${spec.vars.slice(0, -1).join(', ')} y ${spec.vars[spec.vars.length - 1]}`} dentro del universo U.`];
  const shaded = rws.filter((_, i) => spec.shade[i]).map(rw => regionLabel(spec.vars, rw));
  if (shaded.length) parts.push(`Regiones sombreadas: ${shaded.join('; ')}.`);
  if (spec.labels) {
    const items = rws.map((rw, i) => ({ rw, l: spec.labels![i] ?? [] })).filter(x => x.l.length);
    if (items.length) parts.push(`Contenido de las regiones: ${items.map(x => `${regionLabel(spec.vars, x.rw)}: ${x.l.join(', ')}`).join('; ')}.`);
  }
  return parts.join(' ');
}

/** Región (código «101») que contiene el punto (x, y) en coordenadas del dibujo, o null fuera del universo. */
export function regionAt(vars: string[], x: number, y: number): string | null {
  const g = GEO[vars.length as 2 | 3];
  if (!g || x < 8 || y < 8 || x > 292 || y > g.H - 8) return null;
  return g.circles.map(([cx, cy, r]) => ((x - cx) ** 2 + (y - cy) ** 2 <= r * r ? '1' : '0')).join('');
}

/** Etiqueta en lenguaje llano de cada región, en el orden de rows(vars), con mayúscula inicial. */
export const regionLabels = (vars: string[]) => rows(vars).map(rw => ({ code: regionCode(vars, rw), label: cap(regionLabel(vars, rw)) }));

export function vennSvg(spec: VennSpec, opts: { hover?: number; decorative?: boolean } = {}): string {
  const n = spec.vars.length as 2 | 3;
  const g = GEO[n];
  if (!g) return '';
  const id = `venn${++uid}`;
  const W = 300, H = g.H;
  const rws = rows(spec.vars);
  const circle = (i: number, extra = '') => { const [x, y, r] = g.circles[i]; return `<circle cx="${x}" cy="${y}" r="${r}" ${extra}/>`; };
  let defs = spec.vars.map((_, i) => `<clipPath id="${id}c${i}">${circle(i)}</clipPath>`).join('');
  let regions = '';
  rws.forEach((rw, ri) => {
    if (!spec.shade[ri]) return;
    const ins = spec.vars.map((v, i) => (rw[v] ? i : -1)).filter(i => i >= 0);
    const outs = spec.vars.map((v, i) => (!rw[v] ? i : -1)).filter(i => i >= 0);
    defs += `<mask id="${id}m${ri}"><rect width="${W}" height="${H}" fill="#fff"/>${outs.map(i => circle(i, 'fill="#000"')).join('')}</mask>`;
    let inner = `<rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="10" class="v-fill" mask="url(#${id}m${ri})"/>`;
    for (const i of ins) inner = `<g clip-path="url(#${id}c${i})">${inner}</g>`;
    regions += inner;
  });
  const outline = spec.vars.map((v, i) => `${circle(i, 'class="v-line"')}<text x="${g.labels[i][0]}" y="${g.labels[i][1]}" class="v-label">${esc(v)}</text>`).join('');
  let labels = '';
  if (spec.labels) {
    rws.forEach((rw, ri) => {
      const key = spec.vars.map(v => (rw[v] ? '1' : '0')).join('');
      const [cx, cy] = g.centers[key];
      const items = spec.labels![ri] ?? [];
      const per = n === 3 ? 2 : 3;
      const lines: string[] = [];
      for (let k = 0; k < items.length; k += per) lines.push(items.slice(k, k + per).join(', '));
      // Una incógnita (una sola letra minúscula) se escribe en cursiva, como en las fórmulas.
      lines.forEach((t, j) => { labels += `<text x="${cx}" y="${cy + (j - (lines.length - 1) / 2) * 12 + 4}" class="v-num${/^[a-z]$/.test(t) ? ' v-var' : ''}">${esc(t)}</text>`; });
    });
  }
  // Contorno de la región bajo el puntero (diagrama interactivo).
  let hover = '';
  if (opts.hover !== undefined && opts.hover >= 0) {
    const rw = rws[opts.hover], ri = opts.hover;
    const ins = spec.vars.map((v, i) => (rw[v] ? i : -1)).filter(i => i >= 0);
    const outs = spec.vars.map((v, i) => (!rw[v] ? i : -1)).filter(i => i >= 0);
    defs += `<mask id="${id}h${ri}"><rect width="${W}" height="${H}" fill="#fff"/>${outs.map(i => circle(i, 'fill="#000"')).join('')}</mask>`;
    let inner = `<rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="10" class="v-hover" mask="url(#${id}h${ri})"/>`;
    for (const i of ins) inner = `<g clip-path="url(#${id}c${i})">${inner}</g>`;
    hover = inner;
  }
  const a11y = opts.decorative ? 'aria-hidden="true" focusable="false"' : `role="img" aria-label="${esc(vennDescription(spec))}"`;
  const svg = `<svg class="venn" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" ${a11y}><defs>${defs}</defs>` +
    `<rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="10" class="v-universe"/>${regions}${hover}${outline}${labels}` +
    `<text x="20" y="27" class="v-label v-u">U</text></svg>`;
  return spec.caption ? `<figure class="venn-fig">${svg}<figcaption>${esc(spec.caption)}</figcaption></figure>` : `<figure class="venn-fig">${svg}</figure>`;
}
