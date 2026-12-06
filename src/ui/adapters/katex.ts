// Adaptador de KaTeX (servido desde el propio sitio). Toda la interfaz renderiza LaTeX a través de aquí.
import { splitTexList } from '../../core/tex-list';
import { localizeNotes, localizeRich, notesToTex, type NoteStyle } from '../../core/music/theory';

/** Nombres de las notas (Teoría musical) con los que se muestran las marcas ⟪…⟫ de los textos. */
let noteStyle: NoteStyle = 'latin';
export const setNoteStyle = (s: NoteStyle) => { noteStyle = s; };
export const getNoteStyle = () => noteStyle;
/** Texto llano con las marcas de nota en el sistema elegido. */
export const notes = (s: string) => localizeNotes(s, noteStyle);

export function tex(s: string, display = false): string {
  s = notesToTex(s, noteStyle);
  const k = window.katex;
  if (!k) return `<code>${esc(s)}</code>`;
  try {
    return k.renderToString(s, { displayMode: display, throwOnError: false, strict: false });
  } catch {
    return `<code>${esc(s)}</code>`;
  }
}

/** Fórmula destacada que, si es una lista («a, \quad b, \quad c»), se reparte en varias líneas cuando no cabe. */
export function texWrapped(s: string): string {
  const parts = splitTexList(s);
  if (parts.length < 2) return tex(s, true);
  return `<div class="tex-list">${parts.map(p => `<span class="tex-item">${tex(p, true)}</span>`).join('')}</div>`;
}

export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Número aislado (p. ej. `$57$`, `$-3$`, `$2.5$`): se compone con la fuente del texto. */
const PLAIN_NUMBER = /^\s*-?\d+(?:[.,]\d+)?\s*$/;

/** Fragmento de texto con `código`, $LaTeX$ en línea y **negritas**. El código se muestra tal cual. */
function inline(text: string): string {
  if (text.includes('`')) return text.split('`').map((part, i) => (i % 2 ? `<code class="icode">${esc(part)}</code>` : inlineMath(part))).join('');
  return inlineMath(text);
}
function inlineMath(text: string): string {
  return text.split('$').map((part, i) => {
    if (i % 2 === 0) return esc(part).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    if (PLAIN_NUMBER.test(part)) return `<span class="num">${esc(part.trim().replace(/^-/, '−'))}</span>`;
    return tex(part);
  }).join('');
}

/** Texto con $LaTeX$ en línea y **negritas**; las líneas en blanco separan párrafos. */
export function rich(text: string): string {
  text = localizeRich(text, noteStyle);
  const paras = text.split(/\n\s*\n/);
  return paras.length === 1 ? inline(text) : paras.map(p => `<p>${inline(p)}</p>`).join('');
}
