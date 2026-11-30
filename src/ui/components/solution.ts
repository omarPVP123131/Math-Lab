// Solución paso a paso con revelado progresivo.
import type { Exercise } from '../../domain/types';
import { h } from '../dom';
import { rich, tex } from '../adapters/katex';
import { vennSvg } from './venn';

export function Solution(ex: Exercise): HTMLElement {
  let shown = 1;
  const total = ex.steps.length;
  const list = h('ol', { class: 'steps' });
  ex.steps.forEach((s, i) => {
    const li = h('li', { class: 'step', 'data-i': i },
      h('div', { class: 'st', html: rich(s.text) }),
      s.math ? h('div', { class: 'sm', html: tex(s.math, true) }) : null,
      s.venn?.length ? h('div', { class: 'sv', html: s.venn.map(vennSvg).join('') }) : null);
    list.appendChild(li);
  });
  const counter = h('span', { class: 'counter' });
  const nextBtn = h('button', { class: 'btn', type: 'button' }, 'Siguiente paso');
  const allBtn = h('button', { class: 'btn ghost', type: 'button' }, 'Mostrar todo');
  const final = h('div', { class: 'final', hidden: true }, h('span', { class: 'final-label' }, 'Respuesta'), h('div', { html: tex(ex.answerTex, true) }));
  const controls = h('div', { class: 'sol-controls' }, nextBtn, allBtn);

  const update = (scroll: boolean) => {
    list.querySelectorAll<HTMLElement>('.step').forEach((li, i) => { li.hidden = i >= shown; });
    counter.textContent = `${Math.min(shown, total)} de ${total}`;
    const done = shown >= total;
    controls.hidden = done;
    final.hidden = !done;
    if (scroll) list.querySelector<HTMLElement>(`.step[data-i="${shown - 1}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  nextBtn.addEventListener('click', () => { shown++; update(true); });
  allBtn.addEventListener('click', () => { shown = total; update(false); });
  update(false);

  return h('section', { class: 'card solution', 'aria-label': 'Solución paso a paso' },
    h('div', { class: 'sol-head' }, h('h2', {}, 'Solución paso a paso'), counter),
    list, controls, final);
}
