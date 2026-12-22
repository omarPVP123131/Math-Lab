// Solución paso a paso con revelado progresivo.
import { announce, focusableWhenScrollable, speechFromHtml } from '../a11y';
import type { CodeLang, Exercise, OtherLangs, TableSpec } from '../../domain/types';
import { h } from '../dom';
import { rich, tex, texProse, texWrapped } from '../adapters/katex';
import { vennSvg } from './venn';
import { sagittalSvg } from './sagittal';
import { digraphSvg } from './digraph';
import { flowchartSvg } from './flowchart';
import { filesHtml } from './files-diagram';
import { heapSvg } from './heap-diagram';
import { plotSvg } from './plot';
import { icon } from '../icons';
import { graphHash, plotToLines } from '../../domain/graph-link';
import { CodeView } from './code-view';
import { MusicFigure } from './staff';
import { Stepper } from './stepper';

/** Tabla de un paso (rastreo de un programa, decisiones de un if): celdas con `código` y $LaTeX$. */
function tableHtml(t: TableSpec): string {
  const cell = (tag: 'th' | 'td', x: string, i: number) => `<${tag}${tag === 'th' ? ' scope="col"' : ''}${i === 0 ? ' class="c0"' : ''}>${rich(x)}</${tag}>`;
  return `<table${t.wrap ? ' class="wrap"' : ''}>${t.caption ? `<caption>${rich(t.caption)}</caption>` : ''}<thead><tr>${t.head.map((x, i) => cell('th', x, i)).join('')}</tr></thead>`
    + `<tbody>${t.rows.map(r => `<tr>${r.map((x, i) => cell('td', x, i)).join('')}</tr>`).join('')}</tbody></table>`;
}

/**
 * @param lang lenguaje de los listados de la solución (Programación)
 * @param onLang se llama al elegir otro lenguaje en un listado (guarda la preferencia)
 */
export function Solution(ex: Exercise, lang: CodeLang = 'c', onLang: (l: CodeLang) => void = () => {}, opts: { all?: boolean; heading?: 'h2' | 'h3' | 'h4' } = {}): HTMLElement & { setLang(l: CodeLang): void } {
  // `all`: todos los pasos a la vista (resultados del simulacro y versión impresa).
  let shown = opts.all ? Math.max(1, ex.steps.length) : 1;
  const views: ReturnType<typeof CodeView>[] = [];
  const total = ex.steps.length;
  const list = h('ol', { class: 'steps' });
  // Pasos con otra versión en otro lenguaje (byLang): su texto y su tabla se repintan al cambiar de lenguaje.
  const repaint: ((l: CodeLang) => void)[] = [];
  const pick = <T>(base: T, l: CodeLang, alt: T | undefined) => (l !== 'c' && alt !== undefined && (!ex.code || ex.code[l] !== undefined) ? alt : base);
  ex.steps.forEach((s, i) => {
    const text = h('div', { class: 'st', html: rich(pick(s.text, lang, s.byLang?.[lang as OtherLangs]?.text)) });
    const tableBox = s.table ? h('div', { class: 'st-table', html: tableHtml(pick(s.table, lang, s.byLang?.[lang as OtherLangs]?.table)) }) : null;
    if (s.byLang) repaint.push(l => {
      text.innerHTML = rich(pick(s.text, l, s.byLang?.[l as OtherLangs]?.text));
      if (tableBox && s.table) tableBox.innerHTML = tableHtml(pick(s.table, l, s.byLang?.[l as OtherLangs]?.table));
    });
    const li = h('li', { class: 'step', 'data-i': i, tabindex: -1 },
      text,
      s.math ? focusableWhenScrollable(h('div', { class: 'sm', html: texWrapped(s.math) })) : null,
      s.venn?.length ? h('div', { class: 'sv', html: s.venn.map(v => vennSvg(v)).join('') }) : null,
      s.arrows ? h('div', { class: 'sv', html: sagittalSvg(s.arrows) }) : null,
      s.graph ? h('div', { class: 'sv', html: digraphSvg(s.graph) }) : null,
      s.heap ? focusableWhenScrollable(h('div', { class: 'sv sv-heap', html: heapSvg(s.heap) }), 'Memoria (desplazable con las flechas)') : null,
      s.files ? h('div', { class: 'sv sv-files', html: filesHtml(s.files) }) : null,
      s.flow ? (() => { const el = h('div', { class: 'sv', html: flowchartSvg(s.flow) }); el.querySelectorAll<HTMLElement>('.flow-scroll').forEach(x => focusableWhenScrollable(x, 'Diagrama de flujo (desplazable con las flechas)')); return el; })() : null,
      s.plot ? h('div', { class: 'sv' }, h('div', { class: 'plot-wrap' }, h('div', { html: plotSvg(s.plot) }),
        h('a', { class: 'plot-open', href: graphHash(plotToLines(s.plot)), target: '_blank', rel: 'noopener', html: `${icon('graph', 15)}<span>Abrir en la graficadora</span><span class="sr-only"> (en otra pestaña)</span>` }))) : null,
      MusicFigure(s, true),
      s.code ? (() => { const v = CodeView(s.code, lang, onLang); views.push(v); return h('div', { class: 'st-code' }, v.el); })() : null,
      s.exec && ex.code ? (() => { const v = Stepper(s.exec, ex.code, lang); views.push(v); return v.el; })() : null,
      tableBox ? focusableWhenScrollable(tableBox, 'Tabla (desplazable con las flechas)') : null);
    list.appendChild(li);
  });
  const counter = h('span', { class: 'counter' });
  const nextBtn = h('button', { class: 'btn', type: 'button' }, 'Siguiente paso');
  const allBtn = h('button', { class: 'btn ghost', type: 'button' }, 'Mostrar todo');
  // Si la respuesta es una opción con código, se muestra en el lenguaje del listado.
  const answerHtml = (l: CodeLang) => {
    const a = ex.answer;
    const alt = a.kind === 'choice' ? a.options.find(o => o.id === a.correct)?.langLabel?.[l] : undefined;
    if (alt) return rich(alt);
    const prose = texProse(ex.answerTex);
    return prose ? `<div class="final-prose">${prose}</div>` : tex(ex.answerTex, true);
  };
  const finalMath = focusableWhenScrollable(h('div', { class: 'final-math', html: answerHtml(lang) }), 'Respuesta (desplazable con las flechas)');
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

  const section = h('section', { class: 'card solution', 'aria-label': 'Solución paso a paso', tabindex: -1 },
    h('div', { class: 'sol-head' }, h(opts.heading ?? 'h2', {}, 'Solución paso a paso'), opts.all ? null : counter),
    list, controls, final) as HTMLElement & { setLang(l: CodeLang): void };
  section.setLang = l => { views.forEach(v => v.setLang(l)); repaint.forEach(f => f(l)); if (ex.answer.kind === 'choice') finalMath.innerHTML = answerHtml(l); };
  return section;
}
