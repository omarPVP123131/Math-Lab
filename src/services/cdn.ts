// Carga de librerías externas desde CDN libre (jsDelivr) con Subresource Integrity.
// Las versiones y hashes están en cdn-manifest.ts.
import { CDN } from './cdn-manifest';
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

/** Carga KaTeX y MathLive en paralelo. Resuelve cuando ambos están listos. */
export async function loadVendors(): Promise<void> {
  await withTimeout(Promise.all([
    loadStyle(CDN.katex.css.url, CDN.katex.css.sri),
    loadScript(CDN.katex.js.url, CDN.katex.js.sri),
    loadScript(CDN.mathlive.js.url, CDN.mathlive.js.sri),
  ]), TIMEOUT_MS);
  if (!window.katex || !window.MathLive) throw new Error('Las librerías se descargaron pero no se inicializaron');
  await customElements.whenDefined('math-field');
}
