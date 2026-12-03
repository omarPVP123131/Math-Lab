// Expresiones polinómicas en una variable (p. ej. «a_n = 4n - 1», «\frac{n(n+1)}{2}») y listas
// ordenadas de números exactos («5, 9, 13»).
import type { Q } from '../numbers/rational';
import { Poly } from '../numbers/poly';
import { type Ast, numberFromAst, parseExpr, parseExprTokens } from './expr';
import { type Tok, tokenize } from './tokenizer';
import { ParseError, rhs, splitTop } from './stream';

const MAX_DEGREE = 12;

function toPoly(a: Ast, v: string): Poly {
  switch (a.k) {
    case 'num': return Poly.const(a.v);
    case 'var':
      if (a.name === v) return Poly.X;
      throw new ParseError(`La única variable admitida es ${v} (aparece ${a.name}).`);
    case 'neg': return toPoly(a.a, v).neg();
    case 'add': return toPoly(a.a, v).add(toPoly(a.b, v));
    case 'sub': return toPoly(a.a, v).sub(toPoly(a.b, v));
    case 'mul': return toPoly(a.a, v).mul(toPoly(a.b, v));
    case 'div': {
      const den = toPoly(a.b, v);
      if (!den.isConst()) throw new ParseError(`No se puede dividir entre una expresión con ${v}: la respuesta es un polinomio en ${v}.`);
      if (!den.c.length) throw new ParseError('División entre cero.');
      return toPoly(a.a, v).scale(den.c[0].inv());
    }
    case 'pow': {
      const e = toPoly(a.b, v);
      if (!e.isConst() || !e.coef(0).isInt() || e.coef(0).sign() < 0) throw new ParseError('Los exponentes deben ser enteros no negativos.');
      const k = Number(e.coef(0).n);
      const base = toPoly(a.a, v);
      if (base.degree * k > MAX_DEGREE) throw new ParseError('El grado de la expresión es demasiado alto.');
      return base.pow(k);
    }
    // Con el índice i de una suma (sumas de Riemann), la letra i es la variable y no la unidad imaginaria.
    case 'i': if (v === 'i') return Poly.X; throw new ParseError('La respuesta es real: no lleva i.');
    case 'pi': case 'e': case 'sqrt': case 'fn': case 'abs': case 'conj':
      throw new ParseError(`Escribe un polinomio en ${v} con coeficientes exactos (enteros o fracciones).`);
    case 'pm': throw new ParseError('Escribe una sola expresión, sin ±.');
  }
}

/** Polinomio en la variable `v`. Acepta «a_n = …» (se toma el lado derecho). */
export function parsePoly(src: string, v = 'n'): Poly {
  return toPoly(parseExpr(src), v);
}

const NUM = String.raw`[-+]?\d+(?:[.,]\d+)?(?:/\d+)?`;
const SPACED = new RegExp(`^\\s*${NUM}(?:\\s+${NUM})+\\s*$`);
const CLOSE: Record<string, string> = { '(': ')', '[': ']', '\\{': '\\}' };

/** Quita un par de paréntesis, corchetes o llaves que envuelvan toda la lista: «(5, 9, 13)». */
function unwrap(ts: Tok[]): Tok[] {
  const [a, z] = [ts[0], ts[ts.length - 1]];
  if (ts.length < 2 || a.t !== 'sym' || z.t !== 'sym' || CLOSE[a.v] !== z.v) return ts;
  let depth = 0;
  for (let i = 0; i < ts.length - 1; i++) {
    const t = ts[i];
    if (t.t === 'sym' && t.v === a.v) depth++;
    else if (t.t === 'sym' && t.v === z.v && --depth === 0) return ts; // el primero cierra antes del final
  }
  return ts.slice(1, -1);
}

/**
 * Lista ordenada de números exactos separados por comas o punto y coma (decimales con punto).
 * También acepta números separados solo por espacios («5 9 13») y la lista entre paréntesis.
 */
export function parseNumberList(src: string): Q[] {
  const text = !/[,;]/.test(src) && SPACED.test(src) ? src.trim().split(/\s+/).join(', ') : src;
  const parts = splitTop(unwrap(rhs(tokenize(text))));
  if (!parts.length) throw new ParseError('Respuesta vacía');
  return parts.map(p => numberFromAst(parseExprTokens(p)));
}
