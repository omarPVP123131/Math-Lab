// Páginas de inicio y de materia. El inicio presenta las materias (Álgebra superior, Cálculo y
// Geometría) con sus temas y el acceso para continuar el último ejercicio; la página de una materia
// muestra solo esa materia y, en cada tema, sus tipos de ejercicio. Una materia sin temas se muestra
// como «Próximamente».
import type { Store } from '../../app/store';
import type { Controller } from '../../app/controller';
import { infoById, infoByTopic } from '../../domain/catalog';
import { AREA_BLURB, AREA_LABEL, AREA_ORDER, AREA_TOPICS, DIFFICULTY_LABEL, TOPIC_LABEL, areaAvailable, areaOf, type Area, type Topic } from '../../domain/types';
import type { View } from '../../services/router';
import { viewHash } from '../../services/router';
import { clear, h } from '../dom';
import { tex } from '../adapters/katex';
import { icon } from '../icons';
import { TOPIC_ICON } from '../topic-icons';

/** Símbolo de cada materia (LaTeX). */
const AREA_ICON: Record<Area, string> = { algebra: 'x^n', calculus: '\\int', geometry: '\\triangle', programming: '\\texttt{\\{\\,\\}}' };

export function HomeView(store: Store, ctl: Controller): HTMLElement {
  const el = h('div', { class: 'home', hidden: true });
  let shown: View | null = null;
  let drawn = '';

  /** Enlace interno a una página: cambia la dirección (atrás funciona) sin recargar. */
  const pageLink = (v: View, text: string, cls = '') => h('a', { href: viewHash(v), class: cls }, text);

  function topicCard(topic: Topic, detailed: boolean): HTMLElement {
    const { stats } = store.get();
    const gens = infoByTopic(topic);
    const done = gens.filter(g => (stats.perType[g.id]?.s ?? 0) > 0).length;
    const id = `tc-${topic}`;
    const card = h('li', { class: 'topic-card' },
      h('div', { class: 'tc-head' },
        h('span', { class: 'tc-ic', 'aria-hidden': 'true', html: tex(TOPIC_ICON[topic]) }),
        h('div', { class: 'tc-txt' },
          h('h4', { class: 'tc-title', id }, TOPIC_LABEL[topic]),
          h('p', { class: 'tc-meta' }, `${gens.length} ${gens.length === 1 ? 'tipo' : 'tipos'} de ejercicio`))),
      h('div', { class: 'tc-progress' },
        h('progress', { max: gens.length, value: done, 'aria-label': `Progreso en ${TOPIC_LABEL[topic]}` }),
        h('span', { class: 'tc-done', title: 'Tipos con al menos un ejercicio resuelto' }, `${done} de ${gens.length} tipos resueltos`)));
    if (detailed) {
      const list = h('ul', { class: 'tc-types', 'aria-label': `Tipos de ejercicio de ${TOPIC_LABEL[topic]}` });
      for (const g of gens) {
        const solved = (stats.perType[g.id]?.s ?? 0) > 0;
        list.appendChild(h('li', {},
          h('button', { type: 'button', class: `tc-type${solved ? ' solved' : ''}`, title: g.description, onclick: () => ctl.selectType(g.id) },
            h('span', {}, g.title),
            solved ? h('span', { class: 'tc-check', html: icon('check', 14), title: 'Resuelto al menos una vez' }) : null)));
      }
      card.appendChild(list);
    }
    card.appendChild(h('div', { class: 'tc-actions' },
      h('button', { type: 'button', class: 'btn primary', 'aria-describedby': id, onclick: () => ctl.practiceTopic(topic), html: `<span>${done ? 'Seguir practicando' : 'Empezar'}</span>${icon('arrowRight', 16)}` }),
      h('button', { type: 'button', class: 'btn', 'aria-describedby': id, title: 'Cada ejercicio nuevo es de un tipo al azar de este tema', onclick: () => ctl.mixTopic(topic), html: `${icon('shuffle', 16)}<span>Mezclar</span>` })));
    return card;
  }

  function subject(area: Area, single: boolean): HTMLElement {
    const topics = AREA_TOPICS[area];
    const id = `subj-${area}`;
    const types = topics.reduce((n, t) => n + infoByTopic(t).length, 0);
    // En la página de la materia el título ya es el de la página (h2): no se repite.
    const title = single ? null : h('h3', { class: 'subj-title', id }, pageLink({ kind: 'area', area }, AREA_LABEL[area]));
    const sec = h('section', single ? { class: `subject single${areaAvailable(area) ? '' : ' soon'}`, 'aria-label': AREA_LABEL[area] }
      : { class: `subject${areaAvailable(area) ? '' : ' soon'}`, 'aria-labelledby': id },
      h('div', { class: 'subj-head' },
        title,
        h('span', { class: 'subj-badge' }, areaAvailable(area) ? `${topics.length} temas · ${types} tipos` : 'Próximamente'),
        // En la página de una materia sin temas, el resumen ya es el texto de entrada.
        single && !areaAvailable(area) ? null : h('p', { class: 'subj-blurb' }, AREA_BLURB[area])));
    if (areaAvailable(area)) {
      const grid = h('ul', { class: 'topic-grid' });
      for (const t of topics) grid.appendChild(topicCard(t, single));
      sec.appendChild(grid);
    } else {
      sec.appendChild(h('div', { class: 'soon-box' },
        h('p', {}, `Esta materia ya tiene su espacio en Math Lab. Sus temas se publicarán aquí, con ejercicios generados y verificados como los de Álgebra superior.`),
        single ? pageLink({ kind: 'area', area: 'algebra' }, 'Ir a Álgebra superior', 'btn') : null));
    }
    return sec;
  }

  /** Tarjetas de las tres materias (enlaces a su página), con su estado y progreso. */
  function picker(): HTMLElement {
    const { stats } = store.get();
    const list = h('ul', { class: 'subject-picker', 'aria-label': 'Materias' });
    for (const a of AREA_ORDER) {
      const gens = AREA_TOPICS[a].flatMap(t => infoByTopic(t));
      const done = gens.filter(g => (stats.perType[g.id]?.s ?? 0) > 0).length;
      list.appendChild(h('li', {},
        h('a', { href: viewHash({ kind: 'area', area: a }), class: `sp-card${areaAvailable(a) ? '' : ' soon'}` },
          h('span', { class: 'sp-ic', 'aria-hidden': 'true', html: tex(AREA_ICON[a]) }),
          h('span', { class: 'sp-txt' },
            h('span', { class: 'sp-name' }, AREA_LABEL[a]),
            h('span', { class: 'sp-meta' }, areaAvailable(a) ? `${AREA_TOPICS[a].length} temas · ${done} de ${gens.length} tipos resueltos` : 'Próximamente')),
          h('span', { class: 'sp-go', 'aria-hidden': 'true', html: icon('arrowRight', 16) }))));
    }
    return list;
  }

  function continueCard(): HTMLElement | null {
    const last = store.get().stats.history[0];
    const g = last && infoById(last.type);
    if (!g) return null;
    const area = areaOf(g.topic);
    return h('section', { class: 'continue', 'aria-labelledby': 'cont-t' },
      h('div', {},
        h('h3', { class: 'cont-kicker', id: 'cont-t' }, 'Continuar donde te quedaste'),
        h('p', { class: 'cont-title' }, g.title),
        h('p', { class: 'cont-meta' }, `${area ? AREA_LABEL[area] + ' · ' : ''}${TOPIC_LABEL[g.topic]} · ${DIFFICULTY_LABEL[last.difficulty]}`)),
      h('button', { type: 'button', class: 'btn primary', onclick: () => ctl.selectType(g.id), html: `<span>Continuar</span>${icon('arrowRight', 16)}` }));
  }

  function draw(v: View) {
    clear(el);
    const single = v.kind === 'area';
    const heading = h('h2', { class: 'home-title', tabindex: -1 }, single ? AREA_LABEL[v.area] : 'Elige una materia');
    const head = h('header', { class: 'home-head' });
    if (single) head.appendChild(h('nav', { class: 'crumbs', 'aria-label': 'Ruta' },
      h('ol', {}, h('li', {}, pageLink({ kind: 'home' }, 'Inicio')), h('li', { 'aria-current': 'page' }, AREA_LABEL[v.area]))));
    head.append(heading, h('p', { class: 'home-lead' }, single
      ? (areaAvailable(v.area) ? 'Elige un tema para empezar, o un tipo de ejercicio concreto.' : AREA_BLURB[v.area])
      : 'Ejercicios generados al momento, con verificación exacta, pistas graduales y soluciones paso a paso.'));
    el.appendChild(head);
    if (!single) { el.appendChild(picker()); const c = continueCard(); if (c) el.appendChild(c); }
    for (const a of single ? [v.area] : AREA_ORDER) el.appendChild(subject(a, single));
    document.title = single ? `${AREA_LABEL[v.area]} · Math Lab` : 'Math Lab · Ejercicios de matemáticas';
    return heading;
  }

  const key = (v: View) => v.kind === 'home' ? 'home' : `area:${v.area}`;
  let first = true;
  const render = (_: unknown, changed?: ReadonlySet<string>) => {
    const { view } = store.get();
    el.hidden = !view;
    if (!view) { shown = null; return; }
    const k = key(view);
    // Se recompone al cambiar de página o, con la página a la vista, al cambiar el progreso.
    if (k === drawn && shown && !changed?.has('stats')) return;
    const isNew = k !== drawn || !shown;
    const heading = draw(view);
    drawn = k; shown = view;
    if (isNew && !first) { scrollTo(0, 0); heading.focus({ preventScroll: true }); }
    first = false;
  };
  store.on(['view', 'stats'], render);
  render(null);
  return el;
}
