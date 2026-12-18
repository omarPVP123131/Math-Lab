// Completar la función: elegir lo que va en el espacio en blanco para que el programa imprima una salida
// dada. Nivel normal: la expresión que devuelve una función sin ciclos (lineal, cuadrática). Nivel intermedio: la
// condición del caso base de una función recursiva. Nivel difícil: el paso recursivo (la expresión del return).
// Las opciones incorrectas son errores típicos; solo se ofrecen las que producen una salida distinta (o una
// recursión que no termina), así que la respuesta es única.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { bin, call, code, decl, fn, int, listingOf, print, ret, run, step, v, type Expr, type Func, type Program, type RunOptions, LANGS } from '../lang';
import { BLANK, langOptions, langStep, langText, otherVersions, withOther, type ResultLang } from '../blanks';
import { c, outputTex, type Base } from '../shared';
import { iff } from './lib';

const N = v('n'), X = v('x');
const k = (n: number) => int(n);

interface Template { make: (e: Expr) => Func; correct: Expr; wrong: Expr[]; at: 'return' | 'if'; from: number; to: number; what: string }

/** Programa: la función y un for en main que imprime f(k) para k de `from` a `to`. */
const program = (f: Func, from: number, to: number): Program => ({
  funcs: [f],
  main: [{ k: 'for', init: decl('int', ['k', int(from)]), c: bin('<=', v('k'), int(to)), upd: step('k'), body: [print(false, call(f.name, ...(f.params.length === 2 ? [int(2), v('k')] : [v('k')])), ' ')] }, print(true)],
});

function level1(r: Rng): Template {
  const a = r.int(2, 4), b = r.int(1, 5);
  const lin = (p: number, q: number) => bin(q >= 0 ? '+' : '-', bin('*', k(p), X), k(Math.abs(q)));
  if (r.bool()) {
    return { make: e => fn('f', 'int', [['int', 'x']], [ret(e)]), correct: lin(a, b), wrong: [lin(a, b + 1), lin(a, b - 1), lin(a + 1, b), bin('*', k(a), bin('+', X, k(b))), bin('+', bin('*', X, X), k(b)), lin(a - 1, b)], at: 'return', from: 1, to: 5, what: `una función lineal: entre valores consecutivos la salida aumenta ${a}, que es el coeficiente de ${c('x')}` };
  }
  const sq = (q: number) => bin('+', bin('*', X, X), k(q));
  return { make: e => fn('f', 'int', [['int', 'x']], [ret(e)]), correct: sq(b), wrong: [sq(b + 1), bin('*', X, bin('+', X, k(b))), bin('+', bin('*', k(2), X), k(b)), bin('*', bin('+', X, k(b)), bin('+', X, k(b))), sq(b - 1)], at: 'return', from: 0, to: 4, what: `una función cuadrática: con ${c('x')} igual a 0 se obtiene el término independiente` };
}

/** Funciones recursivas con su caso base y su paso, para los niveles 2 y 3. */
function recursive(r: Rng): { name: string; cond: Expr; baseVal: Expr; step: Expr; conds: Expr[]; steps: Expr[]; from: number; to: number; two?: boolean; what: string } {
  const kind = r.int(0, 3);
  const self = (...args: Expr[]) => call(kind === 2 ? 'potencia' : ['suma', 'factorial', '', 'cifras'][kind], ...args);
  const m1 = bin('-', N, k(1)), m2 = bin('-', N, k(2));
  if (kind === 0) return { name: 'suma', cond: bin('==', N, k(0)), baseVal: k(0), step: bin('+', N, self(m1)), conds: [bin('==', N, k(1)), bin('<=', N, k(1)), bin('==', N, k(2)), bin('>', N, k(0)), bin('<', N, k(0))], steps: [self(m1), bin('+', N, self(m2)), bin('+', k(1), self(m1)), bin('+', N, self(N)), bin('*', N, self(m1)), bin('+', m1, self(m1))], from: 1, to: 6, what: 'la suma 1 + 2 + … + n' };
  if (kind === 1) return { name: 'factorial', cond: bin('<=', N, k(1)), baseVal: k(1), step: bin('*', N, self(m1)), conds: [bin('==', N, k(2)), bin('==', N, k(3)), bin('>', N, k(1)), bin('<', N, k(1)), bin('==', N, k(-1))], steps: [bin('*', N, self(m2)), bin('+', N, self(m1)), bin('*', m1, self(m1)), self(m1), bin('*', N, self(N))], from: 1, to: 6, what: 'el factorial n!' };
  if (kind === 2) {
    const E = v('e'), B = v('b'), e1 = bin('-', E, k(1));
    return { name: 'potencia', cond: bin('==', E, k(0)), baseVal: k(1), step: bin('*', B, self(B, e1)), conds: [bin('==', E, k(1)), bin('<=', E, k(1)), bin('==', E, k(2)), bin('>', E, k(0)), bin('<', E, k(0))], steps: [bin('*', E, self(B, e1)), bin('+', B, self(B, e1)), bin('*', B, self(B, bin('-', E, k(2)))), self(B, e1), bin('*', B, self(B, E))], from: 0, to: 6, two: true, what: 'la potencia 2 elevado a k' };
  }
  const d10 = bin('/', N, k(10));
  return { name: 'cifras', cond: bin('<', N, k(10)), baseVal: k(1), step: bin('+', k(1), self(d10)), conds: [bin('<', N, k(100)), bin('==', N, k(0)), bin('<=', N, k(10)), bin('<', N, k(1)), bin('>=', N, k(10))], steps: [self(d10), bin('+', k(1), self(bin('%', N, k(10)))), bin('+', k(10), self(d10)), bin('*', k(2), self(d10)), bin('+', k(1), self(N))], from: 0, to: 0, what: 'el número de cifras de n' };
}

function level23(r: Rng, d: number): Template {
  const rec = recursive(r);
  const params: [ 'int', string][] = rec.two ? [['int', 'b'], ['int', 'e']] : [['int', 'n']];
  const make = (cond: Expr, stepE: Expr) => fn(rec.name, 'int', params, [iff(cond, [ret(rec.baseVal)]), ret(stepE)]);
  if (rec.name === 'cifras') {
    // Cifras: el for de main recorre potencias de 10 menos uno y algunos números intermedios.
    return d === 2
      ? { make: e => make(e, rec.step), correct: rec.cond, wrong: rec.conds, at: 'if', from: -1, to: -1, what: rec.what }
      : { make: e => make(rec.cond, e), correct: rec.step, wrong: rec.steps, at: 'return', from: -1, to: -1, what: rec.what };
  }
  return d === 2
    ? { make: e => make(e, rec.step), correct: rec.cond, wrong: rec.conds, at: 'if', from: rec.from, to: rec.to, what: rec.what }
    : { make: e => make(rec.cond, e), correct: rec.step, wrong: rec.steps, at: 'return', from: rec.from, to: rec.to, what: rec.what };
}

/** Programa de «cifras»: imprime cifras(x) para varios números fijos. */
const cifrasProgram = (f: Func, xs: number[]): Program => ({ funcs: [f], main: [...xs.map(x => print(false, call('cifras', int(x)), ' ')), print(true)] });

export const pfComplete: Generator = {
  id: 'pf-complete',
  topic: 'routines',
  title: 'Completar la función',
  description: 'Elegir lo que va en el espacio en blanco de una función para que el programa imprima una salida dada: la expresión que devuelve (nivel normal), la condición del caso base de una función recursiva (intermedio) o el paso recursivo (difícil), entre opciones con los errores típicos.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const t = d === 1 ? level1(r) : level23(r, d);
      const xs = r.shuffle([7, 42, 305, 9000, 12345, 99, 100]).slice(0, 4);
      const prog = (e: Expr) => (t.from < 0 ? cifrasProgram(t.make(e), xs) : program(t.make(e), t.from, t.to));
      const out = (e: Expr): string | null => { try { return run(prog(e), { maxSteps: 20000, maxDepth: 60 }).out.replace(/\n+$/, ''); } catch { return null; } };
      const target = out(t.correct);
      if (!target || !target.trim()) continue;
      const seen = new Set([target]);
      const wrong: { e: Expr; out: string | null }[] = [];
      for (const w of r.shuffle(t.wrong)) {
        const o = out(w);
        const key = o ?? '∞';
        if (seen.has(key)) continue;
        seen.add(key); wrong.push({ e: w, out: o });
        if (wrong.length === 3) break;
      }
      if (wrong.length < 3) continue;
      return make(base, r, t, wrong, target, prog);
    }
  },
};

function make(base: Base, r: Rng, t: Template, wrong: { e: Expr; out: string | null }[], target: string, prog: (e: Expr) => Program) {
  const all = r.shuffle([{ e: t.correct, out: target as string | null, ok: true }, ...wrong.map(w => ({ ...w, ok: false }))]);
  // En Python y Rust, cada opción se escribe en ese lenguaje (blanks.ts).
  const ok = all.findIndex(o => o.ok);
  const show = (o: string | null) => (o === null ? 'no termina (la recursión nunca llega al caso base)' : c(o));
  const describe = (p: Program, _l: ResultLang, opts: RunOptions) => { try { return show(run(p, opts).out.replace(/\n+$/, '')); } catch { return show(null); } };
  const other = otherVersions(all.map(o => prog(o.e)), ok, all.map(o => code(o.e)), { run: { maxSteps: 20000, maxDepth: 60 }, describe });
  const options = langOptions(all.map(o => code(o.e)), other);
  const correctId = options[ok].id;
  const listing = withOther(listingOf(prog(t.correct)), other);
  const hole = t.at === 'if' ? `if (${code(t.correct)})` : `return ${code(t.correct)};`;
  const filled = t.at === 'if' ? `if (${BLANK})` : `return ${BLANK};`;
  for (const l of LANGS) {
    if (listing[l]!.split(hole).length !== 2) throw new Error(`el hueco no es único: ${hole}`);
    listing[l] = listing[l]!.replace(hole, filled);
  }
  const what = t.at === 'if' ? 'la condición del caso base' : 'la expresión que se devuelve';
  const steps: Step[] = [
    langStep({ text: `La función calcula ${t.what}. Se prueba cada opción como ${what}:`, table: { head: ['Opción', 'Código', 'Imprime'], rows: all.map((o, i) => [options[i].id + ')', options[i].label, show(o.out)]) } }, 1, other, undefined, 2),
    langText(lab => `Solo ${lab(ok)} produce exactamente la salida pedida.${t.at === 'if' ? ' El caso base debe detener la recursión justo en el valor más pequeño que se calcula directamente.' : t.at === 'return' && base.difficulty === 3 ? ' El paso recursivo combina el valor actual con la llamada que se acerca al caso base.' : ''}`, all.map(o => code(o.e)), other),
  ];
  return {
    ...base,
    prompt: `¿Qué debe ir en el espacio en blanco para que el programa imprima la salida de abajo?`,
    display: outputTex(target),
    code: listing,
    answer: { kind: 'choice' as const, options, correct: correctId },
    answerTex: `\\texttt{${code(t.correct).replace(/ /g, '~').replace(/%/g, '\\%')}}`,
    hints: t.at === 'if'
      ? ['Calcula a mano la llamada más pequeña que imprime el programa: el caso base debe devolver ese valor sin llamarse otra vez.', 'Una condición que nunca se cumple para los valores que van bajando hace que la recursión no termine.']
      : t.at === 'return' && base.difficulty === 3
        ? ['Supón que la llamada recursiva ya devuelve el valor correcto para el problema más pequeño; ¿cómo se obtiene el de n?', 'Si la llamada recursiva no se acerca al caso base (por ejemplo, con el mismo argumento), la recursión no termina.']
        : ['Compara la salida con cada opción evaluada en los primeros valores.', 'Empieza por el primer valor impreso: descarta las opciones que no lo dan.'],
    steps,
  };
}

