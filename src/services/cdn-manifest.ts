// Versiones, URL y hashes SRI de las bibliotecas servidas desde la CDN libre jsDelivr.
// Módulo puro (sin DOM): lo usan la aplicación, la compilación (precaché del service worker)
// y las pruebas de la CSP. Mantener versiones y hashes sólo aquí; para actualizar, ver CONTRIBUTING.md.

export const CDN = {
  katex: {
    version: '0.19.1',
    js: { url: 'https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/katex.min.js', sri: 'sha384-a1WQdjRj162i159OYq041X6I4K8NenkrI09LlPmiHg0YOb7CR+wJOraXwK9abpnE' },
    css: { url: 'https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/katex.min.css', sri: 'sha384-WwGtaC6ywCHxA5cstpj/3+xIZvTez8dq2IcBQaXRkenHZ7FVVq1ZROtURwfbtTlG' },
  },
  mathlive: {
    version: '0.111.4',
    js: { url: 'https://cdn.jsdelivr.net/npm/mathlive@0.111.4/mathlive.min.js', sri: 'sha384-hj519vrYDxB1rjur97NMghN5V5lnd9OiU+oQfErACNlTzHfjseG1isF/qtuWQ8fs' },
    // Las fuentes de MathLive 0.111.4 son idénticas byte a byte a las de KaTeX 0.19.1:
    // se usan las de KaTeX para descargar (y precachear) un solo juego.
    fonts: 'https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/fonts',
  },
} as const;

/** Fuentes WOFF2 de KaTeX (las únicas que solicitan los navegadores actuales). */
const FONT_FILES = [
  'AMS-Regular', 'Caligraphic-Bold', 'Caligraphic-Regular', 'Fraktur-Bold', 'Fraktur-Regular',
  'Main-Bold', 'Main-BoldItalic', 'Main-Italic', 'Main-Regular', 'Math-BoldItalic', 'Math-Italic',
  'SansSerif-Bold', 'SansSerif-Italic', 'SansSerif-Regular', 'Script-Regular',
  'Size1-Regular', 'Size2-Regular', 'Size3-Regular', 'Size4-Regular', 'Typewriter-Regular',
];

/** Recursos de la CDN que el service worker descarga durante la instalación para funcionar sin conexión. */
export const CDN_PRECACHE: readonly string[] = [
  CDN.katex.js.url, CDN.katex.css.url, CDN.mathlive.js.url,
  ...FONT_FILES.map(f => `${CDN.mathlive.fonts}/KaTeX_${f}.woff2`),
];
