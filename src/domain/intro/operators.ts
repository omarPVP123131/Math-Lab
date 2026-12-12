// Operadores y expresiones (Introducción a la programación, Unidad 2, desde 0.56.0).
//  · io-eval: el valor de una expresión aritmética en pseudocódigo, operación por operación. Básico: dos
//    operaciones con + - * donde la precedencia importa. Normal: trunc y MOD. Intermedio: con variables y
//    paréntesis. Difícil: cinco o seis operaciones con paréntesis anidados, trunc y MOD.
//  · io-logic: verdadero o falso. Básico: comparaciones (=, <>, <, >=). Normal: Y, O. Intermedio: NO, Y antes que
//    O, MOD para par o múltiplo. Difícil: la condición que dice una frase («x está entre 1 y 10»), con un
//    contraejemplo para cada opción equivocada.
//  · io-formula: de una fórmula matemática a una expresión en una línea (y al revés en Difícil): paréntesis del
//    numerador y del denominador, productos implícitos, potencias (^) y raíz (raiz).
import type { Exercise, Generator, ProofPart, Step, Trap } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { Q } from '../../core/numbers/rational';
import { bin, int, not, v, type BinOp, type Expr } from '../programming/lang';
import { ps } from '../programming/pseudo';
import { choiceSpec, numberSpec } from '../programming/shared';
import { c } from './shared';
import { texSafe } from './ipo';

type Base = ReturnType<typeof meta>;
const IDS = ['a', 'b', 'c', 'd'];
const list = (xs: string[]) => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
type Env = Map<string, number>;

/** Valor de una expresión (enteros: / trunca hacia cero y MOD toma el signo del dividendo, como en C). */
function ev(e: Expr, env: Env): number | boolean {
  switch (e.k) {
    case 'lit': return Number(e.v.n);
    case 'var': { const x = env.get(e.name); if (x === undefined) throw new Error(`sin valor: ${e.name}`); return x; }
    case 'neg': return -(ev(e.a, env) as number);
    case 'not': return !ev(e.a, env);
    case 'bin': {
      if (e.op === '&&') return (ev(e.a, env) as boolean) && (ev(e.b, env) as boolean);
      if (e.op === '||') return (ev(e.a, env) as boolean) || (ev(e.b, env) as boolean);
      const a = ev(e.a, env) as number, b = ev(e.b, env) as number;
      switch (e.op) {
        case '+': return a + b; case '-': return a - b; case '*': return a * b;
        case '/': if (b === 0) throw new Error('división entre 0'); return Math.trunc(a / b);
        case '%': if (b === 0) throw new Error('división entre 0'); return a % b;
        case '<': return a < b; case '<=': return a <= b; case '>': return a > b; case '>=': return a >= b;
        case '==': return a === b; case '!=': return a !== b;
      }
    }
  }
  throw new Error('expresión no admitida');
}
const evN = (e: Expr, env: Env) => ev(e, env) as number;
const evB = (e: Expr, env: Env) => ev(e, env) as boolean;
const tf = (b: boolean) => (b ? 'Verdadero' : 'Falso');

function choiceEx(r: Rng, base: Base, o: { prompt: string; given?: string[]; correct: string; wrongs: string[]; hints: string[]; steps: Step[]; tex?: string }): Exercise {
  const labels = [o.correct, ...o.wrongs.filter((w, i) => w !== o.correct && o.wrongs.indexOf(w) === i)].slice(0, 4);
  if (labels.length < 3) throw new Error(`${base.type}: pocas opciones`);
  const sh = r.shuffle(labels);
  return {
    ...base, prompt: o.prompt, ...(o.given ? { given: o.given } : {}),
    answer: choiceSpec(sh.map((label, i) => ({ id: IDS[i], label })), IDS[sh.indexOf(o.correct)]),
    answerTex: o.tex ?? `\\text{${texSafe(o.correct)}}`,
    hints: o.hints, steps: o.steps,
  };
}

// ── io-eval ────────────────────────────────────────────────────────────────────────────────────────

const OPP: Partial<Record<BinOp, number>> = { '+': 5, '-': 5, '*': 6, '/': 6, '%': 6 };
/** ¿El hijo va entre paréntesis en el pseudocódigo? (trunc( ) cuenta como paréntesis.) */
function inParens(parent: Extract<Expr, { k: 'bin' }>, child: Expr, right: boolean): boolean {
  if (parent.op === '/') return true;
  if (child.k !== 'bin' || child.op === '/') return false;
  const p = OPP[parent.op]!, q = OPP[child.op]!;
  return q < p || (right && q === p);
}
/**
 * Una operación: la que se haría primero a mano. Entre las que ya tienen sus dos operandos calculados, la que
 * está dentro de más paréntesis; después, la de mayor precedencia (*, / y MOD antes que + y -); y entre ellas,
 * la de más a la izquierda.
 */
function reduceOnce(e: Expr, env: Env): { e: Expr; from: string; to: string } | null {
  const cands: { node: Expr; depth: number; prec: number; ord: number }[] = [];
  let ord = 0;
  const walk = (x: Expr, depth: number) => {
    if (x.k !== 'bin') return;
    walk(x.a, depth + (inParens(x, x.a, false) ? 1 : 0));
    if (x.a.k === 'lit' && x.b.k === 'lit') cands.push({ node: x, depth: depth + (ps(x).startsWith('trunc(') ? 1 : 0), prec: OPP[x.op] ?? 0, ord: ord++ });
    walk(x.b, depth + (inParens(x, x.b, true) ? 1 : 0));
  };
  walk(e, 0);
  if (!cands.length) return null;
  cands.sort((u, w) => w.depth - u.depth || w.prec - u.prec || u.ord - w.ord);
  const node = cands[0].node;
  const val = evN(node, env);
  const repl = (x: Expr): Expr => (x === node ? int(val) : x.k === 'bin' ? { ...x, a: repl(x.a), b: repl(x.b) } : x);
  return { e: repl(e), from: ps(node), to: String(val) };
}
/** Sustituye las variables por sus valores. */
function subst(e: Expr, env: Env): Expr {
  if (e.k === 'var') return int(env.get(e.name)!);
  if (e.k === 'bin') return { ...e, a: subst(e.a, env), b: subst(e.b, env) };
  return e;
}

/** Valor «de izquierda a derecha» (sin precedencia) del texto de una expresión, respetando paréntesis y trunc(…). */
function flatValue(text: string, roundInstead = false): number | null {
  const toks = text.match(/trunc|MOD|\d+|[a-z]\w*|[-+*/()]/g) ?? [];
  let i = 0;
  const prim = (): number => {
    const t = toks[i++];
    if (t === '(') { const x = expr(); i++; return x; }
    if (t === 'trunc') { i++; const x = expr(); i++; return roundInstead ? Math.round(x) : Math.trunc(x); }
    if (t === '-') return -prim();
    if (/^\d+$/.test(t)) return Number(t);
    throw new Error('token');
  };
  const expr = (): number => {
    let x = prim();
    while (i < toks.length && toks[i] !== ')') {
      const op = toks[i++], y = prim();
      x = op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : x % y;
    }
    return x;
  };
  try { const x = expr(); return Number.isInteger(x) ? x : null; } catch { return null; }
}

function opsOf(e: Expr): BinOp[] { return e.k === 'bin' ? [e.op, ...opsOf(e.a), ...opsOf(e.b)] : []; }

/** Árbol al azar con `n` operaciones. */
function randTree(r: Rng, n: number, ops: BinOp[], leaf: () => Expr, divisor: () => Expr): Expr {
  if (n === 0) return leaf();
  const op = r.pick(ops);
  if (op === '/' || op === '%') return bin(op, randTree(r, n - 1, ops, leaf, divisor), divisor());
  const k = r.int(0, n - 1);
  return bin(op, randTree(r, k, ops, leaf, divisor), randTree(r, n - 1 - k, ops, leaf, divisor));
}

/** Todos los valores intermedios dentro de rango; las divisiones y residuos, con dividendo no negativo. */
function okValues(e: Expr, env: Env, allowNeg: boolean): boolean {
  if (e.k !== 'bin') return true;
  if (!okValues(e.a, env, allowNeg) || !okValues(e.b, env, allowNeg)) return false;
  let x: number;
  try { x = evN(e, env); } catch { return false; }
  if (Math.abs(x) > 500 || (!allowNeg && x < 0)) return false;
  // Divisiones y residuos con dividendo no negativo y mayor que el divisor; sin MOD encadenados.
  if ((e.op === '/' || e.op === '%') && (evN(e.a, env) < evN(e.b, env) || evN(e.b, env) <= 1)) return false;
  if ((e.op === '%' || e.op === '/') && e.a.k === 'bin' && e.a.op === '%') return false;
  if (e.op === '%' && x === 0) return false;
  // Nada de operar una variable consigo misma (n / n, x - x).
  if (e.a.k === 'var' && e.b.k === 'var' && e.a.name === e.b.name) return false;
  return true;
}

/** Texto de una expresión con los negativos que quedan después de un operador entre paréntesis: 21 + (-2) * 3. */
const pn = (x: Expr | string) => (typeof x === 'string' ? x : ps(x)).replace(/([-+*/] |MOD )-(\d+)/g, '$1(-$2)');

function evalEx(r: Rng, base: Base, d: number): Exercise {
  for (let tries = 0; ; tries++) {
    const names = r.pick([['a', 'b', 'c'], ['x', 'y', 'z'], ['m', 'n', 'p']]);
    const env: Env = new Map(d >= 2 ? names.map(n => [n, r.int(d === 3 ? 2 : 1, d === 3 ? 25 : 15)] as [string, number]) : []);
    const useVars = d >= 2;
    const leaf = () => (useVars && r.bool(0.6) ? v(r.pick(names)) : int(r.int(1, d === 0 ? 9 : 20)));
    const divisor = () => (d === 3 && r.bool(0.3) ? v(r.pick(names)) : int(r.int(2, 9)));
    const n = [2, 3, 4, r.int(5, 6)][d];
    const ops: BinOp[] = d === 0 ? ['+', '-', '*'] : ['+', '-', '*', '/', '%'];
    const e = randTree(r, n, ops, leaf, divisor);
    const os = opsOf(e);
    if (d >= 1 && !os.some(o => o === '/' || o === '%')) continue;
    if (d >= 1 && !os.some(o => o === '+' || o === '-' || o === '*')) continue;
    if (!okValues(e, env, d >= 2)) continue;
    if (useVars && !names.some(nm => new RegExp(`\\b${nm}\\b`).test(ps(e)))) continue;
    const text = ps(e);
    if (text.length > (d === 3 ? 46 : 40)) continue;
    const val = evN(e, env);
    // La precedencia debe importar: leída de izquierda a derecha da otro valor (si no tiene paréntesis que lo eviten).
    const flat = flatValue(ps(subst(e, env)));
    if (tries < 150 && (flat === null || flat === val)) continue;
    // Pasos: sustitución y una operación por renglón.
    const rows: string[][] = [];
    let cur = subst(e, env);
    if (useVars) rows.push([`Se sustituyen ${list([...env].filter(([k]) => new RegExp(`\\b${k}\\b`).test(text)).map(([k, x]) => c(`${k} = ${x}`)))}`, c(pn(cur))]);
    for (let s = reduceOnce(cur, env); s; s = reduceOnce(cur, env)) { rows.push([`${c(pn(s.from))} → ${c(s.to)}`, c(pn(s.e))]); cur = s.e; }
    const traps: Trap<Q>[] = [];
    if (flat !== null && flat !== val) traps.push({ value: Q.of(flat), message: 'Eso da si se hace todo de izquierda a derecha. Primero van los paréntesis, después *, / y MOD, y al final + y -.' });
    const hasTrunc = os.includes('/');
    return {
      ...base,
      prompt: `${useVars ? `Si ${list([...env].filter(([k]) => new RegExp(`\\b${k}\\b`).test(text)).map(([k, x]) => c(`${k} = ${x}`)))}, ¿cuánto vale` : '¿Cuánto vale'} la expresión ${c(text)}?`,
      answer: numberSpec(Q.of(val), 'Valor', traps),
      answerTex: String(val),
      hints: [
        'Primero lo que está entre paréntesis; después *, / y MOD (de izquierda a derecha); al final + y - (de izquierda a derecha).',
        hasTrunc || os.includes('%') ? `${c('trunc(a / b)')} es la división sin decimales (no redondea: ${c('trunc(7 / 2)')} es 3) y ${c('a MOD b')} es el residuo (${c('7 MOD 2')} es 1).` : `Una multiplicación se hace antes que una suma aunque esté a la derecha: ${c('2 + 3 * 4')} es ${c('2 + 12')}.`,
      ],
      steps: [
        { text: `Orden de las operaciones: paréntesis (y lo que está dentro de ${c('trunc( )')}); después ${c('*')}, ${c('/')} y ${c('MOD')}; al final ${c('+')} y ${c('-')}. Entre operaciones del mismo nivel, de izquierda a derecha.` },
        { text: 'Una operación a la vez:', table: { head: ['Operación', 'Queda'], rows } },
        { text: `La expresión vale ${c(String(val))}.` },
      ],
    };
  }
}

export const ioEval: Generator = {
  id: 'io-eval',
  topic: 'operators',
  title: 'Evaluar expresiones',
  description: 'El valor de una expresión aritmética en pseudocódigo, una operación a la vez: precedencia de * sobre +, paréntesis, trunc (división sin decimales) y MOD (residuo), con variables.',
  generate(r, d, seed) { return evalEx(r, meta(this, seed, d), d); },
  generateBasic(r, seed) { return evalEx(r, meta(this, seed, 1), 0); },
};

// ── io-logic ───────────────────────────────────────────────────────────────────────────────────────

const TF = [{ id: 'v', label: 'Verdadera' }, { id: 'f', label: 'Falsa' }];
const CMP: BinOp[] = ['<', '<=', '>', '>=', '==', '!='];

/** Comparaciones simples dentro de una condición, con su valor. */
function atoms(e: Expr): Expr[] {
  if (e.k === 'not') return atoms(e.a);
  if (e.k === 'bin' && (e.op === '&&' || e.op === '||')) return [...atoms(e.a), ...atoms(e.b)];
  return [e];
}

function truthEx(r: Rng, base: Base, d: number): Exercise {
  for (;;) {
    const names = r.pick([['a', 'b', 'c'], ['x', 'y', 'z'], ['n', 'm', 'k']]);
    const vals = names.map(() => r.int(d === 2 ? 2 : 0, 15));
    const env: Env = new Map(names.map((n, i) => [n, vals[i]]));
    const term = (): Expr => r.bool(d === 0 ? 0.3 : 0.25) ? bin(r.pick(['+', '-', '*'] as BinOp[]), v(r.pick(names)), int(r.int(1, 4))) : v(r.pick(names));
    const cmp = (): Expr => {
      const op = r.pick(CMP);
      return bin(op, term(), r.bool(0.5) ? v(r.pick(names)) : int(r.int(0, 15)));
    };
    const modCmp = (): Expr => bin(r.pick(['==', '!='] as BinOp[]), bin('%', v(r.pick(names)), int(r.int(2, 5))), int(0));
    const conds: { e: Expr; note?: string }[] = [];
    for (let i = 0; i < 40 && conds.length < 3; i++) {
      let e: Expr, note: string | undefined;
      if (d === 0) e = cmp();
      else if (d === 1) e = bin(r.pick(['&&', '||'] as BinOp[]), cmp(), cmp());
      else {
        const kind = r.int(0, 2);
        if (kind === 0) {
          e = not(bin(r.pick(['&&', '||'] as BinOp[]), cmp(), cmp()));
          note = `${c('NO')} invierte el valor de todo el paréntesis.`;
        } else if (kind === 1) {
          const p = cmp(), q = cmp(), s = r.bool() ? modCmp() : cmp();
          e = bin('||', p, bin('&&', q, s));
          const alt = bin('&&', bin('||', p, q), s);
          if (evB(alt, env) === evB(e, env)) continue;
          note = `${c('Y')} se evalúa antes que ${c('O')}: es ${c(`${ps(p)} O (${ps(bin('&&', q, s))})`)}.`;
        } else {
          const m = modCmp();
          e = bin(r.pick(['&&', '||'] as BinOp[]), m, cmp());
          const mm = m as Extract<Expr, { k: 'bin' }>, dd = mm.a as Extract<Expr, { k: 'bin' }>;
          note = `${c(ps(mm))} pregunta si ${c(ps(dd.a))} ${mm.op === '==' ? '' : 'no '}es múltiplo de ${ps(dd.b)} (si el residuo ${mm.op === '==' ? 'es' : 'no es'} 0).`;
        }
      }
      if (conds.some(x => ps(x.e) === ps(e)) || ps(e).length > 42) continue;
      // Comparaciones que no sean siempre iguales (x = x) y valores dentro de rango.
      const vs = (x: Expr): string[] => (x.k === 'var' ? [x.name] : x.k === 'bin' ? [...vs(x.a), ...vs(x.b)] : []);
      if (atoms(e).some(a => a.k === 'bin' && vs(a.a).some(n => vs(a.b).includes(n)))) continue;
      conds.push({ e, ...(note ? { note } : {}) });
    }
    if (conds.length < 3) continue;
    const ts = conds.map(x => evB(x.e, env));
    if (ts.every(t => t) || ts.every(t => !t)) continue;
    const parts: ProofPart[] = conds.map((x, i) => ({
      key: `c${i + 1}`, title: `Condición ${i + 1}`, prompt: c(ps(x.e)),
      spec: { kind: 'choice', options: TF, correct: ts[i] ? 'v' : 'f' }, answerTex: ts[i] ? 'v' : 'f',
    }));
    const valsTxt = list(names.map((n, i) => c(`${n} = ${vals[i]}`)));
    const steps: Step[] = [
      { text: `Con ${valsTxt}, primero se calcula cada comparación y después se combinan: ${c('Y')} es verdadera solo si las dos partes lo son; ${c('O')}, si al menos una lo es; ${c('NO')} invierte el valor. En pseudocódigo ${c('=')} compara (¿son iguales?) y ${c('<>')} significa «distinto de».` },
      ...conds.map((x, i) => {
        const as = atoms(x.e).map(a => `${c(ps(a))} es ${tf(evB(a, env))} (${c(ps(subst(a, env)))})`);
        return { text: `**Condición ${i + 1}:** ${c(ps(x.e))}. ${as.join('; ')}. ${x.note ?? ''} Resultado: **${ts[i] ? 'verdadera' : 'falsa'}**.`.replace(/\s+/g, ' ') };
      }),
    ];
    return {
      ...base,
      prompt: `Si ${valsTxt}, indica si cada condición es verdadera o falsa.`,
      answer: { kind: 'proof', parts, multi: true },
      answerTex: `\\begin{aligned}${ts.map((t, i) => `&\\text{Condición ${i + 1}: ${t ? 'verdadera' : 'falsa'}}`).join(' \\\\ ')}\\end{aligned}`,
      hints: [
        `Sustituye los valores y decide cada comparación por separado (${c('<')}, ${c('>=')}, ${c('=')}, ${c('<>')}).`,
        d === 0 ? `${c('<=')} incluye la igualdad: ${c('5 <= 5')} es verdadera, pero ${c('5 < 5')} es falsa.` : `${c('Y')} pide que las dos partes sean verdaderas; ${c('O')}, que al menos una lo sea.${d >= 2 ? ` ${c('NO')} se aplica a lo que tiene a su derecha y ${c('Y')} va antes que ${c('O')}.` : ''}`,
      ],
      steps,
    };
  }
}

interface Phrase { text: string; vars: string[]; dom: [number, number]; ok: Expr; wrong: Expr[] }
const ge = (a: Expr, b: Expr) => bin('>=', a, b), le = (a: Expr, b: Expr) => bin('<=', a, b), gt = (a: Expr, b: Expr) => bin('>', a, b), lt = (a: Expr, b: Expr) => bin('<', a, b);
const eq = (a: Expr, b: Expr) => bin('==', a, b), ne = (a: Expr, b: Expr) => bin('!=', a, b), Y = (a: Expr, b: Expr) => bin('&&', a, b), O = (a: Expr, b: Expr) => bin('||', a, b);
const md = (a: Expr, k: number) => bin('%', a, int(k));

function phrases(r: Rng): Phrase[] {
  const x = v('x'), n = v('n'), e = v('edad'), a = v('a'), b = v('b');
  const lo = r.int(1, 10), hi = lo + r.int(5, 20);
  const k1 = r.pick([3, 4, 6]), k2 = r.pick([5, 7]);
  const kid = r.pick([10, 12, 13]), old = r.pick([60, 65, 70]);
  const big = 2 * r.int(5, 10) + 1;
  return [
    { text: `${c('x')} está entre ${lo} y ${hi} (incluidos)`, vars: ['x'], dom: [-5, 40], ok: Y(ge(x, int(lo)), le(x, int(hi))), wrong: [O(ge(x, int(lo)), le(x, int(hi))), Y(gt(x, int(lo)), lt(x, int(hi))), Y(le(x, int(lo)), ge(x, int(hi)))] },
    { text: `${c('x')} **no** está entre ${lo} y ${hi} (es menor que ${lo} o mayor que ${hi})`, vars: ['x'], dom: [-5, 40], ok: O(lt(x, int(lo)), gt(x, int(hi))), wrong: [Y(lt(x, int(lo)), gt(x, int(hi))), O(le(x, int(lo)), ge(x, int(hi))), Y(gt(x, int(lo)), lt(x, int(hi)))] },
    { text: `${c('n')} es par`, vars: ['n'], dom: [0, 30], ok: eq(md(n, 2), int(0)), wrong: [eq(md(n, 2), int(1)), eq(bin('/', n, int(2)), int(0)), ne(md(n, 2), int(0))] },
    { text: `${c('edad')} es menor de ${kid} o mayor de ${old} (paga medio boleto)`, vars: ['edad'], dom: [0, 100], ok: O(lt(e, int(kid)), gt(e, int(old))), wrong: [Y(lt(e, int(kid)), gt(e, int(old))), O(gt(e, int(kid)), lt(e, int(old))), O(le(e, int(kid)), ge(e, int(old)))] },
    { text: `${c('n')} es múltiplo de ${k1} pero no de ${k2}`, vars: ['n'], dom: [0, 120], ok: Y(eq(md(n, k1), int(0)), ne(md(n, k2), int(0))), wrong: [O(eq(md(n, k1), int(0)), ne(md(n, k2), int(0))), Y(eq(md(n, k1), int(0)), eq(md(n, k2), int(0))), Y(ne(md(n, k1), int(0)), eq(md(n, k2), int(0)))] },
    { text: `${c('a')} y ${c('b')} son positivos`, vars: ['a', 'b'], dom: [-4, 6], ok: Y(gt(a, int(0)), gt(b, int(0))), wrong: [O(gt(a, int(0)), gt(b, int(0))), Y(ge(a, int(0)), ge(b, int(0))), gt(bin('*', a, b), int(0))] },
    { text: `al menos uno de ${c('a')} y ${c('b')} vale 0`, vars: ['a', 'b'], dom: [-4, 6], ok: O(eq(a, int(0)), eq(b, int(0))), wrong: [Y(eq(a, int(0)), eq(b, int(0))), eq(bin('+', a, b), int(0)), ne(bin('*', a, b), int(0))] },
    { text: `${c('x')} es impar y mayor que ${big}`, vars: ['x'], dom: [0, 40], ok: Y(eq(md(x, 2), int(1)), gt(x, int(big))), wrong: [O(eq(md(x, 2), int(1)), gt(x, int(big))), Y(eq(md(x, 2), int(0)), gt(x, int(big))), Y(eq(md(x, 2), int(1)), ge(x, int(big)))] },
    { text: `${c('a')} es el mayor de los dos (o son iguales)`, vars: ['a', 'b'], dom: [-4, 8], ok: ge(a, b), wrong: [gt(a, b), le(a, b), ne(a, b)] },
  ];
}

/** Primer punto del dominio en que dos condiciones dan distinto. */
function counter(p: Phrase, e: Expr): Env | null {
  const [lo, hi] = p.dom;
  const pts: number[][] = p.vars.length === 1 ? Array.from({ length: hi - lo + 1 }, (_, i) => [lo + i]) : Array.from({ length: (hi - lo + 1) ** 2 }, (_, i) => [lo + (i % (hi - lo + 1)), lo + Math.floor(i / (hi - lo + 1))]);
  // Se prefieren valores chicos y positivos para el contraejemplo.
  pts.sort((u, w) => u.reduce((s, x) => s + Math.abs(x - 3), 0) - w.reduce((s, x) => s + Math.abs(x - 3), 0));
  for (const pt of pts) {
    const env: Env = new Map(p.vars.map((n, i) => [n, pt[i]]));
    if (evB(p.ok, env) !== evB(e, env)) return env;
  }
  return null;
}

function phraseEx(r: Rng, base: Base): Exercise {
  const p = r.pick(phrases(r));
  const rows: string[][] = [];
  for (const w of p.wrong) {
    const env = counter(p, w);
    if (!env) throw new Error(`io-logic: opción equivalente ${ps(w)}`);
    const at = list(p.vars.map(n => c(`${n} = ${env.get(n)}`)));
    rows.push([c(ps(w)), `Con ${at} da ${tf(evB(w, env))}, pero la frase es ${evB(p.ok, env) ? 'verdadera' : 'falsa'}.`]);
  }
  return choiceEx(r, base, {
    prompt: `¿Qué condición es verdadera exactamente cuando ${p.text}?`,
    correct: c(ps(p.ok)), wrongs: p.wrong.map(w => c(ps(w))),
    hints: ['«Y» pide que se cumplan las dos partes; «O», al menos una. Fíjate también si los extremos se incluyen (<= y >=) o no (< y >).', 'Prueba cada opción con un valor concreto: si da un resultado distinto del que dice la frase, está mal.'],
    steps: [
      { text: `La condición correcta es ${c(ps(p.ok))}: dice exactamente que ${p.text}.` },
      { text: 'Cada opción equivocada falla con algún valor (un contraejemplo):', table: { head: ['Opción', 'Contraejemplo'], rows } },
    ],
  });
}

export const ioLogic: Generator = {
  id: 'io-logic',
  topic: 'operators',
  title: 'Condiciones: verdadero o falso',
  description: 'Si una condición en pseudocódigo es verdadera o falsa: comparaciones (=, <>, <, >=), Y, O, NO, Y antes que O, MOD para par o múltiplo; y en Difícil, la condición que dice una frase («x está entre 1 y 10»), con un contraejemplo para cada opción equivocada.',
  generate(r, d, seed) { const base = meta(this, seed, d); return d === 3 ? phraseEx(r, base) : truthEx(r, base, d); },
  generateBasic(r, seed) { return truthEx(r, meta(this, seed, 1), 0); },
};

// ── io-formula ─────────────────────────────────────────────────────────────────────────────────────

type F = { k: 'n'; v: number } | { k: 'v'; n: string } | { k: '+' | '-' | '*' | '/' | '^'; a: F; b: F } | { k: 'sqrt'; a: F } | { k: 'neg'; a: F };
const N = (v: number): F => ({ k: 'n', v }), Vr = (n: string): F => ({ k: 'v', n });
const add = (a: F, b: F): F => ({ k: '+', a, b }), sub = (a: F, b: F): F => ({ k: '-', a, b }), mul = (a: F, b: F): F => ({ k: '*', a, b }), dv = (a: F, b: F): F => ({ k: '/', a, b });
const pw = (a: F, n: number): F => ({ k: '^', a, b: N(n) }), sq = (a: F): F => ({ k: 'sqrt', a }), ng = (a: F): F => ({ k: 'neg', a });

const PR: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, neg: 3, '^': 4, n: 5, v: 5, sqrt: 5 };
/** Expresión en una línea, con los paréntesis justos; `drop` quita los paréntesis de ese nodo (trampa). */
function line(f: F, drop?: F): string {
  const par = (child: F, need: boolean) => (need && child !== drop ? `(${line(child, drop)})` : line(child, drop));
  switch (f.k) {
    case 'n': return String(f.v);
    case 'v': return f.n;
    case 'sqrt': return `raiz(${line(f.a, drop)})`;
    case 'neg': return `-${par(f.a, PR[f.a.k] < 3)}`;
    case '^': return `${par(f.a, PR[f.a.k] < 5)}^${line(f.b, drop)}`;
    default: {
      const p = PR[f.k];
      return `${par(f.a, PR[f.a.k] < p)} ${f.k} ${par(f.b, PR[f.b.k] < p || (PR[f.b.k] === p && (f.k === '-' || f.k === '/')) || f.b.k === 'neg')}`;
    }
  }
}
/** Nodos que llevan paréntesis en la expresión en una línea. */
function parened(f: F): F[] {
  const out: F[] = [];
  const walk = (g: F) => {
    if (g.k === 'n' || g.k === 'v') return;
    if (g.k === 'sqrt') { walk(g.a); return; }
    if (g.k === 'neg') { if (PR[g.a.k] < 3) out.push(g.a); walk(g.a); return; }
    if (g.k === '^') { if (PR[g.a.k] < 5) out.push(g.a); walk(g.a); return; }
    const p = PR[g.k];
    if (PR[g.a.k] < p) out.push(g.a);
    if (PR[g.b.k] < p || (PR[g.b.k] === p && (g.k === '-' || g.k === '/')) || g.b.k === 'neg') out.push(g.b);
    walk(g.a); walk(g.b);
  };
  walk(f);
  return out;
}
const texName = (n: string) => (/^[a-z]\d$/.test(n) ? `${n[0]}_{${n[1]}}` : n);
/** La fórmula en LaTeX. */
function tex(f: F, big = false): string {
  const par = (g: F, need: boolean) => (need ? `\\left(${tex(g)}\\right)` : tex(g));
  switch (f.k) {
    case 'n': return String(f.v);
    case 'v': return texName(f.n);
    case 'sqrt': return `\\sqrt{${tex(f.a)}}`;
    case 'neg': return `-${par(f.a, PR[f.a.k] < 3)}`;
    case '^': return `${par(f.a, f.a.k !== 'n' && f.a.k !== 'v')}^{${tex(f.b)}}`;
    case '/': {
      // Fracción con otra fracción dentro: todas en tamaño completo (\dfrac), si no la interior queda diminuta, y la
      // interior con un margen (\;) para que la raya principal sea más larga y se distinga.
      const nested = big || f.a.k === '/' || f.b.k === '/' || /\\frac/.test(tex(f.a) + tex(f.b));
      const side = (g: F) => (g.k === '/' ? `\\;${tex(g, true)}\\;` : tex(g, nested));
      return nested ? `\\dfrac{${side(f.a)}}{${side(f.b)}}` : `\\frac{${tex(f.a)}}{${tex(f.b)}}`;
    }
    case '*': {
      const l = par(f.a, PR[f.a.k] < 2), r = par(f.b, PR[f.b.k] < 2 || f.b.k === 'neg');
      // Producto implícito (2a, ab) salvo entre dos números o si a la derecha empieza un número.
      return /^\d/.test(r) || (f.a.k === 'n' && f.b.k === 'n') ? `${l} \\cdot ${r}` : `${l}${/^\\d?frac/.test(r) && f.a.k !== 'n' ? ' \\cdot ' : ''}${r}`;
    }
    default: return `${tex(f.a)} ${f.k} ${par(f.b, f.b.k === 'neg' || (f.k === '-' && PR[f.b.k] === 1))}`;
  }
}

/** Analiza una expresión en una línea (para saber qué calcula de verdad una opción equivocada). */
function parseLine(s: string): F {
  const toks = s.match(/raiz|\d+(?:\.\d+)?|[a-z]\w*|[-+*/^()]/g) ?? [];
  let i = 0;
  const atom = (): F => {
    const t = toks[i++];
    if (t === '(') { const x = sum(); i++; return x; }
    if (t === 'raiz') { i++; const x = sum(); i++; return sq(x); }
    if (t === '-') return ng(power());
    if (/^\d/.test(t)) return N(Number(t));
    return Vr(t);
  };
  const power = (): F => { const a = atom(); if (toks[i] === '^') { i++; const b = toks[i] === '-' ? (i++, ng(atom())) : atom(); return { k: '^', a, b }; } return a; };
  const unary = (): F => (toks[i] === '-' ? (i++, ng(unary())) : power());
  const prod = (): F => { let a = unary(); while (toks[i] === '*' || toks[i] === '/') { const op = toks[i++] as '*' | '/'; a = { k: op, a, b: unary() }; } return a; };
  const sum = (): F => { let a = prod(); while (toks[i] === '+' || toks[i] === '-') { const op = toks[i++] as '+' | '-'; a = { k: op, a, b: prod() }; } return a; };
  return sum();
}
function fval(f: F, env: Env): number {
  switch (f.k) {
    case 'n': return f.v;
    case 'v': return env.get(f.n)!;
    case 'sqrt': return Math.sqrt(fval(f.a, env));
    case 'neg': return -fval(f.a, env);
    case '+': return fval(f.a, env) + fval(f.b, env);
    case '-': return fval(f.a, env) - fval(f.b, env);
    case '*': return fval(f.a, env) * fval(f.b, env);
    case '/': return fval(f.a, env) / fval(f.b, env);
    case '^': return Math.pow(fval(f.a, env), fval(f.b, env));
  }
}
const varsOf = (f: F): string[] => (f.k === 'v' ? [f.n] : f.k === 'n' ? [] : f.k === 'sqrt' || f.k === 'neg' ? varsOf(f.a) : [...new Set([...varsOf(f.a), ...varsOf(f.b)])]);
/** Firma numérica en puntos fijos (para comparar expresiones). */
function sig(f: F, vars: string[]): string {
  const out: string[] = [];
  for (let t = 0; t < 6; t++) {
    const env: Env = new Map(vars.map((n, i) => [n, (n === 'b' ? 20 : 1) + ((t * 7 + i * 3) % 11) + t * 0.37 + i * 0.11]));
    const x = fval(f, env);
    out.push(Number.isFinite(x) ? x.toPrecision(10) : 'NaN');
  }
  return out.join('|');
}

interface Formula { f: F; what: string; extra?: F[] }
function formulas(r: Rng, d: number): Formula[] {
  const [p, q, s] = r.pick([['a', 'b', 'c'], ['x', 'y', 'z'], ['m', 'n', 'k']]);
  const P = Vr(p), Qv = Vr(q), S = Vr(s);
  const k = r.int(2, 9);
  if (d === 0) return [
    { f: dv(add(P, Qv), N(2)), what: 'el promedio de dos números' },
    { f: dv(add(add(P, Qv), S), N(3)), what: 'el promedio de tres números' },
    { f: mul(N(k), add(P, Qv)), what: `${k} veces la suma` },
    { f: mul(P, sub(Qv, S)), what: 'un producto por una diferencia' },
    { f: dv(sub(P, Qv), N(k)), what: 'una diferencia entre un número' },
  ];
  if (d === 1) return [
    { f: dv(P, mul(Qv, S)), what: 'un cociente con un producto abajo' },
    { f: dv(add(P, Qv), sub(S, N(k))), what: 'un cociente de una suma entre una diferencia' },
    { f: add(pw(P, 2), pw(Qv, 2)), what: 'una suma de cuadrados' },
    { f: dv(mul(Vr('b'), Vr('h')), N(2)), what: 'el área de un triángulo' },
    { f: add(dv(P, Qv), N(k)), what: 'un cociente más un número' },
    { f: dv(mul(N(k), P), add(Qv, N(1))), what: 'un cociente' },
    { f: dv(add(P, Qv), mul(N(2), S)), what: 'una suma entre un doble' },
    { f: dv(sub(P, Qv), add(P, Qv)), what: 'una diferencia entre una suma' },
  ];
  if (d === 2) return [
    { f: dv(ng(Vr('b')), mul(N(2), Vr('a'))), what: 'la abscisa del vértice de una parábola' },
    { f: sq(add(pw(Vr('x'), 2), pw(Vr('y'), 2))), what: 'la distancia al origen' },
    { f: dv(sub(Vr('y2'), Vr('y1')), sub(Vr('x2'), Vr('x1'))), what: 'la pendiente de una recta' },
    { f: add(dv(add(P, Qv), mul(N(2), S)), N(k)), what: 'una fracción más un número' },
    { f: pw(add(P, Qv), 2), what: 'el cuadrado de una suma' },
    { f: dv(pw(Vr('x'), 2), sub(Vr('x'), N(1))), what: 'un cociente con una potencia' },
  ];
  return [
    { f: dv(add(ng(Vr('b')), sq(sub(pw(Vr('b'), 2), mul(mul(N(4), Vr('a')), Vr('c'))))), mul(N(2), Vr('a'))), what: 'una solución de la ecuación de segundo grado' },
    { f: dv(N(1), add(dv(N(1), Vr('r1')), dv(N(1), Vr('r2')))), what: 'la resistencia equivalente en paralelo', extra: [add(Vr('r1'), Vr('r2')), add(dv(N(1), Vr('r1')), dv(N(1), Vr('r2'))), dv(N(1), add(Vr('r1'), Vr('r2')))] },
    { f: mul(Vr('c'), { k: '^', a: add(N(1), dv(Vr('i'), N(100))), b: Vr('n') }), what: 'el capital con interés compuesto', extra: [mul(mul(Vr('c'), add(N(1), dv(Vr('i'), N(100)))), Vr('n')), { k: '^', a: mul(Vr('c'), add(N(1), dv(Vr('i'), N(100)))), b: Vr('n') }, mul(Vr('c'), add(N(1), dv(Vr('i'), { k: '^', a: N(100), b: Vr('n') })))] },
    { f: sq(add(pw(sub(Vr('x2'), Vr('x1')), 2), pw(sub(Vr('y2'), Vr('y1')), 2))), what: 'la distancia entre dos puntos' },
    { f: dv(P, dv(Qv, S)), what: 'un número entre un cociente' },
    { f: dv(sub(mul(P, Qv), S), add(P, mul(Qv, S))), what: 'un cociente de expresiones' },
  ];
}

/** Todos los nodos de un árbol. */
function nodes(f: F): F[] { return f.k === 'n' || f.k === 'v' ? [f] : f.k === 'sqrt' || f.k === 'neg' ? [f, ...nodes(f.a)] : [f, ...nodes(f.a), ...nodes(f.b)]; }
/** El árbol con el nodo `at` reemplazado por `by`. */
function swapNode(f: F, at: F, by: F): F {
  if (f === at) return by;
  if (f.k === 'n' || f.k === 'v') return f;
  if (f.k === 'sqrt' || f.k === 'neg') return { ...f, a: swapNode(f.a, at, by) };
  return { ...f, a: swapNode(f.a, at, by), b: swapNode(f.b, at, by) };
}
const tryParse = (txt: string): F | null => { try { return parseLine(txt); } catch { return null; } };

/** Opciones equivocadas, de la más instructiva a la menos: quitar paréntesis, errores típicos, cambiar el orden. */
function wrongsOf(fm: Formula, vars: string[]): F[] {
  const f = fm.f;
  const out: F[] = [];
  const seen = new Set([sig(f, vars)]);
  const push = (g: F | null) => { if (!g) return; const s = sig(g, vars); if (seen.has(s) || s.includes('NaN')) return; seen.add(s); out.push(g); };
  for (const node of parened(f)) push(tryParse(line(f, node)));
  if (parened(f).length > 1) push(tryParse(line(f).replace(/(?<!raiz)\(([^()]*)\)/g, '$1')));
  for (const g of fm.extra ?? []) push(g);
  push(tryParse(line(f).replace(/\^2/g, ' * 2')));
  for (const nd of nodes(f)) {
    // a ^ 2 + b ^ 2 ↔ (a + b) ^ 2
    if (nd.k === '+' && nd.a.k === '^' && nd.b.k === '^' && sig(nd.a.b, vars) === sig(nd.b.b, vars)) push(swapNode(f, nd, { k: '^', a: add(nd.a.a, nd.b.a), b: nd.a.b }));
    if (nd.k === '^' && (nd.a.k === '+' || nd.a.k === '-')) push(swapNode(f, nd, { k: nd.a.k, a: { k: '^', a: nd.a.a, b: nd.b }, b: { k: '^', a: nd.a.b, b: nd.b } }));
    // raiz(u + w) como raiz(u) + w o raiz(u) + raiz(w)
    if (nd.k === 'sqrt' && (nd.a.k === '+' || nd.a.k === '-')) { push(swapNode(f, nd, { k: nd.a.k, a: sq(nd.a.a), b: nd.a.b })); push(swapNode(f, nd, { k: nd.a.k, a: sq(nd.a.a), b: sq(nd.a.b) })); }
    // (u + w) / d como u / d + w (el denominador solo bajo el primer término)
    if (nd.k === '/' && (nd.a.k === '+' || nd.a.k === '-')) push(swapNode(f, nd, { k: nd.a.k, a: dv(nd.a.a, nd.b), b: nd.a.b }));
    // u / d + w como u / (d + w) o (u + w) / d
    if ((nd.k === '+' || nd.k === '-') && nd.a.k === '/') { push(swapNode(f, nd, dv(nd.a.a, { k: nd.k, a: nd.a.b, b: nd.b }))); push(swapNode(f, nd, dv({ k: nd.k, a: nd.a.a, b: nd.b }, nd.a.b))); }
    // el signo menos olvidado
    if (nd.k === 'neg') push(swapNode(f, nd, nd.a));
    // el orden de una resta o una división
    if ((nd.k === '-' || nd.k === '/') && !(nd.k === '/' && nd.a.k === 'n' && nd.a.v === 1)) push(swapNode(f, nd, { ...nd, a: nd.b, b: nd.a }));
  }
  return out;
}

function formulaEx(r: Rng, base: Base, d: number): Exercise {
  const bank = r.shuffle(formulas(r, d));
  for (const fm of bank) {
    const vars = varsOf(fm.f);
    const wr = wrongsOf(fm, vars);
    if (wr.length < 3) continue;
    const ws = r.sample(wr.slice(0, 5), 3);
    // Un punto con enteros chicos en que todas las opciones están definidas y dan distinto de la fórmula.
    let env: Env | null = null;
    for (let t = 0; t < 400 && !env; t++) {
      const e: Env = new Map(vars.map(n => [n, r.int(1, t < 200 ? 9 : 20)]));
      if (t < 300 && new Set(e.values()).size < vars.length) continue;
      const fx = fval(fm.f, e);
      if (Number.isFinite(fx) && ws.every(w => { const y = fval(w, e); return Number.isFinite(y) && Math.abs(y - fx) > 1e-9; })) env = e;
    }
    if (!env) continue;
    const val = (g: F) => { const x = fval(g, env); return Number.isFinite(x) ? String(Math.round(x * 1000) / 1000).replace('.', ',') : 'no está definida'; };
    const at = list(vars.map(n => c(`${n} = ${env.get(n)}`)));
    const reverse = d === 3 && r.bool();
    const rows = ws.map(w => [reverse ? `$${tex(w)}$` : c(line(w)), val(w)]);
    const check = `Con ${at} la fórmula vale ${val(fm.f)}, y las otras opciones dan otro valor:`;
    const rule = `En una sola línea no se ve la raya de la fracción ni el exponente arriba: el numerador y el denominador completos van entre paréntesis (${c('(a + b) / 2')}), el producto se escribe con ${c('*')}, la potencia con ${c('^')} y la raíz con ${c('raiz( )')}. Recuerda que ${c('*')} y ${c('/')} van antes que ${c('+')} y ${c('-')}, y que ${c('a / b * c')} es ${c('(a / b) * c')}.`;
    if (reverse) {
      return choiceEx(r, base, {
        prompt: `¿Qué fórmula calcula la expresión ${c(line(fm.f))}?`,
        correct: `$${tex(fm.f)}$`, wrongs: ws.map(w => `$${tex(w)}$`), tex: tex(fm.f),
        hints: ['Lee la expresión respetando la precedencia: los paréntesis primero, después ^, después * y /, al final + y -.', `${c('a / b * c')} es ${c('(a / b) * c')}: la ${c('c')} multiplica a toda la fracción, no queda en el denominador.`],
        steps: [{ text: rule }, { text: `La expresión ${c(line(fm.f))} es $${tex(fm.f)}$ (${fm.what}). ${check}`, table: { head: ['Fórmula', 'Vale'], rows } }],
      });
    }
    return choiceEx(r, base, {
      prompt: `¿Cómo se escribe en una sola línea, en pseudocódigo, la fórmula $${tex(fm.f)}$ (${fm.what})?`,
      correct: c(line(fm.f)), wrongs: ws.map(w => c(line(w))), tex: tex(fm.f),
      hints: ['El numerador y el denominador de una fracción van completos entre paréntesis si tienen más de un término.', `Sin paréntesis, ${c('*')} y ${c('/')} se hacen antes que ${c('+')} y ${c('-')}: ${c('a + b / 2')} es $a + \\frac{b}{2}$.`],
      steps: [{ text: rule }, { text: `La fórmula se escribe ${c(line(fm.f))}. ${check}`, table: { head: ['Opción', 'Vale'], rows } }],
    });
  }
  throw new Error('io-formula: sin fórmula');
}

export const ioFormula: Generator = {
  id: 'io-formula',
  topic: 'operators',
  title: 'De la fórmula a la expresión',
  description: 'Escribir una fórmula matemática en una sola línea en pseudocódigo (paréntesis del numerador y del denominador, productos con *, potencias con ^ y raíz con raiz) y, en Difícil, también al revés: qué fórmula calcula una expresión.',
  generate(r, d, seed) { return formulaEx(r, meta(this, seed, d), d); },
  generateBasic(r, seed) { return formulaEx(r, meta(this, seed, 1), 0); },
};
