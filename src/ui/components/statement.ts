// Enunciado de un ejercicio (datos, programa, pregunta, figura y expresión), con las mismas clases
// que el panel de práctica. Lo usan las páginas del simulacro (en curso, resultados e impresión).
import type { CodeLang, Exercise } from '../../domain/types';
import { focusableWhenScrollable } from '../a11y';
import { h } from '../dom';
import { rich, tex } from '../adapters/katex';
import { vennSvg } from './venn';
import { sagittalSvg } from './sagittal';
import { digraphSvg } from './digraph';
import { plotSvg } from './plot';
import { CodeView } from './code-view';
import { MusicFigure } from './staff';

const isMathOnly = (s: string) => /^\$[^$]+\$$/.test(s.trim());

export function Statement(ex: Exercise, lang: CodeLang, onLang: (l: CodeLang) => void): { el: HTMLElement; setLang(l: CodeLang): void } {
  const code = ex.code ? CodeView(ex.code, lang, onLang) : null;
  const el = h('div', { class: 'statement' },
    ex.given?.length ? h('ul', { class: 'given', 'aria-label': 'Datos' },
      ...ex.given.map(item => focusableWhenScrollable(h('li', { class: isMathOnly(item) ? 'm' : '', html: rich(item) }), 'Dato (desplazable con las flechas)'))) : null,
    code ? h('div', { class: 'code-slot' }, code.el) : null,
    h('div', { class: 'prompt', html: rich(ex.prompt) }),
    ex.figure || ex.arrows || ex.graph ? h('div', { class: 'ex-figure', html: ex.figure ? vennSvg(ex.figure) : ex.arrows ? sagittalSvg(ex.arrows) : digraphSvg(ex.graph!) }) : null,
    MusicFigure(ex),
    ex.display ? focusableWhenScrollable(h('div', { class: `display${ex.code ? ' out' : ''}`, html: tex(ex.display, true) }), 'Expresión del enunciado (desplazable con las flechas)') : null,
    ex.plot ? h('div', { class: 'ex-figure', html: plotSvg(ex.plot) }) : null);
  return { el, setLang: l => code?.setLang(l) };
}
