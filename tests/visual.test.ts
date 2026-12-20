// Herramientas visuales del rastreo (0.63.0): el diagrama de flujo de cada programa con las líneas de su
// lenguaje y el árbol de llamadas. En todos los ejercicios de Introducción y de Programación 1 y 2 que se rastrean: hay diagrama
// para cada lenguaje del listado, cada paso del rastreo con línea cae en un símbolo del diagrama, las ramas
// de cada condición se pueden resaltar, el árbol de llamadas es consistente y los SVG no tienen NaN.
import { GENERATORS, makeExercise } from '../src/domain/registry';
import { AREA_TOPICS } from '../src/domain/types';
import type { CallNode, FlowNode, FlowSpec, ViewLang } from '../src/domain/types';
import { flowText } from '../src/domain/programming/flow';
import { condText, isControl, noComment, START_ID, END_ID } from '../src/domain/programming/flowcode';
import { flowchartSvg, flowWidth } from '../src/ui/components/flowchart';
import { callStates, callTreeSvg, callTreeText, shortLabel } from '../src/ui/components/call-tree';

let failed = 0, checks = 0;
function ok(cond: unknown, name: string, detail?: unknown) {
  checks++;
  if (!cond) { failed++; if (failed < 40) console.log('FAIL', name, detail === undefined ? '' : JSON.stringify(detail)); }
}

const idsOf = (ns: FlowNode[], s = new Set<number>()) => {
  for (const n of ns) {
    n.ids?.forEach(i => s.add(i));
    if (n.k === 'if') { idsOf(n.yes, s); idsOf(n.no, s); } else if (n.k === 'loop') idsOf(n.body, s); else if (n.k === 'switch') n.cases.forEach(c => idsOf(c.body, s));
  }
  return s;
};
const kinds = (ns: FlowNode[], out = new Set<string>()) => {
  for (const n of ns) {
    out.add(n.k === 'loop' ? `loop-${n.test}${n.inv ? '-inv' : ''}` : n.k);
    if (n.k === 'if') { kinds(n.yes, out); kinds(n.no, out); } else if (n.k === 'loop') kinds(n.body, out); else if (n.k === 'switch') n.cases.forEach(c => kinds(c.body, out));
  }
  return out;
};

const SEEDS = Number(process.env.SEEDS ?? 3);
const LANGS: ViewLang[] = ['c', 'cpp', 'java', 'py', 'rs', 'ps'];
let traced = 0, withCalls = 0, frames = 0;
const seen = new Set<string>();
// ONLY=fa- revisa solo los tipos cuyo id empieza así.
const ONLY = process.env.ONLY ?? '';
for (const area of ['intro', 'programming', 'prog2', 'prog3'] as const) for (const g of GENERATORS.filter(x => (AREA_TOPICS[area] as readonly string[]).includes(x.topic) && x.id.startsWith(ONLY))) {
  // Además de las primeras semillas, programas con do-while (C, y en Python y Rust con la condición para salir).
  const extra: [1 | 2 | 3 | 4, number][] = g.id === 'pl-trace' ? [[4, 8]] : g.id === 'ir-trace' ? [[2, 10]] : [];
  for (const [d, s] of [...([1, 2, 3, 4] as const).flatMap(d => Array.from({ length: SEEDS }, (_, k) => [d, k + 1] as [1 | 2 | 3 | 4, number])), ...extra]) {
    const ex = makeExercise(g.id, d, s);
    const exec = ex.steps.find(x => x.exec)?.exec;
    if (!exec || !ex.code) continue;
    traced++;
    const id = `${g.id}/${d}/${s}`;
    // Sin versión en C (noC, 0.68.0), la pestaña de C muestra el programa en C++ con su rastreo.
    const langs = LANGS.filter(l => typeof ex.code![l] === 'string' && !(l === 'c' && ex.code!.noC !== undefined));
    ok(exec.flows, `${id}: tiene diagramas`);
    for (const l of langs) {
      const fl: FlowSpec[] | undefined = exec.flows?.[l];
      ok(fl && fl.length >= 1, `${id}: diagrama en ${l}`);
      if (!fl?.length) continue;
      ok(fl[0].fn === 'main' && fl[0].code, `${id} ${l}: primero main, con código`);
      const all = new Set<number>();
      fl.forEach(x => idsOf(x.nodes, all));
      ok(all.has(START_ID) && all.has(END_ID), `${id} ${l}: Inicio y Fin de main`);
      // Cada símbolo dice exactamente una línea del listado (sin el comentario), salvo Inicio y Fin.
      const src = ex.code![l]!;
      for (const x of fl) {
        const svg = flowchartSvg(x);
        ok(!svg.includes('NaN') && svg.includes('role="img"') && svg.includes('<title'), `${id} ${l} ${x.fn}: SVG accesible sin NaN`);
        const txt = flowText(x);
        ok(txt.length >= 2, `${id} ${l} ${x.fn}: texto para lectores de pantalla`);
        ok(flowWidth(x) < 2400, `${id} ${l} ${x.fn}: ancho razonable`, flowWidth(x));
        kinds(x.nodes).forEach(k => seen.add(`${l}:${k}`));
        const walk = (ns: FlowNode[]): void => { for (const n of ns) {
          if (n.k === 'proc' || n.k === 'io' || n.k === 'ret' || n.k === 'call') ok(src.includes(n.text.split(' // ')[0]), `${id} ${l}: «${n.text}» está en el listado`);
          if (n.k === 'if') { walk(n.yes); walk(n.no); } else if (n.k === 'loop') walk(n.body); else if (n.k === 'switch') n.cases.forEach(c => walk(c.body));
        } };
        walk(x.nodes);
      }
      // Cada paso con línea en este lenguaje cae en un símbolo; las condiciones dicen qué rama toman.
      for (const f of exec.frames) {
        if (f.fl === undefined) continue;
        frames++;
        if (f.kind === 'run' && f.line[l] === undefined) continue;
        ok(all.has(f.fl), `${id} ${l}: el paso ${f.kind} (línea ${f.line[l]}) cae en un símbolo`, f.fl);
        if (f.kind === 'cond') ok(f.br === 'y' || f.br === 'n', `${id}: rama de la condición`);
      }
    }
    // Árbol de llamadas: padres antes que hijos, aparece, regresa y se borra en orden; el paso actual es una llamada abierta.
    const calls: CallNode[] | undefined = exec.calls;
    if (calls) {
      withCalls++;
      ok(calls.length >= 2 && calls.length <= 80, `${id}: entre 2 y 80 llamadas`, calls.length);
      calls.forEach((c, i) => {
        ok(c.parent < i && c.parent >= -1, `${id}: padre de la llamada ${i}`);
        ok(c.to !== undefined && c.from <= c.to && (c.retAt === undefined || (c.from <= c.retAt && c.retAt <= c.to)), `${id}: orden de la llamada ${i}`, c);
        if (c.parent >= 0) ok(calls[c.parent].from < c.from && (calls[c.parent].to ?? Infinity) >= (c.to ?? 0), `${id}: la llamada ${i} vive dentro de su padre`);
      });
      const svg = callTreeSvg(calls);
      ok(!svg.includes('NaN') && svg.includes('role="img"'), `${id}: árbol sin NaN`);
      exec.frames.forEach((f, k) => {
        if (f.cn === undefined || f.cn < 0) return;
        const st = callStates(calls, k, f.cn);
        ok(st[f.cn] === 'cur', `${id}: paso ${k}, la llamada actual`);
        ok(f.stack[f.stack.length - 1].fn === calls[f.cn].fn || f.stack.length > 1, `${id}: paso ${k}, el marco de la llamada actual`);
      });
      ok(callTreeText(calls, exec.frames.length - 1).length === calls.length, `${id}: texto del árbol al final`);
    } else ok(!exec.frames.some(f => (f.cn ?? -1) >= 0), `${id}: sin árbol no hay llamada actual`);
  }
}
ok(traced > 300, 'ejercicios con rastreo', traced);
ok(withCalls > 60, 'ejercicios con árbol de llamadas', withCalls);
// Todas las formas aparecen en algún diagrama.
for (const k of ['c:loop-pre', 'c:loop-head', 'c:loop-post', 'py:loop-post-inv', 'rs:loop-post-inv', 'c:switch', 'c:jump', 'c:call', 'c:ret', 'java:call', 'rs:if', 'py:loop-pre', 'ps:loop-head', 'ps:loop-pre', 'ps:loop-post-inv', 'ps:call'])
  ok(seen.has(k), `forma ${k} en algún diagrama`, [...seen].filter(x => x.startsWith(k.split(':')[0])));

// Piezas sueltas
ok(condText('rs', 'let Some(nodo) = cab else {').text === 'cab.is_none()', 'let-else de varias líneas');
ok(condText('rs', 'let Some(nodo) = cab else { return 0; };').text === 'cab.is_none()', 'let-else de una línea');
ok(condText('c', '} else if (x > 3 && y) {').text === 'x > 3 && y', 'else if en C');
ok(condText('py', 'elif n % 2 == 0:').text === 'n % 2 == 0', 'elif en Python');
ok(condText('ps', 'Hasta Que x > 6').inv === true, 'Hasta Que pregunta si se sale');
ok(isControl('rs', 'while let Some(nodo) = p {') && !isControl('rs', 'drop(cab); // libera'), 'líneas de control en Rust');
ok(isControl('ps', 'Mientras i <= n Hacer') && !isControl('ps', 'Escribir x'), 'líneas de control en pseudocódigo');
ok(noComment('rs', 'drop(cab); // libera todos') === 'drop(cab);', 'sin comentario');
ok(noComment('c', 'printf("a // b");') === 'printf("a // b");', 'el // dentro de comillas no es comentario');
ok(noComment('py', 'print("#", x)  # nota') === 'print("#", x)', 'comentario de Python');
ok(shortLabel('mezclar({1, 16, 30, 9, 19, 30}, 0, 2, 5)') === 'mezclar(…, 0, 2, 5)', 'etiqueta corta con arreglo', shortLabel('mezclar({1, 16, 30, 9, 19, 30}, 0, 2, 5)'));
ok(shortLabel('fib(3)') === 'fib(3)', 'etiqueta corta sin cambios');
ok(flowText({ nodes: [{ k: 'loop', test: 'post', inv: true, text: 'x <= 6', body: [{ k: 'proc', text: 'x -= 3' }] }] }).some(t => /Sí: termina el ciclo/.test(t)), 'texto del do-while invertido');

console.log(`visual: ${checks - failed}/${checks} (rastreos ${traced}, con árbol ${withCalls}, pasos ${frames})`);
if (failed) process.exit(1);
