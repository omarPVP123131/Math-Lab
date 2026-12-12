// Piezas comunes de Introducción a la programación (desde 0.55.0). Todo programa se arma con el mismo árbol de
// sintaxis de Programación 1 (lang.ts): de él salen el pseudocódigo (forma principal en esta materia), las
// versiones en C, C++, Java, Python y Rust, la salida oficial (el intérprete) y el rastreo paso a paso.
import type { CodeListing, Exercise, FlowSpec, ProofPart, Step, TableSpec } from '../types';
import type { Rng } from '../rng';
import { listing, listingOf, run, valStr, type Expr, type Program, type RunResult, type Stmt } from '../programming/lang';
import { emitPseudo, ps, pseudoTexts } from '../programming/pseudo';
import { Q } from '../../core/numbers/rational';
import { c, choiceSpec, execStep, outputTex, type Base } from '../programming/shared';

export { c, type Base };

/** Texto seguro dentro de \text{…} de KaTeX. */
export const texSafe = (s: string) => s.replace(/[`{}\\]/g, '').replace(/·/g, '|').replace(/([%&#_$])/g, '\\$1');

/** Listado del programa en pseudocódigo y en los cinco lenguajes; `input`: lo que se escribe en el teclado. */
export function introListing(body: Stmt[] | Program, name: string, input?: number[]): CodeListing {
  const o = { ps: name, ...(input ? { input } : {}) };
  const l = Array.isArray(body) ? listing(body, true, o) : listingOf(body, o);
  if (l.ps === undefined) throw new Error(`el programa ${name} no tiene pseudocódigo`);
  return l;
}

/** Pseudocódigo de una instrucción suelta (una o varias líneas, sin sangría de algoritmo). */
export const psOf = (s: Stmt): string => emitPseudo({ funcs: [], main: [s] }, false);
/** Pseudocódigo de una instrucción en una sola línea (las de varias líneas se unen con « · »). */
export const psLine = (s: Stmt): string => psOf(s).split('\n').map(l => l.trim()).join(' · ');

/** «el usuario escribe 7», «el usuario escribe 7 y luego 3», «… 7, 3 y luego 9». */
export function typed(input: number[]): string {
  if (!input.length) return 'el usuario no escribe nada';
  const xs = input.map(x => c(String(x)));
  return `el usuario escribe ${xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} y luego ${xs[xs.length - 1]}`}`;
}

/** Variables declaradas (Definir) en el orden en que aparecen. */
export function declared(body: Stmt[]): string[] {
  const out: string[] = [];
  for (const s of body) if (s.k === 'decl') for (const x of s.vars) if (!out.includes(x.name)) out.push(x.name);
  return out;
}

/**
 * Tabla de valores de un algoritmo sin funciones: una fila por instrucción del algoritmo principal (las de
 * varias líneas, como un Si o un ciclo, cuentan como una), con el valor de cada variable después de ejecutarla
 * y lo que lleva escrito la pantalla. Se obtiene ejecutando el algoritmo hasta esa instrucción.
 */
export function valueTable(body: Stmt[], input: number[], vars = declared(body), screen = true): TableSpec {
  const rows: string[][] = [];
  for (let k = 0; k < body.length; k++) {
    const s = body[k];
    const r = run(body.slice(0, k + 1), { input });
    const prev = k ? run(body.slice(0, k), { input }).out : '';
    const shown = r.out.slice(prev.length);
    const head = s.k === 'if' ? `Si ${ps(s.c)} Entonces … FinSi` : psLine(s);
    rows.push([c(head), ...vars.map(n => (r.env.has(n) ? valStr(r.env.get(n)) : '—')), ...(screen ? [shown ? c(shown.replace(/\n/g, '↵')) : '—'] : [])]);
  }
  return { head: ['Instrucción', ...vars.map(c), ...(screen ? ['Pantalla'] : [])], rows };
}

/** Ejercicio «¿qué escribe el algoritmo?» con datos que el usuario escribe en el teclado. */
export function followExercise(base: Base, o: {
  prompt: string; body: Stmt[] | Program; name: string; input: number[]; given?: string[]; hints: string[];
  steps: (r: RunResult) => Step[]; traps?: { expected: string; message: string }[];
}): Exercise {
  const r = run(o.body, { input: o.input });
  if (!r.out.trim()) throw new Error('algoritmo sin salida');
  const expected = r.out.replace(/\n+$/, '');
  const norm = (x: string) => x.replace(/[ \t]+$/gm, '').replace(/\n+$/, '');
  const seen = new Set([norm(expected)]);
  const traps = (o.traps ?? []).filter(t => { const k = norm(t.expected); if (!k.trim() || seen.has(k)) return false; seen.add(k); return true; });
  const code = introListing(o.body, o.name, o.input);
  return {
    ...base,
    prompt: o.prompt,
    ...(o.given ? { given: o.given } : {}),
    code,
    answer: { kind: 'output', expected, label: 'Lo que escribe en pantalla', ...(traps.length ? { traps } : {}) },
    answerTex: outputTex(expected),
    hints: o.hints,
    steps: [...o.steps(r), ...execStep(code)],
  };
}

/** Salida (lo que queda en pantalla) de un programa con esos datos, o null si el programa falla. */
export function outOf(body: Stmt[] | Program, input: number[]): string | null {
  try { return run(body, { input }).out.replace(/\n+$/, ''); } catch { return null; }
}

/** Ejercicio «¿qué valor tiene cada variable al terminar?» con el listado en pseudocódigo (desde 0.56.0). */
export function introValues(base: Base, o: { prompt: string; body: Stmt[]; name: string; input?: number[]; parts: ProofPart[]; given?: string[]; hints: string[]; steps: Step[] }): Exercise {
  const code = introListing(o.body, o.name, o.input);
  return {
    ...base,
    prompt: o.prompt,
    ...(o.given ? { given: o.given } : {}),
    code,
    answer: { kind: 'proof', parts: o.parts, multi: true },
    answerTex: `\\begin{aligned}${o.parts.map(p => `&\\texttt{${p.key}} = ${p.answerTex}`).join(' \\\\ ')}\\end{aligned}`,
    hints: o.hints,
    steps: [...o.steps, ...execStep(code)],
  };
}

/** Líneas de un fragmento de pseudocódigo como datos del enunciado: «**1.** `Leer a`». */
export const numberedLines = (lines: string[]): string[] => lines.map((l, i) => `**${i + 1}.** ${c(l)}`);

// ── Desde 0.57.0 (Unidad 3) ───────────────────────────────────────────────────────

/** Valor entero de una expresión con variables enteras (las condiciones dan 1 o 0; la división es entera, como trunc). */
export function evI(e: Expr, env: ReadonlyMap<string, number>): number {
  switch (e.k) {
    case 'lit': return Number(e.v.n) / Number(e.v.d);
    case 'var': { const x = env.get(e.name); if (x === undefined) throw new Error(`evI: ${e.name} sin valor`); return x; }
    case 'neg': return -evI(e.a, env);
    case 'not': return evI(e.a, env) ? 0 : 1;
    case 'bin': {
      const a = evI(e.a, env);
      if (e.op === '&&') return a && evI(e.b, env) ? 1 : 0;
      if (e.op === '||') return a || evI(e.b, env) ? 1 : 0;
      const b = evI(e.b, env);
      switch (e.op) {
        case '+': return a + b; case '-': return a - b; case '*': return a * b;
        case '/': if (!b) throw new Error('evI: división entre 0'); return Math.trunc(a / b);
        case '%': if (!b) throw new Error('evI: división entre 0'); return a % b;
        case '<': return +(a < b); case '<=': return +(a <= b); case '>': return +(a > b); case '>=': return +(a >= b);
        case '==': return +(a === b); case '!=': return +(a !== b);
      }
    }
  }
  throw new Error(`evI: expresión ${e.k}`);
}
export const tf = (b: boolean | number) => (b ? 'Verdadero' : 'Falso');
/** «a», «a y b», «a, b y c». */
export const list = (xs: string[]) => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);

const CHOICE_IDS = ['a', 'b', 'c', 'd'];
/** Opción múltiple (3 o 4 opciones distintas, revueltas salvo `keepOrder`). */
export function introChoice(r: Rng, base: Base, o: { prompt: string; given?: string[]; correct: string; wrongs: string[]; hints: string[]; steps: Step[]; tex?: string; keepOrder?: boolean; flow?: FlowSpec; code?: CodeListing }): Exercise {
  const labels = [o.correct, ...o.wrongs.filter((w, i) => w !== o.correct && o.wrongs.indexOf(w) === i)].slice(0, 4);
  if (labels.length < 3) throw new Error(`${base.type}: pocas opciones`);
  const sh = o.keepOrder ? [...labels].sort() : r.shuffle(labels);
  return {
    ...base, prompt: o.prompt, ...(o.given ? { given: o.given } : {}), ...(o.flow ? { flow: o.flow } : {}), ...(o.code ? { code: o.code } : {}),
    answer: choiceSpec(sh.map((label, i) => ({ id: CHOICE_IDS[i], label })), CHOICE_IDS[sh.indexOf(o.correct)]),
    // Una opción que es código se muestra en monoespaciado, como en las opciones.
    answerTex: o.tex ?? (/^`[^`]+`$/.test(o.correct) ? `\\texttt{${texSafe(o.correct)}}` : `\\text{${texSafe(o.correct)}}`),
    hints: o.hints, steps: o.steps,
  };
}

/** Una decisión en el camino que sigue un algoritmo: la condición (o la expresión del Segun), con los valores y el resultado. */
export interface Decision { s: Stmt; cond: string; withValues: string; vars: [string, number][]; value: boolean | null; caseLabel?: string }
/** Expresión con cada variable cambiada por su valor. */
function substI(e: Expr, env: ReadonlyMap<string, number>): Expr {
  if (e.k === 'var' && env.has(e.name)) { const x = env.get(e.name)!; return { k: 'lit', t: 'int', v: Q.of(x) }; }
  if (e.k === 'bin') return { ...e, a: substI(e.a, env), b: substI(e.b, env) };
  if (e.k === 'not' || e.k === 'neg') return { ...e, a: substI(e.a, env) };
  return e;
}
const varsIn = (e: Expr): string[] => (e.k === 'var' ? [e.name] : e.k === 'bin' ? [...new Set([...varsIn(e.a), ...varsIn(e.b)])] : e.k === 'not' || e.k === 'neg' ? varsIn(e.a) : []);
/**
 * Camino que sigue un algoritmo con decisiones (sin ciclos) con esos datos: las instrucciones que se ejecutan
 * (para resaltarlas en el diagrama) y cada decisión con su resultado.
 */
export function pathOf(body: Stmt[], input: number[]): { executed: Set<Stmt>; decisions: Decision[] } {
  const executed = new Set<Stmt>(), decisions: Decision[] = [], done: Stmt[] = [];
  const t = pseudoTexts(body);
  const envNow = (): Map<string, number> => {
    const env = run(done, { input }).env, out = new Map<string, number>();
    for (const [k, x] of env) out.set(k, x.t === 'bool' ? +x.b : Number(x.v.n) / Number(x.v.d));
    return out;
  };
  const walk = (ss: Stmt[]) => {
    for (const s of ss) {
      executed.add(s);
      if (s.k === 'if') {
        const env = envNow(), value = !!evI(s.c, env);
        decisions.push({ s, cond: t.expr(s.c), withValues: t.expr(substI(s.c, env)), vars: varsIn(s.c).map(n => [n, env.get(n)!]), value });
        walk(value ? s.then : s.els ?? []);
      } else if (s.k === 'switch') {
        const env = envNow(), x = evI(s.e, env);
        const cs = s.cases.find(c => c.labels.includes(x)) ?? s.cases.find(c => c.dflt);
        decisions.push({ s, cond: t.expr(s.e), withValues: String(x), vars: varsIn(s.e).map(n => [n, env.get(n)!]), value: null, caseLabel: cs ? (cs.dflt ? 'De Otro Modo' : cs.labels.join(', ')) : undefined });
        if (cs) walk(cs.body.filter(b => b.k !== 'break'));
      } else if (s.k === 'break') { /* fin del caso */ } else done.push(s);
    }
  };
  walk(body);
  return { executed, decisions };
}
/** Explicación de una decisión: «¿cal >= 6? Con cal = 7: 7 >= 6 es Verdadero, así que se sigue por Sí». */
export function decisionText(d: Decision): string {
  const at = d.vars.length ? `Con ${list(d.vars.map(([n, x]) => c(`${n} = ${x}`)))}: ` : '';
  if (d.value === null) return `${c(`Segun ${d.cond}`)}: ${at}vale ${c(d.withValues)}, así que se va al caso ${c(d.caseLabel ?? '—')}.`;
  return `${c(`¿${d.cond}?`)} ${at}${c(d.withValues)} es ${tf(d.value)}, así que se sigue por **${d.value ? 'Sí' : 'No'}**${d.value ? '' : ' (la rama SiNo)'}.`;
}

/** Un contraejemplo por opción equivocada, cada uno en su paso (una tabla no cabe en el celular con
 *  condiciones largas). `rows`: [opción, por qué falla]. */
export function counterSteps(intro: string, rows: string[][]): Step[] {
  return rows.map(([o, why], i) => ({ text: `${i ? '' : `${intro} `}${o} no: ${why.charAt(0).toLowerCase()}${why.slice(1)}` }));
}
