// Exportación, importación y repaso del progreso.
// Funciones puras compartidas por la interfaz web y por el modo sin interfaz: un archivo exportado
// en el navegador se puede importar en la terminal y al revés.
import { infoById } from './catalog';
import type { Difficulty } from './types';
import { HISTORY_LIMIT, LEVELS, accuracy, emptyStats, fromLegacyHistory, parseExerciseId, type HistoryEntry, type Stats, type TypeStats } from './practice';

/** Versión del formato del archivo de progreso. Se incrementa solo con cambios incompatibles. */
export const PROGRESS_FORMAT = 1;

/** Archivo de progreso exportado. */
export interface ProgressFile {
  app: 'math-lab';
  format: typeof PROGRESS_FORMAT;
  /** versión de Math Lab que creó el archivo (informativa) */
  version: string;
  /** niveles de dificultad de los datos; sin este campo, el archivo es anterior a la 0.35.0 (tres niveles) */
  levels: typeof LEVELS;
  /** fecha de exportación (ISO 8601) */
  exportedAt: string;
  stats: Stats;
}

export function exportProgress(stats: Stats, version: string, now = Date.now()): ProgressFile {
  return { app: 'math-lab', format: PROGRESS_FORMAT, version, levels: LEVELS, exportedAt: new Date(now).toISOString(), stats };
}

/** Nombre de archivo sugerido: math-lab-progreso-AAAA-MM-DD.json (fecha local). */
export function progressFileName(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `math-lab-progreso-${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}.json`;
}

export type ImportResult =
  | { ok: true; stats: Stats; exportedAt: string | null; /** entradas descartadas por no ser válidas */ ignored: number }
  | { ok: false; error: string };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const nat = (v: unknown): number | null => (Number.isSafeInteger(v) && (v as number) >= 0 ? (v as number) : null);
const TYPE_ID = /^[a-z][a-z0-9-]{0,40}$/;
const RESULTS: readonly HistoryEntry['result'][] = ['solved', 'revealed', 'attempted'];

/**
 * Interpreta un archivo de progreso (texto JSON u objeto ya leído) y devuelve estadísticas
 * saneadas. Acepta el archivo exportado por la web o por la terminal, el archivo de sesión de la
 * terminal (`session.json`) y el contenido guardado en el navegador. Los totales deben ser válidos;
 * las entradas sueltas que no lo sean (un tipo o un registro del historial dañado) se descartan.
 */
export function parseProgress(input: unknown): ImportResult {
  let data = input;
  if (typeof input === 'string') {
    try { data = JSON.parse(input); } catch { return { ok: false, error: 'El archivo no es JSON válido.' }; }
  }
  if (!isObj(data)) return { ok: false, error: 'El archivo no contiene progreso de Math Lab.' };

  let raw: unknown;
  let exportedAt: string | null = null;
  if (data.app === 'math-lab') {
    const format = nat(data.format);
    if (format === null) return { ok: false, error: 'El archivo no indica un formato válido.' };
    if (format > PROGRESS_FORMAT) return { ok: false, error: `El archivo se creó con una versión más reciente de Math Lab (formato ${format}). Actualice la aplicación para importarlo.` };
    raw = data.stats;
    if (typeof data.exportedAt === 'string' && !Number.isNaN(Date.parse(data.exportedAt))) exportedAt = data.exportedAt;
  } else if (isObj(data.stats) && data.version === 1) {
    raw = data.stats;                                   // archivo de sesión de la terminal
  } else if ('perType' in data && 'attempted' in data) {
    raw = data;                                         // estadísticas sin envoltorio
  } else {
    return { ok: false, error: 'El archivo no contiene progreso de Math Lab.' };
  }
  if (!isObj(raw)) return { ok: false, error: 'El archivo no contiene estadísticas.' };
  // Archivos de Math Lab y sesiones de la terminal anteriores a los cuatro niveles (sin `levels`): su historial sube
  // un nivel. Las estadísticas sin envoltorio no dicen de qué versión son y se toman como están.
  const legacy = raw !== data && data.levels !== LEVELS;

  const totals = (['attempted', 'solved', 'streak', 'best'] as const).map(k => nat(raw[k]));
  if (totals.some(t => t === null)) return { ok: false, error: 'Los totales del archivo no son válidos.' };
  const [attempted, solved0, streak, best0] = totals as number[];
  const solved = Math.min(solved0, attempted);
  let ignored = 0;

  const perType: Record<string, TypeStats> = {};
  if (isObj(raw.perType)) {
    for (const [id, t] of Object.entries(raw.perType)) {
      const a = isObj(t) ? nat(t.a) : null;
      const s = isObj(t) ? nat(t.s) : null;
      const h = isObj(t) && t.h !== undefined ? nat(t.h) : 0;
      if (!TYPE_ID.test(id) || a === null || s === null || h === null) { ignored++; continue; }
      perType[id] = h ? { a, s: Math.min(s, a), h } : { a, s: Math.min(s, a) };
    }
  } else if (raw.perType !== undefined) ignored++;

  const seen = new Set<string>();
  const history: HistoryEntry[] = [];
  const hist = legacy ? fromLegacyHistory(raw.history) : raw.history;
  const entries = Array.isArray(hist) ? hist : [];
  for (const e of entries) {
    const ref = isObj(e) && typeof e.id === 'string' ? parseExerciseId(e.id) : null;
    const tries = isObj(e) ? nat(e.tries) : null;
    const hints = isObj(e) ? nat(e.hints) : null;
    const at = isObj(e) && typeof e.at === 'number' && Number.isFinite(e.at) && e.at > 0 ? e.at : null;
    const result = isObj(e) && RESULTS.includes(e.result as HistoryEntry['result']) ? (e.result as HistoryEntry['result']) : null;
    if (!ref || tries === null || hints === null || at === null || !result) { ignored++; continue; }
    const id = `${ref.type}/${ref.difficulty}/${ref.seed}`;
    if (seen.has(id)) continue;
    seen.add(id);
    history.push({ id, type: ref.type, difficulty: ref.difficulty as Difficulty, result, tries, hints, at });
  }
  history.sort((x, y) => y.at - x.at);

  return {
    ok: true,
    exportedAt,
    ignored,
    stats: { ...emptyStats(), attempted, solved, streak, best: Math.max(best0, streak), perType, history: history.slice(0, HISTORY_LIMIT) },
  };
}

// ── Repaso ────────────────────────────────────────────────────────────────────

export interface ReviewItem { type: string; attempted: number; solved: number; accuracy: number; hints: number }

/** Intentos mínimos para que un tipo entre en el repaso (con uno solo no hay tendencia). */
export const REVIEW_MIN_ATTEMPTS = 2;
/** Un tipo entra en el repaso si su precisión es menor que este porcentaje. */
export const REVIEW_MAX_ACCURACY = 80;

/**
 * Tipos de ejercicio que conviene repasar: al menos `REVIEW_MIN_ATTEMPTS` intentos y precisión
 * menor que `REVIEW_MAX_ACCURACY` %. Primero los de menor precisión; a igualdad, los de más fallos
 * y después los que han necesitado más pistas. Solo tipos que existen en esta versión.
 */
export function reviewCandidates(stats: Stats, limit = 3): ReviewItem[] {
  return Object.entries(stats.perType)
    .filter(([id, t]) => infoById(id) && t.a >= REVIEW_MIN_ATTEMPTS && accuracy(t) < REVIEW_MAX_ACCURACY)
    .map(([type, t]) => ({ type, attempted: t.a, solved: t.s, accuracy: accuracy(t), hints: t.h ?? 0 }))
    .sort((x, y) => x.accuracy - y.accuracy || (y.attempted - y.solved) - (x.attempted - x.solved) || y.hints - x.hints || x.type.localeCompare(y.type))
    .slice(0, limit);
}
