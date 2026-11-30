// Utilidades compartidas por los parsers: error, flujo de tokens, helpers.
import { Q } from '../numbers/rational';
import type { Tok } from './tokenizer';

export class ParseError extends Error {}

export class Stream {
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

export function numFromStr(v: string): Q {
  if (!v.includes('.')) return new Q(BigInt(v));
  const [a, b] = v.split('.');
  return new Q(BigInt(a + b), 10n ** BigInt(b.length));
}

/** Divide por comas/punto y coma de nivel superior. */
export function splitTop(toks: Tok[]): Tok[][] {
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
export function rhs(toks: Tok[]): Tok[] {
  let last = -1;
  toks.forEach((k, idx) => { if (k.t === 'sym' && k.v === '=') last = idx; });
  return last >= 0 ? toks.slice(last + 1) : toks;
}
