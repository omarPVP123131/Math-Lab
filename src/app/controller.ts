// Casos de uso de la interfaz. Orquesta dominio, verificación y servicios; no toca el DOM.
import { byId, GENERATORS, makeExercise } from '../domain/registry';
import type { Difficulty } from '../domain/types';
import { check, type CheckResult } from '../checking';
import { navigate, randomSeed, type Route } from '../services/router';
import { storage, type Theme } from '../services/storage';
import { freshAttempt, type Store } from './store';

export function createController(store: Store) {
  const s = () => store.get();

  const saveStats = () => storage.saveStats(s().stats);
  const savePrefs = () => storage.savePrefs(s().prefs);

  function countAttempt() {
    const { attempt, stats, exercise } = s();
    if (attempt.counted || !exercise) return;
    const pt = stats.perType[exercise.type] ?? { a: 0, s: 0 };
    store.set({
      attempt: { ...attempt, counted: true },
      stats: { ...stats, attempted: stats.attempted + 1, perType: { ...stats.perType, [exercise.type]: { ...pt, a: pt.a + 1 } } },
    });
  }

  return {
    /** Abre el ejercicio indicado por la ruta (completa lo que falte). */
    open(r: Partial<Route>) {
      const type = r.type && byId(r.type) ? r.type : GENERATORS[0].id;
      const difficulty = r.difficulty ?? s().prefs.difficulty;
      if (r.seed === undefined || r.type !== type || r.difficulty === undefined) {
        navigate({ type, difficulty, seed: r.seed ?? randomSeed() });
        return;
      }
      const exercise = makeExercise(type, difficulty, r.seed);
      store.set({ exercise, attempt: freshAttempt(), drawerOpen: false, prefs: { ...s().prefs, difficulty } });
      savePrefs();
    },
    next() { const e = s().exercise; if (e) navigate({ type: e.type, difficulty: e.difficulty, seed: randomSeed() }); },
    selectType(type: string) { navigate({ type, difficulty: s().exercise?.difficulty ?? s().prefs.difficulty, seed: randomSeed() }); },
    selectDifficulty(d: Difficulty) { const e = s().exercise; navigate({ type: e?.type ?? GENERATORS[0].id, difficulty: d, seed: randomSeed() }); },

    submit(inputs: Record<string, string>): CheckResult {
      const { exercise } = s();
      if (!exercise) return { status: 'error', message: 'No hay ejercicio.' };
      if (Object.values(inputs).every(v => !v || !v.trim())) {
        const r: CheckResult = { status: 'error', message: 'Escribe tu respuesta primero.' };
        store.set({ attempt: { ...s().attempt, result: r } });
        return r;
      }
      const r = check(exercise.answer, inputs);
      if (r.status !== 'error') countAttempt();
      const { attempt, stats } = s();
      let st = stats; let solved = attempt.solved;
      if (r.status === 'correct' && !attempt.solved && !attempt.revealed) {
        const pt = st.perType[exercise.type] ?? { a: 0, s: 0 };
        const streak = st.streak + 1;
        st = { ...st, solved: st.solved + 1, streak, best: Math.max(st.best, streak), perType: { ...st.perType, [exercise.type]: { ...pt, s: pt.s + 1 } } };
        solved = true;
      } else if (r.status === 'wrong') st = { ...st, streak: 0 };
      store.set({ attempt: { ...attempt, solved, result: r }, stats: st });
      saveStats();
      return r;
    },

    hint() {
      const { exercise, attempt } = s();
      if (!exercise || attempt.hintsShown >= exercise.hints.length) return;
      store.set({ attempt: { ...attempt, hintsShown: attempt.hintsShown + 1 } });
    },

    reveal() {
      const { attempt } = s();
      if (attempt.revealed) return;
      countAttempt();
      const a = s().attempt;
      store.set({ attempt: { ...a, revealed: true }, stats: a.solved ? s().stats : { ...s().stats, streak: 0 } });
      saveStats();
    },

    resetStats() { store.set({ stats: storage.resetStats() }); },
    setTheme(theme: Theme) { store.set({ prefs: { ...s().prefs, theme } }); savePrefs(); },
    toggleKeyboard(force?: boolean) { const keyboard = force ?? !s().prefs.keyboard; store.set({ prefs: { ...s().prefs, keyboard } }); savePrefs(); },
    toggleDrawer(force?: boolean) { store.set({ drawerOpen: force ?? !s().drawerOpen }); },
  };
}
export type Controller = ReturnType<typeof createController>;
