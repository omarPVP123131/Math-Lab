// Simulacro de examen: configuración, dirección compartible, plan de preguntas, sesión y calificación.
// Módulo puro (sin DOM ni almacenamiento): lo usan la interfaz, el modo sin interfaz y las pruebas.
// Un simulacro es determinista: la misma configuración (con su semilla) da las mismas preguntas.
import { CATALOG } from './catalog';
import { Rng } from './rng';
import { AREA_SLUG, AREA_TOPICS, areaAvailable, areaBySlug, type Area, type Difficulty, type GeneratorInfo, type Topic } from './types';
import type { Outcome } from './practice';

/** Nivel del simulacro: una dificultad fija o mixto (15 % Básico, 35 % Normal, 30 % Intermedio, 20 % Difícil). */
export type ExamLevel = Difficulty | 'mix';

export interface ExamConfig {
  area: Area;
  /** temas incluidos, en el orden del programa */
  topics: Topic[];
  /** número de preguntas */
  n: number;
  level: ExamLevel;
  /** duración en minutos; 0 = sin límite de tiempo */
  minutes: number;
  seed: number;
}

export const EXAM_SIZES = [5, 8, 10, 12, 15, 20] as const;
export const EXAM_MINUTES = [0, 30, 45, 60, 90, 120, 180] as const;
export const EXAM_MIN_N = 1;
export const EXAM_MAX_N = 30;
/** Calificación mínima aprobatoria (escala de 0 a 10). */
export const PASSING_GRADE = 6;

// «avanzado» es el nombre anterior (hasta 0.34.0) de «dificil», para que los enlaces viejos sigan sirviendo.
const LEVEL_SLUG: Record<string, ExamLevel> = { basico: 1, normal: 2, intermedio: 3, dificil: 4, avanzado: 4, mixto: 'mix' };
const levelSlug = (l: ExamLevel) => (l === 'mix' ? 'mixto' : (['', 'basico', 'normal', 'intermedio', 'dificil'] as const)[l]);
export const LEVEL_LABEL: Record<string, string> = { 1: 'Básico', 2: 'Normal', 3: 'Intermedio', 4: 'Difícil', mix: 'Mixto' };

/**
 * Minutos sugeridos: unos 6 por pregunta (8 en Programación, donde hay que leer o escribir código; 12 en Geometría
 * analítica, cuyas preguntas tienen varios incisos), redondeados a 15.
 */
export function suggestedMinutes(area: Area, n: number): number {
  const per = area === 'programming' || area === 'prog2' || area === 'prog3' ? 8 : area === 'geometry' ? 12 : 6;
  return Math.max(15, Math.round((n * per) / 15) * 15);
}

/** Configuración por omisión de una materia: todos sus temas, 8 preguntas, nivel mixto. */
export function defaultConfig(area: Area, seed: number): ExamConfig {
  return { area, topics: [...AREA_TOPICS[area]], n: 8, level: 'mix', minutes: suggestedMinutes(area, 8), seed };
}

// ── Dirección ─────────────────────────────────────────────────────────────────

/**
 * Parte de la dirección tras «#simulacro/»: «calculo?temas=limits,derivatives&n=8&nivel=mixto&min=45&semilla=123».
 * Los temas se omiten si son todos los de la materia.
 */
export function encodeExam(c: ExamConfig): string {
  const all = AREA_TOPICS[c.area];
  const q = new URLSearchParams();
  if (c.topics.length !== all.length) q.set('temas', c.topics.join(','));
  q.set('n', String(c.n));
  q.set('nivel', levelSlug(c.level));
  q.set('min', String(c.minutes));
  q.set('semilla', String(c.seed));
  return `${AREA_SLUG[c.area]}?${q.toString().replace(/%2C/g, ',')}`;
}

/**
 * Interpreta la parte de la dirección tras «#simulacro/». Devuelve null si no hay materia válida
 * (la página de configuración). Los valores no válidos se sustituyen por los de omisión, y se
 * indica en `fixed` para avisar.
 */
export function parseExam(path: string): { config: ExamConfig; fixed: boolean } | null {
  const [slug, query = ''] = path.split('?');
  const area = areaBySlug(slug.replace(/\/+$/, ''));
  if (!area || !areaAvailable(area)) return null;
  const q = new URLSearchParams(query);
  let fixed = false;
  const all = AREA_TOPICS[area];
  const wanted = (q.get('temas') ?? '').split(',').filter(Boolean);
  let topics = all.filter(t => wanted.includes(t));
  if (q.has('temas') && topics.length !== wanted.length) fixed = true;
  if (!topics.length) { if (q.has('temas')) fixed = true; topics = [...all]; }
  const int = (k: string, lo: number, hi: number, dflt: number) => {
    const s = q.get(k);
    if (s === null) return dflt;
    const v = Number(s);
    if (!/^\d{1,15}$/.test(s) || v < lo || v > hi) { fixed = true; return dflt; }
    return v;
  };
  const n = int('n', EXAM_MIN_N, EXAM_MAX_N, 8);
  const lv = q.get('nivel');
  const level: ExamLevel = lv === null ? 'mix' : LEVEL_SLUG[lv] ?? (fixed = true, 'mix');
  const minutes = int('min', 0, 600, suggestedMinutes(area, n));
  const seed = int('semilla', 0, 999_999_999_999_999, 1);
  if (!q.has('semilla')) fixed = true;
  return { config: { area, topics, n, level, minutes, seed }, fixed };
}

// ── Plan de preguntas ─────────────────────────────────────────────────────────

export interface ExamItem { type: string; topic: Topic; difficulty: Difficulty; seed: number }

/**
 * Dificultades de un simulacro mixto, como en un examen real: 15 % básico, 35 % normal, 30 % intermedio y 20 %
 * difícil (redondeados; al menos una normal).
 */
function mixedLevels(n: number, r: Rng): Difficulty[] {
  const d1 = Math.round(n * 0.15), d3 = Math.round(n * 0.3), d4 = Math.round(n * 0.2);
  const d2 = Math.max(0, n - d1 - d3 - d4);
  const all = [...Array<Difficulty>(d1).fill(1), ...Array<Difficulty>(d2).fill(2), ...Array<Difficulty>(d3).fill(3), ...Array<Difficulty>(d4).fill(4)].slice(0, n);
  return r.shuffle(all);
}

/**
 * Elige las preguntas: reparte n entre los temas (lo que sobra, a temas al azar), toma tipos
 * distintos dentro de cada tema (se repiten solo si el tema tiene menos tipos que preguntas) y las
 * ordena como en un examen real: por tema, en el orden del programa, y dentro de cada tema en el
 * orden del catálogo.
 */
export function planExam(c: ExamConfig, catalog: readonly GeneratorInfo[] = CATALOG): ExamItem[] {
  const r = new Rng(c.seed ^ 0x51a7c0de);
  const topics = AREA_TOPICS[c.area].filter(t => c.topics.includes(t) && catalog.some(g => g.topic === t));
  if (!topics.length) return [];
  const count = new Map<Topic, number>();
  if (c.n < topics.length) for (const t of r.sample(topics, c.n)) count.set(t, 1);
  else {
    const base = Math.floor(c.n / topics.length);
    for (const t of topics) count.set(t, base);
    for (const t of r.sample(topics, c.n - base * topics.length)) count.set(t, base + 1);
  }
  const levels = c.level === 'mix' ? mixedLevels(c.n, r) : Array<Difficulty>(c.n).fill(c.level);
  const picked: { g: GeneratorInfo; idx: number }[] = [];
  for (const t of topics) {
    const k = count.get(t) ?? 0;
    if (!k) continue;
    const types = catalog.filter(g => g.topic === t);
    const order = r.shuffle(types);
    for (let i = 0; i < k; i++) picked.push({ g: order[i % order.length], idx: types.indexOf(order[i % order.length]) * 100 + Math.floor(i / order.length) });
  }
  const topicIdx = (t: Topic) => topics.indexOf(t);
  picked.sort((a, b) => topicIdx(a.g.topic) - topicIdx(b.g.topic) || a.idx - b.idx);
  return picked.map((p, i) => ({ type: p.g.id, topic: p.g.topic, difficulty: levels[i], seed: r.int(1, 999_999_999) }));
}

// ── Sesión ────────────────────────────────────────────────────────────────────

/** Respuesta guardada: lo que se califica (`inputs`) y lo que se escribió tal cual, para volver a mostrarlo (`raw`). */
export interface ExamAnswer { inputs: Record<string, string>; raw: Record<string, string> }
export type MarkStatus = Outcome | 'blank';
export interface ExamMark { status: MarkStatus; message: string }

export interface ExamSession {
  /** encodeExam(config): identifica el simulacro */
  key: string;
  config: ExamConfig;
  items: ExamItem[];
  startedAt: number;
  /** marca de tiempo en que se entrega solo; null si no hay límite */
  deadline: number | null;
  current: number;
  flagged: number[];
  answers: (ExamAnswer | null)[];
  finishedAt: number | null;
  /** por qué terminó: entregado por el alumno o se acabó el tiempo */
  reason: 'submitted' | 'time' | null;
  marks: ExamMark[] | null;
}

export function startSession(c: ExamConfig, now: number, catalog: readonly GeneratorInfo[] = CATALOG): ExamSession {
  const items = planExam(c, catalog);
  return {
    key: encodeExam(c), config: c, items, startedAt: now,
    deadline: c.minutes > 0 ? now + c.minutes * 60_000 : null,
    current: 0, flagged: [], answers: items.map(() => null), finishedAt: null, reason: null, marks: null,
  };
}

/** Una respuesta está en blanco si todos sus campos están vacíos (el lenguaje elegido no cuenta). */
export function isBlank(inputs: Record<string, string> | null | undefined): boolean {
  return !inputs || Object.entries(inputs).every(([k, v]) => k === 'lang' || !v || !v.trim());
}

export function recordAnswer(s: ExamSession, i: number, a: ExamAnswer | null): ExamSession {
  if (s.finishedAt !== null || i < 0 || i >= s.items.length) return s;
  const answers = [...s.answers];
  answers[i] = a && !isBlank(a.inputs) ? a : null;
  return { ...s, answers };
}

export const goTo = (s: ExamSession, i: number): ExamSession => (i < 0 || i >= s.items.length || i === s.current ? s : { ...s, current: i });

export function toggleFlag(s: ExamSession, i: number): ExamSession {
  if (s.finishedAt !== null) return s;
  const flagged = s.flagged.includes(i) ? s.flagged.filter(x => x !== i) : [...s.flagged, i].sort((a, b) => a - b);
  return { ...s, flagged };
}

/** Milisegundos que quedan (Infinity sin límite; 0 si ya pasó la hora). */
export const remainingMs = (s: ExamSession, now: number): number => (s.deadline === null ? Infinity : Math.max(0, s.deadline - now));
export const timeIsUp = (s: ExamSession, now: number): boolean => s.finishedAt === null && s.deadline !== null && now >= s.deadline;

/**
 * Entrega el simulacro: califica cada respuesta con `grade` (las que están en blanco valen 0).
 * `grade` recibe el índice y las entradas y devuelve el resultado del verificador.
 */
export function finishSession(s: ExamSession, grade: (i: number, inputs: Record<string, string>) => { status: Outcome; message: string }, now: number, reason: 'submitted' | 'time'): ExamSession {
  if (s.finishedAt !== null) return s;
  const marks: ExamMark[] = s.items.map((_, i) => {
    const a = s.answers[i];
    if (!a || isBlank(a.inputs)) return { status: 'blank', message: 'Sin respuesta.' };
    try { return grade(i, a.inputs); } catch { return { status: 'error', message: 'No se pudo calificar esta respuesta.' }; }
  });
  // Al acabarse el tiempo se entrega a la hora límite, aunque la página se abra después.
  const end = reason === 'time' && s.deadline !== null ? Math.min(now, s.deadline) : now;
  return { ...s, finishedAt: end, reason, marks };
}

// ── Calificación ──────────────────────────────────────────────────────────────

/** Puntos de una pregunta: correcta 1, parcial ½; incorrecta, con error de escritura o en blanco, 0. */
export const markPoints = (m: ExamMark): number => (m.status === 'correct' ? 1 : m.status === 'partial' ? 0.5 : 0);

export interface ExamScore {
  points: number;
  max: number;
  /** calificación de 0 a 10 con un decimal */
  grade: number;
  passed: boolean;
  counts: Record<MarkStatus, number>;
  byTopic: { topic: Topic; points: number; max: number }[];
}

export function scoreExam(items: readonly ExamItem[], marks: readonly ExamMark[]): ExamScore {
  const counts: Record<MarkStatus, number> = { correct: 0, partial: 0, wrong: 0, error: 0, blank: 0 };
  const topics = new Map<Topic, { points: number; max: number }>();
  let points = 0;
  items.forEach((it, i) => {
    const m = marks[i] ?? { status: 'blank', message: '' };
    counts[m.status]++;
    const p = markPoints(m);
    points += p;
    const t = topics.get(it.topic) ?? { points: 0, max: 0 };
    topics.set(it.topic, { points: t.points + p, max: t.max + 1 });
  });
  const max = items.length;
  const grade = max ? Math.round((points / max) * 100) / 10 : 0;
  return { points, max, grade, passed: grade >= PASSING_GRADE, counts, byTopic: [...topics].map(([topic, v]) => ({ topic, ...v })) };
}

/** «7.5», «10», «0» (la calificación con un decimal, sin «.0»). */
export const formatGrade = (g: number): string => (Number.isInteger(g) ? String(g) : g.toFixed(1));

/** «1 h 05 min», «12:07» (mm:ss) para el reloj. */
export function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** «25 min», «1 h 10 min», «menos de un minuto». */
export function formatDuration(ms: number): string {
  if (ms < 60_000) return 'menos de un minuto';
  const min = Math.round(ms / 60_000);
  const h = Math.floor(min / 60), m = min % 60;
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`;
}

// ── Historial ─────────────────────────────────────────────────────────────────

export interface ExamRecord { key: string; area: Area; n: number; grade: number; points: number; at: number; usedMs: number; reason: 'submitted' | 'time' }
export const EXAM_HISTORY_LIMIT = 20;

export function examRecord(s: ExamSession): ExamRecord | null {
  if (s.finishedAt === null || !s.marks) return null;
  const sc = scoreExam(s.items, s.marks);
  return { key: s.key, area: s.config.area, n: s.items.length, grade: sc.grade, points: sc.points, at: s.finishedAt, usedMs: s.finishedAt - s.startedAt, reason: s.reason ?? 'submitted' };
}

/** Valida una sesión leída del almacenamiento (puede venir de otra versión o estar dañada). */
export function parseSession(v: unknown): ExamSession | null {
  if (!v || typeof v !== 'object') return null;
  const s = v as ExamSession;
  if (typeof s.key !== 'string' || !Array.isArray(s.items) || !Array.isArray(s.answers) || s.items.length !== s.answers.length) return null;
  const parsed = parseExam(s.key);
  if (!parsed || parsed.fixed || typeof s.startedAt !== 'number') return null;
  // Las preguntas se vuelven a planear: si el catálogo cambió (versión nueva), la sesión no sirve.
  const items = planExam(parsed.config);
  if (items.length !== s.items.length || items.some((it, i) => it.type !== s.items[i]?.type || it.seed !== s.items[i]?.seed || it.difficulty !== s.items[i]?.difficulty)) return null;
  return {
    key: s.key, config: parsed.config, items, startedAt: s.startedAt,
    deadline: typeof s.deadline === 'number' ? s.deadline : null,
    current: Number.isInteger(s.current) && s.current >= 0 && s.current < items.length ? s.current : 0,
    flagged: Array.isArray(s.flagged) ? s.flagged.filter(i => Number.isInteger(i) && i >= 0 && i < items.length) : [],
    answers: s.answers.map(a => (a && typeof a === 'object' && a.inputs && a.raw ? { inputs: { ...a.inputs }, raw: { ...a.raw } } : null)),
    finishedAt: typeof s.finishedAt === 'number' ? s.finishedAt : null,
    reason: s.reason === 'time' || s.reason === 'submitted' ? s.reason : null,
    marks: Array.isArray(s.marks) && s.marks.length === items.length ? s.marks.map(m => ({ status: m.status, message: String(m.message ?? '') })) : null,
  };
}
