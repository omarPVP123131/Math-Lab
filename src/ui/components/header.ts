// Barra superior: marca (enlace al inicio), materias, acceso al progreso y controles globales
// (tema y ayuda).
import type { Store } from '../../app/store';
import type { Controller } from '../../app/controller';
import type { Theme } from '../../services/storage';
import { h } from '../dom';
import { icon, LOGO, type IconName } from '../icons';
import { accuracy } from '../../domain/practice';
import { infoById } from '../../domain/catalog';
import { AREA_LABEL, AREA_ORDER, AREA_SHORT, areaAvailable, areaOf, type Area } from '../../domain/types';
import { viewHash } from '../../services/router';

/** Materia de la página o del ejercicio actual (ninguna en el inicio). */
/**
 * Texto de la pestaña de una materia, igual en el encabezado y en el panel lateral (0.87.0): «Prog. 1/2/3» a la
 * vista y el nombre completo para el lector de pantalla; con `compact`, «Intro.» en lugar de «Introducción».
 */
export function areaTabText(a: Area, compact = false): (Node | string)[] {
  const short = AREA_SHORT[a];
  const prog = /^Programación( \d)$/.exec(short);
  const seen = prog ? `Prog.${prog[1]}` : compact && a === 'intro' ? 'Intro.' : null;
  return seen ? [h('span', { 'aria-hidden': 'true' }, seen), h('span', { class: 'sr-only' }, short)] : [short];
}

export function currentArea(s: ReturnType<Store['get']>): Area | null {
  if (s.view) {
    const v = s.view;
    return v.kind === 'area' ? v.area : v.kind === 'exam' || v.kind === 'exam-print' ? v.config.area : v.kind === 'exam-setup' ? v.area ?? null : v.kind === 'instruments' ? 'music' : null;
  }
  const t = s.exercise && infoById(s.exercise.type)?.topic;
  return t ? areaOf(t) : null;
}

/** Marca: dos conjuntos que se intersecan. */

const THEME_NEXT: Record<Theme, Theme> = { auto: 'light', light: 'dark', dark: 'auto' };
const THEME_ICON: Record<Theme, IconName> = { auto: 'contrast', light: 'sun', dark: 'moon' };
const THEME_LABEL: Record<Theme, string> = { auto: 'Tema: automático', light: 'Tema: claro', dark: 'Tema: oscuro' };

export function Header(store: Store, ctl: Controller, openHelp: () => void, openProgress: () => void, signOut?: () => void): HTMLElement {
  const themeBtn = h('button', { class: 'icon-btn', type: 'button', onclick: () => ctl.setTheme(THEME_NEXT[store.get().prefs.theme]) });
  const helpBtn = h('button', { class: 'icon-btn', type: 'button', title: 'Ayuda y atajos (?)', 'aria-label': 'Ayuda y atajos', onclick: openHelp, html: icon('help') });
  const menuBtn = h('button', { class: 'icon-btn menu-btn', type: 'button', 'aria-label': 'Temas y ejercicios', 'aria-controls': 'side', 'aria-expanded': 'false', title: 'Temas y ejercicios', onclick: () => ctl.toggleDrawer(), html: `${icon('menu')}<span class="menu-l" aria-hidden="true">Temas</span>` });
  // Resumen compacto del progreso; abre el panel completo.
  const chip = h('button', { class: 'progress-chip', type: 'button', title: 'Progreso e historial (Alt+P)', onclick: openProgress });

  const syncMenu = () => menuBtn.setAttribute('aria-expanded', String(store.get().drawerOpen));
  store.on(['drawerOpen'], syncMenu);
  syncMenu();

  // Materias: pestañas de navegación (enlaces), marcadas según la página o el ejercicio actual.
  const subjects = h('nav', { class: 'subjects', 'aria-label': 'Materias' });
  const subjectLinks = new Map<Area, HTMLAnchorElement>();
  for (const a of AREA_ORDER) {
    // Con ocho materias (0.74.0), «Programación 1/2/3» se ven como «Prog. 1/2/3» para que quepan en la barra; el
    // nombre accesible sigue siendo el completo (lo que falta va oculto a la vista, no al lector de pantalla).
    const link = h('a', { href: viewHash({ kind: 'area', area: a }), class: areaAvailable(a) ? '' : 'soon', title: AREA_LABEL[a] }, ...areaTabText(a)) as HTMLAnchorElement;
    if (!areaAvailable(a)) link.appendChild(h('span', { class: 'soon-dot', title: 'Próximamente' }, 'pronto'));
    subjectLinks.set(a, link);
    subjects.appendChild(link);
  }
  const syncSubjects = () => {
    const cur = currentArea(store.get());
    for (const [a, link] of subjectLinks) {
      link.classList.toggle('active', a === cur);
      if (a === cur) link.setAttribute('aria-current', store.get().view ? 'page' : 'true'); else link.removeAttribute('aria-current');
    }
  };
  store.on(['view', 'exercise'], syncSubjects);
  syncSubjects();

  const el = h('header', { class: 'top' },
    h('div', { class: 'brand' }, menuBtn,
      h('a', { class: 'brand-link', href: '#inicio', title: 'Inicio' },
        h('span', { class: 'logo', 'aria-hidden': 'true', html: LOGO }),
        h('h1', { class: 'brand-name' }, 'Math Lab'))),
    subjects,
    h('div', { class: 'top-actions' }, chip, themeBtn, helpBtn,
      signOut && h('button', { class: 'icon-btn', type: 'button', title: 'Cerrar sesión', 'aria-label': 'Cerrar sesión', onclick: signOut, html: icon('logout') })),
  );

  const render = () => {
    const { stats, prefs } = store.get();
    const pct = accuracy(stats);
    chip.innerHTML = `${icon('chart', 16)}<span class="pc-main"><b>${stats.solved}</b><span class="pc-word"> resueltos</span></span><span class="pc-sep" aria-hidden="true"></span><span class="pc-streak" title="Racha actual">${icon('flame', 15)}<b>${stats.streak}</b></span><span class="pc-acc">${pct}&nbsp;%</span>`;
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
