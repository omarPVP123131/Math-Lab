// Programación 2, Unidad 1: memoria dinámica (desde 0.60.0). Un nodo se crea con malloc (crearNodo) en C, new en
// C++ y Java, Nodo(…) en Python y Box::new en Rust, y se usa a través de un apuntador.
// - dm-trace: qué imprime un programa con nodos: dos apuntadores al mismo nodo, nodos enlazados y funciones que
//   reciben o regresan un apuntador. Trampa: la salida si un apuntador (o un enlace) guardara una copia del nodo.
// - dm-state: cómo queda la memoria (cajas y flechas) tras unas instrucciones, entre cuatro diagramas; los
//   incorrectos salen de errores típicos (creer que q = p copia el nodo, que el nodo viejo se libera solo…).
// - dm-errors: qué error de memoria tiene el programa en C y C++: usar un nodo liberado, liberarlo dos veces,
//   perder un nodo (fuga) o usar NULL; o ninguno.
import type { ChoiceOption, Exercise, Generator, Step } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import {
  bin, exec, fn, HeapError, listingOf, NUL, nf, nset, pa, pcall, pcmp, pl, print, pset, pv, free, lset, ret, run, v,
  type Expr, type Func, type HeapSnap, type PExpr, type Program, type Stmt,
} from '../programming/lang';
import { c, execStep, outputExercise, type Base } from '../programming/shared';
import { forUp, freeList, freesFor, GC_NOTE, heapStep, iff, k, lineC, memRows, memText, nd, outOf, P, printList, prog, pushAll, snaps, trav, whileS } from './lib';

// ── dm-trace: ¿qué imprime? ────────────────────────────────────────────────────────────────────────

interface Built { prog: Program; explain: string; hint: string; alt?: { prog: Program; message: string } }

const COPY = (what: string, why: string) => `Esa sería la salida si ${what} guardara una copia del nodo. ${why}`;
const say = (...parts: (string | Expr)[]) => print(true, ...parts);
const sp = (...xs: Expr[]): (string | Expr)[] => xs.flatMap((x, i) => (i ? [' ', x] : [x]));

function trace0(r: Rng): Built {
  const a = r.int(2, 9), s = r.int(2, 6);
  const op = r.bool() ? '+=' : '*=';
  return {
    prog: prog([P('p', nd(a)), say(nf('p', 'dato')), nset('p', 'dato', k(s), op), say(nf('p', 'dato')), free('p')]),
    explain: `${c(`crearNodo(${a}, NULL)`)} reserva un nodo nuevo con ${c(`dato = ${a}`)} y regresa su dirección, que se guarda en ${c('p')}. ${c('p->dato')} es el campo de ese nodo: ${c(`p->dato ${op} ${s}`)} lo cambia a ${op === '+=' ? a + s : a * s}. Al final, ${c('free(p)')} devuelve la memoria del nodo.`,
    hint: 'p->dato es el campo dato del nodo al que apunta p.',
  };
}

function trace1(r: Rng): Built {
  const a = r.int(2, 9), b = r.int(2, 9), s = r.int(2, 5), m = r.int(2, 3);
  if (r.bool()) {
    const tail: Stmt[] = [nset('q', 'dato', k(s), '+='), nset('p', 'dato', k(m), '*='), say(...sp(nf('p', 'dato'), nf('q', 'dato')))];
    return {
      prog: prog([P('p', nd(a)), P('q', 'p'), ...tail, free('p')]),
      alt: { prog: prog([P('p', nd(a)), P('q', nd(nf('p', 'dato'))), ...tail, free('p'), free('q')]), message: COPY('q = p', `${'`q = p`'} copia la dirección: p y q apuntan al mismo nodo, y lo que se cambie con uno se ve con el otro.`) },
      explain: `Hay un solo nodo: ${c('q = p')} copia la dirección, así que ${c('p')} y ${c('q')} apuntan al mismo. ${c(`q->dato += ${s}`)} lo deja en ${a + s} y ${c(`p->dato *= ${m}`)} en ${(a + s) * m}; por eso se imprime dos veces el mismo valor. Se libera una sola vez.`,
      hint: 'q = p no crea otro nodo.',
    };
  }
  const tail: Stmt[] = [nset('q', 'dato', k(1), '+='), say(...sp(nf('p', 'dato'), nf('q', 'dato')))];
  return {
    prog: prog([P('p', nd(a)), P('q', nd(b)), nset('p', 'dato', nf('q', 'dato'), '+='), free('q'), pset('q', 'p'), ...tail, free('p')]),
    alt: { prog: prog([P('p', nd(a)), P('q', nd(b)), nset('p', 'dato', nf('q', 'dato'), '+='), free('q'), pset('q', nd(nf('p', 'dato'))), ...tail, free('p'), free('q')]), message: COPY('q = p', `${'`q = p`'} hace que q apunte al nodo de p (el de q ya se liberó): desde ahí, los dos son el mismo nodo.`) },
    explain: `Primero hay dos nodos: ${c(`p->dato += q->dato`)} deja el de ${c('p')} en ${a + b}. Se libera el nodo de ${c('q')} y ${c('q = p')} hace que ${c('q')} apunte al de ${c('p')}: ${c('q->dato += 1')} lo cambia a ${a + b + 1}, que es lo que se imprime dos veces.`,
    hint: 'Después de q = p, p->dato y q->dato son el mismo campo.',
  };
}

function trace2(r: Rng): Built {
  const x = r.int(2, 9), y = r.int(2, 9), z = r.int(2, 9), s = r.int(2, 5), m = r.int(2, 3);
  if (r.bool()) {
    const tail: Stmt[] = [nset(pl('b', 'sig'), 'dato', k(s), '+='), nset('a', 'dato', k(m), '*='), say(...sp(nf('a', 'dato'), nf('b', 'dato'), nf(pl('b', 'sig'), 'dato')))];
    return {
      prog: prog([P('a', nd(x)), P('b', nd(y, 'a')), ...tail, free('b'), free('a')]),
      alt: { prog: prog([P('a', nd(x)), P('b', nd(y, nd(x))), ...tail, free(pl('b', 'sig')), free('b'), free('a')]), message: COPY('el enlace b->sig', 'b->sig guarda la dirección del nodo de a: b->sig->dato y a->dato son el mismo campo.') },
      explain: `${c(`crearNodo(${y}, a)`)} crea un nodo cuyo enlace ${c('sig')} apunta al nodo de ${c('a')}: ${c('b->sig')} y ${c('a')} son el mismo nodo. ${c(`b->sig->dato += ${s}`)} lo deja en ${x + s} y ${c(`a->dato *= ${m}`)} en ${(x + s) * m}.`,
      hint: 'b->sig es la dirección del nodo de a, no una copia.',
    };
  }
  const main: Stmt[] = [P('a', nd(x)), P('b', nd(y)), P('c', nd(z)), lset('a', 'sig', 'b'), lset('b', 'sig', 'c'), say(nf(pl('a', 'sig', 'sig'), 'dato')), lset('a', 'sig', 'c'), nset(pl('a', 'sig'), 'dato', k(s), '+='), say(...sp(nf(pl('b', 'sig'), 'dato'), nf(pl('a', 'sig'), 'dato'), nf('b', 'dato'))), free('a'), free('b'), free('c')];
  return {
    prog: prog(main),
    explain: `Con ${c('a->sig = b')} y ${c('b->sig = c')} queda la cadena a → b → c, así que ${c('a->sig->sig')} es el nodo de ${c('c')} (${z}). Después ${c('a->sig = c')} se salta el nodo de ${c('b')}: ${c('a->sig')} y ${c('b->sig')} apuntan los dos al de ${c('c')}, que ${c(`+= ${s}`)} cambia a ${z + s}. El nodo de ${c('b')} no cambia.`,
    hint: 'Dibuja las cajas y las flechas; cambiar a->sig solo mueve esa flecha.',
  };
}

const PN = (name: string) => ['P', name, 'Nodo'] as ['P', string, string];

function trace3(r: Rng): Built {
  const a = r.int(2, 9), b = r.int(2, 9), s = r.int(2, 5), t = r.int(2, 5);
  const kind = r.int(0, 2);
  if (kind === 0) {
    const f = fn('sumar', 'void', [PN('n'), ['int', 'x']], [nset('n', 'dato', v('x'), '+=')]);
    const head: Stmt[] = [P('p', nd(a)), P('q', 'p')];
    const calls: Stmt[] = [exec('sumar', pa('p'), k(s)), exec('sumar', pa('q'), k(t))];
    const tail: Stmt[] = [say(...sp(nf('p', 'dato'), nf('q', 'dato'))), free('p')];
    return {
      prog: prog([...head, ...calls, ...tail], [f]),
      alt: { prog: prog([...head, ...tail], [f]), message: COPY('el parámetro n', 'La función recibe la dirección del nodo: n->dato es el campo del nodo de quien llama, y el cambio se queda.') },
      explain: `${c('sumar')} recibe la dirección del nodo (no una copia), así que ${c('n->dato += x')} cambia el nodo de quien llama. ${c('p')} y ${c('q')} apuntan al mismo nodo: las dos llamadas lo cambian y queda en ${a + s + t}.`,
      hint: 'Un apuntador como parámetro deja a la función cambiar el nodo de quien llama.',
    };
  }
  if (kind === 1) {
    const big = a === b ? a + 1 : Math.max(a, b);
    const A = big === a ? a : (a === b ? a + 1 : a);
    const f: Func = { name: 'mayor', ret: 'P', rst: 'Nodo', params: [{ t: 'P', name: 'a', st: 'Nodo' }, { t: 'P', name: 'b', st: 'Nodo' }], body: [iff(bin('>=', nf('a', 'dato'), nf('b', 'dato')), [ret(pa('a'))]), ret(pa('b'))] };
    const head: Stmt[] = [P('p', nd(A)), P('q', nd(b)), P('m', pcall('mayor', pv('p'), pv('q')))];
    const tail: Stmt[] = [say(...sp(nf('p', 'dato'), nf('q', 'dato'), nf('m', 'dato'))), free('p'), free('q')];
    const which = A >= b ? 'p' : 'q';
    return {
      prog: prog([...head, nset('m', 'dato', k(s), '*='), ...tail], [f]),
      alt: { prog: prog([P('p', nd(A)), P('q', nd(b)), P('m', nd(Math.max(A, b))), nset('m', 'dato', k(s), '*='), ...tail, free('m')], [f]), message: COPY('m', 'mayor regresa la dirección de uno de los dos nodos: m apunta a ese nodo y m->dato *= ... lo cambia.') },
      explain: `${c('mayor')} regresa la dirección del nodo con el dato mayor (el de ${c(which)}), no una copia: ${c('m')} apunta a ese nodo y ${c(`m->dato *= ${s}`)} lo cambia a ${Math.max(A, b) * s}. Se liberan solo ${c('p')} y ${c('q')}: ${c('m')} no es otro nodo.`,
      hint: 'La función regresa un apuntador a un nodo que ya existía.',
    };
  }
  const f = fn('enlazar', 'void', [PN('a'), PN('b')], [lset('a', 'sig', 'b')]);
  const tail: Stmt[] = [nset('y', 'dato', k(s), '+='), say(...sp(nf(pl('x', 'sig'), 'dato'), nf('y', 'dato')))];
  return {
    prog: prog([P('x', nd(a)), P('y', nd(b)), exec('enlazar', pa('x'), pa('y')), ...tail, free('x'), free('y')], [f]),
    alt: { prog: prog([P('x', nd(a)), P('y', nd(b)), lset('x', 'sig', nd(b)), ...tail, free(pl('x', 'sig')), free('x'), free('y')], [f]), message: COPY('x->sig', 'enlazar guarda en x->sig la dirección del nodo de y: x->sig->dato y y->dato son el mismo campo.') },
    explain: `${c('enlazar(x, y)')} hace ${c('a->sig = b')} con las direcciones que recibe: el enlace del nodo de ${c('x')} apunta al nodo de ${c('y')}. Por eso, después de ${c(`y->dato += ${s}`)}, ${c('x->sig->dato')} también vale ${b + s}.`,
    hint: 'x->sig y y son el mismo nodo.',
  };
}

function traceEx(base: Base, b: Built): Exercise {
  const traps: { expected: string; message: string }[] = [];
  if (b.alt) { const o = outOf(b.alt.prog); if (o) traps.push({ expected: o, message: b.alt.message }); }
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Dibuja cada nodo como una caja y cada apuntador como una flecha hacia su caja.'],
    steps: () => {
      const hs = snaps(b.prog);
      const last = b.prog.main.map(s => s.k).lastIndexOf('print');
      return [
        { text: b.explain },
        { text: 'La memoria después de cada instrucción (cada apuntador con la cadena de nodos que alcanza):', table: { head: ['Instrucción (en C)', 'Memoria'], rows: memRows(b.prog.main, hs, 0, last), wrap: true } },
        heapStep('Así está la memoria al imprimir por última vez:', b.prog, hs[last]),
      ];
    },
    ...(traps.length ? { traps } : {}),
  });
}

export const dmTrace: Generator = {
  id: 'dm-trace',
  topic: 'dynmem',
  title: 'Nodos y apuntadores',
  description: 'Salida de programas que crean nodos en memoria dinámica (malloc o crearNodo en C, new en C++ y Java, Nodo(…) en Python) y los usan con apuntadores, con el diagrama de cajas y flechas: dos apuntadores al mismo nodo (normal), nodos enlazados con sig (intermedio) y funciones que reciben o regresan un apuntador (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? trace1(r) : d === 2 ? trace2(r) : trace3(r);
      try { return traceEx(base, b); } catch { continue; }
    }
  },
  generateBasic(r, seed) { return traceEx(meta(this, seed, 1), trace0(r)); },
};

// ── dm-state: ¿cómo queda la memoria? ──────────────────────────────────────────────────────────────

/** Instrucciones al azar sobre los apuntadores `vars`; se comprueba cada una ejecutando el programa. */
function randomMain(r: Rng, d: number): Stmt[] | null {
  const vars = d >= 2 ? ['p', 'q', 'r'] : ['p', 'q'];
  const n = [3, 4, 5, 6][d];
  const main: Stmt[] = [];
  const used = new Set<number>();
  const val = () => { let x = r.int(1, 9); for (let i = 0; i < 20 && used.has(x); i++) x = r.int(1, 9); used.add(x); return x; };
  for (let tries = 0; main.length < n && tries < 60; tries++) {
    let h: HeapSnap;
    try { h = snaps(prog(main)).at(-1) ?? { nodes: [], vars: [] }; } catch { return null; }
    const declared = h.vars.map(x => x.name);
    const live = h.vars.filter(x => typeof x.to === 'number').map(x => x.name);
    const byId = new Map(h.nodes.map(x => [x.id, x]));
    const nodeOf = (name: string) => h.vars.find(x => x.name === name)?.to;
    const hasNext = (name: string) => { const id = nodeOf(name); return typeof id === 'number' && byId.get(id)!.links[0] !== null; };
    const fresh = vars.filter(x => !declared.includes(x));
    const cands: (() => Stmt | null)[] = [];
    if (fresh.length) {
      cands.push(() => P(fresh[0], nd(val())));
      if (live.length) cands.push(() => P(fresh[0], r.pick(live)));
      if (d >= 3 && live.length) cands.push(() => P(fresh[0], nd(val(), r.pick(live))));
    }
    if (declared.length) {
      cands.push(() => pset(r.pick(declared), nd(val())));
      if (live.length >= 1 && declared.length >= 2) cands.push(() => { const a = r.pick(declared), b = r.pick(live.filter(x => x !== a)); return b ? pset(a, b) : null; });
      if (d >= 1 && live.length) cands.push(() => pset(r.pick(declared), NUL));
    }
    if (live.length) {
      cands.push(() => nset(r.pick(live), 'dato', k(val()), r.bool() ? '=' : '+='), () => nset(r.pick(live), 'dato', k(val()), '+='));
      if (d >= 2) {
        cands.push(() => { const a = r.pick(live), b = r.pick(live.filter(x => x !== a)); return b ? lset(a, 'sig', b) : null; });
        cands.push(() => { const a = live.filter(hasNext); return a.length ? nset(pl(r.pick(a), 'sig'), 'dato', k(val()), '+=') : null; });
        cands.push(() => { const a = live.filter(hasNext); return a.length ? pset(r.pick(declared), pl(r.pick(a), 'sig')) : null; });
      }
      if (d >= 3) cands.push(() => { const a = r.pick(live); return pset(a, nd(val(), a)); });
    }
    const s = r.pick(cands)();
    if (!s) continue;
    const next = [...main, s];
    let h2: HeapSnap;
    try { h2 = snaps(prog(next)).at(-1)!; } catch { continue; }
    if (memText(h2).includes('…')) continue;   // ciclo
    main.push(s);
  }
  return main.length === n ? main : null;
}

/** Errores típicos: el mismo programa con una instrucción entendida de otra forma. */
function misreadings(r: Rng, main: Stmt[]): { main: Stmt[]; why: string }[] {
  const out: { main: Stmt[]; why: string }[] = [];
  main.forEach((s, i) => {
    const swap = (t: Stmt, why: string) => out.push({ main: [...main.slice(0, i), t, ...main.slice(i + 1)], why });
    if (s.k === 'pdecl' || s.k === 'pset') {
      const alias = s.k === 'pdecl' ? s.init : s.e;
      const redo = (e: PExpr) => (s.k === 'pdecl' ? P(s.name, e) : pset(s.name, e));
      if (alias?.k === 'pv') swap(redo(nd(nf(alias.name, 'dato'), pl(alias.name, 'sig'))), `${c(lineC(s))} copia la dirección: no crea otro nodo.`);
      if (alias?.k === 'pl') swap(redo(alias.p), `${c(lineC(s))} avanza al nodo siguiente.`);
    }
    if (s.k === 'lset' && s.e.k === 'pv' && s.p.k === 'pv') swap(lset(s.e.name, 'sig', s.p.name), `${c(lineC(s))} cambia el enlace del nodo de ${c(s.p.name)}, no el del otro.`);
    if (i > 0) out.push({ main: [...main.slice(0, i), ...main.slice(i + 1)], why: `falta ${c(lineC(s))}` });
  });
  return r.shuffle(out);
}

function stateEx(r: Rng, d: number, base: Base): Exercise | null {
  const main = randomMain(r, d);
  if (!main) return null;
  const p0 = prog(main);
  const hs = snaps(p0);
  const h = hs[hs.length - 1];
  if (h.nodes.length < 2 || h.vars.length < 2) return null;
  const correct = memText(h);
  const wrong: string[] = [];
  // El nodo viejo no se libera solo: sin el apuntador, sigue ahí (fuga en C y C++).
  if (h.nodes.some(x => x.lost)) wrong.push(correct.replace(/; sin apuntador: .*$/, ''));
  for (const m of misreadings(r, main)) {
    let t: string;
    try { t = memText(snaps(prog(m.main)).at(-1)!); } catch { continue; }
    if (t.includes('…') || t === correct || wrong.includes(t)) continue;
    wrong.push(t);
  }
  if (wrong.length < 3) return null;
  const all = r.shuffle([correct, ...wrong.slice(0, 3)]);
  const options: ChoiceOption[] = all.map((t, i) => ({ id: 'abcd'[i], label: t.split('; ').map(c).join('; ') }));
  const full = prog([...main, ...freesFor(h)]);
  const code = listingOf(full);
  const lost = h.nodes.filter(x => x.lost);
  const steps: Step[] = [
    { text: 'Después de cada instrucción (cada apuntador con la cadena de nodos que alcanza):', table: { head: ['Instrucción (en C)', 'Memoria'], rows: memRows(main, hs), wrap: true } },
    heapStep(lost.length
      ? `Al final, ${lost.length === 1 ? 'el nodo' : 'los nodos'} ${lost.map(x => `[${x.vals[0]}]`).join(', ')} ya no ${lost.length === 1 ? 'tiene' : 'tienen'} ningún apuntador: en C y C++ es una fuga (ya nadie puede liberarlo, por eso no está en los ${c('free')} del final); en Java y Python, el recolector lo libera.`
      : 'Al final, cada nodo se alcanza desde algún apuntador; las instrucciones del final (en C y C++) liberan cada uno una sola vez.', p0, h),
    ...execStep(code),
  ];
  return {
    ...base,
    prompt: '¿Cómo queda la memoria después de estas instrucciones (antes de las liberaciones del final)?',
    given: [`Cada opción da, para cada apuntador, la cadena de nodos que alcanza siguiendo ${c('sig')} (un nodo se escribe con su dato: ${c('[5]')}); «sin apuntador» son los nodos que ya nada alcanza.`],
    code,
    answer: { kind: 'choice', options, correct: options[all.indexOf(correct)].id },
    answerTex: `\\begin{array}{l}${correct.split('; ').map(t => `\\texttt{${t.replace(/ → /g, '} \\to \\texttt{').replace(/ /g, '~')}}`).join(' \\\\ ')}\\end{array}`,
    hints: ['Sigue las instrucciones una por una y dibuja: una caja por nodo y una flecha por apuntador y por enlace.', 'q = p no crea un nodo: solo otra flecha a la misma caja. Un nodo sin flechas no desaparece.'],
    steps,
  };
}

export const dmState: Generator = {
  id: 'dm-state',
  topic: 'dynmem',
  title: 'Estado de la memoria',
  description: 'Elegir cómo queda la memoria (qué nodos hay, a cuál apunta cada apuntador y qué nodos ya no tienen apuntador) después de unas instrucciones con nodos: crear nodos, copiar apuntadores y cambiar datos (normal); además, poner un apuntador en NULL (normal) y cambiar enlaces o avanzar con p = p->sig (intermedio); con inserciones al inicio y más instrucciones (difícil). Las opciones incorrectas son errores típicos.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = stateEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = stateEx(r, 0, base); if (ex) return ex; }
  },
};

// ── dm-errors: errores de memoria ──────────────────────────────────────────────────────────────────

type Kind = 'ok' | 'freed' | 'double' | 'leak' | 'null';
const KIND_LABEL: Record<Kind, string> = {
  ok: 'No tiene errores de memoria',
  freed: 'Usa un nodo ya liberado (apuntador colgante)',
  double: 'Libera dos veces el mismo nodo',
  leak: 'Pierde memoria: un nodo queda sin liberar y ya nada lo apunta (fuga)',
  null: 'Usa NULL: lee o cambia un campo con un apuntador que no apunta a ningún nodo',
};
interface ErrT { kind: Kind; main: Stmt[]; funcs?: Func[]; explain: string }

const nul = (x: string) => pcmp(x, '==');

function errors1(r: Rng, kind: Kind): ErrT {
  const a = r.int(2, 9), b = r.int(2, 9), s = r.int(2, 5);
  const alt = r.bool();
  switch (kind) {
    case 'freed': return alt
      ? { kind, main: [P('p', nd(a)), P('q', 'p'), free('p'), nset('q', 'dato', k(s), '+='), say(nf('q', 'dato'))], explain: `${c('q')} apunta al mismo nodo que ${c('p')}: ${c('free(p)')} libera ese único nodo y ${c('q')} queda colgando. ${c(`q->dato += ${s}`)} usa memoria que ya no es del programa.` }
      : { kind, main: [P('p', nd(a)), say(nf('p', 'dato')), free('p'), say(nf('p', 'dato'))], explain: `Después de ${c('free(p)')} el nodo ya no existe, pero ${c('p')} sigue guardando su dirección (apuntador colgante): el segundo ${c('p->dato')} lee memoria liberada. Hay que usar el nodo antes de liberarlo.` };
    case 'double': return { kind, main: [P('p', nd(a)), P('q', 'p'), nset('q', 'dato', k(s), '+='), say(nf('p', 'dato')), free('p'), free('q')], explain: `${c('q = p')} no crea otro nodo: hay uno solo, y ${c('free(p)')} ya lo liberó. ${c('free(q)')} lo libera otra vez, y en C y C++ eso es un error grave. Cada nodo se libera una sola vez.` };
    case 'leak': return alt
      ? { kind, main: [P('p', nd(a)), P('q', nd(b)), pset('q', 'p'), say(nf('q', 'dato')), free('p')], explain: `${c('q = p')} hace que ${c('q')} apunte al nodo de ${c('p')}; el nodo de ${c(String(b))} se queda sin ningún apuntador y ya nadie puede liberarlo: es una fuga. Había que liberarlo antes (${c('free(q)')}).` }
      : { kind, main: [P('p', nd(a)), say(nf('p', 'dato')), pset('p', nd(b)), say(nf('p', 'dato')), free('p')], explain: `${c(`p = crearNodo(${b}, NULL)`)} pone en ${c('p')} la dirección de un nodo nuevo; el primero se queda sin apuntador y nunca se libera (fuga). Había que liberarlo antes de reasignar ${c('p')}.` };
    case 'null': return alt
      ? { kind, main: [P('q', nd(a)), P('p'), nset('p', 'dato', nf('q', 'dato')), say(nf('p', 'dato')), free('q')], explain: `${c('p')} vale ${c('NULL')}: no apunta a ningún nodo, así que ${c('p->dato = …')} no tiene dónde escribir y el programa se detiene. Faltaba ${c('p = q')} o crear un nodo.` }
      : { kind, main: [P('p', nd(a)), say(nf('p', 'dato')), free('p'), pset('p', NUL), nset('p', 'dato', k(s))], explain: `Poner ${c('p = NULL')} después de liberar evita el apuntador colgante, pero ${c('p->dato = …')} con ${c('p')} en ${c('NULL')} sigue siendo un error: no hay nodo.` };
    default: return alt
      ? { kind, main: [P('p', nd(a)), say(nf('p', 'dato')), free('p'), pset('p', nd(b)), say(nf('p', 'dato')), free('p')], explain: `Después de ${c('free(p)')}, ${c('p')} recibe la dirección de un nodo nuevo: usarlo y liberarlo es correcto. Cada nodo se crea y se libera una sola vez.` }
      : { kind, main: [P('p', nd(a)), P('q', 'p'), nset('q', 'dato', k(s), '+='), say(nf('p', 'dato')), free('p')], explain: `${c('p')} y ${c('q')} apuntan al mismo nodo, que se libera una sola vez y ya no se usa después: no hay errores.` };
  }
}

function errors2(r: Rng, kind: Kind): ErrT {
  const xs = Array.from({ length: 3 }, () => r.int(1, 9));
  const build: Stmt[] = [P('cab'), ...pushAll('cab', xs)];
  const alt = r.bool();
  switch (kind) {
    case 'freed': return { kind, main: [...build, free('cab'), pset('cab', pl('cab', 'sig')), ...printList('cab'), freeList('cab')], explain: `${c('free(cab)')} libera el primer nodo y la instrucción siguiente lee ${c('cab->sig')} de ese nodo ya liberado. Hay que guardar el siguiente antes: ${c('aux = cab; cab = cab->sig; free(aux);')}` };
    case 'double': return { kind, main: [...build, P('ult', pl('cab', 'sig', 'sig')), say(nf('ult', 'dato')), freeList('cab'), free('ult')], explain: `${c('ult')} apunta al último nodo de la lista, que ya se liberó en el ciclo que libera la lista: ${c('free(ult)')} lo libera por segunda vez.` };
    case 'leak': return alt
      ? { kind, main: [...build, pset('cab', pl('cab', 'sig')), ...printList('cab'), freeList('cab')], explain: `${c('cab = cab->sig')} quita el primer nodo de la lista, pero no lo libera: ya nada lo apunta (fuga). Para quitarlo bien: ${c('aux = cab; cab = cab->sig; free(aux);')}` }
      : { kind, main: [...build, say(nf('cab', 'dato')), free('cab')], explain: `${c('free(cab)')} libera solo el primer nodo: los otros dos se quedan sin apuntador (el único camino a ellos era el enlace del nodo liberado) y nunca se liberan. Hay que recorrer la lista liberando nodo por nodo.` };
    case 'null': return { kind, main: [...build, say(nf(pl('cab', 'sig', 'sig', 'sig'), 'dato')), freeList('cab')], explain: `La lista tiene 3 nodos: ${c('cab->sig->sig')} es el último y su ${c('sig')} vale ${c('NULL')}. ${c('cab->sig->sig->sig->dato')} lee un campo de ${c('NULL')}.` };
    default: return { kind, main: [...build, P('aux', 'cab'), pset('cab', pl('cab', 'sig')), free('aux'), ...printList('cab'), freeList('cab')], explain: `Para quitar el primero se guarda en ${c('aux')}, la cabeza avanza y después se libera ${c('aux')}; al final se libera el resto nodo por nodo. No hay errores.` };
  }
}

function errors3(r: Rng, kind: Kind): ErrT {
  const n = r.int(3, 4), m = r.int(2, 5);
  const build: Stmt[] = [P('cab'), forUp('i', 1, n, [pset('cab', nd(bin('*', v('i'), k(m)), 'cab'))])];
  const x = m * r.int(1, n), absent = m * (n + 1) + 1;
  const alt = r.bool();
  switch (kind) {
    case 'freed': return { kind, main: [...build, trav('p', 'cab', [free('p')])], explain: `En cada vuelta se libera ${c('p')} y después ${c('p = p->sig')} lee el enlace de ese nodo ya liberado. Hay que guardar el siguiente antes de liberar: ${c('aux = p; p = p->sig; free(aux);')}` };
    case 'double': return { kind, main: [...build, P('p', 'cab'), whileS(pcmp('p', '!='), [P('aux', 'p'), pset('p', pl('p', 'sig')), free('aux')]), free('cab')], explain: `El ciclo ya liberó todos los nodos, incluido el primero; ${c('cab')} sigue apuntando a él (no se cambió), así que ${c('free(cab)')} lo libera dos veces.` };
    case 'leak': {
      if (alt) return { kind, main: [...build, ...printList('cab'), pset('cab', NUL)], explain: `${c('cab = NULL')} deja la lista vacía, pero sus ${n} nodos siguen reservados y ya nada los apunta: es una fuga. Había que liberarlos uno por uno.` };
      const f: Func = { name: 'quitarPrimero', ret: 'P', rst: 'Nodo', params: [{ t: 'P', name: 'cab', st: 'Nodo' }], body: [iff(nul('cab'), [ret(pa(NUL))]), ret(pa(pl('cab', 'sig')))] };
      return { kind, funcs: [f], main: [...build, pset('cab', pcall('quitarPrimero', pv('cab'))), ...printList('cab'), freeList('cab')], explain: `${c('quitarPrimero')} regresa ${c('cab->sig')} sin liberar el primer nodo: al reasignar ${c('cab')}, ese nodo se queda sin apuntador (fuga). Debía guardar ${c('cab->sig')}, liberar ${c('cab')} y regresar lo guardado.` };
    }
    case 'null': return { kind, main: [...build, P('p', 'cab'), whileS(bin('!=', nf('p', 'dato'), k(absent)), [pset('p', pl('p', 'sig'))]), say(nf('p', 'dato')), freeList('cab')], explain: `${absent} no está en la lista: ${c('p')} avanza hasta ${c('NULL')} y la condición lee ${c('p->dato')} con ${c('p')} en ${c('NULL')}. La condición debe revisar primero ${c('p != NULL && p->dato != …')}.` };
    default: return alt
      ? { kind, main: [...build, P('p', 'cab'), whileS(bin('&&', pcmp('p', '!='), bin('!=', nf('p', 'dato'), k(x))), [pset('p', pl('p', 'sig'))]), iff(pcmp('p', '!='), [say('encontrado: ', nf('p', 'dato'))], [say('no esta')]), freeList('cab')], explain: `La condición revisa ${c('p != NULL')} antes de leer ${c('p->dato')} (con ${c('&&')}, si lo primero es falso ya no se evalúa lo segundo) y al final la lista se libera nodo por nodo. No hay errores.` }
      : { kind, main: [...build, ...printList('cab'), P('p', 'cab'), whileS(pcmp('p', '!='), [P('aux', 'p'), pset('p', pl('p', 'sig')), free('aux')]), pset('cab', NUL)], explain: `Se guarda el siguiente (${c('p = p->sig')}) antes de liberar ${c('aux')}, así que nunca se usa un nodo liberado; al final ${c('cab = NULL')} evita que la cabeza quede colgando. No hay errores.` };
  }
}

/** Qué pasa al ejecutar el programa: el error de memoria y la instrucción de main donde ocurre. */
function outcome(p: Program): { kind: Kind; at: number } {
  try {
    const res = run(p, { maxSteps: 20000 });
    if (res.lost.length) return { kind: 'leak', at: p.main.indexOf(res.lost[0].s) };
    return { kind: 'ok', at: -1 };
  } catch (e) {
    if (!(e instanceof HeapError)) throw e;
    // La primera instrucción de main con la que el programa falla.
    for (let i = 1; i <= p.main.length; i++) {
      try { run({ ...p, main: p.main.slice(0, i) }, { maxSteps: 20000 }); } catch { return { kind: e.kind === 'double' ? 'double' : e.kind, at: i - 1 }; }
    }
    return { kind: e.kind, at: p.main.length - 1 };
  }
}

function errorsEx(r: Rng, d: number, base: Base): Exercise {
  const kinds: Kind[] = d === 0 ? ['freed', 'leak', 'ok'] : ['freed', 'double', 'leak', 'null', 'ok'];
  const kind: Kind = r.int(0, 5) === 0 ? 'ok' : r.pick(kinds.filter(x => x !== 'ok'));
  const t = d <= 1 ? errors1(r, kind) : d === 2 ? errors2(r, kind) : errors3(r, kind);
  const p = prog(t.main, t.funcs ?? []);
  const o = outcome(p);
  if (o.kind !== t.kind) throw new Error(`dm-errors: se esperaba ${t.kind} y pasa ${o.kind}`);
  const others = r.shuffle((Object.keys(KIND_LABEL) as Kind[]).filter(x => x !== kind)).slice(0, 3);
  const all = r.shuffle([kind, ...others]);
  const options: ChoiceOption[] = all.map((x, i) => ({ id: 'abcd'[i], label: KIND_LABEL[x] }));
  const code = listingOf(p);
  const steps: Step[] = [{ text: t.explain }];
  if (o.at >= 0) {
    const s = p.main[o.at];
    if (kind === 'leak') {
      const h = snaps(p)[o.at];
      steps.push(heapStep(`La memoria después de ${c(lineC(s))}: el nodo sin flechas ya no se puede liberar.`, p, h));
    } else if (o.at > 0) {
      const h = snaps({ ...p, main: p.main.slice(0, o.at) }).at(-1)!;
      steps.push(heapStep(`La memoria justo antes de ${c(lineC(s))}, donde está el error:`, p, h));
    }
  }
  if (kind === 'ok' || kind === 'leak') steps.push(...execStep(code));
  return {
    ...base,
    prompt: '¿Qué error de memoria tiene el programa en C y C++?',
    given: [`${GC_NOTE} Por eso, salvo usar ${c('NULL')}, estos errores solo pueden pasar en C y C++ (en Java y Python el listado no lleva ${c('free')}).`],
    code,
    answer: { kind: 'choice', options, correct: options[all.indexOf(kind)].id },
    answerTex: `\\text{${KIND_LABEL[kind].replace(/:.*$/, '')}}`,
    hints: ['Después de free(p), el nodo ya no existe aunque p siga guardando su dirección.', 'Cada nodo creado debe liberarse exactamente una vez, antes de perder su último apuntador.'],
    steps,
  };
}

export const dmErrors: Generator = {
  id: 'dm-errors',
  topic: 'dynmem',
  title: 'Errores de memoria',
  description: 'Identificar el error de memoria de un programa en C y C++ (usar un nodo ya liberado, liberarlo dos veces, perder un nodo sin liberarlo o usar NULL) o ver que no tiene: con uno o dos apuntadores a un nodo (normal), al quitar el primero de una lista o liberarla (intermedio), y en ciclos y funciones que recorren, buscan o liberan la lista (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    return errorsEx(r, d, base);
  },
  generateBasic(r, seed) { return errorsEx(r, 0, meta(this, seed, 1)); },
};

export const dynmemGenerators: readonly Generator[] = [dmTrace, dmState, dmErrors];
// (exportado para pruebas)
export const _test = { outcome, randomMain, memText };
