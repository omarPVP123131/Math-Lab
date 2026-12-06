// Sesión de práctica sin interfaz: ejercicio actual, intentos por ejercicio y estadísticas.
// Es serializable para que la CLI conserve el progreso entre invocaciones.
import type { Exercise } from '../domain/types';
import { LEVELS, applyHint, applyReveal, applySubmit, emptyStats, freshAttempt, fromLegacyHistory, fromLegacyId, accuracy, type Attempt, type Stats } from '../domain/practice';
import { byId } from '../domain/registry';
import { exportProgress, parseProgress, reviewCandidates, type ProgressFile } from '../domain/progress';
import { VERSION } from './version';
import {
  ApiError, catalog, createExercise, exerciseFromId, exerciseView, glossary, grade, hintView, idOf, solutionView, validate, SYNTAX_GUIDE,
  type Catalog, type ExerciseView, type GlossaryView, type GradeView, type HintView, type NewExerciseParams, type SolutionView, type ValidationView,
} from './api';

export interface SessionSnapshot {
  version: 1;
  /** niveles de dificultad; sin este campo, la sesión es anterior a la 0.35.0 (tres niveles) y se convierte al leerla */
  levels?: typeof LEVELS;
  current: string | null;
  attempts: Record<string, Attempt>;
  stats: Stats;
}

export interface SessionOptions {
  snapshot?: Partial<SessionSnapshot> | null;
  /** URL base de la versión web, para incluir enlaces compartibles */
  webBase?: string;
  /** se invoca tras cada cambio de estado */
  onChange?: (s: SessionSnapshot) => void;
  random?: () => number;
}

export interface SubmitView extends GradeView { progress: { tries: number; solved: boolean; revealed: boolean }; stats: StatsSummary }
export interface StatsSummary { attempted: number; solved: number; accuracy: number; streak: number; best: number }
export interface StatsView extends StatsSummary {
  byType: { type: string; title: string; attempted: number; solved: number; accuracy: number; hints: number }[];
  /** tipos que conviene repasar (al menos 2 intentos y menos del 80 % de precisión), del peor al mejor */
  review: { type: string; title: string; attempted: number; solved: number; accuracy: number; hints: number }[];
  recent: Stats['history'];
}
export interface NewExerciseOptions extends NewExerciseParams {
  /** elegir el tipo entre los que conviene repasar */
  review?: boolean;
}
export interface ImportView { imported: true; ignored: number; exportedAt: string | null; stats: StatsView }

/** Sesión guardada con tres niveles, en la escala de cuatro. */
function fromLegacySnapshot(s: Partial<SessionSnapshot>): Partial<SessionSnapshot> {
  return {
    ...s,
    current: s.current ? (fromLegacyId(s.current) as string) : s.current,
    attempts: s.attempts && typeof s.attempts === 'object' ? Object.fromEntries(Object.entries(s.attempts).map(([k, v]) => [fromLegacyId(k) as string, v])) : s.attempts,
    stats: s.stats && typeof s.stats === 'object' ? { ...s.stats, history: fromLegacyHistory(s.stats.history) as Stats['history'] } : s.stats,
  };
}

/** Tipos entre los que se elige al pedir un ejercicio de repaso. */
const REVIEW_POOL = 5;

const MAX_ATTEMPTS = 200;

export class Session {
  private current: Exercise | null = null;
  private attempts = new Map<string, Attempt>();
  private stats: Stats = emptyStats();

  constructor(private opts: SessionOptions = {}) {
    const s = opts.snapshot && opts.snapshot.levels !== LEVELS ? fromLegacySnapshot(opts.snapshot) : opts.snapshot;
    if (s?.stats) this.stats = { ...emptyStats(), ...s.stats, history: Array.isArray(s.stats.history) ? s.stats.history : [] };
    if (s?.attempts) for (const [k, v] of Object.entries(s.attempts)) this.attempts.set(k, { ...freshAttempt(), ...v });
    if (s?.current) { try { this.current = exerciseFromId(s.current); } catch { this.current = null; } }
  }

  snapshot(): SessionSnapshot {
    const entries = [...this.attempts.entries()].slice(-MAX_ATTEMPTS);
    return { version: 1, levels: LEVELS, current: this.current ? idOf(this.current) : null, attempts: Object.fromEntries(entries), stats: this.stats };
  }

  private changed() { this.opts.onChange?.(this.snapshot()); }

  /** Ejercicio indicado por `id`, o el actual. Al indicar un id, pasa a ser el actual. */
  private resolve(id?: string): Exercise {
    if (id) {
      const ex = exerciseFromId(id);
      if (!this.current || idOf(this.current) !== idOf(ex)) { this.current = ex; this.changed(); }
      return ex;
    }
    if (!this.current) throw new ApiError('no_exercise', 'No hay un ejercicio activo. Cree uno con exercise.new o indique un id.');
    return this.current;
  }

  private attemptOf(ex: Exercise): Attempt { return this.attempts.get(idOf(ex)) ?? freshAttempt(); }
  private setAttempt(ex: Exercise, a: Attempt) {
    const id = idOf(ex);
    this.attempts.delete(id);           // reinsertar para mantener el orden por uso reciente
    this.attempts.set(id, a);
  }

  private summary(): StatsSummary {
    const s = this.stats;
    return { attempted: s.attempted, solved: s.solved, accuracy: accuracy(s), streak: s.streak, best: s.best };
  }

  // ── Operaciones públicas ───────────────────────────────────────────────────

  catalog(): Catalog { return catalog(); }

  newExercise(p: NewExerciseOptions = {}): ExerciseView {
    const { review, ...params } = p;
    if (review) {
      if (params.type !== undefined) throw new ApiError('invalid_params', 'Indique "type" o "review", no ambos.');
      const pool = reviewCandidates(this.stats, REVIEW_POOL).filter(r => params.topic === undefined || byId(r.type)?.topic === params.topic);
      if (!pool.length) throw new ApiError('not_found', 'Aún no hay tipos para repasar: el repaso elige los tipos con al menos dos intentos y menos del 80 % de precisión.');
      params.type = pool[Math.floor((this.opts.random ?? Math.random)() * pool.length)].type;
    }
    this.current = createExercise(params, this.opts.random);
    this.changed();
    return this.view();
  }

  view(id?: string): ExerciseView {
    const ex = this.resolve(id);
    return exerciseView(ex, this.attemptOf(ex), this.opts.webBase);
  }

  /** Muestra la siguiente pista (o la indicada por `index`, 1-based, sin avanzar el contador). */
  hint(id?: string, index?: number): HintView {
    const ex = this.resolve(id);
    if (index !== undefined) return hintView(ex, index);
    const before = this.attemptOf(ex);
    const next = applyHint({ stats: this.stats, attempt: before }, ex);
    if (next.attempt !== before) { this.stats = next.stats; this.setAttempt(ex, next.attempt); this.changed(); }
    return hintView(ex, Math.max(next.attempt.hintsShown, 1));
  }

  validate(value: string, field?: string, id?: string): ValidationView {
    return validate(this.resolve(id), field, value);
  }

  submit(answers: unknown, id?: string): SubmitView {
    const ex = this.resolve(id);
    const g = grade(ex, answers);
    const next = applySubmit({ stats: this.stats, attempt: this.attemptOf(ex) }, ex, g.status);
    this.stats = next.stats;
    this.setAttempt(ex, next.attempt);
    this.changed();
    const a = next.attempt;
    return { ...g, progress: { tries: a.tries, solved: a.solved, revealed: a.revealed }, stats: this.summary() };
  }

  solution(id?: string): SolutionView {
    const ex = this.resolve(id);
    const next = applyReveal({ stats: this.stats, attempt: this.attemptOf(ex) }, ex);
    this.stats = next.stats;
    this.setAttempt(ex, next.attempt);
    this.changed();
    return solutionView(ex);
  }

  statsView(): StatsView {
    const byType = Object.entries(this.stats.perType).map(([type, t]) => ({
      type, title: byId(type)?.title ?? type, attempted: t.a, solved: t.s, accuracy: accuracy(t), hints: t.h ?? 0,
    }));
    const review = reviewCandidates(this.stats).map(r => ({ ...r, title: byId(r.type)!.title }));
    return { ...this.summary(), byType, review, recent: this.stats.history.slice(0, 20) };
  }

  /** Progreso en el formato de archivo compartido con la versión web. */
  exportProgress(): ProgressFile { return exportProgress(this.stats, VERSION); }

  /** Sustituye las estadísticas por las de un archivo de progreso (web, terminal o session.json). */
  importProgress(data: unknown): ImportView {
    const r = parseProgress(data);
    if (!r.ok) throw new ApiError('invalid_params', r.error);
    this.stats = r.stats;
    this.attempts.clear();
    this.changed();
    return { imported: true, ignored: r.ignored, exportedAt: r.exportedAt, stats: this.statsView() };
  }

  resetStats(): StatsView {
    this.stats = emptyStats();
    this.attempts.clear();
    this.changed();
    return this.statsView();
  }

  syntaxGuide(): { guide: string } { return { guide: SYNTAX_GUIDE }; }

  /** Glosario de notación, completo, de un tema o de un ejercicio (sin modificar la sesión). */
  glossary(p: { topic?: string; id?: string } = {}): GlossaryView {
    if (p.id !== undefined) return glossary({ exercise: this.resolve(p.id) });
    return glossary({ topic: p.topic as never });
  }
}
