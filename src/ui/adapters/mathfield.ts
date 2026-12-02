// Adaptador de MathLive (servido desde el propio sitio): crea campos configurados y rastrea el campo activo.
// El teclado virtual nativo de MathLive se desactiva: dentro de un iframe intenta mostrarse en la
// ventana padre y no aparece. Usamos un teclado propio (ui/components/keyboard.ts).
import { VENDOR, loadMathLive } from '../../services/vendor';
import { EDITOR_SHORTCUTS_DATA as EDITOR_SHORTCUTS } from '../../domain/shortcuts.gen';

let configured = false;

/** Estado del editor: se descarga en segundo plano tras mostrar el primer ejercicio. */
export type EditorState = 'loading' | 'ready' | 'failed';
let editor: EditorState = 'loading';
let settle!: (ok: boolean) => void;
const editorSettled = new Promise<boolean>(r => (settle = r));
let started = false;
export const editorState = (): EditorState => editor;

/**
 * Inicia (una sola vez) la carga de MathLive. La llama el punto de entrada después de pintar el
 * primer ejercicio: si el script llegara antes, su evaluación retrasaría ese primer pintado.
 */
export function loadEditor(): Promise<boolean> {
  if (!started) {
    started = true;
    loadMathLive().then(
      () => { editor = 'ready'; settle(true); },
      err => { console.error(err); editor = 'failed'; settle(false); },
    );
  }
  return editorSettled;
}

/** Resuelve cuando termina la carga del editor (`true` si está disponible), sin iniciarla. */
export const whenEditor = (): Promise<boolean> => editorSettled;
let nativeKeyboard = true;

/** En táctil, con el teclado propio abierto, evita que aparezca también el teclado del sistema. */
function applyInputMode(mf: MathfieldElement) {
  const sink = mf.shadowRoot?.querySelector('textarea, [contenteditable], .ML__keyboard-sink') as HTMLElement | null;
  if (sink) sink.setAttribute('inputmode', nativeKeyboard ? 'text' : 'none');
}
export function setNativeKeyboard(enabled: boolean) {
  nativeKeyboard = enabled;
  document.querySelectorAll('math-field').forEach(mf => applyInputMode(mf as MathfieldElement));
}
let active: MathfieldElement | null = null;
const listeners = new Set<(mf: MathfieldElement | null) => void>();

function configure() {
  if (configured) return;
  const MF = window.MathLive!.MathfieldElement;
  MF.fontsDirectory = VENDOR.mathlive.fonts;
  MF.soundsDirectory = null;
  // Lectura del contenido para lectores de pantalla en texto plano: con marcado SSML, MathLive
  // incluye etiquetas como <mark/> en el nombre accesible del campo.
  MF.textToSpeechMarkup = '';
  MF.textToSpeechRules = 'mathlive';
  configured = true;
}

/** Atajos de escritura: se definen en el glosario (domain/glossary.ts), que también los documenta. */
const SHORTCUTS = EDITOR_SHORTCUTS;

export interface FieldOptions { key: string; placeholder?: string; ariaLabel: string; onEnter?: () => void; onInput?: (latex: string) => void }

export function createMathField(o: FieldOptions): MathfieldElement {
  configure();
  const mf = new (window.MathLive!.MathfieldElement)();
  mf.dataset.key = o.key;
  mf.setAttribute('aria-label', o.ariaLabel);
  if (o.placeholder) mf.setAttribute('placeholder', o.placeholder);
  mf.setAttribute('math-virtual-keyboard-policy', 'manual');
  mf.mathVirtualKeyboardPolicy = 'manual';
  mf.smartFence = true;
  mf.addEventListener('focusin', () => setActive(mf));
  mf.addEventListener('keydown', (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); o.onEnter?.(); }
  });
  mf.addEventListener('input', () => o.onInput?.(mf.value));
  mf.addEventListener('mount', () => {
    mf.inlineShortcuts = { ...mf.inlineShortcuts, ...SHORTCUTS };
    mf.menuItems = [];
    applyInputMode(mf);
    cleanSpeechLabels(mf);
  }, { once: true });
  return mf;
}

/**
 * MathLive 0.111 incluye marcas SSML (<mark name="…"/>) en el nombre accesible del campo aunque
 * el marcado de voz esté desactivado. Se eliminan en cuanto aparecen para que el lector de
 * pantalla no las lea.
 */
function cleanSpeechLabels(mf: MathfieldElement) {
  const root = mf.shadowRoot;
  if (!root || typeof MutationObserver === 'undefined') return;
  const clean = (el: Element) => {
    const v = el.getAttribute('aria-label');
    if (v && v.includes('<')) el.setAttribute('aria-label', v.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').replace(/:\s*$/, '').trim());
  };
  root.querySelectorAll('[aria-label]').forEach(clean);
  new MutationObserver(records => { for (const r of records) clean(r.target as Element); })
    .observe(root, { subtree: true, attributes: true, attributeFilter: ['aria-label'] });
}

function setActive(mf: MathfieldElement | null) { active = mf; listeners.forEach(l => l(mf)); }

/** Campo activo; si ya no está en el documento, el primero visible. */
export function activeField(): MathfieldElement | null {
  if (active && active.isConnected) return active;
  const first = document.querySelector('math-field') as MathfieldElement | null;
  active = first;
  return first;
}
export function onActiveFieldChange(cb: (mf: MathfieldElement | null) => void) { listeners.add(cb); return () => listeners.delete(cb); }

export function insertLatex(latex: string) {
  const mf = activeField(); if (!mf) return;
  mf.focus();
  mf.insert(latex, { focus: true, selectionMode: 'placeholder', format: 'latex' });
  mf.dispatchEvent(new Event('input', { bubbles: true }));
}
export function command(cmd: string) {
  const mf = activeField(); if (!mf) return;
  mf.focus();
  mf.executeCommand(cmd);
  mf.dispatchEvent(new Event('input', { bubbles: true }));
}
export function clearField(mf: MathfieldElement) { mf.setValue(''); mf.dispatchEvent(new Event('input', { bubbles: true })); }
