// Servidor MCP (Model Context Protocol) sobre JSON-RPC 2.0, independiente del transporte.
// Expone las operaciones del protocolo como herramientas, la guía y el catálogo como recursos,
// y una plantilla de sesión de práctica como prompt. Implementación sin dependencias.
import { OPERATIONS, operationByTool, call, RpcError, RPC_ERRORS, type JsonSchema, type RpcResponse } from './protocol';
import { mdGlossary, toMarkdown } from './markdown';
import { SYNTAX_GUIDE, catalog, glossary } from './api';
import type { Session } from './session';
import { TOPIC_ORDER } from '../domain/types';

export const MCP_PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'] as const;

export interface ServerInfo { name: string; title: string; version: string }

const INSTRUCTIONS = `Math Lab genera ejercicios de álgebra superior (conjuntos, relaciones, funciones, progresiones, binomio, inducción, números complejos y polinomios), cálculo (límites, derivadas e integrales), geometría analítica (recta, circunferencia, cónicas, vectores, ecuaciones paramétricas, recta y plano en el espacio, superficies cuádricas, coordenadas polares, cilíndricas y esféricas), introducción a la programación (algoritmos, sistemas numéricos y pseudocódigo), programación 1 y 2 (rastreo y escritura de programas en C, C++, Java, Python y Rust, memoria dinámica y listas enlazadas) y teoría musical (lectura, intervalos, escalas, acordes, armonía, forma y entrenamiento auditivo), en cuatro niveles: 1 Básico, 2 Normal, 3 Intermedio y 4 Difícil. Califica respuestas con aritmética exacta (y el código con casos de prueba) y ofrece pistas graduales y soluciones paso a paso.

Flujo recomendado:
1. list_exercise_types para conocer los tipos (opcional).
2. new_exercise (con type, topic y/o difficulty) para obtener un enunciado y los campos de respuesta.
3. Resolver y llamar a submit_answer con answers = { campo: valor }. validate_answer comprueba la sintaxis sin contar un intento.
4. get_hint para pistas graduales; get_solution para la solución completa (cuenta como intento si no estaba resuelto).
5. get_notation_glossary (con el id del ejercicio) explica el significado de cada símbolo del enunciado.

Las respuestas aceptan LaTeX o texto plano (sqrt(3), pi, ±, ∪, ∩, A', {1,2}). Cada ejercicio tiene un id "tipo/dificultad/semilla" que lo reproduce de forma exacta; las herramientas que lo aceptan usan el ejercicio actual si se omite.`;

const RESOURCES = [
  { uri: 'math-lab://guide/syntax', name: 'syntax-guide', title: 'Guía de sintaxis de respuestas', mimeType: 'text/plain', description: 'Cómo escribir respuestas y cómo se califican.' },
  { uri: 'math-lab://glossary', name: 'glossary', title: 'Glosario de notación', mimeType: 'text/markdown', description: 'Símbolos y abreviaturas de cada tema, con su significado, un ejemplo y cómo escribirlos.' },
  { uri: 'math-lab://catalog', name: 'catalog', title: 'Catálogo de ejercicios', mimeType: 'application/json', description: 'Temas, tipos de ejercicio y dificultades.' },
];

const PROMPTS = [{
  name: 'practice-session',
  title: 'Sesión de práctica',
  description: 'Guía una sesión de práctica: plantea ejercicios, espera la respuesta del usuario, la califica y explica.',
  arguments: [
    { name: 'topic', description: `Id de un tema (opcional): ${TOPIC_ORDER.join(', ')}`, required: false },
    { name: 'difficulty', description: '1 (Básico), 2 (Normal), 3 (Intermedio) o 4 (Difícil) (opcional)', required: false },
    { name: 'count', description: 'Número de ejercicios (opcional, por defecto 5)', required: false },
  ],
}];

/**
 * Adapta un esquema para clientes MCP estrictos: sustituye `oneOf` por su alternativa de tipo objeto
 * y elimina `examples`. El servidor sigue aceptando las demás formas al validar.
 */
export function mcpSchema(s: JsonSchema): JsonSchema {
  const { oneOf, examples, properties, ...rest } = s;
  void examples;
  const base: JsonSchema = oneOf ? { ...(oneOf.find(o => o.type === 'object') ?? oneOf[0]), ...rest } : { ...rest };
  if (properties) base.properties = Object.fromEntries(Object.entries(properties).map(([k, v]) => [k, mcpSchema(v)]));
  return base;
}

type Msg = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };

export function createMcpServer(session: Session, info: ServerInfo) {
  const ok = (id: Msg['id'], result: unknown): RpcResponse => ({ jsonrpc: '2.0', id: id ?? null, result });
  const fail = (id: Msg['id'], code: number, message: string): RpcResponse => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });

  function callTool(name: string, args: unknown) {
    const op = operationByTool.get(name);
    // Herramienta desconocida: resultado con isError (no error de protocolo) para que el modelo pueda corregirse.
    if (!op) return { content: [{ type: 'text', text: `Error: herramienta desconocida "${name}". Herramientas: ${OPERATIONS.map(o => o.tool).join(', ')}.` }], isError: true };
    try {
      const result = call(session, op.method, args ?? {});
      return { content: [{ type: 'text', text: toMarkdown(op.method, result) }], structuredContent: result as Record<string, unknown>, isError: false };
    } catch (e) {
      // Los errores de ejecución se devuelven como resultado para que el modelo pueda corregirse.
      return { content: [{ type: 'text', text: `Error: ${(e as Error).message}` }], isError: true };
    }
  }

  function dispatch(m: Msg): unknown {
    const p = m.params ?? {};
    switch (m.method) {
      case 'initialize': {
        const requested = String(p.protocolVersion ?? '');
        const protocolVersion = (MCP_PROTOCOL_VERSIONS as readonly string[]).includes(requested) ? requested : MCP_PROTOCOL_VERSIONS[0];
        return {
          protocolVersion,
          capabilities: { tools: { listChanged: false }, resources: { listChanged: false }, prompts: { listChanged: false } },
          serverInfo: info,
          instructions: INSTRUCTIONS,
        };
      }
      case 'ping': return {};
      case 'tools/list': return {
        tools: OPERATIONS.map(o => ({
          name: o.tool, title: o.title, description: o.description, inputSchema: mcpSchema(o.params),
          annotations: { title: o.title, readOnlyHint: o.readOnly, destructiveHint: o.tool === 'reset_stats' || o.tool === 'import_progress', idempotentHint: o.readOnly, openWorldHint: false },
        })),
      };
      case 'tools/call': return callTool(String(p.name ?? ''), p.arguments);
      case 'resources/list': return { resources: RESOURCES };
      case 'resources/templates/list': return { resourceTemplates: [] };
      case 'resources/read': {
        const uri = String(p.uri ?? '');
        if (uri === 'math-lab://guide/syntax') return { contents: [{ uri, mimeType: 'text/plain', text: SYNTAX_GUIDE }] };
        if (uri === 'math-lab://glossary') return { contents: [{ uri, mimeType: 'text/markdown', text: mdGlossary(glossary()) }] };
        if (uri === 'math-lab://catalog') return { contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(catalog(), null, 2) }] };
        throw new RpcError(RPC_ERRORS.notFound, `Recurso desconocido "${uri}".`);
      }
      case 'prompts/list': return { prompts: PROMPTS };
      case 'prompts/get': {
        if (p.name !== 'practice-session') throw new RpcError(RPC_ERRORS.invalidParams, `Prompt desconocido "${String(p.name)}".`);
        const a = (p.arguments ?? {}) as Record<string, string>;
        const scope = [a.topic && `tema ${a.topic}`, a.difficulty && `dificultad ${a.difficulty}`].filter(Boolean).join(', ');
        return {
          description: PROMPTS[0].description,
          messages: [{ role: 'user', content: { type: 'text', text:
            `Dirige una sesión de práctica de ${a.count || 5} ejercicios de Math Lab${scope ? ` (${scope})` : ''}. ` +
            'Para cada ejercicio: usa new_exercise, presenta el enunciado al usuario con las fórmulas en LaTeX y espera su respuesta. ' +
            'Envíala con submit_answer sin corregirla tú antes. Si es incorrecta, ofrece get_hint; si el usuario se rinde, usa get_solution y explica los pasos. ' +
            'Al final, resume el desempeño con get_stats.' } }],
        };
      }
      case 'logging/setLevel': return {};
      case 'completion/complete': return { completion: { values: [], hasMore: false } };
      default: throw new RpcError(RPC_ERRORS.methodNotFound, `Método no soportado "${m.method}".`);
    }
  }

  /** Procesa un mensaje MCP decodificado. Devuelve null para notificaciones y respuestas del cliente. */
  function handle(msg: unknown): RpcResponse | RpcResponse[] | null {
    if (Array.isArray(msg)) {
      const out = msg.map(handle).filter((r): r is RpcResponse => r !== null && !Array.isArray(r));
      return out.length ? out : null;
    }
    const m = msg as Msg;
    if (!m || typeof m !== 'object') return fail(null, RPC_ERRORS.invalidRequest, 'Mensaje no válido.');
    if (typeof m.method !== 'string') return null;              // respuesta del cliente: se ignora
    const isNotification = m.id === undefined;
    try {
      const result = dispatch(m);
      return isNotification ? null : ok(m.id, result);
    } catch (e) {
      if (isNotification) return null;
      return e instanceof RpcError ? fail(m.id, e.code, e.message) : fail(m.id, RPC_ERRORS.internal, String(e));
    }
  }

  return { handle };
}
