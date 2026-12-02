// Expresiones en n con potencias de exponente entero que puede depender de n (3·2ⁿ⁻¹, (1/2)ⁿ,
// 5(1 − 3ⁿ)/(1 − 3)). Se evalúan con racionales exactos para cada n concreto.
import { Q } from '../numbers/rational';
import { type Ast, parseExpr } from './expr';
import { ParseError } from './stream';

const MAX_EXP = 400;
const MAX_BITS = 4000n;

export interface NExpr { at(n: number): Q }

function bits(x: bigint) { return BigInt((x < 0n ? -x : x).toString(2).length); }

function evalAst(a: Ast, v: string, n: number): Q {
  switch (a.k) {
    case 'num': return a.v;
    case 'var':
      if (a.name === v) return Q.of(n);
      throw new ParseError(`La única variable admitida es ${v} (aparece ${a.name}).`);
    case 'neg': return evalAst(a.a, v, n).neg();
    case 'add': return evalAst(a.a, v, n).add(evalAst(a.b, v, n));
    case 'sub': return evalAst(a.a, v, n).sub(evalAst(a.b, v, n));
    case 'mul': return evalAst(a.a, v, n).mul(evalAst(a.b, v, n));
    case 'div': {
      const den = evalAst(a.b, v, n);
      if (den.isZero()) throw new UndefinedAt(n);
      return evalAst(a.a, v, n).div(den);
    }
    case 'pow': {
      const e = evalAst(a.b, v, n);
      if (!e.isInt()) throw new ParseError(`El exponente debe ser un número entero para cada ${v} (con ${v} = ${n} da ${e}).`);
      const k = Number(e.n);
      if (Math.abs(k) > MAX_EXP) throw new ParseError('El exponente es demasiado grande.');
      const b = evalAst(a.a, v, n);
      if (b.isZero() && k < 0) throw new UndefinedAt(n);
      const r = b.pow(k);
      if (bits(r.n) > MAX_BITS || bits(r.d) > MAX_BITS) throw new ParseError('El resultado es demasiado grande.');
      return r;
    }
    case 'i': throw new ParseError('La respuesta es real: no lleva i.');
    case 'pm': throw new ParseError('Escribe una sola expresión, sin ±.');
    default: throw new ParseError(`Escribe una expresión en ${v} con números exactos, operaciones y potencias.`);
  }
}

/** La expresión no está definida para ese valor de n (división entre cero). */
export class UndefinedAt extends Error {
  constructor(public n: number) { super(`No está definida para n = ${n}.`); }
}

/**
 * Analiza una expresión en `v` (acepta «a_n = …» o «S_n = …») y comprueba que se puede evaluar en
 * los primeros valores; los errores de escritura se lanzan como ParseError.
 */
export function parseNExpr(src: string, v = 'n'): NExpr {
  const ast = parseExpr(src);
  for (const n of [1, 2, 3]) { try { evalAst(ast, v, n); } catch (e) { if (!(e instanceof UndefinedAt)) throw e; } }
  return { at: n => evalAst(ast, v, n) };
}
