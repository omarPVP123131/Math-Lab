// Verificación de respuestas: recibe el LaTeX del alumno y la especificación del ejercicio.
// No conoce la interfaz: sólo core + contratos del dominio.
import type { AnswerSpec } from '../domain/types';
import type { Outcome } from '../domain/practice';
import { type Ast, ParseError, parseExpr, parseExprList, parseIntervals, parseNumberAnswer, parseSetExpr, parseSetLiteral, canon } from '../core/parsing';
import { equals as sameReals, sameEndpoints, subset, toTex as realsTex } from '../core/sets/intervals';
import { evaluate, sameValue, type Val } from '../core/complex/evaluate';
import { CS } from '../core/complex/complex';
import { equivalent, leaves, setTex } from '../core/sets/sets';
import { parseRegions } from './regions';
import { binomialIssue } from './binomial';

export type Status = Outcome;
export interface CheckResult { status: Status; message: string; exact?: boolean }

function evalSafe(a: Ast): Val { return evaluate(a); }

/** «1 solución», «3 soluciones». */
const n = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;

export function check(spec: AnswerSpec, inputs: Record<string, string>): CheckResult {
  try {
    switch (spec.kind) {
      case 'complex': {
        const src = inputs.main ?? '';
        const ast = parseExpr(src);
        const v = evalSafe(ast);
        const { equal, exact } = sameValue(v, spec.target);
        if (!equal) return { status: 'wrong', message: 'El valor no es correcto. Revisa tus operaciones.', exact };
        if (spec.form === 'binomial') {
          const issue = binomialIssue(ast);
          if (issue) return { status: 'partial', message: `El valor es correcto, pero falta expresarlo en forma binómica. ${issue}`, exact };
        }
        return { status: 'correct', message: '¡Correcto!', exact };
      }
      case 'complexList': {
        const asts = parseExprList(inputs.main ?? '');
        const vals = asts.map(evalSafe);
        const left = [...spec.targets];
        let allExact = true; let extra = 0;
        for (const v of vals) {
          const idx = left.findIndex(t => sameValue(v, t).equal);
          if (v.ex === null) allExact = false;
          if (idx >= 0) left.splice(idx, 1); else extra++;
        }
        if (!left.length && !extra) {
          const issue = asts.map(binomialIssue).find(Boolean);
          if (spec.form === 'binomial' && issue) return { status: 'partial', message: `Las soluciones son correctas, pero exprésalas en forma $a+bi$. ${issue}`, exact: allExact };
          return { status: 'correct', message: '¡Correcto! Encontraste todas las soluciones.', exact: allExact };
        }
        if (left.length < spec.targets.length && !extra) return { status: 'partial', message: `Vas bien, pero ${left.length === 1 ? 'falta' : 'faltan'} ${n(left.length, 'solución', 'soluciones')}.`, exact: allExact };
        if (left.length < spec.targets.length) return { status: 'partial', message: `Algunas soluciones son correctas, pero ${extra === 1 ? 'una no lo es' : `${extra} no lo son`}.`, exact: allExact };
        return { status: 'wrong', message: 'Ninguna de las soluciones es correcta.', exact: allExact };
      }
      case 'polar': {
        const rv = evalSafe(parseExpr(inputs.r ?? ''));
        const tv = evalSafe(parseExpr(inputs.t ?? ''));
        const rOk = sameValue(rv, new CS(spec.r, CS.ZERO.im)).equal;
        if (Math.abs(tv.n.im) > 1e-12) return { status: 'error', message: 'El argumento debe ser un número real (en radianes).' };
        const tOk = angleEq(tv.n.re, spec.t.toNumber() * Math.PI);
        if (rOk && tOk) return { status: 'correct', message: '¡Correcto!', exact: !!rv.ex };
        if (rOk) return { status: 'partial', message: 'El módulo es correcto, pero el argumento no. ¿Revisaste el cuadrante?' };
        if (tOk) return { status: 'partial', message: 'El argumento es correcto, pero el módulo no.' };
        return { status: 'wrong', message: 'Ni el módulo ni el argumento son correctos.' };
      }
      case 'roots': {
        const rv = evalSafe(parseExpr(inputs.r ?? ''));
        const rOk = sameValue(rv, new CS(spec.r, CS.ZERO.im)).equal;
        const ts = parseExprList(inputs.t ?? '').map(a => evalSafe(a).n);
        if (ts.some(t => Math.abs(t.im) > 1e-12)) return { status: 'error', message: 'Los argumentos deben ser reales (radianes).' };
        const left = spec.ts.map(t => t.toNumber() * Math.PI);
        let extra = 0;
        for (const t of ts) { const idx = left.findIndex(x => angleEq(t.re, x)); if (idx >= 0) left.splice(idx, 1); else extra++; }
        const tOk = !left.length && !extra;
        if (rOk && tOk) return { status: 'correct', message: '¡Correcto! Tienes las ' + spec.ts.length + ' raíces.' };
        const parts: string[] = [];
        parts.push(rOk ? 'El módulo es correcto.' : 'El módulo no es correcto.');
        if (!tOk) parts.push(left.length && !extra ? `${left.length === 1 ? 'Falta' : 'Faltan'} ${n(left.length, 'argumento', 'argumentos')}.` : extra ? `${extra === 1 ? 'Un argumento no corresponde' : `${extra} argumentos no corresponden`} a ninguna raíz${left.length ? ` y ${left.length === 1 ? 'falta 1' : `faltan ${left.length}`}` : ''}.` : '');
        else parts.push('Los argumentos son correctos.');
        return { status: rOk || ts.length - extra > 0 ? 'partial' : 'wrong', message: parts.join(' ') };
      }
      case 'setLiteral': {
        const v = parseSetLiteral(inputs.main ?? '');
        const c = canon(v);
        if (c === spec.canon) return { status: 'correct', message: '¡Correcto!', exact: true };
        const want = spec.canon.slice(1, -1), got = c.slice(1, -1);
        const ws = splitCanon(want), gs = splitCanon(got);
        const missing = ws.filter(x => !gs.includes(x)).length, extras = gs.filter(x => !ws.includes(x)), extra = extras.length;
        const [one, many] = spec.noun ?? ['elemento', 'elementos'];
        const given = spec.known ? extras.filter(x => spec.known!.includes(x)).length : 0;
        const note = given ? ` ${given === extra ? (extra === 1 ? 'El que sobra ya está' : 'Los que sobran ya están') : `${given === 1 ? 'Uno de los que sobran ya está' : `${given} de los que sobran ya están`}`} en el enunciado: solo se piden los que hay que agregar.` : '';
        return { status: 'wrong', message: `No es correcto: ${missing ? `${missing === 1 ? 'falta' : 'faltan'} ${n(missing, one, many)}` : ''}${missing && extra ? ' y ' : ''}${extra ? `${extra === 1 ? 'sobra' : 'sobran'} ${n(extra, one, many)}` : ''}.${note}`, exact: true };
      }
      case 'setExpr': {
        const e = parseSetExpr(inputs.main ?? '');
        const vars = [...new Set([...spec.vars, ...['A', 'B', 'C'].filter(v => (inputs.main ?? '').includes(v))])].sort();
        for (const v of collectNames(e)) if (!['A', 'B', 'C', 'U'].includes(v)) return { status: 'error', message: `El conjunto ${v} no aparece en el ejercicio.` };
        const eq = equivalent(e, spec.target, vars);
        if (spec.minimal === false) {
          if (!eq) return { status: 'wrong', message: 'Tu expresión no describe esa región: compárala región por región con el diagrama.', exact: true };
          const shorter = leaves(e) > leaves(spec.target) ? ` También se puede escribir de forma más breve: $${setTex(spec.target)}$.` : '';
          return { status: 'correct', message: `¡Correcto! $${setTex(e)}$ describe la región sombreada.${shorter}`, exact: true };
        }
        if (!eq) return { status: 'wrong', message: 'Tu expresión no es equivalente a la original (compruébalo con una tabla de pertenencia).', exact: true };
        if (leaves(e) > leaves(spec.target)) return { status: 'partial', message: `Es equivalente, pero todavía se puede simplificar más (se puede escribir con ${n(leaves(spec.target), 'símbolo', 'símbolos')} de conjunto).`, exact: true };
        return { status: 'correct', message: `¡Correcto! $${setTex(e)}$ es equivalente y está simplificada.`, exact: true };
      }
      case 'regions': {
        const got = parseRegions(spec.vars, inputs.main ?? '');
        const missing = spec.shade.filter((s, i) => s && !got[i]).length;
        const extra = spec.shade.filter((s, i) => !s && got[i]).length;
        if (!missing && !extra) return { status: 'correct', message: '¡Correcto!', exact: true };
        const parts = [extra ? `${extra === 1 ? 'sobra' : 'sobran'} ${n(extra, 'región', 'regiones')}` : '', missing ? `${missing === 1 ? 'falta' : 'faltan'} ${n(missing, 'región', 'regiones')}` : ''].filter(Boolean);
        return { status: 'wrong', message: `No es correcto: ${parts.join(' y ')}. Comprueba cada región con la expresión.`, exact: true };
      }
      case 'interval': {
        const got = parseIntervals(inputs.main ?? '');
        if (sameReals(got, spec.target)) return { status: 'correct', message: '¡Correcto!', exact: true };
        if (sameEndpoints(got, spec.target)) return { status: 'wrong', message: 'Los extremos son correctos, pero revise cuáles pertenecen al conjunto: el corchete [ ] incluye el extremo y el paréntesis ( ) lo excluye.', exact: true };
        if (subset(got, spec.target)) return { status: 'wrong', message: `No es correcto: a $${realsTex(got)}$ le faltan números que sí pertenecen al conjunto.`, exact: true };
        if (subset(spec.target, got)) return { status: 'wrong', message: `No es correcto: $${realsTex(got)}$ incluye números que no pertenecen al conjunto.`, exact: true };
        return { status: 'wrong', message: 'No es correcto. Compruebe los extremos con la gráfica o evaluando la función.', exact: true };
      }
      case 'integer': {
        const q = parseNumberAnswer(inputs.main ?? '');
        if (!q.isInt()) return { status: 'wrong', message: 'Se espera un número entero.' };
        return q.n === spec.value ? { status: 'correct', message: '¡Correcto!', exact: true } : { status: 'wrong', message: 'No es correcto. Revisa las regiones del diagrama.', exact: true };
      }
      case 'choice':
        return inputs.choice === spec.correct ? { status: 'correct', message: '¡Correcto!' } : { status: 'wrong', message: 'No es correcto. Mira la solución para ver por qué.' };
    }
  } catch (err) {
    if (err instanceof ParseError) return { status: 'error', message: err.message };
    return { status: 'error', message: 'No pude interpretar tu respuesta: ' + (err as Error).message };
  }
}

function angleEq(a: number, b: number) {
  const d = (a - b) / (2 * Math.PI);
  return Math.abs(d - Math.round(d)) < 1e-9;
}
function splitCanon(s: string): string[] {
  const out: string[] = []; let depth = 0, cur = '';
  for (const ch of s) {
    if (ch === '{' || ch === '(') depth++;
    if (ch === '}' || ch === ')') depth--;
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}
function collectNames(e: any, acc: string[] = []): string[] {
  if (e.k === 'set') acc.push(e.name); else if (e.a) { collectNames(e.a, acc); if (e.b) collectNames(e.b, acc); }
  return acc;
}
