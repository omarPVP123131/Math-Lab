// Diagramas de Venn en SVG (2 o 3 conjuntos) con regiones sombreadas.
import { rows, FSet } from '../../math/sets';

let uid = 0;
const CIRC2: Record<string, [number, number, number]> = { A: [118, 112, 66], B: [182, 112, 66] };
const CIRC3: Record<string, [number, number, number]> = { A: [122, 92, 60], B: [178, 92, 60], C: [150, 142, 60] };
const LABEL2: Record<string, [number, number]> = { A: [62, 50], B: [238, 50] };
const LABEL3: Record<string, [number, number]> = { A: [58, 46], B: [242, 46], C: [150, 218] };
const CENTER2: Record<string, [number, number]> = { '10': [88, 112], '11': [150, 112], '01': [212, 112], '00': [270, 200] };
const CENTER3: Record<string, [number, number]> = {
  '100': [92, 80], '010': [208, 80], '001': [150, 172], '110': [150, 64], '101': [112, 134], '011': [188, 134], '111': [150, 108], '000': [270, 208],
};

export function vennSvg(vars: string[], shade: boolean[], opts: { env?: Record<string, FSet>; U?: FSet; counts?: number[] } = {}): string {
  const id = `v${++uid}`;
  const C = vars.length === 2 ? CIRC2 : CIRC3;
  const LBL = vars.length === 2 ? LABEL2 : LABEL3;
  const CEN = vars.length === 2 ? CENTER2 : CENTER3;
  const H = vars.length === 2 ? 210 : 226;
  const rws = rows(vars);
  const K = (v: string) => 'ABC'[vars.indexOf(v)];
  let defs = '';
  vars.forEach(v => { const [x, y, r] = C[K(v)]; defs += `<clipPath id="${id}c${v}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>`; });
  let regions = '';
  rws.forEach((rw, i) => {
    if (!shade[i]) return;
    const ins = vars.filter(v => rw[v]); const outs = vars.filter(v => !rw[v]);
    const maskId = `${id}m${i}`;
    defs += `<mask id="${maskId}"><rect x="0" y="0" width="300" height="${H}" fill="white"/>${outs.map(v => { const [x, y, r] = C[K(v)]; return `<circle cx="${x}" cy="${y}" r="${r}" fill="black"/>`; }).join('')}</mask>`;
    let inner = `<rect x="8" y="8" width="284" height="${H - 16}" class="vfill" mask="url(#${maskId})"/>`;
    for (const v of ins) inner = `<g clip-path="url(#${id}c${v})">${inner}</g>`;
    regions += inner;
  });
  let circles = '';
  vars.forEach(v => { const [x, y, r] = C[K(v)]; circles += `<circle cx="${x}" cy="${y}" r="${r}" class="vline"/>`; const [lx, ly] = LBL[K(v)]; circles += `<text x="${lx}" y="${ly}" class="vlabel">${v}</text>`; });
  let labels = '';
  if (opts.counts || (opts.env && opts.U)) {
    rws.forEach((rw, i) => {
      const key = vars.map(v => (rw[v] ? '1' : '0')).join('');
      const [cx, cy] = CEN[key];
      let txt: string[];
      if (opts.counts) txt = [String(opts.counts[i])];
      else {
        const els = opts.U!.filter(x => vars.every(v => opts.env![v].includes(x) === rw[v]));
        txt = []; const per = vars.length === 3 ? 2 : 3; for (let k = 0; k < els.length; k += per) txt.push(els.slice(k, k + per).join(', '));
        if (!txt.length) txt = [''];
      }
      txt.forEach((t, j) => { labels += `<text x="${cx}" y="${cy + (j - (txt.length - 1) / 2) * 12 + 4}" class="vnum">${t}</text>`; });
    });
  }
  return `<svg class="venn" viewBox="0 0 300 ${H}" xmlns="http://www.w3.org/2000/svg" role="img"><defs>${defs}</defs>` +
    `<rect x="8" y="8" width="284" height="${H - 16}" rx="10" class="vU"/>` + regions + circles + labels +
    `<text x="20" y="26" class="vlabel small">U</text></svg>`;
}
