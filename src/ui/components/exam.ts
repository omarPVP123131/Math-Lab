// Simulacro de examen: configuración, instrucciones, examen con reloj, resultados con la revisión de
// cada pregunta y versión para imprimir (o guardar en PDF) con su clave de respuestas.
// Durante el examen no hay pistas ni soluciones; las respuestas se guardan al escribirlas.
import type { Store } from '../../app/store';
import type { Controller } from '../../app/controller';
import type { ExamRunner } from '../../app/exam-runner';
import { infoByTopic } from '../../domain/catalog';
import { createExercise } from '../../domain/loader';
import { answerFields } from '../../domain/answer-fields';
import {
  EXAM_MINUTES, EXAM_SIZES, LEVEL_LABEL, PASSING_GRADE, encodeExam, formatClock, formatDuration, formatGrade, isBlank,
  planExam, remainingMs, scoreExam, suggestedMinutes, timeIsUp,
  type ExamAnswer, type ExamConfig, type ExamLevel, type ExamMark, type ExamSession, type MarkStatus,
} from '../../domain/exam';
import { AREA_LABEL, AREA_ORDER, AREA_TOPICS, DIFFICULTY_LABEL, TOPIC_LABEL, areaAvailable, type Area, type ChoiceOption, type CodeLang, type Exercise, type Topic } from '../../domain/types';
import { randomSeed, viewHash, type View } from '../../services/router';
import { storage } from '../../services/storage';
import { announce, focusableWhenScrollable } from '../a11y';
import { clear, h } from '../dom';
import { rich, tex, texProse } from '../adapters/katex';
import { icon, iconLabel, type IconName } from '../icons';
import { AnswerFields, type AnswerFields as Fields } from './answer-fields';
import { Statement } from './statement';
import { Solution } from './solution';
import { regionLabels } from './venn';
import { toast } from './toast';
import { notesAnswerView } from './notes-input';

type ExamView = Extract<View, { kind: 'exam-setup' | 'exam' | 'exam-print' }>;
export const isExamView = (v: View | null | undefined): v is ExamView => !!v && (v.kind === 'exam-setup' || v.kind === 'exam' || v.kind === 'exam-print');

const STATUS_LABEL: Record<MarkStatus, string> = { correct: 'Correcta', partial: 'Parcialmente correcta', wrong: 'Incorrecta', error: 'Con errores de escritura', blank: 'Sin responder' };
const STATUS_ICON: Record<MarkStatus, IconName> = { correct: 'check', partial: 'half', wrong: 'x', error: 'alert', blank: 'x' };
const LANG_NAME: Record<string, string> = { c: 'C', cpp: 'C++', java: 'Java', py: 'Python', rs: 'Rust' };

const plural = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
const minutesLabel = (m: number) => (m === 0 ? 'Sin límite de tiempo' : formatDuration(m * 60_000));
const dateLabel = (t: number) => new Date(t).toLocaleString('es-MX', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const shareLink = (key: string) => `${location.origin}${location.pathname}#simulacro/${key}`;

async function copyLink(url: string, what: string) {
  try { await navigator.clipboard.writeText(url); toast(`Enlace ${what} copiado`); }
  catch { toast('Copie el enlace de la barra de direcciones'); }
}

/** ¿El código es el inicial (el alumno no escribió nada)? */
function untouchedCode(ex: Exercise, raw: Record<string, string>): boolean {
  if (ex.answer.kind !== 'code') return false;
  const starter = ex.answer.starter as unknown as Record<string, string | undefined>;
  return Object.entries(raw).every(([k, v]) => !k.startsWith('code:') || v.trim() === (starter[k.slice(5)] ?? '').trim());
}

/** La respuesta correcta: una opción con código se muestra en el lenguaje del listado. */
function keyHtml(ex: Exercise, lang: CodeLang): string {
  const a = ex.answer;
  const alt = a.kind === 'choice' ? a.options.find(o => o.id === a.correct)?.langLabel?.[lang] : undefined;
  return alt ? rich(alt) : answerTexHtml(ex.answerTex);
}
/** Respuesta final: como texto que se puede partir en renglones si casi todo es texto; si no, fórmula. */
const answerTexHtml = (t: string) => { const p = texProse(t); return p ? `<div class="final-prose">${p}</div>` : tex(t, true); };

/** La respuesta del alumno, para la revisión. */
function answerView(ex: Exercise, a: ExamAnswer | null, lang: CodeLang): HTMLElement {
  if (!a || isBlank(a.inputs)) return h('p', { class: 'exr-none' }, 'Sin respuesta.');
  const spec = ex.answer;
  const raw = a.raw;
  const math = (v: string) => focusableWhenScrollable(h('div', { class: 'exr-math', html: tex(v, true) }), 'Respuesta (desplazable con las flechas)');
  const optionLabel = (options: ChoiceOption[], id: string | undefined) => {
    const o = options.find(x => x.id === id);
    return h('div', { class: 'exr-choice', html: o ? rich(o.langLabel?.[lang] ?? o.label) : '—' });
  };
  if (spec.kind === 'choice') return optionLabel(spec.options, raw.choice ?? a.inputs.choice);
  if (spec.kind === 'code') {
    const lang = a.inputs.lang ?? raw.lang ?? 'c';
    return h('div', {}, h('p', { class: 'exr-lbl' }, `En ${LANG_NAME[lang] ?? lang}:`), focusableWhenScrollable(h('pre', { class: 'code' }, raw[`code:${lang}`] ?? a.inputs.main ?? ''), 'Código (desplazable con las flechas)'));
  }
  if (spec.kind === 'notes') return notesAnswerView(spec, raw.main ?? a.inputs.main ?? '');
  if (spec.kind === 'graph') return h('p', { class: 'exr-graph' }, `Puntos colocados: ${raw.main ?? a.inputs.main ?? ''}`);
  if (spec.kind === 'output') return focusableWhenScrollable(h('pre', { class: 'exr-out' }, raw.main ?? a.inputs.main ?? ''), 'Salida (desplazable con las flechas)');
  if (spec.kind === 'regions') {
    const on = new Set((a.inputs.main ?? '').split(',').filter(Boolean));
    const names = regionLabels(spec.vars).filter(r => on.has(r.code)).map(r => r.label);
    return h('p', {}, names.length ? `Regiones sombreadas: ${names.join('; ')}.` : 'Ninguna región sombreada.');
  }
  if (spec.kind === 'proof') {
    return h('dl', { class: 'exr-parts' }, ...spec.parts.flatMap(p => [
      h('dt', {}, p.title),
      h('dd', {}, p.spec.kind === 'choice' ? optionLabel(p.spec.options, raw[p.key] ?? a.inputs[p.key]) : raw[p.key] || a.inputs[p.key] ? math(raw[p.key] || a.inputs[p.key]) : h('span', { class: 'exr-none' }, 'Sin respuesta')),
    ]));
  }
  const defs = answerFields(spec);
  if (defs.length === 1) return math(raw[defs[0].key] || a.inputs[defs[0].key] || '');
  return h('dl', { class: 'exr-parts' }, ...defs.flatMap(d => [
    h('dt', { html: rich(d.label) }),
    h('dd', {}, raw[d.key] || a.inputs[d.key] ? math(raw[d.key] || a.inputs[d.key]) : h('span', { class: 'exr-none' }, 'Sin respuesta')),
  ]));
}

export function ExamPage(store: Store, ctl: Controller, runner: ExamRunner): HTMLElement {
  const el = h('div', { class: 'exam-page', hidden: true });
  let drawn = '';
  let token = 0;
  /** se llama al salir de la página (detiene el reloj y guarda lo pendiente) */
  let leave: (() => void) | null = null;
  const lang = () => store.get().prefs.lang;
  const onLang = (l: CodeLang) => ctl.setLang(l);

  const crumbs = (items: [string, string | null][]) => h('nav', { class: 'crumbs', 'aria-label': 'Ruta' },
    h('ol', {}, ...items.map(([text, href]) => href ? h('li', {}, h('a', { href }, text)) : h('li', { 'aria-current': 'page' }, text))));

  function header(title: string, lead: string | null, trail: [string, string | null][]): HTMLElement {
    const heading = h('h2', { class: 'home-title', tabindex: -1 }, title);
    return h('header', { class: 'home-head' }, crumbs([['Inicio', '#inicio'], ...trail]), heading, lead ? h('p', { class: 'home-lead' }, lead) : null);
  }
  const focusHeading = () => { scrollTo(0, 0); el.querySelector<HTMLElement>('.home-title')?.focus({ preventScroll: true }); };
  const loading = (text: string) => { clear(el); el.appendChild(h('p', { class: 'exam-loading', role: 'status' }, text)); };

  // ── Configuración ───────────────────────────────────────────────────────────

  function setup(v: Extract<View, { kind: 'exam-setup' }>) {
    const areas = AREA_ORDER.filter(areaAvailable);
    const history = runner.history();
    const live = storage.loadExam();
    let area: Area = v.area && areaAvailable(v.area) ? v.area : history[0]?.area ?? areas[0];
    let topics = new Set<Topic>(AREA_TOPICS[area]);
    let n = 8;
    let level: ExamLevel = 'mix';
    let minutes = suggestedMinutes(area, n);
    let minutesTouched = false;

    const select = <T extends string | number>(id: string, label: string, options: [T, string][], value: T, onchange: (v: string) => void) => {
      const s = h('select', { id, onchange: () => onchange(s.value) }, ...options.map(([k, t]) => h('option', { value: String(k), selected: k === value }, t))) as HTMLSelectElement;
      return { wrap: h('div', { class: 'exam-opt' }, h('label', { for: id }, label), s), select: s };
    };

    const areaBox = h('fieldset', { class: 'exam-areas' }, h('legend', {}, 'Materia'),
      ...areas.map(a => h('label', { class: 'exam-radio' },
        h('input', { type: 'radio', name: 'exam-area', value: a, checked: a === area, onchange: () => { area = a; topics = new Set(AREA_TOPICS[a]); if (!minutesTouched) minutes = suggestedMinutes(a, n); drawTopics(); sync(); } }),
        h('span', {}, AREA_LABEL[a]))));

    const topicList = h('ul', { class: 'exam-topics' });
    const topicBox = h('fieldset', { class: 'exam-topic-box' },
      h('legend', {}, 'Temas'),
      h('div', { class: 'exam-topic-tools' },
        h('button', { type: 'button', class: 'btn ghost sm', onclick: () => { topics = new Set(AREA_TOPICS[area]); drawTopics(); sync(); } }, 'Todos'),
        h('button', { type: 'button', class: 'btn ghost sm', onclick: () => { topics.clear(); drawTopics(); sync(); } }, 'Ninguno')),
      topicList);
    function drawTopics() {
      clear(topicList);
      for (const t of AREA_TOPICS[area]) {
        const k = infoByTopic(t).length;
        topicList.appendChild(h('li', {}, h('label', { class: 'exam-check' },
          h('input', { type: 'checkbox', value: t, checked: topics.has(t), onchange: (ev: Event) => { if ((ev.target as HTMLInputElement).checked) topics.add(t); else topics.delete(t); sync(); } }),
          h('span', {}, TOPIC_LABEL[t], h('small', {}, ` · ${plural(k, 'tipo', 'tipos')}`)))));
      }
    }

    const nSel = select('exam-n', 'Preguntas', EXAM_SIZES.map(k => [k, String(k)] as [number, string]), n, x => { n = Number(x); if (!minutesTouched) minutes = suggestedMinutes(area, n); sync(); });
    const lvSel = select('exam-level', 'Nivel', (['mix', 1, 2, 3, 4] as ExamLevel[]).map(l => [l, LEVEL_LABEL[l]] as [ExamLevel, string]), level, x => { level = x === 'mix' ? 'mix' : (Number(x) as ExamLevel); sync(); });
    const minSel = select('exam-min', 'Tiempo', [], minutes, x => { minutes = Number(x); minutesTouched = true; sync(); });

    const summary = h('p', { class: 'exam-summary', 'aria-live': 'polite' });
    const start = h('button', { type: 'button', class: 'btn primary', html: iconLabel('clock', 'Empezar el simulacro') }) as HTMLButtonElement;
    const print = h('button', { type: 'button', class: 'btn', html: iconLabel('printer', 'Versión para imprimir') }) as HTMLButtonElement;
    const config = (): ExamConfig => ({ area, topics: AREA_TOPICS[area].filter(t => topics.has(t)), n, level, minutes, seed: randomSeed() });
    start.addEventListener('click', () => ctl.goTo({ kind: 'exam', config: config() }));
    print.addEventListener('click', () => ctl.goTo({ kind: 'exam-print', config: config() }));

    function sync() {
      // Opciones de tiempo: las fijas más la sugerida (si no está entre ellas).
      const opts = [...new Set([...EXAM_MINUTES, minutes])].sort((a, b) => (a === 0 ? 1 : b === 0 ? -1 : a - b));
      clear(minSel.select);
      for (const m of opts) minSel.select.appendChild(h('option', { value: String(m), selected: m === minutes }, m === suggestedMinutes(area, n) && m ? `${minutesLabel(m)} (sugerido)` : minutesLabel(m)));
      const k = topics.size;
      start.disabled = print.disabled = k === 0;
      summary.textContent = k === 0 ? 'Elija al menos un tema.'
        : `${plural(n, 'pregunta', 'preguntas')} de ${k === AREA_TOPICS[area].length ? 'todos los temas' : plural(k, 'tema', 'temas')} de ${AREA_LABEL[area]}, nivel ${LEVEL_LABEL[level].toLowerCase()}, ${minutes ? `en ${formatDuration(minutes * 60_000)}` : 'sin límite de tiempo'}.`
          + (n < k ? ` Con menos preguntas que temas, se eligen ${plural(n, 'tema', 'temas')} al azar.` : '');
    }
    drawTopics(); sync();

    clear(el);
    el.append(header('Simulacro de examen', 'Un examen con preguntas de varios temas y tiempo límite. No hay pistas ni soluciones hasta entregar; al final verá su calificación de 0 a 10 y la solución de cada pregunta.', [['Simulacro de examen', null]]));
    if (live && live.finishedAt === null) {
      const answered = live.answers.filter(Boolean).length;
      el.appendChild(h('div', { class: 'exam-banner', role: 'note' },
        h('span', { html: icon('clock', 18) }),
        h('p', {}, `Tiene un simulacro de ${AREA_LABEL[live.config.area]} en curso: ${answered} de ${live.items.length} respondidas${live.deadline !== null ? `, quedan ${formatDuration(remainingMs(live, Date.now()))}` : ''}.`),
        h('a', { class: 'btn primary sm', href: `#simulacro/${live.key}` }, 'Continuar')));
    }
    el.appendChild(h('section', { class: 'card exam-setup', 'aria-label': 'Configuración del simulacro' },
      areaBox, topicBox,
      h('div', { class: 'exam-opts' }, nSel.wrap, lvSel.wrap, minSel.wrap),
      summary,
      h('div', { class: 'exam-actions' }, start, print)));
    if (history.length) el.appendChild(historyTable(history));
    document.title = 'Simulacro de examen · Math Lab';
  }

  function historyTable(records: ReturnType<ExamRunner['history']>): HTMLElement {
    return h('section', { class: 'exam-history', 'aria-labelledby': 'exh-t' },
      h('h3', { id: 'exh-t' }, 'Simulacros anteriores'),
      focusableWhenScrollable(h('div', { class: 'exam-table' }, h('table', {},
        h('thead', {}, h('tr', {}, ...['Fecha', 'Materia', 'Preguntas', 'Calificación', 'Tiempo', ''].map((t, i) => h('th', { scope: 'col', ...(i === 5 ? { 'aria-label': 'Acciones' } : {}) }, t)))),
        h('tbody', {}, ...records.map(r => h('tr', {},
          h('td', {}, dateLabel(r.at)),
          h('td', {}, AREA_LABEL[r.area]),
          h('td', {}, String(r.n)),
          h('td', { class: r.grade >= PASSING_GRADE ? 'pass' : 'fail' }, formatGrade(r.grade)),
          h('td', {}, `${formatDuration(r.usedMs)}${r.reason === 'time' ? ' (tiempo agotado)' : ''}`),
          h('td', {}, h('a', { href: `#simulacro/${r.key}`, title: 'Abrir este simulacro (las mismas preguntas)' }, 'Abrir'))))))), 'Tabla (desplazable con las flechas)'));
  }

  // ── Instrucciones ───────────────────────────────────────────────────────────

  function facts(c: ExamConfig): HTMLElement {
    const all = c.topics.length === AREA_TOPICS[c.area].length;
    return h('dl', { class: 'exam-facts' },
      h('dt', {}, 'Preguntas'), h('dd', {}, String(c.n)),
      h('dt', {}, 'Temas'), h('dd', {}, all ? `Todos (${c.topics.length})` : c.topics.map(t => TOPIC_LABEL[t]).join(', ')),
      h('dt', {}, 'Nivel'), h('dd', {}, LEVEL_LABEL[c.level]),
      h('dt', {}, 'Tiempo'), h('dd', {}, minutesLabel(c.minutes)));
  }

  function intro(c: ExamConfig, fixed: boolean) {
    clear(el);
    const begin = h('button', { type: 'button', class: 'btn primary', html: iconLabel('clock', 'Empezar') }) as HTMLButtonElement;
    begin.addEventListener('click', async () => {
      begin.disabled = true;
      const my = token;
      const { session } = await runner.start(c);
      if (my === token) run(session, true);
    });
    el.append(
      header(`Simulacro de ${AREA_LABEL[c.area]}`, null, [['Simulacro de examen', viewHash({ kind: 'exam-setup', area: c.area })], [AREA_LABEL[c.area], null]]),
      fixed ? h('p', { class: 'exam-banner warn', role: 'note' }, 'Algunos valores de la dirección no eran válidos; se usaron los de omisión.') : '',
      h('section', { class: 'card exam-intro', 'aria-label': 'Instrucciones' },
        facts(c),
        h('h3', {}, 'Instrucciones'),
        h('ul', { class: 'exam-rules' },
          h('li', {}, 'No hay pistas ni soluciones hasta entregar el examen.'),
          h('li', {}, 'Puede responder en cualquier orden y marcar preguntas para revisarlas después.'),
          h('li', {}, 'Las respuestas se guardan al escribirlas. Si cierra la página, el reloj sigue corriendo; al volver, continúa donde se quedó.'),
          c.minutes ? h('li', {}, 'Al acabarse el tiempo, el examen se entrega solo con lo que haya respondido.') : null,
          h('li', {}, `Cada pregunta vale 1 punto (½ si la respuesta es correcta pero incompleta). La calificación va de 0 a 10; se aprueba con ${PASSING_GRADE}.`)),
        h('div', { class: 'exam-actions' }, begin,
          h('a', { class: 'btn', href: viewHash({ kind: 'exam-print', config: c }), html: iconLabel('printer', 'Versión para imprimir') }),
          h('button', { type: 'button', class: 'btn ghost', onclick: () => copyLink(shareLink(encodeExam(c)), 'al simulacro'), html: iconLabel('link', 'Copiar enlace') }))),
      h('p', { class: 'exam-note' }, 'El enlace genera siempre las mismas preguntas: sirve para que otra persona presente el mismo examen.'));
    document.title = `Simulacro de ${AREA_LABEL[c.area]} · Math Lab`;
  }

  function conflict(c: ExamConfig, other: ExamSession) {
    clear(el);
    const answered = other.answers.filter(Boolean).length;
    el.append(
      header('Hay otro simulacro en curso', null, [['Simulacro de examen', viewHash({ kind: 'exam-setup' })], ['En curso', null]]),
      h('section', { class: 'card exam-intro' },
        h('p', {}, `Su simulacro de ${AREA_LABEL[other.config.area]} sigue abierto: ${answered} de ${other.items.length} preguntas respondidas${other.deadline !== null ? ` y quedan ${formatDuration(remainingMs(other, Date.now()))}` : ''}.`),
        h('p', {}, 'Solo puede haber un simulacro en curso. Puede continuarlo o abandonarlo (no se califica) para empezar este.'),
        h('div', { class: 'exam-actions' },
          h('a', { class: 'btn primary', href: `#simulacro/${other.key}` }, 'Continuar el que está en curso'),
          h('button', { type: 'button', class: 'btn', onclick: () => { if (confirm('¿Abandonar el simulacro en curso? Sus respuestas se perderán.')) { runner.abandon(); intro(c, false); focusHeading(); } } }, 'Abandonarlo y empezar este'))));
  }

  // ── Examen en curso ─────────────────────────────────────────────────────────

  function run(start: ExamSession, fresh = false) {
    let s = start;
    const exs = runner.exercises();
    let fields: Fields | null = null;
    let statement: ReturnType<typeof Statement> | null = null;
    let dirty = false;
    let saveTimer = 0;
    let shownIndex = -1;
    const warned = new Set<number>();

    const clock = h('span', { class: 'exam-clock', role: 'timer', 'aria-live': 'off' });
    const clockWrap = h('div', { class: 'exam-clock-wrap', title: s.deadline !== null ? 'Tiempo restante' : 'Tiempo transcurrido (sin límite)' },
      h('span', { html: icon('clock', 16) }), h('span', { class: 'sr-only' }, s.deadline !== null ? 'Tiempo restante: ' : 'Tiempo transcurrido: '), clock);
    const submitBtn = h('button', { type: 'button', class: 'btn primary', html: iconLabel('check', 'Entregar') });
    const bar = h('div', { class: 'exam-bar' },
      h('div', { class: 'exam-bar-t' }, h('span', { class: 'exam-kicker' }, 'Simulacro'), h('span', {}, AREA_LABEL[s.config.area])),
      clockWrap, submitBtn);
    const navList = h('ol', { class: 'exam-nav' });
    const nav = h('nav', { class: 'exam-nav-wrap', 'aria-label': 'Preguntas del examen' }, navList, h('p', { class: 'exam-legend' }, ''));
    const qHead = h('div', { class: 'exq-head' });
    const qBody = h('div', { class: 'exq-body' });
    const answerBox = h('div', { class: 'answer exq-answer' });
    const saved = h('span', { class: 'exq-saved', 'aria-live': 'polite' });
    const prev = h('button', { type: 'button', class: 'btn', html: `${icon('arrowLeft', 16)}<span>Anterior</span>` }) as HTMLButtonElement;
    const next = h('button', { type: 'button', class: 'btn', html: `<span>Siguiente</span>${icon('arrowRight', 16)}` }) as HTMLButtonElement;
    const flag = h('button', { type: 'button', class: 'btn ghost exq-flag', 'aria-pressed': 'false', html: iconLabel('flag', 'Marcar para revisar') }) as HTMLButtonElement;
    const kbBtn = h('button', { class: 'kb-toggle', type: 'button', title: 'Teclado matemático (Alt+K)', html: iconLabel('keyboard', 'Teclado'), onclick: () => ctl.toggleKeyboard() });
    const card = h('section', { class: 'card exercise exam-q', 'aria-labelledby': 'exq-title' }, qHead, qBody, answerBox,
      h('div', { class: 'actions exq-actions' }, prev, next, flag, saved));
    const dialog = h('dialog', { class: 'exam-dialog', 'aria-labelledby': 'exd-t' }) as HTMLDialogElement;

    const save = () => {
      clearTimeout(saveTimer);
      if (!dirty || !fields || s.finishedAt !== null) return;
      dirty = false;
      const i = shownIndex, ex = exs[i];
      const raw = fields.snapshot();
      const inputs = fields.read();
      const a: ExamAnswer | null = untouchedCode(ex, raw) ? null : { inputs, raw };
      s = runner.answer(s, i, a);
      saved.textContent = s.answers[i] ? 'Respuesta guardada' : '';
      drawNav();
    };
    const changed = () => { dirty = true; saved.textContent = ''; clearTimeout(saveTimer); saveTimer = window.setTimeout(save, 400); };

    function drawNav() {
      clear(navList);
      s.items.forEach((it, i) => {
        const answered = !!s.answers[i], flagged = s.flagged.includes(i), cur = i === s.current;
        const state = [answered ? 'respondida' : 'sin responder', flagged ? 'marcada para revisar' : ''].filter(Boolean).join(', ');
        navList.appendChild(h('li', {}, h('button', {
          type: 'button', class: `exn${answered ? ' done' : ''}${flagged ? ' flagged' : ''}${cur ? ' cur' : ''}`,
          'aria-current': cur ? 'step' : null, 'aria-label': `Pregunta ${i + 1} (${TOPIC_LABEL[it.topic]}): ${state}`, title: TOPIC_LABEL[it.topic],
          onclick: () => go(i),
        }, String(i + 1), flagged ? h('span', { class: 'exn-flag', html: icon('flag', 10) }) : null)));
      });
      const answered = s.answers.filter(Boolean).length;
      (nav.lastChild as HTMLElement).textContent = `${answered} de ${s.items.length} respondidas${s.flagged.length ? ` · ${plural(s.flagged.length, 'marcada', 'marcadas')}` : ''}`;
    }

    function drawQuestion(focus: boolean) {
      const i = s.current, it = s.items[i], ex = exs[i];
      shownIndex = i;
      clear(qHead); clear(qBody); clear(answerBox);
      qHead.append(h('p', { class: 'ex-topic' }, `${TOPIC_LABEL[it.topic]} · ${LEVEL_LABEL[it.difficulty]}`),
        h('h3', { class: 'ex-title', id: 'exq-title', tabindex: -1 }, `Pregunta ${i + 1} de ${s.items.length}`));
      statement = Statement(ex, lang(), onLang);
      qBody.appendChild(statement.el);
      const mathy = ex.answer.kind !== 'output' && ex.answer.kind !== 'token' && ex.answer.kind !== 'code' && ex.answer.kind !== 'choice' && ex.answer.kind !== 'regions';
      // Enter (o elegir una opción) solo guarda: no se califica hasta entregar.
      fields = AnswerFields(ex.answer, () => { dirty = true; save(); }, mathy ? kbBtn : undefined, { lang: lang(), onLang }, { idPrefix: 'exf', onChange: changed });
      const a = s.answers[i];
      if (a) fields.restore(a.raw);
      answerBox.appendChild(fields.el);
      saved.textContent = a ? 'Respuesta guardada' : '';
      prev.disabled = i === 0;
      next.disabled = i === s.items.length - 1;
      const on = s.flagged.includes(i);
      flag.setAttribute('aria-pressed', String(on));
      flag.classList.toggle('on', on);
      if (focus) el.querySelector<HTMLElement>('#exq-title')?.focus({ preventScroll: true });
    }

    function go(i: number) {
      if (i === s.current || i < 0 || i >= s.items.length) return;
      save();
      s = runner.goTo(s, i);
      drawNav(); drawQuestion(true);
      card.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }

    function tick() {
      const now = Date.now();
      if (s.deadline === null) { clock.textContent = formatClock(now - s.startedAt); return; }
      const left = remainingMs(s, now);
      clock.textContent = formatClock(left);
      clockWrap.classList.toggle('low', left <= 5 * 60_000);
      for (const m of [10, 5, 1]) if (left <= m * 60_000 && !warned.has(m) && s.config.minutes > m) { warned.add(m); announce(`Quedan ${plural(m, 'minuto', 'minutos')}.`, m === 1); if (m <= 5) toast(`Quedan ${plural(m, 'minuto', 'minutos')}`); }
      if (timeIsUp(s, now)) finish('time');
    }

    function finish(reason: 'submitted' | 'time') {
      save();
      stop();
      if (dialog.open) dialog.close();
      const done = runner.finish(s, reason);
      if (reason === 'time') toast('Se acabó el tiempo: el examen se entregó con lo que había respondido.', { ms: 6000 });
      results(done, true);
    }

    function confirmSubmit() {
      save();
      const blanks = s.items.map((_, i) => i).filter(i => !s.answers[i]);
      clear(dialog);
      const list = (label: string, idx: number[]) => idx.length ? h('p', {}, `${label}: `, ...idx.flatMap((i, k) => [k ? ', ' : '', h('button', { type: 'button', class: 'linkish', onclick: () => { dialog.close(); go(i); } }, String(i + 1))])) : '';
      dialog.append(
        h('h2', { id: 'exd-t' }, '¿Entregar el examen?'),
        blanks.length || s.flagged.length ? '' : h('p', {}, 'Respondió todas las preguntas.'),
        list(blanks.length === 1 ? 'Sin responder' : `Sin responder (${blanks.length})`, blanks),
        list(s.flagged.length === 1 ? 'Marcada para revisar' : `Marcadas para revisar (${s.flagged.length})`, s.flagged),
        h('p', { class: 'exd-note' }, 'Después de entregar ya no podrá cambiar sus respuestas.'),
        h('div', { class: 'exam-actions' },
          h('button', { type: 'button', class: 'btn', onclick: () => dialog.close() }, 'Volver al examen'),
          h('button', { type: 'button', class: 'btn primary', onclick: () => finish('submitted') }, 'Entregar')));
      dialog.showModal();
      dialog.querySelector<HTMLButtonElement>('.exam-actions .btn')?.focus();
    }

    prev.addEventListener('click', () => go(s.current - 1));
    next.addEventListener('click', () => go(s.current + 1));
    flag.addEventListener('click', () => { save(); s = runner.flag(s, s.current); const on = s.flagged.includes(s.current); flag.setAttribute('aria-pressed', String(on)); flag.classList.toggle('on', on); drawNav(); });
    submitBtn.addEventListener('click', confirmSubmit);
    // Al cambiar de lenguaje, el listado y las opciones con código lo siguen.
    const syncKb = () => { const on = store.get().prefs.keyboard; kbBtn.classList.toggle('on', on); kbBtn.setAttribute('aria-pressed', String(on)); statement?.setLang(lang()); fields?.setLang(lang()); };
    syncKb();
    const offPrefs = store.on(['prefs'], syncKb);

    clear(el);
    el.append(bar, h('div', { class: 'exam-run' }, nav, card), dialog);
    el.prepend(h('h2', { class: 'sr-only home-title', tabindex: -1 }, `Simulacro de ${AREA_LABEL[s.config.area]}`));
    drawNav(); drawQuestion(false);
    tick();
    const timer = window.setInterval(tick, 1000);
    const onHide = () => save();
    addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onHide);
    leave = () => {
      save();
      clearInterval(timer);
      removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onHide);
      offPrefs();
    };
    document.title = `Simulacro de ${AREA_LABEL[s.config.area]} · Math Lab`;
    if (fresh) { el.querySelector<HTMLElement>('#exq-title')?.focus({ preventScroll: true }); scrollTo(0, 0); }
  }

  const stop = () => { const f = leave; leave = null; f?.(); };

  // ── Resultados ──────────────────────────────────────────────────────────────

  function results(s: ExamSession, fresh = false) {
    const exs = runner.exercises();
    const marks: ExamMark[] = s.marks ?? [];
    const sc = scoreExam(s.items, marks);
    const used = (s.finishedAt ?? Date.now()) - s.startedAt;
    clear(el);
    const again = () => ctl.goTo({ kind: 'exam', config: { ...s.config, seed: randomSeed() } });
    const retry = async () => {
      if (!confirm('¿Volver a resolver este mismo examen? El resultado actual seguirá en el historial.')) return;
      const my = token;
      const { session } = await runner.start(s.config);
      if (my === token) run(session, true);
    };
    const count = (k: MarkStatus) => sc.counts[k] ? h('li', { class: `exs-${k}` }, h('span', { html: icon(STATUS_ICON[k], 14) }), `${STATUS_LABEL[k]}: ${sc.counts[k]}`) : null;
    el.append(
      header('Resultado del simulacro', null, [['Simulacro de examen', viewHash({ kind: 'exam-setup', area: s.config.area })], ['Resultado', null]]),
      h('section', { class: `card exam-score ${sc.passed ? 'pass' : 'fail'}`, 'aria-label': 'Calificación' },
        h('div', { class: 'exs-grade' },
          h('span', { class: 'exs-num' }, formatGrade(sc.grade)), h('span', { class: 'exs-of' }, '/ 10'),
          h('span', { class: 'exs-verdict' }, sc.passed ? 'Aprobado' : 'No aprobado')),
        h('div', { class: 'exs-detail' },
          h('p', {}, `${AREA_LABEL[s.config.area]} · ${plural(sc.max, 'pregunta', 'preguntas')} · ${formatGrade(sc.points)} de ${sc.max} puntos`),
          h('p', {}, `Tiempo empleado: ${formatDuration(used)}${s.reason === 'time' ? ' (se acabó el tiempo)' : s.config.minutes ? ` de ${formatDuration(s.config.minutes * 60_000)}` : ''}. ${dateLabel(s.finishedAt ?? Date.now())}.`),
          h('ul', { class: 'exs-counts' }, count('correct'), count('partial'), count('wrong'), count('error'), count('blank')))),
      h('div', { class: 'exam-actions exam-after' },
        h('button', { type: 'button', class: 'btn primary', onclick: again, html: iconLabel('shuffle', 'Otro simulacro igual (preguntas nuevas)') }),
        h('button', { type: 'button', class: 'btn', onclick: retry }, 'Resolver de nuevo este examen'),
        h('a', { class: 'btn', href: viewHash({ kind: 'exam-print', config: s.config }), html: iconLabel('printer', 'Imprimir con la clave') }),
        h('button', { type: 'button', class: 'btn ghost', onclick: () => copyLink(shareLink(s.key), 'al examen'), html: iconLabel('link', 'Copiar enlace') }),
        h('a', { class: 'btn ghost', href: viewHash({ kind: 'exam-setup', area: s.config.area }) }, 'Configurar otro')));
    if (sc.byTopic.length > 1) {
      el.appendChild(h('section', { class: 'card exam-topics-score', 'aria-labelledby': 'ext-t' },
        h('h3', { id: 'ext-t' }, 'Por tema'),
        h('ul', { class: 'ext-list' }, ...sc.byTopic.map(t => {
          const pct = t.max ? Math.round((t.points / t.max) * 100) : 0;
          return h('li', {},
            h('span', { class: 'ext-name' }, TOPIC_LABEL[t.topic]),
            h('progress', { max: t.max, value: t.points, 'aria-label': `${TOPIC_LABEL[t.topic]}: ${formatGrade(t.points)} de ${t.max}` }),
            h('span', { class: `ext-val${pct >= PASSING_GRADE * 10 ? '' : ' low'}` }, `${formatGrade(t.points)} / ${t.max}`));
        }))));
    }
    // Revisión de cada pregunta: enunciado, respuesta del alumno, respuesta correcta y solución.
    const review = h('section', { class: 'exam-review', 'aria-labelledby': 'exr-t' }, h('h3', { id: 'exr-t' }, 'Revisión de las preguntas'));
    // Al cambiar de lenguaje en un listado, todas las preguntas lo siguen: listado, respuestas y solución.
    const syncs: ((l: CodeLang) => void)[] = [];
    const offLang = store.on(['prefs'], () => syncs.forEach(f => f(lang())));
    leave = offLang;
    s.items.forEach((it, i) => {
      const ex = exs[i]; if (!ex) return;
      const m = marks[i] ?? { status: 'blank' as const, message: '' };
      const solSlot = h('div', { class: 'exr-sol' });
      const det = h('details', { class: 'exr-sol-d' }, h('summary', {}, 'Solución paso a paso'), solSlot) as HTMLDetailsElement;
      let sol: ReturnType<typeof Solution> | null = null;
      det.addEventListener('toggle', () => { if (det.open && !solSlot.firstChild) { sol = Solution(ex, lang(), onLang, { all: true, heading: 'h4' }); solSlot.appendChild(sol); } });
      const statement = Statement(ex, lang(), onLang);
      const mine = h('div', {}, answerView(ex, s.answers[i], lang()));
      const keyMath = h('div', { class: 'exr-math', html: keyHtml(ex, lang()) });
      syncs.push(l => {
        statement.setLang(l); sol?.setLang(l);
        if (ex.answer.kind === 'choice') { clear(mine); mine.appendChild(answerView(ex, s.answers[i], l)); keyMath.innerHTML = keyHtml(ex, l); }
      });
      const msg = m.message.replace(/^¡Correcto!\s*/, '');
      review.appendChild(h('article', { class: `card exr exr-${m.status}`, id: `exr-${i + 1}`, 'aria-labelledby': `exr-${i + 1}-t` },
        h('header', { class: 'exr-head' },
          h('h4', { id: `exr-${i + 1}-t` }, `Pregunta ${i + 1}`),
          h('span', { class: 'exr-topic' }, `${TOPIC_LABEL[it.topic]} · ${LEVEL_LABEL[it.difficulty]}`),
          h('span', { class: `exr-badge exs-${m.status}` }, h('span', { html: icon(STATUS_ICON[m.status], 13) }), STATUS_LABEL[m.status])),
        statement.el,
        h('div', { class: 'exr-cols' },
          h('div', { class: 'exr-mine' }, h('p', { class: 'exr-lbl' }, 'Su respuesta'), mine,
            msg && m.status !== 'blank' && m.status !== 'correct' ? h('p', { class: 'exr-msg', html: rich(msg) }) : null),
          h('div', { class: 'exr-key' }, h('p', { class: 'exr-lbl' }, 'Respuesta correcta'),
            focusableWhenScrollable(keyMath, 'Respuesta correcta (desplazable con las flechas)'))),
        det));
    });
    el.appendChild(review);
    document.title = `Resultado: ${formatGrade(sc.grade)} · Simulacro · Math Lab`;
    if (fresh) { focusHeading(); announce(`Calificación: ${formatGrade(sc.grade)} de 10. ${sc.passed ? 'Aprobado' : 'No aprobado'}.`); }
  }

  // ── Versión para imprimir ───────────────────────────────────────────────────

  async function printable(c: ExamConfig, my: number) {
    loading('Preparando la versión para imprimir…');
    const items = planExam(c);
    const exs = await Promise.all(items.map(it => createExercise(it.type, it.difficulty, it.seed)));
    if (my !== token) return;
    let withKey = true, withSteps = false;
    const sheet = h('article', { class: 'exam-sheet' });
    const keyBox = h('div', { class: 'exam-key' });
    const draw = () => {
      clear(keyBox);
      keyBox.hidden = !withKey;
      if (!withKey) return;
      keyBox.append(h('h3', { class: 'exk-title' }, 'Clave de respuestas'),
        h('ol', { class: 'exk-list' }, ...exs.map((ex, i) => h('li', {},
          h('div', { class: 'exk-ans' }, h('span', { class: 'exk-n' }, `${i + 1}.`), h('div', { class: 'exr-math', html: answerTexHtml(ex.answerTex) })),
          withSteps ? Solution(ex, lang(), onLang, { all: true, heading: 'h4' }) : null))));
    };
    const space = (ex: Exercise) => {
      const k = ex.answer.kind;
      if (k === 'choice') return h('ol', { class: 'exp-options', type: 'a' }, ...ex.answer.options.map(o => h('li', { html: rich(o.langLabel?.[lang()] ?? o.label) })));
      if (k === 'proof') return h('ol', { class: 'exp-parts' }, ...ex.answer.parts.map(p => h('li', {}, h('b', {}, `${p.title}. `), h('span', { html: rich(p.prompt) }),
        p.spec.kind === 'choice' ? h('ol', { class: 'exp-options', type: 'a' }, ...p.spec.options.map(o => h('li', { html: rich(o.label) }))) : h('div', { class: 'exp-space sm' }))));
      return h('div', { class: `exp-space${k === 'code' ? ' xl' : k === 'output' ? ' lg' : ''}` });
    };
    const all = c.topics.length === AREA_TOPICS[c.area].length;
    sheet.append(
      h('header', { class: 'exp-head' },
        h('p', { class: 'exp-brand' }, 'Math Lab · Simulacro de examen'),
        h('h2', { class: 'home-title', tabindex: -1 }, AREA_LABEL[c.area]),
        h('p', { class: 'exp-meta' }, `${plural(c.n, 'pregunta', 'preguntas')} · ${all ? 'todos los temas' : c.topics.map(t => TOPIC_LABEL[t]).join(', ')} · nivel ${LEVEL_LABEL[c.level].toLowerCase()} · ${c.minutes ? formatDuration(c.minutes * 60_000) : 'sin límite de tiempo'}`),
        h('div', { class: 'exp-blanks' }, h('span', {}, 'Nombre:'), h('span', {}, 'Fecha:'), h('span', {}, 'Calificación:'))),
      h('ol', { class: 'exp-list' }, ...exs.map((ex, i) => h('li', { class: 'exp-q' },
        h('p', { class: 'exp-topic' }, `${TOPIC_LABEL[items[i].topic]} · ${DIFFICULTY_LABEL[items[i].difficulty].toLowerCase()} · 1 punto`),
        Statement(ex, lang(), onLang).el, space(ex)))),
      keyBox,
      h('footer', { class: 'exp-foot' }, `Math Lab · este enlace genera las mismas preguntas: ${shareLink(encodeExam(c))}`));
    draw();
    const keyCb = h('input', { type: 'checkbox', id: 'exp-key', checked: true, onchange: (ev: Event) => { withKey = (ev.target as HTMLInputElement).checked; stepsCb.disabled = !withKey; draw(); } });
    const stepsCb = h('input', { type: 'checkbox', id: 'exp-steps', onchange: (ev: Event) => { withSteps = (ev.target as HTMLInputElement).checked; draw(); } }) as HTMLInputElement;
    clear(el);
    el.append(
      h('div', { class: 'exam-toolbar no-print' },
        crumbs([['Inicio', '#inicio'], ['Simulacro de examen', viewHash({ kind: 'exam-setup', area: c.area })], ['Imprimir', null]]),
        h('div', { class: 'ext-row' },
          h('button', { type: 'button', class: 'btn primary', onclick: () => print(), html: iconLabel('printer', 'Imprimir o guardar en PDF') }),
          h('label', { class: 'exam-check', for: 'exp-key' }, keyCb, h('span', {}, 'Incluir la clave de respuestas (en hoja aparte)')),
          h('label', { class: 'exam-check', for: 'exp-steps' }, stepsCb, h('span', {}, 'Con las soluciones paso a paso')),
          h('a', { class: 'btn ghost', href: viewHash({ kind: 'exam', config: c }) }, 'Resolverlo en línea')),
        h('p', { class: 'exam-note' }, 'En el cuadro de impresión elija «Guardar como PDF» para obtener el archivo. El enlace de esta página genera siempre las mismas preguntas.')),
      sheet);
    document.title = `Simulacro de ${AREA_LABEL[c.area]} (impresión) · Math Lab`;
  }

  // ── Enrutado ────────────────────────────────────────────────────────────────

  async function show(v: ExamView, my: number) {
    if (v.kind === 'exam-setup') { setup(v); return; }
    // Una dirección sin semilla recibe una al azar (si no, todos tendrían el mismo examen).
    if (v.fixed && !/[?&]semilla=\d/.test(location.hash)) {
      const fixed = { ...v, config: { ...v.config, seed: randomSeed() }, fixed: false };
      history.replaceState(history.state, '', viewHash(fixed));
      ctl.show(fixed);
      return;
    }
    if (v.kind === 'exam-print') { await printable(v.config, my); return; }
    loading('Preparando el simulacro…');
    const { open } = await runner.open(v.config);
    if (my !== token) return;
    if (open.state === 'intro') intro(open.config, !!v.fixed);
    else if (open.state === 'conflict') conflict(open.config, open.other);
    else if (open.session.finishedAt === null) run(open.session);
    else results(open.session);
  }

  let first = true;
  const render = () => {
    const { view } = store.get();
    const mine = isExamView(view) ? view : null;
    el.hidden = !mine;
    const k = mine ? viewHash(mine) : '';
    if (k === drawn) return;
    stop();
    drawn = k;
    const my = ++token;
    if (!mine) { clear(el); return; }
    const firstRender = first;
    first = false;
    // Al llegar desde otra página, el foco pasa al título (como en el inicio); no al abrir la app.
    void show(mine, my).then(() => { if (my === token && !firstRender && !el.querySelector('.exam-run')) focusHeading(); })
      .catch(e => { if (my !== token) return; console.error(e); clear(el); el.appendChild(h('p', { class: 'exam-banner warn', role: 'alert' }, 'No se pudo preparar el simulacro. Recargue la página e inténtelo de nuevo.')); });
  };
  store.on(['view'], render);
  render();
  return el;
}
