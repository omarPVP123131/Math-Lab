// Registro del service worker (public/sw.js) para uso sin conexión. Sólo en producción.
// La capa de servicios no conoce la interfaz: comunica los eventos mediante callbacks.

export interface OfflineEvents {
  /** Primera instalación completada: la aplicación ya funciona sin conexión. */
  onOfflineReady?: () => void;
  /** Hay una versión nueva en espera. `apply` la activa y recarga la página. */
  onUpdate?: (apply: () => void) => void;
}

export function registerServiceWorker(ev: OfflineEvents = {}) {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  // En un iframe de terceros (vistas previas, incrustaciones) el registro puede fallar: no es crítico.
  window.addEventListener('load', async () => {
    try {
      const hadController = !!navigator.serviceWorker.controller;
      const reg = await navigator.serviceWorker.register('./sw.js');

      let reloading = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController) { ev.onOfflineReady?.(); return; }
        if (!reloading) { reloading = true; location.reload(); }
      });

      const offer = (w: ServiceWorker) => ev.onUpdate?.(() => w.postMessage({ type: 'SKIP_WAITING' }));
      if (reg.waiting && hadController) offer(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w?.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w);
        });
      });
      // Comprobación periódica en sesiones largas (la aplicación puede quedar abierta horas).
      setInterval(() => { reg.update().catch(() => {}); }, 60 * 60 * 1000);
    } catch (err) {
      console.info('Service worker no registrado:', (err as Error)?.message ?? err);
    }
  });
}
