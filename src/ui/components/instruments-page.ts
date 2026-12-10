// Página de instrumentos de Teoría musical (#instrumentos, 0.50.0): piano en pantalla con las notas en el
// pentagrama, intervalos (tocar dos teclas y nombrarlos, o construir uno sobre una nota y escucharlo) y un
// metrónomo con compases, acentos, nombre del tempo y tempo por golpes. Todo con Web Audio: sin conexión.
import type { Store } from '../../app/store';
import type { Clef, StaffSpec } from '../../domain/types';
import {
  consonance, intervalBetween, intervalLabel, invert, midi, noteName, pcode, semitones, simple, transpose, freq,
  type FullPitch, type Interval, type NoteStyle,
} from '../../core/music/theory';
import { METERS, beatLevel, enharmonic, spellKey, tapTempo, tempoTerm, TEMPO_TERMS } from '../../core/music/keyboard';
import { h, clear } from '../dom';
import { getNoteStyle } from '../adapters/katex';
import { announce } from '../a11y';
import { audioClock, audioSupported, clickAt, playPitches } from '../audio';
import { staffSvg } from './staff';
import { Piano } from './piano';

const CONSONANCE: Record<ReturnType<typeof consonance>, string> = {
  perfecta: 'consonancia perfecta', imperfecta: 'consonancia imperfecta', disonante: 'disonancia', cuarta: 'consonante o disonante según el contexto (cuarta justa)',
};
const INTERVALS = ['2m', '2M', '3m', '3M', '4J', '4A', '5d', '5J', '6m', '6M', '7m', '7M', '8J', '9m', '9M'];
const ROOTS = ['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'];
const iv = (a: string): Interval => ({ num: Number(a.slice(0, -1)), q: a.slice(-1) as Interval['q'] });

/** Clave cómoda para unas notas: sol si casi todas están del La3 para arriba; fa si no. */
const clefFor = (ps: FullPitch[]): Clef => (ps.filter(p => midi(p) >= 57).length * 2 >= ps.length ? 'treble' : 'bass');
const staffOf = (ps: FullPitch[], chord = false): string => {
  if (!ps.length) return '';
  const spec: StaffSpec = { clefs: [clefFor(ps)], cols: chord ? [{ n: ps.map(p => ({ p: pcode(p) })) }] : ps.map(p => ({ n: [{ p: pcode(p) }] })) };
  return staffSvg(spec);
};

export function InstrumentsPage(store: Store): HTMLElement {
  const el = h('section', { class: 'home instruments', 'aria-labelledby': 'ins-title', hidden: true });
  const sound = audioSupported();
  let style: NoteStyle = getNoteStyle();
  let stopMetro: () => void = () => {};
  const name = (p: FullPitch) => noteName(p, style);
  const both = (p: FullPitch) => `${noteName(p, 'latin')} (${noteName(p, 'letter')})`;

  /** Botones ♯/♭ para escribir las teclas negras. */
  function preferPicker(get: () => 1 | -1, set: (v: 1 | -1) => void) {
    const bs = ([1, -1] as const).map(v => h('button', { type: 'button', class: 'np-acc', 'aria-pressed': String(get() === v), onclick: () => { set(v); bs.forEach((b, i) => b.setAttribute('aria-pressed', String((i ? -1 : 1) === get()))); } }, v === 1 ? 'Negras con ♯' : 'Negras con ♭'));
    return h('div', { class: 'ins-row', role: 'group', 'aria-label': 'Escritura de las teclas negras' }, ...bs);
  }
  function octavePicker(label: string, get: () => number, set: (o: number) => void) {
    const lbl = h('span', { class: 'oct-lbl' }, `Desde Do${get()}`);
    const step = (d: number) => { const o = Math.max(1, Math.min(6, get() + d)); set(o); lbl.textContent = `Desde Do${o}`; };
    return h('span', { class: 'np-oct', role: 'group', 'aria-label': label },
      h('button', { type: 'button', class: 'np-acc', 'aria-label': 'Bajar una octava', onclick: () => step(-1) }, '−'), lbl,
      h('button', { type: 'button', class: 'np-acc', 'aria-label': 'Subir una octava', onclick: () => step(1) }, '+'));
  }

  // ── Piano libre ──
  function pianoCard(): HTMLElement {
    let low = 4, prefer: 1 | -1 = 1;
    const played: FullPitch[] = [];
    const last = h('p', { class: 'ins-last', 'aria-live': 'polite' }, 'Toca una tecla.');
    const staff = h('div', { class: 'ins-staff', 'aria-hidden': 'true' });
    const paint = () => { staff.innerHTML = staffOf(played); };
    const piano = Piano({ low: 60, octaves: 2, label: 'Piano', style, onKey: m => {
      const p = spellKey(m, null, prefer);
      if (sound) playPitches([p]);
      played.push(p); if (played.length > 8) played.shift();
      const alt = enharmonic(p);
      last.textContent = `${both(p)}${alt ? `, que también se escribe ${both(alt)}` : ''} · ${freq(p).toFixed(2)} Hz`;
      paint();
    } });
    return h('section', { class: 'card ins-card', 'aria-labelledby': 'ins-piano-t' },
      h('h3', { id: 'ins-piano-t' }, 'Piano'),
      h('p', { class: 'ins-help' }, 'Toca con el ratón o el dedo, o con el teclado: las flechas recorren las teclas y Intro las toca; también A S D F G H J K L (blancas) y W E T Y U O P (negras). Abajo se escriben las últimas notas en el pentagrama.'),
      h('div', { class: 'ins-row' }, octavePicker('Octava del piano', () => low, o => { low = o; piano.setLow(12 * (o + 1)); }), preferPicker(() => prefer, v => { prefer = v; })),
      piano.el, last, staff,
      h('div', { class: 'ins-row' },
        sound ? h('button', { type: 'button', class: 'btn ghost', onclick: () => playPitches(played, 0.55, 0.42) }, '▶ Escuchar lo tocado') : null,
        h('button', { type: 'button', class: 'btn ghost', onclick: () => { played.length = 0; paint(); last.textContent = 'Toca una tecla.'; } }, 'Borrar')));
  }

  // ── Intervalos ──
  function intervalCard(): HTMLElement {
    let low = 4, prefer: 1 | -1 = 1;
    let first: FullPitch | null = null;
    let shown: FullPitch[] = [];
    const out = h('div', { class: 'ins-result', 'aria-live': 'polite' });
    const staff = h('div', { class: 'ins-staff', 'aria-hidden': 'true' });
    const melodic = h('button', { type: 'button', class: 'btn ghost', disabled: true, onclick: () => playPitches(shown, 0.8, 0.7) }, '▶ Melódico');
    const harmonic = h('button', { type: 'button', class: 'btn ghost', disabled: true, onclick: () => playPitches(shown, 1.6) }, '▶ Armónico');
    const describe = (a: FullPitch, b: FullPitch) => {
      const [lo, hi] = midi(a) <= midi(b) ? [a, b] : [b, a];
      const x = intervalBetween(lo, hi);
      shown = [a, b];
      staff.innerHTML = staffOf([a, b]);
      piano.mark([midi(a), midi(b)]);
      melodic.disabled = harmonic.disabled = !sound;
      if (!x) { out.innerHTML = ''; out.append(h('p', {}, `${both(a)} y ${both(b)}: con esta escritura el intervalo no tiene nombre usual; prueba la otra escritura de las negras.`)); return; }
      const dir = midi(a) === midi(b) ? '' : midi(a) < midi(b) ? 'ascendente' : 'descendente';
      const s = simple(x);
      const lines = [
        h('p', { class: 'ins-big' }, intervalLabel(x)),
        h('p', {}, `De ${both(a)} a ${both(b)}${dir ? ` (${dir})` : ''}: ${semitones(x)} semitonos.`),
        x.num <= 8 ? h('p', {}, `Inversión: ${intervalLabel(invert(x))} · ${CONSONANCE[consonance(x)]}.`) : h('p', {}, `Intervalo compuesto: una octava más ${intervalLabel(s)} · ${CONSONANCE[consonance(x)]}.`),
      ];
      // La misma distancia escrita de otra forma (enarmonía): Do–Re♯ (2.ª aumentada) suena como Do–Mi♭ (3.ª menor).
      const ea = enharmonic(hi), eb = enharmonic(lo);
      const other = ea ? intervalBetween(lo, ea) : eb ? intervalBetween(eb, hi) : null;
      if (other && other.num !== x.num) lines.push(h('p', { class: 'ins-note' }, `Suena igual que ${intervalLabel(other)} (${ea ? `${name(lo)}–${name(ea)}` : `${name(eb!)}–${name(hi)}`}): la escritura decide el nombre.`));
      clear(out); out.append(...lines);
    };
    const piano = Piano({ low: 60, octaves: 2, label: 'Piano de intervalos', style, onKey: m => {
      const p = spellKey(m, null, prefer);
      if (sound) playPitches([p], 0.8);
      if (!first) { first = p; piano.mark([m]); clear(out); out.append(h('p', {}, `Primera nota: ${both(p)}. Toca la segunda.`)); staff.innerHTML = staffOf([p]); melodic.disabled = harmonic.disabled = true; return; }
      const a = first; first = null;
      describe(a, p);
    } });
    // Construir: nota de partida, intervalo y dirección.
    const root = h('select', { id: 'ins-root' }, ...ROOTS.map(r => h('option', { value: r }, noteName({ step: 'CDEFGAB'.indexOf(r[0]), alt: r.length > 1 ? (r[1] === '#' ? 1 : -1) : 0 }, style, false)))) as HTMLSelectElement;
    const oct = h('select', { id: 'ins-oct' }, ...[2, 3, 4, 5].map(o => h('option', { value: o, selected: o === 4 }, String(o)))) as HTMLSelectElement;
    const ivSel = h('select', { id: 'ins-iv' }, ...INTERVALS.map(a => h('option', { value: a, selected: a === '3M' }, intervalLabel(iv(a))))) as HTMLSelectElement;
    const dirSel = h('select', { id: 'ins-dir' }, h('option', { value: 'up' }, 'ascendente'), h('option', { value: 'down' }, 'descendente')) as HTMLSelectElement;
    const build = h('button', { type: 'button', class: 'btn', onclick: () => {
      const r = root.value;
      const p: FullPitch = { step: 'CDEFGAB'.indexOf(r[0]), alt: r.length > 1 ? (r[1] === '#' ? 1 : -1) : 0, oct: Number(oct.value) };
      const q = transpose(p, iv(ivSel.value), dirSel.value === 'down') as FullPitch;
      if (q.alt < -2 || q.alt > 2) { clear(out); out.append(h('p', {}, 'Ese intervalo necesitaría más de dos alteraciones; elige otra nota.')); return; }
      first = null;
      const lo = Math.min(midi(p), midi(q));
      piano.setLow(12 * (Math.max(1, Math.min(6, Math.floor(lo / 12) - 1)) + 1));
      describe(p, q);
      if (sound) playPitches([p, q], 0.8, 0.7);
      announce(`${intervalLabel(iv(ivSel.value))} ${dirSel.value === 'down' ? 'descendente' : 'ascendente'} desde ${both(p)}: ${both(q)}.`);
    } }, 'Construir y escuchar');
    const field = (id: string, label: string, ctl: HTMLElement) => h('div', { class: 'ins-field' }, h('label', { for: id }, label), ctl);
    return h('section', { class: 'card ins-card', 'aria-labelledby': 'ins-iv-t' },
      h('h3', { id: 'ins-iv-t' }, 'Intervalos'),
      h('p', { class: 'ins-help' }, 'Toca dos teclas y aquí aparece el intervalo, sus semitonos, su inversión y si es consonante; o constrúyelo desde una nota para escucharlo (melódico: una nota tras otra; armónico: a la vez) y afinarlo con la voz.'),
      h('div', { class: 'ins-row' }, octavePicker('Octava del piano de intervalos', () => low, o => { low = o; piano.setLow(12 * (o + 1)); }), preferPicker(() => prefer, v => { prefer = v; })),
      piano.el,
      h('div', { class: 'ins-build' }, field('ins-root', 'Nota', root), field('ins-oct', 'Octava', oct), field('ins-iv', 'Intervalo', ivSel), field('ins-dir', 'Dirección', dirSel), build),
      out, staff,
      h('div', { class: 'ins-row' }, melodic, harmonic));
  }

  // ── Metrónomo ──
  function metronomeCard(): HTMLElement {
    let bpm = 90, meter = METERS[2], running = false;
    let timer: number | null = null, raf = 0, next = 0, beat = 0;
    const queue: { t: number; beat: number }[] = [];
    const taps: number[] = [];
    const num = h('input', { type: 'number', id: 'ins-bpm', min: 30, max: 240, value: bpm, inputmode: 'numeric', class: 'ins-bpm' }) as HTMLInputElement;
    const range = h('input', { type: 'range', min: 30, max: 240, value: bpm, 'aria-label': 'Pulsos por minuto (deslizador)', class: 'ins-range' }) as HTMLInputElement;
    const term = h('p', { class: 'ins-term' });
    const dots = h('div', { class: 'ins-dots', 'aria-hidden': 'true' });
    const meterSel = h('select', { id: 'ins-meter' }, ...METERS.map(m => h('option', { value: m.id, selected: m === meter }, m.label))) as HTMLSelectElement;
    const unit = h('span', { class: 'ins-unit' });
    const toggle = h('button', { type: 'button', class: 'btn primary ins-start', 'aria-pressed': 'false', onclick: () => (running ? stop() : start()) }, 'Iniciar');
    const tap = h('button', { type: 'button', class: 'btn ghost', onclick: () => {
      const now = performance.now();
      if (taps.length && now - taps[taps.length - 1] > 2500) taps.length = 0;
      taps.push(now);
      const t = tapTempo(taps);
      if (t !== null) { setBpm(t); announce(`${t} pulsos por minuto`); }
    } }, 'Marcar el tempo con golpes');
    const paintDots = (on = -1) => {
      if (dots.childElementCount !== meter.beats) { clear(dots); for (let i = 0; i < meter.beats; i++) dots.appendChild(h('span', { class: `ins-dot l${beatLevel(meter, i)}` })); }
      [...dots.children].forEach((d, i) => d.classList.toggle('on', i === on));
    };
    const setBpm = (v: number) => {
      bpm = Math.max(30, Math.min(240, Math.round(v) || 90));
      num.value = String(bpm); range.value = String(bpm);
      const t = tempoTerm(bpm);
      term.textContent = `${t.name}: ${t.meaning}`;
    };
    num.addEventListener('change', () => setBpm(Number(num.value)));
    range.addEventListener('input', () => setBpm(Number(range.value)));
    meterSel.addEventListener('change', () => { meter = METERS.find(m => m.id === meterSel.value) ?? METERS[2]; beat = 0; unit.textContent = `Pulso: ${meter.unit}`; paintDots(); });
    function start() {
      const ac = audioClock();
      running = true; beat = 0; queue.length = 0;
      toggle.textContent = 'Detener'; toggle.setAttribute('aria-pressed', 'true');
      // Programación anticipada: cada 25 ms se agendan los golpes de los próximos 120 ms en el reloj del audio.
      const clock = () => (ac ? ac.currentTime : performance.now() / 1000);
      next = clock() + 0.08;
      timer = window.setInterval(() => {
        if (!el.isConnected || el.hidden) { stop(); return; }
        while (next < clock() + 0.12) {
          const lvl = beatLevel(meter, beat) as 0 | 1 | 2;
          if (ac) clickAt(next, lvl);
          queue.push({ t: next, beat });
          next += 60 / bpm;
          beat = (beat + 1) % meter.beats;
        }
      }, 25);
      const draw = () => {
        let cur = -1;
        while (queue.length && queue[0].t <= clock()) cur = queue.shift()!.beat;
        if (cur >= 0) paintDots(cur);
        if (running) raf = requestAnimationFrame(draw);
      };
      raf = requestAnimationFrame(draw);
    }
    function stop() {
      running = false;
      if (timer !== null) clearInterval(timer);
      timer = null; cancelAnimationFrame(raf);
      toggle.textContent = 'Iniciar'; toggle.setAttribute('aria-pressed', 'false');
      paintDots();
    }
    stopMetro = stop;
    setBpm(bpm); unit.textContent = `Pulso: ${meter.unit}`; paintDots();
    const terms = h('details', { class: 'ins-terms' }, h('summary', {}, 'Términos de tempo'),
      h('table', {}, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Término'), h('th', { scope: 'col' }, 'Pulsos por minuto'), h('th', { scope: 'col' }, 'Carácter'))),
        h('tbody', {}, ...TEMPO_TERMS.map((t, i) => h('tr', {}, h('td', {}, t.name), h('td', {}, i === 0 ? `menos de ${TEMPO_TERMS[1].from}` : i === TEMPO_TERMS.length - 1 ? `${t.from} o más` : `${t.from}–${TEMPO_TERMS[i + 1].from - 1}`), h('td', {}, t.meaning))))));
    return h('section', { class: 'card ins-card', 'aria-labelledby': 'ins-met-t' },
      h('h3', { id: 'ins-met-t' }, 'Metrónomo'),
      h('p', { class: 'ins-help' }, sound ? 'El primer tiempo del compás suena más agudo y los acentos secundarios (el tercero en 4/4, el cuarto en 6/8) un poco menos. En 6/8, 9/8 y 12/8 el pulso es la corchea.' : 'Este navegador no reproduce sonido: el metrónomo solo marca los tiempos con luces.'),
      h('div', { class: 'ins-met' },
        h('div', { class: 'ins-field' }, h('label', { for: 'ins-bpm' }, 'Pulsos por minuto'), num),
        h('div', { class: 'ins-field' }, h('label', { for: 'ins-meter' }, 'Compás'), meterSel),
        toggle),
      range, term, unit, dots,
      h('div', { class: 'ins-row' }, tap),
      terms);
  }

  let built = false;
  function build() {
    clear(el);
    style = getNoteStyle();
    el.append(
      h('header', { class: 'home-head' },
        h('nav', { class: 'crumbs', 'aria-label': 'Ruta' }, h('ol', {}, h('li', {}, h('a', { href: '#inicio' }, 'Inicio')), h('li', {}, h('a', { href: '#materia/teoria-musical' }, 'Teoría musical')), h('li', { 'aria-current': 'page' }, 'Piano y metrónomo'))),
        h('h2', { class: 'home-title', id: 'ins-title', tabindex: -1 }, 'Piano, intervalos y metrónomo'),
        h('p', { class: 'home-lead' }, 'Instrumentos para practicar: tocar notas y verlas en el pentagrama, oír y nombrar intervalos, y llevar el tempo. Funciona sin conexión. En los ejercicios con notas, el botón «🎹 Piano» abre el mismo teclado para escribir la respuesta.')),
      pianoCard(), intervalCard(), metronomeCard());
    built = true;
  }
  const render = () => {
    const mine = store.get().view?.kind === 'instruments';
    if (!mine) { stopMetro(); el.hidden = true; return; }
    if (!built || style !== getNoteStyle()) { stopMetro(); build(); }
    el.hidden = false;
    document.title = 'Piano y metrónomo · Math Lab';
    scrollTo(0, 0);
    el.querySelector<HTMLElement>('.home-title')?.focus({ preventScroll: true });
  };
  store.on(['view'], render);
  render();
  return el;
}
