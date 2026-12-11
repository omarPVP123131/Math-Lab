// Contrapunto por especies a dos voces, estricto (a la manera de Fux y de los cursos de conservatorio), en mayor
// y en menor: reglas de cada especie, revisión de un contrapunto escrito (con el compás y las notas de cada
// falta), búsqueda de una solución y generación de cantus firmus.
//
// Especies: 1.ª nota contra nota; 2.ª dos blancas por redonda; 3.ª cuatro negras por redonda; 4.ª síncopas
// (blancas ligadas: silencio de blanca al principio, cada nota se ataca en el tiempo débil y se liga al fuerte
// del compás siguiente); 5.ª (florido) mezcla las anteriores con un ritmo dado compás por compás (blancas,
// negras y síncopas ligadas). Todas terminan con una redonda. El contrapunto va arriba o abajo del cantus firmus.
import { N, dia, intervalBetween, midi, type FullPitch, type Interval, type Key, type Pitch } from './theory';
import { keyScale } from './harmony';

export type Species = 1 | 2 | 3 | 4 | 5;
/** Figura de una nota del contrapunto florido. */
export type CpDur = 'w' | 'h' | 'q';
/**
 * Un ataque del ritmo de la 5.ª especie: compás (desde 0), posición en el compás (0, 1/4, 1/2, 3/4) y figura;
 * `tie`: la blanca del tercer tiempo se liga a la primera mitad del compás siguiente (síncopa).
 */
export interface CpAttack { bar: number; pos: number; d: CpDur; tie?: boolean }
/** Tarea de contrapunto; en la 5.ª especie, `rhythm` es el ritmo dado (un elemento por nota). */
export interface CpTask { key: Key; cf: FullPitch[]; species: Species; above: boolean; rhythm?: CpAttack[] }

export const SPECIES_NAME: Record<Species, string> = { 1: 'primera especie', 2: 'segunda especie', 3: 'tercera especie', 4: 'cuarta especie', 5: 'quinta especie (contrapunto florido)' };
export const SPECIES_RHYTHM: Record<Species, string> = {
  1: 'nota contra nota: una redonda contra cada redonda del cantus',
  2: 'dos blancas contra cada redonda del cantus y una redonda al final',
  3: 'cuatro negras contra cada redonda del cantus y una redonda al final',
  4: 'síncopas: silencio de blanca y después blancas ligadas de un compás al siguiente, con una redonda al final',
  5: 'blancas, negras y síncopas ligadas con el ritmo dado, y una redonda al final',
};

/** Número de notas (ataques) del contrapunto para un cantus de n notas (en la 5.ª especie, las de su ritmo). */
export function cpLength(s: Species, n: number, rh?: CpAttack[]): number {
  if (s === 5) { if (!rh) throw new Error('la quinta especie necesita su ritmo'); return rh.length; }
  return s === 1 ? n : s === 2 ? 2 * (n - 1) + 1 : s === 3 ? 4 * (n - 1) + 1 : n;
}

/**
 * Un momento: la nota `i` del contrapunto suena contra la del cantus del compás `bar` (desde 0), en la posición
 * `pos` del compás (0, 1/4, 1/2, 3/4). `attack`: la nota empieza ahí (en la 4.ª especie, la nota ligada vuelve a
 * sonar en el tiempo fuerte siguiente sin atacarse).
 */
export interface Moment { i: number; bar: number; pos: number; strong: boolean; attack: boolean; d?: CpDur; tie?: boolean }

export function moments(s: Species, n: number, rh?: CpAttack[]): Moment[] {
  if (s === 5) {
    // Florido: cada ataque con su figura; la blanca ligada vuelve a sonar (sin atacarse) al principio del compás siguiente.
    const out: Moment[] = [];
    cpLength(5, n, rh);
    rh!.forEach((a, i) => {
      out.push({ i, bar: a.bar, pos: a.pos, strong: a.pos === 0, attack: true, d: a.d, ...(a.tie ? { tie: true } : {}) });
      if (a.tie) out.push({ i, bar: a.bar + 1, pos: 0, strong: true, attack: false, d: 'h' });
    });
    return out.sort((a, b) => a.bar - b.bar || a.pos - b.pos);
  }
  const L = cpLength(s, n), out: Moment[] = [];
  for (let i = 0; i < L; i++) {
    if (i === L - 1) { out.push({ i, bar: n - 1, pos: 0, strong: true, attack: true }); continue; }
    if (s === 1) out.push({ i, bar: i, pos: 0, strong: true, attack: true });
    else if (s === 2) out.push({ i, bar: Math.floor(i / 2), pos: (i % 2) / 2, strong: i % 2 === 0, attack: true });
    else if (s === 3) out.push({ i, bar: Math.floor(i / 4), pos: (i % 4) / 4, strong: i % 4 === 0, attack: true });
    else {
      out.push({ i, bar: i, pos: 0.5, strong: false, attack: true });
      if (i <= n - 3) out.push({ i, bar: i + 1, pos: 0, strong: true, attack: false });
    }
  }
  return out.sort((a, b) => a.bar - b.bar || a.pos - b.pos);
}

/**
 * Ritmo de un contrapunto florido de n compases: el primero empieza con silencio de blanca (o dos blancas);
 * cada compás intermedio es de blancas, de negras o mixto, y una blanca en el tercer tiempo puede ligarse al
 * compás siguiente (síncopa); con `suspCadence`, la cadencia es la del retardo (la tónica ligada sobre el 2.º
 * grado del cantus que baja a la sensible). Termina con una redonda. Cada compás suma una redonda.
 */
export function makeRhythm5(n: number, rand: () => number, o: { suspCadence?: boolean } = {}): CpAttack[] {
  const pick = <T,>(xs: T[]) => xs[Math.min(xs.length - 1, Math.floor(rand() * xs.length))];
  for (let tries = 0; tries < 100; tries++) {
    const out: CpAttack[] = [];
    const susp = o.suspCadence ?? rand() < 0.7;
    let tiedIn = false;
    const bar = (b: number, pat: string) => {
      // Patrón: «-» silencio de blanca, «c» la blanca ligada que viene del compás anterior, h, q, «t» blanca ligada.
      let pos = 0;
      for (const ch of pat) {
        if (ch === '-' || ch === 'c') { pos += 0.5; continue; }
        const d: CpDur = ch === 'q' ? 'q' : ch === 'w' ? 'w' : 'h';
        out.push({ bar: b, pos, d, ...(ch === 't' ? { tie: true } : {}) });
        pos += d === 'q' ? 0.25 : d === 'h' ? 0.5 : 1;
      }
      tiedIn = pat.endsWith('t');
    };
    bar(0, pick(['-h', '-t', '-t', 'hh', 'ht']));
    for (let b = 1; b <= n - 3; b++) {
      const lastMid = b === n - 3;
      const free = lastMid && susp ? ['ht', 'qqt'] : ['hh', 'qqqq', 'qqqq', 'hqq', 'qqh', 'ht', 'qqt'];
      const after = lastMid && susp ? ['ct'] : ['ch', 'cqq', 'cqq', 'ct'];
      bar(b, pick(tiedIn ? after : free));
    }
    // Penúltimo compás: la sensible al final (con el retardo: la tónica ligada y la sensible en el tercer tiempo).
    if (susp && !tiedIn) continue;
    bar(n - 2, tiedIn ? 'ch' : pick(['hh', 'qqqq', 'hqq']));
    bar(n - 1, 'w');
    // Variedad: negras en algún compás y al menos una síncopa antes de la cadencia.
    const inner = out.filter(a => a.bar >= 1 && a.bar <= n - 3);
    if (!inner.some(a => a.d === 'q') || !out.some(a => a.tie && a.bar < n - 3)) continue;
    // Sin cuatro compases seguidos de negras (perdería el carácter florido).
    const qBars = [...new Set(out.filter(a => a.d === 'q').map(a => a.bar))].sort((a, b) => a - b);
    if (qBars.some((b, k) => qBars[k + 2] === b + 2)) continue;
    return out;
  }
  throw new Error('no se pudo formar el ritmo');
}

/** El ritmo en palabras, compás por compás (para el enunciado). */
export function rhythmWords(rh: CpAttack[], n: number): string[] {
  const W: Record<CpDur, string> = { w: 'redonda', h: 'blanca', q: 'negra' };
  const out: string[] = [];
  for (let b = 0; b < n; b++) {
    const parts: string[] = [];
    if (b === 0 && !rh.some(a => a.bar === 0 && a.pos === 0)) parts.push('silencio de blanca');
    if (rh.some(a => a.bar === b - 1 && a.tie)) parts.push('(la blanca ligada)');
    for (const a of rh.filter(x => x.bar === b)) parts.push(a.tie ? 'blanca ligada al compás siguiente' : W[a.d]);
    // «negra, negra, negra, negra» → «cuatro negras»; dos negras seguidas → «dos negras».
    const txt = parts.join(', ').replace(/negra, negra, negra, negra/, 'cuatro negras').replace(/negra, negra/g, 'dos negras').replace(/^blanca, blanca$/, 'dos blancas');
    out.push(txt);
  }
  return out;
}

// ── Notas de la tonalidad ────────────────────────────────────────────────────

const mod = (a: number, m: number) => ((a % m) + m) % m;
/** Grado (0 = tónica) y desviación respecto de la escala mayor o menor natural. */
export function degreeOf(key: Key, p: Pitch): { deg: number; d: number } {
  const deg = mod(p.step - key.tonic.step, 7);
  return { deg, d: p.alt - keyScale(key)[deg].alt };
}
/** En mayor, las notas de la escala; en menor, la natural más el 6.º y el 7.º elevados (melódica). */
export function inKey(key: Key, p: Pitch): boolean {
  const { deg, d } = degreeOf(key, p);
  return d === 0 || (key.minor && d === 1 && (deg === 5 || deg === 6));
}
export const isTonic = (key: Key, p: Pitch) => { const g = degreeOf(key, p); return g.deg === 0 && g.d === 0; };
/** Sensible: 7.º grado a un semitono de la tónica (elevado en menor). */
export const isLeading = (key: Key, p: Pitch) => { const g = degreeOf(key, p); return g.deg === 6 && g.d === (key.minor ? 1 : 0); };
export function leadingIn(key: Key): Pitch { const s = keyScale(key)[6]; return { step: s.step, alt: s.alt + (key.minor ? 1 : 0) }; }

// ── Intervalos ───────────────────────────────────────────────────────────────

export type VClass = 'p5' | 'p8' | 'imp' | 'dis';
export interface Vert { iv: Interval | null; cross: boolean; unison: boolean; cls: VClass; num: number }
/** Intervalo armónico entre la nota del contrapunto y la del cantus (de la grave a la aguda). */
export function vert(above: boolean, cp: FullPitch, cf: FullPitch): Vert {
  let lo = above ? cf : cp, hi = above ? cp : cf;
  const cross = dia(hi) < dia(lo) || (dia(hi) === dia(lo) && midi(hi) < midi(lo));
  if (cross) [lo, hi] = [hi, lo];
  const iv = intervalBetween(lo, hi);
  const unison = dia(lo) === dia(hi) && midi(lo) === midi(hi);
  return { iv, cross, unison, cls: classOf(iv), num: iv?.num ?? dia(hi) - dia(lo) + 1 };
}
export function classOf(iv: Interval | null): VClass {
  if (!iv) return 'dis';
  const s = iv.num > 8 ? mod(iv.num - 1, 7) + 1 : iv.num;
  if (iv.q === 'J' && (s === 1 || s === 8)) return 'p8';
  if (iv.q === 'J' && s === 5) return 'p5';
  if ((iv.q === 'M' || iv.q === 'm') && (s === 3 || s === 6)) return 'imp';
  return 'dis';
}
const consonant = (v: Vert) => v.cls !== 'dis';
/** Número del intervalo como se escribe en los ejercicios: 8 para la octava, 10 para la décima… */
export const ivNum = (v: Vert) => v.num;

// ── Faltas ───────────────────────────────────────────────────────────────────

export type CpCode =
  | 'len' | 'key' | 'start' | 'end' | 'penult' | 'dis' | 'unison' | 'cross' | 'dist' | 'range'
  | 'par5' | 'par8' | 'con58' | 'direct' | 'downPar' | 'imperfectRun'
  | 'rep' | 'leap' | 'leapRecover' | 'leapsSame' | 'lt' | 'sixth' | 'seventh' | 'susp' | 'falseRel';

/** Nombre corto de cada falta (para las opciones de «encuentra el error» y los resúmenes). */
export const CP_NAME: Record<CpCode, string> = {
  len: 'número de notas', key: 'nota ajena a la tonalidad', start: 'comienzo sin consonancia perfecta', end: 'final sin unísono ni octava en la tónica',
  penult: 'cadencia sin sensible', dis: 'disonancia no permitida', unison: 'unísono en medio del contrapunto', cross: 'cruce de voces',
  dist: 'voces a más de una duodécima', range: 'ámbito mayor que una décima', par5: 'quintas paralelas', par8: 'octavas paralelas',
  con58: 'quintas u octavas por movimiento contrario', direct: 'quinta u octava directa', downPar: 'quintas u octavas en tiempos fuertes seguidos',
  imperfectRun: 'más de tres terceras o sextas seguidas', rep: 'nota repetida', leap: 'salto prohibido', leapRecover: 'salto grande sin cambiar de dirección',
  leapsSame: 'saltos seguidos en la misma dirección', lt: 'la sensible no sube a la tónica', sixth: 'el 6.º grado elevado no sube a la sensible',
  seventh: 'el 7.º grado natural sube', susp: 'retardo mal resuelto', falseRel: 'falsa relación',
};

/** Una falta: código, compás (desde 1; `bar2` si son dos), nota del contrapunto (índice) y explicación. */
export interface CpIssue { code: CpCode; bar: number; bar2?: number; note: number; text: string }

const where = (b: number, b2?: number) => b2 !== undefined && b2 !== b ? `Compases ${b}–${b2}` : `Compás ${b}`;
const melName = (a: FullPitch, b: FullPitch) => { const lo = dia(a) <= dia(b) ? a : b, hi = lo === a ? b : a; return intervalBetween(lo, hi); };
const ORD = ['', 'unísono', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'séptima', 'octava', 'novena', 'décima', 'undécima', 'duodécima', 'decimotercera', 'decimocuarta', 'decimoquinta'];
const Q_FEM: Record<string, string> = { dd: 'doble disminuida', d: 'disminuida', m: 'menor', M: 'mayor', J: 'justa', A: 'aumentada', AA: 'doble aumentada' };
const Q_MASC: Record<string, string> = { dd: 'doble disminuido', d: 'disminuido', m: 'menor', M: 'mayor', J: 'justo', A: 'aumentado', AA: 'doble aumentado' };
export const ivWord = (iv: Interval | null) => !iv ? 'intervalo irregular' : `${ORD[iv.num] ?? `${iv.num}.ª`} ${iv.num === 1 ? Q_MASC[iv.q] : Q_FEM[iv.q]}`;

export interface CheckOpts { partial?: boolean; ignore?: CpCode[] }

/**
 * Revisa un contrapunto. Con `partial`, `cp` puede ser el principio del contrapunto: se omiten las reglas que
 * necesitan notas que aún no están (la resolución de una disonancia, el cambio de dirección tras un salto, la
 * cadencia), de modo que una búsqueda nota por nota puede descartar pronto los caminos sin salida.
 */
export function checkCp(task: CpTask, cp: FullPitch[], o: CheckOpts = {}): CpIssue[] {
  const { key, cf, species: s, above } = task;
  const n = cf.length, L = cpLength(s, n, task.rhythm);
  const out: CpIssue[] = [];
  if (!o.partial && cp.length !== L) return [{ code: 'len', bar: 1, note: 0, text: `Se esperan ${L} notas (${SPECIES_RHYTHM[s]}) y hay ${cp.length}.` }];
  const ms = moments(s, n, task.rhythm).filter(m => m.i < cp.length);
  const att: Moment[] = [];
  for (const m of ms) if (m.attack) att[m.i] = m;
  const add = (code: CpCode, bar: number, note: number, text: string, bar2?: number) => {
    if (!out.some(x => x.code === code && x.bar === bar + 1 && x.note === note)) out.push({ code, bar: bar + 1, note, text: `${where(bar + 1, bar2 !== undefined ? bar2 + 1 : undefined)}: ${text}`, ...(bar2 !== undefined && bar2 !== bar ? { bar2: bar2 + 1 } : {}) });
  };
  const V = (m: Moment) => vert(above, cp[m.i], cf[m.bar]);
  const steps = (i: number) => dia(cp[i + 1]) - dia(cp[i]);           // movimiento de la nota i a la i+1
  const last = L - 1;

  // Notas de la tonalidad.
  cp.forEach((p, i) => { if (!inKey(key, p)) add('key', att[i].bar, i, `${N(p)} no pertenece a la tonalidad; en el contrapunto estricto no se usan notas cromáticas.`); });

  // Intervalos armónicos de cada momento.
  for (const m of ms) {
    const v = V(m), p = cp[m.i], c = cf[m.bar];
    if (v.cross) add('cross', m.bar, m.i, `${N(p)} queda ${above ? 'debajo' : 'arriba'} del cantus (${N(c)}): las voces se cruzan.`);
    if (v.num > 12) add('dist', m.bar, m.i, `entre ${N(p)} y ${N(c)} hay más de una duodécima; acerca las voces.`);
    const ends = m.i === 0 || m.i === last;
    if (v.unison && !ends && (s === 1 || s === 4 || m.strong || (s === 5 && m.d !== 'q'))) add('unison', m.bar, m.i, `unísono (${N(p)}) en medio del contrapunto; solo se permite al principio y al final.`);
    if (consonant(v)) continue;
    const dis = `${N(p)} contra ${N(c)} forma una ${ivWord(v.iv)}, que es disonante${v.num % 7 === 4 ? ' (a dos voces la cuarta justa es disonancia)' : ''}`;
    if (s === 1) { add('dis', m.bar, m.i, `${dis}; en la primera especie todos los intervalos son consonantes.`); continue; }
    if (s === 4 || (s === 5 && (!m.attack || m.tie))) {
      if (m.attack) { add('dis', m.bar, m.i, `${dis}; la nota que se liga debe prepararse con una consonancia${s === 4 ? ' en el tiempo débil' : ''}.`); continue; }
      // Retardo: la nota ligada es disonante en el tiempo fuerte y resuelve bajando un grado a una consonancia.
      if (m.i + 1 >= cp.length) continue;
      const r = cp[m.i + 1], rv = vert(above, r, c), sd = dia(r) - dia(p);
      const name = above ? `${v.num}-${rv.num}` : `${v.num}-${rv.num}`;
      if (sd !== -1) add('susp', m.bar, m.i, `el retardo (${N(p)}, ${v.num}.ª contra ${N(c)}) debe resolver bajando un grado; ${N(r)} no lo hace.`);
      else if (!consonant(rv)) add('susp', m.bar, m.i, `el retardo (${N(p)}) resuelve en ${N(r)}, que también es disonante contra ${N(c)}.`);
      else if (above && v.num === 2) add('susp', m.bar, m.i, `retardo 2-1: la segunda resuelve en unísono, lo que no se permite.`);
      else if (!above && (v.num === 7 || v.num === 14)) add('susp', m.bar, m.i, `retardo ${name} en la voz inferior: la séptima resuelve en octava, lo que no se permite.`);
      continue;
    }
    if (m.strong) { add('dis', m.bar, m.i, `${dis}; en el tiempo fuerte el intervalo tiene que ser consonante.`); continue; }
    // Tiempos débiles de la 2.ª y la 3.ª especie: nota de paso, bordadura o cambiata.
    const i = m.i;
    if (i + 1 >= cp.length) continue;
    const a = dia(cp[i]) - dia(cp[i - 1]), b = steps(i);
    const passing = Math.abs(a) === 1 && Math.abs(b) === 1 && Math.sign(a) === Math.sign(b);
    const quarter = s === 3 || (s === 5 && m.d === 'q');
    const neighbor = quarter && Math.abs(a) === 1 && a === -b && midi(cp[i + 1]) === midi(cp[i - 1]);
    if (passing || neighbor) continue;
    if (quarter && m.pos === 0.25 && a === -1 && b === -2) {
      if (i + 2 >= cp.length) continue;
      if (steps(i + 1) === 1) continue;                                // cambiata: baja por grado, salta una 3.ª abajo y sube por grado
    }
    add('dis', m.bar, i, s === 2 || !quarter ? `${dis}; ${s === 5 ? 'una blanca disonante' : 'en el tiempo débil la disonancia'} solo puede ser nota de paso (entre dos notas por grado conjunto, en la misma dirección).` : `${dis}; la disonancia solo puede ser nota de paso, bordadura o cambiata.`);
  }

  // Comienzo y cadencia.
  if (cp.length) {
    const v = V(att[0]);
    const ok = above ? (v.cls === 'p8' || v.cls === 'p5') && !v.cross : v.cls === 'p8' && !v.cross;
    if (!ok) add('start', att[0].bar, 0, `${above ? 'arriba del cantus el contrapunto empieza en unísono, quinta u octava justa' : 'debajo del cantus el contrapunto empieza en unísono u octava (la quinta abajo haría oír otra tonalidad)'}; ${N(cp[0])} contra ${N(cf[att[0].bar])} es una ${ivWord(v.iv)}.`);
  }
  if (cp.length > last - 1 && last >= 1) {
    const p = cp[last - 1];
    if (!isLeading(key, p)) add('penult', att[last - 1].bar, last - 1, `la nota anterior a la final tiene que ser la sensible (${N(leadingIn(key))}), que sube a la tónica; ${N(p)} no lo es.`);
  }
  if (cp.length > last) {
    const p = cp[last], v = V(att[last]);
    if (!isTonic(key, p) || v.cls !== 'p8') add('end', n - 1, last, `el contrapunto termina en la tónica, en unísono u octava con el cantus; ${N(p)} contra ${N(cf[n - 1])} no lo hace.`);
    else if (dia(p) - dia(cp[last - 1]) !== 1) add('end', n - 1, last, `la sensible (${N(cp[last - 1])}) tiene que subir un grado a la tónica final; ${N(p)} está en otra octava.`);
  }

  // Movimiento entre compases: paralelas, directas y falsas relaciones.
  for (let i = 1; i < cp.length; i++) {
    const m1 = att[i - 1], m2 = att[i];
    if (m1.bar === m2.bar) continue;
    const v1 = vert(above, cp[i - 1], cf[m1.bar]), v2 = vert(above, cp[i], cf[m2.bar]);
    const dCp = Math.sign(midi(cp[i]) - midi(cp[i - 1])), dCf = Math.sign(midi(cf[m2.bar]) - midi(cf[m1.bar]));
    const pair = `${N(cp[i - 1])}–${N(cf[m1.bar])} y ${N(cp[i])}–${N(cf[m2.bar])}`;
    // Después de una síncopa (4.ª especie o blanca ligada en la 5.ª) se compara la preparación con la nota siguiente.
    const sync = s === 4 || (s === 5 && !!m1.tie);
    if (dCp !== 0 && (v1.cls === 'p5' || v1.cls === 'p8') && v1.cls === v2.cls) {
      const w = v1.cls === 'p5' ? 'quintas' : 'octavas (o unísonos)';
      if (sync) add(v1.cls === 'p5' ? 'par5' : 'par8', m1.bar, i, `${w} en tiempos débiles seguidos (${pair}); la síncopa no las disimula.`, m2.bar);
      else if (dCp === dCf) add(v1.cls === 'p5' ? 'par5' : 'par8', m1.bar, i, `${w} paralelas (${pair}).`, m2.bar);
      else add('con58', m1.bar, i, `${w} consecutivas por movimiento contrario (${pair}); también se evitan.`, m2.bar);
    } else if (!sync && dCp !== 0 && dCp === dCf && (v2.cls === 'p5' || v2.cls === 'p8') && !v2.unison) {
      add('direct', m1.bar, i, `${v2.cls === 'p5' ? 'quinta' : 'octava'} directa (oculta): las dos voces llegan en la misma dirección a una consonancia perfecta (${N(cp[i])}–${N(cf[m2.bar])}).`, m2.bar);
    } else if (!sync && dCp !== 0 && dCp === dCf && v2.unison) {
      add('direct', m1.bar, i, `unísono directo: las dos voces llegan en la misma dirección a ${N(cp[i])}.`, m2.bar);
    }
    // Falsa relación: la misma nota con distinta alteración en una voz y en la otra, en compases vecinos.
    const fr = (a: FullPitch, b: FullPitch) => a.step === b.step && a.alt !== b.alt;
    if (fr(cp[i], cf[m1.bar]) || fr(cp[i - 1], cf[m2.bar])) {
      const [x, y] = fr(cp[i], cf[m1.bar]) ? [cf[m1.bar], cp[i]] : [cp[i - 1], cf[m2.bar]];
      add('falseRel', m1.bar, i, `falsa relación entre ${N(x)} y ${N(y)} (la misma nota con distinta alteración en voces diferentes).`, m2.bar);
    }
  }
  // 2.ª especie: quintas u octavas de tiempo fuerte a tiempo fuerte.
  if (s === 2) for (let b = 1; b < n - 1; b++) {
    const i1 = 2 * (b - 1), i2 = 2 * b;
    if (i2 >= cp.length) break;
    const v1 = vert(above, cp[i1], cf[b - 1]), v2 = vert(above, cp[i2], cf[b]);
    if ((v1.cls === 'p5' || v1.cls === 'p8') && v1.cls === v2.cls && midi(cp[i1]) !== midi(cp[i2])) add('downPar', b - 1, i2, `${v1.cls === 'p5' ? 'quintas' : 'octavas'} en tiempos fuertes seguidos (${N(cp[i1])}–${N(cf[b - 1])} y ${N(cp[i2])}–${N(cf[b])}): la nota del tiempo débil no basta para separarlas.`, b);
  }
  // 5.ª especie: quintas u octavas de un tiempo fuerte al siguiente, si el primero es una blanca (solo otra nota en
  // medio, como en la 2.ª especie) y los dos se atacan.
  if (s === 5) for (let b = 1; b < n - 1; b++) {
    const x = ms.find(m => m.bar === b - 1 && m.pos === 0 && m.attack), y = ms.find(m => m.bar === b && m.pos === 0 && m.attack);
    if (!x || !y || x.d !== 'h') continue;
    const v1 = vert(above, cp[x.i], cf[b - 1]), v2 = vert(above, cp[y.i], cf[b]);
    if ((v1.cls === 'p5' || v1.cls === 'p8') && v1.cls === v2.cls && midi(cp[x.i]) !== midi(cp[y.i])) add('downPar', b - 1, y.i, `${v1.cls === 'p5' ? 'quintas' : 'octavas'} en tiempos fuertes seguidos (${N(cp[x.i])}–${N(cf[b - 1])} y ${N(cp[y.i])}–${N(cf[b])}): una sola blanca en medio no basta para separarlas.`, b);
  }
  // 1.ª especie: no más de tres terceras o sextas paralelas seguidas.
  if (s === 1) {
    let run = 1;
    for (let i = 1; i < cp.length; i++) {
      const a = vert(above, cp[i - 1], cf[i - 1]), b = vert(above, cp[i], cf[i]);
      const same = a.cls === 'imp' && b.cls === 'imp' && mod(a.num - 1, 7) === mod(b.num - 1, 7) && Math.sign(midi(cp[i]) - midi(cp[i - 1])) === Math.sign(midi(cf[i]) - midi(cf[i - 1]));
      run = same ? run + 1 : 1;
      if (run === 4) add('imperfectRun', i - 3, i, `cuatro ${mod(b.num - 1, 7) === 2 ? 'terceras' : 'sextas'} paralelas seguidas; con más de tres las voces pierden independencia.`, i);
    }
  }

  // Melodía del contrapunto.
  for (let i = 1; i < cp.length; i++) {
    const a = cp[i - 1], b = cp[i], st = dia(b) - dia(a), bar = att[i - 1].bar, bar2 = att[i].bar;
    if (st === 0 && midi(a) === midi(b)) { add('rep', bar, i, `${N(b)} se repite; ${s === 4 ? 'cada síncopa tiene que cambiar de nota' : s === 5 ? 'en el contrapunto florido una nota solo se prolonga con ligadura' : 'en el contrapunto estricto no se repiten notas'}.`, bar2); continue; }
    const iv = melName(a, b);
    const up = st > 0 || (st === 0 && midi(b) > midi(a));
    if (!iv || ['A', 'AA', 'd', 'dd'].includes(iv.q)) { add('leap', bar, i, `intervalo melódico ${ivWord(iv)} (${N(a)}–${N(b)}); los intervalos aumentados y disminuidos no se cantan.`, bar2); continue; }
    if (iv.num === 7) add('leap', bar, i, `salto de séptima (${N(a)}–${N(b)}).`, bar2);
    else if (iv.num > 8) add('leap', bar, i, `salto mayor que una octava (${N(a)}–${N(b)}).`, bar2);
    else if (iv.num === 6 && (iv.q === 'M' || !up)) add('leap', bar, i, `salto de ${ivWord(iv)} ${up ? 'ascendente' : 'descendente'} (${N(a)}–${N(b)}); de las sextas solo se permite la menor ascendente.`, bar2);
  }
  for (let i = 1; i + 1 < cp.length; i++) {
    const s1 = dia(cp[i]) - dia(cp[i - 1]), s2 = dia(cp[i + 1]) - dia(cp[i]), bar = att[i - 1].bar, bar2 = att[i + 1].bar;
    if (Math.abs(s1) >= 4 && Math.sign(s2) === Math.sign(s1)) add('leapRecover', att[i].bar, i + 1, `después del salto ${N(cp[i - 1])}–${N(cp[i])} (más grande que una cuarta) la melodía tiene que cambiar de dirección; ${N(cp[i + 1])} sigue en la misma.`, bar2);
    else if (Math.abs(s1) >= 2 && Math.abs(s2) >= 2 && Math.sign(s1) === Math.sign(s2)) {
      const tot = Math.abs(dia(cp[i + 1]) - dia(cp[i - 1]));
      const third = i + 2 < cp.length && Math.abs(dia(cp[i + 2]) - dia(cp[i + 1])) >= 2 && Math.sign(dia(cp[i + 2]) - dia(cp[i + 1])) === Math.sign(s1);
      if (tot === 6 || tot > 7) add('leapsSame', bar, i + 1, `dos saltos seguidos en la misma dirección (${N(cp[i - 1])}–${N(cp[i])}–${N(cp[i + 1])}) que abarcan ${tot === 6 ? 'una séptima' : 'más de una octava'}.`, bar2);
      else if (third) add('leapsSame', bar, i + 2, `tres saltos seguidos en la misma dirección (${N(cp[i - 1])}–${N(cp[i])}–${N(cp[i + 1])}–${N(cp[i + 2])}).`, att[i + 2].bar);
    }
  }
  // Grados móviles del menor y la sensible.
  for (let i = 0; i + 1 < cp.length; i++) {
    const p = cp[i], q = cp[i + 1], g = degreeOf(key, p), st = dia(q) - dia(p), bar = att[i].bar;
    if (key.minor && g.deg === 6 && g.d === 1 && !(st === 1 && isTonic(key, q))) add('lt', bar, i + 1, `la sensible ${N(p)} tiene que subir a la tónica; para bajar se usa el 7.º grado sin elevar.`, att[i + 1].bar);
    if (key.minor && g.deg === 5 && g.d === 1 && !(st === 1 && isLeading(key, q))) add('sixth', bar, i + 1, `el 6.º grado elevado (${N(p)}) solo se usa para subir a la sensible.`, att[i + 1].bar);
    if (key.minor && g.deg === 6 && g.d === 0 && st > 0) add('seventh', bar, i + 1, `el 7.º grado sin elevar (${N(p)}) no sube; para ir a la tónica se usa la sensible.`, att[i + 1].bar);
  }
  // Ámbito: no más de una décima.
  if (cp.length > 1) {
    const ds = cp.map(dia), lo = Math.min(...ds), hi = Math.max(...ds);
    if (hi - lo > 9) { const j = ds.findIndex((_d, k) => { const sub = ds.slice(0, k + 1); return Math.max(...sub) - Math.min(...sub) > 9; }); add('range', att[j].bar, j, `la melodía abarca de ${N(cp[ds.indexOf(lo)])} a ${N(cp[ds.indexOf(hi)])}, más de una décima.`); }
  }
  return (o.ignore ? out.filter(x => !o.ignore!.includes(x.code)) : out).sort((a, b) => a.bar - b.bar || a.note - b.note);
}

// ── Búsqueda de una solución ─────────────────────────────────────────────────

/** Notas candidatas (de la tonalidad) entre las posiciones diatónicas lo y hi. */
export function cpPool(key: Key, lo: number, hi: number): FullPitch[] {
  const sc = keyScale(key), out: FullPitch[] = [];
  for (let d = lo; d <= hi; d++) {
    const step = mod(d, 7), deg = mod(step - key.tonic.step, 7), base = sc[deg];
    out.push({ step, alt: base.alt, oct: Math.floor(d / 7) });
    if (key.minor && (deg === 5 || deg === 6)) out.push({ step, alt: base.alt + 1, oct: Math.floor(d / 7) });
  }
  return out;
}
/** Región del contrapunto: entre el cantus y una duodécima de él, del lado que toca. */
export function cpRegion(task: CpTask): [number, number] {
  const ds = task.cf.map(dia), lo = Math.min(...ds), hi = Math.max(...ds);
  return task.above ? [lo + 1, hi + 11] : [lo - 11, hi - 1];
}

/**
 * Un contrapunto correcto para el cantus (o null si no se encontró dentro del presupuesto). La búsqueda prefiere
 * movimientos por grado conjunto y consonancias imperfectas, con el azar de `rand` (determinista con la semilla).
 */
export function solveCp(task: CpTask, rand: () => number, o: { budget?: number; region?: [number, number]; ignore?: CpCode[] } = {}): FullPitch[] | null {
  const budget = o.budget ?? 6000;
  const L = cpLength(task.species, task.cf.length, task.rhythm);
  const [lo, hi] = o.region ?? cpRegion(task);
  const cand = cpPool(task.key, lo - 1, hi + 1);
  const ms = moments(task.species, task.cf.length, task.rhythm).filter(m => m.attack);
  let nodes = 0;
  const cp: FullPitch[] = [];
  const score = (p: FullPitch, i: number): number => {
    let w = 1;
    if (i > 0) { const st = Math.abs(dia(p) - dia(cp[i - 1])); w *= st === 1 ? 5 : st === 2 ? 2.2 : st === 3 ? 1.2 : st === 4 ? 0.7 : 0.3; }
    const m = ms[i], v = vert(task.above, p, task.cf[m.bar]);
    if (m.strong && v.cls === 'imp') w *= 1.8;
    return w * (0.25 + rand());
  };
  const rec = (i: number): boolean => {
    if (i === L) return true;
    if (++nodes > budget) return false;
    let opts = cand;
    if (i === L - 1) opts = cand.filter(p => isTonic(task.key, p));
    else if (i === L - 2) opts = cand.filter(p => isLeading(task.key, p));
    else if (i === 0) opts = cand.filter(p => isTonic(task.key, p) || degreeOf(task.key, p).deg === 4 && degreeOf(task.key, p).d === 0);
    const order = opts.map(p => ({ p, w: score(p, i) })).sort((a, b) => b.w - a.w);
    for (const { p } of order) {
      cp.push(p);
      if (!checkCp(task, cp, { partial: true, ignore: o.ignore }).length && rec(i + 1)) return true;
      cp.pop();
      if (nodes > budget) return false;
    }
    return false;
  };
  if (!rec(0)) return null;
  return checkCp(task, cp, { ignore: o.ignore }).length ? null : [...cp];
}

// ── Cantus firmus ────────────────────────────────────────────────────────────

/**
 * Cantus firmus de `len` notas en la tonalidad, con la tónica en la posición diatónica `tonicDia`: empieza y
 * termina en la tónica, llega a ella desde el 2.º grado, avanza sobre todo por grado conjunto (saltos de 3.ª a
 * 5.ª, compensados), sin notas repetidas, sin intervalos aumentados ni disminuidos, con una sola nota más aguda
 * y un ámbito de una 5.ª a una 8.ª. En menor no usa el 7.º grado.
 */
export function makeCf(key: Key, len: number, tonicDia: number, rand: () => number): FullPitch[] | null {
  const sc = keyScale(key);
  const at = (d: number): FullPitch => { const deg = mod(d - tonicDia, 7); return { step: mod(d, 7), alt: sc[deg].alt, oct: Math.floor(d / 7) }; };
  for (let tries = 0; tries < 200; tries++) {
    const ds = [tonicDia];
    let ok = true;
    for (let i = 1; i < len - 2 && ok; i++) {
      const prev = ds[i - 1], prevStep = i > 1 ? ds[i - 1] - ds[i - 2] : 0;
      const moves = [-4, -3, -2, -1, 1, 2, 3, 4].filter(m => {
        const d = prev + m;
        if (d < tonicDia - 3 || d > tonicDia + 7) return false;
        if (Math.abs(prevStep) >= 2 && Math.sign(m) === Math.sign(prevStep)) return false;   // salto: cambia de dirección
        if (Math.abs(prevStep) >= 2 && Math.abs(m) >= 2) return false;                         // sin saltos seguidos
        const deg = mod(d - tonicDia, 7);
        if (key.minor && deg === 6) return false;
        if (!key.minor && mod(prev - tonicDia, 7) === 6 && d !== prev + 1) return false;       // la sensible sube a la tónica
        if (i >= 3 && d === ds[i - 2] && prev === ds[i - 3]) return false;                    // sin vaivén x y x y
        const iv = melName(at(prev), at(d));
        return !!iv && ['J', 'M', 'm'].includes(iv.q) && iv.num <= 5;
      });
      if (!moves.length) { ok = false; break; }
      const w = moves.map(m => (Math.abs(m) === 1 ? 4 : Math.abs(m) === 2 ? 1.6 : 0.6) * (0.3 + rand()));
      ds.push(prev + moves[w.indexOf(Math.max(...w))]);
    }
    if (!ok) continue;
    // Llegada: …, 2.º grado, tónica (desde arriba).
    const pen = tonicDia + 1, before = ds[ds.length - 1];
    const ivIn = melName(at(before), at(pen));
    if (!ivIn || !['J', 'M', 'm'].includes(ivIn.q) || ivIn.num > 5 || before === pen) continue;
    const prevStep = ds.length > 1 ? before - ds[ds.length - 2] : 0;
    if (Math.abs(prevStep) >= 2 && Math.sign(pen - before) === Math.sign(prevStep)) continue;
    if (Math.abs(prevStep) >= 2 && Math.abs(pen - before) >= 2) continue;
    if (!key.minor && mod(before - tonicDia, 7) === 6) continue;
    ds.push(pen, tonicDia);
    const hiD = Math.max(...ds), loD = Math.min(...ds);
    if (ds.filter(d => d === hiD).length !== 1 || hiD - loD < (len >= 8 ? 4 : 3) || hiD - loD > 7) continue;
    if (ds.filter(d => d === tonicDia).length > 3) continue;
    return ds.map(at);
  }
  return null;
}

// ── Análisis de un contrapunto correcto ──────────────────────────────────────

/**
 * Nombre de un retardo por sus intervalos, reducidos como se cifran: arriba del cantus 7-6, 4-3, 9-8 (11-10 es
 * un 4-3 compuesto); abajo 2-3, 4-5 (9-10 es un 2-3 compuesto).
 */
export function suspName(above: boolean, a: number, b: number): string {
  while (above ? a >= 10 : a >= 9) { a -= 7; b -= 7; }
  return `${a}-${b}`;
}

export type CpRole = 'cons' | 'passing' | 'neighbor' | 'cambiata' | 'susp';
export const ROLE_NAME: Record<CpRole, string> = { cons: 'consonancia', passing: 'nota de paso', neighbor: 'bordadura', cambiata: 'cambiata', susp: 'retardo' };
/** Cada momento con su intervalo y su papel: consonancia, nota de paso, bordadura, cambiata o retardo («7-6»). */
export interface CpMoment extends Moment { v: Vert; role: CpRole; susp?: string }
export function analyzeCp(task: CpTask, cp: FullPitch[]): CpMoment[] {
  const ms = moments(task.species, task.cf.length, task.rhythm).filter(m => m.i < cp.length);
  return ms.map(m => {
    const v = vert(task.above, cp[m.i], task.cf[m.bar]);
    if (v.cls !== 'dis') return { ...m, v, role: 'cons' as const };
    if ((task.species === 4 || task.species === 5) && !m.attack && m.i + 1 < cp.length) {
      const rv = vert(task.above, cp[m.i + 1], task.cf[m.bar]);
      return { ...m, v, role: 'susp' as const, susp: suspName(task.above, v.num, rv.num) };
    }
    const i = m.i;
    const a = i > 0 ? dia(cp[i]) - dia(cp[i - 1]) : 0, b = i + 1 < cp.length ? dia(cp[i + 1]) - dia(cp[i]) : 0;
    if (Math.abs(a) === 1 && Math.abs(b) === 1 && Math.sign(a) === Math.sign(b)) return { ...m, v, role: 'passing' as const };
    if (Math.abs(a) === 1 && a === -b) return { ...m, v, role: 'neighbor' as const };
    return { ...m, v, role: 'cambiata' as const };
  });
}
/** Tipo de movimiento entre dos momentos: paralelo (mismo intervalo), directo, contrario u oblicuo. */
export type Motion = 'paralelo' | 'directo' | 'contrario' | 'oblicuo';
export function motionOf(a1: FullPitch, a2: FullPitch, b1: FullPitch, b2: FullPitch): Motion {
  const da = Math.sign(midi(a2) - midi(a1)), db = Math.sign(midi(b2) - midi(b1));
  if (da === 0 || db === 0) return 'oblicuo';
  if (da !== db) return 'contrario';
  const lo1 = midi(a1) <= midi(b1) ? [a1, b1] : [b1, a1], lo2 = midi(a2) <= midi(b2) ? [a2, b2] : [b2, a2];
  return dia(lo1[1]) - dia(lo1[0]) === dia(lo2[1]) - dia(lo2[0]) ? 'paralelo' : 'directo';
}
