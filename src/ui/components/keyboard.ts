// Teclado matemático propio (reemplaza al de MathLive, que no funciona dentro de iframes).
// Funciona con ratón, táctil y teclado; no roba el foco del campo activo.
import type { Store } from '../../app/store';
import type { Controller } from '../../app/controller';
import { h } from '../dom';
import { icon } from '../icons';
import { tex } from '../adapters/katex';
import { activeField, command, insertLatex, onActiveFieldChange, setNativeKeyboard } from '../adapters/mathfield';

/** [etiqueta LaTeX, acción, descripción, clase extra] — acción: LaTeX a insertar o "cmd:comando" */
type Key = [label: string, action: string, title: string, cls?: string];
interface Layer { id: string; label: string; name: string; rows: Key[][] }

const D = (n: string): Key => [n, n, n];
const LAYERS: Layer[] = [
  {
    id: 'num', label: '123', name: 'Números y operaciones', rows: [
      [D('7'), D('8'), D('9'), ['\\div', '\\frac{#@}{#?}', 'Fracción'], ['(', '\\left(#0\\right)', 'Paréntesis'], ['x^{\\square}', '#@^{#?}', 'Potencia']],
      [D('4'), D('5'), D('6'), ['\\times', '\\cdot', 'Por'], ['\\sqrt{\\square}', '\\sqrt{#0}', 'Raíz cuadrada'], ['i', 'i', 'Unidad imaginaria']],
      [D('1'), D('2'), D('3'), ['-', '-', 'Menos'], ['\\pi', '\\pi', 'Pi'], [',', ',', 'Coma (separar)']],
      [D('0'), ['.', '.', 'Punto decimal'], ['\\{\\,\\}', '\\left\\lbrace #0\\right\\rbrace', 'Llaves de conjunto'], ['+', '+', 'Más'], ['\\pm', '\\pm', 'Más-menos'], ['^{\\circ}', '^{\\circ}', 'Grados']],
    ],
  },
  {
    id: 'cx', label: 'ℂ', name: 'Números complejos', rows: [
      [['i', 'i', 'Unidad imaginaria'], ['\\pi', '\\pi', 'Pi'], ['e^{\\square}', 'e^{#0}', 'Exponencial'], ['\\pm', '\\pm', 'Más-menos'], ['\\frac{\\pi}{\\square}', '\\frac{\\pi}{#0}', 'Fracción de π']],
      [['\\cos', '\\cos\\left(#0\\right)', 'Coseno'], ['\\sin', '\\sin\\left(#0\\right)', 'Seno'], ['\\operatorname{cis}', '\\operatorname{cis}\\left(#0\\right)', 'cis θ = cos θ + i sen θ'], ['|z|', '\\left|#0\\right|', 'Módulo'], ['\\bar{z}', '\\overline{#0}', 'Conjugado']],
      [['\\sqrt{\\square}', '\\sqrt{#0}', 'Raíz cuadrada'], ['\\sqrt[n]{\\square}', '\\sqrt[#?]{#0}', 'Raíz n-ésima'], ['x^{\\square}', '#@^{#?}', 'Potencia'], ['\\frac{\\square}{\\square}', '\\frac{#@}{#?}', 'Fracción'], ['^{\\circ}', '^{\\circ}', 'Grados']],
    ],
  },
  {
    id: 'set', label: '∪ ∩', name: 'Conjuntos', rows: [
      [['\\cup', '\\cup', 'Unión'], ['\\cap', '\\cap', 'Intersección'], ['\\setminus', '\\setminus', 'Diferencia'], ['\\triangle', '\\triangle', 'Diferencia simétrica'], ['X^{c}', '#@^{c}', 'Complemento']],
      [['A', 'A', 'Conjunto A'], ['B', 'B', 'Conjunto B'], ['C', 'C', 'Conjunto C'], ['U', 'U', 'Universo'], ['\\varnothing', '\\varnothing', 'Conjunto vacío']],
      [['\\{\\,\\}', '\\left\\lbrace #0\\right\\rbrace', 'Llaves de conjunto'], ['(\\,)', '\\left(#0\\right)', 'Paréntesis / par ordenado'], [',', ',', 'Coma'], ['\\overline{X}', '\\overline{#0}', 'Complemento (barra)'], ['\\times', '\\times', 'Producto cartesiano']],
    ],
  },
  {
    id: 'iv', label: '[a,b)', name: 'Intervalos', rows: [
      [['[\\,', '[', 'Corchete izquierdo (incluye el extremo)'], ['(\\,', '(', 'Paréntesis izquierdo (excluye el extremo)'], [',', ',', 'Coma'], ['\\,]', ']', 'Corchete derecho (incluye el extremo)'], ['\\,)', ')', 'Paréntesis derecho (excluye el extremo)'], ['\\infty', '\\infty', 'Infinito']],
      [D('7'), D('8'), D('9'), ['-', '-', 'Menos'], ['\\cup', '\\cup', 'Unión de intervalos'], ['\\mathbb{R}', '\\mathbb{R}', 'Números reales']],
      [D('4'), D('5'), D('6'), ['\\frac{\\square}{\\square}', '\\frac{#@}{#?}', 'Fracción'], ['\\setminus', '\\setminus', 'Quitar (todos los reales salvo…)'], ['\\{\\,\\}', '\\left\\lbrace #0\\right\\rbrace', 'Llaves (puntos aislados)']],
      [D('1'), D('2'), D('3'), D('0'), ['.', '.', 'Punto decimal'], ['\\varnothing', '\\varnothing', 'Conjunto vacío']],
    ],
  },
  {
    id: 'seq', label: 'aₙ', name: 'Sucesiones', rows: [
      [D('7'), D('8'), D('9'), ['\\frac{\\square}{\\square}', '\\frac{#@}{#?}', 'Fracción'], ['(\\,)', '\\left(#0\\right)', 'Paréntesis'], ['x^{\\square}', '#@^{#?}', 'Potencia']],
      [D('4'), D('5'), D('6'), ['\\cdot', '\\cdot', 'Por'], ['n', 'n', 'Variable n'], ['a_{n}', 'a_{n}=', 'a sub n igual']],
      [D('1'), D('2'), D('3'), ['-', '-', 'Menos'], ['+', '+', 'Más'], [',', ',', 'Coma (separar)']],
      [D('0'), ['.', '.', 'Punto decimal'], ['=', '=', 'Igual'], ['S_{n}', 'S_{n}=', 'S sub n igual'], ['n^{2}', 'n^{2}', 'n al cuadrado'], ['x', 'x', 'Incógnita x']],
    ],
  },
  {
    id: 'fx', label: 'f(x)', name: 'Funciones (Cálculo)', rows: [
      [D('7'), D('8'), D('9'), ['\\frac{\\square}{\\square}', '\\frac{#@}{#?}', 'Fracción'], ['(\\,)', '\\left(#0\\right)', 'Paréntesis'], ['x^{\\square}', '#@^{#?}', 'Potencia'], ['x', 'x', 'Variable x']],
      [D('4'), D('5'), D('6'), ['\\cdot', '\\cdot', 'Por'], ['e^{\\square}', 'e^{#0}', 'Exponencial'], ['\\ln', '\\ln\\left(#0\\right)', 'Logaritmo natural'], ['\\sqrt{\\square}', '\\sqrt{#0}', 'Raíz cuadrada']],
      [D('1'), D('2'), D('3'), ['-', '-', 'Menos'], ['+', '+', 'Más'], ['\\sqrt[n]{\\square}', '\\sqrt[#?]{#0}', 'Raíz n-ésima'], ['\\pi', '\\pi', 'Pi']],
      [D('0'), ['.', '.', 'Punto decimal'], ['\\sin', '\\sin\\left(#0\\right)', 'Seno'], ['\\cos', '\\cos\\left(#0\\right)', 'Coseno'], ['\\tan', '\\tan\\left(#0\\right)', 'Tangente'], ['\\sec', '\\sec\\left(#0\\right)', 'Secante'], ['C', 'C', 'Constante de integración']],
    ],
  },
  {
    id: 'real', label: 'ℝ', name: 'Números reales', rows: [
      [D('7'), D('8'), D('9'), ['\\frac{\\square}{\\square}', '\\frac{#@}{#?}', 'Fracción'], ['(\\,)', '\\left(#0\\right)', 'Paréntesis'], ['x^{\\square}', '#@^{#?}', 'Potencia'], ['\\sqrt{\\square}', '\\sqrt{#0}', 'Raíz cuadrada']],
      [D('4'), D('5'), D('6'), ['\\cdot', '\\cdot', 'Por'], ['\\sqrt[3]{\\square}', '\\sqrt[3]{#0}', 'Raíz cúbica'], ['\\sqrt[n]{\\square}', '\\sqrt[#?]{#0}', 'Raíz n-ésima'], ['\\pi', '\\pi', 'Pi']],
      [D('1'), D('2'), D('3'), ['-', '-', 'Menos'], ['+', '+', 'Más'], [',', ',', 'Coma (separar valores)'], ['\\varnothing', '\\varnothing', 'Ninguno']],
      [D('0'), ['.', '.', 'Punto decimal'], ['e', 'e', 'Número e'], ['\\ln', '\\ln\\left(#0\\right)', 'Logaritmo natural'], ['\\pm', '\\pm', 'Más-menos (dos valores)']],
    ],
  },
  {
    id: 'geo', label: 'xyz', name: 'Geometría analítica', rows: [
      [D('7'), D('8'), D('9'), ['x', 'g:0', 'x'], ['y', 'g:1', 'y'], ['z', 'g:2', 'z'], ['=', '=', 'Igual'], ['(\\,)', '\\left(#0\\right)', 'Paréntesis / punto']],
      [D('4'), D('5'), D('6'), ['t', 'g:3', 't'], ['s', 'g:4', 's'], ['x^{2}', '#@^{2}', 'Al cuadrado'], ['\\frac{\\square}{\\square}', '\\frac{#@}{#?}', 'Fracción'], ['\\sqrt{\\square}', '\\sqrt{#0}', 'Raíz cuadrada']],
      [D('1'), D('2'), D('3'), ['-', '-', 'Menos'], ['+', '+', 'Más'], ['\\hat{i}', '\\hat{i}', 'Vector unitario i'], ['\\hat{j}', '\\hat{j}', 'Vector unitario j'], ['\\hat{k}', '\\hat{k}', 'Vector unitario k']],
      [D('0'), ['.', '.', 'Punto decimal'], [',', ',', 'Coma (separar coordenadas o ecuaciones)'], ['\\cos', '\\cos #0', 'Coseno'], ['\\sin', '\\sin #0', 'Seno'], ['\\pi', '\\pi', 'Pi'], ['^{\\circ}', '^{\\circ}', 'Grados'], ['\\cdot', '\\cdot', 'Por']],
    ],
  },
  {
    id: 'abc', label: 'abc', name: 'Letras', rows: [
      ['abcdefg'.split('').map(D)].flat() as Key[],
      ['hjkmnpq'.split('').map(D)].flat() as Key[],
      ['rstuvwx'.split('').map(D)].flat() as Key[],
      [D('y'), D('z'), ['\\{\\,\\}', '\\left\\lbrace #0\\right\\rbrace', 'Llaves'], ['(\\,)', '\\left(#0\\right)', 'Paréntesis'], [',', ',', 'Coma'], D('0'), D('1')],
    ],
  },
];

/**
 * En las respuestas por partes (Cálculo, Geometría analítica), cada campo abre su grupo: intervalos, números reales,
 * funciones o, para puntos, ecuaciones y parametrizaciones, el grupo «xyz».
 */
const PART_LAYER: Partial<Record<string, string>> = { interval: 'iv', reals: 'real', fx: 'fx', vector: 'geo', eq: 'geo', param: 'geo' };
const GEO = new Set<string>(['vector', 'eq', 'param']);
const GEO_LETTERS = ['x', 'y', 'z', 't', 's'];
const GREEK: Record<string, string> = { t: '\\theta', s: '\\varphi', p: '\\rho' };
const GREEK_NAME: Record<string, string> = { t: 'θ (theta)', s: 'φ (phi)', p: 'ρ (rho)' };
/**
 * Letras del grupo «xyz»: x, y, z, t, s; en una ecuación en coordenadas polares, cilíndricas o esféricas, primero
 * sus variables (r, θ, z o ρ, θ, φ) y después las que falten.
 */
function geoLettersFor(spec: { kind: string; vars?: string[]; onPts?: unknown } | undefined): string[] {
  if (spec?.kind !== 'eq' || !spec.onPts || !spec.vars) return GEO_LETTERS;
  return [...spec.vars, ...GEO_LETTERS.filter(v => !spec.vars!.includes(v))].slice(0, 5);
}

export function Keyboard(store: Store, ctl: Controller, submit: () => void): HTMLElement {
  let layer = 'num';
  /** Variable de la tecla «n»: la de la respuesta (n, x o, en el paso inductivo, k). */
  let seqVar = 'n';
  /** Letras del grupo «xyz» (cambian en las ecuaciones en coordenadas polares y del espacio). */
  let geoLetters = GEO_LETTERS;
  const tabs = h('div', { class: 'kb-tabs', role: 'tablist', 'aria-label': 'Grupos de teclas' });
  const body = h('div', { class: 'kb-body', id: 'kb-panel', role: 'tabpanel' });
  const nav = h('div', { class: 'kb-nav' },
    key(['\\leftarrow', 'cmd:moveToPreviousChar', 'Mover a la izquierda', 'k-fn']),
    key(['\\rightarrow', 'cmd:moveToNextChar', 'Mover a la derecha', 'k-fn']),
    key(['T:⌫', 'cmd:deleteBackward', 'Borrar', 'k-fn']),
    key(['T:Limpiar', 'cmd:clear', 'Borrar todo el campo', 'k-fn k-wide']),
    key(['T:Verificar', 'cmd:submit', 'Verificar respuesta', 'k-go k-wide']),
  );
  const close = h('button', { class: 'kb-close', type: 'button', 'aria-label': 'Cerrar teclado', title: 'Cerrar (Alt+K)', onclick: () => ctl.toggleKeyboard(false), html: icon('close') });
  const el = h('div', { class: 'kb', role: 'region', 'aria-label': 'Teclado matemático', hidden: true },
    h('div', { class: 'kb-inner' }, h('div', { class: 'kb-top' }, tabs, close), body, nav));

  // Pestañas: flechas, Inicio y Fin cambian de grupo (patrón WAI-ARIA de pestañas con activación automática).
  tabs.addEventListener('keydown', ev => {
    const i = LAYERS.findIndex(l => l.id === layer);
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: LAYERS.length - 1 }[ev.key];
    if (next === undefined) return;
    ev.preventDefault();
    layer = LAYERS[(next + LAYERS.length) % LAYERS.length].id;
    renderLayer();
  });

  // Evita que el clic en el teclado quite el foco al campo
  el.addEventListener('pointerdown', ev => { if ((ev.target as HTMLElement).closest('button')) ev.preventDefault(); });

  function key([label, action, title, cls]: Key): HTMLButtonElement {
    if (action === 'n' && seqVar !== 'n') { label = action = seqVar; title = `Variable ${seqVar}`; }
    if (action.startsWith('g:')) {
      const v = geoLetters[Number(action.slice(2))] ?? 'x';
      const greekVar = GREEK[v] && geoLetters.some(x => x === 'r' || x === 'p');
      label = action = greekVar ? GREEK[v] : v; title = `Variable ${greekVar ? GREEK_NAME[v] : v}`;
    }
    const html = label.startsWith('T:') ? `<span class="k-txt">${label.slice(2)}</span>` : tex(label);
    const b = h('button', { class: `k ${cls ?? ''}`, type: 'button', title, 'aria-label': title, html });
    b.addEventListener('click', () => run(action));
    return b;
  }
  function run(action: string) {
    if (action === 'cmd:submit') { submit(); return; }
    if (action === 'cmd:clear') { const mf = activeField(); if (mf) { mf.setValue(''); mf.focus(); mf.dispatchEvent(new Event('input')); } return; }
    if (action.startsWith('cmd:')) { command(action.slice(4)); return; }
    insertLatex(action);
  }
  function renderLayer() {
    const hadFocus = tabs.contains(document.activeElement);
    tabs.innerHTML = '';
    for (const L of LAYERS) {
      const on = L.id === layer;
      const t = h('button', { class: 'kb-tab', type: 'button', role: 'tab', id: `kb-tab-${L.id}`, 'aria-selected': String(on), 'aria-controls': 'kb-panel', 'aria-label': L.name, title: L.name, tabindex: on ? 0 : -1, 'data-layer': L.id }, L.label);
      t.addEventListener('click', () => { layer = L.id; renderLayer(); });
      tabs.appendChild(t);
    }
    body.setAttribute('aria-labelledby', `kb-tab-${layer}`);
    if (hadFocus) tabs.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
    showSelectedTab();
    body.innerHTML = '';
    for (const row of LAYERS.find(l => l.id === layer)!.rows) body.appendChild(h('div', { class: 'kb-row' }, ...row.map(key)));
  }
  /** Desplaza la barra de pestañas para que se vea la seleccionada (en móvil no caben todas). */
  function showSelectedTab() {
    const t = tabs.querySelector<HTMLElement>('[aria-selected="true"]'); if (!t) return;
    const tr = t.getBoundingClientRect(), br = tabs.getBoundingClientRect();
    if (tr.right > br.right) tabs.scrollLeft += tr.right - br.right + 4;
    else if (tr.left < br.left) tabs.scrollLeft -= br.left - tr.left + 4;
  }
  const syncLayerWithExercise = () => {
    const ex = store.get().exercise; if (!ex) return;
    const k = ex.answer.kind;
    // La tecla de variable escribe la de la respuesta: n en sucesiones, x en polinomios y binomios,
    // k en el paso inductivo (y x en las respuestas por partes de polinomios).
    const a = ex.answer;
    const partVar = a.kind === 'proof' ? a.parts.map(p => p.spec).find(s => s.kind === 'poly' || s.kind === 'nexpr' || s.kind === 'fx') : undefined;
    seqVar = a.kind === 'poly' || a.kind === 'nexpr' || a.kind === 'fx' ? a.variable
      : a.kind === 'proof' ? (partVar && 'variable' in partVar ? partVar.variable : a.multi ? 'x' : 'k')
      : 'n';
    geoLetters = geoLettersFor(a.kind === 'proof' ? a.parts.find(p => GEO.has(p.spec.kind))?.spec : a);
    const letters = ex.answer.kind === 'setLiteral' && /[a-z]/.test(ex.answer.canon);
    const fxPart = a.kind === 'proof' && a.parts.some(p => p.spec.kind === 'fx');
    const realsPart = a.kind === 'proof' && a.parts.some(p => p.spec.kind === 'reals');
    // Geometría analítica: el grupo del primer inciso (puntos, ecuaciones y parametrizaciones usan «xyz»).
    const geoFirst = a.kind === 'proof' && a.parts.some(p => GEO.has(p.spec.kind)) ? PART_LAYER[a.parts[0].spec.kind] : undefined;
    if (GEO.has(k) || geoFirst) { layer = GEO.has(k) ? 'geo' : geoFirst!; renderLayer(); return; }
    layer = k === 'fx' || fxPart ? 'fx' : k === 'reals' || realsPart ? 'real' : k === 'number' || k === 'poly' || k === 'nexpr' || k === 'sequence' || k === 'proof' ? 'seq' : k === 'interval' ? 'iv' : k === 'integer' ? 'num' : k === 'setLiteral' ? (ex.type === 's-cart' || letters ? 'abc' : 'num') : ex.type.startsWith('s-') ? 'set' : (k === 'polar' || k === 'roots') ? 'cx' : 'num';
    renderLayer();
  };
  /** Desplaza el campo activo (o el primero) por encima del teclado si queda tapado. */
  const keepFieldVisible = (mf: HTMLElement | null) => requestAnimationFrame(() => requestAnimationFrame(() => {
    if (el.hidden || !mf) return;
    const r = mf.getBoundingClientRect();
    const limit = innerHeight - el.offsetHeight - 12;
    const top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top-h')) || 60;
    if (r.bottom > limit) scrollBy({ top: r.bottom - limit, behavior: 'smooth' });
    else if (r.top < top + 8) scrollBy({ top: r.top - top - 8, behavior: 'smooth' });
  }));
  let wasOn = false;
  const renderVisibility = () => {
    // En las páginas de inicio y de materia no hay campos de respuesta: el teclado se oculta.
    // Tampoco cuando la respuesta es la salida de un programa (texto libre, sin fórmulas) ni cuando se grafica
    // (los puntos se arrastran o se escriben como texto).
    const on = store.get().prefs.keyboard && !store.get().view && !['output', 'token', 'code', 'graph'].includes(store.get().exercise?.answer.kind ?? '');
    el.hidden = !on;
    if (on && !wasOn) {
      requestAnimationFrame(showSelectedTab);
      const mf = activeField() ?? document.querySelector<HTMLElement>('math-field');
      if (mf && document.activeElement !== mf) mf.focus();
      keepFieldVisible(mf);
    }
    wasOn = on;
    document.body.classList.toggle('kb-open', on);
    if (!on) document.documentElement.style.setProperty('--kb-h', '0px');
    setNativeKeyboard(!(on && matchMedia('(pointer: coarse)').matches));
  };
  // Reserva espacio al final de la página para que el teclado no tape el contenido
  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--kb-h', el.hidden ? '0px' : `${el.offsetHeight}px`);
  }).observe(el);
  const syncLayerWithField = (mf: HTMLElement) => {
    const a = store.get().exercise?.answer;
    if (a?.kind !== 'proof' || !a.multi) return;
    if (!a.parts.some(p => p.spec.kind === 'reals' || p.spec.kind === 'fx' || GEO.has(p.spec.kind))) return;
    const spec = a.parts.find(p => p.key === mf.dataset.key)?.spec;
    const want = PART_LAYER[spec?.kind ?? ''];
    const letters = spec && GEO.has(spec.kind) ? geoLettersFor(spec) : geoLetters;
    if ((want && want !== layer) || letters.join() !== geoLetters.join()) { geoLetters = letters; if (want) layer = want; renderLayer(); }
  };
  onActiveFieldChange(mf => { if (mf) { syncLayerWithField(mf); keepFieldVisible(mf); } });
  store.on(['exercise'], () => { syncLayerWithExercise(); renderVisibility(); });
  store.on(['prefs', 'view'], renderVisibility);
  syncLayerWithExercise();
  renderVisibility();
  return el;
}
