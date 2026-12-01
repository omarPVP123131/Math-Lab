// Campos de respuesta según el tipo de AnswerSpec: etiqueta, editor, validación en vivo
// e indicación de formato con ejemplos legibles.
import { richToSpeech } from '../a11y';
import type { AnswerSpec } from '../../domain/types';
import { answerFields } from '../../domain/answer-fields';
import { validateField } from '../../checking';
import { h } from '../dom';
import { icon } from '../icons';
import { rich, tex } from '../adapters/katex';
import { clearField, createMathField } from '../adapters/mathfield';

export interface AnswerFields {
  el: HTMLElement;
  read(): Record<string, string>;
  clear(): void;
  focus(): void;
  /** bloquea las opciones (solo para respuestas de opción múltiple) */
  setChoiceLocked(locked: boolean): void;
}

/**
 * @param extra control opcional que se coloca junto a la etiqueta del primer campo
 *              (p. ej. el botón del teclado matemático).
 */
export function AnswerFields(spec: AnswerSpec, onSubmit: () => void, extra?: HTMLElement): AnswerFields {
  const el = h('div', { class: 'fields' });
  const fields: MathfieldElement[] = [];
  let choice: string | null = null;

  if (spec.kind === 'choice') {
    const group = h('div', { class: 'choices', role: 'group', 'aria-label': 'Elija una opción' });
    for (const o of spec.options) {
      const math = o.label.includes('$');
      const b = h('button', { class: `choice${math ? ' math' : ''}`, type: 'button', 'aria-pressed': 'false', 'data-choice': o.id, html: math && spec.options.length > 2 ? `<span class="choice-id">${o.id})</span><span class="choice-body">${rich(o.label)}</span>` : rich(o.label) });
      b.addEventListener('click', () => {
        choice = o.id;
        group.querySelectorAll('.choice').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        onSubmit();
      });
      group.appendChild(b);
    }
    el.appendChild(group);
  }

  answerFields(spec).forEach((d, i) => {
    const id = `fld-${d.key}`;
    const status = h('div', { class: 'field-status', id: `${id}-status`, 'aria-live': 'polite' });
    let timer = 0;
    const mf = createMathField({
      key: d.key, placeholder: d.placeholder, ariaLabel: richToSpeech(d.label),
      onEnter: onSubmit,
      onInput: latex => {
        clearTimeout(timer);
        if (!latex.trim()) { status.className = 'field-status'; status.innerHTML = ''; status.dataset.k = ''; return; }
        timer = window.setTimeout(() => {
          const v = validateField(spec, d.key, latex);
          const cls = 'field-status' + (v.ok === false ? ' bad' : v.ok ? ' ok' : '');
          const html = v.ok === false ? `${icon('alert', 14)}<span>${rich(v.message)}</span>` : v.ok ? `${icon('check', 14)}<span>Escritura correcta</span>` : '';
          // Solo se modifica si cambia: cada cambio de una región viva se vuelve a anunciar.
          const key = `${cls}|${v.ok === false ? v.message : ''}`;
          if (status.dataset.k !== key) { status.dataset.k = key; status.className = cls; status.innerHTML = html; }
        }, 350);
      },
    });
    mf.id = id;
    mf.setAttribute('aria-describedby', `${id}-status ${id}-help`);
    fields.push(mf);
    const examples = d.examples.map(x => `<span class="ex-chip">${tex(x)}</span>`).join('');
    el.appendChild(h('div', { class: 'field' },
      h('div', { class: 'field-head' },
        h('label', { for: id, html: rich(d.label) }),
        i === 0 && extra ? extra : null),
      mf,
      status,
      h('div', { class: 'field-help', id: `${id}-help` },
        h('span', { class: 'fh-text', html: rich(d.help) }),
        h('span', { class: 'fh-ex', html: `<span class="fh-lbl">Ejemplo${d.examples.length > 1 ? 's' : ''}:</span>${examples}` }))));
  });
  // Sin campos de texto (opción múltiple): el control extra no aplica.

  return {
    el,
    read() {
      const out: Record<string, string> = {};
      fields.forEach(mf => (out[mf.dataset.key!] = mf.value));
      if (choice) out.choice = choice;
      return out;
    },
    clear() { fields.forEach(clearField); choice = null; el.querySelectorAll('.choice').forEach(x => { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); }); },
    focus() { (fields[0] ?? el.querySelector('.choice') as HTMLElement | null)?.focus(); },
    setChoiceLocked(locked) { el.querySelectorAll<HTMLButtonElement>('.choice').forEach(b => (b.disabled = locked)); },
  };
}
