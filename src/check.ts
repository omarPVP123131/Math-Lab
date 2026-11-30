// Verificación de respuestas.
import { AnswerSpec } from './gen/types';
import { Ast, ParseError, containsI, parseExpr, parseExprList, parseNumberAnswer, parseSetExpr, parseSetLiteral, canon } from './math/latex';
import { evaluate, sameValue, Val } from './math/evaluate';
import { CS, angleTex } from './math/complex';
import { equivalent, leaves, setTex } from './math/sets';

export type Status = 'correct' | 'partial' | 'wrong' | 'error';
export interface CheckResult { status: Status; message: string; exact?: boolean }

/** ¿Está en forma binómica a+bi? (a lo más un término real y uno imaginario, sin funciones) */
export function binomialIssue(a: Ast): string | null {
  const terms: Ast[] = [];
  const flat = (x: Ast) => {
    if (x.k === 'add' || x.k === 'sub') { flat(x.a); flat(x.b); }
    else if (x.k === 'neg') flat(x.a);
    else terms.push(x);
  };
  flat(a);
  const bad = (x: Ast): boolean => {
    switch (x.k) {
      case 'fn': case 'e': case 'pi': case 'abs': case 'conj': return true;
      case 'num': case 'i': case 'var': return false;
      case 'sqrt': return bad(x.a);
      case 'neg': return bad(x.a);
      default: return bad((x as any).a) || bad((x as any).b);
    }
  };
  if (terms.some(bad)) return 'Evalúa las funciones (cos, sin, e, |·|, conjugado) y expresa como $a+bi$.';
  let re = 0, im = 0;
  for (const t of terms) {
    if (!containsI(t)) { re++; continue; }
    // término imaginario: i debe aparecer exactamente una vez como factor
    const countI = (x: Ast): number => {
      if (x.k === 'i') return 1;
      if (x.k === 'mul') return countI(x.a) + countI(x.b);
      if (x.k === 'div') return containsI(x.b) ? 99 : countI(x.a);
      if (x.k === 'neg') return countI(x.a);
      return containsI(x) ? 99 : 0;
    };
    if (countI(t) !== 1) return 'Simplifica: la $i$ debe aparecer una sola vez, sin potencias ni en denominadores.';
    im++;
  }
  if (re > 1 || im > 1) return 'Agrupa: debe quedar una sola parte real y una sola parte imaginaria.';
  return null;
}

function evalSafe(a: Ast): Val { return evaluate(a); }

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
        if (left.length < spec.targets.length && !extra) return { status: 'partial', message: `Vas bien, pero faltan ${left.length} solución(es).`, exact: allExact };
        if (left.length < spec.targets.length) return { status: 'partial', message: `Algunas soluciones son correctas, pero ${extra} no lo ${extra === 1 ? 'es' : 'son'}.`, exact: allExact };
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
        if (!tOk) parts.push(left.length && !extra ? `Faltan ${left.length} argumento(s).` : extra ? `${extra} argumento(s) no corresponden a ninguna raíz${left.length ? ` y faltan ${left.length}` : ''}.` : '');
        else parts.push('Los argumentos son correctos.');
        return { status: rOk || ts.length - extra > 0 ? 'partial' : 'wrong', message: parts.join(' ') };
      }
      case 'setLiteral': {
        const v = parseSetLiteral(inputs.main ?? '');
        const c = canon(v);
        if (c === spec.canon) return { status: 'correct', message: '¡Correcto!', exact: true };
        const want = spec.canon.slice(1, -1), got = c.slice(1, -1);
        const ws = splitCanon(want), gs = splitCanon(got);
        const missing = ws.filter(x => !gs.includes(x)).length, extra = gs.filter(x => !ws.includes(x)).length;
        return { status: 'wrong', message: `No es correcto: ${missing ? `faltan ${missing} elemento(s)` : ''}${missing && extra ? ' y ' : ''}${extra ? `sobran ${extra} elemento(s)` : ''}.`, exact: true };
      }
      case 'setExpr': {
        const e = parseSetExpr(inputs.main ?? '');
        const vars = [...new Set([...spec.vars, ...['A', 'B', 'C'].filter(v => (inputs.main ?? '').includes(v))])].sort();
        for (const v of collectNames(e)) if (!['A', 'B', 'C', 'U'].includes(v)) return { status: 'error', message: `El conjunto ${v} no aparece en el ejercicio.` };
        const eq = equivalent(e, spec.target, vars);
        if (!eq) return { status: 'wrong', message: 'Tu expresión no es equivalente a la original (compruébalo con una tabla de pertenencia).', exact: true };
        if (leaves(e) > leaves(spec.target)) return { status: 'partial', message: `Es equivalente, pero todavía se puede simplificar más (se puede escribir con ${leaves(spec.target)} símbolo(s) de conjunto).`, exact: true };
        return { status: 'correct', message: `¡Correcto! $${setTex(e)}$ es equivalente y está simplificada.`, exact: true };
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
void angleTex;
