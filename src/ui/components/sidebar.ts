// Navegación por temas: inicio, búsqueda, práctica mixta, selector de materia y los tipos de ejercicio
// de la materia actual, agrupados por unidad y tema (sección plegable). Las demás materias se eligen en
// el selector (o en las pestañas del encabezado); al buscar se muestran las coincidencias de todas.
// En pantallas estrechas funciona como cajón lateral.
import type { Store } from '../../app/store';
import type { Controller } from '../../app/controller';
import { infoById, infoByTopic } from '../../domain/catalog';
import { AREA_LABEL, AREA_ORDER, AREA_TOPICS, AREA_UNITS, TOPIC_LABEL, areaAvailable, areaOf, type Area, type Topic } from '../../domain/types';
import { areaTabText, currentArea } from './header';
import { viewHash } from '../../services/router';
import { TOPIC_ICON } from '../topic-icons';
import { h } from '../dom';
import { tex } from '../adapters/katex';
import { icon } from '../icons';
import type { MixMode } from '../../services/storage';

/** Minúsculas sin tildes, para buscar sin distinguir acentos. */
const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function Sidebar(store: Store, ctl: Controller): HTMLElement[] {
  const nav = h('nav', { class: 'side', id: 'side', 'aria-label': 'Temas y ejercicios' });

  // ---- encabezado del cajón (solo móvil) ----
  nav.appendChild(h('div', { class: 'side-head' },
    h('span', {}, 'Temas'),
    h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Cerrar', onclick: () => ctl.toggleDrawer(false), html: icon('close') })));

  // ---- inicio ----
  const homeLink = h('a', { class: 'side-home', href: '#inicio', html: `${icon('home', 16)}<span>Inicio: todas las materias</span>` });
  nav.appendChild(homeLink);
  const examLink = h('a', { class: 'side-home', href: '#simulacro', html: `${icon('clipboard', 16)}<span>Simulacro de examen</span>` });
  nav.appendChild(examLink);
  const graphLink = h('a', { class: 'side-home', href: '#graficadora', html: `${icon('graph', 16)}<span>Graficadora</span>` });
  nav.appendChild(graphLink);
  const insLink = h('a', { class: 'side-home', href: '#instrumentos', html: `${icon('music', 16)}<span>Piano y metrónomo</span>` });
  nav.appendChild(insLink);
  const calcLink = h('a', { class: 'side-home', href: '#calculadora', html: `${icon('calc', 16)}<span>Calculadora</span>` });
  nav.appendChild(calcLink);

  // ---- búsqueda ----
  const search = h('input', { type: 'search', class: 'side-search', placeholder: 'Buscar ejercicio, tema o materia', 'aria-label': 'Buscar tipo de ejercicio', autocomplete: 'off', spellcheck: 'false' }) as HTMLInputElement;
  nav.appendChild(h('label', { class: 'search-box', html: icon('search', 16) }, search));

  // ---- práctica mixta ----
  const mix = h('select', { class: 'mix-select', id: 'mix-select', 'aria-describedby': 'mix-help' }) as HTMLSelectElement;
  const mixHelp = h('p', { id: 'mix-help', class: 'mix-help' });
  mix.append(h('option', { value: 'off' }, 'Desactivada'), h('option', { value: 'all' }, 'Todos los temas'));
  for (const area of AREA_ORDER) {
    if (!areaAvailable(area)) continue;
    const grp = h('optgroup', { label: AREA_LABEL[area] });
    for (const t of AREA_TOPICS[area]) grp.appendChild(h('option', { value: t }, TOPIC_LABEL[t]));
    mix.appendChild(grp);
  }
  mix.appendChild(h('option', { value: 'review' }, 'Repaso: tipos con más fallos'));
  mix.addEventListener('change', () => ctl.setMix(mix.value as MixMode));
  nav.appendChild(h('div', { class: 'mix' },
    h('label', { for: 'mix-select', html: `${icon('shuffle', 15)}<span>Práctica mixta</span>` }),
    mix,
    mixHelp));

  // ---- selector de materia ----
  const areaLinks = new Map<Area, HTMLAnchorElement>();
  const areaNav = h('nav', { class: 'side-areas', 'aria-label': 'Materia de la lista' });
  for (const a of AREA_ORDER) {
    const link = h('a', { href: viewHash({ kind: 'area', area: a }), class: areaAvailable(a) ? '' : 'soon', title: AREA_LABEL[a] }, ...areaTabText(a, true)) as HTMLAnchorElement;
    areaLinks.set(a, link);
    areaNav.appendChild(link);
  }
  nav.appendChild(areaNav);

  // ---- áreas, unidades y temas ----
  const areaBlocks = new Map<Area, HTMLElement>();
  const unitHeads: { area: Area; topics: readonly Topic[]; el: HTMLElement }[] = [];
  const groups = new Map<Topic, HTMLDetailsElement>();
  const counts = new Map<Topic, HTMLElement>();
  const areaHeads = new Map<Area, HTMLElement>();
  const soonNotes: HTMLElement[] = [];
  for (const area of AREA_ORDER) {
    const block = h('div', { class: 'side-block', 'data-area': area });
    areaBlocks.set(area, block);
    nav.appendChild(block);
    const head = h('h2', { class: 'side-area' }, h('a', { href: viewHash({ kind: 'area', area }) }, AREA_LABEL[area]));
    areaHeads.set(area, head);
    block.appendChild(head);
    if (!areaAvailable(area)) {
      head.classList.add('soon');
      const note = h('p', { class: 'side-soon' }, h('span', { class: 'soon-pill' }, 'Próximamente'), ' Sus temas se añadirán pronto.');
      soonNotes.push(note);
      block.appendChild(note);
      continue;
    }
    const unitOf = new Map<Topic, number>();
    AREA_UNITS[area].forEach((u, i) => u.topics.forEach(t => unitOf.set(t, i)));
    let lastUnit = -1;
    for (const topic of AREA_TOPICS[area]) {
      const ui = unitOf.get(topic) ?? -1;
      if (ui >= 0 && ui !== lastUnit) {
        const u = AREA_UNITS[area][ui];
        const uh = h('h3', { class: 'side-unit' }, u.title);
        unitHeads.push({ area, topics: u.topics, el: uh });
        block.appendChild(uh);
      }
      lastUnit = ui;
      const gens = infoByTopic(topic);
      if (!gens.length) continue;
      const count = h('span', { class: 'grp-count' });
      const list = h('ul', { class: 'type-list' });
      for (const g of gens) {
        list.appendChild(h('li', { 'data-search': fold(`${g.title} ${g.description} ${TOPIC_LABEL[topic]} ${AREA_LABEL[area]}`) },
          h('button', { class: 'type', type: 'button', 'data-id': g.id, title: g.description, onclick: () => ctl.selectType(g.id) },
            h('span', { class: 't' }, g.title),
            h('span', { class: 'badge', 'data-badge': g.id }))));
      }
      const det = h('details', { class: 'grp', open: true },
        h('summary', {},
          h('span', { class: 'grp-ic', 'aria-hidden': 'true', html: tex(TOPIC_ICON[topic]) }),
          h('span', { class: 'grp-t' }, TOPIC_LABEL[topic]),
          count,
          h('span', { class: 'grp-chev', html: icon('chevronDown', 16) })),
        list) as HTMLDetailsElement;
      groups.set(topic, det); counts.set(topic, count);
      block.appendChild(det);
    }
  }
  const empty = h('p', { class: 'side-empty', hidden: true }, 'No hay ejercicios que coincidan.');
  nav.appendChild(empty);
  // 0.88.0: sin materia (inicio, calculadora…) y sin ejercicios hechos, la lista no muestra Álgebra «porque sí».
  const pick = h('p', { class: 'side-pick', hidden: true }, 'Elige una materia para ver aquí sus temas y ejercicios.');
  nav.insertBefore(pick, areaNav.nextSibling);

  search.addEventListener('input', () => {
    const q = fold(search.value.trim());
    let any = false;
    for (const det of groups.values()) {
      let n = 0;
      det.querySelectorAll<HTMLElement>('li').forEach(li => { const on = !q || li.dataset.search!.includes(q); li.hidden = !on; if (on) n++; });
      det.hidden = n === 0;
      if (q && n) det.open = true;
      any ||= n > 0;
    }
    for (const [area, head] of areaHeads) head.hidden = areaAvailable(area) ? AREA_TOPICS[area].every(t => groups.get(t)?.hidden ?? true) : !!q;
    for (const u of unitHeads) u.el.hidden = u.topics.every(t => groups.get(t)?.hidden ?? true);
    for (const n of soonNotes) n.hidden = !!q;
    empty.hidden = any;
    showAreas();
  });

  /** Materia cuya lista se muestra: la de la página o del ejercicio; en el inicio, la del último ejercicio. */
  const listArea = (): Area | null => {
    const s = store.get();
    const last = s.stats.history[0] && infoById(s.stats.history[0].type)?.topic;
    return currentArea(s) ?? (last ? areaOf(last) : null);
  };
  /** Sin búsqueda, solo la materia actual (en el cajón, con su encabezado oculto: lo indica el selector); al buscar, todas. */
  function showAreas() {
    const searching = !!search.value.trim();
    const cur = listArea();
    nav.classList.toggle('searching', searching);
    // Al buscar, solo las materias con coincidencias (las vacías dejaban un hueco antes de los resultados).
    for (const [a, block] of areaBlocks) block.hidden = searching ? AREA_TOPICS[a].every(t => groups.get(t)?.hidden ?? true) : a !== cur;
    pick.hidden = searching || cur !== null;
    for (const [a, link] of areaLinks) {
      const on = a === cur;
      link.classList.toggle('active', on);
      if (on) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
    }
  }
  search.addEventListener('keydown', ev => {
    if (ev.key === 'Enter') { nav.querySelector<HTMLButtonElement>('li:not([hidden]) .type')?.click(); }
    if (ev.key === 'Escape' && search.value) { ev.stopPropagation(); search.value = ''; search.dispatchEvent(new Event('input')); }
  });

  const backdrop = h('div', { class: 'backdrop', onclick: () => ctl.toggleDrawer(false) });

  let lastType = '';
  const render = () => {
    const { exercise: shown, stats, drawerOpen, prefs, view } = store.get();
    // En las páginas de inicio y de materia no hay ejercicio activo en la lista.
    const exercise = view ? null : shown;
    if (view?.kind === 'home') homeLink.setAttribute('aria-current', 'page'); else homeLink.removeAttribute('aria-current');
    if (view?.kind.startsWith('exam')) examLink.setAttribute('aria-current', 'page'); else examLink.removeAttribute('aria-current');
    if (view?.kind === 'grapher') graphLink.setAttribute('aria-current', 'page'); else graphLink.removeAttribute('aria-current');
    if (view?.kind === 'instruments') insLink.setAttribute('aria-current', 'page'); else insLink.removeAttribute('aria-current');
    if (view?.kind === 'calculator') calcLink.setAttribute('aria-current', 'page'); else calcLink.removeAttribute('aria-current');
    mix.value = prefs.mix;
    mix.classList.toggle('on', prefs.mix !== 'off');
    mixHelp.textContent = prefs.mix === 'review'
      ? 'Cada ejercicio nuevo es de uno de los tipos con menor precisión.'
      : 'Cada ejercicio nuevo es de un tipo al azar.';
    nav.querySelectorAll<HTMLButtonElement>('.type').forEach(b => {
      const on = b.dataset.id === exercise?.type;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    nav.querySelectorAll<HTMLElement>('[data-badge]').forEach(el => {
      const p = stats.perType[el.dataset.badge!];
      el.textContent = p && p.s ? String(p.s) : '';
      el.title = p ? `${p.s} resueltos de ${p.a} intentados` : '';
      if (p && p.s) el.setAttribute('aria-label', `${p.s} resueltos`); else el.removeAttribute('aria-label');
    });
    for (const [topic, c] of counts) {
      const gens = infoByTopic(topic);
      const done = gens.filter(g => (stats.perType[g.id]?.s ?? 0) > 0).length;
      c.textContent = `${done}/${gens.length}`;
      c.title = `${done} de ${gens.length} tipos con al menos un ejercicio resuelto`;
      c.setAttribute('aria-label', `${done} de ${gens.length} tipos resueltos`);
    }
    // Al cambiar de tipo, la sección que lo contiene se despliega.
    if (exercise && exercise.type !== lastType) {
      lastType = exercise.type;
      const t = infoById(exercise.type)?.topic;
      if (t) { const det = groups.get(t); if (det) det.open = true; }
      revealActive();
    }
    showAreas();
    nav.classList.toggle('open', drawerOpen);
    backdrop.classList.toggle('open', drawerOpen);
    document.body.classList.toggle('drawer-open', drawerOpen);
    syncDrawerFocus(drawerOpen);
  };

  // En escritorio el panel se desplaza por su cuenta: si el tipo actual queda fuera de la vista (p. ej.
  // un tema del final de la lista), se desplaza solo el panel, sin mover la página. La medida se hace
  // en un momento libre para no forzar la maquetación durante el arranque.
  function revealActive() {
    const run = () => {
      if (drawerMode.matches) return;
      const btn = nav.querySelector<HTMLElement>('.type.active');
      if (!btn) return;
      const nr = nav.getBoundingClientRect(), br = btn.getBoundingClientRect();
      if (br.top < nr.top || br.bottom > nr.bottom) nav.scrollTop += br.top - nr.top - nr.height / 3;
    };
    if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 1500 }); else setTimeout(run, 300);
  }

  // Panel lateral como diálogo modal en pantallas estrechas: el resto de la página queda inerte
  // mientras está abierto, el foco entra en el panel y vuelve al botón de menú al cerrarlo.
  const drawerMode = matchMedia('(max-width: 960px)');
  const touch = matchMedia('(pointer: coarse)');
  let wasOpen = false;
  function syncDrawerFocus(open: boolean) {
    const modal = open && drawerMode.matches;
    for (const sel of ['.top', '.main', '.kb']) document.querySelector<HTMLElement>(sel)?.toggleAttribute('inert', modal);
    if (modal) { nav.setAttribute('role', 'dialog'); nav.setAttribute('aria-modal', 'true'); }
    else { nav.removeAttribute('role'); nav.removeAttribute('aria-modal'); }
    if (open && !wasOpen && drawerMode.matches) {
      // Al abrir: solo queda desplegado el tema actual (los demás se ven como encabezados) y el
      // ejercicio actual queda a la vista. En pantallas táctiles el foco va al ejercicio actual y no
      // al buscador, que abriría el teclado del sistema y taparía media pantalla.
      const t = store.get().exercise ? infoById(store.get().exercise!.type)?.topic : undefined;
      if (t && !search.value) for (const [topic, det] of groups) det.open = topic === t;
      const current = nav.querySelector<HTMLButtonElement>('.type.active');
      requestAnimationFrame(() => {
        current?.scrollIntoView({ block: 'center' });
        if (touch.matches) (current ?? nav.querySelector<HTMLElement>('.side-head .icon-btn'))?.focus({ preventScroll: true });
        else search.focus({ preventScroll: true });
      });
    }
    if (!open && wasOpen && drawerMode.matches && nav.contains(document.activeElement)) document.querySelector<HTMLElement>('.menu-btn')?.focus();
    wasOpen = open;
  }
  drawerMode.addEventListener('change', () => syncDrawerFocus(store.get().drawerOpen));
  store.on(['exercise', 'stats', 'drawerOpen', 'prefs', 'view'], render);
  render();
  return [nav, backdrop];
}
