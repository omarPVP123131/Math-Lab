// Barra superior: marca, estadísticas y controles globales.
import type { Store } from '../../app/store';
import type { Controller } from '../../app/controller';
import type { Theme } from '../../services/storage';
import { h } from '../dom';
import { icon, type IconName } from '../icons';
import { accuracy } from '../../domain/practice';

/** Marca: dos conjuntos que se intersecan. */
const LOGO = '<svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true"><defs><clipPath id="logo-c"><circle cx="25" cy="32" r="13"/></clipPath></defs><circle cx="39" cy="32" r="13" fill="#fff" fill-opacity=".45" clip-path="url(#logo-c)"/><circle cx="25" cy="32" r="13" fill="none" stroke="#fff" stroke-width="4"/><circle cx="39" cy="32" r="13" fill="none" stroke="#fff" stroke-width="4"/></svg>';

const THEME_NEXT: Record<Theme, Theme> = { auto: 'light', light: 'dark', dark: 'auto' };
const THEME_ICON: Record<Theme, IconName> = { auto: 'contrast', light: 'sun', dark: 'moon' };
const THEME_LABEL: Record<Theme, string> = { auto: 'Tema: automático', light: 'Tema: claro', dark: 'Tema: oscuro' };

export function Header(store: Store, ctl: Controller, openHelp: () => void, openProgress: () => void): HTMLElement {
  const statsBox = h('div', { class: 'stats', 'aria-label': 'Estadísticas' });
  const themeBtn = h('button', { class: 'icon-btn', type: 'button', onclick: () => ctl.setTheme(THEME_NEXT[store.get().prefs.theme]) });
  const kbBtn = h('button', { class: 'icon-btn', type: 'button', title: 'Teclado matemático (Alt+K)', 'aria-label': 'Mostrar u ocultar teclado matemático', onclick: () => ctl.toggleKeyboard(), html: icon('keyboard') });
  const helpBtn = h('button', { class: 'icon-btn', type: 'button', title: 'Ayuda y atajos (?)', 'aria-label': 'Ayuda y atajos', onclick: openHelp, html: icon('help') });
  const progressBtn = h('button', { class: 'icon-btn', type: 'button', title: 'Progreso e historial (Alt+P)', 'aria-label': 'Progreso e historial', onclick: openProgress, html: icon('chart') });
  const menuBtn = h('button', { class: 'icon-btn menu-btn', type: 'button', 'aria-label': 'Abrir lista de temas', onclick: () => ctl.toggleDrawer(), html: icon('menu') });

  const el = h('header', { class: 'top' },
    h('div', { class: 'brand' }, menuBtn,
      h('span', { class: 'logo', 'aria-hidden': 'true', html: LOGO }),
      h('div', {}, h('h1', {}, 'Math Lab'), h('p', {}, 'Álgebra superior · números complejos y conjuntos'))),
    h('div', { class: 'top-right' }, statsBox, h('div', { class: 'top-actions' }, kbBtn, progressBtn, themeBtn, helpBtn)),
  );

  const render = () => {
    const { stats, prefs } = store.get();
    const pct = accuracy(stats);
    statsBox.innerHTML = `
      <div><b>${stats.solved}</b><span>resueltos</span></div>
      <div><b>${pct}%</b><span>precisión</span></div>
      <div><b>${stats.streak}</b><span>racha</span></div>
      <div><b>${stats.best}</b><span>mejor</span></div>`;
    themeBtn.innerHTML = icon(THEME_ICON[prefs.theme]);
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
