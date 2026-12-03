// Utilidades de accesibilidad compartidas por los componentes:
//  - announce: anuncios para lectores de pantalla en una región viva permanente;
//  - texToSpeech / speechFromHtml: lectura en español de fórmulas LaTeX sencillas;
//  - focusableWhenScrollable: regiones con desplazamiento horizontal accesibles con teclado;
import { h } from './dom';
import { texToSpeech } from './speech';

// ---------------------------------------------------------------- anuncios

let politeRegion: HTMLElement | null = null;
let assertiveRegion: HTMLElement | null = null;

function region(assertive: boolean): HTMLElement {
  if (assertive) return (assertiveRegion ??= document.body.appendChild(h('div', { class: 'sr-only', role: 'alert', 'aria-live': 'assertive', 'aria-atomic': 'true' })));
  return (politeRegion ??= document.body.appendChild(h('div', { class: 'sr-only', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' })));
}

/**
 * Anuncia un texto a los lectores de pantalla. La región existe de forma permanente (una región
 * viva creada o mostrada en el mismo instante que su contenido no siempre se anuncia), y se vacía
 * antes de cada anuncio para que dos mensajes iguales seguidos se lean ambos.
 */
export function announce(text: string, assertive = false) {
  const r = region(assertive);
  r.textContent = '';
  setTimeout(() => { r.textContent = text; }, 60);
}

// ---------------------------------------------------------------- fórmulas habladas

// texToSpeech y richToSpeech viven en speech.ts (sin DOM, con pruebas unitarias).
export { richToSpeech, texToSpeech } from './speech';

/** Lectura de un fragmento HTML con fórmulas de KaTeX (usa la fuente TeX de cada fórmula). */
export function speechFromHtml(html: string): string {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  tmp.querySelectorAll('.katex').forEach(k => {
    const texSrc = k.querySelector('annotation[encoding="application/x-tex"]')?.textContent ?? '';
    k.replaceWith(document.createTextNode(` ${texToSpeech(texSrc)} `));
  });
  tmp.querySelectorAll('[aria-hidden="true"]').forEach(n => n.remove());
  return (tmp.textContent ?? '').replace(/\s+/g, ' ').trim();
}

// ---------------------------------------------------------------- regiones desplazables

// Medir el desbordamiento (scrollWidth) obliga a maquetar la página si hay cambios pendientes: medir
// desde un MutationObserver, un requestAnimationFrame o un setTimeout metía en la tarea la maquetación
// completa de cada ejercicio nuevo. Por eso solo se mide dentro del ResizeObserver, que el navegador
// llama justo después de maquetar, cuando leer medidas no cuesta nada. Para pedir una comprobación
// (contenido nuevo, fuentes cargadas) basta con volver a observar el elemento: la primera
// notificación de una observación nueva llega en el siguiente fotograma.
const scrollRoot = (n: Node | null) => (n instanceof Element ? n : n?.parentElement)?.closest<HTMLElement>('.scroll-x');

const scrollObserver = typeof ResizeObserver !== 'undefined'
  ? new ResizeObserver(entries => {
    const els = [...new Set(entries.map(e => scrollRoot(e.target)))].filter((e): e is HTMLElement => !!e?.isConnected);
    // Sin margen: un desbordamiento de 1 px (redondeo de KaTeX) también se puede desplazar, y axe lo cuenta.
    const over = els.map(e => e.scrollWidth > e.clientWidth); // primero todas las lecturas…
    els.forEach((e, i) => applyScrollable(e, over[i])); // …después las escrituras (no cambian la maquetación)
  })
  : null;

function recheck(el: HTMLElement | null | undefined) {
  if (!el) return;
  if (!scrollObserver) { requestAnimationFrame(() => applyScrollable(el, el.scrollWidth > el.clientWidth)); return; }
  scrollObserver.unobserve(el);
  scrollObserver.observe(el);
}

// El ResizeObserver solo ve cambios del tamaño de la caja: si cambia el contenido (otro ejercicio) y la
// caja mide lo mismo, el desbordamiento nuevo pasaría inadvertido. Por eso también se vigila el contenido
// y, en cuanto aparece, el tamaño de la fórmula nueva (se ensancha al cargar sus fuentes).
const contentObserver = typeof MutationObserver !== 'undefined'
  ? new MutationObserver(records => {
    for (const el of new Set(records.map(r => scrollRoot(r.target)))) {
      if (!el) continue;
      if (el.firstElementChild) scrollObserver?.observe(el.firstElementChild);
      recheck(el);
    }
  })
  : null;
// Las fuentes de las fórmulas cambian su ancho al terminar de cargar.
if (typeof document !== 'undefined') document.fonts?.addEventListener?.('loadingdone', () => document.querySelectorAll<HTMLElement>('.scroll-x').forEach(recheck));

function applyScrollable(el: HTMLElement, scrollable: boolean) {
  const focusable = el.hasAttribute('tabindex');
  if (scrollable && !focusable) {
    el.tabIndex = 0;
    el.setAttribute('role', 'region');
    if (!el.hasAttribute('aria-label')) { el.setAttribute('aria-label', el.dataset.scrollLabel ?? 'Fórmula (desplazable con las flechas)'); el.dataset.scrollLabeled = ''; }
  } else if (!scrollable && focusable) {
    el.removeAttribute('tabindex');
    el.removeAttribute('role');
    // Solo se quita la etiqueta puesta aquí: sin rol, un aria-label en un div no está permitido.
    if (el.dataset.scrollLabeled !== undefined) { el.removeAttribute('aria-label'); delete el.dataset.scrollLabeled; }
  }
}

/**
 * Hace accesible con teclado un contenedor con desplazamiento horizontal: solo cuando su contenido
 * no cabe, recibe foco (para desplazarlo con las flechas) y un nombre accesible.
 */
export function focusableWhenScrollable<T extends HTMLElement>(el: T, label?: string): T {
  if (label) el.dataset.scrollLabel = label;
  el.classList.add('scroll-x');
  scrollObserver?.observe(el);
  contentObserver?.observe(el, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
  if (el.firstElementChild) scrollObserver?.observe(el.firstElementChild);
  if (!scrollObserver) recheck(el);
  return el;
}
