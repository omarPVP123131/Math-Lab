import { SetAst, canon, parseSetExpr } from '../../math/latex';
import {
  S, setTex, evalFinite, fsetTex, FSet, subexprs, membershipTableTex, equivalent, rows, member,
  allPaths, getAt, setAt, Path, leaves, size, rename, varsOf,
} from '../../math/sets';
import { Difficulty, Exercise, Generator, Rng, Step } from '../types';
import { vennSvg } from './venn';

function base(type: string, seed: number, d: Difficulty) { return { type, seed, difficulty: d }; }

// ---------- expresión aleatoria ----------
function randExpr(r: Rng, vars: string[], depth: number, ops: SetAst['k'][]): SetAst {
  if (depth <= 0) { const v = S.v(r.pick(vars)); return r.bool(0.2) ? S.c(v) : v; }
  const op = r.pick(ops);
  if (op === 'comp') return S.c(randExpr(r, vars, depth - 1, ops.filter(o => o !== 'comp')));
  const a = randExpr(r, vars, depth - 1 - (r.bool(0.4) ? 1 : 0), ops);
  let b = randExpr(r, vars, depth - 1 - (r.bool(0.4) ? 1 : 0), ops);
  let guard = 0;
  while (setTex(a) === setTex(b) && guard++ < 10) b = randExpr(r, vars, depth - 1, ops);
  return { k: op as 'cup', a, b };
}

// ===================== 1. Operaciones con conjuntos finitos =====================
export const setOps: Generator = {
  id: 's-ops', topic: 'sets', title: 'Operaciones con conjuntos',
  description: 'Unión, intersección, diferencia, complemento y diferencia simétrica.',
  generate(r, d, seed) {
    const vars = d === 1 ? ['A', 'B'] : ['A', 'B', 'C'];
    const n = d === 1 ? 10 : d === 2 ? 12 : 15;
    const U: FSet = Array.from({ length: n }, (_, i) => String(i + 1));
    const env: Record<string, FSet> = {};
    for (const v of vars) env[v] = r.sample(U, r.int(Math.ceil(n * 0.3), Math.ceil(n * 0.55))).sort((a, b) => +a - +b);
    const ops: SetAst['k'][] = d === 1 ? ['cup', 'cap', 'diff', 'comp'] : ['cup', 'cap', 'diff', 'comp', 'sym'];
    let e: SetAst; let guard = 0;
    do { e = randExpr(r, vars, d === 1 ? 1 + (r.bool() ? 1 : 0) : d === 2 ? 2 : 3, ops); }
    while ((size(e) < (d === 1 ? 3 : d === 2 ? 5 : 7) || varsOf(e).size < Math.min(vars.length, d + 1) || degenerate(e, vars)) && guard++ < 200);
    const result = evalFinite(e, env, U);
    const steps: Step[] = subexprs(e).map(se => ({ text: stepText(se), math: `${setTex(se)} = ${fsetTex(evalFinite(se, env, U))}` }));
    steps.push({ text: 'Región sombreada en el diagrama de Venn:', html: vennSvg(vars, rows(vars).map(rw => member(e, rw)), { env, U }) });
    const def = vars.map(v => `${v} = ${fsetTex(env[v])}`).join(',\\quad ');
    return {
      ...base(this.id, seed, d),
      prompt: `Sea $U = ${n <= 12 ? fsetTex(U) : `\\{1, 2, \\dots, ${n}\\}`}$ y $${def}$. Calcula (escribe el conjunto entre llaves o $\\varnothing$):`,
      display: setTex(e),
      answer: { kind: 'setLiteral', canon: canon({ k: 'set', items: result.map(v => ({ k: 'atom', v })) }) },
      answerTex: fsetTex(result),
      hints: ['Resuelve primero lo que está entre paréntesis.', 'El complemento $X^c$ son los elementos de $U$ que no están en $X$.', '$X \\triangle Y = (X\\setminus Y) \\cup (Y\\setminus X)$.'],
      steps,
    };
  },
};
/** ¿Alguna subexpresión es trivialmente U o ∅, o repite un operando? */
function degenerate(e: SetAst, vars: string[]): boolean {
  return subexprs(e).some(se => {
    const tv = rows(vars).map(rw => member(se, rw));
    if (tv.every(Boolean) || tv.every(x => !x)) return true;
    if (se.k !== 'comp' && se.k !== 'set' && se.k !== 'empty') {
      const ta = rows(vars).map(rw => member(se.a, rw)), tb = rows(vars).map(rw => member(se.b, rw));
      if (ta.every((x, i) => x === tb[i]) || tv.every((x, i) => x === ta[i]) || tv.every((x, i) => x === tb[i])) return true;
    }
    return false;
  });
}
function stepText(e: SetAst): string {
  switch (e.k) {
    case 'cup': return 'Unión: elementos que están en al menos uno de los dos conjuntos.';
    case 'cap': return 'Intersección: elementos que están en ambos.';
    case 'diff': return 'Diferencia: elementos del primero que no están en el segundo.';
    case 'sym': return 'Diferencia simétrica: elementos que están en exactamente uno de los dos.';
    case 'comp': return 'Complemento: elementos de $U$ que no están en el conjunto.';
    default: return '';
  }
}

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
      ...base(this.id, seed, d),
      prompt: 'Simplifica al máximo usando las leyes del álgebra de conjuntos ($U$ es el universo):',
      display: setTex(problem),
      answer: { kind: 'setExpr', vars: vlist, target },
      answerTex: setTex(target),
      hints: ['Busca primero patrones de De Morgan y dobles complementos.', 'Si ves $X \\cap Y^c$ o $X \\cup (X\\cap Y)$, piensa en diferencia o absorción.', 'Recuerda: $X \\cup X^c = U$, $X \\cap X^c = \\varnothing$.'],
      steps,
    };
  },
};

// ===================== 3. Identidades: ¿verdadera o falsa? =====================
const TRUE_IDS: [string, string][] = [
  ['(X \\cup Y)^c', 'X^c \\cap Y^c'], ['(X \\cap Y)^c', 'X^c \\cup Y^c'],
  ['X \\setminus (Y \\cup Z)', '(X \\setminus Y) \\cap (X \\setminus Z)'], ['X \\setminus (Y \\cap Z)', '(X \\setminus Y) \\cup (X \\setminus Z)'],
  ['X \\cap (Y \\setminus Z)', '(X \\cap Y) \\setminus (X \\cap Z)'], ['X \\cup (Y \\cap Z)', '(X \\cup Y) \\cap (X \\cup Z)'],
  ['(X \\setminus Y) \\setminus Z', 'X \\setminus (Y \\cup Z)'], ['X \\triangle Y', '(X \\cup Y) \\setminus (X \\cap Y)'],
  ['X \\setminus (X \\setminus Y)', 'X \\cap Y'], ['(X \\cup Y) \\setminus Z', '(X \\setminus Z) \\cup (Y \\setminus Z)'],
  ['X \\cup (X^c \\cap Y)', 'X \\cup Y'], ['X \\cap (Y \\triangle Z)', '(X \\cap Y) \\triangle (X \\cap Z)'],
  ['(X \\triangle Y)^c', 'X^c \\triangle Y'],
];
const FALSE_IDS: [string, string][] = [
  ['(X \\cup Y)^c', 'X^c \\cup Y^c'], ['(X \\cap Y)^c', 'X^c \\cap Y^c'],
  ['X \\setminus (Y \\cup Z)', '(X \\setminus Y) \\cup (X \\setminus Z)'], ['X \\cup (Y \\cap Z)', '(X \\cup Y) \\cap Z'],
  ['(X \\setminus Y) \\setminus Z', 'X \\setminus (Y \\setminus Z)'], ['X \\setminus Y', 'Y \\setminus X'],
  ['X \\cap (Y \\cup Z)', '(X \\cap Y) \\cup Z'], ['(X \\setminus Y) \\cup Y', 'X'],
  ['X \\cup (Y \\setminus Z)', '(X \\cup Y) \\setminus Z'], ['X \\cup (Y \\triangle Z)', '(X \\cup Y) \\triangle (X \\cup Z)'],
  ['(X \\setminus Y)^c', 'X^c \\setminus Y^c'],
];

export const setIdentity: Generator = {
  id: 's-ident', topic: 'sets', title: '¿Identidad verdadera?',
  description: 'Decide y justifica con tabla de pertenencia o contraejemplo.',
  generate(r, d, seed) {
    const isTrue = r.bool();
    const [ls, rs] = r.pick(isTrue ? TRUE_IDS : FALSE_IDS);
    const perm = r.shuffle(['A', 'B', 'C']);
    const map = { X: perm[0], Y: perm[1], Z: perm[2] };
    let L = rename(parseSetExpr(ls), map), R = rename(parseSetExpr(rs), map);
    if (r.bool()) [L, R] = [R, L];
    const vars = [...new Set([...varsOf(L), ...varsOf(R)])].sort();
    const eq = equivalent(L, R, vars);
    const subs = [...subexprs(L), ...subexprs(R)].filter((x, i, arr) => arr.findIndex(y => setTex(y) === setTex(x)) === i && !(x.k === 'set'));
    const cols = subs.filter(x => setTex(x) !== setTex(L) && setTex(x) !== setTex(R));
    const all = [...cols, L, R];
    const steps: Step[] = [
      { text: 'Construimos la tabla de pertenencia ($1$: el elemento pertenece, $0$: no pertenece). Cada fila representa una región del diagrama de Venn:', math: membershipTableTex(all, vars, [all.length - 2, all.length - 1]) },
    ];
    if (eq) steps.push({ text: 'Las columnas de ambos lados coinciden en **todas** las filas, por lo tanto la identidad es **verdadera**.' });
    else {
      const rw = rows(vars).find(rw => member(L, rw) !== member(R, rw))!;
      const desc = vars.map(v => `${rw[v] ? '' : 'no '}está en $${v}$`).join(', ');
      // contraejemplo concreto: un elemento x en esa región
      const env: Record<string, string[]> = {}; vars.forEach(v => (env[v] = rw[v] ? ['1'] : []));
      steps.push({ text: `Hay una fila donde difieren: un elemento que ${desc}. Ahí el lado izquierdo da ${member(L, rw) ? 1 : 0} y el derecho ${member(R, rw) ? 1 : 0}.` });
      steps.push({ text: `Contraejemplo concreto: $U = \\{1\\}$, ${vars.map(v => `$${v} = ${env[v].length ? '\\{1\\}' : '\\varnothing'}$`).join(', ')}. Entonces:`, math: `${setTex(L)} = ${fsetTex(evalFinite(L, env, ['1']))} \\neq ${fsetTex(evalFinite(R, env, ['1']))} = ${setTex(R)}` });
      steps.push({ text: 'Por lo tanto la identidad es **falsa**.' });
    }
    steps.push({ text: 'Diagramas: lado izquierdo y lado derecho.', html: `<div class="venn-pair">${vennSvg(vars, rows(vars).map(rw => member(L, rw)))}${vennSvg(vars, rows(vars).map(rw => member(R, rw)))}</div>` });
    return {
      ...base(this.id, seed, d),
      prompt: '¿La siguiente identidad es válida para cualesquiera conjuntos?',
      display: `${setTex(L)} = ${setTex(R)}`,
      answer: { kind: 'choice', options: [{ id: 'v', label: 'Verdadera' }, { id: 'f', label: 'Falsa' }], correct: eq ? 'v' : 'f' },
      answerTex: eq ? '\\text{Verdadera}' : '\\text{Falsa}',
      hints: ['Prueba con una tabla de pertenencia: si alguna fila difiere, es falsa.', 'Dibuja ambos lados en un diagrama de Venn y compara las regiones.'],
      steps,
    };
  },
};

// ===================== 4. Cardinalidad (inclusión–exclusión) =====================
const CONTEXTS = [
  { who: 'estudiantes', what: 'estudian', items: ['Inglés', 'Francés', 'Alemán'] },
  { who: 'personas', what: 'toman', items: ['café', 'té', 'chocolate'] },
  { who: 'usuarios', what: 'pagan', items: ['Netflix', 'Spotify', 'Disney+'] },
  { who: 'alumnos', what: 'aprobaron', items: ['Álgebra', 'Cálculo', 'Física'] },
  { who: 'turistas', what: 'visitaron', items: ['Oaxaca', 'Yucatán', 'Chiapas'] },
];
export const cardinality: Generator = {
  id: 's-card', topic: 'sets', title: 'Cardinalidad e inclusión–exclusión',
  description: 'Problemas de encuestas con diagramas de Venn.',
  generate(r, d, seed) {
    const ctx = r.pick(CONTEXTS);
    const three = d >= 2;
    const vars = three ? ['A', 'B', 'C'] : ['A', 'B'];
    const names = ctx.items.slice(0, vars.length);
    // regiones por fila de la tabla (11..1 → 00..0)
    const rws = rows(vars);
    const reg = rws.map((rw) => (Object.values(rw).every(x => !x) ? r.int(2, 15) : Object.values(rw).filter(Boolean).length === 3 ? r.int(2, 8) : r.int(3, 25)));
    const total = reg.reduce((a, b) => a + b, 0);
    const card = (pred: (rw: Record<string, boolean>) => boolean) => rws.reduce((s, rw, i) => s + (pred(rw) ? reg[i] : 0), 0);
    const nA = (vs: string[]) => card(rw => vs.every(v => rw[v]));
    const L = (v: string) => names[vars.indexOf(v)];
    const facts: string[] = [];
    facts.push(`Se encuestó a $${total}$ ${ctx.who}.`);
    for (const v of vars) facts.push(`$${nA([v])}$ ${ctx.what} ${L(v)}.`);
    const pairs = three ? [['A', 'B'], ['A', 'C'], ['B', 'C']] : [['A', 'B']];
    for (const p of pairs) facts.push(`$${nA(p)}$ ${ctx.what} ${L(p[0])} y ${L(p[1])}.`);
    if (three) facts.push(`$${nA(vars)}$ ${ctx.what} las tres.`);
    // pregunta
    type Qs = { text: string; pred: (rw: Record<string, boolean>) => boolean };
    const qs: Qs[] = three ? [
      { text: `¿Cuántos ${ctx.what} **sólo** ${L('A')}?`, pred: rw => rw.A && !rw.B && !rw.C },
      { text: `¿Cuántos no ${ctx.what} **ninguna** de las tres?`, pred: rw => !rw.A && !rw.B && !rw.C },
      { text: `¿Cuántos ${ctx.what} **exactamente una** de las tres?`, pred: rw => +rw.A + +rw.B + +rw.C === 1 },
      { text: `¿Cuántos ${ctx.what} **exactamente dos** de las tres?`, pred: rw => +rw.A + +rw.B + +rw.C === 2 },
      { text: `¿Cuántos ${ctx.what} ${L('B')} o ${L('C')} pero **no** ${L('A')}?`, pred: rw => (rw.B || rw.C) && !rw.A },
      { text: `¿Cuántos ${ctx.what} **al menos una** de las tres?`, pred: rw => rw.A || rw.B || rw.C },
    ] : [
      { text: `¿Cuántos ${ctx.what} **sólo** ${L('A')}?`, pred: rw => rw.A && !rw.B },
      { text: `¿Cuántos no ${ctx.what} **ninguna** de las dos?`, pred: rw => !rw.A && !rw.B },
      { text: `¿Cuántos ${ctx.what} ${L('A')} **o** ${L('B')}?`, pred: rw => rw.A || rw.B },
      { text: `¿Cuántos ${ctx.what} **exactamente una** de las dos?`, pred: rw => rw.A !== rw.B },
    ];
    const pool = d === 3 ? qs.slice(1) : qs;
    const q = r.pick(pool);
    const ans = card(q.pred);
    const steps: Step[] = [];
    const legend = vars.map((v, i) => `$${v}$: ${names[i]}`).join(', ');
    steps.push({ text: `Sean ${legend}. Llenamos el diagrama de Venn **de adentro hacia afuera**.` });
    if (three) {
      const abc = nA(vars);
      steps.push({ text: 'Centro (las tres):', math: `|A\\cap B\\cap C| = ${abc}` });
      for (const p of pairs) {
        const only = nA(p) - abc;
        steps.push({ text: `Sólo ${L(p[0])} y ${L(p[1])} (sin la tercera):`, math: `|${p[0]}\\cap ${p[1]}| - |A\\cap B\\cap C| = ${nA(p)} - ${abc} = ${only}` });
      }
      for (const v of vars) {
        const others = vars.filter(x => x !== v);
        const o1 = nA([v, others[0]]) - abc, o2 = nA([v, others[1]]) - abc;
        steps.push({ text: `Sólo ${L(v)}:`, math: `${nA([v])} - ${o1} - ${o2} - ${abc} = ${nA([v]) - o1 - o2 - abc}` });
      }
      const union = nA(['A']) + nA(['B']) + nA(['C']) - nA(['A', 'B']) - nA(['A', 'C']) - nA(['B', 'C']) + abc;
      steps.push({ text: 'Por inclusión–exclusión:', math: `|A\\cup B\\cup C| = ${nA(['A'])} + ${nA(['B'])} + ${nA(['C'])} - ${nA(['A', 'B'])} - ${nA(['A', 'C'])} - ${nA(['B', 'C'])} + ${abc} = ${union}` });
      steps.push({ text: 'Fuera de los tres conjuntos:', math: `${total} - ${union} = ${total - union}` });
    } else {
      const ab = nA(['A', 'B']);
      steps.push({ text: 'Intersección:', math: `|A\\cap B| = ${ab}` });
      steps.push({ text: `Sólo ${L('A')} y sólo ${L('B')}:`, math: `${nA(['A'])} - ${ab} = ${nA(['A']) - ab}, \\qquad ${nA(['B'])} - ${ab} = ${nA(['B']) - ab}` });
      const union = nA(['A']) + nA(['B']) - ab;
      steps.push({ text: 'Inclusión–exclusión:', math: `|A\\cup B| = ${nA(['A'])} + ${nA(['B'])} - ${ab} = ${union}` });
      steps.push({ text: 'Fuera de ambos:', math: `${total} - ${union} = ${total - union}` });
    }
    steps.push({ text: 'Diagrama con el número de elementos en cada región (sombreada la región que se pregunta):', html: vennSvg(vars, rws.map(q.pred), { counts: reg }) });
    if (rws.filter(q.pred).length > 1) steps.push({ text: 'Sumando las regiones sombreadas:', math: `${rws.map((rw, i) => (q.pred(rw) ? reg[i] : null)).filter(x => x !== null).join(' + ')} = ${ans}` });
    return {
      ...base(this.id, seed, d),
      prompt: facts.join(' ') + ' ' + q.text,
      answer: { kind: 'integer', value: BigInt(ans) },
      answerTex: String(ans),
      hints: ['Empieza por la región central (la intersección de todos) y avanza hacia afuera.', '$|A\\cup B| = |A| + |B| - |A\\cap B|$.'],
      steps,
    };
  },
};

// ===================== 5. Producto cartesiano y conjunto potencia =====================
export const cartesianPower: Generator = {
  id: 's-cart', topic: 'sets', title: 'Producto cartesiano y potencia',
  description: 'A×B, P(A) y combinaciones.',
  generate(r, d, seed) {
    const nums = ['1', '2', '3', '4', '5'];
    const lets = ['a', 'b', 'c', 'x', 'y'];
    const mode = d === 1 ? r.pick(['cart', 'pow']) : d === 2 ? r.pick(['cartOp', 'pow3', 'cart']) : r.pick(['powInter', 'cartOp', 'powCard']);
    const tex = (xs: string[]) => fsetTex(xs);
    const pairT = (a: string, b: string) => `(${a}, ${b})`;
    const listTex = (items: string[]) => items.length ? `\\{${items.join(', ')}\\}` : '\\varnothing';
    const powerSet = (xs: string[]) => { const out: string[][] = []; for (let m = 0; m < 1 << xs.length; m++) out.push(xs.filter((_, i) => m & (1 << i))); return out; };
    const setOfSets = (ss: string[][]) => ({ k: 'set' as const, items: ss.map(s => ({ k: 'set' as const, items: s.map(v => ({ k: 'atom' as const, v })) })) });
    const setOfPairs = (ps: [string, string][]) => ({ k: 'set' as const, items: ps.map(([a, b]) => ({ k: 'tuple' as const, items: [{ k: 'atom' as const, v: a }, { k: 'atom' as const, v: b }] })) });
    if (mode === 'cart' || mode === 'cartOp') {
      const A = r.sample(nums, d === 1 ? 2 : 3).sort();
      const B = r.sample(lets, d === 1 ? r.int(2, 3) : 2).sort();
      let disp: string; let pairs: [string, string][]; const steps: Step[] = [];
      let prompt = `Sean $A = ${tex(A)}$ y $B = ${tex(B)}$. Calcula:`;
      if (mode === 'cart') {
        const swap = r.bool();
        const X = swap ? B : A, Y = swap ? A : B;
        disp = swap ? 'B \\times A' : 'A \\times B';
        pairs = X.flatMap(x => Y.map(y => [x, y] as [string, string]));
        steps.push({ text: `El producto cartesiano son todos los pares ordenados $(x, y)$ con $x$ del primer conjunto y $y$ del segundo. Tendrá $${X.length}\\cdot${Y.length} = ${pairs.length}$ elementos.` });
      } else {
        const C = r.sample(lets, 3).sort();
        prompt = `Sean $A = ${tex(A)}$, $B = ${tex(B)}$ y $C = ${tex(C)}$. Calcula:`;
        const op = r.pick(['cap', 'diff']);
        const BC = op === 'cap' ? B.filter(x => C.includes(x)) : B.filter(x => !C.includes(x));
        disp = `A \\times (B ${op === 'cap' ? '\\cap' : '\\setminus'} C)`;
        steps.push({ text: 'Primero el paréntesis:', math: `B ${op === 'cap' ? '\\cap' : '\\setminus'} C = ${tex(BC)}` });
        pairs = A.flatMap(x => BC.map(y => [x, y] as [string, string]));
      }
      const ansTex = listTex(pairs.map(([a, b]) => pairT(a, b)));
      steps.push({ text: 'Resultado:', math: `${disp} = ${ansTex}` });
      return {
        ...base(this.id, seed, d), prompt, display: disp,
        answer: { kind: 'setLiteral', canon: canon(setOfPairs(pairs)) }, answerTex: ansTex,
        hints: ['Los pares son ordenados: $(1, a) \\neq (a, 1)$.', '$|X \\times Y| = |X|\\cdot|Y|$.'],
        steps,
      };
    }
    if (mode === 'pow' || mode === 'pow3') {
      const A = mode === 'pow' ? r.sample([...nums, ...lets], 2) : r.sample(nums, 3).sort();
      const P = powerSet(A).sort((a, b) => a.length - b.length);
      const ansTex = listTex(P.map(s => s.length ? tex(s) : '\\varnothing'));
      return {
        ...base(this.id, seed, d), prompt: `Sea $A = ${tex(A)}$. Escribe el conjunto potencia (usa $\\varnothing$ para el vacío):`, display: '\\mathcal{P}(A)',
        answer: { kind: 'setLiteral', canon: canon(setOfSets(P)) }, answerTex: ansTex,
        hints: ['$\\mathcal{P}(A)$ es el conjunto de **todos** los subconjuntos de $A$, incluidos $\\varnothing$ y $A$.', `Debe tener $2^{|A|} = ${2 ** A.length}$ elementos.`],
        steps: [
          { text: `$|A| = ${A.length}$, así que $\\mathcal{P}(A)$ tiene $2^{${A.length}} = ${2 ** A.length}$ elementos. Los listamos por tamaño:` },
          ...[...new Set(P.map(s => s.length))].map(k => ({ text: `Subconjuntos con ${k} elemento${k === 1 ? '' : 's'}:`, math: P.filter(s => s.length === k).map(s => (s.length ? tex(s) : '\\varnothing')).join(',\\ ') })),
          { text: 'Resultado:', math: `\\mathcal{P}(A) = ${ansTex}` },
        ],
      };
    }
    if (mode === 'powInter') {
      const A = r.sample(nums, 3).sort(); const B = r.sample(nums, 3).sort();
      const I = A.filter(x => B.includes(x));
      const P = powerSet(I).sort((a, b) => a.length - b.length);
      const ansTex = listTex(P.map(s => s.length ? tex(s) : '\\varnothing'));
      return {
        ...base(this.id, seed, d), prompt: `Sean $A = ${tex(A)}$ y $B = ${tex(B)}$. Calcula:`, display: '\\mathcal{P}(A) \\cap \\mathcal{P}(B)',
        answer: { kind: 'setLiteral', canon: canon(setOfSets(P)) }, answerTex: ansTex,
        hints: ['Un conjunto está en $\\mathcal{P}(A)\\cap\\mathcal{P}(B)$ si es subconjunto de $A$ **y** de $B$.', 'Propiedad: $\\mathcal{P}(A)\\cap\\mathcal{P}(B) = \\mathcal{P}(A\\cap B)$.'],
        steps: [
          { text: 'Usamos la propiedad $\\mathcal{P}(A)\\cap\\mathcal{P}(B) = \\mathcal{P}(A\\cap B)$, pues $X\\subseteq A$ y $X\\subseteq B$ si y sólo si $X \\subseteq A\\cap B$.' },
          { text: 'Intersección:', math: `A\\cap B = ${tex(I)}` },
          { text: `Su conjunto potencia tiene $2^{${I.length}} = ${2 ** I.length}$ elementos:`, math: `\\mathcal{P}(A\\cap B) = ${ansTex}` },
        ],
      };
    }
    // powCard
    const a = r.int(2, 4), b = r.int(1, 3);
    const disp = r.bool() ? '\\left|\\mathcal{P}(A \\times B)\\right|' : '\\left|\\mathcal{P}(A) \\times \\mathcal{P}(B)\\right|';
    const isPofProd = disp.includes('A \\times B)');
    const val = isPofProd ? 2n ** BigInt(a * b) : 2n ** BigInt(a) * 2n ** BigInt(b);
    return {
      ...base(this.id, seed, d), prompt: `Si $|A| = ${a}$ y $|B| = ${b}$, ¿cuánto vale?`, display: disp,
      answer: { kind: 'integer', value: val }, answerTex: val.toString(),
      hints: ['$|X\\times Y| = |X||Y|$ y $|\\mathcal{P}(X)| = 2^{|X|}$.'],
      steps: isPofProd ? [
        { text: 'Cardinal del producto:', math: `|A\\times B| = ${a}\\cdot ${b} = ${a * b}` },
        { text: 'Cardinal del conjunto potencia:', math: `|\\mathcal{P}(A\\times B)| = 2^{${a * b}} = ${val}` },
      ] : [
        { text: 'Cardinales de los conjuntos potencia:', math: `|\\mathcal{P}(A)| = 2^{${a}} = ${2 ** a}, \\quad |\\mathcal{P}(B)| = 2^{${b}} = ${2 ** b}` },
        { text: 'Cardinal del producto:', math: `${2 ** a}\\cdot ${2 ** b} = ${val}` },
      ],
    };
  },
};

export const setGenerators: Generator[] = [setOps, setSimplify, setIdentity, cardinality, cartesianPower];
void leaves;
