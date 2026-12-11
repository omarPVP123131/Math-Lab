// Contrapunto a dos voces en el sistema de dos pentagramas: el contrapunto y el cantus firmus, cada uno en su
// pentagrama (el de arriba es la voz aguda), con el ritmo de la especie (redondas, blancas, negras o síncopas
// ligadas), intervalos bajo cada nota y el audio de las dos voces. Lo usan los generadores y el campo de
// respuesta (para dibujar lo que va escribiendo el alumno junto al cantus).
import type { AudioSpec, Clef, Dur, StaffCol, StaffNote, StaffSpec } from '../types';
import { cpLength, moments, vert, type CpTask } from '../../core/music/counterpoint';
import { dia, fifthsOf, pcode, type FullPitch } from '../../core/music/theory';

/** Clave cómoda para una voz: de sol si su altura media llega al Si3, de fa si no. */
export function clefFor(ps: FullPitch[], fallback: Clef): Clef {
  if (!ps.length) return fallback;
  const avg = ps.reduce((a, p) => a + dia(p), 0) / ps.length;
  return avg >= 27 ? 'treble' : 'bass';
}
/** Claves del sistema: [aguda, grave]; el contrapunto va arriba si `task.above`. */
export function cpClefs(task: CpTask, cpRef: FullPitch[]): { cp: Clef; cf: Clef } {
  return { cp: clefFor(cpRef, task.above ? 'treble' : 'bass'), cf: clefFor(task.cf, task.above ? 'bass' : 'treble') };
}

export interface CpStaffOpts {
  /** intervalo armónico bajo cada ataque (8, 6, 10…) */
  labels?: boolean;
  /** número de compás bajo el primer tiempo de cada compás (si no hay intervalos) */
  barNums?: boolean;
  /** notas del contrapunto (índices) que se resaltan */
  marks?: number[];
  /** compases (desde 0) del cantus que se resaltan */
  cfMarks?: number[];
  /** solo estos compases (desde 0, inclusive) */
  bars?: [number, number];
  /** columna con «?» en lugar de la nota `i` del contrapunto */
  ask?: number;
  /** clave del contrapunto (por omisión, según sus notas o el cantus) */
  cpClef?: Clef;
  caption?: string;
}

/** Duración en el compás de la nota i del contrapunto (para el dibujo). */
const FIG: Record<number, Dur> = { 1: 'w', 2: 'h', 3: 'q', 4: 'h', 5: 'h' };

export function cpStaff(task: CpTask, cp: FullPitch[], o: CpStaffOpts = {}): StaffSpec {
  const { cf, species: s, above } = task, n = cf.length;
  const clefs = cpClefs(task, cp);
  const cpClef = o.cpClef ?? clefs.cp;
  const cpS = above ? 0 : 1, cfS = above ? 1 : 0;
  const [b0, b1] = o.bars ?? [0, n - 1];
  const cols: StaffCol[] = [];
  const ms = moments(s, n, task.rhythm);
  for (let b = b0; b <= b1; b++) {
    if (b > b0) cols.push({ bar: 'single' });
    const here = ms.filter(m => m.bar === b);
    const last = b === n - 1;
    const cfNote: StaffNote = { p: pcode(cf[b]), s: cfS, ...(o.cfMarks?.includes(b) ? { mark: true } : {}) };
    // Posiciones del compás: 1, 2 o 4 columnas según la especie (el último compás, una redonda).
    // En la 5.ª especie, las posiciones y figuras salen del ritmo dado (con el silencio de blanca inicial).
    const slots = s === 5 ? (here.some(x => x.pos === 0) ? here.map(x => x.pos) : [0, ...here.map(x => x.pos)]) : last ? [0] : s === 1 ? [0] : s === 3 ? [0, 0.25, 0.5, 0.75] : [0, 0.5];
    slots.forEach((pos, k) => {
      const m = here.find(x => x.pos === pos);
      const dur: Dur = s === 5 ? (m?.d ?? 'h') : last ? 'w' : FIG[s];
      const notes: StaffNote[] = [];
      const col: StaffCol = { dur };
      // En el fragmento que corta una síncopa, la ligadura no sale del dibujo.
      const shownTie = (x: { i: number; attack: boolean; tie?: boolean }) => s === 4 ? x.attack && x.i <= n - 3 && b < b1 : !!x.tie && x.attack && b < b1;
      if (m && m.i < cp.length && m.i !== o.ask) {
        const tie = shownTie(m);
        notes.push({ p: pcode(cp[m.i]), s: cpS, ...(o.marks?.includes(m.i) ? { mark: true } : {}), ...(tie ? { tie: true } : {}) });
        if (o.labels) col.label = String(vert(above, cp[m.i], cf[b]).num);
      } else if (m && m.i === o.ask) col.label = '?';
      else if ((s === 4 || s === 5) && b === 0 && pos === 0) col.rs = cpS;
      if (k === 0 && o.barNums && !o.labels && col.label === undefined) col.label = String(b + 1);
      if (k === 0) notes.push(last || s === 1 ? cfNote : { ...cfNote, d: 'w' });
      // Sin nota del contrapunto, la columna es solo la del cantus (con su figura).
      if (notes.length && col.rs === undefined && notes.every(x => x.s === cfS)) { col.dur = notes[0].d ?? col.dur; for (const x of notes) delete x.d; }
      if (notes.length) col.n = notes;
      cols.push(col);
    });
  }
  cols.push({ bar: b1 === n - 1 ? 'final' : 'single' });
  const k = fifthsOf(task.key) ?? 0;
  return { clefs: above ? [cpClef, clefs.cf] : [clefs.cf, cpClef], ...(k ? { key: k } : {}), cols, ...(o.caption ? { caption: o.caption } : {}) };
}

/** Audio de las dos voces (o solo del cantus, si `cp` está vacío): cuatro tiempos por compás. */
export function cpAudio(task: CpTask, cp: FullPitch[], label = 'Contrapunto', bars?: [number, number]): AudioSpec {
  const { cf, species: s } = task, n = cf.length;
  const [b0, b1] = bars ?? [0, n - 1];
  const events: AudioSpec['events'] = [];
  for (let b = b0; b <= b1; b++) events.push({ p: [pcode(cf[b])], t: (b - b0) * 4, d: 3.9 });
  for (const m of moments(s, n, task.rhythm)) {
    if (!m.attack || m.i >= cp.length || m.bar < b0 || m.bar > b1) continue;
    const t = (m.bar - b0) * 4 + m.pos * 4;
    const last = m.i === cpLength(s, n, task.rhythm) - 1;
    const d = s === 5 ? (m.d === 'w' ? 3.9 : m.d === 'q' ? 0.97 : m.tie && m.bar + 1 <= b1 ? 3.9 : 1.95)
      : last ? 3.9 : s === 1 ? 3.9 : s === 2 ? 1.95 : s === 3 ? 0.97 : m.i <= n - 3 && m.bar + 1 <= b1 ? 3.9 : 1.95;
    events.push({ p: [pcode(cp[m.i])], t, d, ...(s >= 2 && m.strong ? { v: 0.9 } : {}) });
  }
  return { events: events.sort((a, b) => a.t - b.t), bpm: s === 1 ? 132 : 100, label };
}
