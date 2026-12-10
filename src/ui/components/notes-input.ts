// Campo para responder con notas (Teoría musical): se escriben (Do#4, F#4 A4…) o se tocan en una
// botonera de notas y alteraciones; también se puede hacer clic en el pentagrama. Debajo se dibuja lo
// escrito en el pentagrama, para comprobarlo a la vista antes de verificar.
import type { AnswerSpec, Clef, StaffSpec } from '../../domain/types';
import { CLEF_BOTTOM } from '../../domain/music/shared';
import { LATIN, LETTERS, P, keyAlt, parseNotes, pcode, type FullPitch, type Pitch } from '../../core/music/theory';
import { h } from '../dom';
import { esc, getNoteStyle } from '../adapters/katex';
import { focusableWhenScrollable } from '../a11y';
import { layoutStaff, staffSvg } from './staff';
import { Piano } from './piano';
import { spellKey } from '../../core/music/keyboard';
import { audioSupported, playPitches } from '../audio';

const PIANO_PREF = 'math-lab:piano';
const pianoPref = () => { try { return localStorage.getItem(PIANO_PREF) === '1'; } catch { return false; } };
const setPianoPref = (on: boolean) => { try { localStorage.setItem(PIANO_PREF, on ? '1' : '0'); } catch { /* sin almacenamiento */ } };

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
  // Sin octava: la primera nota va en la octava cómoda de la clave. En un acorde o conjunto las demás se
  // apilan hacia arriba; en una sucesión (escala, melodía, armadura) cada nota va a la altura más cercana
  // a la anterior, para que una escala descendente se vea bajar y no subir.
  const base = Math.floor((CLEF_BOTTOM[clef] + 1) / 7);
  const lo = CLEF_BOTTOM[clef] - 6, hi = CLEF_BOTTOM[clef] + 14;
  let last: number | null = null;
  const full = ps.map(p => {
    if (p.oct !== undefined) { last = p.oct * 7 + p.step; return p as FullPitch; }
    let d: number;
    if (last === null) d = base * 7 + p.step;
    else if (spec.mode === 'seq') { d = Math.floor(last / 7) * 7 + p.step; if (d - last > 3) d -= 7; else if (last - d > 3) d += 7; }
    else { d = Math.floor(last / 7) * 7 + p.step; while (d <= last) d += 7; }
    while (d > hi) d -= 7;
    while (d < lo) d += 7;
    last = d;
    return { ...p, oct: Math.floor(d / 7) } as FullPitch;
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
  // Alteración elegida para la siguiente nota; null = ninguna (en el pentagrama manda la armadura).
  let alt: number | null = null;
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
      // Una línea o espacio del pentagrama vale lo que dice la armadura (Fa en Re mayor es Fa♯), salvo que se
      // haya elegido una alteración; el ♮ la anula.
      const step = ((d % 7) + 7) % 7;
      const p: FullPitch = { step, alt: alt ?? keyAlt(spec.input?.key ?? 0, step), oct: Math.floor(d / 7) };
      add(p);
    });
  };
  const add = (p: Pitch) => {
    const acc = ACCS.find(a => a.alt === p.alt)!.text;
    const word = `${names[p.step]}${acc}${spec.octave && p.oct !== undefined ? p.oct : ''}`;
    input.value = (input.value.trim() ? `${input.value.trim()} ` : '') + word;
    changed();
    alt = null; paintAcc();
  };
  const changed = () => { paint(); o.onInput(input.value.trim() ? input.value.trim() : ''); };
  input.addEventListener('input', changed);
  input.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); o.onSubmit(); } });

  const paintAcc = () => accBtns.forEach(b => { const on = Number(b.dataset.alt) === alt; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  const octLbl = h('span', { class: 'oct-lbl', 'aria-live': 'polite' });
  const paintOct = () => { octLbl.textContent = `Octava ${octave}`; piano?.setLow(12 * (octave + 1)); };
  // Teclado de piano (0.50.0): la tecla da el sonido; cómo se escribe lo decide la alteración elegida o, en las
  // negras, la preferencia ♯ o ♭ (al principio, la de la armadura).
  let prefer: 1 | -1 = (spec.input?.key ?? 0) < 0 ? -1 : 1;
  const sound = audioSupported();
  let piano: ReturnType<typeof Piano> | null = null;
  const prefBtns = ([1, -1] as const).map(v => h('button', { type: 'button', class: 'np-acc', 'aria-pressed': String(prefer === v), 'aria-label': v === 1 ? 'Negras con sostenido' : 'Negras con bemol', title: v === 1 ? 'Las teclas negras se escriben con ♯' : 'Las teclas negras se escriben con ♭',
    onclick: () => { prefer = v; prefBtns.forEach((b, i) => b.setAttribute('aria-pressed', String((i === 0 ? 1 : -1) === prefer))); } }, v === 1 ? 'Negras ♯' : 'Negras ♭'));
  const pianoBox = h('div', { class: 'np-piano', hidden: true },
    h('div', { class: 'np-piano-bar' }, h('span', { class: 'np-piano-tip' }, spec.octave ? 'Toca las teclas: cada nota se agrega con su octava (la de la tecla).' : 'Toca las teclas para agregar las notas.'), ...prefBtns));
  const pianoToggle = h('button', { type: 'button', class: 'np-acc np-piano-toggle', 'aria-expanded': 'false', onclick: () => showPiano(pianoBox.hidden === true) }, '🎹 Piano');
  const showPiano = (on: boolean) => {
    if (on && !piano) {
      const base = spec.octave ? octave : Math.floor((CLEF_BOTTOM[clef] + 4) / 7);
      piano = Piano({ low: 12 * (base + 1), octaves: 2, label: 'Teclado de piano: cada tecla agrega su nota', style, onKey: m => {
        const p = spellKey(m, alt, prefer);
        if (sound) playPitches([p]);
        add(spec.octave ? p : { step: p.step, alt: p.alt });
      } });
      pianoBox.appendChild(piano.el);
    }
    pianoBox.hidden = !on;
    pianoToggle.setAttribute('aria-expanded', String(on));
    setPianoPref(on);
  };
  // Escuchar lo escrito: en un acorde, a la vez; si no, una nota tras otra.
  const listen = sound ? h('button', { type: 'button', class: 'np-acc np-listen', title: 'Escuchar las notas escritas', onclick: () => {
    const sp = preview(spec, input.value, clef);
    if (!sp) return;
    const ps = sp.cols.flatMap(c => (c.n ?? []).map(n => P(n.p) as FullPitch));
    playPitches(ps, spec.mode === 'chord' ? 1.6 : 0.6, spec.mode === 'chord' ? 0 : 0.45);
  } }, '▶ Escuchar') : null;
  const pad = h('div', { class: 'notes-pad', role: 'group', 'aria-label': 'Botonera de notas' },
    h('div', { class: 'np-row' }, ...names.map((n, step) => h('button', { type: 'button', class: 'np-note', title: `Agregar ${n}`, onclick: () => add({ step, alt: alt ?? 0, oct: spec.octave ? octave : undefined }) }, n))),
    h('div', { class: 'np-row' },
      ...ACCS.map(a => { const b = h('button', { type: 'button', class: 'np-acc', 'data-alt': a.alt, title: `La siguiente nota con ${a.name}`, 'aria-label': `Alteración: ${a.name}`, onclick: () => { alt = alt === a.alt ? null : a.alt; paintAcc(); } }, a.label) as HTMLButtonElement; accBtns.push(b); return b; }),
      spec.octave ? h('span', { class: 'np-oct' },
        h('button', { type: 'button', class: 'np-acc', 'aria-label': 'Bajar una octava', onclick: () => { octave = Math.max(1, octave - 1); paintOct(); } }, '−'), octLbl,
        h('button', { type: 'button', class: 'np-acc', 'aria-label': 'Subir una octava', onclick: () => { octave = Math.min(7, octave + 1); paintOct(); } }, '+')) : null,
      pianoToggle, listen,
      h('button', { type: 'button', class: 'np-del', title: 'Borrar la última nota', onclick: () => { input.value = input.value.trim().split(/\s+/).slice(0, -1).join(' '); changed(); input.focus(); } }, '⌫ Borrar')),
    pianoBox);
  if (pianoPref()) showPiano(true);
  paintAcc(); paintOct(); paint();
  const el = h('div', { class: 'notes-input' }, input, pad,
    focusableWhenScrollable(h('div', { class: 'notes-staff' }, view, h('p', { class: 'np-tip' }, (spec.input?.key ? 'Así se ve lo que escribiste. También puedes hacer clic en una línea o espacio del pentagrama para agregar esa nota (con la alteración de la armadura, salvo que elijas otra o ♮).' : 'Así se ve lo que escribiste. También puedes hacer clic en una línea o espacio del pentagrama para agregar esa nota.') + (spec.octave ? ' Cada nota lleva su octava (el do central es Do4); los botones de nota usan la octava elegida con − y +.' : ''))), 'Vista en el pentagrama'));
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
