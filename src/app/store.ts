// Estado de la aplicación y suscripciones por clave. Sin dependencias del DOM.
import type { Exercise } from '../domain/types';
import { freshAttempt as freshPracticeAttempt, type Attempt as PracticeAttempt } from '../domain/practice';
import type { CheckResult } from '../checking';
import type { Prefs, Stats } from '../services/storage';
import type { View } from '../services/router';

/** Intento en curso: reglas de práctica más el último resultado mostrado. */
export interface Attempt extends PracticeAttempt { result: CheckResult | null }

export interface State {
  exercise: Exercise | null;
  attempt: Attempt;
  stats: Stats;
  prefs: Prefs;
  drawerOpen: boolean;
  /** Página que se muestra en lugar del ejercicio (inicio o materia); null mientras se practica. */
  view: View | null;
}

export type Key = keyof State;
type Listener = (s: State, changed: ReadonlySet<Key>) => void;

export const freshAttempt = (): Attempt => ({ ...freshPracticeAttempt(), result: null });

export function createStore(initial: State) {
  let state = initial;
  const listeners = new Set<Listener>();
  return {
    get: () => state,
    set(patch: Partial<State>) {
      state = { ...state, ...patch };
      const changed = new Set(Object.keys(patch) as Key[]);
      listeners.forEach(l => l(state, changed));
    },
    /** Llama a `l` cuando cambie alguna de las claves indicadas. Devuelve la función para anular la suscripción. */
    on(keys: Key[], l: Listener) {
      const w: Listener = (s, c) => { if (keys.some(k => c.has(k))) l(s, c); };
      listeners.add(w);
      return () => listeners.delete(w);
    },
  };
}
export type Store = ReturnType<typeof createStore>;
