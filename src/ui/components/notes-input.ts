// Campo para responder con notas (Teoría musical): se escriben (Do#4, F#4 A4…) o se tocan en una
// botonera de notas y alteraciones; también se puede hacer clic en el pentagrama. Debajo se dibuja lo
// escrito en el pentagrama, para comprobarlo a la vista antes de verificar.
import type { AnswerSpec, Clef, StaffSpec } from '../../domain/types';
import { CLEF_BOTTOM } from '../../domain/music/shared';
import { LATIN, LETTERS, parseNotes, pcode, type FullPitch, type Pitch } from '../../core/music/theory';
import { h } from '../dom';
import { esc, getNoteStyle } from '../adapters/katex';
import { focusableWhenScrollable } from '../a11y';
import { layoutStaff, staffSvg } from './staff';

type NotesSpec = Extract<AnswerSpec, { kind: 'notes' }>;

const ACCS: { alt: number; label: string; text: string; name: string }[] = [
  { alt: 2, label: '𝄪', text: '##', name: 'doble sostenido' },
  { alt: 1, label: '♯', text: '#', name: 'sostenido' },
  { alt: 0, label: '♮', text: '', name: 'natural' },
  { alt: -1, label: '♭', text: 'b', name: 'bemol' },
  { alt: -2, label: '𝄫', text: 'bb', name: 'doble bemol' },
];

/** Las notas escritas, como pentagrama; null si no se entienden. */
function preview(spec: NotesSpec, text: string, clef: Clef): StaffSpec | null {
  let ps: Pitch[];
  try { ps = parseNotes(text); } catch { return null; }
  if (!ps.length) return null;
  // Sin octava, se colocan en la octava cómoda de la clave, ascendiendo.
  const base = Math.floor((CLEF_BOTTOM[clef] + 1) / 7);
  let last = -Infinity;
  const full = ps.map(p => {
    if (p.oct !== undefined) return p as FullPitch;
    let oct = base;
    while (oct * 7 + p.step <= last && oct < base + 2) oct++;
    const fp = { ...p, oct };
    last = oct * 7 + p.step;
    return fp;
  });
  const asChord = spec.mode === 'chord';
  return {
    clefs: [clef], key: spec.input?.key,
    cols: asChord ? [{ n: full.map(p => ({ p: pcode(p) })) }] : full.map(p => ({ n: [{ p: pcode(p) }] })),
  };
}

export interface NotesInputOpts { id: string; describedBy: string; label: string; onSubmit(): void; onInput(v: string): void }

export function NotesInput(spec: NotesSpec, o: NotesInputOpts) {
  const clef: Clef = spec.input?.clef ?? 'treble';
  const style = getNoteStyle();
  const names: readonly string[] = style === 'latin' ? [...LATIN] : [...LETTERS];
  const input = h('input', { class: 'notes-field', id: o.id, type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-describedby': o.describedBy, 'aria-label': o.label,
    placeholder: spec.octave ? (style === 'latin' ? 'p. ej. Fa#4 La4 Do#5' : 'p. ej. F#4 A4 C#5') : (style === 'latin' ? 'p. ej. Re Fa# La' : 'p. ej. D F# A') }) as HTMLInputElement;
  const view = h('div', { class: 'notes-preview', 'aria-hidden': 'true' });
  let alt = 0;
  let octave = Math.floor((CLEF_BOTTOM[clef] + 4) / 7);
  const accBtns: HTMLButtonElement[] = [];
  const paint = () => {
    const sp = preview(spec, input.value, clef);
    const L = layoutStaff(sp ?? { clefs: [clef], key: spec.input?.key, cols: [] }, { minWidth: 240, scale: 1.4 });
    view.innerHTML = L.svg;
    view.dataset.empty = String(!sp);
    // Clic en el pentagrama: agrega la nota de esa línea o espacio, con la alteración elegida.
    const svg = view.querySelector('svg')!;
    svg.addEventListener('click', ev => {
      const r = svg.getBoundingClientRect();
      const yy = (ev.clientY - r.top) * (L.height / r.height);
      const pos = Math.max(-6, Math.min(14, L.posAt(yy)));
      const d = CLEF_BOTTOM[clef] + pos;
      const p: FullPitch = { step: ((d % 7) + 7) % 7, alt, oct: Math.floor(d / 7) };
      add(p);
    });
  };
  const add = (p: Pitch) => {
    const acc = ACCS.find(a => a.alt === p.alt)!.text;
    const word = `${names[p.step]}${acc}${spec.octave && p.oct !== undefined ? p.oct : ''}`;
    input.value = (input.value.trim() ? `${input.value.trim()} ` : '') + word;
    changed();
    alt = 0; paintAcc();
  };
  const changed = () => { paint(); o.onInput(input.value.trim() ? input.value.trim() : ''); };
  input.addEventListener('input', changed);
  input.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); o.onSubmit(); } });

  const paintAcc = () => accBtns.forEach(b => { const on = Number(b.dataset.alt) === alt; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  const octLbl = h('span', { class: 'oct-lbl', 'aria-live': 'polite' });
  const paintOct = () => { octLbl.textContent = `Octava ${octave}`; };
  const pad = h('div', { class: 'notes-pad', role: 'group', 'aria-label': 'Botonera de notas' },
    h('div', { class: 'np-row' }, ...names.map((n, step) => h('button', { type: 'button', class: 'np-note', title: `Agregar ${n}`, onclick: () => add({ step, alt, oct: spec.octave ? octave : undefined }) }, n))),
    h('div', { class: 'np-row' },
      ...ACCS.map(a => { const b = h('button', { type: 'button', class: 'np-acc', 'data-alt': a.alt, title: `La siguiente nota con ${a.name}`, 'aria-label': `Alteración: ${a.name}`, onclick: () => { alt = alt === a.alt ? 0 : a.alt; paintAcc(); } }, a.label) as HTMLButtonElement; accBtns.push(b); return b; }),
      spec.octave ? h('span', { class: 'np-oct' },
        h('button', { type: 'button', class: 'np-acc', 'aria-label': 'Bajar una octava', onclick: () => { octave = Math.max(1, octave - 1); paintOct(); } }, '−'), octLbl,
        h('button', { type: 'button', class: 'np-acc', 'aria-label': 'Subir una octava', onclick: () => { octave = Math.min(7, octave + 1); paintOct(); } }, '+')) : null,
      h('button', { type: 'button', class: 'np-del', title: 'Borrar la última nota', onclick: () => { input.value = input.value.trim().split(/\s+/).slice(0, -1).join(' '); changed(); input.focus(); } }, '⌫ Borrar')));
  paintAcc(); paintOct(); paint();
  const el = h('div', { class: 'notes-input' }, input, pad,
    focusableWhenScrollable(h('div', { class: 'notes-staff' }, view, h('p', { class: 'np-tip' }, 'Así se ve lo que escribiste. También puedes hacer clic en una línea o espacio del pentagrama para agregar esa nota.')), 'Vista en el pentagrama'));
  return {
    el, input,
    clear: () => { input.value = ''; changed(); },
    write: (v: string) => { input.value = v; changed(); },
  };
}

/** Respuesta con notas en los resultados del simulacro: el texto y su pentagrama. */
export function notesAnswerView(spec: NotesSpec, text: string): HTMLElement {
  const sp = preview(spec, text, spec.input?.clef ?? 'treble');
  return h('div', { class: 'exr-notes' }, h('p', { html: esc(text) }), sp ? h('div', { class: 'staff-scroll', html: staffSvg(sp) }) : null);
}
