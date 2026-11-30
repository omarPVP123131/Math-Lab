// Adaptador de KaTeX (cargado por CDN). Toda la interfaz renderiza LaTeX a través de aquí.

export function tex(s: string, display = false): string {
  const k = window.katex;
  if (!k) return `<code>${esc(s)}</code>`;
  try {
    return k.renderToString(s, { displayMode: display, throwOnError: false, strict: false });
  } catch {
    return `<code>${esc(s)}</code>`;
  }
}

export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Número aislado (p. ej. `$57$`, `$-3$`, `$2.5$`): se compone con la fuente del texto. */
const PLAIN_NUMBER = /^\s*-?\d+(?:[.,]\d+)?\s*$/;

/** Fragmento de texto con $LaTeX$ en línea y **negritas**. */
function inline(text: string): string {
  return text.split('$').map((part, i) => {
    if (i % 2 === 0) return esc(part).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    if (PLAIN_NUMBER.test(part)) return `<span class="num">${esc(part.trim().replace(/^-/, '−'))}</span>`;
    return tex(part);
  }).join('');
}

/** Texto con $LaTeX$ en línea y **negritas**; las líneas en blanco separan párrafos. */
export function rich(text: string): string {
  const paras = text.split(/\n\s*\n/);
  return paras.length === 1 ? inline(text) : paras.map(p => `<p>${inline(p)}</p>`).join('');
}
