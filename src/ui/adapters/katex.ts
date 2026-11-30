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

/** Texto con $LaTeX$ en línea y **negritas**. */
export function rich(text: string): string {
  return text.split('$').map((part, i) => (i % 2 === 1 ? tex(part) : esc(part).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'))).join('');
}
