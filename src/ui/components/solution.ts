// Solución paso a paso con revelado progresivo.
import { announce, focusableWhenScrollable, speechFromHtml } from '../a11y';
import type { Exercise, TableSpec } from '../../domain/types';
import { h } from '../dom';
import { rich, tex, texWrapped } from '../adapters/katex';
import { vennSvg } from './venn';
import { sagittalSvg } from './sagittal';
import { digraphSvg } from './digraph';

/** Tabla de un paso (rastreo de un programa, decisiones de un if): celdas con `código` y $LaTeX$. */
function tableHtml(t: TableSpec): string {
  const cell = (tag: 'th' | 'td', x: string, i: number) => `<${tag}${tag === 'th' ? ' scope="col"' : ''}${i === 0 ? ' class="c0"' : ''}>${rich(x)}</${tag}>`;
  return `<table>${t.caption ? `<caption>${rich(t.caption)}</caption>` : ''}<thead><tr>${t.head.map((x, i) => cell('th', x, i)).join('')}</tr></thead>`
    + `<tbody>${t.rows.map(r => `<tr>${r.map((x, i) => cell('td', x, i)).join('')}</tr>`).join('')}</tbody></table>`;
}

export function Solution(ex: Exercise): HTMLElement {
  let shown = 1;
  const total = ex.steps.length;
  const list = h('ol', { class: 'steps' });
  ex.steps.forEach((s, i) => {
    const li = h('li', { class: 'step', 'data-i': i, tabindex: -1 },
      h('div', { class: 'st', html: rich(s.text) }),
      s.math ? focusableWhenScrollable(h('div', { class: 'sm', html: texWrapped(s.math) })) : null,
      s.venn?.length ? h('div', { class: 'sv', html: s.venn.map(v => vennSvg(v)).join('') }) : null,
      s.arrows ? h('div', { class: 'sv', html: sagittalSvg(s.arrows) }) : null,
      s.graph ? h('div', { class: 'sv', html: digraphSvg(s.graph) }) : null,
      s.table ? focusableWhenScrollable(h('div', { class: 'st-table', html: tableHtml(s.table) }), 'Tabla (desplazable con las flechas)') : null);
    list.appendChild(li);
  });
  const counter = h('span', { class: 'counter' });
  const nextBtn = h('button', { class: 'btn', type: 'button' }, 'Siguiente paso');
  const allBtn = h('button', { class: 'btn ghost', type: 'button' }, 'Mostrar todo');
  const finalMath = focusableWhenScrollable(h('div', { class: 'final-math', html: tex(ex.answerTex, true) }), 'Respuesta (desplazable con las flechas)');
  const final = h('div', { class: 'final', hidden: true, tabindex: -1 }, h('span', { class: 'final-label' }, 'Respuesta'), finalMath);
  const controls = h('div', { class: 'sol-controls' }, nextBtn, allBtn);

  const update = (scroll: boolean) => {
    list.querySelectorAll<HTMLElement>('.step').forEach((li, i) => { li.hidden = i >= shown; });
    counter.textContent = `${Math.min(shown, total)} de ${total}`;
    const done = shown >= total;
    controls.hidden = done;
    final.hidden = !done;
    if (scroll) list.querySelector<HTMLElement>(`.step[data-i="${shown - 1}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  const stepSpeech = (i: number) => speechFromHtml(list.querySelector(`.step[data-i="${i}"]`)?.innerHTML ?? '');
  // Al mostrar el último paso los controles desaparecen: el foco pasa a la respuesta para no perderse.
  nextBtn.addEventListener('click', () => {
    shown++; update(true);
    announce(`Paso ${shown} de ${total}: ${stepSpeech(shown - 1)}`);
    if (shown >= total) final.focus();
  });
  allBtn.addEventListener('click', () => {
    const first = shown;
    shown = total; update(false);
    announce(`Se muestran todos los pasos. Respuesta: ${speechFromHtml(finalMath.innerHTML)}`);
    const target = list.querySelector<HTMLElement>(`.step[data-i="${first}"]`) ?? final;
    target.focus();
  });
  update(false);

  return h('section', { class: 'card solution', 'aria-label': 'Solución paso a paso', tabindex: -1 },
    h('div', { class: 'sol-head' }, h('h2', {}, 'Solución paso a paso'), counter),
    list, controls, final);
}
