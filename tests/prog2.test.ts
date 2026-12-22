// Programación 2 (0.60.0): memoria dinámica y listas enlazadas. El intérprete con nodos (salida, fugas y los
// errores de memoria), los listados en los cinco lenguajes, el diagrama de la memoria (acomodo, texto y SVG) y
// los seis generadores: respuestas coherentes, listados en ASCII y, en la escritura, la solución oficial pasa
// sus pruebas en C, C++, Java y Python mientras que el código inicial y una solución que no avanza, no.
import { HeapError, listingOf, run, int, v, bin, pdecl, pset, lset, nset, free, pnew, pv, pl, nf, pcmp, NUL, decl, set, step, print, ret, fopen, fclose, fprint, fread, feach, programOf, sdecl, fld, fset, not, bopen, bwrite, bread, beach, bseek, ftell, sizeOf, feof, intBytes, bytesInts, usesBinary, type BFiles, type Program, type Stmt } from '../src/domain/programming/lang';
import { filesText } from '../src/domain/programming/files-view';
import { filesHtml } from '../src/ui/components/files-diagram';
import { heapView } from '../src/domain/programming/stepper';
import { heapLayout, heapText } from '../src/domain/programming/heap-view';
import { heapSvg } from '../src/ui/components/heap-diagram';
import { checkCode } from '../src/checking/code';
import { check } from '../src/checking/check';
import { GENERATORS, makeExercise } from '../src/domain/registry';
import { AREA_TOPICS, type Difficulty, type HeapView } from '../src/domain/types';
import { _test as sqTest } from '../src/domain/prog2/stacks';
import { balance, evalPostfix, toPostfix, fcfs, roundRobin } from '../src/domain/prog2/stackapps';
import { SimpleRng } from '../src/domain/rng';
import { F as rlF } from '../src/domain/prog2/reclists';
import { buildC, freeC, fromC, NODO_C } from '../src/domain/prog2/lib';
import { emitRust, NoRust } from '../src/domain/programming/rust';
import { callTable } from '../src/domain/programming/routines/lib';
import { Q } from '../src/core/numbers/rational';
import { T as TT, treeSrc } from '../src/domain/prog2/trees';
import { isTree, treeLayout, treeText } from '../src/domain/programming/heap-view';
import { traceOf } from '../src/domain/programming/stepper';
import { fn, mcall, mexec, ObjError, onew, oself, osuper, oset, rref, salias, optr, fstep, obj, rarr, relem, sref, sval } from '../src/domain/programming/lang';
import { loop } from '../src/domain/programming/structs/lib';
import { emitPython } from '../src/domain/programming/python';
import { parseRust } from '../src/domain/programming/parse-rs';
import { parsePython } from '../src/domain/programming/parse-py';

let fails = 0, checks = 0;
const ok = (c: unknown, name: string, detail?: unknown) => { checks++; if (!c) { fails++; console.log('FALLO', name, detail === undefined ? '' : JSON.stringify(detail, (_, x) => typeof x === 'bigint' ? String(x) : x)); } };
const N = Number(process.env.N ?? 30);

const Nodo = { name: 'Nodo', fields: ['dato'], links: ['sig'] };
const pr = (...parts: unknown[]): Stmt => ({ k: 'print', parts, nl: true } as Stmt);
const heapErr = (p: Program) => { try { run(p); return null; } catch (e) { return e instanceof HeapError ? e.kind : `otro: ${(e as Error).message}`; } };

// ── Intérprete ──
{
  const build: Program = { structs: [Nodo], funcs: [], main: [
    pdecl('Nodo', 'cab', NUL),
    { k: 'for', init: { k: 'decl', t: 'int', vars: [{ name: 'i', init: int(1) }] }, c: bin('<=', v('i'), int(3)), upd: { k: 'step', name: 'i', op: '++' }, body: [pset('cab', pnew('Nodo', bin('*', v('i'), int(10)), pv('cab')))] } as Stmt,
    pdecl('Nodo', 'p', 'cab'),
    { k: 'while', c: pcmp('p', '!='), body: [pr(nf('p', 'dato')), pset('p', pl('p', 'sig'))] } as Stmt,
    { k: 'while', c: pcmp('cab', '!='), body: [pdecl('Nodo', 'aux', 'cab'), pset('cab', pl('cab', 'sig')), free('aux')] } as Stmt,
  ] };
  const r = run(build);
  ok(r.out === '30\n20\n10\n', 'insertar al inicio invierte el orden', r.out);
  ok(r.lost.length === 0, 'liberar toda la lista no deja fugas', r.lost);
  const l = listingOf(build);
  ok(l.c.includes('free(aux);') && l.cpp.includes('delete aux;') && !l.java!.includes('free('), 'free en C, delete en C++, nada en Java');
  ok(l.c.includes('struct Nodo *crearNodo(int dato, struct Nodo *sig)') && l.java!.includes('static class Nodo'), 'crearNodo en C y clase anidada en Java');
  ok(l.py !== undefined && l.py.includes('class Nodo') && l.py.includes('is not None'), 'versión en Python', l.noPy);

  const leak: Program = { structs: [Nodo], funcs: [], main: [pdecl('Nodo', 'a', pnew('Nodo', int(3), NUL)), pset('a', pnew('Nodo', int(4), NUL)), pr(nf('a', 'dato'))] };
  const rl = run(leak);
  ok(rl.out === '4\n' && rl.lost.length === 1, 'reasignar el único apuntador deja una fuga', rl.lost);
  const mem = rl.mem[rl.mem.length - 1].heap!;
  ok(mem.nodes.length === 2 && mem.nodes.filter(n => n.lost).length === 1, 'la instantánea marca el nodo perdido', mem);

  ok(heapErr({ structs: [Nodo], funcs: [], main: [pdecl('Nodo', 'a', pnew('Nodo', int(3), NUL)), free('a'), pr(nf('a', 'dato'))] }) === 'freed', 'usar un nodo liberado');
  ok(heapErr({ structs: [Nodo], funcs: [], main: [pdecl('Nodo', 'a', pnew('Nodo', int(3), NUL)), free('a'), free('a')] }) === 'double', 'liberar dos veces');
  ok(heapErr({ structs: [Nodo], funcs: [], main: [pdecl('Nodo', 'a', NUL), nset('a', 'dato', int(1))] }) === 'null', 'campo de NULL');

  // Alias: dos apuntadores al mismo nodo ven el mismo cambio.
  const alias: Program = { structs: [Nodo], funcs: [], main: [
    pdecl('Nodo', 'a', pnew('Nodo', int(3), NUL)), pdecl('Nodo', 'b', pnew('Nodo', int(5), pv('a'))),
    nset('a', 'dato', int(7)), pr(nf('b', 'dato'), ' ', nf(pl('b', 'sig'), 'dato')), lset('a', 'sig', NUL), free('b'), free('a'),
  ] };
  ok(run(alias).out === '5 7\n', 'el cambio por un apuntador se ve por el otro');
  ok(listingOf(alias).noRs !== undefined, 'dos apuntadores al mismo nodo: sin versión en Rust (con la razón)');
}

// ── Diagrama de la memoria ──
{
  const h: HeapView = {
    fields: ['dato'], links: ['sig'],
    nodes: [
      { id: 0, vals: ['3'], links: [null], lost: false },
      { id: 1, vals: ['5'], links: [0], lost: false },
      { id: 2, vals: ['9'], links: [null], lost: true },
    ],
    vars: [{ name: 'cab', to: 1 }, { name: 'q', to: 'x' }, { name: 'r', to: null }],
  };
  const lay = heapLayout(h);
  ok(JSON.stringify(lay.rows) === '[[1,0],[2]]', 'la lista en una fila desde cab y la fuga aparte', lay.rows);
  const t = heapText(h);
  ok(t[0] === '[5] → [3] → NULL' && /fuga/.test(t[1]) && /q → nodo ya liberado/.test(t[2]) && /r = NULL/.test(t[2]), 'texto del diagrama', t);
  const svg = heapSvg(h);
  ok((svg.match(/<rect class="hp-node/g) ?? []).length === 3 && (svg.match(/hp-node lost/g) ?? []).length === 1, 'tres cajas, una perdida');
  ok(svg.includes('>fuga<') && svg.includes('>NULL<') && svg.includes('>cab<'), 'etiquetas fuga, NULL y cab');
  ok(svg.includes('hp-dang') && svg.includes('<code>r</code> = <code>NULL</code>'), 'apuntadores colgantes y en NULL debajo');
  ok(/aria-label="[^"]*\[5\] → \[3\] → NULL/.test(svg), 'el SVG lleva el texto para lectores de pantalla');
  const prev: HeapView = { ...h, nodes: h.nodes.slice(0, 2).map(n => ({ ...n, vals: n.id === 0 ? ['2'] : n.vals })) };
  ok(heapSvg(h, prev).includes('hp-val ch') && heapSvg(h, prev).includes('hp-node lost ch'), 'marca lo que cambió respecto al paso anterior');
  ok(heapSvg({ fields: ['dato'], links: ['sig'], nodes: [], vars: [] }).includes('No hay nodos'), 'montón vacío');
  const hv = heapView({ structs: [Nodo], funcs: [], main: [] }, { nodes: [{ id: 0, vals: [4] as never, links: [null], lost: false }], vars: [] } as never);
  ok(hv.nodes[0].vals[0] === '4' && hv.fields[0] === 'dato', 'heapView convierte los valores a texto');
}

// ── Generadores ──
const ids = GENERATORS.filter(g => (AREA_TOPICS.prog2 as readonly string[]).includes(g.topic)).map(g => g.id);
ok(ids.join() === 'dm-trace,dm-state,dm-errors,ll-trace,ll-ops,ll-write,sq-trace,sq-line,sq-write,sa-balance,sa-postfix,sa-queue,rl-trace,rl-line,rl-write,dv-trace,dv-back,dv-write,bt-trace,bt-line,bt-write,bs-trace,bs-line,bs-write,fa-trace,fa-file,fa-errors,fa-names,fa-write,fb-trace,fb-pos,fb-errors,cl-trace,cl-state,cl-errors,en-trace,en-line,en-errors,en-write,he-trace,he-line,he-errors,pv-trace,pv-version,pv-cpp,pv-write', 'cuarenta y seis tipos', ids);
const ascii = (s: string) => /^[\x09\x0a\x20-\x7e]*$/.test(s);
for (const id of ids) for (const d of [1, 2, 3, 4] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
  const tag = `${id}/${d}/${seed}`;
  const ex = makeExercise(id, d, seed);
  const a = ex.answer;
  const listing = ex.code ?? ex.steps.find(s => s.code)?.code;
  if (listing) for (const lang of ['c', 'cpp', 'java', 'py', 'rs'] as const) {
    const src = listing[lang];
    if (src !== undefined) ok(ascii(src), `listado en ASCII ${tag} ${lang}`);
  }
  if (listing) ok(listing.rs !== undefined || !!listing.noRs, `Rust o la razón ${tag}`);
  if (a.kind === 'choice') {
    const labels = a.options.map(o => o.label);
    ok(new Set(labels).size === labels.length && a.options.some(o => o.id === a.correct), `opciones distintas y la correcta entre ellas ${tag}`, labels);
    ok(check(a, { choice: a.correct }).status === 'correct', `la correcta se acepta ${tag}`);
  } else if (a.kind === 'output') {
    ok(check(a, { main: a.expected }).status === 'correct', `la salida esperada se acepta ${tag}`);
    for (const t of a.traps ?? []) ok(check(a, { main: t.expected }).status !== 'correct', `la trampa no se acepta ${tag}`, t.expected);
    const exec = ex.steps.find(s => s.exec)?.exec;
    if (exec && listing?.c.includes('struct Nodo')) ok(exec.frames.some(f => f.heap && f.heap.nodes.length), `el rastreo muestra el montón ${tag}`);
  } else if (a.kind === 'code') {
    const sol = ex.steps.find(s => s.code)!.code!;
    for (const lang of a.cls ? ['cpp', 'java', 'py', 'rs'] as const : ['c', 'cpp', 'java', 'py'] as const) {
      const src = sol[lang];
      if (src === undefined) { ok((lang === 'py' && !!sol.noPy) || (lang === 'rs' && !!sol.noRs && !!a.cls?.base), `falta la solución ${tag} ${lang}`); continue; }
      const r = checkCode(a, src, lang);
      ok(r.status === 'correct', `la solución pasa ${tag} ${lang}`, r.message);
    }
    ok(checkCode(a, a.cls ? a.starter.cpp : a.starter.c, a.cls ? 'cpp' : 'c').status !== 'correct', `el código inicial no pasa ${tag}`);
  } else if (a.kind === 'number') {
    ok(check(a, { main: ex.answerTex }).status === 'correct', `el número se acepta ${tag}`, ex.answerTex);
    for (const t of a.traps ?? []) ok(!t.value.eq(a.value), `la trampa no es la respuesta ${tag}`);
  } else ok(false, `tipo de respuesta inesperado ${tag}`, a.kind);
}

// Escritura: un recorrido que no avanza se detecta (límite de pasos) sin colgarse.
{
  let id = '';
  for (let s = 1; s < 60 && !id; s++) { const a = makeExercise('ll-write', 1, s).answer; if (a.kind === 'code' && a.fn === 'longitud') id = String(s); }
  ok(id !== '', 'hay un ejercicio de longitud');
  const a = makeExercise('ll-write', 1, Number(id)).answer;
  if (a.kind === 'code') {
    const body = 'int longitud(struct Nodo *cab) {\n    int n = 0;\n    struct Nodo *p = cab;\n    while (p != NULL) {\n        n++;\n    }\n    return n;\n}';
    const r = checkCode(a, a.starter.c.replace(/int longitud\(struct Nodo \*cab\) \{\n {4}\n\}/, body), 'c');
    ok(r.status === 'wrong', 'un ciclo que no avanza no pasa', r);
    const good = 'int longitud(struct Nodo *cab) {\n    int n = 0;\n    while (cab != NULL) {\n        n++;\n        cab = cab->sig;\n    }\n    return n;\n}';
    ok(checkCode(a, a.starter.c.replace(/int longitud\(struct Nodo \*cab\) \{\n {4}\n\}/, good), 'c').status === 'correct', 'avanzar el parámetro (cab = cab->sig) también vale');
  }
}

// ── Pilas y colas (0.61.0) ──
{
  const sim = sqTest.simulate(true, [{ put: true, x: 1 }, { put: true, x: 2 }, { put: false, x: 0 }, { put: true, x: 3 }]);
  ok(sim.out.join() === '2' && sim.rest.join() === '3,1', 'pila: sale el último que entró', sim);
  const q = sqTest.simulate(false, [{ put: true, x: 1 }, { put: true, x: 2 }, { put: false, x: 0 }, { put: true, x: 3 }]);
  ok(q.out.join() === '1' && q.rest.join() === '2,3', 'cola: sale el primero que entró', q);
  // randomOps con más sacadas que el mínimo (antes se colgaba con 4 datos y 3 sacadas)
  const rng = new SimpleRng(5);
  for (const [p, t] of [[4, 3], [5, 4], [3, 2]]) {
    const ops = sqTest.randomOps(rng, p, t);
    ok(ops.filter(o => o.put).length === p && ops.filter(o => !o.put).length === t && ops[ops.length - 1].put, `operaciones al azar ${p}/${t}`, ops);
  }
  // Completar la línea: las opciones en el lenguaje de la pestaña y cada una con otro resultado.
  let javaLabel = false, pyShown = 0, total = 0;
  for (const d of [1, 2, 3, 4] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
    const ex = makeExercise('sq-line', d, seed); total++;
    const a = ex.answer;
    if (a.kind !== 'choice') { ok(false, 'sq-line es de opción múltiple'); continue; }
    ok(a.options.length === 4 && ex.code!.c.includes('__________'), `sq-line con hueco y cuatro opciones ${d}/${seed}`);
    if (a.options.some(o => o.langLabel?.java?.includes('.sig'))) javaLabel = true;
    if (ex.code!.py !== undefined) { pyShown++; ok(ex.code!.py.includes('__________'), `el hueco también en Python ${d}/${seed}`); }
    const results = ex.steps[1].table!.rows.map(r => r[2]);
    ok(new Set(results).size === 4, `cada opción da otro resultado ${d}/${seed}`, results);
  }
  ok(javaLabel, 'en Java la opción se escribe con punto (p.sig)');
  ok(pyShown >= total * 0.9, 'casi todos los ejercicios de completar la línea tienen Python', `${pyShown}/${total}`);
  // Símbolos balanceados
  ok(balance('([]{})').kind === 'ok', 'balanceada');
  const mm = balance('([)]');
  ok(mm.kind === 'mismatch' && mm.pos === 3 && mm.top === '[', 'cierre que no corresponde', mm);
  const ex2 = balance('())(');
  ok(ex2.kind === 'extra' && ex2.pos === 3, 'cierre con la pila vacía', ex2);
  const op = balance('{(a+b)');
  ok(op.kind === 'open' && op.left.join('') === '{', 'apertura sin cerrar', op);
  // Notación posfija
  ok(evalPostfix(['3', '4', '-', '2', '*']).value!.eq(Q.of(-2)), 'posfija: (3 - 4) * 2 = -2');
  ok(evalPostfix(['3', '4', '-'], true).value!.eq(Q.of(1)), 'posfija con los operandos al revés (trampa)');
  ok(toPostfix('a+b*c').out.join(' ') === 'a b c * +', 'infija a posfija con precedencia');
  ok(toPostfix('(a+b)*c').out.join(' ') === 'a b + c *', 'infija a posfija con paréntesis');
  ok(toPostfix('a-b-c').out.join(' ') === 'a b - c -', 'entre iguales, de izquierda a derecha');
  // Simulación de una fila
  const cs = [{ name: 'A', arrive: 0, need: 3 }, { name: 'B', arrive: 1, need: 2 }, { name: 'C', arrive: 8, need: 1 }];
  ok(fcfs(cs).map(x => x.end).join() === '3,5,9', 'cajero en orden de llegada, con un tiempo libre');
  const rr = roundRobin([{ name: 'A', arrive: 0, need: 5 }, { name: 'B', arrive: 0, need: 2 }], 2);
  ok(rr.end.join() === '7,4', 'round robin con quantum 2', rr.end);
  const rr2 = roundRobin([{ name: 'A', arrive: 0, need: 4 }, { name: 'B', arrive: 1, need: 2 }], 2);
  ok(rr2.turns.map(t => t.i).join() === '0,1,0', 'los que llegan durante el turno entran antes que el que vuelve', rr2.turns);
}

// ── Recursión (0.62.0) ──
{
  const H = `#include <stdio.h>\n#include <stdlib.h>\n${NODO_C}`;
  // Rust: una lista prestada se desenvuelve con let Some(nodo) = cab else { … } y el resto se presta como &nodo.sig.
  const suma = fromC(`${H}${rlF.suma}\nvoid programa(void) {\n${buildC([3, 5, 7])}\nprintf("%d\\n", suma(cab));\n${freeC()}\n}`);
  ok(run(suma).out === '15\n', 'fromC: el programa en C se ejecuta', run(suma).out);
  const rs = emitRust(suma);
  ok(rs.includes('fn suma(cab: &Option<Box<Nodo>>) -> i32 {') && rs.includes('let Some(nodo) = cab else {') && rs.includes('nodo.dato + suma(&nodo.sig)'), 'Rust: recursión sobre una lista prestada', rs);
  const dup = fromC(`${H}${rlF.sumarDesde}\nvoid programa(void) {\n${buildC([1, 1])}\nsumarDesde(cab, 2);\n${freeC()}\n}`);
  ok(emitRust(dup).includes('sumarDesde(&mut nodo.sig, k + 1)'), 'Rust: la lista prestada para modificar se pasa con &mut', emitRust(dup));
  // Una lista que se regresa: let Some(mut nodo) = cab else …; nodo.sig.take(); Some(nodo).
  const el = fromC(`${H}${rlF.eliminar}\nvoid programa(void) {\n${buildC([3, 5, 3])}\ncab = eliminar(cab, 3);\n${freeC()}\n}`);
  const rse = emitRust(el);
  ok(rse.includes('let Some(mut nodo) = cab else {') && rse.includes('nodo.sig = eliminar(nodo.sig.take(), x);') && rse.includes('return Some(nodo);') && rse.includes('drop(nodo);'), 'Rust: recursión que regresa la lista', rse);
  const res = run(el);
  const row = res.calls.find(x => x.f === 'eliminar')!;
  ok(row.retText === '5 → NULL' && callTable(res.calls).rows[0][2] === '`5 → NULL`', 'la tabla de llamadas muestra la lista que regresa', row);
  // Reasignar cab después de desenvolverlo, o guardarlo en su propio enlace, no tiene versión en Rust.
  for (const bad of ['cab = eliminar(cab->sig, x);', 'cab->sig = eliminar(cab, x);']) {
    const p = fromC(`${H}${rlF.eliminar.replace('cab->sig = eliminar(cab->sig, x);', bad)}\nvoid programa(void) {\n${buildC([3, 5])}\ncab = eliminar(cab, 9);\n${freeC()}\n}`);
    let why = '';
    try { emitRust(p); } catch (e) { if (e instanceof NoRust) why = e.message; }
    ok(why !== '', `sin Rust: ${bad}`, why);
  }
  // rl-line: hueco, cuatro opciones con resultados distintos.
  for (const d of [1, 2, 3, 4] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
    const ex = makeExercise('rl-line', d, seed);
    const a = ex.answer;
    if (a.kind !== 'choice') { ok(false, 'rl-line es de opción múltiple'); continue; }
    ok(ex.code!.c.includes('__________'), `rl-line con hueco ${d}/${seed}`);
    const results = ex.steps[1].table!.rows.map(r => r[2]);
    ok(new Set(results).size === 4, `rl-line: cada opción da otro resultado ${d}/${seed}`, results);
  }
  // rl-write: una solución con ciclo pasa las pruebas pero no es recursiva.
  let lid = 0;
  for (let s = 1; s < 80 && !lid; s++) { const a = makeExercise('rl-write', 2, s).answer; if (a.kind === 'code' && a.fn === 'longitud') lid = s; }
  ok(lid > 0, 'hay un ejercicio de longitud recursiva');
  const la = makeExercise('rl-write', 2, lid).answer;
  if (la.kind === 'code') {
    const loop = 'int longitud(struct Nodo *cab) {\n    int n = 0;\n    while (cab != NULL) {\n        n++;\n        cab = cab->sig;\n    }\n    return n;\n}';
    const r = checkCode(la, la.starter.c.replace(/int longitud\(struct Nodo \*cab\) \{\n {4}\n\}/, loop), 'c');
    ok(r.status === 'partial' && /recursiva/.test(r.message ?? ''), 'con ciclo pasa las pruebas pero se pide recursión', r);
  }
  // Divide y vencerás: la última línea de mergesort es el arreglo ordenado; vuelta atrás: 2^n cadenas.
  for (let seed = 1; seed <= N; seed++) {
    const ex = makeExercise('dv-trace', 3, seed);
    if (ex.answer.kind !== 'output') continue;
    const lines = ex.answer.expected.split('\n');
    const last = lines[lines.length - 1].trim().split(' ').map(Number);
    ok(last.every((x, i) => i === 0 || last[i - 1] <= x), `mergesort termina ordenado ${seed}`, lines);
    const b = makeExercise('dv-back', 1, seed);
    if (b.answer.kind === 'output') { const n = b.answer.expected.split('\n').length; ok(n === 4 || n === 8, `vuelta atrás: 2^n cadenas ${seed}`, n); }
  }
}

// ── Árboles (0.64.0) ──
{
  // El árbol de búsqueda de 5, 3, 8, 1, 4, 9, 7: dibujo (columna = inorden), texto y orden de visita del preorden.
  const prog = fromC(treeSrc([TT.preorden], [5, 3, 8, 1, 4, 9, 7], ['preorden(raiz);', 'printf("\\n");']));
  ok(run(prog).out === '5 3 1 4 8 7 9 \n', 'árbol: preorden del árbol de búsqueda', run(prog).out);
  const tr = traceOf(listingOf(prog))!;
  const heaps = tr.frames.map(f => f.heap).filter((h): h is HeapView => !!h && h.nodes.length === 7);
  ok(heaps.length > 0 && heaps.every(isTree), 'árbol: el montón con dos enlaces se dibuja como árbol');
  // Al regresar un nodo nuevo, todavía sin enganchar, no se marca como fuga: lo recibe quien llamó.
  ok(tr.frames.every(f => !f.heap || f.heap.nodes.every(n => !n.lost)), 'árbol: el nodo que regresa insertar no es una fuga');
  const h = heaps.find(x => x.vars.length === 1)!;
  const lay = treeLayout(h);
  const byCol = [...lay.pos].sort((x, y) => x[1][0] - y[1][0]).map(([id]) => Number(h.nodes.find(n => n.id === id)!.vals[0]));
  ok(byCol.join() === '1,3,4,5,7,8,9' && lay.depth === 2 && lay.roots.length === 1, 'árbol: cada nodo en la columna de su inorden', { byCol, depth: lay.depth });
  ok(treeText(h)[0] === 'Árbol: 5(3(1, 4), 8(7, 9))', 'árbol: texto en una línea', treeText(h));
  ok(heapSvg(h).includes('hp-tree'), 'árbol: el SVG es de árbol');
  // Lo que ya imprimió el recorrido queda numerado en orden de visita.
  const last = heaps.filter(x => x.seen?.length).pop();
  const seenVals = (last?.seen ?? []).map(id => last!.nodes.find(n => n.id === id)!.vals[0]);
  ok(seenVals.join(' ') === '5 3 1 4 8 7 9', 'árbol: orden de visita del preorden', seenVals);
  // La tabla de llamadas muestra los árboles en una línea.
  const ins = fromC(treeSrc([TT.preorden], [5, 3], ['raiz = insertar(raiz, 8);', 'preorden(raiz);', 'printf("\\n");'], TT.insertar));
  const row = run(ins).calls.find(c => c.f === 'insertar' && c.args.length && /5\(3, 8\)/.test(c.retText ?? ''));
  ok(!!row, 'árbol: la llamada que regresa el árbol lo muestra en una línea', run(ins).calls.slice(0, 3));
  // Completar la línea: hueco y cuatro resultados distintos.
  for (const id of ['bt-line', 'bs-line']) for (const d of [1, 2, 3, 4] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
    const ex = makeExercise(id, d, seed);
    ok(ex.code!.c.includes('__________'), `${id} con hueco ${d}/${seed}`);
    const results = ex.steps[1].table!.rows.map(r => r[2]);
    ok(new Set(results).size === 4, `${id}: cada opción da otro resultado ${d}/${seed}`, results);
  }
  // Escritura: quitar las hojas sin liberarlas pasa las pruebas pero pierde memoria.
  let qid = 0;
  for (let s = 1; s < 120 && !qid; s++) { const a = makeExercise('bt-write', 4, s).answer; if (a.kind === 'code' && a.fn === 'quitarHojas') qid = s; }
  ok(qid > 0, 'hay un ejercicio de quitar las hojas');
  const qe = makeExercise('bt-write', 4, qid);
  if (qe.answer.kind === 'code') {
    const sol = qe.steps.find(x => x.code)!.code!.c;
    const r = checkCode(qe.answer, sol.replace(/\s*free\(raiz\);/, ''), 'c');
    ok(r.status === 'partial' && /fuga/.test(r.message ?? ''), 'quitar las hojas sin free: fuga', r);
  }
  // Insertar del lado equivocado no pasa.
  let iid = 0;
  for (let s = 1; s < 120 && !iid; s++) { const a = makeExercise('bs-write', 3, s).answer; if (a.kind === 'code' && a.fn === 'insertar') iid = s; }
  const ie = makeExercise('bs-write', 3, iid);
  if (ie.answer.kind === 'code') ok(checkCode(ie.answer, ie.steps.find(x => x.code)!.code!.c.replace('x < raiz->dato', 'x > raiz->dato'), 'c').status === 'wrong', 'insertar al revés no pasa');
}

// ── Archivos de texto (0.65.0) ──
{
  const P = (main: Stmt[], funcs: Program['funcs'] = []): Program => ({ funcs, main });
  const err = (p: Program, files: Record<string, string> = {}) => { try { run(p, { files }); return null; } catch (e) { return (e as Error).message; } };
  const W = (h: string, path: string, xs: number[], mode: 'w' | 'a' = 'w') => [fopen(h, path, mode), ...xs.map(x => fprint(h, true, int(x))), fclose(h)];
  // "w" vacía, "a" agrega (y crea), lo escrito llega al disco al cerrar.
  ok(run(P(W('s', 'o.txt', [1, 2])), { files: { 'o.txt': '9\n' } }).files.get('o.txt') === '1\n2\n', 'archivos: "w" vacía el archivo');
  ok(run(P(W('s', 'o.txt', [1, 2], 'a')), { files: { 'o.txt': '9\n' } }).files.get('o.txt') === '9\n1\n2\n', 'archivos: "a" escribe al final');
  ok(run(P(W('s', 'nuevo.txt', [5], 'a'))).files.get('nuevo.txt') === '5\n', 'archivos: "a" crea el archivo');
  const readBack = (late: boolean) => P([decl('int', ['x'], ['n', int(0)]), fopen('s', 'o.txt', 'w'), fprint('s', true, int(4)), ...(late ? [] : [fclose('s')]),
    fopen('e', 'o.txt', 'r'), feach('e', ['x'], [step('n')]), fclose('e'), ...(late ? [fclose('s')] : []), print(true, v('n'))]);
  ok(run(readBack(false)).out === '1\n' && run(readBack(true)).out === '0\n', 'archivos: leer antes de cerrar no ve el búfer');
  ok(/no existe/.test(err(P([decl('int', ['x']), fopen('e', 'no.txt', 'r'), fread('e', 'x'), fclose('e')])) ?? ''), 'archivos: abrir para leer uno que no existe');
  ok(/después del fin/.test(err(P([decl('int', ['x']), fopen('e', 'd.txt', 'r'), fread('e', 'x'), fread('e', 'x'), fclose('e')]), { 'd.txt': '1\n' }) ?? ''), 'archivos: leer de más');
  ok(/sin cerrar/.test(err(P([fopen('s', 'o.txt', 'w')])) ?? ''), 'archivos: el programa termina sin cerrar');
  ok(/sumar termina sin cerrar/.test(err(P([decl('int', ['t']), set('t', { k: 'call', f: 'sumar', args: [], t: 'int' })], [{ name: 'sumar', ret: 'int', params: [], body: [fopen('e', 'd.txt', 'r'), ret(int(0))] }]), { 'd.txt': '1\n' }) ?? ''), 'archivos: la función termina sin cerrar');
  ok(/ya está abierto/.test(err(P([fopen('a', 'o.txt', 'w'), fopen('b', 'o.txt', 'a'), fclose('b'), fclose('a')])) ?? ''), 'archivos: dos variables escriben el mismo archivo');
  ok(/ya se usó/.test(err(P([...W('s', 'o.txt', [1]), ...W('s', 'o.txt', [2], 'a')])) ?? ''), 'archivos: no se reutiliza la variable (en C y Java no compila)');
  ok(/se abrió para leer/.test(err(P([fopen('e', 'd.txt', 'r'), fprint('e', true, int(1)), fclose('e')]), { 'd.txt': '1\n' }) ?? ''), 'archivos: escribir en uno abierto para leer');
  ok(/más números/.test(err(P([decl('int', ['x']), fopen('e', 'd.txt', 'r'), fread('e', 'x'), fclose('e')]), { 'd.txt': '1 2\n' }) ?? ''), 'archivos: el renglón tiene más números');
  // El rastreo: los archivos al empezar, el búfer y lo guardado al cerrar.
  const tp = P([fopen('s', 'o.txt', 'a'), fprint('s', true, int(7)), fclose('s')]);
  const tr = traceOf(listingOf(tp, { files: { 'o.txt': '1\n' } }))!;
  const fv = (i: number) => tr.frames[i].files?.find(f => f.name === 'o.txt');
  ok(fv(0)?.lines.join() === '1' && !fv(0)!.open.length, 'rastreo: archivos al empezar', fv(0));
  const k = tr.frames.findIndex(f => f.files?.some(x => x.pending.length));
  ok(k > 0 && fv(k)!.pending.join() === '7' && fv(k)!.lines.join() === '1' && fv(k)!.open[0]?.mode === 'a', 'rastreo: lo escrito queda en el búfer', fv(k));
  ok(fv(tr.frames.length - 1)?.lines.join() === '1,7' && /búfer/.test(tr.frames[tr.frames.length - 2].note ?? ''), 'rastreo: al cerrar se guarda', tr.frames.slice(-2).map(f => f.note));
  // Vistas: texto (lectores de pantalla y modo sin interfaz) y HTML.
  const view = { name: 'd.txt', lines: ['3', '4'], pending: ['5'], open: [{ h: 'e', mode: 'r' as const, at: 1 }] };
  const txt = filesText([view]).join('\n');
  ok(/sigue el renglón 2/.test(txt) && /4 {3}<- sigue/.test(txt) && /búfer.*5/.test(txt), 'archivos: texto', txt);
  const html = filesHtml([view], [{ ...view, lines: ['3'], pending: [] }]);
  ok(/class="fv-ln next ch"/.test(html) && /fv-pend/.test(html) && /fin del archivo/.test(html) && /<code>e<\/code> lee/.test(html), 'archivos: HTML con renglón siguiente, cambio y búfer', html);
  ok(filesHtml([]).includes('Todavía no hay archivos'), 'archivos: sin archivos');
  // Generadores: los archivos del enunciado, la respuesta de fa-file es el archivo final y fa-errors usa todas las clases.
  const kinds = new Set<string>();
  for (const id of ['fa-trace', 'fa-file', 'fa-errors']) for (const d of [1, 2, 3, 4] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
    const tag = `${id}/${d}/${seed}`;
    const ex = makeExercise(id, d, seed);
    const info = programOf(ex.code!);
    if (info?.files) ok(JSON.stringify(ex.files?.map(f => f.name)) === JSON.stringify(Object.keys(info.files)), `los archivos se muestran ${tag}`);
    if (id === 'fa-file' && ex.answer.kind === 'output') ok(run(info!.prog, { files: info!.files ?? {} }).files.get('salida.txt')!.replace(/\n+$/, '') === ex.answer.expected && ex.answer.label === 'Contenido de salida.txt', `fa-file: la respuesta es el archivo ${tag}`);
    if (ex.answer.kind === 'output' || info) ok(ex.steps.find(s => s.exec)?.exec?.frames.some(f => f.files?.length), `el rastreo muestra los archivos ${tag}`);
    if (id === 'fa-errors' && ex.answer.kind === 'choice') { const a = ex.answer; kinds.add(a.options.find(o => o.id === a.correct)!.label); }
  }
  ok(kinds.size === 5, 'fa-errors: las cinco clases aparecen', [...kinds]);
}

// ── Archivos binarios (0.66.0) ──
{
  const S = { name: 'R', fields: ['a', 'b'] };
  const P = (main: Stmt[]): Program => ({ structs: [S], funcs: [], main });
  const err = (p: Program, bfiles: BFiles = {}) => { try { run(p, { bfiles }); return null; } catch (e) { return (e as Error).message; } };
  const reg = sdecl('R', 'r', [int(0), int(0)]);
  const F: BFiles = { 'd.dat': { st: 'R', recs: [[1, 10], [2, 20], [3, 30]] } };
  // Escribir: los bytes de cada estructura, int de 4 bytes en little-endian.
  const w = run(P([sdecl('R', 'x', [int(1), int(-2)]), bopen('f', 'o.dat', 'w'), bwrite('f', 'R', 'x'), fclose('f')]));
  ok(w.files.get('o.dat') === intBytes([1, -2]) && w.files.get('o.dat')!.length === 8, 'binarios: fwrite escribe 4 bytes por campo');
  ok(JSON.stringify(bytesInts(intBytes([7, -1, 300]), 0, 3)) === '[7,-1,300]', 'binarios: bytes de ida y vuelta');
  // Leer hasta que fread falla, posiciones y fseek.
  ok(run(P([reg, bopen('f', 'd.dat', 'r'), beach('f', 'R', 'r', [pr(fld('r', 'b'))]), fclose('f')]), { bfiles: F }).out === '10\n20\n30\n', 'binarios: leer hasta el final');
  ok(run(P([reg, bopen('f', 'd.dat', 'r'), bseek('f', bin('*', int(2), sizeOf('R'))), bread('f', 'R', 'r'), pr(fld('r', 'a'), ' ', ftell('f')), fclose('f')]), { bfiles: F }).out === '3 24\n', 'binarios: fseek al registro 2 y ftell');
  ok(run(P([reg, bopen('f', 'd.dat', 'r'), bseek('f', int(8)), bread('f', 'R', 'r'), bseek('f', int(0), 'cur'), pr(ftell('f')), bseek('f', int(0), 'end'), pr(ftell('f')), fclose('f')]), { bfiles: F }).out === '16\n24\n', 'binarios: SEEK_CUR y SEEK_END');
  ok(run(P([reg, bopen('f', 'd.dat', 'r'), bseek('f', int(4)), bread('f', 'R', 'r'), pr(fld('r', 'a'), ' ', fld('r', 'b')), fclose('f')]), { bfiles: F }).out === '10 2\n', 'binarios: un fseek a la mitad lee desfasado');
  // while (!feof(f)) usa dos veces el último registro: fread que falla no cambia la estructura.
  ok(run(P([reg, bopen('f', 'd.dat', 'r'), { k: 'while', c: not(feof('f')), body: [bread('f', 'R', 'r'), pr(fld('r', 'a'))] }, fclose('f')]), { bfiles: F }).out === '1\n2\n3\n3\n', 'binarios: while (!feof) repite el último');
  // r+b: leer, regresar y escribir en su lugar.
  const upd = run(P([reg, bopen('f', 'd.dat', 'u'), bseek('f', sizeOf('R')), bread('f', 'R', 'r'), fset('r', 'b', int(5), '+='), bseek('f', sizeOf('R'), 'set', true), bwrite('f', 'R', 'r'), fclose('f')]), { bfiles: F });
  ok(upd.files.get('d.dat') === intBytes([1, 10, 2, 25, 3, 30]), 'binarios: r+b modifica un registro en su lugar');
  ok(run(P([sdecl('R', 'x', [int(4), int(40)]), bopen('f', 'd.dat', 'a'), bwrite('f', 'R', 'x'), fclose('f')]), { bfiles: F }).files.get('d.dat') === intBytes([1, 10, 2, 20, 3, 30, 4, 40]), 'binarios: ab agrega al final');
  // Errores.
  ok(err(P([reg, bopen('f', 'd.dat', 'u'), bread('f', 'R', 'r'), bwrite('f', 'R', 'r'), fclose('f')]), F) !== null, 'binarios: de leer a escribir sin fseek es un error');
  ok(err(P([reg, bopen('f', 'd.dat', 'r'), bseek('f', int(100)), fclose('f')]), F) !== null, 'binarios: fseek fuera del archivo');
  ok(err(P([bopen('f', 'd.dat', 'a'), pr(ftell('f')), fclose('f')]), F) !== null, 'binarios: ftell con ab');
  ok(err(P([reg, bopen('f', 'd.dat', 'r'), bseek('f', int(20)), bread('f', 'R', 'r'), fclose('f')]), F) !== null, 'binarios: un registro incompleto');
  ok(err(P([decl('int', ['x']), bopen('f', 'd.dat', 'r'), fread('f', 'x'), fclose('f')]), F) !== null, 'binarios: no se lee como texto un archivo binario');
  ok(err(P([reg, bopen('f', 'd.dat', 'r'), bread('f', 'R', 'r')]), F) !== null, 'binarios: termina con el archivo abierto');
  // Listados: C y C++ con su forma binaria; Java, Python y Rust dicen por qué no tienen versión.
  const l = listingOf(P([reg, bopen('f', 'd.dat', 'r'), beach('f', 'R', 'r', [pr(fld('r', 'a'))]), pr(ftell('f')), fclose('f')]), { bfiles: F });
  ok(/fopen\("d\.dat", "rb"\)/.test(l.c) && /fread\(&r, sizeof\(struct R\), 1, f\) == 1/.test(l.c) && /%ld/.test(l.c), 'binarios: listado en C', l.c);
  ok(/ifstream f\("d\.dat", ios::binary\)/.test(l.cpp) && /f\.read\(\(char \*\) &r, sizeof\(R\)\)/.test(l.cpp) && /tellg/.test(l.cpp), 'binarios: listado en C++', l.cpp);
  ok(l.java === undefined && /Java/.test(l.noJava ?? '') && l.py === undefined && /Python/.test(l.noPy ?? '') && l.rs === undefined && /Rust/.test(l.noRs ?? ''), 'binarios: sin Java, Python ni Rust, con la razón', l);
  ok(usesBinary(programOf(l)!.prog), 'binarios: usesBinary');
  let threw = false;
  try { listingOf(P([reg, bopen('f', 'd.dat', 'r'), pr(bin('+', ftell('f'), int(1))), fclose('f')]), { bfiles: F }); } catch { threw = true; }
  ok(threw, 'binarios: ftell dentro de una expresión impresa se rechaza');
  // Vista: registros con sus bytes, posición a la mitad y búfer.
  const ex = traceOf(listingOf(P([reg, bopen('f', 'd.dat', 'u'), bseek('f', int(4)), pr(int(1)), fclose('f')]), { bfiles: F }))!;
  const fr = ex.frames.find(f => f.files?.[0]?.open.length && f.files[0].open[0].at === 4)!;
  ok(fr && fr.files![0].bin?.recs.length === 3 && fr.files![0].bin.size === 8, 'binarios: la vista tiene los registros', fr?.files);
  const txt = filesText(fr.files!).join('\n');
  ok(/registro 1 \| bytes 8-15/.test(txt) && /a la mitad del registro 0/.test(txt), 'binarios: texto de la vista', txt);
  const html = filesHtml(fr.files!);
  ok(/fv-recs/.test(html) && /class="mid"/.test(html) && /<code>a<\/code>/.test(html), 'binarios: HTML de la vista', html);
  // Generadores: los archivos del enunciado, sin Java y todas las clases de fb-errors.
  const kinds = new Set<string>();
  for (const id of ['fb-trace', 'fb-pos', 'fb-errors']) for (const d of [1, 2, 3, 4] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
    const tag = `${id}/${d}/${seed}`;
    const e = makeExercise(id, d, seed);
    const info = programOf(e.code!);
    ok(e.code?.java === undefined && e.code?.noJava && e.code.noPy && e.code.noRs, `sin Java, Python ni Rust ${tag}`);
    if (info?.bfiles) ok(JSON.stringify(e.files?.map(f => f.name)) === JSON.stringify(Object.keys(info.bfiles)) && e.files!.every(f => f.bin), `los archivos binarios se muestran ${tag}`);
    ok(e.steps.find(s => s.exec)?.exec?.frames.some(f => f.files?.some(x => x.bin)), `el rastreo muestra los archivos binarios ${tag}`);
    if (id === 'fb-errors' && e.answer.kind === 'choice') { const a = e.answer; kinds.add(a.options.find(o => o.id === a.correct)!.label); }
  }
  ok(kinds.size === 5, 'fb-errors: las cinco clases aparecen', [...kinds]);
}

// ── Clases y objetos (0.68.0) ──
{
  const C = oself('c');
  const ctor = fn('Cuenta', 'void', [['int', 'id'], ['int', 'saldo']], [fset(C, 'id', v('id')), fset(C, 'saldo', v('saldo')), fset(C, 'movs', int(0))]);
  const dep = fn('deposita', 'void', [['int', 'm']], [fset(C, 'saldo', v('m'), '+='), fstep(C, 'movs')]);
  const Cuenta = { name: 'Cuenta', fields: ['id', 'saldo', 'movs'], cls: true, self: 'c', ctor, methods: [dep] };
  const P = (main: Stmt[], d = Cuenta): Program => ({ structs: [d], funcs: [], main });
  const pr = (...xs: Parameters<typeof print>[1][]) => print(true, ...xs);
  // Constructor, método y referencia.
  const p1 = P([onew('Cuenta', 'a', int(1), int(100)), salias('Cuenta', 'r', 'a'), mexec(optr('r'), 'deposita', int(20)), pr(fld('a', 'saldo'), ' ', fld('a', 'movs'))]);
  const r1 = run(p1);
  ok(r1.out === '120 1\n', 'clases: el constructor y el método por la referencia', r1.out);
  ok(r1.calls[0].f === 'Cuenta' && r1.calls[1].f === 'r.deposita', 'clases: la tabla de llamadas nombra al constructor', r1.calls.map(x => x.f));
  ok(r1.mem[0].objs.a === '{1, 100, 0}' && r1.mem[1].objs.r === '→ a', 'clases: memoria de main', r1.mem);
  const l1 = listingOf(p1);
  ok(/Cuenta\(int id, int saldo\) \{\n {8}this->id = id;\n {8}this->saldo = saldo;\n {8}movs = 0;/.test(l1.cpp) && /Cuenta a\(1, 100\);/.test(l1.cpp) && /Cuenta &r = a;/.test(l1.cpp), 'clases: C++ con this-> solo donde el parámetro tapa al atributo', l1.cpp);
  ok(/Cuenta\(int id, int saldo\) \{\n {12}this\.id = id;/.test(l1.java ?? '') && /Cuenta a = new Cuenta\(1, 100\);/.test(l1.java ?? ''), 'clases: Java', l1.java);
  ok(/def __init__\(self, id, saldo\):\n {8}self\.id = id/.test(l1.py ?? '') && /a = Cuenta\(1, 100\)/.test(l1.py ?? '') && /constructor: Cuenta\(\.\.\.\)/.test(l1.py ?? ''), 'clases: Python', l1.py);
  ok(/void iniciarCuenta\(struct Cuenta \*c, int id, int saldo\) \{\n {4}c->id = id;/.test(l1.c) && /struct Cuenta a;\n {4}iniciarCuenta\(&a, 1, 100\);/.test(l1.c), 'clases: el equivalente en C', l1.c);
  const rs = emitRust(P([onew('Cuenta', 'a', int(1), int(100)), mexec('a', 'deposita', int(5)), pr(fld('a', 'saldo'))]));
  ok(/fn new\(id: i32, saldo: i32\) -> Cuenta \{\n {8}Cuenta \{ id, saldo, movs: 0 \}\n {4}\}/.test(rs) && /let mut a = Cuenta::new\(1, 100\);/.test(rs), 'clases: Rust con fn new', rs);
  // Un constructor con if: en Rust, una variable con la estructura en ceros que el cuerpo cambia.
  const cl = { ...Cuenta, ctor: fn('Cuenta', 'void', [['int', 'id'], ['int', 's']], [fset(C, 'id', v('id')), { k: 'if', c: bin('<', v('s'), int(0)), then: [fset(C, 'saldo', int(0))], els: [fset(C, 'saldo', v('s'))] } as Stmt, fset(C, 'movs', int(0))]) };
  const rs2 = emitRust(P([onew('Cuenta', 'a', int(1), int(-5)), pr(fld('a', 'saldo'))], cl));
  ok(/let mut c = Cuenta \{ id: 0, saldo: 0, movs: 0 \};/.test(rs2) && /\n {8}c\n {4}\}/.test(rs2) && run(P([onew('Cuenta', 'a', int(1), int(-5)), pr(fld('a', 'saldo'))], cl)).out === '0\n', 'clases: constructor que valida', rs2);
  // Errores: el parámetro tapa al atributo (sin this), falta un atributo, null.
  const shadow = { ...Cuenta, ctor: fn('Cuenta', 'void', [['int', 'id'], ['int', 'saldo']], [fset(C, 'id', v('id')), set('saldo', v('saldo')), fset(C, 'movs', int(0))]) };
  const objErr = (p: Program) => { try { run(p); return null; } catch (e) { return e instanceof ObjError ? e : null; } };
  const e1 = objErr(P([onew('Cuenta', 'a', int(1), int(100)), pr(fld('a', 'saldo'))], shadow));
  ok(e1?.kind === 'unset' && e1.field === 'saldo', 'clases: sin this el atributo queda sin valor', e1);
  const ls = listingOf(P([onew('Cuenta', 'a', int(1), int(100)), pr(fld('a', 'saldo'))], shadow));
  ok(/ {8}saldo = saldo;/.test(ls.cpp) && ls.py !== undefined && / {8}saldo = saldo\n/.test(ls.py) && /todos los campos/.test(ls.noRs ?? ''), 'clases: el error se escribe; Rust explica por qué no', ls);
  const noMovs = { ...Cuenta, ctor: fn('Cuenta', 'void', [['int', 'id'], ['int', 'saldo']], [fset(C, 'id', v('id')), fset(C, 'saldo', v('saldo'))]) };
  ok(objErr(P([onew('Cuenta', 'a', int(1), int(100)), mexec('a', 'deposita', int(1))], noMovs))?.field === 'movs', 'clases: movs++ sin valor inicial');
  ok(objErr(P([onew('Cuenta', 'a', int(1), int(100)), fset('a', 'movs', int(3)), pr(fld('a', 'movs'))], noMovs)) === null, 'clases: un atributo asignado después ya tiene valor');
  const pn = P([onew('Cuenta', 'a', int(1), int(100)), oset('Cuenta', 'e', null), mexec(rref('e'), 'deposita', int(5))]);
  ok(objErr(pn)?.kind === 'null', 'clases: método con null');
  const ln = listingOf(pn);
  ok(/Cuenta \*e = nullptr;\n {4}e->deposita\(5\);/.test(ln.cpp) && /Cuenta e = null;/.test(ln.java ?? '') && /e = None\ne\.deposita\(5\)/.test(ln.py ?? '') && /null/.test(ln.noRs ?? ''), 'clases: null en cada lenguaje', ln);
  ok(run(P([onew('Cuenta', 'a', int(1), int(100)), oset('Cuenta', 'e', null), oset('Cuenta', 'e', 'a', false), mexec(rref('e'), 'deposita', int(5)), pr(fld('a', 'saldo'))])).out === '105\n', 'clases: la referencia después de asignarle un objeto');
  let bad = false;
  try { run(P([sdecl('Cuenta', 'a', [int(1), int(2), int(3)])])); } catch { bad = true; }
  ok(bad, 'clases: una clase con constructor no se crea con llaves');
  ok(/self\.saldo \+= m/.test(emitPython(P([onew('Cuenta', 'a', int(1), int(2))]))), 'clases: Python usa self');
  // Generadores: C solo en el rastreo normal; opciones distintas; todas las clases de errores.
  const kinds = new Set<string>();
  for (const id of ['cl-trace', 'cl-state', 'cl-errors']) for (const d of [1, 2, 3, 4] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
    const tag = `${id}/${d}/${seed}`;
    const e = makeExercise(id, d, seed);
    const withC = id === 'cl-trace' && d <= 2;
    ok(withC ? e.code!.noC === undefined && /struct /.test(e.code!.c) : /no tiene clases/.test(e.code!.noC ?? '') && e.code!.c === e.code!.cpp, `la pestaña de C ${tag}`);
    ok(e.code!.java !== undefined && e.code!.py !== undefined, `con Java y Python ${tag}`);
    if (e.answer.kind === 'choice') {
      const labels = e.answer.options.map(o => o.label);
      ok(new Set(labels).size === 4, `cuatro opciones distintas ${tag}`, labels);
      if (id === 'cl-errors') { const a = e.answer; kinds.add(a.options.find(o => o.id === a.correct)!.label); }
    }
  }
  ok(kinds.size === 5, 'cl-errors: las cinco clases aparecen', [...kinds]);
}

// ── Encapsulamiento (0.69.0) ──
{
  const C = oself('c');
  const setS = fn('setSaldo', 'void', [['int', 'saldo']], [{ k: 'if', c: bin('>=', v('saldo'), int(0)), then: [fset(C, 'saldo', v('saldo'))] } as Stmt]);
  const getS = fn('getSaldo', 'int', [], [ret(fld(C, 'saldo'))]);
  const ctor = fn('Cuenta', 'void', [['int', 'inicial']], [fset(C, 'saldo', int(0)), mexec(C, 'setSaldo', v('inicial'))]);
  const Cuenta = { name: 'Cuenta', fields: ['saldo'], cls: true, self: 'c', priv: true, ctor, methods: [getS, setS] };
  const P = (main: Stmt[]): Program => ({ structs: [Cuenta], funcs: [], main });
  const p1 = P([onew('Cuenta', 'a', int(-20)), mexec('a', 'setSaldo', int(30)), mexec('a', 'setSaldo', int(-5)), print(true, mcall('a', 'getSaldo'))]);
  ok(run(p1).out === '30\n', 'encapsulamiento: el setter rechaza los valores no válidos', run(p1).out);
  const l1 = listingOf(p1);
  ok(/class Cuenta \{\nprivate:\n {4}int saldo;\n\npublic:\n {4}Cuenta\(int inicial\) \{/.test(l1.cpp) && / {12}this->saldo = saldo;/.test(l1.cpp), 'encapsulamiento: C++ con private: y public:', l1.cpp);
  ok(/^class Cuenta \{\n {4}private int saldo;\n\n {4}public Cuenta\(int inicial\) \{/m.test(l1.java ?? '') && /\n\npublic class Main \{/.test(l1.java ?? '') && !/static class/.test(l1.java ?? ''), 'encapsulamiento: en Java la clase va fuera de Main', l1.java);
  ok(/self\.__saldo = 0\n {8}self\.setSaldo\(inicial\)/.test(l1.py ?? '') && /_Cuenta__saldo/.test(l1.py ?? '') && /@property/.test(l1.py ?? ''), 'encapsulamiento: Python con __saldo y la nota', l1.py);
  ok(/^mod cuenta \{\n {4}#\[derive\(Clone, Copy\)\]\n {4}pub struct Cuenta \{\n {8}saldo: i32,/m.test(l1.rs ?? '') && /pub fn set_saldo\(&mut self, saldo: i32\)/.test(l1.rs ?? '') && /use cuenta::Cuenta;/.test(l1.rs ?? '') && /a\.get_saldo\(\)/.test(l1.rs ?? ''), 'encapsulamiento: Rust con mod, pub y snake_case', l1.rs);
  ok(/C no tiene private/.test(l1.c) && /void setSaldo\(struct Cuenta \*c, int saldo\);\n/.test(l1.c), 'encapsulamiento: C con la nota y los prototipos', l1.c);
  // Usar el atributo privado fuera de la clase.
  const pp = P([onew('Cuenta', 'a', int(5)), print(true, fld('a', 'saldo'))]);
  let pe: unknown = null;
  try { run(pp); } catch (e) { pe = e; }
  ok(pe instanceof ObjError && pe.kind === 'private' && pe.field === 'saldo', 'encapsulamiento: el atributo privado fuera de la clase', pe);
  const lp = listingOf(pp);
  ok(/print\(a\.__saldo\)/.test(lp.py ?? '') && /println!\("\{\}", a\.saldo\);/.test(lp.rs ?? ''), 'encapsulamiento: el error se escribe en Python y en Rust', lp);
  // Generadores: C solo en el rastreo normal; opciones distintas; todas las clases de errores.
  const kinds = new Set<string>();
  for (const id of ['en-trace', 'en-line', 'en-errors']) for (const d of [1, 2, 3, 4] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
    const tag = `${id}/${d}/${seed}`;
    const e = makeExercise(id, d, seed);
    const withC = id === 'en-trace' && d <= 2;
    ok(withC ? e.code!.noC === undefined && /C no tiene private/.test(e.code!.c) : /no tiene clases ni private/.test(e.code!.noC ?? '') && /class /.test(e.code!.c), `la pestaña de C ${tag}`);
    ok(e.code!.java !== undefined && e.code!.py !== undefined, `con Java y Python ${tag}`);
    ok(/private/.test(e.code!.cpp) && /__/.test(e.code!.py ?? ''), `atributo privado ${tag}`);
    if (e.answer.kind === 'choice') {
      const labels = e.answer.options.map(o => o.label);
      ok(new Set(labels).size === 4, `cuatro opciones distintas ${tag}`, labels);
      if (id === 'en-errors') { const a = e.answer; kinds.add(a.options.find(o => o.id === a.correct)!.label); }
    }
  }
  ok(kinds.size === 5, 'en-errors: las cinco clases aparecen', [...kinds]);
}

// ── Herencia (0.71.0) ──
{
  const C = oself('c');
  // Cuenta: valor() (virtual) y doble(), que llama a valor(). Ahorro: llama al constructor de la base y redefine
  // valor() con la versión de la base más su atributo propio.
  const Cuenta = {
    name: 'Cuenta', fields: ['saldo'], cls: true, self: 'c', prot: true,
    ctor: fn('Cuenta', 'void', [['int', 's']], [fset(C, 'saldo', v('s'))]),
    methods: [fn('valor', 'int', [], [ret(fld(C, 'saldo'))]), fn('doble', 'int', [], [ret(bin('*', mcall(C, 'valor'), int(2)))])],
  };
  const Ahorro = {
    name: 'Ahorro', base: 'Cuenta', fields: ['saldo', 'extra'], cls: true, self: 'c', priv: true,
    ctor: fn('Ahorro', 'void', [['int', 's'], ['int', 'e']], [mexec(osuper('Cuenta'), 'Cuenta', v('s')), fset(C, 'extra', v('e'))]),
    methods: [fn('valor', 'int', [], [ret(bin('+', mcall(osuper('Cuenta'), 'valor'), fld(C, 'extra')))])],
  };
  const P = (main: Stmt[], base = Cuenta): Program => ({ structs: [base, Ahorro], funcs: [], main });
  const main = [onew('Cuenta', 'a', int(5)), onew('Ahorro', 'b', int(10), int(3)), print(true, mcall('a', 'doble')), print(true, mcall('b', 'valor')), print(true, mcall('b', 'doble'))];
  const p1 = P(main);
  ok(run(p1).out === '10\n13\n26\n', 'herencia: super y enlace dinámico', run(p1).out);
  ok(run(p1, { staticSelf: true }).out === '10\n13\n20\n', 'herencia: sin virtual, doble() usa el valor() de la base', run(p1, { staticSelf: true }).out);
  ok(run(p1).calls.some(x => x.f === 'Cuenta::valor'), 'herencia: la tabla de llamadas dice de qué clase es la versión', run(p1).calls.map(x => x.f));
  const l1 = listingOf(p1);
  ok(/class Ahorro : public Cuenta \{/.test(l1.cpp) && /Ahorro\(int s, int e\)\n {8}: Cuenta\(s\) \{/.test(l1.cpp) && /virtual int valor\(\)/.test(l1.cpp) && /int valor\(\) override \{/.test(l1.cpp) && /Cuenta::valor\(\) \+ extra/.test(l1.cpp) && /protected:\n {4}int saldo;/.test(l1.cpp), 'herencia: C++ con : public, la lista de inicialización, virtual y override', l1.cpp);
  ok(/^class Ahorro extends Cuenta \{/m.test(l1.java ?? '') && /super\(s\);/.test(l1.java ?? '') && /@Override/.test(l1.java ?? '') && /super\.valor\(\) \+ extra/.test(l1.java ?? '') && /protected int saldo;/.test(l1.java ?? ''), 'herencia: Java con extends, super y @Override', l1.java);
  ok(/^class Ahorro\(Cuenta\):/m.test(l1.py ?? '') && /super\(\)\.__init__\(s\)/.test(l1.py ?? '') && /super\(\)\.valor\(\) \+ self\.__extra/.test(l1.py ?? '') && /self\._saldo = s/.test(l1.py ?? ''), 'herencia: Python con class B(A), super() y _protegido', l1.py);
  ok(l1.rs === undefined || /no tiene herencia/.test(l1.noRs ?? ''), 'herencia: Rust no tiene versión', l1.noRs);
  let re: unknown = null;
  try { emitRust(p1); } catch (e) { re = e; }
  ok(re instanceof NoRust, 'herencia: emitRust la rechaza', String(re));
  // Con los atributos privados en la base, la hija no los puede usar.
  const Ahorro2 = { ...Ahorro, methods: [fn('valor', 'int', [], [ret(bin('+', fld(C, 'saldo'), fld(C, 'extra')))])] };
  const pp: Program = { structs: [{ ...Cuenta, prot: undefined, priv: true }, Ahorro2], funcs: [], main };
  let pe: unknown = null;
  try { run(pp); } catch (e) { pe = e; }
  ok(pe instanceof ObjError && pe.kind === 'private' && pe.field === 'saldo', 'herencia: el atributo privado de la base en la hija', pe);
  ok(run({ ...pp, structs: [Cuenta, Ahorro2] }).out === '10\n13\n26\n', 'herencia: protegido, la hija sí lo usa');
  // El método redefinido que se llama a sí mismo no termina.
  const Ahorro3 = { ...Ahorro, methods: [fn('valor', 'int', [], [ret(bin('+', mcall(C, 'valor'), fld(C, 'extra')))])] };
  let le: unknown = null;
  try { run({ ...p1, structs: [Cuenta, Ahorro3] }); } catch (e) { le = e; }
  ok(/recursión demasiado profunda/.test(String(le)), 'herencia: sin super, se llama a sí mismo', String(le));
  // Generadores: sin C ni Rust; opciones distintas; todas las clases de errores.
  const kinds = new Set<string>();
  for (const id of ['he-trace', 'he-line', 'he-errors']) for (const d of [1, 2, 3, 4] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
    const tag = `${id}/${d}/${seed}`;
    const e = makeExercise(id, d, seed);
    ok(/no tiene clases ni herencia/.test(e.code!.noC ?? '') && /no tiene herencia/.test(e.code!.noRs ?? ''), `sin C ni Rust ${tag}`, e.code!.noC);
    ok(e.code!.java !== undefined && e.code!.py !== undefined, `con Java y Python ${tag}`);
    ok(/ : public /.test(e.code!.cpp) && / extends /.test(e.code!.java ?? '') && /^class \w+\(\w+\):/m.test(e.code!.py ?? ''), `hay una clase hija ${tag}`);
    if (e.answer.kind === 'choice') {
      const labels = e.answer.options.map(o => o.label);
      ok(new Set(labels).size === labels.length && labels.length >= 3, `opciones distintas ${tag}`, labels);
      if (id === 'he-errors') { const a = e.answer; kinds.add(a.options.find(o => o.id === a.correct)!.label); }
    }
  }
  ok(kinds.size === 5, 'he-errors: las cinco clases aparecen', [...kinds]);
}

// ── Polimorfismo (0.72.0): arreglos de referencias, virtual, copias rebanadas y pv-trace, pv-version, pv-cpp ──
{
  const C = oself('c');
  const Cuenta = (nv: boolean) => ({
    name: 'Cuenta', fields: ['saldo'], cls: true, self: 'c', prot: true, ...(nv ? { nv: ['valor'] } : {}),
    ctor: fn('Cuenta', 'void', [['int', 's']], [fset(C, 'saldo', v('s'))]),
    methods: [fn('valor', 'int', [], [ret(fld(C, 'saldo'))]), fn('suma', 'void', [['int', 'm']], [fset(C, 'saldo', v('m'), '+=')])],
  });
  const Ahorro = {
    name: 'Ahorro', base: 'Cuenta', fields: ['saldo', 'extra'], cls: true, self: 'c', priv: true,
    ctor: fn('Ahorro', 'void', [['int', 's'], ['int', 'e']], [mexec(osuper('Cuenta'), 'Cuenta', v('s')), fset(C, 'extra', v('e'))]),
    methods: [fn('valor', 'int', [], [ret(bin('+', mcall(osuper('Cuenta'), 'valor'), fld(C, 'extra')))])],
  };
  const informe = fn('informe', 'void', [['S&', 'x', 'Cuenta']], [mexec(optr('x'), 'suma', int(1)), print(true, mcall(optr('x'), 'valor'))]);
  const copia = fn('copia', 'void', [['S', 'x', 'Cuenta']], [mexec(obj('x'), 'suma', int(100)), print(true, mcall(obj('x'), 'valor'))]);
  const main: Stmt[] = [onew('Cuenta', 'a', int(5)), onew('Ahorro', 'b', int(10), int(3)),
    { k: 'exec', f: 'informe', args: [sref(obj('b'))] } as Stmt, { k: 'exec', f: 'copia', args: [sval(obj('b'), 'Cuenta', true)] } as Stmt,
    oset('Cuenta', 'p', 'b'), print(true, mcall(rref('p'), 'valor')),
    rarr('Cuenta', 'cs', ['a', 'b']), loop('i', int(0), '<', int(2), [mexec(relem('cs', v('i')), 'suma', int(2)), print(true, mcall(relem('cs', v('i')), 'valor'))]),
    print(true, mcall(obj('b'), 'valor'))];
  const pv: Program = { structs: [Cuenta(false), Ahorro], funcs: [informe, copia], main };
  const pn: Program = { structs: [Cuenta(true), Ahorro], funcs: [informe, copia], main };
  ok(run(pv).out === '14\n111\n14\n7\n16\n16\n', 'polimorfismo: referencia, copia rebanada, variable y arreglo de la base', run(pv).out);
  ok(run(pn).out === '11\n111\n11\n7\n13\n16\n', 'polimorfismo: sin virtual, la versión de la variable', run(pn).out);
  ok(run(pn, { allVirtual: true }).out === run(pv).out, 'polimorfismo: allVirtual es como con virtual');
  ok(run(pv, { staticSelf: true }).out === run(pn).out, 'polimorfismo: staticSelf es como sin virtual');
  const r = run(pv);
  ok(r.mem.at(-1)!.objs.cs === '{→ a, → b}' && r.mem.at(-1)!.objs.b === '{13, 3}', 'polimorfismo: el arreglo guarda referencias, no copias', r.mem.at(-1));
  ok(r.calls.some(x => x.meth?.owner === 'Ahorro' && x.f.startsWith('cs')) && r.calls.some(x => x.meth?.owner === 'Cuenta' && x.meth.sup), 'polimorfismo: la versión de cada llamada', r.calls.map(x => x.meth));
  const lv = listingOf(pv), ln = listingOf(pn);
  ok(/virtual int valor\(\)/.test(lv.cpp) && /int valor\(\) override/.test(lv.cpp) && !/virtual void suma/.test(lv.cpp), 'polimorfismo: virtual solo en los redefinidos', lv.cpp);
  ok(!/virtual|override/.test(ln.cpp), 'polimorfismo: sin virtual ni override (nv)', ln.cpp);
  ok(/Cuenta \*cs\[\] = \{&a, &b\};/.test(lv.cpp) && /cs\[i\]->suma\(2\);/.test(lv.cpp) && /void copia\(Cuenta x\)/.test(lv.cpp) && /Cuenta \*p = &b;/.test(lv.cpp), 'polimorfismo: C++ con apuntadores y el parámetro por valor', lv.cpp);
  ok(/Cuenta\[\] cs = \{a, b\};/.test(lv.java ?? '') && /cs\[i\]\.suma\(2\);/.test(lv.java ?? ''), 'polimorfismo: Java con un arreglo de la base', lv.java);
  ok(/^cs = \[a, b\]$/m.test(lv.py ?? '') && /cs\[i\]\.suma\(2\)/.test(lv.py ?? ''), 'polimorfismo: Python con una lista', lv.py);
  let bad: unknown = null;
  try { run({ ...pv, main: [onew('Cuenta', 'a', int(5)), rarr('Ahorro', 'cs', ['a'])] }); } catch (e) { bad = e; }
  ok(bad !== null, 'polimorfismo: un arreglo de la hija no guarda objetos de la base', String(bad));
  // Generadores.
  for (const id of ['pv-trace', 'pv-version', 'pv-cpp']) for (const d of [1, 2, 3, 4] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
    const tag = `${id}/${d}/${seed}`;
    const e = makeExercise(id, d, seed);
    ok(/no tiene clases ni herencia/.test(e.code!.noC ?? '') && /no tiene herencia/.test(e.code!.noRs ?? ''), `sin C ni Rust ${tag}`, e.code!.noC);
    if (id === 'pv-cpp') ok(e.code!.java === undefined && /es de C\+\+/.test(e.code!.noJava ?? '') && e.code!.py === undefined && /es de C\+\+/.test(e.code!.noPy ?? ''), `pv-cpp solo en C++ ${tag}`);
    else ok(e.code!.java !== undefined && e.code!.py !== undefined, `con Java y Python ${tag}`);
    ok(/ : public /.test(e.code!.cpp) && /&\w+\b|\w+ \*\w+|\w+Copia\((Cuenta|Empleado|Contador) x/.test(e.code!.cpp), `hay una referencia a la base (o un parámetro por valor) ${tag}`);
    if (e.answer.kind === 'choice') {
      const labels = e.answer.options.map(o => o.label);
      ok(new Set(labels).size === labels.length && labels.length === 4, `opciones distintas ${tag}`, labels);
    } else ok(e.answer.kind === 'output' && (e.answer.traps ?? []).length > 0, `con trampas ${tag}`);
  }
}

// ── Escritura de clases (0.70.0): el analizador de cada lenguaje, la verificación y en-write ──
{
  const CPP = `#include <iostream>\nusing namespace std;\n\nclass Cuenta {\nprivate:\n    int saldo;\n\npublic:\n    Cuenta(int inicial) : saldo(0) {\n        setSaldo(inicial);\n    }\n\n    int getSaldo() const {\n        return saldo;\n    }\n\n    void setSaldo(int saldo) {\n        if (saldo >= 0) {\n            this->saldo = saldo;\n        }\n    }\n\n    void retira(int m) {\n        setSaldo(saldo - m);\n    }\n};\n`;
  const JAVA = `class Cuenta {\n    private int saldo;\n\n    public Cuenta(int inicial) {\n        setSaldo(inicial);\n    }\n\n    public int getSaldo() {\n        return saldo;\n    }\n\n    public void setSaldo(int saldo) {\n        if (saldo >= 0) this.saldo = saldo;\n    }\n\n    public void retira(int m) {\n        this.setSaldo(this.saldo - m);\n    }\n}\n`;
  const PY = `class Cuenta:\n    def __init__(self, inicial):\n        self.__saldo = 0\n        self.setSaldo(inicial)\n\n    def getSaldo(self):\n        return self.__saldo\n\n    def setSaldo(self, saldo):\n        if saldo >= 0:\n            self.__saldo = saldo\n\n    def retira(self, m):\n        self.setSaldo(self.__saldo - m)\n`;
  const RS = `mod cuenta {\n    pub struct Cuenta {\n        saldo: i32,\n    }\n\n    impl Cuenta {\n        pub fn new(inicial: i32) -> Self {\n            let mut c = Cuenta { saldo: 0 };\n            c.set_saldo(inicial);\n            c\n        }\n\n        pub fn get_saldo(&self) -> i32 {\n            self.saldo\n        }\n\n        pub fn set_saldo(&mut self, saldo: i32) {\n            if saldo >= 0 {\n                self.saldo = saldo;\n            }\n        }\n\n        pub fn retira(&mut self, m: i32) {\n            self.set_saldo(self.saldo - m)\n        }\n    }\n}\n\nuse cuenta::Cuenta;\n`;
  const cls = { name: 'Cuenta', fields: ['saldo'], ctor: ['inicial'], methods: [{ name: 'getSaldo', ret: 'int' as const, params: [], mut: false }, { name: 'setSaldo', ret: 'void' as const, params: ['saldo'], mut: true }, { name: 'retira', ret: 'void' as const, params: ['m'], mut: true }] };
  const op = (o: string, m: string | undefined, args: number[], show = false) => ({ o, ...(m ? { m } : {}), args, ...(show ? { show } : {}) });
  const tests = [
    { args: [], ops: [op('a', undefined, [50]), op('a', 'retira', [80]), op('a', 'getSaldo', [], true), op('a', 'retira', [20]), op('a', 'getSaldo', [], true)], expected: '50\n30' },
    { args: [], ops: [op('a', undefined, [-5]), op('a', 'getSaldo', [], true), op('b', undefined, [7]), op('a', 'setSaldo', [3]), op('b', 'retira', [2]), op('a', 'getSaldo', [], true), op('b', 'getSaldo', [], true)], expected: '0\n3\n5' },
  ];
  const spec = { kind: 'code' as const, fn: 'Cuenta', ret: 'void' as const, params: [], mode: 'out' as const, tests, starter: { c: '', cpp: '', java: '', py: '', rs: '' }, cls };
  const src = { cpp: CPP, java: JAVA, py: PY, rs: RS } as const;
  for (const l of ['cpp', 'java', 'py', 'rs'] as const) {
    const r = checkCode(spec, src[l], l);
    ok(r.status === 'correct', `clase: Cuenta pasa en ${l}`, r.message);
  }
  const msg = (l: 'cpp' | 'java' | 'py' | 'rs' | 'c', code: string) => checkCode(spec, code, l);
  const expect = (l: 'cpp' | 'java' | 'py' | 'rs' | 'c', code: string, status: string, re: RegExp, name: string) => { const r = msg(l, code); ok(r.status === status && re.test(r.message), `clase: ${name}`, r); };
  expect('c', CPP, 'error', /C no tiene clases/, 'C no tiene clases');
  expect('cpp', CPP.replace('private:\n', 'public:\n'), 'partial', /`saldo` es público.*private:/, 'C++ atributo público');
  expect('java', JAVA.replace('private int saldo', 'int saldo'), 'partial', /es público.*`private`/, 'Java atributo sin private');
  expect('py', PY.replace(/__saldo/g, 'saldo'), 'partial', /self\.__saldo/, 'Python atributo sin __');
  expect('rs', RS.replace('mod cuenta {\n', '').replace('}\n\nuse cuenta::Cuenta;\n', '\n'), 'partial', /mod cuenta/, 'Rust sin mod: los campos se pueden usar desde fuera');
  expect('cpp', CPP.replace(/retira/g, 'retirar'), 'error', /Falta el método `retira`/, 'falta un método');
  expect('cpp', CPP.replace('getSaldo', 'get_saldo'), 'error', /se llama `getSaldo`, no `get_saldo`/, 'nombre parecido');
  expect('rs', RS.replace('get_saldo', 'getSaldo'), 'error', /se llama `get_saldo`/, 'Rust en snake_case');
  expect('cpp', CPP.replace('void retira(int m)', 'void retira(int m, int z)'), 'error', /`retira` recibe 1 parámetro/, 'parámetros de un método');
  expect('java', JAVA.replace('public Cuenta(int inicial)', 'public Cuenta()').replace('setSaldo(inicial);', ''), 'error', /constructor recibe 1 parámetro/, 'parámetros del constructor');
  expect('java', JAVA.replace('public void retira', 'private void retira'), 'error', /`retira` es `private`/, 'método privado en Java');
  expect('rs', RS.replace('pub fn retira', 'fn retira'), 'error', /no es `pub`/, 'Rust: método sin pub dentro del mod');
  expect('py', PY.replace('return self.__saldo', 'return 0'), 'wrong', /`a.getSaldo\(\)` debe regresar `50` y con tu clase regresa `0`/, 'resultado distinto');
  expect('cpp', CPP.replace(' : saldo(0)', ''), 'wrong', /usa el atributo `saldo` antes de darle un valor/, 'C++: atributo sin valor');
  expect('java', JAVA.replace('if (saldo >= 0) ', ''), 'wrong', /debe regresar `50` y con tu clase regresa `-30`/, 'Java: sin validar');
  expect('cpp', CPP.replace(/class Cuenta/, 'class Banco').replace(/Cuenta\(int/, 'Banco(int'), 'error', /se llama `Cuenta`, no `Banco`/, 'otro nombre de clase');
  expect('cpp', CPP.replace('return saldo;', ''), 'wrong', /`getSaldo` llega al final sin `return`/, 'método sin return');
  // Errores del analizador (con línea y columna).
  expect('rs', RS.replace('set_saldo(&mut self', 'set_saldo(&self'), 'error', /&self, que solo lee el objeto/, 'Rust: &self no puede cambiar el objeto');
  expect('rs', RS.replace('let mut c', 'let c'), 'error', /let mut c/, 'Rust: el objeto nuevo se cambia con let mut');
  expect('rs', RS.replace('            c\n', ''), 'error', /new debe terminar regresando/, 'Rust: new regresa el objeto');
  expect('rs', RS.replace('impl Cuenta {', 'impl Clone for Cuenta {'), 'error', /impl … for/, 'Rust: sin traits');
  expect('py', PY.replace('self.setSaldo(self.__saldo - m)', 'self.__otro = m'), 'error', /se crea en retira/, 'Python: atributos en __init__');
  expect('cpp', CPP.replace('    int getSaldo', '    Cuenta() {}\n    int getSaldo'), 'error', /dos constructores/, 'C++: un constructor');
  expect('java', JAVA.replace('class Cuenta {', 'class Cuenta extends Object {'), 'error', /solo hereda de otra clase del programa/, 'Java: solo hereda de una clase del programa');
  // Sin opts.classes, los analizadores siguen rechazando las clases con métodos (Escritura de programas).
  let rej = 0;
  try { parseRust(RS); } catch { rej++; }
  try { parsePython(PY); } catch { rej++; }
  ok(rej === 2, 'clase: sin opts.classes se rechazan', rej);
  // en-write: cuatro lenguajes con código inicial, sin C; la solución pasa; pruebas que distinguen.
  for (const d of [1, 2, 3, 4] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
    const tag = `en-write/${d}/${seed}`;
    const e = makeExercise('en-write', d, seed);
    const a = e.answer;
    if (a.kind !== 'code' || !a.cls) { ok(false, `en-write es una clase ${tag}`); continue; }
    ok(a.starter.cpp.includes(`class ${a.cls.name}`) && a.starter.java!.includes('private int') && a.starter.py!.includes(`def __init__(self`) && a.starter.rs!.includes(`mod `) && a.starter.c === undefined, `código inicial ${tag}`, a.starter);
    ok(/no tiene clases/.test(e.steps[1].code!.noC ?? ''), `la pestaña de C ${tag}`);
    ok(a.tests.length >= 5 && new Set(a.tests.map(t => t.expected)).size >= 3, `pruebas que distinguen ${tag}`, a.tests.length);
    ok(a.tests.every(t => t.ops!.length >= 3 && t.ops!.some(o => o.show)), `pasos de las pruebas ${tag}`);
    for (const l of ['cpp', 'java', 'py', 'rs'] as const) {
      const st = checkCode(a, a.starter[l]!, l);
      ok(st.status !== 'correct', `el código inicial no pasa ${tag} ${l}`, st);
    }
    if (d === 1) ok(['Contador', 'Cuenta'].includes(a.cls.name), `básico: contador o cuenta ${tag}`, a.cls.name);
    if (d === 3) ok(a.cls.methods.some(m => /^set/.test(m.name)), `intermedio: con setter ${tag}`, a.cls.name);
    if (d === 4) ok(a.cls.methods.some(m => m.ret === 'int' && m.mut) || a.cls.name === 'Reloj', `difícil: un método que regresa y cambia ${tag}`, a.cls.name);
  }
}

// ── Escribir una clase hija (0.73.0): herencia en los analizadores, la verificación y pv-write ──
{
  const find = (st: string, d: Difficulty) => { for (let s = 1; s < 300; s++) { const e = makeExercise('pv-write', d, s); if (e.answer.kind === 'code' && e.answer.cls?.name === st) return e; } throw new Error(`pv-write sin ${st}`); };
  const e = find('Becario', 3);
  const a = e.answer as Extract<typeof e.answer, { kind: 'code' }>;
  const sol = e.steps.find(st => st.code)!.code!;
  const S = { cpp: sol.cpp.replace(/int main\(\)[\s\S]*$/, ''), java: sol.java!.replace(/public class Main[\s\S]*$/, ''), py: sol.py!.replace(/\n\n(\w+ = |\w+\.)[\s\S]*$/, '\n') };
  const hx = (l: 'cpp' | 'java' | 'py' | 'rs' | 'c', f: (s: string) => string, status: string, re: RegExp, name: string) => {
    const src = l === 'rs' || l === 'c' ? 'x' : f(S[l]);
    if (l !== 'rs' && l !== 'c' && status !== 'correct' && src === S[l]) { ok(false, `hija: el cambio no aplica (${name})`); return; }
    const r = checkCode(a, src, l); ok(r.status === status && re.test(r.message), `hija: ${name} (${l})`, r);
  };
  for (const l of ['cpp', 'java', 'py'] as const) hx(l, s => s, 'correct', /Becario pasa las/, 'la solución pasa');
  hx('rs', s => s, 'error', /Rust no tiene herencia/, 'Rust no tiene herencia');
  hx('c', s => s, 'error', /C no tiene clases ni herencia/, 'C no tiene herencia');
  hx('cpp', s => s.replace('virtual void trabaja', 'void trabaja').replace(' override', ''), 'error', /`trabaja` debe ser `virtual`/, 'C++: la base sin virtual');
  hx('cpp', s => s.replace('virtual void trabaja', 'void trabaja'), 'error', /no es virtual en Empleado/, 'C++: override sin virtual en la base');
  hx('cpp', s => s.replace('private:\n    int tope;', 'private:\n    int tope;\n    int horas;'), 'error', /`horas`: lo hereda de Empleado/, 'C++: repite un atributo de la base');
  hx('cpp', s => s.replace('Empleado::trabaja(h);', 'trabaja(h);'), 'wrong', /se llama con `Empleado::trabaja\(…\)`/, 'C++: se llama a sí mismo');
  hx('cpp', s => s.replace('\n        : Empleado(tarifa)', ''), 'error', /lista de inicialización: Becario\(…\) : Empleado\(…\)/, 'C++: sin llamar al constructor de la base');
  hx('cpp', s => s.replace(': Empleado(tarifa)', ': Empleado(tope)'), 'wrong', /debe regresar/, 'C++: la base con otro argumento');
  hx('cpp', s => s.replace('protected:', 'private:'), 'wrong', /no puede usar `horas`: es un atributo privado de Empleado/, 'C++: atributos privados en la base');
  hx('cpp', s => s.replace('void trabaja(int h) override', 'void trabajar(int h) override'), 'error', /trabajar no redefine ningún método de Empleado/, 'C++: override en un método nuevo');
  hx('cpp', s => s.replace('private:\n    int tope;', 'public:\n    int tope;'), 'partial', /`tope` es público.*`protected:`/, 'C++: atributo público');
  hx('cpp', s => s.replace('private:\n    int tope;', 'protected:\n    int tope;'), 'correct', /pasa/, 'C++: atributo protegido');
  hx('cpp', s => s.replace('Empleado::trabaja(h);', ''), 'wrong', /debe regresar/, 'C++: sin la versión de la base');
  hx('cpp', s => s.replace('    int getHoras() {\n        return horas;\n    }\n', ''), 'error', /No cambies la clase `Empleado`/, 'C++: la base cambiada');
  hx('java', s => s.replace('        super(tarifa);\n', ''), 'error', /super\(…\) como su primera instrucción/, 'Java: sin super');
  hx('java', s => s.replace('        super(tarifa);\n        this.tope = tope;', '        this.tope = tope;\n        super(tarifa);'), 'error', /super\(…\) va como primera instrucción/, 'Java: super después');
  hx('java', s => s.replace('super.trabaja(h);', 'trabaja(h);'), 'wrong', /`super\.trabaja\(…\)`/, 'Java: se llama a sí mismo');
  hx('java', s => s.replace('    @Override\n    public void trabaja', '    @Override\n    public void trabajar'), 'error', /@Override solo va/, 'Java: @Override en un método nuevo');
  hx('java', s => s.replace('private int tope', 'protected int tope'), 'correct', /pasa/, 'Java: atributo protegido');
  hx('java', s => s.replace('private int tope', 'int tope'), 'partial', /`private` \(o `protected`\)/, 'Java: atributo sin modificador');
  hx('java', s => s.replace('protected int horas', 'private int horas'), 'wrong', /privado de Empleado/, 'Java: atributo privado en la base');
  hx('py', s => s.replace('        super().__init__(tarifa)\n', ''), 'error', /super\(\)\.__init__\(tarifa\)/, 'Python: sin super().__init__');
  hx('py', s => s.replace(/__tope/g, '_tope'), 'correct', /pasa/, 'Python: atributo protegido');
  hx('py', s => s.replace(/__tope/g, 'tope'), 'partial', /self\.__tope.*self\._tope/, 'Python: atributo público');
  hx('py', s => s.replace('super().trabaja(h)', 'self.trabaja(h)'), 'wrong', /`super\(\)\.trabaja\(…\)`/, 'Python: se llama a sí mismo');
  hx('py', s => s.replace('        super().__init__(tarifa)\n', '        self._tarifa = tarifa\n        self._horas = 0\n'), 'error', /debe llamar al de Empleado/, 'Python: los atributos de la base a mano');
  // Una hija con un método nuevo que usa uno heredado (Ahorro.intereses usa deposita) y un atributo de la base.
  const e2 = find('Ahorro', 3);
  const a2 = e2.answer as typeof a;
  const sol2 = e2.steps.find(st => st.code)!.code!;
  for (const [l, src] of [['cpp', sol2.cpp.replace(/int main\(\)[\s\S]*$/, '')], ['java', sol2.java!.replace(/public class Main[\s\S]*$/, '')], ['py', sol2.py!.replace(/\n\n(\w+ = |\w+\.)[\s\S]*$/, '\n')]] as const) {
    const r = checkCode(a2, src, l); ok(r.status === 'correct', `hija: Ahorro pasa (${l})`, r);
  }
  // pv-write: tres lenguajes (sin C ni Rust), la base completa en el código inicial, pruebas con variables de la base.
  for (const d of [1, 2, 3, 4] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
    const tag = `pv-write/${d}/${seed}`;
    const ex = makeExercise('pv-write', d, seed);
    const sp = ex.answer;
    if (sp.kind !== 'code' || !sp.cls?.base) { ok(false, `pv-write es una clase hija ${tag}`); continue; }
    const B = sp.cls.base;
    ok(sp.starter.cpp.includes(`class ${sp.cls.name} : public ${B.name}`) && sp.starter.cpp.includes(`virtual `) && sp.starter.java!.includes(`extends ${B.name}`) && sp.starter.java!.includes('@Override') && sp.starter.py!.includes(`class ${sp.cls.name}(${B.name}):`) && sp.starter.c === undefined && sp.starter.rs === undefined, `código inicial ${tag}`, sp.starter);
    ok(/no tiene clases/.test(ex.steps[2].code!.noC ?? '') && /no tiene herencia/.test(ex.steps[2].code!.noRs ?? ''), `las pestañas de C y Rust ${tag}`);
    ok(sp.tests.length >= 5 && new Set(sp.tests.map(t => t.expected)).size >= 3, `pruebas que distinguen ${tag}`, sp.tests.length);
    ok(sp.tests.filter(t => t.ops!.some(o => o.ref !== undefined)).length >= 2 && sp.tests[0].ops!.some(o => o.ref !== undefined), `pruebas con variables de la base ${tag}`);
    ok(sp.tests.every(t => t.ops!.length >= 3 && t.ops!.some(o => o.show)), `pasos de las pruebas ${tag}`);
    const sl = ex.steps[2].code!;
    for (const [l, src] of [['cpp', sl.cpp.replace(/int main\(\)[\s\S]*$/, '')], ['java', sl.java!.replace(/public class Main[\s\S]*$/, '')], ['py', sl.py!.replace(/\n\n(\w+ = |\w+\.)[\s\S]*$/, '\n')]] as const) {
      const r = checkCode(sp, src, l); ok(r.status === 'correct', `la solución pasa ${tag} ${l}`, r);
      const st = checkCode(sp, sp.starter[l]!, l); ok(st.status !== 'correct', `el código inicial no pasa ${tag} ${l}`, st);
    }
    if (d === 4) ok(sp.tests.some(t => t.ops!.some(o => o.m !== undefined && !B.over.includes(o.m) && !['getSaldo', 'getMovs', 'pago', 'getHoras', 'getValor', 'deposita', 'retira', 'trabaja', 'avanza', 'suma', 'intereses'].includes(o.m))), `difícil: el método de la base que llama al redefinido ${tag}`);
  }
}

// (0.86.0) La tabla de la memoria de Listas dinámicas: un apuntador por renglón (párrafos) y `wrap`, para que en un
// teléfono las cadenas largas se partan en vez de desplazar la tabla.
{
  let multi = 0;
  for (const id of ['dm-trace', 'dm-state']) for (const d of [1, 2, 3, 4] as Difficulty[]) for (let seed = 1; seed <= 10; seed++) {
    const ex = makeExercise(id, d, seed);
    for (const st of ex.steps) if (st.table && st.table.head[1] === 'Memoria') {
      ok(st.table.wrap === true, `${id}/${d}/${seed}: tabla de memoria con wrap`);
      for (const r of st.table.rows) { ok(!r[1].includes('; '), `${id}/${d}/${seed}: un apuntador por renglón`, r[1]); if (r[1].includes('\n\n')) multi++; }
    }
  }
  ok(multi > 20, 'dm: hay celdas con varios apuntadores', multi);
}

console.log(`programación 2: ${checks} comprobaciones, ${fails} fallos`);
if (fails) process.exit(1);
