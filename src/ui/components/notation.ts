// Diálogo «Notación»: referencia rápida de los símbolos y abreviaturas del tema del ejercicio.
// Los contenidos vienen del glosario del dominio (domain/glossary.ts), el mismo que usan el modo
// sin interfaz y docs/glosario.md.
import type { Store } from '../../app/store';
import { infoById } from '../../domain/catalog';
import { TOPIC_ORDER, type Topic } from '../../domain/types';
import {
  abbreviationsIn, ambiguousIn, entriesIn, notationIn, SECTION_LABEL,
  type GlossaryEntry, type GlossarySection,
} from '../../domain/glossary';
import { clear, h } from '../dom';
import { rich, tex } from '../adapters/katex';
import { icon } from '../icons';

/** `código` en Markdown → <code> (se aplica después de escapar el texto). */
const code = (html: string) => html.replace(/`([^`]+)`/g, '<code>$1</code>');

const REPO_GLOSSARY = 'https://github.com/omarPVP123131/Math-Lab/blob/master/docs/glosario.md';

function inputLine(e: GlossaryEntry): HTMLElement | null {
  const i = e.input; if (!i) return null;
  const parts: (string | HTMLElement)[] = [];
  if (i.editor?.length) {
    parts.push('teclee ');
    i.editor.forEach((w, k) => { if (k) parts.push(k === i.editor!.length - 1 ? ' o ' : ', '); parts.push(h('kbd', {}, w)); });
  }
  if (i.key) parts.push(parts.length ? '; en el teclado matemático, ' : 'en el teclado matemático, ', i.key);
  if (!parts.length) return null;
  return h('p', { class: 'nt-input' }, h('span', { class: 'nt-k' }, 'Escritura: '), ...parts, '.');
}

function entryItem(e: GlossaryEntry): HTMLElement {
  return h('li', { class: 'nt-item', id: `nt-${e.id}`, tabindex: -1, 'aria-labelledby': `nt-${e.id}-name` },
    h('div', { class: 'nt-sym', html: tex(e.tex) }),
    h('div', { class: 'nt-body' },
      h('p', { class: 'nt-name', id: `nt-${e.id}-name` }, e.name),
      h('p', { class: 'nt-meaning', html: rich(e.meaning) }),
      e.example ? h('p', { class: 'nt-example', html: `<span class="nt-k">Ejemplo: </span>${rich(e.example)}` }) : null,
      inputLine(e)));
}

export function NotationDialog(store: Store): { el: HTMLDialogElement; open(): void } {
  let topic: Topic = TOPIC_ORDER[0];
  const seg = h('div', { class: 'seg nt-topics', role: 'group', 'aria-label': 'Tema' },
    ...TOPIC_ORDER.map(t => h('button', { type: 'button', 'aria-pressed': 'false', 'data-t': t, onclick: () => { topic = t; render(); } }, SECTION_LABEL[t])));
  const body = h('div', { class: 'nt-content' });
  const el = h('dialog', { class: 'help notation', 'aria-labelledby': 'nt-title' },
    h('div', { class: 'help-head' }, h('h2', { id: 'nt-title' }, 'Notación'),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Cerrar', onclick: () => el.close(), html: icon('close') })),
    seg, body,
    h('p', { class: 'help-foot muted' }, 'Los símbolos de todos los temas, con la escritura en el modo sin interfaz, están en el ',
      h('a', { href: REPO_GLOSSARY, target: '_blank', rel: 'noopener' }, 'glosario completo'), '.'));
  el.addEventListener('click', ev => { if (ev.target === el) el.close(); });

  const list = (s: GlossarySection) => h('ul', { class: 'nt-list', 'aria-label': SECTION_LABEL[s] }, ...entriesIn(s).map(entryItem));

  function render() {
    seg.querySelectorAll<HTMLButtonElement>('button').forEach(b => { const on = b.dataset.t === topic; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
    clear(body);
    const ex = store.get().exercise;
    if (ex && infoById(ex.type)?.topic === topic) {
      const here = notationIn(ex, topic);
      if (here.length) body.append(h('section', { class: 'nt-here', 'aria-labelledby': 'nt-here-title' },
        h('h3', { id: 'nt-here-title' }, 'En este ejercicio'),
        h('ul', { class: 'nt-chips' }, ...here.map(e => h('li', {},
          h('button', {
            class: 'nt-chip', type: 'button',
            onclick: () => {
              const target = el.querySelector<HTMLElement>(`#nt-${e.id}`);
              target?.focus({ preventScroll: true });
              target?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
            },
          }, h('span', { class: 'nt-chip-sym', 'aria-hidden': 'true', html: tex(e.tex) }), h('span', {}, e.name)))))));
    }
    body.append(
      h('section', { 'aria-labelledby': 'nt-sym-title' }, h('h3', { id: 'nt-sym-title' }, `Símbolos de ${SECTION_LABEL[topic].toLowerCase()}`), list(topic)),
      h('section', { 'aria-labelledby': 'nt-gen-title' }, h('h3', { id: 'nt-gen-title' }, SECTION_LABEL.general), list('general')));
    const amb = ambiguousIn(topic);
    if (amb.length) body.append(h('section', { 'aria-labelledby': 'nt-amb-title' },
      h('h3', { id: 'nt-amb-title' }, 'Símbolos con varios significados'),
      h('ul', { class: 'nt-amb' }, ...amb.map(a => h('li', {},
        h('ul', {}, ...a.uses.map(u => h('li', { class: u.section === topic ? 'here' : '' },
          h('span', { class: 'nt-amb-sym', html: tex(u.tex) }),
          h('span', { html: `${rich(u.meaning)} <span class="muted">(${SECTION_LABEL[u.section]})</span>` })))),
        h('p', { class: 'muted', html: rich(a.tip) }))))));
    const abbr = [...abbreviationsIn(topic), ...abbreviationsIn('general')];
    body.append(h('section', { 'aria-labelledby': 'nt-abbr-title' },
      h('h3', { id: 'nt-abbr-title' }, 'Abreviaturas'),
      h('table', { class: 'nt-abbr' },
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Abreviatura'), h('th', { scope: 'col' }, 'Significado'), h('th', { scope: 'col' }, 'Uso'))),
        h('tbody', {}, ...abbr.map(a => h('tr', {},
          h('th', { scope: 'row', html: code(rich(a.abbr)) }),
          h('td', {}, a.full),
          h('td', { html: code(rich(a.usage)) })))))));
  }

  return {
    el,
    open() {
      const ex = store.get().exercise;
      topic = (ex && infoById(ex.type)?.topic) || topic;
      render();
      el.showModal();
      body.scrollTop = 0;
    },
  };
}
