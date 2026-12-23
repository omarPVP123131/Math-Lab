// Persistencia local (localStorage) con valores por defecto, migración de versiones
// anteriores y tolerancia a datos corruptos o a la falta de almacenamiento.
import { LEVELS, emptyStats, fromLegacyHistory, fromLegacyLevel, type Stats } from '../domain/practice';
import { EXAM_HISTORY_LIMIT, parseSession, type ExamRecord, type ExamSession } from '../domain/exam';
import type { CodeLang, Difficulty, NoteStyle, Topic } from '../domain/types';

export type { Stats } from '../domain/practice';
export type Theme = 'auto' | 'light' | 'dark';
/**
 * Práctica mixta: tipo de ejercicio aleatorio dentro de un tema, de todo el catálogo o, en
 * repaso ('review'), de los tipos con menor precisión.
 */
export type MixMode = 'off' | 'all' | 'review' | Topic;
/** `lang`: lenguaje en que se muestran los programas de Programación 1. */
/** `notes`: nombres de las notas en Teoría musical (Do, Re, Mi… o C, D, E…). */
export interface Prefs { theme: Theme; keyboard: boolean; difficulty: Difficulty; mix: MixMode; lang: CodeLang; notes: NoteStyle }

export const STORAGE_KEYS = { stats: 'math-lab:stats:v1', prefs: 'math-lab:prefs:v1', exam: 'math-lab:exam:v1', exams: 'math-lab:exams:v1', graph: 'math-lab:graph:v1' } as const;

/** Claves de versiones anteriores, de la más reciente a la más antigua. */
const LEGACY = {
  stats: ['algebra-lab:stats:v1', 'algebra-lab-stats-v1'],
  prefs: ['algebra-lab:prefs:v1'],
} as const;

const defaultPrefs = (): Prefs => ({ theme: 'auto', keyboard: false, difficulty: 1, mix: 'off', lang: 'c', notes: 'latin' });

/** Marca de que los niveles guardados ya están en la escala de cuatro (desde 0.35.0). */
export const LEVELS_KEY = 'math-lab:levels';
/** Guía de primeros pasos del inicio ya cerrada (0.88.0). */
export const GUIDE_KEY = 'math-lab:guide:v1';

/**
 * Hasta 0.34.0 había tres niveles (Básico, Intermedio, Avanzado), que ahora son Normal, Intermedio y Difícil
 * (2, 3 y 4): el nivel preferido y el historial suben uno, para seguir en los mismos ejercicios.
 */
export function migrateLevels() {
  if (localStorage.getItem(LEVELS_KEY) === String(LEVELS)) return;
  const prefsRaw = localStorage.getItem(STORAGE_KEYS.prefs);
  if (prefsRaw) {
    const p = JSON.parse(prefsRaw);
    if (p && typeof p === 'object') localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify({ ...p, difficulty: fromLegacyLevel(p.difficulty) }));
  }
  const statsRaw = localStorage.getItem(STORAGE_KEYS.stats);
  if (statsRaw) {
    const s = JSON.parse(statsRaw);
    if (s && typeof s === 'object' && Array.isArray(s.history)) {
      s.history = fromLegacyHistory(s.history);
      localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(s));
    }
  }
  localStorage.setItem(LEVELS_KEY, String(LEVELS));
}

/** Copia los datos de claves antiguas a las actuales (una sola vez) y elimina las antiguas. */
function migrate() {
  try {
    for (const k of ['stats', 'prefs'] as const) {
      for (const old of LEGACY[k]) {
        const v = localStorage.getItem(old);
        if (v !== null && localStorage.getItem(STORAGE_KEYS[k]) === null) localStorage.setItem(STORAGE_KEYS[k], v);
        localStorage.removeItem(old);
      }
    }
  } catch { /* sin acceso a localStorage */ }
  try { migrateLevels(); } catch { /* sin acceso a localStorage o datos ilegibles */ }
}

function read<T extends object>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    const v = raw ? JSON.parse(raw) : null;
    return v && typeof v === 'object' ? { ...fallback(), ...v } : fallback();
  } catch {
    return fallback();
  }
}
type StorageFailure = 'unavailable' | 'quota';
let onFailure: ((kind: StorageFailure) => void) | null = null;
let failureReported = false;
function report(kind: StorageFailure) {
  if (failureReported) return;
  failureReported = true;
  onFailure?.(kind);
}

function write(key: string, v: unknown) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {
    // Modo privado, almacenamiento bloqueado o cuota llena: la aplicación sigue funcionando sin guardar.
    report((e as DOMException)?.name === 'QuotaExceededError' ? 'quota' : 'unavailable');
  }
}

/** ¿Se puede escribir en localStorage? */
function probe(): boolean {
  try {
    const k = 'math-lab:probe';
    localStorage.setItem(k, '1'); localStorage.removeItem(k);
    return true;
  } catch { return false; }
}

let migrated = false;
const ensureMigrated = () => { if (!migrated) { migrate(); migrated = true; } };

export const storage = {
  /**
   * Registra un aviso para el primer fallo de escritura (se notifica una sola vez por sesión).
   * Si el almacenamiento ya no está disponible al registrarlo, se notifica de inmediato.
   */
  onFailure(cb: (kind: StorageFailure) => void) {
    onFailure = cb;
    if (!probe()) report('unavailable');
  },
  loadStats: (): Stats => { ensureMigrated(); const s = read(STORAGE_KEYS.stats, emptyStats); return { ...s, history: Array.isArray(s.history) ? s.history : [] }; },
  saveStats: (s: Stats) => write(STORAGE_KEYS.stats, s),
  /** Sustituye las estadísticas guardadas (importación de un archivo de progreso). */
  replaceStats: (s: Stats): Stats => { write(STORAGE_KEYS.stats, s); return s; },
  resetStats: (): Stats => { const s = emptyStats(); write(STORAGE_KEYS.stats, s); return s; },
  loadPrefs: (): Prefs => { ensureMigrated(); return read(STORAGE_KEYS.prefs, defaultPrefs); },
  savePrefs: (p: Prefs) => write(STORAGE_KEYS.prefs, p),
  /** Simulacro en curso o el último entregado (null si no hay o no es válido en esta versión). */
  loadExam: (): ExamSession | null => {
    try { const raw = localStorage.getItem(STORAGE_KEYS.exam); return raw ? parseSession(JSON.parse(raw)) : null; } catch { return null; }
  },
  saveExam: (s: ExamSession | null) => {
    if (s) write(STORAGE_KEYS.exam, s);
    else try { localStorage.removeItem(STORAGE_KEYS.exam); } catch { /* sin acceso */ }
  },
  /** Simulacros entregados, del más reciente al más antiguo. */
  loadExamHistory: (): ExamRecord[] => {
    try {
      const v: unknown = JSON.parse(localStorage.getItem(STORAGE_KEYS.exams) ?? '[]');
      return Array.isArray(v) ? v.filter((r): r is ExamRecord => !!r && typeof r === 'object' && typeof (r as ExamRecord).key === 'string' && typeof (r as ExamRecord).grade === 'number') : [];
    } catch { return []; }
  },
  /** Lo último que se escribió en la graficadora (renglones y vista). */
  loadGraph: (): { lines: string[]; dim?: 2 | 3 } | null => {
    try {
      const v = JSON.parse(localStorage.getItem(STORAGE_KEYS.graph) ?? 'null') as { lines?: unknown; dim?: unknown } | null;
      if (!v || !Array.isArray(v.lines)) return null;
      return { lines: v.lines.filter((l): l is string => typeof l === 'string').slice(0, 200), ...(v.dim === 2 || v.dim === 3 ? { dim: v.dim } : {}) };
    } catch { return null; }
  },
  saveGraph: (g: { lines: string[]; dim?: 2 | 3 }) => write(STORAGE_KEYS.graph, g),
  /** ¿Ya se cerró la guía de primeros pasos? */
  guideClosed: (): boolean => { try { return localStorage.getItem(GUIDE_KEY) === '1'; } catch { return false; } },
  closeGuide: () => { try { localStorage.setItem(GUIDE_KEY, '1'); } catch { /* sin acceso: vuelve a mostrarse */ } },
  addExamRecord: (r: ExamRecord): ExamRecord[] => {
    const list = [r, ...storage.loadExamHistory().filter(x => !(x.key === r.key && x.at === r.at))].slice(0, EXAM_HISTORY_LIMIT);
    write(STORAGE_KEYS.exams, list);
    return list;
  },
};
