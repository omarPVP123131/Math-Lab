// Editor del código que escribe el alumno (Escritura de programas): pestañas de lenguaje (C, C++, Java, Python y Rust, la
// misma preferencia que los listados) y un área de texto monoespaciada con números de línea. Cada lenguaje
// guarda su propio borrador; al cambiar de pestaña se conserva lo escrito en la otra. Tab sangra (Mayús+Tab
// quita la sangría), Enter conserva la sangría de la línea (y la aumenta después de «{», y en Python después
// de «:»), y Ctrl+Enter
// verifica. Para salir del editor con el teclado: Esc y después Tab.
import type { CodeLang, CodeListing } from '../../domain/types';
import { h } from '../dom';
import { CODE_LANGS, LANG_LABEL } from './code-view';
const IND = '    ';

export interface CodeEditor {
  el: HTMLElement;
  textarea: HTMLTextAreaElement;
  value(): string;
  lang(): CodeLang;
  setLang(l: CodeLang): void;
  clear(): void;
  /** Borradores de cada lenguaje, para guardarlos y restaurarlos (simulacro). */
  drafts(): Record<string, string>;
  restore(d: Record<string, string>, lang?: string): void;
}

export function CodeEditor(o: { id: string; starter: CodeListing; lang: CodeLang; label: string; describedBy: string; onSubmit: () => void; onLang: (l: CodeLang) => void }): CodeEditor {
  const start = (l: CodeLang) => o.starter[l] ?? '';
  // Solo los lenguajes con código inicial (Python o Rust faltan si el ejercicio no se ofrece en ellos).
  const LANGS = CODE_LANGS.filter(l => o.starter[l] !== undefined);
  const drafts = Object.fromEntries(LANGS.map(l => [l, start(l)])) as Record<CodeLang, string>;
  // Sin el lenguaje pedido, el primero que haya (una clase no tiene C).
  const fallback = (l: CodeLang): CodeLang => (LANGS.includes(l) ? l : LANGS.includes('c') ? 'c' : LANGS[0]);
  let current: CodeLang = fallback(o.lang);
  const tabs = h('div', { class: 'code-tabs', role: 'tablist', 'aria-label': 'Lenguaje de tu código' });
  const gutter = h('div', { class: 'ce-gutter', 'aria-hidden': 'true' });
  const ta = h('textarea', {
    class: 'code-input', id: o.id, rows: 10, wrap: 'off', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
    'aria-label': o.label, 'aria-describedby': o.describedBy, 'aria-multiline': 'true',
  }) as HTMLTextAreaElement;
  const reset = h('button', { type: 'button', class: 'btn ghost sm ce-reset', title: 'Volver al código inicial de este lenguaje' }, 'Código inicial');
  const btns = LANGS.map(l => h('button', { type: 'button', role: 'tab', id: `${o.id}-${l}`, 'aria-controls': o.id, 'data-lang': l, onclick: () => { set(l); o.onLang(l); } }, LANG_LABEL[l]));
  btns.forEach(b => tabs.appendChild(b));
  tabs.appendChild(reset);
  tabs.addEventListener('keydown', ev => {
    const i = btns.indexOf(document.activeElement as HTMLButtonElement); if (i < 0) return;
    const n = btns.length;
    const j = ev.key === 'ArrowRight' ? (i + 1) % n : ev.key === 'ArrowLeft' ? (i + n - 1) % n : ev.key === 'Home' ? 0 : ev.key === 'End' ? n - 1 : -1;
    if (j < 0) return;
    ev.preventDefault(); btns[j].focus(); btns[j].click();
  });

  const lines = () => {
    const n = ta.value.split('\n').length;
    ta.rows = Math.min(24, Math.max(10, n + 1));
    if (gutter.childElementCount !== n) gutter.textContent = Array.from({ length: n }, (_, i) => String(i + 1)).join('\n');
  };
  const syncScroll = () => { gutter.scrollTop = ta.scrollTop; };
  let ready = false; // la primera llamada solo muestra el borrador (el área de texto aún está vacía)
  function set(l: CodeLang) {
    if (ready) drafts[current] = ta.value;
    ready = true;
    current = fallback(l);
    btns.forEach(b => { const on = b.dataset.lang === current; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; b.classList.toggle('on', on); });
    ta.setAttribute('aria-labelledby', `${o.id}-${current}`);
    ta.value = drafts[current];
    ta.setAttribute('aria-label', `${o.label} (${LANG_LABEL[current]})`);
    lines();
  }
  // Después del cuerpo vacío del código inicial queda el cursor, listo para escribir.
  const placeCaret = () => {
    // El primer renglón vacío con sangría después de «{» o «:» (el cuerpo de una función, o de un método en una clase).
    const m = /[{:]\n( +)\n/.exec(ta.value);
    if (m) { const at = m.index + 2 + m[1].length; ta.setSelectionRange(at, at); }
  };
  reset.addEventListener('click', () => {
    if (ta.value !== start(current) && !confirm(`¿Borrar tu código en ${LANG_LABEL[current]} y volver al código inicial?`)) return;
    ta.value = start(current); drafts[current] = ta.value; lines(); ta.focus(); placeCaret();
  });

  /** Reemplaza la selección por `text` (con deshacer del navegador cuando es posible). */
  const insert = (text: string, selStart = ta.selectionStart, selEnd = ta.selectionEnd) => {
    ta.setSelectionRange(selStart, selEnd);
    // execCommand conserva el historial de deshacer; si no está disponible, se edita el valor.
    if (!document.execCommand?.('insertText', false, text)) {
      ta.setRangeText(text, selStart, selEnd, 'end');
      ta.dispatchEvent(new Event('input'));
    }
  };
  let escaped = false;
  ta.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { escaped = true; return; }
    if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); o.onSubmit(); return; }
    if (ev.key === 'Tab' && !escaped && !ev.altKey && !ev.ctrlKey && !ev.metaKey) {
      ev.preventDefault();
      const v = ta.value, s = ta.selectionStart, e = ta.selectionEnd;
      const ls = v.lastIndexOf('\n', s - 1) + 1;
      if (!ev.shiftKey && s === e) { insert(IND); return; }
      // Varias líneas (o Mayús+Tab): sangrar o quitar la sangría de cada línea seleccionada.
      const le = e > s && v[e - 1] === '\n' ? e - 1 : e;
      const block = v.slice(ls, le);
      const out = block.split('\n').map(l => (ev.shiftKey ? l.replace(/^( {1,4}|\t)/, '') : IND + l)).join('\n');
      insert(out, ls, le);
      ta.setSelectionRange(ls, ls + out.length);
      return;
    }
    escaped = false;
    if (ev.key === 'Enter' && !ev.shiftKey && !ev.altKey) {
      ev.preventDefault();
      const v = ta.value, s = ta.selectionStart;
      const ls = v.lastIndexOf('\n', s - 1) + 1;
      const indent = /^[ \t]*/.exec(v.slice(ls, s))![0];
      const before = v.slice(ls, s).trimEnd();
      const after = v.slice(ta.selectionEnd, (v.indexOf('\n', ta.selectionEnd) + 1 || v.length + 1) - 1);
      if (before.endsWith('{') && after.trim().startsWith('}')) {
        // Entre llaves: una línea sangrada para escribir y la llave de cierre en la siguiente.
        insert(`\n${indent}${IND}\n${indent}`);
        const at = s + 1 + indent.length + IND.length;
        ta.setSelectionRange(at, at);
      } else insert(`\n${indent}${before.endsWith('{') || (current === 'py' && before.endsWith(':')) ? IND : ''}`);
      return;
    }
    // Al escribir «}» al inicio de una línea sangrada, se quita un nivel de sangría.
    if (ev.key === '}') {
      const v = ta.value, s = ta.selectionStart;
      const ls = v.lastIndexOf('\n', s - 1) + 1;
      const pre = v.slice(ls, s);
      if (/^ +$/.test(pre) && pre.length >= IND.length && s === ta.selectionEnd) { ev.preventDefault(); insert(`${pre.slice(IND.length)}}`, ls, s); }
    }
  });
  ta.addEventListener('input', () => { drafts[current] = ta.value; lines(); });
  ta.addEventListener('scroll', syncScroll);
  ta.addEventListener('blur', () => { escaped = false; });

  set(current);
  queueMicrotask(placeCaret);
  const editor = h('div', { class: 'ce-body' }, gutter, ta);
  return {
    el: h('div', { class: 'code-view code-editor' }, tabs, editor),
    textarea: ta,
    value: () => ta.value,
    lang: () => current,
    setLang: l => { if (l !== current) set(l); },
    clear: () => { LANGS.forEach(l => (drafts[l] = start(l))); ta.value = start(current); lines(); },
    drafts: () => { drafts[current] = ta.value; return { ...drafts }; },
    restore(d, lang) {
      for (const l of LANGS) if (typeof d[l] === 'string') drafts[l] = d[l];
      ready = false; // set() no debe guardar el contenido actual encima del restaurado
      set((lang && (LANGS as string[]).includes(lang) ? lang : current) as CodeLang);
    },
  };
}
