// Tokenizador de LaTeX (subconjunto que produce MathLive).
// Usado por los parsers de:
//  - expresiones complejas (números, i, π, e, \frac, \sqrt, potencias, cos/sin/cis/exp, |z|, \overline, ±, grados)
//  - expresiones de conjuntos (∪, ∩, \setminus, Δ, complemento)
//  - literales de conjuntos ({1,2}, ∅, pares ordenados, conjuntos anidados)
import { ParseError } from './stream';

export type Tok =
  | { t: 'num'; v: string }
  | { t: 'id'; v: string }      // letra suelta
  | { t: 'cmd'; v: string }     // \nombre
  | { t: 'sym'; v: string };    // + - * / ^ _ ( ) [ ] { } , = | ' ; \{ \}  < >

const SKIP_CMDS = new Set(['left', 'right', 'displaystyle', 'textstyle', 'quad', 'qquad', 'big', 'Big', 'bigl', 'bigr', 'Bigl', 'Bigr', 'mathord', 'limits', 'nolimits', 'mleft', 'mright']);
const CMD_ALIAS: Record<string, Tok> = {
  lbrace: { t: 'sym', v: '\\{' }, rbrace: { t: 'sym', v: '\\}' },
  vert: { t: 'sym', v: '|' }, lvert: { t: 'sym', v: '|' }, rvert: { t: 'sym', v: '|' }, mid: { t: 'sym', v: '|' },
  lparen: { t: 'sym', v: '(' }, rparen: { t: 'sym', v: ')' },
  lbrack: { t: 'sym', v: '[' }, rbrack: { t: 'sym', v: ']' },
  langle: { t: 'sym', v: '(' }, rangle: { t: 'sym', v: ')' },
  cdot: { t: 'sym', v: '*' }, times: { t: 'cmd', v: 'times' }, ast: { t: 'sym', v: '*' },
  div: { t: 'sym', v: '/' }, prime: { t: 'sym', v: "'" },
  dfrac: { t: 'cmd', v: 'frac' }, tfrac: { t: 'cmd', v: 'frac' }, cfrac: { t: 'cmd', v: 'frac' },
  exponentialE: { t: 'id', v: 'e' }, imaginaryI: { t: 'id', v: 'i' }, imath: { t: 'id', v: 'i' },
  varnothing: { t: 'cmd', v: 'emptyset' }, empty: { t: 'cmd', v: 'emptyset' },
  bigtriangleup: { t: 'cmd', v: 'triangle' }, triangle: { t: 'cmd', v: 'triangle' }, Delta: { t: 'cmd', v: 'triangle' },
  vartriangle: { t: 'cmd', v: 'triangle' }, ominus: { t: 'cmd', v: 'triangle' }, triangledown: { t: 'cmd', v: 'triangle' },
  backslash: { t: 'cmd', v: 'setminus' }, smallsetminus: { t: 'cmd', v: 'setminus' },
  bigcup: { t: 'cmd', v: 'cup' }, bigcap: { t: 'cmd', v: 'cap' },
  mp: { t: 'cmd', v: 'mp' }, pm: { t: 'cmd', v: 'pm' },
  degree: { t: 'cmd', v: 'circ' },
};

export function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  const s = src.replace(/\\placeholder\{[^}]*\}/g, '□');
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c) || c === '~' || c === '&') { i++; continue; }
    if (c === '□') throw new ParseError('Hay un espacio vacío en tu respuesta.');
    if (c === '\\') {
      const n = s[i + 1];
      if (n === undefined) { i++; continue; }
      if (/[a-zA-Z]/.test(n)) {
        let j = i + 1; while (j < s.length && /[a-zA-Z]/.test(s[j])) j++;
        const name = s.slice(i + 1, j); i = j;
        if (SKIP_CMDS.has(name)) {
          // \left.  /  \right.  → descartar el punto
          if ((name === 'left' || name === 'right') && s[i] === '.') i++;
          continue;
        }
        if (name === 'operatorname' || name === 'mathrm' || name === 'text' || name === 'textrm' || name === 'mathit' || name === 'operatorname*') {
          // \operatorname{cis} → cmd cis ;  \mathrm{i} → id i
          const m = /^\s*\{([^{}]*)\}/.exec(s.slice(i));
          if (m) {
            i += m[0].length;
            const w = m[1].trim();
            if (w.length === 1) out.push({ t: 'id', v: w });
            else if (w) out.push({ t: 'cmd', v: w });
            continue;
          }
          continue;
        }
        if (CMD_ALIAS[name]) { out.push(CMD_ALIAS[name]); continue; }
        out.push({ t: 'cmd', v: name });
        continue;
      }
      // \{ \} \, \; \! \  \|
      i += 2;
      if (n === '{') out.push({ t: 'sym', v: '\\{' });
      else if (n === '}') out.push({ t: 'sym', v: '\\}' });
      else if (n === '|') out.push({ t: 'sym', v: '|' });
      continue;
    }
    if (/[0-9.]/.test(c)) {
      let j = i; while (j < s.length && /[0-9]/.test(s[j])) j++;
      if (s[j] === '.' && /[0-9]/.test(s[j + 1] ?? '')) { j++; while (j < s.length && /[0-9]/.test(s[j])) j++; }
      if (j === i) { i++; continue; } // punto suelto
      out.push({ t: 'num', v: s.slice(i, j) }); i = j; continue;
    }
    if (/[a-zA-Z]/.test(c)) { out.push({ t: 'id', v: c }); i++; continue; }
    if ('+-*/^_()[]{},=|\';<>:'.includes(c)) { out.push({ t: 'sym', v: c }); i++; continue; }
    if (c === '−') { out.push({ t: 'sym', v: '-' }); i++; continue; }
    if (c === '∪') { out.push({ t: 'cmd', v: 'cup' }); i++; continue; }
    if (c === '∩') { out.push({ t: 'cmd', v: 'cap' }); i++; continue; }
    if (c === '∅') { out.push({ t: 'cmd', v: 'emptyset' }); i++; continue; }
    if (c === 'π') { out.push({ t: 'cmd', v: 'pi' }); i++; continue; }
    const sup = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    if (sup.includes(c)) {
      // Exponente en superíndice (n², z³): equivale a ^{2}
      let j = i, digits = '';
      while (j < s.length && sup.includes(s[j])) digits += String(sup.indexOf(s[j++]));
      out.push({ t: 'sym', v: '^' }, { t: 'sym', v: '{' }, { t: 'num', v: digits }, { t: 'sym', v: '}' });
      i = j; continue;
    }
    i++; // ignorar desconocidos
  }
  return out;
}
