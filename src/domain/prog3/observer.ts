// Programación 3, Unidad 5, segunda parte (0.85.0): el patrón observador. Un objeto (el sujeto: Termometro, Producto)
// guarda una lista de referencias a objetos de una interfaz (los observadores: Observador, Suscriptor); suscribe(o) agrega
// uno al final y cambia(x) guarda el valor nuevo y le avisa a cada uno, en el orden de la lista, llamando a su método.
// El sujeto no sabe de qué clase es cada observador: solo que implementa la interfaz.
//
// - ob-trace: qué imprime un programa con un sujeto y sus observadores: todos suscritos desde el principio (básico),
//   suscripciones entre los cambios y un observador suscrito dos veces (normal), dos sujetos que comparten un observador
//   (intermedio) y un sujeto que solo avisa cuando el valor cambia de verdad (difícil).
// - ob-count: cuántas veces se llama al método de los observadores, cuántos renglones se imprimen, cuántos avisos recibe
//   un objeto y cuántos elementos tiene la lista.
// - ob-errors: qué error tiene un programa con el patrón: la lista es de una clase concreta, una clase no implementa la
//   interfaz, se avisa antes de guardar el valor nuevo, un observador se suscribe tarde; o ninguno.
//
// La lista es vector<Observador *> en C++, ArrayList<Observador> en Java, una lista en Python y Vec<&'a dyn Observador>
// en Rust. C no tiene clases: su pestaña lo explica (y muestra el programa en C++).
import type { ChoiceOption, Exercise, Generator, ProofPart, Step, TableSpec, Trap } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { Q } from '../../core/numbers/rational';
import {
  bin, fld, fn, fset, listingOf, lrefadd, lreffor, mexec, obj, oself, print, rref, run, sref, TypeMismatch,
  type CallRow, type Expr, type ORef, type Program, type Stmt, type StructDef,
} from '../programming/lang';
import { c, execStep, numberSpec, outputExercise, type Base } from '../programming/shared';
import { callsStep } from '../programming/routines/lib';
import { iff, k } from '../programming/structs/lib';
import { dropC } from '../prog2/classes';

export const NO_C_OB = 'C no tiene clases ni interfaces: un «observador» se programa con un arreglo de apuntadores a función (void (*avisa[10])(int)) guardado en una struct, que el sujeto recorre al cambiar. Este ejercicio usa C++, Java, Python y Rust.';

const v = (name: string): Expr => ({ k: 'var', name });
/** Elección uniforme (SimpleRng.pick se inclina hacia el primero). */
const any = <T>(r: Rng, xs: readonly T[]): T => xs[Math.floor(r.next() * xs.length)];

// ── Las familias ───────────────────────────────────────────────────────────────────────────────────

interface OKid {
  st: string;
  /** su atributo (y el parámetro de su constructor) */
  f: string;
  val: (r: Rng) => number;
  /** el cuerpo del método de la interfaz, con el atributo S.f y el parámetro p */
  body: (S: ORef, p: Expr) => Stmt[];
  /** lo que imprime con su atributo f al recibir x (null: nada) */
  out: (f: number, x: number) => string | null;
  idea: string;
  /** ¿imprime siempre? */
  always: boolean;
}
interface OFam {
  iface: string; m: string; p: string; self: string;
  kids: OKid[];
  /** el sujeto: su clase, su nombre de objeto en C, su atributo con el valor y el parámetro de cambia */
  subj: string; sself: string; val: string; sp: string;
  /** el nombre del objeto sujeto (con uno solo) y los de dos sujetos */
  one: string; two: [string, string];
  init: (r: Rng) => number;
  input: (r: Rng) => number;
  idea: string;
}
const LIST = 'obs', SUB = 'suscribe', SET = 'cambia';

const TEMP: OFam = {
  iface: 'Observador', m: 'actualiza', p: 't', self: 'ob',
  kids: [
    {
      st: 'Pantalla', f: 'num', val: r => r.int(1, 9), always: true,
      body: (S, p) => [print(true, 'pantalla ', fld(S, 'num'), ': ', p)],
      out: (f, x) => `pantalla ${f}: ${x}`,
      idea: `${c('Pantalla')} muestra cada temperatura que recibe, con su número.`,
    },
    {
      st: 'Alarma', f: 'limite', val: r => r.int(5, 7) * 5, always: false,
      body: (S, p) => [iff(bin('>', p, fld(S, 'limite')), [print(true, 'alarma: ', p, ' > ', fld(S, 'limite'))])],
      out: (f, x) => (x > f ? `alarma: ${x} > ${f}` : null),
      idea: `${c('Alarma')} solo imprime si la temperatura pasa de su límite (${c('t > limite')}); si no, no hace nada.`,
    },
    {
      st: 'Diferencia', f: 'base', val: r => r.int(4, 5) * 5, always: true,
      body: (S, p) => [print(true, 'diferencia: ', bin('-', p, fld(S, 'base')))],
      out: (f, x) => `diferencia: ${x - f}`,
      idea: `${c('Diferencia')} imprime cuánto se aleja la temperatura de su base (${c('t - base')}, que puede ser negativo).`,
    },
  ],
  subj: 'Termometro', sself: 'th', val: 'temp', sp: 't', one: 'th', two: ['sala', 'patio'],
  init: r => r.int(18, 24), input: r => r.int(15, 40),
  idea: `${c('Observador')} es una interfaz con un solo método, ${c('actualiza(t)')}, que recibe la temperatura nueva.`,
};

const STOCK: OFam = {
  iface: 'Suscriptor', m: 'notifica', p: 'precio', self: 'su',
  kids: [
    {
      st: 'Cliente', f: 'num', val: r => r.int(1, 9), always: true,
      body: (S, p) => [print(true, 'cliente ', fld(S, 'num'), ': ', p)],
      out: (f, x) => `cliente ${f}: ${x}`,
      idea: `${c('Cliente')} imprime cada precio que recibe, con su número.`,
    },
    {
      st: 'Oferta', f: 'maximo', val: r => r.int(6, 10) * 5, always: false,
      body: (S, p) => [iff(bin('<=', p, fld(S, 'maximo')), [print(true, 'oferta: ', p)])],
      out: (f, x) => (x <= f ? `oferta: ${x}` : null),
      idea: `${c('Oferta')} solo imprime si el precio es a lo más su máximo (${c('precio <= maximo')}).`,
    },
    {
      st: 'Ahorro', f: 'normal', val: r => r.int(8, 10) * 5, always: false,
      body: (S, p) => [iff(bin('<', p, fld(S, 'normal')), [print(true, 'ahorro: ', bin('-', fld(S, 'normal'), p))])],
      out: (f, x) => (x < f ? `ahorro: ${f - x}` : null),
      idea: `${c('Ahorro')} solo imprime si el precio baja de su precio normal, y entonces cuánto se ahorra (${c('normal - precio')}).`,
    },
  ],
  subj: 'Producto', sself: 'pr', val: 'precio', sp: 'nuevo', one: 'prod', two: ['cafe', 'te'],
  init: r => r.int(8, 10) * 5, input: r => r.int(5, 12) * 5,
  idea: `${c('Suscriptor')} es una interfaz con un solo método, ${c('notifica(precio)')}, que recibe el precio nuevo.`,
};

const FAMS = [TEMP, STOCK];

// ── Las clases ─────────────────────────────────────────────────────────────────────────────────────

function ifaceDef(F: OFam): StructDef {
  return { name: F.iface, fields: [], cls: true, iface: true, self: F.self, methods: [{ ...fn(F.m, 'void', [['int', F.p]], []), abs: true }] };
}
/** Un observador (con `noImpl`, una clase que tiene el método pero no dice que implementa la interfaz). */
function kidDef(F: OFam, K: OKid, noImpl = false): StructDef {
  const S = oself(F.self);
  return {
    name: K.st, ...(noImpl ? {} : { base: F.iface }), fields: [K.f], cls: true, self: F.self, priv: true,
    ctor: fn(K.st, 'void', [['int', K.f]], [fset(S, K.f, v(K.f))]),
    methods: [fn(F.m, 'void', [['int', F.p]], K.body(S, v(F.p)))],
  };
}
interface SubjOpts { as?: string; guard?: boolean; before?: boolean }
/** El sujeto: su lista de observadores (`as`: de otra clase, en ob-errors), suscribe y cambia. */
function subjDef(F: OFam, o: SubjOpts = {}): StructDef {
  const S = oself(F.sself), T = o.as ?? F.iface;
  const notify = lreffor('o', LIST, T, [mexec(rref('o'), F.m, fld(S, F.val))]);
  const upd = fset(S, F.val, v(F.sp));
  const body = o.before ? [notify, upd] : [upd, notify];
  return {
    name: F.subj, fields: [F.val], lrefs: [{ name: LIST, st: T }], cls: true, self: F.sself, priv: true,
    ctor: fn(F.subj, 'void', [['int', 'inicial']], [fset(S, F.val, v('inicial'))]),
    methods: [
      fn(SUB, 'void', [['S&', 'o', T]], [lrefadd(LIST, 'o')]),
      fn(SET, 'void', [['int', F.sp]], o.guard ? [iff(bin('!=', v(F.sp), fld(S, F.val)), body)] : body),
    ],
  };
}

// ── Escenas ────────────────────────────────────────────────────────────────────────────────────────

interface OObj { n: string; K: OKid; x: number }
type Ev = { k: 'sub'; s: number; o: number } | { k: 'set'; s: number; x: number };
interface OScene { F: OFam; objs: OObj[]; subs: { n: string; init: number }[]; evs: Ev[]; guard: boolean }

function sceneOf(r: Rng, d: number): OScene {
  const F = any(r, FAMS);
  const nObs = d === 0 ? 2 : r.int(2, 3);
  const objs: OObj[] = r.shuffle(F.kids).slice(0, nObs).map((K, i) => ({ n: 'abc'[i], K, x: K.val(r) }));
  const subs = d === 2 ? F.two.map(n => ({ n, init: F.init(r) })) : [{ n: F.one, init: F.init(r) }];
  const evs: Ev[] = [];
  const cur = subs.map(x => x.init);
  const set = (s: number, x = F.input(r)) => { evs.push({ k: 'set', s, x }); cur[s] = x; };
  const sub = (s: number, o: number) => evs.push({ k: 'sub', s, o });
  const order = r.shuffle(objs.map((_, i) => i));
  if (d === 0) {
    order.forEach(o => sub(0, o));
    set(0); set(0);
    if (r.bool()) set(0);
  } else if (d === 1) {
    // Suscripciones entre los cambios y, a veces, un objeto que se suscribe otra vez.
    sub(0, order[0]); set(0);
    for (const o of order.slice(1)) { sub(0, o); set(0); }
    if (r.bool()) { sub(0, any(r, order)); set(0); }
  } else if (d === 2) {
    // Dos sujetos: el primer objeto se suscribe a los dos; los demás, a uno.
    const sh = order[0];
    sub(0, sh); sub(1, sh);
    for (const o of order.slice(1)) sub(r.int(0, 1), o);
    const n = r.int(3, 4);
    for (let i = 0; i < n; i++) set(i < 2 ? i : r.int(0, 1));
    if (r.bool()) { evs.splice(evs.length - 1, 0, { k: 'sub', s: evs[evs.length - 1].s, o: any(r, order.slice(1)) }); }
  } else {
    // Solo avisa si el valor cambia: alguna llamada con el mismo valor, y una suscripción tardía.
    sub(0, order[0]);
    if (order.length > 2) sub(0, order[1]);
    set(0);
    set(0, cur[0]);
    sub(0, order[order.length - 1]);
    set(0);
    if (r.bool()) set(0, cur[0]); else set(0);
    if (r.bool()) set(0);
  }
  return { F, objs, subs, evs, guard: d === 3 };
}

interface ProgOpts extends SubjOpts { noImpl?: string; evs?: Ev[] }
function progOf(s: OScene, o: ProgOpts = {}): Program {
  const F = s.F;
  const structs: StructDef[] = [ifaceDef(F), ...s.objs.map(x => kidDef(F, x.K, x.K.st === o.noImpl)), subjDef(F, { guard: s.guard, ...o })];
  const main: Stmt[] = [
    ...s.objs.map(x => ({ k: 'onew', st: x.K.st, name: x.n, args: [k(x.x)] }) as Stmt),
    ...s.subs.map(x => ({ k: 'onew', st: F.subj, name: x.n, args: [k(x.init)] }) as Stmt),
    ...(o.evs ?? s.evs).map(e => (e.k === 'sub' ? mexec(obj(s.subs[e.s].n), SUB, sref(obj(s.objs[e.o].n))) : mexec(obj(s.subs[e.s].n), SET, k(e.x)))),
  ];
  return { structs, funcs: [], main };
}

// ── Simulación (para las trampas y la tabla de la solución) ────────────────────────────────────────

interface Mode {
  /** avisa del último al primero */ reverse?: boolean;
  /** suscribe no agrega a uno que ya está */ dedupe?: boolean;
  /** como si todos se suscribieran antes del primer cambio */ lateAll?: boolean;
  /** la lista guarda solo al último (como un solo atributo) */ single?: boolean;
  /** avisa aunque el valor no cambie */ noGuard?: boolean;
  /** todos los sujetos comparten una lista (como si fuera static) */ shared?: boolean;
  /** avisa antes de guardar el valor nuevo */ before?: boolean;
  evs?: Ev[];
}
interface Sim { lines: string[]; calls: number; per: number[]; sizes: number[]; notifying: number; rows: string[][] }
function simulate(s: OScene, m: Mode = {}): Sim {
  const ev0 = m.evs ?? s.evs;
  const evs = m.lateAll ? [...ev0.filter(e => e.k === 'sub'), ...ev0.filter(e => e.k === 'set')] : ev0;
  const lists = s.subs.map(() => [] as number[]);
  const vals = s.subs.map(x => x.init);
  const L = (i: number) => (m.shared ? lists[0] : lists[i]);
  const out: Sim = { lines: [], calls: 0, per: s.objs.map(() => 0), sizes: [], notifying: 0, rows: [] };
  const names = (g: number[]) => `[${g.map(o => s.objs[o].n).join(', ')}]`;
  for (const e of evs) {
    const sn = s.subs[e.s].n;
    if (e.k === 'sub') {
      const g = L(e.s);
      if (m.single) g.length = 0;
      if (!(m.dedupe && g.includes(e.o))) g.push(e.o);
      out.rows.push([c(`${sn}.${SUB}(${s.objs[e.o].n})`), c(`${sn}.${LIST} = ${names(L(e.s))}`), '—']);
      continue;
    }
    if (s.guard && !m.noGuard && e.x === vals[e.s]) { out.rows.push([c(`${sn}.${SET}(${e.x})`), c(`${sn}.${LIST} = ${names(L(e.s))}`), `No avisa: ya valía ${e.x}`]); continue; }
    const old = vals[e.s];
    vals[e.s] = e.x;
    out.notifying++;
    const shown = m.before ? old : e.x;
    const g = m.reverse ? [...L(e.s)].reverse() : L(e.s);
    const said: string[] = [];
    for (const o of g) {
      out.calls++; out.per[o]++;
      const t = s.objs[o].K.out(s.objs[o].x, shown);
      if (t !== null) out.lines.push(t);
      said.push(`${c(s.objs[o].n)}: ${t === null ? 'no imprime' : c(t)}`);
    }
    out.rows.push([c(`${sn}.${SET}(${e.x})`), c(`${sn}.${LIST} = ${names(L(e.s))}`), said.length ? said.join('; ') : 'La lista está vacía: nadie recibe el aviso']);
  }
  out.sizes = s.subs.map((_, i) => L(i).length);
  return out;
}

const outOf = (p: Program): string | null => { try { return run(p).out.replace(/\n+$/, ''); } catch { return null; } };
const codeOf = (p: Program) => dropC(listingOf(p), NO_C_OB);

const OBS = (F: OFam) => `Esto es el patrón observador: ${c(F.subj)} (el sujeto) guarda en ${c(LIST)} una lista de referencias a ${c(F.iface)} (sus observadores). ${c(`${SUB}(o)`)} agrega uno al final, sin revisar si ya estaba; ${c(`${SET}(${F.sp})`)} guarda el valor nuevo y le avisa a cada uno, en el orden de la lista, llamando a su ${c(`${F.m}(…)`)}. El sujeto no sabe de qué clase es cada observador, solo que tiene ${c(F.m)}. La lista es ${c(`vector<${F.iface} *>`)} en C++, ${c(`ArrayList<${F.iface}>`)} en Java, una lista en Python y ${c(`Vec<&'a dyn ${F.iface}>`)} en Rust: guarda referencias, no copias.`;
const GUARD = (F: OFam) => `Aquí ${c(SET)} solo hace algo si el valor es distinto del que tiene (${c(`if (${F.sp} != ${F.val})`)}): con el mismo valor no guarda nada ni avisa a nadie.`;
const TWO = (s: OScene) => `Cada ${c(s.F.subj)} tiene su propia lista: ${s.subs.map(x => c(x.n)).join(' y ')} avisan solo a los que se suscribieron a cada uno. Un objeto suscrito a los dos recibe los cambios de ambos.`;
const kidsText = (s: OScene) => s.objs.map(x => x.K.idea).join(' ');
const tableOf = (sim: Sim): TableSpec => ({ head: ['Instrucción', 'La lista queda', 'Avisos (en orden)'], rows: sim.rows });

function explain(s: OScene): Step[] {
  const F = s.F;
  return [
    { text: [F.idea, kidsText(s)].join(' ') },
    { text: [OBS(F), s.guard ? GUARD(F) : '', s.subs.length > 1 ? TWO(s) : ''].filter(Boolean).join(' ') },
  ];
}

// ── ob-trace ───────────────────────────────────────────────────────────────────────────────────────

function traceTraps(s: OScene, out: string, d: number): { expected: string; message: string }[] {
  const F = s.F;
  const msgs: Record<string, string> = {
    reverse: `Esa salida avisa en el orden contrario. ${c(SET)} recorre ${c(LIST)} desde el principio: primero avisa al que se suscribió primero.`,
    single: `Esa sería la salida si ${c(F.subj)} guardara un solo observador. ${c(LIST)} es una lista: cada ${c(SUB)} agrega uno al final, sin quitar a los anteriores.`,
    lateAll: `Un observador que se suscribe después de un cambio no recibe los avisos anteriores: ${c(SET)} avisa solo a los que ya están en ${c(LIST)} en ese momento.`,
    dedupe: `${c(SUB)} no revisa si el objeto ya estaba: si se suscribe dos veces, aparece dos veces en la lista y recibe dos avisos por cada cambio.`,
    shared: `Cada ${c(F.subj)} tiene su propia lista ${c(LIST)}: un objeto suscrito solo a ${c(s.subs[0].n)} no recibe los cambios de ${c(s.subs[s.subs.length - 1].n)}, ni al revés.`,
    noGuard: `${c(SET)} solo avisa si el valor cambia (${c(`if (${F.sp} != ${F.val})`)}): cuando recibe el mismo valor que ya tiene, no hace nada.`,
  };
  const pick: (keyof typeof msgs)[] = d === 0 ? ['reverse', 'single'] : d === 1 ? ['lateAll', 'dedupe', 'reverse'] : d === 2 ? ['shared', 'lateAll', 'reverse'] : ['noGuard', 'lateAll', 'reverse'];
  const seen = new Set([out]);
  return pick.flatMap(m => {
    const e = simulate(s, { [m]: true }).lines.join('\n');
    if (seen.has(e) || !e.trim()) return [];
    seen.add(e);
    return [{ expected: e, message: msgs[m] }];
  });
}

function traceEx(r: Rng, d: number, base: Base): Exercise | null {
  const s = sceneOf(r, d);
  const p = progOf(s);
  const out = outOf(p);
  const sim = simulate(s);
  if (out === null) return null;
  // La simulación y el intérprete deben coincidir.
  if (sim.lines.join('\n') !== out) throw new Error(`ob-trace: la simulación no coincide:\n${sim.lines.join('\n')}\n---\n${out}`);
  const n = sim.lines.length;
  if (n < 3 || n > 10) return null;
  const traps = traceTraps(s, out, d);
  if (traps.length < (d === 0 ? 1 : 2)) return null;
  const F = s.F;
  const ex = outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: p,
    hints: [
      `Lleva la cuenta de quién está en ${c(LIST)} después de cada ${c(SUB)}: se agrega al final.`,
      `Cada ${c(SET)} avisa a los que están en la lista en ese momento, en orden${s.guard ? ', y solo si el valor cambia' : ''}. Fíjate cuáles imprimen siempre y cuáles solo a veces.`,
    ],
    steps: res => [
      ...explain(s),
      { text: `Instrucción por instrucción, cómo queda ${c(LIST)} y a quién se avisa:`, table: tableOf(sim) },
      callsStep('Llamadas a los constructores y los métodos:', res.calls.slice(0, 40) as CallRow[]),
    ],
    traps,
  });
  dropC(ex.code!, NO_C_OB);
  ex.steps = [...ex.steps.filter(x => !x.exec), ...execStep(ex.code!)];
  void F;
  return ex;
}

export const obTrace: Generator = {
  id: 'ob-trace',
  topic: 'observer',
  title: 'Rastreo con el patrón observador',
  description: 'Salida de programas con el patrón observador: un sujeto (Termometro, Producto) con una lista de observadores a los que les avisa cada cambio. Todos suscritos desde el principio (básico), suscripciones entre los cambios y un objeto suscrito dos veces (normal), dos sujetos que comparten un observador (intermedio) y un sujeto que solo avisa cuando el valor cambia (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let t = 0; t < 60; t++) { const ex = traceEx(r, d, base); if (ex) return ex; }
    throw new Error('ob-trace sin ejercicio');
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let t = 0; t < 60; t++) { const ex = traceEx(r, 0, base); if (ex) return ex; }
    throw new Error('ob-trace sin ejercicio');
  },
};

// ── ob-count ───────────────────────────────────────────────────────────────────────────────────────

function num(key: string, title: string, prompt: string, value: number, label: string, traps: Trap<Q>[]): ProofPart {
  const seen = new Set([value]);
  const tt = traps.filter(x => { const k0 = Number(x.value.n); if (seen.has(k0)) return false; seen.add(k0); return true; });
  return { key, title, prompt, spec: numberSpec(Q.of(value), label, tt), answerTex: String(value) };
}
const tr = (value: number, message: string): Trap<Q> => ({ value: Q.of(value), message });

function countEx(r: Rng, d: number, base: Base): Exercise | null {
  const s = sceneOf(r, d);
  const p = progOf(s);
  const out = outOf(p);
  if (out === null) return null;
  const sim = simulate(s);
  if (sim.lines.join('\n') !== out) throw new Error('ob-count: la simulación no coincide');
  if (sim.calls < 3 || sim.calls > 12) return null;
  const F = s.F, M = c(`${F.m}(…)`);
  const single = simulate(s, { single: true }), late = simulate(s, { lateAll: true }), dd = simulate(s, { dedupe: true }), sh = simulate(s, { shared: true }), ng = simulate(s, { noGuard: true });
  const nSets = s.evs.filter(e => e.k === 'set').length;
  const T = {
    single: `${c(LIST)} es una lista: cada ${c(SUB)} agrega un observador sin quitar a los anteriores.`,
    late: `Un observador que se suscribe tarde no recibe los avisos de los cambios anteriores.`,
    dedupe: `Un objeto suscrito dos veces está dos veces en la lista: recibe dos avisos por cambio.`,
    shared: `Cada ${c(F.subj)} tiene su propia lista: solo avisa a los que se suscribieron a él.`,
    noGuard: `Una llamada a ${c(SET)} con el mismo valor que ya tenía no avisa a nadie.`,
    each: `No es un aviso a cada objeto por cada ${c(SET)}: se avisa solo a los que están en la lista en ese momento${s.guard ? ', y solo si el valor cambia' : ''}.`,
    all: `No cada aviso imprime: ${s.objs.filter(x => !x.K.always).map(x => x.K.idea).join(' ')}`,
  };
  const calls = num('llamadas', 'Llamadas', `¿Cuántas veces se llama a ${M} en total?`, sim.calls, 'llamadas',
    [...(d === 0 ? [tr(single.calls, T.single)] : []), tr(late.calls, T.late), tr(dd.calls, T.dedupe), ...(d === 2 ? [tr(sh.calls, T.shared)] : []), ...(d === 3 ? [tr(ng.calls, T.noGuard)] : []), tr(s.objs.length * nSets, T.each)]);
  const lines = num('renglones', 'Renglones', '¿Cuántos renglones imprime el programa?', sim.lines.length, 'renglones',
    [tr(sim.calls, T.all), ...(d === 3 ? [tr(ng.lines.length, T.noGuard)] : [tr(late.lines.length, T.late)])]);
  const parts: ProofPart[] = [];
  let focus = '';
  if (d === 0) {
    parts.push(calls, lines, num('tam', 'Tamaño', `¿Cuántos elementos tiene ${c(`${s.subs[0].n}.${LIST}`)} al final?`, sim.sizes[0], 'elementos', [tr(single.sizes[0], T.single)]));
  } else if (d === 1 || d === 2) {
    // El objeto más interesante: el que se suscribe dos veces, a dos sujetos o tarde.
    const subsOf = s.objs.map((_, o) => s.evs.filter(e => e.k === 'sub' && e.o === o).length);
    const o = d === 2 ? s.evs.find(e => e.k === 'sub')!.o as number : subsOf.findIndex(x => x > 1) >= 0 ? subsOf.findIndex(x => x > 1) : (s.evs.filter(e => e.k === 'sub').pop() as { o: number }).o;
    const X = s.objs[o];
    focus = X.n;
    const per = num('de', `Avisos a ${X.n}`, `¿Cuántas veces se llama a ${c(`${F.m}(…)`)} del objeto ${c(X.n)}?`, sim.per[o], 'llamadas',
      [tr(late.per[o], T.late), tr(dd.per[o], T.dedupe), ...(d === 2 ? [tr(sh.per[o], T.shared)] : [])]);
    if (d === 1) parts.push(calls, per, num('tam', 'Tamaño', `¿Cuántos elementos tiene ${c(`${s.subs[0].n}.${LIST}`)} al final?`, sim.sizes[0], 'elementos', [tr(dd.sizes[0], T.dedupe)]));
    else parts.push(calls, per, lines);
  } else {
    parts.push(num('avisos', 'Avisos', `¿En cuántas de las llamadas a ${c(SET)} se avisa a los observadores?`, sim.notifying, 'llamadas', [tr(ng.notifying, T.noGuard)]), calls, lines);
  }
  const code = codeOf(p);
  const steps: Step[] = [
    ...explain(s),
    { text: `Instrucción por instrucción, cómo queda ${c(LIST)} y a quién se avisa:`, table: tableOf(sim) },
    { text: [`En total: ${sim.calls} llamada${sim.calls === 1 ? '' : 's'} a ${M}`, focus ? `, ${sim.per[s.objs.findIndex(x => x.n === focus)]} al objeto ${c(focus)}` : '', ` y ${sim.lines.length} ${sim.lines.length === 1 ? 'renglón impreso' : 'renglones impresos'}`, d === 3 ? `; ${sim.notifying} de las ${nSets} llamadas a ${c(SET)} avisan` : '', d <= 1 ? `; la lista termina con ${sim.sizes[0]} elemento${sim.sizes[0] === 1 ? '' : 's'}` : '', '.'].join('') },
    ...execStep(code),
  ];
  return {
    ...base,
    prompt: 'Sin correr el programa, responde:',
    code,
    answer: { kind: 'proof', parts, multi: true },
    answerTex: `\\begin{aligned}${parts.map(x => `&\\text{${x.title.toLowerCase()}: } ${x.answerTex}`).join(' \\\\ ')}\\end{aligned}`,
    hints: [`Cada ${c(SET)} llama a ${M} una vez por cada elemento de la lista en ese momento${s.guard ? ' (si avisa)' : ''}.`, `Un renglón solo sale cuando el observador imprime algo: revisa la condición de cada clase.`],
    steps,
  };
}

export const obCount: Generator = {
  id: 'ob-count',
  topic: 'observer',
  title: 'Contar avisos del observador',
  description: 'Contar en un programa con el patrón observador cuántas veces se llama al método de los observadores, cuántos renglones se imprimen, cuántos avisos recibe un objeto y cuántos elementos tiene la lista del sujeto. Con suscripciones entre los cambios y un objeto suscrito dos veces (normal), dos sujetos (intermedio) y un sujeto que solo avisa si el valor cambia (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let t = 0; t < 60; t++) { const ex = countEx(r, d, base); if (ex) return ex; }
    throw new Error('ob-count sin ejercicio');
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let t = 0; t < 60; t++) { const ex = countEx(r, 0, base); if (ex) return ex; }
    throw new Error('ob-count sin ejercicio');
  },
};

// ── ob-errors ──────────────────────────────────────────────────────────────────────────────────────

type Bug = 'ok' | 'concrete' | 'noImpl' | 'before' | 'late';
const BUG_ORDER: Bug[] = ['ok', 'concrete', 'noImpl', 'before', 'late'];
const BUG_LABEL = (F: OFam): Record<Bug, string> => ({
  ok: 'No tiene errores: imprime lo esperado',
  concrete: `La lista de ${c(F.subj)} es de una clase concreta, no de ${c(F.iface)}: no acepta observadores de otra clase (no compila)`,
  noImpl: `Una clase tiene ${c(F.m)} pero no implementa ${c(F.iface)}: no se puede suscribir (no compila)`,
  before: `${c(SET)} avisa antes de guardar el valor nuevo: los observadores reciben el anterior`,
  late: `Un observador se suscribe después del cambio que debía recibir`,
});

function errorsEx(r: Rng, d: number, base: Base): Exercise | null {
  const s = sceneOf(r, d);
  const F = s.F;
  const good = progOf(s);
  const gout = outOf(good);
  if (gout === null) return null;
  const gl = gout.split('\n');
  if (gl.length < 3 || gl.length > 9) return null;
  const pool: Bug[] = d === 0 ? ['ok', 'concrete', 'noImpl', 'late'] : BUG_ORDER;
  const bug: Bug = r.int(0, 5) === 0 ? 'ok' : any(r, pool.filter(x => x !== 'ok'));
  let bad: Program = good;
  let who = '', other: OObj | undefined, lateAt: { o: OObj; sn: string; x: number } | undefined;
  const subsd = s.objs.filter((_, o) => s.evs.some(e => e.k === 'sub' && e.o === o));
  switch (bug) {
    case 'ok': break;
    case 'concrete': {
      const first = s.objs[(s.evs.find(e => e.k === 'sub') as { o: number }).o];
      other = subsd.find(x => x.K !== first.K);
      if (!other) return null;
      who = first.K.st; bad = progOf(s, { as: first.K.st }); break;
    }
    case 'noImpl': { const x = any(r, subsd); who = x.K.st; bad = progOf(s, { noImpl: x.K.st }); break; }
    case 'before': bad = progOf(s, { before: true }); break;
    case 'late': {
      // Una suscripción que pasa después del siguiente cambio de su sujeto.
      const cands = s.evs.flatMap((e, i) => (e.k === 'sub' ? (() => { const j = s.evs.findIndex((y, jj) => jj > i && y.k === 'set' && y.s === e.s); return j > 0 ? [[i, j]] : []; })() : []));
      if (!cands.length) return null;
      const [i, j] = any(r, cands);
      const evs = [...s.evs];
      const [m] = evs.splice(i, 1);
      evs.splice(j, 0, m);
      const e = s.evs[i] as { s: number; o: number }, st = s.evs[j] as { x: number };
      lateAt = { o: s.objs[e.o], sn: s.subs[e.s].n, x: st.x };
      bad = progOf(s, { evs });
      break;
    }
  }
  // El programa con error debe fallar o imprimir otra cosa (y el bueno no).
  if (bug === 'concrete' || bug === 'noImpl') {
    try { run(bad); return null; } catch (e) { if (!(e instanceof TypeMismatch)) return null; }
  } else if (bug !== 'ok') {
    const bo = outOf(bad);
    if (bo === null || bo === gout) return null;
  }
  const L = BUG_LABEL(F);
  const others = r.shuffle(BUG_ORDER.filter(x => x !== bug)).slice(0, 3);
  const all = r.shuffle([bug, ...others]);
  const options: ChoiceOption[] = all.map((y, i) => ({ id: 'abcd'[i], label: L[y] }));
  const code = codeOf(bad);
  const B = F.iface;
  const NOPY = 'En Python no se declaran tipos: ese programa sí corre (a Python le basta con que el objeto tenga el método, «duck typing»); el error es de C++, Java y Rust.';
  const why: Record<Bug, string> = {
    ok: `El programa está bien. ${OBS(F)}`,
    concrete: `${c(F.subj)} declara su lista como ${c(`vector<${who} *>`)} (${c(`ArrayList<${who}>`)} en Java, ${c(`Vec<&'a ${who}>`)} en Rust) y ${c(SUB)} recibe un ${c(who)}, en lugar de ${c(B)}. Entonces solo acepta objetos ${c(who)}: suscribir a ${c(other?.n ?? '')}, que es un ${c(other?.K.st ?? '')}, no compila (en C++ no hay conversión de ${c(`${other?.K.st} &`)} a ${c(`${who} &`)}; en Java, «incompatible types»; en Rust, «mismatched types»). La lista debe ser de la interfaz para guardar observadores de cualquier clase. ${NOPY}`,
    noImpl: `${c(who)} define ${c(`${F.m}(${F.p})`)}, pero no dice que implementa ${c(B)} (le falta ${c(`: public ${B}`)} en C++, ${c(`implements ${B}`)} en Java, ${c(`impl ${B} for ${who}`)} en Rust). Para el compilador no es un ${c(B)}, así que no se le puede pasar a ${c(SUB)}: no compila. ${NOPY}`,
    before: `${c(SET)} recorre la lista antes de guardar el valor nuevo: el ciclo les pasa ${c(F.val)}, que todavía tiene el anterior. Cada aviso llega con un cambio de atraso (el primero, con el valor inicial). Hay que guardar primero (${c(`${F.val} = ${F.sp};`)}) y después avisar.`,
    late: `${c(`${lateAt?.sn}.${SUB}(${lateAt?.o.n})`)} está después de ${c(`${lateAt?.sn}.${SET}(${lateAt?.x})`)}: cuando el valor cambia, ${c(lateAt?.o.n ?? '')} todavía no está en ${c(LIST)} y no recibe ese aviso. Un observador solo recibe los cambios que pasan después de suscribirse.`,
  };
  const steps: Step[] = [{ text: why[bug] }];
  if (bug === 'ok') steps.push({ text: `Instrucción por instrucción, cómo queda ${c(LIST)} y a quién se avisa:`, table: tableOf(simulate(s)) }, ...execStep(code));
  else steps.push({ text: 'El programa corregido, que imprime lo esperado:', code: codeOf(good) }, { text: `En el programa corregido, cómo queda ${c(LIST)} y a quién se avisa:`, table: tableOf(simulate(s)) });
  return {
    ...base,
    prompt: '¿Qué error tiene el programa?',
    given: ['El programa debería imprimir estos renglones:', ...gl.map(c)],
    code,
    answer: { kind: 'choice', options, correct: options[all.indexOf(bug)].id },
    answerTex: `\\text{${L[bug].replace(/:.*$/, '').replace(/ \(no compila\)$/, '').replace(/`/g, '')}}`,
    hints: [`¿De qué tipo es la lista y el parámetro de ${c(SUB)}? Para guardar observadores de varias clases, debe ser ${c(B)}.`, `¿Cada clase que se suscribe implementa ${c(B)}? ¿${c(SET)} guarda el valor antes de avisar? ¿Cada objeto se suscribe antes de los cambios que debe recibir?`],
    steps,
  };
}

export const obErrors: Generator = {
  id: 'ob-errors',
  topic: 'observer',
  title: 'Errores con el patrón observador',
  description: 'Identificar el error de un programa con el patrón observador que debería imprimir algo: la lista del sujeto es de una clase concreta, una clase no implementa la interfaz, un observador se suscribe después del cambio que debía recibir (básico); desde el nivel normal, también el sujeto que avisa antes de guardar el valor nuevo; o ver que no tiene error. En los niveles intermedio y difícil, con dos sujetos o con un sujeto que solo avisa si el valor cambia.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let t = 0; t < 60; t++) { const ex = errorsEx(r, d, base); if (ex) return ex; }
    throw new Error('ob-errors sin ejercicio');
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let t = 0; t < 60; t++) { const ex = errorsEx(r, 0, base); if (ex) return ex; }
    throw new Error('ob-errors sin ejercicio');
  },
};

export const observerGenerators: readonly Generator[] = [obTrace, obCount, obErrors];
// (exportado para pruebas)
export const _test = { FAMS, sceneOf, progOf, simulate, subjDef, kidDef, ifaceDef };
