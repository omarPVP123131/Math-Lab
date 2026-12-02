// Barra superior: marca, acceso al progreso y controles globales (tema y ayuda).
import type { Store } from '../../app/store';
import type { Controller } from '../../app/controller';
import type { Theme } from '../../services/storage';
import { h } from '../dom';
import { icon, type IconName } from '../icons';
import { accuracy } from '../../domain/practice';

/** Marca: dos conjuntos que se intersecan. */
export const LOGO = '<svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true"><defs><clipPath id="logo-c"><circle cx="25" cy="32" r="13"/></clipPath></defs><circle cx="39" cy="32" r="13" fill="#fff" fill-opacity=".45" clip-path="url(#logo-c)"/><circle cx="25" cy="32" r="13" fill="none" stroke="#fff" stroke-width="4"/><circle cx="39" cy="32" r="13" fill="none" stroke="#fff" stroke-width="4"/></svg>';

const THEME_NEXT: Record<Theme, Theme> = { auto: 'light', light: 'dark', dark: 'auto' };
const THEME_ICON: Record<Theme, IconName> = { auto: 'contrast', light: 'sun', dark: 'moon' };
const THEME_LABEL: Record<Theme, string> = { auto: 'Tema: automático', light: 'Tema: claro', dark: 'Tema: oscuro' };

export function Header(store: Store, ctl: Controller, openHelp: () => void, openProgress: () => void, signOut?: () => void): HTMLElement {
  const themeBtn = h('button', { class: 'icon-btn', type: 'button', onclick: () => ctl.setTheme(THEME_NEXT[store.get().prefs.theme]) });
  const helpBtn = h('button', { class: 'icon-btn', type: 'button', title: 'Ayuda y atajos (?)', 'aria-label': 'Ayuda y atajos', onclick: openHelp, html: icon('help') });
  const menuBtn = h('button', { class: 'icon-btn menu-btn', type: 'button', 'aria-label': 'Temas y ejercicios', 'aria-controls': 'side', 'aria-expanded': 'false', title: 'Temas y ejercicios', onclick: () => ctl.toggleDrawer(), html: icon('menu') });
  // Resumen compacto del progreso; abre el panel completo.
  const chip = h('button', { class: 'progress-chip', type: 'button', title: 'Progreso e historial (Alt+P)', onclick: openProgress });

  const syncMenu = () => menuBtn.setAttribute('aria-expanded', String(store.get().drawerOpen));
  store.on(['drawerOpen'], syncMenu);
  syncMenu();

  const el = h('header', { class: 'top' },
    h('div', { class: 'brand' }, menuBtn,
      h('span', { class: 'logo', 'aria-hidden': 'true', html: LOGO }),
      h('h1', { class: 'brand-name' }, 'Math Lab')),
    h('div', { class: 'top-actions' }, chip, themeBtn, helpBtn,
      signOut && h('button', { class: 'icon-btn', type: 'button', title: 'Cerrar sesión', 'aria-label': 'Cerrar sesión', onclick: signOut, html: icon('logout') })),
  );

  const render = () => {
    const { stats, prefs } = store.get();
    const pct = accuracy(stats);
    chip.innerHTML = `${icon('chart', 16)}<span class="pc-main"><b>${stats.solved}</b> resueltos</span><span class="pc-sep" aria-hidden="true"></span><span class="pc-streak" title="Racha actual">${icon('flame', 15)}<b>${stats.streak}</b></span><span class="pc-acc">${pct}&nbsp;%</span>`;
    chip.setAttribute('aria-label', `Progreso: ${stats.solved} resueltos, racha ${stats.streak}, precisión ${pct} %. Abrir progreso e historial`);
    themeBtn.innerHTML = icon(THEME_ICON[prefs.theme]);
    themeBtn.title = THEME_LABEL[prefs.theme];
    themeBtn.setAttribute('aria-label', THEME_LABEL[prefs.theme]);
    document.documentElement.dataset.theme = prefs.theme;
  };
  store.on(['stats', 'prefs'], render);
  render();
  return el;
}
