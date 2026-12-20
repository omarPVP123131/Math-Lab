// Calculadora (0.51.0): calculadora científica exacta (fracciones, radicales, complejos, múltiplos de π,
// vectores) con historial y variables, más herramientas por materia. La usan la página #calculadora y el
// diálogo que se abre desde un ejercicio (Alt+C).
import { evaluateLine, type AngleMode, type CalcEnv } from '../../core/calc/eval';
import { formatVal } from '../../core/calc/format';
import { TOOLS, type ToolArea, type ToolOut } from '../../core/calc/tools';
import type { Val } from '../../core/calc/value';
import { AREA_SHORT } from '../../domain/types';
import { clear, h } from '../dom';
import { esc, getNoteStyle, tex } from '../adapters/katex';
import { announce, texToSpeech } from '../a11y';
import { iconLabel } from '../icons';
import { toast } from './toast';

const KEY = 'math-lab:calc';
interface Saved { angle: AngleMode; lines: string[]; area?: ToolArea }
function load(): Saved {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (s && Array.isArray(s.lines)) return { angle: s.angle === 'rad' ? 'rad' : 'deg', lines: s.lines.slice(-40).filter((x: unknown) => typeof x === 'string'), area: s.area }; } catch { /* nada */ }
  return { angle: 'deg', lines: [] };
}
function save(s: Saved) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sin almacenamiento */ } }

/** Teclas de la botonera: texto que se inserta, etiqueta visible y nombre para el lector de pantalla. */
const KEYS: [ins: string, label: string, aria: string][] = [
  ['(', '(', 'abrir paréntesis'], [')', ')', 'cerrar paréntesis'], ['^', 'xⁿ', 'potencia'], ['sqrt(', '√', 'raíz cuadrada'],
  ['root(', 'ⁿ√', 'raíz n-ésima: root(x, n)'], ['pi', 'π', 'pi'], ['i', 'i', 'unidad imaginaria'], ['!', 'n!', 'factorial'],
  ['°', '°', 'grados'], ['sen(', 'sen', 'seno'], ['cos(', 'cos', 'coseno'], ['tan(', 'tan', 'tangente'],
  ['arcsen(', 'sen⁻¹', 'arco seno'], ['arccos(', 'cos⁻¹', 'arco coseno'], ['arctan(', 'tan⁻¹', 'arco tangente'], ['ln(', 'ln', 'logaritmo natural'],
  ['log(', 'log', 'logaritmo base 10; log(b, x) en base b'], ['e^(', 'eˣ', 'e elevado a'], ['abs(', '|x|', 'valor absoluto'], ['nCr(', 'nCr', 'combinaciones: nCr(n, r)'],
  [', ', ',', 'coma (separa argumentos y coordenadas)'], ['·', '·', 'producto punto'], ['ans', 'ans', 'resultado anterior'],
];

const HELP_ROWS: [string, string, string][] = [
  ['Operaciones', '+  −  *  /  ^  ( )', '2(3 + 4)^2 → 98'],
  ['Fracciones exactas', '1/3 + 1/6', '1/2 (≈ 0.5)'],
  ['Raíces', 'sqrt(x), root(x, n), cbrt(x)', 'sqrt(12) → 2√3'],
  ['Trigonometría', 'sen cos tan, sec csc cot, arcsen arccos arctan', 'sen(30) → 1/2 en DEG'],
  ['Grados en modo RAD', '30°', 'cos(60°) → 1/2'],
  ['Logaritmos', 'ln(x), log(x), log(b, x), exp(x)', 'log(2, 8) → 3'],
  ['Combinatoria', 'n!, nCr(n, r), nPr(n, r)', 'nCr(10, 3) → 120'],
  ['Enteros', 'mcd(a, b), mcm(a, b), mod(a, b), piso, techo, redondear(x, d)', 'mod(-7, 3) → 2'],
  ['Complejos', 'i, Re, Im, conj, abs, arg', '(2 + 3i)(1 − i) → 5 + i'],
  ['Vectores y puntos', '(1, 2, 3), u·v, cruz(u, v), norma, unitario, angulo, dist, medio, proy', '(1,2,3)·(4,5,6) → 32'],
  ['Conversión', 'grados(x), radianes(x)', 'radianes(60) → π/3'],
  ['Variables', 'a = 2/3, después 3a; ans es el último resultado', '3a → 2'],
];

interface Entry { input: string; value?: Val; assign?: string; error?: string; notes: string[] }

export interface CalculatorView { el: HTMLElement; focus(): void; setArea(a: ToolArea): void; /** vuelve a leer el historial guardado (lo comparten la página y el diálogo) */ reload(): void }

/** `idp`: prefijo de los id (la página y el diálogo pueden coexistir). */
export function Calculator(opts: { idp: string; area?: ToolArea }): CalculatorView {
  const { idp } = opts;
  const saved = load();
  let angle: AngleMode = saved.angle;
  let lines = saved.lines;
  let area: ToolArea = opts.area ?? saved.area ?? 'algebra';
  let entries: Entry[] = [];
  let vars = new Map<string, Val>();
  let ans: Val | undefined;

  // ── calculadora ──
  const input = h('input', { type: 'text', id: `${idp}-in`, class: 'calc-in', autocomplete: 'off', spellcheck: 'false', autocapitalize: 'off', enterkeyhint: 'done', placeholder: 'Por ejemplo: sqrt(12) + 1/3', 'aria-describedby': `${idp}-hint` }) as HTMLInputElement;
  const go = h('button', { type: 'button', class: 'btn primary calc-go', onclick: () => run() }, '=');
  const modeBtns = (['deg', 'rad'] as const).map(m => h('button', { type: 'button', 'aria-pressed': String(angle === m), title: m === 'deg' ? 'Ángulos en grados' : 'Ángulos en radianes', onclick: () => setAngle(m) }, m.toUpperCase()));
  const modeSeg = h('div', { class: 'seg calc-mode', role: 'group', 'aria-label': 'Unidad de los ángulos' }, ...modeBtns);
  const result = h('div', { class: 'calc-result', 'aria-live': 'off' });
  const varsBox = h('p', { class: 'calc-vars', hidden: true });
  const hist = h('ol', { class: 'calc-hist', 'aria-label': 'Historial' });
  const clearBtn = h('button', { type: 'button', class: 'btn ghost sm', html: iconLabel('trash', 'Borrar historial'), onclick: () => { lines = []; replay(); persist(); input.focus(); announce('Historial y variables borrados.'); } });

  const keypad = h('div', { class: 'calc-keys', role: 'group', 'aria-label': 'Teclas de funciones' },
    ...KEYS.map(([ins, label, aria]) => h('button', { type: 'button', class: 'calc-key', 'aria-label': aria, title: aria, onclick: () => insert(ins) }, label)),
    h('button', { type: 'button', class: 'calc-key', 'aria-label': 'borrar un carácter', title: 'Borrar', onclick: () => backspace(), html: '⌫' }),
    h('button', { type: 'button', class: 'calc-key', 'aria-label': 'borrar la operación', title: 'Borrar la operación', onclick: () => { input.value = ''; input.focus(); } }, 'C'));

  function insert(s: string) {
    const a = input.selectionStart ?? input.value.length, b = input.selectionEnd ?? a;
    input.value = input.value.slice(0, a) + s + input.value.slice(b);
    const p = a + s.length; input.focus(); input.setSelectionRange(p, p);
  }
  function backspace() {
    const a = input.selectionStart ?? input.value.length, b = input.selectionEnd ?? a;
    if (a === b && a > 0) { input.value = input.value.slice(0, a - 1) + input.value.slice(b); input.setSelectionRange(a - 1, a - 1); }
    else { input.value = input.value.slice(0, a) + input.value.slice(b); input.setSelectionRange(a, a); }
    input.focus();
  }
  function setAngle(m: AngleMode) {
    angle = m;
    modeBtns.forEach((b, i) => b.setAttribute('aria-pressed', String((i ? 'rad' : 'deg') === m)));
    persist(); replay(); rerunTool();
    announce(m === 'deg' ? 'Ángulos en grados.' : 'Ángulos en radianes.');
  }
  const persist = () => save({ angle, lines: lines.slice(-40), area });

  function evalOne(src: string): Entry {
    const env: CalcEnv = { angle, vars, ans };
    try {
      const r = evaluateLine(src, env);
      if (r.assign) { vars = new Map(vars); vars.set(r.assign, r.value); }
      ans = r.value;
      return { input: src, value: r.value, assign: r.assign, notes: r.notes };
    } catch (e) { return { input: src, error: (e as Error).message, notes: [] }; }
  }
  /** Recalcula todo el historial (al cambiar de modo o al cargar), para que las variables sigan valiendo. */
  function replay() {
    vars = new Map(); ans = undefined;
    entries = lines.map(evalOne);
    paint();
  }

  function valueHtml(e: Entry, big: boolean): HTMLElement {
    if (e.error) return h('p', { class: 'calc-err', role: big ? 'alert' : undefined }, e.error);
    const f = formatVal(e.value!, angle);
    const box = h('div', { class: 'calc-val' });
    const main = f.longInt
      ? h('span', { class: 'calc-long' }, f.longInt)
      : h('span', { class: 'calc-tex', html: tex(`${e.assign ? `${e.assign} = ` : '= '}${f.tex}`, big) });
    if (f.longInt && e.assign) main.prepend(`${e.assign} = `);
    box.append(main);
    if (f.exact && f.approxTex) box.append(h('span', { class: 'calc-approx', html: tex(`\\approx ${f.approxTex}`) }));
    if (f.polarTex) box.append(h('span', { class: 'calc-approx', html: tex(`= ${f.polarTex}`) }));
    if (big) for (const n of e.notes) box.append(h('p', { class: 'calc-note' }, n));
    return box;
  }
  function speech(e: Entry): string {
    if (e.error) return e.error;
    const f = formatVal(e.value!, angle);
    const main = f.longInt ?? texToSpeech(f.tex);
    return `${e.assign ? `${e.assign} igual a ` : 'Resultado: '}${main}${f.exact && f.approxTex ? `, aproximadamente ${f.approxPlain}` : ''}.${e.notes.length ? ' ' + e.notes.join(' ') : ''}`;
  }

  function paint() {
    clear(result); clear(hist);
    const last = entries[entries.length - 1];
    if (last) {
      result.append(h('p', { class: 'calc-echo' }, h('code', {}, last.input)), valueHtml(last, true));
    } else result.append(h('p', { class: 'calc-empty muted' }, 'Escribe una operación y pulsa Intro o «=».'));
    entries.slice(0, -1).reverse().slice(0, 30).forEach(e => {
      const reuse = h('button', { type: 'button', class: 'calc-reuse', title: 'Volver a escribir esta operación', onclick: () => { input.value = e.input; input.focus(); } }, h('code', {}, e.input));
      hist.append(h('li', {}, reuse, valueHtml(e, false), e.value ? copyBtn(e) : null));
    });
    if (last?.value) result.append(copyBtn(last));
    hist.hidden = entries.length < 2;
    clearBtn.hidden = !entries.length;
    varsBox.hidden = !vars.size;
    if (vars.size) varsBox.innerHTML = `<span class="muted">Variables:</span> ${[...vars].map(([k, v]) => `<span class="calc-var">${tex(`${k} = ${formatVal(v, angle).tex}`)}</span>`).join(' ')}`;
  }
  function copyBtn(e: Entry): HTMLElement {
    const f = formatVal(e.value!, angle);
    return h('button', { type: 'button', class: 'btn ghost sm calc-copy', title: `Copiar ${f.plain}`, 'aria-label': `Copiar el resultado: ${f.plain}`, html: iconLabel('copy', 'Copiar'),
      onclick: async () => { try { await navigator.clipboard.writeText(f.plain); toast(`Copiado: ${f.plain}`); } catch { toast('No se pudo copiar'); } } });
  }

  function run() {
    const src = input.value.trim();
    if (!src) { input.focus(); return; }
    lines = [...lines, src].slice(-40);
    const e = evalOne(src);
    entries = [...entries, e].slice(-40);
    paint(); persist();
    announce(speech(e), !!e.error);
    if (!e.error) input.select();
  }
  input.addEventListener('keydown', ev => {
    if (ev.key === 'Enter') { ev.preventDefault(); run(); }
    else if (ev.key === 'ArrowUp' && lines.length) {   // recuperar la operación anterior
      ev.preventDefault();
      const i = lines.lastIndexOf(input.value);
      input.value = lines[i <= 0 ? (i === 0 ? 0 : lines.length - 1) : i - 1];
    }
  });

  const help = h('details', { class: 'calc-help' },
    h('summary', {}, 'Funciones y ejemplos'),
    h('table', { class: 'calc-help-t' },
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Qué'), h('th', { scope: 'col' }, 'Escribe'), h('th', { scope: 'col' }, 'Ejemplo'))),
      h('tbody', {}, ...HELP_ROWS.map(([a, b, c]) => h('tr', {}, h('th', { scope: 'row' }, a), h('td', {}, h('code', {}, b)), h('td', {}, c))))),
    h('p', { class: 'muted' }, 'También se aceptan los símbolos π, √, ², ·, × y ÷ y los nombres en inglés (sin, asin, gcd…). El resultado es exacto mientras se pueda (fracciones, radicales, complejos, múltiplos de π) y siempre se da el decimal. «Copiar» copia el resultado en texto, listo para pegarlo en una respuesta.'));

  const calcCard = h('section', { class: 'card calc-card', 'aria-labelledby': `${idp}-t` },
    h('div', { class: 'calc-top' }, h('h3', { id: `${idp}-t` }, 'Calculadora'), modeSeg),
    h('label', { class: 'sr-only', for: `${idp}-in` }, 'Operación'),
    h('div', { class: 'calc-line' }, input, go),
    h('p', { class: 'calc-hint muted', id: `${idp}-hint` }, 'Intro calcula; ↑ recupera la operación anterior.'),
    keypad, result, varsBox,
    h('div', { class: 'calc-hist-wrap' }, hist, clearBtn),
    help);

  // ── herramientas por materia ──
  // Solo las materias con al menos una herramienta (Programación 3 aún no tiene).
  const AREAS = (['algebra', 'calculus', 'geometry', 'intro', 'programming', 'prog2', 'prog3', 'music'] as ToolArea[]).filter(a => TOOLS.some(t => t.area === a));
  const areaBtns = AREAS.map(a => h('button', { type: 'button', 'aria-pressed': 'false', 'data-a': a, onclick: () => { setArea(a); persist(); } }, AREA_SHORT[a]));
  const areaSeg = h('div', { class: 'seg calc-areas', role: 'group', 'aria-label': 'Materia' }, ...areaBtns);
  const toolList = h('div', { class: 'calc-tools', role: 'group', 'aria-label': 'Herramienta' });
  const toolBody = h('div', { class: 'calc-tool' });
  let toolId = '';
  let rerunTool = () => {};

  function setArea(a: ToolArea) {
    area = a;
    areaBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.a === a)));
    clear(toolList);
    const ts = TOOLS.filter(t => t.area === a);
    ts.forEach(t => toolList.append(h('button', { type: 'button', class: 'calc-tool-btn', 'aria-pressed': 'false', 'data-t': t.id, onclick: () => showTool(t.id) }, t.title)));
    showTool(ts.some(t => t.id === toolId) ? toolId : ts[0].id);
  }
  function showTool(id: string) {
    toolId = id;
    toolList.querySelectorAll<HTMLButtonElement>('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === id)));
    const t = TOOLS.find(x => x.id === id)!;
    clear(toolBody);
    const out = h('div', { class: 'calc-out', 'aria-live': 'polite' });
    const ctls: Record<string, HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement> = {};
    const fields = t.fields.map(f => {
      const fid = `${idp}-${t.id}-${f.id}`;
      const ctl = f.options
        ? h('select', { id: fid }, ...f.options.map(o => h('option', { value: o.value, selected: o.value === f.value }, o.label))) as HTMLSelectElement
        : f.multiline
          ? h('textarea', { id: fid, rows: 3, spellcheck: 'false', autocapitalize: 'off' }) as HTMLTextAreaElement
          : h('input', { id: fid, type: 'text', autocomplete: 'off', spellcheck: 'false', autocapitalize: 'off', placeholder: f.placeholder ?? '' }) as HTMLInputElement;
      if (!f.options) ctl.value = f.value ?? '';
      ctls[f.id] = ctl;
      if (ctl instanceof HTMLInputElement) ctl.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); calc(); } });
      return h('div', { class: `calc-field${f.multiline ? ' wide' : !f.options && (f.value ?? '').length > 8 ? ' expr' : ''}` }, h('label', { for: fid }, f.label), ctl);
    });
    const calc = () => {
      clear(out);
      const v: Record<string, string> = {};
      for (const [k, c] of Object.entries(ctls)) v[k] = c.value;
      try {
        const o = t.run(v, { angle, style: getNoteStyle() });
        out.append(renderOut(o));
      } catch (e) {
        out.append(h('p', { class: 'calc-err', role: 'alert' }, (e as Error).message));
      }
    };
    toolBody.append(
      h('h4', { class: 'calc-tool-t' }, t.title),
      h('p', { class: 'calc-tool-help muted' }, t.help),
      h('div', { class: 'calc-fields' }, ...fields,
        h('button', { type: 'button', class: 'btn primary calc-tool-go', onclick: calc }, 'Calcular')),
      out);
    rerunTool = calc;
    calc();
  }

  const toolsCard = h('section', { class: 'card calc-card', 'aria-labelledby': `${idp}-tt` },
    h('h3', { id: `${idp}-tt` }, 'Herramientas por materia'),
    h('p', { class: 'muted calc-tools-lead' }, 'Para comprobar a mano los pasos de un ejercicio: cada materia tiene sus herramientas, con resultados exactos cuando se puede.'),
    areaSeg, toolList, toolBody);

  const el = h('div', { class: 'calc' }, calcCard, toolsCard);
  replay();
  setArea(area);
  function reload() {
    const s = load();
    if (s.lines.join('\n') === lines.join('\n') && s.angle === angle) return;
    lines = s.lines;
    if (s.angle !== angle) { angle = s.angle; modeBtns.forEach((b, i) => b.setAttribute('aria-pressed', String((i ? 'rad' : 'deg') === angle))); }
    replay();
  }
  return { el, focus: () => input.focus(), setArea, reload };
}

/** Filas, tabla y notas de una herramienta. */
function renderOut(o: ToolOut): HTMLElement {
  const box = h('div', { class: 'calc-out-box' });
  box.append(h('dl', { class: 'calc-rows' }, ...o.rows.flatMap(r => [
    h('dt', {}, r.label),
    h('dd', { html: r.tex !== undefined ? tex(r.tex) : esc(r.text ?? '') }),
  ])));
  if (o.table) {
    const t = o.table;
    const cell = (s: string, i: number) => (t.texCols?.includes(i) ? { html: tex(s) } : {});
    box.append(h('p', { class: 'calc-cap' }, t.caption), h('div', { class: 'calc-table-wrap', tabindex: 0, role: 'region', 'aria-label': t.caption },
      h('table', { class: 'calc-table', 'aria-label': t.caption },
        h('thead', {}, h('tr', {}, ...t.head.map(x => h('th', { scope: 'col' }, x)))),
        h('tbody', {}, ...t.rows.map(r => h('tr', {}, ...r.map((c, i) => {
          const a = cell(c, i);
          return 'html' in a ? h('td', a) : h('td', {}, c);
        })))))));
  }
  for (const n of o.notes ?? []) box.append(h('p', { class: 'calc-note' }, n));
  return box;
}

