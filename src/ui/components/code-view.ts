// Listado de un programa en C, C++, Java, Python o Rust, con pestañas para elegir el lenguaje (la elección se
// guarda en las preferencias y vale para todos los ejercicios) y un resaltado de sintaxis sencillo. Si el
// programa no tiene versión en Python o en Rust, esa pestaña explica por qué y muestra la versión en C.
import type { CodeLang, CodeListing } from '../../domain/types';
import { h } from '../dom';
import { esc } from '../adapters/katex';

export const LANG_LABEL: Record<CodeLang, string> = { c: 'C', cpp: 'C++', java: 'Java', py: 'Python', rs: 'Rust' };
export const CODE_LANGS: CodeLang[] = ['c', 'cpp', 'java', 'py', 'rs'];
const LANGS = CODE_LANGS;

const KEYWORDS = new Set(['int', 'double', 'float', 'char', 'bool', 'boolean', 'long', 'void', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default', 'break', 'continue',
  'public', 'static', 'class', 'new', 'true', 'false', 'using', 'namespace', 'const', 'final', 'String', 'include']);
const PY_KEYWORDS = new Set(['def', 'return', 'if', 'elif', 'else', 'for', 'in', 'while', 'break', 'continue', 'pass', 'and', 'or', 'not', 'is', 'True', 'False', 'None',
  'class', 'match', 'case', 'self', 'range', 'len', 'print', 'int', 'float', 'chr', 'ord', 'abs', 'max', 'min']);
const RS_KEYWORDS = new Set(['fn', 'let', 'mut', 'return', 'if', 'else', 'for', 'in', 'while', 'loop', 'match', 'break', 'continue', 'struct', 'impl', 'self', 'Self',
  'true', 'false', 'as', 'pub', 'use', 'i32', 'f64', 'usize', 'u8', 'bool', 'char', 'str', 'derive', 'Clone', 'Copy', 'println', 'print', 'vec']);
const TOKEN = /(\/\/[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])')|(#\s*\w+(?:\s*<[^>]*>)?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;
const PY_TOKEN = /(#[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(@\w+)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;

/** HTML resaltado de un listado: comentarios, cadenas, directivas, números y palabras reservadas. */
export function highlight(src: string, lang: CodeLang = 'c'): string {
  const KEYWORDS_ = lang === 'py' ? PY_KEYWORDS : lang === 'rs' ? RS_KEYWORDS : KEYWORDS;
  let out = '', last = 0;
  for (const m of src.matchAll(lang === 'py' ? PY_TOKEN : TOKEN)) {
    out += esc(src.slice(last, m.index));
    const [t, com, str, dir, num, word] = m;
    out += com ? `<span class="tk-c">${esc(t)}</span>` : str ? `<span class="tk-s">${esc(t)}</span>` : dir ? `<span class="tk-d">${esc(t)}</span>`
      : num ? `<span class="tk-n">${t}</span>` : word && KEYWORDS_.has(word) ? `<span class="tk-k">${t}</span>` : esc(t);
    last = m.index! + t.length;
  }
  return out + esc(src.slice(last));
}

/**
 * @param lang lenguaje inicial
 * @param onLang se llama al elegir otra pestaña (guarda la preferencia)
 */
export function CodeView(code: CodeListing, lang: CodeLang, onLang: (l: CodeLang) => void): { el: HTMLElement; setLang(l: CodeLang): void } {
  const uid = `code-${Math.random().toString(36).slice(2, 8)}`;
  const tabs = h('div', { class: 'code-tabs', role: 'tablist', 'aria-label': 'Lenguaje del programa' });
  const pre = h('pre', { class: 'code', id: `${uid}-panel`, role: 'tabpanel', tabindex: 0 });
  const btns = LANGS.map(l => h('button', { type: 'button', role: 'tab', id: `${uid}-${l}`, 'aria-controls': `${uid}-panel`, 'data-lang': l, onclick: () => { set(l); onLang(l); } }, LANG_LABEL[l]));
  btns.forEach(b => tabs.appendChild(b));
  // Flechas izquierda y derecha entre pestañas (patrón de pestañas de ARIA).
  tabs.addEventListener('keydown', ev => {
    const i = btns.indexOf(document.activeElement as HTMLButtonElement); if (i < 0) return;
    const n = btns.length;
    const j = ev.key === 'ArrowRight' ? (i + 1) % n : ev.key === 'ArrowLeft' ? (i + n - 1) % n : ev.key === 'Home' ? 0 : ev.key === 'End' ? n - 1 : -1;
    if (j < 0) return;
    ev.preventDefault(); btns[j].focus(); btns[j].click();
  });
  let current: CodeLang = 'c';
  function set(l: CodeLang) {
    current = LANGS.includes(l) ? l : 'c';
    btns.forEach(b => { const on = b.dataset.lang === current; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; b.classList.toggle('on', on); });
    pre.setAttribute('aria-labelledby', `${uid}-${current}`);
    // Sin versión en Python o en Rust: se dice por qué y se muestra el programa en C.
    const missing = (current === 'py' && code.py === undefined) || (current === 'rs' && code.rs === undefined);
    note.hidden = !missing;
    note.textContent = !missing ? '' : current === 'py' ? `${code.noPy ?? 'Este programa no tiene versión en Python.'} Se muestra en C.` : `${code.noRs ?? 'Este programa no tiene versión en Rust.'} Se muestra en C.`;
    const shown: CodeLang = missing ? 'c' : current;
    const lines = (code[shown] ?? code.c).split('\n');
    pre.innerHTML = `<code>${lines.map(l => `<span class="ln">${highlight(l, shown) || ' '}</span>`).join('\n')}</code>`;
  }
  const note = h('p', { class: 'code-note', id: `${uid}-note`, hidden: true });
  pre.setAttribute('aria-describedby', `${uid}-note`);
  set(lang);
  return { el: h('div', { class: 'code-view' }, tabs, note, pre), setLang: l => { if (l !== current) set(l); } };
}
