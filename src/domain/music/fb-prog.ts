// Progresiones para el bajo cifrado: frases tonales que empiezan en la tónica y terminan en una cadencia
// auténtica (V–I), con el bajo, el cifrado y una realización a cuatro voces sin errores. Básico: I, IV y V en
// estado fundamental. Normal: ii, vi, primera inversión y V7. Intermedio: menor (con la sensible en el cifrado),
// 6/4 cadencial, inversiones del V7 y vii°6. Difícil: ii6/5, vii°7, dominantes secundarias y cadencia rota.
import type { Rng } from '../rng';
import { chord, keyOfFifths, midi, transpose, type FullPitch, type Interval, type Key, type Pitch } from '../../core/music/theory';
import { degreeChord, samePc, voiceProgression } from '../../core/music/harmony';
import { checkFb, fbChords, figuresOf, type FbChord, type Figure } from '../../core/music/figured';
import type { Level } from './shared';

const I = (s: string): Interval => ({ num: Number(s.slice(0, -1)), q: s.slice(-1) as Interval['q'] });

/** Un acorde de la progresión: grado (0 = I), estado, séptima y, si es secundaria, su tipo y el grado al que va. */
export interface FbDeg { d: number; inv: number; sev?: boolean; sec?: 'V' | 'V7' | 'vii°7' }

export interface FbProg {
  key: Key; k: number; ds: FbDeg[]; notes: Pitch[][]; figs: Figure[]; cs: FbChord[];
  /** realización modelo: [bajo, tenor, contralto, soprano] de cada acorde */
  vs: FullPitch[][];
  bass: FullPitch[];
}

/** Notas de un grado (desde la fundamental). La secundaria toma como objetivo el grado `d`. */
export function degNotes(key: Key, x: FbDeg): Pitch[] {
  if (!x.sec) return degreeChord(key, x.d, !!x.sev);
  const target = degreeChord(key, x.d)[0];
  if (x.sec === 'vii°7') return chord(transpose(target, I('2m'), true), 'dim7');
  return chord(transpose(target, I('5J')), x.sec === 'V7' ? 'V7' : 'M');
}

const D = (d: number, inv = 0, sev = false): FbDeg => ({ d, inv, ...(sev ? { sev } : {}) });
const same = (a: FbDeg, b: FbDeg) => a.d === b.d && a.inv === b.inv && !!a.sev === !!b.sev && a.sec === b.sec;

/** Acordes que pueden seguir a `x` en el nivel `lv` (con su peso). */
function nexts(x: FbDeg, lv: Level, minor: boolean): [FbDeg, number][] {
  const L1 = lv >= 1, L2 = lv >= 2, L3 = lv >= 3;
  const o: [FbDeg, number][] = [];
  const add = (cond: boolean, y: FbDeg, w = 1) => { if (cond) o.push([y, w]); };
  if (x.sec) { add(true, D(x.d), 3); add(x.d === 4 && L2, D(0, 2), 1); return o.filter(([y]) => y.d === x.d || x.d === 4); }
  const sev = !!x.sev;
  switch (x.d) {
    case 0:
      if (x.inv === 2) { add(true, D(4), 2); add(L1, D(4, 0, true), 2); break; }
      add(true, D(3), 3); add(true, D(4), 2); add(L1, D(1, minor ? 1 : 0), 2); add(L1 && !minor, D(1, 1), 2); add(L1, D(5), minor ? 1 : 2);
      add(L1 && x.inv === 0, D(0, 1), 1); add(L1, D(3, 1), 1); add(L2 && x.inv === 0, D(4, 2, true), 2); add(L2, D(6, 1), 1);
      add(L3, D(1, 1, true), 2); add(L3, { d: 4, inv: 0, sec: 'V' }, 2); add(L3, { d: 4, inv: 1, sec: 'V7' }, 2); add(L3 && !minor, { d: 3, inv: 0, sec: 'V7' }, 1);
      add(L3 && x.inv === 0, { d: 4, inv: 0, sec: 'vii°7' }, 1);
      break;
    case 1:
      add(true, D(4), 3); add(L1, D(4, 0, true), 2); add(L2, D(0, 2), 2); add(L2, D(6, 1), 1); add(L3 && !sev, { d: 4, inv: 1, sec: 'V7' }, 1);
      break;
    case 3:
      add(true, D(4), 3); add(true, D(0), 1); add(L1 && !minor, D(1, 0), 1); add(L1, D(1, 1), 1); add(L1, D(4, 0, true), 2); add(L2, D(0, 2), 2); add(L2, D(6, 1), 1);
      break;
    case 5:
      add(true, D(3), 3); add(L1, D(1, minor ? 1 : 0), 2); add(L1, D(1, 1), 1); add(L3, D(1, 1, true), 1);
      break;
    case 4:
      if (sev) {
        add(x.inv === 0 || x.inv === 1 || x.inv === 3 ? true : false, D(0, x.inv === 3 ? 1 : 0), 3);
        add(x.inv === 2, D(0, 1), 2); add(x.inv === 2, D(0), 1);
        add(L3 && x.inv === 0, D(5), 1);
        break;
      }
      add(true, D(0), 3); add(L1 && x.inv === 0, D(4, 0, true), 1); add(L2 && x.inv === 0, D(4, 3, true), 1); add(L2 && x.inv === 0, D(5), 1);
      break;
    case 6:
      if (sev) { add(true, D(0), 3); add(x.inv === 1, D(0, 1), 1); break; }
      add(true, D(0), 2); add(true, D(0, 1), 2);
      break;
  }
  // Intermedio: el V7 en inversión aparece también como acorde de paso entre I e I6.
  if (L2 && x.d === 0 && x.inv === 0) { add(true, D(4, 1, true), 1); add(true, D(4, 2, true), 1); }
  return o;
}

const LEN: Record<Level, [number, number]> = { 0: [4, 4], 1: [5, 5], 2: [5, 6], 3: [6, 7] };
const KEYS: Record<Level, number> = { 0: 1, 1: 3, 2: 4, 3: 5 };

/** Antes de la cadencia (V o V7 en estado fundamental) solo van estos acordes. */
const preDominant = (x: FbDeg) => !x.sec ? (x.d === 1 || x.d === 3 || (x.d === 0 && x.inv === 2) || (x.d === 0 && x.inv === 1)) : x.d === 4;

/** Frase de `n` acordes (o la longitud del nivel) en una tonalidad al azar, con realización modelo. Null = reintentar. */
export function makeProg(r: Rng, lv: Level, opts: { n?: number; minor?: boolean } = {}): FbProg | null {
  const minor = opts.minor ?? (lv >= 2 && r.bool(0.4));
  const k = r.int(-KEYS[lv], KEYS[lv]);
  const key = keyOfFifths(k, minor);
  const n = opts.n ?? r.int(...LEN[lv]);
  const ds: FbDeg[] = [D(0)];
  while (ds.length < n - 2) {
    const prev = ds[ds.length - 1];
    let opts2 = nexts(prev, lv, minor).filter(([y]) => !same(y, prev));
    // Sin el V (ni su séptima en estado fundamental) antes de la cadencia: el V–I final es la cadencia.
    if (ds.length === n - 3) opts2 = opts2.filter(([y]) => preDominant(y));
    // En menor, el ii° solo en primera inversión; el iii, nunca.
    opts2 = opts2.filter(([y]) => !(minor && y.d === 1 && y.inv === 0 && !y.sev) && y.d !== 2);
    if (!opts2.length) return null;
    const tot = opts2.reduce((s, [, w]) => s + w, 0);
    let t = r.next() * tot;
    let pick = opts2[0][0];
    for (const [y, w] of opts2) { t -= w; if (t <= 0) { pick = y; break; } }
    ds.push(pick);
  }
  const last = ds[ds.length - 1];
  if (!preDominant(last) && !(ds.length === 1)) return null;
  const sevV = lv >= 1 && r.bool(0.5);
  ds.push(D(4, 0, sevV), D(0));
  if (ds.length !== n) return null;
  const notes = ds.map(x => degNotes(key, x));
  // Sin dobles alteraciones (𝄪, 𝄫): la secundaria de un grado ya alterado queda fuera.
  if (notes.some(ps => ps.some(p => Math.abs(p.alt) > 1))) return null;
  const figs = notes.map((ps, i) => figuresOf(k, ps, ds[i].inv));
  const bassPc = notes.map((ps, i) => ps[ds[i].inv]);
  const cs = fbChords(k, minor, bassPc, figs);
  if (!cs) return null;
  // El cifrado tiene que decir exactamente el acorde pensado.
  if (!cs.every((c, i) => c.notes.length === notes[i].length && c.notes.every(p => notes[i].some(q => samePc(p, q))) && c.inv === ds[i].inv)) return null;
  const vs = voiceProgression(cs, m => Math.floor(r.next() * m), (i, v) => i !== cs.length - 1 || samePc(v[3], key.tonic));
  if (!vs) return null;
  const bass = vs.map(v => v[0]);
  // Bajo cantable: sin saltos mayores que una octava ni más de dos saltos grandes.
  const leaps = bass.slice(1).map((b, i) => Math.abs(midi(b) - midi(bass[i])));
  if (leaps.some(l => l > 12) || leaps.filter(l => l > 7).length > 2) return null;
  // La realización modelo cumple las mismas reglas con que se califica al alumno.
  if (checkFb(cs, figs, vs).length) return null;
  return { key, k, ds, notes, figs, cs, vs, bass };
}
