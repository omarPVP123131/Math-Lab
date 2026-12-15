// Campos de respuesta según el tipo de AnswerSpec: etiqueta, editor, validación en vivo
// e indicación de formato con ejemplos legibles.
//
// El editor (MathLive) se descarga después de mostrar el primer ejercicio. Mientras tanto cada
// campo es un marcador «Cargando el editor…» que se sustituye en cuanto está listo. Si la
// descarga falla, el campo pasa a ser de texto plano: el verificador ya acepta respuestas como
// «sqrt(3)», «pi/6» o «{1, 2}» (checking/normalize.ts), de modo que el ejercicio sigue resolviéndose.
import { focusableWhenScrollable, richToSpeech } from '../a11y';
import type { AnswerSpec, CodeLang } from '../../domain/types';
import { answerFields, type FieldDef } from '../../domain/answer-fields';
import { normalizeInput, validateField } from '../../checking';
import { h } from '../dom';
import { icon } from '../icons';
import { rich, tex } from '../adapters/katex';
import { clearField, createMathField, editorState, whenEditor } from '../adapters/mathfield';
import { VennInput } from './venn-input';
import { CodeEditor } from './code-editor';
import { NotesInput } from './notes-input';
import { graphField } from './graph-field';
import { nextTask } from '../../services/schedule';

export interface AnswerFields {
  el: HTMLElement;
  read(): Record<string, string>;
  clear(): void;
  focus(): void;
  /** bloquea las opciones (solo para respuestas de opción múltiple) */
  setChoiceLocked(locked: boolean): void;
  /** cambia el lenguaje del editor de código (si lo hay) */
  setLang(l: CodeLang): void;
  /** lo escrito tal cual (también los borradores de cada lenguaje), para restaurarlo después */
  snapshot(): Record<string, string>;
  restore(v: Record<string, string>): void;
}

/**
 * `idPrefix`: prefijo de los identificadores de los campos («fld» en la práctica; otro en el
 * simulacro, cuya página convive con el panel de práctica oculto). `onChange`: se llama al escribir
 * o elegir algo.
 */
export interface FieldOptions { idPrefix?: string; onChange?: () => void }

/** Lenguaje inicial del editor de código y aviso al elegir otro (se guarda en las preferencias). */
export interface CodeOptions { lang: CodeLang; onLang: (l: CodeLang) => void }

/**
 * @param extra control opcional que se coloca junto a la etiqueta del primer campo
 *              (p. ej. el botón del teclado matemático).
 */
/** Aviso bajo un campo de texto plano (sin editor matemático). */
function plainNote(fieldId: string) {
  return h('p', { class: 'plain-note', id: `${fieldId}-plain` }, 'El editor matemático no está disponible. Escriba en texto: por ejemplo sqrt(3), pi/6, 2+3i, {1, 2}, A union B o [1, inf).');
}

export function AnswerFields(spec: AnswerSpec, onSubmit: () => void, extra?: HTMLElement, code?: CodeOptions, opts: FieldOptions = {}): AnswerFields {
  const P = opts.idPrefix ?? 'fld';
  const el = h('div', { class: 'fields' });
  if (opts.onChange) { const f = opts.onChange; el.addEventListener('input', f); el.addEventListener('change', f); }
  /** Un campo: editor matemático, texto plano (si el editor no carga) o marcador mientras carga. */
  interface Field { key: string; el: HTMLElement; value(): string; clear(): void; raw(): string; write(v: string): void }
  const fields: Field[] = [];
  let choice: string | null = null;
  let wantFocus = false;
  let focusRegions: (() => void) | null = null;

  // Opciones con código: su texto sigue al lenguaje del listado (langLabel; si no, el de C, C++ y Java).
  const choiceLabels: (() => void)[] = [];
  let choiceLang: CodeLang = code?.lang ?? 'c';
  if (spec.kind === 'choice') {
    const group = h('div', { class: 'choices', role: 'group', 'aria-label': 'Elija una opción' });
    for (const o of spec.options) {
      const math = o.label.includes('$');
      const b = h('button', { class: `choice${math ? ' math' : ''}`, type: 'button', 'aria-pressed': 'false', 'data-choice': o.id });
      const paint = () => { const label = o.langLabel?.[choiceLang] ?? o.label; b.innerHTML = math && spec.options.length > 2 ? `<span class="choice-id">${o.id})</span><span class="choice-body">${rich(label)}</span>` : `<span class="choice-body">${rich(label)}</span>`; };
      paint();
      if (o.langLabel) choiceLabels.push(paint);
      b.addEventListener('click', () => {
        choice = o.id;
        group.querySelectorAll('.choice').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        opts.onChange?.();
        onSubmit();
      });
      group.appendChild(b);
    }
    el.appendChild(group);
  }

  // Función que escribe el alumno: editor con pestañas de lenguaje; se envían el código y el lenguaje.
  let editor: ReturnType<typeof CodeEditor> | null = null;
  if (spec.kind === 'code') {
    const d = answerFields(spec)[0];
    const id = `${P}-main`;
    editor = CodeEditor({ id, starter: spec.starter, lang: code?.lang ?? 'c', label: richToSpeech(d.label), describedBy: `${id}-help`, onSubmit, onLang: l => code?.onLang(l) });
    const ed = editor;
    // Los borradores de cada lenguaje se guardan y restauran aparte (snapshot y restore).
    fields.push({ key: 'main', el: ed.textarea, value: () => normalizeInput(spec, 'main', ed.value()), clear: ed.clear, raw: () => '', write: () => {} });
    fields.push({ key: 'lang', el: ed.textarea, value: () => ed.lang(), clear: () => {}, raw: () => '', write: () => {} });
    el.appendChild(h('div', { class: 'field' },
      h('div', { class: 'field-head' }, h('label', { for: id, html: rich(d.label) })),
      ed.el,
      h('div', { class: 'field-help', id: `${id}-help` },
        h('span', { class: 'fh-text', html: `${rich(d.help)} <kbd>Tab</kbd> sangra; <kbd>Ctrl</kbd> + <kbd>Enter</kbd> verifica; para salir del editor con el teclado, <kbd>Esc</kbd> y luego <kbd>Tab</kbd>.` }))));
  }

  if (spec.kind === 'regions') {
    const venn = VennInput(spec.vars, opts.onChange, `${P}-vi`);
    el.appendChild(venn.el);
    fields.push({ key: 'main', el: venn.el, value: venn.read, clear: venn.clear, raw: venn.read, write: venn.write });
    focusRegions = venn.focus;
  }

  /** Añade a `parent` el campo `d` de la respuesta `s`; su valor se lee con la clave `key`. */
  const addField = (s: AnswerSpec, d: FieldDef, parent: HTMLElement, key = d.key) => {
    const i = fields.length;
    const id = `${P}-${key}`;
    const status = h('div', { class: 'field-status', id: `${id}-status`, 'aria-live': 'polite' });
    let timer = 0;
    // El editor matemático no propaga su evento «input» hasta el contenedor: se avisa desde aquí.
    const onInput = (latex: string) => {
      opts.onChange?.();
      clearTimeout(timer);
      if (!latex.trim()) { status.className = 'field-status'; status.innerHTML = ''; status.dataset.k = ''; return; }
      timer = window.setTimeout(() => {
        const v = validateField(s, d.key, latex);
        const cls = 'field-status' + (v.ok === false ? ' bad' : v.ok ? ' ok' : '');
        const html = v.ok === false ? `${icon('alert', 14)}<span>${rich(v.message)}</span>` : v.ok ? `${icon('check', 14)}<span>Escritura correcta</span>` : '';
        // Solo se modifica si cambia: cada cambio de una región viva se vuelve a anunciar.
        const key = `${cls}|${v.ok === false ? v.message : ''}`;
        if (status.dataset.k !== key) { status.dataset.k = key; status.className = cls; status.innerHTML = html; }
      }, 350);
    };
    const describedBy = `${id}-status ${id}-help`;
    const label = richToSpeech(d.label);

    const mathField = (): Field => {
      const mf = createMathField({ key, placeholder: d.placeholder, ariaLabel: label, onEnter: onSubmit, onInput });
      mf.id = id;
      mf.setAttribute('aria-describedby', describedBy);
      return { key, el: mf, value: () => mf.value, clear: () => clearField(mf), raw: () => mf.value, write: v => { mf.value = v; onInput(v); } };
    };
    const plainField = (): Field => {
      const input = h('input', { class: 'plain-field', id, type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-describedby': `${describedBy} ${id}-plain` }) as HTMLInputElement;
      const value = () => normalizeInput(s, d.key, input.value);
      input.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); onSubmit(); } });
      input.addEventListener('input', () => onInput(input.value.trim() ? value() : ''));
      return { key, el: input, value, clear: () => { input.value = ''; onInput(''); }, raw: () => input.value, write: v => { input.value = v; onInput(v.trim() ? value() : ''); } };
    };

    // Respuesta corta de texto (orden de líneas, número en otra base): un campo de texto simple, sin editor matemático.
    const tokenField = (): Field => {
      const input = h('input', { class: 'plain-field token-field', id, type: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', inputmode: 'text', 'aria-describedby': describedBy }) as HTMLInputElement;
      const value = () => normalizeInput(s, d.key, input.value);
      input.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); onSubmit(); } });
      input.addEventListener('input', () => onInput(input.value.trim() ? value() : ''));
      return { key, el: input, value, clear: () => { input.value = ''; onInput(''); }, raw: () => input.value, write: v => { input.value = v; onInput(v.trim() ? value() : ''); } };
    };

    // Salida de un programa: texto de varias líneas en letra monoespaciada, sin editor matemático.
    // Enter agrega una línea; Ctrl+Enter (o ⌘+Enter) verifica.
    const outputField = (): Field => {
      const ta = h('textarea', { class: 'output-field', id, rows: 4, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-describedby': describedBy, 'aria-label': label }) as HTMLTextAreaElement;
      const grow = () => { ta.rows = Math.min(14, Math.max(4, ta.value.split('\n').length + 1)); };
      ta.addEventListener('keydown', ev => { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); onSubmit(); } });
      ta.addEventListener('input', grow);
      return { key, el: ta, value: () => normalizeInput(s, d.key, ta.value), clear: () => { ta.value = ''; grow(); }, raw: () => ta.value, write: v => { ta.value = v; grow(); } };
    };

    let field: Field;
    const state = editorState();
    let extraEl: HTMLElement | null = null;
    if (s.kind === 'graph') {
      const gf = graphField(s, { id, describedBy, label, onSubmit, onInput: v => onInput(v) });
      field = { key, el: gf.input, value: () => normalizeInput(s, d.key, gf.input.value), clear: gf.clear, raw: () => gf.input.value, write: gf.write };
      extraEl = gf.el;
    }
    else if (s.kind === 'notes') {
      const ni = NotesInput(s, { id, describedBy, label, onSubmit, onInput: v => onInput(v) });
      field = { key, el: ni.input, value: () => normalizeInput(s, d.key, ni.input.value), clear: ni.clear, raw: () => ni.input.value, write: ni.write };
      extraEl = ni.el;
    }
    else if (s.kind === 'output') field = outputField();
    else if (s.kind === 'token') field = tokenField();
    else if (state === 'ready') field = mathField();
    else if (state === 'failed') field = plainField();
    else {
      const slot = h('div', { class: 'field-loading', id, role: 'status' }, 'Cargando el editor…');
      // Lo que se restaure mientras carga el editor se escribe en el campo en cuanto exista.
      let pending = '';
      field = { key, el: slot, value: () => '', clear: () => { pending = ''; }, raw: () => pending, write: v => { pending = v; } };
      void whenEditor().then(async ok => {
        if (!slot.isConnected) return; // se pasó a otro ejercicio mientras cargaba
        const next = ok ? mathField() : plainField();
        // Crear el campo, montarlo (MathLive compone su contenido al conectarse) y enfocarlo, en tareas distintas.
        await nextTask();
        if (!slot.isConnected) return;
        const refocus = wantFocus && i === 0 && (document.activeElement === document.body || document.activeElement === null);
        slot.replaceWith(next.el);
        fields[i] = next;
        if (pending) next.write(pending);
        if (!ok) next.el.after(plainNote(id));
        // El foco hace que MathLive prepare la edición: también en su propia tarea.
        if (refocus) setTimeout(() => { if (next.el.isConnected && (document.activeElement === document.body || document.activeElement === null)) next.el.focus(); }, 0);
      });
    }
    fields.push(field);
    const examples = d.examples.map(x => `<span class="ex-chip">${tex(x)}</span>`).join('');
    parent.appendChild(h('div', { class: 'field' },
      h('div', { class: 'field-head' },
        h('label', { for: id, html: rich(d.label) }),
        i === 0 && extra ? extra : null),
      extraEl ?? field.el,
      state === 'failed' && s.kind !== 'output' && s.kind !== 'token' && s.kind !== 'notes' && s.kind !== 'graph' ? plainNote(id) : null,
      status,
      h('div', { class: 'field-help', id: `${id}-help` },
        h('span', { class: 'fh-text', html: rich(d.help) + (s.kind === 'output' ? ' Enter agrega una línea; <kbd>Ctrl</kbd> + <kbd>Enter</kbd> verifica.' : '') }),
        d.examples.length ? h('span', { class: 'fh-ex', html: `<span class="fh-lbl">Ejemplo${d.examples.length > 1 ? 's' : ''}:</span>${examples}` }) : null)));
  };
  if (spec.kind !== 'regions' && spec.kind !== 'proof' && spec.kind !== 'code') answerFields(spec).forEach(d => addField(spec, d, el));

  // Demostración por partes: un grupo numerado por parte, con su enunciado y su campo u opciones.
  // Elegir una opción no envía la respuesta (hay que completar todas las partes).
  const proofChoices = new Map<string, string>();
  if (spec.kind === 'proof') spec.parts.forEach((part, n) => {
    const qid = `${P === 'fld' ? '' : `${P}-`}pp-${part.key}-q`;
    // Si el enunciado de la parte solo repite la etiqueta de su campo («El valor de $k$.» y «$k$»,
    // o la misma fórmula), basta con la etiqueta. Si añade algo («de grado menor que el divisor»),
    // se muestra. Las partes de opciones lo usan siempre como pregunta.
    const showPrompt = part.spec.kind === 'choice' || !answerFields(part.spec).some(d => samePhrase(d.label, part.prompt));
    const sec = h('fieldset', { class: 'proof-part' },
      h('legend', {}, h('span', { class: 'pp-n', 'aria-hidden': 'true' }, String(n + 1)), h('span', { class: 'pp-t', html: rich(part.title) })),
      showPrompt ? focusableWhenScrollable(h('p', { class: 'pp-q', id: qid, html: rich(part.prompt) }), 'Enunciado de la parte (desplazable con las flechas)') : null);
    if (part.spec.kind === 'choice') {
      const group = h('div', { class: 'choices', role: 'group', 'aria-labelledby': qid });
      for (const o of part.spec.options) {
        // Las opciones son frases (con fórmulas en línea): estilo de botón de radio, en una columna.
        // Con fórmulas, el nombre accesible es su lectura hablada: axe no cuenta el MathML de KaTeX como texto
        // del botón cuando la opción es solo una fórmula («$u = x^{4},\quad dv = e^{2x}\,dx$»).
        const b = h('button', { class: 'choice', type: 'button', 'aria-pressed': 'false', 'data-choice': o.id, 'data-part': part.key, ...(o.label.includes('$') ? { 'aria-label': richToSpeech(o.label) } : {}) },
          h('span', { class: 'choice-body', html: rich(o.label) }));
        b.addEventListener('click', () => {
          proofChoices.set(part.key, o.id);
          group.querySelectorAll('.choice').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', String(x === b)); });
          opts.onChange?.();
        });
        group.appendChild(b);
      }
      sec.appendChild(group);
    } else answerFields(part.spec).forEach(d => addField(part.spec, d, sec, part.key));
    el.appendChild(sec);
  });
  // Sin campos de texto (opción múltiple): el control extra no aplica.

  return {
    el,
    read() {
      const out: Record<string, string> = {};
      fields.forEach(f => (out[f.key] = f.value()));
      if (choice) out.choice = choice;
      for (const [k, v] of proofChoices) out[k] = v;
      return out;
    },
    clear() { fields.forEach(f => f.clear()); choice = null; proofChoices.clear(); el.querySelectorAll('.choice').forEach(x => { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); }); },
    focus() {
      if (focusRegions) { focusRegions(); return; }
      const first = fields[0];
      if (first && first.el.classList.contains('field-loading')) { wantFocus = true; return; }
      (first?.el ?? el.querySelector('.choice') as HTMLElement | null)?.focus();
    },
    setChoiceLocked(locked) { el.querySelectorAll<HTMLButtonElement>('.choice').forEach(b => (b.disabled = locked)); },
    setLang(l) { editor?.setLang(l); if (l !== choiceLang) { choiceLang = l; choiceLabels.forEach(f => f()); } },
    snapshot() {
      const out: Record<string, string> = {};
      fields.forEach(f => { const v = f.raw(); if (v) out[f.key] = v; });
      if (choice) out.choice = choice;
      for (const [k, v] of proofChoices) out[k] = v;
      if (editor) { for (const [l, v] of Object.entries(editor.drafts())) out[`code:${l}`] = v; out.lang = editor.lang(); }
      return out;
    },
    restore(v) {
      fields.forEach(f => { if (typeof v[f.key] === 'string') f.write(v[f.key]); });
      const mark = (sel: string, id: string) => el.querySelectorAll<HTMLElement>(sel).forEach(x => { const on = x.dataset.choice === id; x.classList.toggle('sel', on); x.setAttribute('aria-pressed', String(on)); });
      if (spec.kind === 'choice' && v.choice) { choice = v.choice; mark('.choice:not([data-part])', v.choice); }
      if (spec.kind === 'proof') for (const part of spec.parts) if (part.spec.kind === 'choice' && v[part.key]) { proofChoices.set(part.key, v[part.key]); mark(`.choice[data-part="${part.key}"]`, v[part.key]); }
      if (editor) { const d: Record<string, string> = {}; for (const [k, x] of Object.entries(v)) if (k.startsWith('code:')) d[k.slice(5)] = x; editor.restore(d, v.lang); }
    },
  };
}

/** Compara dos frases cortas ignorando artículos iniciales, «valor de», los $ y el punto final. */
function samePhrase(a: string, b: string): boolean {
  const norm = (t: string) => t.replace(/\$/g, '').trim().replace(/\.$/, '').replace(/^(el|la|los|las)\s+/i, '').replace(/^valor\s+de\s+/i, '').replace(/\s+/g, ' ').trim().toLowerCase();
  return norm(a) === norm(b);
}
