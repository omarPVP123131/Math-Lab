// Reglas de práctica: intentos, rachas, estadísticas e historial.
// Funciones puras compartidas por la interfaz web y por el modo sin interfaz.
import type { Difficulty, Exercise } from './types';

/** Resultado de calificar una respuesta. */
export type Outcome = 'correct' | 'partial' | 'wrong' | 'error';

export interface TypeStats { /** intentados */ a: number; /** resueltos */ s: number; /** pistas vistas (desde la 0.6.2) */ h?: number }

export interface HistoryEntry {
  /** identificador `tipo/dificultad/semilla` */
  id: string;
  type: string;
  difficulty: Difficulty;
  /** estado final conocido del ejercicio */
  result: 'solved' | 'revealed' | 'attempted';
  /** respuestas calificadas (sin contar errores de sintaxis) */
  tries: number;
  hints: number;
  /** marca de tiempo (ms) de la última actividad */
  at: number;
}

export interface Stats {
  attempted: number;
  solved: number;
  streak: number;
  best: number;
  perType: Record<string, TypeStats>;
  history: HistoryEntry[];
}

export interface Attempt {
  /** ya contó como intento en las estadísticas */
  counted: boolean;
  /** resuelto correctamente sin haber visto la solución */
  solved: boolean;
  /** se mostró la solución */
  revealed: boolean;
  hintsShown: number;
  tries: number;
}

export const HISTORY_LIMIT = 50;

export const emptyStats = (): Stats => ({ attempted: 0, solved: 0, streak: 0, best: 0, perType: {}, history: [] });
export const freshAttempt = (): Attempt => ({ counted: false, solved: false, revealed: false, hintsShown: 0, tries: 0 });

// ── Identificadores ───────────────────────────────────────────────────────────

export interface ExerciseRef { type: string; difficulty: Difficulty; seed: number }

export const exerciseId = (r: ExerciseRef): string => `${r.type}/${r.difficulty}/${r.seed}`;

/**
 * Datos anteriores a la versión 0.35.0 (tres niveles: 1 Básico, 2 Intermedio, 3 Avanzado): esos niveles son hoy
 * Normal, Intermedio y Difícil, así que su dificultad sube uno. `LEVELS` marca los datos ya convertidos.
 */
export const LEVELS = 4;
/** Dificultad de un dato de tres niveles en la escala de cuatro. */
export const fromLegacyLevel = (d: unknown): unknown => (d === 1 || d === 2 || d === 3 ? d + 1 : d);
/** Identificador `tipo/d/semilla` de tres niveles en la escala de cuatro (otros textos no cambian). */
export const fromLegacyId = (id: unknown): unknown =>
  typeof id === 'string' ? id.replace(/^(#?[a-z][a-z0-9-]*)\/([123])\//, (_, t: string, d: string) => `${t}/${Number(d) + 1}/`) : id;
/** Historial de tres niveles en la escala de cuatro (entradas desconocidas se dejan igual). */
export function fromLegacyHistory(history: unknown): unknown {
  if (!Array.isArray(history)) return history;
  return history.map(e => (e && typeof e === 'object' ? { ...e, id: fromLegacyId(e.id), difficulty: fromLegacyLevel(e.difficulty) } : e));
}

/** Interpreta `tipo/dificultad/semilla` (admite un `#` inicial). Devuelve null si no es válido. */
export function parseExerciseId(id: string): ExerciseRef | null {
  const m = /^#?([a-z][a-z0-9-]*)\/([1-4])\/(\d{1,15})$/.exec(id.trim());
  return m ? { type: m[1], difficulty: Number(m[2]) as Difficulty, seed: Number(m[3]) } : null;
}

// ── Transiciones ──────────────────────────────────────────────────────────────

export interface PracticeState { stats: Stats; attempt: Attempt }

function upsertHistory(stats: Stats, ex: Exercise, attempt: Attempt, now: number): HistoryEntry[] {
  const id = exerciseId({ type: ex.type, difficulty: ex.difficulty, seed: ex.seed });
  const entry: HistoryEntry = {
    id, type: ex.type, difficulty: ex.difficulty,
    result: attempt.solved ? 'solved' : attempt.revealed ? 'revealed' : 'attempted',
    tries: attempt.tries, hints: attempt.hintsShown, at: now,
  };
  return [entry, ...(stats.history ?? []).filter(h => h.id !== id)].slice(0, HISTORY_LIMIT);
}

function count(s: PracticeState, ex: Exercise): PracticeState {
  if (s.attempt.counted) return s;
  const pt = s.stats.perType[ex.type] ?? { a: 0, s: 0 };
  return {
    attempt: { ...s.attempt, counted: true },
    stats: { ...s.stats, attempted: s.stats.attempted + 1, perType: { ...s.stats.perType, [ex.type]: { ...pt, a: pt.a + 1 } } },
  };
}

/**
 * Registra una respuesta calificada. Los errores de sintaxis no cuentan como intento.
 * Resolver tras ver la solución no suma a las estadísticas; una respuesta incorrecta rompe la racha.
 */
export function applySubmit(state: PracticeState, ex: Exercise, outcome: Outcome, now = Date.now()): PracticeState {
  if (outcome === 'error') return state;
  let { stats, attempt } = count(state, ex);
  attempt = { ...attempt, tries: attempt.tries + 1 };
  if (outcome === 'correct' && !attempt.solved && !attempt.revealed) {
    const pt = stats.perType[ex.type] ?? { a: 0, s: 0 };
    const streak = stats.streak + 1;
    stats = { ...stats, solved: stats.solved + 1, streak, best: Math.max(stats.best, streak), perType: { ...stats.perType, [ex.type]: { ...pt, s: pt.s + 1 } } };
    attempt = { ...attempt, solved: true };
  } else if (outcome === 'wrong') {
    stats = { ...stats, streak: 0 };
  }
  return { attempt, stats: { ...stats, history: upsertHistory(stats, ex, attempt, now) } };
}

/** Registra que se mostró la solución: cuenta como intento y, si no estaba resuelto, rompe la racha. */
export function applyReveal(state: PracticeState, ex: Exercise, now = Date.now()): PracticeState {
  if (state.attempt.revealed) return state;
  let { stats, attempt } = count(state, ex);
  attempt = { ...attempt, revealed: true };
  if (!attempt.solved) stats = { ...stats, streak: 0 };
  return { attempt, stats: { ...stats, history: upsertHistory(stats, ex, attempt, now) } };
}

/**
 * Avanza una pista: la suma a las pistas del tipo y, si el ejercicio ya está en el historial
 * (se respondió o se vio la solución), actualiza allí el número de pistas. Ver una pista no cuenta
 * como intento. Devuelve el mismo estado si ya no quedan pistas.
 */
export function applyHint(state: PracticeState, ex: Exercise, now = Date.now()): PracticeState {
  const { attempt, stats } = state;
  if (attempt.hintsShown >= ex.hints.length) return state;
  const next = { ...attempt, hintsShown: attempt.hintsShown + 1 };
  const pt = stats.perType[ex.type] ?? { a: 0, s: 0 };
  let updated: Stats = { ...stats, perType: { ...stats.perType, [ex.type]: { ...pt, h: (pt.h ?? 0) + 1 } } };
  const id = exerciseId({ type: ex.type, difficulty: ex.difficulty, seed: ex.seed });
  if (stats.history.some(h => h.id === id)) updated = { ...updated, history: upsertHistory(updated, ex, next, now) };
  return { attempt: next, stats: updated };
}

/** Precisión en porcentaje entero (0 si no hay intentos). */
export const accuracy = (t: { a: number; s: number } | { attempted: number; solved: number }): number => {
  const [a, s] = 'a' in t ? [t.a, t.s] : [t.attempted, t.solved];
  return a ? Math.round((100 * s) / a) : 0;
};
