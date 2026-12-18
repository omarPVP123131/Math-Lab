// Completar un ciclo: elegir el encabezado que produce una salida dada. Las opciones incorrectas son los
// errores típicos: < en lugar de <=, empezar en otro valor, otro paso o la comparación al revés. Nivel normal:
// secuencias aritméticas crecientes. Nivel intermedio: secuencias que bajan o que se multiplican. Nivel difícil: el
// ciclo interno de un patrón de dos ciclos anidados.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { bin, decl, emit, int, listing, print, run, set, step, v, type BinOp, type Expr, type Program, type RunOptions, type Stmt, LANGS } from '../lang';
import { BLANK, langOptions, langStep, langText, otherVersions, withOther, type ResultLang } from '../blanks';
import { c, outputTex, type Base } from '../shared';

type Head = { init: Stmt; cond: Expr; upd: Stmt };
/** Texto del encabezado «int i = 2; i <= 10; i += 2». */
const headText = (h: Head, declare: boolean) => {
  const line = emit([{ k: 'for', init: h.init, c: h.cond, upd: h.upd, body: [] }], 'c', false).split('\n')[0];
  const inside = line.slice(line.indexOf('(') + 1, line.lastIndexOf(')'));
  return declare ? `int ${inside}` : inside;
};

function simpleProgram(h: Head, body: Stmt[]): Stmt[] {
  return [{ k: 'for', init: { k: 'decl', t: 'int', vars: [{ name: 'i', init: (h.init as { e: Expr }).e }] }, c: h.cond, upd: h.upd, body }, print(true)];
}

function variants(r: Rng, d: number): { correct: Head; wrong: Head[]; nested: boolean; n?: number } {
  const I = v('i');
  const mk = (from: number, op: BinOp, to: number, upd: Stmt): Head => ({ init: set('i', int(from)), cond: bin(op, I, int(to)), upd });
  if (d === 1) {
    const k = r.int(1, 3), a = r.int(0, 5), cnt = r.int(4, 7), last = a + k * (cnt - 1);
    const up = k === 1 ? step('i') : set('i', int(k), '+=');
    const correct = r.bool() ? mk(a, '<=', last, up) : mk(a, '<', last + 1, up);
    return { correct, nested: false, wrong: [mk(a, '<', last, up), mk(a + k, '<=', last, up), mk(a, '<=', last + k, up), mk(a, '<=', last, k === 1 ? set('i', int(2), '+=') : step('i')), mk(a - k < 0 ? a + 1 : a - k, '<=', last, up)] };
  }
  if (d === 2) {
    if (r.bool()) {
      const k = r.int(1, 4), last = r.int(0, 6), cnt = r.int(4, 6), a = last + k * (cnt - 1);
      const dn = k === 1 ? step('i', '--') : set('i', int(k), '-=');
      // Desde 0.36.0 no hay opción con la comparación al revés (i <= …, que no imprime nada): en Python y Rust
      // ese ciclo no se escribe con range ni con un rango, y las opciones dejarían de ser del mismo tipo.
      return { correct: mk(a, '>=', last, dn), nested: false, wrong: [mk(a, '>', last, dn), mk(a + k, '>=', last, dn), mk(a - k, '>=', last, dn), mk(a, '>=', last - k, dn), mk(a, '>', last - 1 - k, dn)] };
    }
    const m = r.pick([2, 3]), a = r.pick([1, 2, 3]), cnt = r.int(4, 6), last = a * m ** (cnt - 1);
    const mul = set('i', int(m), '*=');
    // Todas las opciones multiplican (en Python y Rust son un while, y así cambian las mismas tres líneas).
    return { correct: mk(a, '<=', last, mul), nested: false, wrong: [mk(a, '<', last, mul), mk(a * m, '<=', last, mul), mk(a, '<=', last * m, mul), mk(a, '<=', last, set('i', int(5 - m), '*='))] };
  }
  // Nivel difícil: encabezado del ciclo interno (j) de un triángulo.
  const n = r.int(4, 5), J = v('j');
  const hj = (from: Expr, op: BinOp, to: Expr): Head => ({ init: set('j', from), cond: bin(op, J, to), upd: step('j') });
  const opts = [
    hj(int(1), '<=', I), hj(int(1), '<', I), hj(int(0), '<=', I), hj(int(1), '<=', bin('-', int(n + 1), I)), hj(I, '<=', int(n)), hj(int(1), '<=', bin('+', I, int(1))),
  ];
  const ci = r.int(0, opts.length - 1);
  return { correct: opts[ci], nested: true, n, wrong: opts.filter((_, i) => i !== ci) };
}

function nestedProgram(h: Head, n: number, sym: string): Stmt[] {
  return [decl('int', ['i']), {
    k: 'for', init: set('i', int(1)), c: bin('<=', v('i'), int(n)), upd: step('i'),
    body: [{ k: 'for', init: { k: 'decl', t: 'int', vars: [{ name: 'j', init: (h.init as { e: Expr }).e }] }, c: h.cond, upd: h.upd, body: [print(false, sym)] }, print(true)],
  }];
}

export const plComplete: Generator = {
  id: 'pl-complete',
  topic: 'loops',
  title: 'Completar el ciclo',
  description: 'Elegir el encabezado de un for que produce una salida dada, entre opciones con los errores típicos: < en lugar de <=, otro valor inicial, otro paso o la comparación al revés; en el nivel difícil, el ciclo interno de un patrón.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const vs = variants(r, d);
      const sym = r.pick(['*', '#', '+']);
      const prog = (h: Head) => vs.nested ? nestedProgram(h, vs.n!, sym) : simpleProgram(h, [print(false, v('i'), ' ')]);
      const out = (h: Head): string | null => { try { return run(prog(h), { maxSteps: 3000 }).out.replace(/\n+$/, ''); } catch { return null; } };
      const target = out(vs.correct);
      if (!target || !target.trim() || target.split('\n').some(l => !l.trim())) continue;
      const seen = new Set([target]);
      const wrong: { h: Head; out: string | null }[] = [];
      for (const w of r.shuffle(vs.wrong)) {
        const o = out(w);
        const key = o ?? '∞';
        if (seen.has(key)) continue;
        seen.add(key); wrong.push({ h: w, out: o });
        if (wrong.length === 3) break;
      }
      if (wrong.length < 3) continue;
      return make(base, r, vs.correct, wrong, target, vs.nested, prog);
    }
  },
};

function make(base: Base, r: Rng, correct: Head, wrong: { h: Head; out: string | null }[], target: string, nested: boolean, prog: (h: Head) => Stmt[]) {
  const all = r.shuffle([{ h: correct, out: target as string | null, ok: true }, ...wrong.map(w => ({ ...w, ok: false }))]);
  // En Python y Rust, cada opción se escribe en ese lenguaje (blanks.ts).
  const show = (o: string | null) => (o === null ? 'no termina (ciclo infinito)' : o.includes('\n') ? o.split('\n').map(l => (l ? c(l) : '(línea vacía)')).join(' ↵ ') : c(o));
  const describe = (p: Program, _l: ResultLang, opts: RunOptions) => { try { return show(run(p, opts).out.replace(/\n+$/, '')); } catch { return show(null); } };
  const other = otherVersions(all.map(o => ({ funcs: [], main: prog(o.h) })), all.findIndex(o => o.ok), all.map(o => headText(o.h, true)), { run: { maxSteps: 3000 }, describe });
  const options = langOptions(all.map(o => headText(o.h, true)), other);
  const ok = all.findIndex(o => o.ok);
  const correctId = options[ok].id;
  // Listado con el encabezado en blanco: se genera con la opción correcta y se sustituye su texto.
  const code = withOther(listing(prog(correct), true), other);
  const blank = headText(correct, true);
  for (const k of LANGS) code[k] = code[k]!.replace(`for (${blank})`, `for (${BLANK})`);
  const steps: Step[] = [
    langStep({ text: `Se prueba cada opción: el ${c('for')} inicializa una vez, evalúa la condición antes de cada vuelta y actualiza al final de cada una.`, table: { head: ['Opción', 'Encabezado', 'Imprime'], rows: all.map((o, i) => [options[i].id + ')', options[i].label, show(o.out)]) } }, 1, other,
      () => 'Se prueba cada opción en su lugar del programa: lo que imprime depende del primer valor, de hasta dónde llega el ciclo y del paso.', 2),
    langText(lab => `Solo ${lab(ok)} produce exactamente la salida pedida.${nested ? ` En un patrón, el ciclo interno decide cuántos símbolos lleva la línea número ${c('i')}.` : ' Revisa el primer valor, el último (¿se incluye el límite o se detiene antes?) y el paso.'}`, all.map(o => headText(o.h, true)), other),
  ];
  return {
    ...base,
    prompt: `¿Qué encabezado debe ir en el espacio en blanco para que el programa imprima la salida de abajo?`,
    display: outputTex(target),
    code,
    answer: { kind: 'choice' as const, options, correct: correctId },
    answerTex: `\\texttt{${headText(correct, true).replace(/ /g, '~').replace(/%/g, '\\%')}}`,
    hints: [
      `Mira el primer valor impreso (va en la inicialización), el último (decide la condición) y la diferencia o el cociente entre valores consecutivos (el paso).`,
      `${c('i < 10')} se detiene antes de 10; ${c('i <= 10')} incluye el 10. Si el paso no cae exactamente en el límite, el último valor impreso es el último que cumple la condición. En Python, ${c('range(1, 10)')} llega hasta 9; en Rust, ${c('1..10')} también, y ${c('1..=10')} incluye el 10.`,
    ],
    steps,
  };
}
