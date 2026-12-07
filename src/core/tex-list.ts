// Utilidades puras sobre cadenas LaTeX (sin dependencias del navegador).

/**
 * Parte una fórmula en las comas de primer nivel seguidas de \quad o \qquad («a, \quad b, \quad c»),
 * fuera de llaves, de \left…\right y de entornos \begin…\end (p. ej. aligned). Las piezas conservan su coma, salvo la última.
 */
export function splitTexList(s: string): string[] {
  const out: string[] = [];
  let depth = 0, start = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\') {
      if (s.startsWith('\\left', i) && !/[a-zA-Z]/.test(s[i + 5] ?? '')) depth++;
      else if (s.startsWith('\\right', i) && !/[a-zA-Z]/.test(s[i + 6] ?? '')) depth--;
      else if (s.startsWith('\\begin', i) && !/[a-zA-Z]/.test(s[i + 6] ?? '')) depth++;
      else if (s.startsWith('\\end', i) && !/[a-zA-Z]/.test(s[i + 4] ?? '')) depth--;
      i++; continue;
    }
    if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (c === ',' && depth === 0) {
      const m = /^,\s*\\q?quad(?![a-zA-Z])\s*/.exec(s.slice(i));
      if (m) { out.push(s.slice(start, i + 1).trim()); start = i + m[0].length; i = start - 1; }
    }
  }
  out.push(s.slice(start).trim());
  return out.filter(Boolean);
}
