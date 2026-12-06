// switch y break: a qué case salta la ejecución y por dónde sigue. Nivel normal: todos los case terminan en
// break (o el valor cae en default). Nivel intermedio: case sin break, de modo que la ejecución continúa en los
// siguientes (fall-through), y etiquetas agrupadas (case 2: case 3:). Nivel difícil: un switch dentro de un
// for que acumula valores con fall-through.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { bin, code, decl, int, print, run, set, step, v, valStr, type Expr, type Stmt } from '../lang';
import { c, outputExercise, type Base } from '../shared';

type Case = { labels: number[]; dflt?: boolean; body: Stmt[] };
const WORDS = ['lunes', 'martes', 'jueves', 'viernes', 'domingo', 'enero', 'marzo', 'abril', 'mayo', 'julio'];
const brk: Stmt = { k: 'break' };
const ends = (cs: Case) => cs.body.length > 0 && cs.body[cs.body.length - 1].k === 'break';

/** Etiqueta legible de un case: «case 2», «case 2 y case 3», «default». */
const caseName = (cs: Case) => [...cs.labels.map(l => `case ${l}`), ...(cs.dflt ? ['default'] : [])].map(x => c(x)).join(' / ');
/** Cases que se ejecutan desde el índice `i` hasta el primer break (o el final). */
function runFrom(cases: Case[], i: number): number[] {
  const out: number[] = [];
  for (let j = i; j >= 0 && j < cases.length; j++) { out.push(j); if (ends(cases[j])) break; }
  return out;
}

function simple(r: Rng, d: number): { body: Stmt[]; sw: Extract<Stmt, { k: 'switch' }> } {
  const name = r.pick(['op', 'dia', 'opcion', 'codigo']);
  const n = r.int(4, 5);
  const labels = r.shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, n).sort((a, b) => a - b);
  const words = r.sample(WORDS, n + 1);
  const cases: Case[] = labels.map((l, i) => ({ labels: [l], body: [print(true, words[i]), brk] }));
  if (d === 2) {
    // Dos o tres case sin break y un par de etiquetas agrupadas.
    const idx = r.sample(labels.map((_, i) => i).slice(0, -1), r.int(2, 3));
    for (const i of idx) cases[i].body.pop();
    if (r.bool(0.6)) { const i = r.int(1, cases.length - 1); cases[i - 1] = { labels: [...cases[i - 1].labels], body: [] }; }
    if (r.bool(0.5)) cases[r.int(0, cases.length - 1)].body.splice(0, 0, set('total', int(r.int(2, 9)), '+='));
  }
  const dflt: Case = { labels: [], dflt: true, body: [print(true, words[n]), ...(d === 1 ? [brk] : [])] };
  // default al final o en medio (también puede no tener break si es el último).
  if (d === 2 && r.bool(0.35)) cases.splice(r.int(1, cases.length - 1), 0, { ...dflt, body: [print(true, words[n])] });
  else cases.push(dflt);
  const all = cases.flatMap(x => x.labels);
  const val = d === 1 && r.bool(0.25) ? r.pick([0, 8, 9]) : r.pick(all.length ? all : [1]);
  const raw = r.bool(0.5);
  const e: Expr = raw ? v(name) : bin('%', v(name), int(r.pick([5, 6, 7, 10])));
  const init = raw ? val : (() => { const m = (e as { b: { v: Q } }).b.v.n; return Number(m) * r.int(1, 9) + val; })();
  const sw: Extract<Stmt, { k: 'switch' }> = { k: 'switch', e, cases };
  const body: Stmt[] = [decl('int', [name, int(init)], ...(d === 2 ? [['total', int(0)] as [string, Expr]] : [])), sw];
  if (d === 2) body.push(print(true, 'total = ', v('total')));
  return { body, sw };
}

function looped(r: Rng): { body: Stmt[]; sw: Extract<Stmt, { k: 'switch' }> } {
  const m = r.pick([3, 4]);
  const n = r.int(m + 1, m + 4);
  const cases: Case[] = [];
  const order = r.shuffle(Array.from({ length: m }, (_, i) => i)).slice(0, m - 1).sort();
  for (const l of order) {
    const act = r.pick([set('s', v('i'), '+='), set('s', int(r.int(2, 5)), '+='), set('s', int(2), '*='), print(false, v('i'), ' ')]);
    cases.push({ labels: [l], body: r.bool(0.5) ? [act, brk] : [act] });
  }
  cases.push({ labels: [], dflt: true, body: [set('s', int(r.int(1, 3)), '-=')] });
  const sw: Extract<Stmt, { k: 'switch' }> = { k: 'switch', e: bin('%', v('i'), int(m)), cases };
  const body: Stmt[] = [
    decl('int', ['s', int(r.int(1, 4))], ['i']),
    { k: 'for', init: set('i', int(1)), c: bin('<=', v('i'), int(n)), upd: step('i'), body: [sw], trace: { id: 'f', vars: ['s'] } },
    print(true),
    print(true, 's = ', v('s')),
  ];
  return { body, sw };
}

export const pcSwitch: Generator = {
  id: 'pc-switch',
  topic: 'conditionals',
  title: 'switch y break',
  description: 'Salida de un switch: a qué case salta la ejecución, default, etiquetas agrupadas y case sin break que continúan en los siguientes (fall-through); en el nivel difícil, dentro de un ciclo for.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const { body, sw } = d === 3 ? looped(r) : simple(r, d);
      try {
        const events: { value: Q; i: number }[] = [];
        const res = run(body, { onSwitch: (s, value, i) => { if (s === sw) events.push({ value, i }); } });
        if (!res.out.trim()) continue;
        if (d === 2 && runFrom(sw.cases, events[0].i).length < 2) continue;
        if (d === 3) {
          const fell = events.some(ev => runFrom(sw.cases, ev.i).length > 1);
          if (!fell || res.out.startsWith('\n') || /-?\d{4,}/.test(res.out)) continue;
        }
        return make(base, body, sw, events, d, res.traces.f?.map(t => valStr(t.vals[0])) ?? []);
      } catch { continue; }
    }
  },
};

function make(base: Base, body: Stmt[], sw: Extract<Stmt, { k: 'switch' }>, events: { value: Q; i: number }[], d: number, sAfter: string[]) {
  const describe = (i: number) => {
    if (i < 0) return 'ningún case coincide y no hay default: no se ejecuta nada';
    const seq = runFrom(sw.cases, i);
    const last = sw.cases[seq[seq.length - 1]];
    return `${seq.map(j => caseName(sw.cases[j])).join(' → ')}${ends(last) ? ` (el ${c('break')} sale del switch)` : ' (llega al final del switch)'}`;
  };
  const steps: Step[] = [{ text: `${c('switch')} salta al ${c('case')} cuyo valor coincide con ${c(code(sw.e))} (o a ${c('default')} si ninguno coincide) y desde ahí ejecuta **todo lo que sigue**, pasando por los siguientes ${c('case')}, hasta encontrar un ${c('break')} o el final del switch.` }];
  if (d < 3) {
    const ev = events[0];
    steps.push({ text: `${c(code(sw.e))} vale ${c(valStr({ t: 'int', v: ev.value }))}${ev.i >= 0 && sw.cases[ev.i].dflt ? `, que no coincide con ningún ${c('case')}: se salta a ${c('default')}` : ''}. Se ejecuta: ${describe(ev.i)}.` });
    const skipped = sw.cases.slice(0, Math.max(ev.i, 0)).filter(cs => cs.body.length);
    if (d === 2 && skipped.length) steps.push({ text: `Los ${c('case')} anteriores al punto de entrada no se ejecutan, aunque no tengan ${c('break')}.` });
  } else {
    steps.push({
      text: `En cada vuelta del ${c('for')} se evalúa ${c(code(sw.e))}:`,
      table: { head: [c('i'), c(code(sw.e)), 'Se ejecuta', `${c('s')} al terminar la vuelta`], rows: events.map((ev, k) => [`${k + 1}`, ev.value.toString(), describe(ev.i), sAfter[k + 1] ?? '']) },
    });
    steps.push({ text: `Al salir del ciclo se imprime un salto de línea y después ${c(`s = ${sAfter[sAfter.length - 1]}`)}.` });
  }
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body,
    hints: [
      `Busca el ${c('case')} que coincide con el valor; si no hay, ${c('default')}.`,
      `Sin ${c('break')}, la ejecución **continúa** con el código del siguiente ${c('case')} sin volver a comparar.`,
    ],
    steps: () => steps,
  });
}
