// Carga de librerías externas desde CDN libre (jsDelivr) con Subresource Integrity.
// Las versiones y hashes están en cdn-manifest.ts.
import { CDN } from './cdn-manifest';
import { nextTask } from './schedule';
export { CDN, CDN_PRECACHE } from './cdn-manifest';

const TIMEOUT_MS = 20000;

function loadScript(url: string, sri: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = url; s.integrity = sri; s.crossOrigin = 'anonymous'; s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`No se pudo cargar ${url}`));
    document.head.appendChild(s);
  });
}

function loadStyle(url: string, sri: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = url; l.integrity = sri; l.crossOrigin = 'anonymous';
    l.onload = () => resolve();
    l.onerror = () => reject(new Error(`No se pudo cargar ${url}`));
    document.head.appendChild(l);
  });
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error('Tiempo de espera agotado al cargar la CDN')), ms))]);
}

let katex: Promise<void> | null = null;

/** Carga KaTeX (hoja de estilos y script): imprescindible para mostrar el enunciado. Las llamadas siguientes reutilizan la carga; si falla, se puede reintentar. */
export function loadKatex(): Promise<void> {
  katex ??= withTimeout(Promise.all([
    loadStyle(CDN.katex.css.url, CDN.katex.css.sri),
    loadScript(CDN.katex.js.url, CDN.katex.js.sri),
  ]), TIMEOUT_MS).then(() => {
    if (!window.katex) throw new Error('KaTeX se descargó pero no se inicializó');
  });
  katex.catch(() => { katex = null; });
  return katex;
}

let mathLive: Promise<void> | null = null;

/**
 * Pide MathLive a la red sin ejecutarlo (`<link rel="preload">`). La descarga avanza mientras se
 * pinta el ejercicio y `loadMathLive` reutiliza la respuesta. Integridad y CORS deben coincidir
 * con los del `<script>` para que el navegador la reutilice.
 */
export function preloadMathLive(): void {
  if (document.querySelector('link[data-preload="mathlive"]')) return;
  const l = document.createElement('link');
  l.rel = 'preload'; l.as = 'script'; l.href = CDN.mathlive.js.url;
  l.integrity = CDN.mathlive.js.sri; l.crossOrigin = 'anonymous'; l.dataset.preload = 'mathlive';
  document.head.appendChild(l);
}

/**
 * Carga MathLive, el editor de los campos de respuesta. Se pide después de mostrar el primer
 * ejercicio para no retrasarlo; las llamadas siguientes devuelven la misma promesa.
 */
export function loadMathLive(): Promise<void> {
  return (mathLive ??= (async () => {
    await withTimeout(loadScript(CDN.mathlive.js.url, CDN.mathlive.js.sri), TIMEOUT_MS);
    if (!window.MathLive) throw new Error('MathLive se descargó pero no se inicializó');
    await customElements.whenDefined('math-field');
    // La evaluación del script ya ocupó una tarea larga: los campos se crean en la siguiente.
    await nextTask();
  })());
}
