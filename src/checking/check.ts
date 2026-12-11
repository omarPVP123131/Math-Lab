// Verificación de respuestas: recibe el LaTeX del alumno y la especificación del ejercicio.
// No conoce la interfaz: sólo core + contratos del dominio.
import { checkToken } from './token';
import type { AnswerSpec, CodeSpec, ProofPart } from '../domain/types';
import type { Outcome } from '../domain/practice';
import { type Ast, ParseError, parseExpr, parseExprList, parseIntervals, parseNumberAnswer, parseNExpr, parseNumberList, parsePoly, parseSetExpr, parseSetLiteral, canon, UndefinedAt } from '../core/parsing';
import type { NTarget } from '../domain/types';
import { Q } from '../core/numbers/rational';
import { equals as sameReals, sameEndpoints, subset, toTex as realsTex } from '../core/sets/intervals';
import { evaluate, sameValue, type Val } from '../core/complex/evaluate';
import { CS } from '../core/complex/complex';
import { equivalent, leaves, setTex } from '../core/sets/sets';
import { parseRegions } from './regions';
import { checkFx } from './fx';
import { checkReals } from './reals';
import { binomialIssue } from './binomial';
import { checkOutput } from './output';
import { checkNotes } from './notes';
import { checkGraph } from './graph';
import { checkEq, checkParam, checkVector } from './geometry';

/** Valores de n en los que se comparan las expresiones con potencias de n. */
export const NEXPR_SAMPLE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20];

export type Status = Outcome;
export interface CheckResult { status: Status; message: string; exact?: boolean }

// El verificador de código (con los analizadores de C, C++, Java y Python y el intérprete) es grande y solo se usa en
// «Escritura de programas»: se registra al cargar checking/code.ts, que la web descarga al abrir uno de esos
// ejercicios y el modo sin interfaz importa desde el inicio.
type CodeChecker = (spec: CodeSpec, src: string, lang: string | undefined) => CheckResult;
let codeChecker: CodeChecker | null = null;
export function setCodeChecker(f: CodeChecker): void { codeChecker = f; }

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
        let allExact = true; let extra = 0; let dup = 0;
        for (const v of vals) {
          const idx = left.findIndex(t => sameValue(v, t).equal);
          if (v.ex === null) allExact = false;
          if (idx >= 0) left.splice(idx, 1);
          else if (spec.targets.some(t => sameValue(v, t).equal)) dup++; // valor correcto escrito dos veces
          else extra++;
        }
        if (dup && !extra) return { status: 'partial', message: `Repetiste ${dup === 1 ? 'un valor' : 'valores'}: escribe cada uno una sola vez${spec.form === 'any' ? ', aunque la raíz sea múltiple' : ''}.${left.length ? ` Además, ${left.length === 1 ? 'falta' : 'faltan'} ${n(left.length, 'solución', 'soluciones')}.` : ''}`, exact: allExact };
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
      case 'number': {
        const q = parseNumberAnswer(inputs.main ?? '');
        if (q.eq(spec.value)) return { status: 'correct', message: '¡Correcto!', exact: true };
        const trap = spec.traps?.find(t => t.value.eq(q));
        if (trap) return { status: 'wrong', message: `No es correcto. ${trap.message}`, exact: true };
        // Un decimal muy cercano a una fracción periódica: se pide el valor exacto.
        const v = spec.value.toNumber(), x = q.toNumber();
        if (!terminates(spec.value) && Math.abs(x - v) <= 0.01 * Math.max(1, Math.abs(v)))
          return { status: 'wrong', message: 'Te acercas, pero se pide el valor exacto: escríbelo como fracción.', exact: true };
        return { status: 'wrong', message: `No es correcto. ${spec.wrong ?? 'Revisa tus operaciones.'}`, exact: true };
      }
      case 'poly': {
        const v = spec.variable;
        const got = parsePoly(inputs.main ?? '', v);
        if (got.equals(spec.target)) {
          if (spec.expanded && hasGroupWith(inputs.main ?? '', v))
            return { status: 'wrong', message: 'Es la misma expresión, pero se pide **desarrollada**: escribe la suma de términos, sin paréntesis que contengan la variable.', exact: true };
          return { status: 'correct', message: '¡Correcto!', exact: true };
        }
        const trap = spec.traps?.find(t => t.value.equals(got));
        if (trap) return { status: 'wrong', message: `No es correcto. ${trap.message}`, exact: true };
        if (got.isConst() && !spec.target.isConst()) return { status: 'wrong', message: `No es correcto: la expresión debe depender de $${v}$.`, exact: true };
        if (got.degree !== spec.target.degree) return { status: 'wrong', message: `No es correcto: la expresión buscada es de grado ${spec.target.degree} en $${v}$ y la tuya es de grado ${Math.max(got.degree, 0)}.`, exact: true };
        // Primer valor de la variable en el que difieren: un contraejemplo concreto.
        for (let k = 1; k <= spec.target.degree + 2; k++) {
          const a = got.eval(Q.of(k)), b = spec.target.eval(Q.of(k));
          if (!a.eq(b)) {
            const name = spec.seq ? `$${spec.seq}_{${k}} = ${b.tex()}$` : `debe dar $${b.tex()}$`;
            return { status: 'wrong', message: `No es correcto: para $${v} = ${k}$ tu expresión da $${a.tex()}$, pero ${name}.`, exact: true };
          }
        }
        return { status: 'wrong', message: 'No es correcto. Revisa tus operaciones.', exact: true };
      }
      case 'nexpr': {
        // Se comparan los valores exactos en n = 1, …, 10, 15 y 20 (véase docs/verificacion.md).
        const v = spec.variable, got = parseNExpr(inputs.main ?? '', v);
        const vals = NEXPR_SAMPLE.map(k => { try { return got.at(k); } catch (e) { if (e instanceof UndefinedAt) return null; throw e; } });
        const matches = (f: NTarget) => NEXPR_SAMPLE.every((k, i) => vals[i]?.eq(f.eval(k)));
        if (matches(spec.target)) return { status: 'correct', message: '¡Correcto!', exact: true };
        const trap = spec.traps?.find(t => matches(t.value));
        if (trap) return { status: 'wrong', message: `No es correcto. ${trap.message}`, exact: true };
        const undef = NEXPR_SAMPLE.find((_, i) => vals[i] === null);
        if (undef !== undefined) return { status: 'wrong', message: `No es correcto: tu expresión no está definida para $${v} = ${undef}$ (divide entre cero).`, exact: true };
        const i = NEXPR_SAMPLE.findIndex((k, j) => !vals[j]!.eq(spec.target.eval(k)));
        const k = NEXPR_SAMPLE[i], b = spec.target.eval(k);
        const name = spec.seq ? `$${spec.seq}_{${k}} = ${b.tex()}$` : `debe dar $${b.tex()}$`;
        return { status: 'wrong', message: `No es correcto: para $${v} = ${k}$ tu expresión da $${vals[i]!.tex()}$, pero ${name}.`, exact: true };
      }
      case 'sequence': {
        const got = parseNumberList(inputs.main ?? '');
        const want = spec.values;
        if (got.length !== want.length) return { status: 'wrong', message: `Se ${want.length === 1 ? 'espera 1 número' : `esperan ${want.length} números`} y ${got.length === 1 ? 'escribiste 1' : `escribiste ${got.length}`}.`, exact: true };
        const bad = want.map((w, i) => (w.eq(got[i]) ? -1 : i)).filter(i => i >= 0);
        if (!bad.length) return { status: 'correct', message: '¡Correcto!', exact: true };
        const key = (xs: Q[]) => xs.map(String).sort().join('|');
        if (key(got) === key(want)) return { status: 'partial', message: 'Son los números correctos, pero no en el orden que pide el enunciado.', exact: true };
        const ord = bad.map(i => `${i + 1}.º`);
        const which = ord.length === 1 ? `el ${ord[0]} número no es correcto` : `${ord.length === want.length ? 'ninguno es correcto' : `los números ${ord.slice(0, -1).join(', ')} y ${ord[ord.length - 1]} no son correctos`}`;
        return { status: bad.length < want.length ? 'partial' : 'wrong', message: `${bad.length < want.length ? 'Vas bien, pero ' : 'No es correcto: '}${which}.`, exact: true };
      }
      case 'fx': return checkFx(spec, inputs.main ?? '');
      case 'reals': return checkReals(spec, inputs.main ?? '');
      case 'vector': return checkVector(spec, inputs.main ?? '');
      case 'eq': return checkEq(spec, inputs.main ?? '');
      case 'param': return checkParam(spec, inputs.main ?? '');
      case 'choice':
        return inputs.choice === spec.correct ? { status: 'correct', message: '¡Correcto!' } : { status: 'wrong', message: 'No es correcto. Mira la solución para ver por qué.' };
      case 'output': return checkOutput(spec, inputs.main ?? '');
      case 'token': return checkToken(spec, inputs.main ?? '');
      case 'notes': return checkNotes(spec, inputs.main ?? '');
      case 'graph': return checkGraph(spec, inputs.main ?? '');
      case 'code': return codeChecker ? codeChecker(spec, inputs.main ?? '', inputs.lang) : { status: 'error', message: 'El verificador de código todavía se está descargando. Inténtalo de nuevo en un momento.' };
      case 'proof': return checkProof(spec.parts, inputs, spec.multi);
    }
  } catch (err) {
    if (err instanceof ParseError) return { status: 'error', message: err.message };
    return { status: 'error', message: 'No pude interpretar tu respuesta: ' + (err as Error).message };
  }
}

/** ¿Tiene el racional una expresión decimal finita? (denominador de la forma 2^a·5^b) */
function terminates(q: Q): boolean {
  let d = q.d; while (d % 2n === 0n) d /= 2n; while (d % 5n === 0n) d /= 5n; return d === 1n;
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


/** ¿Hay algún paréntesis cuyo contenido incluya la variable? (p. ej. «(2x - 3)^4» o «x(x + 1)»). */
export function hasGroupWith(latex: string, v: string): boolean {
  const src = latex.replace(/\\left|\\right/g, '');
  const open: number[] = [];
  for (let i = 0; i < src.length; i++) {
    if (src[i] === '(' || src[i] === '[') open.push(i);
    else if ((src[i] === ')' || src[i] === ']') && open.length) {
      const j = open.pop()!;
      if (new RegExp(`(^|[^a-zA-Z\\\\])${v}(?![a-zA-Z])`).test(src.slice(j + 1, i))) return true;
    }
  }
  return false;
}

/**
 * Demostración por partes: cada parte se califica con su propio tipo de respuesta. Es correcta si lo
 * son todas; si solo lo son algunas, es parcial y el mensaje dice qué parte falla y por qué.
 */
function checkProof(parts: ProofPart[], inputs: Record<string, string>, multi = false): CheckResult {
  // Una parte sin responder no se califica (ni cuenta como intento): se pide completarla.
  const missing = parts.filter(p => !(inputs[p.key] ?? '').trim());
  if (missing.length) return { status: 'error', message: `Falta completar: ${missing.map(p => p.title.toLowerCase()).join(', ')}.` };
  const results = parts.map(p => ({ part: p, r: check(p.spec, p.spec.kind === 'choice' ? { choice: inputs[p.key] } : { main: inputs[p.key] }) }));
  const exact = results.every(x => x.r.exact !== false);
  // Si alguna parte no se puede leer, se avisa solo de eso: es un error de escritura, no de contenido.
  const unreadable = results.filter(x => x.r.status === 'error');
  if (unreadable.length) return { status: 'error', message: unreadable.map(x => `**${x.part.title}:** ${x.r.message}`).join('\n\n') };
  const ok = results.filter(x => x.r.status === 'correct');
  if (ok.length === parts.length) return { status: 'correct', message: multi ? '¡Correcto! Todas las partes son correctas.' : '¡Correcto! La demostración está completa.', exact };
  const lines = results.filter(x => x.r.status !== 'correct').map(x => `**${x.part.title}:** ${x.r.message}`);
  const head = ok.length ? `${ok.length} de ${parts.length} partes son correctas.` : 'Ninguna parte es correcta todavía.';
  return { status: ok.length ? 'partial' : 'wrong', message: [head, ...lines].join('\n\n'), exact };
}
