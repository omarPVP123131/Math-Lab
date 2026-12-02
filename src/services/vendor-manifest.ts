// Versiones, rutas y hashes SRI de las bibliotecas de terceros (KaTeX y MathLive).
// Se sirven desde el propio sitio: la compilación copia los archivos de node_modules a
// /assets/vendor/<biblioteca>@<versión>/ (plugin vendor de vite.config.ts). Así no hace falta abrir
// una conexión con otro dominio, y la caché inmutable de /assets y la precaché del service worker
// los cubren como al resto de la aplicación.
// Módulo puro (sin DOM): lo usan la aplicación, la compilación y la prueba de cabeceras.
// Mantener versiones y hashes solo aquí; para actualizar, ver CONTRIBUTING.md.

const BASE = '/assets/vendor';
const KATEX = '0.19.1';
const MATHLIVE = '0.111.4';

export const VENDOR = {
  katex: {
    version: KATEX,
    js: { url: `${BASE}/katex@${KATEX}/katex.min.js`, sri: 'sha384-a1WQdjRj162i159OYq041X6I4K8NenkrI09LlPmiHg0YOb7CR+wJOraXwK9abpnE' },
    css: { url: `${BASE}/katex@${KATEX}/katex.min.css`, sri: 'sha384-WwGtaC6ywCHxA5cstpj/3+xIZvTez8dq2IcBQaXRkenHZ7FVVq1ZROtURwfbtTlG' },
  },
  mathlive: {
    version: MATHLIVE,
    js: { url: `${BASE}/mathlive@${MATHLIVE}/mathlive.min.js`, sri: 'sha384-hj519vrYDxB1rjur97NMghN5V5lnd9OiU+oQfErACNlTzHfjseG1isF/qtuWQ8fs' },
    // Las fuentes de MathLive 0.111.4 son idénticas byte a byte a las de KaTeX 0.19.1:
    // se usan las de KaTeX para servir (y precachear) un solo juego.
    fonts: `${BASE}/katex@${KATEX}/fonts`,
  },
} as const;

/** Fuentes WOFF2 de KaTeX (las únicas que solicitan los navegadores actuales). */
const FONT_FILES = [
  'AMS-Regular', 'Caligraphic-Bold', 'Caligraphic-Regular', 'Fraktur-Bold', 'Fraktur-Regular',
  'Main-Bold', 'Main-BoldItalic', 'Main-Italic', 'Main-Regular', 'Math-BoldItalic', 'Math-Italic',
  'SansSerif-Bold', 'SansSerif-Italic', 'SansSerif-Regular', 'Script-Regular',
  'Size1-Regular', 'Size2-Regular', 'Size3-Regular', 'Size4-Regular', 'Typewriter-Regular',
];

/** Archivos que se copian de node_modules (`src`) a su ruta pública (`url`). */
export const VENDOR_FILES: readonly { url: string; src: string; sri?: string }[] = [
  { url: VENDOR.katex.js.url, src: 'katex/dist/katex.min.js', sri: VENDOR.katex.js.sri },
  { url: VENDOR.katex.css.url, src: 'katex/dist/katex.min.css', sri: VENDOR.katex.css.sri },
  { url: VENDOR.mathlive.js.url, src: 'mathlive/mathlive.min.js', sri: VENDOR.mathlive.js.sri },
  ...FONT_FILES.map(f => ({ url: `${VENDOR.mathlive.fonts}/KaTeX_${f}.woff2`, src: `katex/dist/fonts/KaTeX_${f}.woff2` })),
];
