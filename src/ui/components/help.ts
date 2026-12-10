// Diálogo de ayuda: atajos, escritura en el editor y acceso al modo sin interfaz.
import { focusableWhenScrollable } from '../a11y';
import { h } from '../dom';
import { tex } from '../adapters/katex';
import { icon, iconLabel } from '../icons';
import { VENDOR } from '../../services/vendor-manifest';
import { toast } from './toast';
import { GLOSSARY } from '../../domain/glossary';

const SHORTCUTS: [string, string][] = [
  ['Enter', 'Verificar la respuesta'], ['Ctrl + Enter', 'Verificar la salida de un programa (Enter agrega una línea)'], ['Alt + N', 'Nuevo ejercicio'], ['Alt + H', 'Mostrar una pista'], ['Alt + S', 'Ver la solución'],
  ['Alt + K', 'Mostrar u ocultar el teclado matemático'], ['Alt + M', 'Activar o desactivar la práctica mixta'], ['Alt + P', 'Progreso e historial'],
  ['Alt + G', 'Notación y abreviaturas del tema'], ['Alt + C', 'Calculadora'], ['Alt + F', 'Formulario del tema'], ['Alt + 1 / 2 / 3 / 4', 'Cambiar la dificultad'], ['?', 'Abrir esta ayuda'], ['Esc', 'Cerrar diálogos y menús'],
];
// Atajos de escritura: los propios vienen del glosario, que es también su documentación.
const SYNTAX: [string, string, string][] = [
  ['/', '\\frac{a}{b}', 'Fracción'], ['^', 'x^{n}', 'Potencia'], ['sqrt', '\\sqrt{x}', 'Raíz cuadrada'],
  ...GLOSSARY.filter(e => e.input?.editor?.some(w => /^[a-z]+$/.test(w)) && !e.input.editor.includes('cos'))
    .map(e => [e.input!.editor!.join('  /  '), e.tex, e.name] as [string, string, string]),
  ['{', '\\{\\,\\}', 'Llaves de conjunto'],
];
const CLI_SNIPPET = 'node math-lab.mjs new --topic complex\nnode math-lab.mjs check "2 ± 3i"\nnode math-lab.mjs mcp   # servidor para agentes de IA';

export function HelpDialog(): { el: HTMLDialogElement; open(): void } {
  const copy = h('button', { class: 'btn ghost sm', type: 'button', html: iconLabel('copy', 'Copiar') });
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(CLI_SNIPPET); toast('Comandos copiados'); } catch { toast('No se pudo copiar'); }
  });
  const el = h('dialog', { class: 'help', 'aria-labelledby': 'help-title' },
    h('div', { class: 'help-head' }, h('h2', { id: 'help-title' }, 'Ayuda'),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Cerrar', onclick: () => el.close(), html: icon('close') })),
    h('div', { class: 'help-grid' },
      h('section', {}, h('h3', {}, 'Atajos de teclado'),
        h('table', {}, h('tbody', {}, ...SHORTCUTS.map(([k, d]) => h('tr', {}, h('td', {}, h('kbd', {}, k)), h('td', {}, d)))))),
      h('section', {}, h('h3', {}, 'Escritura en el editor'),
        h('p', { class: 'muted' }, 'Al teclear estas palabras en un campo matemático se convierten automáticamente:'),
        h('table', {}, h('tbody', {}, ...SYNTAX.map(([k, t, d]) => h('tr', {}, h('td', {}, h('kbd', {}, k)), h('td', { html: tex(t) }), h('td', { class: 'muted' }, d))))))),
    h('section', { class: 'help-cli' },
      h('h3', { html: iconLabel('terminal', 'Modo sin interfaz') }),
      h('p', { class: 'muted' }, 'La misma aplicación funciona desde la terminal y como servidor para agentes de IA (JSON-RPC y Model Context Protocol). Requiere Node 20 o posterior y no tiene dependencias.'),
      focusableWhenScrollable(h('pre', { class: 'code' }, CLI_SNIPPET), 'Comandos de la terminal (desplazable con las flechas)'),
      h('div', { class: 'help-cli-actions' },
        h('a', { class: 'btn sm', href: './math-lab.mjs', download: 'math-lab.mjs', html: iconLabel('download', 'Descargar math-lab.mjs') }),
        copy)),
    h('p', { class: 'help-foot muted' }, `Las respuestas se verifican con aritmética exacta en el navegador. Bibliotecas: KaTeX ${VENDOR.katex.version} y MathLive ${VENDOR.mathlive.version}, servidas desde este mismo sitio.`),
    h('p', { class: 'help-foot muted' }, 'Math Lab © 2026 omarPVP123131. Software libre con licencia AGPL-3.0: puede usarlo, estudiarlo y compartirlo, conservando este crédito. Las visitas se cuentan de forma anónima, sin cookies ni datos personales. ',
      h('a', { href: 'https://github.com/omarPVP123131/Math-Lab', target: '_blank', rel: 'noopener' }, 'Código fuente')));
  el.addEventListener('click', ev => { if (ev.target === el) el.close(); });
  return { el, open: () => el.showModal() };
}
