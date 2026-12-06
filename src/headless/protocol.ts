// Protocolo de peticiones del modo sin interfaz (JSON-RPC 2.0).
// Cada operación se declara una vez con su esquema JSON; de esta tabla se derivan
// el despachador JSON-RPC, las herramientas MCP y la documentación de referencia.
import { ApiError, API_VERSION } from './api';
import type { Session } from './session';
import { TOPIC_ORDER } from '../domain/types';

export type JsonSchema = {
  type?: 'object' | 'string' | 'integer' | 'number' | 'boolean' | 'array';
  description?: string;
  enum?: readonly (string | number)[];
  minimum?: number;
  maximum?: number;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  additionalProperties?: boolean | JsonSchema;
  oneOf?: JsonSchema[];
  examples?: unknown[];
};

export interface Operation {
  /** nombre del método JSON-RPC */
  method: string;
  /** nombre de la herramienta MCP */
  tool: string;
  title: string;
  description: string;
  params: JsonSchema;
  /** no modifica el estado de la sesión */
  readOnly: boolean;
  run(session: Session, p: Record<string, unknown>): unknown;
}

const ID: JsonSchema = { type: 'string', description: 'Identificador del ejercicio "tipo/dificultad/semilla". Si se omite, se usa el ejercicio actual.', examples: ['c-eq/2/1234'] };
const obj = (properties: Record<string, JsonSchema> = {}, required: string[] = []): JsonSchema =>
  ({ type: 'object', properties, required, additionalProperties: false });

const str = (p: Record<string, unknown>, k: string) => p[k] as string | undefined;
const int = (p: Record<string, unknown>, k: string) => p[k] as number | undefined;

export const OPERATIONS: readonly Operation[] = [
  {
    method: 'catalog', tool: 'list_exercise_types', title: 'Catálogo de ejercicios', readOnly: true,
    description: 'Lista los temas, los tipos de ejercicio (id, título, descripción, tipo de respuesta) y los niveles de dificultad.',
    params: obj(),
    run: s => s.catalog(),
  },
  {
    method: 'exercise.new', tool: 'new_exercise', title: 'Nuevo ejercicio', readOnly: false,
    description: 'Genera un ejercicio y lo establece como actual. Sin "type" se elige un tipo al azar (dentro de "topic" si se indica). Con la misma terna tipo/dificultad/semilla siempre se obtiene el mismo ejercicio.',
    params: obj({
      type: { type: 'string', description: 'Id del tipo de ejercicio (ver catálogo), p. ej. "c-roots" o "s-simp".' },
      topic: { type: 'string', enum: [...TOPIC_ORDER], description: 'Tema para la elección aleatoria cuando no se indica "type".' },
      difficulty: { type: 'integer', enum: [1, 2, 3, 4], description: '1 = Básico, 2 = Normal, 3 = Intermedio, 4 = Difícil. Por defecto 1.' },
      seed: { type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER, description: 'Semilla para reproducir un ejercicio concreto.' },
      review: { type: 'boolean', description: 'Elegir el tipo entre los que conviene repasar (ver "review" en las estadísticas). Incompatible con "type"; se puede combinar con "topic".' },
    }),
    run: (s, p) => s.newExercise({ type: str(p, 'type'), topic: str(p, 'topic') as never, difficulty: int(p, 'difficulty') as never, seed: int(p, 'seed'), review: p.review === true }),
  },
  {
    method: 'exercise.get', tool: 'get_exercise', title: 'Consultar ejercicio', readOnly: true,
    description: 'Devuelve el enunciado, los campos de respuesta esperados (con formato y ejemplos) y el progreso del ejercicio actual o del indicado.',
    params: obj({ id: ID }),
    run: (s, p) => s.view(str(p, 'id')),
  },
  {
    method: 'exercise.hint', tool: 'get_hint', title: 'Pista', readOnly: false,
    description: 'Muestra la siguiente pista del ejercicio (las pistas son graduales). Con "index" devuelve esa pista concreta sin avanzar el contador.',
    params: obj({ id: ID, index: { type: 'integer', minimum: 1, description: 'Número de pista (empieza en 1).' } }),
    run: (s, p) => s.hint(str(p, 'id'), int(p, 'index')),
  },
  {
    method: 'answer.validate', tool: 'validate_answer', title: 'Validar sintaxis', readOnly: true,
    description: 'Comprueba si un valor se puede interpretar en un campo, sin calificarlo ni contar un intento. Devuelve también la forma normalizada en LaTeX.',
    params: obj({
      id: ID,
      field: { type: 'string', description: 'Clave del campo ("main", "r" o "t"). Por defecto, el primero.' },
      value: { type: 'string', description: 'Texto a validar (LaTeX o texto plano).' },
    }, ['value']),
    run: (s, p) => s.validate(str(p, 'value')!, str(p, 'field'), str(p, 'id')),
  },
  {
    method: 'answer.submit', tool: 'submit_answer', title: 'Enviar respuesta', readOnly: false,
    description: 'Califica una respuesta. Estados: "correct", "partial" (valor correcto en forma no pedida, o demostración con solo algunas partes correctas), "wrong" o "error" (sintaxis o campo vacío; no cuenta como intento). Actualiza la racha y las estadísticas.',
    params: obj({
      id: ID,
      answers: {
        description: 'Objeto { campo: valor } con las claves indicadas en el ejercicio ("main", "r", "t", "choice" o, en demostraciones por inducción, una clave por parte: "base", "hyp", "step", "concl"). Si el ejercicio tiene un solo campo, también se acepta una cadena.',
        oneOf: [{ type: 'string' }, { type: 'object', additionalProperties: { type: 'string' } }],
        examples: ['2 ± 3i', { r: '2', t: 'pi/6, 5pi/6, 3pi/2' }, { choice: 'v' }],
      },
    }, ['answers']),
    run: (s, p) => s.submit(p.answers, str(p, 'id')),
  },
  {
    method: 'exercise.solution', tool: 'get_solution', title: 'Solución paso a paso', readOnly: false,
    description: 'Devuelve la respuesta final y la solución completa paso a paso (con descripción textual de los diagramas de Venn). Si el ejercicio no estaba resuelto, cuenta como intento y reinicia la racha.',
    params: obj({ id: ID }),
    run: (s, p) => s.solution(str(p, 'id')),
  },
  {
    method: 'stats.get', tool: 'get_stats', title: 'Estadísticas', readOnly: true,
    description: 'Estadísticas de la sesión: intentos, resueltos, precisión, racha, desglose por tipo (con pistas vistas), tipos que conviene repasar e historial reciente.',
    params: obj(),
    run: s => s.statsView(),
  },
  {
    method: 'stats.reset', tool: 'reset_stats', title: 'Reiniciar estadísticas', readOnly: false,
    description: 'Borra las estadísticas, el historial y los intentos de la sesión.',
    params: obj(),
    run: s => s.resetStats(),
  },
  {
    method: 'progress.export', tool: 'export_progress', title: 'Exportar progreso', readOnly: true,
    description: 'Devuelve el progreso (estadísticas, pistas e historial) en el formato de archivo de Math Lab, el mismo que exporta la versión web. Se puede guardar e importar después en la web o en otra sesión.',
    params: obj(),
    run: s => s.exportProgress(),
  },
  {
    method: 'progress.import', tool: 'import_progress', title: 'Importar progreso', readOnly: false,
    description: 'Sustituye las estadísticas de la sesión por las de un archivo de progreso: el exportado por la web o por export_progress, o un archivo de sesión de la terminal. Las entradas no válidas se descartan y se informa de cuántas.',
    params: obj({ data: { type: 'object', description: 'Contenido del archivo de progreso (objeto JSON).' } }, ['data']),
    run: (s, p) => s.importProgress(p.data),
  },
  {
    method: 'syntax.guide', tool: 'answer_syntax_guide', title: 'Guía de sintaxis', readOnly: true,
    description: 'Explica cómo escribir respuestas (LaTeX o texto plano) y cómo se califican.',
    params: obj(),
    run: s => s.syntaxGuide(),
  },
  {
    method: 'glossary', tool: 'get_notation_glossary', title: 'Glosario de notación', readOnly: true,
    description: 'Significado de los símbolos y abreviaturas de cada tema, con un ejemplo y la forma de escribirlos en una respuesta (texto plano incluido), además de los símbolos que cambian de significado según el tema. Sin parámetros devuelve el glosario completo; con "topic", el de ese tema y la notación común; con "id", solo la notación que aparece en ese ejercicio.',
    params: obj({
      topic: { type: 'string', enum: ['general', ...TOPIC_ORDER], description: 'Tema: general (notación común), ' + TOPIC_ORDER.join(' o ') + '.' },
      id: { type: 'string', description: 'Identificador "tipo/dificultad/semilla" de un ejercicio: limita el glosario a la notación que aparece en él.', examples: ['s-ops/2/5'] },
    }),
    run: (s, p) => s.glossary({ topic: str(p, 'topic'), id: str(p, 'id') }),
  },
];

const byMethod = new Map(OPERATIONS.map(o => [o.method, o]));
export const operationByTool = new Map(OPERATIONS.map(o => [o.tool, o]));

// ── Validación de parámetros (subconjunto de JSON Schema usado arriba) ─────────

function typeOk(v: unknown, t: JsonSchema['type']): boolean {
  switch (t) {
    case 'object': return typeof v === 'object' && v !== null && !Array.isArray(v);
    case 'array': return Array.isArray(v);
    case 'integer': return Number.isInteger(v);
    case 'number': return typeof v === 'number' && Number.isFinite(v);
    case 'string': return typeof v === 'string';
    case 'boolean': return typeof v === 'boolean';
    default: return true;
  }
}

export function checkSchema(v: unknown, s: JsonSchema, path = 'params'): string | null {
  if (s.oneOf) return s.oneOf.some(alt => checkSchema(v, alt, path) === null) ? null : `${path}: tipo no válido`;
  if (s.type && !typeOk(v, s.type)) return `${path}: se esperaba ${s.type}`;
  if (s.enum && !s.enum.includes(v as never)) return `${path}: debe ser uno de ${s.enum.join(', ')}`;
  if (typeof v === 'number') {
    if (s.minimum !== undefined && v < s.minimum) return `${path}: debe ser ≥ ${s.minimum}`;
    if (s.maximum !== undefined && v > s.maximum) return `${path}: debe ser ≤ ${s.maximum}`;
  }
  if (s.type === 'object' && typeOk(v, 'object')) {
    const o = v as Record<string, unknown>;
    for (const r of s.required ?? []) if (o[r] === undefined) return `${path}.${r}: es obligatorio`;
    for (const [k, val] of Object.entries(o)) {
      const sub = s.properties?.[k];
      if (sub) { const e = checkSchema(val, sub, `${path}.${k}`); if (e) return e; }
      else if (s.additionalProperties === false) return `${path}.${k}: parámetro desconocido`;
      else if (typeof s.additionalProperties === 'object') { const e = checkSchema(val, s.additionalProperties, `${path}.${k}`); if (e) return e; }
    }
  }
  return null;
}

// ── JSON-RPC 2.0 ──────────────────────────────────────────────────────────────

export const RPC_ERRORS = {
  parse: -32700, invalidRequest: -32600, methodNotFound: -32601, invalidParams: -32602, internal: -32603,
  notFound: -32001, noExercise: -32002,
} as const;

export interface RpcRequest { jsonrpc?: '2.0'; id?: string | number | null; method: string; params?: unknown }
export type RpcResponse =
  | { jsonrpc: '2.0'; id: string | number | null; result: unknown }
  | { jsonrpc: '2.0'; id: string | number | null; error: { code: number; message: string; data?: unknown } };

export class RpcError extends Error {
  constructor(public code: number, message: string, public data?: unknown) { super(message); }
}

/** Ejecuta una operación por nombre de método; lanza RpcError ante cualquier problema. */
export function call(session: Session, method: string, params: unknown = {}): unknown {
  if (method === 'rpc.describe') return describe();
  const op = byMethod.get(method);
  if (!op) throw new RpcError(RPC_ERRORS.methodNotFound, `Método desconocido "${method}". Use rpc.describe para ver los disponibles.`);
  const p = params ?? {};
  const err = checkSchema(p, op.params);
  if (err) throw new RpcError(RPC_ERRORS.invalidParams, err);
  try {
    return op.run(session, p as Record<string, unknown>);
  } catch (e) {
    if (e instanceof ApiError) {
      const code = e.code === 'not_found' ? RPC_ERRORS.notFound : e.code === 'no_exercise' ? RPC_ERRORS.noExercise : RPC_ERRORS.invalidParams;
      throw new RpcError(code, e.message, { reason: e.code });
    }
    throw new RpcError(RPC_ERRORS.internal, `Error interno: ${(e as Error).message}`);
  }
}

/** Procesa una petición (u lote) ya decodificada. Devuelve null para notificaciones. */
export function handle(session: Session, msg: unknown): RpcResponse | RpcResponse[] | null {
  if (Array.isArray(msg)) {
    if (!msg.length) return errorResponse(null, new RpcError(RPC_ERRORS.invalidRequest, 'Lote vacío.'));
    const out = msg.map(m => handle(session, m)).filter((r): r is RpcResponse => r !== null && !Array.isArray(r));
    return out.length ? out : null;
  }
  if (typeof msg !== 'object' || msg === null || typeof (msg as RpcRequest).method !== 'string') {
    return errorResponse(null, new RpcError(RPC_ERRORS.invalidRequest, 'Petición no válida: se esperaba { "method": string, "params"?: object, "id"?: string|number }.'));
  }
  const req = msg as RpcRequest;
  const isNotification = !('id' in req);
  const id = req.id ?? null;
  try {
    const result = call(session, req.method, req.params);
    return isNotification ? null : { jsonrpc: '2.0', id, result };
  } catch (e) {
    return isNotification ? null : errorResponse(id, e instanceof RpcError ? e : new RpcError(RPC_ERRORS.internal, String(e)));
  }
}

/** Decodifica una línea de texto y la procesa. */
export function handleLine(session: Session, line: string): RpcResponse | RpcResponse[] | null {
  let msg: unknown;
  try { msg = JSON.parse(line); } catch { return errorResponse(null, new RpcError(RPC_ERRORS.parse, 'JSON no válido.')); }
  return handle(session, msg);
}

function errorResponse(id: string | number | null, e: RpcError): RpcResponse {
  return { jsonrpc: '2.0', id, error: { code: e.code, message: e.message, ...(e.data !== undefined ? { data: e.data } : {}) } };
}

/** Descripción autodocumentada del protocolo. */
export function describe() {
  return {
    protocol: 'JSON-RPC 2.0', apiVersion: API_VERSION,
    methods: [
      ...OPERATIONS.map(o => ({ method: o.method, title: o.title, description: o.description, readOnly: o.readOnly, params: o.params })),
      { method: 'rpc.describe', title: 'Descripción del protocolo', description: 'Devuelve esta descripción.', readOnly: true, params: obj() },
    ],
    errors: Object.entries(RPC_ERRORS).map(([name, code]) => ({ name, code })),
  };
}
