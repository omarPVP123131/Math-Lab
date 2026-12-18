// Listado de un programa en C, C++, Java, Python o Rust, con pestañas para elegir el lenguaje (la elección se
// guarda en las preferencias y vale para todos los ejercicios) y un resaltado de sintaxis sencillo. Si el
// programa no tiene versión en Python o en Rust, esa pestaña explica por qué y muestra la versión en C.
// Desde 0.55.0, un listado con pseudocódigo (Introducción a la programación) tiene además la pestaña
// «Pseudocódigo», que se abre primero; esa elección se guarda aparte y la siguen todos los listados con
// pseudocódigo (el enunciado, la solución y el rastreo).
import type { CodeLang, CodeListing, ViewLang } from '../../domain/types';
import { h } from '../dom';
import { esc } from '../adapters/katex';

export const LANG_LABEL: Record<CodeLang, string> = { c: 'C', cpp: 'C++', java: 'Java', py: 'Python', rs: 'Rust' };
export const CODE_LANGS: CodeLang[] = ['c', 'cpp', 'java', 'py', 'rs'];
const LANGS = CODE_LANGS;
export const VIEW_LABEL: Record<ViewLang, string> = { ...LANG_LABEL, ps: 'Pseudocódigo' };

// ¿Se ve el pseudocódigo en los listados que lo tienen? Por omisión, sí.
const PS_KEY = 'math-lab:pseudocodigo:v1';
let showPs: boolean | null = null;
const psListeners = new Set<() => void>();
export function psShown(): boolean {
  if (showPs === null) { try { showPs = localStorage.getItem(PS_KEY) !== '0'; } catch { showPs = true; } }
  return showPs;
}
function setPsShown(on: boolean) {
  if (psShown() === on) return;
  showPs = on;
  try { localStorage.setItem(PS_KEY, on ? '1' : '0'); } catch { /* sin almacenamiento: vale para esta visita */ }
  for (const f of [...psListeners]) f();
}
/** Avisa cuando cambia la elección del pseudocódigo; devuelve la función para dejar de escuchar. */
export function onPsShown(f: () => void): () => void { psListeners.add(f); return () => psListeners.delete(f); }
/** Forma en que se ve un listado: el pseudocódigo si lo tiene y está elegido; si no, el lenguaje preferido. */
export const viewFor = (code: CodeListing, lang: CodeLang): ViewLang => (code.ps !== undefined && psShown() ? 'ps' : lang);

const KEYWORDS = new Set(['int', 'double', 'float', 'char', 'bool', 'boolean', 'long', 'void', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default', 'break', 'continue',
  'public', 'static', 'class', 'new', 'true', 'false', 'using', 'namespace', 'const', 'final', 'String', 'include',
  'FILE', 'NULL', 'ifstream', 'ofstream', 'ios', 'Scanner', 'PrintWriter', 'File', 'FileWriter', 'throws', 'IOException', 'import']);
const PY_KEYWORDS = new Set(['def', 'return', 'if', 'elif', 'else', 'for', 'in', 'while', 'break', 'continue', 'pass', 'and', 'or', 'not', 'is', 'True', 'False', 'None',
  'class', 'match', 'case', 'self', 'range', 'len', 'print', 'int', 'float', 'chr', 'ord', 'abs', 'max', 'min', 'open', 'with', 'as']);
const RS_KEYWORDS = new Set(['fn', 'let', 'mut', 'return', 'if', 'else', 'for', 'in', 'while', 'loop', 'match', 'break', 'continue', 'struct', 'impl', 'self', 'Self',
  'true', 'false', 'as', 'pub', 'use', 'i32', 'f64', 'usize', 'u8', 'bool', 'char', 'str', 'derive', 'Clone', 'Copy', 'println', 'print', 'vec',
  'File', 'OpenOptions', 'BufReader', 'BufWriter', 'Some', 'Ok', 'writeln', 'write', 'drop']);
const PS_KEYWORDS = new Set(['Algoritmo', 'FinAlgoritmo', 'Definir', 'Como', 'Entero', 'Real', 'Caracter', 'Logico', 'Cadena', 'Leer', 'Escribir', 'Sin', 'Saltar', 'Si', 'Entonces', 'SiNo', 'FinSi',
  'Mientras', 'Hacer', 'FinMientras', 'Repetir', 'Hasta', 'Que', 'Para', 'Con', 'Paso', 'FinPara', 'Segun', 'De', 'Otro', 'Modo', 'FinSegun', 'Funcion', 'FinFuncion', 'SubProceso', 'FinSubProceso',
  'Dimension', 'Y', 'O', 'NO', 'MOD', 'trunc', 'Verdadero', 'Falso']);
const TOKEN = /(\/\/[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])')|(#\s*\w+(?:\s*<[^>]*>)?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;
const PY_TOKEN = /(#[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(@\w+)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;

/** HTML resaltado de un listado: comentarios, cadenas, directivas, números y palabras reservadas. */
export function highlight(src: string, lang: ViewLang = 'c'): string {
  const KEYWORDS_ = lang === 'py' ? PY_KEYWORDS : lang === 'rs' ? RS_KEYWORDS : lang === 'ps' ? PS_KEYWORDS : KEYWORDS;
  let out = '', last = 0;
  for (const m of src.matchAll(lang === 'py' ? PY_TOKEN : TOKEN)) {
    out += esc(src.slice(last, m.index));
    const [t, com, str, dir, num, word] = m;
    out += com ? `<span class="tk-c">${esc(t)}</span>` : str ? `<span class="tk-s">${esc(t)}</span>` : dir ? `<span class="tk-d">${esc(t)}</span>`
      : num ? `<span class="tk-n">${t}</span>` : word && KEYWORDS_.has(word) ? `<span class="tk-k">${t}</span>` : esc(t);
    last = m.index! + t.length;
  }
  return out + esc(src.slice(last));
}

/**
 * @param lang lenguaje inicial
 * @param onLang se llama al elegir otra pestaña (guarda la preferencia)
 */
export function CodeView(code: CodeListing, lang: CodeLang, onLang: (l: CodeLang) => void): { el: HTMLElement; setLang(l: CodeLang): void } {
  const uid = `code-${Math.random().toString(36).slice(2, 8)}`;
  const tabs = h('div', { class: 'code-tabs', role: 'tablist', 'aria-label': 'Lenguaje del programa' });
  const pre = h('pre', { class: 'code', id: `${uid}-panel`, role: 'tabpanel', tabindex: 0 });
  const hasPs = code.ps !== undefined;
  const views: ViewLang[] = hasPs ? ['ps', ...LANGS] : LANGS;
  let pref: CodeLang = lang;
  const pick = (l: ViewLang) => {
    if (l === 'ps') { setPsShown(true); set('ps'); return; }
    if (hasPs) setPsShown(false);
    pref = l; set(l); onLang(l);
  };
  const btns = views.map(l => h('button', { type: 'button', role: 'tab', id: `${uid}-${l}`, 'aria-controls': `${uid}-panel`, 'data-lang': l, onclick: () => pick(l) }, VIEW_LABEL[l]));
  btns.forEach(b => tabs.appendChild(b));
  // Flechas izquierda y derecha entre pestañas (patrón de pestañas de ARIA).
  tabs.addEventListener('keydown', ev => {
    const i = btns.indexOf(document.activeElement as HTMLButtonElement); if (i < 0) return;
    const n = btns.length;
    const j = ev.key === 'ArrowRight' ? (i + 1) % n : ev.key === 'ArrowLeft' ? (i + n - 1) % n : ev.key === 'Home' ? 0 : ev.key === 'End' ? n - 1 : -1;
    if (j < 0) return;
    ev.preventDefault(); btns[j].focus(); btns[j].click();
  });
  let current: ViewLang = 'c';
  function set(l: ViewLang) {
    current = views.includes(l) ? l : 'c';
    btns.forEach(b => { const on = b.dataset.lang === current; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; b.classList.toggle('on', on); });
    pre.setAttribute('aria-labelledby', `${uid}-${current}`);
    // Sin versión en Python, en Rust o en Java (0.66.0, archivos binarios): se dice por qué y se muestra el programa en C.
    // Sin versión en C (0.68.0, clases): se dice por qué y se muestra en C++ (lo mismo cuando falta otro lenguaje).
    const missing = (current === 'py' && code.py === undefined) || (current === 'rs' && code.rs === undefined) || (current === 'java' && code.java === undefined) || (current === 'c' && code.noC !== undefined);
    const fb: ViewLang = code.noC !== undefined ? 'cpp' : 'c';
    const at = `Se muestra en ${fb === 'cpp' ? 'C++' : 'C'}.`;
    note.hidden = !missing;
    note.textContent = !missing ? '' : current === 'c' ? `${code.noC} ${at}` : current === 'py' ? `${code.noPy ?? 'Este programa no tiene versión en Python.'} ${at}` : current === 'java' ? `${code.noJava ?? 'Este programa no tiene versión en Java.'} ${at}` : `${code.noRs ?? 'Este programa no tiene versión en Rust.'} ${at}`;
    const shown: ViewLang = missing ? fb : current;
    const lines = (code[shown] ?? code.c).split('\n');
    pre.innerHTML = `<code>${lines.map(l => `<span class="ln">${highlight(l, shown) || ' '}</span>`).join('\n')}</code>`;
  }
  const note = h('p', { class: 'code-note', id: `${uid}-note`, hidden: true });
  pre.setAttribute('aria-describedby', `${uid}-note`);
  set(viewFor(code, lang));
  const el = h('div', { class: 'code-view' }, tabs, note, pre);
  // Otro listado eligió (o dejó) el pseudocódigo: este lo sigue. Se deja de escuchar al salir de la página.
  if (hasPs) { const off = onPsShown(() => { if (!el.isConnected && el.dataset.seen) { off(); return; } set(viewFor(code, pref)); }); requestAnimationFrame(() => { el.dataset.seen = '1'; }); }
  return { el, setLang: l => { pref = l; const v = viewFor(code, l); if (v !== current) set(v); } };
}
