// Carga de librerías externas desde CDN libre (jsDelivr) con Subresource Integrity.
// Mantener versiones y hashes sólo aquí. Para actualizar: ver CONTRIBUTING.md.

export const CDN = {
  katex: {
    version: '0.19.1',
    js: { url: 'https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/katex.min.js', sri: 'sha384-a1WQdjRj162i159OYq041X6I4K8NenkrI09LlPmiHg0YOb7CR+wJOraXwK9abpnE' },
    css: { url: 'https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/katex.min.css', sri: 'sha384-WwGtaC6ywCHxA5cstpj/3+xIZvTez8dq2IcBQaXRkenHZ7FVVq1ZROtURwfbtTlG' },
  },
  mathlive: {
    version: '0.111.4',
    js: { url: 'https://cdn.jsdelivr.net/npm/mathlive@0.111.4/mathlive.min.js', sri: 'sha384-hj519vrYDxB1rjur97NMghN5V5lnd9OiU+oQfErACNlTzHfjseG1isF/qtuWQ8fs' },
    fonts: 'https://cdn.jsdelivr.net/npm/mathlive@0.111.4/fonts',
  },
} as const;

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
