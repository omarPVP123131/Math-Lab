// Rastreo de ciclos: salida de algoritmos clásicos. Nivel normal: for que acumula e imprime (sumas parciales,
// factorial, múltiplos). Nivel intermedio: while sobre los dígitos de un número (suma, inversión, dígitos pares),
// máximo común divisor de Euclides, Collatz y potencias. Nivel difícil: do-while (que siempre ejecuta al
// menos una vez) y ciclos con break y continue.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { bin, code, decl, hasStmt, int, print, run, set, step, v, type Expr, type Stmt, type Trace } from '../lang';
import { c, outputExercise, traceTable, type Base } from '../shared';

const iff = (cnd: Expr, then: Stmt[], els?: Stmt[]): Stmt => ({ k: 'if', c: cnd, then, ...(els ? { els } : {}) });
const T = (vars: string[]): Trace => ({ id: 'L', vars });
interface Algo { body: Stmt[]; vars: string[]; cond: Expr; what: string; doWhile?: boolean }

function level1(r: Rng): Algo {
  const n = r.int(4, 7);
  const kind = r.int(0, 3);
  const loop = (body: Stmt[], vars: string[], from = 1, cond: Expr = bin('<=', v('i'), int(n)), upd: Stmt = step('i')): Stmt => ({ k: 'for', init: set('i', int(from)), c: cond, upd, body, trace: T(vars) });
  if (kind === 0) {
    const sq = r.bool();
    return { body: [decl('int', ['s', int(0)], ['i']), loop([set('s', sq ? bin('*', v('i'), v('i')) : v('i'), '+='), print(false, v('s'), ' ')], ['i', 's']), print(true), print(true, 'total: ', v('s'))], vars: ['i', 's'], cond: bin('<=', v('i'), int(n)), what: `sumas parciales de ${sq ? 'los cuadrados' : 'los números'} de 1 a ${n}` };
  }
  if (kind === 1) {
    return { body: [decl('int', ['f', int(1)], ['i']), loop([set('f', v('i'), '*='), print(true, v('i'), '! = ', v('f'))], ['i', 'f']), ], vars: ['i', 'f'], cond: bin('<=', v('i'), int(n)), what: 'factoriales' };
  }
  if (kind === 2) {
    const a = r.int(1, 6), b = a + r.int(12, 25), m = r.pick([3, 4, 5]), k = r.pick([1, 2]);
    const cond = bin('<=', v('i'), int(b));
    return { body: [decl('int', ['cont', int(0)], ['i']), loop([iff(bin('==', bin('%', v('i'), int(m)), int(0)), [print(false, v('i'), ' '), step('cont')])], ['i', 'cont'], a, cond, k === 1 ? step('i') : set('i', int(k), '+=')), print(true), print(true, 'cont = ', v('cont'))], vars: ['i', 'cont'], cond, what: `múltiplos de ${m}` };
  }
  const a = r.int(2, 5), q = r.int(2, 3);
  return { body: [decl('int', ['t', int(a)], ['i']), loop([print(false, v('t'), ' '), set('t', ((c: number) => c === 0 ? bin('*', v('t'), int(q)) : bin(c < 0 ? '-' : '+', bin('*', v('t'), int(q)), int(1)))(r.int(-1, 1)))], ['i', 't'], 1), print(true)], vars: ['i', 't'], cond: bin('<=', v('i'), int(n)), what: 'términos de una sucesión' };
}

function level2(r: Rng): Algo {
  const kind = r.int(0, 4);
  if (kind <= 1) {
    const n = r.int(1000, 98765);
    const which = r.int(0, 2);
    const body: Stmt[] = which === 0
      ? [decl('int', ['n', int(n)], ['s', int(0)]), { k: 'while', c: bin('>', v('n'), int(0)), body: [set('s', bin('%', v('n'), int(10)), '+='), set('n', int(10), '/=')], trace: T(['n', 's']) }, print(true, 's = ', v('s'))]
      : which === 1
        ? [decl('int', ['n', int(n)], ['inv', int(0)]), { k: 'while', c: bin('>', v('n'), int(0)), body: [set('inv', bin('+', bin('*', v('inv'), int(10)), bin('%', v('n'), int(10)))), set('n', int(10), '/='), print(false, v('inv'), ' ')], trace: T(['n', 'inv']) }, print(true)]
        : [decl('int', ['n', int(n)], ['p', int(0)]), { k: 'while', c: bin('!=', v('n'), int(0)), body: [iff(bin('==', bin('%', v('n'), int(2)), int(0)), [step('p'), print(false, bin('%', v('n'), int(10)), ' ')]), set('n', int(10), '/=')], trace: T(['n', 'p']) }, print(true), print(true, 'p = ', v('p'))];
    return { body, vars: body[1].k === 'while' ? (body[1].trace!.vars) : [], cond: (body[1] as { c: Expr }).c, what: ['suma de dígitos', 'número invertido', 'dígitos pares'][which] };
  }
  if (kind === 2) {
    const g = r.int(2, 9), a = g * r.int(3, 15), b = g * r.int(2, 12);
    return { body: [decl('int', ['a', int(Math.max(a, b))], ['b', int(Math.min(a, b))], ['t', int(0)]), { k: 'while', c: bin('!=', v('b'), int(0)), body: [set('t', bin('%', v('a'), v('b'))), set('a', v('b')), set('b', v('t')), print(false, v('a'), ' ')], trace: T(['a', 'b', 't']) }, print(true), print(true, 'mcd = ', v('a'))], vars: ['a', 'b', 't'], cond: bin('!=', v('b'), int(0)), what: 'algoritmo de Euclides' };
  }
  if (kind === 3) {
    const n = r.pick([3, 5, 6, 7, 9, 10, 11, 12, 13, 17]);
    return { body: [decl('int', ['n', int(n)], ['pasos', int(0)]), { k: 'while', c: bin('!=', v('n'), int(1)), body: [iff(bin('==', bin('%', v('n'), int(2)), int(0)), [set('n', int(2), '/=')], [set('n', bin('+', bin('*', int(3), v('n')), int(1)))]), step('pasos'), print(false, v('n'), ' ')], trace: T(['n', 'pasos']) }, print(true), print(true, 'pasos = ', v('pasos'))], vars: ['n', 'pasos'], cond: bin('!=', v('n'), int(1)), what: 'sucesión de Collatz' };
  }
  const b = r.pick([2, 3, 5]), n = r.int(20, 700);
  return { body: [decl('int', ['n', int(n)], ['p', int(1)], ['e', int(0)]), { k: 'while', c: bin('<=', bin('*', v('p'), int(b)), v('n')), body: [set('p', int(b), '*='), step('e')], trace: T(['p', 'e']) }, print(true, 'e = ', v('e'), ', p = ', v('p'))], vars: ['p', 'e'], cond: bin('<=', bin('*', v('p'), int(b)), v('n')), what: `mayor potencia de ${b} que no pasa de ${n}` };
}

function level3(r: Rng): Algo {
  const kind = r.int(0, 2);
  if (kind === 0) {
    // do-while: a veces la condición ya es falsa al principio y el cuerpo se ejecuta una sola vez.
    const x = r.int(3, 30), k = r.int(2, 6), lim = r.bool(0.4) ? x + r.int(1, 10) : r.int(-5, x - 2 * k);
    const body: Stmt[] = [decl('int', ['x', int(x)], ['veces', int(0)]), { k: 'do', body: [print(false, v('x'), ' '), set('x', int(k), '-='), step('veces')], c: bin('>', v('x'), int(lim)), trace: T(['x', 'veces']) }, print(true), print(true, 'veces = ', v('veces'))];
    return { body, vars: ['x', 'veces'], cond: bin('>', v('x'), int(lim)), what: 'do-while', doWhile: true };
  }
  const n = r.int(8, 15), m = r.pick([3, 4, 5]), lim = r.int(12, 40);
  const cond = bin('<=', v('i'), int(n));
  const body: Stmt[] = [decl('int', ['s', int(0)], ['i']), {
    k: 'for', init: set('i', int(1)), c: cond, upd: step('i'), trace: T(['i', 's']),
    body: kind === 1
      ? [iff(bin('==', bin('%', v('i'), int(m)), int(0)), [{ k: 'continue' }]), iff(bin('>', bin('+', v('s'), v('i')), int(lim)), [{ k: 'break' }]), set('s', v('i'), '+='), print(false, v('i'), ' ')]
      : [set('s', v('i'), '+='), iff(bin('==', bin('%', v('s'), int(m)), int(0)), [print(false, v('s'), ' '), { k: 'continue' }]), iff(bin('>', v('s'), int(lim)), [{ k: 'break' }])],
  }, print(true), print(true, 'i = ', v('i'), ', s = ', v('s'))];
  return { body, vars: ['i', 's'], cond, what: 'break y continue' };
}

export const plTrace: Generator = {
  id: 'pl-trace',
  topic: 'loops',
  title: 'Rastreo de ciclos',
  description: 'Salida de algoritmos con ciclos: sumas parciales y factoriales con for, dígitos de un número, algoritmo de Euclides, Collatz y potencias con while, do-while que se ejecuta al menos una vez y ciclos con break y continue.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const al = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      try {
        const res = run(al.body);
        const rows = res.traces.L ?? [];
        if (!res.out.trim() || res.out.startsWith('\n') || rows.length < 3 || rows.length > 22) continue;
        if (/-?\d{7,}/.test(res.out) || res.out.replace(/\n+$/, '').length > 90) continue;
        return make(base, al, d);
      } catch { continue; }
    }
  },
};

function make(base: Base, al: Algo, d: number) {
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: al.body,
    hints: [
      `Haz una tabla con el valor de cada variable cada vez que se evalúa la condición del ciclo y anota lo que se imprime en cada vuelta.`,
      d === 3 ? `${c('do { … } while (cond);')} ejecuta el cuerpo antes de evaluar la condición: al menos una vez. ${c('continue')} salta al final de la vuelta (en un ${c('for')}, al incremento); ${c('break')} sale del ciclo.`
        : d === 2 ? `${c('n % 10')} es el último dígito de ${c('n')} y ${c('n /= 10')} lo quita (división entera).`
          : `${c('printf')}, ${c('cout')} y ${c('System.out.print')} sin salto de línea dejan todo en el mismo renglón; ${c('\\n')}, ${c('endl')} y ${c('println')} terminan la línea.`,
    ],
    steps: res => {
      const rows = res.traces.L;
      const st: Step[] = [];
      st.push({
        text: al.doWhile
          ? `En un ${c('do-while')} el cuerpo se ejecuta primero y la condición ${c(code(al.cond))} se evalúa al final de cada vuelta. Valores al evaluarla:`
          : `Se rastrea el ciclo (${al.what}): valores al evaluar la condición ${c(code(al.cond))} y lo que se imprime en la vuelta que empieza (↵ es un salto de línea).`,
        table: traceTable(rows, al.vars, { cond: code(al.cond), out: !al.doWhile }),
      });
      if (al.doWhile) st.push({ text: `El cuerpo se ejecutó ${rows.length} ${rows.length === 1 ? 'vez' : 'veces'}${rows[0] && !rows[0].cond ? ': la condición ya era falsa en la primera evaluación, pero el cuerpo se ejecutó antes de comprobarla' : ''}.` });
      const brk = hasStmt(al.body, 'break');
      if (brk && rows[rows.length - 1].cond) st.push({ text: `La última fila tiene la condición verdadera: el ciclo no terminó por la condición sino por el ${c('break')}.` });
      st.push({ text: 'Después del ciclo se ejecutan las instrucciones que siguen, con los valores finales de las variables.' });
      return st;
    },
  });
}
