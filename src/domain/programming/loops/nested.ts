// Ciclos anidados que dibujan patrones. Nivel normal: rectángulos y triángulos de asteriscos o de números.
// Nivel intermedio: triángulos invertidos, pirámides con espacios a la izquierda y tablas de productos. Nivel difícil:
// patrones con condiciones dentro del ciclo interno (tablero, diagonales) o con break y continue.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { bin, code, decl, int, print, run, set, step, usesVar, v, type Expr, type Stmt } from '../lang';
import { c, outputExercise, type Base } from '../shared';

const iff = (cnd: Expr, then: Stmt[], els?: Stmt[]): Stmt => ({ k: 'if', c: cnd, then, ...(els ? { els } : {}) });
const forLoop = (x: string, from: Expr, cond: Expr, body: Stmt[]): Stmt => ({ k: 'for', init: set(x, from), c: cond, upd: step(x), body });
interface Pat { body: Stmt[]; inner: Stmt[]; outerCond: Expr; n: number; what: string }

function pattern(r: Rng, d: number): Pat {
  const n = r.int(3, 5);
  const I = v('i'), J = v('j'), N = int(n);
  const sym = r.pick(['*', '#', '+', 'o']);
  const outerCond = bin('<=', I, N);
  let inner: Stmt[];
  let what: string;
  if (d === 1) {
    const kind = r.int(0, 3);
    const m = r.int(3, 6);
    inner = kind === 0 ? [forLoop('j', int(1), bin('<=', J, int(m)), [print(false, sym)])]
      : kind === 1 ? [forLoop('j', int(1), bin('<=', J, I), [print(false, sym)])]
        : kind === 2 ? [forLoop('j', int(1), bin('<=', J, I), [print(false, J)])]
          : [forLoop('j', int(1), bin('<=', J, I), [print(false, I)])];
    what = ['rectángulo', 'triángulo', 'triángulo de números', 'triángulo de números'][kind];
  } else if (d === 2) {
    const kind = r.int(0, 3);
    inner = kind === 0 ? [forLoop('j', I, bin('<=', J, N), [print(false, sym)])]
      : kind === 1 ? [forLoop('j', int(1), bin('<=', J, bin('-', N, I)), [print(false, ' ')]), forLoop('k', int(1), bin('<=', v('k'), I), [print(false, sym)])]
        : kind === 2 ? [forLoop('j', int(1), bin('<=', J, bin('-', N, I)), [print(false, ' ')]), forLoop('k', int(1), bin('<=', v('k'), bin('-', bin('*', int(2), I), int(1))), [print(false, sym)])]
          : [forLoop('j', int(1), bin('<=', J, int(r.int(3, 5))), [print(false, bin('*', I, J), ' ')])];
    what = ['triángulo invertido', 'triángulo alineado a la derecha', 'pirámide', 'tabla de productos'][kind];
  } else {
    const kind = r.int(0, 3);
    const s2 = sym === '*' ? '-' : '.';
    inner = kind === 0 ? [forLoop('j', int(1), bin('<=', J, N), [iff(bin('==', bin('%', bin('+', I, J), int(2)), int(0)), [print(false, sym)], [print(false, s2)])])]
      : kind === 1 ? [forLoop('j', int(1), bin('<=', J, N), [iff(bin('||', bin('==', J, I), bin('==', bin('+', I, J), bin('+', N, int(1)))), [print(false, sym)], [print(false, s2)])])]
        : kind === 2 ? [forLoop('j', int(1), bin('<=', J, N), [iff(bin('==', J, I), [{ k: 'continue' }]), print(false, J)])]
          : [forLoop('j', int(1), bin('<=', J, N), [iff(bin('>', bin('*', I, J), int(r.int(n + 1, 2 * n))), [{ k: 'break' }]), print(false, bin('*', I, J), ' ')])];
    what = ['tablero', 'diagonales', 'números con continue', 'productos con break'][kind];
  }
  const vars: [string, Expr?][] = [['i'], ['j'], ...(usesVar(inner, 'k') ? [['k'] as [string]] : [])];
  const body: Stmt[] = [decl('int', ...vars), forLoop('i', int(1), outerCond, [...inner, print(true)])];
  return { body, inner, outerCond, n, what };
}

export const plNested: Generator = {
  id: 'pl-nested',
  topic: 'loops',
  title: 'Ciclos anidados y patrones',
  description: 'Patrones que imprimen dos ciclos anidados: rectángulos, triángulos y pirámides de símbolos o de números, tablas de productos y patrones con condiciones, break y continue en el ciclo interno.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const p = pattern(r, d);
      try {
        const res = run(p.body);
        const lines = res.out.replace(/\n+$/, '').split('\n');
        if (lines.some(l => !l.trim()) || res.out.length > 120) continue;
        return make(base, p);
      } catch { continue; }
    }
  },
};

function make(base: Base, p: Pat) {
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa? Respeta los espacios al inicio de cada línea (los del final no importan).',
    body: p.body,
    hints: [
      `Por cada valor de ${c('i')}, el ciclo interno se ejecuta completo y después se imprime el salto de línea: cada vuelta del ciclo externo es una línea.`,
      `Escribe, para cada ${c('i')}, qué valores toma la variable del ciclo interno y qué se imprime con cada uno.`,
    ],
    steps: res => {
      const lines = res.out.replace(/\n+$/, '').split('\n');
      const innerCode = (i: number) => p.inner.map(s => s.k === 'for' ? `${c(`${s.init && s.init.k === 'set' ? `${s.init.name} = ${code(s.init.e).replace(/\bi\b/g, String(i))}` : ''}`)} mientras ${c(code(s.c).replace(/\bi\b/g, String(i)))}` : '').filter(Boolean).join('; luego ');
      const st: Step[] = [{
        text: `Cada vuelta del ciclo externo (${c('i')} de 1 a ${p.n}) produce una línea del ${p.what}:`,
        table: { head: [c('i'), 'Ciclo interno', 'Línea impresa'], rows: lines.map((l, k) => [`${k + 1}`, innerCode(k + 1), c(l.replace(/ /g, '·'))]) },
      }];
      st.push({ text: `${lines.some(l => l.includes(' ')) ? 'En la tabla, · representa un espacio. ' : ''}Al final de cada línea, el salto de línea lo imprime la instrucción que sigue al ciclo interno.` });
      return st;
    },
  });
}
