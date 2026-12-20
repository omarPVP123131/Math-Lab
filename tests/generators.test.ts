// Genera N ejercicios por tipo y dificultad; valida LaTeX con KaTeX y que la respuesta oficial sea aceptada.
import { regionCode, rows } from '../src/core/sets/sets';
import katex from 'katex';
import { GENERATORS, makeExercise } from '../src/domain/registry';
import { CATALOG } from '../src/domain/catalog';
import { createExercise } from '../src/domain/loader';
import { AREA_ORDER, AREA_TOPICS, TOPIC_ORDER, areaOf } from '../src/domain/types';
import { check, normalizeInput } from '../src/checking';
import '../src/checking/code'; // registra el verificador de código
import { toPlain } from '../src/core/sets/intervals';
import { Difficulty, type NTarget, type ProofPartSpec } from '../src/domain/types';
import { PolyExp } from '../src/core/numbers/polyexp';
import { RatFn } from '../src/core/numbers/ratfn';
import { angleTex } from '../src/core/complex/complex';
import { splitTexList } from '../src/core/tex-list';
import { FP, freq, localizeRich, notesToTex } from '../src/core/music/theory';
import { graphSolution, graphSolvable, graphStart, handlesText } from '../src/checking/graph';
import { parseExpr, type Ast } from '../src/core/parsing';

let fails = 0, total = 0;
function tex(s: string, where: string) {
  s = notesToTex(s, 'both');
  try { katex.renderToString(s, { throwOnError: true, displayMode: true, trust: true }); }
  catch (e) { fails++; console.log('KATEX FAIL', where, '\n  ', s, '\n  ', (e as Error).message); }
}
function inline(text: string, where: string) {
  // El `código` en línea no lleva LaTeX; las comillas invertidas deben ir en pares.
  const ticks = text.split('`');
  if (ticks.length % 2 === 0) { fails++; console.log('BACKTICK FAIL', where, text.slice(0, 120)); }
  const parts = localizeRich(ticks.filter((_, i) => i % 2 === 0).join(' '), 'both').split('$');
  parts.forEach((p, i) => { if (i % 2 === 1) tex(p, where + ' inline'); });
}
const q = (x: { n: bigint; d: bigint }) => (x.d === 1n ? `${x.n}` : `${x.n}/${x.d}`);
const polyPlain = (c: readonly { n: bigint; d: bigint }[], v: string) => c.map((x, k) => `(${q(x)})*${v}^${k}`).join(' + ') || '0';
const expPlain = (e: NTarget, v: string) => e instanceof RatFn
  ? `(${polyPlain(e.num.c, v)})/(${polyPlain(e.den.c, v)})`
  : e instanceof PolyExp
    ? e.parts.map(t => `(${polyPlain(t.p.c, v)})*(${q(t.r)})^${v}`).join(' + ') || '0'
    : e.terms.map(t => `(${q(t.c)})*(${q(t.r)})^${v}`).join(' + ') || '0';
/** Función de x en texto plano, como la escribiría un cliente sin interfaz: «(e)^((3)*(x))*((x)+(1))». */
const fxPlain = (a: Ast): string => {
  switch (a.k) {
    case 'num': return `(${a.v.toString()})`;
    case 'var': return a.name;
    case 'e': return 'e';
    case 'pi': return 'pi';
    case 'neg': return `(-${fxPlain(a.a)})`;
    case 'abs': return `|${fxPlain(a.a)}|`;
    case 'fn': return `${a.name}(${fxPlain(a.a)})`;
    case 'sqrt': return a.n ? `\\sqrt[${fxPlain(a.n)}]{${fxPlain(a.a)}}` : `sqrt(${fxPlain(a.a)})`;
    case 'add': return `(${fxPlain(a.a)} + ${fxPlain(a.b)})`;
    case 'sub': return `(${fxPlain(a.a)} - ${fxPlain(a.b)})`;
    case 'mul': return `(${fxPlain(a.a)}*${fxPlain(a.b)})`;
    case 'div': return `(${fxPlain(a.a)})/(${fxPlain(a.b)})`;
    case 'pow': return `(${fxPlain(a.a)})^(${fxPlain(a.b)})`;
    default: throw new Error('nodo ' + a.k);
  }
};
/** Respuesta en texto plano para un campo numérico, polinómico o en n. */
const specPlain = (a: ProofPartSpec): string => a.kind === 'number' ? q(a.value)
  : a.kind === 'integer' ? String(a.value)
  : a.kind === 'nexpr' ? expPlain(a.target, a.variable)
  : a.kind === 'poly' ? polyPlain(a.target.c, a.variable)
  : a.kind === 'complexList' ? a.targets.map(z => z.tex()).join(', ')
  : a.kind === 'fx' ? fxPlain(parseExpr(a.target))
  : a.kind === 'interval' ? toPlain(a.target)
  : a.kind === 'reals' ? (a.targets.length ? a.targets.map(t => fxPlain(parseExpr(t))).join(', ') : 'ninguno')
  : a.kind === 'vector' ? `(${a.target.map(t => fxPlain(parseExpr(t))).join(', ')})` : '';
const N = Number(process.env.N ?? 150);
// ONLY=gg-,cg- limita la prueba a los tipos con esos prefijos (para reproducir un fallo de CI con N alto).
const ONLY = (process.env.ONLY ?? '').split(',').filter(Boolean);
for (const g of GENERATORS.filter(x => !ONLY.length || ONLY.some(p => x.id.startsWith(p)))) for (const d of [1, 2, 3, 4] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
  total++;
  const w = `${g.id} d${d} s${seed}`;
  let ex;
  try { ex = makeExercise(g.id, d, seed); } catch (e) { fails++; console.log('GEN FAIL', w, (e as Error).stack); continue; }
  // Ningún texto lleva caracteres de control: un «\r» o «\f» sale de escribir «\right» o «\frac» con una sola barra.
  const ctrl: string[] = [];
  const walk = (v: unknown): void => { if (typeof v === 'string') { if (/[\u0000-\u0009\u000b-\u001f]/.test(v)) ctrl.push(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(ex);
  if (ctrl.length) { fails++; console.log('CONTROL CHAR FAIL', w, JSON.stringify(ctrl[0]).slice(0, 160)); }
  if (ex.display) tex(ex.display, w + ' display');
  inline(ex.prompt, w + ' prompt');
  (ex.given ?? []).forEach((g, i) => inline(g, `${w} given[${i}]`));
  tex(ex.answerTex, w + ' answerTex');
  ex.hints.forEach(h => inline(h, w + ' hint'));
  // Pentagramas y audio (Teoría musical): notas válidas y figuras con duración.
  for (const [k, x] of [['ejercicio', ex] as const, ...ex.steps.map((st, i) => [`paso ${i}`, st] as const)]) {
    try {
      if (x.staff) { if (!x.staff.clefs.length) throw new Error('sin clave'); for (const c of x.staff.cols) for (const n of c.n ?? []) { if (FP(n.p).oct === undefined) throw new Error(`nota sin octava ${n.p}`); if ((n.s ?? 0) >= x.staff.clefs.length) throw new Error('pentagrama inexistente'); } }
      if (x.audio) { if (!x.audio.events.length) throw new Error('audio vacío'); for (const e of x.audio.events) for (const c of e.p) { const f = freq(FP(c)); if (!(f > 30 && f < 4200)) throw new Error(`frecuencia ${f}`); } }
    } catch (e) { fails++; console.log('MUSIC FAIL', w, k, (e as Error).message); }
  }
  ex.steps.forEach((s, i) => { inline(s.text, w + ' step' + i); if (s.math) { tex(s.math, w + " step" + i); const parts = splitTexList(s.math); if (parts.length > 1) parts.forEach((p, k) => tex(p, `${w} step${i} pieza ${k}`)); } (s.venn ?? []).forEach(v => { if (v.shade.length !== 2 ** v.vars.length) { fails++; console.log("VENN FAIL", w); } }); });
  // auto-check: answerTex must be accepted
  const a = ex.answer;
  let inputs: Record<string, string> = {};
  if (a.kind === 'complex') inputs = { main: ex.answerTex.replace(/^z = /, '') };
  else if (a.kind === 'complexList') inputs = { main: ex.answerTex.replace(/z_\d = /g, '').replace(/,\\quad/g, ',') };
  else if (a.kind === 'polar') inputs = { r: a.r.tex(), t: angleTex(a.t) };
  else if (a.kind === 'roots') inputs = { r: a.r.tex(), t: a.ts.map(angleTex).join(', ') };
  else if (a.kind === 'setLiteral' || a.kind === 'setExpr' || a.kind === 'integer' || a.kind === 'regions' || a.kind === 'interval' || a.kind === 'number' || a.kind === 'poly' || a.kind === 'nexpr' || a.kind === 'sequence' || a.kind === 'fx' || a.kind === 'reals' || a.kind === 'vector' || a.kind === 'eq' || a.kind === 'param') inputs = { main: ex.answerTex };
  else if (a.kind === 'choice') inputs = { choice: a.correct };
  else if (a.kind === 'output') inputs = { main: a.expected };
  else if (a.kind === 'token') inputs = { main: a.accept[0] };
  else if (a.kind === 'notes') inputs = { main: a.target.length ? a.target.join(' ') : 'ninguna' };
  // Respuesta graficada: los puntos de la solución oficial, que deben caer en la cuadrícula y en la ventana;
  // las posiciones iniciales del lienzo no pueden ser ya la respuesta.
  else if (a.kind === 'graph') {
    if (!graphSolvable(a)) { fails++; console.log('GRAPH FAIL (fuera de la cuadrícula)', w, JSON.stringify(a.targets)); }
    inputs = { main: handlesText(graphSolution(a) ?? new Map()) };
    if (check(a, { main: handlesText(graphStart(a)) }).status === 'correct') { fails++; console.log('GRAPH FAIL (el inicio ya es la respuesta)', w); }
  }
  // Escritura de programas: la solución oficial (en el listado de la solución), en un lenguaje según la semilla.
  else if (a.kind === 'code') { const lang = a.cls ? (a.cls.base ? (['cpp', 'java', 'py'] as const)[seed % 3] : (['cpp', 'java', 'py', 'rs'] as const)[seed % 4]) : (['c', 'cpp', 'java'] as const)[seed % 3]; inputs = { main: ex.steps.find(st => st.code)!.code![lang]!, lang }; }
  else if (a.kind === 'proof') for (const p of a.parts) inputs[p.key] = p.spec.kind === 'choice' ? p.spec.correct : p.answerTex;
  const r = check(a, inputs);
  if (a.kind === 'regions') {
    // La interfaz web envía códigos de región: también deben calificarse como correctos.
    const codes = rows(a.vars).filter((_, i) => a.shade[i]).map(rw => regionCode(a.vars, rw)).join(',');
    const rc = check(a, { main: codes });
    if (rc.status !== 'correct') { fails++; console.log('CHECK FAIL (códigos)', w, codes, rc); }
  }
  if (a.kind === 'interval') {
    // También en texto plano, como lo escribiría un cliente sin interfaz.
    const plain = toPlain(a.target);
    const rp = check(a, { main: normalizeInput(a, 'main', plain) });
    if (rp.status !== 'correct') { fails++; console.log('CHECK FAIL (texto plano)', w, plain, rp); }
  }
  if (a.kind === 'number' || a.kind === 'poly' || a.kind === 'nexpr' || a.kind === 'sequence') {
    // Texto plano, como lo escribiría un cliente sin interfaz: «-7/2», «7/2*n^2 - 23/2*n», «22, 24, 26».
    const plain = a.kind === 'number' ? q(a.value)
      : a.kind === 'sequence' ? a.values.map(q).join(', ')
      : a.kind === 'nexpr' ? expPlain(a.target, a.variable)
      : polyPlain(a.target.c, a.variable);
    const rp = check(a, { main: normalizeInput(a, 'main', plain) });
    if (rp.status !== 'correct') { fails++; console.log('CHECK FAIL (texto plano)', w, plain, rp); }
    // Cada trampa es una respuesta distinta de la correcta y recibe su propio mensaje.
    for (const t of (a.kind === 'sequence' ? [] : a.traps ?? []) as { value: any; message: string }[]) {
      const same = a.kind === 'number' ? t.value.eq(a.value) : (a.kind === 'poly' || a.kind === 'nexpr') && t.value.equals(a.target);
      const tin = a.kind === 'number' ? q(t.value) : a.kind === 'nexpr' ? expPlain(t.value, 'variable' in a ? a.variable : 'n') : polyPlain(t.value.c, 'variable' in a ? a.variable : 'n');
      const rt = check(a, { main: tin });
      if (same || rt.status !== 'wrong' || !rt.message.includes(t.message)) { fails++; console.log('TRAP FAIL', w, tin, rt); }
      inline(t.message, w + ' trap');
    }
  }
  if (a.kind === 'token') {
    // Respuesta corta de texto: cada forma aceptada es correcta, también con separadores, minúsculas o (en una
    // base) ceros a la izquierda; cada trampa es incorrecta y lleva su mensaje; un carácter ajeno es un error.
    for (const acc of a.accept) {
      const loose = a.form === 'order' ? acc.toLowerCase().split(/\s*/).join(', ') : '00' + acc.toLowerCase();
      for (const x of [acc, loose]) if (check(a, { main: normalizeInput(a, 'main', x) }).status !== 'correct') { fails++; console.log('TOKEN FAIL (aceptada)', w, x); }
    }
    for (const t of a.traps ?? []) {
      const rt = check(a, { main: t.value });
      if (a.accept.includes(t.value) || rt.status !== 'wrong' || !rt.message.includes(t.message)) { fails++; console.log('TRAP FAIL (token)', w, t.value, rt); }
      inline(t.message, w + ' trap');
    }
    if (check(a, { main: 'Z9' }).status !== 'error') { fails++; console.log('TOKEN FAIL (carácter ajeno)', w); }
  }
  if (a.kind === 'output') {
    // Salida de un programa: los espacios del final y \r\n no cuentan; los saltos de línea de más, sí (parcial).
    const loose = a.expected.split('\n').map(l => l + '  ').join('\r\n') + '\n\n';
    const rl = check(a, { main: normalizeInput(a, 'main', loose) });
    if (rl.status !== 'correct') { fails++; console.log('OUTPUT FAIL (espacios finales)', w, rl); }
    const glued = a.expected.replace(/\n/g, ' ');
    if (glued !== a.expected && check(a, { main: glued }).status !== 'partial') { fails++; console.log('OUTPUT FAIL (saltos de línea)', w); }
    if (a.expected.startsWith('\n') || !a.expected.trim()) { fails++; console.log('OUTPUT FAIL (salida vacía o que empieza con salto)', w); }
  }
  // Programación: listado en los tres lenguajes y celdas de tablas válidas.
  // Sin Java solo con archivos binarios (0.66.0) y en pv-cpp (0.72.0, lo propio de C++), y entonces con la razón.
  if (ex.code && (['c', 'cpp', ...(ex.code.noJava ? [] : ['java' as const])] as const).some(l => !ex.code![l]?.trim())) { fails++; console.log('CODE FAIL (falta un lenguaje)', w); }
  if (ex.code?.noJava && (ex.code.java !== undefined || !(ex.type.startsWith('fb-') || ex.type === 'pv-cpp'))) { fails++; console.log('CODE FAIL (sin Java fuera de archivos binarios)', w); }
  ex.steps.forEach((s, i) => s.table && [...s.table.head, ...s.table.rows.flat()].forEach(cell => inline(cell, `${w} step${i} tabla`)));
  if (ex.steps.some(s => s.table && s.table.rows.some(r => r.length !== s.table!.head.length))) { fails++; console.log('TABLE FAIL (columnas)', w); }
  if (a.kind === 'fx') {
    const plain = fxPlain(parseExpr(a.target));
    const rp = check(a, { main: normalizeInput(a, 'main', plain) });
    if (rp.status !== 'correct') { fails++; console.log('CHECK FAIL (texto plano)', w, plain, rp); }
    for (const t of a.traps ?? []) {
      const rt = check(a, { main: t.value });
      if (rt.status !== 'wrong' || !rt.message.includes(t.message)) { fails++; console.log('TRAP FAIL', w, t.value, rt); }
      tex(t.value, w + ' trap value');
      inline(t.message, w + ' trap');
    }
  }
  if (a.kind === 'proof') {
    // Una demostración tiene al menos tres partes; una respuesta con varios resultados, al menos dos.
    if (a.parts.length < (a.multi ? 2 : 3) || new Set(a.parts.map(p => p.key)).size !== a.parts.length) { fails++; console.log('PROOF FAIL (partes)', w); }
    for (const p of a.parts) {
      inline(p.prompt, `${w} ${p.key} prompt`);
      if (p.spec.kind === 'choice') {
        const correct = p.spec.correct;
        p.spec.options.forEach(o => inline(o.label, `${w} ${p.key} opción`));
        if (!p.spec.options.some(o => o.id === correct) || p.spec.options.length < 2) { fails++; console.log('PROOF FAIL (opciones)', w, p.key); }
        // Una opción incorrecta deja la demostración incompleta (parcial), con el mensaje de esa parte.
        const bad = p.spec.options.find(o => o.id !== correct)!;
        const rb = check(a, { ...inputs, [p.key]: bad.id });
        if (rb.status !== 'partial' || !rb.message.includes(p.title)) { fails++; console.log('PROOF FAIL (opción mala)', w, p.key, rb); }
        continue;
      }
      tex(p.answerTex, `${w} ${p.key} answerTex`);
      // Cada parte también en texto plano, como la enviaría un cliente sin interfaz.
      // Ecuaciones y paramétricas: la respuesta oficial en TeX es también una entrada válida.
      const plain = specPlain(p.spec) || (p.spec.kind === 'eq' || p.spec.kind === 'param' ? p.answerTex : '');
      const rp = check(a, { ...inputs, [p.key]: normalizeInput(a, p.key, plain) });
      if (rp.status !== 'correct') { fails++; console.log('CHECK FAIL (parte en texto plano)', w, p.key, plain, rp); }
      // Trampas de la parte: la demostración queda parcial y se explica el error de esa parte.
      const spec = p.spec as { traps?: { value: any; message: string }[]; variable?: string };
      for (const t of spec.traps ?? []) {
        const tin = p.spec.kind === 'number' ? q(t.value) : p.spec.kind === 'nexpr' ? expPlain(t.value, spec.variable!) : p.spec.kind === 'poly' ? polyPlain(t.value.c, spec.variable!) : p.spec.kind === 'reals' ? (t.value.length ? t.value.join(', ') : 'ninguno') : String(t.value);
        const rt = check(a, { ...inputs, [p.key]: tin });
        if (rt.status !== 'partial' || !rt.message.includes(t.message)) { fails++; console.log('TRAP FAIL (parte)', w, p.key, tin, rt); }
        inline(t.message, `${w} ${p.key} trap`);
      }
    }
    // Una parte vacía no se califica.
    const re = check(a, { ...inputs, [a.parts[0].key]: '' });
    if (re.status !== 'error') { fails++; console.log('PROOF FAIL (parte vacía)', w, re); }
  }
  const arrowsOk = (s?: { from: { items: string[] }; to: { items: string[] }; map: number[] }) => !s || (s.map.length === s.from.items.length && s.map.every(j => j >= 0 && j < s.to.items.length));
  if (!arrowsOk(ex.arrows) || ex.steps.some(s => !arrowsOk(s.arrows))) { fails++; console.log('ARROWS FAIL', w); }
  // Grafos: índices válidos, sin pares repetidos y resaltados contenidos en las flechas.
  const graphOk = (g?: { set: { items: string[] }; edges: [number, number][]; markEdges?: [number, number][]; markNodes?: number[] }) => {
    if (!g) return true;
    const n = g.set.items.length, keys = g.edges.map(e => e.join());
    return g.edges.every(([i, j]) => i >= 0 && i < n && j >= 0 && j < n) && new Set(keys).size === keys.length
      && (g.markEdges ?? []).every(e => keys.includes(e.join())) && (g.markNodes ?? []).every(i => i >= 0 && i < n);
  };
  if (!graphOk(ex.graph) || ex.steps.some(s => !graphOk(s.graph))) { fails++; console.log('GRAPH FAIL', w); }
  if (ex.figure && ex.figure.shade.length !== 2 ** ex.figure.vars.length) { fails++; console.log('FIGURE FAIL', w); }
  if (r.status !== 'correct') { fails++; console.log('CHECK FAIL', w, a.kind, JSON.stringify(inputs), r); }
}
// Catálogo ligero de la web (catalog.gen.ts) y carga por tema: deben coincidir con el registro.
const sig = (g: { id: string; topic: string; title: string; description: string }) => JSON.stringify([g.id, g.topic, g.title, g.description]);
if (CATALOG.map(sig).join('\n') !== GENERATORS.map(sig).join('\n')) { fails++; console.log('FALLO el catálogo de la web no coincide con el registro: ejecuta npm run docs:catalog'); }
if (new Set(GENERATORS.map(g => g.id)).size !== GENERATORS.length) { fails++; console.log('FALLO identificadores repetidos'); }
for (const t of TOPIC_ORDER) if (AREA_ORDER.filter(a => AREA_TOPICS[a].includes(t)).length !== 1 || !areaOf(t)) { fails++; console.log('FALLO tema sin área o en varias:', t); }
for (const g of GENERATORS) for (const d of [1, 2, 3, 4] as Difficulty[]) {
  const ser = (x: unknown) => JSON.stringify(x, (_, v) => (typeof v === 'bigint' ? `${v}n` : v));
  const a = ser(makeExercise(g.id, d, 11)), b = ser(await createExercise(g.id, d, 11));
  if (a !== b) { fails++; console.log('FALLO la carga por tema da otro ejercicio:', g.id, d); }
}
console.log(`generadores: ${total} ejercicios, ${fails} fallos`);
if (fails) process.exit(1);
