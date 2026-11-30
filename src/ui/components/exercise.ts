// Panel principal: selector de dificultad, enunciado, respuesta, retroalimentación, pistas y solución.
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

export interface ExerciseView { el: HTMLElement; submit(): void; clearAnswer(): void }

export function ExercisePanel(store: Store, ctl: Controller): ExerciseView {
  // ---- barra de herramientas ----
  const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Dificultad' });
  ([1, 2, 3] as Difficulty[]).forEach(d => seg.appendChild(
    h('button', { type: 'button', role: 'radio', 'data-d': d, title: `${DIFFICULTY_LABEL[d]} (Alt+${d})`, onclick: () => ctl.selectDifficulty(d) }, DIFFICULTY_LABEL[d])));
  const seedLbl = h('span', { class: 'seed-lbl' });
  const share = h('button', { class: 'btn ghost sm', type: 'button', title: 'Copiar enlace a este ejercicio', html: iconLabel('link', 'Compartir') });
  share.addEventListener('click', async () => {
    const ex = store.get().exercise; if (!ex) return;
    try { await navigator.clipboard.writeText(shareUrl({ type: ex.type, difficulty: ex.difficulty, seed: ex.seed })); toast('Enlace copiado'); }
    catch { toast('Copie el enlace de la barra de direcciones'); }
  });
  const toolbar = h('div', { class: 'toolbar' }, seg, h('div', { class: 'seed' }, seedLbl, share));

  // ---- tarjeta ----
  const kicker = h('div', { class: 'kicker' });
  const prompt = h('div', { class: 'prompt' });
  const display = h('div', { class: 'display' });
  const answerBox = h('div', { class: 'answer' });
  const feedback = h('div', { class: 'feedback', role: 'status', 'aria-live': 'polite', hidden: true });
  const btnCheck = h('button', { class: 'btn primary', type: 'button', title: 'Verificar (Enter)' }, 'Verificar');
  const btnClear = h('button', { class: 'btn ghost', type: 'button', title: 'Borrar respuesta' }, 'Limpiar');
  const btnHint = h('button', { class: 'btn', type: 'button', title: 'Pista (Alt+H)', html: iconLabel('bulb', 'Pista') });
  const btnSol = h('button', { class: 'btn', type: 'button', title: 'Ver solución (Alt+S)', html: iconLabel('eye', 'Ver solución') });
  const btnNext = h('button', { class: 'btn next', type: 'button', title: 'Nuevo ejercicio (Alt+N)', html: '<span>Nuevo ejercicio</span>' + icon('arrowRight', 16) });
  const hints = h('div', { class: 'hints' });
  const card = h('section', { class: 'card exercise', 'aria-labelledby': 'ex-kicker' },
    kicker, prompt, display, answerBox, feedback,
    h('div', { class: 'actions' }, btnCheck, btnClear, btnHint, btnSol, btnNext),
    hints);
  kicker.id = 'ex-kicker';
  const solutionSlot = h('div', { class: 'solution-slot' });
  const el = h('div', { class: 'exercise-panel' }, toolbar, card, solutionSlot);

  let fields: AnswerFields | null = null;
  const submit = () => { if (fields) ctl.submit(fields.read()); };
  btnCheck.addEventListener('click', submit);
  btnClear.addEventListener('click', () => { fields?.clear(); fields?.focus(); feedback.hidden = true; });
  btnHint.addEventListener('click', () => ctl.hint());
  btnSol.addEventListener('click', () => ctl.reveal());
  btnNext.addEventListener('click', () => ctl.next());

  // ---- render ----
  const renderKicker = () => {
    const { exercise: ex, prefs } = store.get(); if (!ex) return;
    const g = byId(ex.type)!;
    kicker.textContent = `${prefs.mix !== 'off' ? 'Práctica mixta · ' : ''}${TOPIC_LABEL[g.topic]} · ${g.title}`;
  };
  const renderExercise = () => {
    const ex = store.get().exercise; if (!ex) return;
    const g = byId(ex.type)!;
    seg.querySelectorAll<HTMLButtonElement>('button').forEach(b => {
      const on = Number(b.dataset.d) === ex.difficulty;
      b.classList.toggle('active', on); b.setAttribute('aria-checked', String(on));
    });
    seedLbl.textContent = `Semilla ${ex.seed}`;
    renderKicker();
    prompt.innerHTML = rich(ex.prompt);
    display.hidden = !ex.display;
    display.innerHTML = ex.display ? tex(ex.display, true) : '';
    clear(answerBox);
    fields = AnswerFields(ex.answer, submit);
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
      feedback.innerHTML = `<span class="ic" aria-hidden="true">${icon(ICON[r.status], 14)}</span><span class="msg">${rich(r.message)}</span>${badge}`;
      if (r.status === 'correct') { card.classList.remove('pulse'); void card.offsetWidth; card.classList.add('pulse'); }
      if (r !== lastResult) revealIfHidden(feedback);
    }
    lastResult = r;
    // pistas
    clear(hints);
    ex.hints.slice(0, attempt.hintsShown).forEach((t, i) => hints.appendChild(h('div', { class: 'hint', html: `<b>Pista ${i + 1}/${ex.hints.length}:</b> ${rich(t)}` })));
    const left = ex.hints.length - attempt.hintsShown;
    btnHint.disabled = left <= 0;
    btnHint.innerHTML = iconLabel('bulb', left > 0 && attempt.hintsShown > 0 ? `Otra pista (${left})` : 'Pista');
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
  store.on(['prefs'], renderKicker);
  renderExercise(); renderAttempt();

  return { el, submit, clearAnswer: () => fields?.clear() };
}
