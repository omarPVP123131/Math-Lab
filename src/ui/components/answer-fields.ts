// Campos de respuesta según el tipo de AnswerSpec, con validación sintáctica en vivo.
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
  /** marca la opción elegida (sólo para respuestas de opción múltiple) */
  setChoiceLocked(locked: boolean): void;
}

export function AnswerFields(spec: AnswerSpec, onSubmit: () => void): AnswerFields {
  const el = h('div', { class: 'fields' });
  const fields: MathfieldElement[] = [];
  let choice: string | null = null;

  if (spec.kind === 'choice') {
    const group = h('div', { class: 'choices', role: 'group', 'aria-label': 'Elige una opción' });
    for (const o of spec.options) {
      const b = h('button', { class: 'choice', type: 'button', 'aria-pressed': 'false', 'data-choice': o.id }, o.label);
      b.addEventListener('click', () => {
        choice = o.id;
        group.querySelectorAll('.choice').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        onSubmit();
      });
      group.appendChild(b);
    }
    el.appendChild(group);
  }

  answerFields(spec).forEach(d => {
    const id = `fld-${d.key}`;
    const status = h('div', { class: 'field-status', id: `${id}-status`, 'aria-live': 'polite' });
    let timer = 0;
    const mf = createMathField({
      key: d.key, placeholder: d.placeholder, ariaLabel: d.label.replace(/\$/g, ''),
      onEnter: onSubmit,
      onInput: latex => {
        clearTimeout(timer);
        timer = window.setTimeout(() => {
          const v = validateField(spec, d.key, latex);
          status.className = 'field-status' + (v.ok === false ? ' bad' : v.ok ? ' ok' : '');
          status.innerHTML = v.ok === false ? `${icon('alert', 13)} ${rich(v.message)}` : v.ok ? `${icon('check', 13)} Expresión válida` : '';
        }, 350);
      },
    });
    mf.id = id;
    mf.setAttribute('aria-describedby', `${id}-status ${id}-ex`);
    fields.push(mf);
    el.appendChild(h('div', { class: 'field' },
      h('div', { class: 'field-head' },
        h('label', { for: id, html: rich(d.label) }),
        h('span', { class: 'field-ex', id: `${id}-ex`, html: `Ej.: ${tex(d.example)}` })),
      mf,
      status));
  });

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
