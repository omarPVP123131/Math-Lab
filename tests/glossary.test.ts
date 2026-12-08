// Glosario de notación: cobertura de la notación de los ejercicios, LaTeX válido, escritura en texto
// plano aceptada por el modo sin interfaz y coherencia del documento generado.
import katex from 'katex';
import { RatFn } from '../src/core/numbers/ratfn';
import { readFileSync } from 'node:fs';
import { GENERATORS, makeExercise } from '../src/domain/registry';
import type { AnswerSpec, Difficulty, Exercise } from '../src/domain/types';
import {
  ABBREVIATIONS, AMBIGUOUS, appearsIn, EDITOR_SHORTCUTS, entriesIn, exerciseSources, GLOSSARY,
  latexCommands, MATHLIVE_BUILTIN, notationIn, SECTION_ORDER,
} from '../src/domain/glossary';
import { normalizeInput, validateField } from '../src/checking';
import { EDITOR_SHORTCUTS_DATA } from '../src/domain/shortcuts.gen';
import { glossary } from '../src/headless/api';
import { mdGlossary } from '../src/headless/markdown';

let fails = 0;
const fail = (...m: unknown[]) => { fails++; console.log('FALLO', ...m); };

/** Comandos de composición o de aritmética elemental que no necesitan explicación. */
const LAYOUT = new Set([
  R`\left`, R`\right`, R`\quad`, R`\qquad`, R`\text`, R`\begin`, R`\end`, R`\hline`,
  R`\frac`, R`\dfrac`, R`\tfrac`, R`\sqrt`, R`\phantom`,
]);
function R(s: TemplateStringsArray) { return s.raw[0]; }

// ── 1. Cobertura: toda la notación de los ejercicios generados está en el glosario ──────────────
const N = Number(process.env.N ?? 60);
const seen = new Map<string, number>();
const uncovered = new Map<string, string>();
let exercises = 0;
for (const g of GENERATORS) {
  const pool = [...entriesIn(g.topic), ...entriesIn('general')];
  const known = new Set(pool.flatMap(e => e.commands ?? []));
  for (const d of [1, 2, 3, 4] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
    const ex = makeExercise(g.id, d, seed); exercises++;
    const src = exerciseSources(ex);
    for (const c of latexCommands(src.math)) {
      if (!LAYOUT.has(c) && !known.has(c) && !uncovered.has(`${g.topic} ${c}`)) uncovered.set(`${g.topic} ${c}`, `${g.id}/${d}/${seed}`);
    }
    for (const e of pool) if (appearsIn(e, src)) seen.set(e.id, (seen.get(e.id) ?? 0) + 1);
  }
}
for (const [k, where] of uncovered) fail('notación sin entrada en el glosario:', k, 'p. ej. en', where);
// Patrones que buscan comandos de LaTeX: en un literal de RegExp, «\sum» es «\s» + «um» (espacio en blanco) y no un
// comando; hace falta «\\sum». Error real en 0.11.1 al corregir las barras duplicadas del glosario.
for (const e of GLOSSARY) for (const re of [e.pattern, e.textPattern]) {
  if (re && /(?<!\\)\\(?:sum|frac|dfrac|cdot|binom|sqrt|left|right|pm|ldots|cdots)(?![a-z])/.test(re.source)) fail('patrón con un comando de LaTeX sin escapar:', e.id, re.source);
}
{
  const tel = GLOSSARY.find(e => e.id === 'seq-telescopic')?.textPattern;
  for (const t of [String.raw`\sum_{k=1}^{20} \frac{1}{k(k+1)}`, String.raw`\frac{1}{2\cdot 3} + \frac{1}{3\cdot 4}`]) if (!tel?.test(t)) fail('seq-telescopic no reconoce', t);
}
if (JSON.stringify(EDITOR_SHORTCUTS_DATA) !== JSON.stringify(EDITOR_SHORTCUTS)) fail('los atajos del editor (shortcuts.gen.ts) no coinciden con el glosario: ejecuta npm run docs:catalog');
for (const e of GLOSSARY) if (!e.inputOnly && !seen.has(e.id)) fail('entrada que no aparece en ningún ejercicio (¿falta inputOnly?):', e.id);
for (const e of GLOSSARY) if (!e.inputOnly && !e.commands?.length && !e.pattern && !e.textPattern) fail('entrada sin forma de detectarla:', e.id);
// Las entradas se escriben con String.raw: una barra doble delante de un comando (\\frac) es un salto de
// línea seguido de texto, que KaTeX compila sin error pero muestra mal.
for (const e of GLOSSARY) for (const [k, v] of Object.entries({ tex: e.tex, meaning: e.meaning, example: e.example, latex: e.input?.latex ?? '' }))
  if (/\\\\[a-zA-Z]/.test(v ?? '')) fail('barra invertida doble delante de un comando (¿String.raw con barras escapadas?):', e.id, k);

// Detección en ejercicios concretos (y ausencia de falsos positivos conocidos).
const ids = (ex: Exercise) => notationIn(ex).map(e => e.id);
const expectIds = (id: string, has: string[], not: string[] = []) => {
  const [t, d, s] = id.split('/');
  const got = ids(makeExercise(t, Number(d) as Difficulty, Number(s)));
  for (const x of has) if (!got.includes(x)) fail(`${id}: falta ${x}`, got);
  for (const x of not) if (got.includes(x)) fail(`${id}: no debería incluir ${x}`, got);
};
expectIds('s-ops/3/5', ['union', 'difference', 'symdiff', 'complement', 'universe'], ['abs', 'imaginary']);
expectIds('c-eq/2/77', ['complexes', 'imaginary', 'pm', 'discriminant'], ['union']);
expectIds('s-simp/2/3', ['membership', 'complement'], ['abs']);
expectIds('c-roots/3/11', ['root', 'thetak', 'argument', 'exponential']);
expectIds('f-img/4/2', ['preimage', 'interval', 'interval-union', 'fn-abs', 'fn-value'], ['pair', 'imaginary']);
expectIds('f-range/2/1', ['fn-arrow', 'fn-range'], ['reals', 'infty']);
expectIds('f-range/4/1', ['fn-domain', 'reals', 'interval-minus', 'iff', 'infty']);
// Cálculo: un límite por factorización y un dominio con logaritmo.
expectIds('lim-fact/2/1', ['lim-lim', 'lim-indet', 'lim-ruffini'], ['reals', 'lim-dom']);
expectIds('lim-def/4/1', ['lim-def', 'lim-lim'], ['lim-ruffini']);
expectIds('r-props/2/1', ['rel-pair', 'notin'], ['interval', 'eq-class']);
expectIds('r-props/3/4', ['rel-matrix', 'rel-pair']);
expectIds('r-classes/4/1', ['quotient', 'eq-class', 'rel-matrix'], ['interval']);
expectIds('r-close/4/1', ['rel-times', 'rel-union', 'rel-pair']);

// ── 2. Datos bien formados ──────────────────────────────────────────────────────────────────────
const idsSeen = new Set<string>();
for (const e of GLOSSARY) {
  if (idsSeen.has(e.id)) fail('id repetido:', e.id);
  idsSeen.add(e.id);
  if (!SECTION_ORDER.includes(e.section)) fail('sección desconocida:', e.id);
  if (!/^[A-ZÁÉÍÓÚ]/.test(e.name)) fail('el nombre debe empezar con mayúscula:', e.id);
  if (!/[.)]$/.test(e.meaning.trim())) fail('el significado debe terminar en punto:', e.id);
}
for (const s of SECTION_ORDER) if (!entriesIn(s).length) fail('sección vacía:', s);

function tex(s: string, where: string) {
  try { katex.renderToString(s, { throwOnError: true, strict: false }); } catch (e) { fail('KaTeX', where, s, (e as Error).message); }
}
const inline = (t: string, where: string) => t.split('$').forEach((p, i) => { if (i % 2) tex(p, where); });
for (const e of GLOSSARY) { tex(e.tex, e.id); inline(e.meaning, e.id); if (e.example) inline(e.example, e.id); }
for (const a of AMBIGUOUS) { tex(a.tex, 'ambiguo'); inline(a.tip, 'ambiguo'); for (const u of a.uses) { tex(u.tex, 'ambiguo'); inline(u.meaning, 'ambiguo'); } }
for (const a of ABBREVIATIONS) { inline(a.abbr, a.abbr); inline(a.usage, a.abbr); }
for (const a of AMBIGUOUS) for (const u of a.uses) {
  const e = GLOSSARY.find(x => x.section === u.section && (x.tex === u.tex || x.tex.includes(u.tex)));
  if (!e) fail('un símbolo con varios significados no tiene entrada en su tema:', u.tex);
}

// ── 3. Escritura de respuestas ──────────────────────────────────────────────────────────────────
// Atajos del editor: todos los de una palabra se registran (salvo los que MathLive ya conoce).
for (const e of GLOSSARY) for (const w of e.input?.editor ?? []) {
  if (/^[a-z]+$/.test(w) && !MATHLIVE_BUILTIN.has(w) && !EDITOR_SHORTCUTS[w]) fail('atajo de editor sin registrar:', w);
}

// Formas en texto plano: el modo sin interfaz las acepta en una respuesta del tipo correspondiente.
const sample = (pred: (a: AnswerSpec) => boolean): AnswerSpec => {
  for (const d of [1, 2, 3, 4] as Difficulty[]) for (const g of GENERATORS) for (let s = 1; s < 50; s++) { const a = makeExercise(g.id, d, s).answer; if (pred(a)) return a; }
  throw new Error('sin ejemplo');
};
const setExpr = sample(a => a.kind === 'setExpr' && a.vars.includes('A') && a.vars.includes('B'));
const setLit = sample(a => a.kind === 'setLiteral');
const complexBin = sample(a => a.kind === 'complex');
const complexList = sample(a => a.kind === 'complexList');
const polar = sample(a => a.kind === 'polar');
const termPoly = sample(a => a.kind === 'poly' && a.variable === 'n');
const termExp = sample(a => a.kind === 'nexpr');
const termFrac = sample(a => a.kind === 'nexpr' && a.target instanceof RatFn);
const sumPoly: AnswerSpec = { ...(termPoly as Extract<AnswerSpec, { kind: 'poly' }>), seq: 'S' };
/** Cómo probar cada forma en texto plano: respuesta, campo y plantilla (§ se sustituye por la forma). */
const realSet: AnswerSpec = { kind: 'interval', target: [] };
const fxSpec = sample(a => a.kind === 'fx');
const realsOne: AnswerSpec = { kind: 'reals', targets: ['2\\sqrt[3]{200}'], single: true };
const realsTwo: AnswerSpec = { kind: 'reals', targets: ['-\\sqrt{2}', '\\sqrt{2}'] };
const realsNone: AnswerSpec = { kind: 'reals', targets: [] };
// Ecuaciones en coordenadas polares, cilíndricas y esféricas (0.46.0): θ, ρ y φ en texto plano.
const onPts = [[1, 0.3, 0.5], [2, 1.1, 0.9], [1.5, 2.2, 1.7], [0.7, 4, 2.4]];
const polarEq: AnswerSpec = { kind: 'eq', vars: ['r', 't'], target: 'r = 2\\cos\\theta', onPts };
const cylEq: AnswerSpec = { kind: 'eq', vars: ['r', 't', 'z'], target: 'r = 2\\cos\\theta', onPts };
const sphEq: AnswerSpec = { kind: 'eq', vars: ['p', 't', 's'], target: '\\rho = 2', onPts };
const PLAIN_CASES: Record<string, [AnswerSpec, string, string]> = {
  braces: [setLit, 'main', '§'], empty: [setLit, 'main', '§'], pair: [setLit, 'main', '{§, (3, 4)}'],
  universe: [setExpr, 'main', 'A ∩ §'], union: [setExpr, 'main', 'A § B'], intersection: [setExpr, 'main', 'A § B'],
  difference: [setExpr, 'main', 'A § B'], symdiff: [setExpr, 'main', 'A § B'], complement: [setExpr, 'main', '(§) ∪ B'],
  cdot: [complexBin, 'main', '2§i'], imaginary: [complexBin, 'main', '1 + 2§'], pi: [polar, 't', '§/4'],
  degrees: [polar, 't', '§'], trig: [complexBin, 'main', '2(§ + i sin(pi/4))'], cis: [complexBin, 'main', '§'],
  exponential: [complexBin, 'main', '§'], pm: [complexList, 'main', '1 § 2i'], 'po-pm': [complexList, 'main', '1 § sqrt(2)'],
  reals: [realSet, 'main', '§'], interval: [realSet, 'main', '§'], infty: [realSet, 'main', '[2, §)'],
  'interval-union': [realSet, 'main', '[0, 1) § (2, 3]'], 'interval-minus': [realSet, 'main', '§'], 'fn-empty': [realSet, 'main', '§'],
  'lim-reals': [realSet, 'main', '§'], 'lim-interval': [realSet, 'main', '[2, §)'],
  'lim-union': [realSet, 'main', '[0, 1) § (2, 3]'], 'lim-minus': [realSet, 'main', '§'],
  'rel-pair': [setLit, 'main', '§'], quotient: [setLit, 'main', '§'],
  'seq-term': [termPoly, 'main', '§'], 'seq-ratio': [termExp, 'main', '§'], 'seq-sum': [sumPoly, 'main', '§'],
  'seq-harmonic': [termFrac, 'main', '§'],
  'app-cbrt': [realsOne, 'main', '§'], 'app-pm': [realsTwo, 'main', '§'], 'app-none': [realsNone, 'main', '§'],
  'der-e': [fxSpec, 'main', 'x*§'], 'der-ln': [fxSpec, 'main', '§/x'], 'der-root': [fxSpec, 'main', '2*§ + 1'],
  'gpo-coords': [polarEq, 'main', 'r = 2cos(§)'], 'gcc-cyl': [cylEq, 'main', 'r = 2cos(§)'], 'gcc-sph': [sphEq, 'main', '§ = 2'],
};
let plainChecked = 0;
for (const e of GLOSSARY) for (const p of e.input?.plain ?? []) {
  const c = PLAIN_CASES[e.id];
  if (!c) { fail('forma en texto plano sin caso de prueba en PLAIN_CASES:', e.id); continue; }
  const [spec, field, tpl] = c;
  const text = tpl.replace('§', p);
  const v = validateField(spec, field, normalizeInput(spec, field, text));
  if (v.ok !== true) fail(`texto plano no aceptado (${e.id}):`, JSON.stringify(text), '→', normalizeInput(spec, field, text), JSON.stringify(v));
  plainChecked++;
}

// ── 4. Vistas y documento generado ──────────────────────────────────────────────────────────────
const full = glossary();
if (full.sections.length !== SECTION_ORDER.length) fail('el glosario completo debe incluir todas las secciones');
const sets = glossary({ topic: 'sets' });
if (sets.sections.map(s => s.id).join() !== 'sets,general') fail('glosario de conjuntos: secciones', sets.sections.map(s => s.id));
const one = glossary({ exercise: makeExercise('s-ops', 3, 5) });
if (one.exercise !== 's-ops/3/5' || one.sections.flatMap(s => s.entries).some(e => e.name === 'Unidad imaginaria')) fail('glosario de un ejercicio', one);
try { glossary({ topic: 'algebra' as never }); fail('un tema desconocido debe rechazarse'); } catch { /* esperado */ }
const md = mdGlossary(full);
for (const line of md.split('\n').filter(l => l.startsWith('|'))) {
  const cells = line.replace(/\$[^$]*\$/g, m => m.includes('|') ? 'X' : m).split('|').length;
  if (cells !== 5) fail('fila de tabla Markdown mal formada:', line);
}
const doc = readFileSync('docs/glosario.md', 'utf8');
if (!doc.includes(md.split('\n').slice(1).join('\n'))) fail('docs/glosario.md desactualizado: ejecute npm run docs:catalog');

console.log(`glosario: ${GLOSSARY.length} entradas, ${exercises} ejercicios revisados, ${plainChecked} formas en texto plano, ${fails} fallos`);
if (fails) process.exit(1);
