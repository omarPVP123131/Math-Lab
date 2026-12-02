// Utilidades de accesibilidad compartidas por los componentes:
//  - announce: anuncios para lectores de pantalla en una región viva permanente;
//  - texToSpeech / speechFromHtml: lectura en español de fórmulas LaTeX sencillas;
//  - focusableWhenScrollable: regiones con desplazamiento horizontal accesibles con teclado;
import { h } from './dom';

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

const WORDS: Record<string, string> = {
  pi: ' pi ', theta: ' theta ', alpha: ' alfa ', beta: ' beta ', varphi: ' fi ', phi: ' fi ', omega: ' omega ', Delta: ' delta ',
  cos: ' coseno ', sin: ' seno ', tan: ' tangente ', arctan: ' arco tangente ', arg: ' argumento ', equiv: ' congruente con ', pmod: ' módulo ',
  mathcal: '', mathbf: '', mathit: '', colon: ':',
  cup: ' unión ', cap: ' intersección ', setminus: ' menos ', triangle: ' diferencia simétrica ', times: ' por ', cdot: ' por ', div: ' entre ',
  in: ' pertenece a ', notin: ' no pertenece a ', subseteq: ' contenido en ', subsetneq: ' contenido estrictamente en ', subset: ' contenido en ',
  supseteq: ' contiene a ', supsetneq: ' contiene estrictamente a ', emptyset: 'conjunto vacío', varnothing: 'conjunto vacío',
  le: ' menor o igual que ', leq: ' menor o igual que ', ge: ' mayor o igual que ', geq: ' mayor o igual que ', ne: ' distinto de ', neq: ' distinto de ',
  pm: ' más menos ', mid: ' tal que ', dots: ' puntos suspensivos ', ldots: ' puntos suspensivos ', cdots: ' puntos suspensivos ',
  circ: ' grados ', infty: 'infinito', Rightarrow: ' implica ', to: ' en ', mapsto: ' se asigna a ',
  operatorname: '', text: '', mathrm: '', left: '', right: '', quad: ' ', qquad: ' ', lbrace: ' llave ', rbrace: ' llave ',
};
const SETS: Record<string, string> = { N: 'ene', Z: 'zeta', Q: 'cu', R: 'erre', C: 'ce' };

/** Lectura aproximada en español de una expresión LaTeX sencilla (etiquetas, avisos y anuncios). */
export function texToSpeech(src: string): string {
  let s = src;
  const group = String.raw`\{((?:[^{}]|\{[^{}]*\})*)\}`;
  const rx = (p: string) => new RegExp(p.replace(/G/g, group), 'g');
  for (let i = 0; i < 3; i++) {
    s = s
      .replace(rx(String.raw`\\[dt]?frac\s*GG`), ' $1 entre $2 ')
      .replace(rx(String.raw`\\sqrt\s*\[(\w+)\]\s*G`), (_, n: string, x: string) => ` raíz ${n === '3' ? 'cúbica' : n} de ${x} `)
      .replace(rx(String.raw`\\overline\s*G`), ' $1 barra ')
      .replace(rx(String.raw`\\operatorname\s*\{(Re|Im)\}`), (_, w: string) => (w === 'Re' ? ' parte real de ' : ' parte imaginaria de '))
      .replace(rx(String.raw`\^\s*\{\s*c\s*\}`), ' complemento ')
      .replace(rx(String.raw`\\sqrt\s*G`), ' raíz cuadrada de $1 ')
      .replace(rx(String.raw`\\mathbb\s*G`), (_, x: string) => ` ${SETS[x] ?? x} `)
      .replace(rx(String.raw`\\(?:text|mathrm|operatorname)\s*G`), ' $1 ')
      .replace(rx(String.raw`\^\s*G`), (_, e: string) => (e.trim() === '2' ? ' al cuadrado ' : e.trim() === '3' ? ' al cubo ' : e.trim() === '\\circ' ? ' grados ' : ` elevado a ${e} `))
      .replace(rx(String.raw`_\s*G`), ' sub $1 ');
  }
  s = s
    .replace(/\^\s*\\circ/g, ' grados ').replace(/\^\s*c\b/g, ' complemento ').replace(/\\bar\s*(\w)/g, ' $1 barra ')
    .replace(/\^\s*2\b/g, ' al cuadrado ').replace(/\^\s*3\b/g, ' al cubo ').replace(/\^\s*(\w)/g, ' elevado a $1 ')
    .replace(/_\s*(\w)/g, ' sub $1 ')
    .replace(/\\([A-Za-z]+)/g, (_, w: string) => WORDS[w] ?? ` ${w} `)
    .replace(/\\[{}]/g, ' llave ').replace(/\\[,;:! ]/g, ' ')
    .replace(/[{}]/g, ' ')
    .replace(/([A-Z])\s*'/g, '$1 complemento ').replace(/'/g, ' prima ')
    .replace(/=/g, ' igual a ').replace(/\+/g, ' más ').replace(/(^|[^a-záéíóú])-/g, '$1 menos ')
    .replace(/</g, ' menor que ').replace(/>/g, ' mayor que ').replace(/\|/g, ' barra ');
  return s.replace(/\s+/g, ' ').replace(/\s+([,.;:])/g, '$1').trim();
}

/** Texto con fórmulas en `$…$` (como los de los ejercicios) convertido a lectura hablada. */
export const richToSpeech = (t: string) => t.replace(/\$([^$]+)\$/g, (_, m: string) => texToSpeech(m)).replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\s+/g, ' ').trim();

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

const scrollObserver = typeof ResizeObserver !== 'undefined'
  ? new ResizeObserver(entries => { for (const e of entries) { const t = e.target as HTMLElement; syncScrollable(t.classList.contains('scroll-x') ? t : t.parentElement?.closest<HTMLElement>('.scroll-x') ?? t); } })
  : null;
// El ResizeObserver solo ve cambios del tamaño de la caja: si cambia el contenido (otro ejercicio) y la
// caja mide lo mismo, el desbordamiento nuevo pasaría inadvertido. Por eso también se vigila el contenido.
const contentObserver = typeof MutationObserver !== 'undefined'
  ? new MutationObserver(records => {
    const els = new Set(records.map(r => (r.target instanceof HTMLElement ? r.target : r.target.parentElement)?.closest<HTMLElement>('.scroll-x')).filter((e): e is HTMLElement => !!e));
    // Se vigila también el tamaño del contenido nuevo: la fórmula se ensancha al cargar sus fuentes.
    els.forEach(e => { if (e.firstElementChild) scrollObserver?.observe(e.firstElementChild); });
    if (els.size) requestAnimationFrame(() => els.forEach(syncScrollable));
  })
  : null;
// Las fuentes de KaTeX cambian el ancho de las fórmulas al terminar de cargar (se piden al pintar la
// primera fórmula, así que «fonts.ready» al arrancar no basta).
if (typeof document !== 'undefined') document.fonts?.addEventListener?.('loadingdone', () => document.querySelectorAll<HTMLElement>('.scroll-x').forEach(syncScrollable));

function syncScrollable(el: HTMLElement) {
  const scrollable = el.scrollWidth > el.clientWidth + 1;
  if (scrollable) {
    el.tabIndex = 0;
    el.setAttribute('role', 'region');
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.dataset.scrollLabel ?? 'Fórmula (desplazable con las flechas)');
  } else if (el.hasAttribute('tabindex')) {
    el.removeAttribute('tabindex');
    el.removeAttribute('role');
    if (el.dataset.scrollLabel === undefined) el.removeAttribute('aria-label');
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
  requestAnimationFrame(() => syncScrollable(el));
  return el;
}
