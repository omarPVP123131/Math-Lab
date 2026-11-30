// Diálogo de ayuda: atajos, cómo escribir y ajustes.
import type { Controller } from '../../app/controller';
import { h } from '../dom';
import { tex } from '../adapters/katex';
import { CDN } from '../../services/cdn';
import { toast } from './toast';

const SHORTCUTS: [string, string][] = [
  ['Enter', 'Verificar respuesta'], ['Alt + N', 'Nuevo ejercicio'], ['Alt + H', 'Mostrar pista'], ['Alt + S', 'Ver solución'],
  ['Alt + K', 'Mostrar/ocultar teclado matemático'], ['Alt + 1 / 2 / 3', 'Cambiar dificultad'], ['?', 'Abrir esta ayuda'], ['Esc', 'Cerrar'],
];
const SYNTAX: [string, string, string][] = [
  ['/', '\\frac{a}{b}', 'Fracción'], ['^', 'x^{n}', 'Potencia'], ['sqrt', '\\sqrt{x}', 'Raíz'], ['pi', '\\pi', 'Pi'],
  ['pm', '\\pm', 'Más-menos'], ['cis', '\\operatorname{cis}\\theta', 'cos θ + i sen θ'], ['cup  /  union', '\\cup', 'Unión'],
  ['cap  /  inter', '\\cap', 'Intersección'], ['menos', '\\setminus', 'Diferencia'], ['delta', '\\triangle', 'Dif. simétrica'],
  ['comp  o  ^c', 'A^{c}', 'Complemento'], ['vacio', '\\varnothing', 'Conjunto vacío'], ['{', '\\{\\,\\}', 'Llaves'],
];

export function HelpDialog(ctl: Controller): { el: HTMLDialogElement; open(): void } {
  const reset = h('button', { class: 'btn danger', type: 'button' }, 'Reiniciar estadísticas');
  reset.addEventListener('click', () => { if (confirm('¿Borrar todas tus estadísticas?')) { ctl.resetStats(); toast('Estadísticas reiniciadas'); } });
  const el = h('dialog', { class: 'help', 'aria-labelledby': 'help-title' },
    h('div', { class: 'help-head' }, h('h2', { id: 'help-title' }, 'Ayuda'), h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Cerrar', onclick: () => el.close() }, '✕')),
    h('div', { class: 'help-grid' },
      h('section', {}, h('h3', {}, 'Atajos de teclado'),
        h('table', {}, h('tbody', {}, ...SHORTCUTS.map(([k, d]) => h('tr', {}, h('td', {}, h('kbd', {}, k)), h('td', {}, d)))))),
      h('section', {}, h('h3', {}, 'Cómo escribir'),
        h('p', { class: 'muted' }, 'En el campo matemático puedes teclear estas palabras y se convierten solas:'),
        h('table', {}, h('tbody', {}, ...SYNTAX.map(([k, t, d]) => h('tr', {}, h('td', {}, h('kbd', {}, k)), h('td', { html: tex(t) }), h('td', { class: 'muted' }, d))))))),
    h('section', { class: 'help-foot' },
      h('p', { class: 'muted' }, `Las respuestas se verifican con aritmética exacta en tu navegador. Librerías por CDN: KaTeX ${CDN.katex.version} y MathLive ${CDN.mathlive.version}.`),
      reset));
  el.addEventListener('click', ev => { if (ev.target === el) el.close(); });
  return { el, open: () => el.showModal() };
}
