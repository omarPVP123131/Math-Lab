// Programación 2 (0.60.0): memoria dinámica y listas enlazadas. El intérprete con nodos (salida, fugas y los
// errores de memoria), los listados en los cinco lenguajes, el diagrama de la memoria (acomodo, texto y SVG) y
// los seis generadores: respuestas coherentes, listados en ASCII y, en la escritura, la solución oficial pasa
// sus pruebas en C, C++, Java y Python mientras que el código inicial y una solución que no avanza, no.
import { HeapError, listingOf, run, int, v, bin, pdecl, pset, lset, nset, free, pnew, pv, pl, nf, pcmp, NUL, type Program, type Stmt } from '../src/domain/programming/lang';
import { heapView } from '../src/domain/programming/stepper';
import { heapLayout, heapText } from '../src/domain/programming/heap-view';
import { heapSvg } from '../src/ui/components/heap-diagram';
import { checkCode } from '../src/checking/code';
import { check } from '../src/checking/check';
import { GENERATORS, makeExercise } from '../src/domain/registry';
import { AREA_TOPICS, type Difficulty, type HeapView } from '../src/domain/types';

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
  ok(l.c.includes('free(aux);') && l.cpp.includes('delete aux;') && !l.java.includes('free('), 'free en C, delete en C++, nada en Java');
  ok(l.c.includes('struct Nodo *crearNodo(int dato, struct Nodo *sig)') && l.java.includes('static class Nodo'), 'crearNodo en C y clase anidada en Java');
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
ok(ids.join() === 'dm-trace,dm-state,dm-errors,ll-trace,ll-ops,ll-write', 'seis tipos', ids);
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
    if (exec) ok(exec.frames.some(f => f.heap && f.heap.nodes.length), `el rastreo muestra el montón ${tag}`);
  } else if (a.kind === 'code') {
    const sol = ex.steps.find(s => s.code)!.code!;
    for (const lang of ['c', 'cpp', 'java', 'py'] as const) {
      const src = sol[lang];
      if (src === undefined) { ok(lang === 'py' && !!sol.noPy, `falta la solución ${tag} ${lang}`); continue; }
      const r = checkCode(a, src, lang);
      ok(r.status === 'correct', `la solución pasa ${tag} ${lang}`, r.message);
    }
    ok(checkCode(a, a.starter.c, 'c').status !== 'correct', `el código inicial no pasa ${tag}`);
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

console.log(`programación 2: ${checks} comprobaciones, ${fails} fallos`);
if (fails) process.exit(1);
