// Parser de literales de conjuntos: {1, 2}, ∅, pares ordenados, conjuntos anidados.
import { tokenize, type Tok } from './tokenizer';
import { ParseError, Stream, numFromStr, rhs } from './stream';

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
      const a = s.next();
      // \frac{1}{2}
      const readGroup = (first?: Tok) => { let t = first; if (t && t.t === 'sym' && t.v === '{') { const x = s.next(); s.expectSym('}'); return x; } return t; };
      const n = readGroup(a); const d = readGroup(s.next());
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
