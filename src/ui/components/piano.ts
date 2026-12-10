// Teclado de piano en pantalla (0.50.0): cada tecla es un botón con su nombre para los lectores de pantalla
// («Do♯4 o Re♭4»). Con el teclado de la computadora: las flechas recorren las teclas (una sola está en el orden
// de tabulación), Intro o Espacio la tocan, y las letras A S D F G H J K L Ñ (blancas) y W E T Y U O P (negras)
// tocan como en los programas de música.
import { LATIN, LETTERS, type NoteStyle } from '../../core/music/theory';
import { isBlack, keyOffset, spellKey } from '../../core/music/keyboard';
import { h } from '../dom';

const SEMI_STEP = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const SHARP = '♯', FLAT = '♭';

/** Nombre de la tecla: «Do4», o «Do♯4 o Re♭4» en las negras. */
export function keyLabel(m: number, style: NoteStyle): string {
  const names: readonly string[] = style === 'latin' ? LATIN : [...LETTERS];
  const oct = Math.floor(m / 12) - 1;
  if (!isBlack(m)) return `${names[SEMI_STEP[m % 12]]}${oct}`;
  const s = spellKey(m, null, 1), f = spellKey(m, null, -1);
  return `${names[s.step]}${SHARP}${s.oct} o ${names[f.step]}${FLAT}${f.oct}`;
}

export interface PianoOpts {
  /** Do más grave (MIDI; 60 = Do4) */
  low: number;
  octaves: number;
  label: string;
  style: NoteStyle;
  onKey(m: number): void;
}

export function Piano(o: PianoOpts) {
  let low = o.low;
  const keys = h('div', { class: 'pn-keys' });
  const el = h('div', { class: 'piano', role: 'group', 'aria-label': o.label }, keys);
  let btns: HTMLButtonElement[] = [];
  let focusM = low + 12 * Math.floor(o.octaves / 2);

  const press = (m: number) => {
    flash([m]);
    o.onKey(m);
  };
  function build() {
    keys.innerHTML = '';
    const n = 12 * o.octaves + 1;
    const whites = Array.from({ length: n }, (_, i) => low + i).filter(m => !isBlack(m)).length;
    const names: readonly string[] = o.style === 'latin' ? LATIN : [...LETTERS];
    let wi = 0;
    btns = [];
    for (let i = 0; i < n; i++) {
      const m = low + i;
      const black = isBlack(m);
      const b = h('button', {
        type: 'button', class: black ? 'pn-k pn-b' : 'pn-k pn-w', 'data-m': m, tabindex: -1,
        'aria-label': keyLabel(m, o.style),
        onclick: () => { focusM = m; roving(); press(m); },
      }, black ? '' : h('span', { class: 'pn-name', 'aria-hidden': 'true' }, m % 12 === 0 ? `${names[0]}${Math.floor(m / 12) - 1}` : names[SEMI_STEP[m % 12]])) as HTMLButtonElement;
      if (black) {
        const w = 62 / whites;
        b.style.left = `${(wi / whites) * 100 - w / 2}%`;
        b.style.width = `${w}%`;
      } else wi++;
      btns.push(b);
      keys.appendChild(b);
    }
    if (focusM < low || focusM > low + n - 1) focusM = low;
    roving();
  }
  function roving() { btns.forEach(b => { b.tabIndex = Number(b.dataset.m) === focusM ? 0 : -1; }); }
  function flash(ms: number[]) {
    for (const m of ms) {
      const b = btns.find(x => Number(x.dataset.m) === m);
      if (!b) continue;
      b.classList.add('on');
      setTimeout(() => b.classList.remove('on'), 220);
    }
  }
  function mark(ms: number[]) { btns.forEach(b => b.classList.toggle('mk', ms.includes(Number(b.dataset.m)))); }

  el.addEventListener('keydown', ev => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const t = ev.target as HTMLElement;
    if (!t.classList.contains('pn-k')) return;
    const n = 12 * o.octaves;
    const move = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : ev.key === 'ArrowUp' ? 12 : ev.key === 'ArrowDown' ? -12 : 0;
    if (move || ev.key === 'Home' || ev.key === 'End') {
      ev.preventDefault();
      focusM = ev.key === 'Home' ? low : ev.key === 'End' ? low + n : Math.max(low, Math.min(low + n, focusM + move));
      roving();
      btns.find(b => Number(b.dataset.m) === focusM)?.focus();
      return;
    }
    const off = ev.key.length === 1 ? keyOffset(ev.key) : undefined;
    if (off !== undefined && off <= n && !ev.repeat) { ev.preventDefault(); press(low + off); }
  });
  build();
  return {
    el,
    setLow(m: number) { if (m !== low) { const d = m - low; low = m; focusM += d; build(); } },
    flash, mark,
    get low() { return low; },
  };
}
