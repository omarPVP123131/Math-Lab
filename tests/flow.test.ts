// Diagramas de flujo (0.57.0): el diagrama sale del mismo árbol que el pseudocódigo, cubre todas las
// instrucciones, se describe en texto (modo sin interfaz y lectores de pantalla), el camino resaltado es el que
// sigue el programa y cabe en un celular.
import { Rng } from '../src/domain/rng';
import { progs } from '../src/domain/intro/programs';
import { flowNodes, flowOf, flowText } from '../src/domain/programming/flow';
import { pseudoTexts } from '../src/domain/programming/pseudo';
import { condLines, flowWidth, flowchartSvg, shapeLines } from '../src/ui/components/flowchart';
import { outOf, pathOf } from '../src/domain/intro/shared';
import type { Stmt } from '../src/domain/programming/lang';

let failed = 0, checks = 0;
function ok(cond: unknown, name: string, detail?: unknown) {
  checks++;
  if (!cond) { failed++; console.log('FAIL', name, detail === undefined ? '' : JSON.stringify(detail)); }
}

const all = () => { const r = new Rng(7), seen = new Map<string, ReturnType<typeof progs>[number]>(); for (let s = 0; s < 40; s++) for (const L of [1, 2, 3, 4] as const) for (const p of progs(r, L)) if (!seen.has(p.name)) seen.set(p.name, p); return [...seen.values()]; };
const ps = all();
ok(ps.length === 20, 'veinte algoritmos en el banco', ps.length);

for (const p of ps) {
  const f = flowOf(p.body);
  const t = pseudoTexts(p.body);
  // Cada instrucción con efecto aparece en el diagrama con el mismo texto que en el pseudocódigo.
  const texts = new Set(flowNodes(f.nodes).map(n => n.text));
  const walk = (ss: Stmt[]): void => { for (const s of ss) {
    if (s.k === 'if') { ok(texts.has(t.expr(s.c)), `${p.name}: rombo ${t.expr(s.c)}`); walk(s.then); walk(s.els ?? []); }
    else if (s.k === 'switch') { ok(texts.has(t.expr(s.e)), `${p.name}: Segun`); s.cases.forEach(cs => walk(cs.body)); }
    else if (s.k === 'read' || s.k === 'print' || s.k === 'set' || s.k === 'step') ok(texts.has(t.line(s)), `${p.name}: ${t.line(s)}`);
  } };
  walk(p.body);
  ok(f.nodes[0].text === 'Inicio' && f.nodes[f.nodes.length - 1].text === 'Fin', `${p.name}: Inicio y Fin`);
  const txt = flowText(f);
  ok(txt[0] === 'Óvalo: Inicio' && txt.some(l => /Rombo/.test(l)), `${p.name}: descripción en texto`, txt);
  // Ancho en el celular: con la escala mínima (80 %) cabe en unos 360 px.
  const w = flowWidth(f);
  ok(w <= 450, `${p.name}: ancho del diagrama (${Math.round(w)} px)`);
  const svg = flowchartSvg(f);
  ok(svg.includes('role="img"') && svg.includes('<title') && !svg.includes('NaN'), `${p.name}: SVG accesible y sin NaN`);
  // El camino: con cada dato, las instrucciones ejecutadas producen la salida del programa y quedan marcadas.
  const r = new Rng(11);
  for (let k = 0; k < 6; k++) {
    const input = p.pick(r);
    const { executed, decisions } = pathOf(p.body, input);
    ok(decisions.length >= 1 && decisions.every(d => d.value !== null || d.caseLabel !== undefined), `${p.name}: decisiones del camino`, input);
    const marked = flowNodes(flowOf(p.body, undefined, executed).nodes).filter(n => n.mark);
    ok(marked.length >= 3 && marked.length <= flowNodes(f.nodes).length, `${p.name}: camino marcado`, input);
    const prints = [...executed].filter(s => s.k === 'print').length;
    const out = outOf(p.body, input) ?? '';
    ok(prints >= 1 && out.length > 0, `${p.name}: escribe algo con ${input}`);
  }
}

// Renglones: Escribir y Leer van solos si el texto no cabe; las condiciones se parten antes de Y u O.
ok(JSON.stringify(shapeLines('Escribir "No es multiplo de 6"')) === JSON.stringify(['Escribir', '"No es multiplo', 'de 6"']), 'renglones de Escribir', shapeLines('Escribir "No es multiplo de 6"'));
ok(shapeLines('Leer n').length === 1, 'un renglón si cabe');
ok(JSON.stringify(condLines('a MOD 4 = 0 Y a MOD 100 <> 0 O a MOD 400 = 0')) === JSON.stringify(['a MOD 4 = 0', 'Y a MOD 100 <> 0', 'O a MOD 400 = 0']), 'renglones de una condición');
ok(flowText(flowOf([{ k: 'if', c: { k: 'var', name: 'p' }, then: [] } as unknown as Stmt])).includes('    (nada)'), 'rama vacía en el texto');

console.log(`flujo: ${checks - failed}/${checks}`);
if (failed) process.exit(1);
