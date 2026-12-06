// Salida de un programa con if, else if y else. Nivel normal: una cadena de decisiones que clasifica un
// número (rangos, divisibilidad), a veces con las condiciones en un orden que deja ramas inalcanzables.
// Nivel intermedio: varios if seguidos que modifican las variables, de modo que cada decisión depende de las
// anteriores. Nivel difícil: if anidados con condiciones compuestas (&&, ||, !).
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { bin, decl, int, not, print, set, step, v, type BinOp, type Expr, type Stmt } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { decisionStep, ifRows } from './describe';

const iff = (cnd: Expr, then: Stmt[], els?: Stmt[]): Stmt => ({ k: 'if', c: cnd, then, ...(els ? { els } : {}) });
const WORDS = ['rojo', 'verde', 'azul', 'gris', 'negro', 'blanco', 'norte', 'sur', 'este', 'oeste', 'sol', 'luna', 'mar', 'pino', 'roble', 'lima'];

/** Nivel normal: clasificación de un número con una cadena if / else if / else. */
function chain(r: Rng): Stmt[] {
  const n = r.pick(['n', 'x', 'nota', 'edad']);
  const kind = r.int(0, 2);
  if (kind === 0) {
    // Rangos: en orden descendente (correcto) o ascendente (las ramas posteriores nunca se alcanzan).
    const ts = r.sample([50, 60, 70, 80, 90], 3).sort((a, b) => b - a);
    if (r.bool(0.4)) ts.reverse();
    const labels = r.sample(['A', 'B', 'C', 'D', 'E'], 4);
    const val = r.int(40, 99);
    const build = (i: number): Stmt[] => i === ts.length ? [print(true, labels[i])] : [iff(bin('>=', v(n), int(ts[i])), [print(true, labels[i])], build(i + 1))];
    return [decl('int', [n, int(val)]), ...build(0), print(true, 'fin')];
  }
  if (kind === 1) {
    const [p, q] = r.pick([[3, 5], [2, 3], [3, 7], [4, 6]]);
    const val = r.pick([p * q * r.int(1, 4), p * r.int(1, 12), q * r.int(1, 12), p * q * r.int(1, 3) + 1, r.int(10, 60)]);
    const [w1, w2, w3] = r.sample(WORDS, 3);
    const both = r.bool(0.6);
    const body: Stmt[] = both
      ? [iff(bin('==', bin('%', v(n), int(p * q)), int(0)), [print(true, `${w1} ${w2}`)], [iff(bin('==', bin('%', v(n), int(p)), int(0)), [print(true, w1)], [iff(bin('==', bin('%', v(n), int(q)), int(0)), [print(true, w2)], [print(true, v(n))])])])]
      : [iff(bin('==', bin('%', v(n), int(p)), int(0)), [print(true, w1)], [iff(bin('==', bin('%', v(n), int(q)), int(0)), [print(true, w2)], [print(true, w3)])])];
    return [decl('int', [n, int(val)]), ...body];
  }
  const val = r.pick([-1, 1]) * r.int(0, 30);
  const [w1, w2, w3, w4] = r.sample(WORDS, 4);
  return [decl('int', [n, int(val)]),
    iff(bin('>', v(n), int(0)), [iff(bin('==', bin('%', v(n), int(2)), int(0)), [print(true, w1)], [print(true, w2)])],
      [iff(bin('==', v(n), int(0)), [print(true, w3)], [print(true, w4)])]),
    print(true, 'n = ', v(n))];
}

/** Átomo de condición sobre las variables. */
function atom(r: Rng, vs: string[]): Expr {
  const [x, y] = r.sample(vs, 2);
  switch (r.int(0, 4)) {
    case 0: return bin(r.pick(['>', '<', '>=', '<='] as BinOp[]), v(x), v(y));
    case 1: return bin(r.pick(['==', '!='] as BinOp[]), bin('%', v(x), int(r.pick([2, 3]))), int(r.int(0, 1)));
    case 2: return bin(r.pick(['>', '<='] as BinOp[]), bin('+', v(x), v(y)), int(r.int(8, 20)));
    case 3: return bin(r.pick(['>', '<', '!='] as BinOp[]), v(x), int(r.int(3, 12)));
    default: return bin('==', v(x), int(r.int(4, 10)));
  }
}
function cond(r: Rng, vs: string[], d: number): Expr {
  const a = atom(r, vs);
  if (d === 2) return r.bool(0.5) ? a : bin(r.pick(['&&', '||'] as BinOp[]), a, atom(r, vs));
  const b = bin(r.pick(['&&', '||'] as BinOp[]), r.bool(0.3) ? not(a) : a, atom(r, vs));
  return r.bool(0.4) ? bin(r.pick(['&&', '||'] as BinOp[]), b, atom(r, vs)) : b;
}
function update(r: Rng, vs: string[]): Stmt {
  const [x, y] = r.sample(vs, 2);
  switch (r.int(0, 4)) {
    case 0: return set(x, int(r.int(2, 6)), r.pick(['+=', '-=']));
    case 1: return set(x, v(y), r.pick(['+=', '-=']));
    case 2: return set(x, bin('+', bin('%', v(y), int(r.int(3, 5))), int(1)));
    case 3: return step(x, r.pick(['++', '--']));
    default: return set(x, int(2), '*=');
  }
}

function blocks(r: Rng, d: number): Stmt[] {
  const vs = d === 3 ? ['x', 'y', 'z'] : ['x', 'y'];
  const words = r.sample(WORDS, 10);
  let w = 0;
  const branch = (): Stmt[] => [print(true, words[w++ % words.length]), ...(r.bool(0.75) ? [update(r, vs)] : [])];
  const body: Stmt[] = [decl('int', ...vs.map(n => [n, int(r.int(1, 12))] as [string, Expr]))];
  const n = d === 2 ? r.int(2, 3) : 2;
  for (let i = 0; i < n; i++) {
    const shape = r.int(0, 2);
    const cnd = cond(r, vs, d);
    if (d === 3 && i === 0) {
      // Un if dentro de otro (en el bloque verdadero o en el else).
      const inner = iff(cond(r, vs, 2), branch(), branch());
      body.push(r.bool() ? iff(cnd, [inner], branch()) : iff(cnd, branch(), [inner]));
    } else if (shape === 0) body.push(iff(cnd, branch()));
    else if (shape === 1) body.push(iff(cnd, branch(), branch()));
    else body.push(iff(cnd, branch(), [iff(cond(r, vs, d), branch(), branch())]));
  }
  body.push(print(true, `${vs[0]} = `, v(vs[0]), ...vs.slice(1).flatMap(n => [`, ${n} = `, v(n)])));
  return body;
}

export const pcIf: Generator = {
  id: 'pc-if',
  topic: 'conditionals',
  title: 'if, else if y else',
  description: 'Salida de un programa con decisiones: cadenas if / else if / else (rangos y divisibilidad, con ramas inalcanzables), varios if seguidos que cambian las variables e if anidados con condiciones compuestas.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const body = d === 1 ? chain(r) : blocks(r, d);
      try {
        const { rows, res } = ifRows(body);
        const taken = rows.map(x => x[2]);
        // Al menos una condición verdadera y una falsa (salvo en el nivel normal, que puede acertar a la primera).
        if (d > 1 && (!taken.includes('verdadera') || !taken.includes('falsa'))) continue;
        if (d === 1 && rows.length < 2 && r.bool(0.7)) continue;
        if (res.out.split('\n').some(l => /-?\d{4,}/.test(l))) continue;
        return make(base, body, rows, d);
      } catch { continue; }
    }
  },
};

function make(base: Base, body: Stmt[], rows: string[][], d: number) {
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body,
    hints: [
      `En una cadena ${c('if')} / ${c('else if')} / ${c('else')} se ejecuta solo el primer bloque cuya condición es verdadera; las demás ya no se evalúan.`,
      d === 1 ? 'Sustituye el valor de la variable en cada condición, en orden, hasta encontrar la primera verdadera.' : `Los ${c('if')} separados se evalúan todos, uno tras otro, con los valores que dejaron los anteriores. ${c('&&')} exige que ambas condiciones se cumplan; ${c('||')}, que se cumpla al menos una.`,
    ],
    steps: res => {
      const lines = res.out.replace(/\n+$/, '').split('\n').length;
      const st: Step[] = [decisionStep(rows)];
      st.push({ text: `Se imprime lo que hay en los bloques que se ejecutaron, en orden${d > 1 ? ', y al final los valores que quedaron en las variables' : ''}: ${lines === 1 ? 'una línea' : `${lines} líneas`} en total.` });
      return st;
    },
  });
}
