// Tipos y conversiones: división entera guardada en un double, el alcance de un cast ((double) a / b
// frente a (double) (a / b)), el orden de izquierda a derecha (a / b * 2.0 frente a 2.0 * a / b) y la
// conversión a int, que trunca hacia cero. Nivel normal: una declaración. Nivel intermedio: dos declaraciones que se
// contrastan. Nivel difícil: tres, la última depende de las anteriores.
import type { Generator, ProofPart, Step, Trap } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { bin, cast, dbl, decl, int, listing, run, set, v, valStr, varsIn, type Expr, type Stmt, type Ty } from '../lang';
import { c, execStep, numberSpec, qOf, reduceRows, stmtCode, valuesExercise, type Base } from '../shared';

interface Ctx { a: number; b: number; r: Rng; prev: { name: string; t: Ty }[] }
interface Tpl { stmt: Stmt; name: string; t: Ty; trap?: (vals: Map<string, Q>) => Trap<Q> | null }

const A = () => v('a'), B = () => v('b');
const tq = (x: Q) => { const f = x.floor(); return Q.of(x.sign() < 0 && !x.isInt() ? f + 1n : f); };
const exact = (k: Ctx) => Q.of(k.a, k.b), whole = (k: Ctx) => tq(exact(k));
/** Literal double m/4 que no es entero: 2.75, 1.25, 3.5… */
const quarter = (r: Rng) => { for (;;) { const m = r.int(5, 31); if (m % 4) return m; } };

type Make = (k: Ctx, name: string) => Tpl;
const T: Record<string, Make> = {
  intdiv: (k, n) => ({ name: n, t: 'double', stmt: decl('double', [n, bin('/', A(), B())]),
    trap: () => ({ value: exact(k), message: `${c('a / b')} es una división entre dos ${c('int')}: el resultado ya es entero cuando se convierte a ${c('double')}.` }) }),
  castfirst: (k, n) => ({ name: n, t: 'double', stmt: decl('double', [n, bin('/', cast('double', A()), B())]),
    trap: () => ({ value: whole(k), message: `El cast se aplica solo a ${c('a')}, antes de dividir: la división ya es entre ${c('double')} y conserva los decimales.` }) }),
  castlate: (k, n) => ({ name: n, t: 'double', stmt: decl('double', [n, cast('double', bin('/', A(), B()))]),
    trap: () => ({ value: exact(k), message: `El cast se aplica al resultado de ${c('a / b')}, que ya es una división entera.` }) }),
  divdouble: (k, n) => ({ name: n, t: 'double', stmt: decl('double', [n, bin('/', A(), cast('double', B()))]),
    trap: () => ({ value: whole(k), message: `Basta con que uno de los operandos sea ${c('double')} para que la división conserve los decimales.` }) }),
  avg: (k, n) => ({ name: n, t: 'double', stmt: decl('double', [n, bin('/', bin('+', A(), B()), int(2))]),
    trap: () => ({ value: Q.of(k.a + k.b, 2), message: `${c('(a + b) / 2')} divide dos enteros: para conservar el .5 hace falta ${c('2.0')}.` }) }),
  avg2: (k, n) => ({ name: n, t: 'double', stmt: decl('double', [n, bin('/', bin('+', A(), B()), dbl(2))]),
    trap: () => ({ value: tq(Q.of(k.a + k.b, 2)), message: `Con ${c('2.0')} la división es entre ${c('double')} y conserva los decimales.` }) }),
  order: (k, n) => ({ name: n, t: 'double', stmt: decl('double', [n, bin('*', bin('/', A(), B()), dbl(2))]),
    trap: () => ({ value: exact(k).mul(Q.of(2)), message: `Se evalúa de izquierda a derecha: primero ${c('a / b')} (división entera) y después ${c('* 2.0')}.` }) }),
  order2: (k, n) => ({ name: n, t: 'double', stmt: decl('double', [n, bin('/', bin('*', dbl(2), A()), B())]),
    trap: () => ({ value: whole(k).mul(Q.of(2)), message: `Primero se calcula ${c('2.0 * a')}, que ya es ${c('double')}; por eso la división conserva los decimales.` }) }),
  trunc: (k, n) => {
    const m = quarter(k.r), f = k.r.int(2, 5);
    const p = Q.of(m * f, 4);
    return { name: n, t: 'int', stmt: decl('int', [n, cast('int', bin('*', dbl(m, 4), int(f)))]),
      trap: () => ({ value: p.isInt() ? p.add(Q.ONE) : Q.of(p.floor() + 1n), message: `La conversión a ${c('int')} descarta la parte decimal: no redondea.` }) };
  },
  sumcast: (k, n) => {
    let m1 = 0, m2 = 0;
    do { m1 = quarter(k.r); m2 = quarter(k.r); } while ((m1 % 4) + (m2 % 4) < 4);
    return { name: n, t: 'int', stmt: decl('int', [n, bin('+', cast('int', dbl(m1, 4)), cast('int', dbl(m2, 4)))]),
      trap: () => ({ value: Q.of(Q.of(m1 + m2, 4).floor()), message: `Cada cast se aplica a su propio operando antes de sumar: se descarta la parte decimal de cada uno.` }) };
  },
  negcast: (k, n) => {
    const m = quarter(k.r);
    return { name: n, t: 'int', stmt: decl('int', [n, cast('int', dbl(-m, 4))]),
      trap: () => ({ value: Q.of(Q.of(-m, 4).floor()), message: `La conversión a ${c('int')} trunca hacia cero: con negativos el resultado sube (${c('(int) -2.75')} es ${c('-2')}).` }) };
  },
};
/** Declaraciones del nivel difícil que usan una variable double anterior. */
const DEP: Record<string, (k: Ctx, n: string, x: string) => Tpl> = {
  mix: (k, n, x) => ({ name: n, t: 'double', stmt: decl('double', [n, bin('+', v(x), bin('/', A(), B()))]),
    trap: vals => ({ value: vals.get(x)!.add(exact(k)), message: `En ${c(`${x} + a / b`)} la división ${c('a / b')} se hace primero y entre enteros.` }) }),
  scale: (_k, n, x) => ({ name: n, t: 'int', stmt: decl('int', [n, bin('%', cast('int', bin('*', v(x), int(10))), B())]),
    trap: vals => ({ value: tq(vals.get(x)!).mul(Q.of(10)), message: `Falta aplicar ${c('% b')} al resultado de la conversión.` }) }),
  compound: (k, _n, x) => ({ name: x, t: 'double', stmt: set(x, bin('/', bin('%', A(), B()), dbl(2)), '+='),
    trap: vals => ({ value: vals.get(x)!.add(Q.of(k.a % k.b)), message: `${c('a % b / 2.0')}: el residuo se divide entre ${c('2.0')} antes de sumarlo a ${c(x)}.` }) }),
};

export const peCast: Generator = {
  id: 'pe-cast',
  topic: 'expressions',
  title: 'Tipos y conversiones',
  description: 'División entera guardada en un double, alcance de un cast ((double) a / b frente a (double) (a / b)), orden de evaluación con decimales y conversión a int, que trunca hacia cero.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = r.pick([2, 4, 5, 8]);
      let a = r.int(7, 39);
      while (a % b === 0 || (a + b) % 2 === 0) a = r.int(7, 39);
      const k: Ctx = { a, b, r, prev: [] };
      let tpls: Tpl[];
      if (d === 1) tpls = [T[r.pick(['intdiv', 'castfirst', 'divdouble', 'avg', 'avg2', 'trunc', 'negcast'])](k, r.pick(['x', 'p', 'q']))];
      else if (d === 2) {
        const pair = r.pick([['intdiv', 'castfirst'], ['castlate', 'divdouble'], ['order', 'order2'], ['avg', 'avg2'], ['castfirst', 'castlate'], ['trunc', 'sumcast'], ['intdiv', 'negcast']]);
        tpls = r.shuffle(pair).map((t, i) => T[t](k, ['x', 'y'][i]));
      } else {
        const first = T[r.pick(['intdiv', 'castfirst', 'castlate', 'order2', 'avg2'])](k, 'x');
        const mid = T[r.pick(['trunc', 'sumcast', 'negcast'])](k, 'n');
        const dep = r.pick(Object.keys(DEP));
        const last = DEP[dep](k, dep === 'compound' ? 'x' : dep === 'scale' ? 'm' : 'y', 'x');
        tpls = [first, mid, last];
      }
      const body: Stmt[] = [decl('int', ['a', int(a)], ['b', int(b)]), ...tpls.map(t => t.stmt)];
      try { return make(base, body, tpls); } catch { continue; }
    }
  },
};

function make(base: Base, body: Stmt[], tpls: Tpl[]) {
  const res = run(body);
  const names = [...new Set(tpls.map(t => t.name))];
  // Valores antes de cada declaración, para las trampas que dependen de variables anteriores.
  const before = (i: number) => new Map([...res.snaps[i]].filter(([, x]) => x.t !== 'bool').map(([n, x]) => [n, qOf(x)]));
  const trapsFor = (name: string): Trap<Q>[] => tpls.flatMap((t, i) => {
    if (t.name !== name || !t.trap) return [];
    // La trampa de la última asignación de la variable es la que se compara con su valor final.
    const lastIdx = tpls.map(x => x.name).lastIndexOf(name);
    if (i !== lastIdx) return [];
    const tr = t.trap(before(i)); return tr ? [tr] : [];
  });
  for (const t of tpls) if (t.t === 'double') {
    const x = qOf(res.env.get(t.name));
    if (x.mul(Q.of(1000)).isInt() === false) throw new Error('decimal largo');
  }
  const steps: Step[] = [{ text: `Reglas (iguales en C, C++ y Java): una operación entre dos ${c('int')} da un ${c('int')} (la división descarta los decimales); si uno de los operandos es ${c('double')}, el otro se convierte y el resultado es ${c('double')}. Un cast como ${c('(double)')} o ${c('(int)')} se aplica a lo que tiene inmediatamente a la derecha.` }];
  tpls.forEach((t, i) => {
    const s = t.stmt;
    const e: Expr = s.k === 'decl' ? s.vars[0].init! : s.k === 'set' ? bin('+', v(t.name), (s as { e: Expr }).e) : int(0);
    const env = res.snaps[i];
    const val = res.snaps[i + 1].get(t.name);
    steps.push({
      text: `${c(stmtCode(s))}${s.k === 'set' ? ` equivale a ${c(`${t.name} = ${t.name} + (a % b / 2.0)`)}` : ''}${varsIn(e).length ? `. Con ${varsIn(e).map(n => c(`${n} = ${valStr(env.get(n))}`)).join(', ')}:` : ':'}`,
      table: { head: ['Operación', 'Expresión'], rows: reduceRows(e, env) },
    });
    steps.push({ text: `Se guarda en ${c(t.name)}, de tipo ${c(t.t)}: ${c(valStr(val))}.${t.t === 'double' && qOf(val).isInt() ? ` (Un ${c('double')} entero se muestra con ${c('.0')}.)` : ''}` });
  });
  if (names.length === 1) {
    const name = names[0];
    const val = res.env.get(name);
    const code = listing(body, true);
    return {
      ...base,
      prompt: `Al ejecutar el programa, ¿qué valor queda en ${c(name)}?`,
      code,
      answer: numberSpec(qOf(val), `Valor de ${c(name)}`, trapsFor(name), `Revisa en qué momento la operación es entre enteros y en cuál entre ${c('double')}.`),
      answerTex: `\\texttt{${name}} = ${valStr(val)}`,
      hints: hints(),
      steps: [...steps, ...execStep(code)],
    };
  }
  const parts: ProofPart[] = names.map(n => ({
    key: n, title: `Valor de ${n}`, prompt: `El valor final de ${c(n)}.`,
    spec: numberSpec(qOf(res.env.get(n)), c(n), trapsFor(n)),
    answerTex: valStr(res.env.get(n)),
  }));
  return valuesExercise(base, { prompt: 'Al ejecutar el programa, ¿qué valor queda en cada variable?', body, parts, hints: hints(), steps });
}

const hints = () => [
  `La división entre dos ${c('int')} es entera aunque el resultado se guarde en un ${c('double')}: ${c('double x = 7 / 2;')} guarda ${c('3.0')}.`,
  `Un cast se aplica solo a lo que tiene a la derecha: ${c('(double) 7 / 2')} es ${c('3.5')}, pero ${c('(double) (7 / 2)')} es ${c('3.0')}. ${c('(int)')} trunca hacia cero: ${c('(int) -2.75')} es ${c('-2')}.`,
];
