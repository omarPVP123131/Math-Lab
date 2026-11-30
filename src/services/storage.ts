// Persistencia local (localStorage) con valores por defecto y tolerancia a datos corruptos.

export interface TypeStats { a: number; s: number }
export interface Stats { attempted: number; solved: number; streak: number; best: number; perType: Record<string, TypeStats> }
export type Theme = 'auto' | 'light' | 'dark';
export interface Prefs { theme: Theme; keyboard: boolean; difficulty: 1 | 2 | 3 }

const KEYS = { stats: 'algebra-lab:stats:v1', prefs: 'algebra-lab:prefs:v1' } as const;

const LEGACY_STATS_KEY = 'algebra-lab-stats-v1'; // v0.1.0

/** Migra las estadísticas guardadas por v0.1.0 a la nueva clave (una sola vez). */
function migrate() {
  try {
    const old = localStorage.getItem(LEGACY_STATS_KEY);
    if (old && !localStorage.getItem(KEYS.stats)) localStorage.setItem(KEYS.stats, old);
    if (old) localStorage.removeItem(LEGACY_STATS_KEY);
  } catch { /* sin acceso a localStorage */ }
}

const emptyStats = (): Stats => ({ attempted: 0, solved: 0, streak: 0, best: 0, perType: {} });
const defaultPrefs = (): Prefs => ({ theme: 'auto', keyboard: false, difficulty: 1 });

function read<T extends object>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback(), ...JSON.parse(raw) } : fallback();
  } catch {
    return fallback();
  }
}
function write(key: string, v: unknown) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* modo privado o cuota llena: ignorar */ }
}

export const storage = {
  loadStats: () => { migrate(); return read(KEYS.stats, emptyStats); },
  saveStats: (s: Stats) => write(KEYS.stats, s),
  resetStats: (): Stats => { const s = emptyStats(); write(KEYS.stats, s); return s; },
  loadPrefs: () => read(KEYS.prefs, defaultPrefs),
  savePrefs: (p: Prefs) => write(KEYS.prefs, p),
};
