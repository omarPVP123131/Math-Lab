// API sin interfaz: vistas serializables (JSON) de catálogo, ejercicios, pistas, soluciones y calificaciones.
// Funciones puras sobre las capas core, domain y checking. No usa el DOM ni APIs de Node.
import { flowText } from '../domain/programming/flow';
import { heapText } from '../domain/programming/heap-view';
import { filesText } from '../domain/programming/files-view';
import { answerKindsOf, byId, byTopic, GENERATORS, makeExercise } from '../domain/registry';
import { DIFFICULTIES, DIFFICULTY_LABEL, TOPIC_LABEL, TOPIC_ORDER, type AnswerSpec, type ChoiceOption, type Difficulty, type Exercise, type Topic, type VennSpec, type ArrowSpec, type GraphSpec, type CodeListing, type TableSpec, type ExecSpec } from '../domain/types';
import { answerFields, answerKeys, graphRoles, proofPart } from '../domain/answer-fields';
import { exerciseId, parseExerciseId, type Attempt } from '../domain/practice';
import { check, normalizeInputs, validateField, type CheckResult } from '../checking';
import '../checking/code'; // registra el verificador de código (Escritura de programas)
import { rows } from '../core/sets/sets';
import { localizeRich, notesToTex } from '../core/music/theory';
import { describeAudio, describeStaff } from '../domain/music/describe';

/** Claves cuyo valor es LaTeX puro (sin $): las notas se escriben con \\text y \\sharp. */
const TEX_KEYS = new Set(['answer', 'answerTex', 'math', 'display', 'notation', 'latex', 'tex']);
/**
 * Teoría musical: las notas de los textos (marcas ⟪C#4⟫) con sus dos nombres, «Do♯4 (C♯4)», porque
 * quien usa el modo sin interfaz puede preferir cualquiera de los dos sistemas.
 */
export function withNoteNames<T>(x: T, key = ''): T {
  if (typeof x === 'string') return (x.includes('⟪') ? (TEX_KEYS.has(key) ? notesToTex(x, 'both') : localizeRich(x, 'both')) : x) as T;
  if (Array.isArray(x)) return x.map(v => withNoteNames(v, key)) as T;
  if (x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(x)) out[k] = withNoteNames(v, k);
    return out as T;
  }
  return x;
}
import {
  abbreviationsIn, AMBIGUOUS, ambiguousIn, entriesIn, notationIn, SECTION_LABEL, SECTION_ORDER,
  type GlossaryEntry, type GlossarySection,
} from '../domain/glossary';

export const API_VERSION = '1.0';
export const TOPICS: readonly Topic[] = TOPIC_ORDER;
export { DIFFICULTIES };

/** Error de uso de la API, con un código estable para los clientes. */
export class ApiError extends Error {
  constructor(public code: 'invalid_params' | 'not_found' | 'no_exercise', message: string) { super(message); }
}

// ── Catálogo ──────────────────────────────────────────────────────────────────

export interface TypeInfo { id: string; topic: Topic; title: string; description: string; answerKind: AnswerSpec['kind']; answerKinds: AnswerSpec['kind'][] }
/** `answerKind` es el del nivel básico (compatibilidad); `answerKinds`, los de todos los niveles. */
const kindsOf = (id: string) => { const answerKinds = answerKindsOf(id); return { answerKind: answerKinds[0], answerKinds }; };
export interface Catalog {
  apiVersion: string;
  topics: { id: Topic; label: string; types: TypeInfo[] }[];
  difficulties: { value: Difficulty; label: string }[];
  idFormat: string;
}

/** Tipo de respuesta de un generador (se obtiene generando un ejemplo determinista). */

export function catalog(): Catalog {
  return {
    apiVersion: API_VERSION,
    topics: TOPICS.map(t => ({
      id: t, label: TOPIC_LABEL[t],
      types: byTopic(t).map(g => ({ id: g.id, topic: g.topic, title: g.title, description: g.description, ...kindsOf(g.id) })),
    })),
    difficulties: DIFFICULTIES.map(d => ({ value: d, label: DIFFICULTY_LABEL[d] })),
    idFormat: 'tipo/dificultad/semilla, por ejemplo c-eq/2/1234',
  };
}

// ── Creación y resolución de ejercicios ──────────────────────────────────────

export interface NewExerciseParams { type?: string; topic?: Topic; difficulty?: Difficulty; seed?: number }

export const randomSeed = (): number => Math.floor(Math.random() * 1e9);

/** Crea un ejercicio. Sin `type`, elige uno al azar (dentro de `topic` si se indica). */
export function createExercise(p: NewExerciseParams = {}, random: () => number = Math.random): Exercise {
  if (p.topic !== undefined && !TOPICS.includes(p.topic)) throw new ApiError('invalid_params', `Tema desconocido "${p.topic}". Valores: ${TOPICS.join(', ')}.`);
  if (p.type !== undefined && !byId(p.type)) throw new ApiError('not_found', `Tipo de ejercicio desconocido "${p.type}". Consulte el catálogo.`);
  if (p.difficulty !== undefined && !DIFFICULTIES.includes(p.difficulty)) throw new ApiError('invalid_params', 'La dificultad debe ser 1, 2, 3 o 4.');
  if (p.seed !== undefined && (!Number.isSafeInteger(p.seed) || p.seed < 0)) throw new ApiError('invalid_params', 'La semilla debe ser un entero no negativo.');
  const pool = p.topic ? byTopic(p.topic) : GENERATORS;
  const type = p.type ?? pool[Math.floor(random() * pool.length)].id;
  return makeExercise(type, p.difficulty ?? 1, p.seed ?? Math.floor(random() * 1e9));
}

/** Reconstruye un ejercicio a partir de su identificador `tipo/dificultad/semilla`. */
export function exerciseFromId(id: string): Exercise {
  const ref = parseExerciseId(id);
  if (!ref) throw new ApiError('invalid_params', `Identificador no válido "${id}". Formato: tipo/dificultad/semilla (p. ej. c-eq/2/1234).`);
  if (!byId(ref.type)) throw new ApiError('not_found', `Tipo de ejercicio desconocido "${ref.type}".`);
  return makeExercise(ref.type, ref.difficulty, ref.seed);
}

export const idOf = (ex: Exercise): string => exerciseId({ type: ex.type, difficulty: ex.difficulty, seed: ex.seed });

// ── Vistas ────────────────────────────────────────────────────────────────────

export interface FieldView { key: string; label: string; format: string; examples: string[] }
export interface ExerciseView {
  id: string;
  type: string;
  topic: Topic;
  topicLabel: string;
  title: string;
  difficulty: Difficulty;
  difficultyLabel: string;
  seed: number;
  /** enunciado: texto con LaTeX en línea entre $...$ y negritas Markdown */
  prompt: string;
  /** datos del enunciado, uno por elemento (texto con LaTeX en línea); vacío si no hay */
  given: string[];
  /** expresión principal en LaTeX (puede faltar) */
  display: string | null;
  /** diagrama de Venn que forma parte del enunciado (s-vread, s-vcount) */
  figure?: VennView;
  /** diagrama sagital que forma parte del enunciado (funciones entre conjuntos finitos) */
  arrows?: ArrowsView;
  /** grafo dirigido de una relación que forma parte del enunciado (relaciones en conjuntos finitos) */
  graph?: GraphView;
  /** pentagrama del enunciado (Teoría musical), descrito en palabras: claves, armadura, compás y posición de cada nota */
  staff?: string;
  /** diagrama de flujo del enunciado (Introducción a la programación), un símbolo por renglón con sangría por rama: forma, [letra] y texto */
  flow?: string[];
  /** memoria con nodos del enunciado (Programación 2), en texto: una fila de nodos por renglón y los apuntadores */
  heap?: string[];
  /** archivos de texto al empezar (Programación 2, 0.65.0) */
  files?: string[];
  /** fragmento para escuchar (Teoría musical): el modo sin interfaz no reproduce sonido, así que se dan sus notas */
  audio?: string;
  /** programa del enunciado (Programación 1): el mismo en C, C++ y Java, y en Python y Rust si tienen versión (py y rs; si no, noPy y noRs dicen por qué) */
  code?: CodeListing;
  answer: {
    kind: AnswerSpec['kind'];
    fields: FieldView[];
    /** sólo en preguntas de opción múltiple */
    /** opciones; `langLabel` es su texto en otro lenguaje (Python o Rust; desde 0.59.0 también C++ o Java) cuando el listado está en ese lenguaje */
    options?: ChoiceOption[];
    /** código inicial del editor en cada lenguaje (respuestas de tipo code) */
    starter?: CodeListing;
    /** cómo construir el objeto `answers` */
    instructions: string;
  };
  hints: { total: number; shown: number };
  progress: { tries: number; solved: boolean; revealed: boolean };
  /** notación que aparece en el ejercicio (detalles con el método glossary) */
  notation: { notation: string; name: string }[];
  /** enlace a la versión web, si se configuró una URL base */
  webUrl?: string;
}

export function answerInstructions(a: AnswerSpec): string {
  if (a.kind === 'choice') return `Envíe answers = { "choice": "<id>" } con uno de: ${a.options.map(o => `"${o.id}" (${o.label})`).join(', ')}. También se acepta la etiqueta.`;
  if (a.kind === 'token') return a.form === 'order' ? `Envíe answers = { "main": "..." } con las letras ${[...(a.letters ?? '')].join(', ')} en el orden correcto, separadas por espacios (cualquier orden válido cuenta).` : `Envíe answers = { "main": "..." } con el número en base ${a.base ?? 2} (solo dígitos; no importan mayúsculas, ceros a la izquierda ni el prefijo).`;
  if (a.kind === 'output') return 'Envíe answers = { "main": "..." } con la salida exacta del programa: un salto de línea (o \\n) entre líneas. No cuentan los espacios al final de cada línea ni los saltos de línea del final; los espacios entre valores sí.';
  if (a.kind === 'code' && a.cls) return `Envíe answers = { "main": "<código>", "lang": "cpp" | "java" | "py" | "rs" } con la clase ${a.cls.name} completa (sus atributos y las firmas del constructor y de los métodos están en starter, el código inicial de cada lenguaje; C no tiene clases). Se lee el código, se revisan el constructor, los métodos y que los atributos sean privados, y se ejecuta con ${a.tests.length} pruebas que crean objetos y llaman a sus métodos; los errores de escritura indican línea y columna.`;
  if (a.kind === 'code') return `Envíe answers = { "main": "<código>", "lang": "c" | "cpp" | "java" | "py" | "rs" } con la función ${a.fn} completa (su firma está en starter, el código inicial de cada lenguaje). Se lee el código, se revisa la firma${a.recursion ? ', que sea recursiva sin ciclos' : ''} y se ejecuta con ${a.tests.length} casos de prueba; los errores de escritura indican línea y columna.`;
  if (a.kind === 'notes') return `Envíe answers = { "main": "..." } con ${a.target.length === 1 ? 'la nota' : 'las notas separadas por espacios'}${a.octave ? ' y su octava (Do4 = do central)' : ''}: Do Re Mi… o C D E…, con # y b (Fa#, Sib, F#4, Bb3). La ortografía cuenta (Do# no es Reb).`;
  if (a.kind === 'graph') return `Respuesta graficada: envíe answers = { "main": "..." } con las coordenadas de los puntos ${a.targets.flatMap(t => t.names).join(', ')}, separadas con punto y coma (por ejemplo "${a.targets.flatMap(t => t.names.map((n, i) => `${n} = (${t.t === 'values' ? t.xs[i] : i}, 1)`)).join('; ')}"). ${graphRoles(a).join('. ')}. ${a.polar ? `Cuadrícula polar: radios múltiplos de ${a.polar.dr} y ángulos múltiplos de ${a.polar.deg}°; se aceptan coordenadas polares "(r; θ°)"` : `La cuadrícula es de ${a.snap}`} y la ventana x ∈ [${a.box[0]}, ${a.box[1]}], y ∈ [${a.box[2]}, ${a.box[3]}]${a.given?.length ? `; se dibujan fijos: ${a.given.join(' | ')}` : ''}.`;
  if (a.kind === 'proof') return `${a.multi ? 'Respuesta por partes' : 'Demostración por partes'}: envíe answers = { ${a.parts.map(p => `"${p.key}": ${p.spec.kind === 'choice' ? '"<id>"' : '"..."'}`).join(', ')} } con una respuesta por parte (${a.parts.map(p => `${p.key} = ${p.title.toLowerCase()}`).join('; ')}). Cada parte se califica por separado; el formato de cada una está en fields.`;
  const keys = answerFields(a).map(f => `"${f.key}": "..."`).join(', ');
  return `Envíe answers = { ${keys} }. Se acepta LaTeX o texto plano (sqrt(3), pi, ±, ∪, ∩, A', {1,2}); se normaliza antes de calificar.`;
}

export function exerciseView(ex: Exercise, attempt?: Attempt, webBase?: string): ExerciseView {
  const g = byId(ex.type)!;
  const id = idOf(ex);
  const view: ExerciseView = {
    id, type: ex.type, topic: g.topic, topicLabel: TOPIC_LABEL[g.topic], title: g.title,
    difficulty: ex.difficulty, difficultyLabel: DIFFICULTY_LABEL[ex.difficulty], seed: ex.seed,
    prompt: ex.prompt, given: ex.given ?? [], display: ex.display ?? null,
    answer: {
      kind: ex.answer.kind,
      fields: answerFields(ex.answer).map(f => ({ key: f.key, label: f.label, format: f.format, examples: f.plainExamples })),
      ...(ex.answer.kind === 'choice' ? { options: ex.answer.options } : {}),
      ...(ex.answer.kind === 'code' ? { starter: ex.answer.starter } : {}),
      instructions: answerInstructions(ex.answer),
    },
    hints: { total: ex.hints.length, shown: attempt?.hintsShown ?? 0 },
    progress: { tries: attempt?.tries ?? 0, solved: attempt?.solved ?? false, revealed: attempt?.revealed ?? false },
    notation: notationIn(ex, g.topic).map(e => ({ notation: e.tex, name: e.name })),
  };
  if (ex.figure) view.figure = vennView(ex.figure);
  if (ex.arrows) view.arrows = arrowsView(ex.arrows);
  if (ex.graph) view.graph = graphView(ex.graph);
  if (ex.staff) view.staff = describeStaff(ex.staff);
  if (ex.flow) view.flow = flowText(ex.flow);
  if (ex.heap) view.heap = heapText(ex.heap);
  if (ex.files) view.files = filesText(ex.files);
  if (ex.audio) view.audio = describeAudio(ex.audio);
  if (ex.code) view.code = ex.code;
  if (webBase) view.webUrl = `${webBase.replace(/#.*$/, '').replace(/\/?$/, '/')}#${id}`;
  return withNoteNames(view);
}

// ── Glosario de notación ──────────────────────────────────────────────────────

export interface NotationView {
  /** notación en LaTeX */
  notation: string;
  name: string;
  meaning: string;
  example?: string;
  /** cómo escribirla: palabras del editor web, tecla del teclado virtual y formas en texto plano */
  input?: { editor?: string[]; key?: string; plain?: string[] };
}
export interface GlossaryView {
  /** ejercicio al que se limita el glosario, si se indicó */
  exercise?: string;
  sections: { id: GlossarySection; label: string; entries: NotationView[] }[];
  ambiguous: { notation: string; uses: { section: GlossarySection; notation: string; meaning: string }[]; tip: string }[];
  abbreviations: { abbr: string; full: string; usage: string; section: GlossarySection }[];
}

const notationView = (e: GlossaryEntry): NotationView => ({
  notation: e.tex, name: e.name, meaning: e.meaning,
  ...(e.example ? { example: e.example } : {}),
  ...(e.input ? { input: { ...(e.input.editor ? { editor: e.input.editor } : {}), ...(e.input.key ? { key: e.input.key } : {}), ...(e.input.plain ? { plain: e.input.plain } : {}) } } : {}),
});

/**
 * Glosario de notación. Sin parámetros, completo; con `topic`, el de ese tema y la notación común;
 * con `exercise`, solo la notación que aparece en ese ejercicio.
 */
export function glossary(opts: { topic?: GlossarySection; exercise?: Exercise } = {}): GlossaryView {
  const ex = opts.exercise;
  const topic = ex ? byId(ex.type)!.topic : opts.topic;
  if (topic !== undefined && !SECTION_ORDER.includes(topic)) throw new ApiError('invalid_params', `Tema desconocido "${String(topic)}". Use general, ${TOPIC_ORDER.join(', ')}.`);
  const secs: GlossarySection[] = topic === undefined ? [...SECTION_ORDER] : topic === 'general' ? ['general'] : [topic, 'general'];
  const here = ex ? new Set(notationIn(ex, byId(ex.type)!.topic)) : null;
  return {
    ...(ex ? { exercise: idOf(ex) } : {}),
    sections: secs
      .map(s => ({ id: s, label: SECTION_LABEL[s], entries: entriesIn(s).filter(e => !here || here.has(e)).map(notationView) }))
      .filter(s => s.entries.length),
    ambiguous: (topic === undefined ? [...AMBIGUOUS] : ambiguousIn(topic))
      .filter(a => !here || a.uses.some(u => [...here].some(e => e.tex === u.tex)))
      .map(a => ({
      notation: a.tex, tip: a.tip, uses: a.uses.map(u => ({ section: u.section, notation: u.tex, meaning: u.meaning })),
    })),
    abbreviations: secs.flatMap(s => abbreviationsIn(s)).map(a => ({ ...a })),
  };
}

export interface HintView { id: string; index: number; total: number; remaining: number; hint: string }
export function hintView(ex: Exercise, index: number): HintView {
  const total = ex.hints.length;
  if (total === 0) throw new ApiError('not_found', 'Este ejercicio no tiene pistas.');
  const i = Math.min(Math.max(index, 1), total);
  return { id: idOf(ex), index: i, total, remaining: total - i, hint: ex.hints[i - 1] };
}

// ── Solución ──────────────────────────────────────────────────────────────────

export interface VennView {
  sets: string[];
  caption?: string;
  /** regiones sombreadas, descritas por pertenencia (p. ej. "A ∩ Bᶜ") */
  shaded: string[];
  /** contenido de cada región, si el paso lo incluye */
  regions?: { region: string; content: string[] }[];
}
/** Diagrama sagital descrito como datos: conjuntos y flecha de cada elemento. */
export interface ArrowsView {
  function: string;
  domain: { name: string; elements: string[] };
  codomain: { name: string; elements: string[] };
  /** una flecha por elemento del dominio, p. ej. "1 → p" */
  arrows: string[];
  /** elementos resaltados en la solución */
  highlighted?: { domain: string[]; codomain: string[] };
  caption?: string;
}
/** Grafo dirigido de una relación descrito como datos: elementos y un par por flecha. */
export interface GraphView {
  relation: string;
  set: { name: string; elements: string[] };
  /** una entrada por par de la relación, p. ej. "1 → 2" ("1 → 1" es un lazo) */
  pairs: string[];
  /** pares resaltados en la solución (p. ej. los agregados) */
  highlightedPairs?: string[];
  /** elementos resaltados en la solución (p. ej. una clase) */
  highlightedElements?: string[];
  /** (0.83.0) un grafo de Programación 3 (no una relación); `undirected`: aristas sin dirección ("0 — 1"); los pesos van en cada par ("0 — 1 (peso 4)") */
  graph?: true;
  undirected?: true;
  caption?: string;
}
/**
 * `table`: tabla del paso (rastreo de un programa); las celdas son texto con `código` y $LaTeX$.
 * `code`: programa del paso en cada lenguaje (p. ej. la solución de Escritura de programas).
 * `byLang`: texto y tabla del paso cuando el listado se lee en C++, Java, Python o Rust, si difieren.
 * `trace`: rastreo paso a paso del programa (desde 0.49.0): en cada paso, la línea del listado en C (desde 1)
 * y qué pasa; en la interfaz se ve además la pila, los arreglos y la salida.
 */
/** `files`: los archivos al terminar el programa (Programación 2, 0.65.0). */
export interface TraceView { steps: number; shown: number; rows: { line?: number; note: string }[]; files?: string[] }
export interface StepView {
  n: number; text: string; math?: string; venn?: VennView[]; arrows?: ArrowsView; graph?: GraphView; table?: TableSpec;
  code?: CodeListing; byLang?: Partial<Record<'cpp' | 'java' | 'py' | 'rs', { text?: string; table?: TableSpec }>>; staff?: string; audio?: string;
  trace?: TraceView; flow?: string[]; heap?: string[]; files?: string[];
}

/** Pasos del rastreo que se devuelven como máximo (los demás se omiten). */
const TRACE_ROWS = 200;
function traceView(e: ExecSpec): TraceView {
  const rows = e.frames.slice(0, TRACE_ROWS).map(f => ({ ...(f.line.c !== undefined ? { line: f.line.c + 1 } : {}), note: f.note || 'Se ejecuta la línea.' }));
  const last = e.frames.at(-1)?.files;
  return { steps: e.frames.length, shown: rows.length, rows, ...(last ? { files: filesText(last) } : {}) };
}
export interface SolutionView { id: string; answer: string; steps: StepView[] }

function regionName(vars: string[], row: Record<string, boolean>): string {
  return vars.map(v => (row[v] ? v : `${v}ᶜ`)).join(' ∩ ');
}

export function vennView(v: VennSpec): VennView {
  const rs = rows(v.vars);
  const out: VennView = { sets: v.vars, shaded: rs.filter((_, i) => v.shade[i]).map(r => regionName(v.vars, r)) };
  if (v.caption) out.caption = v.caption;
  if (v.labels) out.regions = rs.map((r, i) => ({ region: regionName(v.vars, r), content: v.labels![i] ?? [] })).filter(x => x.content.length);
  return out;
}

export function arrowsView(a: ArrowSpec): ArrowsView {
  const out: ArrowsView = {
    function: a.fname,
    domain: { name: a.from.name, elements: [...a.from.items] },
    codomain: { name: a.to.name, elements: [...a.to.items] },
    arrows: a.from.items.map((x, i) => `${x} → ${a.to.items[a.map[i]]}`),
  };
  if (a.markFrom?.length || a.markTo?.length) out.highlighted = { domain: (a.markFrom ?? []).map(i => a.from.items[i]), codomain: (a.markTo ?? []).map(j => a.to.items[j]) };
  if (a.caption) out.caption = a.caption;
  return out;
}

export function graphView(g: GraphSpec): GraphView {
  const it = g.set.items;
  const out: GraphView = { relation: g.rname, set: { name: g.set.name, elements: [...it] }, pairs: g.edges.map(([i, j], k) => `${it[i]} ${g.undirected ? '—' : '→'} ${it[j]}${g.weights ? ` (peso ${g.weights[k]})` : ''}`) };
  if (g.graph) out.graph = true;
  if (g.undirected) out.undirected = true;
  if (g.markEdges?.length) out.highlightedPairs = g.markEdges.map(([i, j]) => `${it[i]} → ${it[j]}`);
  if (g.markNodes?.length) out.highlightedElements = g.markNodes.map(i => it[i]);
  if (g.caption) out.caption = g.caption;
  return out;
}

export function solutionView(ex: Exercise): SolutionView {
  return withNoteNames({
    id: idOf(ex),
    answer: ex.answerTex,
    steps: ex.steps.map((s, i) => ({
      n: i + 1, text: s.text,
      ...(s.math ? { math: s.math } : {}),
      ...(s.venn?.length ? { venn: s.venn.map(vennView) } : {}),
      ...(s.arrows ? { arrows: arrowsView(s.arrows) } : {}),
      ...(s.graph ? { graph: graphView(s.graph) } : {}),
      ...(s.table ? { table: s.table } : {}),
      ...(s.code ? { code: s.code } : {}),
      ...(s.byLang && Object.keys(s.byLang).length ? { byLang: s.byLang } : {}),
      ...(s.staff ? { staff: describeStaff(s.staff, true) } : {}),
      ...(s.flow ? { flow: flowText(s.flow) } : {}),
      ...(s.heap ? { heap: heapText(s.heap) } : {}),
      ...(s.files ? { files: filesText(s.files) } : {}),
      ...(s.audio ? { audio: describeAudio(s.audio) } : {}),
      ...(s.exec ? { trace: traceView(s.exec) } : {}),
    })),
  });
}

// ── Calificación ──────────────────────────────────────────────────────────────

export interface GradeView extends CheckResult {
  id: string;
  correct: boolean;
  /** entradas tal como se calificaron, tras normalizar */
  normalized: Record<string, string>;
}

/** Acepta `answers` como objeto o, si el ejercicio tiene un único campo, como cadena. */
export function coerceAnswers(ex: Exercise, answers: unknown): Record<string, string> {
  const fields = answerKeys(ex.answer);
  const single = fields.length === 1 ? fields[0] : null;
  if (typeof answers === 'string') {
    if (!single) throw new ApiError('invalid_params', `Este ejercicio tiene varios campos (${fields.join(', ')}); envíe un objeto answers.`);
    return { [single]: answers };
  }
  if (answers && typeof answers === 'object' && !Array.isArray(answers)) {
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(answers)) if (v !== undefined && v !== null) out[k] = String(v);
    const expected = fields;
    const unknown = Object.keys(out).filter(k => !expected.includes(k));
    if (unknown.length) throw new ApiError('invalid_params', `Campos desconocidos: ${unknown.join(', ')}. Campos esperados: ${expected.join(', ')}.`);
    return out;
  }
  throw new ApiError('invalid_params', 'Falta answers: un objeto { campo: valor } o una cadena si hay un solo campo.');
}

export function grade(ex: Exercise, answers: unknown): GradeView {
  const raw = coerceAnswers(ex, answers);
  const normalized = normalizeInputs(ex.answer, raw);
  const expected = answerKeys(ex.answer);
  const missing = expected.filter(k => !normalized[k]?.trim());
  const r: CheckResult = missing.length
    ? { status: 'error', message: `Falta completar: ${missing.join(', ')}.` }
    : check(ex.answer, normalized);
  return withNoteNames({ id: idOf(ex), ...r, correct: r.status === 'correct', normalized });
}

export interface ValidationView { id: string; field: string; valid: boolean | null; message?: string; normalized: string }

export function validate(ex: Exercise, field: string | undefined, value: string): ValidationView {
  const keys = answerKeys(ex.answer);
  if (ex.answer.kind === 'choice') throw new ApiError('invalid_params', 'Las preguntas de opción múltiple no requieren validación de sintaxis.');
  const key = field ?? keys[0];
  if (!keys.includes(key)) throw new ApiError('invalid_params', `Campo desconocido "${key}". Campos: ${keys.join(', ')}.`);
  if (proofPart(ex.answer, key)?.spec.kind === 'choice') throw new ApiError('invalid_params', `La parte "${key}" es de opción múltiple y no requiere validación de sintaxis.`);
  const normalized = normalizeInputs(ex.answer, { [key]: value })[key];
  const v = validateField(ex.answer, key, normalized);
  return { id: idOf(ex), field: key, valid: v.ok, ...(v.ok === false ? { message: v.message } : {}), normalized };
}

// ── Guía de sintaxis ─────────────────────────────────────────────────────────

export const SYNTAX_GUIDE = `Guía de escritura de respuestas

Las respuestas pueden escribirse en LaTeX o en texto plano. Antes de calificar se normalizan:

Números complejos
  Unidad imaginaria      i                    3 - 2i, -i, 4i
  Fracciones             a/b o \\frac{a}{b}     3/5 + 4/5 i
  Raíces cuadradas       sqrt(x), √x, \\sqrt{x} 2sqrt(3) - i
  Pi                     pi, π, \\pi            3pi/4
  Grados                 °, ^\\circ             135°
  Más-menos              ±, +-, \\pm            2 ± 3i
  Producto               *, ·, \\cdot           i*sqrt(2)
  Potencias              ^n, ^(…), ^{…}       (1+i)^2
  Forma polar            cis(θ), e^(iθ)       2cis(pi/3), 2e^(i pi/3)
  Listas                 separadas por comas  2 + 3i, 2 - 3i

Conjuntos
  Por extensión          {1, 2, 3}            también \\{1, 2, 3\\}
  Vacío                  ∅, {}, \\varnothing
  Pares ordenados        (a, b)               {(1,2), (1,3)}
  Unión / intersección   ∪ ∩, cup cap, \\cup \\cap
  Diferencia             \\setminus, minus     A \\setminus B
  Diferencia simétrica   △, delta, \\triangle
  Complemento            A', Aᶜ, A^c, \\overline{A}

Reglas de calificación
  - Las respuestas complejas se comparan con aritmética exacta; si el valor es correcto pero no está
    en la forma pedida (por ejemplo, sin simplificar), el resultado es "partial".
  - Los argumentos se comparan módulo 2π; las listas y conjuntos, sin importar el orden.
  - Las expresiones de conjuntos se comparan por tabla de pertenencia y deben estar simplificadas.
  - "error" indica un problema de sintaxis o un campo vacío y no cuenta como intento.`;
