// Renderiza un VennSpec (dominio) como SVG. Soporta 2 o 3 conjuntos.
import type { VennSpec } from '../../domain/types';
import { rows } from '../../core/sets/sets';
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

export function vennSvg(spec: VennSpec): string {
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
      lines.forEach((t, j) => { labels += `<text x="${cx}" y="${cy + (j - (lines.length - 1) / 2) * 12 + 4}" class="v-num">${esc(t)}</text>`; });
    });
  }
  const desc = `Diagrama de Venn de ${spec.vars.join(', ')}`;
  const svg = `<svg class="venn" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(desc)}"><defs>${defs}</defs>` +
    `<rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="10" class="v-universe"/>${regions}${outline}${labels}` +
    `<text x="20" y="27" class="v-label v-u">U</text></svg>`;
  return spec.caption ? `<figure class="venn-fig">${svg}<figcaption>${esc(spec.caption)}</figcaption></figure>` : `<figure class="venn-fig">${svg}</figure>`;
}
