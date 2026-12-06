// Armonía diatónica: grados con su cifrado y función, cadencias, notas de adorno y conducción de voces, con
// acordes a cuatro voces (soprano, contralto, tenor y bajo) en el sistema de dos pentagramas. Básico: Do, Sol y
// Fa mayor, I, IV y V en estado fundamental. Normal: más tonalidades, ii y vi, primera inversión. Intermedio:
// tonalidades menores, V7 y segunda inversión. Difícil: todas las inversiones, séptimas en ii y vii, cadencia
// frigia y 6/4 cadencial.
import type { AudioSpec, Generator, ProofPart, StaffCol, StaffSpec } from '../types';
import type { Rng } from '../rng';
import { CHORD_SHORT, N, keyOfFifths, keyName, midi, pcode, type FullPitch, type Key, type Pitch } from '../../core/music/theory';
import { FUNCTION_OF, MEMBER_NAME, VL_NAME, VOICE_NAME, chordErrors, chordMember, degreeChord, hchord, keyScale, leadingTone, linkCost, linkErrors, romanFig, samePc, voiceProgression, voicings, type HChord, type VLCode } from '../../core/music/harmony';
import { choice, musicGen, notesList, step, txt, type Level } from './shared';

// ── Utilidades compartidas (también las usan los temas cromáticos y el oído) ────

/** Tonalidad al azar: hasta `maxK` alteraciones; menor con probabilidad `pMinor`. */
export function randomKey(r: Rng, maxK: number, pMinor: number): { key: Key; k: number } {
  const minor = r.bool(pMinor);
  const k = r.int(-maxK, maxK);
  return { key: keyOfFifths(k, minor), k };
}
export const KEY_MAX: Record<Level, number> = { 0: 1, 1: 3, 2: 4, 3: 6 };

/** Sistema de dos pentagramas con acordes a cuatro voces (redondas), barras entre acordes y textos debajo. */
export function satbStaff(vs: FullPitch[][], k: number, labels: string[] = [], marks: [number, number][] = []): StaffSpec {
  const cols: StaffCol[] = [];
  vs.forEach((v, i) => {
    if (i) cols.push({ bar: 'single' });
    cols.push({ n: v.map((p, j) => ({ p: pcode(p), s: j < 2 ? 1 : 0, ...(marks.some(([c, vv]) => c === i && vv === j) ? { mark: true } : {}) })), dur: 'w', ...(labels[i] ? { label: labels[i] } : {}) });
  });
  cols.push({ bar: 'final' });
  return { clefs: ['treble', 'bass'], ...(k ? { key: k } : {}), cols };
}
/** Audio de una sucesión de acordes. */
export function satbAudio(vs: FullPitch[][], label = 'Acordes'): AudioSpec {
  return { events: vs.map((v, i) => ({ p: v.map(p => pcode(p)), t: i * 1.6, d: 1.5 })), bpm: 72, label };
}
/** «Do mayor» con notas: «⟪C⟫ mayor». */
export const keyLbl = (key: Key) => keyName(key);
const voicesTxt = (v: FullPitch[]) => v.map((p, i) => `${VOICE_NAME[i]} ${N(p)}`).reverse().join(', ');
/** Cifrado de un grado (en la tonalidad) para una disposición: «V6/5». */
export const rn = (c: HChord, deg: number) => romanFig(deg, c.kind, c.inv);
const ORD = ['1.er', '2.º', '3.er', '4.º', '5.º', '6.º', '7.º'];

/** Grado (0–6) con la cualidad, el estado y, si hace falta, la séptima. */
interface Deg { d: number; inv?: number; sev?: boolean }
function build(key: Key, ds: Deg[]): HChord[] | null {
  const cs = ds.map(x => hchord(key, x.d, !!x.sev, x.inv ?? 0));
  return cs.every(Boolean) ? cs as HChord[] : null;
}

// ── Grados, cifrado y función ────────────────────────────────────────────────

const FN_EXPLAIN: Record<string, string> = {
  tónica: 'reposo: I y su sustituto vi (que comparte dos notas con I)',
  subdominante: 'alejamiento o preparación de la dominante (predominante): IV y ii, que comparten dos notas',
  dominante: 'tensión que pide resolver en la tónica: V y vii°, que contienen la sensible',
};

const func: Generator = musicGen({
  id: 'mh-func', topic: 'harmony', title: 'Grado, cifrado y función',
  description: 'Analizar un acorde a cuatro voces en una tonalidad: grado con su cifrado de inversión (I, ii6, V6/5…) y función tonal (tónica, subdominante, dominante).',
  make(r, lv) {
    const { key, k } = randomKey(r, KEY_MAX[lv], lv >= 2 ? 0.4 : 0);
    const pool = lv === 0 ? [0, 3, 4] : lv === 1 ? [0, 1, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6];
    const d = r.pick(pool);
    const sev = (lv === 2 && d === 4 && r.bool(0.5)) || (lv === 3 && [1, 4, 6].includes(d) && r.bool(0.6));
    let inv = lv === 0 ? 0 : lv === 1 ? r.pick([0, 0, 1]) : lv === 2 ? r.pick([0, 1, 1, 2]) : r.int(0, sev ? 3 : 2);
    if (!sev && (d === 6 || (key.minor && d === 1))) inv = 1;          // vii° y ii° se usan en 1.ª inversión
    if (!sev && inv === 2 && d !== 0 && d !== 4) inv = 1;               // 6/4 solo cadencial (I) o de paso (V)
    const c = hchord(key, d, sev, inv);
    if (!c) return null;
    const vs = voicings(c);
    if (!vs.length) return null;
    const v = r.pick(vs);
    const ok = rn(c, d);
    // Distractores: otras inversiones, grados vecinos con la misma inversión y la cualidad cambiada.
    const wrong = new Set<string>();
    for (let i = 0; i <= (sev ? 3 : 2); i++) if (i !== inv) wrong.add(romanFig(d, c.kind, i));
    for (const dd of [d - 2, d + 2, d + 1, d - 1].map(x => (x + 7) % 7)) { const cc = hchord(key, dd, sev, 0); if (cc) wrong.add(romanFig(dd, cc.kind, inv)); }
    const cq = { ...c, kind: c.kind === 'M' ? 'm' as const : c.kind === 'm' ? 'M' as const : c.kind };
    if (cq.kind !== c.kind) wrong.add(romanFig(d, cq.kind, inv));
    const parts: ProofPart[] = [];
    const ch = choice(r, ok, [...wrong], lv === 0 ? 3 : 5);
    parts.push({ key: 'rn', title: 'Grado y cifrado', prompt: '¿Qué grado es y con qué cifrado?', spec: ch.answer, answerTex: ch.id });
    const fn = FUNCTION_OF[d];
    if (fn) { const cf = choice(r, fn, ['tónica', 'subdominante', 'dominante'], 3); parts.push({ key: 'fn', title: 'Función', prompt: '¿Qué función tonal tiene?', spec: cf.answer, answerTex: cf.id }); }
    // El iii no tiene una función fija: se pregunta, en su lugar, la especie del acorde.
    else { const ck = choice(r, CHORD_SHORT[c.kind], (['M', 'm', 'aug', 'dim'] as const).filter(x => x !== c.kind).map(x => CHORD_SHORT[x]), 4); parts.push({ key: 'kind', title: 'Especie', prompt: '¿Qué especie de acorde es?', spec: ck.answer, answerTex: ck.id }); }
    const member = chordMember(c.notes, v[0])!;
    return {
      prompt: `En ${keyLbl(key)}, analiza el acorde: grado con su cifrado${fn ? ' y función tonal' : ' y especie (mayor, menor…)'}.`,
      staff: satbStaff([v], k),
      audio: satbAudio([v], 'Acorde'),
      answer: { kind: 'proof', parts, multi: true },
      answerTex: `\\begin{aligned}&${txt(`Grado y cifrado: ${ok}`)}${` \\\\ &${txt(fn ? `Función: ${fn}` : `Especie: ${CHORD_SHORT[c.kind]}`)}`}\\end{aligned}`,
      hints: [
        'Junta las notas de las cuatro voces y ordénalas por terceras: la de abajo de esa pila es la fundamental. Su lugar en la escala es el grado.',
        `El cifrado depende de la nota del bajo: fundamental (sin cifra${sev ? ' o 7' : ''}), 3.ª (${sev ? '6/5' : '6'}), 5.ª (${sev ? '4/3' : '6/4'})${sev ? ', 7.ª (4/2)' : ''}.`,
        'Mayúsculas: acorde mayor; minúsculas: menor; ° disminuido; ø semidisminuido.',
      ],
      steps: [
        step(`Las voces: ${voicesTxt(v)}. Por terceras: ${notesList(c.notes)}, un acorde ${CHORD_SHORT[c.kind]} sobre ${N(c.notes[0])}.`),
        step(`En ${keyLbl(key)}, ${N(c.notes[0])} es el ${ORD[d]} grado: **${romanFig(d, c.kind, 0).replace(/7$/, sev ? '7' : '')}**.`),
        step(`El bajo es ${N(v[0])}, la ${MEMBER_NAME[member]} del acorde: ${['estado fundamental', 'primera inversión', 'segunda inversión', 'tercera inversión'][inv]}, cifrado **${ok}**.`, { staff: satbStaff([v], k, [ok]) }),
        ...(fn ? [step(`Función de **${fn}**: ${FN_EXPLAIN[fn]}.`)] : [step(`El ${romanFig(d, c.kind, 0)} no tiene una función fija: según el contexto actúa como tónica (comparte dos notas con ${key.minor ? 'i' : 'I'}) o como dominante (con V). Es un acorde ${CHORD_SHORT[c.kind]}.`)]),
      ],
    };
  },
});

// ── Cadencias ────────────────────────────────────────────────────────────────

export type Cadence = 'pac' | 'iac' | 'plagal' | 'half' | 'deceptive' | 'phrygian';
export const CADENCE_NAME: Record<Cadence, string> = {
  pac: 'auténtica perfecta', iac: 'auténtica imperfecta', plagal: 'plagal', half: 'semicadencia', deceptive: 'rota (deceptiva)', phrygian: 'frigia',
};
export const CADENCE_EXPLAIN: Record<Cadence, string> = {
  pac: 'V → I con los dos acordes en estado fundamental y la tónica en la soprano: el reposo más conclusivo',
  iac: 'V → I, pero sin todas las condiciones de la perfecta (la soprano no termina en la tónica o algún acorde está invertido)',
  plagal: 'IV → I (el «amén»): reposo sin sensible',
  half: 'termina en V: un final suspensivo, como una coma',
  deceptive: 'V → vi (en menor, V → VI): la dominante no va a la tónica esperada',
  phrygian: 'iv6 → V en menor: el bajo baja un semitono (6.º → 5.º grado); es una semicadencia',
};
export const CADENCE_POOL: Record<Level, Cadence[]> = { 0: ['pac', 'plagal', 'half'], 1: ['pac', 'iac', 'plagal', 'half', 'deceptive'], 2: ['pac', 'iac', 'plagal', 'half', 'deceptive'], 3: ['pac', 'iac', 'plagal', 'half', 'deceptive', 'phrygian'] };

/** Progresión de 3 a 5 acordes que termina con la cadencia pedida, ya dispuesta a cuatro voces. */
export function cadenceProgression(r: Rng, lv: Level, cad: Cadence, key: Key): { cs: HChord[]; ds: Deg[]; vs: FullPitch[][] } | null {
  const v7 = lv >= 2 && r.bool(0.5);
  const pre: Deg[][] = lv === 0 ? [[{ d: 0 }, { d: 3 }], [{ d: 0 }, { d: 4 }, { d: 0 }, { d: 3 }]] : [[{ d: 0 }, { d: 3 }], [{ d: 0 }, { d: 1, inv: 1 }], [{ d: 0 }, { d: 5 }, { d: 1, inv: 1 }], [{ d: 0 }, { d: 5 }, { d: 3 }]];
  let ds: Deg[];
  switch (cad) {
    case 'pac': case 'iac': {
      const p = r.pick(pre.filter(x => x[x.length - 1].d !== 4));
      const cad64 = lv === 3 && r.bool(0.4) ? [{ d: 0, inv: 2 }] : [];
      const dom: Deg = cad === 'iac' && lv >= 2 && r.bool(0.4) ? r.pick([{ d: 4, inv: 1 }, { d: 6, inv: 1 }]) : { d: 4, sev: v7 };
      ds = [...p, ...(dom.inv ? [] : cad64), dom, { d: 0 }];
      break;
    }
    case 'plagal': ds = r.pick([[{ d: 0 }, { d: 4 }, { d: 5 }, { d: 3 }, { d: 0 }], [{ d: 0 }, { d: 5 }, { d: 3 }, { d: 0 }], [{ d: 0 }, { d: 4 }, { d: 0 }, { d: 3 }, { d: 0 }]]); if (lv === 0) ds = [{ d: 0 }, { d: 4 }, { d: 0 }, { d: 3 }, { d: 0 }]; break;
    case 'half': ds = [...r.pick(pre), ...(lv === 3 && r.bool(0.4) ? [{ d: 0, inv: 2 }] : []), { d: 4 }]; break;
    case 'deceptive': ds = [...r.pick(pre.filter(x => x[x.length - 1].d !== 5)), { d: 4, sev: v7 }, { d: 5 }]; break;
    case 'phrygian': ds = [{ d: 0 }, { d: 5 }, { d: 3, inv: 1 }, { d: 4 }]; break;
  }
  const cs = build(key, ds);
  if (!cs) return null;
  const tonic = key.tonic;
  const n = ds.length;
  const want = (i: number, v: FullPitch[]) => {
    if (i !== n - 1) return true;
    if (cad === 'pac') return samePc(v[3], tonic);
    if (cad === 'iac' && !ds[n - 2].inv) return !samePc(v[3], tonic);
    return true;
  };
  // En la cadencia rota (V → vi o VI) se suele duplicar la 3.ª del acorde final: se permite.
  if (cad === 'deceptive') cs[n - 1] = { ...cs[n - 1], dbl3: true };
  const vs = voiceProgression(cs, m => r.int(0, m - 1), want);
  if (!vs) return null;
  return { cs, ds, vs };
}

const cadence: Generator = musicGen({
  id: 'mh-cad', topic: 'harmony', title: 'Cadencias',
  description: 'Reconocer la cadencia con la que termina un fragmento a cuatro voces: auténtica perfecta o imperfecta, plagal, semicadencia, rota y frigia.',
  make(r, lv) {
    const cad = r.pick(CADENCE_POOL[lv]);
    const minor = cad === 'phrygian' || (lv >= 2 && r.bool(0.35));
    const k = r.int(-KEY_MAX[lv], KEY_MAX[lv]);
    const key = keyOfFifths(k, minor);
    const pr = cadenceProgression(r, lv, cad, key);
    if (!pr) return null;
    const { cs, ds, vs } = pr;
    const labels = cs.map((c, i) => rn(c, ds[i].d));
    // La cadencia frigia es una semicadencia (iv6 → V): si es la respuesta, «semicadencia» no puede ser una opción.
    const ch = choice(r, CADENCE_NAME[cad], CADENCE_POOL[lv].filter(x => x !== cad && !(cad === 'phrygian' && x === 'half')).map(x => CADENCE_NAME[x]), lv === 0 ? 3 : 5);
    const n = vs.length;
    const last = vs[n - 1], prev = vs[n - 2];
    const detail = cad === 'pac' ? ` Los dos acordes están en estado fundamental y la soprano termina en ${N(last[3])}, la tónica.`
      : cad === 'iac' ? (ds[n - 2].inv ? ` El acorde de dominante está invertido (${labels[n - 2]}).` : ` La soprano termina en ${N(last[3])}, no en la tónica.`)
      : '';
    return {
      prompt: `Fragmento en ${keyLbl(key)}. ¿Con qué cadencia termina?`,
      staff: satbStaff(vs, k),
      audio: satbAudio(vs, 'Fragmento'),
      answer: ch.answer,
      answerTex: txt(`${ch.id}) cadencia ${CADENCE_NAME[cad]}`),
      hints: ['Analiza los dos últimos acordes: ¿cuál es su grado?', 'V → I: auténtica (perfecta si ambos en estado fundamental y la soprano acaba en la tónica). IV → I: plagal. Termina en V: semicadencia. V → vi: rota.'],
      steps: [
        step(`Grados: ${labels.join(' – ')}.`, { staff: satbStaff(vs, k, labels), audio: satbAudio(vs, 'Fragmento') }),
        step(`Los dos últimos acordes: ${labels[n - 2]} (${voicesTxt(prev)}) → ${labels[n - 1]} (${voicesTxt(last)}).${detail}`),
        step(`${cad === 'half' ? 'Es una' : 'Es una cadencia'} **${CADENCE_NAME[cad]}**: ${CADENCE_EXPLAIN[cad]}.`),
      ],
    };
  },
});

// ── Notas de adorno ──────────────────────────────────────────────────────────

export type NCT = 'paso' | 'bordadura' | 'apoyatura' | 'retardo' | 'anticipación' | 'escapada';
const NCT_NAME: Record<NCT, string> = { paso: 'nota de paso', bordadura: 'bordadura (floreo)', apoyatura: 'apoyatura', retardo: 'retardo', anticipación: 'anticipación', escapada: 'escapada' };
const NCT_EXPLAIN: Record<NCT, string> = {
  paso: 'llega por grado conjunto desde una nota del acorde y sigue en la misma dirección, también por grado conjunto, hasta otra nota del acorde; cae en tiempo débil',
  bordadura: 'sale por grado conjunto de una nota del acorde y vuelve a la misma nota',
  apoyatura: 'cae en tiempo fuerte, llega por salto y resuelve por grado conjunto (en dirección contraria) a una nota del acorde',
  retardo: 'se prepara como nota del acorde anterior, se mantiene sobre el acorde nuevo (en tiempo fuerte) y resuelve bajando por grado conjunto',
  anticipación: 'adelanta en tiempo débil una nota del acorde siguiente, que luego se repite',
  escapada: 'llega por grado conjunto desde una nota del acorde y sale por salto en dirección contraria',
};
const NCT_POOL: Record<Level, NCT[]> = { 0: ['paso', 'bordadura'], 1: ['paso', 'bordadura', 'apoyatura', 'retardo'], 2: ['paso', 'bordadura', 'apoyatura', 'retardo', 'anticipación'], 3: ['paso', 'bordadura', 'apoyatura', 'retardo', 'anticipación', 'escapada'] };

const dia = (p: FullPitch) => p.oct * 7 + p.step;
/** Nota diatónica a `steps` grados de `p` en la escala (mayor) de la tonalidad. */
function moveIn(sc: Pitch[], p: FullPitch, steps: number): FullPitch {
  const d = dia(p) + steps, st = ((d % 7) + 7) % 7;
  return { step: st, alt: sc.find(x => x.step === st)!.alt, oct: Math.floor(d / 7) };
}
const inChord = (c: Pitch[], p: Pitch) => c.some(n => samePc(n, p));
const same = (a: FullPitch, b: FullPitch) => midi(a) === midi(b) && a.step === b.step;

/** Clasifica una nota de la melodía entre la anterior y la siguiente (para comprobar el ejercicio). */
export function classifyNCT(prev: FullPitch, y: FullPitch, next: FullPitch, cy: Pitch[], cPrev: Pitch[], cNext: Pitch[], accented: boolean): NCT | 'acorde' | null {
  if (inChord(cy, y)) return 'acorde';
  const inS = dia(y) - dia(prev), outS = dia(next) - dia(y);
  if (accented && same(prev, y) && inChord(cPrev, prev) && outS === -1 && inChord(cy, next)) return 'retardo';
  if (!accented && same(next, y) && inChord(cNext, next) && Math.abs(inS) === 1) return 'anticipación';
  if (Math.abs(inS) === 1 && Math.abs(outS) === 1) return inS === outS ? (accented ? null : 'paso') : 'bordadura';
  if (accented && Math.abs(inS) >= 2 && Math.abs(outS) === 1 && Math.sign(inS) !== Math.sign(outS)) return 'apoyatura';
  if (!accented && Math.abs(inS) === 1 && Math.abs(outS) >= 2 && Math.sign(inS) !== Math.sign(outS)) return 'escapada';
  return null;
}

const PROGS = [[0, 3, 4, 0], [0, 5, 1, 4], [0, 1, 4, 0], [0, 4, 5, 3], [0, 3, 1, 4], [5, 3, 4, 0], [0, 5, 3, 4]];
const MEL: [number, number] = [62, 81];

const nct: Generator = musicGen({
  id: 'mh-nct', topic: 'harmony', title: 'Notas de adorno',
  description: 'Reconocer notas de adorno (extrañas a la armonía) en una melodía con su cifrado: de paso, bordadura, apoyatura, retardo, anticipación y escapada.',
  make(r, lv) {
    const kk = r.int(-KEY_MAX[lv], KEY_MAX[lv]);
    const key = keyOfFifths(kk, false);
    const sc = keyScale(key);
    const prog = r.pick(PROGS);
    const chords = prog.map(d => degreeChord(key, d));
    const type = r.pick(NCT_POOL[lv]);
    const accented = type === 'apoyatura' || type === 'retardo';
    const j = accented ? r.int(1, 3) : r.int(0, 2);
    const s = accented ? 2 * j : 2 * j + 1;               // posición de la nota de adorno (0–7)
    const chordAt = (i: number) => chords[Math.floor(i / 2)];
    const tonesNear = (c: Pitch[], around: number) => {
      const out: FullPitch[] = [];
      for (let o = 3; o <= 6; o++) for (const p of c) { const q = { step: p.step, alt: p.alt, oct: o }; const m = midi(q); if (m >= MEL[0] && m <= MEL[1]) out.push(q); }
      return out.sort((a, b) => Math.abs(midi(a) - around) - Math.abs(midi(b) - around));
    };
    // Trío x (antes), y (nota de adorno), z (después) según el tipo.
    const cx = chordAt(s - 1 < 0 ? 0 : s - 1), cy = chordAt(s), cz = chordAt(s + 1);
    let trio: [FullPitch, FullPitch, FullPitch] | null = null;
    for (let t = 0; t < 30 && !trio; t++) {
      const x = r.pick(tonesNear(cx, 71).slice(0, 6));
      const dir = r.pick([-1, 1]);
      let y: FullPitch, z: FullPitch;
      switch (type) {
        case 'paso': y = moveIn(sc, x, dir); z = moveIn(sc, x, 2 * dir); break;
        case 'bordadura': y = moveIn(sc, x, dir); z = x; break;
        case 'anticipación': y = moveIn(sc, x, dir); z = y; break;
        case 'escapada': y = moveIn(sc, x, dir); z = moveIn(sc, y, -dir * r.int(2, 3)); break;
        case 'apoyatura': { z = r.pick(tonesNear(cy, midi(x)).slice(0, 4)); const up = r.bool(0.5); y = moveIn(sc, z, up ? 1 : -1); if (Math.abs(dia(y) - dia(x)) < 2 || Math.sign(dia(y) - dia(x)) !== (up ? 1 : -1)) continue; break; }
        case 'retardo': y = x; z = moveIn(sc, y, -1); break;
      }
      if ([x, y, z].some(p => midi(p) < MEL[0] || midi(p) > MEL[1])) continue;
      const got = classifyNCT(x, y, z, cy, cx, cz, accented);
      if (got !== type || !inChord(cx, x) || !inChord(cz, z)) continue;
      trio = [x, y, z];
    }
    if (!trio) return null;
    // Resto de la melodía: notas del acorde cercanas a la anterior.
    const mel: (FullPitch | null)[] = Array(8).fill(null);
    if (s - 1 >= 0) mel[s - 1] = trio[0];
    mel[s] = trio[1];
    if (s + 1 <= 7) mel[s + 1] = trio[2];
    for (let i = s - 2; i >= 0; i--) mel[i] = r.pick(tonesNear(chordAt(i), midi(mel[i + 1]!)).slice(0, 2));
    for (let i = s + 2; i <= 7; i++) mel[i] = r.pick(tonesNear(chordAt(i), midi(mel[i - 1]!)).slice(0, 2));
    const m = mel as FullPitch[];
    // Comprobación: solo la nota señalada es extraña al acorde, y es del tipo pedido.
    for (let i = 0; i < 8; i++) if (i !== s && !inChord(chordAt(i), m[i])) return null;
    if (s === 0 || s === 7) return null;
    if (classifyNCT(m[s - 1], m[s], m[s + 1], chordAt(s), chordAt(s - 1), chordAt(s + 1), s % 2 === 0) !== type) return null;
    if (m.some((p, i) => i && Math.abs(midi(p) - midi(m[i - 1])) > 9)) return null;
    const labels = prog.map(d => romanFig(d, hchord(key, d, false, 0)!.kind, 0));
    const cols: StaffCol[] = [];
    m.forEach((p, i) => {
      if (i === 4) cols.push({ bar: 'single' });
      cols.push({ n: [{ p: pcode(p), ...(i === s ? { mark: true } : {}) }], dur: 'q', ...(i % 2 === 0 ? { label: labels[i / 2] } : {}) });
    });
    cols.push({ bar: 'final' });
    const staff: StaffSpec = { clefs: ['treble'], ...(kk ? { key: kk } : {}), time: [4, 4], cols };
    const bassOf = (c: Pitch[]) => { let q: FullPitch = { step: c[0].step, alt: c[0].alt, oct: 3 }; if (midi(q) > 55) q = { ...q, oct: 2 }; return q; };
    const audio: AudioSpec = {
      events: [
        ...chords.map((c, i) => { const b = bassOf(c); return { p: [pcode(b), ...c.slice(1).map(p => { let q: FullPitch = { step: p.step, alt: p.alt, oct: b.oct + 1 }; while (midi(q) <= midi(b) + 2) q = { ...q, oct: q.oct + 1 }; return pcode(q); })], t: i * 2, d: 1.95 }; }),
        ...m.map((p, i) => ({ p: [pcode(p)], t: i, d: 0.95 })),
      ],
      bpm: 76, label: 'Melodía con acompañamiento',
    };
    const ch = choice(r, NCT_NAME[type], [...NCT_POOL[Math.max(lv, 1) as Level], 'escapada'].filter(x => x !== type).map(x => NCT_NAME[x as NCT]), lv === 0 ? 3 : 5);
    const ci = Math.floor(s / 2);
    return {
      prompt: `Melodía en ${keyLbl(key)} con su cifrado. ¿Qué tipo de nota de adorno es la nota resaltada (la ${s + 1}.ª)?`,
      staff, audio,
      answer: ch.answer,
      answerTex: txt(`${ch.id}) ${NCT_NAME[type]}`),
      hints: [
        `Comprueba que la nota no pertenece al acorde que suena (${labels[ci]}). Después mira cómo llega (por grado conjunto o por salto) y cómo sale.`,
        'Tiempo débil, grado conjunto y misma dirección: de paso. Sale y vuelve a la misma nota: bordadura. Tiempo fuerte por salto: apoyatura. Nota mantenida del acorde anterior que baja: retardo.',
      ],
      steps: [
        step(`Bajo la nota suena ${labels[ci]} (${notesList(cy)}): ${N(m[s])} no pertenece al acorde.`),
        step(`Llega desde ${N(m[s - 1])} (${type === 'retardo' ? 'la misma nota, del acorde anterior' : Math.abs(dia(m[s]) - dia(m[s - 1])) === 1 ? 'por grado conjunto' : 'por salto'}) y sigue a ${N(m[s + 1])} (${type === 'anticipación' ? 'la misma nota, ya en el acorde siguiente' : Math.abs(dia(m[s + 1]) - dia(m[s])) === 1 ? 'por grado conjunto' : 'por salto'}), en tiempo ${s % 2 === 0 ? 'fuerte' : 'débil'}.`),
        step(`${type === 'retardo' ? 'Es un' : 'Es una'} **${NCT_NAME[type]}**: ${NCT_EXPLAIN[type]}.`),
      ],
    };
  },
});

// ── Conducción de voces ──────────────────────────────────────────────────────

type VTarget = VLCode | 'none';
const VL_POOL: Record<Level, VTarget[]> = { 0: ['par8', 'par5', 'none'], 1: ['par8', 'par5', 'cross', 'spacing', 'none'], 2: ['par8', 'par5', 'cross', 'spacing', 'lt', 'dblLT', 'none'], 3: ['par8', 'par5', 'direct', 'cross', 'spacing', 'lt', 'dblLT', 'seventh', 'none'] };
const VL_LABEL = (t: VTarget) => t === 'none' ? 'ninguno: el enlace es correcto' : VL_NAME[t];
const PAIRS: Deg[][] = [[{ d: 0 }, { d: 3 }], [{ d: 0 }, { d: 4 }], [{ d: 3 }, { d: 4 }], [{ d: 4 }, { d: 0 }], [{ d: 1 }, { d: 4 }], [{ d: 4 }, { d: 5 }], [{ d: 5 }, { d: 1 }], [{ d: 0 }, { d: 5 }], [{ d: 3 }, { d: 0 }], [{ d: 5 }, { d: 3 }]];
const WIDE: [number, number][] = [[40, 60], [45, 67], [52, 77], [57, 81]];

/** Disposiciones con cualquier orden de voces (para fabricar errores de cruce o separación). */
function rawVoicings(c: HChord): FullPitch[][] {
  const opts = (p: Pitch, [lo, hi]: [number, number]) => { const out: FullPitch[] = []; for (let o = 1; o <= 6; o++) { const q = { step: p.step, alt: p.alt, oct: o }; if (midi(q) >= lo && midi(q) <= hi) out.push(q); } return out; };
  const out: FullPitch[][] = [];
  for (const b of opts(c.notes[c.inv], WIDE[0])) for (const t of c.notes.flatMap(p => opts(p, WIDE[1]))) for (const a of c.notes.flatMap(p => opts(p, WIDE[2]))) for (const s of c.notes.flatMap(p => opts(p, WIDE[3]))) {
    const v = [b, t, a, s];
    if (midi(t) <= midi(b) || midi(s) <= midi(b)) continue;
    const cnt = c.notes.map(n => v.filter(p => samePc(p, n)).length);
    if (cnt[0] === 0 || cnt[1] === 0 || (c.notes.length === 3 && cnt[2] === 0) || (c.notes.length === 4 && cnt[3] !== 1)) continue;
    out.push(v);
  }
  return out;
}

const voiceLeading: Generator = musicGen({
  id: 'mh-voice', topic: 'harmony', title: 'Conducción de voces',
  description: 'Encontrar el error de un enlace de dos acordes a cuatro voces: quintas u octavas paralelas, directas, cruzamiento, separación, sensible y séptima mal resueltas, o ninguno.',
  make(r, lv) {
    const target = r.pick(VL_POOL[lv]);
    const { key, k } = randomKey(r, KEY_MAX[lv], lv >= 2 ? 0.3 : 0);
    let pairs = PAIRS;
    if (target === 'lt') pairs = [[{ d: 4 }, { d: 0 }], [{ d: 4 }, { d: 5 }]];
    if (target === 'seventh') pairs = [[{ d: 4, sev: true }, { d: 0 }], [{ d: 4, sev: true }, { d: 5 }]];
    if (target === 'dblLT') pairs = [[{ d: 0 }, { d: 4 }], [{ d: 3 }, { d: 4 }], [{ d: 1 }, { d: 4 }]];
    const ds = r.pick(pairs);
    const cs = build(key, ds);
    if (!cs) return null;
    const [ca, cb] = cs;
    const as = voicings(ca);
    if (!as.length) return null;
    const a = r.pick(as);
    const lt = leadingTone(key);
    const cbx: HChord = target === 'dblLT' ? { ...cb, lt } : cb;
    const cands = (target === 'none' ? voicings(cb) : rawVoicings(cb)).map(b => {
      const errs = [...chordErrors(cbx, b), ...linkErrors(ca, a, cbx, b)];
      return { b, errs, codes: [...new Set(errs.map(e => e.code))] };
    }).filter(x => {
      if (x.codes.includes('aug2')) return false;
      if (target === 'none') return x.codes.length === 0;
      return x.codes.length === 1 && x.codes[0] === target;
    }).filter(x => x.b.every((p, i) => Math.abs(midi(p) - midi(a[i])) <= (i === 0 ? 12 : 7)));
    if (!cands.length) return null;
    const best = [...cands].sort((x, y) => linkCost(a, x.b) - linkCost(a, y.b)).slice(0, 4);
    const { b, errs } = r.pick(best);
    const labels = [rn(ca, ds[0].d), rn(cb, ds[1].d)];
    const pool = VL_POOL[lv];
    const ch = choice(r, VL_LABEL(target), pool.filter(x => x !== target).map(VL_LABEL), lv === 0 ? 3 : 5);
    const e = errs[0];
    const marks: [number, number][] = e ? (['cross', 'spacing', 'dblLT'].includes(e.code) ? e.voices.map(vv => [1, vv] as [number, number]) : e.voices.flatMap(vv => [[0, vv], [1, vv]] as [number, number][])) : [];
    const where = !e ? '' : e.voices.length === 2 ? `entre ${VOICE_NAME[e.voices[0]]} y ${VOICE_NAME[e.voices[1]]}` : `en ${e.voices.map(vv => `el ${VOICE_NAME[vv]}`.replace('el contralto', 'la contralto').replace('el soprano', 'la soprano')).join(' y ')}`;
    const detail: Partial<Record<VTarget, string>> = {
      par5: `${where}: ${N(a[e?.voices[0] ?? 0])}–${N(a[e?.voices[1] ?? 0])} y luego ${N(b[e?.voices[0] ?? 0])}–${N(b[e?.voices[1] ?? 0])}, dos quintas justas seguidas. Las quintas y octavas paralelas quitan independencia a las voces`,
      par8: `${where}: ${N(a[e?.voices[0] ?? 0])}–${N(a[e?.voices[1] ?? 0])} y luego ${N(b[e?.voices[0] ?? 0])}–${N(b[e?.voices[1] ?? 0])}, dos octavas (o unísonos) seguidas`,
      direct: `bajo y soprano llegan en la misma dirección a una ${(midi(b[3]) - midi(b[0])) % 12 === 7 ? 'quinta' : 'octava'} justa y la soprano salta (de ${N(a[3])} a ${N(b[3])})`,
      cross: `${where}: en el segundo acorde el ${VOICE_NAME[e?.voices[0] ?? 0]} (${N(b[e?.voices[0] ?? 0])}) queda por encima de la voz de arriba (${N(b[e?.voices[1] ?? 0])})`,
      spacing: `${where}: ${N(b[e?.voices[0] ?? 0])} y ${N(b[e?.voices[1] ?? 0])} están a más de una octava (solo el bajo puede separarse más del tenor)`,
      lt: `${where}: la sensible ${N(lt)} debe subir medio tono a la tónica ${N(key.tonic)} cuando está en una voz extrema`,
      dblLT: `${where}: la sensible ${N(lt)} aparece dos veces; al resolver, las dos irían a la tónica y darían octavas paralelas`,
      seventh: `${where}: la séptima del acorde (${N(ca.seventh ?? key.tonic)}) debe bajar por grado conjunto`,
      none: 'no hay quintas ni octavas paralelas, ni directas, ni cruces; la separación es correcta y la sensible y la séptima resuelven bien',
    };
    return {
      prompt: `Enlace ${labels[0]} → ${labels[1]} en ${keyLbl(key)}. ¿Qué error de conducción de voces tiene?`,
      staff: satbStaff([a, b], k, labels),
      audio: satbAudio([a, b], 'Enlace'),
      answer: ch.answer,
      answerTex: txt(`${ch.id}) ${VL_LABEL(target)}`),
      hints: [
        'Compara cada par de voces en los dos acordes: si forman una 5.ª justa (o una 8.ª) y las dos se mueven a otra 5.ª justa (u 8.ª), son paralelas.',
        'Revisa además el orden de las voces, la distancia entre soprano, contralto y tenor (una octava como máximo) y qué hace la sensible.',
      ],
      steps: [
        step(`Primer acorde (${labels[0]}): ${voicesTxt(a)}. Segundo (${labels[1]}): ${voicesTxt(b)}.`),
        step(target === 'none' ? `Correcto: ${detail.none}.` : `**${VL_NAME[target as VLCode][0].toUpperCase() + VL_NAME[target as VLCode].slice(1)}** ${detail[target]}.`, { staff: satbStaff([a, b], k, labels, marks) }),
      ],
    };
  },
});

export const harmonyGenerators: readonly Generator[] = [func, cadence, nct, voiceLeading];
