// Tokenizador + parsers de LaTeX (subconjunto que produce MathLive) para:
//  - expresiones complejas (números, i, π, e, \frac, \sqrt, potencias, cos/sin/cis/exp, |z|, \overline, ±, grados)
//  - expresiones de conjuntos (∪, ∩, \setminus, Δ, complemento)
//  - literales de conjuntos ({1,2}, ∅, pares ordenados, conjuntos anidados)
import { Q } from './rational';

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
    i++; // ignorar desconocidos
  }
  return out;
}

export class ParseError extends Error {}

class Stream {
  i = 0;
  constructor(public toks: Tok[]) {}
  peek(o = 0): Tok | undefined { return this.toks[this.i + o]; }
  next(): Tok | undefined { return this.toks[this.i++]; }
  is(t: Tok['t'], v?: string, o = 0) { const k = this.peek(o); return !!k && k.t === t && (v === undefined || k.v === v); }
  sym(v: string, o = 0) { return this.is('sym', v, o); }
  cmd(v: string, o = 0) { return this.is('cmd', v, o); }
  expectSym(v: string) {
    if (!this.sym(v)) throw new ParseError(`Se esperaba "${v.replace('\\', '')}"`);
    this.i++;
  }
  done() { return this.i >= this.toks.length; }
}

// ======================= Expresiones complejas =======================
export type Ast =
  | { k: 'num'; v: Q }
  | { k: 'i' } | { k: 'pi' } | { k: 'e' }
  | { k: 'var'; name: string }
  | { k: 'add' | 'sub' | 'mul' | 'div' | 'pow' | 'pm'; a: Ast; b: Ast }
  | { k: 'neg'; a: Ast }
  | { k: 'sqrt'; a: Ast; n?: Ast }
  | { k: 'fn'; name: string; a: Ast }
  | { k: 'abs'; a: Ast }
  | { k: 'conj'; a: Ast };

const FUNCS = new Set(['cos', 'sin', 'tan', 'cis', 'exp', 'ln', 'log', 'arg', 'Arg', 'Re', 'Im', 'sec', 'csc', 'cot']);

function numFromStr(v: string): Q {
  if (!v.includes('.')) return new Q(BigInt(v));
  const [a, b] = v.split('.');
  return new Q(BigInt(a + b), 10n ** BigInt(b.length));
}

class ExprParser {
  absDepth = 0;
  constructor(public s: Stream) {}

  parseTop(): Ast {
    const e = this.expr();
    return e;
  }
  expr(): Ast {
    let a = this.term();
    for (;;) {
      if (this.s.sym('+')) { this.s.next(); a = { k: 'add', a, b: this.term() }; }
      else if (this.s.sym('-')) { this.s.next(); a = { k: 'sub', a, b: this.term() }; }
      else if (this.s.cmd('pm')) { this.s.next(); a = { k: 'pm', a, b: this.term() }; }
      else if (this.s.cmd('mp')) { this.s.next(); a = { k: 'pm', a, b: { k: 'neg', a: this.term() } }; }
      else return a;
    }
  }
  startsPrimary(): boolean {
    const k = this.s.peek(); if (!k) return false;
    if (k.t === 'num' || k.t === 'id') return true;
    if (k.t === 'sym') return k.v === '(' || k.v === '[' || k.v === '{' || (k.v === '|' && this.absDepth === 0);
    if (k.t === 'cmd') return ['frac', 'sqrt', 'pi', 'overline', 'bar', 'circ'].includes(k.v) || FUNCS.has(k.v);
    return false;
  }
  term(): Ast {
    let a = this.unary();
    for (;;) {
      if (this.s.sym('*') || this.s.cmd('times')) { this.s.next(); a = { k: 'mul', a, b: this.unary() }; }
      else if (this.s.sym('/')) { this.s.next(); a = { k: 'div', a, b: this.unary() }; }
      else if (this.startsPrimary()) { a = { k: 'mul', a, b: this.power() }; }
      else return a;
    }
  }
  unary(): Ast {
    if (this.s.sym('-')) { this.s.next(); return { k: 'neg', a: this.unary() }; }
    if (this.s.sym('+')) { this.s.next(); return this.unary(); }
    if (this.s.cmd('pm')) { this.s.next(); return { k: 'pm', a: { k: 'num', v: Q.ZERO }, b: this.unary() }; }
    return this.power();
  }
  power(): Ast {
    let base = this.primary();
    while (this.s.sym('_')) { this.s.next(); this.group(); } // subíndices ignorados
    if (this.s.sym('^')) {
      this.s.next();
      // grados: x^{\circ}
      if (this.s.cmd('circ') || (this.s.sym('{') && this.s.cmd('circ', 1) && this.s.sym('}', 2))) {
        if (this.s.sym('{')) { this.s.i += 3; } else this.s.next();
        return { k: 'mul', a: base, b: { k: 'div', a: { k: 'pi' }, b: { k: 'num', v: Q.of(180) } } };
      }
      // conjugado/complemento no aplica aquí
      const ex = this.group(true);
      base = { k: 'pow', a: base, b: ex };
    }
    return base;
  }
  /** Argumento de \frac, ^, \sqrt: {expr} o un solo token */
  group(allowSigned = false): Ast {
    if (this.s.sym('{')) { this.s.next(); const e = this.expr(); this.s.expectSym('}'); return e; }
    const k = this.s.peek();
    if (!k) throw new ParseError('Expresión incompleta');
    if (k.t === 'num' && k.v.length > 1 && !k.v.includes('.')) {
      // \frac12 → primer dígito
      const d = k.v[0]; k.v = k.v.slice(1); return { k: 'num', v: numFromStr(d) };
    }
    if (allowSigned && this.s.sym('-')) { this.s.next(); return { k: 'neg', a: this.primary() }; }
    return this.primary();
  }
  funcArg(): Ast {
    // \cos(x)  |  \cos{x}  |  \cos\frac{\pi}{3}  |  \cos 2\pi
    if (this.s.sym('(') || this.s.sym('[') || this.s.sym('{')) return this.power();
    let a = this.power();
    while (this.startsPrimary() && !this.isFuncAhead() && !this.s.is('id', 'i')) a = { k: 'mul', a, b: this.power() };
    return a;
  }
  isFuncAhead() { const k = this.s.peek(); return !!k && k.t === 'cmd' && FUNCS.has(k.v); }
  primary(): Ast {
    const k = this.s.next();
    if (!k) throw new ParseError('Expresión incompleta');
    if (k.t === 'num') return { k: 'num', v: numFromStr(k.v) };
    if (k.t === 'id') {
      if (k.v === 'i' || k.v === 'j') return { k: 'i' };
      if (k.v === 'e') return { k: 'e' };
      return { k: 'var', name: k.v };
    }
    if (k.t === 'sym') {
      if (k.v === '(' || k.v === '[') {
        const close = k.v === '(' ? ')' : ']';
        const e = this.expr(); this.s.expectSym(close); return e;
      }
      if (k.v === '{') { const e = this.expr(); this.s.expectSym('}'); return e; }
      if (k.v === '|') {
        this.absDepth++; const e = this.expr(); this.absDepth--; this.s.expectSym('|');
        return { k: 'abs', a: e };
      }
      throw new ParseError(`Símbolo inesperado "${k.v}"`);
    }
    // cmd
    switch (k.v) {
      case 'pi': return { k: 'pi' };
      case 'frac': { const a = this.group(); const b = this.group(); return { k: 'div', a, b }; }
      case 'sqrt': {
        let n: Ast | undefined;
        if (this.s.sym('[')) { this.s.next(); n = this.expr(); this.s.expectSym(']'); }
        return { k: 'sqrt', a: this.group(), n };
      }
      case 'overline': case 'bar': return { k: 'conj', a: this.group() };
      case 'infty': throw new ParseError('∞ no es un número complejo válido aquí');
    }
    if (FUNCS.has(k.v)) {
      let name = k.v;
      // \cos^2 x  no soportado; \sin^{-1} no soportado
      return { k: 'fn', name, a: this.funcArg() };
    }
    throw new ParseError(`Comando no reconocido: \\${k.v}`);
  }
}

/** Divide por comas/punto y coma de nivel superior. */
function splitTop(toks: Tok[]): Tok[][] {
  const parts: Tok[][] = [[]]; let depth = 0;
  for (const k of toks) {
    if (k.t === 'sym' && ['(', '[', '{', '\\{'].includes(k.v)) depth++;
    if (k.t === 'sym' && [')', ']', '}', '\\}'].includes(k.v)) depth--;
    if (depth === 0 && k.t === 'sym' && (k.v === ',' || k.v === ';')) { parts.push([]); continue; }
    parts[parts.length - 1].push(k);
  }
  return parts.filter(p => p.length);
}

/** Si hay "z_1 = ..." o "z = ..." toma el lado derecho. */
function rhs(toks: Tok[]): Tok[] {
  let last = -1;
  toks.forEach((k, idx) => { if (k.t === 'sym' && k.v === '=') last = idx; });
  return last >= 0 ? toks.slice(last + 1) : toks;
}

export function parseExpr(src: string): Ast {
  const toks = rhs(tokenize(src));
  if (!toks.length) throw new ParseError('Respuesta vacía');
  const s = new Stream(toks);
  const p = new ExprParser(s);
  const e = p.parseTop();
  if (!s.done()) throw new ParseError('No pude interpretar toda la expresión (revisa paréntesis).');
  return e;
}

/** Lista de expresiones separadas por coma; expande ± en dos. */
export function parseExprList(src: string): Ast[] {
  let toks = tokenize(src);
  // quitar llaves de conjunto exteriores  \{ ... \}
  if (toks.length && toks[0].t === 'sym' && toks[0].v === '\\{' && toks[toks.length - 1].t === 'sym' && toks[toks.length - 1].v === '\\}') toks = toks.slice(1, -1);
  const out: Ast[] = [];
  for (const part of splitTop(toks)) {
    const t = rhs(part);
    if (!t.length) continue;
    const s = new Stream(t);
    const e = new ExprParser(s).parseTop();
    if (!s.done()) throw new ParseError('No pude interpretar toda la expresión (revisa paréntesis).');
    out.push(...expandPm(e));
  }
  if (!out.length) throw new ParseError('Respuesta vacía');
  return out;
}

export function expandPm(a: Ast): Ast[] {
  switch (a.k) {
    case 'pm': {
      const L = expandPm(a.a), R = expandPm(a.b); const out: Ast[] = [];
      for (const l of L) for (const r of R) { out.push({ k: 'add', a: l, b: r }); out.push({ k: 'sub', a: l, b: r }); }
      return out;
    }
    case 'add': case 'sub': case 'mul': case 'div': case 'pow': {
      const L = expandPm(a.a), R = expandPm(a.b); const out: Ast[] = [];
      for (const l of L) for (const r of R) out.push({ k: a.k, a: l, b: r });
      return out;
    }
    case 'neg': case 'abs': case 'conj': return expandPm(a.a).map(x => ({ k: a.k, a: x }) as Ast);
    case 'sqrt': return expandPm(a.a).map(x => ({ k: 'sqrt', a: x, n: a.n }) as Ast);
    case 'fn': return expandPm(a.a).map(x => ({ k: 'fn', name: a.name, a: x }) as Ast);
    default: return [a];
  }
}

export function containsI(a: Ast): boolean {
  switch (a.k) {
    case 'i': return true;
    case 'num': case 'pi': case 'e': case 'var': return false;
    case 'add': case 'sub': case 'mul': case 'div': case 'pow': case 'pm': return containsI(a.a) || containsI(a.b);
    case 'sqrt': return containsI(a.a) || (a.n ? containsI(a.n) : false);
    default: return containsI((a as any).a);
  }
}

// ======================= Conjuntos =======================
export type SetAst =
  | { k: 'set'; name: string }              // A, B, C, U
  | { k: 'empty' }
  | { k: 'cup' | 'cap' | 'diff' | 'sym'; a: SetAst; b: SetAst }
  | { k: 'comp'; a: SetAst };

class SetExprParser {
  constructor(public s: Stream) {}
  expr(): SetAst {
    let a = this.term();
    for (;;) {
      if (this.s.cmd('cup')) { this.s.next(); a = { k: 'cup', a, b: this.term() }; }
      else if (this.s.cmd('setminus') || this.s.sym('-')) { this.s.next(); a = { k: 'diff', a, b: this.term() }; }
      else if (this.s.cmd('triangle')) { this.s.next(); a = { k: 'sym', a, b: this.term() }; }
      else return a;
    }
  }
  term(): SetAst {
    let a = this.factor();
    while (this.s.cmd('cap')) { this.s.next(); a = { k: 'cap', a, b: this.factor() }; }
    return a;
  }
  factor(): SetAst {
    let a = this.atom();
    for (;;) {
      if (this.s.sym("'")) { this.s.next(); a = { k: 'comp', a }; continue; }
      if (this.s.sym('^')) {
        this.s.next();
        const isComp = (k?: Tok) => !!k && ((k.t === 'id' && (k.v === 'c' || k.v === 'C')) || (k.t === 'cmd' && (k.v === 'complement' || k.v === 'prime' || k.v === 'mathsf')) || (k.t === 'sym' && k.v === "'"));
        if (this.s.sym('{')) {
          this.s.next();
          let n = 0;
          while (!this.s.sym('}')) { const k = this.s.next(); if (!isComp(k)) throw new ParseError('Exponente no válido en conjuntos (usa A^c)'); n++; }
          this.s.next();
          for (let j = 0; j < Math.max(n, 1); j++) a = { k: 'comp', a };
        } else {
          const k = this.s.next(); if (!isComp(k)) throw new ParseError('Exponente no válido en conjuntos (usa A^c)');
          a = { k: 'comp', a };
        }
        continue;
      }
      if (this.s.sym('_')) { this.s.next(); this.s.next(); continue; }
      return a;
    }
  }
  atom(): SetAst {
    const k = this.s.next();
    if (!k) throw new ParseError('Expresión incompleta');
    if (k.t === 'id') {
      if (/[A-Z]/.test(k.v)) return k.v === 'U' ? { k: 'set', name: 'U' } : { k: 'set', name: k.v };
      throw new ParseError(`"${k.v}" no es un conjunto (usa letras mayúsculas)`);
    }
    if (k.t === 'cmd') {
      if (k.v === 'emptyset') return { k: 'empty' };
      if (k.v === 'overline' || k.v === 'bar') {
        const s = this.s;
        if (s.sym('{')) { s.next(); const e = this.expr(); s.expectSym('}'); return { k: 'comp', a: e }; }
        return { k: 'comp', a: this.atom() };
      }
      if (k.v === 'complement') return { k: 'comp', a: this.factor() };
      if (k.v === 'mathcal' || k.v === 'mathbb') { return this.atom(); }
      throw new ParseError(`Comando no reconocido: \\${k.v}`);
    }
    if (k.t === 'sym' && (k.v === '(' || k.v === '[' || k.v === '{')) {
      const close = k.v === '(' ? ')' : k.v === '[' ? ']' : '}';
      const e = this.expr(); this.s.expectSym(close); return e;
    }
    throw new ParseError(`Símbolo inesperado "${k.v}"`);
  }
}

export function parseSetExpr(src: string): SetAst {
  const toks = rhs(tokenize(src));
  if (!toks.length) throw new ParseError('Respuesta vacía');
  const s = new Stream(toks);
  const e = new SetExprParser(s).expr();
  if (!s.done()) throw new ParseError('No pude interpretar toda la expresión (revisa paréntesis).');
  return e;
}

// ---- Literales de conjuntos ----
export type SetVal = { k: 'atom'; v: string } | { k: 'tuple'; items: SetVal[] } | { k: 'set'; items: SetVal[] };

export function canon(v: SetVal): string {
  if (v.k === 'atom') return v.v;
  if (v.k === 'tuple') return '(' + v.items.map(canon).join(',') + ')';
  const xs = [...new Set(v.items.map(canon))].sort(cmpCanon);
  return '{' + xs.join(',') + '}';
}
export function cmpCanon(a: string, b: string): number {
  const na = Number(a), nb = Number(b);
  const ia = a !== '' && !isNaN(na), ib = b !== '' && !isNaN(nb);
  if (ia && ib) return na - nb;
  if (ia) return -1; if (ib) return 1;
  if (a.length !== b.length) return a.length - b.length;
  return a < b ? -1 : a > b ? 1 : 0;
}

class SetLitParser {
  constructor(public s: Stream) {}
  value(): SetVal {
    const s = this.s;
    if (s.cmd('emptyset')) { s.next(); return { k: 'set', items: [] }; }
    if (s.sym('\\{')) {
      s.next(); const items: SetVal[] = [];
      if (s.sym('\\}')) { s.next(); return { k: 'set', items }; }
      items.push(this.value());
      while (s.sym(',') || s.sym(';')) { s.next(); if (s.sym('\\}')) break; items.push(this.value()); }
      s.expectSym('\\}');
      return { k: 'set', items };
    }
    if (s.sym('(')) {
      s.next(); const items: SetVal[] = [this.value()];
      while (s.sym(',')) { s.next(); items.push(this.value()); }
      s.expectSym(')');
      return items.length === 1 ? items[0] : { k: 'tuple', items };
    }
    if (s.sym('{')) { s.next(); const v = this.value(); s.expectSym('}'); return v; }
    // átomo: número (con signo) o identificador (letras consecutivas)
    let neg = false;
    if (s.sym('-')) { s.next(); neg = true; }
    const k = s.next();
    if (!k) throw new ParseError('Conjunto incompleto');
    if (k.t === 'num') {
      let q = numFromStr(k.v);
      if (s.sym('/') ) { s.next(); const d = s.next(); if (!d || d.t !== 'num') throw new ParseError('Fracción inválida'); q = q.div(numFromStr(d.v)); }
      return { k: 'atom', v: (neg ? q.neg() : q).toString() };
    }
    if (k.t === 'cmd' && k.v === 'frac') {
      const a = s.next(), b0 = s.peek();
      // \frac{1}{2}
      const readGroup = (first?: Tok) => { let t = first; if (t && t.t === 'sym' && t.v === '{') { const x = s.next(); s.expectSym('}'); return x; } return t; };
      const n = readGroup(a); const d = readGroup(s.next()); void b0;
      if (!n || !d || n.t !== 'num' || d.t !== 'num') throw new ParseError('Fracción inválida');
      const q = numFromStr(n.v).div(numFromStr(d.v));
      return { k: 'atom', v: (neg ? q.neg() : q).toString() };
    }
    if (k.t === 'id') {
      let w = k.v;
      while (s.is('id')) w += s.next()!.v;
      return { k: 'atom', v: w };
    }
    throw new ParseError('Elemento de conjunto no válido');
  }
}

export function parseSetLiteral(src: string): SetVal {
  const toks = rhs(tokenize(src));
  if (!toks.length) throw new ParseError('Respuesta vacía');
  const s = new Stream(toks);
  const v = new SetLitParser(s).value();
  if (!s.done()) throw new ParseError('No pude interpretar todo el conjunto. Usa llaves: {1, 2, 3}');
  if (v.k !== 'set') throw new ParseError('Escribe la respuesta como conjunto entre llaves, por ejemplo {1, 2, 3}');
  return v;
}

export function parseNumberAnswer(src: string): Q {
  const e = parseExpr(src);
  const ev = (a: Ast): Q => {
    switch (a.k) {
      case 'num': return a.v;
      case 'neg': return ev(a.a).neg();
      case 'add': return ev(a.a).add(ev(a.b));
      case 'sub': return ev(a.a).sub(ev(a.b));
      case 'mul': return ev(a.a).mul(ev(a.b));
      case 'div': return ev(a.a).div(ev(a.b));
      case 'pow': { const b = ev(a.b); if (!b.isInt()) throw new ParseError('Exponente no entero'); return ev(a.a).pow(Number(b.n)); }
      default: throw new ParseError('Se esperaba un número');
    }
  };
  return ev(e);
}
