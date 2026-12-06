// Teoría musical exacta: alturas (letra + alteración + octava), intervalos, escalas, acordes y tonalidades.
// Las octavas siguen el índice acústico científico (do central = C4 = Do4). Todo es enarmónicamente
// estricto: Do♯ y Re♭ suenan igual pero son notas distintas.

/** Altura: `step` 0–6 (C D E F G A B), `alt` −2…2 (♭♭ … ♯♯) y, si se conoce, `oct` (índice científico). */
export interface Pitch { step: number; alt: number; oct?: number }
export type FullPitch = Required<Pitch>;
export type NoteStyle = 'latin' | 'letter';

export const LETTERS = 'CDEFGAB';
export const LATIN = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'] as const;
const SEMI = [0, 2, 4, 5, 7, 9, 11];
const ACC_CODE: Record<number, string> = { [-2]: 'bb', [-1]: 'b', 0: '', 1: '#', 2: '##' };
const ACC_SIGN: Record<number, string> = { [-2]: '♭♭', [-1]: '♭', 0: '', 1: '♯', 2: '♯♯' };
export const ACC_WORD: Record<number, string> = { [-2]: 'doble bemol', [-1]: 'bemol', 0: 'natural', 1: 'sostenido', 2: 'doble sostenido' };

const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Código interno de una altura: «C#4», «Bb», «Ebb3». */
export function pcode(p: Pitch): string {
  return `${LETTERS[p.step]}${ACC_CODE[p.alt]}${p.oct ?? ''}`;
}
/** Lee un código interno («C#4», «Bb», «F##-1»). */
export function P(code: string): Pitch {
  const m = /^([A-G])(##|#|bb|b)?(-?\d+)?$/.exec(code);
  if (!m) throw new Error(`altura no válida: ${code}`);
  const alt = m[2] === '##' ? 2 : m[2] === '#' ? 1 : m[2] === 'bb' ? -2 : m[2] === 'b' ? -1 : 0;
  return m[3] === undefined ? { step: LETTERS.indexOf(m[1]), alt } : { step: LETTERS.indexOf(m[1]), alt, oct: Number(m[3]) };
}
export const FP = (code: string): FullPitch => { const p = P(code); if (p.oct === undefined) throw new Error(`falta la octava: ${code}`); return p as FullPitch; };

/** Nombre para mostrar: «Do♯4» o «C♯4». */
export function noteName(p: Pitch, style: NoteStyle, withOct = true): string {
  const base = style === 'latin' ? LATIN[p.step] : LETTERS[p.step];
  return `${base}${ACC_SIGN[p.alt]}${withOct && p.oct !== undefined ? p.oct : ''}`;
}
/** Nombre en los dos sistemas: «Do♯4 (C♯4)». */
export const bothNames = (p: Pitch, withOct = true) => `${noteName(p, 'latin', withOct)} (${noteName(p, 'letter', withOct)})`;

/**
 * Marca de nota en un texto: ⟪C#4⟫. La interfaz la muestra en el sistema que elige el alumno
 * (Do, Re, Mi… o C, D, E…) y el modo sin interfaz, en los dos.
 */
export const N = (p: Pitch | string): string => `⟪${typeof p === 'string' ? p : pcode(p)}⟫`;
const TOKEN = /⟪([A-G](?:##|#|bb|b)?(?:-?\d+)?)⟫/g;
export function localizeNotes(text: string, style: NoteStyle | 'both'): string {
  if (!text.includes('⟪')) return text;
  return text.replace(TOKEN, (_, c: string) => style === 'both' ? bothNames(P(c)) : noteName(P(c), style));
}

export const pc = (p: Pitch) => mod(SEMI[p.step] + p.alt, 12);
export const midi = (p: FullPitch) => 12 * (p.oct + 1) + SEMI[p.step] + p.alt;
/** Posición diatónica: 7 por octava (C4 = 28). */
export const dia = (p: FullPitch) => p.oct * 7 + p.step;
export const fromDia = (d: number, alt = 0): FullPitch => ({ step: mod(d, 7), alt, oct: Math.floor(d / 7) });
export const samePitch = (a: Pitch, b: Pitch) => a.step === b.step && a.alt === b.alt && (a.oct === undefined || b.oct === undefined || a.oct === b.oct);
export const freq = (p: FullPitch) => 440 * 2 ** ((midi(p) - 69) / 12);

// ── Intervalos ───────────────────────────────────────────────────────────────

/** Cualidad: dd (doble disminuido), d, m, M, J (justo), A, AA. */
export type Quality = 'dd' | 'd' | 'm' | 'M' | 'J' | 'A' | 'AA';
export interface Interval { num: number; q: Quality }
const PERFECT = (n: number) => [0, 3, 4].includes(mod(n - 1, 7));
const baseSemis = (n: number) => SEMI[mod(n - 1, 7)] + 12 * Math.floor((n - 1) / 7);
const Q_PERF: Record<number, Quality> = { [-2]: 'dd', [-1]: 'd', 0: 'J', 1: 'A', 2: 'AA' };
const Q_MAJ: Record<number, Quality> = { [-3]: 'dd', [-2]: 'd', [-1]: 'm', 0: 'M', 1: 'A', 2: 'AA' };

export function semitones(iv: Interval): number {
  const b = baseSemis(iv.num);
  if (PERFECT(iv.num)) return b + ({ dd: -2, d: -1, J: 0, A: 1, AA: 2 } as Record<string, number>)[iv.q];
  return b + ({ dd: -3, d: -2, m: -1, M: 0, A: 1, AA: 2 } as Record<string, number>)[iv.q];
}
export const isPerfectNum = PERFECT;
export const validInterval = (iv: Interval) => PERFECT(iv.num) ? ['dd', 'd', 'J', 'A', 'AA'].includes(iv.q) : ['dd', 'd', 'm', 'M', 'A', 'AA'].includes(iv.q);

/** Intervalo de `a` a `b` (b igual o más aguda). Sin octavas, se toma el simple ascendente. */
export function intervalBetween(a: Pitch, b: Pitch): Interval | null {
  let num: number, semis: number;
  if (a.oct !== undefined && b.oct !== undefined) {
    const A = a as FullPitch, B = b as FullPitch;
    num = dia(B) - dia(A) + 1; semis = midi(B) - midi(A);
    if (num < 1) return null;
  } else {
    num = mod(b.step - a.step, 7) + 1;
    semis = mod(pc(b) - pc(a), 12);
    if (semis > 9 && num <= 2) semis -= 12; // p. ej. Do–Do♭ (unísono disminuido)
  }
  const diff = semis - baseSemis(num);
  const q = PERFECT(num) ? Q_PERF[diff] : Q_MAJ[diff];
  return q ? { num, q } : null;
}

/** Transporta una altura por un intervalo, hacia arriba (o abajo con `down`). */
export function transpose(p: Pitch, iv: Interval, down = false): Pitch {
  const sgn = down ? -1 : 1;
  const steps = (iv.num - 1) * sgn;
  const s = semitones(iv) * sgn;
  if (p.oct !== undefined) {
    const d = dia(p as FullPitch) + steps;
    const r = fromDia(d);
    const target = midi(p as FullPitch) + s;
    return { ...r, alt: target - midi(r) };
  }
  const step = mod(p.step + steps, 7);
  let alt = mod(pc(p) + s - SEMI[step], 12);
  if (alt > 6) alt -= 12;
  return { step, alt };
}
/** ¿Todas las alteraciones entre ♭♭ y ♯♯? */
export const spellable = (ps: Pitch[]) => ps.every(p => p.alt >= -2 && p.alt <= 2);

const ORD = ['', 'unísono', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'séptima', 'octava', 'novena', 'décima', 'undécima', 'duodécima', 'decimotercera', 'decimocuarta', 'decimoquinta'];
const Q_FEM: Record<Quality, string> = { dd: 'doble disminuida', d: 'disminuida', m: 'menor', M: 'mayor', J: 'justa', A: 'aumentada', AA: 'doble aumentada' };
const Q_MASC: Record<Quality, string> = { dd: 'doble disminuido', d: 'disminuido', m: 'menor', M: 'mayor', J: 'justo', A: 'aumentado', AA: 'doble aumentado' };
/** «tercera mayor», «unísono justo». */
export function intervalName(iv: Interval): string {
  return `${ORD[iv.num] ?? `${iv.num}.ª`} ${iv.num === 1 ? Q_MASC[iv.q] : Q_FEM[iv.q]}`;
}
/** Abreviatura: «3M», «5J», «4A», «10m». */
export const intervalAbbr = (iv: Interval) => `${iv.num}${iv.q}`;
export const intervalLabel = (iv: Interval) => `${intervalName(iv)} (${intervalAbbr(iv)})`;
/** Inversión de un intervalo simple: la suma da 9 y la cualidad se invierte. */
export function invert(iv: Interval): Interval {
  const q: Record<Quality, Quality> = { dd: 'AA', d: 'A', m: 'M', M: 'm', J: 'J', A: 'd', AA: 'dd' };
  const n = mod(iv.num - 1, 7) + 1;
  return { num: n === 1 ? 8 : 9 - n, q: q[iv.q] };
}
/** Intervalo simple equivalente (de una 10.ª, la 3.ª). La octava se queda como octava. */
export const simple = (iv: Interval): Interval => ({ num: iv.num > 8 ? mod(iv.num - 1, 7) + 1 : iv.num, q: iv.q });
/** Consonancias: perfectas (1J, 5J, 8J), imperfectas (3 y 6 mayores y menores); la 4.ª justa, según el contexto. */
export function consonance(iv: Interval): 'perfecta' | 'imperfecta' | 'disonante' | 'cuarta' {
  const s = simple(iv);
  if (s.q === 'J' && [1, 5, 8].includes(s.num)) return 'perfecta';
  if (s.q === 'J' && s.num === 4) return 'cuarta';
  if ((s.q === 'M' || s.q === 'm') && [3, 6].includes(s.num)) return 'imperfecta';
  return 'disonante';
}

// ── Escalas ──────────────────────────────────────────────────────────────────

export type ScaleKind = 'major' | 'natural' | 'harmonic' | 'melodic' | 'dorian' | 'phrygian' | 'lydian' | 'mixolydian' | 'locrian' | 'wholetone' | 'chromatic';
const I = (a: string): Interval => ({ num: Number(a.slice(0, -1)), q: a.slice(-1) as Quality });
const SCALE_IV: Record<Exclude<ScaleKind, 'chromatic'>, string[]> = {
  major: ['1J', '2M', '3M', '4J', '5J', '6M', '7M'],
  natural: ['1J', '2M', '3m', '4J', '5J', '6m', '7m'],
  harmonic: ['1J', '2M', '3m', '4J', '5J', '6m', '7M'],
  melodic: ['1J', '2M', '3m', '4J', '5J', '6M', '7M'],
  dorian: ['1J', '2M', '3m', '4J', '5J', '6M', '7m'],
  phrygian: ['1J', '2m', '3m', '4J', '5J', '6m', '7m'],
  lydian: ['1J', '2M', '3M', '4A', '5J', '6M', '7M'],
  mixolydian: ['1J', '2M', '3M', '4J', '5J', '6M', '7m'],
  locrian: ['1J', '2m', '3m', '4J', '5d', '6m', '7m'],
  wholetone: ['1J', '2M', '3M', '4A', '5A', '6A'],
};
export const SCALE_NAME: Record<ScaleKind, string> = {
  major: 'mayor', natural: 'menor natural', harmonic: 'menor armónica', melodic: 'menor melódica',
  dorian: 'dórica', phrygian: 'frigia', lydian: 'lidia', mixolydian: 'mixolidia', locrian: 'locria', wholetone: 'por tonos', chromatic: 'cromática',
};
/** Notas de la escala ascendente, de la tónica a la séptima (sin repetir la tónica). */
export function scale(tonic: Pitch, kind: Exclude<ScaleKind, 'chromatic'>): Pitch[] {
  return SCALE_IV[kind].map(a => transpose(tonic, I(a)));
}
/** Menor melódica descendente: igual que la natural (de la octava a la tónica). */
export const melodicDown = (tonic: Pitch) => [transpose(tonic, I('8J')), ...scale(tonic, 'natural').slice(1).reverse(), tonic].map(p => p.oct === undefined ? { step: p.step, alt: p.alt } : p);

/** Nombre funcional de cada grado (en modo menor, el VII es «sensible» si está a medio tono de la tónica). */
export function degreeName(deg: number, leading: boolean): string {
  return ['tónica', 'supertónica', 'mediante', 'subdominante', 'dominante', 'superdominante', leading ? 'sensible' : 'subtónica'][deg];
}

// ── Tonalidades y armaduras ─────────────────────────────────────────────────

const MAJOR_TONIC = ['Cb', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#'];
const MINOR_TONIC = ['Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'G#', 'D#', 'A#'];
/** Tonalidad: tónica y modo. `fifths`: alteraciones de la armadura (+ sostenidos, − bemoles). */
export interface Key { tonic: Pitch; minor: boolean }
export const keyOfFifths = (k: number, minor = false): Key => ({ tonic: P((minor ? MINOR_TONIC : MAJOR_TONIC)[k + 7]), minor });
export function fifthsOf(key: Key): number | null {
  const i = (key.minor ? MINOR_TONIC : MAJOR_TONIC).indexOf(pcode({ step: key.tonic.step, alt: key.tonic.alt }));
  return i < 0 ? null : i - 7;
}
export const SHARP_ORDER = [3, 0, 4, 1, 5, 2, 6]; // F C G D A E B
export const FLAT_ORDER = [6, 2, 5, 1, 4, 0, 3];  // B E A D G C F
/** Alteraciones de la armadura, en orden. */
export function signature(k: number): Pitch[] {
  return k >= 0 ? SHARP_ORDER.slice(0, k).map(step => ({ step, alt: 1 })) : FLAT_ORDER.slice(0, -k).map(step => ({ step, alt: -1 }));
}
/** Alteración de la armadura para un grado de la escala de Do (0 = C). */
export const keyAlt = (k: number, step: number) => k > 0 && SHARP_ORDER.slice(0, k).includes(step) ? 1 : k < 0 && FLAT_ORDER.slice(0, -k).includes(step) ? -1 : 0;
export const keyName = (key: Key) => `${N(key.tonic)} ${key.minor ? 'menor' : 'mayor'}`;
/** Relativa: misma armadura, otro modo. Homónima: misma tónica, otro modo. */
export const relative = (key: Key): Key => ({ tonic: transpose(key.tonic, I('3m'), !key.minor), minor: !key.minor });
export const parallel = (key: Key): Key => ({ tonic: key.tonic, minor: !key.minor });

// ── Acordes ─────────────────────────────────────────────────────────────────

export type ChordKind = 'M' | 'm' | 'aug' | 'dim' | 'V7' | 'M7' | 'm7' | 'hdim7' | 'dim7' | 'mM7' | 'augM7';
export const CHORD_IV: Record<ChordKind, string[]> = {
  M: ['1J', '3M', '5J'], m: ['1J', '3m', '5J'], aug: ['1J', '3M', '5A'], dim: ['1J', '3m', '5d'],
  V7: ['1J', '3M', '5J', '7m'], M7: ['1J', '3M', '5J', '7M'], m7: ['1J', '3m', '5J', '7m'],
  hdim7: ['1J', '3m', '5d', '7m'], dim7: ['1J', '3m', '5d', '7d'], mM7: ['1J', '3m', '5J', '7M'], augM7: ['1J', '3M', '5A', '7M'],
};
export const CHORD_NAME: Record<ChordKind, string> = {
  M: 'mayor', m: 'menor', aug: 'aumentado', dim: 'disminuido',
  V7: 'de séptima de dominante (mayor con séptima menor)', M7: 'de séptima mayor (mayor con séptima mayor)', m7: 'menor con séptima menor',
  hdim7: 'semidisminuido (disminuido con séptima menor)', dim7: 'de séptima disminuida (disminuido con séptima disminuida)', mM7: 'menor con séptima mayor', augM7: 'aumentado con séptima mayor',
};
export const CHORD_SHORT: Record<ChordKind, string> = {
  M: 'mayor', m: 'menor', aug: 'aumentado', dim: 'disminuido', V7: 'séptima de dominante', M7: 'séptima mayor', m7: 'menor séptima',
  hdim7: 'semidisminuido', dim7: 'séptima disminuida', mM7: 'menor con séptima mayor', augM7: 'aumentado con séptima mayor',
};
export const TRIADS: ChordKind[] = ['M', 'm', 'aug', 'dim'];
export const SEVENTHS: ChordKind[] = ['V7', 'M7', 'm7', 'hdim7', 'dim7'];
/** Notas del acorde en estado fundamental (fundamental, 3.ª, 5.ª[, 7.ª]). */
export const chord = (root: Pitch, kind: ChordKind): Pitch[] => CHORD_IV[kind].map(a => transpose(root, I(a)));
/** Tipo de un acorde por sus notas en estado fundamental, si es uno conocido. */
export function chordKind(notes: Pitch[]): ChordKind | null {
  const ivs = notes.map(n => intervalBetween(notes[0], n));
  if (ivs.some(x => !x)) return null;
  const sig = ivs.map(x => intervalAbbr(x!)).join(',');
  return (Object.keys(CHORD_IV) as ChordKind[]).find(k => CHORD_IV[k].join(',') === sig) ?? null;
}
/** Cifrado del bajo cifrado según la inversión (0 = estado fundamental). */
export function figures(inv: number, seventh: boolean): string {
  return seventh ? ['7', '6/5', '4/3', '4/2'][inv] : ['5/3', '6', '6/4'][inv];
}
export const INVERSION_NAME = ['estado fundamental', 'primera inversión', 'segunda inversión', 'tercera inversión'];
/** Grado romano con su cualidad: I, ii, iii°, III+, V7, viiø7, vii°7. */
export function roman(deg: number, kind: ChordKind): string {
  const r = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][deg];
  const low = ['m', 'dim', 'm7', 'hdim7', 'dim7', 'mM7'].includes(kind);
  const base = low ? r.toLowerCase() : r;
  return base + ({ M: '', m: '', aug: '+', dim: '°', V7: '7', M7: 'M7', m7: '7', hdim7: 'ø7', dim7: '°7', mM7: 'M7', augM7: '+M7' } as Record<ChordKind, string>)[kind];
}
/** Tríada o cuatríada sobre el grado `deg` de una escala (por terceras dentro de la escala). */
export function diatonicChord(sc: Pitch[], deg: number, seventh: boolean): Pitch[] {
  return (seventh ? [0, 2, 4, 6] : [0, 2, 4]).map(i => sc[(deg + i) % 7]);
}

// ── Lectura de notas escritas por el alumno ──────────────────────────────────

/**
 * Lee una lista de notas en cualquiera de los dos sistemas: «Do# Mi Sol», «C# E G», «re bemol 4»,
 * «Sib3, Mib4», «F♯5». Las separan espacios, comas o guiones. Lanza un Error con un mensaje en español.
 */
export function parseNotes(text: string): Pitch[] {
  const t = text.normalize('NFC')
    .replace(/[\u266f]/g, '#').replace(/[\u266d]/g, 'b').replace(/\u{1D12A}/gu, '##').replace(/\u{1D12B}/gu, 'bb').replace(/\u266e/g, '')
    .replace(/[,;–—]/g, ' ').trim();
  if (!t) return [];
  if (/^(ninguna|ninguno|nada|-|∅)$/i.test(t)) return [];
  const words = t.split(/\s+/);
  const out: Pitch[] = [];
  const SYL: [RegExp, number][] = [[/^do/i, 0], [/^ut/i, 0], [/^re/i, 1], [/^mi/i, 2], [/^fa/i, 3], [/^sol/i, 4], [/^la/i, 5], [/^si/i, 6]];
  for (let i = 0; i < words.length; i++) {
    let w = words[i];
    const low = w.toLowerCase();
    // Palabras de alteración y octava sueltas: modifican la nota anterior.
    if (out.length && /^(doble|sostenido|bemol|becuadro|natural|\d+|-\d+)$/.test(low)) {
      const prev = out[out.length - 1];
      if (low === 'doble') {
        const nx = words[i + 1]?.toLowerCase();
        if (nx === 'sostenido') { prev.alt = 2; i++; continue; }
        if (nx === 'bemol') { prev.alt = -2; i++; continue; }
        throw new Error('Después de «doble» debe ir «sostenido» o «bemol».');
      }
      if (low === 'sostenido') { prev.alt = 1; continue; }
      if (low === 'bemol') { prev.alt = -1; continue; }
      if (low === 'becuadro' || low === 'natural') { prev.alt = 0; continue; }
      prev.oct = Number(low); continue;
    }
    let step = -1;
    // Sílabas primero (sol antes que «so»; «la» y «si» no son letras), luego letras.
    for (const [re, s] of SYL) { const m = re.exec(w); if (m) { step = s; w = w.slice(m[0].length); break; } }
    if (step < 0) {
      if (/^[a-gA-G]/.test(w)) { step = LETTERS.indexOf(w[0].toUpperCase()); w = w.slice(1); }
      else throw new Error(`No reconozco la nota «${words[i]}». Escribe Do, Re, Mi, Fa, Sol, La, Si o C, D, E, F, G, A, B.`);
    }
    let alt = 0;
    const am = /^(##|#|x|bb|b)?/i.exec(w)!;
    if (am[1]) {
      const a = am[1].toLowerCase();
      alt = a === '##' || a === 'x' ? 2 : a === '#' ? 1 : a === 'bb' ? -2 : -1;
      w = w.slice(am[1].length);
    }
    let oct: number | undefined;
    if (w) {
      if (/^-?\d+$/.test(w)) oct = Number(w);
      else throw new Error(`No entiendo «${words[i]}»: después del nombre de la nota solo van la alteración (# o b) y la octava (un número).`);
    }
    out.push(oct === undefined ? { step, alt } : { step, alt, oct });
  }
  if (out.some(p => p.oct !== undefined && (p.oct < -1 || p.oct > 9))) throw new Error('La octava va de 0 a 8 (do central = 4).');
  return out;
}

/** Marcas de nota dentro de una fórmula: «⟪F#4⟫» → «\text{Fa}\sharp 4» (o «\text{F}\sharp 4»; con `both`, los dos). */
/** Texto con fórmulas $…$: dentro de ellas, notas en LaTeX; fuera, en texto. */
export function localizeRich(text: string, style: NoteStyle | 'both'): string {
  if (!text.includes('⟪')) return text;
  return text.split('$').map((p, i) => (i % 2 ? notesToTex(p, style) : localizeNotes(p, style))).join('$');
}

export function notesToTex(tex: string, style: NoteStyle | 'both'): string {
  if (!tex.includes('⟪')) return tex;
  const one = (p: Pitch, st: NoteStyle) => {
    const acc = p.alt > 0 ? '\\sharp'.repeat(p.alt) : '\\flat'.repeat(-p.alt);
    return `\\text{${st === 'latin' ? LATIN[p.step] : LETTERS[p.step]}}${acc}${p.oct ?? ''}`;
  };
  return tex.replace(TOKEN, (_, c: string) => { const p = P(c); return style === 'both' ? `${one(p, 'latin')}\\ (${one(p, 'letter')})` : one(p, style); });
}
