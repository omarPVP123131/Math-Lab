// Marcas de los diagramas del rastreo en la página (0.63.0): resaltar el símbolo del diagrama de flujo y la
// llamada del árbol en cada paso, y ajustar el árbol al ancho. Separado de flowchart.ts y call-tree.ts, que solo
// escriben SVG y se usan también en las pruebas sin DOM.
import type { CallNode } from '../../domain/types';
import { callStates } from './call-tree';

/**
 * Resalta en un diagrama ya dibujado el símbolo de la instrucción `id` (y, en una condición, la rama que se
 * toma); el que estaba resaltado queda marcado como el anterior. Devuelve el símbolo resaltado, si lo hay.
 */
export function flowMark(root: ParentNode, id: number | undefined, br?: 'y' | 'n'): Element | null {
  root.querySelectorAll('.fc-n.was').forEach(e => e.classList.remove('was'));
  root.querySelectorAll('.fc-n.cur').forEach(e => { e.classList.remove('cur'); e.classList.add('was'); });
  root.querySelectorAll('.fc-label.cur').forEach(e => e.classList.remove('cur'));
  if (id === undefined) return null;
  const hit = root.querySelector(`.fc-n[data-n~="${id}"]`);
  if (hit) { hit.classList.remove('was'); hit.classList.add('cur'); }
  if (br) root.querySelector(`.fc-label[data-l~="${id}"][data-b="${br}"]`)?.classList.add('cur');
  return hit;
}

/** Escala el árbol para que quepa a lo ancho de su caja (sin bajar de `min`; si no cabe, se desplaza). */
export function fitTree(box: HTMLElement, min = 0.85): void {
  const svg = box.querySelector<SVGSVGElement>('svg.ct-svg');
  const avail = box.clientWidth - 12;
  if (!svg || avail <= 0) return;
  const w = Number(svg.dataset.w), hh = Number(svg.dataset.h);
  const k = Math.min(1, Math.max(min, avail / w));
  svg.setAttribute('width', String(Math.round(w * k)));
  svg.setAttribute('height', String(Math.round(hh * k)));
}

/** Marca el árbol ya dibujado para el paso `at`; devuelve el nodo actual (para desplazarlo a la vista). */
export function callTreeMark(root: ParentNode, calls: CallNode[], at: number, cn: number | undefined): SVGGElement | null {
  const st = callStates(calls, at, cn);
  let cur: SVGGElement | null = null;
  root.querySelectorAll<SVGGElement>('.ct-n, .ct-e').forEach(g => {
    const i = Number(g.dataset.i);
    const s = st[i];
    g.setAttribute('class', `${g.classList.contains('ct-n') ? 'ct-n' : 'ct-e'} ${s}${calls[i].retAt !== undefined && at >= calls[i].retAt! ? ' back' : ''}`);
    if (s === 'cur' && g.classList.contains('ct-n')) cur = g;
  });
  root.querySelector('.ct-main')?.classList.toggle('cur', cn === undefined || cn < 0);
  return cur;
}
