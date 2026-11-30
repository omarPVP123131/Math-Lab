// Panel principal: encabezado del ejercicio, enunciado, respuesta, retroalimentación, pistas y solución.
import type { Store } from '../../app/store';
import type { Controller } from '../../app/controller';
import { byId } from '../../domain/registry';
import { DIFFICULTY_LABEL, TOPIC_LABEL, type Difficulty } from '../../domain/types';
import type { CheckResult } from '../../checking';
import { clear, h } from '../dom';
import { rich, tex } from '../adapters/katex';
import { AnswerFields } from './answer-fields';
import { Solution } from './solution';
import { toast } from './toast';
import { icon, iconLabel, type IconName } from '../icons';
import { shareUrl } from '../../services/router';

const ICON: Record<CheckResult['status'], IconName> = { correct: 'check', partial: 'half', wrong: 'x', error: 'alert' };
const STATUS_TITLE: Record<CheckResult['status'], string> = { correct: 'Correcto', partial: 'Casi', wrong: 'Incorrecto', error: 'Revise la escritura' };

/** Un dato es «solo fórmula» si es un único bloque $...$ (se compone más grande). */
const isMathOnly = (s: string) => /^\$[^$]+\$$/.test(s.trim());

export interface ExerciseView { el: HTMLElement; submit(): void; clearAnswer(): void }

export function ExercisePanel(store: Store, ctl: Controller): ExerciseView {
  // ---- encabezado ----
  const topicLbl = h('p', { class: 'ex-topic' });
  const title = h('h2', { class: 'ex-title', id: 'ex-title' });
  const desc = h('p', { class: 'ex-desc' });
  const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Dificultad' });
  ([1, 2, 3] as Difficulty[]).forEach(d => seg.appendChild(
    h('button', { type: 'button', role: 'radio', 'data-d': d, title: `${DIFFICULTY_LABEL[d]} (Alt+${d})`, onclick: () => ctl.selectDifficulty(d) }, DIFFICULTY_LABEL[d])));
  const share = h('button', { class: 'icon-btn', type: 'button', html: icon('share') });
  share.addEventListener('click', async () => {
    const ex = store.get().exercise; if (!ex) return;
    const url = shareUrl({ type: ex.type, difficulty: ex.difficulty, seed: ex.seed });
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: `${byId(ex.type)?.title} · Math Lab`, url });
      else { await navigator.clipboard.writeText(url); toast('Enlace al ejercicio copiado'); }
    } catch (e) { if ((e as Error)?.name !== 'AbortError') toast('Copie el enlace de la barra de direcciones'); }
  });
  const head = h('div', { class: 'ex-head' },
    h('div', { class: 'ex-heading' }, topicLbl, title, desc),
    h('div', { class: 'ex-tools' }, seg, share));

  // ---- tarjeta ----
  const given = h('ul', { class: 'given', 'aria-label': 'Datos' });
  const prompt = h('div', { class: 'prompt' });
  const display = h('div', { class: 'display' });
  const statement = h('div', { class: 'statement' }, given, prompt, display);
  const answerBox = h('div', { class: 'answer' });
  const feedback = h('div', { class: 'feedback', role: 'status', 'aria-live': 'polite', hidden: true });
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
    const g = byId(ex.type)!;
    topicLbl.innerHTML = prefs.mix !== 'off' ? `${icon('shuffle', 13)}<span>Práctica mixta · ${TOPIC_LABEL[g.topic]}</span>` : `<span>${TOPIC_LABEL[g.topic]}</span>`;
    title.textContent = g.title;
    desc.textContent = g.description;
    share.title = `Compartir este ejercicio (semilla ${ex.seed})`;
    share.setAttribute('aria-label', `Compartir este ejercicio, semilla ${ex.seed}`);
  };
  const renderKb = () => {
    const on = store.get().prefs.keyboard;
    kbBtn.classList.toggle('on', on);
    kbBtn.setAttribute('aria-pressed', String(on));
  };
  const renderExercise = () => {
    const ex = store.get().exercise; if (!ex) return;
    const g = byId(ex.type)!;
    seg.querySelectorAll<HTMLButtonElement>('button').forEach(b => {
      const on = Number(b.dataset.d) === ex.difficulty;
      b.classList.toggle('active', on); b.setAttribute('aria-checked', String(on));
    });
    renderHead();
    clear(given);
    (ex.given ?? []).forEach(item => given.appendChild(h('li', { class: isMathOnly(item) ? 'm' : '', html: rich(item) })));
    given.hidden = !ex.given?.length;
    prompt.innerHTML = rich(ex.prompt);
    display.hidden = !ex.display;
    display.innerHTML = ex.display ? tex(ex.display, true) : '';
    clear(answerBox);
    fields = AnswerFields(ex.answer, submit, kbBtn);
    answerBox.appendChild(fields.el);
    clear(solutionSlot);
    document.title = `${g.title} · Math Lab`;
    setTimeout(() => { if (!matchMedia('(pointer: coarse)').matches) fields?.focus(); }, 60);
  };

  let lastResult: unknown = null;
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
      feedback.innerHTML = `<span class="ic" aria-hidden="true">${icon(ICON[r.status], 15)}</span><div class="msg"><b>${STATUS_TITLE[r.status]}</b>${msg ? ` <span>${rich(msg)}</span>` : ''}</div>${badge}`;
      if (r.status === 'correct') { card.classList.remove('pulse'); void card.offsetWidth; card.classList.add('pulse'); }
      if (r !== lastResult) revealIfHidden(feedback);
    }
    lastResult = r;
    // pistas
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
      const sol = Solution(ex);
      solutionSlot.appendChild(sol);
      sol.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  store.on(['exercise'], () => { renderExercise(); renderAttempt(); });
  store.on(['attempt'], renderAttempt);
  store.on(['prefs'], () => { renderHead(); renderKb(); });
  renderExercise(); renderAttempt(); renderKb();

  return { el, submit, clearAnswer: () => fields?.clear() };
}
