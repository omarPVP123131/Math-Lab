// Medición de visitas con Vercel Web Analytics: anónima, sin cookies ni datos personales (no requiere
// aviso de cookies). Solo en el sitio publicado por HTTPS: en desarrollo, en las pruebas y en copias
// locales no se carga nada. Respeta «No rastrear» (Do Not Track / Global Privacy Control).
export function startAnalytics(): void {
  if (!import.meta.env.PROD || location.protocol !== 'https:') return;
  if (/^(localhost|127\.|\[::1\])/.test(location.hostname)) return;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.doNotTrack === '1' || nav.globalPrivacyControl === true) return;
  const s = document.createElement('script');
  s.defer = true;
  s.src = '/_vercel/insights/script.js';
  document.head.append(s);
}
