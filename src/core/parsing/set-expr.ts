// Parser de expresiones de conjuntos (∪, ∩, ∖, △, complemento) → AST.
import { tokenize, type Tok } from './tokenizer';
import { ParseError, Stream, rhs } from './stream';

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
