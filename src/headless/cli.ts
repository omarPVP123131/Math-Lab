// Interfaz de línea de comandos de Math Lab (modo sin interfaz gráfica).
// Único módulo del proyecto que usa APIs de Node: sistema de archivos, stdin/stdout y argumentos.
import { readFileSync, writeFileSync, mkdirSync, renameSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { Session, type SessionSnapshot } from './session';
import { call, handleLine, RpcError } from './protocol';
import { createMcpServer } from './mcp';
import { toMarkdown } from './markdown';
import { parseExerciseId } from '../domain/practice';
import { VERSION } from './version';

const HELP = `Math Lab ${VERSION} — modo sin interfaz

Uso:
  math-lab <comando> [argumentos] [opciones]

Ejercicios:
  types                              Catálogo de temas y tipos de ejercicio.
  new [--type ID] [--topic T] [--difficulty N] [--seed S]
                                     Genera un ejercicio y lo deja como actual.
  show [ID]                          Muestra el ejercicio actual o el indicado.
  hint [ID] [--index N]              Siguiente pista (o la pista N, sin avanzar).
  validate [ID] [--field K] VALOR    Comprueba la sintaxis sin calificar.
  check [ID] RESPUESTA               Califica una respuesta de un solo campo.
  check [ID] --field r=2 --field t="pi/6, 5pi/6"
                                     Califica una respuesta de varios campos.
  check [ID] --answers '{"r":"2","t":"pi/6"}'
  solution [ID]                      Solución paso a paso (cuenta como intento).
  new --review [--topic T]           Ejercicio de uno de los tipos con menor precisión.
  stats [--reset]                    Estadísticas de la sesión (incluye los tipos para repasar).
  export [ARCHIVO]                   Exporta el progreso (JSON; sin ARCHIVO, a la salida estándar).
  import ARCHIVO                     Sustituye el progreso por el de un archivo exportado en la
                                     web o en la terminal (también acepta un session.json).
  syntax                             Guía de escritura de respuestas.
  glossary [ID | TEMA]               Glosario de notación: completo, de un tema (general,
                                     sets, complex) o de los símbolos de un ejercicio.

Integración:
  call METODO [PARAMS_JSON]          Ejecuta un método del protocolo y devuelve JSON.
  rpc                                Servidor JSON-RPC 2.0 por stdin/stdout (una petición por línea).
  mcp                                Servidor MCP por stdio para agentes de IA.
  play                               Sesión interactiva en la terminal.

Opciones:
  --json                 Salida JSON en lugar de Markdown.
  --state ARCHIVO        Archivo de sesión (por defecto ~/.math-lab/session.json, o $MATH_LAB_STATE).
  --no-state             No leer ni guardar la sesión (en rpc y mcp es el comportamiento por defecto).
  --web-url URL          URL base de la versión web para incluir enlaces (o $MATH_LAB_URL).
  -h, --help             Muestra esta ayuda.
  -v, --version          Muestra la versión.

Temas: ver math-lab types (álgebra superior, cálculo, geometría analítica, introducción a la programación, programación 1 y 2, y teoría musical). Dificultades: 1 (Básico), 2 (Normal), 3 (Intermedio), 4 (Difícil).
Identificador de ejercicio: tipo/dificultad/semilla, por ejemplo c-eq/2/1234.
Documentación completa: docs/headless.md`;

// ── Argumentos ────────────────────────────────────────────────────────────────

interface Args { cmd: string; pos: string[]; flags: Map<string, string[]> }

const BOOL_FLAGS = new Set(['json', 'no-state', 'help', 'version', 'reset', 'review']);
const SHORT: Record<string, string> = { h: 'help', v: 'version', t: 'type', d: 'difficulty', s: 'seed', f: 'field', j: 'json' };

function parseArgs(argv: string[]): Args {
  const pos: string[] = [];
  const flags = new Map<string, string[]>();
  const add = (k: string, v: string) => flags.set(k, [...(flags.get(k) ?? []), v]);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--') { pos.push(...argv.slice(i + 1)); break; }
    const long = /^--([a-z-]+)(?:=(.*))?$/s.exec(a);
    const short = /^-([a-z])$/.exec(a);
    if (long || short) {
      const key = long ? long[1] : SHORT[short![1]];
      if (!key) throw new UsageError(`Opción desconocida: ${a}`);
      if (BOOL_FLAGS.has(key)) { add(key, 'true'); continue; }
      const val = long?.[2] ?? argv[++i];
      if (val === undefined) throw new UsageError(`Falta el valor de --${key}`);
      add(key, val);
    } else pos.push(a);
  }
  return { cmd: pos.shift() ?? 'help', pos, flags };
}

class UsageError extends Error {}

const flag = (a: Args, k: string) => a.flags.get(k)?.at(-1);
const has = (a: Args, k: string) => a.flags.has(k);

function intFlag(a: Args, k: string): number | undefined {
  const v = flag(a, k);
  if (v === undefined) return undefined;
  if (!/^\d+$/.test(v)) throw new UsageError(`--${k} debe ser un entero no negativo`);
  return Number(v);
}

/** Extrae un id opcional al principio de los argumentos posicionales. */
function takeId(pos: string[]): string | undefined {
  return pos.length && parseExerciseId(pos[0]) ? pos.shift() : undefined;
}

/** Como takeId, pero rechaza argumentos sobrantes (comandos que sólo aceptan un id). */
function onlyId(pos: string[]): string | undefined {
  const id = takeId(pos);
  if (pos.length) throw new UsageError(`Identificador no válido "${pos[0]}". Formato: tipo/dificultad/semilla, p. ej. c-eq/2/1234.`);
  return id;
}

// ── Persistencia de la sesión ─────────────────────────────────────────────────

function statePath(a: Args, defaultOn: boolean): string | null {
  if (has(a, 'no-state')) return null;
  const explicit = flag(a, 'state') ?? process.env.MATH_LAB_STATE;
  if (explicit) return resolve(explicit);
  return defaultOn ? join(homedir(), '.math-lab', 'session.json') : null;
}

function loadSnapshot(path: string | null): Partial<SessionSnapshot> | null {
  if (!path || !existsSync(path)) return null;
  try { return JSON.parse(readFileSync(path, 'utf8')); }
  catch { process.stderr.write(`Aviso: no se pudo leer ${path}; se inicia una sesión nueva.\n`); return null; }
}

function saver(path: string | null) {
  if (!path) return undefined;
  return (s: SessionSnapshot) => {
    try {
      mkdirSync(dirname(path), { recursive: true });
      const tmp = `${path}.tmp`;
      writeFileSync(tmp, JSON.stringify(s));
      renameSync(tmp, path);                       // escritura atómica
    } catch (e) { process.stderr.write(`Aviso: no se pudo guardar la sesión: ${(e as Error).message}\n`); }
  };
}

function makeSession(a: Args, persistentByDefault: boolean): Session {
  const path = statePath(a, persistentByDefault);
  return new Session({ snapshot: loadSnapshot(path), onChange: saver(path), webBase: flag(a, 'web-url') ?? process.env.MATH_LAB_URL });
}

// ── Servidores por stdio ──────────────────────────────────────────────────────

function serveLines(onLine: (line: string) => unknown) {
  const rl = createInterface({ input: process.stdin, crlfDelay: Infinity, terminal: false });
  rl.on('line', line => {
    if (!line.trim()) return;
    const res = onLine(line);
    if (res !== null && res !== undefined) process.stdout.write(JSON.stringify(res) + '\n');
  });
  // Al cerrarse stdin, salir solo cuando stdout haya entregado todo: una respuesta de más de 64 KB
  // no cabe en el búfer del pipe y process.exit() inmediato la cortaría (y perdería las siguientes).
  // El callback de write() se llama cuando se vació todo lo escrito antes, en orden.
  rl.on('close', () => { process.stdout.write('', () => process.exit(0)); });
}

function serveMcp(session: Session) {
  const server = createMcpServer(session, { name: 'math-lab', title: 'Math Lab', version: VERSION });
  serveLines(line => {
    let msg: unknown;
    try { msg = JSON.parse(line); } catch { return { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON no válido.' } }; }
    return server.handle(msg);
  });
}

// ── Sesión interactiva ────────────────────────────────────────────────────────

async function play(session: Session, a: Args) {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: !!process.stdin.isTTY });
  // Cola de líneas: con entrada canalizada, readline emite varias líneas seguidas
  // y rl.question() perdería las que llegan antes de volver a preguntar.
  const queue: string[] = [];
  const waiting: ((l: string | null) => void)[] = [];
  let closed = false;
  rl.on('line', l => { const w = waiting.shift(); if (w) w(l); else queue.push(l); });
  rl.on('close', () => { closed = true; for (const w of waiting.splice(0)) w(null); });
  const ask = (prompt: string) => new Promise<string | null>(res => {
    if (queue.length) { res(queue.shift()!); return; }
    if (closed) { res(null); return; }
    rl.setPrompt(prompt); rl.prompt(); waiting.push(res);
  });
  const out = (s: string) => process.stdout.write(s + '\n\n');
  const params = { type: flag(a, 'type'), topic: flag(a, 'topic') as never, difficulty: intFlag(a, 'difficulty') as never };
  out('Math Lab — sesión interactiva. Escriba su respuesta o uno de estos comandos: :pista, :solucion, :nuevo, :notacion, :stats, :ayuda, :salir.');
  let view = session.newExercise({ ...params, seed: intFlag(a, 'seed') });
  out(toMarkdown('exercise.new', view));
  for (;;) {
    const line = await ask('> ');
    if (line === null) break;
    const cmd = line.trim();
    if (!cmd) continue;
    try {
      if (cmd === ':salir' || cmd === ':q') break;
      else if (cmd === ':pista' || cmd === ':p') out(toMarkdown('exercise.hint', session.hint()));
      else if (cmd === ':solucion' || cmd === ':solución' || cmd === ':s') out(toMarkdown('exercise.solution', session.solution()));
      else if (cmd === ':nuevo' || cmd === ':n') { view = session.newExercise(params); out(toMarkdown('exercise.new', view)); }
      else if (cmd === ':stats') out(toMarkdown('stats.get', session.statsView()));
      else if (cmd === ':ayuda' || cmd === ':h') out(toMarkdown('syntax.guide', session.syntaxGuide()));
      else if (cmd === ':notacion' || cmd === ':notación' || cmd === ':g') out(toMarkdown('glossary', session.glossary({ id: view.id })));
      else if (cmd.startsWith(':')) out(`Comando desconocido "${cmd}". Comandos: :pista, :solucion, :nuevo, :notacion, :stats, :ayuda, :salir.`);
      else {
        let answers: Record<string, string> | string = cmd;
        if (view.answer.fields.length > 1) {
          answers = { [view.answer.fields[0].key]: cmd };
          for (const f of view.answer.fields.slice(1)) {
            const v = await ask(`${f.key} (${f.label.replace(/\$/g, '')}): `);
            if (v === null) { rl.close(); return; }
            answers[f.key] = v;
          }
        }
        const r = session.submit(answers);
        out(toMarkdown('answer.submit', r));
        if (r.correct) { view = session.newExercise(params); out(toMarkdown('exercise.new', view)); }
      }
    } catch (e) { out(`Error: ${(e as Error).message}`); }
  }
  rl.close();
}

// ── Comandos de una sola petición ─────────────────────────────────────────────

function answersFrom(a: Args): unknown {
  const json = flag(a, 'answers');
  if (json !== undefined) {
    try { return JSON.parse(json); } catch { throw new UsageError('--answers debe ser JSON válido, p. ej. \'{"r":"2","t":"pi/3"}\''); }
  }
  const fields = a.flags.get('field');
  if (fields?.length) {
    const out: Record<string, string> = {};
    for (const f of fields) {
      const i = f.indexOf('=');
      if (i < 1) throw new UsageError(`--field debe tener la forma clave=valor (recibido "${f}")`);
      out[f.slice(0, i)] = f.slice(i + 1);
    }
    return out;
  }
  if (!a.pos.length) throw new UsageError('Falta la respuesta. Ejemplo: math-lab check "2 ± 3i"');
  return a.pos.join(' ');
}

function request(a: Args): { method: string; params: Record<string, unknown> } {
  const pos = [...a.pos];
  switch (a.cmd) {
    case 'types': case 'catalog': return { method: 'catalog', params: {} };
    case 'new': return { method: 'exercise.new', params: clean({ type: flag(a, 'type'), topic: flag(a, 'topic'), difficulty: intFlag(a, 'difficulty'), seed: intFlag(a, 'seed'), review: has(a, 'review') || undefined }) };
    case 'show': return { method: 'exercise.get', params: clean({ id: onlyId(pos) }) };
    case 'hint': return { method: 'exercise.hint', params: clean({ id: onlyId(pos), index: intFlag(a, 'index') }) };
    case 'validate': {
      const id = takeId(pos);
      if (!pos.length) throw new UsageError('Falta el valor a validar.');
      return { method: 'answer.validate', params: clean({ id, field: flag(a, 'field'), value: pos.join(' ') }) };
    }
    case 'check': case 'submit': case 'answer': {
      const id = takeId(pos);
      return { method: 'answer.submit', params: clean({ id, answers: answersFrom({ ...a, pos }) }) };
    }
    case 'solution': return { method: 'exercise.solution', params: clean({ id: onlyId(pos) }) };
    case 'stats': return { method: has(a, 'reset') ? 'stats.reset' : 'stats.get', params: {} };
    case 'syntax': return { method: 'syntax.guide', params: {} };
    case 'export': {
      if (pos.length > 1) throw new UsageError('Uso: math-lab export [ARCHIVO]');
      return { method: 'progress.export', params: {} };
    }
    case 'import': {
      const [file] = pos;
      if (!file || pos.length > 1) throw new UsageError('Uso: math-lab import ARCHIVO');
      let text: string;
      try { text = readFileSync(resolve(file), 'utf8'); } catch (e) { throw new UsageError(`No se pudo leer ${file}: ${(e as Error).message}`); }
      let data: unknown;
      try { data = JSON.parse(text); } catch { throw new UsageError(`${file} no es JSON válido.`); }
      return { method: 'progress.import', params: { data } };
    }
    case 'glossary': case 'notacion': case 'notación': {
      const [arg] = pos;
      if (pos.length > 1) throw new UsageError('Uso: math-lab glossary [ID | TEMA]');
      const topic = flag(a, 'topic');
      if (arg && arg.includes('/')) return { method: 'glossary', params: clean({ id: arg, topic }) };
      return { method: 'glossary', params: clean({ topic: arg ?? topic }) };
    }
    case 'call': {
      const [method, raw] = pos;
      if (!method) throw new UsageError('Uso: math-lab call METODO [PARAMS_JSON]');
      let params: Record<string, unknown> = {};
      if (raw) { try { params = JSON.parse(raw); } catch { throw new UsageError('PARAMS_JSON no es JSON válido.'); } }
      return { method, params };
    }
    default: throw new UsageError(`Comando desconocido "${a.cmd}". Use math-lab --help.`);
  }
}

const clean = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

// ── Principal ─────────────────────────────────────────────────────────────────

export async function main(argv: string[]): Promise<number> {
  let a: Args;
  try { a = parseArgs(argv); } catch (e) { process.stderr.write(`${(e as Error).message}\n`); return 2; }
  if (has(a, 'version')) { process.stdout.write(VERSION + '\n'); return 0; }
  if (has(a, 'help') || a.cmd === 'help') { process.stdout.write(HELP + '\n'); return 0; }

  if (a.cmd === 'rpc') { const s = makeSession(a, false); serveLines(line => handleLine(s, line)); return -1; }
  if (a.cmd === 'mcp') { serveMcp(makeSession(a, false)); return -1; }
  if (a.cmd === 'play') { await play(makeSession(a, true), a); return 0; }

  const json = has(a, 'json') || a.cmd === 'call';
  try {
    const { method, params } = request(a);
    const result = call(makeSession(a, true), method, params);
    if (method === 'progress.export') {
      const text = JSON.stringify(result, null, 2) + '\n';
      if (a.pos[0]) {
        const file = resolve(a.pos[0]);
        try { writeFileSync(file, text); } catch (e) { throw new UsageError(`No se pudo escribir ${a.pos[0]}: ${(e as Error).message}`); }
        process.stdout.write(`Progreso exportado en ${file}\n`);
      } else process.stdout.write(text);
      return 0;
    }
    process.stdout.write((json ? JSON.stringify(result, null, 2) : toMarkdown(method, result, { cli: true })) + '\n');
    return 0;
  } catch (e) {
    if (e instanceof UsageError) { process.stderr.write(`${e.message}\n`); return 2; }
    const err = e instanceof RpcError ? { code: e.code, message: e.message } : { code: -32603, message: String(e) };
    if (json) process.stdout.write(JSON.stringify({ error: err }, null, 2) + '\n');
    else process.stderr.write(`Error: ${err.message}\n`);
    return 1;
  }
}

main(process.argv.slice(2)).then(code => { if (code >= 0) process.exitCode = code; });
