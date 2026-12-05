// Casos de uso del simulacro de examen: abrir (o reanudar) una sesión, generar sus preguntas,
// guardar respuestas, entregar y calificar. No toca el DOM; la sesión se guarda en el navegador en
// cada cambio, de modo que recargar la página o cerrarla no pierde nada (el reloj sigue corriendo).
import { createExercise } from '../domain/loader';
import type { Exercise } from '../domain/types';
import { applySubmit, freshAttempt } from '../domain/practice';
import {
  encodeExam, examRecord, finishSession, goTo, recordAnswer, startSession, timeIsUp, toggleFlag,
  type ExamAnswer, type ExamConfig, type ExamRecord, type ExamSession,
} from '../domain/exam';
import { check } from '../checking';
import { storage } from '../services/storage';
import type { Store } from './store';

/** Estado de la página de un simulacro. */
export type ExamOpen =
  /** aún no empieza: se muestran las instrucciones */
  | { state: 'intro'; config: ExamConfig }
  /** hay otro simulacro en curso (otra dirección) */
  | { state: 'conflict'; config: ExamConfig; other: ExamSession }
  /** en curso o entregado */
  | { state: 'session'; session: ExamSession };

export function createExamRunner(store: Store) {
  let exercises: Exercise[] = [];
  let forKey = '';

  const persist = (s: ExamSession) => storage.saveExam(s);

  /** Genera (una vez por simulacro) los ejercicios de la sesión. */
  async function load(s: ExamSession): Promise<Exercise[]> {
    if (forKey === `${s.key}@${s.startedAt}` && exercises.length === s.items.length) return exercises;
    const list = await Promise.all(s.items.map(it => createExercise(it.type, it.difficulty, it.seed)));
    if (list.some(e => e.answer.kind === 'code')) await import('../checking/code');
    exercises = list;
    forKey = `${s.key}@${s.startedAt}`;
    return list;
  }

  /** Califica y registra en las estadísticas las respuestas (las que están en blanco no cuentan como intento). */
  function grade(s: ExamSession, reason: 'submitted' | 'time', now = Date.now()): ExamSession {
    const done = finishSession(s, (i, inputs) => { const r = check(exercises[i].answer, inputs); return { status: r.status, message: r.message }; }, now, reason);
    let stats = store.get().stats;
    done.marks!.forEach((m, i) => {
      if (m.status === 'blank' || m.status === 'error') return;
      stats = applySubmit({ stats, attempt: freshAttempt() }, exercises[i], m.status, done.finishedAt!).stats;
    });
    store.set({ stats });
    storage.saveStats(stats);
    persist(done);
    const rec = examRecord(done);
    if (rec) storage.addExamRecord(rec);
    return done;
  }

  return {
    exercises: () => exercises,
    /**
     * Página de un simulacro: el guardado si es el mismo (en curso o entregado), las instrucciones
     * si es nuevo, o el aviso si hay otro en curso. Si se acabó el tiempo con la página cerrada, se
     * entrega al abrirla.
     */
    async open(config: ExamConfig): Promise<{ open: ExamOpen; exercises: Exercise[] }> {
      const key = encodeExam(config);
      const saved = storage.loadExam();
      if (saved && saved.key === key) {
        const ex = await load(saved);
        const s = timeIsUp(saved, Date.now()) ? grade(saved, 'time') : saved;
        return { open: { state: 'session', session: s }, exercises: ex };
      }
      if (saved && saved.finishedAt === null) {
        if (timeIsUp(saved, Date.now())) { await load(saved); grade(saved, 'time'); return { open: { state: 'intro', config }, exercises: [] }; }
        return { open: { state: 'conflict', config, other: saved }, exercises: [] };
      }
      return { open: { state: 'intro', config }, exercises: [] };
    },
    /** Empieza (o vuelve a empezar) el simulacro: el reloj arranca ahora. */
    async start(config: ExamConfig): Promise<{ session: ExamSession; exercises: Exercise[] }> {
      const s = startSession(config, Date.now());
      const ex = await load(s);
      persist(s);
      return { session: s, exercises: ex };
    },
    /** Abandona el simulacro en curso (no se califica ni queda en el historial). */
    abandon() { storage.saveExam(null); exercises = []; forKey = ''; },
    answer(s: ExamSession, i: number, a: ExamAnswer | null): ExamSession { const n = recordAnswer(s, i, a); if (n !== s) persist(n); return n; },
    goTo(s: ExamSession, i: number): ExamSession { const n = goTo(s, i); if (n !== s) persist(n); return n; },
    flag(s: ExamSession, i: number): ExamSession { const n = toggleFlag(s, i); persist(n); return n; },
    finish(s: ExamSession, reason: 'submitted' | 'time'): ExamSession { return grade(s, reason); },
    history: (): ExamRecord[] => storage.loadExamHistory(),
  };
}
export type ExamRunner = ReturnType<typeof createExamRunner>;
