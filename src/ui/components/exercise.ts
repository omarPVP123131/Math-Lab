// Panel principal: encabezado del ejercicio, enunciado, respuesta, retroalimentación, pistas y solución.
import { announce, focusableWhenScrollable, speechFromHtml } from '../a11y';
import type { Store } from '../../app/store';
import type { Controller } from '../../app/controller';
import { infoById } from '../../domain/catalog';
import { AREA_LABEL, DIFFICULTIES, DIFFICULTY_HINT, DIFFICULTY_LABEL, TOPIC_LABEL, areaOf, type CodeLang } from '../../domain/types';
import type { CheckResult } from '../../checking';
import { clear, h } from '../dom';
import { getNoteStyle, rich, setNoteStyle, tex } from '../adapters/katex';
import { AnswerFields } from './answer-fields';
import { vennSvg } from './venn';
import { plotSvg } from './plot';
import { sagittalSvg } from './sagittal';
import { digraphSvg } from './digraph';
import { flowchartSvg } from './flowchart';
import { filesHtml } from './files-diagram';
import { heapSvg } from './heap-diagram';
import { codeLines } from './statement';
import { Solution } from './solution';
import { CodeView } from './code-view';
import { MusicFigure } from './staff';
import { toast } from './toast';
import { icon, iconLabel, type IconName } from '../icons';
import { shareUrl, viewHash } from '../../services/router';

const ICON: Record<CheckResult['status'], IconName> = { correct: 'check', partial: 'half', wrong: 'x', error: 'alert' };
const STATUS_TITLE: Record<CheckResult['status'], string> = { correct: 'Correcto', partial: 'Casi', wrong: 'Incorrecto', error: 'Revise la escritura' };
/** En el código, un error es de compilación o de la firma, no de notación. */
const CODE_ERROR_TITLE = 'Revise el código';

/** Un dato es «solo fórmula» si es un único bloque $...$ (se compone más grande). */
const isMathOnly = (s: string) => /^\$[^$]+\$$/.test(s.trim());

export interface ExerciseView { el: HTMLElement; submit(): void; clearAnswer(): void }

export function ExercisePanel(store: Store, ctl: Controller, openNotation: () => void, openCalculator: () => void = () => {}, openFormulario: () => void = () => {}): ExerciseView {
  // ---- encabezado ----
  // Ruta: materia (enlace a su página) › tema.
  const topicLbl = h('nav', { class: 'ex-topic', 'aria-label': 'Ruta del ejercicio' });
  const title = h('h2', { class: 'ex-title', id: 'ex-title' });
  const desc = h('p', { class: 'ex-desc' });
  // Botones conmutables (no radio): elegir una dificultad genera un ejercicio nuevo, por lo que no
  // debe ocurrir al recorrer las opciones con las flechas.
  const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Dificultad' });
  DIFFICULTIES.forEach(d => seg.appendChild(
    h('button', { type: 'button', 'aria-pressed': 'false', 'data-d': d, title: `${DIFFICULTY_LABEL[d]}: ${DIFFICULTY_HINT[d]} (Alt+${d})`, onclick: () => ctl.selectDifficulty(d) }, DIFFICULTY_LABEL[d])));
  // Herramientas con su nombre a la vista (0.87.0): solo con el icono no se adivinaba qué hacía cada una.
  const toolHtml = (ic: Parameters<typeof icon>[0], label: string) => `${icon(ic)}<span class="tool-l" aria-hidden="true">${label}</span>`;
  const notation = h('button', { class: 'icon-btn tool-btn', type: 'button', title: 'Notación y abreviaturas (Alt+G)', 'aria-label': 'Notación y abreviaturas', 'aria-haspopup': 'dialog', onclick: openNotation, html: toolHtml('book', 'Notación') });
  const calcBtn = h('button', { class: 'icon-btn tool-btn', type: 'button', title: 'Calculadora (Alt+C)', 'aria-label': 'Calculadora', 'aria-haspopup': 'dialog', onclick: openCalculator, html: toolHtml('calc', 'Calculadora') });
  const fmBtn = h('button', { class: 'icon-btn tool-btn', type: 'button', title: 'Formulario del tema (Alt+F)', 'aria-label': 'Formulario del tema', 'aria-haspopup': 'dialog', onclick: openFormulario, html: toolHtml('sigma', 'Fórmulas') });
  const share = h('button', { class: 'icon-btn tool-btn', type: 'button', html: toolHtml('share', 'Compartir') });
  share.addEventListener('click', async () => {
    const ex = store.get().exercise; if (!ex) return;
    const url = shareUrl({ type: ex.type, difficulty: ex.difficulty, seed: ex.seed });
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: `${infoById(ex.type)?.title} · Math Lab`, url });
      else { await navigator.clipboard.writeText(url); toast('Enlace al ejercicio copiado'); }
    } catch (e) { if ((e as Error)?.name !== 'AbortError') toast('Copie el enlace de la barra de direcciones'); }
  });
  // Nombres de las notas (solo en Teoría musical): Do, Re, Mi… o C, D, E…
  const noteBtns = (['latin', 'letter'] as const).map(st => h('button', { type: 'button', 'aria-pressed': 'false', 'data-st': st, title: st === 'latin' ? 'Nombres latinos: Do, Re, Mi…' : 'Nombres con letras: C, D, E…', onclick: () => ctl.setNotes(st) }, st === 'latin' ? 'Do' : 'C'));
  const noteSeg = h('div', { class: 'seg note-seg', role: 'group', 'aria-label': 'Nombres de las notas', hidden: true }, h('span', { class: 'seg-cap', 'aria-hidden': 'true' }, 'Notas'), ...noteBtns);
  const head = h('div', { class: 'ex-head' },
    h('div', { class: 'ex-heading' }, topicLbl, title, desc),
    h('div', { class: 'ex-tools' }, seg, noteSeg, h('div', { class: 'ex-acts' }, notation, fmBtn, calcBtn, share)));

  // ---- tarjeta ----
  // Con renglones de pseudocódigo (given.lines) es la lista entera la que se desplaza; si no, cada dato.
  const given = focusableWhenScrollable(h('ul', { class: 'given', 'aria-label': 'Datos' }), 'Pseudocódigo (desplazable con las flechas)');
  const prompt = h('div', { class: 'prompt' });
  const display = focusableWhenScrollable(h('div', { class: 'display' }), 'Expresión del enunciado (desplazable con las flechas)');
  const figure = h('div', { class: 'ex-figure' });
  const codeSlot = h('div', { class: 'code-slot' });
  let codeView: ReturnType<typeof CodeView> | null = null;
  /** cambia el lenguaje de los listados de la solución abierta */
  let solutionCode: ((l: CodeLang) => void) | null = null;
  const statement = h('div', { class: 'statement' }, given, codeSlot, prompt, figure, display);
  const answerBox = h('div', { class: 'answer' });
  // El resultado se anuncia con announce(): esta caja es solo visual y aparece a la vez que su contenido.
  const feedback = h('div', { class: 'feedback', hidden: true });
  const btnCheck = h('button', { class: 'btn primary check', type: 'button', title: 'Verificar (Enter)', html: iconLabel('check', 'Verificar') });
  const btnHint = h('button', { class: 'btn', type: 'button', title: 'Pista (Alt+H)', html: iconLabel('bulb', 'Pista') });
  const btnSol = h('button', { class: 'btn', type: 'button', title: 'Ver solución (Alt+S)', html: iconLabel('eye', 'Solución') });
  const btnNext = h('button', { class: 'btn next', type: 'button', title: 'Nuevo ejercicio (Alt+N)', html: '<span>Siguiente</span>' + icon('arrowRight', 16) });
  const hints = h('div', { class: 'hints' });
  const kbBtn = h('button', { class: 'kb-toggle', type: 'button', title: 'Teclado matemático (Alt+K)', html: iconLabel('keyboard', 'Teclado'), onclick: () => ctl.toggleKeyboard() });
  const card = h('section', { class: 'card exercise', 'aria-labelledby': 'ex-title' },
    statement, answerBox, feedback,
    h('div', { class: 'actions' }, btnCheck, btnHint, btnSol, btnNext),
    hints);
  const solutionSlot = h('div', { class: 'solution-slot' });
  const el = h('div', { class: 'exercise-panel' }, head, card, solutionSlot);

  let fields: AnswerFields | null = null;
  const submit = () => { if (fields) ctl.submit(fields.read()); };
  btnCheck.addEventListener('click', submit);
  btnHint.addEventListener('click', () => ctl.hint());
  btnSol.addEventListener('click', () => ctl.reveal());
  btnNext.addEventListener('click', () => ctl.next());

  // ---- render ----
  const renderHead = () => {
    const { exercise: ex, prefs } = store.get(); if (!ex) return;
    const g = infoById(ex.type)!;
    const area = areaOf(g.topic);
    topicLbl.innerHTML = `<a href="${viewHash({ kind: 'area', area })}">${AREA_LABEL[area]}</a><span class="sep" aria-hidden="true">›</span>`
      + (prefs.mix !== 'off' ? `${icon('shuffle', 13)}<span>Práctica mixta · ${TOPIC_LABEL[g.topic]}</span>` : `<span>${TOPIC_LABEL[g.topic]}</span>`);
    title.textContent = g.title;
    desc.innerHTML = rich(g.description);
    share.title = `Compartir este ejercicio (semilla ${ex.seed})`;
    share.setAttribute('aria-label', `Compartir este ejercicio, semilla ${ex.seed}`);
    noteSeg.hidden = area !== 'music';
    noteBtns.forEach(b => { const on = b.dataset.st === prefs.notes; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
  };
  const renderKb = () => {
    const on = store.get().prefs.keyboard;
    kbBtn.classList.toggle('on', on);
    kbBtn.setAttribute('aria-pressed', String(on));
  };
  const renderExercise = () => {
    const ex = store.get().exercise; if (!ex) return;
    const g = infoById(ex.type)!;
    seg.querySelectorAll<HTMLButtonElement>('button').forEach(b => {
      const on = Number(b.dataset.d) === ex.difficulty;
      b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on));
    });
    renderHead();
    clear(given);
    const lines = codeLines(ex.given ?? []);
    given.classList.toggle('lines', lines);
    given.setAttribute('aria-label', lines ? 'Datos: pseudocódigo' : 'Datos');
    (ex.given ?? []).forEach(item => given.appendChild(lines ? h('li', { html: rich(item) })
      : focusableWhenScrollable(h('li', { class: isMathOnly(item) ? 'm' : '', html: rich(item) }), 'Dato (desplazable con las flechas)')));
    given.hidden = !ex.given?.length;
    prompt.innerHTML = rich(ex.prompt);
    figure.hidden = !ex.figure && !ex.arrows && !ex.graph && !ex.staff && !ex.audio && !ex.plot && !ex.flow && !ex.heap && !ex.files;
    figure.innerHTML = ex.figure ? vennSvg(ex.figure) : ex.arrows ? sagittalSvg(ex.arrows) : ex.graph ? digraphSvg(ex.graph) : ex.plot ? plotSvg(ex.plot) : ex.flow ? flowchartSvg(ex.flow) : ex.heap ? heapSvg(ex.heap) : ex.files ? filesHtml(ex.files) : '';
    figure.classList.toggle('sv-heap', !!ex.heap);
    figure.classList.toggle('sv-files', !ex.figure && !ex.arrows && !ex.graph && !ex.plot && !ex.flow && !ex.heap && !!ex.files);
    figure.querySelectorAll<HTMLElement>('.flow-scroll').forEach(x => focusableWhenScrollable(x, 'Diagrama de flujo (desplazable con las flechas)'));
    const music = MusicFigure(ex);
    if (music) figure.appendChild(music);
    display.hidden = !ex.display;
    display.classList.toggle('out', !!ex.code);
    display.innerHTML = ex.display ? tex(ex.display, true) : '';
    // Programa del enunciado (Programación 1), en el lenguaje elegido.
    clear(codeSlot);
    codeView = ex.code ? CodeView(ex.code, store.get().prefs.lang, l => ctl.setLang(l)) : null;
    if (codeView) codeSlot.appendChild(codeView.el);
    codeSlot.hidden = !codeView;
    clear(answerBox);
    // El teclado matemático no sirve para escribir la salida de un programa.
    fields = AnswerFields(ex.answer, submit, ex.answer.kind === 'output' || ex.answer.kind === 'token' || ex.answer.kind === 'code' || ex.answer.kind === 'notes' || ex.answer.kind === 'graph' ? undefined : kbBtn, { lang: store.get().prefs.lang, onLang: l => ctl.setLang(l) });
    answerBox.appendChild(fields.el);
    clear(solutionSlot);
    solutionCode = null;
    document.title = `${g.title} · Math Lab`;
    // Sin robar el foco si en ese instante ya se está respondiendo (p. ej. se eligió una opción).
    setTimeout(() => { if (!matchMedia('(pointer: coarse)').matches && !answerBox.contains(document.activeElement)) fields?.focus(); }, 60);
  };

  let lastResult: unknown = null;
  let lastHints = 0;
  /** Desplaza el elemento a la vista si quedó tapado por el teclado virtual. */
  const revealIfHidden = (target: HTMLElement) => requestAnimationFrame(() => {
    const kb = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kb-h')) || 0;
    const r = target.getBoundingClientRect();
    if (r.bottom > innerHeight - kb - 8) scrollBy({ top: r.bottom - (innerHeight - kb) + 16, behavior: 'smooth' });
  });

  const renderAttempt = () => {
    const { exercise: ex, attempt } = store.get(); if (!ex) return;
    const r = attempt.result;
    feedback.hidden = !r;
    if (r) {
      feedback.className = `feedback ${r.status}`;
      const badge = r.exact === undefined ? '' :
        `<span class="exact" title="${r.exact ? 'Comparación simbólica exacta' : 'Comparación numérica con tolerancia 10⁻⁹'}">${r.exact ? 'exacta' : 'numérica'}</span>`;
      // El mensaje del verificador ya empieza por «¡Correcto!» en los aciertos; se evita repetirlo.
      const msg = r.message.replace(/^¡Correcto!\s*/, '');
      const title = r.status === 'error' && ex.answer.kind === 'code' ? CODE_ERROR_TITLE : STATUS_TITLE[r.status];
      feedback.innerHTML = `<span class="ic" aria-hidden="true">${icon(ICON[r.status], 15)}</span><div class="msg"><b>${title}</b>${msg ? (/\n\s*\n/.test(msg) ? `<div class="msg-body">${rich(msg)}</div>` : ` <span>${rich(msg)}</span>`) : ''}</div>${badge}`;
      if (r.status === 'correct') { card.classList.remove('pulse'); void card.offsetWidth; card.classList.add('pulse'); }
      if (r !== lastResult) {
        revealIfHidden(feedback);
        announce(`${title}. ${speechFromHtml(msg ? rich(msg) : '')}`.replace(/\.\s*$/, '.'), r.status === 'wrong');
      }
    }
    lastResult = r;
    // pistas
    if (attempt.hintsShown > lastHints && attempt.hintsShown > 0) {
      const n = attempt.hintsShown;
      announce(`Pista ${n} de ${ex.hints.length}: ${speechFromHtml(rich(ex.hints[n - 1]))}`);
    }
    lastHints = attempt.hintsShown;
    clear(hints);
    ex.hints.slice(0, attempt.hintsShown).forEach((t, i) => hints.appendChild(
      h('div', { class: 'hint', html: `<span class="hint-n">${icon('bulb', 14)} Pista ${i + 1} de ${ex.hints.length}</span><div>${rich(t)}</div>` })));
    const left = ex.hints.length - attempt.hintsShown;
    btnHint.disabled = left <= 0;
    btnHint.innerHTML = iconLabel('bulb', 'Pista') + (attempt.hintsShown > 0 && left > 0 ? `<span class="hint-left" aria-label="quedan ${left}">${left}</span>` : '');
    btnHint.title = left > 0 ? `Pista (Alt+H) · quedan ${left}` : 'No hay más pistas';
    // estado de botones
    const done = attempt.solved || attempt.revealed;
    btnNext.classList.toggle('primary', done);
    btnCheck.classList.toggle('primary', !done);
    btnSol.disabled = attempt.revealed;
    // solución
    if (attempt.revealed && !solutionSlot.firstChild) {
      const sol = Solution(ex, store.get().prefs.lang, l => ctl.setLang(l));
      solutionCode = sol.setLang;
      solutionSlot.appendChild(sol);
      // El foco pasa a la solución para que el lector de pantalla y el teclado continúen desde ella.
      sol.focus({ preventScroll: true });
      sol.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
  };

  store.on(['exercise'], () => { lastHints = 0; renderExercise(); renderAttempt(); });
  store.on(['attempt'], renderAttempt);
  // Al cambiar los nombres de las notas se repinta el ejercicio conservando lo escrito y la solución abierta.
  let noteStyle = getNoteStyle();
  store.on(['prefs'], () => {
    const st = store.get().prefs.notes;
    if (st === noteStyle) return;
    noteStyle = st; setNoteStyle(st);
    const ex = store.get().exercise;
    if (!ex || areaOf(infoById(ex.type)!.topic) !== 'music') return;
    const snap = fields?.snapshot();
    renderExercise();
    if (snap) fields?.restore(snap);
    lastResult = null; lastHints = store.get().attempt.hintsShown;
    renderAttempt();
  });
  store.on(['prefs'], () => { renderHead(); renderKb(); codeView?.setLang(store.get().prefs.lang); fields?.setLang(store.get().prefs.lang); solutionCode?.(store.get().prefs.lang); });
  renderExercise(); renderAttempt(); renderKb();

  return { el, submit, clearAnswer: () => fields?.clear() };
}
