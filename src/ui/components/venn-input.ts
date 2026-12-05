// Respuesta de tipo «regiones»: un diagrama de Venn en el que se seleccionan regiones.
//
// Hay dos controles sincronizados: el diagrama, que se maneja con el puntero (cada clic alterna
// la región bajo él), y una lista de casillas, una por región, que es el control accesible para
// teclado y lectores de pantalla. El diagrama se oculta a las tecnologías de apoyo para no
// duplicar la información.
import { h } from '../dom';
import { regionAt, regionLabels, vennSvg } from './venn';

export interface VennInput {
  el: HTMLElement;
  /** códigos de las regiones seleccionadas, separados por comas («110,100») */
  read(): string;
  clear(): void;
  /** Sombrea exactamente las regiones de `v` (el formato de read()). */
  write(v: string): void;
  focus(): void;
}

export function VennInput(vars: string[], onChange?: () => void, idPrefix = 'vi'): VennInput {
  const regions = regionLabels(vars);
  const shade = regions.map(() => false);
  let hover = -1;

  const pad = h('div', { class: 'vi-diagram' });
  const boxes = regions.map((r, i) => {
    const input = h('input', { type: 'checkbox', id: `${idPrefix}-${r.code}`, 'data-code': r.code }) as HTMLInputElement;
    input.addEventListener('change', () => { shade[i] = input.checked; draw(); onChange?.(); });
    return { input, row: h('label', { class: 'vi-opt', for: `${idPrefix}-${r.code}` }, input, h('span', {}, r.label)) };
  });
  const list = h('fieldset', { class: 'vi-list' }, h('legend', {}, 'Regiones del diagrama'), ...boxes.map(b => b.row));
  const el = h('div', { class: 'venn-input' }, pad, list);

  function draw() {
    pad.innerHTML = vennSvg({ vars, shade }, { hover, decorative: true });
    boxes.forEach((b, i) => { b.input.checked = shade[i]; b.row.classList.toggle('on', shade[i]); });
  }
  const indexAt = (ev: PointerEvent | MouseEvent): number => {
    const svg = pad.querySelector('svg'); if (!svg) return -1;
    const m = svg.getScreenCTM(); if (!m) return -1;
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    const code = regionAt(vars, p.x, p.y);
    return code === null ? -1 : regions.findIndex(r => r.code === code);
  };
  pad.addEventListener('click', ev => {
    const i = indexAt(ev); if (i < 0) return;
    shade[i] = !shade[i];
    draw();
    onChange?.();
  });
  pad.addEventListener('pointermove', ev => {
    if (ev.pointerType !== 'mouse') return;
    const i = indexAt(ev);
    if (i !== hover) { hover = i; draw(); }
  });
  pad.addEventListener('pointerleave', () => { if (hover !== -1) { hover = -1; draw(); } });
  draw();

  return {
    el,
    read: () => regions.filter((_, i) => shade[i]).map(r => r.code).join(','),
    clear() { shade.fill(false); draw(); },
    write(v: string) { const on = new Set(v.split(',').filter(Boolean)); regions.forEach((r, i) => (shade[i] = on.has(r.code))); draw(); },
    focus() { boxes[0]?.input.focus(); },
  };
}
