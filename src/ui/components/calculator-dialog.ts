// Diálogo de la calculadora desde un ejercicio (Alt+C): abre las herramientas de la materia del ejercicio.
import type { Store } from '../../app/store';
import { areaOf } from '../../domain/types';
import { infoById } from '../../domain/catalog';
import { h } from '../dom';
import { icon } from '../icons';
import { Calculator } from './calculator';

export function CalculatorDialog(store: Store): { el: HTMLDialogElement; open(): void } {
  const calc = Calculator({ idp: 'cd' });
  const el = h('dialog', { class: 'help calc-dialog', 'aria-labelledby': 'cd-title' },
    h('div', { class: 'help-head' }, h('h2', { id: 'cd-title' }, 'Calculadora'),
      h('a', { class: 'btn ghost sm', href: '#calculadora', title: 'Abrir la calculadora en su propia página', onclick: () => el.close() }, 'Página completa'),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Cerrar', onclick: () => el.close(), html: icon('close') })),
    calc.el);
  el.addEventListener('click', ev => { if (ev.target === el) el.close(); });
  return {
    el,
    open() {
      const ex = store.get().exercise;
      const info = ex ? infoById(ex.type) : undefined;
      calc.reload();
      if (info) calc.setArea(areaOf(info.topic));
      if (!el.open) el.showModal();
      calc.focus();
    },
  };
}
