// Programación 3, Unidad 5 (0.79.0): patrones de diseño, primera parte: estrategia y fábrica. Los dos usan una interfaz
// (Unidad 1) para que el resto del programa no dependa de una clase concreta.
//
// - Estrategia: una clase (Caja, Paqueteria) guarda en un atributo una referencia a un objeto de la interfaz (Descuento,
//   Envio) y le pasa el trabajo; con cambia(otro) se le da otra estrategia mientras el programa corre.
// - Fábrica: una función (crea) decide, con un código, de qué clase es el objeto que crea, y lo regresa como la interfaz;
//   quien la llama no menciona las clases concretas.
//
// - pt-trace: qué imprime un programa con una estrategia fija (básico), una que cambia (normal), una fábrica (intermedio)
//   y una fábrica que crea las estrategias (difícil).
// - pt-which: qué patrón usa un programa: estrategia, fábrica, los dos o ninguno (solo objetos de la interfaz).
// - pt-errors: qué error tiene un programa con estos patrones: el atributo o la variable es de una clase concreta, una
//   clase no implementa la interfaz, el constructor no guarda la estrategia, la fábrica crea un objeto de la interfaz;
//   o ninguno.
//
// C++, Java, Python y Rust tienen interfaces (Rust: un trait; la estrategia es &'a dyn Descuento y la fábrica regresa un
// Box<dyn Descuento>). C no tiene clases: su pestaña lo explica (y muestra el programa en C++).
import type { ChoiceOption, Exercise, Generator, Step, TableSpec } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import {
  bin, decl, fld, fn, fset, listingOf, mcall, mexec, oattr, obj, ObjError, ofact, oself, print, refset, ret, retnew, rref, run, sref,
  type CallRow, type Expr, type Func, type ORef, type Program, type Stmt, type StructDef,
} from '../programming/lang';
import { c, execStep, outputExercise, type Base } from '../programming/shared';
import { callsStep } from '../programming/routines/lib';
import { iff, k } from '../programming/structs/lib';
import { dropC } from '../prog2/classes';

export const NO_C_PT = 'C no tiene clases ni interfaces: una «estrategia» se programa con un apuntador a función (int (*aplica)(int)) guardado en una struct, y una «fábrica», con una función que regresa un apuntador a una struct creada con malloc. Este ejercicio usa C++, Java, Python y Rust.';

const v = (name: string): Expr => ({ k: 'var', name });
/** Elección uniforme (SimpleRng.pick se inclina hacia el primero). */
const any = <T>(r: Rng, xs: readonly T[]): T => xs[Math.floor(r.next() * xs.length)];

// ── Las familias ───────────────────────────────────────────────────────────────────────────────────

interface PKid {
  st: string;
  /** su atributo (y el parámetro de su constructor) */
  f: string;
  /** el cuerpo del método de la interfaz, con el atributo S.f y el parámetro p */
  body: (S: ORef, p: Expr) => Stmt[];
  val: (r: Rng) => number;
  idea: string;
}
interface PFam {
  iface: string; m: string; p: string; self: string;
  kids: PKid[];
  /** la clase que usa la estrategia: su atributo de la interfaz, el que acumula, el método que trabaja y los otros dos */
  ctx: string; cself: string; ref: string; acc: string; work: string; get: string; set: string; obj: string;
  input: (r: Rng) => number;
  idea: string; ctxIdea: string;
}

const DESCUENTO: PFam = {
  iface: 'Descuento', m: 'aplica', p: 'precio', self: 'd',
  kids: [
    {
      st: 'Porcentaje', f: 'pct', val: r => any(r, [10, 20, 25, 50]),
      body: (S, p) => [ret(bin('-', p, bin('/', bin('*', p, fld(S, 'pct')), k(100))))],
      idea: `${c('Porcentaje')} le quita al precio ese porcentaje (${c('precio - precio * pct / 100')}, división entera).`,
    },
    {
      st: 'Monto', f: 'monto', val: r => r.int(2, 8) * 5,
      body: (S, p) => [iff(bin('<', p, fld(S, 'monto')), [ret(k(0))]), ret(bin('-', p, fld(S, 'monto')))],
      idea: `${c('Monto')} le resta una cantidad fija (y regresa 0 si el precio es menor).`,
    },
    {
      st: 'Tope', f: 'tope', val: r => r.int(5, 12) * 10,
      body: (S, p) => [iff(bin('>', p, fld(S, 'tope')), [ret(fld(S, 'tope'))]), ret(p)],
      idea: `${c('Tope')} cobra a lo más su tope: si el precio es mayor, regresa el tope.`,
    },
  ],
  ctx: 'Caja', cself: 'c', ref: 'desc', acc: 'total', work: 'cobra', get: 'getTotal', set: 'cambia', obj: 'caja',
  input: r => r.int(4, 20) * 10,
  idea: `${c('Descuento')} es una interfaz con un solo método, ${c('aplica(precio)')}, que regresa el precio con el descuento.`,
  ctxIdea: `${c('Caja')} guarda en su atributo ${c('desc')} una referencia a un ${c('Descuento')} (el que recibe su constructor). ${c('cobra(precio)')} le pide a ese objeto el precio con descuento, lo suma a ${c('total')} y lo regresa; ${c('cambia(otro)')} hace que ${c('desc')} se refiera a otro descuento.`,
};

const ENVIO: PFam = {
  iface: 'Envio', m: 'costo', p: 'peso', self: 'e',
  kids: [
    {
      st: 'Fijo', f: 'tarifa', val: r => r.int(3, 8) * 10,
      body: S => [ret(fld(S, 'tarifa'))],
      idea: `${c('Fijo')} cobra siempre su tarifa, pese lo que pese.`,
    },
    {
      st: 'PorKilo', f: 'kilo', val: r => r.int(4, 12),
      body: (S, p) => [ret(bin('*', p, fld(S, 'kilo')))],
      idea: `${c('PorKilo')} cobra el peso por el precio del kilo.`,
    },
    {
      st: 'Minimo', f: 'minimo', val: r => r.int(4, 9) * 10,
      body: (S, p) => [decl('int', ['x', bin('*', p, k(10))]), iff(bin('<', v('x'), fld(S, 'minimo')), [ret(fld(S, 'minimo'))]), ret(v('x'))],
      idea: `${c('Minimo')} cobra 10 por kilo, pero nunca menos que su mínimo.`,
    },
  ],
  ctx: 'Paqueteria', cself: 'q', ref: 'envio', acc: 'cobrado', work: 'envia', get: 'getCobrado', set: 'cambia', obj: 'paq',
  input: r => r.int(1, 12),
  idea: `${c('Envio')} es una interfaz con un solo método, ${c('costo(peso)')}, que regresa cuánto cuesta enviar un paquete de ese peso.`,
  ctxIdea: `${c('Paqueteria')} guarda en su atributo ${c('envio')} una referencia a un ${c('Envio')} (el que recibe su constructor). ${c('envia(peso)')} le pide a ese objeto el costo, lo suma a ${c('cobrado')} y lo regresa; ${c('cambia(otro)')} hace que ${c('envio')} se refiera a otra forma de cobrar.`,
};

const FAMS = [DESCUENTO, ENVIO];
const FACT = 'crea';

// ── Las clases ─────────────────────────────────────────────────────────────────────────────────────

function ifaceDef(F: PFam): StructDef {
  return { name: F.iface, fields: [], cls: true, iface: true, self: F.self, methods: [{ ...fn(F.m, 'int', [['int', F.p]], []), abs: true }] };
}
/** Una clase que implementa la interfaz (con `noImpl`, una que tiene el método pero no dice que la implementa). */
function kidDef(F: PFam, K: PKid, noImpl = false): StructDef {
  const S = oself(F.self);
  return {
    name: K.st, ...(noImpl ? {} : { base: F.iface }), fields: [K.f], cls: true, self: F.self, priv: true,
    ctor: fn(K.st, 'void', [['int', K.f]], [fset(S, K.f, v(K.f))]),
    methods: [fn(F.m, 'int', [['int', F.p]], K.body(S, v(F.p)))],
  };
}
/** La clase de la estrategia. `as`: la clase de su atributo y de los parámetros (la interfaz; otra en pt-errors); `noSet`: el constructor no guarda la estrategia. */
function ctxDef(F: PFam, o: { as?: string; noSet?: boolean; keep?: boolean } = {}): StructDef {
  const C = oself(F.cself), T = o.as ?? F.iface;
  return {
    name: F.ctx, fields: [F.acc], refs: [{ name: F.ref, st: T }], cls: true, self: F.cself, priv: true,
    ctor: fn(F.ctx, 'void', [['S&', F.ref, T]], [fset(C, F.acc, k(0)), ...(o.noSet ? [] : [refset(F.ref, F.ref)])]),
    methods: [
      fn(F.set, 'void', [['S&', 'otro', T]], [refset(F.ref, 'otro')]),
      fn(F.work, 'int', [['int', F.p]], [decl('int', ['r', mcall(oattr(F.ref), F.m, v(F.p))]), fset(C, F.acc, v('r'), o.keep ? '=' : '+='), ret(v('r'))]),
      fn(F.get, 'int', [], [ret(fld(C, F.acc))]),
    ],
  };
}
/** La fábrica: el código i + 1 crea un objeto de ks[i]; cualquier otro, uno de la última. `bad`: la clase que crea con un código (pt-errors). */
function factDef(F: PFam, ks: readonly PKid[], o: { swap?: [number, string] } = {}): Func {
  const at = (i: number) => (o.swap && o.swap[0] === i ? o.swap[1] : ks[i].st);
  const body: Stmt[] = [...ks.slice(0, -1).map((_K, i) => iff(bin('==', v('tipo'), k(i + 1)), [retnew(at(i), v('x'))])), retnew(at(ks.length - 1), v('x'))];
  return { ...fn(FACT, 'void', [['int', 'tipo'], ['int', 'x']], body), ret: 'O', rst: F.iface };
}

// ── Programas ──────────────────────────────────────────────────────────────────────────────────────

type Kind = 'strategy' | 'factory' | 'both' | 'none';
interface PObj { n: string; K: PKid; x: number; code?: number }
interface PScene {
  F: PFam; kind: Kind; kids: PKid[]; objs: PObj[];
  /** la clase con que la fábrica crea cada código */
  fkids: PKid[];
  main: Stmt[];
  /** cambia(…) en main */
  sets: number;
}
const isFact = (s: PScene) => s.kind === 'factory' || s.kind === 'both';
const isStrat = (s: PScene) => s.kind === 'strategy' || s.kind === 'both';

/** Una variable del objeto: la de una fábrica es una referencia (a->aplica en C++). */
const ref = (s: PScene, n: string): ORef => (isFact(s) ? rref(n) : obj(n));
const callLine = (x: number, who: string, e: Expr): Stmt => print(true, `${who}(${x}) = `, e);

function scene(r: Rng, F: PFam, kind: Kind, o0: { n: number; calls: number; sets: number; other?: boolean }): PScene {
  // (con la estrategia, cada objeto se usa: cambia(…) pasa por todos)
  const o = kind === 'strategy' || kind === 'both' ? { ...o0, sets: Math.max(o0.sets, o0.n - 1) } : o0;
  const fkids = r.shuffle(F.kids);
  const kids = r.shuffle(F.kids).slice(0, o.n);
  const objs: PObj[] = kids.map((K, i) => {
    // El código que crea un objeto de K (o, a veces, uno que no es 1 ni 2 para la última clase).
    const j = fkids.indexOf(K);
    const code = j < fkids.length - 1 ? j + 1 : o.other && r.bool() ? any(r, [0, 4, 7]) : fkids.length;
    return { n: 'abc'[i], K, x: K.val(r), code };
  });
  const main: Stmt[] = objs.map(x => (kind === 'strategy' || kind === 'none' ? ({ k: 'onew', st: x.K.st, name: x.n, args: [k(x.x)] } as Stmt) : ofact(F.iface, x.n, FACT, k(x.code!), k(x.x))));
  const s0: PScene = { F, kind, kids, objs, fkids, main, sets: 0 };
  if (kind === 'factory') {
    for (const x of objs) { const p = F.input(r); main.push(print(true, `${x.n}.${F.m}(${p}) = `, mcall(rref(x.n), F.m, k(p)))); }
    if (o.calls > objs.length) { const x = any(r, objs), p = F.input(r); main.push(print(true, `${x.n}.${F.m}(${p}) = `, mcall(rref(x.n), F.m, k(p)))); }
    return s0;
  }
  if (kind === 'none') {
    // Sin patrón: una función que recibe la interfaz y llamadas directas.
    for (const x of objs) { const p = F.input(r); main.push({ k: 'exec', f: 'muestra', args: [sref(obj(x.n)), k(p)] } as Stmt); }
    const x = any(r, objs), p = F.input(r);
    main.push(print(true, `${x.n}.${F.m}(${p}) = `, mcall(obj(x.n), F.m, k(p))));
    return s0;
  }
  // Estrategia: la clase recibe el primer objeto; cambia(…) le da los otros.
  main.push({ k: 'onew', st: F.ctx, name: F.obj, args: [sref(ref(s0, objs[0].n))] } as Stmt);
  const use = () => { const p = F.input(r); main.push(callLine(p, F.work, mcall(F.obj, F.work, k(p)))); };
  const per = Math.max(1, Math.floor(o.calls / (o.sets + 1)));
  for (let t = 0; t < per; t++) use();
  for (let i = 0; i < o.sets; i++) {
    const to = objs[(i + 1) % objs.length];
    main.push(mexec(obj(F.obj), F.set, sref(ref(s0, to.n))));
    s0.sets++;
    for (let t = 0; t < per; t++) use();
  }
  main.push(print(true, `${F.acc} = `, mcall(F.obj, F.get)));
  return s0;
}

function progOf(s: PScene, o: { as?: string; noSet?: boolean; keep?: boolean; noImpl?: string; swap?: [number, string]; main?: Stmt[] } = {}): Program {
  const F = s.F;
  const used = isFact(s) ? F.kids : s.kids;
  const structs: StructDef[] = [ifaceDef(F), ...used.map(K => kidDef(F, K, K.st === o.noImpl)), ...(isStrat(s) ? [ctxDef(F, o)] : [])];
  const funcs: Func[] = [];
  if (isFact(s)) funcs.push(factDef(F, s.fkids, o));
  if (s.kind === 'none') funcs.push(fn('muestra', 'void', [['S&', 'x', F.iface], ['int', F.p]], [print(true, v(F.p), ' -> ', mcall({ obj: 'x', via: 'ptr' }, F.m, v(F.p)))]));
  return { structs, funcs, main: o.main ?? s.main };
}

const outOf = (p: Program): string | null => { try { return run(p).out.replace(/\n+$/, ''); } catch { return null; } };
const codeOf = (p: Program) => dropC(listingOf(p), NO_C_PT);

const STRAT = (F: PFam) => `Esto es el patrón estrategia: ${c(F.ctx)} no sabe qué clase de ${c(F.iface)} tiene, solo que tiene ${c(`${F.m}()`)}. Cada llamada a ${c(`${F.ref}->${F.m}(…)`)} usa la versión de la clase del objeto al que se refiere ${c(F.ref)} en ese momento. El atributo es una referencia (${c(`${F.iface} *${F.ref};`)} en C++, ${c(`${F.iface} ${F.ref};`)} en Java, ${c(`&'a dyn ${F.iface}`)} en Rust): no copia el objeto.`;
const FACTT = (s: PScene) => {
  const F = s.F, ks = s.fkids;
  return `Esto es el patrón fábrica: ${c(`${FACT}(tipo, x)`)} decide con el código de qué clase es el objeto: ${ks.slice(0, -1).map((K, i) => `${c(String(i + 1))} crea un ${c(K.st)}`).join(', ')} y cualquier otro código, un ${c(ks[ks.length - 1].st)}. Lo regresa como ${c(F.iface)} (${c(`${F.iface} *`)} creado con ${c('new')} en C++, que se borra con ${c('delete')}; ${c(`Box<dyn ${F.iface}>`)} en Rust), así que ${c('main')} no menciona las clases concretas.`;
};
const codesText = (s: PScene) => s.objs.map(x => `${c(`${x.n} = ${FACT}(${x.code}, ${x.x})`)} es un ${c(x.K.st)}`).join('; ') + '.';
const kidsText = (s: PScene) => [...new Set(isFact(s) ? s.objs.map(x => x.K) : s.kids)].map(K => K.idea).join(' ');

// ── pt-trace ───────────────────────────────────────────────────────────────────────────────────────

function traceScene(r: Rng, d: number): PScene {
  const F = any(r, FAMS);
  if (d === 0) return scene(r, F, 'strategy', { n: 1, calls: r.int(2, 3), sets: 0 });
  if (d === 1) return scene(r, F, 'strategy', { n: 2, calls: r.int(2, 4), sets: r.int(1, 2) });
  if (d === 2) return scene(r, F, 'factory', { n: r.int(2, 3), calls: 3, sets: 0, other: true });
  return scene(r, F, 'both', { n: r.int(2, 3), calls: r.int(2, 4), sets: r.int(1, 2), other: true });
}

function traceTraps(s: PScene, out: string): { expected: string; message: string }[] {
  const F = s.F, xs: { prog: Program; message: string }[] = [];
  if (s.sets) xs.push({ prog: progOf(s, { main: s.main.filter(x => !(x.k === 'mexec' && x.m === F.set)) }), message: `Esa sería la salida si ${c(F.set)} no cambiara la estrategia. Después de ${c(`${F.obj}.${F.set}(…)`)}, ${c(F.ref)} se refiere al otro objeto y ${c(F.work)} usa su versión de ${c(F.m)}.` });
  if (isStrat(s)) xs.push({ prog: progOf(s, { keep: true }), message: `Esa sería la salida si ${c(F.work)} guardara en ${c(F.acc)} solo lo último: ${c(`${F.acc} += r`)} va sumando lo que regresa cada llamada.` });
  if (isFact(s)) {
    const rot = [...s.fkids.slice(1), s.fkids[0]];
    xs.push({ prog: progOf({ ...s, fkids: rot }), message: `Revisa qué crea ${c(FACT)} con cada código: ${s.fkids.slice(0, -1).map((K, i) => `${i + 1} → ${c(K.st)}`).join(', ')} y cualquier otro → ${c(s.fkids[s.fkids.length - 1].st)}.` });
  }
  return xs.flatMap(t => { const e = outOf(t.prog); return e === null || e === out ? [] : [{ expected: e, message: t.message }]; });
}

function traceEx(r: Rng, d: number, base: Base): Exercise | null {
  const s = traceScene(r, d);
  const p = progOf(s);
  const out = outOf(p);
  if (out === null || out.split('\n').length > 10) return null;
  const F = s.F;
  const ex = outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: p,
    hints: isStrat(s)
      ? [`${c(F.work)} no calcula nada por su cuenta: le pasa el trabajo al objeto al que se refiere ${c(F.ref)}.`, `Fíjate a qué objeto se refiere ${c(F.ref)} en cada llamada${s.sets ? ` (después de cada ${c(F.set)})` : ''}, y ve sumando lo que regresa.`]
      : [`Primero averigua de qué clase es cada objeto que crea ${c(FACT)} según su código.`, `Cada llamada usa la versión de ${c(F.m)} de la clase del objeto.`],
    steps: res => [
      { text: [F.idea, kidsText(s)].join(' ') },
      ...(isFact(s) ? [{ text: `${FACTT(s)} Aquí: ${codesText(s)}` }] : []),
      ...(isStrat(s) ? [{ text: `${F.ctxIdea} ${STRAT(F)}` }] : []),
      callsStep('Llamadas a los constructores, las funciones y los métodos, con lo que regresa cada una:', res.calls.slice(0, 40) as CallRow[]),
    ],
    traps: traceTraps(s, out),
  });
  dropC(ex.code!, NO_C_PT);
  ex.steps = [...ex.steps.filter(x => !x.exec), ...execStep(ex.code!)];
  return ex;
}

export const ptTrace: Generator = {
  id: 'pt-trace',
  topic: 'patterns',
  title: 'Rastreo con estrategia y fábrica',
  description: 'Salida de programas con patrones de diseño: una clase que le pasa el trabajo a su estrategia (un objeto de la interfaz que guarda en un atributo) (básico), la estrategia que se cambia con cambia(…) mientras el programa corre (normal), una fábrica que crea objetos de distintas clases según un código (intermedio) y una fábrica que crea las estrategias (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let t = 0; t < 40; t++) { const ex = traceEx(r, d, base); if (ex) return ex; }
    throw new Error('pt-trace sin ejercicio');
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let t = 0; t < 40; t++) { const ex = traceEx(r, 0, base); if (ex) return ex; }
    throw new Error('pt-trace sin ejercicio');
  },
};

// ── pt-which ───────────────────────────────────────────────────────────────────────────────────────

const KIND_ORDER: Kind[] = ['strategy', 'factory', 'both', 'none'];
const KIND_LABEL: Record<Kind, string> = {
  strategy: 'Estrategia: una clase guarda un objeto de la interfaz en un atributo y le pasa el trabajo',
  factory: 'Fábrica: una función decide de qué clase es el objeto que crea y lo regresa como la interfaz',
  both: 'Los dos: la fábrica crea los objetos y una clase los usa como estrategia',
  none: 'Ninguno: solo usa objetos de clases que implementan la interfaz',
};
const KIND_TEX: Record<Kind, string> = { strategy: 'Estrategia', factory: 'Fábrica', both: 'Estrategia y fábrica', none: 'Ninguno' };

function whichEx(r: Rng, d: number, base: Base): Exercise | null {
  const F = any(r, FAMS);
  const pool: Kind[] = d === 0 ? ['strategy', 'factory', 'none'] : KIND_ORDER;
  const kind = any(r, pool);
  const n = d >= 2 ? r.int(2, 3) : 2;
  const s = scene(r, F, kind, { n, calls: d >= 2 ? r.int(2, 4) : 2, sets: kind === 'strategy' || kind === 'both' ? (d === 0 ? 1 : r.int(0, 2)) : 0, other: d >= 2 });
  const p = progOf(s);
  const out = outOf(p);
  if (out === null || out.split('\n').length > 10) return null;
  const options: ChoiceOption[] = KIND_ORDER.map((x, i) => ({ id: 'abcd'[i], label: KIND_LABEL[x] }));
  const code = codeOf(p);
  const has = (x: boolean) => (x ? 'Sí' : 'No');
  const table: TableSpec = {
    head: ['Pregunta', '¿En este programa?'],
    rows: [
      [`¿Una función crea objetos de distintas clases (${c('return new …')}) y los regresa como ${c(F.iface)}?`, isFact(s) ? `Sí: ${c(FACT)} (fábrica)` : 'No'],
      [`¿Una clase guarda en un atributo un ${c(F.iface)} y le pasa el trabajo?`, isStrat(s) ? `Sí: ${c(F.ctx)} (estrategia)` : 'No'],
      [`¿Se puede cambiar ese objeto mientras corre (${c(`${F.set}(…)`)})?`, isStrat(s) ? has(s.sets > 0) + (s.sets ? '' : ' (no se usa aquí, pero la clase lo permite)') : '—'],
    ],
  };
  const why: Record<Kind, string> = {
    strategy: `${F.ctxIdea} ${STRAT(F)} Los objetos se crean directamente con su clase: no hay fábrica.`,
    factory: `${FACTT(s)} Los objetos se usan directamente; ninguna clase los guarda como estrategia.`,
    both: `${FACTT(s)} Además, ${F.ctxIdea} ${STRAT(F)}`,
    none: `Hay una interfaz y clases que la implementan, y ${c('muestra')} recibe cualquier ${c(F.iface)} (polimorfismo), pero ninguna función decide qué clase crear (los objetos se crean con su clase) y ninguna clase guarda un ${c(F.iface)} en un atributo para pasarle el trabajo: no hay fábrica ni estrategia.`,
  };
  const steps: Step[] = [
    { text: `${F.idea} Un patrón de diseño es una forma conocida de organizar las clases para resolver un problema que se repite. La fábrica separa el crear objetos de usarlos (quien la llama no nombra las clases concretas); la estrategia deja que una clase cambie la forma de hacer una parte de su trabajo, guardando un objeto de la interfaz que la hace.`, table },
    { text: why[kind] },
    ...execStep(code),
  ];
  return {
    ...base,
    prompt: '¿Qué patrón de diseño usa el programa?',
    given: [`El programa imprime: ${out.split('\n').map(c).join(', ')}.`],
    code,
    answer: { kind: 'choice', options, correct: options[KIND_ORDER.indexOf(kind)].id },
    answerTex: `\\text{${KIND_TEX[kind]}}`,
    hints: [`¿Hay una función que regrese objetos nuevos de distintas clases? Eso es una fábrica.`, `¿Hay una clase con un atributo de tipo ${c(F.iface)} cuyos métodos le pasan el trabajo? Eso es una estrategia.`],
    steps,
  };
}

export const ptWhich: Generator = {
  id: 'pt-which',
  topic: 'patterns',
  title: '¿Qué patrón es?',
  description: 'Reconocer el patrón de diseño de un programa con una interfaz: estrategia (una clase guarda un objeto de la interfaz y le pasa el trabajo), fábrica (una función decide de qué clase es el objeto que crea), los dos, o ninguno (solo objetos de la interfaz y una función que la recibe). Desde el nivel normal también aparece «los dos»; desde el intermedio, con tres clases.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let t = 0; t < 40; t++) { const ex = whichEx(r, d, base); if (ex) return ex; }
    throw new Error('pt-which sin ejercicio');
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let t = 0; t < 40; t++) { const ex = whichEx(r, 0, base); if (ex) return ex; }
    throw new Error('pt-which sin ejercicio');
  },
};

// ── pt-errors ──────────────────────────────────────────────────────────────────────────────────────

type Bug = 'ok' | 'concrete' | 'noImpl' | 'noSet' | 'newIface' | 'varConcrete';
const BUG_ORDER: Bug[] = ['ok', 'concrete', 'noImpl', 'noSet', 'newIface', 'varConcrete'];
const BUG_LABEL = (F: PFam): Record<Bug, string> => ({
  ok: 'No tiene errores: imprime lo esperado',
  concrete: `El atributo de ${c(F.ctx)} es de una clase concreta, no de ${c(F.iface)}: no se le puede dar un objeto de otra clase (no compila)`,
  noImpl: `Una clase tiene ${c(F.m)} pero no implementa ${c(F.iface)}: sus objetos no se pueden usar como ${c(F.iface)} (no compila)`,
  noSet: `El constructor de ${c(F.ctx)} no guarda la estrategia: ${c(F.ref)} no se refiere a ningún objeto`,
  newIface: `La fábrica crea un objeto de ${c(F.iface)}, que es una interfaz (no compila)`,
  varConcrete: `Una variable es de una clase concreta y ${c(FACT)} regresa un ${c(F.iface)} (no compila)`,
});

function bugOf(r: Rng, kind: Kind): Bug {
  if (r.int(0, 5) === 0) return 'ok';
  if (kind === 'strategy') return any(r, ['concrete', 'noImpl', 'noSet'] as Bug[]);
  if (kind === 'factory') return any(r, ['noImpl', 'newIface', 'varConcrete'] as Bug[]);
  return any(r, ['concrete', 'noImpl', 'noSet', 'newIface', 'varConcrete'] as Bug[]);
}

function errorsEx(r: Rng, d: number, base: Base): Exercise | null {
  const F = any(r, FAMS);
  const kind: Kind = d === 0 ? 'strategy' : d === 1 ? 'factory' : 'both';
  const s = scene(r, F, kind, { n: d >= 2 ? r.int(2, 3) : 2, calls: r.int(2, 3), sets: kind !== 'factory' ? 1 : 0 });
  const good = progOf(s);
  const gout = outOf(good);
  if (gout === null || gout.split('\n').length > 9) return null;
  const bug = bugOf(r, kind);
  const first = s.objs[0], other = s.objs.find(x => x.K !== first.K);
  let bad: Program;
  let who = '';
  switch (bug) {
    case 'ok': bad = good; break;
    case 'concrete': { if (!other) return null; who = first.K.st; bad = progOf(s, { as: first.K.st }); break; }
    case 'noImpl': {
      // Una clase que se usa como la interfaz (en la fábrica, una que alguno de los códigos crea).
      const x = any(r, s.objs);
      who = x.K.st; bad = progOf(s, { noImpl: x.K.st }); break;
    }
    case 'noSet': bad = progOf(s, { noSet: true }); break;
    case 'newIface': {
      const x = any(r, s.objs), j = s.fkids.indexOf(x.K);
      who = x.K.st; bad = progOf(s, { swap: [j, F.iface] }); break;
    }
    case 'varConcrete': {
      const x = any(r, s.objs);
      who = x.n;
      bad = progOf(s, { main: s.main.map(st => (st.k === 'ofact' && st.name === x.n ? { ...st, st: x.K.st } : st)) });
      break;
    }
  }
  // El programa con error debe fallar (y el bueno no); noSet falla al usar el atributo.
  try { run(bad); if (bug !== 'ok') return null; } catch (e) {
    if (bug === 'ok') return null;
    if (bug === 'noSet' && !(e instanceof ObjError && e.kind === 'unset')) return null;
    if (bug === 'newIface' && !(e instanceof ObjError && e.kind === 'abstract')) return null;
  }
  const L = BUG_LABEL(F);
  const pool = BUG_ORDER.filter(x => x !== bug && (isFact(s) || (x !== 'newIface' && x !== 'varConcrete')) && (isStrat(s) || (x !== 'concrete' && x !== 'noSet')));
  const others = r.shuffle(pool).slice(0, 3);
  const all = r.shuffle([bug, ...others]);
  const options: ChoiceOption[] = all.map((y, i) => ({ id: 'abcd'[i], label: L[y] }));
  const code = codeOf(bad);
  const B = F.iface;
  const NOPY = 'En Python no se declaran tipos: ese programa sí corre (a Python le basta con que el objeto tenga el método, «duck typing»); el error es de C++, Java y Rust.';
  const explain: Record<Bug, string> = {
    ok: `El programa está bien. ${isFact(s) ? FACTT(s) : ''} ${isStrat(s) ? STRAT(F) : ''}`.trim(),
    concrete: `${c(F.ctx)} declara su atributo y los parámetros de su constructor y de ${c(F.set)} como ${c(who)} en lugar de ${c(B)}. Entonces solo acepta objetos ${c(who)}: ${c(`${F.set}(${other?.n ?? ''})`)} con un ${c(other?.K.st ?? '')} no compila (en C++ no hay conversión de ${c(`${other?.K.st} &`)} a ${c(`${who} &`)}; en Java, «incompatible types»; en Rust, «mismatched types»). La estrategia sirve porque el atributo es de la interfaz: hay que declararlo ${c(B)}. ${NOPY}`,
    noImpl: `${c(who)} define ${c(`${F.m}(${F.p})`)}, pero no dice que implementa ${c(B)} (le falta ${c(`: public ${B}`)} en C++, ${c(`implements ${B}`)} en Java, ${c(`impl ${B} for ${who}`)} en Rust). Para el compilador no es un ${c(B)}, así que ${isFact(s) ? `${c(FACT)} no puede regresar uno como ${c(B)}` : `no se le puede dar a ${c(F.ctx)}`}: no compila. ${NOPY}`,
    noSet: `El constructor de ${c(F.ctx)} pone ${c(`${F.acc} = 0`)} pero no guarda el ${c(B)} que recibe (falta ${c(`this->${F.ref} = &${F.ref};`)}). Entonces ${c(F.ref)} no se refiere a ningún objeto y la primera llamada a ${c(F.work)} falla: en Java, ${c('NullPointerException')}; en Python, ${c('AttributeError')}; en C++, el apuntador tiene basura y el comportamiento no está definido. En Rust no se puede escribir: todos los campos deben tener valor al crear la estructura.`,
    newIface: `${c(FACT)} hace ${c(`return new ${B}(x);`)} para el código que debía crear un ${c(who)}. ${c(B)} es una interfaz: no tiene implementación de ${c(F.m)} y no se pueden crear objetos de ella (en C++ y Java no compila; en Python, ${c('TypeError')} al crearlo). La fábrica debe crear un objeto de una clase que la implementa, y regresarlo como ${c(B)}.`,
    varConcrete: `${c(`${who} = ${FACT}(…)`)} guarda lo que regresa la fábrica en una variable de una clase concreta. ${c(FACT)} regresa un ${c(B)} (puede ser de cualquier clase que lo implemente), y un ${c(B)} no se puede guardar en una variable de una de sus clases sin convertirlo: no compila en C++ (${c(`${B} *`)} a otro apuntador) ni en Java; en Rust, ${c(`Box<dyn ${B}>`)} no es un ${c('Box')} de esa clase. La variable debe ser de tipo ${c(B)}. ${NOPY}`,
  };
  const steps: Step[] = [{ text: explain[bug] }];
  if (bug === 'ok') steps.push(...execStep(code));
  else steps.push({ text: 'El programa corregido, que imprime lo esperado:', code: codeOf(good) }, callsStep('Llamadas del programa corregido, con lo que regresa cada una:', run(good).calls.slice(0, 40) as CallRow[]));
  return {
    ...base,
    prompt: '¿Qué error tiene el programa?',
    given: ['El programa debería imprimir estos renglones:', ...gout.split('\n').map(c)],
    code,
    answer: { kind: 'choice', options, correct: options[all.indexOf(bug)].id },
    answerTex: `\\text{${L[bug].replace(/:.*$/, '').replace(/ \(no compila\)$/, '').replace(/`/g, '')}}`,
    hints: [`¿De qué tipo es cada atributo, parámetro y variable? Para usar objetos de varias clases, debe ser ${c(B)}.`, `¿Cada clase que se usa como ${c(B)} lo implementa? ¿El constructor guarda lo que recibe?`],
    steps,
  };
}

export const ptErrors: Generator = {
  id: 'pt-errors',
  topic: 'patterns',
  title: 'Errores con estrategia y fábrica',
  description: 'Identificar el error de un programa con patrones de diseño que debería imprimir algo: el atributo de la estrategia es de una clase concreta, una clase no implementa la interfaz, el constructor no guarda la estrategia (básico, con estrategia); la fábrica crea un objeto de la interfaz o se guarda lo que regresa en una variable de una clase concreta (normal, con fábrica); o ver que no tiene. En los niveles intermedio y difícil, con los dos patrones.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let t = 0; t < 40; t++) { const ex = errorsEx(r, d, base); if (ex) return ex; }
    throw new Error('pt-errors sin ejercicio');
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let t = 0; t < 40; t++) { const ex = errorsEx(r, 0, base); if (ex) return ex; }
    throw new Error('pt-errors sin ejercicio');
  },
};

export const patternGenerators: readonly Generator[] = [ptTrace, ptWhich, ptErrors];
// (exportado para pruebas)
export const _test = { FAMS, progOf, scene, ifaceDef, kidDef, ctxDef, factDef };
