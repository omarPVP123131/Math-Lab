// Programación 2, Unidad 7, segunda parte (0.72.0): polimorfismo. Con las jerarquías de Herencia (inheritance.ts), una
// variable, un parámetro o un elemento de un arreglo del tipo de la base se refiere a objetos de la base y de las hijas,
// y cada llamada usa la versión de la clase del objeto (enlace dinámico).
//
// - pv-trace: qué imprime un programa con una función que recibe una referencia a la base (básico), además una variable
//   de la base que se refiere a uno y luego a otro objeto (normal), un arreglo de referencias recorrido con un ciclo
//   (intermedio) y un método de la base que llama al redefinido, con el arreglo (difícil).
// - pv-version: de qué clase es la versión de un método que se ejecuta en cada llamada, en orden.
// - pv-cpp: lo propio de C++: un método sin virtual se busca en la clase de la variable, y un objeto que se pasa por
//   valor a un parámetro de la base se copia sin la parte de la hija («se rebana»). Solo en C++: en Java y Python todos
//   los métodos se enlazan dinámicamente y los objetos siempre se pasan por referencia; sus pestañas lo explican.
// - pv-write (0.73.0, pwrite.ts): escribir una clase hija, calificada con pruebas que usan variables del tipo de la base.
//
// Rust no tiene herencia y C no tiene clases: sus pestañas lo explican (la de C muestra el programa en C++).
import type { ChoiceOption, Exercise, Generator, Step } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import {
  decl, fn, listingOf, mcall, mexec, obj, oset, optr, print, rarr, relem, rref, run, sref, sval,
  type CallRow, type Expr, type Func, type ORef, type Program, type RunOptions, type Stmt,
} from '../programming/lang';
import { c, execStep, outputExercise, type Base } from '../programming/shared';
import { callsStep } from '../programming/routines/lib';
import { k, loop } from '../programming/structs/lib';
import { dropC } from './classes';
import { HIERS, HOW, kidDef, NO_C_HE, OWN, type Hier, type Kid } from './inheritance';
import { pvWrite } from './pwrite';

const v = (name: string): Expr => ({ k: 'var', name });

// ── Lo polimórfico de cada jerarquía ───────────────────────────────────────────────────────────────

interface Poly {
  /** el arreglo de referencias */
  arr: string;
  /** la función que recibe un objeto de la base: su nombre, sus parámetros además del objeto y su cuerpo */
  fname: string;
  extra: [string, string][];
  body: (x: ORef) => Stmt[];
  call: (r: Rng) => Expr[];
  /** una llamada que hace algo distinto según la clase (la que se hace con la variable o en el ciclo) */
  uop: (r: Rng, x: ORef) => Stmt[];
  /** los getters que se imprimen */
  shows: [string, string][];
  /** qué hace la función, en palabras */
  says: string;
}

const POLY: Record<string, Poly> = {
  Cuenta: {
    arr: 'cuentas', fname: 'cobra', extra: [['int', 'm']],
    body: x => [decl('int', ['r', mcall(x, 'retira', v('m'))]), print(true, 'retira ', v('m'), ': ', v('r'), ', saldo = ', mcall(x, 'getSaldo'))],
    call: r => [k(r.int(2, 10) * 10)],
    uop: (r, x) => [mexec(x, 'retira', k(r.int(2, 10) * 10))],
    shows: [['saldo', 'getSaldo'], ['movs', 'getMovs']],
    says: `intenta retirar ${c('m')} e imprime si se pudo (1 o 0) y el saldo`,
  },
  Empleado: {
    arr: 'empleados', fname: 'jornada', extra: [['int', 'h']],
    body: x => [mexec(x, 'trabaja', v('h')), print(true, 'pago = ', mcall(x, 'pago'))],
    call: r => [k(r.int(2, 9))],
    uop: (r, x) => [mexec(x, 'trabaja', k(r.int(2, 9)))],
    shows: [['horas', 'getHoras'], ['pago', 'pago']],
    says: `le suma ${c('h')} horas e imprime su pago`,
  },
  Contador: {
    arr: 'contadores', fname: 'avanzaDos', extra: [],
    body: x => [mexec(x, 'avanza'), mexec(x, 'avanza'), print(true, 'valor = ', mcall(x, 'getValor'))],
    call: () => [],
    uop: (_r, x) => [mexec(x, 'avanza')],
    shows: [['valor', 'getValor']],
    says: 'lo avanza dos veces e imprime su valor',
  },
};
/** La función con el parámetro por referencia (S&) o por valor (S, solo en pv-cpp: se llama como la otra, con «Copia»). */
const polyFn = (H: Hier, byVal: boolean): Func => {
  const P = POLY[H.base];
  return fn(byVal ? `${P.fname}Copia` : P.fname, 'void', [[byVal ? 'S' : 'S&', 'x', H.base], ...P.extra.map(([t, n]) => [t, n] as ['int', string])], P.body(byVal ? obj('x') : optr('x')));
};
const showOf = (H: Hier, label: (string | Expr)[], o: ORef): Stmt => {
  const parts: (string | Expr)[] = [...label, ': '];
  POLY[H.base].shows.forEach(([f, g], i) => parts.push(`${i ? ', ' : ''}${f} = `, mcall(o, g)));
  // Los textos seguidos van juntos («a: saldo = »).
  const merged = parts.reduce<(string | Expr)[]>((acc, x) => (typeof x === 'string' && typeof acc[acc.length - 1] === 'string' ? [...acc.slice(0, -1), (acc[acc.length - 1] as string) + x] : [...acc, x]), []);
  return print(true, ...merged);
};
/** Los métodos que alguna hija redefine. */
const overs = (kids: Kid[]) => [...new Set(kids.map(K => K.over))];

// ── Programas ──────────────────────────────────────────────────────────────────────────────────────

type Form = 'fn' | 'val' | 'ref' | 'arr';
interface Obj { n: string; K: Kid | null }
interface PScene {
  H: Hier; kids: Kid[]; objs: Obj[]; main: Stmt[]; forms: Form[]; disp: boolean;
  prog: (o?: { nv?: boolean }) => Program;
}

/**
 * Un programa con la jerarquía H: un objeto de la base (`a`, si `base`) y `nk` de hijas (`b`, `c`; de dos distintas
 * con `two`), `direct` llamadas con los objetos mismos y, en orden, las formas polimórficas: la función que recibe una
 * referencia (`fn`) o una copia (`val`), la variable de la base (`ref`) y el arreglo de referencias (`arr`, con `disp`
 * también el método de la base que llama al redefinido). Al final se imprime cada objeto.
 */
function pscene(r: Rng, H: Hier, o: { base: boolean; nk: number; two?: boolean; direct: number; forms: Form[]; disp?: boolean }): PScene {
  const P = POLY[H.base];
  const k1 = r.pick(H.kids), k2 = o.two ? H.kids.find(x => x !== k1)! : k1;
  const objs: Obj[] = [...(o.base ? [{ n: 'a', K: null }] : []), ...['b', 'c'].slice(0, o.nk).map((n, i) => ({ n, K: i === 0 ? k1 : k2 }))];
  const main: Stmt[] = objs.map(x => (x.K ? { k: 'onew', st: x.K.st, name: x.n, args: x.K.args(r).map(k) } as Stmt : { k: 'onew', st: H.base, name: x.n, args: [k(H.args(r))] } as Stmt));
  for (let i = 0; i < o.direct; i++) { const x = r.pick(objs); const op = x.K ? x.K.ops(r) : H.ops(r); main.push(mexec(obj(x.n), op.m, ...op.args)); }
  const kidsFirst = () => { const ks = r.shuffle(objs.filter(x => x.K)), bs = objs.filter(x => !x.K); return r.shuffle([ks[0], ...bs, ...ks.slice(1)]); };
  for (const f of o.forms) {
    if (f === 'fn' || f === 'val') {
      const who = kidsFirst().slice(0, f === 'val' ? 2 : 3);
      for (const x of who) main.push({ k: 'exec', f: f === 'val' ? `${P.fname}Copia` : P.fname, args: [f === 'val' ? sval(obj(x.n), H.base, true) : sref(obj(x.n)), ...P.call(r)] } as Stmt);
    } else if (f === 'ref') {
      const [x, y] = r.shuffle(objs).length > 1 ? r.shuffle(objs) : [objs[0], objs[0]];
      main.push(oset(H.base, 'p', x.n), ...P.uop(r, rref('p')), showOf(H, ['p'], rref('p')));
      if (y !== x) main.push(oset(H.base, 'p', y.n, false), ...P.uop(r, rref('p')), showOf(H, ['p'], rref('p')));
    } else {
      const names = r.shuffle(objs.map(x => x.n));
      const n = names.length;
      main.push(rarr(H.base, P.arr, names));
      main.push(loop('i', k(0), '<', k(n), P.uop(r, relem(P.arr, v('i')))));
      if (o.disp) {
        const args = H.disp.call(r);
        main.push(loop('i', k(0), '<', k(n), [print(true, `${P.arr}[`, v('i'), `].${H.disp.m}(${args.map(a => (a.k === 'lit' ? a.v.n.toString() : '')).join(', ')}) = `, mcall(relem(P.arr, v('i')), H.disp.m, ...args))]));
      }
    }
  }
  main.push(...objs.map(x => showOf(H, [x.n], obj(x.n))));
  const kids = [...new Set(objs.flatMap(x => (x.K ? [x.K] : [])))];
  const funcs = [...(o.forms.includes('fn') ? [polyFn(H, false)] : []), ...(o.forms.includes('val') ? [polyFn(H, true)] : [])];
  return {
    H, kids, objs, main, forms: o.forms, disp: !!o.disp,
    prog: (opt = {}) => {
      const b = H.def(o.disp ? { disp: true } : {});
      return { structs: [opt.nv ? { ...b, nv: overs(kids) } : b, ...kids.map(K => kidDef(H, K, OWN[K.st]))], funcs, main };
    },
  };
}

const outOf = (p: Program, opts: RunOptions = {}): string | null => { try { return run(p, opts).out.replace(/\n+$/, ''); } catch { return null; } };

/** Qué es cada forma, en C++, Java y Python. */
function formsText(s: PScene, cpp = false): string[] {
  const { H } = s, P = POLY[H.base], B = H.base;
  const out: string[] = [];
  if (s.forms.includes('fn')) out.push(`${c(P.fname)} recibe un ${c(B)} por referencia (${c(`${B} &x`)} en C++${cpp ? '' : `; en Java y Python el parámetro ya es una referencia`}) y ${P.says}: ${c('x')} es el mismo objeto con que se llama, aunque sea de una hija, y sus cambios se quedan.`);
  if (s.forms.includes('val')) out.push(`${c(`${P.fname}Copia`)} recibe un ${c(B)} por valor (${c(`${B} x`)}, sin ${c('&')}): ${c('x')} es una copia nueva, de la clase ${c(B)}, con solo los atributos de ${c(B)} del objeto que se le pasa (la parte de la hija se pierde: el objeto «se rebana»). Usa los métodos de ${c(B)} y sus cambios no le llegan al original.`);
  if (s.forms.includes('ref')) out.push(`${c('p')} es una variable de tipo ${c(B)} que se refiere a un objeto (${c(`${B} *p = &b;`)} en C++${cpp ? '' : `, ${c(`${B} p = b;`)} en Java, ${c('p = b')} en Python`}); no es otro objeto, y después se puede referir a otro.`);
  if (s.forms.includes('arr')) out.push(`${c(P.arr)} guarda referencias a los objetos (${c(`${B} *${P.arr}[] = {&a, &b};`)} en C++, con apuntadores${cpp ? '' : `; ${c(`${B}[] ${P.arr} = {a, b};`)} en Java y ${c(`${P.arr} = [a, b]`)} en Python`}): ${c(`${P.arr}[i]`)} es el objeto mismo, de la clase que sea.`);
  return out;
}
const DYN = (B: string) => `Al llamar un método con una variable, un parámetro o un elemento de tipo ${c(B)} que se refiere a un objeto de una hija, se usa la versión de la clase del objeto, no la de la variable: es el polimorfismo (enlace dinámico). En Java y Python siempre es así; en C++, cuando se llama con un apuntador o una referencia y el método de la base es ${c('virtual')}.`;

function explainScene(s: PScene, cpp = false): string {
  return [s.H.idea, ...s.kids.map(K => K.idea), HOW(s.H, s.kids[0]),
    ...(s.disp ? [`${c(s.H.disp.m)} es de ${c(s.H.base)} y llama a ${c(`${s.H.disp.calls}()`)}, que se busca también en la clase del objeto.`] : [])].join(' ') + (cpp ? '' : ' ' + formsText(s).join(' '));
}

// ── pv-trace ───────────────────────────────────────────────────────────────────────────────────────

function traceScene(r: Rng, d: number): PScene {
  const H = r.pick(HIERS);
  if (d === 0) return pscene(r, H, { base: true, nk: 1, direct: 1, forms: ['fn'] });
  if (d === 1) return pscene(r, H, { base: true, nk: r.int(1, 2), two: true, direct: r.int(0, 1), forms: r.bool() ? ['fn', 'ref'] : ['ref'] });
  if (d === 2) return pscene(r, H, { base: r.bool(), nk: 2, two: true, direct: r.int(0, 1), forms: r.bool() ? ['arr'] : ['fn', 'arr'] });
  return pscene(r, H, { base: true, nk: 2, two: true, direct: 0, forms: r.bool() ? ['arr'] : ['ref', 'arr'], disp: true });
}

/** Las confusiones: la versión de la clase de la variable (C++ sin virtual), la hija que no redefine, la función con una copia. */
function misreadings(s: PScene): { prog: Program; opts?: RunOptions; message: string }[] {
  const B = s.H.base, P = POLY[B];
  const out: { prog: Program; opts?: RunOptions; message: string }[] = [
    { prog: s.prog(), opts: { staticSelf: true }, message: `Esa sería la salida si cada llamada usara la versión de la clase con que se declaró la variable o el parámetro (${c(B)}). Se usa la de la clase del objeto al que se refiere (enlace dinámico; en C++ porque el método es ${c('virtual')} y se llama con un apuntador o una referencia).` },
  ];
  for (const K of s.kids) {
    const p = s.prog();
    p.structs = p.structs!.map(d => (d.name === K.st ? { ...d, methods: (d.methods ?? []).filter(m => m.name !== K.over) } : d));
    out.push({ prog: p, message: `Esa sería la salida si ${c(K.st)} no redefiniera ${c(K.over)}: sus objetos usan su propia versión, también con una variable de tipo ${c(B)}.` });
  }
  if (s.forms.includes('fn')) out.push({ prog: s.prog(), opts: { copyStructs: true }, message: `Esa sería la salida si ${c(P.fname)} recibiera una copia del objeto. Recibe una referencia (${c(`${B} &x`)} en C++; en Java y Python siempre): los cambios que hace se quedan en el objeto.` });
  return out;
}

function traceEx(r: Rng, d: number, base: Base): Exercise | null {
  const s = traceScene(r, d);
  const p = s.prog();
  const out = outOf(p);
  if (out === null) return null;
  const traps = misreadings(s).flatMap(t => { const e = outOf(t.prog, t.opts ?? {}); return e === null || e === out ? [] : [{ expected: e, message: t.message }]; });
  // Que el polimorfismo importe: con la versión de la variable, la salida cambia.
  if (!traps.some(t => /enlace dinámico/.test(t.message))) return null;
  const ex = outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: p,
    hints: [`Una variable, un parámetro o un elemento de tipo ${c(s.H.base)} puede referirse a un objeto de una hija: entonces se usa el método de la hija.`, 'Fíjate a qué objeto se refiere cada variable en el momento de cada llamada.'],
    steps: res => [
      { text: explainScene(s) },
      { text: DYN(s.H.base) },
      callsStep('Llamadas a los constructores, la función y los métodos, con lo que regresa cada una (dentro de un método, Clase::metodo dice de qué clase es la versión que se usa):', res.calls.slice(0, 40) as CallRow[]),
    ],
    traps,
  });
  dropC(ex.code!, NO_C_HE);
  ex.steps = [...ex.steps.filter(x => !x.exec), ...execStep(ex.code!)];
  return ex;
}

export const poTrace: Generator = {
  id: 'pv-trace',
  topic: 'polymorphism',
  title: 'Rastreo con polimorfismo',
  description: 'Salida de programas en los que una referencia del tipo de la clase base se refiere a objetos de la base y de las hijas, y cada llamada usa la versión de la clase del objeto: una función que recibe una referencia a la base (básico), además una variable de la base que cambia de objeto (normal), un arreglo de referencias recorrido con un ciclo (intermedio) y un método de la base que llama al redefinido (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = traceEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = traceEx(r, 0, base); if (ex) return ex; }
  },
};

// ── pv-version ─────────────────────────────────────────────────────────────────────────────────────

/** Las llamadas a m que se resuelven por enlace dinámico (sin las que piden la versión de la base con super). */
const versions = (p: Program, m: string, opts: RunOptions = {}): CallRow[] | null => { try { return run(p, opts).calls.filter(x => x.meth && x.meth.m === m && !x.meth.sup); } catch { return null; } };
const callText = (x: CallRow) => `${x.f}(${x.args.map(a => (typeof a === 'string' ? a : a.t === 'int' || a.t === 'double' ? a.v.toString() : String(a))).join(', ')})`;

function versionEx(r: Rng, d: number, base: Base): Exercise | null {
  const s = traceScene(r, d);
  const p = s.prog();
  const m = r.pick(overs(s.kids));
  const rows = versions(p, m), st = versions(p, m, { staticSelf: true });
  if (!rows || !st || rows.length < 3 || rows.length > 8) return null;
  const right = rows.map(x => x.meth!.owner);
  const stat = st.map(x => x.meth!.owner);
  if (stat.join() === right.join() || new Set(right).size < 2) return null;
  // Las clases que tienen su versión de m.
  const owners = [s.H.base, ...s.kids.filter(K => K.over === m).map(K => K.st)];
  const cands = new Map<string, string[]>([[right.join(), right], [stat.join(), stat]]);
  for (let t = 0; t < 60 && cands.size < 4; t++) {
    const x = right.slice();
    const n = r.int(1, 2);
    for (let j = 0; j < n; j++) { const i = r.int(0, x.length - 1); x[i] = r.pick(owners.filter(o => o !== x[i])); }
    cands.set(x.join(), x);
  }
  if (cands.size < 4) return null;
  const seqs = r.shuffle([...cands.values()].slice(0, 4));
  const label = (xs: string[]) => xs.map(c).join(', ');
  const options: ChoiceOption[] = seqs.map((xs, i) => ({ id: 'abcd'[i], label: label(xs) }));
  const correct = options[seqs.findIndex(xs => xs.join() === right.join())].id;
  const code = dropC(listingOf(p), NO_C_HE);
  const steps: Step[] = [
    { text: explainScene(s) },
    { text: DYN(s.H.base) },
    { text: `Las llamadas a ${c(m)}, en orden, con la clase de la versión que se ejecuta:`, table: { head: ['#', 'Llamada', 'Versión'], rows: rows.map((x, i) => [String(i + 1), c(callText(x)), c(x.meth!.owner)]) } },
    { text: `Con la versión de la clase de cada variable (lo que haría C++ si ${c(m)} no fuera ${c('virtual')}) serían ${label(stat)}.` },
    ...execStep(code),
  ];
  return {
    ...base,
    prompt: `¿De qué clase es la versión de ${c(m)} que se ejecuta en cada llamada, en el orden en que se hacen?`,
    given: [`Cuentan todas las llamadas a ${c(m)}: las de ${c('main')}, las de ${s.forms.includes('fn') ? 'la función y las de ' : ''}otros métodos, salvo las que piden la versión de la base (${c(`${s.H.base}::${m}`)}, ${c(`super.${m}`)}), que siempre es la de ${c(s.H.base)}.`],
    code,
    answer: { kind: 'choice', options, correct },
    answerTex: `\\text{${right.join(', ')}}`,
    hints: [`Para cada llamada, pregúntate a qué objeto se refiere la variable en ese momento y de qué clase se creó ese objeto.`, `Si esa clase no redefine ${c(m)}, se usa el de su base.`],
    steps,
  };
}

export const poVersion: Generator = {
  id: 'pv-version',
  topic: 'polymorphism',
  title: '¿Qué versión se ejecuta?',
  description: 'Elegir de qué clase es la versión de un método redefinido que se ejecuta en cada llamada de un programa, en orden: con una función que recibe una referencia a la base (básico), una variable de la base que cambia de objeto (normal), un arreglo de referencias (intermedio) y un método de la base que llama al redefinido (difícil). Una opción es la de la clase de cada variable, que es lo que haría C++ sin virtual.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = versionEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = versionEx(r, 0, base); if (ex) return ex; }
  },
};

// ── pv-cpp ─────────────────────────────────────────────────────────────────────────────────────────

const NO_JAVA_PO = 'Este ejercicio es de C++: en Java todos los métodos se enlazan dinámicamente (no existe virtual) y un objeto siempre se pasa por referencia, así que no hay copias que pierdan la parte de la hija.';
const NO_PY_PO = 'Este ejercicio es de C++: en Python todos los métodos se enlazan dinámicamente y una variable siempre se refiere al objeto (nunca lo copia al pasarlo a una función).';

function cppScene(r: Rng, d: number): { s: PScene; nv: boolean } {
  const H = r.pick(HIERS);
  if (d === 0) return { s: pscene(r, H, { base: false, nk: 1, direct: 2, forms: ['ref'] }), nv: true };
  if (d === 1) return { s: pscene(r, H, { base: r.bool(), nk: 1, direct: 1, forms: r.bool() ? ['val', 'fn'] : ['val'] }), nv: false };
  if (d === 2) return { s: pscene(r, H, { base: r.bool(), nk: 2, two: true, direct: r.int(0, 1), forms: ['arr', 'val'] }), nv: r.bool() };
  return { s: pscene(r, H, { base: true, nk: 2, two: true, direct: 0, forms: [r.pick(['ref', 'val'] as Form[]), 'arr'], disp: true }), nv: true };
}

function cppEx(r: Rng, d: number, base: Base): Exercise | null {
  const { s, nv } = cppScene(r, d);
  const p = s.prog({ nv });
  const out = outOf(p);
  if (out === null) return null;
  const B = s.H.base, P = POLY[B], ms = overs(s.kids);
  const val = s.forms.includes('val');
  const mlist = ms.map(c).join(' y ');
  const tries: { opts: RunOptions; message: string }[] = [];
  if (nv) tries.push({ opts: { allVirtual: true }, message: `Esa sería la salida si ${mlist} ${ms.length > 1 ? 'fueran' : 'fuera'} ${c('virtual')} en ${c(B)} (o en Java y Python, donde todos los métodos se enlazan dinámicamente). Sin ${c('virtual')}, con un apuntador o una referencia de tipo ${c(B)} se usa la versión de ${c(B)}, aunque el objeto sea de una hija${s.disp ? `; y dentro de un método de ${c(B)}, también la de ${c(B)}` : ''}.` });
  if (val) tries.push({ opts: { shareStructs: true }, message: `Esa sería la salida si ${c(`${P.fname}Copia`)} recibiera el objeto mismo. Recibe ${c(`${B} x`)} por valor: una copia que solo tiene la parte de ${c(B)}, así que es un ${c(B)} (usa sus métodos) y sus cambios no le llegan al original.` });
  if (nv && val) tries.push({ opts: { allVirtual: true, shareStructs: true }, message: `Esa sería la salida en Java o Python, donde todos los métodos se enlazan dinámicamente y los objetos nunca se copian al pasarlos. En C++ el método sin ${c('virtual')} usa la versión de la clase de la variable, y el parámetro por valor es una copia de la parte de ${c(B)}.` });
  const traps = tries.flatMap(t => { const e = outOf(p, t.opts); return e === null || e === out ? [] : [{ expected: e, message: t.message }]; });
  if (!traps.length) return null;
  const virt = nv
    ? `En ${c(B)}, ${mlist} no ${ms.length > 1 ? 'son' : 'es'} ${c('virtual')}: entonces la hija no ${ms.length > 1 ? 'los' : 'lo'} redefine para el polimorfismo, solo ${ms.length > 1 ? 'los' : 'lo'} oculta (no lleva ${c('override')}). Una llamada usa la versión de la clase con que se declaró la variable, el apuntador o la referencia, sin ver de qué clase es el objeto${s.disp ? `; dentro de un método de ${c(B)} (${c(s.H.disp.m)}), ${c(`${s.H.disp.calls}()`)} es el de ${c(B)}` : ''}. Con el objeto mismo (${c(`b.${ms[0]}(…)`)}) se usa el de su clase.`
    : `En ${c(B)}, ${mlist} ${ms.length > 1 ? 'son' : 'es'} ${c('virtual')}: con un apuntador o una referencia se usa la versión de la clase del objeto (enlace dinámico).`;
  const ex = outputExercise(base, {
    prompt: '¿Qué imprime este programa en C++?',
    body: p,
    hints: [nv ? `¿Es ${c('virtual')} el método en ${c(B)}? Si no, cuenta la clase de la variable, no la del objeto.` : `Un parámetro por valor de tipo ${c(B)} recibe una copia de la parte de ${c(B)}.`, val ? `Lo que le pase a la copia no le pasa al objeto original.` : 'Fíjate en el tipo de cada apuntador.'],
    steps: res => [
      { text: explainScene(s, true) },
      { text: [virt, ...formsText(s, true)].join(' ') },
      callsStep('Llamadas a los constructores, las funciones y los métodos, con lo que regresa cada una (dentro de un método, Clase::metodo dice de qué clase es la versión que se usa):', res.calls.slice(0, 40) as CallRow[]),
    ],
    traps,
  });
  const code = ex.code!;
  dropC(code, NO_C_HE);
  delete code.java; code.noJava = NO_JAVA_PO;
  delete code.py; code.noPy = NO_PY_PO;
  ex.steps = [...ex.steps.filter(x => !x.exec), ...execStep(code)];
  return ex;
}

export const poCpp: Generator = {
  id: 'pv-cpp',
  topic: 'polymorphism',
  title: 'Polimorfismo en C++: virtual y copias',
  description: 'Salida de programas en C++ con lo que solo pasa en ese lenguaje: un método sin virtual se busca en la clase del apuntador (básico), un objeto pasado por valor a un parámetro de la base se copia sin la parte de la hija (normal), las dos cosas con un arreglo de apuntadores (intermedio) y un método de la base que llama a uno sin virtual (difícil). Las pestañas de Java y Python explican por qué ahí no pasa.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = cppEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = cppEx(r, 0, base); if (ex) return ex; }
  },
};

export const polymorphismGenerators: readonly Generator[] = [poTrace, poVersion, poCpp, pvWrite];
// (exportado para pruebas)
export const _test = { POLY, pscene, versions };
