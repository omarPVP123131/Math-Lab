// Reparto del trabajo en tareas cortas para no bloquear el hilo principal durante la carga.

type YieldingScheduler = { yield?: () => Promise<void> };

/**
 * Cede el hilo principal y continúa en una tarea nueva, para que el navegador pueda atender la
 * entrada del usuario o pintar entre dos bloques de trabajo. Usa `scheduler.yield()` cuando existe
 * (la continuación conserva la prioridad) y, si no, `setTimeout`.
 */
export function nextTask(): Promise<void> {
  const s = (globalThis as { scheduler?: YieldingScheduler }).scheduler;
  return s?.yield ? s.yield() : new Promise(r => setTimeout(r, 0));
}

/** Ejecuta `fn` cuando el navegador esté inactivo (como mucho tras `timeout` ms). */
export function whenIdle(fn: () => void, timeout = 3000): void {
  if (typeof requestIdleCallback === 'function') requestIdleCallback(() => fn(), { timeout });
  else setTimeout(fn, 200);
}
