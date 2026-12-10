// Diálogo «Formulario» desde un ejercicio (Alt+F): abre las fórmulas del tema del ejercicio.
import type { Store } from '../../app/store';
import { infoById } from '../../domain/catalog';
import { h } from '../dom';
import { icon } from '../icons';
import { Formulario } from './formulario';

export function FormularioDialog(store: Store): { el: HTMLDialogElement; open(): void } {
  const fm = Formulario({ idp: 'fd' });
  const el = h('dialog', { class: 'help fm-dialog', 'aria-labelledby': 'fd-title' },
    h('div', { class: 'help-head' }, h('h2', { id: 'fd-title' }, 'Formulario'),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Cerrar', onclick: () => el.close(), html: icon('close') })),
    fm.el);
  el.addEventListener('click', ev => { if (ev.target === el) el.close(); });
  return {
    el,
    open() {
      const ex = store.get().exercise;
      const info = ex ? infoById(ex.type) : undefined;
      if (info) fm.setTopic(info.topic); else fm.refresh();
      if (!el.open) el.showModal();
      el.querySelector<HTMLElement>('.fm-topic')?.focus();
    },
  };
}
