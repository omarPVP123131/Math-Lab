// Casos de uso de la interfaz. Orquesta dominio, verificación y servicios; no toca el DOM.
import { byId, byTopic, GENERATORS, makeExercise } from '../domain/registry';
import type { Difficulty, Generator } from '../domain/types';
import { applyHint, applyReveal, applySubmit } from '../domain/practice';
import { check, type CheckResult } from '../checking';
import { navigate, randomSeed, replaceRoute, type ParsedRoute } from '../services/router';
import { storage, type MixMode, type Theme } from '../services/storage';
import { freshAttempt, type Store } from './store';

/** Tipos elegibles en práctica mixta. */
const pool = (mix: MixMode): readonly Generator[] => (mix === 'all' || mix === 'off' ? GENERATORS : byTopic(mix));

/** Avisos al usuario (la interfaz decide cómo mostrarlos). */
export type Notify = (message: string) => void;

export function createController(store: Store, notify: Notify = () => {}) {
  let failures = 0;
  const s = () => store.get();
  const saveStats = () => storage.saveStats(s().stats);
  const savePrefs = () => storage.savePrefs(s().prefs);
  const setPrefs = (patch: Partial<ReturnType<typeof s>['prefs']>) => { store.set({ prefs: { ...s().prefs, ...patch } }); savePrefs(); };

  /** Elige el tipo del siguiente ejercicio: aleatorio en práctica mixta (evitando repetir), o el actual. */
  function nextType(): string {
    const { prefs, exercise } = s();
    if (prefs.mix === 'off') return exercise?.type ?? GENERATORS[0].id;
    const options = pool(prefs.mix).filter(g => g.id !== exercise?.type);
    const list = options.length ? options : pool(prefs.mix);
    return list[Math.floor(Math.random() * list.length)].id;
  }

  return {
    /** Abre el ejercicio indicado por la ruta (completa lo que falte). */
    open(r: ParsedRoute) {
      const known = !r.type || !!byId(r.type);
      const type = r.type && known ? r.type : (s().exercise?.type ?? GENERATORS[0].id);
      const difficulty = r.difficulty ?? s().prefs.difficulty;
      if (!known) notify(`El enlace no corresponde a ningún tipo de ejercicio («${r.type!.slice(0, 40)}»). Se ha abierto otro ejercicio.`);
      else if (r.invalid) notify(`El enlace tiene ${r.invalid.length > 1 ? 'partes no válidas' : 'una parte no válida'} (${r.invalid.join(' y ')}). Se ha abierto un ejercicio equivalente.`);
      if (r.seed === undefined || r.type !== type || r.difficulty === undefined) {
        // Se completa la dirección y se abre el ejercicio en la misma tarea: esperar al evento
        // hashchange dejaba pintar la página sin ejercicio y lo insertaba después, desplazando todo.
        const full = { type, difficulty, seed: r.seed ?? randomSeed() };
        replaceRoute(full);
        this.open(full);
        return;
      }
      let exercise;
      try {
        exercise = makeExercise(type, difficulty, r.seed);
      } catch (err) {
        // Un fallo del generador no debe dejar la pantalla vacía: se prueba con otra semilla.
        console.error(err);
        if (++failures > 3) { notify('No se pudo generar este tipo de ejercicio. Pruebe otro tipo.'); return; }
        notify('No se pudo generar ese ejercicio; se ha creado otro del mismo tipo.');
        navigate({ type, difficulty, seed: randomSeed() });
        return;
      }
      failures = 0;
      store.set({ exercise, attempt: freshAttempt(), drawerOpen: false });
      if (s().prefs.difficulty !== difficulty) setPrefs({ difficulty });
    },
    next() { navigate({ type: nextType(), difficulty: s().exercise?.difficulty ?? s().prefs.difficulty, seed: randomSeed() }); },
    selectType(type: string) {
      if (s().prefs.mix !== 'off') setPrefs({ mix: 'off' });
      navigate({ type, difficulty: s().exercise?.difficulty ?? s().prefs.difficulty, seed: randomSeed() });
    },
    selectDifficulty(d: Difficulty) { navigate({ type: s().exercise?.type ?? GENERATORS[0].id, difficulty: d, seed: randomSeed() }); },
    /** Activa la práctica mixta (o la desactiva con 'off') y abre un ejercicio del nuevo conjunto. */
    setMix(mix: MixMode) {
      setPrefs({ mix });
      if (mix !== 'off') this.next();
    },

    submit(inputs: Record<string, string>): CheckResult {
      const { exercise } = s();
      if (!exercise) return { status: 'error', message: 'No hay ejercicio.' };
      if (Object.values(inputs).every(v => !v || !v.trim())) {
        const r: CheckResult = { status: 'error', message: 'Escribe tu respuesta primero.' };
        store.set({ attempt: { ...s().attempt, result: r } });
        return r;
      }
      const r = check(exercise.answer, inputs);
      const next = applySubmit({ stats: s().stats, attempt: s().attempt }, exercise, r.status);
      store.set({ attempt: { ...next.attempt, result: r }, stats: next.stats });
      saveStats();
      return r;
    },

    hint() {
      const { exercise, attempt } = s();
      if (!exercise) return;
      const a = applyHint(attempt, exercise);
      if (a !== attempt) store.set({ attempt: { ...attempt, ...a } });
    },

    reveal() {
      const { exercise, attempt, stats } = s();
      if (!exercise || attempt.revealed) return;
      const next = applyReveal({ stats, attempt }, exercise);
      store.set({ attempt: { ...attempt, ...next.attempt }, stats: next.stats });
      saveStats();
    },

    resetStats() { store.set({ stats: storage.resetStats() }); },
    setTheme(theme: Theme) { setPrefs({ theme }); },
    toggleKeyboard(force?: boolean) { setPrefs({ keyboard: force ?? !s().prefs.keyboard }); },
    toggleDrawer(force?: boolean) { store.set({ drawerOpen: force ?? !s().drawerOpen }); },
  };
}
export type Controller = ReturnType<typeof createController>;
