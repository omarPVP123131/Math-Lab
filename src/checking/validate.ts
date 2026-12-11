// Validación sintáctica en vivo (sin calificar): ¿se puede interpretar lo que escribió el alumno?
import { tokenProblem } from './token';
import { parseHandles } from './graph';
import type { AnswerSpec } from '../domain/types';
import { ParseError, parseExpr, parseExprList, parseIntervals, parseNumberAnswer, parseNExpr, parseNumberList, parsePoly, parseSetExpr, parseSetLiteral } from '../core/parsing';
import { evaluate } from '../core/complex/evaluate';
import { parseRegions } from './regions';
import { parseFx } from '../core/real/fx';
import { parseReals } from '../core/real/reals';
import { parseNotes } from '../core/music/theory';
import { parseEquations, parseParam, parseTuple } from '../core/geometry/geo';
import { splitAlternatives, stripPlane } from './geometry';

export type Validation = { ok: true } | { ok: false; message: string } | { ok: null };

/** `field` es la clave del campo ('main', 'r', 't'). */
export function validateField(spec: AnswerSpec, field: string, latex: string): Validation {
  if (!latex.trim()) return { ok: null };
  try {
    switch (spec.kind) {
      case 'complex': evaluate(parseExpr(latex)); break;
      case 'complexList': parseExprList(latex).forEach(evaluate); break;
      case 'polar': evaluate(parseExpr(latex)); break;
      case 'roots': field === 't' ? parseExprList(latex).forEach(evaluate) : evaluate(parseExpr(latex)); break;
      case 'setLiteral': parseSetLiteral(latex); break;
      case 'setExpr': parseSetExpr(latex); break;
      case 'regions': parseRegions(spec.vars, latex); break;
      case 'interval': parseIntervals(latex); break;
      case 'integer': case 'number': parseNumberAnswer(latex); break;
      case 'poly': parsePoly(latex, spec.variable); break;
      case 'nexpr': parseNExpr(latex, spec.variable); break;
      case 'sequence': parseNumberList(latex); break;
      case 'fx': parseFx(latex, spec.variable, spec.upToConstant); break;
      case 'reals': parseReals(latex); break;
      case 'vector': parseTuple(latex, spec.target.length); break;
      case 'eq': splitAlternatives(latex).forEach(a => { const s = stripPlane(spec, a); parseEquations(typeof s === 'string' ? s : a.replace(/,.*$/, ''), spec.vars); }); break;
      case 'param': parseParam(latex, spec.vars); break;
      case 'choice': return { ok: null };
      // Cualquier texto es una salida posible: solo se califica al enviarla.
      case 'output': return { ok: true };
      case 'token': { const m = tokenProblem(spec, latex); return m ? { ok: false, message: m } : { ok: true }; }
      case 'graph': {
        try { parseHandles(latex); return { ok: true }; } catch (e) { return { ok: false, message: (e as Error).message }; }
      }
      case 'notes': {
        try { parseNotes(latex); return { ok: true }; } catch (e) { return { ok: false, message: (e as Error).message }; }
      }
      // El código se lee al verificar (los errores llevan línea y columna).
      case 'code': return { ok: null };
      case 'proof': {
        const part = spec.parts.find(p => p.key === field);
        return part && part.spec.kind !== 'choice' ? validateField(part.spec, 'main', latex) : { ok: null };
      }
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, message: e instanceof ParseError ? e.message : 'Expresión no válida' };
  }
}
