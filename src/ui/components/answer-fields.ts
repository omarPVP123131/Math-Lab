// Campos de respuesta según el tipo de AnswerSpec, con validación sintáctica en vivo.
import type { AnswerSpec } from '../../domain/types';
import { validateField } from '../../checking';
import { h } from '../dom';
import { rich, tex } from '../adapters/katex';
import { clearField, createMathField } from '../adapters/mathfield';

interface FieldDef { key: string; label: string; placeholder: string; example: string }

function defsFor(a: AnswerSpec): FieldDef[] {
  switch (a.kind) {
    case 'complex': return [{ key: 'main', label: 'Tu respuesta', placeholder: 'a+bi', example: '3-2i,\\quad \\frac{3}{5}+\\frac{4}{5}i,\\quad \\sqrt{3}+i' }];
    case 'complexList': return [{ key: 'main', label: 'Soluciones separadas por coma', placeholder: 'z_1,z_2', example: '2+3i,\\ 2-3i \\quad\\text{o}\\quad 2\\pm 3i' }];
    case 'polar': return [
      { key: 'r', label: 'Módulo $r$', placeholder: 'r', example: '2\\sqrt{2}' },
      { key: 't', label: 'Argumento $\\theta$', placeholder: '\\theta', example: '\\frac{3\\pi}{4}\\quad\\text{o}\\quad 135^{\\circ}' },
    ];
    case 'roots': return [
      { key: 'r', label: 'Módulo común $r$', placeholder: 'r', example: '2' },
      { key: 't', label: 'Argumentos $\\theta_k$ separados por coma', placeholder: '\\theta_0,\\theta_1', example: '\\frac{\\pi}{6},\\ \\frac{5\\pi}{6},\\ \\frac{3\\pi}{2}' },
    ];
    case 'setLiteral': return [{ key: 'main', label: 'Conjunto', placeholder: '\\{\\,\\}', example: '\\{1, 4, 7\\}\\quad\\text{o}\\quad\\varnothing' }];
    case 'setExpr': return [{ key: 'main', label: 'Expresión simplificada', placeholder: 'A\\cup B', example: 'A\\cap B^{c}' }];
    case 'integer': return [{ key: 'main', label: 'Número', placeholder: 'n', example: '42' }];
    case 'choice': return [];
  }
}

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

  defsFor(spec).forEach(d => {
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
          status.innerHTML = v.ok === false ? `⚠ ${rich(v.message)}` : v.ok ? '✓ Expresión válida' : '';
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
