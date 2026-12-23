// Páginas de inicio y de materia. El inicio es breve: las materias (con su progreso), continuar el
// último ejercicio y el simulacro. La página de una materia agrupa sus temas por unidad y, en cada
// tema, sus tipos de ejercicio. Una materia sin temas se muestra como «Próximamente».
import type { Store } from '../../app/store';
import type { Controller } from '../../app/controller';
import { infoById, infoByTopic } from '../../domain/catalog';
import { AREA_BLURB, AREA_LABEL, AREA_ORDER, AREA_TOPICS, AREA_UNITS, DIFFICULTY_LABEL, TOPIC_LABEL, areaAvailable, areaOf, type Area, type Topic } from '../../domain/types';
import type { View } from '../../services/router';
import { viewHash } from '../../services/router';
import { storage } from '../../services/storage';
import { formatDuration } from '../../domain/exam';
import { clear, h } from '../dom';
import { tex } from '../adapters/katex';
import { icon } from '../icons';
import { TOPIC_ICON } from '../topic-icons';

/** Símbolo de cada materia (LaTeX). */
const AREA_ICON: Record<Area, string> = { algebra: 'x^n', calculus: '\\int', geometry: '\\triangle', intro: '\\texttt{01}', programming: '\\texttt{\\{\\,\\}}', prog2: '\\texttt{p->}', prog3: '\\langle T \\rangle', music: '\\sharp' };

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
        h('span', { class: 'subj-badge' }, areaAvailable(area) ? `${topics.length} ${topics.length === 1 ? 'tema' : 'temas'} · ${types} tipos` : 'Próximamente'),
        // En la página de una materia sin temas, el resumen ya es el texto de entrada.
        single && !areaAvailable(area) ? null : h('p', { class: 'subj-blurb' }, AREA_BLURB[area])));
    if (areaAvailable(area)) {
      // Por unidades (si la materia las define); los temas fuera de toda unidad, al final.
      const units = AREA_UNITS[area].length ? [...AREA_UNITS[area]] : [{ title: '', topics }];
      const rest = topics.filter(t => !units.some(u => u.topics.includes(t)));
      if (rest.length) units.push({ title: 'Otros temas', topics: rest });
      units.forEach((u, i) => {
        const grid = h('ul', { class: 'topic-grid' });
        for (const t of u.topics) grid.appendChild(topicCard(t, single));
        if (!u.title || units.length === 1) { sec.appendChild(grid); return; }
        const n = u.topics.reduce((k, t) => k + infoByTopic(t).length, 0);
        const uid = `unit-${area}-${i}`;
        sec.appendChild(h('section', { class: 'unit', 'aria-labelledby': uid },
          h('div', { class: 'unit-head' },
            h('span', { class: 'unit-n' }, `Unidad ${i + 1}`),
            h(single ? 'h3' : 'h4', { class: 'unit-title', id: uid }, u.title),
            h('span', { class: 'unit-meta' }, `${u.topics.length} ${u.topics.length === 1 ? 'tema' : 'temas'} · ${n} tipos`)),
          grid));
      });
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
            h('span', { class: 'sp-meta' }, areaAvailable(a) ? `${AREA_TOPICS[a].length} ${AREA_TOPICS[a].length === 1 ? 'tema' : 'temas'} · ${done} de ${gens.length} tipos resueltos` : 'Próximamente'),
            h('span', { class: 'sp-blurb' }, AREA_BLURB[a]),
            areaAvailable(a) ? h('span', { class: 'sp-bar', 'aria-hidden': 'true' }, h('span', { style: `width:${gens.length ? Math.round((100 * done) / gens.length) : 0}%` })) : null),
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

  /**
   * Primeros pasos (0.88.0): quien llega por primera vez no sabía por dónde empezar. Se ve en el inicio
   * hasta resolver o intentar el primer ejercicio, o hasta cerrarla.
   */
  function guideCard(): HTMLElement | null {
    if (store.get().stats.history.length || storage.guideClosed()) return null;
    const step = (n: number, t: string, d: string) => h('li', { class: 'guide-step' },
      h('span', { class: 'guide-n', 'aria-hidden': 'true' }, String(n)),
      h('span', { class: 'guide-txt' }, h('strong', {}, t), h('span', {}, d)));
    const sec = h('section', { class: 'guide', 'aria-labelledby': 'guide-t' },
      h('h3', { class: 'guide-title', id: 'guide-t' }, 'Cómo se usa, en tres pasos'),
      h('ol', { class: 'guide-steps' },
        step(1, 'Elige una materia', 'En las tarjetas de aquí abajo. Cada materia muestra sus temas por unidad.'),
        step(2, 'Elige un tema y pulsa «Empezar»', 'Se abre un ejercicio nuevo. La lista de temas y ejercicios queda en el panel «Temas».'),
        step(3, 'Responde y pulsa «Verificar»', '«Pista» ayuda poco a poco, «Solución» muestra los pasos y «Siguiente» trae otro ejercicio.')),
      h('div', { class: 'guide-foot' },
        h('button', { type: 'button', class: 'btn guide-close', onclick: () => { storage.closeGuide(); sec.remove(); }, html: `${icon('check', 16)}<span>Entendido</span>` })));
    return sec;
  }

  /** Acceso al simulacro de examen (o al que está en curso). */
  function examCard(area?: Area): HTMLElement {
    const run = storage.loadExam();
    const live = run && run.finishedAt === null && (!area || run.config.area === area) ? run : null;
    const left = live && live.deadline !== null ? Math.max(0, live.deadline - Date.now()) : null;
    const answered = live ? live.answers.filter(Boolean).length : 0;
    return h('section', { class: 'exam-cta', 'aria-labelledby': 'exam-cta-t', ...(live ? { 'data-live': '' } : {}) },
      h('span', { class: 'exam-cta-ic', 'aria-hidden': 'true', html: icon('clipboard', 22) }),
      h('div', { class: 'exam-cta-txt' },
        h('h3', { class: 'cont-kicker', id: 'exam-cta-t' }, live ? 'Simulacro en curso' : area ? `Simulacro de examen de ${AREA_LABEL[area]}` : 'Simulacro de examen'),
        h('p', { class: 'cont-meta' }, live
          ? `${AREA_LABEL[live.config.area]} · ${answered} de ${live.items.length} respondidas${left !== null ? ` · quedan ${formatDuration(left)}` : ''}`
          : 'Preguntas de varios temas con tiempo límite, sin pistas ni soluciones hasta entregar; al final, la calificación de 0 a 10 y cada solución. También se puede imprimir con su clave de respuestas.')),
      h('a', { class: `btn${live ? ' primary' : ''}`, href: live ? `#simulacro/${live.key}` : viewHash({ kind: 'exam-setup', area }), html: `<span>${live ? 'Continuar el simulacro' : 'Preparar un simulacro'}</span>${icon('arrowRight', 16)}` }));
  }

  /** Acceso al piano, los intervalos y el metrónomo (Teoría musical). */
  function instrumentsCard(): HTMLElement {
    return h('section', { class: 'exam-cta', 'aria-labelledby': 'ins-cta-t' },
      h('span', { class: 'exam-cta-ic', 'aria-hidden': 'true', html: icon('music', 22) }),
      h('div', { class: 'exam-cta-txt' },
        h('h3', { class: 'cont-kicker', id: 'ins-cta-t' }, 'Piano, intervalos y metrónomo'),
        h('p', { class: 'cont-meta' }, 'Toca notas y velas en el pentagrama, oye y nombra intervalos, y lleva el tempo con compases y acentos.')),
      h('a', { class: 'btn', href: '#instrumentos', html: `<span>Abrir los instrumentos</span>${icon('arrowRight', 16)}` }));
  }

  /** Acceso a la calculadora y sus herramientas por materia. */
  function calcCard(): HTMLElement {
    return h('section', { class: 'exam-cta', 'aria-labelledby': 'calc-cta-t' },
      h('span', { class: 'exam-cta-ic', 'aria-hidden': 'true', html: icon('calc', 22) }),
      h('div', { class: 'exam-cta-txt' },
        h('h3', { class: 'cont-kicker', id: 'calc-cta-t' }, 'Calculadora'),
        h('p', { class: 'cont-meta' }, 'Resultados exactos (fracciones, radicales, complejos, π) y herramientas por materia: raíces de polinomios, límites por tabla, sistemas de ecuaciones, vectores, bases numéricas, frecuencias de notas y más.')),
      h('a', { class: 'btn', href: '#calculadora', html: `<span>Abrir la calculadora</span>${icon('arrowRight', 16)}` }));
  }

  function draw(v: Extract<View, { kind: 'home' | 'area' }>) {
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
    if (!single) {
      // 0.88.0: «Continuar» (o la guía, la primera vez) va antes de las materias; en el teléfono quedaba
      // debajo de ocho tarjetas.
      const first = continueCard() ?? guideCard();
      if (first) el.appendChild(first);
      el.appendChild(picker()); el.appendChild(examCard()); el.appendChild(calcCard());
    }
    else {
      // 0.87.0: primero los temas (lo que pide «Elige un tema») y después el simulacro y los instrumentos;
      // un simulacro en curso de esta materia sigue arriba, para retomarlo.
      const exam = areaAvailable(v.area) ? examCard(v.area) : null;
      const live = !!exam?.hasAttribute('data-live');
      if (exam && live) el.appendChild(exam);
      el.appendChild(subject(v.area, true));
      if (exam && !live) el.appendChild(exam);
      if (v.area === 'music') el.appendChild(instrumentsCard());
    }
    document.title = single ? `${AREA_LABEL[v.area]} · Math Lab` : 'Math Lab · Practica matemáticas, programación y música';
    return heading;
  }

  const key = (v: View) => v.kind === 'area' ? `area:${v.area}` : v.kind;
  let first = true;
  const render = (_: unknown, changed?: ReadonlySet<string>) => {
    const { view } = store.get();
    // Las páginas del simulacro tienen su propio componente.
    const mine = view && (view.kind === 'home' || view.kind === 'area') ? view : null;
    el.hidden = !mine;
    if (!mine) { shown = null; drawn = ''; return; }
    const k = key(mine);
    // Se recompone al cambiar de página o, con la página a la vista, al cambiar el progreso.
    if (k === drawn && shown && !changed?.has('stats')) return;
    const isNew = k !== drawn || !shown;
    const heading = draw(mine);
    drawn = k; shown = mine;
    if (isNew && !first) { scrollTo(0, 0); heading.focus({ preventScroll: true }); }
    first = false;
  };
  store.on(['view', 'stats'], render);
  render(null);
  return el;
}
