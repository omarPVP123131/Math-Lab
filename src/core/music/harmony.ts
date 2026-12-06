// Armonía a cuatro voces: acordes de cada grado en mayor y menor, cifrado romano con inversiones,
// funciones tonales, disposiciones a cuatro voces (soprano, contralto, tenor y bajo) y revisión de la
// conducción de voces (quintas y octavas paralelas, directas, cruzamientos, separación, sensible y séptima).
import { chord, chordKind, midi, pc, scale, transpose, type ChordKind, type FullPitch, type Interval, type Key, type Pitch } from './theory';

const I = (s: string): Interval => ({ num: Number(s.slice(0, -1)), q: s.slice(-1) as Interval['q'] });
const mod = (a: number, n: number) => ((a % n) + n) % n;
export const samePc = (a: Pitch, b: Pitch) => a.step === b.step && a.alt === b.alt;

/** Escala de la tonalidad: mayor o menor natural. */
export const keyScale = (key: Key): Pitch[] => scale(key.tonic, key.minor ? 'natural' : 'major');
/** Sensible: 7.º grado de la mayor; en menor, el 7.º grado elevado. */
export const leadingTone = (key: Key): Pitch => transpose(key.tonic, I('7M'));

/**
 * Acorde del grado `deg` (0 = I) en la tonalidad, por terceras sobre la escala. En menor se usa la
 * natural salvo en V y vii°, que llevan la sensible (como en la armonía tonal).
 */
export function degreeChord(key: Key, deg: number, seventh = false): Pitch[] {
  const sc = keyScale(key);
  const lt = leadingTone(key);
  return (seventh ? [0, 2, 4, 6] : [0, 2, 4]).map(i => {
    const d = (deg + i) % 7;
    return key.minor && d === 6 && (deg === 4 || deg === 6) ? lt : sc[d];
  });
}

/** Grado romano con cualidad y cifrado de inversión: I, ii6, V6/5, vii°7, I6/4, viiø4/3. */
export function romanFig(deg: number, kind: ChordKind, inv: number): string {
  const r = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][deg];
  const low = ['m', 'dim', 'm7', 'hdim7', 'dim7', 'mM7'].includes(kind);
  const sign = kind === 'aug' || kind === 'augM7' ? '+' : kind === 'dim' || kind === 'dim7' ? '°' : kind === 'hdim7' ? 'ø' : '';
  const name = (low ? r.toLowerCase() : r) + sign;
  const sev = kind.endsWith('7');
  const fig = sev ? (kind === 'M7' || kind === 'mM7' ? ['M7', 'M6/5', 'M4/3', 'M4/2'] : ['7', '6/5', '4/3', '4/2'])[inv] : ['', '6', '6/4'][inv];
  return name + fig;
}

/** Función tonal del grado: tónica (I, vi), subdominante (ii, IV), dominante (V, vii°); iii es ambigua. */
export type HFunction = 'tónica' | 'subdominante' | 'dominante';
export const FUNCTION_OF: (HFunction | null)[] = ['tónica', 'subdominante', null, 'subdominante', 'dominante', 'tónica', 'dominante'];

// ── Disposición a cuatro voces ───────────────────────────────────────────────

/** Voces de abajo arriba: bajo, tenor, contralto, soprano. */
export const VOICE_NAME = ['bajo', 'tenor', 'contralto', 'soprano'] as const;
/** Registros (MIDI), algo más estrechos que los de la voz real para que el pentagrama sea legible. */
export const VOICE_RANGE: [number, number][] = [[41, 60], [48, 64], [59, 72], [62, 79]];

/** Un acorde para disponer: sus notas (fundamental primero), la nota del bajo y datos para las reglas. */
export interface HChord {
  notes: Pitch[];
  /** índice en `notes` de la nota del bajo (0 = estado fundamental) */
  inv: number;
  kind: ChordKind;
  /** sensible de la tonalidad si el acorde la contiene y tiene función de dominante */
  lt?: Pitch;
  /** séptima del acorde, que debe bajar por grado conjunto */
  seventh?: Pitch;
  /** ¿acorde de tónica (al que resuelve la dominante)? */
  tonic?: boolean;
  /** se permite duplicar la 3.ª (p. ej., el vi o VI de la cadencia rota) */
  dbl3?: boolean;
}

export function hchord(key: Key, deg: number, seventh: boolean, inv: number): HChord | null {
  const notes = degreeChord(key, deg, seventh);
  const kind = chordKind(notes);
  if (!kind) return null;
  const lt = leadingTone(key);
  const hasLt = (deg === 4 || deg === 6) && notes.some(p => samePc(p, lt));
  return { notes, inv, kind, ...(hasLt ? { lt } : {}), ...(seventh ? { seventh: notes[3] } : {}), ...(deg === 0 || deg === 5 ? { tonic: true } : {}) };
}

const octavesIn = (p: Pitch, [lo, hi]: [number, number]): FullPitch[] => {
  const out: FullPitch[] = [];
  for (let o = 1; o <= 6; o++) { const q = { step: p.step, alt: p.alt, oct: o }; const m = midi(q); if (m >= lo && m <= hi) out.push(q); }
  return out;
};

/**
 * Todas las disposiciones correctas de un acorde: bajo con la nota pedida, voces ordenadas (sin cruces),
 * soprano–contralto y contralto–tenor a una octava o menos, todas las notas (la 5.ª puede faltar en un
 * acorde de 7.ª si se duplica la fundamental) y duplicaciones de escuela: la fundamental (o la 5.ª); la 3.ª solo
 * en acordes menores o disminuidos; nunca la sensible ni la séptima; en el 6/4, el bajo.
 */
export function voicings(c: HChord): FullPitch[][] {
  const out: FullPitch[][] = [];
  const bassPc = c.notes[c.inv];
  for (const b of octavesIn(bassPc, VOICE_RANGE[0])) {
    const upper = (r: [number, number], min: number) => c.notes.flatMap(p => octavesIn(p, r)).filter(q => midi(q) > min);
    for (const t of upper(VOICE_RANGE[1], midi(b))) for (const a of upper(VOICE_RANGE[2], midi(t))) {
      if (midi(a) - midi(t) > 12) continue;
      for (const s of upper(VOICE_RANGE[3], midi(a))) {
        if (midi(s) - midi(a) > 12) continue;
        const v = [b, t, a, s];
        if (voicingOk(c, v)) out.push(v);
      }
    }
  }
  return out;
}
export function voicingOk(c: HChord, v: FullPitch[]): boolean {
  const count = c.notes.map(n => v.filter(p => samePc(p, n)).length);
  const sev = c.notes.length === 4;
  if (count[0] === 0 || count[1] === 0) return false;
  if (sev && count[3] !== 1) return false;
  if (!sev && count[2] === 0) return false;
  // En los acordes de séptima solo se omite una 5.ª justa: la disminuida (ø7, °7) o aumentada define el acorde.
  if (sev && count[2] === 0 && (count[0] !== 2 || !['V7', 'M7', 'm7', 'mM7'].includes(c.kind))) return false;
  if (c.lt && v.filter(p => samePc(p, c.lt!)).length > 1) return false;
  if (!sev) {
    const dbl = count.findIndex(k => k === 2);
    if (c.inv === 2 && dbl !== 2) return false;
    if (dbl === 1 && !(c.kind === 'm' || c.kind === 'dim' || c.dbl3)) return false;
    if (c.kind === 'dim' && dbl !== 1) return false; // vii° y ii° (en 1.ª inversión): se duplica la 3.ª
  }
  return true;
}

// ── Conducción de voces ──────────────────────────────────────────────────────

export type VLCode = 'par5' | 'par8' | 'con58' | 'direct' | 'cross' | 'spacing' | 'lt' | 'dblLT' | 'seventh' | 'aug2';
export interface VLError { code: VLCode; voices: number[] }
export const VL_NAME: Record<VLCode, string> = {
  par5: 'quintas paralelas', par8: 'octavas (o unísonos) paralelas', con58: 'quintas u octavas consecutivas por movimiento contrario', direct: 'quinta u octava directa (oculta) entre las voces extremas',
  cross: 'cruzamiento de voces', spacing: 'separación mayor que una octava entre voces superiores', lt: 'la sensible no resuelve a la tónica',
  dblLT: 'sensible duplicada', seventh: 'la séptima no resuelve bajando por grado conjunto', aug2: 'salto de segunda aumentada',
};

/** Errores dentro de un acorde: cruces, separación y sensible duplicada. */
export function chordErrors(c: HChord, v: FullPitch[]): VLError[] {
  const e: VLError[] = [];
  for (let i = 0; i < 3; i++) if (midi(v[i]) > midi(v[i + 1])) e.push({ code: 'cross', voices: [i, i + 1] });
  if (midi(v[3]) - midi(v[2]) > 12) e.push({ code: 'spacing', voices: [2, 3] });
  if (midi(v[2]) - midi(v[1]) > 12) e.push({ code: 'spacing', voices: [1, 2] });
  if (c.lt) { const idx = v.map((p, i) => samePc(p, c.lt!) ? i : -1).filter(i => i >= 0); if (idx.length > 1) e.push({ code: 'dblLT', voices: idx }); }
  return e;
}

/** Errores del enlace de dos acordes `a` → `b` (voces de abajo arriba). */
export function linkErrors(ca: HChord, a: FullPitch[], cb: HChord, b: FullPitch[]): VLError[] {
  const e: VLError[] = [];
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    const ia = midi(a[j]) - midi(a[i]), ib = midi(b[j]) - midi(b[i]);
    const moved = midi(a[i]) !== midi(b[i]) && midi(a[j]) !== midi(b[j]);
    if (!moved) continue;
    // Paralelas: las dos voces van en la misma dirección. Por movimiento contrario (5.ª → 12.ª, 8.ª → unísono)
    // también se evitan, pero no son «paralelas»: llevan su propio nombre.
    const same = Math.sign(midi(b[i]) - midi(a[i])) === Math.sign(midi(b[j]) - midi(a[j]));
    if (mod(ia, 12) === 7 && mod(ib, 12) === 7 && ia > 0 && ib > 0) e.push({ code: same ? 'par5' : 'con58', voices: [i, j] });
    if (mod(ia, 12) === 0 && mod(ib, 12) === 0) e.push({ code: same ? 'par8' : 'con58', voices: [i, j] });
  }
  // Directas: bajo y soprano por movimiento directo a 5.ª u 8.ª justa, con salto en la soprano.
  const db = midi(b[0]) - midi(a[0]), ds = midi(b[3]) - midi(a[3]);
  const outer = mod(midi(b[3]) - midi(b[0]), 12);
  if (db * ds > 0 && (outer === 7 || outer === 0) && Math.abs(ds) > 2 && !e.some(x => x.voices[0] === 0 && x.voices[1] === 3)) e.push({ code: 'direct', voices: [0, 3] });
  // Sensible (en las voces extremas) y séptima, al resolver la dominante en la tónica.
  if (cb.tonic) {
    if (ca.lt) for (const i of [0, 3]) if (samePc(a[i], ca.lt) && midi(b[i]) - midi(a[i]) !== 1) e.push({ code: 'lt', voices: [i] });
    if (ca.seventh) for (let i = 0; i < 4; i++) if (samePc(a[i], ca.seventh)) { const d = midi(b[i]) - midi(a[i]); if (d !== -1 && d !== -2) e.push({ code: 'seventh', voices: [i] }); }
  }
  for (let i = 0; i < 4; i++) {
    const d = midi(b[i]) - midi(a[i]), steps = (b[i].oct * 7 + b[i].step) - (a[i].oct * 7 + a[i].step);
    if (Math.abs(d) === 3 && Math.abs(steps) === 1) e.push({ code: 'aug2', voices: [i] });
  }
  return e;
}

/** Costo de un enlace: movimiento de las voces superiores, saltos grandes y el bajo (más libre). */
export function linkCost(a: FullPitch[], b: FullPitch[]): number {
  let c = 0;
  for (let i = 1; i < 4; i++) { const d = Math.abs(midi(b[i]) - midi(a[i])); c += d + (d > 5 ? 6 : 0) + (i === 3 && d > 4 ? 4 : 0); }
  return c + Math.abs(midi(b[0]) - midi(a[0])) * 0.3;
}

/**
 * Dispone una progresión sin errores, con poco movimiento. `pick(n)` elige entre las n mejores opciones (azar),
 * `want(i, v)` filtra disposiciones (p. ej., la soprano final en la tónica). Devuelve null si no hay solución.
 */
export function voiceProgression(cs: HChord[], pick: (n: number) => number, want: (i: number, v: FullPitch[]) => boolean = () => true): FullPitch[][] | null {
  const all = cs.map((c, i) => voicings(c).filter(v => want(i, v)));
  if (all.some(x => !x.length)) return null;
  const out: FullPitch[][] = [];
  let budget = 4000;
  const rec = (i: number): boolean => {
    if (i === cs.length) return true;
    if (--budget < 0) return false;
    let cands = all[i];
    if (i > 0) {
      const prev = out[i - 1];
      cands = cands.filter(v => !linkErrors(cs[i - 1], prev, cs[i], v).length).sort((x, y) => linkCost(prev, x) - linkCost(prev, y)).slice(0, 4);
    } else {
      cands = [...cands].sort((x, y) => first(x) - first(y)).slice(0, 12);
    }
    const order = cands.map((_, k) => k);
    // Primero una opción al azar entre las mejores, luego las demás en orden.
    if (order.length) { const k = pick(Math.min(order.length, i === 0 ? 12 : 2)); [order[0], order[k]] = [order[k], order[0]]; }
    for (const k of order) { out[i] = cands[k]; if (rec(i + 1)) return true; }
    return false;
  };
  return rec(0) ? out.slice(0, cs.length) : null;
}

/** Primer acorde: soprano en el centro de su registro y voces superiores juntas. */
const first = (v: FullPitch[]) => Math.abs(midi(v[3]) - 70) + (midi(v[3]) - midi(v[1])) / 3;

/** Nota del acorde con su función (fundamental, 3.ª, 5.ª, 7.ª), o null si no pertenece. */
export function chordMember(c: Pitch[], p: Pitch): number | null {
  const i = c.findIndex(n => samePc(n, p));
  return i < 0 ? null : i;
}
export const MEMBER_NAME = ['fundamental', '3.ª', '5.ª', '7.ª'];
export { chord, pc };
