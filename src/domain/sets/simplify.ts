import { type SetAst, parseSetExpr } from '../../core/parsing';
import { S, setTex, membershipTableTex, allPaths, getAt, setAt, type Path, size, varsOf } from '../../core/sets/sets';
import type { Generator, Step } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';

// ===================== 2. Simplificación con leyes =====================
type Rewrite = { law: string; to: SetAst };
/** Expansiones (inversas de una simplificación). Cada una devuelve la secuencia de pasos atómicos. */
function expansions(x: SetAst, r: Rng, vars: string[]): Rewrite[][] {
  const out: Rewrite[][] = [];
  const other = () => S.v(r.pick(vars.filter(v => !(x.k === 'set' && x.name === v)).length ? vars.filter(v => !(x.k === 'set' && x.name === v)) : vars));
  const Y = other();
  // Identidad + complemento + distributiva
  {
    const s1 = S.cap(x, S.U), s2 = S.cap(x, S.cup(Y, S.c(Y))), s3 = S.cup(S.cap(x, Y), S.cap(x, S.c(Y)));
    out.push([{ law: 'identidad ($X \\cap U = X$)', to: s1 }, { law: 'complemento ($Y \\cup Y^c = U$)', to: s2 }, { law: 'distributividad', to: s3 }]);
    const t1 = S.cup(x, S.E), t2 = S.cup(x, S.cap(Y, S.c(Y))), t3 = S.cap(S.cup(x, Y), S.cup(x, S.c(Y)));
    out.push([{ law: 'identidad ($X \\cup \\varnothing = X$)', to: t1 }, { law: 'complemento ($Y \\cap Y^c = \\varnothing$)', to: t2 }, { law: 'distributividad', to: t3 }]);
  }
  // Absorción
  out.push([{ law: 'absorción ($X \\cup (X \\cap Y) = X$)', to: S.cup(x, S.cap(x, Y)) }]);
  out.push([{ law: 'absorción ($X \\cap (X \\cup Y) = X$)', to: S.cap(x, S.cup(x, Y)) }]);
  // De Morgan sobre ∩ / ∪
  if (x.k === 'cap' || x.k === 'cup') {
    const dc = { k: x.k, a: S.c(S.c(x.a)), b: S.c(S.c(x.b)) } as SetAst;
    const dm = S.c({ k: x.k === 'cap' ? 'cup' : 'cap', a: S.c(x.a), b: S.c(x.b) } as SetAst);
    out.push([{ law: 'doble complemento ($(X^c)^c = X$)', to: dc }, { law: 'De Morgan', to: dm }]);
  }
  if (x.k === 'comp' && (x.a.k === 'cup' || x.a.k === 'cap')) {
    const inner = x.a;
    out.push([{ law: 'De Morgan', to: { k: inner.k === 'cup' ? 'cap' : 'cup', a: S.c(inner.a), b: S.c(inner.b) } as SetAst }]);
  }
  // Diferencia
  if (x.k === 'diff') out.push([{ law: 'diferencia ($X \\setminus Y = X \\cap Y^c$)', to: S.cap(x.a, S.c(x.b)) }]);
  if (x.k === 'cap' && x.b.k === 'comp') out.push([{ law: 'diferencia ($X \\setminus Y = X \\cap Y^c$)', to: S.diff(x.a, x.b.a) }]);
  // Distributiva
  if (x.k === 'cap' && x.b.k === 'cup') out.push([{ law: 'distributividad', to: S.cup(S.cap(x.a, x.b.a), S.cap(x.a, x.b.b)) }]);
  if (x.k === 'cup' && x.b.k === 'cap') out.push([{ law: 'distributividad', to: S.cap(S.cup(x.a, x.b.a), S.cup(x.a, x.b.b)) }]);
  // Diferencia simétrica
  if (x.k === 'sym') out.push([{ law: 'DEF', to: S.cup(S.diff(x.a, x.b), S.diff(x.b, x.a)) }]);
  return out;
}

const TARGETS = ['A', 'B', 'A \\cap B', 'A \\cup B', 'A \\setminus B', 'A^c', 'A \\cap B^c', 'A \\cup B^c', 'A^c \\cap B^c', 'B \\setminus A', 'A \\cap C', 'A \\cup (B \\cap C)', 'A \\cap (B \\cup C)'];

export const setSimplify: Generator = {
  id: 's-simp', topic: 'sets', title: 'Simplificación con leyes',
  description: 'Reduce expresiones con De Morgan, absorción, distributiva…',
  generate(r, d, seed) {
    const vars = ['A', 'B', 'C'];
    const pool = d === 1 ? TARGETS.slice(0, 7) : TARGETS;
    const target = parseSetExpr(r.pick(pool));
    const nMacros = d === 1 ? 1 : d === 2 ? 2 : 3;
    const maxSize = d === 1 ? 11 : d === 2 ? 17 : 23;
    let chain: { expr: SetAst; law: string }[] = [];
    let cur = target;
    let applied = 0;
    for (let attempt = 0; attempt < 80 && applied < nMacros; attempt++) {
      const paths = allPaths(cur);
      const p: Path = r.pick(paths);
      const sub = getAt(cur, p);
      if (sub.k === 'set' && sub.name === 'U' || sub.k === 'empty') continue;
      const opts = expansions(sub, r, vars);
      const macro = r.pick(opts);
      const next = setAt(cur, p, macro[macro.length - 1].to);
      if (size(next) > maxSize) continue;
      for (const rw of macro) { const e = setAt(cur, p, rw.to); chain.push({ expr: e, law: rw.law }); }
      cur = next;
      applied++;
    }
    if (!chain.length) return setSimplify.generate(r, d, seed + 1);
    const problem = chain[chain.length - 1].expr;
    // Pasos: de problem hacia target (orden inverso)
    const steps: Step[] = [];
    const seq = [target, ...chain.map(c => c.expr)];
    for (let i = seq.length - 1; i >= 1; i--) {
      const law = chain[i - 1].law;
      const txt = law === 'DEF' ? 'Por la definición de diferencia simétrica, $X \\triangle Y = (X \\setminus Y) \\cup (Y \\setminus X)$:' : law === 'De Morgan' ? 'Por las leyes de De Morgan:' : `Por la ley de ${law}:`;
      steps.push({ text: txt, math: `${setTex(seq[i])} = ${setTex(seq[i - 1])}` });
    }
    const used = [...varsOf(problem)].sort();
    const vlist = used.length ? used : ['A'];
    steps.push({ text: 'Comprobación con la tabla de pertenencia (las dos últimas columnas coinciden):', math: membershipTableTex([problem, target], vlist, [0, 1]) });
    return {
      ...meta(this, seed, d),
      prompt: 'Simplifica al máximo usando las leyes del álgebra de conjuntos ($U$ es el universo):',
      display: setTex(problem),
      answer: { kind: 'setExpr', vars: vlist, target },
      answerTex: setTex(target),
      hints: ['Busca primero patrones de De Morgan y dobles complementos.', 'Si ves $X \\cap Y^c$ o $X \\cup (X\\cap Y)$, piensa en diferencia o absorción.', 'Recuerda: $X \\cup X^c = U$, $X \\cap X^c = \\varnothing$.'],
      steps,
    };
  },
};
