// Programación 2, Unidad 7 (0.71.0): herencia. Una clase base con atributos protegidos y una clase hija que hereda
// sus atributos y sus métodos, agrega los suyos, llama al constructor de la base y redefine (sobrescribe) un método,
// casi siempre usando la versión de la base (Cuenta::retira, super.retira, super().retira).
//
// - he-trace: qué imprime un programa con objetos de la base y de la hija: métodos heredados y redefinidos (básico y
//   normal); además la versión de la base dentro del método redefinido y dos hijas distintas (intermedio); y un
//   método de la base que llama al método redefinido, que se busca en la clase del objeto (difícil).
// - he-line: la instrucción que falta: la llamada al constructor de la base (con qué argumento) o la llamada a la
//   versión de la base dentro del método redefinido (frente a llamarse a sí mismo o no llamarla).
// - he-errors: qué error tiene un programa: el método redefinido se llama a sí mismo en lugar de a la base (no
//   termina), la hija usa un atributo privado de la base (no compila), el método de la hija tiene otro nombre y no
//   redefine nada, o el constructor de la hija no llama al de la base; o ninguno.
//
// Los ejercicios usan C++, Java y Python. C no tiene clases ni herencia, y Rust no tiene herencia: sus pestañas lo
// explican (la de C muestra el programa en C++).
import type { ChoiceOption, Exercise, Generator, Step, TableSpec } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import {
  bin, decl, fld, fn, fset, fstep, InvalidProgram, listingOf, mcall, mexec, obj, ObjError, onew, oself, osuper, print, ret, run,
  type CallRow, type Expr, type ORef, type Program, type RunOptions, type Stmt, type StructDef,
} from '../programming/lang';
import { c, execStep, outputExercise, type Base } from '../programming/shared';
import { callsStep } from '../programming/routines/lib';
import { iff, k, loop } from '../programming/structs/lib';
import { dropC, lineCpp } from './classes';
import { lineChoice, lineExerciseOf } from './line';

// ── Las clases ─────────────────────────────────────────────────────────────────────────────────────

/**
 * Variante de una clase hija: `drop`, no redefine el método (trampa); `noSuper`, el método redefinido no usa la
 * versión de la base (trampa); `selfCall`, se llama a sí mismo en lugar de a la base; `rename`, el método tiene otro
 * nombre y no redefine nada; `noCtorSuper`, el constructor no llama al de la base. `line` reemplaza una instrucción.
 */
export type Variant = 'drop' | 'noSuper' | 'selfCall' | 'rename' | 'noCtorSuper';
export type LineAt = 'ctorSuper' | 'superCall';
export interface KOpt { v?: Variant; line?: { at: LineAt; s: Stmt } }
/** Variante de la base: `priv`, atributos privados en lugar de protegidos (error); `disp`, con el método que llama al redefinido. */
export interface BOpt { priv?: boolean; disp?: boolean }

export interface Op { m: string; args: Expr[] }
export interface Kid {
  st: string;
  /** el parámetro del constructor que va al de la base y el propio */
  baseP: string; ownP: string;
  /** el método que redefine y el nombre equivocado (rename) */
  over: string; rename: string;
  /** el método de la hija que lee un atributo de la base (para el error del atributo privado) y ese atributo */
  baseUse?: { m: string; f: string };
  /** el cuerpo del método redefinido, según la variante; null si esa variante no existe */
  body: (S: ORef, B: ORef, v?: Variant) => Stmt[] | null;
  /** el hueco de la llamada a la base: la correcta, tres incorrectas y por qué */
  superLine?: { right: (S: ORef, B: ORef) => Stmt; wrong: (S: ORef, B: ORef) => Stmt[] };
  /** el resto de sus métodos (nuevos) */
  extra: (S: ORef) => ReturnType<typeof fn>[];
  args: (r: Rng) => [number, number];
  ops: (r: Rng) => Op;
  idea: string;
  /** la trampa de no usar la versión de la base */
  noSuper?: string;
}
export interface Hier {
  base: string; self: string;
  /** atributos de la base y el parámetro de su constructor */
  fields: string[]; p: string;
  def: (o: BOpt) => StructDef;
  args: (r: Rng) => number;
  ops: (r: Rng) => Op;
  /** una llamada con el contador de un ciclo */
  loopOp: (r: Rng, i: Expr) => Op;
  /** el método de la base que llama al redefinido, y una llamada a él (se imprime lo que regresa) */
  disp: { m: string; calls: string; call: (r: Rng) => Expr[] };
  show: (n: string, o: ORef) => Stmt;
  kids: Kid[];
  idea: string;
}

/** La hija a partir de su base: los atributos de la base primero, después los propios (privados). */
export function kidDef(H: Hier, K: Kid, own: string[], o: KOpt = {}): StructDef {
  const S = oself(H.self), B = osuper(H.base);
  const pick = (at: LineAt, s: Stmt) => (o.line?.at === at ? o.line.s : s);
  const sup = pick('ctorSuper', mexec(B, H.base, ...(o.v === 'noCtorSuper' ? [] : [{ k: 'var', name: K.baseP } as Expr])));
  const ctorBody: Stmt[] = [...(o.v === 'noCtorSuper' ? [] : [sup]), ...own.map((f, i) => fset(S, f, i === 0 ? { k: 'var', name: K.ownP } as Expr : k(0)))];
  const ctor = fn(K.st, 'void', [['int', K.baseP], ['int', K.ownP]], ctorBody);
  let body = K.body(S, B, o.v === 'noSuper' || o.v === 'selfCall' ? o.v : undefined);
  if (body && o.line?.at === 'superCall' && K.superLine) {
    const right = K.superLine.right(S, B);
    const swap = (xs: Stmt[]): Stmt[] => xs.map(x => (sameStmt(x, right) ? o.line!.s : x.k === 'if' ? { ...x, then: swap(x.then), ...(x.els ? { els: swap(x.els) } : {}) } : x));
    body = swap(body);
  }
  const ret0 = (H.def({}).methods ?? []).find(m => m.name === K.over)!;
  const overM = o.v === 'drop' || !body ? [] : [fn(o.v === 'rename' ? K.rename : K.over, ret0.ret as 'int' | 'void', ret0.params.map(p => [p.t, p.name] as [ 'int', string]), body)];
  const baseD = H.def({});
  return { name: K.st, base: H.base, fields: [...baseD.fields, ...own], cls: true, self: H.self, priv: true, ctor, methods: [...overM, ...K.extra(S)] };
}
/** ¿Son la misma instrucción? (los árboles se comparan por su forma; los literales son BigInt). */
const sameStmt = (a: Stmt, b: Stmt) => JSON.stringify(a, (_, x) => (typeof x === 'bigint' ? x.toString() : x)) === JSON.stringify(b, (_, x) => (typeof x === 'bigint' ? x.toString() : x));

const v = (name: string): Expr => ({ k: 'var', name });

// Cuenta → Ahorro (con un límite de retiros) y Cheques (con una comisión por retiro).
const CUENTA: Hier = {
  base: 'Cuenta', self: 'c', fields: ['saldo', 'movs'], p: 'saldo',
  def: (o = {}) => {
    const C = oself('c');
    const ctor = fn('Cuenta', 'void', [['int', 'saldo']], [fset(C, 'saldo', v('saldo')), fset(C, 'movs', k(0))]);
    const methods = [
      fn('deposita', 'void', [['int', 'm']], [fset(C, 'saldo', v('m'), '+='), fstep(C, 'movs')]),
      fn('retira', 'int', [['int', 'm']], [iff(bin('>', v('m'), fld(C, 'saldo')), [ret(k(0))]), fset(C, 'saldo', v('m'), '-='), fstep(C, 'movs'), ret(k(1))]),
      ...(o.disp ? [fn('retiraVarias', 'int', [['int', 'n'], ['int', 'm']], [decl('int', ['hechos', k(0)]), loop('i', k(0), '<', v('n'), [{ k: 'set', name: 'hechos', op: '+=', e: mcall(C, 'retira', v('m')) }]), ret(v('hechos'))])] : []),
      fn('getSaldo', 'int', [], [ret(fld(C, 'saldo'))]),
      fn('getMovs', 'int', [], [ret(fld(C, 'movs'))]),
    ];
    return { name: 'Cuenta', fields: ['saldo', 'movs'], cls: true, self: 'c', ...(o.priv ? { priv: true } : { prot: true }), ctor, methods };
  },
  args: r => r.int(5, 30) * 10,
  ops: r => (r.bool() ? { m: 'deposita', args: [k(r.int(1, 8) * 10)] } : { m: 'retira', args: [k(r.int(2, 12) * 10)] }),
  loopOp: (r, i) => ({ m: r.bool() ? 'deposita' : 'retira', args: [bin('*', i, k(10))] }),
  disp: { m: 'retiraVarias', calls: 'retira', call: r => [k(r.int(2, 4)), k(r.int(2, 6) * 10)] },
  show: (n, o) => print(true, `${n}: saldo = `, mcall(o, 'getSaldo'), ', movs = ', mcall(o, 'getMovs')),
  idea: `${c('Cuenta')} guarda el saldo y cuántos movimientos (${c('movs')}) se han hecho: ${c('deposita')} suma al saldo y ${c('retira')} solo resta si alcanza (regresa 1; si no, 0 y no cambia nada).`,
  kids: [
    {
      st: 'Ahorro', baseP: 'saldo', ownP: 'limite', over: 'retira', rename: 'retirar',
      baseUse: { m: 'intereses', f: 'saldo' },
      body: (S, B, vr) => [
        iff(bin('==', fld(S, 'retiros'), fld(S, 'limite')), [ret(k(0))]),
        decl('int', ['r', vr === 'noSuper' ? k(1) : vr === 'selfCall' ? mcall(S, 'retira', v('m')) : mcall(B, 'retira', v('m'))]),
        fset(S, 'retiros', v('r'), '+='), ret(v('r')),
      ],
      superLine: {
        right: (_S, B) => decl('int', ['r', mcall(B, 'retira', v('m'))]),
        wrong: S => [decl('int', ['r', mcall(S, 'retira', v('m'))]), decl('int', ['r', k(1)]), decl('int', ['r', k(0)])],
      },
      extra: S => [fn('intereses', 'void', [['int', 'p']], [mexec(S, 'deposita', bin('/', bin('*', fld(S, 'saldo'), v('p')), k(100)))])],
      args: r => [r.int(10, 30) * 10, r.int(1, 2)],
      ops: r => { const x = r.int(0, 4); return x <= 1 ? { m: 'retira', args: [k(r.int(2, 10) * 10)] } : x <= 3 ? { m: 'deposita', args: [k(r.int(1, 8) * 10)] } : { m: 'intereses', args: [k(r.pick([10, 20, 50]))] }; },
      idea: `${c('Ahorro')} es una ${c('Cuenta')} con un límite de retiros: su ${c('retira')} primero revisa si ya llegó al límite (entonces regresa 0) y, si no, usa el ${c('retira')} de ${c('Cuenta')} y cuenta el retiro solo si se hizo (${c('retiros += r')}). ${c('intereses(p)')} deposita el p % del saldo (con el ${c('deposita')} heredado, que también cuenta un movimiento).`,
      noSuper: `Esa sería la salida si el ${c('retira')} de ${c('Ahorro')} no usara el de ${c('Cuenta')}: contaría el retiro sin restar nada del saldo. Llama a ${c('Cuenta::retira(m)')} (${c('super.retira(m)')}), que resta y cuenta el movimiento.`,
    },
    {
      st: 'Cheques', baseP: 'saldo', ownP: 'comision', over: 'retira', rename: 'retirar',
      body: (S, B, vr) => (vr === 'noSuper' ? null : [ret(mcall(vr === 'selfCall' ? S : B, 'retira', bin('+', v('m'), fld(S, 'comision'))))]),
      superLine: {
        right: (S, B) => ret(mcall(B, 'retira', bin('+', v('m'), fld(S, 'comision')))),
        wrong: (S, B) => [ret(mcall(S, 'retira', bin('+', v('m'), fld(S, 'comision')))), ret(mcall(B, 'retira', v('m'))), ret(mcall(B, 'retira', fld(S, 'comision')))],
      },
      extra: () => [],
      args: r => [r.int(10, 30) * 10, r.pick([5, 10, 15])],
      ops: r => (r.int(0, 2) ? { m: 'retira', args: [k(r.int(2, 10) * 10)] } : { m: 'deposita', args: [k(r.int(1, 8) * 10)] }),
      idea: `${c('Cheques')} es una ${c('Cuenta')} que cobra una comisión por cada retiro: su ${c('retira(m)')} usa el de ${c('Cuenta')} con ${c('m + comision')}, así que solo se hace si alcanza para los dos.`,
    },
  ],
};

// Empleado → Gerente (con un bono) y Becario (con un tope de horas).
const EMPLEADO: Hier = {
  base: 'Empleado', self: 'e', fields: ['horas', 'tarifa'], p: 'tarifa',
  def: (o = {}) => {
    const E = oself('e');
    const ctor = fn('Empleado', 'void', [['int', 'tarifa']], [fset(E, 'tarifa', v('tarifa')), fset(E, 'horas', k(0))]);
    const methods = [
      fn('trabaja', 'void', [['int', 'h']], [fset(E, 'horas', v('h'), '+=')]),
      fn('pago', 'int', [], [ret(bin('*', fld(E, 'horas'), fld(E, 'tarifa')))]),
      ...(o.disp ? [fn('cobra', 'int', [], [decl('int', ['p', mcall(E, 'pago')]), fset(E, 'horas', k(0)), ret(v('p'))])] : []),
      fn('getHoras', 'int', [], [ret(fld(E, 'horas'))]),
    ];
    return { name: 'Empleado', fields: ['horas', 'tarifa'], cls: true, self: 'e', ...(o.priv ? { priv: true } : { prot: true }), ctor, methods };
  },
  args: r => r.int(5, 15) * 10,
  ops: r => ({ m: 'trabaja', args: [k(r.int(2, 9))] }),
  loopOp: (_r, i) => ({ m: 'trabaja', args: [i] }),
  disp: { m: 'cobra', calls: 'pago', call: () => [] },
  show: (n, o) => print(true, `${n}: horas = `, mcall(o, 'getHoras'), ', pago = ', mcall(o, 'pago')),
  idea: `${c('Empleado')} acumula las horas trabajadas (${c('trabaja(h)')}) y ${c('pago()')} regresa horas por tarifa.`,
  kids: [
    {
      st: 'Gerente', baseP: 'tarifa', ownP: 'bono', over: 'pago', rename: 'pagar',
      body: (S, B, vr) => [ret(vr === 'noSuper' ? fld(S, 'bono') : bin('+', mcall(vr === 'selfCall' ? S : B, 'pago'), fld(S, 'bono')))],
      superLine: {
        right: (S, B) => ret(bin('+', mcall(B, 'pago'), fld(S, 'bono'))),
        wrong: (S, B) => [ret(bin('+', mcall(S, 'pago'), fld(S, 'bono'))), ret(fld(S, 'bono')), ret(mcall(B, 'pago'))],
      },
      extra: () => [],
      args: r => [r.int(5, 15) * 10, r.int(1, 6) * 50],
      ops: r => ({ m: 'trabaja', args: [k(r.int(2, 9))] }),
      idea: `${c('Gerente')} es un ${c('Empleado')} con un bono: su ${c('pago()')} es el de ${c('Empleado')} (horas por tarifa) más el bono.`,
      noSuper: `Esa sería la salida si el ${c('pago')} de ${c('Gerente')} regresara solo el bono: suma el pago de ${c('Empleado')} (${c('Empleado::pago()')}, ${c('super.pago()')}) y el bono.`,
    },
    {
      st: 'Becario', baseP: 'tarifa', ownP: 'tope', over: 'trabaja', rename: 'trabajar',
      baseUse: { m: 'trabaja', f: 'horas' },
      body: (S, B, vr) => [
        ...(vr === 'noSuper' ? [] : [mexec(vr === 'selfCall' ? S : B, 'trabaja', v('h'))]),
        iff(bin('>', fld(S, 'horas'), fld(S, 'tope')), [fset(S, 'horas', fld(S, 'tope'))]),
      ],
      superLine: {
        right: (_S, B) => mexec(B, 'trabaja', v('h')),
        wrong: (S, B) => [mexec(S, 'trabaja', v('h')), mexec(B, 'trabaja', fld(S, 'tope')), fset(S, 'horas', v('h'))],
      },
      extra: () => [],
      args: r => [r.int(5, 12) * 10, r.int(6, 14)],
      ops: r => ({ m: 'trabaja', args: [k(r.int(2, 9))] }),
      idea: `${c('Becario')} es un ${c('Empleado')} con un tope de horas: su ${c('trabaja(h)')} usa el de ${c('Empleado')} y, si las horas pasan del tope, las deja en el tope.`,
      noSuper: `Esa sería la salida si el ${c('trabaja')} de ${c('Becario')} no usara el de ${c('Empleado')}: nunca sumaría las horas. Primero llama a ${c('Empleado::trabaja(h)')} (${c('super.trabaja(h)')}) y después revisa el tope.`,
    },
  ],
};

// Contador → ContadorTope (no pasa de un tope) y ContadorPaso (avanza de varios en varios, sin usar la base).
const CONTADOR: Hier = {
  base: 'Contador', self: 'k', fields: ['valor'], p: 'inicio',
  def: (o = {}) => {
    const K = oself('k');
    const ctor = fn('Contador', 'void', [['int', 'inicio']], [fset(K, 'valor', v('inicio'))]);
    const methods = [
      fn('avanza', 'void', [], [fstep(K, 'valor')]),
      fn('suma', 'void', [['int', 'n']], [fset(K, 'valor', v('n'), '+=')]),
      ...(o.disp ? [fn('avanzaVarias', 'int', [['int', 'n']], [loop('i', k(0), '<', v('n'), [mexec(K, 'avanza')]), ret(fld(K, 'valor'))])] : []),
      fn('getValor', 'int', [], [ret(fld(K, 'valor'))]),
    ];
    return { name: 'Contador', fields: ['valor'], cls: true, self: 'k', ...(o.priv ? { priv: true } : { prot: true }), ctor, methods };
  },
  args: r => r.int(0, 5),
  ops: r => (r.int(0, 2) ? { m: 'avanza', args: [] } : { m: 'suma', args: [k(r.int(1, 4))] }),
  loopOp: (r, i) => (r.bool() ? { m: 'suma', args: [i] } : { m: 'avanza', args: [] }),
  disp: { m: 'avanzaVarias', calls: 'avanza', call: r => [k(r.int(2, 5))] },
  show: (n, o) => print(true, `${n}: valor = `, mcall(o, 'getValor')),
  idea: `${c('Contador')} empieza en el valor que recibe; ${c('avanza()')} le suma 1 y ${c('suma(n)')} le suma ${c('n')}.`,
  kids: [
    {
      st: 'ContadorTope', baseP: 'inicio', ownP: 'tope', over: 'avanza', rename: 'avanzar',
      baseUse: { m: 'avanza', f: 'valor' },
      body: (S, B, vr) => (vr === 'noSuper' ? null : [iff(bin('<', fld(S, 'valor'), fld(S, 'tope')), [mexec(vr === 'selfCall' ? S : B, 'avanza')])]),
      superLine: {
        right: (_S, B) => mexec(B, 'avanza'),
        wrong: (S, B) => [mexec(S, 'avanza'), mexec(B, 'suma', fld(S, 'tope')), fset(S, 'valor', fld(S, 'tope'))],
      },
      extra: () => [],
      args: r => { const a = r.int(0, 3); return [a, a + r.int(2, 4)]; },
      ops: r => (r.int(0, 3) ? { m: 'avanza', args: [] } : { m: 'suma', args: [k(r.int(1, 3))] }),
      idea: `${c('ContadorTope')} es un ${c('Contador')} que no pasa de su tope al avanzar: su ${c('avanza()')} usa el de ${c('Contador')} solo si el valor es menor que el tope. ${c('suma')} no está redefinido: es el de ${c('Contador')}, que no revisa el tope.`,
    },
    {
      st: 'ContadorPaso', baseP: 'inicio', ownP: 'paso', over: 'avanza', rename: 'avanzar',
      baseUse: { m: 'avanza', f: 'valor' },
      body: (S, _B, vr) => (vr ? null : [fset(S, 'valor', fld(S, 'paso'), '+=')]),
      extra: () => [],
      args: r => [r.int(0, 5), r.int(2, 5)],
      ops: r => (r.int(0, 2) ? { m: 'avanza', args: [] } : { m: 'suma', args: [k(r.int(1, 4))] }),
      idea: `${c('ContadorPaso')} es un ${c('Contador')} que avanza de ${c('paso')} en ${c('paso')}: su ${c('avanza()')} reemplaza por completo al de ${c('Contador')} (no lo usa). ${c('suma')} es el heredado.`,
    },
  ],
};

export const HIERS = [CUENTA, EMPLEADO, CONTADOR];
/** Atributos propios de cada hija. */
export const OWN: Record<string, string[]> = { Ahorro: ['limite', 'retiros'], Cheques: ['comision'], Gerente: ['bono'], Becario: ['tope'], ContadorTope: ['tope'], ContadorPaso: ['paso'] };

export const NO_C_HE = 'C no tiene clases ni herencia: una struct no hereda los campos de otra ni tiene métodos que se puedan redefinir. Lo más parecido es poner la struct base como primer campo de la otra; este ejercicio usa C++, Java y Python.';

// ── Programas ──────────────────────────────────────────────────────────────────────────────────────

interface Obj { n: string; K: Kid | null }
interface Scene { H: Hier; kids: Kid[]; objs: Obj[]; main: Stmt[]; prog: (o?: { b?: BOpt; k?: Record<string, KOpt> }) => Program; disp: boolean }

/**
 * Un programa con la jerarquía H: un objeto de la base (`a`, si `base`) y `nk` objetos de hijas (`b`, `c`), de una
 * hija o de dos distintas (`two`); `ops` llamadas sueltas, `loops` un ciclo y `disp` una llamada (impresa) al método
 * de la base que llama al redefinido. Al final se imprime cada objeto.
 */
function scene(r: Rng, H: Hier, o: { base: boolean; nk: number; two?: boolean; ops: number; loops?: boolean; disp?: boolean; kid?: Kid }): Scene {
  const k1 = o.kid ?? r.pick(H.kids);
  const k2 = o.two ? H.kids.find(x => x !== k1)! : k1;
  const objs: Obj[] = [...(o.base ? [{ n: 'a', K: null }] : []), ...['b', 'c'].slice(0, o.nk).map((n, i) => ({ n, K: i === 0 ? k1 : k2 }))];
  const main: Stmt[] = objs.map(x => (x.K ? onew(x.K.st, x.n, ...x.K.args(r).map(k)) : onew(H.base, x.n, k(H.args(r)))));
  const opOf = (x: Obj) => (x.K ? x.K.ops(r) : H.ops(r));
  // Cada objeto recibe al menos una llamada; las hijas, más.
  const order = [...objs, ...Array.from({ length: Math.max(0, o.ops - objs.length) }, () => r.pick(objs.filter(x => x.K).concat(objs)))];
  for (const x of r.shuffle(order)) { const op = opOf(x); main.push(mexec(obj(x.n), op.m, ...op.args)); }
  if (o.loops) {
    const x = r.pick(objs.filter(y => y.K));
    const op = H.loopOp(r, v('i'));
    main.push(loop('i', k(1), '<=', k(r.int(2, 3)), [mexec(obj(x.n), op.m, ...op.args)]));
  }
  if (o.disp) for (const x of objs.filter(y => y.K).slice(0, 2)) {
    const args = H.disp.call(r);
    main.push(print(true, `${x.n}.${H.disp.m}(${args.map(a => (a.k === 'lit' ? a.v.n.toString() : '')).join(', ')}) = `, mcall(obj(x.n), H.disp.m, ...args)));
  }
  main.push(...objs.map(x => H.show(x.n, obj(x.n))));
  const kids = [...new Set(objs.flatMap(x => (x.K ? [x.K] : [])))];
  return {
    H, kids, objs, main, disp: !!o.disp,
    prog: (opt = {}) => ({ structs: [H.def({ ...(opt.b ?? {}), ...(o.disp ? { disp: true } : {}) }), ...kids.map(K => kidDef(H, K, OWN[K.st], opt.k?.[K.st] ?? {}))], funcs: [], main }),
  };
}

/** Variantes con las confusiones típicas: la hija no redefine el método, no usa la base, el método de la base no ve la redefinición. */
function misreadings(s: Scene): { prog: Program; opts?: RunOptions; message: string }[] {
  const out: { prog: Program; opts?: RunOptions; message: string }[] = [];
  for (const K of s.kids) {
    out.push({ prog: s.prog({ k: { [K.st]: { v: 'drop' } } }), message: `Esa sería la salida si ${c(K.st)} no redefiniera ${c(K.over)}: sus objetos usan su propia versión, no la de ${c(s.H.base)}.` });
    if (K.noSuper && K.body(oself('x'), osuper(s.H.base), 'noSuper')) out.push({ prog: s.prog({ k: { [K.st]: { v: 'noSuper' } } }), message: K.noSuper });
    // El constructor de la hija con otro valor para la base.
    out.push({ prog: s.prog({ k: { [K.st]: { line: { at: 'ctorSuper', s: mexec(osuper(s.H.base), s.H.base, v(K.ownP)) } } } }), message: `Esa sería la salida si el constructor de ${c(K.st)} le pasara ${c(K.ownP)} al de ${c(s.H.base)}: le pasa ${c(K.baseP)} (${c(`: ${s.H.base}(${K.baseP})`)} en C++, ${c(`super(${K.baseP})`)} en Java y Python).` });
  }
  if (s.disp) out.push({ prog: s.prog(), opts: { staticSelf: true }, message: `Esa sería la salida si ${c(s.H.disp.m)} usara siempre el ${c(s.H.disp.calls)} de ${c(s.H.base)}. Dentro de un método, ${c(`${s.H.disp.calls}()`)} se busca en la clase del objeto con que se llamó: con un objeto de la hija, es su versión (enlace dinámico; en C++ porque es ${c('virtual')}).` });
  return out;
}

/** Tabla de los objetos después de cada instrucción de main (salvo impresiones), en C++. */
function hierTable(p: Program, s: Scene): TableSpec {
  const res = run(p);
  const rows: string[][] = [];
  p.main.forEach((st, i) => {
    if (st.k === 'print' || st.k === 'for') return;
    rows.push([c(lineCpp(st)), ...s.objs.map(x => res.mem[i].objs[x.n] ?? '—')]);
  });
  const fieldsOf = (x: Obj) => (x.K ? [...s.H.fields, ...OWN[x.K.st]] : s.H.fields);
  return { head: ['Instrucción (en C++)', ...s.objs.map(x => c(x.n))], rows, caption: s.objs.map(x => `${c(x.n)} (${x.K ? x.K.st : s.H.base}) como ${c(`{${fieldsOf(x).join(', ')}}`)}`).join('; ') + '.' };
}

/** Cómo se escribe la herencia en cada lenguaje, con la hija K. */
export const HOW = (H: Hier, K: Kid) => `${c(K.st)} hereda de ${c(H.base)} (${c(`class ${K.st} : public ${H.base}`)} en C++, ${c(`class ${K.st} extends ${H.base}`)} en Java, ${c(`class ${K.st}(${H.base})`)} en Python): tiene sus atributos y sus métodos y agrega los suyos. Su constructor primero llama al de ${c(H.base)} (${c(`: ${H.base}(${K.baseP})`)}, ${c(`super(${K.baseP});`)}, ${c(`super().__init__(${K.baseP})`)}).`;
export const OVER = (H: Hier, K: Kid) => `Un método que la hija vuelve a definir (lo redefine o sobrescribe) reemplaza al de la base para los objetos de la hija; dentro, ${c(`${H.base}::${K.over}(…)`)} en C++ (${c(`super.${K.over}(…)`)} en Java, ${c(`super().${K.over}(…)`)} en Python) usa la versión de la base. Los demás métodos se heredan tal cual.`;
export const PROT = (H: Hier) => `Los atributos de ${c(H.base)} son protegidos (${c('protected')} en C++ y Java; en Python, con un guion bajo: ${c(`self._${H.fields[0]}`)}): los usan ${c(H.base)} y sus hijas, pero no ${c('main')}.`;

function sceneExplain(s: Scene): string {
  const parts = [s.H.idea, ...s.kids.map(K => K.idea), HOW(s.H, s.kids[0]), OVER(s.H, s.kids[0])];
  if (s.disp) parts.push(`${c(s.H.disp.m)} es de ${c(s.H.base)} y llama a ${c(`${s.H.disp.calls}()`)}: con un objeto de una hija, se usa el ${c(s.H.disp.calls)} de la hija (enlace dinámico), aunque el método que llama esté escrito en la base.`);
  return parts.join(' ');
}

// ── he-trace ───────────────────────────────────────────────────────────────────────────────────────

function traceScene(r: Rng, d: number): Scene {
  const H = r.pick(HIERS);
  if (d === 0) return scene(r, H, { base: false, nk: 1, ops: 3 });
  if (d === 1) return scene(r, H, { base: true, nk: 1, ops: 4 });
  if (d === 2) return scene(r, H, { base: r.bool(), nk: 2, two: r.bool(0.7), ops: 4 });
  return scene(r, H, { base: r.bool(), nk: r.int(1, 2), two: true, ops: 3, loops: r.bool(), disp: true });
}

function traceEx(r: Rng, d: number, base: Base): Exercise | null {
  const s = traceScene(r, d);
  const p = s.prog();
  let out: string;
  try { out = run(p).out.replace(/\n+$/, ''); } catch { return null; }
  const traps = misreadings(s).flatMap(t => { try { return [{ expected: run(t.prog, t.opts ?? {}).out.replace(/\n+$/, ''), message: t.message }]; } catch { return []; } }).filter(t => t.expected !== out);
  // Que el método redefinido importe: sin la redefinición, la salida cambia.
  if (!traps.some(t => /no redefiniera/.test(t.message))) return null;
  if (s.disp && !traps.some(t => /enlace dinámico/.test(t.message))) return null;
  const ex = outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: p,
    hints: [`Un objeto de ${c(s.kids[0].st)} usa el ${c(s.kids[0].over)} de ${c(s.kids[0].st)}; los métodos que no redefine son los de ${c(s.H.base)}.`, s.disp ? `Dentro de ${c(s.H.disp.m)}, ${c(`${s.H.disp.calls}()`)} es el del objeto con que se llamó.` : 'El constructor de la hija primero llama al de la base.'],
    steps: res => [
      { text: sceneExplain(s) },
      { text: PROT(s.H) },
      callsStep(`Llamadas a los constructores y a los métodos, con lo que regresa cada una${res.calls.some(x => x.f.includes('::')) ? ` (dentro de un método, ${c('Clase::metodo')} dice de qué clase es la versión que se usa)` : ''}:`, res.calls.slice(0, 40) as CallRow[]),
      ...(s.main.some(x => x.k === 'for') ? [] : [{ text: 'Los objetos después de cada instrucción:', table: hierTable(p, s) }]),
    ],
    traps,
  });
  dropC(ex.code!, NO_C_HE);
  ex.steps = [...ex.steps.filter(x => !x.exec), ...execStep(ex.code!)];
  return ex;
}

export const heTrace: Generator = {
  id: 'he-trace',
  topic: 'inheritance',
  title: 'Rastreo con herencia',
  description: 'Salida de programas con una clase base y una clase hija que hereda sus atributos y métodos, llama al constructor de la base y redefine un método: un objeto de la hija (básico), uno de la base y uno de la hija (normal); dos hijas distintas y el método redefinido que usa la versión de la base (intermedio); un método de la base que llama al redefinido, que se busca en la clase del objeto, y ciclos (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = traceEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = traceEx(r, 0, base); if (ex) return ex; }
  },
};

// ── he-line ────────────────────────────────────────────────────────────────────────────────────────

const lineAts = (d: number): LineAt[] => (d === 0 ? ['superCall'] : ['ctorSuper', 'superCall']);
const REC = 'no termina: el método se llama a sí mismo sin parar';

function lineExercise(r: Rng, d: number, base: Base, at: LineAt): Exercise | null {
  const H = r.pick(HIERS);
  const K = r.pick(at === 'superCall' ? H.kids.filter(x => x.superLine) : H.kids);
  const s = scene(r, H, d <= 1 ? { base: d === 1 && r.bool(), nk: 1, ops: d === 0 ? 3 : 4, kid: K } : { base: r.bool(), nk: 2, ops: 4, kid: K, loops: d === 3 && r.bool() });
  // Que el programa llame al método redefinido.
  if (at === 'superCall' && !s.main.some(x => (x.k === 'mexec' && x.m === K.over) || (x.k === 'for' && x.body.some(y => y.k === 'mexec' && y.m === K.over))) && !(K.over === 'pago')) return null;
  const S = oself(H.self), B = osuper(H.base);
  const stmts = at === 'ctorSuper'
    ? [mexec(B, H.base, v(K.baseP)), mexec(B, H.base, v(K.ownP)), mexec(B, H.base, k(0)), mexec(B, H.base, bin('+', v(K.baseP), v(K.ownP)))]
    : [K.superLine!.right(S, B), ...r.shuffle(K.superLine!.wrong(S, B))];
  const progs = stmts.map(st => s.prog({ k: { [K.st]: { line: { at, s: st } } } }));
  const e = lineChoice(r, progs, NO_C_HE, REC);
  if (!e) return null;
  const why = at === 'ctorSuper'
    ? `el constructor de ${c(K.st)} le pasa a ${c(H.base)} el valor que le toca (${c(K.baseP)}); ${c(H.base)} lo guarda en su atributo y ${c(K.st)} guarda el suyo (${c(K.ownP)}). En C++ esa llamada va en la lista de inicialización (${c(`: ${H.base}(${K.baseP})`)}); en Java es la primera instrucción (${c(`super(${K.baseP});`)}) y en Python, ${c(`super().__init__(${K.baseP})`)}`
    : `el ${c(K.over)} de ${c(K.st)} usa la versión de ${c(H.base)}: ${c(`${H.base}::${K.over}`)} en C++, ${c(`super.${K.over}`)} en Java, ${c(`super().${K.over}`)} en Python. Sin eso, ${c(`${K.over}(…)`)} es el mismo método de ${c(K.st)}, que se vuelve a llamar sin fin`;
  return lineExerciseOf(base, e, {
    fname: at === 'ctorSuper' ? `${K.st}(${K.baseP}, ${K.ownP})` : `${K.st}.${K.over}`, why,
    intro: `${H.idea} ${K.idea}`,
    hints: [at === 'ctorSuper' ? `El constructor de ${c(K.st)} primero le da a ${c(H.base)} su valor inicial.` : `Para usar el ${c(K.over)} de ${c(H.base)} dentro del de ${c(K.st)} hay que decirlo: ${c(`${H.base}::`)} en C++, ${c('super')} en Java y Python.`, 'Prueba cada opción con los datos del programa: ¿cuál da exactamente esa salida?'],
  });
}

export const heLine: Generator = {
  id: 'he-line',
  topic: 'inheritance',
  title: 'Completar la clase hija',
  description: 'Elegir la instrucción que falta en una clase hija para que el programa imprima una salida dada: la llamada a la versión de la base dentro del método redefinido (frente a llamarse a sí mismo, que no termina, o hacer otra cosa) y, desde el nivel normal, la llamada al constructor de la base con el argumento que le toca.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    let at = r.pick(lineAts(d));
    for (let i = 1; ; i++) { const ex = lineExercise(r, d, base, at); if (ex) return ex; if (i % 150 === 0) at = r.pick(lineAts(d)); if (i > 1500) throw new Error('he-line sin opciones'); }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let i = 1; ; i++) { const ex = lineExercise(r, 0, base, 'superCall'); if (ex) return ex; if (i > 1500) throw new Error('he-line sin opciones'); }
  },
};

// ── he-errors ──────────────────────────────────────────────────────────────────────────────────────

type Kind = 'ok' | 'selfCall' | 'privBase' | 'rename' | 'noCtorSuper';
const KIND_LABEL: Record<Kind, string> = {
  ok: 'No tiene errores: imprime lo esperado',
  selfCall: 'El método redefinido se llama a sí mismo en lugar de llamar al de la clase base: no termina',
  privBase: 'La clase hija usa un atributo privado de la clase base: no compila (debería ser protegido)',
  rename: 'El método de la clase hija tiene otro nombre: no redefine al de la base, y se usa el de la base',
  noCtorSuper: 'El constructor de la clase hija no llama al constructor de la clase base',
};

/** Qué pasa con el programa: su salida o cómo se detiene. */
function fate(p: Program): { kind: 'out' | 'loop' | 'private' | 'unset' | 'invalid'; out?: string } {
  try { return { kind: 'out', out: run(p).out.replace(/\n+$/, '') }; } catch (e) {
    if (e instanceof ObjError) return { kind: e.kind === 'private' ? 'private' : e.kind === 'unset' ? 'unset' : 'invalid' };
    if (e instanceof InvalidProgram && /recursión demasiado profunda/.test(e.message)) return { kind: 'loop' };
    return { kind: 'invalid' };
  }
}

function errorKind(r: Rng): Kind {
  return r.int(0, 5) === 0 ? 'ok' : r.pick(['selfCall', 'privBase', 'rename', 'noCtorSuper'] as Kind[]);
}

function errorsEx(r: Rng, d: number, base: Base, kind: Kind): Exercise | null {
  const H = r.pick(HIERS);
  const pool = H.kids.filter(K => (kind === 'selfCall' ? K.body(oself('x'), osuper(H.base), 'selfCall') : kind === 'privBase' ? K.baseUse : true));
  if (!pool.length) return null;
  const K = r.pick(pool);
  const s = scene(r, H, d === 0 ? { base: false, nk: 1, ops: 3, kid: K } : d === 1 ? { base: true, nk: 1, ops: 4, kid: K } : d === 2 ? { base: r.bool(), nk: 2, ops: 4, kid: K } : { base: r.bool(), nk: 2, ops: 3, kid: K, loops: true });
  const good = s.prog();
  const bad = kind === 'ok' ? good : kind === 'privBase' ? s.prog({ b: { priv: true } }) : s.prog({ k: { [K.st]: { v: kind } } });
  const g = fate(good), b = fate(bad);
  if (g.kind !== 'out') return null;
  const want = { ok: 'out', selfCall: 'loop', privBase: 'private', rename: 'out', noCtorSuper: 'unset' }[kind];
  if (b.kind !== want) return null;
  if (kind === 'rename' && b.out === g.out) return null;
  if (kind === 'ok' && b.out !== g.out) return null;
  const others = r.shuffle((Object.keys(KIND_LABEL) as Kind[]).filter(x => x !== kind)).slice(0, 3);
  const all = r.shuffle([kind, ...others]);
  const options: ChoiceOption[] = all.map((x, i) => ({ id: 'abcd'[i], label: KIND_LABEL[x] }));
  const code = dropC(listingOf(bad), NO_C_HE);
  const f = K.baseUse?.f ?? H.fields[0];
  const explain: Record<Kind, string> = {
    ok: `El programa está bien. ${HOW(H, K)} ${OVER(H, K)}`,
    selfCall: `En el ${c(K.over)} de ${c(K.st)}, ${c(`${K.over}(…)`)} sin ${c(`${H.base}::`)} (sin ${c('super')}) no es la versión de ${c(H.base)}: es el mismo método de ${c(K.st)}, que se vuelve a llamar sin fin. El programa no termina: en Java da ${c('StackOverflowError')}, en Python ${c('RecursionError')} y en C++ se acaba la pila. Para usar la versión de la base va ${c(`${H.base}::${K.over}(…)`)} en C++, ${c(`super.${K.over}(…)`)} en Java y ${c(`super().${K.over}(…)`)} en Python.`,
    privBase: `${c(f)} es privado en ${c(H.base)}: solo lo usan los métodos de ${c(H.base)}, no los de sus hijas. El ${c(K.baseUse?.m ?? K.over)} de ${c(K.st)} lo usa, y eso no compila en C++ («is private within this context») ni en Java («has private access»); en Python, ${c(`self.__${f}`)} dentro de ${c(K.st)} se convierte en ${c(`self._${K.st}__${f}`)}, que no existe, y da ${c('AttributeError')}. Para que las hijas lo usen se declara protegido: ${c('protected:')} en C++, ${c(`protected int ${f};`)} en Java y ${c(`self._${f}`)} en Python (o la hija usa un getter).`,
    rename: `${c(K.st)} define ${c(K.rename)}, no ${c(K.over)}: es un método nuevo, que nadie llama, y no redefine al de ${c(H.base)}. Entonces ${c(`b.${K.over}(…)`)} usa el ${c(K.over)} de ${c(H.base)}. Con ${c('@Override')} en Java (o ${c('override')} en C++) el compilador habría avisado que ese método no redefine nada.`,
    noCtorSuper: `El constructor de ${c(K.st)} no llama al de ${c(H.base)}, así que ${H.fields.map(c).join(' y ')} no reciben valor. En C++ y Java ni siquiera compila: sin la llamada se usaría un constructor de ${c(H.base)} sin parámetros, y no existe. En Python, ${c(`self._${H.fields[0]}`)} nunca se crea y el primer método que lo lee da ${c('AttributeError')}. Va primero ${c(`: ${H.base}(${K.baseP})`)} en C++, ${c(`super(${K.baseP});`)} en Java y ${c(`super().__init__(${K.baseP})`)} en Python.`,
  };
  const steps: Step[] = [{ text: explain[kind] }];
  if (kind === 'ok') steps.push(...execStep(code));
  else steps.push({ text: 'El programa corregido, que imprime lo esperado:', code: dropC(listingOf(good), NO_C_HE) }, callsStep('Llamadas del programa corregido, con lo que regresa cada una:', run(good).calls.slice(0, 40) as CallRow[]));
  return {
    ...base,
    prompt: '¿Qué error tiene el programa?',
    given: ['El programa debería imprimir estos renglones:', ...g.out!.split('\n').map(c)],
    code,
    answer: { kind: 'choice', options, correct: options[all.indexOf(kind)].id },
    answerTex: `\\text{${KIND_LABEL[kind].replace(/:.*$/, '')}}`,
    hints: ['Revisa la clase hija: ¿su constructor llama al de la base? ¿el método redefinido usa la versión de la base con super (o Base::)?', 'Un atributo privado de la base no se ve desde la hija; uno protegido, sí.'],
    steps,
  };
}

export const heErrors: Generator = {
  id: 'he-errors',
  topic: 'inheritance',
  title: 'Errores con herencia',
  description: 'Identificar el error de un programa con una clase base y una hija que debería imprimir algo: el método redefinido se llama a sí mismo en lugar de a la base (no termina), la hija usa un atributo privado de la base (no compila), el método de la hija tiene otro nombre y no redefine nada, o el constructor de la hija no llama al de la base; o ver que no tiene. Con un objeto de la hija (básico), además uno de la base (normal), dos objetos (intermedio) y ciclos (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d), kind = errorKind(r);
    for (;;) { const ex = errorsEx(r, d, base, kind); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1), kind = errorKind(r);
    for (;;) { const ex = errorsEx(r, 0, base, kind); if (ex) return ex; }
  },
};

export const inheritanceGenerators: readonly Generator[] = [heTrace, heLine, heErrors];
// (exportado para pruebas)
export const _test = { HIERS, kidDef, OWN, fate };
