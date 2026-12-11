// Bajo cifrado: leer el cifrado (qué acorde indica sobre el bajo), encontrar el error de una realización a cuatro
// voces y realizar un bajo cifrado (se califica con las reglas: cualquier realización correcta vale). Básico: I, IV
// y V en estado fundamental, en mayor. Normal: ii, vi, acordes de sexta y V7. Intermedio: tonalidades menores (la
// sensible en el cifrado), 6/4 cadencial, inversiones del V7 y vii°6. Difícil: ii6/5, vii°7, dominantes
// secundarias (con el bajo y las cifras alteradas) y cadencia rota.
import type { AudioSpec, Generator, ProofPart, StaffCol, StaffSpec } from '../types';
import type { Rng } from '../rng';
import { CHORD_NAME, N, chordKind, keyName, midi, pcode, type FullPitch, type Pitch } from '../../core/music/theory';
import { romanFig, samePc } from '../../core/music/harmony';
import { FB_NAME, FB_RANGE_TXT, checkFb, figText, impliedNumbers, realizeFigures, type FbCode, type Figure } from '../../core/music/figured';
import { makeProg, degNotes, type FbProg } from './fb-prog';
import { OCT_NOTE, choice, musicGen, type Body, notesList, notesTex, step, txt, type Level } from './shared';

// ── Pentagrama, audio y nombres ─────────────────────────────────────────────

/**
 * Sistema de dos pentagramas: el bajo (con su cifrado debajo) y, si se dan, las voces superiores (tenor en el de
 * fa; contralto y soprano en el de sol). Cada acorde en su compás; arriba, el número de cada acorde.
 */
export function fbStaff(p: FbProg, o: { vs?: FullPitch[][]; marks?: [number, number][]; markBass?: number; nums?: boolean; caption?: string } = {}): StaffSpec {
  const cols: StaffCol[] = [];
  p.bass.forEach((b, i) => {
    if (i) cols.push({ bar: 'single' });
    const v = o.vs?.[i];
    const mk = (j: number) => (o.marks?.some(([c, vv]) => c === i && vv === j) || (j === 0 && o.markBass === i)) ? { mark: true } : {};
    const n = v ? v.map((q, j) => ({ p: pcode(q), s: j < 2 ? 1 : 0, ...mk(j) })) : [{ p: pcode(b), s: 1, ...mk(0) }];
    cols.push({ n, dur: 'w', fig: p.figs[i], ...(o.nums !== false ? { label: String(i + 1) } : {}) });
  });
  cols.push({ bar: 'final' });
  // Sin ninguna cifra (Básico): se recuerda que eso significa 5/3.
  const cap = o.caption && p.figs.every(f => !f.length) ? `${o.caption} Sin cifras: estado fundamental (5/3).` : o.caption;
  return { clefs: ['treble', 'bass'], ...(p.k ? { key: p.k } : {}), cols, ...(cap ? { caption: cap } : {}) };
}
export function fbAudio(p: FbProg, vs?: FullPitch[][], label = vs ? 'Las cuatro voces' : 'Bajo'): AudioSpec {
  return { events: p.bass.map((b, i) => ({ p: (vs ? vs[i] : [b]).map(q => pcode(q)), t: i * 1.6, d: 1.5 })), bpm: 72, label };
}
/** Grado con su cifrado romano; la secundaria, respecto de su objetivo: «V6/5/V», «vii°7/V». */
export function romanOf(p: FbProg, i: number): string {
  const x = p.ds[i], c = p.cs[i];
  if (!x.sec) return romanFig(c.deg, c.kind, c.inv);
  const t = degNotes(p.key, { d: x.d, inv: 0 });
  const tKind = p.key.minor && x.d === 4 ? 'M' : (chordKind(t) ?? 'M');
  return `${romanFig(x.sec === 'vii°7' ? 6 : 4, c.kind, c.inv)}/${romanFig(x.d, tKind, 0)}`;
}

const keyTxt = (p: FbProg) => keyName(p.key);
const MEMBER = ['fundamental', '3.ª', '5.ª', '7.ª'];
/** Una cifra en palabras para los pasos: «♯6» → «6.ª con ♯». */
const figLine = (s: string) => /\d/.test(s) ? s : `${s} (la 3.ª)`;

/** Explicación del cifrado de un acorde: intervalos sobre el bajo, alteraciones y el acorde que resulta. */
function readSteps(p: FbProg, i: number): string[] {
  const fig = p.figs[i], bass = p.bass[i];
  const nums = impliedNumbers(fig).slice().sort((a, b) => a - b);
  const ps = realizeFigures(p.k, bass, fig);
  const shown = fig.length ? `«${fig.map(figLine).join(' / ')}»` : 'sin cifras';
  const abbr = fig.length && nums.length > fig.filter(s => /\d/.test(s)).length ? ` (abreviatura de ${nums.slice().reverse().join('/')})` : !fig.length ? ' (acorde perfecto: 5/3)' : '';
  const ivs = nums.map((n, j) => {
    const q = ps[j + 1];
    const altered = fig.some(s => /[𝄫♭♮♯𝄪]/u.test(s) && (s.replace(/[𝄫♭♮♯𝄪]/gu, '') === String(n) || (!/\d/.test(s) && n === 3)));
    return `${n}.ª → ${N(q)}${altered ? ' (alterada por el cifrado)' : ''}`;
  });
  const c = p.cs[i];
  return [
    `Sobre el bajo ${N(bass)}, cifrado ${shown}${abbr}: se cuentan los intervalos hacia arriba con las notas de la armadura de ${keyTxt(p)}; una alteración junto a un número altera esa nota y una alteración sola, la 3.ª.`,
    `${ivs.join('; ')}.`,
    `El acorde es ${notesList(c.notes)} (${CHORD_NAME[c.kind]}, con la ${MEMBER[c.inv]} en el bajo): **${romanOf(p, i)}** en ${keyTxt(p)}${p.ds[i].sec ? ', una dominante secundaria' : ''}.`,
  ];
}

const RULES = 'Reglas: las notas que indica el cifrado y ninguna otra; se duplica de preferencia la fundamental (en el 6/4, el bajo); nunca la sensible ni la 7.ª; soprano–contralto y contralto–tenor a una octava o menos; sin quintas ni octavas paralelas, ni directas entre las voces extremas; la sensible sube a la tónica y la 7.ª baja por grado conjunto.';

// ── Lee el cifrado ───────────────────────────────────────────────────────────

const READ_CFG: Record<Level, { lv: Level; minor?: boolean; want: (f: Figure, p: FbProg, i: number) => number }> = {
  0: { lv: 1, minor: false, want: f => f.length === 0 ? 1 : f.join() === '6' ? 3 : 0 },
  1: { lv: 2, minor: false, want: f => f.length === 0 ? 0.3 : ['6', '6,4', '7', '6,5', '4,3', '4,2'].includes(f.join()) ? 3 : 0 },
  2: { lv: 2, want: f => f.some(s => /[♯♭♮]/u.test(s)) ? 4 : f.length >= 2 ? 2 : f.length ? 1 : 0.2 },
  3: { lv: 3, want: (f, p, i) => p.ds[i].sec ? 5 : f.some(s => /[♯♭♮]/u.test(s)) ? 2 : f.length >= 2 ? 1.5 : 0.2 },
};

function pickWeighted(r: Rng, ws: number[]): number {
  const tot = ws.reduce((a, b) => a + b, 0);
  if (tot <= 0) return -1;
  let t = r.next() * tot;
  for (let i = 0; i < ws.length; i++) { t -= ws[i]; if (t <= 0 && ws[i] > 0) return i; }
  return ws.findIndex(w => w > 0);
}

const read: Generator = musicGen({
  id: 'mb-read', topic: 'figured', title: 'Lee el cifrado',
  description: 'Escribir el acorde que indica un bajo cifrado: 5/3, 6, 6/4, 7, 6/5, 4/3 y 4/2, con las alteraciones del cifrado (la sensible en menor, las dominantes secundarias en Difícil), y nombrarlo con su grado.',
  make(r, lv) {
    const cfg = READ_CFG[lv];
    const p = makeProg(r, cfg.lv, cfg.minor === undefined ? {} : { minor: cfg.minor });
    if (!p) return null;
    // El último acorde (la tónica) no se pregunta: el penúltimo y los anteriores tienen más variedad.
    const i = pickWeighted(r, p.figs.map((f, j) => j === p.figs.length - 1 ? 0 : cfg.want(f, p, j)));
    if (i < 0) return null;
    const bass = p.bass[i];
    const above = realizeFigures(p.k, bass, p.figs[i]).slice(1);
    // Apiladas sobre el bajo (cada una, la más cercana por encima de la anterior).
    const fixed: FullPitch[] = [bass];
    for (const q of above) { let x: FullPitch = { step: q.step, alt: q.alt, oct: fixed[fixed.length - 1].oct }; while (midi(x) <= midi(fixed[fixed.length - 1])) x = { ...x, oct: x.oct + 1 }; fixed.push(x); }
    const st = readSteps(p, i);
    return {
      prompt: `Bajo cifrado en ${keyTxt(p)}. ¿Qué acorde indica el cifrado sobre el bajo resaltado (el acorde ${i + 1})? Escribe el bajo y, encima, las demás notas del acorde (las de arriba, en la octava que quieras). ${OCT_NOTE}`,
      staff: fbStaff({ ...p }, { markBass: i, caption: 'El cifrado va debajo de cada nota del bajo; arriba del sistema, el número de cada acorde.' }),
      audio: fbAudio(p),
      answer: { kind: 'notes', target: fixed.map(q => pcode(q)), mode: 'chord', octave: true, input: { clef: 'bass', ...(p.k ? { key: p.k } : {}) }, label: 'Acorde' },
      answerTex: notesTex(fixed),
      hints: [
        'Cada número es un intervalo sobre el bajo, contado con las notas de la armadura. Sin cifras: 5/3. «6» = 6/3; «7» = 7/5/3; «6/5» = 6/5/3; «4/3» = 6/4/3; «4/2» = 6/4/2.',
        'Una alteración junto a un número altera esa nota (♯6: la 6.ª elevada); una alteración sola se refiere a la 3.ª.',
      ],
      steps: [
        step(st[0]),
        step(st[1]),
        step(st[2], { staff: fbStaff(p, { vs: p.vs, marks: [0, 1, 2, 3].map(j => [i, j] as [number, number]) }), audio: fbAudio(p, p.vs) }),
      ],
    };
  },
});

// ── Encuentra el error ───────────────────────────────────────────────────────

type ErrT = 'foreign' | 'missing' | 'par5' | 'par8' | 'direct' | 'dbl3' | 'spacing' | 'dblLT' | 'lt' | 'dbl64' | 'seventh';
const ERR_POOL: Record<Level, ErrT[]> = {
  0: ['foreign', 'missing', 'par5', 'par8'],
  1: ['foreign', 'missing', 'par5', 'par8', 'dbl3', 'spacing'],
  2: ['foreign', 'missing', 'par5', 'par8', 'direct', 'dblLT', 'lt', 'dbl64'],
  3: ['foreign', 'missing', 'par5', 'par8', 'direct', 'dblLT', 'lt', 'seventh', 'dbl64', 'spacing'],
};
const ERR_LABEL: Record<ErrT, string> = {
  foreign: 'Nota que no pide el cifrado', missing: 'Falta una nota del acorde', par5: 'Quintas paralelas', par8: 'Octavas paralelas',
  direct: 'Quinta u octava directa', dbl3: 'Tercera mayor duplicada', spacing: 'Voces demasiado separadas', dblLT: 'Sensible duplicada',
  lt: 'Sensible sin resolver', dbl64: 'Seis-cuatro sin duplicar el bajo', seventh: 'Séptima sin resolver',
};
/** Errores de un enlace (se cuentan en el acorde al que se llega). */
const LINK: ErrT[] = ['par5', 'par8', 'direct', 'lt', 'seventh'];

/** Notas que podría poner quien lee mal el cifrado: sin una de sus alteraciones, o 5/3 en lugar de 6. */
function misread(p: FbProg, i: number): Pitch[] {
  const fig = p.figs[i], bass = p.bass[i];
  const out: Pitch[] = [];
  if (fig.some(s => /[♯♭♮]/u.test(s))) for (const q of realizeFigures(p.k, bass, fig.map(s => s.replace(/[♯♭♮]/gu, '')).filter(Boolean))) if (!p.cs[i].notes.some(n => samePc(n, q))) out.push(q);
  if (impliedNumbers(fig).includes(6)) out.push(...realizeFigures(p.k, bass, []).filter(q => !p.cs[i].notes.some(n => samePc(n, q))));
  return out;
}

const err: Generator = musicGen({
  id: 'mb-err', topic: 'figured', title: 'Encuentra el error',
  description: 'Una realización a cuatro voces de un bajo cifrado con exactamente un error: una nota que no pide el cifrado, una nota que falta, quintas u octavas paralelas o directas, duplicaciones (3.ª mayor, sensible, bajo del 6/4), separación, sensible o séptima sin resolver.',
  make(r, lv) {
    // El tipo de error se elige una vez y se buscan progresiones donde quepa (así todos salen con la misma frecuencia).
    const target = r.pick(ERR_POOL[lv]);
    for (let t = 0; t < 60; t++) { const b = errIn(r, lv, target); if (b) return b; }
    return null;
  },
});

function errIn(r: Rng, lv: Level, target: ErrT): Body | null {
  {
    const p = makeProg(r, lv);
    if (!p) return null;
    const n = p.bass.length;
    // Acordes donde puede aparecer el error.
    const where = [...Array(n).keys()].filter(i => {
      const c = p.cs[i], prev = p.cs[i - 1];
      if (LINK.includes(target) && i === 0) return false;
      if (target === 'lt') return !!prev?.lt && !!c.tonic;
      if (target === 'seventh') return !!prev?.seventh && !!c.tonic;
      if (target === 'dblLT') return !!c.lt;
      if (target === 'dbl64') return c.inv === 2 && c.notes.length === 3;
      if (target === 'dbl3') return c.inv === 0 && c.kind === 'M' && !c.dbl3 && !c.lt;
      return true;
    });
    if (!where.length) return null;
    const i = r.pick(where);
    const c = p.cs[i];
    const pool = target === 'foreign' ? [...c.notes, ...(misread(p, i).length ? misread(p, i) : [])] : c.notes;
    const extra = target === 'foreign' && !misread(p, i).length ? realizeFigures(p.k, p.bass[i], []).concat(realizeFigures(p.k, p.bass[i], ['6'])).filter(q => !c.notes.some(m => samePc(m, q))) : [];
    const pcs = [...pool, ...extra];
    const opts = (q: Pitch, j: 1 | 2 | 3) => { const out: FullPitch[] = []; for (let o = 2; o <= 6; o++) { const x = { step: q.step, alt: q.alt, oct: o }; const m = midi(x); if (m >= [0, 48, 55, 60][j] && m <= [0, 67, 74, 79][j]) out.push(x); } return out; };
    const orig = p.vs[i];
    const cands: { v: FullPitch[]; d: number }[] = [];
    for (const t of pcs.flatMap(q => opts(q, 1))) for (const a of pcs.flatMap(q => opts(q, 2))) for (const s of pcs.flatMap(q => opts(q, 3))) {
      if (!(midi(t) < midi(a) && midi(a) < midi(s)) || midi(t) <= midi(orig[0])) continue;
      const v = [orig[0], t, a, s];
      const d = v.reduce((acc, q, j) => acc + Math.abs(midi(q) - midi(orig[j])), 0);
      if (d === 0 || d > 18) continue;
      const vs = p.vs.map((x, k) => k === i ? v : x);
      const iss = checkFb(p.cs, p.figs, vs);
      if (iss.length !== 1) continue;
      const e = iss[0];
      const code: FbCode = e.code;
      const ok = target === code && (LINK.includes(target) ? e.chord === i : e.chord === i);
      if (ok) cands.push({ v, d });
    }
    if (!cands.length) return null;
    cands.sort((x, y) => x.d - y.d);
    const pickC = r.pick(cands.slice(0, 3));
    const vs = p.vs.map((x, k) => k === i ? pickC.v : x);
    const issue = checkFb(p.cs, p.figs, vs)[0];
    // Los acordes, en su orden (como se leen en el pentagrama).
    const ch1opts = [...Array(n).keys()].map(k => ({ id: 'abcdefgh'[k], label: `Acorde ${k + 1}` }));
    const ch1 = { answer: { kind: 'choice' as const, options: ch1opts, correct: ch1opts[i].id }, id: ch1opts[i].id };
    const ch2 = choice(r, ERR_LABEL[target], ERR_POOL[lv].map(t => ERR_LABEL[t]), lv === 0 ? 4 : 5);
    const marks: [number, number][] = (issue.voices?.length ? issue.voices : [1, 2, 3]).flatMap(j => LINK.includes(target) ? [[i - 1, j], [i, j]] as [number, number][] : [[i, j]] as [number, number][]);
    const parts: ProofPart[] = [
      { key: 'chord', title: 'Acorde', prompt: '¿En qué acorde está el error? (Si es de un enlace, el acorde al que se llega.)', spec: ch1.answer, answerTex: ch1.id },
      { key: 'kind', title: 'Error', prompt: '¿Qué error es?', spec: ch2.answer, answerTex: ch2.id },
    ];
    return {
      prompt: `Realización a cuatro voces de un bajo cifrado en ${keyTxt(p)}. Tiene exactamente un error: ¿en qué acorde y cuál es?`,
      staff: fbStaff(p, { vs, caption: 'Tenor y bajo en el pentagrama de abajo; soprano y contralto en el de arriba. El cifrado va debajo del bajo; arriba, el número de cada acorde.' }),
      audio: fbAudio(p, vs),
      answer: { kind: 'proof', parts, multi: true },
      answerTex: `\\begin{aligned}&${txt(`Acorde ${i + 1}`)} \\\\ &${txt(ERR_LABEL[target])}\\end{aligned}`,
      hints: [
        'Primero lee cada cifrado y comprueba que las tres voces de arriba tengan las notas del acorde, sin que falte la 3.ª.',
        'Después revisa los enlaces: cada par de voces (5.ªs y 8.ªs paralelas), la sensible y la 7.ª al resolver, y las duplicaciones.',
      ],
      steps: [
        step(`**${FB_NAME[issue.code][0].toUpperCase()}${FB_NAME[issue.code].slice(1)}.** ${issue.text}`, { staff: fbStaff(p, { vs, marks }) }),
        step(`Corregido (el acorde ${i + 1} como debe ir):`, { staff: fbStaff(p, { vs: p.vs, marks: [1, 2, 3].map(j => [i, j] as [number, number]) }), audio: fbAudio(p, p.vs, 'Corregido') }),
      ],
    };
  }
}

// ── Realiza el bajo cifrado ──────────────────────────────────────────────────

const write: Generator = musicGen({
  id: 'mb-write', topic: 'figured', title: 'Realiza el bajo cifrado',
  description: 'Realizar a cuatro voces un bajo cifrado de 4 a 7 acordes: escribir tenor, contralto y soprano de cada acorde. Se califica con las reglas de la armonía: cualquier realización correcta vale y, si no, se dice el acorde y la regla de cada falta.',
  make(r, lv) {
    const p = makeProg(r, lv);
    if (!p) return null;
    const n = p.bass.length;
    const upper = p.vs.flatMap(v => v.slice(1));
    const chords = p.cs.map((c, i) => `${i + 1}) ${N(p.bass[i])} ${figText(p.figs[i])} → ${notesList(c.notes)} (${romanOf(p, i)})`);
    return {
      prompt: `Realiza a cuatro voces el bajo cifrado, en ${keyTxt(p)}. Escribe, acorde por acorde, las tres voces de arriba (tenor, contralto y soprano, en cualquier orden dentro de cada acorde): ${3 * n} notas para los ${n} acordes. Cualquier realización que cumpla las reglas es correcta. ${OCT_NOTE}`,
      staff: fbStaff(p, { caption: 'El bajo con su cifrado; las otras tres voces van encima (el tenor en el pentagrama de abajo). Arriba, el número de cada acorde.' }),
      audio: fbAudio(p),
      answer: {
        kind: 'notes', target: upper.map(q => pcode(q)), mode: 'seq', octave: true, input: { clef: 'treble', ...(p.k ? { key: p.k } : {}) }, label: 'Tenor, contralto y soprano',
        fb: { bass: p.bass.map(q => pcode(q)), figs: p.figs, fifths: p.k, minor: p.key.minor },
      },
      answerTex: `${txt('Una realización: ')}${p.vs.map(v => v.slice(1).map(q => N(q)).join('\\,')).join('\\quad ')}`,
      hints: [
        'Lee primero cada cifrado: qué acorde es y cuál nota está en el bajo. Sin cifras: 5/3; «6» = 6/3; «7» = 7/5/3; una alteración sola se refiere a la 3.ª.',
        `Registros: tenor ${FB_RANGE_TXT[1]}, contralto ${FB_RANGE_TXT[2]}, soprano ${FB_RANGE_TXT[3]}. Mueve poco las voces: las notas comunes se mantienen y las demás van a la nota más cercana.`,
        RULES,
      ],
      steps: [
        step(`Los acordes: ${chords.join('; ')}.`),
        step(RULES),
        step('Una realización correcta (en posición cercana, con las notas comunes en la misma voz):', { staff: fbStaff(p, { vs: p.vs }), audio: fbAudio(p, p.vs) }),
        step('Hay muchas realizaciones correctas: si la tuya cumple las reglas, la verificación la da por buena y, si no, señala el acorde y la regla de cada falta.'),
      ],
    };
  },
});

export const figuredGenerators: readonly Generator[] = [read, err, write];
