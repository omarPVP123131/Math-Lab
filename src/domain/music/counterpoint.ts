// Contrapunto por especies a dos voces: intervalos, movimientos y disonancias (nota de paso, bordadura,
// cambiata, retardos); encontrar el error de un contrapunto; escribir un contrapunto sobre un cantus firmus
// (se califica con las reglas de la especie: cualquier solución correcta vale). Básico: primera especie en
// mayor. Normal: primera especie arriba o abajo, también en menor. Intermedio: segunda (y tercera) especie.
// Difícil: tercera, cuarta (síncopas y retardos) y quinta especie (florido, con el ritmo dado).
import type { Generator, ProofPart } from '../types';
import type { Rng } from '../rng';
import { N, dia, intervalBetween, keyOfFifths, keyName, midi, pcode, type FullPitch, type Key } from '../../core/music/theory';
import {
  SPECIES_NAME, SPECIES_RHYTHM, analyzeCp, checkCp, cpLength, cpPool, degreeOf, ivWord, makeCf, makeRhythm5, motionOf, rhythmWords, solveCp, vert,
  type CpCode, type CpIssue, type CpTask, type Species,
} from '../../core/music/counterpoint';
import { cpAudio, cpClefs, cpStaff } from './cp-staff';
import { OCT_NOTE, choice, musicGen, notesTex, step, txt, type Level } from './shared';

// ── Cantus y solución ────────────────────────────────────────────────────────

interface Made { task: CpTask; cp: FullPitch[]; k: number; region: [number, number] }
const KEYS: Record<Level, number> = { 0: 1, 1: 3, 2: 3, 3: 4 };

/** Costo melódico de una solución: saltos, saltos grandes y una cumbre repetida. */
function cost(cp: FullPitch[]): number {
  let c = 0;
  for (let i = 1; i < cp.length; i++) { const s = Math.abs(dia(cp[i]) - dia(cp[i - 1])); c += s >= 4 ? 3 : s >= 2 ? 1 : 0; }
  // Vaivén (x y x y) y notas muy repetidas: melodía sin dirección.
  for (let i = 3; i < cp.length; i++) if (dia(cp[i]) === dia(cp[i - 2]) && dia(cp[i - 1]) === dia(cp[i - 3])) c += 3;
  const counts = new Map<number, number>();
  for (const p of cp) counts.set(dia(p), (counts.get(dia(p)) ?? 0) + 1);
  for (const v of counts.values()) if (v > Math.max(2, cp.length / 4)) c += 2 * (v - 2);
  const hi = Math.max(...cp.map(dia)), lo = Math.min(...cp.map(dia));
  if (hi - lo < 4) c += 3;
  return c + (cp.filter(p => dia(p) === hi).length > 1 ? 2 : 0);
}

/** Tonalidad, cantus firmus (en su registro) y un contrapunto correcto. */
export function makeTask(r: Rng, o: { species: Species; above: boolean; len: [number, number]; maxK: number; pMinor: number }): Made | null {
  const minor = r.bool(o.pMinor), k = r.int(-o.maxK, o.maxK), key = keyOfFifths(k, minor);
  const st = key.tonic.step;
  // Cantus en la clave de fa (contrapunto arriba) o en la de sol (contrapunto abajo).
  const td = o.above ? (st <= 4 ? 21 + st : 14 + st) : 28 + st;
  const cf = makeCf(key, r.int(o.len[0], o.len[1]), td, () => r.next());
  if (!cf) return null;
  const task: CpTask = { key, cf, species: o.species, above: o.above, ...(o.species === 5 ? { rhythm: makeRhythm5(cf.length, () => r.next()) } : {}) };
  const ds = cf.map(dia), lo = Math.min(...ds), hi = Math.max(...ds);
  const region: [number, number] = o.above ? [Math.max(lo + 1, 26), Math.min(hi + 11, 38)] : [Math.max(lo - 11, 15), Math.min(hi - 1, 30)];
  let best: FullPitch[] | null = null;
  for (let t = 0; t < 4; t++) {
    const cp = solveCp(task, () => r.next(), { region, budget: o.species === 5 ? 6000 : 4000 });
    if (cp && (!best || cost(cp) < cost(best))) best = cp;
    if (!best) break;
  }
  return best ? { task, cp: best, k, region } : null;
}

const where = (side: boolean) => side ? 'arriba' : 'abajo';
const keyTxt = (t: CpTask) => keyName(t.key);
const barsTxt = (b: number, b2?: number) => b2 !== undefined && b2 !== b ? `compases ${b}–${b2}` : `compás ${b}`;

// ── Reglas (pistas y pasos) ──────────────────────────────────────────────────

const RULE_ENDS = (above: boolean) => `Empieza ${above ? 'en unísono, quinta u octava justa' : 'en unísono u octava (abajo del cantus no se empieza en quinta)'} y termina en unísono u octava sobre la tónica, llegando desde la sensible por grado conjunto.`;
const RULE_HARM = 'Intervalos armónicos consonantes: terceras, sextas, quintas y octavas (a dos voces, la cuarta justa es disonancia); el unísono, solo al principio y al final; sin cruzar las voces ni separarlas más de una duodécima.';
const RULE_PAR = 'Nada de quintas ni octavas paralelas, ni directas (llegar a una 5.ª u 8.ª justa con las dos voces en la misma dirección): a las consonancias perfectas se llega por movimiento contrario u oblicuo.';
const RULE_MEL = 'Melodía cantable: sin notas repetidas, sin intervalos aumentados ni disminuidos, sin séptimas ni saltos mayores que la octava (de las sextas, solo la menor ascendente); después de un salto mayor que una cuarta, cambia de dirección; ámbito de una décima como máximo.';
const RULE_SP: Record<Species, string> = {
  1: 'Primera especie: todas las notas consonantes; prefiere terceras y sextas, sin más de tres seguidas del mismo tipo.',
  2: 'Segunda especie: en el tiempo fuerte, consonancia; en el débil, consonancia o nota de paso (llega y sale por grado conjunto en la misma dirección). Quintas u octavas de un tiempo fuerte al siguiente también se evitan.',
  3: 'Tercera especie: la primera negra de cada compás, consonante; las demás pueden ser disonantes como nota de paso, bordadura (sale y vuelve por grado) o cambiata (baja por grado a la disonancia, salta una tercera abajo y sube por grado).',
  4: 'Cuarta especie: cada nota se prepara consonante en el tiempo débil y se liga al fuerte siguiente; si ahí es disonante (retardo), resuelve bajando un grado a una consonancia: arriba del cantus 7-6, 4-3 o 9-8 (no 2-1); abajo 2-3 o 4-5 (no 7-8). Quintas u octavas en tiempos débiles seguidos son paralelas aunque haya síncopa.',
  5: 'Quinta especie (florido): el primer tiempo de cada compás, consonante; una blanca en el tercer tiempo puede ser disonante solo como nota de paso; las negras de los tiempos débiles, como en la tercera especie (nota de paso, bordadura o cambiata); la blanca ligada se prepara consonante y, si es disonante en el compás siguiente, resuelve bajando un grado como en la cuarta especie. Una nota solo se prolonga con ligadura (no se repite), y quintas u octavas de un primer tiempo al siguiente con una sola blanca en medio también se evitan.',
};
const RULE_MINOR = 'En menor, la sensible (7.º grado elevado) sube a la tónica y el 6.º elevado solo se usa para subir a la sensible; al bajar se usan sin elevar. Nada de notas cromáticas ni falsas relaciones.';

/** Descripción del contrapunto modelo: intervalos y papel de cada disonancia. */
function analysisText(task: CpTask, cp: FullPitch[]): string[] {
  const an = analyzeCp(task, cp);
  const out: string[] = [];
  const strong = an.filter(m => m.strong);
  out.push(`Intervalos en los tiempos fuertes: ${strong.map(m => m.v.num).join(' – ')}.`);
  const roles = (r: string) => an.filter(m => m.role === r).map(m => m.bar + 1);
  const list = (xs: number[]) => xs.length === 1 ? `el compás ${xs[0]}` : `los compases ${[...new Set(xs)].join(', ')}`;
  if (roles('passing').length) out.push(`Notas de paso (disonancias entre dos notas por grado conjunto) en ${list(roles('passing'))}.`);
  if (roles('neighbor').length) out.push(`Bordaduras en ${list(roles('neighbor'))}.`);
  if (roles('cambiata').length) out.push(`Cambiata en ${list(roles('cambiata'))}.`);
  const susp = an.filter(m => m.role === 'susp');
  if (susp.length) out.push(`Retardos: ${susp.map(m => `${m.susp} en el compás ${m.bar + 1}`).join('; ')}.`);
  const last = cp.length - 1;
  out.push(`Cadencia: la sensible ${N(cp[last - 1])} sube a la tónica ${N(cp[last])}, en ${vert(task.above, cp[last], task.cf[task.cf.length - 1]).num === 1 ? 'unísono' : 'octava'} con el cantus.`);
  return out;
}

// ── Escribir un contrapunto ──────────────────────────────────────────────────

const SPEC_W: Record<Level, { sp: Species[]; len: [number, number]; pMinor: number; below: boolean }> = {
  0: { sp: [1], len: [6, 7], pMinor: 0, below: false },
  1: { sp: [1], len: [8, 10], pMinor: 0.35, below: true },
  2: { sp: [2], len: [6, 8], pMinor: 0.35, below: true },
  3: { sp: [3, 4, 5], len: [6, 7], pMinor: 0.4, below: true },
};

const write: Generator = musicGen({
  id: 'mc-write', topic: 'counterpoint', title: 'Escribe el contrapunto',
  description: 'Escribir un contrapunto a dos voces sobre un cantus firmus, arriba o abajo, en las cinco especies (en la quinta, el florido, con el ritmo dado). Se califica con las reglas de la especie: cualquier solución correcta vale.',
  make(r, lv) {
    const c = SPEC_W[lv];
    const species = r.pick(c.sp), above = c.below ? r.bool(0.55) : true;
    const m = makeTask(r, { species, above, len: c.len, maxK: KEYS[lv], pMinor: c.pMinor });
    if (!m) return null;
    const { task, cp, k } = m;
    const L = cpLength(species, task.cf.length, task.rhythm);
    const clef = cpClefs(task, cp).cp;
    const answer = {
      kind: 'notes' as const, target: cp.map(p => pcode(p)), mode: 'seq' as const, octave: true, input: { clef, ...(k ? { key: k } : {}) }, label: 'Contrapunto',
      cp: { cf: task.cf.map(p => pcode(p)), species, above, fifths: k, minor: task.key.minor, ...(task.rhythm ? { rhythm: task.rhythm } : {}) },
    };
    // Florido: el ritmo se da compás por compás; el alumno escribe solo las alturas.
    const rhythmTxt = task.rhythm ? ` El ritmo está dado, compás por compás: ${rhythmWords(task.rhythm, task.cf.length).map((w, j) => `**${j + 1}:** ${w}`).join('; ')}.` : '';
    const rules = [RULE_ENDS(above), RULE_HARM, RULE_PAR, RULE_MEL, RULE_SP[species], ...(task.key.minor ? [RULE_MINOR] : [])];
    return {
      prompt: `Escribe un contrapunto de **${SPECIES_NAME[species]}** (${SPECIES_RHYTHM[species]}) **${where(above)}** del cantus firmus, en ${keyTxt(task)}.${rhythmTxt} Son ${L} notas (una por ataque; la blanca ligada no se vuelve a escribir). Cualquier contrapunto que cumpla las reglas de la especie es correcto. ${OCT_NOTE}`,
      staff: cpStaff(task, [], { cpClef: clef, barNums: true, caption: `Cantus firmus en el pentagrama ${above ? 'de abajo' : 'de arriba'}; el contrapunto va en el ${above ? 'de arriba' : 'de abajo'}. Debajo, el número de cada compás.` }),
      audio: cpAudio(task, [], 'Cantus firmus'),
      answer,
      answerTex: `${txt('Una solución: ')}${notesTex(cp)}`,
      hints: [
        RULE_ENDS(above) + ` La penúltima nota es la sensible.`,
        `${RULE_HARM} ${RULE_PAR}`,
        `${RULE_SP[species]}${task.key.minor ? ` ${RULE_MINOR}` : ''}`,
      ],
      steps: [
        step(`Reglas de la ${SPECIES_NAME[species]}: ${rules.join(' ')}`),
        step('Se planea primero el final: la tónica, a la que se llega desde la sensible por grado conjunto y en movimiento contrario al cantus (que baja del 2.º grado a la tónica). Después el principio, y el centro se completa buscando terceras y sextas y movimiento contrario.'),
        step(`Un contrapunto correcto (abajo de cada nota, el intervalo con el cantus): ${analysisText(task, cp).join(' ')}`, { staff: cpStaff(task, cp, { labels: true, cpClef: clef }), audio: cpAudio(task, cp, 'Las dos voces') }),
        step('Hay muchas soluciones correctas: si la tuya cumple las reglas, la verificación la da por buena y, si no, señala el compás y la regla de cada falta.'),
      ],
    };
  },
});

// ── Encuentra el error ───────────────────────────────────────────────────────

/** Errores que se plantean en cada especie (uno solo por contrapunto). */
const ERR_CODES: Record<Species, CpCode[]> = {
  1: ['par5', 'par8', 'direct', 'dis', 'leap', 'rep', 'unison', 'cross'],
  2: ['par5', 'par8', 'direct', 'dis', 'downPar', 'leap', 'rep'],
  3: ['par5', 'par8', 'direct', 'dis', 'leap', 'rep'],
  4: ['par5', 'par8', 'dis', 'susp', 'leap', 'rep'],
  5: ['par5', 'par8', 'direct', 'dis', 'susp', 'leap', 'rep'],
};
export const ERR_LABEL: Partial<Record<CpCode, string>> = {
  par5: 'Quintas paralelas', par8: 'Octavas paralelas', direct: 'Quinta u octava directa', dis: 'Disonancia no permitida',
  downPar: 'Quintas u octavas en tiempos fuertes', leap: 'Salto prohibido', rep: 'Nota repetida', unison: 'Unísono en medio',
  cross: 'Cruce de voces', susp: 'Retardo mal resuelto',
};
const PAIR: CpCode[] = ['par5', 'par8', 'direct', 'downPar'];
export const errLabel = (code: CpCode, b: number, b2?: number) => `${ERR_LABEL[code]} (${barsTxt(b, b2)})`;

/** Cambia una nota del contrapunto para que tenga exactamente un error del tipo pedido (o de los permitidos). */
function corrupt(r: Rng, m: Made, codes: CpCode[]): { bad: FullPitch[]; issue: CpIssue } | null {
  const { task, cp, region } = m;
  const L = cp.length;
  const cand = cpPool(task.key, region[0] - 5, region[1] + 2);
  const want = r.pick(codes);
  let any: { bad: FullPitch[]; issue: CpIssue } | null = null;
  for (let t = 0; t < 500; t++) {
    const i = r.int(1, L - 3);
    const p = r.pick(cand);
    if (midi(p) === midi(cp[i]) && p.step === cp[i].step) continue;
    if (Math.abs(dia(p) - dia(cp[i])) > 5) continue;
    const bad = [...cp]; bad[i] = p;
    const is = checkCp(task, bad);
    if (is.length !== 1 || !codes.includes(is[0].code)) continue;
    if (is[0].code === want) return { bad, issue: is[0] };
    any ??= { bad, issue: is[0] };
  }
  return any;
}

const SPEC_E: Record<Level, Species[]> = { 0: [1], 1: [1, 2], 2: [2, 3], 3: [3, 4, 5] };
const errType: Generator = musicGen({
  id: 'mc-err', topic: 'counterpoint', title: 'Encuentra el error',
  description: 'Encontrar la única falta de un contrapunto de primera a quinta especie: quintas u octavas paralelas o directas, disonancias mal tratadas, saltos prohibidos, notas repetidas, cruces o retardos mal resueltos.',
  make(r, lv) {
    const species = r.pick(SPEC_E[lv]), above = lv === 0 ? true : r.bool(0.55);
    const m = makeTask(r, { species, above, len: species === 1 ? [7, 9] : [6, 7], maxK: KEYS[lv], pMinor: lv === 0 ? 0 : 0.35 });
    if (!m) return null;
    const { task, cp } = m;
    const codes = ERR_CODES[species];
    const c = corrupt(r, m, codes);
    if (!c) return null;
    const { bad, issue } = c;
    const n = task.cf.length;
    const ok = errLabel(issue.code, issue.bar, issue.bar2);
    // Distractores: faltas que no están (otros tipos u otros compases).
    const wrong = new Set<string>();
    for (let t = 0; t < 60 && wrong.size < 8; t++) {
      const code = r.pick(codes);
      const two = PAIR.includes(code) || ((code === 'leap' || code === 'rep') && (species === 1 || species === 4 || (species === 5 && r.bool())));
      const b = r.int(1, two ? n - 1 : n);
      const lbl = two ? errLabel(code, b, b + 1) : errLabel(code, b);
      if (lbl !== ok) wrong.add(lbl);
    }
    const ch = choice(r, ok, [...wrong], lv === 0 ? 4 : 5);
    const clef = cpClefs(task, cp).cp;
    // Notas implicadas: la de la falta y, en las de dos notas, la anterior (en «tiempos fuertes», la del primer tiempo anterior).
    const prevDown = issue.code === 'downPar' ? (task.rhythm ? task.rhythm.findIndex(a => a.bar === issue.bar - 1 && a.pos === 0) : issue.note - 2) : issue.note - 1;
    const involved = issue.code === 'leap' || issue.code === 'rep' || PAIR.includes(issue.code) ? [prevDown, issue.note] : [issue.note];
    const cfB = issue.bar2 !== undefined ? [issue.bar - 1, issue.bar2 - 1] : [issue.bar - 1];
    return {
      prompt: `Este contrapunto de ${SPECIES_NAME[species]}, ${where(above)} del cantus firmus en ${keyTxt(task)}, tiene **exactamente un error**. ¿Cuál es?`,
      staff: cpStaff(task, bad, { cpClef: clef, barNums: true, caption: 'Debajo, el número de cada compás.' }),
      audio: cpAudio(task, bad),
      answer: ch.answer,
      answerTex: txt(ok),
      hints: [
        'Revisa compás por compás: primero los intervalos armónicos (¿consonantes donde deben?), luego el movimiento entre compases (¿se llega a una 5.ª u 8.ª en la misma dirección?) y al final la melodía (saltos y notas repetidas).',
        `${RULE_PAR} ${RULE_SP[species]}`,
      ],
      steps: [
        step(`La falta: ${issue.text}`, { staff: cpStaff(task, bad, { cpClef: clef, labels: true, marks: involved, cfMarks: cfB }) }),
        step('Las demás opciones describen faltas que este contrapunto no tiene: se puede comprobar en el pentagrama, con los intervalos escritos bajo cada nota.'),
        step(`Corregido, con ${N(cp[issue.note])} en lugar de ${N(bad[issue.note])}: ${analysisText(task, cp).slice(0, 2).join(' ')}`, { staff: cpStaff(task, cp, { cpClef: clef, labels: true, marks: [issue.note] }), audio: cpAudio(task, cp, 'Corregido') }),
      ],
    };
  },
});

// ── Intervalos, movimiento y disonancias ─────────────────────────────────────

const MOTIONS = ['paralelo', 'directo', 'contrario', 'oblicuo'];
const MOTION_EXPLAIN: Record<string, string> = {
  paralelo: 'las dos voces van en la misma dirección y conservan el intervalo',
  directo: 'las dos voces van en la misma dirección, pero el intervalo cambia',
  contrario: 'una voz sube y la otra baja',
  oblicuo: 'una voz se queda en su nota y la otra se mueve',
};
const VERDICTS = ['Correcto', 'Quintas paralelas', 'Octavas paralelas', 'Quinta u octava directa', 'Disonancia'];

/** Nombres de intervalos cercanos (distractores): el mismo número con otra cualidad y los números vecinos. */
function ivWrong(name: string): string[] {
  const words = ['tercera', 'cuarta', 'quinta', 'sexta', 'séptima', 'octava', 'décima', 'segunda', 'novena', 'duodécima'];
  const out = new Set<string>();
  for (const w of words) for (const q of w === 'cuarta' || w === 'quinta' || w === 'octava' || w === 'duodécima' ? ['justa'] : ['mayor', 'menor']) out.add(`${w} ${q}`);
  out.delete(name);
  return [...out];
}

const intervals: Generator = musicGen({
  id: 'mc-int', topic: 'counterpoint', title: 'Intervalos, movimiento y disonancias',
  description: 'Analizar dos voces: intervalo armónico y tipo de movimiento (paralelo, directo, contrario, oblicuo), si un enlace tiene quintas u octavas paralelas o directas, el papel de una disonancia (nota de paso, bordadura, cambiata) y los retardos de la cuarta y la quinta especie con su resolución.',
  make(r, lv) {
    if (lv === 1) return verdictItem(r);
    const species: Species = lv === 0 ? 1 : lv === 2 ? r.pick([2, 3] as Species[]) : r.bool(0.35) ? 5 : 4;
    const m = makeTask(r, { species, above: lv === 0 ? true : r.bool(0.55), len: [6, 8], maxK: KEYS[lv], pMinor: lv === 0 ? 0 : 0.35 });
    if (!m) return null;
    const { task, cp } = m;
    const n = task.cf.length;
    const clef = cpClefs(task, cp).cp;
    const an = analyzeCp(task, cp);
    if (lv === 0) {
      const b = r.int(0, n - 3);
      const v = vert(task.above, cp[b], task.cf[b]);
      const mo = motionOf(cp[b], cp[b + 1], task.cf[b], task.cf[b + 1]);
      const name = ivWord(v.iv);
      const c1 = choice(r, name, ivWrong(name), 4);
      const c2 = choice(r, mo, MOTIONS, 4);
      const parts: ProofPart[] = [
        { key: 'iv', title: 'Intervalo', prompt: `¿Qué intervalo armónico forman las dos voces en el compás ${b + 1}?`, spec: c1.answer, answerTex: c1.id },
        { key: 'mov', title: 'Movimiento', prompt: `¿Qué movimiento hacen las voces del compás ${b + 1} al ${b + 2}?`, spec: c2.answer, answerTex: c2.id },
      ];
      return {
        prompt: `Analiza este contrapunto de primera especie (arriba del cantus) en ${keyTxt(task)}: el intervalo del compás ${b + 1} y el movimiento hacia el compás ${b + 2} (resaltados).`,
        staff: cpStaff(task, cp, { cpClef: clef, marks: [b, b + 1], cfMarks: [b, b + 1], barNums: true }),
        audio: cpAudio(task, cp),
        answer: { kind: 'proof', parts, multi: true },
        answerTex: `\\begin{aligned}&${txt(`Intervalo: ${name}`)} \\\\ &${txt(`Movimiento: ${mo}`)}\\end{aligned}`,
        hints: ['Cuenta las notas desde la grave hasta la aguda, incluidas las dos (más de una octava: novena, décima…), y mide los semitonos para la cualidad.', 'Movimiento: compara hacia dónde va cada voz. Paralelo, si van en la misma dirección y el intervalo se conserva; directo, si van en la misma dirección y el intervalo cambia; contrario, si una sube y otra baja; oblicuo, si una se queda.'],
        steps: [
          step(`Compás ${b + 1}: ${N(task.above ? task.cf[b] : cp[b])} abajo y ${N(task.above ? cp[b] : task.cf[b])} arriba forman una **${name}** (${v.cls === 'imp' ? 'consonancia imperfecta' : 'consonancia perfecta'}).`, { staff: cpStaff(task, cp, { cpClef: clef, labels: true, marks: [b, b + 1], cfMarks: [b, b + 1] }) }),
          step(`Del compás ${b + 1} al ${b + 2} el contrapunto va de ${N(cp[b])} a ${N(cp[b + 1])} y el cantus de ${N(task.cf[b])} a ${N(task.cf[b + 1])}: movimiento **${mo}** (${MOTION_EXPLAIN[mo]}).`),
        ],
      };
    }
    if (lv === 2) {
      // Una nota de un tiempo débil, disonante (nota de paso, bordadura, cambiata) o consonante.
      const weak = an.filter(x => !x.strong && x.i < cp.length - 1);
      const dis = weak.filter(x => x.role !== 'cons');
      const pickM = dis.length && r.bool(0.75) ? r.pick(dis) : r.pick(weak);
      if (!pickM) return null;
      const roleName = { cons: 'consonancia', passing: 'nota de paso', neighbor: 'bordadura', cambiata: 'cambiata', susp: 'retardo' }[pickM.role];
      const b0 = Math.max(0, pickM.bar - 1), b1 = Math.min(n - 1, pickM.bar + 1);
      const name = ivWord(pickM.v.iv);
      const c1 = choice(r, name, ivWrong(name), 4);
      const c2 = choice(r, roleName, ['consonancia', 'nota de paso', 'bordadura', 'cambiata'], 4);
      const parts: ProofPart[] = [
        { key: 'iv', title: 'Intervalo', prompt: 'Intervalo armónico de la nota resaltada con el cantus:', spec: c1.answer, answerTex: c1.id },
        { key: 'role', title: 'Papel', prompt: '¿Qué es la nota resaltada?', spec: c2.answer, answerTex: c2.id },
      ];
      const nb = (i: number) => i >= 0 && i < cp.length ? N(cp[i]) : '—';
      const why: Record<string, string> = {
        cons: 'es consonante con el cantus, así que no necesita tratamiento especial',
        passing: `llega por grado conjunto desde ${nb(pickM.i - 1)} y sigue en la misma dirección a ${nb(pickM.i + 1)}: rellena un salto de tercera`,
        neighbor: `sale por grado conjunto de ${nb(pickM.i - 1)} y vuelve a la misma nota`,
        cambiata: `baja por grado conjunto desde ${nb(pickM.i - 1)}, salta una tercera abajo a ${nb(pickM.i + 1)} y la melodía sube después por grado`,
        susp: '',
      };
      return {
        prompt: `En este fragmento de un contrapunto de ${SPECIES_NAME[species]} ${where(task.above)} del cantus, en ${keyTxt(task)}, analiza la nota resaltada del contrapunto.`,
        staff: cpStaff(task, cp, { cpClef: clef, bars: [b0, b1], marks: [pickM.i], barNums: true, caption: 'Debajo, el número de cada compás.' }),
        audio: cpAudio(task, cp, 'Fragmento', [b0, b1]),
        answer: { kind: 'proof', parts, multi: true },
        answerTex: `\\begin{aligned}&${txt(`Intervalo: ${name}`)} \\\\ &${txt(`Papel: ${roleName}`)}\\end{aligned}`,
        hints: ['Mide el intervalo con la nota del cantus que suena al mismo tiempo (la redonda del compás).', 'Si es disonante, mira cómo llega y cómo sale: nota de paso (grado conjunto en la misma dirección), bordadura (sale y vuelve por grado), cambiata (baja por grado y salta una tercera abajo).'],
        steps: [
          step(`La nota ${N(cp[pickM.i])} suena contra ${N(task.cf[pickM.bar])}: ${name}, ${pickM.v.cls === 'dis' ? 'disonante' : 'consonante'}.`, { staff: cpStaff(task, cp, { cpClef: clef, bars: [b0, b1], marks: [pickM.i], labels: true }) }),
          step(`Es **${roleName}**: ${why[pickM.role]}.`),
        ],
      };
    }
    // Difícil: un retardo de la cuarta especie, sin su resolución.
    const sus = an.filter(x => x.role === 'susp' && x.i + 1 < cp.length - 1);
    const cand = sus.filter(x => { const res = cp[x.i + 1]; const g = (res.step - task.key.tonic.step + 7) % 7; return !task.key.minor || (g !== 5 && g !== 6); });
    if (!cand.length) return null;
    const x = r.pick(cand);
    const res = cp[x.i + 1];
    const b0 = Math.max(0, x.bar - 2);
    const label = `Retardo ${x.susp}`;
    const kinds = task.above ? ['Retardo 7-6', 'Retardo 4-3', 'Retardo 9-8', 'Síncopa consonante'] : ['Retardo 2-3', 'Retardo 4-5', 'Retardo 7-6', 'Síncopa consonante'];
    const c1 = choice(r, label, kinds, 4);
    const sd = dia(cp[x.i]);
    const alts = [natAt(task.key, sd + 1), natAt(task.key, sd - 2), cp[x.i]];
    const c2 = choice(r, N(res), alts.map(p => N(p)), 4);
    const parts: ProofPart[] = [
      { key: 'kind', title: 'Retardo', prompt: `¿Qué es la nota ligada del compás ${x.bar + 1}?`, spec: c1.answer, answerTex: c1.id },
      { key: 'res', title: 'Resolución', prompt: '¿A qué nota resuelve (el «?»)?', spec: c2.answer, answerTex: c2.id },
    ];
    return {
      prompt: `Fragmento de un contrapunto de ${SPECIES_NAME[species]} ${where(task.above)} del cantus, en ${keyTxt(task)}. La nota ligada al tiempo fuerte del compás ${x.bar + 1} (resaltada) es disonante: ¿qué retardo es y a qué nota resuelve?`,
      staff: cpStaff(task, cp, { cpClef: clef, bars: [b0, x.bar], marks: [x.i], ask: x.i + 1, barNums: true, caption: 'Debajo, el número de cada compás.' }),
      audio: cpAudio(task, cp.slice(0, x.i + 1), 'Fragmento', [b0, x.bar]),
      answer: { kind: 'proof', parts, multi: true },
      answerTex: `\\begin{aligned}&${txt(label)} \\\\ &${txt('Resuelve en ')}${N(res)}\\end{aligned}`,
      hints: [
        'Mide el intervalo de la nota ligada con la nueva nota del cantus: esa es la disonancia (el primer número del retardo).',
        'La disonancia ligada resuelve bajando un grado conjunto, en el tiempo débil, a una consonancia: el segundo número del retardo.',
      ],
      steps: [
        step(`${N(cp[x.i])} se preparó en el compás ${x.bar} como consonancia y se liga al compás ${x.bar + 1}, donde suena contra ${N(task.cf[x.bar])}: ${ivWord(x.v.iv)} (${x.v.num}), disonante.`),
        step(`Resuelve bajando un grado a ${N(res)}, que forma una ${ivWord(vert(task.above, res, task.cf[x.bar]).iv)} (${vert(task.above, res, task.cf[x.bar]).num}) con el cantus: **${label}**.`, { staff: cpStaff(task, cp, { cpClef: clef, bars: [b0, Math.min(n - 1, x.bar + 1)], marks: [x.i, x.i + 1], labels: true }), audio: cpAudio(task, cp, 'Con la resolución', [b0, Math.min(n - 1, x.bar + 1)]) }),
      ],
    };
  },
});

/** Nota de la escala (mayor o menor natural) en la posición diatónica d. */
const natAt = (key: Key, d: number): FullPitch => cpPool(key, d, d)[0];
const natural = (key: Key, lo: number, hi: number) => cpPool(key, lo, hi).filter(p => degreeOf(key, p).d === 0);
const melOk = (a: FullPitch, b: FullPitch) => { const lo = dia(a) <= dia(b) ? a : b, hi = lo === a ? b : a; const iv = intervalBetween(lo, hi); return !!iv && ['J', 'M', 'm'].includes(iv.q); };

/** Normal: un enlace de dos compases, correcto o con quintas u octavas paralelas, una directa o una disonancia. */
function verdictItem(r: Rng) {
  const minor = r.bool(0.3), k = r.int(-3, 3), key = keyOfFifths(k, minor);
  const above = r.bool(0.6);
  const want = r.pick(VERDICTS);
  const st = key.tonic.step;
  const base = above ? (st <= 4 ? 21 + st : 14 + st) : 28 + st;
  const sc = natural(key, base - 3, base + 7);
  for (let t = 0; t < 400; t++) {
    const a = r.pick(sc), b = r.pick(sc.filter(q => Math.abs(dia(q) - dia(a)) >= 1 && Math.abs(dia(q) - dia(a)) <= 3));
    if (!b || !melOk(a, b)) continue;
    const pool = natural(key, above ? dia(a) + 2 : dia(a) - 11, above ? dia(a) + 11 : dia(a) - 2);
    const c = r.pick(pool), d = r.pick(pool);
    if (!c || !d || !melOk(c, d)) continue;
    const task: CpTask = { key, cf: [a, b], species: 1, above };
    const v1 = vert(above, c, a), v2 = vert(above, d, b);
    if (v1.cross || v2.cross || v1.unison || v2.unison || v1.num > 12 || v2.num > 12) continue;
    const mel = Math.abs(dia(d) - dia(c));
    if (mel === 0 || mel > 4) continue;
    if (v1.cls === 'dis') continue;
    if ((v1.cls === 'p5' || v1.cls === 'p8') && v1.cls === v2.cls && v1.num !== v2.num) continue;
    const mo = motionOf(c, d, a, b);
    const verdict = v2.cls === 'dis' ? 'Disonancia'
      : (v1.cls === 'p5' && v2.cls === 'p5' && (mo === 'paralelo' || mo === 'directo')) ? 'Quintas paralelas'
        : (v1.cls === 'p8' && v2.cls === 'p8' && (mo === 'paralelo' || mo === 'directo')) ? 'Octavas paralelas'
          : ((v2.cls === 'p5' || v2.cls === 'p8') && (v1.cls === v2.cls) && mo === 'contrario') ? null
            : ((v2.cls === 'p5' || v2.cls === 'p8') && (mo === 'directo' || mo === 'paralelo')) ? 'Quinta u octava directa' : 'Correcto';
    if (verdict !== want) continue;
    const c1 = choice(r, mo, MOTIONS, 4);
    const c2 = choice(r, verdict, VERDICTS, 5);
    const cp = [c, d];
    const clef = cpClefs(task, cp).cp;
    const why: Record<string, string> = {
      Correcto: `el segundo intervalo (${ivWord(v2.iv)}) es consonante y ${v2.cls === 'imp' ? 'es una consonancia imperfecta, a la que se puede llegar con cualquier movimiento' : 'a la consonancia perfecta se llega por movimiento contrario'}`,
      'Quintas paralelas': 'dos quintas justas seguidas con las dos voces en la misma dirección: las voces pierden su independencia',
      'Octavas paralelas': 'dos octavas (o unísonos) seguidas con las dos voces en la misma dirección',
      'Quinta u octava directa': `se llega a una ${ivWord(v2.iv)} con las dos voces en la misma dirección (movimiento directo): a las consonancias perfectas se llega por movimiento contrario u oblicuo`,
      Disonancia: `el segundo intervalo, ${ivWord(v2.iv)}, es disonante${v2.num % 7 === 4 ? ' (a dos voces la cuarta justa es disonancia)' : ''}`,
    };
    const parts: ProofPart[] = [
      { key: 'mov', title: 'Movimiento', prompt: '¿Qué movimiento hacen las voces?', spec: c1.answer, answerTex: c1.id },
      { key: 'ok', title: 'Enlace', prompt: '¿El enlace es correcto en contrapunto estricto? Si no, ¿qué falta tiene?', spec: c2.answer, answerTex: c2.id },
    ];
    return {
      prompt: `Dos compases de primera especie en ${keyName(key)} (contrapunto ${where(above)}). Analiza el movimiento de las voces y decide si el enlace es correcto.`,
      staff: cpStaff(task, cp, { cpClef: clef }),
      audio: cpAudio(task, cp, 'Enlace'),
      answer: { kind: 'proof' as const, parts, multi: true },
      answerTex: `\\begin{aligned}&${txt(`Movimiento: ${mo}`)} \\\\ &${txt(verdict)}\\end{aligned}`,
      hints: ['Mide los dos intervalos armónicos (de la nota grave a la aguda) y mira hacia dónde va cada voz.', RULE_PAR],
      steps: [
        step(`Intervalos: ${ivWord(v1.iv)} (${v1.num}) y después ${ivWord(v2.iv)} (${v2.num}). El contrapunto va de ${N(c)} a ${N(d)} y el cantus de ${N(a)} a ${N(b)}: movimiento **${mo}** (${MOTION_EXPLAIN[mo]}).`, { staff: cpStaff(task, cp, { cpClef: clef, labels: true }) }),
        step(`${verdict === 'Correcto' ? '**Correcto**' : `**${verdict}**`}: ${why[verdict]}.`),
      ],
    };
  }
  return null;
}

export const counterpointGenerators: readonly Generator[] = [intervals, errType, write];
