// Valor de una expresión entera. Nivel normal: tres o cuatro operaciones sin paréntesis, como
// 7 + 12 / 5 * 2 (precedencia y división entera). Nivel intermedio: más operaciones, un grupo entre paréntesis y
// operandos negativos (-17 / 5 trunca hacia cero; -17 % 5 lleva el signo del dividendo). Nivel difícil:
// variables, signo menos y dos grupos entre paréntesis.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { bin, code, decl, int, listing, neg, reduceSteps, run, substitute, v, type BinOp, type Expr, type Stmt } from '../lang';
import { c, numberSpec, type Base } from '../shared';

type Item = Expr | BinOp;

const PREC: Partial<Record<BinOp, number>> = { '*': 2, '/': 2, '%': 2, '+': 1, '-': 1 };

/** Árbol de una secuencia «a op b op c…» con la precedencia y asociatividad de C. */
function tree(items: Item[]): Expr {
  const out: Expr[] = [], ops: BinOp[] = [];
  const reduce = () => { const b = out.pop()!, a = out.pop()!; out.push(bin(ops.pop()!, a, b)); };
  for (const it of items) {
    if (typeof it !== 'string') { out.push(it); continue; }
    while (ops.length && PREC[ops[ops.length - 1]]! >= PREC[it]!) reduce();
    ops.push(it);
  }
  while (ops.length) reduce();
  return out[0];
}

type Mode = 'c' | 'real' | 'floor';
/** Valor con la semántica de C (`c`), con división exacta (`real`) o con división y residuo «hacia abajo» (`floor`). */
function evalMode(e: Expr, env: Map<string, Q>, mode: Mode): Q {
  switch (e.k) {
    case 'lit': return e.v;
    case 'var': return env.get(e.name)!;
    case 'neg': return evalMode(e.a, env, mode).neg();
    case 'bin': {
      const a = evalMode(e.a, env, mode), b = evalMode(e.b, env, mode);
      if ((e.op === '/' || e.op === '%') && b.isZero()) throw new Error('cero');
      switch (e.op) {
        case '+': return a.add(b);
        case '-': return a.sub(b);
        case '*': return a.mul(b);
        case '/': {
          if (mode === 'real') return a.div(b);
          const qf = Q.of(a.div(b).floor());
          return mode === 'floor' ? qf : truncQ(a.div(b));
        }
        case '%': {
          if (!a.isInt() || !b.isInt()) throw new Error('% de no enteros');
          const q = mode === 'floor' ? Q.of(a.div(b).floor()) : truncQ(a.div(b));
          return a.sub(q.mul(b));
        }
        default: throw new Error('operador');
      }
    }
    default: throw new Error('nodo');
  }
}
const truncQ = (x: Q) => { const f = x.floor(); return Q.of(x.sign() < 0 && !x.isInt() ? f + 1n : f); };

/** Valor del código escrito, de izquierda a derecha sin precedencia (los paréntesis sí se respetan). */
function leftToRight(src: string, env: Map<string, Q>): Q {
  const toks = src.match(/\d+|[a-z]+|[-+*/%()]/g) ?? [];
  let i = 0;
  const operand = (): Q => {
    const t = toks[i++];
    if (t === '-') return operand().neg();
    if (t === '(') { const x = expr(); i++; return x; }
    return /\d/.test(t) ? Q.of(Number(t)) : env.get(t)!;
  };
  const expr = (): Q => {
    let acc = operand();
    while (i < toks.length && toks[i] !== ')') {
      const op = toks[i++] as BinOp;
      acc = evalMode(bin(op, { k: 'lit', t: 'int', v: acc }, { k: 'lit', t: 'int', v: operand() }), env, 'c');
    }
    return acc;
  };
  return expr();
}

/** Alguna operación con el mismo operando a ambos lados («c % c», «8 / 8»): poco natural. */
const hasTwin = (e: Expr): boolean => e.k === 'bin' ? code(e.a) === code(e.b) || hasTwin(e.a) || hasTwin(e.b) : e.k === 'neg' ? hasTwin(e.a) : false;

/** Todos los valores intermedios de la evaluación son pequeños y no hay divisiones entre cero. */
function tame(e: Expr, env: Map<string, Q>, lim: number): boolean {
  try {
    const ok = (x: Expr): boolean => {
      if (x.k === 'bin') { if (!ok(x.a) || !ok(x.b)) return false; }
      if (x.k === 'neg' && !ok(x.a)) return false;
      return evalMode(x, env, 'c').abs().cmp(Q.of(lim)) <= 0;
    };
    return ok(e);
  } catch { return false; }
}
/** Hay una división o un residuo cuyo dividendo no es múltiplo del divisor (y, si `neg`, con un operando negativo). */
function hasInexact(e: Expr, env: Map<string, Q>, neg: boolean): boolean {
  if (e.k === 'neg') return hasInexact(e.a, env, neg);
  if (e.k !== 'bin') return false;
  if (e.op === '/' || e.op === '%') {
    const a = evalMode(e.a, env, 'c'), b = evalMode(e.b, env, 'c');
    if (!a.div(b).isInt() && (!neg || a.sign() * b.sign() < 0)) return true;
  }
  return hasInexact(e.a, env, neg) || hasInexact(e.b, env, neg);
}

function build(r: Rng, d: number): { items: Item[]; e: Expr; vars: [string, number][] } {
  const vars: [string, number][] = d === 3 ? [['a', r.pick([1, -1]) * r.int(11, 29)], ['b', r.pick([-1, 1]) * r.int(3, 7)], ['c', r.int(2, 6)]] : [];
  const lit = () => int(d === 1 ? r.int(2, 20) : r.bool(0.25) ? -r.int(3, 25) : r.int(2, 25));
  const leaf = (): Expr => d === 3 ? (r.bool(0.55) ? (r.bool(0.2) ? neg(v(r.pick(vars)[0])) : v(r.pick(vars)[0])) : int(r.int(2, 9))) : lit();
  const ops = (n: number): BinOp[] => Array.from({ length: n }, (_, i) => (i === 0 ? r.pick(['/', '%', '*'] as BinOp[]) : r.pick(['+', '-', '*', '/', '%'] as BinOp[])));
  const seq = (n: number): Item[] => { const os = r.shuffle(ops(n)); const it: Item[] = [leaf()]; for (const o of os) it.push(o, leaf()); return it; };
  if (d === 1) { const items = seq(r.int(3, 4)); return { items, e: tree(items), vars }; }
  // Uno o dos grupos entre paréntesis: cada grupo es una secuencia corta que pasa a ser un operando.
  const groups = d === 2 ? 1 : 2;
  const items = seq(d === 2 ? r.int(3, 4) : r.int(3, 5));
  for (let g = 0; g < groups; g++) {
    const sub = seq(r.int(1, 2));
    const slots = items.map((x, i) => (typeof x !== 'string' ? i : -1)).filter(i => i >= 0);
    items[r.pick(slots)] = tree(sub.map(x => x)) as Expr;
  }
  return { items, e: tree(items), vars };
}

export const peEval: Generator = {
  id: 'pe-eval',
  topic: 'expressions',
  title: 'Evaluar expresiones enteras',
  description: 'Valor de una expresión con +, -, *, / y % entre enteros: precedencia, asociatividad de izquierda a derecha, división entera y residuo con negativos; con variables y paréntesis en el nivel difícil.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const { e, vars } = build(r, d);
      const env = new Map(vars.map(([n, x]) => [n, Q.of(x)]));
      const lim = d === 1 ? 300 : 900;
      if (!tame(e, env, lim) || !hasInexact(e, env, d >= 2)) continue;
      const value = evalMode(e, env, 'c');
      // La precedencia debe importar: el valor «de izquierda a derecha» es distinto.
      const ltr = (() => { try { return leftToRight(code(e), env); } catch { return null; } })();
      if (!ltr || ltr.eq(value)) continue;
      if (!vars.every(([n]) => code(e).includes(n)) || hasTwin(e)) continue;
      // En los niveles 2 y 3, al menos un grupo entre paréntesis que cambia el orden (no solo un negativo).
      if (d >= 2 && !/\((?!-?\w+\))/.test(code(e))) continue;
      return make(base, e, vars, value, ltr, env);
    }
  },
};

function make(base: Base, e: Expr, vars: [string, number][], value: Q, ltr: Q, env: Map<string, Q>) {
  const body: Stmt[] = [...(vars.length ? [decl('int', ...vars.map(([n, x]) => [n, int(x)] as [string, Expr]))] : []), decl('int', ['r', e])];
  const res = run(body);
  if (!res.env.get('r') || (res.env.get('r') as { v: Q }).v.eq(value) === false) throw new Error('intérprete y evaluador no coinciden');
  const traps = [
    { value: ltr, message: `Parece que evaluaste de izquierda a derecha sin respetar la precedencia: ${c('*')}, ${c('/')} y ${c('%')} van antes que ${c('+')} y ${c('-')}.` },
  ];
  try { traps.push({ value: evalMode(e, env, 'real'), message: `La división entre dos ${c('int')} es entera: se descarta la parte decimal.` }); } catch { /* % de un no entero */ }
  try { traps.push({ value: evalMode(e, env, 'floor'), message: `Con negativos, la división entera trunca hacia cero (${c('-7 / 2')} vale ${c('-3')}, no ${c('-4')}) y el residuo lleva el signo del dividendo (${c('-7 % 2')} vale ${c('-1')}).` }); } catch { /* con otra división, un divisor se vuelve cero */ }

  const start = vars.length ? substitute(e, res.env) : e;
  const red = reduceSteps(start);
  const steps: Step[] = [];
  steps.push({ text: `Orden de evaluación (igual en C, C++ y Java): primero ${c('*')}, ${c('/')} y ${c('%')}; después ${c('+')} y ${c('-')}. Los operadores del mismo nivel se aplican de izquierda a derecha y los paréntesis se resuelven antes.` });
  if (vars.length) steps.push({ text: `Se sustituyen las variables (${vars.map(([n, x]) => `${c(n)} = ${x}`).join(', ')}): ${c(code(start))}.` });
  steps.push({
    text: 'Se evalúa una operación a la vez:',
    table: {
      head: ['Paso', 'Operación', 'Expresión'],
      rows: red.slice(1).map((s, i) => [`${i + 1}`, `${c(s.op!.from)} → ${c(s.op!.to)}${s.op!.note ? ` (${s.op!.note})` : ''}`, c(s.expr)]),
    },
  });
  steps.push({ text: `Por lo tanto, ${c('r')} vale ${c(value.toString())}.` });
  return {
    ...base,
    prompt: `¿Qué valor queda guardado en ${c('r')} al ejecutar el programa?`,
    code: listing(body, true),
    answer: numberSpec(value, `Valor de ${c('r')}`, traps, `Evalúa una operación a la vez, respetando la precedencia.`),
    answerTex: `\\texttt{r} = ${value.toString()}`,
    hints: [
      `Primero ${c('*')}, ${c('/')} y ${c('%')}, de izquierda a derecha; después ${c('+')} y ${c('-')}.`,
      `La división entre dos ${c('int')} es entera y trunca hacia cero: ${c('17 / 5')} vale ${c('3')} y ${c('-17 / 5')} vale ${c('-3')}. El residuo lleva el signo del dividendo: ${c('-17 % 5')} vale ${c('-2')}.`,
    ],
    steps,
  };
}
