// Parser de expresiones complejas en LaTeX → AST.
import { Q } from '../numbers/rational';
import { tokenize, type Tok } from './tokenizer';
import { ParseError, Stream, numFromStr, rhs, splitTop } from './stream';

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
      // En un exponente se toma el número entero completo: «x^10» es x elevado a 10 (en texto plano nadie
      // quiere decir x¹·0, que es como lo lee TeX). MathLive escribe siempre x^{10}.
      const ex = this.group(true, true);
      base = { k: 'pow', a: base, b: ex };
    }
    return base;
  }
  /** Argumento de \frac, ^, \sqrt: {expr} o un solo token */
  group(allowSigned = false, wholeNumber = false): Ast {
    if (this.s.sym('{')) { this.s.next(); const e = this.expr(); this.s.expectSym('}'); return e; }
    const k = this.s.peek();
    if (!k) throw new ParseError('Expresión incompleta');
    if (k.t === 'num' && k.v.length > 1 && !k.v.includes('.') && !wholeNumber) {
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
    // Un paréntesis después del argumento ya no forma parte de él: «\ln 2\,(2x - 1)» es ln 2 · (2x − 1).
    while (this.startsPrimary() && !this.isFuncAhead() && !this.s.is('id', 'i') && !this.s.sym('(')) a = { k: 'mul', a, b: this.power() };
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
      const name = k.v;
      // \sin^2 x = (\sin x)^2, como se escribe en Cálculo; \sin^{-1} (función inversa) no se admite.
      if (this.s.sym('^')) {
        this.s.next();
        const ex = this.group(true, true);
        if (ex.k === 'neg') throw new ParseError(`Un exponente negativo en $\\${name}$ se confunde con la función inversa: escribe la potencia entre paréntesis, p. ej. $(\\${name} x)^{-1}$.`);
        return { k: 'pow', a: { k: 'fn', name, a: this.funcArg() }, b: ex };
      }
      return { k: 'fn', name, a: this.funcArg() };
    }
    throw new ParseError(`Comando no reconocido: \\${k.v}`);
  }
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


export function parseNumberAnswer(src: string): Q {
  return numberFromAst(parseExpr(src));
}

/** Expresión a partir de tokens ya separados (p. ej. un elemento de una lista). */
export function parseExprTokens(toks: Tok[]): Ast {
  const t = rhs(toks);
  if (!t.length) throw new ParseError('Respuesta vacía');
  const s = new Stream(t);
  const e = new ExprParser(s).parseTop();
  if (!s.done()) throw new ParseError('No pude interpretar toda la expresión (revisa paréntesis).');
  return e;
}

/** Valor racional exacto de una expresión numérica (sin variables, i, π ni funciones). */
export function numberFromAst(e: Ast): Q {
  const ev = (a: Ast): Q => {
    switch (a.k) {
      case 'num': return a.v;
      case 'neg': return ev(a.a).neg();
      case 'add': return ev(a.a).add(ev(a.b));
      case 'sub': return ev(a.a).sub(ev(a.b));
      case 'mul': return ev(a.a).mul(ev(a.b));
      case 'div': return ev(a.a).div(ev(a.b));
      case 'pow': { const b = ev(a.b); if (!b.isInt()) throw new ParseError('Exponente no entero'); if (b.abs().cmp(Q.of(64)) > 0) throw new ParseError('Exponente demasiado grande'); return ev(a.a).pow(Number(b.n)); }
      case 'var': throw new ParseError(`Se espera un número, sin variables (aparece ${a.name}).`);
      case 'i': throw new ParseError('Se espera un número real, sin i.');
      default: throw new ParseError('Se espera un número exacto: entero, fracción o decimal.');
    }
  };
  return ev(e);
}
