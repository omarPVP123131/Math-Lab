// Pruebas del modo sin interfaz: normalización, API, sesión, JSON-RPC, MCP y CLI por stdio.
import { graphSolution, handlesText } from '../src/checking/graph';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { GENERATORS, makeExercise, sampleAnswerKinds } from '../src/domain/registry';
import { ANSWER_KINDS_DATA } from '../src/domain/answer-kinds.gen';
import type { Difficulty, Exercise } from '../src/domain/types';
import { answerFields } from '../src/domain/answer-fields';
import { applyReveal, applySubmit, emptyStats, freshAttempt } from '../src/domain/practice';
import { normalizeInputs, validateField } from '../src/checking';
import { angleTex } from '../src/core/complex/complex';
import { parseExpr } from '../src/core/parsing';
import { evaluate, sameValue } from '../src/core/complex/evaluate';
import { Session } from '../src/headless/session';
import { call, handle, OPERATIONS, RPC_ERRORS, RpcError } from '../src/headless/protocol';
import { createMcpServer } from '../src/headless/mcp';
import { VERSION } from '../src/headless/version';
import { mdExercise, mdSolution } from '../src/headless/markdown';
import { catalog, exerciseView, solutionView } from '../src/headless/api';

let failed = 0, passed = 0;
function ok(cond: unknown, name: string, detail?: unknown) {
  if (cond) passed++;
  else { failed++; console.log('FAIL', name, detail === undefined ? '' : JSON.stringify(detail)); }
}
function throwsCode(fn: () => unknown, code: number, name: string) {
  try { fn(); ok(false, name, 'no lanzó'); } catch (e) { ok(e instanceof RpcError && e.code === code, name, (e as Error).message); }
}

/** Respuesta oficial expresada como entradas de formulario. */
function officialInputs(ex: Exercise): Record<string, string> {
  const a = ex.answer;
  switch (a.kind) {
    case 'complex': return { main: ex.answerTex.replace(/^z = /, '') };
    case 'complexList': return { main: ex.answerTex.replace(/z_\d = /g, '').replace(/,\\quad/g, ',').replace(/^z = /, '') };
    case 'polar': return { r: a.r.tex(), t: angleTex(a.t) };
    case 'roots': return { r: a.r.tex(), t: a.ts.map(angleTex).join(', ') };
    case 'choice': return { choice: a.correct };
    case 'proof': return Object.fromEntries(a.parts.map(p => [p.key, p.spec.kind === 'choice' ? p.spec.correct : p.answerTex]));
    case 'output': return { main: a.expected };
    case 'token': return { main: a.accept[0] };
    // Escritura de programas: la solución oficial, en un lenguaje distinto según la semilla.
    case 'code': { const lang = a.cls ? (a.cls.base ? (['cpp', 'java', 'py'] as const)[ex.seed % 3] : (['cpp', 'java', 'py', 'rs'] as const)[ex.seed % 4]) : (['c', 'cpp', 'java'] as const)[ex.seed % 3]; return { main: ex.steps.find(st => st.code)!.code![lang]!, lang }; }
    // Respuesta graficada: los puntos de la solución oficial, como los escribiría el alumno.
    case 'graph': return { main: handlesText(graphSolution(a)!) };
    // Contrapunto: el enunciado de la solución dice «Una solución: …»; se envía esa solución, nota por nota.
    case 'notes': return { main: a.cp || a.fb ? a.target.join(' ') : ex.answerTex };
    default: return { main: ex.answerTex };
  }
}

// 1. Versión coherente con package.json
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
ok(pkg.version === VERSION, 'versión de src/headless/version.ts = package.json', { pkg: pkg.version, VERSION });

// 2. La normalización no altera respuestas LaTeX válidas y la API las califica como correctas
const N = Number(process.env.N ?? 40);
const session = new Session();
for (const g of GENERATORS) for (const d of [1, 2, 3, 4] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
  const ex = makeExercise(g.id, d, seed);
  const id = `${g.id}/${d}/${seed}`;
  const r = call(session, 'answer.submit', { id, answers: officialInputs(ex) }) as { status: string };
  ok(r.status === 'correct', `respuesta oficial normalizada ${id}`, { r, inputs: officialInputs(ex), norm: normalizeInputs(ex.answer, officialInputs(ex)) });
}

// 3. Los ejemplos en texto plano documentados son sintácticamente válidos
for (const g of GENERATORS) for (const d of [1, 2, 3, 4] as Difficulty[]) {
  const ex = makeExercise(g.id, d, 1);
  for (const f of answerFields(ex.answer)) for (const e of f.plainExamples) {
    const n = normalizeInputs(ex.answer, { [f.key]: e })[f.key];
    const v = validateField(ex.answer, f.key, n);
    if (ex.answer.kind === 'proof' && ex.answer.parts.find(p => p.key === f.key)?.spec.kind === 'choice') { ok(v.ok === null, `parte de opción sin validación ${g.id}.${f.key}`, v); continue; }
    // El código no se valida campo a campo (hay que analizarlo completo al verificar).
    if (ex.answer.kind === 'code') { ok(v.ok === null, `código sin validación previa ${g.id}.${f.key}`, v); continue; }
    ok(v.ok === true, `ejemplo válido ${g.id}.${f.key}: ${e}`, { n, v });
  }
}

// 4. Variantes en texto plano
const plain: [string, Record<string, string> | string][] = [
  ['c-eq/2/77', '-1 ± i'], ['c-eq/2/77', 'z = -1 +- i'], ['c-eq/2/77', '$-1\\pm i$'],
  ['c-polar/3/4', '-1+sqrt(3)i'], ['c-polar/3/4', '-1 + i*√3'],
  ['c-div/3/5', '-3/5 - 6/5 i'],
  ['s-ops/2/5', '{6}'], ['s-simp/2/3', "A'"], ['s-simp/2/3', 'Aᶜ'],
  ['s-ident/3/11', 'Falsa'], ['s-ident/3/11', 'false'],
  ['c-roots/3/11', { r: '2', t: '30°, 120°, 210°, 300°' }], ['c-roots/3/11', { r: '2', t: 'pi/6, 2pi/3, 7pi/6, -pi/3' }],
];
for (const [id, answers] of plain) {
  const r = call(new Session(), 'answer.submit', { id, answers }) as { status: string };
  ok(r.status === 'correct', `texto plano ${id} ${JSON.stringify(answers)}`, r);
}

// 4b. Formas polares equivalentes (valor exacto)
{
  const spec = { kind: 'complex', form: 'any' } as const;
  for (const v of ['2cis(pi/3)', '2e^(i pi/3)', '2e^(i*pi/3)', '2(cos(pi/3)+i sin(pi/3))', '2\\operatorname{cis}\\frac{\\pi}{3}', '2e^{i\\pi/3}']) {
    const n = normalizeInputs(spec as never, { main: v }).main;
    const val = evaluate(parseExpr(n));
    ok(val.ex !== null && sameValue(val, evaluate(parseExpr('1+\\sqrt{3}i')).ex!).equal, `forma polar ${v}`, n);
  }
}

// 5. Reglas de práctica
{
  const ex = makeExercise('c-ops', 2, 1);
  let st = { stats: emptyStats(), attempt: freshAttempt() };
  st = applySubmit(st, ex, 'error');
  ok(st.stats.attempted === 0, 'un error de sintaxis no cuenta como intento');
  st = applySubmit(st, ex, 'wrong');
  ok(st.stats.attempted === 1 && st.stats.streak === 0 && st.attempt.tries === 1, 'respuesta incorrecta cuenta un intento');
  st = applySubmit(st, ex, 'correct');
  ok(st.stats.solved === 1 && st.stats.streak === 1 && st.stats.attempted === 1, 'resolver tras fallar cuenta un único intento');
  const ex2 = makeExercise('c-ops', 2, 2);
  let s2 = applyReveal({ stats: st.stats, attempt: freshAttempt() }, ex2);
  s2 = applySubmit(s2, ex2, 'correct');
  ok(s2.stats.solved === 1 && s2.stats.streak === 0 && s2.stats.attempted === 2, 'resolver tras ver la solución no suma');
  ok(s2.stats.history[0].id === 'c-ops/2/2' && s2.stats.history[0].result === 'revealed', 'historial registra la consulta de la solución');
}

// 5b. Demostraciones por partes: cada parte se califica por separado
{
  const id = 'in-sum/2/1', ex = makeExercise('in-sum', 2, 1);
  const good = officialInputs(ex);
  const view = call(new Session(), 'exercise.new', { type: 'in-sum', difficulty: 2, seed: 1 }) as { answer: { fields: { key: string }[]; instructions: string } };
  ok(view.answer.fields.map(f => f.key).join() === 'base,hyp,step,concl', 'una entrada por parte', view.answer.fields);
  ok(/base/.test(view.answer.instructions) && /concl/.test(view.answer.instructions), 'instrucciones con las claves de las partes', view.answer.instructions);
  const half = call(new Session(), 'answer.submit', { id, answers: { ...good, step: '0' } }) as { status: string; feedback?: string; message?: string };
  ok(half.status === 'partial', 'demostración con una parte mal: parcial', half);
  const empty = call(new Session(), 'answer.submit', { id, answers: { ...good, base: '' } }) as { status: string };
  ok(empty.status === 'error', 'parte vacía: no se califica', empty);
  throwsCode(() => call(new Session(), 'answer.submit', { id, answers: { main: '1' } }), -32602, 'clave «main» en una demostración');
  throwsCode(() => call(new Session(), 'answer.validate', { id, field: 'hyp', value: 'a' }), -32602, 'validar una parte de opción múltiple');
  const v = call(new Session(), 'answer.validate', { id, field: 'step', value: '2^{k+2' }) as { valid: boolean };
  ok(v.valid === false, 'validación de sintaxis de una parte', v);
}

// 5c. Respuestas con varios resultados (polinomios): por partes, sin hablar de demostración
{
  const id = 'po-div/2/1', ex = makeExercise('po-div', 2, 1);
  const good = officialInputs(ex);
  const view = call(new Session(), 'exercise.new', { type: 'po-div', difficulty: 2, seed: 1 }) as { answer: { fields: { key: string }[]; instructions: string } };
  ok(view.answer.fields.map(f => f.key).join() === 'q,r' && /^Respuesta por partes/.test(view.answer.instructions), 'cociente y residuo como partes', view.answer);
  const all = call(new Session(), 'answer.submit', { id, answers: good }) as { status: string; feedback?: string; message?: string };
  ok(all.status === 'correct' && !JSON.stringify(all).includes('demostración'), 'todas las partes bien: correcta, sin «demostración»', all);
  const half = call(new Session(), 'answer.submit', { id, answers: { ...good, r: '12345' } }) as { status: string };
  ok(half.status === 'partial', 'una parte mal: parcial', half);
  // Raíces escritas con ± y una raíz repetida: se avisa de la repetición.
  const rex = makeExercise('po-roots', 3, 2), rid = 'po-roots/3/2';
  const roots = (rex.answer as { targets: { tex(): string }[] }).targets.map(z => z.tex());
  const rep = call(new Session(), 'answer.submit', { id: rid, answers: [...roots, roots[0]].join(', ') }) as { status: string; feedback?: string; message?: string };
  ok(rep.status === 'partial' && /Repetiste/.test(JSON.stringify(rep)), 'raíz repetida: parcial con aviso', rep);
}

// 6. Sesión: ejercicio actual, pistas y persistencia
{
  let saved: unknown = null;
  const s = new Session({ onChange: snap => { saved = snap; }, random: () => 0.5 });
  throwsCode(() => call(s, 'exercise.get', {}), RPC_ERRORS.noExercise, 'sin ejercicio activo');
  const v = call(s, 'exercise.new', { type: 'c-eq', difficulty: 2, seed: 77 }) as { id: string; hints: { total: number } };
  ok(v.id === 'c-eq/2/77', 'exercise.new con semilla es determinista');
  const h1 = call(s, 'exercise.hint', {}) as { index: number };
  const h2 = call(s, 'exercise.hint', {}) as { index: number; remaining: number };
  const h3 = call(s, 'exercise.hint', {}) as { index: number };
  ok(h1.index === 1 && h2.index === 2 && h3.index === v.hints.total && h2.remaining === v.hints.total - 2, 'pistas graduales');
  call(s, 'answer.submit', { answers: '-1 ± i' });
  const restored = new Session({ snapshot: saved as never });
  const rv = call(restored, 'exercise.get', {}) as { id: string; progress: { solved: boolean }; hints: { shown: number } };
  ok(rv.id === 'c-eq/2/77' && rv.progress.solved && rv.hints.shown === 2, 'la sesión se restaura desde la instantánea', rv);
  const st = call(restored, 'stats.get', {}) as { solved: number };
  ok(st.solved === 1, 'las estadísticas se restauran');
  const rnd = call(s, 'exercise.new', { topic: 'sets' }) as { topic: string };
  ok(rnd.topic === 'sets', 'elección aleatoria dentro del tema');
}

// 7. Validación de parámetros y errores JSON-RPC
{
  const s = new Session();
  throwsCode(() => call(s, 'exercise.new', { difficulty: 5 }), RPC_ERRORS.invalidParams, 'dificultad fuera de rango');
  throwsCode(() => call(s, 'exercise.new', { foo: 1 }), RPC_ERRORS.invalidParams, 'parámetro desconocido');
  throwsCode(() => call(s, 'exercise.new', { type: 'nope' }), RPC_ERRORS.notFound, 'tipo desconocido');
  throwsCode(() => call(s, 'exercise.get', { id: 'c-eq/9/1' }), RPC_ERRORS.invalidParams, 'id con dificultad no válida');
  throwsCode(() => call(s, 'answer.submit', { id: 'c-roots/3/11', answers: '2' }), RPC_ERRORS.invalidParams, 'cadena en ejercicio de varios campos');
  throwsCode(() => call(s, 'answer.submit', { id: 'c-eq/2/77', answers: { x: '1' } }), RPC_ERRORS.invalidParams, 'campo desconocido');
  throwsCode(() => call(s, 'nope.method', {}), RPC_ERRORS.methodNotFound, 'método desconocido');
  const empty = call(s, 'answer.submit', { id: 'c-roots/3/11', answers: { r: '2' } }) as { status: string };
  ok(empty.status === 'error', 'campo faltante devuelve error sin contar intento', empty);
  ok(handle(s, { jsonrpc: '2.0', method: 'catalog' }) === null, 'las notificaciones no tienen respuesta');
  const batch = handle(s, [{ jsonrpc: '2.0', id: 1, method: 'catalog' }, { jsonrpc: '2.0', id: 2, method: 'x' }]) as unknown[];
  ok(Array.isArray(batch) && batch.length === 2, 'lotes JSON-RPC');
  const d = call(s, 'rpc.describe') as { methods: { method: string }[] };
  ok(d.methods.length === OPERATIONS.length + 1, 'rpc.describe lista todos los métodos');
}

// 8. MCP
{
  const mcp = createMcpServer(new Session(), { name: 'math-lab', title: 'Math Lab', version: VERSION });
  const init = mcp.handle({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } }) as { result: { protocolVersion: string; instructions: string } };
  ok(init.result.protocolVersion === '2025-06-18' && init.result.instructions.length > 100, 'initialize negocia la versión');
  const fallback = mcp.handle({ jsonrpc: '2.0', id: 2, method: 'initialize', params: { protocolVersion: '1999-01-01' } }) as { result: { protocolVersion: string } };
  ok(fallback.result.protocolVersion === '2025-11-25', 'versión desconocida → la más reciente soportada');
  const list = mcp.handle({ jsonrpc: '2.0', id: 3, method: 'tools/list' }) as { result: { tools: { name: string; inputSchema: object }[] } };
  const names = list.result.tools.map(t => t.name);
  ok(new Set(names).size === OPERATIONS.length, 'herramientas únicas');
  ok(!JSON.stringify(list.result.tools).includes('oneOf'), 'esquemas MCP sin oneOf');
  ok(list.result.tools.every(t => (t.inputSchema as { type: string }).type === 'object'), 'inputSchema de tipo object');
  const r = mcp.handle({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'new_exercise', arguments: { type: 'c-div', difficulty: 3, seed: 5 } } }) as { result: { content: { text: string }[]; structuredContent: { id: string }; isError: boolean } };
  ok(!r.result.isError && r.result.structuredContent.id === 'c-div/3/5' && r.result.content[0].text.includes('Enunciado'), 'tools/call devuelve texto y datos estructurados');
  const bad = mcp.handle({ jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'get_hint', arguments: { id: 'bad' } } }) as { result: { isError: boolean } };
  ok(bad.result.isError === true, 'errores de herramienta como isError');
  ok(mcp.handle({ jsonrpc: '2.0', method: 'notifications/initialized' }) === null, 'notificación initialized');
  const res = mcp.handle({ jsonrpc: '2.0', id: 6, method: 'resources/read', params: { uri: 'math-lab://catalog' } }) as { result: { contents: { text: string }[] } };
  ok(JSON.parse(res.result.contents[0].text).topics.length === 82, 'recurso de catálogo');
  const gl = mcp.handle({ jsonrpc: '2.0', id: 7, method: 'resources/read', params: { uri: 'math-lab://glossary' } }) as { result: { contents: { text: string; mimeType: string }[] } };
  ok(gl.result.contents[0].mimeType === 'text/markdown' && gl.result.contents[0].text.includes('## Símbolos con varios significados'), 'recurso de glosario');
  const gt = mcp.handle({ jsonrpc: '2.0', id: 8, method: 'tools/call', params: { name: 'get_notation_glossary', arguments: { id: 's-ops/3/5' } } }) as { result: { structuredContent: { exercise: string; sections: { entries: { name: string }[] }[] }; isError: boolean } };
  ok(!gt.result.isError && gt.result.structuredContent.exercise === 's-ops/3/5' && gt.result.structuredContent.sections[0].entries.some(e => e.name === 'Unión'), 'herramienta de glosario por ejercicio');
}

// 8b. Glosario por JSON-RPC y notación en la vista del ejercicio
{
  const s = new Session();
  const all = call(s, 'glossary') as { sections: { id: string }[]; abbreviations: unknown[] };
  ok(all.sections.map(x => x.id).join() === 'general,sets,relations,functions,sequences,binomial,induction,complex,polynomials,limits,derivatives,applications,integrals,techniques,line,circle,parabola,conics,vectors,parametric,line3d,plane,quadrics,polar,coords3d,algorithms,numbers,variables,operators,flowcharts,decisions,repetition,subprocesses,translate,firstprogs,expressions,conditionals,loops,routines,arrays,matrices,pointers,structs,sorting,writing,dynmem,linked,stacks,stackapps,reclists,divide,trees,bst,files,binfiles,classes,encapsulation,inheritance,polymorphism,abstract,exceptions,generics,lists,maps,patterns,observer,complexity,hashing,heaps,graphs,advsort,reading,rhythm,intervals,scales,keys,chords,harmony,chromatic,counterpoint,figured,form,ear' && all.abbreviations.length > 5, 'glossary completo');
  const cx = call(s, 'glossary', { topic: 'complex' }) as { sections: { id: string }[] };
  ok(cx.sections.map(x => x.id).join() === 'complex,general', 'glossary por tema');
  throwsCode(() => call(s, 'glossary', { topic: 'algebra' }), RPC_ERRORS.invalidParams, 'glossary: tema desconocido');
  throwsCode(() => call(s, 'glossary', { id: 'x/y/z' }), RPC_ERRORS.invalidParams, 'glossary: id no válido');
  const v = call(s, 'exercise.new', { type: 'c-eq', difficulty: 2, seed: 77 }) as { notation: { name: string }[] };
  ok(v.notation.some(n => n.name === 'Discriminante') && v.notation.some(n => n.name === 'Más-menos'), 'la vista del ejercicio incluye su notación');
}

// 8c. Diagramas de Venn: figura del enunciado y respuesta por regiones
{
  const s = new Session();
  const read = call(s, 'exercise.new', { type: 's-vread', difficulty: 3, seed: 5 }) as { figure?: { sets: string[]; shaded: string[] }; answer: { kind: string; fields: { label: string }[] } };
  ok(read.figure?.sets.join() === 'A,B,C' && read.figure.shaded.length > 0, 'leer: la vista incluye la figura con sus regiones sombreadas', read.figure);
  ok(read.answer.fields[0].label === 'Expresión de la región', 'leer: campo de expresión de la región');
  const count = call(s, 'exercise.new', { type: 's-vcount', difficulty: 4, seed: 5 }) as { figure?: { regions?: { content: string[] }[] } };
  ok(count.figure?.regions?.some(r => r.content.join() === 'x') && count.figure.regions.some(r => r.content.join() === 'y'), 'contar: las incógnitas aparecen en la figura');
  const shade = call(s, 'exercise.new', { type: 's-vshade', difficulty: 3, seed: 5 }) as { figure?: unknown; display: string; answer: { kind: string } };
  ok(shade.figure === undefined && shade.answer.kind === 'regions', 'sombrear: sin figura en el enunciado y respuesta de tipo regiones');
  const ex = makeExercise('s-vshade', 3, 5);
  if (ex.answer.kind !== 'regions') throw new Error('se esperaba regiones');
  const { vars, shade: want } = ex.answer;
  const codes = want.map((b, i) => (b ? (2 ** vars.length - 1 - i).toString(2).padStart(vars.length, '0') : null)).filter(Boolean).join(', ');
  const good = call(s, 'answer.submit', { answers: codes }) as { correct: boolean };
  ok(good.correct, 'sombrear: códigos de región', codes);
  // Con varias regiones, copiar la expresión del enunciado no vale (con una sola, la expresión ya nombra la región).
  let seed = 1;
  while (seed < 50) { const e = makeExercise('s-vshade', 3, seed); if (e.answer.kind === 'regions' && e.answer.shade.filter(Boolean).length >= 2) break; seed++; }
  const multi = makeExercise('s-vshade', 3, seed);
  const echo = call(new Session(), 'answer.submit', { id: `s-vshade/3/${seed}`, answers: multi.display }) as { status: string; message: string };
  ok(echo.status === 'error' && /una sola región/.test(echo.message), 'sombrear: copiar la expresión del enunciado no vale', echo);
  const md = mdExercise(exerciseView(makeExercise('s-vcount', 4, 5)), {});
  ok(/Diagrama de Venn \(A, B, C\):/.test(md) && /: x$/m.test(md) && !/Regiones sombreadas: ninguna/.test(md), 'Markdown: figura del enunciado', md);
}

// 9. CLI por stdio (proceso real)
{
  const tsx = ['tsx', 'src/headless/cli.ts'];
  const run = (args: string[], input?: string) => spawnSync('npx', [...tsx, ...args], { input, encoding: 'utf8', env: { ...process.env, MATH_LAB_STATE: '' } });
  const v = run(['--version']);
  ok(v.stdout.trim() === VERSION, 'cli --version', v.stderr);
  const one = run(['call', 'answer.submit', JSON.stringify({ id: 'c-eq/2/77', answers: '-1 ± i' }), '--no-state']);
  ok(one.status === 0 && JSON.parse(one.stdout).correct === true, 'cli call', one.stderr);
  const lines = [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } } },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'new_exercise', arguments: { type: 's-ops', difficulty: 2, seed: 5 } } },
    { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'submit_answer', arguments: { answers: { main: '{6}' } } } },
  ].map(x => JSON.stringify(x)).join('\n') + '\n';
  const mcp = run(['mcp'], lines);
  const out = mcp.stdout.trim().split('\n').map(l => JSON.parse(l));
  ok(out.length === 3 && out[2].result.structuredContent.correct === true, 'cli mcp por stdio', mcp.stdout + mcp.stderr);
  const play = run(['play', '--no-state', '-t', 'c-eq', '-s', '77', '-d', '2'], ':pista\n-1 ± i\n:x\n:salir\n');
  ok(play.status === 0 && play.stdout.includes('c-eq/2/77') && play.stdout.includes('Pista 1 de 2') && play.stdout.includes('**Correcto.**') && play.stdout.includes('Comando desconocido'), 'cli play con entrada canalizada', play.stdout.slice(-600) + play.stderr);
  const g = run(['glossary', 's-ops/3/5', '--no-state']);
  ok(g.status === 0 && g.stdout.includes('**Unión.**') && !g.stdout.includes('Unidad imaginaria'), 'cli glossary por ejercicio', g.stderr);
  const gt = run(['glossary', 'sets', '--no-state', '--json']);
  ok(gt.status === 0 && JSON.parse(gt.stdout).sections[0].id === 'sets', 'cli glossary por tema en JSON', gt.stderr);
  const bad = run(['show', 'x/y']);
  ok(bad.status === 2, 'cli: argumento no válido → código 2');
  // Entrada canalizada y stdin cerrado de inmediato: una respuesta de más de 64 KB llega completa y la siguiente no se pierde.
  const big = run(['rpc', '--no-state'], '{"jsonrpc":"2.0","id":1,"method":"glossary","params":{}}\n{"jsonrpc":"2.0","id":2,"method":"syntax.guide","params":{}}\n');
  const bigLines = big.stdout.split('\n').filter(Boolean);
  let parsed: { id: number }[] = [];
  try { parsed = bigLines.map(l => JSON.parse(l)); } catch { /* JSON truncado */ }
  ok(big.stdout.length > 70000 && parsed.length === 2 && parsed[0].id === 1 && parsed[1].id === 2, 'cli rpc: respuesta grande completa al cerrar stdin', `${big.stdout.length} bytes, ${bigLines.length} líneas`);
}

// ── Tabla precalculada de tipos de respuesta y catálogo rápido ───────────────
{
  const stale = GENERATORS.filter(g => (ANSWER_KINDS_DATA[g.id] ?? []).join() !== sampleAnswerKinds(g.id).join()).map(g => g.id);
  ok(stale.length === 0, 'answer-kinds.gen.ts al día (npm run docs:catalog)', stale.join(', '));
  const extra = Object.keys(ANSWER_KINDS_DATA).filter(id => !GENERATORS.some(g => g.id === id));
  ok(extra.length === 0, 'answer-kinds.gen.ts sin tipos de más', extra.join(', '));
  const t0 = Date.now(); catalog(); const ms = Date.now() - t0;
  ok(ms < 1500, `catálogo en frío sin muestrear ejercicios (${ms} ms)`);
}

// ── Escritura de programas: la solución trae el código ───────────────────────
{
  const pw = GENERATORS.filter(g => g.id.startsWith('pw-'));
  ok(pw.length === 7, 'siete tipos de Escritura de programas');
  for (const g of pw) for (const d of [1, 4] as Difficulty[]) {
    const ex = makeExercise(g.id, d, 3);
    const sv = solutionView(ex);
    const st = sv.steps.find(s => s.code);
    ok(!!st && /\w+\s*\(/.test(st.code!.c) && !!st.code!.java && !!st.code!.cpp, `${g.id}/${d}: la solución trae el código`);
    const md = mdSolution(sv);
    ok(md.includes('```c\n') && md.includes('```java\n') && md.includes('```cpp\n'), `${g.id}/${d}: el código de la solución aparece en Markdown`);
  }
}

// ── MCP: herramienta desconocida como resultado con isError ──────────────────
{
  const mcp = createMcpServer(new Session(), { name: 'math-lab', title: 'Math Lab', version: VERSION });
  const r = mcp.handle({ jsonrpc: '2.0', id: 9, method: 'tools/call', params: { name: 'no_existe', arguments: {} } }) as { result?: { isError: boolean; content: { text: string }[] } };
  ok(r.result?.isError === true && r.result.content[0].text.includes('new_exercise'), 'mcp: herramienta desconocida → isError con la lista de herramientas');
  const init = mcp.handle({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } }) as { result: { instructions: string } };
  ok(/cálculo/.test(init.result.instructions) && /teoría musical/.test(init.result.instructions) && /4 Difícil/.test(init.result.instructions), 'mcp: las instrucciones describen todas las materias y los 4 niveles');
}

console.log(`headless: ${failed ? `${failed} fallos, ` : ''}${passed} comprobaciones correctas`);
if (failed) process.exit(1);
