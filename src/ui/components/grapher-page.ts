// Página de la graficadora (#graficadora): lista de objetos a la izquierda y lienzo a la derecha. Lo que
// se escribe usa la sintaxis de GeoGebra; los botones copian los comandos para pegarlos allí.
import type { Store } from '../../app/store';
import type { View } from '../../services/routes';
import { fmt, geogebraExecute, type Entry, type Scene } from '../../core/graph';
import { graphHash } from '../../domain/graph-link';
import { storage } from '../../services/storage';
import { h, clear } from '../dom';
import { icon, iconLabel } from '../icons';
import { toast } from './toast';
import { announce } from '../a11y';
import { Grapher, type GrapherApi } from './grapher';

interface Example { title: string; lines: string[]; dim?: 2 | 3 }

/** Ejemplos listos para explorar, por materia. */
export const EXAMPLES: { group: string; items: Example[] }[] = [
  {
    group: 'Geometría analítica',
    items: [
      { title: 'Recta por dos puntos y su pendiente', lines: ['A = (-2, -1)', 'B = (3, 2)', 'r: Line(A, B)', 'm = (y(B) - y(A)) / (x(B) - x(A))'] },
      { title: 'Circunferencia (x − h)² + (y − k)² = r²', lines: ['h = 2', 'k = 1', 'r = 3', 'c: (x - h)^2 + (y - k)^2 = r^2', 'C = (h, k)'] },
      { title: 'Parábola: foco y directriz', lines: ['p = 1', 'x^2 = 4p y', 'F = (0, p)', 'd: y = -p'] },
      { title: 'Elipse y sus focos', lines: ['a = 5', 'b = 3', 'x^2 / a^2 + y^2 / b^2 = 1', 'c = sqrt(a^2 - b^2)', 'F_1 = (c, 0)', 'F_2 = (-c, 0)'] },
      { title: 'Hipérbola y asíntotas', lines: ['a = 3', 'b = 2', 'x^2 / a^2 - y^2 / b^2 = 1', 'y = b / a x', 'y = -b / a x'] },
      { title: 'Intersección de recta y circunferencia', lines: ['c: x^2 + y^2 = 25', 'r: y = x + 1', 'Intersect(c, r)'] },
      { title: 'Suma de vectores (regla del paralelogramo)', lines: ['u = (3, 1)', 'v = (1, 2)', 'w = u + v', 'Vector((3, 1), (4, 3))', 'Vector((1, 2), (4, 3))'] },
      { title: 'Cicloide (curva paramétrica)', lines: ['r = 1', 'Curve(r (t - sin(t)), r (1 - cos(t)), t, 0, 4pi)'] },
      { title: 'Recta y plano en el espacio', lines: ['A = (1, -2, 3)', 'B = (3, 1, 0)', 'Line(A, B)', 'p: 2x - y + 2z = 1'], dim: 3 },
      { title: 'Distancia de un punto a un plano', lines: ['p: 2x - y + 2z = 1', 'Q = (2, 0, 1)', 'd = Distance(Q, p)'], dim: 3 },
      { title: 'Plano por tres puntos', lines: ['A = (2, 0, 0)', 'B = (0, 3, 0)', 'C = (0, 0, 4)', 'Plane(A, B, C)', 'Polygon(A, B, C)'], dim: 3 },
      { title: 'Hélice (curva en el espacio)', lines: ['Curve(2cos(t), 2sin(t), t / 3, t, 0, 6pi)'], dim: 3 },
    ],
  },
  {
    group: 'Cálculo',
    items: [
      { title: 'Recta tangente móvil', lines: ['f(x) = x^3 / 3 - x', 'a = 1.5', 'Tangent(a, f)', 'P = (a, f(a))', "m = f'(a)"] },
      { title: 'De la recta secante a la tangente', lines: ['f(x) = x^2', 'a = 1', 'h = 1', 'P = (a, f(a))', 'Q = (a + h, f(a + h))', 'Line(P, Q)', 'm = (f(a + h) - f(a)) / h'] },
      { title: 'Sumas de Riemann', lines: ['f(x) = x^2 / 4 + 1', 'n = 4', 'LeftSum(f, 0, 4, n)', 'I = Integral(f, 0, 4)'] },
      { title: 'Suma superior e inferior', lines: ['f(x) = sin(x) + 1.5', 'n = 6', 'UpperSum(f, 0, pi, n)', 'LowerSum(f, 0, pi, n)'] },
      { title: 'Área entre dos curvas', lines: ['f(x) = 4 - x^2', 'g(x) = x + 2', 'IntegralBetween(f, g, -2, 1)', 'Intersect(f, g)'] },
      { title: 'Una función y su derivada', lines: ['f(x) = x^3 - 3x', 'Derivative(f)', 'Extremum(f, -3, 3)', 'Root(f, -3, 3)'] },
      { title: 'Asíntotas de una función racional', lines: ['f(x) = (2x + 1) / (x - 1)', 'y = 2', 'x = 1'] },
      { title: 'Familia de funciones con parámetros', lines: ['a = 1', 'b = 0', 'c = 0', 'f(x) = a (x - b)^2 + c'] },
    ],
  },
];

const HELP: [string, string][] = [
  ['f(x) = x^2 - 3', 'Función (también sin nombre: x^2 - 3). Funciones: sqrt, abs, sin, cos, tan, ln, log, exp; se acepta «sen».'],
  ['y = 2x + 1', 'Recta o curva dada por una ecuación en x, y: (x - 2)^2 + (y - 1)^2 = 9, x^2/9 - y^2/4 = 1.'],
  ['A = (1, 2)', 'Punto (mayúscula). Con tres coordenadas, punto del espacio. Los puntos escritos con números se pueden arrastrar.'],
  ['u = (3, -1)', 'Vector (minúscula). También Vector(A, B).'],
  ['a = 2', 'Deslizador. Si una letra no está definida, se ofrece crearla como deslizador.'],
  ['Line(A, B)', 'Recta; Segment(A, B), Ray(A, B), Polygon(A, B, C), Circle(A, 3), Midpoint(A, B), Distance(A, B).'],
  ['2x - y + 3z = 6', 'Plano en el espacio; también Plane(A, B, C) y PerpendicularPlane(A, n).'],
  ['Curve(cos(t), sin(t), t, 0, 2pi)', 'Curva paramétrica (con z(t), en el espacio).'],
  ["Tangent(a, f)  ·  f'(a)", 'Recta tangente y derivada; Derivative(f), Extremum(f, a, b), Root(f, a, b), Intersect(f, g).'],
  ['LeftSum(f, 0, 4, n)', 'Sumas de Riemann: LeftSum, RectangleSum(f, a, b, n, 1) (derecha), UpperSum, LowerSum, TrapezoidalSum; Integral(f, a, b), IntegralBetween(f, g, a, b).'],
];

let uid = 0;
const newId = () => `g${Date.now().toString(36)}${(uid++).toString(36)}`;

export function GrapherPage(store: Store): HTMLElement {
  const el = h('div', { class: 'gx-page', hidden: true });
  let entries: Entry[] = [];
  let dimChoice: 2 | 3 | undefined;
  let drawn = '';
  let graph: GrapherApi | null = null;
  let scene: Scene | null = null;
  const rows = new Map<string, Row>();
  let list: HTMLElement;
  let ggbLink: HTMLAnchorElement;
  let saveTimer = 0, applyTimer = 0;
  const playing = new Map<string, number>();

  interface Row { el: HTMLElement; input: HTMLInputElement; dot: HTMLButtonElement; info: HTMLElement; extra: HTMLElement; tag: HTMLElement }

  const save = () => { clearTimeout(saveTimer); saveTimer = window.setTimeout(() => storage.saveGraph({ lines: entries.map(e => e.text), ...(dimChoice ? { dim: dimChoice } : {}) }), 400); };

  function apply() {
    if (!graph) return;
    // Siempre hay un renglón vacío al final para escribir uno nuevo.
    if (!entries.length || entries[entries.length - 1].text.trim()) entries.push({ id: newId(), text: '' });
    scene = graph.set(entries.filter(e => e.text.trim()));
    syncRows();
    ggbLink.href = scene.dim === 3 ? 'https://www.geogebra.org/3d' : 'https://www.geogebra.org/calculator';
    save();
  }
  const applySoon = () => { clearTimeout(applyTimer); applyTimer = window.setTimeout(apply, 140); };

  function syncRows() {
    const keep = new Set(entries.map(e => e.id));
    for (const [id, r] of rows) if (!keep.has(id)) { r.el.remove(); rows.delete(id); }
    entries.forEach((e, i) => {
      let r = rows.get(e.id);
      if (!r) { r = makeRow(e); rows.set(e.id, r); }
      const at = list.children[i];
      if (at !== r.el) list.insertBefore(r.el, at ?? null);
      if (document.activeElement !== r.input && r.input.value !== e.text) r.input.value = e.text;
      r.input.setAttribute('aria-label', e.text.trim() ? `Objeto ${i + 1}` : 'Objeto nuevo');
      updateRow(r, e);
    });
  }

  function makeRow(e: Entry): Row {
    const input = h('input', { class: 'gx-input', type: 'text', value: e.text, spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off',
      placeholder: 'Escribe una función, ecuación, punto o comando…' }) as HTMLInputElement;
    const dot = h('button', { type: 'button', class: 'gx-dot', 'aria-pressed': 'true' }) as HTMLButtonElement;
    const del = h('button', { type: 'button', class: 'gx-del icon-btn', 'aria-label': 'Eliminar este objeto', title: 'Eliminar', html: icon('x', 16) });
    const tag = h('span', { class: 'gx-tag', 'aria-hidden': 'true' });
    const info = h('div', { class: 'gx-info', 'aria-live': 'polite' });
    const extra = h('div', { class: 'gx-extra' });
    const row = h('div', { class: 'gx-row' }, dot, h('div', { class: 'gx-body' }, h('div', { class: 'gx-line' }, tag, input), info, extra), del);
    input.addEventListener('input', () => { const en = entries.find(x => x.id === e.id); if (en) { en.text = input.value; delete en.range; applySoon(); } });
    input.addEventListener('keydown', ev => {
      if (ev.key === 'Enter') {
        ev.preventDefault(); apply();
        const i = entries.findIndex(x => x.id === e.id);
        rows.get(entries[Math.min(i + 1, entries.length - 1)].id)?.input.focus();
      } else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        const i = entries.findIndex(x => x.id === e.id) + (ev.key === 'ArrowDown' ? 1 : -1);
        if (entries[i]) { ev.preventDefault(); rows.get(entries[i].id)?.input.focus(); }
      } else if (ev.key === 'Backspace' && !input.value && entries.length > 1) {
        const i = entries.findIndex(x => x.id === e.id);
        if (i === entries.length - 1) return;
        ev.preventDefault();
        entries.splice(i, 1); apply();
        rows.get(entries[Math.max(0, i - 1)].id)?.input.focus();
      }
    });
    input.addEventListener('blur', () => apply());
    dot.addEventListener('click', () => { const en = entries.find(x => x.id === e.id); if (en) { en.hidden = !en.hidden; apply(); } });
    del.addEventListener('click', () => {
      const i = entries.findIndex(x => x.id === e.id);
      if (i < 0) return;
      stopPlay(e.id);
      entries.splice(i, 1); apply();
      rows.get(entries[Math.min(i, entries.length - 1)].id)?.input.focus();
    });
    return { el: row, input, dot, info, extra, tag };
  }

  function updateRow(r: Row, e: Entry) {
    const blank = !e.text.trim();
    const err = scene?.errors.get(e.id);
    const obj = scene?.objs.find(o => o.entry === e.id);
    r.el.classList.toggle('blank', blank);
    r.el.classList.toggle('bad', !!err);
    r.dot.hidden = blank || !!err || obj?.kind === 'slider' || obj?.kind === 'number';
    r.el.querySelector<HTMLElement>('.gx-del')!.hidden = blank;
    r.dot.className = `gx-dot gr-c${obj?.color ?? 0}${e.hidden ? ' off' : ''}`;
    r.dot.setAttribute('aria-pressed', String(!e.hidden));
    r.dot.setAttribute('aria-label', `${e.hidden ? 'Mostrar' : 'Ocultar'} ${obj?.name || 'este objeto'}`);
    r.tag.textContent = obj?.auto ? `${obj.name}${obj.kind === 'function' ? '(x)' : ''}:` : '';
    r.tag.hidden = !obj?.auto;
    clear(r.info);
    clear(r.extra);
    if (blank) return;
    if (err) {
      r.info.append(h('span', { class: 'gx-err' }, err));
      const missing = scene!.missing.filter(m => new RegExp(`\\b${m}\\b`).test(err));
      if (missing.length) {
        r.info.append(' ', h('button', { type: 'button', class: 'btn sm', onclick: () => {
          const at = entries.findIndex(x => x.id === e.id);
          entries.splice(at, 0, ...missing.map(m => ({ id: newId(), text: `${m} = 1` })));
          apply();
          announce(`Deslizador${missing.length > 1 ? 'es' : ''} ${missing.join(', ')} creado${missing.length > 1 ? 's' : ''}.`);
        } }, `Crear deslizador${missing.length > 1 ? 'es' : ''}: ${missing.join(', ')}`));
      }
      return;
    }
    if (obj?.info && obj.info !== e.text.replace(/\s+/g, ' ').trim()) r.info.textContent = obj.info;
    if (obj?.slider) {
      const sl = obj.slider;
      const range = h('input', { type: 'range', class: 'gx-range', min: sl.min, max: sl.max, step: sl.step, value: sl.value, 'aria-label': `Valor de ${obj.name}`, 'aria-valuetext': fmt(sl.value) }) as HTMLInputElement;
      range.addEventListener('input', () => setSlider(e.id, obj.name, Number(range.value), [sl.min, sl.max, sl.step]));
      const play = h('button', { type: 'button', class: 'icon-btn gx-play', 'aria-label': playing.has(e.id) ? `Detener la animación de ${obj.name}` : `Animar ${obj.name}`, 'aria-pressed': String(playing.has(e.id)), html: icon(playing.has(e.id) ? 'stop' : 'play', 14) });
      play.addEventListener('click', () => (playing.has(e.id) ? stopPlay(e.id) : startPlay(e.id, obj.name, sl)));
      r.extra.append(h('div', { class: 'gx-slider' }, h('span', { class: 'gx-min' }, fmt(sl.min).replace('-', '−')), range, h('span', { class: 'gx-max' }, fmt(sl.max).replace('-', '−')), play));
    }
  }

  function setSlider(id: string, name: string, v: number, range: [number, number, number]) {
    const en = entries.find(x => x.id === id);
    if (!en) return;
    en.text = `${name} = ${fmt(v)}`;
    en.range = range;
    const r = rows.get(id);
    if (r && document.activeElement !== r.input) r.input.value = en.text;
    scene = graph!.set(entries.filter(x => x.text.trim()));
    // Solo se actualizan los textos (el control deslizante conserva el foco).
    entries.forEach(x => { const rr = rows.get(x.id); if (rr && x.id !== id) updateRow(rr, x); });
    const own = rows.get(id), obj = scene.objs.find(o => o.entry === id);
    if (own && obj?.info) { own.info.textContent = ''; own.extra.querySelector('input')?.setAttribute('aria-valuetext', fmt(v)); }
    save();
  }
  function startPlay(id: string, name: string, sl: { min: number; max: number; step: number; value: number }) {
    let v = sl.value;
    const integer = sl.step >= 1;
    const inc = integer ? sl.step : Math.max(sl.step, (sl.max - sl.min) / 120);
    const t = window.setInterval(() => {
      v += inc;
      if (v > sl.max + 1e-9) v = sl.min;
      setSlider(id, name, Math.round(v / sl.step) * sl.step, [sl.min, sl.max, sl.step]);
    }, integer ? 450 : 50);
    playing.set(id, t);
    apply();
  }
  function stopPlay(id: string) { const t = playing.get(id); if (t) { clearInterval(t); playing.delete(id); apply(); } }
  const stopAll = () => { for (const id of [...playing.keys()]) { clearInterval(playing.get(id)); playing.delete(id); } };

  function load(lines: string[], dim?: 2 | 3, box?: number[]) {
    stopAll();
    entries = lines.map(text => ({ id: newId(), text }));
    dimChoice = dim;
    rows.forEach(r => r.el.remove());
    rows.clear();
    graph!.setDim(dimChoice);
    if (box) graph!.view(box.length === 4 ? box : undefined, box.length === 1 ? box[0] : undefined);
    else graph!.view([-10, 10, -10, 10], 6);
    syncDim();
    apply();
  }

  let dimRadios: HTMLInputElement[] = [];
  const syncDim = () => dimRadios.forEach(r => { r.checked = r.value === String(dimChoice ?? 'auto'); });

  async function copy(text: string, ok: string) {
    try { await navigator.clipboard.writeText(text); toast(ok, 6000); return true; }
    catch { toast('No se pudo copiar automáticamente: copia los comandos del cuadro «Ver los comandos».', 6000); return false; }
  }
  const commands = () => (scene ? scene.geogebra() : []);

  function build(v: Extract<View, { kind: 'grapher' }>) {
    clear(el);
    rows.clear();
    graph = Grapher({
      label: 'Gráfica', height: 460, wheel: 'always',
      onDrag(name, p) {
        const obj = scene?.objs.find(o => o.name === name);
        const en = obj && entries.find(x => x.id === obj.entry);
        if (!en) return;
        en.text = `${name} = (${p.map(c => fmt(c)).join(', ')})`;
        scene = graph!.set(entries.filter(x => x.text.trim()));
        syncRows();
      },
      onDragEnd(name) { save(); const v2 = scene?.value(name); if (Array.isArray(v2)) announce(`${name} en (${v2.map(c => fmt(c)).join(', ')})`); },
    });
    list = h('div', { class: 'gx-list', role: 'list' });
    const dims = h('fieldset', { class: 'gx-dims' }, h('legend', { class: 'sr-only' }, 'Vista'),
      ...([['auto', 'Automática'], ['2', 'Plano'], ['3', 'Espacio']] as const).map(([val, text]) => {
        const r = h('input', { type: 'radio', name: 'gx-dim', value: val }) as HTMLInputElement;
        r.addEventListener('change', () => { dimChoice = val === 'auto' ? undefined : (Number(val) as 2 | 3); graph!.setDim(dimChoice); apply(); });
        return h('label', { class: 'gx-seg' }, r, h('span', {}, text));
      }));
    dimRadios = [...dims.querySelectorAll('input')] as HTMLInputElement[];
    const examples = h('select', { class: 'gx-select', 'aria-label': 'Abrir un ejemplo' },
      h('option', { value: '' }, 'Ejemplos…'),
      ...EXAMPLES.map((g, gi) => h('optgroup', { label: g.group }, ...g.items.map((it, ii) => h('option', { value: `${gi}:${ii}` }, it.title))))) as HTMLSelectElement;
    examples.addEventListener('change', () => {
      const [gi, ii] = examples.value.split(':').map(Number);
      const ex = EXAMPLES[gi]?.items[ii];
      examples.value = '';
      if (!ex) return;
      load(ex.lines, ex.dim);
      announce(`Ejemplo abierto: ${ex.title}.`);
    });
    const copyBtn = h('button', { type: 'button', class: 'btn sm', html: iconLabel('copy', 'Copiar para GeoGebra') });
    copyBtn.addEventListener('click', () => void copy(geogebraExecute(commands()), 'Comandos copiados. En GeoGebra, pégalos en la barra de Entrada y pulsa Enter.'));
    ggbLink = h('a', { class: 'btn sm', href: 'https://www.geogebra.org/calculator', target: '_blank', rel: 'noopener noreferrer', html: iconLabel('external', 'Abrir en GeoGebra') + '<span class="sr-only"> (se abre en otra pestaña y copia los comandos)</span>' }) as HTMLAnchorElement;
    ggbLink.addEventListener('click', () => { void copy(geogebraExecute(commands()), 'Comandos copiados: pégalos en la barra de Entrada de GeoGebra y pulsa Enter.'); });
    const share = h('button', { type: 'button', class: 'btn sm', html: iconLabel('link', 'Copiar enlace') });
    share.addEventListener('click', () => {
      const lines = entries.map(e => e.text).filter(t => t.trim());
      void copy(`${location.origin}${location.pathname}${graphHash({ lines, ...(dimChoice ? { dim: dimChoice } : {}) })}`, 'Enlace a esta gráfica copiado.');
    });
    const wipe = h('button', { type: 'button', class: 'btn sm ghost', html: iconLabel('trash', 'Borrar todo') });
    wipe.addEventListener('click', () => { if (!entries.some(e => e.text.trim()) || confirm('¿Borrar todos los objetos de la graficadora?')) { load([]); rows.get(entries[0].id)?.input.focus(); } });

    const cmdBox = h('textarea', { class: 'gx-cmds', readonly: true, rows: 6, 'aria-label': 'Comandos para GeoGebra', spellcheck: 'false' }) as HTMLTextAreaElement;
    const cmdDetails = h('details', { class: 'gx-details' }, h('summary', {}, 'Ver los comandos para GeoGebra'),
      h('p', { class: 'gx-note' }, 'Cópialos y pégalos en la barra de Entrada de GeoGebra (geogebra.org/calculator o, en el espacio, geogebra.org/3d). La primera línea los ejecuta todos de una vez; las demás son los mismos comandos, uno por renglón.'),
      cmdBox);
    cmdDetails.addEventListener('toggle', () => { if (cmdDetails.open) cmdBox.value = [geogebraExecute(commands()), '', ...commands()].join('\n'); });

    const help = h('details', { class: 'gx-details' }, h('summary', {}, 'Qué se puede escribir'),
      h('dl', { class: 'gx-help' }, ...HELP.flatMap(([code, text]) => [h('dt', {}, h('code', {}, code)), h('dd', {}, text)])),
      h('p', { class: 'gx-note' }, 'En la gráfica: arrastra para desplazarte (en el espacio, para girar), usa la rueda o pellizca para acercar, y arrastra los puntos que escribiste con números. Con el teclado: las flechas desplazan o giran, + y − acercan, 0 vuelve a la vista inicial; en un punto, las flechas lo mueven.'));

    el.append(
      h('header', { class: 'home-head' },
        h('nav', { class: 'crumbs', 'aria-label': 'Ruta' }, h('ol', {}, h('li', {}, h('a', { href: '#inicio' }, 'Inicio')), h('li', { 'aria-current': 'page' }, 'Graficadora'))),
        h('h2', { class: 'home-title', tabindex: -1 }, 'Graficadora'),
        h('p', { class: 'home-lead' }, 'Funciones, ecuaciones, puntos, vectores, rectas y planos en el plano y en el espacio, con deslizadores, tangentes y sumas de Riemann. Funciona sin conexión y usa la misma escritura que GeoGebra.')),
      h('div', { class: 'gx-bar' }, dims, examples, copyBtn, ggbLink, share, wipe),
      h('div', { class: 'gx-main' }, h('section', { class: 'gx-side', 'aria-label': 'Objetos' }, list), h('div', { class: 'gx-canvas' }, graph.el)),
      h('div', { class: 'gx-more' }, help, cmdDetails),
      h('p', { class: 'gx-note gx-legal' }, 'GeoGebra es una marca de GeoGebra GmbH. Math Lab no incluye ni distribuye código de GeoGebra: esta graficadora es propia y los botones solo copian comandos de texto.'),
    );
    const saved = v.graph ?? storage.loadGraph();
    const first = saved?.lines.length ? saved : { lines: EXAMPLES[0].items[1].lines, dim: undefined };
    load(first.lines, first.dim, v.graph?.box);
    document.title = 'Graficadora · Math Lab';
  }

  const render = () => {
    const { view } = store.get();
    const mine = view?.kind === 'grapher' ? view : null;
    el.hidden = !mine;
    if (!mine) { stopAll(); drawn = ''; return; }
    const k = JSON.stringify(mine.graph ?? null);
    if (k === drawn && graph) return;
    const fresh = !graph;
    drawn = k;
    if (fresh || mine.graph) build(mine);
    document.title = 'Graficadora · Math Lab';
    scrollTo(0, 0);
    el.querySelector<HTMLElement>('.home-title')?.focus({ preventScroll: true });
  };
  store.on(['view'], render);
  render();
  return el;
}
