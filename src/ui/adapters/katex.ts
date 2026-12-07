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

/**
 * Respuesta que es sobre todo texto («b)\\ \\text{separación mayor que una octava…}»): como fórmula no se puede
 * partir en renglones y en un teléfono obliga a desplazarse. Se compone como texto con las fórmulas en línea.
 * Devuelve `null` si casi no hay texto (entonces conviene la fórmula destacada).
 */
export function texProse(s: string, minText = 18): string | null {
  // Varias respuestas alineadas («\begin{aligned}&\text{…} \\ &\text{…}\end{aligned}»): un renglón de texto por cada una.
  const al = s.trim().match(/^\\begin\{aligned\}([\s\S]*)\\end\{aligned\}$/);
  const rows = (al ? al[1].split(/\\\\/) : [s]).map(r => r.trim().replace(/^&/, ''));
  // Un renglón va como texto si es sobre todo texto (con fórmulas cortas); si no, como fórmula destacada.
  const parts = rows.map(r => { const p = proseOf(r); return p && p.math <= 14 && p.plain >= 3 ? p : null; });
  const plain = parts.reduce((a, p) => a + (p?.plain ?? 0), 0);
  if (plain < minText || (!al && !parts[0])) return null;
  return rows.map((r, i) => { const p = parts[i]; return p ? `<span class="fp-row">${rich(p.out)}</span>` : `<span class="fp-row fp-tex">${tex(r, true)}</span>`; }).join('');
}
/** Texto equivalente a una fórmula sencilla (\text, notas y fórmulas en línea); `null` si tiene estructura. */
function proseOf(s: string): { out: string; plain: number; math: number } | null {
  if (/\\begin|\\\\|&/.test(s)) return null;
  let out = '', math = '', plain = 0, depth = 0, mathLen = 0;
  const flush = () => {
    const m = math.replace(/\\[ ,;!:]|\\quad|\\qquad|~/g, ' ');
    if (/^[\s,;.:()]*$/.test(m)) out += m;
    else { out += (/^\s/.test(m) ? ' ' : '') + `$${m.trim()}$` + (/\s$/.test(m) ? ' ' : ''); mathLen += m.trim().length; }
    math = '';
  };
  for (let i = 0; i < s.length;) {
    if (depth === 0 && s[i] === '⟪') {
      // Nota (⟪C#4⟫): se escribe como texto, con el estilo de nombres elegido.
      const j = s.indexOf('⟫', i);
      if (j < 0) return null;
      flush();
      out += s.slice(i, j + 1); plain += 3; i = j + 1;
      continue;
    }
    if (depth === 0 && s.startsWith('\\text{', i)) {
      let j = i + 6, d = 1;
      while (j < s.length && d) { if (s[j] === '{') d++; else if (s[j] === '}') d--; j++; }
      flush();
      const t = s.slice(i + 6, j - 1).replace(/~/g, ' ');
      if (/[\\$`*]/.test(t)) return null;
      plain += t.trim().length; out += t; i = j;
      continue;
    }
    if (s[i] === '{') depth++;
    else if (s[i] === '}') depth--;
    math += s[i++];
  }
  flush();
  return { out: out.replace(/ {2,}/g, ' ').trim(), plain, math: mathLen };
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
