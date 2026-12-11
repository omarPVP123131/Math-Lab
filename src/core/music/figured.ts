// Bajo cifrado: del acorde a su cifrado (números sobre el bajo, con las alteraciones respecto de la armadura) y
// del cifrado al acorde; papel de cada acorde en el enlace (sensible, séptima, resolución) deducido del cifrado y
// de la tonalidad, y revisión de una realización a cuatro voces con mensajes por acorde.
//
// Convenciones del cifrado (las de la escuela):
//  · Sin cifra: acorde perfecto (5/3). 6 = 6/3; 6/4; 7 = 7/5/3; 6/5 = 6/5/3; 4/3 = 6/4/3; 4/2 (o 2) = 6/4/2.
//  · Cada número es un intervalo diatónico sobre el bajo, con las notas de la armadura. Una alteración junto a un
//    número altera esa nota (♯6, ♮7); una alteración sola se refiere a la 3.ª.
//  · Las líneas se escriben de arriba abajo, del número mayor al menor.
import { chordKind, keyAlt, keyOfFifths, midi, pc, type ChordKind, type FullPitch, type Key, type Pitch } from './theory';
import { chordErrors, leadingTone, linkErrors, samePc, VL_NAME, VOICE_NAME, type HChord, type VLCode } from './harmony';

const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Cifrado: líneas de arriba abajo («6», «♯6», «4», «♯»…). Vacío = acorde perfecto. */
export type Figure = string[];
export const ACC_SIGN: Record<number, string> = { [-2]: '𝄫', [-1]: '♭', 0: '♮', 1: '♯', 2: '𝄪' };
const SIGN_ALT: Record<string, number> = { '𝄫': -2, '♭': -1, '♮': 0, '♯': 1, '𝄪': 2 };

/** Número del intervalo diatónico de `p` sobre el bajo, reducido a la octava (2–8; 8 = la misma nota). */
const numAbove = (bass: Pitch, p: Pitch) => mod(p.step - bass.step, 7) + 1;

/** Cifrado de un acorde (notas desde la fundamental) cuyo bajo es `notes[inv]`, en la armadura `k`. */
export function figuresOf(k: number, notes: Pitch[], inv: number): Figure {
  const bass = notes[inv];
  const sev = notes.length === 4;
  const shown: number[] = sev ? [[7], [6, 5], [4, 3], [4, 2]][inv] : [[], [6], [6, 4]][inv];
  const lines = shown.map(n => ({ n, acc: '', alone: false }));
  for (const p of notes) {
    if (p === bass) continue;
    const n = numAbove(bass, p);
    const sig = keyAlt(k, p.step);
    if (p.alt === sig) continue;
    const sign = ACC_SIGN[p.alt];
    const line = lines.find(l => l.n === n);
    if (line) line.acc = sign;
    else lines.push({ n, acc: sign, alone: n === 3 });
  }
  return lines.sort((a, b) => b.n - a.n).map(l => l.alone ? l.acc : `${l.acc}${l.n}`);
}

/** Lee una línea de cifrado: alteración (opcional) y número (si falta, es la 3.ª). */
function parseLine(s: string): { n: number; alt?: number } {
  const m = /^([𝄫♭♮♯𝄪]?)(\d*)([𝄫♭♮♯𝄪]?)$/u.exec(s.trim());
  if (!m) throw new Error(`cifra ilegible: «${s}»`);
  const sign = m[1] || m[3];
  return { n: m[2] ? Number(m[2]) : 3, ...(sign ? { alt: SIGN_ALT[sign] } : {}) };
}

/** Intervalos completos que indica un cifrado (sin las alteraciones). */
export function impliedNumbers(fig: Figure): number[] {
  const shown = fig.filter(s => /\d/.test(s)).map(s => parseLine(s).n).sort((a, b) => b - a).join('');
  const FULL: Record<string, number[]> = {
    '': [5, 3], '5': [5, 3], '53': [5, 3], '3': [5, 3], '6': [6, 3], '63': [6, 3], '64': [6, 4],
    '7': [7, 5, 3], '75': [7, 5, 3], '73': [7, 5, 3], '753': [7, 5, 3], '65': [6, 5, 3], '653': [6, 5, 3],
    '43': [6, 4, 3], '643': [6, 4, 3], '42': [6, 4, 2], '2': [6, 4, 2], '642': [6, 4, 2],
  };
  const full = FULL[shown];
  if (!full) throw new Error(`cifrado no reconocido: ${fig.join('/')}`);
  return full;
}

/** Notas que indica el cifrado sobre el bajo (el bajo primero, luego de abajo arriba), en la armadura `k`. */
export function realizeFigures(k: number, bass: Pitch, fig: Figure): Pitch[] {
  const accs = new Map<number, number>();
  for (const s of fig) { const l = parseLine(s); if (l.alt !== undefined) accs.set(l.n, l.alt); }
  const nums = impliedNumbers(fig).slice().sort((a, b) => a - b);
  return [{ step: bass.step, alt: bass.alt }, ...nums.map(n => {
    const step = mod(bass.step + n - 1, 7);
    return { step, alt: accs.get(n) ?? keyAlt(k, step) };
  })];
}

/** «6/4/3»; sin cifras: «5/3». */
export const figText = (fig: Figure) => fig.length ? fig.join('/') : '5/3';

/** Fundamental y especie de un conjunto de notas (en cualquier orden), o null si no forman un acorde por terceras. */
export function rootPosition(ps: Pitch[]): { notes: Pitch[]; kind: ChordKind } | null {
  for (let i = 0; i < ps.length; i++) {
    const root = ps[i];
    const sorted = [...ps].sort((a, b) => mod(a.step - root.step, 7) - mod(b.step - root.step, 7));
    const kind = chordKind(sorted);
    if (kind) return { notes: sorted, kind };
  }
  return null;
}

/** Grado (0–6) de una nota en la tonalidad, por su nombre (sin mirar la alteración). */
const degreeIn = (key: Key, p: Pitch) => mod(p.step - key.tonic.step, 7);
/** ¿Es una nota de la tonalidad (mayor, o menor natural con el 6.º y 7.º elevados)? */
function diatonic(key: Key, p: Pitch): boolean {
  const k = fifthsOfKey(key);
  if (p.alt === keyAlt(k, p.step)) return true;
  if (!key.minor) return false;
  const d = degreeIn(key, p);
  return (d === 5 || d === 6) && p.alt === keyAlt(k, p.step) + 1;
}
function fifthsOfKey(key: Key): number {
  for (let k = -7; k <= 7; k++) { const t = keyOfFifths(k, key.minor).tonic; if (samePc(t, key.tonic)) return k; }
  throw new Error('tonalidad sin armadura');
}

export interface FbChord extends HChord {
  /** grado de la fundamental en la tonalidad (0 = I) */
  deg: number;
  /** dominante secundaria (o séptima disminuida secundaria) que resuelve en el acorde siguiente */
  secondary?: boolean;
}

/**
 * Acordes de un bajo cifrado con su papel en el enlace, deducidos solo del cifrado y la tonalidad:
 *  · sensible: la de la tonalidad en V y vii; en una dominante secundaria (acorde mayor o de 7.ª de dominante, o
 *    disminuido, con notas ajenas a la tonalidad, que resuelve una 5.ª abajo o medio tono arriba), su propia sensible;
 *  · tónica (a la que deben resolver sensible y séptima): I y vi, y el acorde al que resuelve una secundaria;
 *  · se permite duplicar la 3.ª del VI (o vi) que sigue al V (cadencia rota).
 */
export function fbChords(k: number, minor: boolean, bass: Pitch[], figs: Figure[]): FbChord[] | null {
  const key = keyOfFifths(k, minor);
  const lt = leadingTone(key);
  const raw = bass.map((b, i) => {
    const ps = realizeFigures(k, b, figs[i]);
    const rp = rootPosition(ps);
    if (!rp) return null;
    const inv = rp.notes.findIndex(p => samePc(p, b));
    return { ...rp, inv };
  });
  if (raw.some(x => !x)) return null;
  const rs = raw as { notes: Pitch[]; kind: ChordKind; inv: number }[];
  const out: FbChord[] = rs.map(c => ({ notes: c.notes, inv: c.inv, kind: c.kind, deg: degreeIn(key, c.notes[0]), ...(c.notes.length === 4 ? { seventh: c.notes[3] } : {}) }));
  for (let i = 0; i < out.length; i++) {
    const c = out[i], nx = out[i + 1];
    const domType = c.kind === 'M' || c.kind === 'V7', dimType = c.kind === 'dim' || c.kind === 'dim7' || c.kind === 'hdim7';
    const foreign = c.notes.some(p => !diatonic(key, p));
    const resolves = nx && (domType ? mod(pc(c.notes[0]) - pc(nx.notes[0]), 12) === 7 : dimType ? mod(pc(nx.notes[0]) - pc(c.notes[0]), 12) === 1 : false);
    if (foreign && resolves && (domType || dimType) && !(domType && c.deg === 4) && !(dimType && c.deg === 6)) {
      c.secondary = true;
      c.lt = domType ? c.notes[1] : c.notes[0];
      nx.tonic = true;
      continue;
    }
    if ((c.deg === 4 || c.deg === 6) && c.notes.some(p => samePc(p, lt))) c.lt = lt;
    if (c.deg === 0 || c.deg === 5) c.tonic = true;
  }
  for (let i = 1; i < out.length; i++) if (out[i].deg === 5 && out[i].kind === 'M' && out[i - 1].deg === 4) out[i].dbl3 = true;
  return out;
}

// ── Revisión de una realización a cuatro voces ───────────────────────────────

/** Registros que se aceptan en la respuesta del alumno (los de las voces reales). */
export const FB_RANGE: Record<1 | 2 | 3, [number, number]> = { 1: [48, 67], 2: [55, 74], 3: [60, 81] };
export const FB_RANGE_TXT: Record<1 | 2 | 3, string> = { 1: '⟪C3⟫–⟪G4⟫', 2: '⟪G3⟫–⟪D5⟫', 3: '⟪C4⟫–⟪A5⟫' };

export type FbCode = 'count' | 'order' | 'range' | 'foreign' | 'spelling' | 'missing' | 'dbl7' | 'dbl3' | 'dbl64' | 'leap' | VLCode;
export interface FbIssue { code: FbCode; chord: number; text: string; voices?: number[] }
export const FB_NAME: Record<FbCode, string> = {
  ...VL_NAME,
  count: 'número de notas', order: 'voz debajo del bajo', range: 'voz fuera de registro', foreign: 'nota que no indica el cifrado',
  spelling: 'nota mal escrita (enarmonía)', missing: 'falta una nota del acorde', dbl7: 'séptima duplicada', dbl3: '3.ª duplicada en un acorde mayor',
  dbl64: 'en el 6/4 no se duplica el bajo', leap: 'salto de más de una octava',
};
const MEMBER = ['la fundamental', 'la 3.ª', 'la 5.ª', 'la 7.ª'];
const voiceArt = (i: number) => ['el bajo', 'el tenor', 'la contralto', 'la soprano'][i];
const nameOf = (p: Pitch) => `⟪${'CDEFGAB'[p.step]}${p.alt > 0 ? '#'.repeat(p.alt) : 'b'.repeat(-p.alt)}${p.oct ?? ''}⟫`;

/**
 * Faltas de una realización: `voices[i]` = [bajo, tenor, contralto, soprano] del acorde i. Revisa el registro,
 * que las notas sean las del cifrado (con su ortografía), que estén todas (la 5.ª puede faltar en el acorde
 * perfecto en estado fundamental si se triplica la fundamental, y en el de 7.ª si se duplica la fundamental), las
 * duplicaciones (ni la sensible ni la 7.ª; en el 6/4, el bajo; la 3.ª de un acorde mayor solo en inversión o en
 * la cadencia rota), la separación, y los enlaces (paralelas, directas, sensible y séptima, 2.ª aumentada y saltos).
 */
export function checkFb(cs: FbChord[], figs: Figure[], voices: FullPitch[][]): FbIssue[] {
  const out: FbIssue[] = [];
  const at = (i: number) => `Acorde ${i + 1} (${figText(figs[i])})`;
  const bad = new Set<number>();
  voices.forEach((v, i) => {
    const c = cs[i];
    for (let j = 1; j < 4; j++) {
      const [lo, hi] = FB_RANGE[j as 1 | 2 | 3];
      if (midi(v[j]) < lo || midi(v[j]) > hi) out.push({ code: 'range', chord: i, voices: [j], text: `${at(i)}: ${voiceArt(j)} (${nameOf(v[j])}) queda fuera de su registro (${FB_RANGE_TXT[j as 1 | 2 | 3]}).` });
    }
    if (midi(v[1]) <= midi(v[0])) out.push({ code: 'order', chord: i, voices: [0, 1], text: `${at(i)}: las tres voces deben quedar arriba del bajo (${nameOf(v[0])}).` });
    let notesOk = true;
    for (let j = 1; j < 4; j++) {
      const p = v[j];
      if (c.notes.some(q => samePc(q, p))) continue;
      notesOk = false;
      const enh = c.notes.find(q => pc(q) === pc(p));
      out.push(enh
        ? { code: 'spelling', chord: i, voices: [j], text: `${at(i)}: ${nameOf({ step: p.step, alt: p.alt })} suena bien, pero el cifrado pide ${nameOf(enh)}.` }
        : { code: 'foreign', chord: i, voices: [j], text: `${at(i)}: ${nameOf({ step: p.step, alt: p.alt })} no es del acorde (${c.notes.map(q => nameOf(q)).join(', ')}).` });
    }
    if (!notesOk) { bad.add(i); return; }
    const count = c.notes.map(n => v.filter(p => samePc(p, n)).length);
    const sev = c.notes.length === 4;
    const missing = c.notes.map((n, m) => ({ n, m })).filter(({ m }) => count[m] === 0);
    const fifthOk = (m: number) => m === 2 && (sev ? count[0] === 2 && ['V7', 'M7', 'm7', 'mM7'].includes(c.kind) : c.inv === 0 && count[0] === 3 && (c.kind === 'M' || c.kind === 'm'));
    for (const { n, m } of missing) if (!fifthOk(m)) out.push({ code: 'missing', chord: i, text: `${at(i)}: falta ${MEMBER[m]} del acorde (${nameOf(n)}).` });
    if (c.lt) { const idx = v.map((p, j) => samePc(p, c.lt!) ? j : -1).filter(j => j >= 0); if (idx.length > 1) out.push({ code: 'dblLT', chord: i, voices: idx, text: `${at(i)}: la sensible (${nameOf(c.lt)}) está duplicada; al resolver daría octavas paralelas.` }); }
    if (sev && count[3] > 1) out.push({ code: 'dbl7', chord: i, text: `${at(i)}: la 7.ª (${nameOf(c.notes[3])}) no se duplica: tiene que resolver bajando.` });
    if (!sev && c.inv === 2 && count[2] < 2) out.push({ code: 'dbl64', chord: i, text: `${at(i)}: en el acorde de 6/4 se duplica el bajo (${nameOf(c.notes[2])}).` });
    if (!sev && c.inv === 0 && c.kind === 'M' && count[1] > 1 && !c.dbl3 && !(c.lt && samePc(c.notes[1], c.lt))) out.push({ code: 'dbl3', chord: i, text: `${at(i)}: en un acorde mayor en estado fundamental no se duplica la 3.ª (${nameOf(c.notes[1])}); duplica la fundamental.` });
    for (const e of chordErrors(c, v)) if (e.code === 'spacing') out.push({ code: 'spacing', chord: i, voices: e.voices, text: `${at(i)}: ${voiceArt(e.voices[0])} y ${voiceArt(e.voices[1])} están a más de una octava.` });
  });
  for (let i = 0; i + 1 < voices.length; i++) {
    if (bad.has(i) || bad.has(i + 1)) continue;
    const a = voices[i], b = voices[i + 1];
    const from = `Del acorde ${i + 1} al ${i + 2}`;
    for (const e of linkErrors(cs[i], a, cs[i + 1], b)) {
      const who = e.voices.length === 2 ? `entre ${voiceArt(e.voices[0])} y ${voiceArt(e.voices[1])}` : `en ${voiceArt(e.voices[0])}`;
      const pair = () => `${nameOf(a[e.voices[0]])}–${nameOf(a[e.voices[1]])} → ${nameOf(b[e.voices[0]])}–${nameOf(b[e.voices[1]])}`;
      const detail: Partial<Record<VLCode, () => string>> = {
        par5: () => `quintas paralelas ${who} (${pair()})`,
        par8: () => `octavas paralelas ${who} (${pair()})`,
        con58: () => `quintas u octavas por movimiento contrario ${who}`,
        direct: () => `${(midi(b[3]) - midi(b[0])) % 12 === 7 ? 'quinta' : 'octava'} directa entre el bajo y la soprano (la soprano salta de ${nameOf(a[3])} a ${nameOf(b[3])})`,
        lt: () => `la sensible (${nameOf(a[e.voices[0]])}) ${who} no sube a la tónica`,
        seventh: () => `la 7.ª (${nameOf(a[e.voices[0]])}) ${who} no resuelve bajando por grado conjunto`,
        aug2: () => `salto de 2.ª aumentada ${who} (${nameOf(a[e.voices[0]])} → ${nameOf(b[e.voices[0]])})`,
      };
      out.push({ code: e.code, chord: i + 1, voices: e.voices, text: `${from}: ${detail[e.code]?.() ?? VL_NAME[e.code]}.` });
    }
    for (let j = 1; j < 4; j++) if (Math.abs(midi(b[j]) - midi(a[j])) > 12) out.push({ code: 'leap', chord: i + 1, voices: [j], text: `${from}: ${voiceArt(j)} salta más de una octava (${nameOf(a[j])} → ${nameOf(b[j])}).` });
  }
  return out;
}

/** Agrupa las notas escritas (tenor, contralto y soprano de cada acorde, en cualquier orden) en acordes de 4 voces. */
export function groupUpper(bass: FullPitch[], upper: FullPitch[]): FullPitch[][] | null {
  if (upper.length !== bass.length * 3) return null;
  return bass.map((b, i) => [b, ...upper.slice(3 * i, 3 * i + 3).sort((x, y) => midi(x) - midi(y))]);
}

export { VOICE_NAME };
