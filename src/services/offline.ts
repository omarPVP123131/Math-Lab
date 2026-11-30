// Registro del service worker (public/sw.js) para uso sin conexión. Sólo en producción.
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  // En un iframe de terceros (vistas previas, incrustaciones) el registro puede fallar: no es crítico.
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(err => console.info('Service worker no registrado:', err?.message ?? err));
  });
}
