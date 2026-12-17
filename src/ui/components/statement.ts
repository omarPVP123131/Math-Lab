// Enunciado de un ejercicio (datos, programa, pregunta, figura y expresión), con las mismas clases
// que el panel de práctica. Lo usan las páginas del simulacro (en curso, resultados e impresión).
import type { CodeLang, Exercise } from '../../domain/types';
import { focusableWhenScrollable } from '../a11y';
import { h } from '../dom';
import { rich, tex } from '../adapters/katex';
import { vennSvg } from './venn';
import { sagittalSvg } from './sagittal';
import { digraphSvg } from './digraph';
import { flowchartSvg } from './flowchart';
import { filesHtml } from './files-diagram';
import { heapSvg } from './heap-diagram';
import { plotSvg } from './plot';
import { CodeView } from './code-view';
import { MusicFigure } from './staff';

const isMathOnly = (s: string) => /^\$[^$]+\$$/.test(s.trim());

/** Diagrama de flujo con su recuadro desplazable accesible. */
function flowFig(spec: NonNullable<Exercise['flow']>): HTMLElement {
  const el = h('div', { class: 'ex-figure', html: flowchartSvg(spec) });
  el.querySelectorAll<HTMLElement>('.flow-scroll').forEach(x => focusableWhenScrollable(x, 'Diagrama de flujo (desplazable con las flechas)'));
  return el;
}

/** Datos que son renglones numerados de código («**3.** `Leer n`»), como los da numberedLines. */
export const codeLines = (g: string[]) => g.length >= 3 && g.every(x => /^\*\*\d+\.\*\* `[^`]*`$/.test(x));

export function Statement(ex: Exercise, lang: CodeLang, onLang: (l: CodeLang) => void): { el: HTMLElement; setLang(l: CodeLang): void } {
  const code = ex.code ? CodeView(ex.code, lang, onLang) : null;
  const el = h('div', { class: 'statement' },
    ex.given?.length ? (codeLines(ex.given)
      // Un listado con renglones numerados (pseudocódigo con huecos): un bloque de código que se desplaza entero.
      ? focusableWhenScrollable(h('ul', { class: 'given lines', 'aria-label': 'Datos: pseudocódigo' }, ...ex.given.map(item => h('li', { html: rich(item) }))), 'Pseudocódigo (desplazable con las flechas)')
      : h('ul', { class: 'given', 'aria-label': 'Datos' },
        ...ex.given.map(item => focusableWhenScrollable(h('li', { class: isMathOnly(item) ? 'm' : '', html: rich(item) }), 'Dato (desplazable con las flechas)')))) : null,
    code ? h('div', { class: 'code-slot' }, code.el) : null,
    h('div', { class: 'prompt', html: rich(ex.prompt) }),
    ex.figure || ex.arrows || ex.graph ? h('div', { class: 'ex-figure', html: ex.figure ? vennSvg(ex.figure) : ex.arrows ? sagittalSvg(ex.arrows) : digraphSvg(ex.graph!) }) : null,
    MusicFigure(ex),
    ex.display ? focusableWhenScrollable(h('div', { class: `display${ex.code ? ' out' : ''}`, html: tex(ex.display, true) }), 'Expresión del enunciado (desplazable con las flechas)') : null,
    ex.plot ? h('div', { class: 'ex-figure', html: plotSvg(ex.plot) }) : null,
    ex.flow ? flowFig(ex.flow) : null,
    ex.heap ? focusableWhenScrollable(h('div', { class: 'ex-figure sv-heap', html: heapSvg(ex.heap) }), 'Memoria (desplazable con las flechas)') : null,
    ex.files ? h('div', { class: 'ex-figure sv-files', html: filesHtml(ex.files) }) : null);
  return { el, setLang: l => code?.setLang(l) };
}
