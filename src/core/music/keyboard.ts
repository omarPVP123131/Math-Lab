// Teclado de piano y metrónomo (0.50.0): lo que no depende del navegador. Cómo se escribe una tecla (el piano
// solo da el sonido: Do♯ y Re♭ son la misma tecla), los nombres de los tempos y el teclado de la computadora
// como piano.
import { midi, type FullPitch } from './theory';

const SEMI = [0, 2, 4, 5, 7, 9, 11];
const mod = (a: number, n: number) => ((a % n) + n) % n;

/** ¿Es negra la tecla de este número MIDI? */
export const isBlack = (m: number) => [1, 3, 6, 8, 10].includes(mod(m, 12));

/** Altura escrita con esta letra (0–6) y esta alteración que suena como la tecla `m`; null si no cabe en ±2. */
function spellWith(m: number, step: number, alt: number): FullPitch | null {
  if (mod(SEMI[step] + alt, 12) !== mod(m, 12) || alt < -2 || alt > 2) return null;
  const oct = Math.round((m - SEMI[step] - alt) / 12) - 1;
  return { step, alt, oct };
}

/**
 * Cómo se escribe la tecla `m` (MIDI; 60 = Do4):
 * - con una alteración elegida (`alt`), la letra que con esa alteración da la tecla (Fa con ♯ elegido es Mi♯;
 *   Si con ♭ es Do♭ de la octava de arriba); si ninguna letra la da, la escritura normal;
 * - sin alteración, las blancas son naturales y las negras van con ♯ o con ♭ según `prefer`.
 */
export function spellKey(m: number, alt: number | null, prefer: 1 | -1 = 1): FullPitch {
  if (alt !== null) {
    for (let step = 0; step < 7; step++) { const p = spellWith(m, step, alt); if (p) return p; }
  }
  const k = mod(m, 12);
  if (!isBlack(m)) return spellWith(m, SEMI.indexOf(k), 0)!;
  // Negra: Do♯/Re♭, Re♯/Mi♭, Fa♯/Sol♭, Sol♯/La♭, La♯/Si♭.
  const step = prefer === 1 ? SEMI.indexOf(k - 1) : SEMI.indexOf(k + 1);
  return spellWith(m, step, prefer)!;
}

/** La otra forma común de escribir una negra (Do♯ ↔ Re♭); null en las blancas. */
export function enharmonic(p: FullPitch): FullPitch | null {
  const m = midi(p);
  if (!isBlack(m) || Math.abs(p.alt) !== 1) return null;
  return spellKey(m, null, p.alt === 1 ? -1 : 1);
}

/** Términos de tempo con sus rangos de pulsos por minuto (los límites son convencionales). */
export const TEMPO_TERMS: { name: string; from: number; meaning: string }[] = [
  { name: 'Grave', from: 0, meaning: 'muy lento y solemne' },
  { name: 'Largo', from: 40, meaning: 'muy lento, amplio' },
  { name: 'Larghetto', from: 60, meaning: 'un poco menos lento que largo' },
  { name: 'Adagio', from: 66, meaning: 'lento, con calma' },
  { name: 'Andante', from: 76, meaning: 'al paso, tranquilo' },
  { name: 'Moderato', from: 108, meaning: 'moderado' },
  { name: 'Allegro', from: 120, meaning: 'rápido, alegre' },
  { name: 'Vivace', from: 156, meaning: 'vivo, animado' },
  { name: 'Presto', from: 176, meaning: 'muy rápido' },
  { name: 'Prestissimo', from: 200, meaning: 'lo más rápido posible' },
];
export function tempoTerm(bpm: number) {
  let t = TEMPO_TERMS[0];
  for (const x of TEMPO_TERMS) if (bpm >= x.from) t = x;
  return t;
}

/** Compases del metrónomo: pulsos por compás, y en cuáles cae un acento (el 0 es el fuerte). */
export interface Meter { id: string; label: string; beats: number; accents: number[]; unit: string }
export const METERS: Meter[] = [
  { id: '2/4', label: '2/4', beats: 2, accents: [0], unit: 'negra' },
  { id: '3/4', label: '3/4', beats: 3, accents: [0], unit: 'negra' },
  { id: '4/4', label: '4/4', beats: 4, accents: [0, 2], unit: 'negra' },
  { id: '5/4', label: '5/4', beats: 5, accents: [0, 3], unit: 'negra' },
  { id: '6/8', label: '6/8', beats: 6, accents: [0, 3], unit: 'corchea' },
  { id: '9/8', label: '9/8', beats: 9, accents: [0, 3, 6], unit: 'corchea' },
  { id: '12/8', label: '12/8', beats: 12, accents: [0, 3, 6, 9], unit: 'corchea' },
];
/** Intensidad de cada pulso: 2 el primero del compás, 1 los acentos secundarios, 0 los demás. */
export const beatLevel = (m: Meter, i: number) => (i === 0 ? 2 : m.accents.includes(i) ? 1 : 0);

/** Tempo a partir de golpes (milisegundos): promedio de los últimos intervalos; null con menos de dos golpes. */
export function tapTempo(times: number[]): number | null {
  const ts = times.slice(-6);
  if (ts.length < 2) return null;
  const gaps = ts.slice(1).map((t, i) => t - ts[i]).filter(g => g > 150 && g < 2500);
  if (!gaps.length) return null;
  const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  return Math.max(30, Math.min(240, Math.round(60000 / avg)));
}

/**
 * Teclado de la computadora como piano (como en los programas de música): la fila A S D F G H J K L Ñ son las
 * blancas desde Do y W E T Y U O P las negras. Devuelve los semitonos sobre el Do más grave; undefined si la
 * tecla no es del piano.
 */
const KEYMAP: Record<string, number> = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14, p: 15, ñ: 16, ';': 16 };
export const keyOffset = (key: string): number | undefined => KEYMAP[key.toLowerCase()];
