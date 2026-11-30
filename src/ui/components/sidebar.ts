// Lista de tipos de ejercicio agrupados por tema. En móvil funciona como cajón lateral.
import type { Store } from '../../app/store';
import type { Controller } from '../../app/controller';
import { byTopic } from '../../domain/registry';
import { TOPIC_LABEL, type Topic } from '../../domain/types';
import { h } from '../dom';
import { tex } from '../adapters/katex';

const TOPIC_ICON: Record<Topic, string> = { complex: '\\mathbb{C}', sets: '\\cup' };

export function Sidebar(store: Store, ctl: Controller): HTMLElement[] {
  const nav = h('nav', { class: 'side', 'aria-label': 'Tipos de ejercicio' });
  for (const topic of ['complex', 'sets'] as Topic[]) {
    const list = h('ul', { class: 'type-list' });
    for (const g of byTopic(topic)) {
      list.appendChild(h('li', {},
        h('button', { class: 'type', type: 'button', 'data-id': g.id, onclick: () => ctl.selectType(g.id) },
          h('span', { class: 't' }, g.title),
          h('span', { class: 'd' }, g.description),
          h('span', { class: 'badge', 'data-badge': g.id }))));
    }
    nav.appendChild(h('section', { class: 'group' }, h('h2', { html: `${tex(TOPIC_ICON[topic])} ${TOPIC_LABEL[topic]}` }), list));
  }
  const backdrop = h('div', { class: 'backdrop', onclick: () => ctl.toggleDrawer(false) });

  const render = () => {
    const { exercise, stats, drawerOpen } = store.get();
    nav.querySelectorAll<HTMLButtonElement>('.type').forEach(b => {
      const on = b.dataset.id === exercise?.type;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    nav.querySelectorAll<HTMLElement>('[data-badge]').forEach(el => {
      const p = stats.perType[el.dataset.badge!];
      el.textContent = p && p.s ? String(p.s) : '';
      el.title = p ? `${p.s} resueltos de ${p.a} intentos` : '';
    });
    nav.classList.toggle('open', drawerOpen);
    backdrop.classList.toggle('open', drawerOpen);
  };
  store.on(['exercise', 'stats', 'drawerOpen'], render);
  render();
  return [nav, backdrop];
}
