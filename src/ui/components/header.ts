// Barra superior: marca, estadísticas y controles globales.
import type { Store } from '../../app/store';
import type { Controller } from '../../app/controller';
import type { Theme } from '../../services/storage';
import { h } from '../dom';
import { tex } from '../adapters/katex';

const THEME_NEXT: Record<Theme, Theme> = { auto: 'light', light: 'dark', dark: 'auto' };
const THEME_ICON: Record<Theme, string> = { auto: '◐', light: '☀', dark: '☾' };
const THEME_LABEL: Record<Theme, string> = { auto: 'Tema: automático', light: 'Tema: claro', dark: 'Tema: oscuro' };

export function Header(store: Store, ctl: Controller, openHelp: () => void): HTMLElement {
  const statsBox = h('div', { class: 'stats', 'aria-label': 'Estadísticas' });
  const themeBtn = h('button', { class: 'icon-btn', type: 'button', onclick: () => ctl.setTheme(THEME_NEXT[store.get().prefs.theme]) });
  const kbBtn = h('button', { class: 'icon-btn', type: 'button', title: 'Teclado matemático (Alt+K)', 'aria-label': 'Mostrar u ocultar teclado matemático', onclick: () => ctl.toggleKeyboard() }, '⌨');
  const helpBtn = h('button', { class: 'icon-btn', type: 'button', title: 'Ayuda y atajos (?)', 'aria-label': 'Ayuda y atajos', onclick: openHelp }, '?');
  const menuBtn = h('button', { class: 'icon-btn menu-btn', type: 'button', 'aria-label': 'Abrir lista de temas', onclick: () => ctl.toggleDrawer() }, '☰');

  const el = h('header', { class: 'top' },
    h('div', { class: 'brand' }, menuBtn,
      h('span', { class: 'logo', 'aria-hidden': 'true', html: tex('i') }),
      h('div', {}, h('h1', {}, 'Álgebra Lab'), h('p', {}, 'Álgebra superior · ejercicios infinitos con solución paso a paso'))),
    h('div', { class: 'top-right' }, statsBox, h('div', { class: 'top-actions' }, kbBtn, themeBtn, helpBtn)),
  );

  const render = () => {
    const { stats, prefs } = store.get();
    const pct = stats.attempted ? Math.round((100 * stats.solved) / stats.attempted) : 0;
    statsBox.innerHTML = `
      <div><b>${stats.solved}</b><span>resueltos</span></div>
      <div><b>${pct}%</b><span>precisión</span></div>
      <div><b>${stats.streak}</b><span>racha</span></div>
      <div><b>${stats.best}</b><span>mejor</span></div>`;
    themeBtn.textContent = THEME_ICON[prefs.theme];
    themeBtn.title = THEME_LABEL[prefs.theme];
    themeBtn.setAttribute('aria-label', THEME_LABEL[prefs.theme]);
    kbBtn.classList.toggle('on', prefs.keyboard);
    kbBtn.setAttribute('aria-pressed', String(prefs.keyboard));
    document.documentElement.dataset.theme = prefs.theme;
  };
  store.on(['stats', 'prefs'], render);
  render();
  return el;
}
