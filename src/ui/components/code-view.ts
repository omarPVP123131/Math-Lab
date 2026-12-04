// Listado de un programa en C, C++ o Java, con pestañas para elegir el lenguaje (la elección se guarda en
// las preferencias y vale para todos los ejercicios) y un resaltado de sintaxis sencillo.
import type { CodeLang, CodeListing } from '../../domain/types';
import { h } from '../dom';
import { esc } from '../adapters/katex';

export const LANG_LABEL: Record<CodeLang, string> = { c: 'C', cpp: 'C++', java: 'Java' };
const LANGS: CodeLang[] = ['c', 'cpp', 'java'];

const KEYWORDS = new Set(['int', 'double', 'float', 'char', 'bool', 'boolean', 'long', 'void', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default', 'break', 'continue',
  'public', 'static', 'class', 'new', 'true', 'false', 'using', 'namespace', 'const', 'final', 'String', 'include']);
const TOKEN = /(\/\/[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])')|(#\s*\w+(?:\s*<[^>]*>)?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;

/** HTML resaltado de un listado: comentarios, cadenas, directivas, números y palabras reservadas. */
export function highlight(src: string): string {
  let out = '', last = 0;
  for (const m of src.matchAll(TOKEN)) {
    out += esc(src.slice(last, m.index));
    const [t, com, str, dir, num, word] = m;
    out += com ? `<span class="tk-c">${esc(t)}</span>` : str ? `<span class="tk-s">${esc(t)}</span>` : dir ? `<span class="tk-d">${esc(t)}</span>`
      : num ? `<span class="tk-n">${t}</span>` : word && KEYWORDS.has(word) ? `<span class="tk-k">${t}</span>` : esc(t);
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
    const j = ev.key === 'ArrowRight' ? (i + 1) % 3 : ev.key === 'ArrowLeft' ? (i + 2) % 3 : ev.key === 'Home' ? 0 : ev.key === 'End' ? 2 : -1;
    if (j < 0) return;
    ev.preventDefault(); btns[j].focus(); btns[j].click();
  });
  let current: CodeLang = 'c';
  function set(l: CodeLang) {
    current = LANGS.includes(l) ? l : 'c';
    btns.forEach(b => { const on = b.dataset.lang === current; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; b.classList.toggle('on', on); });
    pre.setAttribute('aria-labelledby', `${uid}-${current}`);
    const lines = code[current].split('\n');
    pre.innerHTML = `<code>${lines.map(l => `<span class="ln">${highlight(l) || ' '}</span>`).join('\n')}</code>`;
  }
  set(lang);
  return { el: h('div', { class: 'code-view' }, tabs, pre), setLang: l => { if (l !== current) set(l); } };
}
