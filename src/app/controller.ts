// Casos de uso de la interfaz. Orquesta dominio, verificación y servicios; no toca el DOM.
import { CATALOG, infoById, infoByTopic } from '../domain/catalog';
import { createExercise } from '../domain/loader';
import type { CodeLang, Difficulty, Exercise, GeneratorInfo, NoteStyle, Topic } from '../domain/types';
import { applyHint, applyReveal, applySubmit, type Stats } from '../domain/practice';
import { reviewCandidates } from '../domain/progress';
import { check, type CheckResult } from '../checking';
import { navigate, randomSeed, replaceRoute, viewHash, type ParsedRoute, type View } from '../services/router';
import { storage, type MixMode, type Theme } from '../services/storage';
import { freshAttempt, type Store } from './store';

/** Tipos que entran en el repaso mixto. */
const REVIEW_POOL = 5;

/** Tipos elegibles en práctica mixta. En repaso, los de menor precisión (puede quedar vacío). */
function pool(mix: MixMode, stats: Stats): readonly GeneratorInfo[] {
  if (mix === 'review') return reviewCandidates(stats, REVIEW_POOL).map(r => infoById(r.type)!);
  return mix === 'all' || mix === 'off' ? CATALOG : infoByTopic(mix);
}

/** Avisos al usuario (la interfaz decide cómo mostrarlos). */
export type Notify = (message: string) => void;

export function createController(store: Store, notify: Notify = () => {}) {
  let failures = 0;
  let opening = 0; // cada apertura invalida las anteriores que sigan cargando su tema
  const s = () => store.get();
  const saveStats = () => storage.saveStats(s().stats);
  const savePrefs = () => storage.savePrefs(s().prefs);
  const setPrefs = (patch: Partial<ReturnType<typeof s>['prefs']>) => { store.set({ prefs: { ...s().prefs, ...patch } }); savePrefs(); };

  /** Elige el tipo del siguiente ejercicio: aleatorio en práctica mixta (evitando repetir), o el actual. */
  function nextType(): string {
    const { prefs, exercise, stats } = s();
    if (prefs.mix === 'off') return exercise?.type ?? CATALOG[0].id;
    const all = pool(prefs.mix, stats);
    if (!all.length) {
      // Repaso sin tipos pendientes: se vuelve a la práctica normal.
      notify('Ya no quedan tipos con fallos para repasar. Se desactiva el repaso.');
      setPrefs({ mix: 'off' });
      return exercise?.type ?? CATALOG[0].id;
    }
    const options = all.filter(g => g.id !== exercise?.type);
    const list = options.length ? options : all;
    return list[Math.floor(Math.random() * list.length)].id;
  }

  return {
    /**
     * Abre el ejercicio indicado por la ruta (completa lo que falte). El código del tema se descarga
     * la primera vez; si mientras tanto se pide otro ejercicio, el anterior se descarta.
     */
    async open(r: ParsedRoute): Promise<void> {
      const known = !r.type || !!infoById(r.type);
      const type = r.type && known ? r.type : (s().exercise?.type ?? CATALOG[0].id);
      const difficulty = r.difficulty ?? s().prefs.difficulty;
      if (!known) notify(`El enlace no corresponde a ningún tipo de ejercicio («${r.type!.slice(0, 40)}»). Se ha abierto otro ejercicio.`);
      else if (r.invalid) notify(`El enlace tiene ${r.invalid.length > 1 ? 'partes no válidas' : 'una parte no válida'} (${r.invalid.join(' y ')}). Se ha abierto un ejercicio equivalente.`);
      if (r.seed === undefined || r.type !== type || r.difficulty === undefined) {
        // Se completa la dirección y se abre el ejercicio en la misma tarea: esperar al evento
        // hashchange dejaba pintar la página sin ejercicio y lo insertaba después, desplazando todo.
        const full = { type, difficulty, seed: r.seed ?? randomSeed() };
        replaceRoute(full);
        return this.open(full);
      }
      const token = ++opening;
      let exercise: Exercise;
      try {
        exercise = await createExercise(type, difficulty, r.seed);
        // Escritura de programas: el verificador de código se descarga junto con el ejercicio.
        if (exercise.answer.kind === 'code') await import('../checking/code');
      } catch (err) {
        if (token !== opening) return;
        console.error(err);
        if (!navigator.onLine || /import|fetch|module/i.test(String((err as Error)?.message))) {
          // No se pudo descargar el tema (sin conexión y sin copia guardada, o despliegue nuevo).
          notify('No se pudo descargar este tema. Compruebe la conexión e inténtelo de nuevo.');
          return;
        }
        // Un fallo del generador no debe dejar la pantalla vacía: se prueba con otra semilla.
        if (++failures > 3) { notify('No se pudo generar este tipo de ejercicio. Pruebe otro tipo.'); return; }
        notify('No se pudo generar ese ejercicio; se ha creado otro del mismo tipo.');
        navigate({ type, difficulty, seed: randomSeed() });
        return;
      }
      if (token !== opening) return;
      failures = 0;
      store.set({ exercise, attempt: freshAttempt(), drawerOpen: false, view: null });
      if (s().prefs.difficulty !== difficulty) setPrefs({ difficulty });
    },
    /** Muestra una página (inicio o materia); descarta la apertura de un ejercicio que siga en curso. */
    show(v: View) {
      ++opening;
      store.set({ view: v, drawerOpen: false });
    },
    /** Va a una página cambiando la dirección (queda en el historial). */
    goTo(v: View) {
      if (location.hash === viewHash(v)) this.show(v);
      else location.hash = viewHash(v);
    },
    /** Abre un tema: el primer tipo que aún no tiene ningún ejercicio resuelto (o el primero). */
    practiceTopic(topic: Topic) {
      const gens = infoByTopic(topic);
      const g = gens.find(x => !(s().stats.perType[x.id]?.s)) ?? gens[0];
      if (g) this.selectType(g.id);
    },
    /** Práctica mixta de un tema, abierta desde su tarjeta. */
    mixTopic(topic: Topic) { this.setMix(topic); },
    next() { navigate({ type: nextType(), difficulty: s().exercise?.difficulty ?? s().prefs.difficulty, seed: randomSeed() }); },
    selectType(type: string) {
      if (s().prefs.mix !== 'off') setPrefs({ mix: 'off' });
      navigate({ type, difficulty: s().exercise?.difficulty ?? s().prefs.difficulty, seed: randomSeed() });
    },
    selectDifficulty(d: Difficulty) { navigate({ type: s().exercise?.type ?? CATALOG[0].id, difficulty: d, seed: randomSeed() }); },
    /** Activa la práctica mixta (o la desactiva con 'off') y abre un ejercicio del nuevo conjunto. */
    setMix(mix: MixMode) {
      if (mix === 'review' && !pool(mix, s().stats).length) {
        notify('Aún no hay tipos para repasar: el repaso elige los tipos con al menos dos intentos y menos del 80 % de precisión.');
        setPrefs({ mix: s().prefs.mix }); // devuelve el selector a su valor
        return;
      }
      setPrefs({ mix });
      if (mix !== 'off') this.next();
    },

    submit(inputs: Record<string, string>): CheckResult {
      const { exercise, view } = s();
      if (!exercise || view) return { status: 'error', message: 'No hay ejercicio.' };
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
      const { exercise, attempt, stats, view } = s();
      if (!exercise || view) return;
      const next = applyHint({ stats, attempt }, exercise);
      if (next.attempt === attempt) return;
      store.set({ attempt: { ...attempt, ...next.attempt }, stats: next.stats });
      saveStats();
    },

    reveal() {
      const { exercise, attempt, stats, view } = s();
      if (!exercise || view || attempt.revealed) return;
      const next = applyReveal({ stats, attempt }, exercise);
      store.set({ attempt: { ...attempt, ...next.attempt }, stats: next.stats });
      saveStats();
    },

    resetStats() { store.set({ stats: storage.resetStats() }); },
    /** Sustituye el progreso por el de un archivo importado (ya validado con parseProgress). */
    importStats(stats: Stats) {
      store.set({ stats: storage.replaceStats(stats) });
      if (s().prefs.mix === 'review' && !pool('review', stats).length) setPrefs({ mix: 'off' });
    },
    setTheme(theme: Theme) { setPrefs({ theme }); },
    /** Lenguaje de los listados de Programación 1 (C, C++, Java o Python). */
    setLang(lang: CodeLang) { if (s().prefs.lang !== lang) setPrefs({ lang }); },
    setNotes(notes: NoteStyle) { if (s().prefs.notes !== notes) setPrefs({ notes }); },
    toggleKeyboard(force?: boolean) { setPrefs({ keyboard: force ?? !s().prefs.keyboard }); },
    toggleDrawer(force?: boolean) { store.set({ drawerOpen: force ?? !s().drawerOpen }); },
  };
}
export type Controller = ReturnType<typeof createController>;
