// Índices válidos: elegir el encabezado del for que recorre el arreglo produciendo una salida dada. Los
// índices válidos de un arreglo de n elementos son 0 … n − 1; las opciones incorrectas son los errores
// típicos: empezar en 1, llegar hasta n (i <= n), bajar desde n, detenerse uno antes. Las que se salen
// del arreglo se explican según el lenguaje: Java lanza ArrayIndexOutOfBoundsException; en C y C++ no hay
// revisión y el comportamiento no está definido. Nivel normal: recorrido completo o de posiciones pares.
// Nivel intermedio: recorrido al revés. Nivel difícil: pares de vecinos (a[i + 1] − a[i]) o simétricos (a[i] + a[n − 1 − i]).
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { arr, at, bin, decl, emit, InvalidProgram, listingOf, print, run, type BinOp, type Expr, type Program, type RunOptions, type Stmt, LANGS } from '../lang';
import { BLANK, PY_NEGATIVE, langOptions, langStep, langText, otherVersions, withLangText, withOther, type ResultLang } from '../blanks';
import { c, outputTex, type Base } from '../shared';
import { I, N, k, values } from './lib';

interface Head { from: Expr; op: BinOp; to: Expr; down?: boolean; by?: number }
const H = (from: Expr, op: BinOp, to: Expr, o: { down?: boolean; by?: number } = {}): Head => ({ from, op, to, ...o });
const n1 = bin('-', N, k(1)), n2 = bin('-', N, k(2)), half = bin('/', N, k(2));
const loopOf = (h: Head, body: Stmt[]): Stmt => ({
  k: 'for', init: decl('int', ['i', h.from]), c: bin(h.op, I, h.to),
  upd: (h.by ?? 1) === 1 ? { k: 'step', name: 'i', op: h.down ? '--' : '++' } : { k: 'set', name: 'i', op: h.down ? '-=' : '+=', e: k(h.by!) }, body,
});
/** «int i = 0; i < n; i++» */
const headText = (h: Head) => { const l = emit([loopOf(h, [])], 'c', false).split('\n')[0]; return l.slice(l.indexOf('(') + 1, l.lastIndexOf(')')); };

interface Variant { body: Stmt[]; correct: Head; wrong: Head[]; what: string }

function variant(r: Rng, d: number): Variant {
  const show = (e: Expr) => [print(false, e, ' ')];
  if (d === 1) {
    if (r.bool()) return { body: show(at('a', I)), correct: r.bool() ? H(k(0), '<', N) : H(k(0), '<=', n1), wrong: [H(k(1), '<', N), H(k(0), '<=', N), H(k(1), '<=', N), H(k(0), '<', n1)], what: 'todos los elementos, del primero (índice 0) al último (índice n − 1)' };
    return { body: show(at('a', I)), correct: H(k(0), '<', N, { by: 2 }), wrong: [H(k(1), '<', N, { by: 2 }), H(k(0), '<=', N, { by: 2 }), H(k(2), '<', N, { by: 2 }), H(k(0), '<', n1, { by: 2 })], what: 'los elementos de índice par: 0, 2, 4, …' };
  }
  if (d === 2) return { body: show(at('a', I)), correct: H(n1, '>=', k(0), { down: true }), wrong: [H(N, '>', k(0), { down: true }), H(n1, '>', k(0), { down: true }), H(N, '>=', k(0), { down: true }), H(n2, '>=', k(0), { down: true }), H(n1, '>=', k(1), { down: true })], what: 'los elementos al revés, del índice n − 1 al 0' };
  if (r.bool()) return { body: show(bin('-', at('a', bin('+', I, k(1))), at('a', I))), correct: H(k(0), '<', n1), wrong: [H(k(0), '<', N), H(k(1), '<', N), H(k(0), '<=', n1), H(k(0), '<', n2), H(k(1), '<=', n1)], what: 'las diferencias entre vecinos a[i + 1] − a[i]: con n elementos hay n − 1 pares, e i + 1 debe llegar como máximo a n − 1' };
  return { body: show(bin('+', at('a', I), at('a', bin('-', n1, I)))), correct: H(k(0), '<', half), wrong: [H(k(0), '<', N), H(k(0), '<=', half), H(k(1), '<', half), H(k(0), '<', n1)], what: 'la suma de cada elemento con su simétrico a[n − 1 − i], una vez por par: i va de 0 a n / 2 − 1' };
}

const program = (a: number[], h: Head, body: Stmt[]): Program => ({ funcs: [], main: [arr('a', a), decl('int', ['n', k(a.length)]), loopOf(h, body), print(true)] });
type Res = { out: string } | { oob: number };
function result(p: Program, opts: RunOptions = {}): Res | null {
  try { return { out: run(p, opts).out.replace(/\n+$/, '') }; } catch (e) {
    const m = e instanceof InvalidProgram ? /índice fuera de rango: (-?\d+)/.exec(e.message) : null;
    return m ? { oob: Number(m[1]) } : null;
  }
}

export const paBounds: Generator = {
  id: 'pa-bounds',
  topic: 'arrays',
  title: 'Índices válidos',
  description: 'Elegir el encabezado del for que recorre un arreglo para producir una salida dada, entre opciones con los errores típicos (empezar en 1, i <= n, bajar desde n) y sus consecuencias en cada lenguaje: recorrido completo o de índices pares (normal), al revés (intermedio), vecinos y simétricos (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const t = variant(r, d);
      const n = d === 3 ? r.int(5, 7) : r.int(5, 6);
      const a = values(r, n, 1, 40, true);
      const target = result(program(a, t.correct, t.body));
      if (!target || !('out' in target)) continue;
      const seen = new Set([target.out]);
      const wrong: { h: Head; res: Res }[] = [];
      for (const h of r.shuffle(t.wrong)) {
        const res = result(program(a, h, t.body));
        if (!res) continue;
        if ('out' in res) { if (seen.has(res.out)) continue; seen.add(res.out); }
        wrong.push({ h, res });
        if (wrong.length === 3) break;
      }
      if (wrong.length < 3 || !wrong.some(w => 'oob' in w.res)) continue;
      return make(base, r, a, t, target.out, wrong);
    }
  },
};

function make(base: Base, r: Rng, a: number[], t: Variant, target: string, wrong: { h: Head; res: Res }[]) {
  const all = r.shuffle([{ h: t.correct, res: { out: target } as Res, ok: true }, ...wrong.map(w => ({ ...w, ok: false }))]);
  const show = (x: Res | null, l: ResultLang = 'c') => (!x ? 'no es válido' : 'out' in x ? (x.out.trim() ? c(x.out) : '(nada)') : `usa ${c(`a[${x.oob}]`)}: ${l === 'py' ? 'fuera de la lista (IndexError)' : l === 'rs' ? 'fuera del arreglo (panic)' : 'fuera del arreglo'}`);
  // En Python y Rust, cada opción se escribe en ese lenguaje (blanks.ts).
  const ok = all.findIndex(o => o.ok);
  const other = otherVersions(all.map(o => program(a, o.h, t.body)), ok, all.map(o => headText(o.h)), { describe: (p, l, opts) => show(result(p, opts), l) });
  const options = langOptions(all.map(o => headText(o.h)), other);
  const correctId = options[ok].id;
  const listing = withOther(listingOf(program(a, t.correct, t.body)), other);
  const head = `for (${headText(t.correct)})`;
  for (const l of LANGS) {
    if (listing[l]!.split(head).length !== 2) throw new Error(`el hueco no es único: ${head}`);
    listing[l] = listing[l]!.replace(head, `for (${BLANK})`);
  }
  const n = a.length;
  const steps: Step[] = [
    langStep({ text: `El arreglo tiene ${n} elementos: sus índices válidos son 0 … ${n - 1}. La salida pedida son ${t.what}. Se prueba cada encabezado:`, table: { head: ['Opción', 'Encabezado', 'Resultado'], rows: all.map((o, i) => [options[i].id + ')', options[i].label, show(o.res)]) } }, 1, other, undefined, 2),
    withLangText(langText(lab => `Solo ${lab(ok)} produce exactamente la salida. Un índice fuera de 0 … ${n - 1} es un error distinto en cada lenguaje: en Java el programa se detiene con ${c('ArrayIndexOutOfBoundsException')}; en C y C++ no se revisa el índice y el comportamiento no está definido (puede imprimir un valor cualquiera, modificar otra variable o terminar con un error de segmentación).`, all.map(o => headText(o.h)), other), {
      py: `Solo ${c(other.labels.py?.[ok] ?? headText(t.correct))} produce exactamente la salida. En Python, un índice mayor o igual que ${n} detiene el programa con ${c('IndexError')}.${other.pyRules ? ` ${PY_NEGATIVE}` : ''}`,
      rs: `Solo ${c(other.labels.rs?.[ok] ?? headText(t.correct))} produce exactamente la salida. En Rust se revisa cada índice: uno fuera de 0 … ${n - 1} detiene el programa con un ${c('panic')} (index out of bounds).`,
    }),
  ];
  return {
    ...base,
    prompt: '¿Qué encabezado debe ir en el espacio en blanco para que el programa imprima la salida de abajo sin salirse del arreglo?',
    display: outputTex(target),
    code: listing,
    answer: { kind: 'choice' as const, options, correct: correctId },
    answerTex: `\\texttt{${headText(t.correct).replace(/ /g, '~')}}`,
    hints: [`Con ${n} elementos, el primer índice es 0 y el último es ${n - 1} (n − 1), no ${n}.`, 'Para cada opción, revisa el primer y el último valor que toma i, y si el índice usado en el cuerpo se sale de 0 … n − 1.'],
    steps,
  };
}

