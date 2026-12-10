// Formulario por tema (0.51.0): las fórmulas y reglas de cada tema, elegidas por materia y tema. Lo usan el
// diálogo del ejercicio (Alt+F, abre el tema del ejercicio) y la página de la calculadora.
import { FORMULAS, type Formula } from '../../domain/formulas';
import { AREA_ORDER, AREA_SHORT, AREA_TOPICS, TOPIC_LABEL, areaOf, type Area, type Topic } from '../../domain/types';
import { splitTexList } from '../../core/tex-list';
import { clear, h } from '../dom';
import { esc, rich, tex } from '../adapters/katex';

export interface FormularioView { el: HTMLElement; setTopic(t: Topic): void; refresh(): void }

/** Fórmula destacada; las listas («a, \qquad b» o «a; \qquad b») se reparten en renglones si no caben. */
function formulaTex(s: string): string {
  const parts = splitTexList(s.replace(/;(\s*\\q?quad(?![a-zA-Z]))/g, ',$1'));
  if (parts.length < 2) return `<div class="fm-tex">${tex(s, true)}</div>`;
  return `<div class="fm-tex tex-list">${parts.map(p => `<span class="tex-item">${tex(p, true)}</span>`).join('')}</div>`;
}

function item(fm: Formula): HTMLElement {
  return h('li', { class: 'fm-item' },
    h('h4', { class: 'fm-name' }, fm.name),
    fm.tex ? h('div', { class: 'fm-scroll', html: formulaTex(fm.tex) }) : null,
    fm.code ? h('pre', { class: 'fm-code', html: esc(fm.code) }) : null,
    fm.text ? h('p', { class: 'fm-text', html: rich(fm.text) }) : null);
}

export function Formulario(opts: { idp: string; topic?: Topic }): FormularioView {
  const { idp } = opts;
  let topic: Topic = opts.topic ?? 'complex';
  const areaBtns = AREA_ORDER.map(a => h('button', { type: 'button', 'aria-pressed': 'false', 'data-a': a, onclick: () => setTopic(AREA_TOPICS[a][0]) }, AREA_SHORT[a]));
  const areaSeg = h('div', { class: 'seg fm-areas', role: 'group', 'aria-label': 'Materia' }, ...areaBtns);
  const sel = h('select', { id: `${idp}-topic`, class: 'fm-topic' }) as HTMLSelectElement;
  sel.addEventListener('change', () => setTopic(sel.value as Topic));
  const list = h('ol', { class: 'fm-list', 'aria-live': 'polite' });
  const el = h('div', { class: 'fm' },
    h('div', { class: 'fm-bar' }, areaSeg,
      h('div', { class: 'fm-pick' }, h('label', { for: `${idp}-topic` }, 'Tema'), sel)),
    list);

  let shownArea: Area | null = null;
  function setTopic(t: Topic) {
    topic = t;
    const a = areaOf(t);
    areaBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.a === a)));
    if (shownArea !== a) {
      clear(sel);
      for (const x of AREA_TOPICS[a]) sel.append(h('option', { value: x }, TOPIC_LABEL[x]));
      shownArea = a;
    }
    sel.value = t;
    refresh();
  }
  function refresh() {
    clear(list);
    for (const fm of FORMULAS[topic]) list.append(item(fm));
  }
  setTopic(topic);
  return { el, setTopic, refresh };
}
