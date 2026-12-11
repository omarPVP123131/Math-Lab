// Oráculo independiente de Teoría musical: para cada ejercicio se lee lo que ve el alumno (el enunciado,
// el pentagrama y el sonido) y se calcula la respuesta desde cero, con una teoría mínima escrita aquí
// (semitonos, nombres de notas, intervalos, escalas, armaduras y acordes), sin usar el código de los
// generadores ni src/core/music. Si el resultado no coincide con la respuesta que el ejercicio da por buena,
// el ejercicio pide una cosa y califica otra.
//   N=semillas por tipo y nivel (30 por omisión) · ONLY=ml-name,mi-build… para limitar los tipos.
import { GENERATORS, makeExercise } from '../src/domain/registry';
import type { Exercise, AnswerSpec, StaffSpec } from '../src/domain/types';
import { check } from '../src/checking/check';

const N = Number(process.env.N ?? 30);
const ONLY = process.env.ONLY?.split(',');

// ── Teoría mínima ────────────────────────────────────────────────────────────
const LET = 'CDEFGAB';
const SEMI = [0, 2, 4, 5, 7, 9, 11];
interface Pt { l: number; a: number; o?: number }
const mod = (n: number, m: number) => ((n % m) + m) % m;
function pt(s: string): Pt {
  const t = s.replace(/♯/g, '#').replace(/♭/g, 'b').replace(/𝄪/g, '##').replace(/𝄫/g, 'bb').trim();
  const m = t.match(/^([A-G])(##|#|bb|b)?(-?\d+)?$/);
  if (!m) throw new Error(`nota ilegible: «${s}»`);
  const a = m[2] === '##' ? 2 : m[2] === '#' ? 1 : m[2] === 'bb' ? -2 : m[2] === 'b' ? -1 : 0;
  return { l: LET.indexOf(m[1]), a, ...(m[3] !== undefined ? { o: Number(m[3]) } : {}) };
}
const acc = (a: number) => a > 0 ? '#'.repeat(a) : 'b'.repeat(-a);
const name = (p: Pt, withOct = true) => `${LET[p.l]}${acc(p.a)}${withOct && p.o !== undefined ? p.o : ''}`;
const pretty = (p: Pt) => `${LET[p.l]}${acc(p.a)}`; // como en las etiquetas ya normalizadas
const semis = (p: Pt) => 12 * ((p.o ?? 4) + 1) + SEMI[p.l] + p.a;
const pc = (p: Pt) => mod(SEMI[p.l] + p.a, 12);
const dia = (p: Pt) => (p.o ?? 4) * 7 + p.l;
const fromDia = (d: number, a = 0): Pt => ({ l: mod(d, 7), a, o: Math.floor(d / 7) });
/** Nota `steps` grados arriba (o abajo si es negativo) a `st` semitonos de `p`. */
function move(p: Pt, steps: number, st: number): Pt {
  const d = dia(p) + steps;
  const q = fromDia(d);
  q.a = semis(p) + st - semis(q);
  if (p.o === undefined) delete q.o;
  return q;
}
// Intervalos: número (1 = unísono) y semitonos → nombre.
const ORD = ['', 'unísono', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'séptima', 'octava', 'novena', 'décima', 'undécima', 'duodécima', 'decimotercera', 'decimocuarta', 'decimoquinta'];
const perfectClass = (n: number) => [1, 4, 5].includes(mod(n - 1, 7) + 1);
const BASE: Record<number, number> = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11 };
function quality(num: number, st: number): string {
  const s = mod(num - 1, 7) + 1, oct = Math.floor((num - 1) / 7);
  const d = st - (BASE[s] + 12 * oct);
  if (perfectClass(num)) return ({ '-2': 'dd', '-1': 'd', '0': 'J', '1': 'A', '2': 'AA' } as Record<string, string>)[String(d)] ?? `?${d}`;
  return ({ '-3': 'dd', '-2': 'd', '-1': 'm', '0': 'M', '1': 'A', '2': 'AA' } as Record<string, string>)[String(d)] ?? `?${d}`;
}
const Q_FEM: Record<string, string> = { dd: 'doble disminuida', d: 'disminuida', m: 'menor', M: 'mayor', J: 'justa', A: 'aumentada', AA: 'doble aumentada' };
const Q_MASC: Record<string, string> = { dd: 'doble disminuido', d: 'disminuido', m: 'menor', M: 'mayor', J: 'justo', A: 'aumentado', AA: 'doble aumentado' };
function interval(lo: Pt, hi: Pt) { const num = dia(hi) - dia(lo) + 1, st = semis(hi) - semis(lo); return { num, st, q: quality(num, st) }; }
const ivName = (num: number, q: string) => `${ORD[num]} ${num === 1 ? Q_MASC[q] : Q_FEM[q]}`;
function ivFromName(s: string): { num: number; st: number } {
  const m = s.trim().match(/^(\S+)\s+(doble disminuida|doble aumentada|disminuida|aumentada|justa|mayor|menor|justo|disminuido|aumentado)$/);
  if (!m) throw new Error(`intervalo ilegible: «${s}»`);
  const num = ORD.indexOf(m[1]);
  const q = { 'doble disminuida': 'dd', 'doble aumentada': 'AA', disminuida: 'd', disminuido: 'd', aumentada: 'A', aumentado: 'A', justa: 'J', justo: 'J', mayor: 'M', menor: 'm' }[m[2]]!;
  const s7 = mod(num - 1, 7) + 1, oct = Math.floor((num - 1) / 7);
  const base = BASE[s7] + 12 * oct;
  const off = perfectClass(num) ? { dd: -2, d: -1, J: 0, A: 1, AA: 2 }[q as 'J'] : { dd: -3, d: -2, m: -1, M: 0, A: 1, AA: 2 }[q as 'M'];
  return { num, st: base + off! };
}
// Escalas por semitonos desde la tónica (una letra por grado).
const SCALES: Record<string, number[]> = {
  'mayor': [0, 2, 4, 5, 7, 9, 11], 'menor natural': [0, 2, 3, 5, 7, 8, 10], 'menor armónica': [0, 2, 3, 5, 7, 8, 11], 'menor melódica': [0, 2, 3, 5, 7, 9, 11],
  'dórica': [0, 2, 3, 5, 7, 9, 10], 'frigia': [0, 1, 3, 5, 7, 8, 10], 'lidia': [0, 2, 4, 6, 7, 9, 11], 'mixolidia': [0, 2, 4, 5, 7, 9, 10], 'locria': [0, 1, 3, 5, 6, 8, 10],
};
const scaleOf = (t: Pt, kind: string) => SCALES[kind].map((st, i) => move(t, i, st));
// Armaduras: quintas de la tonalidad (positivo = sostenidos).
const FIFTHS_BASE = [0, 2, 4, -1, 1, 3, 5]; // C D E F G A B mayores
const fifthsOf = (t: Pt, minor: boolean) => FIFTHS_BASE[t.l] + 7 * t.a - (minor ? 3 : 0);
const SHARPS = 'FCGDAEB', FLATS = 'BEADGCF';
const signature = (k: number) => k >= 0 ? [...SHARPS.slice(0, k)].map(l => `${l}#`) : [...FLATS.slice(0, -k)].map(l => `${l}b`);
function keyFromFifths(k: number, minor: boolean): Pt {
  // Mayor: C + k quintas; menor: la relativa (3.ª menor abajo).
  let p: Pt = { l: 0, a: 0, o: 4 };
  for (let i = 0; i < Math.abs(k); i++) p = k > 0 ? move(p, 4, 7) : move(p, 3, 5);
  if (minor) p = move(p, -2, -3);
  return { l: p.l, a: p.a };
}
// Acordes: intervalos sobre la fundamental (grados, semitonos).
const CHORDS: Record<string, [number, number][]> = {
  'mayor': [[0, 0], [2, 4], [4, 7]], 'menor': [[0, 0], [2, 3], [4, 7]], 'aumentado': [[0, 0], [2, 4], [4, 8]], 'disminuido': [[0, 0], [2, 3], [4, 6]],
  'séptima de dominante': [[0, 0], [2, 4], [4, 7], [6, 10]], 'séptima mayor': [[0, 0], [2, 4], [4, 7], [6, 11]], 'menor séptima': [[0, 0], [2, 3], [4, 7], [6, 10]],
  'semidisminuido': [[0, 0], [2, 3], [4, 6], [6, 10]], 'séptima disminuida': [[0, 0], [2, 3], [4, 6], [6, 9]], 'menor con séptima mayor': [[0, 0], [2, 3], [4, 7], [6, 11]], 'aumentado con séptima mayor': [[0, 0], [2, 4], [4, 8], [6, 11]],
};
const chordOf = (root: Pt, kind: string) => CHORDS[kind].map(([s, st]) => move(root, s, st));
/** Tipo y fundamental de un acorde (notas en cualquier orden e inversión): se busca la disposición por terceras. */
function analyzeChord(ps: Pt[]): { root: Pt; kind: string; inv: number } | null {
  const uniq = ps.filter((p, i) => ps.findIndex(q => q.l === p.l && q.a === p.a) === i);
  const bass = [...ps].sort((a, b) => dia(a) - dia(b))[0];
  for (const r of uniq) {
    const rel = uniq.map(p => ({ s: mod(p.l - r.l, 7), st: mod(pc(p) - pc(r), 12) })).sort((a, b) => a.s - b.s);
    for (const [kind, f0] of Object.entries(CHORDS)) {
      // En cuatro voces, un acorde de séptima puede omitir la quinta (justa).
      const f = f0.length === 4 && rel.length === 3 && f0[2][1] === 7 ? f0.filter(([s]) => s !== 4) : f0;
      if (f.length !== rel.length) continue;
      if (f.every(([s, st], i) => rel[i].s === s && rel[i].st === mod(st, 12))) {
        const inv = [0, 2, 4, 6].indexOf(mod(bass.l - r.l, 7));
        return { root: { l: r.l, a: r.a }, kind, inv };
      }
    }
  }
  return null;
}
const sameNotes = (a: Pt[], b: Pt[]) => a.length === b.length && a.every((p, i) => p.l === b[i].l && p.a === b[i].a && (p.o === undefined || b[i].o === undefined || p.o === b[i].o));
/** Apila notas hacia arriba (posición cerrada): la primera en la octava `o` y cada una, la más cercana por encima de la anterior (por nombre). */
function stackUp(ps: Pt[], o: number): Pt[] {
  const out: Pt[] = [];
  for (const p of ps) {
    if (!out.length) { out.push({ l: p.l, a: p.a, o }); continue; }
    const prev = dia(out[out.length - 1]);
    let q: Pt = { l: p.l, a: p.a, o: Math.floor(prev / 7) };
    while (dia(q) <= prev) q = { ...q, o: q.o! + 1 };
    out.push(q);
  }
  return out;
}
/** Igual, hacia abajo. */
function stackDown(ps: Pt[], o: number): Pt[] {
  const out: Pt[] = [];
  for (const p of ps) {
    if (!out.length) { out.push({ l: p.l, a: p.a, o }); continue; }
    const prev = dia(out[out.length - 1]);
    let q: Pt = { l: p.l, a: p.a, o: Math.floor(prev / 7) };
    while (dia(q) >= prev) q = { ...q, o: q.o! - 1 };
    out.push(q);
  }
  return out;
}
/** Dónde se escribe cada alteración de la armadura (grabado estándar). */
const KEY_SPOTS: Record<string, { sharps: string[]; flats: string[] }> = {
  treble: { sharps: ['F5', 'C5', 'G5', 'D5', 'A4', 'E5', 'B4'], flats: ['B4', 'E5', 'A4', 'D5', 'G4', 'C5', 'F4'] },
  bass: { sharps: ['F3', 'C3', 'G3', 'D3', 'A2', 'E3', 'B2'], flats: ['B2', 'E3', 'A2', 'D3', 'G2', 'C3', 'F3'] },
};
const octIn = (s: string, re: RegExp) => { const m = s.match(re); if (!m) throw new Error(`sin octava en «${s.slice(0, 80)}»`); return Number(m[m.length - 1]); };
const setKey = (ps: Pt[]) => ps.map(p => name(p, false)).sort().join(' ');

// ── Lectura de lo que ve el alumno ───────────────────────────────────────────
const plain = (t: string) => t.replace(/⟪([^⟫]*)⟫/g, (_, c: string) => c.replace(/(-?\d+)$/, '$1')).replace(/\*\*/g, '').replace(/\$/g, '').replace(/♯/g, '#').replace(/♭/g, 'b').replace(/𝄪/g, '##').replace(/𝄫/g, 'bb').replace(/\s+/g, ' ').trim();
const lbl = (t: string) => plain(t).replace(/\\text\{([^}]*)\}/g, '$1');
const NOTE = '([A-G](?:##|#|bb|b)?-?\\d*)';
const CLEF_BOTTOM_PITCH: Record<string, string> = { treble: 'E4', bass: 'G2', alto: 'F3', tenor: 'D3', soprano: 'C4', mezzo: 'A3', baritone: 'B2', french: 'G4' };
const CLEF_WORD: [RegExp, string][] = [[/clave de sol en primera línea/, 'french'], [/clave de fa en tercera línea/, 'baritone'], [/clave de do en primera línea/, 'soprano'], [/clave de do en segunda línea/, 'mezzo'], [/clave de do en tercera línea/, 'alto'], [/clave de do en cuarta línea/, 'tenor'], [/clave de sol/, 'treble'], [/clave de fa/, 'bass']];
const clefIn = (s: string) => CLEF_WORD.find(([re]) => re.test(s))?.[1];
const staffPos = (p: Pt, clef: string) => dia(p) - dia(pt(CLEF_BOTTOM_PITCH[clef]));
const atPos = (pos: number, clef: string) => fromDia(dia(pt(CLEF_BOTTOM_PITCH[clef])) + pos);
const ORD_F = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta'], ORD_M = ['primer', 'segundo', 'tercer', 'cuarto'];
function posName(pos: number): string {
  if (pos >= 0 && pos <= 8) return pos % 2 === 0 ? `${ORD_F[pos / 2]} línea` : `${ORD_M[(pos - 1) / 2]} espacio`;
  if (pos === -1) return 'espacio bajo la primera línea';
  if (pos === 9) return 'espacio sobre la quinta línea';
  if (pos < 0) { const k = Math.floor(-pos / 2); return -pos % 2 === 0 ? `${ORD_F[k - 1]} línea adicional inferior` : `espacio bajo la ${ORD_F[k - 1]} línea adicional inferior`; }
  const k = Math.floor((pos - 8) / 2);
  return (pos - 8) % 2 === 0 ? `${ORD_F[k - 1]} línea adicional superior` : `espacio sobre la ${ORD_F[k - 1]} línea adicional superior`;
}
/** Notas del pentagrama tal como suenan (con la armadura y las alteraciones del compás ya aplicadas en el código). */
const staffNotes = (sp: StaffSpec) => sp.cols.filter(c => c.n?.length).map(c => c.n!.map(n => ({ ...pt(n.p), s: n.s ?? 0, mark: !!n.mark })));
const keyIn = (s: string) => { const m = s.match(new RegExp(`${NOTE} (mayor|menor)`)); return m ? { t: pt(m[1]), minor: m[2] === 'menor' } : null; };

type Want = { notes: Pt[]; mode?: 'seq' | 'set' | 'chord' } | { choice: string | ((label: string) => boolean) } | { int: number } | { parts: Record<string, Want | 'skip'> } | 'skip';

// Grados romanos con cualidad: I ii iii IV V vi vii° (mayor); i ii° III iv V VI vii° (menor armónica).
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
function romanOf(deg: number, kind: string): string {
  const r = ROMAN[deg];
  switch (kind) {
    case 'mayor': return r; case 'menor': return r.toLowerCase(); case 'disminuido': return `${r.toLowerCase()}°`; case 'aumentado': return `${r}+`;
    case 'séptima de dominante': return `${r}7`; case 'séptima mayor': return `${r}M7`; case 'menor séptima': return `${r.toLowerCase()}7`;
    case 'semidisminuido': return `${r.toLowerCase()}ø7`; case 'séptima disminuida': return `${r.toLowerCase()}°7`; default: return `${r}?${kind}`;
  }
}
const FIG3 = ['', '6', '6/4'], FIG7 = ['7', '6/5', '4/3', '4/2'];
function figured(deg: number, kind: string, inv: number) {
  const base = romanOf(deg, kind);
  if (CHORDS[kind].length === 3) return base + FIG3[inv];
  return base.replace(/7$/, '') + FIG7[inv];
}
/** Escala de la tonalidad para la armonía: en menor, la armónica (sensible). */
const harmonyScale = (t: Pt, minor: boolean) => scaleOf({ ...t, o: 4 }, minor ? 'menor armónica' : 'mayor');
function degreeOfChord(ps: Pt[], key: { t: Pt; minor: boolean }) {
  const an = analyzeChord(ps);
  if (!an) return null;
  const sc = harmonyScale(key.t, key.minor);
  let deg = sc.findIndex(p => p.l === an.root.l && p.a === an.root.a);
  if (deg < 0 && key.minor) deg = scaleOf({ ...key.t, o: 4 }, 'menor natural').findIndex(p => p.l === an.root.l && p.a === an.root.a);
  return { ...an, deg };
}
const FUNC = ['tónica', 'subdominante', '?', 'subdominante', 'dominante', 'tónica', 'dominante'];

// ── Contrapunto (reglas escritas aquí, sin src/core/music) ────────────────────
const simpleNum = (num: number) => num > 8 ? mod(num - 1, 7) + 1 : num;
/** Intervalo armónico entre las dos voces (de la grave a la aguda) y su clase: p8, p5, imp o dis. */
function cpv(above: boolean, cp: Pt, cf: Pt) {
  let lo = above ? cf : cp, hi = above ? cp : cf;
  const cross = dia(hi) < dia(lo) || (dia(hi) === dia(lo) && semis(hi) < semis(lo));
  if (cross) [lo, hi] = [hi, lo];
  const iv = interval(lo, hi), s = simpleNum(iv.num);
  const cls = iv.q === 'J' && (s === 1 || s === 8) ? 'p8' : iv.q === 'J' && s === 5 ? 'p5' : (iv.q === 'M' || iv.q === 'm') && (s === 3 || s === 6) ? 'imp' : 'dis';
  return { ...iv, cross, unison: semis(lo) === semis(hi) && dia(lo) === dia(hi), cls };
}
interface CpM { i: number; bar: number; k: number; strong: boolean; attack: boolean; d?: string; tie?: boolean }
/** Ritmo de un contrapunto florido: por nota, compás, negra del compás en que empieza (0–3), figura y ligadura. */
type Rh5 = { bar: number; q: number; d: string; tie: boolean }[];
/** Momentos: la nota i del contrapunto suena contra el compás `bar`, en la posición k del compás. */
function cpMoments(sp: number, n: number, rh?: Rh5): CpM[] {
  if (sp === 5) {
    const out: CpM[] = [];
    rh!.forEach((a, i) => {
      out.push({ i, bar: a.bar, k: a.q, strong: a.q === 0, attack: true, d: a.d, tie: a.tie });
      if (a.tie) out.push({ i, bar: a.bar + 1, k: 0, strong: true, attack: false, d: 'h' });
    });
    return out.sort((a, b) => a.bar - b.bar || a.k - b.k);
  }
  const L = sp === 1 ? n : sp === 2 ? 2 * n - 1 : sp === 3 ? 4 * n - 3 : n, out: CpM[] = [];
  for (let i = 0; i < L; i++) {
    if (i === L - 1) { out.push({ i, bar: n - 1, k: 0, strong: true, attack: true }); continue; }
    if (sp === 1) out.push({ i, bar: i, k: 0, strong: true, attack: true });
    else if (sp === 2 || sp === 3) { const per = sp === 2 ? 2 : 4; out.push({ i, bar: Math.floor(i / per), k: i % per, strong: i % per === 0, attack: true }); }
    else { out.push({ i, bar: i, k: 1, strong: false, attack: true }); if (i + 1 <= n - 2) out.push({ i, bar: i + 1, k: 0, strong: true, attack: false }); }
  }
  return out.sort((a, b) => a.bar - b.bar || a.k - b.k);
}
const ERR_TXT: Record<string, string> = { par5: 'Quintas paralelas', par8: 'Octavas paralelas', direct: 'Quinta u octava directa', dis: 'Disonancia no permitida', downPar: 'Quintas u octavas en tiempos fuertes', leap: 'Salto prohibido', rep: 'Nota repetida', unison: 'Unísono en medio', cross: 'Cruce de voces', susp: 'Retardo mal resuelto', start: 'Comienzo', end: 'Final', penult: 'Cadencia', len: 'Número de notas' };
/** Faltas del contrapunto, como «Quintas paralelas (compases 3–4)» (compases desde 1). */
function cpFaults(cf: Pt[], cp: Pt[], sp: number, above: boolean, tonic?: Pt, rh?: Rh5): Set<string> {
  const n = cf.length, ms = cpMoments(sp, n, rh), out = new Set<string>();
  if (ms.reduce((a, m) => Math.max(a, m.i), 0) + 1 !== cp.length) { out.add(ERR_TXT.len); return out; }
  const att: CpM[] = []; for (const m of ms) if (m.attack) att[m.i] = m;
  const lab = (c: string, b: number, b2?: number) => out.add(`${ERR_TXT[c]} (${b2 !== undefined && b2 !== b ? `compases ${b + 1}–${b2 + 1}` : `compás ${b + 1}`})`);
  const L = cp.length;
  for (const m of ms) {
    const p = cp[m.i], c = cf[m.bar], v = cpv(above, p, c);
    if (v.cross) lab('cross', m.bar);
    if (v.unison && m.i !== 0 && m.i !== L - 1 && (sp === 1 || sp === 4 || m.strong || (sp === 5 && m.d !== 'q'))) lab('unison', m.bar);
    if (v.cls !== 'dis') continue;
    // Florido: la blanca ligada se prepara consonante y, ligada, es un retardo; el primer tiempo atacado, consonante.
    const held = sp === 4 || (sp === 5 && (!m.attack || !!m.tie));
    if (sp === 1 || (held && m.attack) || (!held && m.strong)) { lab('dis', m.bar); continue; }
    if (held) {
      const r = cp[m.i + 1], rv = cpv(above, r, c);
      if (dia(r) - dia(p) !== -1 || rv.cls === 'dis' || (above && v.num === 2) || (!above && (v.num === 7 || v.num === 14))) lab('susp', m.bar);
      continue;
    }
    const a = dia(p) - dia(cp[m.i - 1]), b = dia(cp[m.i + 1]) - dia(p);
    if (Math.abs(a) === 1 && Math.abs(b) === 1 && a === b) continue;
    const q = sp === 3 || (sp === 5 && m.d === 'q');
    if (q && Math.abs(a) === 1 && a === -b && semis(cp[m.i + 1]) === semis(cp[m.i - 1])) continue;
    if (q && m.k === 1 && a === -1 && b === -2 && m.i + 2 < L && dia(cp[m.i + 2]) - dia(cp[m.i + 1]) === 1) continue;
    lab('dis', m.bar);
  }
  for (let i = 1; i < L; i++) {
    const m1 = att[i - 1], m2 = att[i];
    if (m1.bar !== m2.bar) {
      const v1 = cpv(above, cp[i - 1], cf[m1.bar]), v2 = cpv(above, cp[i], cf[m2.bar]);
      const dCp = Math.sign(semis(cp[i]) - semis(cp[i - 1])), dCf = Math.sign(semis(cf[m2.bar]) - semis(cf[m1.bar]));
      const sync = sp === 4 || (sp === 5 && !!m1.tie);
      if (dCp !== 0 && (v1.cls === 'p5' || v1.cls === 'p8') && v1.cls === v2.cls) { if (sync || dCp === dCf) lab(v1.cls === 'p5' ? 'par5' : 'par8', m1.bar, m2.bar); }
      else if (!sync && dCp !== 0 && dCp === dCf && (v2.cls === 'p5' || v2.cls === 'p8')) lab('direct', m1.bar, m2.bar);
    }
    const x = cp[i - 1], y = cp[i];
    if (semis(x) === semis(y) && dia(x) === dia(y)) { lab('rep', m1.bar, m2.bar); continue; }
    const iv = dia(x) <= dia(y) ? interval(x, y) : interval(y, x), up = dia(y) > dia(x);
    if (!['J', 'M', 'm'].includes(iv.q) || iv.num === 7 || iv.num > 8 || (iv.num === 6 && (iv.q === 'M' || !up))) lab('leap', m1.bar, m2.bar);
  }
  if (sp === 2) for (let b = 1; b < n - 1; b++) {
    const v1 = cpv(above, cp[2 * b - 2], cf[b - 1]), v2 = cpv(above, cp[2 * b], cf[b]);
    if ((v1.cls === 'p5' || v1.cls === 'p8') && v1.cls === v2.cls && semis(cp[2 * b - 2]) !== semis(cp[2 * b])) lab('downPar', b - 1, b);
  }
  if (sp === 5) for (let b = 1; b < n - 1; b++) {
    const x = ms.find(m => m.bar === b - 1 && m.k === 0 && m.attack), y = ms.find(m => m.bar === b && m.k === 0 && m.attack);
    if (!x || !y || x.d !== 'h') continue;
    const v1 = cpv(above, cp[x.i], cf[b - 1]), v2 = cpv(above, cp[y.i], cf[b]);
    if ((v1.cls === 'p5' || v1.cls === 'p8') && v1.cls === v2.cls && semis(cp[x.i]) !== semis(cp[y.i])) lab('downPar', b - 1, b);
  }
  if (tonic) {
    const v0 = cpv(above, cp[0], cf[att[0].bar]);
    if (v0.cross || !(v0.cls === 'p8' || (above && v0.cls === 'p5'))) lab('start', att[0].bar);
    if (mod(pc(tonic) - pc(cp[L - 2]), 12) !== 1 || mod(tonic.l - cp[L - 2].l, 7) !== 1) lab('penult', n - 2);
    if (pc(cp[L - 1]) !== pc(tonic) || cpv(above, cp[L - 1], cf[n - 1]).cls !== 'p8' || dia(cp[L - 1]) - dia(cp[L - 2]) !== 1) lab('end', n - 1);
  }
  return out;
}
/** Lee el sistema de dos pentagramas de un contrapunto: cantus por compás y notas del contrapunto. */
function readCp(sp: StaffSpec, above: boolean) {
  const cpS = above ? 0 : 1, cfS = above ? 1 : 0;
  const cf: Pt[] = [], cfMark: boolean[] = [];
  const cp: { p: Pt; bar: number; k: number; q: number; d: string; cont: boolean; tie: boolean; mark: boolean }[] = [];
  const QV: Record<string, number> = { w: 4, h: 2, q: 1 };
  let bar = 0, k = 0, q = 0, tieOpen = false, ask: { bar: number; k: number } | null = null;
  for (const c of sp.cols) {
    if (c.bar) { if (cf.length) { bar++; k = 0; q = 0; } continue; }
    // Figura del contrapunto en esta columna: la de su nota (o la de la columna); el cantus lleva su propia redonda.
    let cd = c.dur ?? 'w';
    for (const nt of c.n ?? []) {
      if ((nt.s ?? 0) === cfS) { cf[bar] = pt(nt.p); cfMark[bar] = !!nt.mark; }
      else if ((nt.s ?? 0) === cpS) { cd = nt.d ?? c.dur ?? 'w'; cp.push({ p: pt(nt.p), bar, k, q, d: cd, cont: tieOpen, tie: !!nt.tie, mark: !!nt.mark }); tieOpen = !!nt.tie; }
    }
    if (c.label === '?') ask = { bar, k };
    k++; q += QV[cd] ?? 4;
  }
  // Ritmo de la 5.ª especie: los ataques (sin las continuaciones de las ligaduras).
  const rh: Rh5 = cp.filter(x => !x.cont).map(x => ({ bar: x.bar, q: x.q, d: x.d, tie: x.tie }));
  return { cf, cfMark, cp, ask, rh };
}
const motionName = (a1: Pt, a2: Pt, b1: Pt, b2: Pt, above: boolean) => {
  const da = Math.sign(semis(a2) - semis(a1)), db = Math.sign(semis(b2) - semis(b1));
  if (da === 0 || db === 0) return 'oblicuo';
  if (da !== db) return 'contrario';
  return cpv(above, a1, b1).num === cpv(above, a2, b2).num ? 'paralelo' : 'directo';
};
const SPN = ['', 'primera', 'segunda', 'tercera', 'cuarta', 'quinta'];
/** Ritmo florido leído del enunciado: «1: silencio de blanca, blanca ligada al compás siguiente; 2: (la blanca ligada), dos negras; …». */
function rhythmIn(P: string, n: number): Rh5 {
  const m = P.match(/compás por compás: (.*?)\. Son/);
  if (!m) throw new Error('sin ritmo en el enunciado');
  const bars = m[1].split(/; (?=\d+: )/).map(x => x.replace(/^\d+: /, ''));
  if (bars.length !== n) throw new Error(`ritmo de ${bars.length} compases para ${n}`);
  const out: Rh5 = [];
  bars.forEach((txt, b) => {
    let q = 0;
    for (const w of txt.split(', ')) {
      const put = (d: string, tie = false) => { out.push({ bar: b, q, d, tie }); q += d === 'q' ? 1 : d === 'h' ? 2 : 4; };
      if (w === 'silencio de blanca' || w === '(la blanca ligada)') q += 2;
      else if (w === 'blanca ligada al compás siguiente') put('h', true);
      else if (w === 'blanca') put('h');
      else if (w === 'dos blancas') { put('h'); put('h'); }
      else if (w === 'negra') put('q');
      else if (w === 'dos negras') { put('q'); put('q'); }
      else if (w === 'cuatro negras') { for (let j = 0; j < 4; j++) put('q'); }
      else if (w === 'redonda') put('w');
      else throw new Error(`figura desconocida «${w}»`);
    }
    if (q !== 4) throw new Error(`el compás ${b + 1} del ritmo suma ${q} negras`);
    if (b > 0 && out.some(a => a.bar === b - 1 && a.tie) !== /^\(la blanca ligada\)/.test(txt)) throw new Error(`ligadura sin continuación en el compás ${b + 1}`);
  });
  return out;
}
const speciesIn = (P: string) => SPN.findIndex((w, i) => i > 0 && new RegExp(`${w} especie`).test(P));
const sideIn = (P: string) => !/abajo del cantus|contrapunto abajo/.test(P);
function tonicIn(P: string): Pt { const m = P.match(/en ([A-G](?:#|b)?) (mayor|menor)/)!; return pt(m[1]); }

// ── Oráculos por tipo ────────────────────────────────────────────────────────

// ── Bajo cifrado (independiente de src/core/music/figured.ts) ───────────────
// Cifrado: números = intervalos diatónicos sobre el bajo, con la armadura; alteración junto a un número = esa
// nota; alteración sola = la 3.ª. Abreviaturas: (nada) 5/3, 6 = 6/3, 7 = 7/5/3, 6/5 = 6/5/3, 4/3 = 6/4/3, 4/2 = 6/4/2.
const SIGN_A: Record<string, number> = { '♯': 1, '♭': -1, '♮': 0, '𝄪': 2, '𝄫': -2 };
function figNotes(bass: Pt, fig: string[], k: number): Pt[] {
  const acc = new Map<number, number>();
  const shown: number[] = [];
  for (const s of fig) {
    const m = s.match(/^([♯♭♮𝄪𝄫]?)(\d*)$/u);
    if (!m) throw new Error(`cifra ilegible «${s}»`);
    const n = m[2] ? Number(m[2]) : 3;
    if (m[2]) shown.push(n);
    if (m[1]) acc.set(n, SIGN_A[m[1]]);
  }
  const has = (n: number) => shown.includes(n);
  if (shown.some(n => ![2, 3, 4, 5, 6, 7].includes(n))) throw new Error(`cifrado desconocido ${fig.join('/')}`);
  const full = has(2) ? [2, 4, 6] : has(7) ? [3, 5, 7] : has(4) && has(3) ? [3, 4, 6] : has(6) && has(5) ? [3, 5, 6] : has(6) && has(4) ? [4, 6] : has(6) ? [3, 6] : [3, 5];
  const sig = signature(k);
  return full.map(n => {
    const l = mod(bass.l + n - 1, 7);
    const s0 = sig.find(x => x[0] === LET[l]);
    return { l, a: acc.has(n) ? acc.get(n)! : s0 ? (s0[1] === '#' ? 1 : -1) : 0 };
  });
}
const samePcName = (a: Pt, b: Pt) => a.l === b.l && a.a === b.a;
interface FbC { notes: Pt[]; root: Pt; kind: string; inv: number; deg: number; lt?: Pt; sev?: Pt; tonic?: boolean; dbl3?: boolean }
/** Acordes del bajo cifrado y su papel (sensible, séptima, resolución) desde la tonalidad. */
function fbRead(bass: Pt[], figs: string[][], k: number, tonic: Pt, minor: boolean): FbC[] {
  const sig = signature(k);
  const inKey = (p: Pt) => { const s0 = sig.find(x => x[0] === LET[p.l]); const a0 = s0 ? (s0[1] === '#' ? 1 : -1) : 0; const d = mod(p.l - tonic.l, 7); return p.a === a0 || (minor && (d === 5 || d === 6) && p.a === a0 + 1); };
  const lt: Pt = move(tonic, 6, 11);
  const cs: FbC[] = bass.map((b, i) => {
    const ns = [{ l: b.l, a: b.a, o: 2 }, ...figNotes(b, figs[i], k).map((p, j) => ({ ...p, o: 3 + j }))];
    const an = analyzeChord(ns);
    if (!an) throw new Error(`el cifrado ${figs[i].join('/')} sobre ${name(b)} no da un acorde`);
    const all = chordOf(an.root, an.kind);
    return { notes: all, root: an.root, kind: an.kind, inv: an.inv, deg: mod(an.root.l - tonic.l, 7), ...(all.length === 4 ? { sev: all[3] } : {}) };
  });
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i], nx = cs[i + 1];
    const domT = c.kind === 'mayor' || c.kind === 'séptima de dominante', dimT = ['disminuido', 'séptima disminuida', 'semidisminuido'].includes(c.kind);
    const foreign = c.notes.some(p => !inKey(p));
    const res = nx && (domT ? mod(pc(c.root) - pc(nx.root), 12) === 7 : dimT ? mod(pc(nx.root) - pc(c.root), 12) === 1 : false);
    if (foreign && res && !(domT && c.deg === 4) && !(dimT && c.deg === 6)) { c.lt = domT ? c.notes[1] : c.notes[0]; nx.tonic = true; continue; }
    if ((c.deg === 4 || c.deg === 6) && c.notes.some(p => samePcName(p, lt))) c.lt = lt;
    if (c.deg === 0 || c.deg === 5) c.tonic = true;
  }
  for (let i = 1; i < cs.length; i++) if (cs[i].deg === 5 && cs[i].kind === 'mayor' && cs[i - 1].deg === 4) cs[i].dbl3 = true;
  return cs;
}
/** Faltas de una realización (voces de abajo arriba): código y acorde (en un enlace, el de llegada). */
function fbFaults(cs: FbC[], vs: Pt[][]): { code: string; chord: number }[] {
  const out: { code: string; chord: number }[] = [];
  const R = [[0, 0], [48, 67], [55, 74], [60, 81]];
  const bad = new Set<number>();
  vs.forEach((v, i) => {
    const c = cs[i];
    for (let j = 1; j < 4; j++) if (semis(v[j]) < R[j][0] || semis(v[j]) > R[j][1]) out.push({ code: 'range', chord: i });
    if (semis(v[1]) <= semis(v[0])) out.push({ code: 'order', chord: i });
    if (v.slice(1).some(p => !c.notes.some(q => samePcName(p, q)))) { out.push({ code: 'foreign', chord: i }); bad.add(i); return; }
    const cnt = c.notes.map(q => v.filter(p => samePcName(p, q)).length);
    const sev = c.notes.length === 4;
    cnt.forEach((x, m) => {
      if (x) return;
      const fifthOk = m === 2 && (sev ? cnt[0] === 2 && ['séptima de dominante', 'séptima mayor', 'menor séptima', 'menor con séptima mayor'].includes(c.kind) : c.inv === 0 && cnt[0] === 3 && (c.kind === 'mayor' || c.kind === 'menor'));
      if (!fifthOk) out.push({ code: 'missing', chord: i });
    });
    if (c.lt && v.filter(p => samePcName(p, c.lt!)).length > 1) out.push({ code: 'dblLT', chord: i });
    if (sev && cnt[3] > 1) out.push({ code: 'dbl7', chord: i });
    if (!sev && c.inv === 2 && cnt[2] < 2) out.push({ code: 'dbl64', chord: i });
    if (!sev && c.inv === 0 && c.kind === 'mayor' && cnt[1] > 1 && !c.dbl3 && !(c.lt && samePcName(c.notes[1], c.lt))) out.push({ code: 'dbl3', chord: i });
    if (semis(v[3]) - semis(v[2]) > 12 || semis(v[2]) - semis(v[1]) > 12) out.push({ code: 'spacing', chord: i });
  });
  for (let i = 0; i + 1 < vs.length; i++) {
    if (bad.has(i) || bad.has(i + 1)) continue;
    const a = vs[i], b = vs[i + 1], ca = cs[i], cb = cs[i + 1];
    let outerPar = false;
    for (let x = 0; x < 4; x++) for (let y = x + 1; y < 4; y++) {
      const mx = semis(b[x]) - semis(a[x]), my = semis(b[y]) - semis(a[y]);
      if (!mx || !my) continue;
      const i1 = semis(a[y]) - semis(a[x]), i2 = semis(b[y]) - semis(b[x]);
      const sameDir = Math.sign(mx) === Math.sign(my);
      if (mod(i1, 12) === 7 && mod(i2, 12) === 7 && i1 > 0 && i2 > 0) { out.push({ code: sameDir ? 'par5' : 'con58', chord: i + 1 }); if (x === 0 && y === 3) outerPar = true; }
      if (mod(i1, 12) === 0 && mod(i2, 12) === 0) { out.push({ code: sameDir ? 'par8' : 'con58', chord: i + 1 }); if (x === 0 && y === 3) outerPar = true; }
    }
    const db = semis(b[0]) - semis(a[0]), ds = semis(b[3]) - semis(a[3]), outer = mod(semis(b[3]) - semis(b[0]), 12);
    if (db * ds > 0 && (outer === 7 || outer === 0) && Math.abs(ds) > 2 && !outerPar) out.push({ code: 'direct', chord: i + 1 });
    if (cb.tonic) {
      if (ca.lt) for (const x of [0, 3]) if (samePcName(a[x], ca.lt) && semis(b[x]) - semis(a[x]) !== 1) out.push({ code: 'lt', chord: i + 1 });
      if (ca.sev) for (let x = 0; x < 4; x++) if (samePcName(a[x], ca.sev)) { const d = semis(b[x]) - semis(a[x]); if (d !== -1 && d !== -2) out.push({ code: 'seventh', chord: i + 1 }); }
    }
    for (let x = 0; x < 4; x++) { const d = semis(b[x]) - semis(a[x]), st = dia(b[x]) - dia(a[x]); if (Math.abs(d) === 3 && Math.abs(st) === 1) out.push({ code: 'aug2', chord: i + 1 }); }
    for (let x = 1; x < 4; x++) if (Math.abs(semis(b[x]) - semis(a[x])) > 12) out.push({ code: 'leap', chord: i + 1 });
  }
  return out;
}
const FB_STAT: Record<string, number> = {};
const FB_ERR_LABEL: Record<string, string> = {
  foreign: 'Nota que no pide el cifrado', missing: 'Falta una nota del acorde', par5: 'Quintas paralelas', par8: 'Octavas paralelas',
  direct: 'Quinta u octava directa', dbl3: 'Tercera mayor duplicada', spacing: 'Voces demasiado separadas', dblLT: 'Sensible duplicada',
  lt: 'Sensible sin resolver', dbl64: 'Seis-cuatro sin duplicar el bajo', seventh: 'Séptima sin resolver',
};
/** Lee el sistema del bajo cifrado: por columna, el bajo (la nota más grave del pentagrama de fa), las voces y el cifrado. */
function readFb(sp: StaffSpec) {
  return sp.cols.filter(c => c.n?.length).map(c => {
    const ns = c.n!.map(n => ({ ...pt(n.p), s: n.s ?? 0, mark: !!n.mark }));
    const sorted = [...ns].sort((a, b) => semis(a) - semis(b));
    return { voices: sorted as Pt[], bass: sorted[0], mark: sorted[0].mark, fig: c.fig ?? [], num: c.label };
  });
}

function oracle(ex: Exercise, id: string): Want {
  const P = plain(ex.prompt);
  const sp = ex.staff;
  const cols = sp ? staffNotes(sp) : [];
  const flat = cols.flat();
  switch (id) {
    case 'ml-name': return { notes: flat.map(p => ({ l: p.l, a: p.a, ...(/octava/.test(P) ? { o: p.o } : {}) })), mode: 'seq' };
    case 'ml-pos': { const m = P.match(new RegExp(`se escribe ${NOTE} en (.*?)\\?`))!; return { choice: posName(staffPos(pt(m[1]), clefIn(m[2])!)) }; }
    case 'ml-clefs': {
      const from = sp!.clefs[0];
      const to = clefIn(P.split(/se pone la |sonido.*? en /)[1] ?? '')!;
      if (/qué notas? se lee/.test(P)) return { notes: flat.map(p => { const q = atPos(staffPos(p, from), to); return /octava/.test(P) ? { l: q.l, a: p.a, o: q.o } : { l: q.l, a: p.a }; }), mode: 'seq' };
      return { choice: posName(staffPos(flat[0], to)) };
    }
    case 'ml-index': {
      const p = flat[0];
      if (/Helmholtz/.test(P)) return { choice: p.o! <= 2 ? (p.o === 2 ? LET[p.l] : `${LET[p.l]}${'₁₂₃'[1 - p.o!]}`) : LET[p.l].toLowerCase() + '′'.repeat(p.o! - 3) };
      return { int: /franco-belga/.test(P) ? p.o! - 1 : p.o! };
    }
    case 'mr-value': {
      const V: Record<string, number> = { redonda: 64, blanca: 32, negra: 16, corchea: 8, semicorchea: 4, fusa: 2, semifusa: 1 };
      const PL: Record<string, string> = { redondas: 'redonda', blancas: 'blanca', negras: 'negra', corcheas: 'corchea', semicorcheas: 'semicorchea', fusas: 'fusa', semifusas: 'semifusa' };
      const val = (s: string) => { const m = s.trim().match(/^una (\w+)( con puntillo| con doble puntillo)?$/)!; const b = V[m[1]]; return m[2] === ' con puntillo' ? b * 1.5 : m[2] ? b * 1.75 : b; };
      // Grupos irregulares: n figuras en el tiempo de m (de la misma figura).
      const t = P.match(/En un \w+ de (\w+) se tocan (\d+) \w+ en el tiempo de (\d+)\. ¿Cuántas (\w+) dura cada nota/);
      if (t) return { int: (V[PL[t[1]]] * Number(t[3])) / Number(t[2]) / V[PL[t[4]]] };
      const t2 = P.match(/Un \w+ de (\w+) \((\d+) \w+ en el tiempo de (\d+)\) completo, ¿cuántas (\w+) dura\?/);
      if (t2) return { int: (V[PL[t2[1]]] * Number(t2[3])) / V[PL[t2[4]]] };
      const m = P.match(/¿Cuántas (\w+) duran lo mismo que (.*)\?/)!;
      const total = m[2].split(' ligada a ').reduce((s, x) => s + val(x), 0);
      return { int: total / V[PL[m[1]]] };
    }
    case 'mr-meter': {
      const [n, d] = P.match(/compás de (\d+)\/(\d+)/)!.slice(1).map(Number);
      const compound = n % 3 === 0 && n > 3;
      const beats = compound ? n / 3 : n;
      const FIG: Record<number, string> = { 1: 'redonda', 2: 'blanca', 4: 'negra', 8: 'corchea', 16: 'semicorchea' };
      const unit = compound ? `${FIG[d / 2]} con puntillo` : FIG[d];
      const whole = n / d; // en redondas
      const UNIT_BAR: Record<string, string> = { '0.1875': 'corchea con puntillo', '0.125': 'corchea', '0.5': 'blanca', '0.75': 'blanca con puntillo', '1': 'redonda', '1.5': 'redonda con puntillo', '0.375': 'negra con puntillo', '0.25': 'negra', '1.125': '?', '2': 'cuadrada' };
      const parts: Record<string, Want> = {};
      for (const pr of (ex.answer as Extract<AnswerSpec, { kind: 'proof' }>).parts) {
        const q = plain(pr.prompt);
        if (/número de tiempos/.test(q)) parts[pr.key] = { choice: ({ 2: 'binario', 3: 'ternario', 4: 'cuaternario' } as Record<number, string>)[beats] ?? `${beats}` };
        else if (/subdivisión/.test(q)) parts[pr.key] = { choice: compound ? 'compuesto' : 'simple' };
        else if (/unidad de tiempo/.test(q)) parts[pr.key] = { choice: unit };
        else if (/unidad de compás/.test(q)) parts[pr.key] = { choice: UNIT_BAR[String(whole)] ?? `?${whole}` };
      }
      return { parts };
    }
    case 'mr-complete': {
      const [n, d] = P.match(/compás de (\d+)\/(\d+)/)!.slice(1).map(Number);
      const V: Record<string, number> = { w: 64, h: 32, q: 16, '8': 8, '16': 4, '32': 2 };
      const used = sp!.cols.filter(c => !c.bar && (c.n?.length || c.rest)).reduce((s, c) => s + V[c.dur ?? 'w'] * (c.dots === 2 ? 1.75 : c.dots ? 1.5 : 1), 0);
      const miss = (64 * n) / d - used;
      const NAME: Record<number, string> = { 64: 'redonda', 32: 'blanca', 16: 'negra', 8: 'corchea', 4: 'semicorchea', 2: 'fusa' };
      for (const [v, nm] of Object.entries(NAME)) { const b = Number(v); if (miss === b) return { choice: nm }; if (miss === b * 1.5) return { choice: `${nm} con puntillo` }; if (miss === b * 1.75) return { choice: `${nm} con doble puntillo` }; }
      return { choice: `?${miss}` };
    }
    case 'mi-name': {
      const [a, b] = flat.length === 2 ? flat : [flat[0], flat[1]];
      const [lo, hi] = dia(a) <= dia(b) ? [a, b] : [b, a];
      const iv = interval(lo, hi);
      return { choice: (l: string) => l.startsWith(`${ivName(iv.num, iv.q)} (`) };
    }
    case 'mi-build': {
      const m = P.match(new RegExp(`una (.+?) por (encima|debajo) de ${NOTE}`))!;
      const iv = ivFromName(m[1]), p = pt(m[3]);
      return { notes: [m[2] === 'encima' ? move(p, iv.num - 1, iv.st) : move(p, -(iv.num - 1), -iv.st)], mode: 'seq' };
    }
    case 'mi-invert': {
      const [lo, hi] = [...flat].sort((a, b) => dia(a) - dia(b));
      const iv = interval(lo, hi);
      const simpleNum = mod(iv.num - 1, 7) + 1 + (iv.num > 1 && mod(iv.num - 1, 7) === 0 ? 7 : 0);
      const sSt = iv.st - 12 * Math.floor((iv.num - 1) / 7) + (simpleNum === 8 ? 12 : 0);
      const simpleQ = quality(simpleNum, sSt);
      const invNum = 9 - simpleNum, invSt = 12 - sSt;
      const parts: Record<string, Want> = {};
      for (const pr of (ex.answer as Extract<AnswerSpec, { kind: 'proof' }>).parts) {
        const q = plain(pr.prompt);
        if (/inversión de este intervalo/.test(q)) parts[pr.key] = { choice: (l: string) => l.startsWith(`${ivName(invNum, quality(invNum, invSt))} (`) };
        else if (/semitonos tiene la inversión/.test(q)) parts[pr.key] = { int: invSt };
        else if (/semitonos tiene el intervalo compuesto/.test(q)) parts[pr.key] = { int: iv.st };
        else if (/suena igual/.test(q)) parts[pr.key] = { choice: (l: string) => { const m = l.match(/^(.+?) \(/); if (!m) return false; const x = ivFromName(m[1]); return x.st === sSt && x.num !== simpleNum; } };
        else if (/intervalo simple equivalente/.test(q)) parts[pr.key] = { choice: (l: string) => l.startsWith(`${ivName(simpleNum, simpleQ)} (`) };
        else if (/original es/.test(q)) {
          const s = simpleNum, Q = simpleQ;
          parts[pr.key] = { choice: (s === 1 || s === 8 || s === 5) && Q === 'J' ? 'consonancia perfecta' : (s === 3 || s === 6) && (Q === 'M' || Q === 'm') ? 'consonancia imperfecta' : s === 4 && Q === 'J' ? (l: string) => l.startsWith('consonancia perfecta (la 4.ª justa') : 'disonancia' };
        } else if (/suena igual/.test(q)) parts[pr.key] = { choice: (l: string) => { const m = l.match(/^(.+?) \(/); if (!m) return false; const x = ivFromName(m[1]); return x.st === sSt && x.num !== simpleNum; } };
        else parts[pr.key] = 'skip' as never;
      }
      return { parts };
    }
    case 'me-build': {
      const m = P.match(new RegExp(`escala de ${NOTE} (.+?)(?: \\(modo\\))?,`))!;
      const t = { ...pt(m[1]), o: 4 };
      const kind = m[2];
      const o = octIn(P, new RegExp(`desde ${NOTE.replace('-?\\d*', '')}(-?\\d+)`));
      if (/descendente/.test(P)) {
        // Melódica descendente = natural, de la tónica aguda a la grave.
        const nat = scaleOf(t, 'menor natural');
        return { notes: stackDown([t, ...nat.slice(1).reverse(), t], o), mode: 'seq' };
      }
      return { notes: stackUp(scaleOf(t, kind), o), mode: 'seq' };
    }
    case 'me-identify': {
      const t = flat[0];
      const rel = flat.map(p => mod(semis(p) - semis(t), 12));
      const kind = Object.entries(SCALES).find(([, v]) => v.every((x, i) => x === rel[i]))?.[0];
      return { choice: (l: string) => l === `${pretty(t)} ${kind}` || l === `${pretty(t)} ${kind} (modo)` };
    }
    case 'me-degree': {
      const k = keyIn(P)!;
      const kind = !k.minor ? 'mayor' : /armónica/.test(P) ? 'menor armónica' : /melódica/.test(P) ? 'menor melódica' : 'menor natural';
      const sc = scaleOf({ ...k.t, o: 4 }, kind);
      const DEG = ['tónica', 'supertónica', 'mediante', 'subdominante', 'dominante', 'superdominante'];
      const q = P.match(new RegExp(`qué grado es ${NOTE}\\?`));
      if (q) {
        const p = pt(q[1]); const d = sc.findIndex(x => x.l === p.l && x.a === p.a);
        const nm = d === 6 ? (mod(semis(sc[0]) + 12 - semis(sc[6]), 12) === 1 ? 'sensible' : 'subtónica') : DEG[d];
        return { choice: `${ROMAN[d]} (${nm})` };
      }
      const m = P.match(/grado (I|II|III|IV|V|VI|VII)\)/)!;
      const o = octIn(P, new RegExp(`empieza en ${NOTE.replace('-?\\d*', '')}(-?\\d+)`));
      return { notes: [stackUp(sc, o)[ROMAN.indexOf(m[1])]], mode: 'seq' };
    }
    case 'mk-read': {
      const k = sp!.key ?? 0;
      return { choice: `${pretty(keyFromFifths(k, false))} mayor / ${pretty(keyFromFifths(k, true))} menor` };
    }
    case 'mk-write': {
      const k = keyIn(P)!, f = fifthsOf(k.t, k.minor), spots = KEY_SPOTS[clefIn(P)!];
      return { notes: signature(f).map((s, i) => ({ ...pt(s), o: pt((f >= 0 ? spots.sharps : spots.flats)[i]).o })), mode: 'seq' };
    }
    case 'mk-related': {
      const k = keyIn(P)!;
      const f = fifthsOf(k.t, k.minor);
      const res = (t: Pt, minor: boolean) => `${pretty(t)} ${minor ? 'menor' : 'mayor'}`;
      if (/relativa/.test(P)) return { choice: res(keyFromFifths(f, !k.minor), !k.minor) };
      if (/homónima/.test(P)) return { choice: res(k.t, !k.minor) };
      if (/vecina de la subdominante/.test(P)) return { choice: res(keyFromFifths(f - 1, k.minor), k.minor) };
      if (/vecina de la dominante/.test(P)) return { choice: res(keyFromFifths(f + 1, k.minor), k.minor) };
      if (/enarmónica/.test(P)) { const e = f > 0 ? f - 12 : f + 12; return { choice: res(keyFromFifths(e, k.minor), k.minor) }; }
      if (/no es vecina/.test(P)) {
        const vec = [res(keyFromFifths(f, !k.minor), !k.minor), ...[f - 1, f + 1].flatMap(x => [res(keyFromFifths(x, k.minor), k.minor), res(keyFromFifths(x, !k.minor), !k.minor)])];
        return { choice: (l: string) => !vec.includes(l) };
      }
      return 'skip';
    }
    case 'ma-quality': {
      const an = analyzeChord(flat)!;
      return { choice: an.kind };
    }
    case 'ma-build': {
      const m = P.match(new RegExp(`acorde de ${NOTE} (.+?) en (estado fundamental|primera inversión|segunda inversión|tercera inversión)`))!;
      const ch = chordOf({ ...pt(m[1]), o: 4 }, m[2]);
      const inv = ['estado fundamental', 'primera inversión', 'segunda inversión', 'tercera inversión'].indexOf(m[3]);
      // Posición cerrada desde el bajo: la nota de la inversión y, encima, las demás en su orden.
      return { notes: stackUp([...ch.slice(inv), ...ch.slice(0, inv)], octIn(P, /bajo en la octava (-?\d+)/)), mode: 'set' };
    }
    case 'ma-inv': {
      const an = analyzeChord(flat)!;
      const parts: Record<string, Want> = {};
      for (const pr of (ex.answer as Extract<AnswerSpec, { kind: 'proof' }>).parts) {
        const q = plain(pr.prompt);
        if (/fundamental/.test(q)) parts[pr.key] = { choice: pretty(an.root) };
        else if (/estado/.test(q)) parts[pr.key] = { choice: ['estado fundamental', 'primera inversión', 'segunda inversión', 'tercera inversión'][an.inv] };
        else if (/cifrado/.test(q)) parts[pr.key] = { choice: (CHORDS[an.kind].length === 3 ? ['5/3', '6', '6/4'] : ['7', '6/5', '4/3', '4/2'])[an.inv] };
      }
      return { parts };
    }
    case 'ma-degree': {
      const k = keyIn(P)!;
      const m = P.match(/acorde del grado (\S+) en estado fundamental/);
      if (m) {
        const r = m[1];
        const deg = ROMAN.indexOf(r.replace(/[°ø+]|M?7$/g, '').toUpperCase());
        const sc = harmonyScale(k.t, k.minor);
        const ps = [0, 2, 4, ...(/7$/.test(r) ? [6] : [])].map(i => sc[(deg + i) % 7]);
        return { notes: stackUp(ps, octIn(P, /fundamental en la octava (-?\d+)/)), mode: 'set' };
      }
      const d = degreeOfChord(flat, k)!;
      return { choice: romanOf(d.deg, d.kind) };
    }
    case 'mh-func': {
      const k = keyIn(P)!;
      const d = degreeOfChord(flat, k)!;
      const parts: Record<string, Want> = {};
      for (const pr of (ex.answer as Extract<AnswerSpec, { kind: 'proof' }>).parts) {
        const q = plain(pr.prompt);
        if (/grado/.test(q)) parts[pr.key] = { choice: figured(d.deg, d.kind, d.inv) };
        else if (/función/.test(q)) parts[pr.key] = d.deg === 2 ? 'skip' : { choice: FUNC[d.deg] };
        else if (/especie/.test(q)) parts[pr.key] = { choice: d.kind };
        else parts[pr.key] = 'skip';
      }
      return { parts };
    }
    case 'mh-cad': case 'mo-cad': {
      const k = keyIn(P)!;
      const chords = id === 'mh-cad' ? cols : (ex.audio!.events.map(e => e.p.map(pt)));
      const ds = chords.map(c => degreeOfChord(c, k));
      const [a, b] = ds.slice(-2);
      if (!a || !b) return 'skip';
      const sop = (c: Pt[]) => [...c].sort((x, y) => dia(y) - dia(x))[0];
      const bas = (c: Pt[]) => [...c].sort((x, y) => dia(x) - dia(y))[0];
      const last = chords[chords.length - 1], tonic = harmonyScale(k.t, k.minor)[0];
      let cad: string;
      if (b.deg === 4) cad = a.deg === 3 && a.inv === 1 && k.minor ? 'frigia' : 'semicadencia';
      else if (a.deg === 4 && b.deg === 5) cad = 'rota (deceptiva)';
      else if (a.deg === 3 && b.deg === 0) cad = 'plagal';
      else if (a.deg === 6 && b.deg === 0) cad = 'auténtica imperfecta';
      else if (a.deg === 4 && b.deg === 0) {
        const perfect = a.inv === 0 && b.inv === 0 && sop(last).l === tonic.l && sop(last).a === tonic.a;
        cad = id === 'mo-cad' && ex.difficulty <= 2 ? 'auténtica (V-I)' : perfect ? 'auténtica perfecta' : 'auténtica imperfecta';
        void bas;
      } else cad = `?${a.deg}-${b.deg}`;
      return { choice: cad };
    }
    case 'mh-sec': {
      const k = keyIn(P)!;
      const sc = harmonyScale(k.t, k.minor);
      const nat = k.minor ? scaleOf({ ...k.t, o: 4 }, 'menor natural') : sc;
      // El V de una tonalidad menor es mayor (escala armónica); los demás grados, de la menor natural.
      const degName = (deg: number) => { const r = ROMAN[deg]; const an = analyzeChord([0, 2, 4].map(i => (deg === 4 ? sc : nat)[(deg + i) % 7]))!; return an.kind === 'menor' ? r.toLowerCase() : an.kind === 'disminuido' ? `${r.toLowerCase()}°` : r; };
      const w = P.match(/escribe las notas del (V7?|vii°7?|viiø7)\/(\S+?) en estado fundamental/);
      if (w) {
        const deg = ROMAN.indexOf(w[2].toUpperCase().replace('°', ''));
        const target = nat[deg];
        const root = w[1].startsWith('V') ? move({ ...target, o: 4 }, 4, 7) : move({ ...target, o: 4 }, -1, -1);
        const kind = w[1] === 'V' ? 'mayor' : w[1] === 'V7' ? 'séptima de dominante' : w[1] === 'vii°' ? 'disminuido' : w[1] === 'viiø7' ? 'semidisminuido' : 'séptima disminuida';
        return { notes: stackUp(chordOf(root, kind), octIn(P, /fundamental en la octava (-?\d+)/)), mode: 'set' };
      }
      const ps = /suena/.test(P) ? P.match(/\(([^)]*)\)/)![1].split(', ').map(pt) : flat;
      const an = analyzeChord(ps)!;
      const resolveTo = ['mayor', 'séptima de dominante'].includes(an.kind) ? move({ ...an.root, o: 4 }, 3, 5) : move({ ...an.root, o: 4 }, 1, 1);
      const deg = nat.findIndex(p => p.l === resolveTo.l && p.a === resolveTo.a);
      if (deg < 0) return { choice: `? resuelve a ${name(resolveTo, false)}, fuera de la tonalidad` };
      const fn = ({ mayor: 'V', 'séptima de dominante': 'V7', disminuido: 'vii°', 'séptima disminuida': 'vii°7', semidisminuido: 'viiø7' } as Record<string, string>)[an.kind];
      if (/resuelve/.test(P)) return { choice: (l: string) => l.endsWith(`(${degName(deg)})`) && l.startsWith(pretty(resolveTo)) };
      return { choice: `${fn}/${degName(deg)}` };
    }
    case 'mh-chrom': {
      const k = keyIn(P)!;
      const t = { ...k.t, o: 4 };
      const n6 = [move(t, 3, 5), move(t, 5, k.minor ? 8 : 8), move(t, 1, 1)]; // iv (3.ª del acorde), 6.ª menor, 2.ª menor
      const b6 = move(t, 5, 8), one = t, s4 = move(t, 3, 6), two = move(t, 1, 2), b3 = move(t, 2, 3);
      const AUG: Record<string, Pt[]> = { 'It+6': [b6, one, s4], 'Fr+6': [b6, one, two, s4], 'Al+6': [b6, one, b3, s4] };
      const which = P.match(/\((N6|It\+6|Fr\+6|Al\+6)\)/)?.[1];
      if (which) return { notes: stackUp(which === 'N6' ? n6 : AUG[which], octIn(P, /bajo en la octava (-?\d+)/)), mode: 'set' };
      const k2 = setKey(flat);
      const found = Object.entries({ N6: n6, ...AUG }).find(([, v]) => setKey(v) === k2)?.[0];
      return { choice: (l: string) => !!found && l.includes(`(${found})`) };
    }
    case 'mo-int': {
      const ev = ex.audio!.events;
      const ps = ev.flatMap(e => e.p.map(pt));
      const [lo, hi] = [...ps].sort((a, b) => semis(a) - semis(b));
      const st = semis(hi) - semis(lo);
      const NAMES: Record<number, string> = { 0: 'unísono', 1: '2.ª menor', 2: '2.ª mayor', 3: '3.ª menor', 4: '3.ª mayor', 5: '4.ª justa', 6: 'tritono', 7: '5.ª justa', 8: '6.ª menor', 9: '6.ª mayor', 10: '7.ª menor', 11: '7.ª mayor', 12: 'octava', 13: '9.ª menor', 14: '9.ª mayor', 15: '10.ª menor', 16: '10.ª mayor', 17: '11.ª justa', 19: '12.ª justa' };
      return { choice: (l: string) => l.startsWith(NAMES[st]) };
    }
    case 'mo-chord': {
      const ev = ex.audio!.events;
      const ps = ev[ev.length - 1].p.map(pt);
      return { choice: analyzeChord(ps)?.kind ?? '?' };
    }
    case 'mo-scale': {
      const ps = ex.audio!.events.map(e => pt(e.p[0]));
      const rel = ps.slice(0, 7).map(p => semis(p) - semis(ps[0]));
      const kind = Object.entries(SCALES).find(([, v]) => v.every((x, i) => x === rel[i]))?.[0];
      return { choice: kind ?? `?${rel}` };
    }
    case 'mo-degree': {
      const k = keyIn(P)!;
      const ev = ex.audio!.events;
      const tail = ev.slice(4).map(e => pt(e.p[0]));
      const sc = scaleOf({ ...k.t, o: 4 }, k.minor ? 'menor armónica' : 'mayor');
      const degs = tail.map(p => sc.findIndex(x => pc(x) === pc(p)) + 1);
      if (degs.length === 1) return { choice: (l: string) => l.startsWith(`${degs[0]}.º`) };
      return { choice: degs.join(' – ') };
    }
    case 'mo-dict': {
      // Lo que suena después del acorde (eventos de una sola nota), y la primera nota tiene que ser la escrita.
      const heard = ex.audio!.events.filter(e => e.p.length === 1).sort((a, b) => a.t - b.t).map(e => pt(e.p[0]));
      const n = Number(P.match(/melodía \((\d+) notas\)/)![1]);
      const chordEv = ex.audio!.events.find(e => e.p.length === 3)!.p.map(pt);
      const tonic = pt(P.match(/tónica de ([A-G](?:#|b)?) (?:mayor|menor)/)![1]);
      const okRef = pc(chordEv[0]) === pc(tonic) && semis(heard[0]) === semis(flat[0]) && name(heard[0]) === name(flat[0]) && heard.length === n && pc(heard[n - 1]) === pc(tonic);
      return { notes: okRef ? heard : [], mode: 'seq' };
    }
    case 'mo-melody': {
      const heard = ex.audio!.events.map(e => pt(e.p[0]));
      const diff = flat.findIndex((p, i) => semis(p) !== semis(heard[i]));
      return { int: diff + 1 };
    }
    case 'mf-motif': {
      // Motivo y respuesta separados por la doble barra.
      const bar = sp!.cols.findIndex(c => c.bar === 'double');
      const motif = sp!.cols.slice(0, bar < 0 ? undefined : bar).filter(c => c.n?.length).map(c => pt(c.n![0].p));
      const k = sp!.key ?? 0;
      const tonic = keyFromFifths(k, false);
      const sc = scaleOf({ ...tonic, o: 4 }, 'mayor');
      const degOf = (p: Pt) => dia(p);
      const inKey = (d: number) => { const q = fromDia(d); const s = sc.find(x => x.l === q.l)!; return { ...q, a: s.a }; };
      const w = P.replace(/\*/g, '').match(/Escribe (?:su|la) (retrogradación de la inversión real|retrogradación|inversión tonal|inversión real|transposición tonal|transposición real)/);
      if (w) {
        let res: Pt[] = [];
        if (w[1] === 'retrogradación') res = [...motif].reverse();
        else if (w[1] === 'inversión tonal') { const s = pt(P.match(new RegExp(`desde ${NOTE}`))![1]); res = motif.map(p => inKey(dia(s) - (degOf(p) - degOf(motif[0])))); }
        else if (w[1] === 'retrogradación de la inversión real') { const s = pt(P.match(new RegExp(`desde ${NOTE}`))![1]); res = motif.map(p => move(s, -(dia(p) - dia(motif[0])), -(semis(p) - semis(motif[0])))).reverse(); }
        else if (w[1] === 'inversión real') { const s = pt(P.match(new RegExp(`desde ${NOTE}`))![1]); res = motif.map(p => move(s, -(dia(p) - dia(motif[0])), -(semis(p) - semis(motif[0])))); }
        else if (w[1] === 'transposición tonal') {
          const m = P.match(/una (\d)\.ª (arriba|abajo)/)!; const st = (Number(m[1]) - 1) * (m[2] === 'arriba' ? 1 : -1);
          res = motif.map(p => inKey(dia(p) + st));
        } else {
          const m = P.match(/una (\S+ \S+) (arriba|abajo)/)!; const iv = ivFromName(m[1]); const sg = m[2] === 'arriba' ? 1 : -1;
          res = motif.map(p => move(p, sg * (iv.num - 1), sg * iv.st));
        }
        return { notes: res, mode: 'seq' };
      }
      const resp = sp!.cols.slice(bar + 1).filter(c => c.n?.length).map(c => ({ p: pt(c.n![0].p), d: c.dur }));
      const mdur = sp!.cols.slice(0, bar).filter(c => c.n?.length).map(c => c.dur);
      const ivs = (ps: Pt[]) => ps.slice(1).map((p, i) => dia(p) - dia(ps[i]));
      const rp = resp.map(x => x.p);
      const same = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);
      const cands: string[] = [];
      if (rp.length === motif.length) {
        const mi = ivs(motif), ri = ivs(rp);
        const durSame = resp.every((x, i) => x.d === mdur[i]);
        if (durSame && same(mi, ri) && dia(rp[0]) === dia(motif[0])) cands.push('repetición');
        if (durSame && same(mi, ri) && dia(rp[0]) !== dia(motif[0])) cands.push('transposición', 'secuencia');
        if (durSame && same(mi.map(x => -x), ri)) cands.push('inversión');
        // Lectura amplia (como la de un alumno): la retrogradación puede estar transportada.
        if (durSame && same([...mi].reverse().map(x => -x), ri)) cands.push('retrogradación');
        if (durSame && same([...mi].reverse(), ri)) cands.push('retrogradación de la inversión');
        const V: Record<string, number> = { w: 16, h: 8, q: 4, '8': 2, '16': 1 };
        if (!durSame && same(mi, ri)) cands.push(V[resp[0].d ?? 'w'] > V[mdur[0] ?? 'w'] ? 'aumentación' : 'disminución');
      }
      return { choice: (l: string) => cands.includes(l) };
    }
    case 'mb-read': {
      const cols = readFb(sp!);
      const kq = keyIn(P)!;
      const i = cols.findIndex(c => c.mark);
      if (i < 0) return { notes: [], mode: 'chord' };
      const c = cols[i];
      const above = figNotes(c.bass, c.fig, sp!.key ?? 0);
      if (fifthsOf(kq.t, kq.minor) !== (sp!.key ?? 0)) return { notes: [{ l: 0, a: 9, o: 0 }] };
      return { notes: [c.bass, ...stackUp(above, c.bass.o!)], mode: 'chord' };
    }
    case 'mb-write': {
      const cols = readFb(sp!);
      const kq = keyIn(P)!;
      const spec = ex.answer as Extract<AnswerSpec, { kind: 'notes' }>;
      const sol = spec.target.map(pt);
      const n = Number(P.match(/(\d+) notas para los (\d+) acordes/)![1]);
      const cs = fbRead(cols.map(c => c.bass), cols.map(c => c.fig), sp!.key ?? 0, kq.t, kq.minor);
      if (sol.length !== n || n !== cols.length * 3) return { notes: [{ l: 0, a: 9, o: 0 }], mode: 'seq' };
      const vs = cols.map((c, j) => [c.bass, ...sol.slice(3 * j, 3 * j + 3).sort((x, y) => semis(x) - semis(y))]);
      const f = fbFaults(cs, vs);
      // La calificación (cualquier realización vale) tiene que coincidir con este oráculo: se prueban variantes de la
      // solución con una voz movida a otra nota del acorde, o un grado, y se compara «correcto» con «sin faltas».
      if (!f.length) {
        const seed = ex.seed ?? 1;
        for (let t = 0; t < 12; t++) {
          const alt = sol.map(p => ({ ...p }));
          const j = (seed * 7 + t * 13) % alt.length, ch = Math.floor(j / 3);
          const opts = [...cs[ch].notes.flatMap(q => [3, 4, 5].map(o => ({ ...q, o }))), fromDia(dia(alt[j]) + 1), fromDia(dia(alt[j]) - 1)]
            .filter(q => semis(q) !== semis(alt[j]) && Math.abs(semis(q) - semis(alt[j])) <= 9);
          if (!opts.length) continue;
          alt[j] = opts[(seed + t * 5) % opts.length];
          const sig = signature(sp!.key ?? 0).find(x => x[0] === LET[alt[j].l]);
          if (t % 2 && !cs[ch].notes.some(q => q.l === alt[j].l)) alt[j].a = sig ? (sig[1] === '#' ? 1 : -1) : 0;
          const avs = cols.map((c, m) => [c.bass, ...alt.slice(3 * m, 3 * m + 3).sort((x, y) => semis(x) - semis(y))]);
          const of = fbFaults(cs, avs);
          const r = check(spec, { main: alt.map(p => name(p)).join(' ') });
          FB_STAT[r.status] = (FB_STAT[r.status] ?? 0) + 1;
          if ((r.status === 'correct') !== (of.length === 0))
            return { notes: [{ l: 0, a: 9, o: 0 }], mode: 'seq', errs: [`califica «${r.status}» (${r.message.slice(0, 200)}) a ${alt.map(p => name(p)).join(' ')}; el oráculo: ${of.map(x => `${x.code}@${x.chord + 1}`).join(', ') || 'sin faltas'}`] } as never;
        }
      }
      return { notes: f.length ? [{ l: 0, a: 9, o: 0 }] : sol, mode: 'seq', ...(f.length ? { errs: f.map(x => `${x.code}@${x.chord + 1}`) } : {}) } as never;
    }
    case 'mb-err': {
      const cols = readFb(sp!);
      const kq = keyIn(P)!;
      const cs = fbRead(cols.map(c => c.bass), cols.map(c => c.fig), sp!.key ?? 0, kq.t, kq.minor);
      const f = fbFaults(cs, cols.map(c => c.voices));
      if (f.length !== 1) return { parts: { chord: { choice: `? ${f.length} errores: ${f.map(x => `${x.code}@${x.chord + 1}`).join(', ')}` }, kind: { choice: '?' } } };
      return { parts: { chord: { choice: `Acorde ${f[0].chord + 1}` }, kind: { choice: FB_ERR_LABEL[f[0].code] ?? `? ${f[0].code}` } } };
    }
    case 'mc-write': {
      // Cualquier contrapunto correcto vale: se comprueba que la solución oficial cumpla las reglas.
      const above = sideIn(P), spc = speciesIn(P);
      const { cf } = readCp(sp!, above);
      const spec = ex.answer as Extract<AnswerSpec, { kind: 'notes' }>;
      const sol = spec.target.map(pt);
      const f = cpFaults(cf, sol, spc, above, tonicIn(P), spc === 5 ? rhythmIn(P, cf.length) : undefined);
      const n = Number(P.match(/Son (\d+) notas/)![1]);
      return { notes: f.size || n !== sol.length ? [{ l: 0, a: 9, o: 0 }] : sol, mode: 'seq', ...(f.size ? { errs: [...f] } : {}) } as never;
    }
    case 'mc-err': {
      const above = sideIn(P), spc = speciesIn(P);
      const r = readCp(sp!, above);
      const f = cpFaults(r.cf, r.cp.filter(x => !x.cont).map(x => x.p), spc, above, undefined, spc === 5 ? r.rh : undefined);
      // Ninguna opción puede nombrar un compás que no existe.
      const opts = (ex.answer as Extract<AnswerSpec, { kind: 'choice' }>).options.map(o => lbl(o.label));
      if (opts.some(o => (o.match(/\d+/g) ?? []).some(x => Number(x) > r.cf.length))) return { choice: `? opción con un compás inexistente: ${opts.join(' / ')}` };
      return { choice: (l: string) => f.has(l) };
    }
    case 'mc-int': {
      const parts: Record<string, Want> = {};
      const pp = (ex.answer as Extract<AnswerSpec, { kind: 'proof' }>).parts;
      const keys = pp.map(x => x.key).join();
      const above = sideIn(P);
      const r = readCp(sp!, above);
      if (keys === 'iv,mov') {
        const [x, y] = r.cp.filter(c => c.mark);
        const v = cpv(above, x.p, r.cf[x.bar]);
        parts.iv = { choice: ivName(v.num, v.q) };
        parts.mov = { choice: motionName(x.p, y.p, r.cf[x.bar], r.cf[y.bar], above) };
      } else if (keys === 'mov,ok') {
        const [x, y] = r.cp;
        const v1 = cpv(above, x.p, r.cf[0]), v2 = cpv(above, y.p, r.cf[1]);
        const mo = motionName(x.p, y.p, r.cf[0], r.cf[1], above);
        const same = mo === 'paralelo' || mo === 'directo';
        parts.mov = { choice: mo };
        parts.ok = { choice: v1.cls === 'dis' ? '?' : v2.cls === 'dis' ? 'Disonancia' : same && v1.cls === 'p5' && v2.cls === 'p5' ? 'Quintas paralelas' : same && v1.cls === 'p8' && v2.cls === 'p8' ? 'Octavas paralelas' : same && (v2.cls === 'p5' || v2.cls === 'p8') ? 'Quinta u octava directa' : 'Correcto' };
      } else if (keys === 'iv,role') {
        const i = r.cp.findIndex(c => c.mark), x = r.cp[i];
        const v = cpv(above, x.p, r.cf[x.bar]);
        parts.iv = { choice: ivName(v.num, v.q) };
        const a = dia(x.p) - dia(r.cp[i - 1].p), b = dia(r.cp[i + 1].p) - dia(x.p);
        parts.role = { choice: v.cls !== 'dis' ? 'consonancia' : Math.abs(a) === 1 && a === b ? 'nota de paso' : Math.abs(a) === 1 && a === -b ? 'bordadura' : a === -1 && b === -2 ? 'cambiata' : '?' };
      } else if (keys === 'kind,res') {
        // La nota ligada (resaltada, en el tiempo fuerte) resuelve bajando un grado, con la armadura.
        const x = r.cp.find(c => c.mark && c.cont)!;
        const v = cpv(above, x.p, r.cf[x.bar]);
        let a = v.num, b = above ? a - 1 : a + 1;
        while (above ? a >= 10 : a >= 9) { a -= 7; b -= 7; }
        parts.kind = { choice: v.cls === 'dis' ? `Retardo ${a}-${b}` : 'Síncopa consonante' };
        const q = fromDia(dia(x.p) - 1);
        const sig = signature(sp!.key ?? 0).find(s => s[0] === LET[q.l]);
        q.a = sig ? (sig[1] === '#' ? 1 : -1) : 0;
        parts.res = { choice: name(q) };
        if (!r.ask) parts.res = { choice: '?' };
      }
      return { parts };
    }
    case 'mh-voice': {
      // Voces en el orden escrito: bajo, tenor (pentagrama inferior), contralto, soprano.
      const [c1, c2] = sp!.cols.filter(c => c.n?.length).map(c => c.n!.map(n => pt(n.p)));
      const errs = new Set<string>();
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
        const a1 = semis(c1[j]) - semis(c1[i]), a2 = semis(c2[j]) - semis(c2[i]);
        const mi = semis(c2[i]) - semis(c1[i]), mj = semis(c2[j]) - semis(c1[j]);
        if (mi === 0 || mj === 0) continue;
        const sameDir = Math.sign(mi) === Math.sign(mj);
        if (mod(a1, 12) === 7 && mod(a2, 12) === 7 && a1 > 0 && a2 > 0) errs.add(sameDir ? 'quintas paralelas' : 'quintas u octavas consecutivas por movimiento contrario');
        if (mod(a1, 12) === 0 && mod(a2, 12) === 0) errs.add(sameDir ? 'octavas (o unísonos) paralelas' : 'quintas u octavas consecutivas por movimiento contrario');
      }
      for (const c of [c1, c2]) {
        if (semis(c[3]) - semis(c[2]) > 12 || semis(c[2]) - semis(c[1]) > 12) errs.add('separación mayor que una octava entre voces superiores');
        if (semis(c[1]) < semis(c[0]) || semis(c[2]) < semis(c[1]) || semis(c[3]) < semis(c[2])) errs.add('cruzamiento de voces');
      }
      const CHECKED = ['quintas paralelas', 'octavas (o unísonos) paralelas', 'quintas u octavas consecutivas por movimiento contrario', 'separación mayor que una octava entre voces superiores', 'cruzamiento de voces'];
      // La respuesta tiene que ser el único error de los que se comprueban aquí, o ninguno de ellos.
      return { choice: (l: string) => CHECKED.includes(l) ? errs.size === 1 && errs.has(l) : errs.size === 0, errs: [...errs] } as never;
    }
    case 'mh-nct': {
      // Nota resaltada, sus vecinas y el acorde que suena con cada una (del audio).
      const mel = sp!.cols.filter(c => c.n?.length).map(c => ({ p: pt(c.n![0].p), mark: !!c.n![0].mark }));
      const i = mel.findIndex(x => x.mark);
      const evs = ex.audio!.events;
      const melT = evs.filter(e => e.p.length === 1).map(e => e.t);
      const chordAt = (t: number) => evs.find(e => e.p.length >= 3 && e.t <= t + 1e-6 && t < e.t + e.d + 0.05 - 1e-6)!.p.map(pt);
      const isCT = (p: Pt, c: Pt[]) => c.some(q => pc(q) === pc(p));
      const [a, x, b] = [mel[i - 1]?.p, mel[i].p, mel[i + 1]?.p];
      const cx = chordAt(melT[i]);
      if (isCT(x, cx)) return { choice: `? la nota resaltada (${name(x)}) es nota del acorde` };
      const din = a ? dia(x) - dia(a) : 99, dout = b ? dia(b) - dia(x) : 99;
      const chordStarts = evs.some(e => e.p.length >= 3 && Math.abs(e.t - melT[i]) < 1e-6);
      let t = '?';
      if (a && semis(a) === semis(x) && dout === -1 && chordStarts) t = 'retardo';
      else if (b && semis(b) === semis(x) && isCT(b, chordAt(melT[i + 1]))) t = 'anticipación';
      else if (Math.abs(din) === 1 && Math.abs(dout) === 1) t = Math.sign(din) === Math.sign(dout) ? 'nota de paso' : 'bordadura (floreo)';
      else if (Math.abs(din) >= 2 && Math.abs(dout) === 1) t = 'apoyatura';
      else if (Math.abs(din) === 1 && Math.abs(dout) >= 2 && Math.sign(din) !== Math.sign(dout)) t = 'escapada';
      // La nota de resolución tiene que pertenecer al acorde (salvo en la escapada, que salta a una).
      if (b && !isCT(b, chordAt(melT[i + 1]))) return { choice: `? la nota siguiente (${name(b)}) no es del acorde` };
      return { choice: t };
    }
    case 'mh-mod': {
      const X = P.match(new RegExp(`Si ${NOTE} se reescribe como ${NOTE}`));
      if (X) { const q = pt(X[2]); return { choice: (l: string) => { const m = l.match(new RegExp(`^${NOTE} menor \\(o mayor\\)$`)); return !!m && pc(pt(m[1])) === mod(pc(q) + 1, 12); } }; }
      const triads = (t: Pt, minor: boolean) => {
        const out: { r: number; kind: string }[] = [];
        const add = (sc: Pt[]) => { for (let d = 0; d < 7; d++) { const an = analyzeChord([0, 2, 4].map(j => sc[(d + j) % 7])); if (an) out.push({ r: pc(an.root), kind: an.kind }); } };
        add(scaleOf({ ...t, o: 4 }, minor ? 'menor natural' : 'mayor'));
        if (minor) add(scaleOf({ ...t, o: 4 }, 'menor armónica'));
        return out;
      };
      const pv = P.match(new RegExp(`para modular de ${NOTE} (mayor|menor) a ${NOTE} (mayor|menor)`));
      if (pv) {
        const A = triads(pt(pv[1]), pv[2] === 'menor'), B = triads(pt(pv[3]), pv[4] === 'menor');
        const KW: Record<string, string> = { mayor: 'mayor', menor: 'menor', disminuido: 'disminuido', aumentado: 'aumentado' };
        return { choice: (l: string) => { const m = l.match(new RegExp(`^${NOTE} (\\S+)$`)); if (!m) return false; const r = pc(pt(m[1])), kd = KW[m[2]]; return A.some(c => c.r === r && c.kind === kd) && B.some(c => c.r === r && c.kind === kd); } };
      }
      // Fragmento: termina con V(7) → I de la tonalidad nueva.
      const chs = sp!.cols.filter(c => c.n?.length).map(c => c.n!.map(n => pt(n.p)));
      const last = analyzeChord(chs[chs.length - 1]), pen = analyzeChord(chs[chs.length - 2]);
      if (!last || !pen) return { choice: '? acordes finales no reconocidos' };
      const isV = pc(pen.root) === mod(pc(last.root) + 7, 12) && ['mayor', 'séptima de dominante'].includes(pen.kind);
      if (!isV) return { choice: `? el penúltimo acorde (${pretty(pen.root)} ${pen.kind}) no es la dominante del último` };
      return { choice: `${pretty(last.root)} ${last.kind}` };
    }
    case 'mf-form': {
      if (/Esquema de una obra/.test(P)) {
        if (/A′ \(adornada/.test(P)) return { choice: 'tema con variaciones' };
        if (/vuelve el comienzo de A/.test(P)) return { choice: 'binaria redondeada' };
        if (/‖:.*:‖:.*:‖/.test(P)) return { choice: 'binaria (A B)' };
        const secs = [...P.matchAll(/(?:^|– |: )([A-C]) \(/g)].map(m => m[1]).join('');
        if (secs === 'ABA') return { choice: 'ternaria (A B A)' };
        if (secs === 'ABACA') return { choice: 'rondó (A B A C A)' };
        return { choice: `? secciones ${secs}` };
      }
      if (/frases? /.test(P) && /estructura/.test(P)) {
        if (/cuatro frases/.test(P)) return { choice: 'periodo doble' };
        const f1 = P.match(/frase 1 \(\d+ compases\), que termina en ([^;]+);/)![1];
        if (/auténtica perfecta/.test(f1)) return { choice: 'no es un periodo: dos frases independientes' };
        return { choice: /empieza igual/.test(P) ? 'periodo paralelo' : 'periodo contrastante' };
      }
      // Procedimiento: compases del pentagrama.
      const bars: Pt[][][] = [[]];
      for (const c of sp!.cols) { if (c.bar) { if (bars[bars.length - 1].length) bars.push([]); continue; } if (c.n?.length) bars[bars.length - 1].push(c.n.map(n => pt(n.p))); }
      if (!bars[bars.length - 1].length) bars.pop();
      const top = bars.map(b => b.map(c => c[0])), low = sp!.clefs.length > 1 ? bars.map(b => b.map(c => c[c.length - 1])) : null;
      const key = (ps: Pt[]) => ps.map(p => semis(p)).join(',');
      const shape = (ps: Pt[]) => ps.slice(1).map((p, j) => dia(p) - dia(ps[j])).join(',');
      if (low && bars.every(b => b.length === 1) && new Set(low.map(key)).size === 1) return { choice: 'pedal' };
      if (low && new Set(low.map(key)).size === 1 && new Set(top.map(key)).size > 1) return { choice: 'ostinato' };
      if (!low) {
        if (key(top[0]) === key(top[1])) return { choice: 'repetición' };
        if (top.length >= 3 && shape(top[0]) === shape(top[1]) && shape(top[1]) === shape(top[2]) && dia(top[1][0]) - dia(top[0][0]) === dia(top[2][0]) - dia(top[1][0])) return { choice: 'secuencia' };
      }
      return { choice: '? procedimiento no reconocido' };
    }
    case 'mo-meter': {
      const ev = ex.audio!.events.filter(e => !(e.p.length === 1 && e.p[0] === 'C3'));
      const downs = ev.filter(e => e.v === 1).map(e => e.t);
      const L = Math.min(...downs.slice(1).map((t, j) => t - downs[j]));
      const beatPos = new Set(ev.filter(e => e.v !== undefined && e.v >= 0.45 && e.v < 1).map(e => Math.round(mod(e.t, L) * 1000) / 1000));
      const simple = [...beatPos].some(t => Math.abs(t - Math.round(t)) < 1e-6 && Math.abs(t / 1.5 - Math.round(t / 1.5)) > 1e-6);
      const compound = [...beatPos].some(t => Math.abs(t / 1.5 - Math.round(t / 1.5)) < 1e-6 && Math.abs(t - Math.round(t)) > 1e-6);
      if (Math.abs(L - 2) < 1e-6) return { choice: '2/4' };
      if (Math.abs(L - 4) < 1e-6) return { choice: '4/4' };
      if (Math.abs(L - 4.5) < 1e-6) return { choice: '9/8' };
      if (Math.abs(L - 3) < 1e-6) return { choice: simple === compound ? `? 3/4 o 6/8: no se oye la diferencia (pulsos en ${[...beatPos].join(', ')})` : simple ? '3/4' : '6/8' };
      return { choice: `? compás de ${L} s` };
    }
    default: return 'skip';
  }
}

// ── Comparación con la respuesta del ejercicio ───────────────────────────────
let fails = 0, checked = 0, skipped = 0;
const skipBy = new Map<string, number>();
const seen = new Map<string, number>();
function fail(id: string, where: string, msg: string) {
  fails++;
  const n = (seen.get(id) ?? 0) + 1; seen.set(id, n);
  if (n <= 4) console.log(`FALLO ${where}: ${msg}`);
}
function compare(spec: AnswerSpec, want: Want, where: string, id: string, ex: Exercise) {
  if (want === 'skip') { skipped++; skipBy.set(`${id} ${where.includes('·') ? where.split('·')[1].trim().slice(0, 40) : ''}`, (skipBy.get(`${id} ${where.includes('·') ? where.split('·')[1].trim().slice(0, 40) : ''}`) ?? 0) + 1); return; }
  checked++;
  if ('parts' in want) {
    if (spec.kind !== 'proof') return fail(id, where, `se esperaban partes y la respuesta es ${spec.kind}`);
    for (const p of spec.parts) { const w = want.parts[p.key]; if (!w) { fail(id, where, `parte sin oráculo: ${plain(p.prompt)}`); continue; } compare(p.spec, w, `${where} · ${plain(p.prompt).slice(0, 50)}`, id, ex); }
    return;
  }
  if ('notes' in want) {
    if (spec.kind !== 'notes') return fail(id, where, `se esperaban notas y la respuesta es ${spec.kind}`);
    const got = spec.target.map(pt);
    // Toda escritura de notas lleva octava: el oráculo también tiene que calcularla.
    if (!spec.octave) return fail(id, where, `la respuesta con notas no pide octava: «${plain(ex.prompt).slice(0, 100)}»`);
    if (want.notes.some(p => p.o === undefined)) return fail(id, where, `el oráculo no calcula la octava: «${plain(ex.prompt).slice(0, 100)}»`);
    const w = want.notes;
    const ok = spec.mode === 'seq' ? sameNotes(w, got) : spec.mode === 'set' ? setKey(w) === setKey(got) : name(w[0], false) === name(got[0], false) && setKey(w) === setKey(got);
    if (!ok) fail(id, where, `«${plain(ex.prompt).slice(0, 140)}»\n     el ejercicio espera: ${spec.target.join(' ') || 'ninguna'} [${spec.mode}]\n     el oráculo calcula: ${w.map(p => name(p, !!spec.octave)).join(' ') || 'ninguna'}`);
    if (want.mode && want.mode !== spec.mode && !(want.mode === 'set' && spec.mode === 'chord')) fail(id, where, `modo ${spec.mode}, el oráculo esperaba ${want.mode}`);
    return;
  }
  if ('int' in want) {
    if (spec.kind !== 'integer' && spec.kind !== 'number') return fail(id, where, `se esperaba un número y la respuesta es ${spec.kind}`);
    const v = spec.kind === 'integer' ? Number(spec.value) : Number((spec.value as unknown as { n: bigint }).n) / Number((spec.value as unknown as { d: bigint }).d);
    if (v !== want.int) fail(id, where, `«${plain(ex.prompt).slice(0, 140)}» el ejercicio espera ${v}, el oráculo ${want.int}`);
    return;
  }
  if ('choice' in want) {
    if (spec.kind !== 'choice') return fail(id, where, `se esperaba una opción y la respuesta es ${spec.kind}`);
    const test = typeof want.choice === 'string' ? (l: string) => l === want.choice : want.choice;
    const labels = spec.options.map(o => ({ id: o.id, l: lbl(o.label) }));
    const correct = labels.find(o => o.id === spec.correct)!;
    const good = labels.filter(o => test(o.l));
    const extra = (want as { errs?: string[] }).errs;
    if (!test(correct.l)) fail(id, where, `«${plain(ex.prompt).slice(0, 160)}»\n     el ejercicio da por buena: «${correct.l}»\n     el oráculo calcula: ${typeof want.choice === 'string' ? `«${want.choice}»` : extra ? `errores ${JSON.stringify(extra)}` : 'otra'} (opciones: ${labels.map(o => o.l).join(' / ')})`);
    else if (good.length > 1 && !extra) fail(id, where, `«${plain(ex.prompt).slice(0, 140)}» más de una opción es correcta: ${good.map(o => `«${o.l}»`).join(', ')}`);
  }
}

for (const g of GENERATORS.filter(x => /^m[a-z]-/.test(x.id) && (!ONLY || ONLY.includes(x.id)))) {
  for (const d of [1, 2, 3, 4] as const) for (let s = 1; s <= N; s++) {
    const ex = makeExercise(g.id, d, s);
    const where = `${g.id}/${d}/${s}`;
    let want: Want;
    try { want = oracle(ex, g.id); } catch (e) { fail(g.id, where, `el oráculo no entiende el enunciado «${plain(ex.prompt).slice(0, 160)}»: ${(e as Error).message}`); continue; }
    compare(ex.answer, want, where, g.id, ex);
  }
}
for (const [k, n] of seen) if (n > 4) console.log(`   … ${k}: ${n} fallos en total`);
if (process.env.SKIPS) for (const [k, n] of skipBy) console.log(`   sin oráculo: ${k} ×${n}`);
if (Object.keys(FB_STAT).length) console.log(`   bajo cifrado, variantes calificadas: ${JSON.stringify(FB_STAT)}`);
console.log(`oráculo: ${checked} comprobados, ${skipped} sin oráculo, ${fails} fallos`);
// Todo ejercicio de música tiene que pasar por el oráculo: uno sin comprobar es un hueco.
if (fails || skipped) process.exit(1);
