// Rastreo paso a paso de un programa (0.49.0), como un depurador: el listado con la línea que se ejecuta, la
// pila de llamadas (un marco por función activa, con sus variables), los arreglos como casillas con su índice,
// las referencias y apuntadores como flechas «→ a (main)» y la salida acumulada. En los ordenamientos, los
// arreglos de main se dibujan además como barras: en amarillo las casillas que compara la condición y en verde
// las que acaban de cambiar (un intercambio). Botones para avanzar, retroceder y reproducir; un control
// deslizante para saltar a cualquier paso.
//
// Desde 0.63.0, junto al listado: el diagrama de flujo de la función que se ejecuta (con las mismas líneas del
// lenguaje elegido, el símbolo actual resaltado y la rama que se toma) y, cuando hay varias llamadas, el árbol de
// llamadas que crece paso a paso. Se ven lado a lado (uno debajo del otro en el celular) o en pestañas; la
// preferencia se guarda en el navegador.
import type { CodeLang, CodeListing, ExecFrame, ExecSpec, ExecVar, FlowNode, FlowSpec, ViewLang } from '../../domain/types';
import { h } from '../dom';
import { esc, rich } from '../adapters/katex';
import { announce, focusableWhenScrollable, speechFromHtml } from '../a11y';
import { highlight, onPsShown, VIEW_LABEL, viewFor } from './code-view';
import { heapSvg } from './heap-diagram';
import { filesHtml } from './files-diagram';
import { flowchartSvg } from './flowchart';
import { callTreeSvg, callTreeText } from './call-tree';
import { callTreeMark, fitTree, flowMark } from './diagram-marks';

const PLAY_MS = 650;
const LAYOUT_KEY = 'math-lab:stepper-layout';
type Layout = 'side' | 'tabs';
type Pane = 'code' | 'flow' | 'tree';
const layoutPref = (): Layout => { try { return localStorage.getItem(LAYOUT_KEY) === 'tabs' ? 'tabs' : 'side'; } catch { return 'side'; } };
const setLayoutPref = (l: Layout) => { try { localStorage.setItem(LAYOUT_KEY, l); } catch { /* sin almacenamiento: vale para esta visita */ } };
const PANE_LABEL: Record<Pane, string> = { code: 'Código', flow: 'Diagrama de flujo', tree: 'Árbol de llamadas' };

/** Las instrucciones de un diagrama (para saber en qué diagrama está la instrucción actual). */
function idsOf(ns: FlowNode[], out: Set<number>): Set<number> {
  for (const n of ns) {
    n.ids?.forEach(i => out.add(i));
    if (n.k === 'if') { idsOf(n.yes, out); idsOf(n.no, out); }
    else if (n.k === 'loop') idsOf(n.body, out);
    else if (n.k === 'switch') n.cases.forEach(c => idsOf(c.body, out));
  }
  return out;
}
/** Desplaza un contenedor (no la página) para que se vea el elemento. */
function reveal(box: HTMLElement, el: Element | null) {
  if (!el || !box.clientWidth) return;
  const b = box.getBoundingClientRect(), r = el.getBoundingClientRect();
  if (r.left < b.left || r.right > b.right) box.scrollLeft += r.left - b.left - (b.width - r.width) / 2;
  if (r.top < b.top || r.bottom > b.bottom) box.scrollTop += r.top - b.top - (b.height - r.height) / 2;
}

/** Claves «marco/variable[/casilla]» con su valor, para marcar lo que cambió respecto al paso anterior. */
function cellsOf(f: ExecFrame): Map<string, string> {
  const m = new Map<string, string>();
  f.stack.forEach((fr, k) => fr.vars.forEach(v => {
    const key = `${k}/${fr.fn}/${v.name}`;
    if (v.cells) v.cells.forEach((x, i) => m.set(`${key}/${i}`, x));
    else if (v.rows) v.rows.forEach((r, i) => r.forEach((x, j) => m.set(`${key}/${i}/${j}`, x)));
    else if (v.fields) v.fields.forEach(([n, x]) => m.set(`${key}/${n}`, x));
    else m.set(key, v.text);
  }));
  return m;
}

const isInt = (s: string) => /^-?\d+$/.test(s);

export function Stepper(spec: ExecSpec, code: CodeListing, lang: CodeLang): { el: HTMLElement; setLang(l: CodeLang): void } {
  const frames = spec.frames;
  const n = frames.length;
  let at = 0, pref: CodeLang = lang, cur: ViewLang = viewFor(code, lang), timer: number | null = null;
  const uid = `stp-${Math.random().toString(36).slice(2, 8)}`;

  const btn = (label: string, text: string, onclick: () => void) => h('button', { type: 'button', class: 'btn ghost stp-btn', 'aria-label': label, title: label, onclick }, text);
  const first = btn('Ir al inicio del rastreo', '⏮', () => go(0, true));
  const back = btn('Retroceder una instrucción', '◀ Atrás', () => go(at - 1, true));
  const play = h('button', { type: 'button', class: 'btn stp-btn stp-play', 'aria-pressed': 'false', onclick: () => toggle() }, 'Reproducir');
  const fwd = btn('Avanzar una instrucción', 'Avanzar ▶', () => go(at + 1, true));
  const last = btn('Ir al final del rastreo', '⏭', () => go(n - 1, true));
  const range = h('input', { type: 'range', min: 0, max: n - 1, value: 0, class: 'stp-range', id: `${uid}-r`, 'aria-label': 'Paso del rastreo' }) as HTMLInputElement;
  range.addEventListener('input', () => { stop(); go(Number(range.value), false); });
  const count = h('span', { class: 'stp-count', 'aria-hidden': 'true' });
  const note = h('p', { class: 'stp-note' });
  const codeNote = h('p', { class: 'stp-code-note', hidden: true });
  const pre = h('pre', { class: 'code stp-code', tabindex: 0, role: 'region', 'aria-label': 'Programa: la línea marcada es la que se ejecuta' });
  const stack = h('div', { class: 'stp-stack' });
  const bars = spec.bars ? h('div', { class: 'stp-bars' }) : null;
  // Programación 2: los nodos del montón como cajas y flechas.
  const heap = frames.some(f => f.heap) ? h('div', { class: 'stp-heap' }) : null;
  // Programación 2 (0.65.0): los archivos de texto, con sus renglones, el búfer y quién los tiene abiertos.
  const filesBox = frames.some(f => f.files) ? h('div', { class: 'stp-files' }) : null;
  const out = h('pre', { class: 'stp-out', id: `${uid}-out` });

  // Diagramas (0.63.0)
  const allFlows = spec.flows ?? {};
  const calls = spec.calls && spec.calls.length >= 2 ? spec.calls : null;
  const hasFlow = Object.values(allFlows).some(x => x && x.length);
  const panes: Pane[] = ['code', ...(hasFlow ? ['flow' as const] : []), ...(calls ? ['tree' as const] : [])];
  const visual = panes.length > 1;
  let layout: Layout = layoutPref();
  // Con recursión (una llamada dentro de otra) se empieza por el árbol.
  let dview: Pane = calls && calls.some(c => c.parent >= 0) ? 'tree' : hasFlow ? 'flow' : 'tree';
  let tab: Pane = 'code';
  let flows: FlowSpec[] = [], flowIds: Set<number>[] = [], shownFlow = -1, followed = -1;
  const flowNote = h('p', { class: 'stp-code-note', hidden: true });
  const fnBar = h('div', { class: 'stp-fns', role: 'group', 'aria-label': 'Función del diagrama' });
  const flowBox = h('div', { class: 'stp-flow', tabindex: 0, role: 'region', 'aria-label': 'Diagrama de flujo: el símbolo marcado es el que se ejecuta' });
  const flowPane = h('div', { class: 'stp-pane stp-pane-flow' }, flowNote, fnBar, flowBox);
  const treeBox = h('div', { class: 'stp-tree', tabindex: 0, role: 'region', 'aria-label': 'Árbol de llamadas: la llamada marcada es la que se ejecuta' });
  const treeText = h('p', { class: 'sr-only', 'aria-live': 'off' });
  const treeLegend = h('p', { class: 'stp-legend' },
    h('span', { class: 'stp-key ct-k-cur' }, 'se ejecuta'), h('span', { class: 'stp-key ct-k-open' }, 'espera su resultado'), h('span', { class: 'stp-key ct-k-done' }, 'ya terminó'));
  const treePane = h('div', { class: 'stp-pane stp-pane-tree' }, treeLegend, treeBox, treeText);
  if (calls) treeBox.innerHTML = callTreeSvg(calls);

  const paneTabs = (cls: string, label: string, list: Pane[], onPick: (p: Pane) => void) => {
    const bar = h('div', { class: `stp-tabs ${cls}`, role: 'tablist', 'aria-label': label });
    const btns = list.map(p => h('button', { type: 'button', role: 'tab', 'data-pane': p, id: `${uid}-${cls}-${p}`, onclick: () => onPick(p) }, PANE_LABEL[p]));
    bar.append(...btns);
    bar.addEventListener('keydown', ev => {
      const k = btns.indexOf(ev.target as HTMLButtonElement);
      if (k < 0 || (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft' && ev.key !== 'Home' && ev.key !== 'End')) return;
      ev.preventDefault(); ev.stopPropagation();
      const j = ev.key === 'Home' ? 0 : ev.key === 'End' ? btns.length - 1 : (k + (ev.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length;
      btns[j].focus(); onPick(list[j]);
    });
    const sync = (cur: Pane) => btns.forEach((b, j) => { const on = list[j] === cur; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    return { bar, sync };
  };
  const mainTabs = paneTabs('stp-main-tabs', 'Vista del rastreo', panes, p => { tab = p; arrange(); });
  const diagTabs = paneTabs('stp-diag-tabs', 'Diagrama', panes.filter(p => p !== 'code'), p => { dview = p; arrange(); });
  const layBtn = (l: Layout, text: string, title: string) => h('button', { type: 'button', class: 'stp-lay', 'data-layout': l, 'aria-pressed': 'false', title, onclick: () => { layout = l; setLayoutPref(l); arrange(); } }, text);
  const layBar = h('div', { class: 'stp-layout', role: 'group', 'aria-label': 'Acomodo del código y el diagrama' },
    layBtn('side', 'Lado a lado', 'El código y el diagrama juntos (uno debajo del otro en pantallas angostas)'), layBtn('tabs', 'Pestañas', 'Una cosa a la vez, en pestañas'));

  // Sin versión en C (0.68.0, clases), el rastreo se muestra en C++.
  const shownLang = (): ViewLang => (code[cur] !== undefined && !(cur === 'c' && code.noC !== undefined) ? cur : code.noC !== undefined ? 'cpp' : 'c');
  let lineEls: HTMLElement[] = [];
  function paintCode() {
    const l = shownLang();
    const src = code[l] ?? code.c;
    pre.innerHTML = `<code>${src.split('\n').map(x => `<span class="ln">${highlight(x, l) || ' '}</span>`).join('\n')}</code>`;
    lineEls = [...pre.querySelectorAll<HTMLElement>('.ln')];
    codeNote.hidden = l === cur;
    codeNote.textContent = l === cur ? '' : `Este programa no tiene versión en ${VIEW_LABEL[cur]}: el rastreo se muestra en ${VIEW_LABEL[l]}.`;
    // El diagrama usa las líneas del mismo lenguaje (o las de C si ese lenguaje no tiene diagrama).
    const fl = allFlows[l]?.length ? l : allFlows.c?.length ? 'c' : (Object.keys(allFlows) as ViewLang[]).find(k => allFlows[k]?.length);
    flows = fl ? allFlows[fl]! : [];
    flowIds = flows.map(x => idsOf(x.nodes, new Set()));
    flowNote.hidden = !fl || fl === l;
    flowNote.textContent = fl && fl !== l ? `El diagrama se muestra con las líneas de ${VIEW_LABEL[fl]}.` : '';
    fnBar.innerHTML = '';
    fnBar.hidden = flows.length < 2;
    flows.forEach((x, k) => fnBar.appendChild(h('button', { type: 'button', class: 'stp-fn-btn', 'data-k': k, 'aria-pressed': 'false', onclick: () => showFlow(k, true) }, h('code', {}, x.fn ?? (k ? `función ${k}` : 'main')))));
    shownFlow = -1; followed = -1;
  }

  function showFlow(k: number, mark: boolean) {
    if (k !== shownFlow && flows[k]) {
      shownFlow = k;
      flowBox.innerHTML = flowchartSvg(flows[k]);
      fnBar.querySelectorAll('.stp-fn-btn').forEach((b, j) => b.setAttribute('aria-pressed', String(j === k)));
    }
    if (mark) markFlow();
  }
  function markFlow() {
    const f = frames[at];
    const hit = flowMark(flowBox, f.fl, f.br);
    if (!flowBox.hidden) reveal(flowBox, hit);
  }

  function varHtml(v: ExecVar, k: number, fn: string, prev: Map<string, string> | null, now: Map<string, string>, reads: Set<string>): string {
    const key = `${k}/${fn}/${v.name}`;
    const ch = (kk: string) => (prev && prev.get(kk) !== now.get(kk) ? ' ch' : '');
    const vn = v.name === 'this' && v.kind === 'ref' ? (shownLang() === 'py' || shownLang() === 'rs' ? 'self' : shownLang() === 'c' ? v.cName ?? 'this' : 'this') : v.name;
    const name = `<dt><code>${esc(vn)}</code></dt>`;
    if (v.cells) {
      const idx = v.cells.map((_, i) => `<th scope="col">${i}</th>`).join('');
      const val = v.cells.map((x, i) => `<td class="${(ch(`${key}/${i}`) + (reads.has(`${k}/${v.name}/${i}`) ? ' rd' : '')).trim()}">${esc(x)}</td>`).join('');
      return `${name}<dd><table class="stp-arr"><caption class="sr-only">Arreglo ${esc(v.name)}</caption><thead><tr>${idx}</tr></thead><tbody><tr>${val}</tr></tbody></table></dd>`;
    }
    if (v.rows) {
      if (v.kind === 'objs') return `${name}<dd><ol class="stp-objs" start="0">${v.rows.map((r, i) => `<li><span class="stp-i">[${i}]</span> ${r.map((x, j) => `<span class="stp-f${ch(`${key}/${i}/${j}`)}">${esc(x)}</span>`).join(' ')}</li>`).join('')}</ol></dd>`;
      const head = `<tr><td></td>${v.rows[0].map((_, j) => `<th scope="col">${j}</th>`).join('')}</tr>`;
      return `${name}<dd><table class="stp-arr stp-mat"><caption class="sr-only">Matriz ${esc(v.name)}</caption><thead>${head}</thead><tbody>${v.rows.map((r, i) => `<tr><th scope="row">${i}</th>${r.map((x, j) => `<td class="${ch(`${key}/${i}/${j}`).trim()}">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></dd>`;
    }
    if (v.fields) return `${name}<dd class="stp-obj">${v.fields.map(([f, x]) => `<span class="stp-f${ch(`${key}/${f}`)}"><code>.${esc(f)}</code> = ${esc(x)}</span>`).join(' ')}</dd>`;
    const cls = v.kind === 'ref' ? 'stp-ref' : v.shared ? 'stp-val stp-shared' : 'stp-val';
    return `${name}<dd class="${cls}${ch(key)}">${esc(v.text)}${v.shared ? ' <span class="stp-tag">compartida</span>' : ''}</dd>`;
  }

  function barsHtml(f: ExecFrame, prev: Map<string, string> | null, now: Map<string, string>, reads: Set<string>): string {
    const main = f.stack[0];
    const arrs = main.vars.filter(v => v.kind === 'arr' && v.cells && v.cells.length >= 2 && v.cells.every(isInt));
    return arrs.map(v => {
      const xs = v.cells!.map(Number);
      const max = Math.max(1, ...xs.map(Math.abs));
      const W = 28, G = 6, H = 90, w = xs.length * (W + G) - G;
      const rects = xs.map((x, i) => {
        const key = `0/${main.fn}/${v.name}/${i}`;
        const cls = prev && prev.get(key) !== now.get(key) ? 'ch' : reads.has(`0/${v.name}/${i}`) ? 'rd' : '';
        const hh = Math.max(3, Math.round((Math.abs(x) / max) * H));
        const X = i * (W + G);
        return `<rect class="${cls}" x="${X}" y="${H - hh + 16}" width="${W}" height="${hh}" rx="3"/><text x="${X + W / 2}" y="${H + 30}" text-anchor="middle">${x}</text><text class="ix" x="${X + W / 2}" y="11" text-anchor="middle">${i}</text>`;
      }).join('');
      return `<figure><svg viewBox="-2 0 ${w + 4} ${H + 36}" width="${w + 4}" role="img" aria-label="Arreglo ${esc(v.name)} como barras: ${xs.join(', ')}">${rects}</svg><figcaption><code>${esc(v.name)}</code></figcaption></figure>`;
    }).join('');
  }

  function paint() {
    const f = frames[at];
    const prevF = at > 0 ? frames[at - 1] : null;
    const now = cellsOf(f), prev = prevF ? cellsOf(prevF) : null;
    const reads = new Set(f.reads.map(([k, a, i]) => `${k}/${a}/${i}`));
    count.textContent = `Paso ${at + 1} de ${n}`;
    range.value = String(at);
    range.setAttribute('aria-valuetext', `Paso ${at + 1} de ${n}`);
    note.innerHTML = rich(f.note || 'Se ejecuta la línea marcada.');
    lineEls.forEach(e => e.classList.remove('cur'));
    const ln = f.line[shownLang()];
    const el = ln !== undefined ? lineEls[ln] : undefined;
    if (el) {
      el.classList.add('cur');
      // Solo se desplaza el listado, no la página.
      const top = el.offsetTop - pre.offsetTop;
      if (top < pre.scrollTop || top + el.offsetHeight > pre.scrollTop + pre.clientHeight) pre.scrollTop = Math.max(0, top - pre.clientHeight / 2);
    }
    const k0 = f.stack.length - 1;
    stack.innerHTML = f.stack.map((fr, k) => ({ fr, k })).reverse().map(({ fr, k }) =>
      `<section class="stp-frame${k === k0 ? ' stp-now' : ''}" aria-label="Marco de ${esc(fr.fn)}${k === k0 ? ' (función actual)' : ''}"><p class="stp-fn"><code>${esc(fr.fn)}</code>${k === k0 && f.stack.length > 1 ? ' <span class="stp-tag">actual</span>' : ''}</p>`
      + (fr.vars.length ? `<dl>${fr.vars.map(v => varHtml(v, k, fr.fn, prev, now, reads)).join('')}</dl>` : '<p class="stp-empty">Sin variables todavía.</p>')
      + '</section>').join('');
    if (bars) bars.innerHTML = barsHtml(f, prev, now, reads);
    if (heap) heap.innerHTML = f.heap ? heapSvg(f.heap, prevF?.heap) : '<p class="hp-empty">No hay nodos en el montón.</p>';
    if (filesBox) filesBox.innerHTML = filesHtml(f.files ?? [], prevF?.files);
    out.textContent = f.out || ' ';
    if (flows.length) {
      // El diagrama sigue a la ejecución cuando pasa a otra función.
      const k = f.fl === undefined ? -1 : flowIds.findIndex(x => x.has(f.fl!));
      if (k >= 0 && k !== followed) { followed = k; showFlow(k, false); }
      else if (shownFlow < 0) showFlow(0, false);
      markFlow();
    }
    if (calls) {
      const c = callTreeMark(treeBox, calls, at, f.cn);
      reveal(treeBox, c);
      treeText.textContent = `Llamadas hechas: ${callTreeText(calls, at).join('; ') || 'ninguna'}.`;
    }
    first.toggleAttribute('disabled', at === 0); back.toggleAttribute('disabled', at === 0);
    fwd.toggleAttribute('disabled', at === n - 1); last.toggleAttribute('disabled', at === n - 1);
  }

  function go(i: number, speak: boolean) {
    at = Math.max(0, Math.min(n - 1, i));
    paint();
    if (at === n - 1) stop();
    if (speak && !timer) announce(`Paso ${at + 1} de ${n}. ${speechFromHtml(note.innerHTML)}`);
  }
  function stop() {
    if (timer !== null) { clearInterval(timer); timer = null; }
    play.textContent = 'Reproducir'; play.setAttribute('aria-pressed', 'false');
  }
  function toggle() {
    if (timer !== null) { stop(); return; }
    if (at === n - 1) go(0, false);
    play.textContent = 'Pausar'; play.setAttribute('aria-pressed', 'true');
    timer = window.setInterval(() => {
      if (!root.isConnected) { stop(); return; }
      go(at + 1, false);
    }, PLAY_MS);
  }

  const legend = h('p', { class: 'stp-legend' },
    h('span', { class: 'stp-key ch' }, 'cambió en este paso'),
    h('span', { class: 'stp-key rd' }, 'lo compara la condición'));
  const root = h('div', { class: 'stepper', role: 'group', 'aria-label': 'Rastreo paso a paso' },
    h('div', { class: 'stp-controls' }, first, back, play, fwd, last, count),
    range,
    note,
    visual ? h('div', { class: 'stp-viewbar' }, mainTabs.bar, layBar) : null,
    h('div', { class: 'stp-body' },
      h('div', { class: 'stp-left' }, h('div', { class: 'stp-pane stp-pane-code' }, codeNote, pre)),
      h('div', { class: 'stp-right' },
        filesBox ? h('p', { class: 'stp-h' }, 'Archivos') : null,
        filesBox ? focusableWhenScrollable(filesBox, 'Archivos (desplazable con las flechas)') : null,
        h('p', { class: 'stp-h' }, heap ? 'Memoria' : 'Memoria (pila de llamadas)'),
        legend,
        bars,
        heap ? h('p', { class: 'stp-h' }, 'Montón (nodos creados con malloc / new)') : null,
        heap ? focusableWhenScrollable(heap, 'Montón (desplazable con las flechas)') : null,
        heap ? h('p', { class: 'stp-h' }, 'Pila de llamadas') : null,
        focusableWhenScrollable(stack, 'Memoria (desplazable con las flechas)'),
        h('p', { class: 'stp-h', id: `${uid}-oh` }, 'Salida'),
        out)));
  root.addEventListener('keydown', ev => {
    if (ev.target instanceof HTMLInputElement || (ev.target as HTMLElement).getAttribute?.('role') === 'tab') return;
    // En el listado y en los diagramas (desplazables) las flechas desplazan.
    const scroller = ev.target instanceof HTMLPreElement || ev.target === flowBox || ev.target === treeBox;
    if (ev.key === 'ArrowRight' && !scroller) { ev.preventDefault(); stop(); go(at + 1, true); }
    else if (ev.key === 'ArrowLeft' && !scroller) { ev.preventDefault(); stop(); go(at - 1, true); }
  });
  for (const b of [first, back, fwd, last]) b.addEventListener('click', () => stop(), { capture: true });

  // Acomodo: lado a lado (código | diagrama, y abajo la memoria) o pestañas (código, diagrama o árbol a la
  // izquierda y la memoria a la derecha, como antes de 0.63.0).
  const body = root.querySelector<HTMLElement>('.stp-body')!;
  const left = root.querySelector<HTMLElement>('.stp-left')!;
  const codePane = root.querySelector<HTMLElement>('.stp-pane-code')!;
  const diag = h('div', { class: 'stp-diag' }, diagTabs.bar, flowPane, treePane);
  function arrange() {
    if (!visual) return;
    root.dataset.layout = layout;
    layBar.querySelectorAll('.stp-lay').forEach(b => b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.layout === layout)));
    mainTabs.bar.hidden = layout !== 'tabs';
    let show: Pane;
    if (layout === 'side') {
      if (diag.parentElement !== left) left.appendChild(diag);
      if (flowPane.parentElement !== diag) diag.append(flowPane, treePane);
      diagTabs.bar.hidden = panes.length < 3;
      diagTabs.sync(dview);
      codePane.hidden = false;
      show = dview;
      body.classList.add('stp-side');
    } else {
      if (diag.parentElement) diag.remove();
      left.append(flowPane, treePane);
      mainTabs.sync(tab);
      codePane.hidden = tab !== 'code';
      show = tab;
      body.classList.remove('stp-side');
    }
    flowPane.hidden = show !== 'flow';
    treePane.hidden = show !== 'tree';
    for (const [p, box] of [['code', codePane], ['flow', flowPane], ['tree', treePane]] as const) {
      if (layout === 'tabs') { box.setAttribute('role', 'tabpanel'); box.setAttribute('aria-labelledby', `${uid}-stp-main-tabs-${p}`); }
      else if (p !== 'code' && panes.length > 2) { box.setAttribute('role', 'tabpanel'); box.setAttribute('aria-labelledby', `${uid}-stp-diag-tabs-${p}`); }
      else { box.removeAttribute('role'); box.removeAttribute('aria-labelledby'); }
    }
    // Al mostrarse, se desplaza a lo que se ejecuta.
    requestAnimationFrame(() => {
      if (!flowPane.hidden) reveal(flowBox, flowBox.querySelector('.fc-n.cur'));
      if (!treePane.hidden) { fitTree(treeBox); reveal(treeBox, treeBox.querySelector('.ct-n.cur')); }
    });
  }
  if (calls && typeof ResizeObserver !== 'undefined') {
    let lastW = 0;
    new ResizeObserver(() => { if (treeBox.clientWidth && treeBox.clientWidth !== lastW) { lastW = treeBox.clientWidth; fitTree(treeBox); } }).observe(treeBox);
  }
  paintCode();
  paint();
  arrange();
  const relang = () => { const v = viewFor(code, pref); if (v === cur) return; cur = v; paintCode(); paint(); };
  if (code.ps !== undefined) { const off = onPsShown(() => { if (!root.isConnected && root.dataset.seen) { off(); return; } relang(); }); requestAnimationFrame(() => { root.dataset.seen = '1'; }); }
  return { el: root, setLang: l => { pref = l; relang(); } };
}
