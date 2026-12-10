// Página de la calculadora (#calculadora, 0.51.0).
import type { Store } from '../../app/store';
import { h } from '../dom';
import { Calculator } from './calculator';
import { Formulario } from './formulario';

export function CalculatorPage(store: Store): HTMLElement {
  const el = h('section', { class: 'home calc-page', 'aria-labelledby': 'calc-title', hidden: true });
  const calc = Calculator({ idp: 'cp' });
  const fm = Formulario({ idp: 'fp' });
  el.append(
    h('header', { class: 'home-head' },
      h('nav', { class: 'crumbs', 'aria-label': 'Ruta' }, h('ol', {}, h('li', {}, h('a', { href: '#inicio' }, 'Inicio')), h('li', { 'aria-current': 'page' }, 'Calculadora'))),
      h('h2', { class: 'home-title', id: 'calc-title', tabindex: -1 }, 'Calculadora'),
      h('p', { class: 'home-lead' }, 'Calculadora científica con resultados exactos (fracciones, radicales, complejos y múltiplos de π) y herramientas para cada materia. Funciona sin conexión. Desde un ejercicio se abre con el botón de la calculadora o con Alt+C.')),
    calc.el,
    h('section', { class: 'card calc-card fm-card', 'aria-labelledby': 'fp-t' },
      h('h3', { id: 'fp-t' }, 'Formulario por tema'),
      h('p', { class: 'muted calc-tools-lead' }, 'Las fórmulas y reglas que se usan en los ejercicios de cada tema. Desde un ejercicio se abre con Alt+F.'),
      fm.el));
  const render = () => {
    const mine = store.get().view?.kind === 'calculator';
    el.hidden = !mine;
    if (!mine) return;
    document.title = 'Calculadora · Math Lab';
    fm.refresh();   // por si cambió el nombre de las notas
    calc.reload();  // por si se calculó en el diálogo de un ejercicio
    scrollTo(0, 0);
    el.querySelector<HTMLElement>('.home-title')?.focus({ preventScroll: true });
  };
  store.on(['view'], render);
  render();
  return el;
}
