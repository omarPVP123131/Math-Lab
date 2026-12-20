// Programación 2, Unidad 6 (0.68.0): clases y objetos. Una clase con constructor propio (que da valor a los
// atributos, con this cuando el parámetro se llama igual) y métodos que trabajan sobre el objeto con que se llaman;
// objetos distintos, referencias al mismo objeto y objetos que se pasan a un método de otro.
//
// - cl-trace: qué imprime un programa con objetos: uno o dos objetos y una secuencia de llamadas (normal, con su
//   equivalente en C: una estructura y funciones que reciben su dirección); además una referencia y un objeto creado
//   con los datos de otro (intermedio); y métodos que reciben otro objeto, ciclos y un constructor que valida (difícil).
// - cl-state: cómo quedan los objetos al terminar, entre cuatro opciones; las incorrectas salen de errores típicos
//   (creer que r = a crea otro objeto, o que crear un objeto con los datos de otro lo comparte).
// - cl-errors: qué error tiene un programa que debería imprimir algo: el parámetro del constructor tapa al atributo
//   (falta this), el constructor no le da valor a un atributo, se llama un método con una variable que no se refiere
//   a ningún objeto (null) o dos variables son el mismo objeto cuando se querían dos; o ninguno.
//
// Los ejercicios usan C++, Java, Python y Rust; la pestaña de C explica que C no tiene clases (salvo el rastreo del
// nivel normal, que muestra el equivalente con una estructura).
import type { ChoiceOption, CodeListing, Exercise, Generator, Step, TableSpec } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import {
  bin, decl, emit, fld, fn, fset, fstep, listingOf, mcall, mexec, obj, ObjError, onew, oself, optr, oset, print, ret, rref, run, salias, set, sref, v,
  type CallRow, type Expr, type ORef, type Program, type RunOptions, type Stmt, type StructDef,
} from '../programming/lang';
import { c, execStep, outputExercise, type Base } from '../programming/shared';
import { callsStep } from '../programming/routines/lib';
import { iff, k, loop } from '../programming/structs/lib';

// ── Las clases ─────────────────────────────────────────────────────────────────────────────────────

/** Error a propósito en el constructor: `shadow`, f = f sin this; `uninit`, falta la línea que le da valor a f. */
type CtorBug = { kind: 'shadow' | 'uninit'; field: string };
/** Variante de la clase: `trap`, el método con el error típico de la clase; `clamp`, el constructor que valida. */
interface Opt { bug?: CtorBug; trap?: boolean; clamp?: boolean }

const withBug = (body: Stmt[], bug?: CtorBug): Stmt[] => !bug ? body
  : body.flatMap(s => (s.k === 'fset' && s.o.via === 'self' && s.f === bug.field ? (bug.kind === 'shadow' ? [set(s.f, v(s.f))] : []) : [s]));

interface Op { m: string; args: Expr[] }
interface Kls {
  st: string;
  def: (o?: Opt) => StructDef;
  /** argumentos del constructor */
  args: (r: Rng) => Expr[];
  /** constructor con los datos de otro objeto (otro objeto, no una referencia) */
  like: (o: ORef) => Expr[];
  /** llamadas que cambian el objeto (en un ciclo, `i` es el contador) */
  ops: (r: Rng, i?: Expr) => Op;
  /** método que recibe otro objeto de la clase: el resto de sus argumentos */
  pair?: { m: string; args: (r: Rng) => Expr[]; what: string; changes: boolean };
  /** campos que se imprimen y se muestran */
  show: string[];
  /** campos que el constructor toma de un parámetro con el mismo nombre (para los errores del constructor) */
  fromParam: string[];
  trap: string;
  idea: string;
  /** una llamada y el atributo que cambia, para explicar this */
  say: [string, string];
}

const CUENTA: Kls = {
  st: 'Cuenta',
  def: (o = {}) => {
    const C = oself('c');
    const ctor = o.clamp
      ? fn('Cuenta', 'void', [['int', 'id'], ['int', 'inicial']], withBug([fset(C, 'id', v('id')), iff(bin('<', v('inicial'), k(0)), [fset(C, 'saldo', k(0))], [fset(C, 'saldo', v('inicial'))]), fset(C, 'movs', k(0))], o.bug))
      : fn('Cuenta', 'void', [['int', 'id'], ['int', 'saldo']], withBug([fset(C, 'id', v('id')), fset(C, 'saldo', v('saldo')), fset(C, 'movs', k(0))], o.bug));
    const deposita = fn('deposita', 'void', [['int', 'm']], [fset(C, 'saldo', v('m'), '+='), fstep(C, 'movs')]);
    const retira = fn('retira', 'int', [['int', 'm']], o.trap
      ? [fset(C, 'saldo', v('m'), '-='), fstep(C, 'movs'), ret(k(1))]
      : [iff(bin('>', v('m'), fld(C, 'saldo')), [ret(k(0))]), fset(C, 'saldo', v('m'), '-='), fstep(C, 'movs'), ret(k(1))]);
    const transfiere = fn('transfiere', 'void', [['S&', 'otra', 'Cuenta'], ['int', 'm']], [iff(bin('==', mcall(C, 'retira', v('m')), k(1)), [mexec(optr('otra'), 'deposita', v('m'))])]);
    return { name: 'Cuenta', fields: ['id', 'saldo', 'movs'], cls: true, self: 'c', ctor, methods: [deposita, retira, transfiere] };
  },
  args: r => [k(r.int(1, 9)), k(r.int(4, 20) * 10)],
  like: o => [k(9), fld(o, 'saldo')],
  ops: (r, i) => (i ? { m: r.bool() ? 'deposita' : 'retira', args: [bin('*', i, k(10))] } : r.bool() ? { m: 'deposita', args: [k(r.int(1, 8) * 10)] } : { m: 'retira', args: [k(r.int(2, 15) * 10)] }),
  pair: { m: 'transfiere', args: r => [k(r.int(3, 15) * 10)], what: `${c('a.transfiere(b, m)')} retira ${c('m')} de ${c('a')} y, solo si pudo, lo deposita en ${c('b')}`, changes: true },
  show: ['saldo', 'movs'],
  fromParam: ['saldo'],
  trap: `Esa sería la salida si ${c('retira')} no revisara el saldo: cuando el monto es mayor que el saldo, regresa 0 y no cambia nada (ni cuenta un movimiento).`,
  say: ['a.deposita(10)', 'saldo'],
  idea: `El constructor da a cada cuenta su ${c('id')} y su saldo inicial, con ${c('movs')} (movimientos) en 0. ${c('deposita')} suma al saldo; ${c('retira')} solo resta si alcanza el saldo (regresa 1; si no, 0 y no cambia nada). Cada depósito o retiro que sí se hace suma un movimiento.`,
};

const TANQUE: Kls = {
  st: 'Tanque',
  def: (o = {}) => {
    const T = oself('t');
    const ctor = o.clamp
      ? fn('Tanque', 'void', [['int', 'capacidad'], ['int', 'inicial']], withBug([fset(T, 'capacidad', v('capacidad')), iff(bin('>', v('inicial'), v('capacidad')), [fset(T, 'nivel', v('capacidad'))], [fset(T, 'nivel', v('inicial'))])], o.bug))
      : fn('Tanque', 'void', [['int', 'capacidad']], withBug([fset(T, 'capacidad', v('capacidad')), fset(T, 'nivel', k(0))], o.bug));
    const llena = fn('llena', 'int', [['int', 'litros']], o.trap
      ? [fset(T, 'nivel', v('litros'), '+='), ret(v('litros'))]
      : [decl('int', ['entra', bin('-', fld(T, 'capacidad'), fld(T, 'nivel'))]), iff(bin('<', v('litros'), v('entra')), [set('entra', v('litros'))]), fset(T, 'nivel', v('entra'), '+='), ret(v('entra'))]);
    const vacia = fn('vacia', 'int', [['int', 'litros']], [decl('int', ['sale', v('litros')]), iff(bin('>', v('sale'), fld(T, 'nivel')), [set('sale', fld(T, 'nivel'))]), fset(T, 'nivel', v('sale'), '-='), ret(v('sale'))]);
    const vierte = fn('vierte', 'void', [['S&', 'otro', 'Tanque']], [decl('int', ['pasa', mcall(optr('otro'), 'llena', fld(T, 'nivel'))]), fset(T, 'nivel', v('pasa'), '-=')]);
    return { name: 'Tanque', fields: ['nivel', 'capacidad'], cls: true, self: 't', ctor, methods: [llena, vacia, vierte] };
  },
  args: r => [k(r.int(3, 12) * 10)],
  like: o => [fld(o, 'capacidad')],
  ops: (r, i) => (i ? { m: r.bool() ? 'llena' : 'vacia', args: [bin('*', i, k(10))] } : r.int(0, 2) ? { m: 'llena', args: [k(r.int(2, 9) * 10)] } : { m: 'vacia', args: [k(r.int(1, 6) * 10)] }),
  pair: { m: 'vierte', args: () => [], what: `${c('a.vierte(b)')} pasa a ${c('b')} todo lo que le quepa del agua de ${c('a')} (lo que regresa ${c('b.llena(nivel)')}) y se lo quita a ${c('a')}`, changes: true },
  show: ['nivel', 'capacidad'],
  fromParam: ['capacidad'],
  trap: `Esa sería la salida si ${c('llena')} no revisara la capacidad: solo entra lo que cabe (${c('capacidad - nivel')}), y eso es lo que regresa.`,
  say: ['a.llena(30)', 'nivel'],
  idea: `El constructor guarda la capacidad del tanque y lo deja vacío (${c('nivel')} en 0). ${c('llena(litros)')} agrega solo lo que cabe y regresa cuánto entró; ${c('vacia(litros)')} quita a lo más lo que hay y regresa cuánto salió.`,
};

const CONTADOR: Kls = {
  st: 'Contador',
  def: (o = {}) => {
    const K = oself('ct');
    const ctor = o.clamp
      ? fn('Contador', 'void', [['int', 'limite'], ['int', 'inicio']], withBug([fset(K, 'limite', v('limite')), iff(bin('<', v('inicio'), v('limite')), [fset(K, 'valor', v('inicio'))], [fset(K, 'valor', k(0))]), fset(K, 'vueltas', k(0))], o.bug))
      : fn('Contador', 'void', [['int', 'limite']], withBug([fset(K, 'limite', v('limite')), fset(K, 'valor', k(0)), fset(K, 'vueltas', k(0))], o.bug));
    const avanza = fn('avanza', 'void', [], [fstep(K, 'valor'), ...(o.trap ? [] : [iff(bin('==', fld(K, 'valor'), fld(K, 'limite')), [fset(K, 'valor', k(0)), fstep(K, 'vueltas')])])]);
    const avanzaVarias = fn('avanzaVarias', 'void', [['int', 'n']], [loop('i', k(0), '<', v('n'), [mexec(K, 'avanza')])]);
    const iguala = fn('iguala', 'void', [['S&', 'otro', 'Contador']], [fset(K, 'valor', fld(optr('otro'), 'valor')), iff(bin('>=', fld(K, 'valor'), fld(K, 'limite')), [fset(K, 'valor', k(0))])]);
    return { name: 'Contador', fields: ['valor', 'limite', 'vueltas'], cls: true, self: 'ct', ctor, methods: [avanza, avanzaVarias, iguala] };
  },
  args: r => [k(r.int(3, 6))],
  like: o => [fld(o, 'limite')],
  ops: (r, i) => (i ? { m: 'avanzaVarias', args: [i] } : r.int(0, 2) ? { m: 'avanzaVarias', args: [k(r.int(2, 9))] } : { m: 'avanza', args: [] }),
  pair: { m: 'iguala', args: () => [], what: `${c('a.iguala(b)')} copia en ${c('a')} el valor de ${c('b')} (o 0 si no cabe en el límite de ${c('a')}), sin cambiar sus vueltas`, changes: false },
  show: ['valor', 'vueltas'],
  fromParam: ['limite'],
  trap: 'Esa sería la salida si avanza no regresara el valor a 0 al llegar al límite.',
  say: ['a.avanza()', 'valor'],
  idea: `El constructor guarda el límite y empieza en ${c('valor = 0')}, sin vueltas. ${c('avanza')} suma 1 al valor; al llegar al límite lo regresa a 0 y cuenta una vuelta. ${c('avanzaVarias(n)')} llama ${c('n')} veces a ${c('avanza')} (un método puede llamar a otro del mismo objeto).`,
};

const RECT: Kls = {
  st: 'Rect',
  def: (o = {}) => {
    const R = oself('rc');
    const ctor = fn('Rect', 'void', [['int', 'ancho'], ['int', 'alto']], withBug([fset(R, 'ancho', v('ancho')), fset(R, 'alto', v('alto'))], o.bug));
    const area = fn('area', 'int', [], [ret(bin('*', fld(R, 'ancho'), fld(R, 'alto')))]);
    const escala = fn('escala', 'void', [['int', 'f']], o.trap ? [fset(R, 'ancho', v('f'), '*=')] : [fset(R, 'ancho', v('f'), '*='), fset(R, 'alto', v('f'), '*=')]);
    const crece = fn('crece', 'void', [['int', 'd']], [fset(R, 'ancho', v('d'), '+='), fset(R, 'alto', v('d'), '+=')]);
    return { name: 'Rect', fields: ['ancho', 'alto'], cls: true, self: 'rc', ctor, methods: [area, escala, crece] };
  },
  args: r => [k(r.int(2, 9)), k(r.int(2, 9))],
  like: o => [fld(o, 'ancho'), fld(o, 'alto')],
  ops: (r, i) => (i ? { m: 'crece', args: [i] } : r.bool() ? { m: 'escala', args: [k(r.int(2, 3))] } : { m: 'crece', args: [k(r.int(1, 4))] }),
  show: ['ancho', 'alto'],
  fromParam: ['ancho', 'alto'],
  trap: `Esa sería la salida si ${c('escala')} solo cambiara el ancho: multiplica los dos lados.`,
  say: ['a.escala(2)', 'ancho'],
  idea: `El constructor da el ancho y el alto. ${c('escala(f)')} multiplica los dos lados por ${c('f')}, ${c('crece(d)')} les suma ${c('d')} y ${c('area()')} regresa ancho por alto.`,
};

const CLASSES = [CUENTA, TANQUE, CONTADOR, RECT];

// ── Programas ──────────────────────────────────────────────────────────────────────────────────────

/** Variables de main que son objetos o referencias, en orden. */
export const objNames = (main: Stmt[]) => main.flatMap(s => (s.k === 'onew' || s.k === 'salias' || (s.k === 'oset' && s.decl) ? [s.name] : []));
/** Una variable como receptor: los alias (salias) se usan como optr. */
export const recv = (main: Stmt[], n: string): ORef => (main.some(s => s.k === 'salias' && s.name === n) ? optr(n) : obj(n));
/** El objeto al que se refiere cada variable (el nombre de la que lo creó). */
function targets(main: Stmt[]): Map<string, string> {
  const t = new Map<string, string>();
  for (const s of main) { if (s.k === 'onew') t.set(s.name, s.name); if (s.k === 'salias') t.set(s.name, t.get(s.to.obj)!); }
  return t;
}

interface Scene { prog: (o?: Opt) => Program; main: Stmt[]; K: Kls; alias?: { name: string; to: string; other?: string }; copy?: { name: string; from: string; at: number } }

/**
 * Un programa con objetos de la clase K: `n` objetos creados con el constructor, `alias` una referencia a uno de ellos,
 * `copy` un objeto creado con los datos de otro a la mitad, `ops` llamadas que los cambian (por cualquier nombre),
 * `pairs` llamadas que reciben otro objeto y `loops` un ciclo de llamadas. Las impresiones van al final si `prints`.
 */
function scene(r: Rng, K: Kls, o: { n: number; alias: boolean; copy: boolean; ops: number; pairs: number; loops: boolean; prints: boolean; clamp?: boolean }): Scene {
  const main: Stmt[] = [];
  const objsN = ['a', 'b'].slice(0, o.n);
  const clampArgs = (): Expr[] => {
    const a = K.args(r);
    if (K === CUENTA) return [a[0], k(r.bool() ? -r.int(1, 5) * 10 : r.int(4, 20) * 10)];
    if (K === TANQUE) { const cap = r.int(3, 10) * 10; return [k(cap), k(r.bool() ? cap + r.int(1, 4) * 10 : r.int(1, cap / 10) * 10)]; }
    if (K === CONTADOR) { const lim = r.int(3, 6); return [k(lim), k(r.bool() ? lim + r.int(0, 3) : r.int(1, lim - 1))]; }
    return a;
  };
  for (const n of objsN) main.push(onew(K.st, n, ...(o.clamp ? clampArgs() : K.args(r))));
  // Con referencia, casi siempre «en orden»: antes de declararla se usan los objetos y después solo la referencia
  // y los otros objetos (así el programa también se puede escribir en Rust, donde un objeto no se usa mientras
  // hay un &mut vivo); si no, se mezcla todo.
  const tidy = o.alias && r.int(0, 4) > 0;
  let alias: Scene['alias'];
  let copy: Scene['copy'];
  const names = () => objNames(main);
  const usable = () => names().filter(n => !(tidy && alias && n === alias.to));
  const ops = (n: number, from: () => string[]) => Array.from({ length: n }, () => { const op = K.ops(r); return mexec(recv(main, r.pick(from())), op.m, ...op.args); });
  const before = tidy ? r.int(1, Math.max(1, o.ops - 2)) : 0;
  const first = ops(before, () => objsN);
  const addCopy = (calls: Stmt[]) => {
    const at = r.int(Math.min(1, calls.length), Math.max(Math.min(1, calls.length), calls.length - 1));
    const from = r.pick(objsN);
    calls.splice(at, 0, onew(K.st, 'copia', ...K.like(obj(from))));
    copy = { name: 'copia', from, at };
  };
  if (o.copy && tidy) addCopy(first);
  main.push(...first);
  if (o.alias) { const to = r.pick(objsN); alias = { name: 'r', to, other: objsN.find(x => x !== to) }; main.push(salias(K.st, 'r', to)); }
  const calls = ops(o.ops - before, usable);
  if (o.copy && !tidy) addCopy(calls);
  main.push(...calls);
  const tg = () => targets(main);
  for (let i = 0; i < o.pairs && K.pair; i++) {
    const all = usable();
    const x = r.pick(all), ys = all.filter(n => tg().get(n) !== tg().get(x));
    if (!ys.length) continue;
    const y = r.pick(ys);
    main.push(mexec(recv(main, x), K.pair.m, sref(recv(main, y)), ...K.pair.args(r)));
  }
  if (o.loops) {
    const op = K.ops(r, v('i'));
    main.push(loop('i', k(1), '<=', k(r.int(2, 4)), [mexec(recv(main, r.pick(usable())), op.m, ...op.args)]));
    if (r.bool()) { const op2 = K.ops(r); main.push(mexec(recv(main, r.pick(usable())), op2.m, ...op2.args)); }
  }
  // La referencia se imprime primero: así, en Rust, deja de usarse antes de volver a usar el objeto.
  if (o.prints) for (const n of [...names()].sort((x, y) => Number(y === alias?.name) - Number(x === alias?.name))) main.push(showLine(K, n, recv(main, n)));
  return { prog: (opt = {}) => ({ structs: [K.def({ ...opt, ...(o.clamp ? { clamp: true } : {}) })], funcs: [], main }), main, K, ...(alias ? { alias } : {}), ...(copy ? { copy } : {}) };
}

/** «a: saldo = 150, movs = 2»: los atributos que se muestran de un objeto. */
const showLine = (K: Kls, n: string, o: ORef): Stmt => print(true, ...K.show.flatMap((f, i) => [`${i ? ', ' : `${n}: `}${f} = `, fld(o, f)]));

/** Variantes con las confusiones típicas: la referencia como otro objeto, la copia como referencia, otra referencia, el método con error. */
function misreadings(s: Scene): { prog: Program; opts?: RunOptions; message: string }[] {
  const out: { prog: Program; opts?: RunOptions; message: string }[] = [];
  const base = s.prog();
  if (s.alias) {
    out.push({ prog: base, opts: { copyStructs: true }, message: `Esa sería la salida si ${c(s.alias.name)} fuera otro objeto. ${c(`${s.K.st} &${s.alias.name} = ${s.alias.to};`)} en C++ y ${c(`${s.alias.name} = ${s.alias.to}`)} en Java y Python no crean un objeto: ${c(s.alias.name)} se refiere al mismo que ${c(s.alias.to)} (en Rust, ${c(`&mut ${s.alias.to}`)}).` });
    if (s.alias.other) {
      const other = s.alias.other;
      out.push({ prog: { ...base, main: base.main.map(x => (x.k === 'salias' ? salias(s.K.st, x.name, other) : x)) }, message: `Esa sería la salida si ${c(s.alias.name)} se refiriera a ${c(other)}; se refiere a ${c(s.alias.to)}.` });
    }
  }
  if (s.copy) {
    const cp = s.copy;
    out.push({ prog: { ...base, main: base.main.map(x => (x.k === 'onew' && x.name === cp.name ? salias(s.K.st, cp.name, cp.from) : x)) }, message: `Esa sería la salida si ${c(cp.name)} fuera el mismo objeto que ${c(cp.from)}. Se crea con el constructor: es otro objeto, que empieza con los datos que tenía ${c(cp.from)} en ese momento y después cambia por su cuenta.` });
  }
  out.push({ prog: s.prog({ trap: true }), message: s.K.trap });
  return out;
}

/** «a: saldo = 150, movs = 2» o «r → a» (null si no se refiere a ningún objeto), con el estado al terminar. */
function stateText(p: Program, opts: RunOptions = {}): string | null {
  let res;
  try { res = run(p, opts); } catch { return null; }
  const d = p.structs![0];
  const seen: [string, unknown][] = [];
  return objNames(p.main).map(n => {
    const o = res.objects.get(n)!;
    if (!o.length) return `${n}: null`;
    const same = seen.find(([, x]) => x === o);
    if (same) return `${n} → ${same[0]}`;
    seen.push([n, o]);
    const show = CLASSES.find(K => K.st === d.name)?.show ?? d.fields;
    return `${n}: ${show.map(f => `${f} = ${o[d.fields.indexOf(f)].n}`).join(', ')}`;
  }).join('; ');
}

/** Código en C++ de una instrucción, en su primera línea. */
export const lineCpp = (s: Stmt) => emit([s], 'cpp', false).split('\n')[0].replace(/ \{$/, '');

/** Tabla de los objetos después de cada instrucción de main (salvo impresiones), en C++. */
export function objTable(p: Program): TableSpec {
  const res = run(p);
  const names = objNames(p.main);
  const d = p.structs![0];
  const rows: string[][] = [];
  p.main.forEach((s, i) => {
    if (s.k === 'print') return;
    const m = res.mem[i].objs;
    rows.push([c(lineCpp(s)), ...names.map(n => m[n] ?? '—')]);
  });
  return { head: ['Instrucción (en C++)', ...names.map(c)], rows, caption: `Cada objeto como ${c(`{${d.fields.join(', ')}}`)}; → indica a qué objeto se refiere una referencia.` };
}

const NO_C = 'C no tiene clases: no hay constructores, métodos ni this. Lo más parecido es una struct con funciones que reciben su dirección (struct Cuenta *c), pero este ejercicio trata de las clases de C++, Java, Python y Rust.';
/** Sin versión en C: la pestaña de C lo explica y muestra el programa en C++. */
export function dropC(code: CodeListing, note = NO_C): CodeListing { code.noC = note; code.c = code.cpp; return code; }

const THIS = (K: Kls) => { const [call, f] = K.say; return `Dentro de un método, los atributos son los del objeto con que se llamó: en ${c(call)}, ${c(f)} es ${c(`a.${f}`)}. Ese objeto es ${c('this')} en C++ y Java (${c(`this->${f}`)}, ${c(`this.${f}`)}) y ${c('self')} en Python y Rust, donde siempre se escribe (${c(`self.${f}`)}).`; };
export const REFS = (st: string) => `En Java y Python una variable de un objeto guarda una referencia: ${c('r = a')} no crea otro objeto. En C++ eso se escribe ${c(`${st} &r = a;`)} (${c(`${st} r = a;`)} sí copiaría), y en Rust, ${c('&mut a')}.`;

function sceneExplain(s: Scene): string {
  const parts = [s.K.idea];
  if (s.alias) parts.push(`${c(s.alias.name)} no es otro objeto: se refiere a ${c(s.alias.to)}, así que lo que se haga con ${c(s.alias.name)} le pasa a ${c(s.alias.to)}.`);
  if (s.copy) parts.push(`${c(s.copy.name)} sí es otro objeto: se crea con el constructor y los datos que tenía ${c(s.copy.from)} en ese momento; después cada uno cambia por su cuenta.`);
  if (s.K.pair && s.main.some(x => x.k === 'mexec' && x.m === s.K.pair!.m)) parts.push(`${s.K.pair.what}; el otro objeto se pasa por referencia (en C++, ${c(`${s.K.st} &otro`)}), así que el método ${s.K.pair.changes ? 'lo cambia' : 'trabaja con ese mismo objeto, aunque aquí solo lo lee'}.`);
  return parts.join(' ');
}

// ── cl-trace ───────────────────────────────────────────────────────────────────────────────────────

/** Nivel normal (y básico): uno o dos objetos y llamadas sueltas, con versión en C. */
function trace1(r: Rng, basic: boolean): Scene {
  const K = r.pick(basic ? [CUENTA, RECT, TANQUE] : CLASSES);
  return scene(r, K, { n: basic ? 1 : 2, alias: false, copy: false, ops: basic ? 3 : 4, pairs: 0, loops: false, prints: true });
}
function trace2(r: Rng): Scene {
  return scene(r, r.pick(CLASSES), { n: 2, alias: true, copy: r.bool(), ops: 4, pairs: 0, loops: false, prints: true });
}
function trace3(r: Rng): Scene {
  const K = r.pick([CUENTA, TANQUE, CONTADOR]);
  return scene(r, K, { n: 2, alias: r.bool(), copy: false, ops: 2, pairs: r.int(1, 2), loops: true, prints: true, clamp: r.bool() });
}

function traceEx(r: Rng, d: number, base: Base): Exercise | null {
  const s = d <= 1 ? trace1(r, d === 0) : d === 2 ? trace2(r) : trace3(r);
  const p = s.prog();
  let out: string;
  try { out = run(p).out.replace(/\n+$/, ''); } catch { return null; }
  const traps = misreadings(s).flatMap(t => { try { return [{ expected: run(t.prog, t.opts ?? {}).out.replace(/\n+$/, ''), message: t.message }]; } catch { return []; } }).filter(t => t.expected !== out);
  if (!traps.length) return null;
  const clamp = s.main.some(x => x.k === 'onew') && p.structs![0].ctor!.body.some(x => x.k === 'if');
  const ex = outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: p,
    hints: [s.alias ? 'Cuenta los objetos: solo el constructor crea uno; una referencia es otro nombre para uno que ya existe.' : 'Sigue cada objeto por separado: un método cambia solo al objeto con que se llama.', clamp ? 'Revisa el constructor: corrige los valores que no son válidos antes de guardarlos.' : 'El constructor da los valores iniciales de los atributos.'],
    steps: res => [
      { text: `${sceneExplain(s)}${clamp ? ' El constructor revisa el valor inicial antes de guardarlo.' : ''} ${THIS(s.K)}` },
      callsStep('Llamadas al constructor y a los métodos, con lo que regresa cada una:', res.calls.slice(0, 40) as CallRow[]),
      ...(s.main.some(x => x.k === 'for') ? [] : [{ text: 'Los objetos después de cada instrucción:', table: objTable(p) }]),
    ],
    traps,
  });
  if (d > 1) {
    // Sin versión en C: el rastreo se vuelve a hacer para que la pestaña de C no tenga líneas ni diagramas de C.
    dropC(ex.code!);
    ex.steps = [...ex.steps.filter(x => !x.exec), ...execStep(ex.code!)];
  }
  return ex;
}

export const clTrace: Generator = {
  id: 'cl-trace',
  topic: 'classes',
  title: 'Rastreo con objetos',
  description: 'Salida de programas con clases: un constructor que da los valores iniciales y métodos que cambian el objeto con que se llaman. Uno o dos objetos y una secuencia de llamadas, con su equivalente en C (normal); además una referencia al mismo objeto y otro objeto creado con los datos de uno (intermedio); métodos que reciben otro objeto, ciclos de llamadas y constructores que corrigen valores no válidos (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = traceEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = traceEx(r, 0, base); if (ex) return ex; }
  },
};

// ── cl-state ───────────────────────────────────────────────────────────────────────────────────────

function stateEx(r: Rng, d: number, base: Base): Exercise | null {
  const K = r.pick(d === 3 ? [CUENTA, TANQUE, CONTADOR] : CLASSES);
  const s = scene(r, K, d <= 1
    ? { n: 2, alias: true, copy: d === 1, ops: d === 0 ? 2 : 3, pairs: 0, loops: false, prints: false }
    : d === 2 ? { n: 2, alias: true, copy: true, ops: 4, pairs: 0, loops: false, prints: false }
      : { n: 2, alias: true, copy: r.bool(), ops: 2, pairs: r.int(1, 2), loops: r.bool(), prints: false, clamp: r.bool() });
  const p = s.prog();
  const correct = stateText(p);
  if (!correct) return null;
  const wrong: string[] = [];
  for (const m of misreadings(s)) {
    const t = stateText(m.prog, m.opts ?? {});
    if (t && t !== correct && !wrong.includes(t)) wrong.push(t);
  }
  if (wrong.length < 3) return null;
  const all = r.shuffle([correct, ...wrong.slice(0, 3)]);
  const options: ChoiceOption[] = all.map((t, i) => ({ id: 'abcd'[i], label: t.split('; ').map(c).join('; ') }));
  const code = dropC(listingOf(p));
  const res = run(p);
  const steps: Step[] = [
    { text: `${sceneExplain(s)} ${REFS(K.st)}` },
    callsStep('Llamadas al constructor y a los métodos, con lo que regresa cada una:', res.calls.slice(0, 40)),
    ...(s.main.some(x => x.k === 'for') ? [] : [{ text: 'Los objetos después de cada instrucción:', table: objTable(p) }]),
    ...execStep(code),
  ];
  return {
    ...base,
    prompt: '¿Cómo quedan los objetos al terminar el programa?',
    given: [`Cada opción da los atributos ${K.show.map(c).join(' y ')} de cada objeto; ${c('r → a')} quiere decir que ${c('r')} no es otro objeto, sino que se refiere al mismo que ${c('a')}.`],
    code,
    answer: { kind: 'choice', options, correct: options[all.indexOf(correct)].id },
    answerTex: `\\begin{array}{l}${correct.split('; ').map(t => `\\texttt{${t.replace(/ → /g, '} \\to \\texttt{').replace(/ /g, '~')}}`).join(' \\\\ ')}\\end{array}`,
    hints: ['Cuenta los objetos: solo el constructor crea uno. Una referencia (r = a) es otro nombre para el mismo.', 'Un objeto creado con los datos de otro empieza igual, pero después cada uno cambia por su cuenta.'],
    steps,
  };
}

export const clState: Generator = {
  id: 'cl-state',
  topic: 'classes',
  title: 'Estado de los objetos',
  description: 'Elegir cómo quedan los objetos (los valores de sus atributos y a cuál se refiere cada referencia) después de unas llamadas a métodos: dos objetos y una referencia (normal); además un objeto creado con los datos de otro (intermedio); con métodos que reciben otro objeto, ciclos y constructores que corrigen valores (difícil). Las opciones incorrectas son errores típicos, como creer que r = a crea otro objeto.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = stateEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = stateEx(r, 0, base); if (ex) return ex; }
  },
};

// ── cl-errors ──────────────────────────────────────────────────────────────────────────────────────

type Kind = 'ok' | 'shadow' | 'uninit' | 'null' | 'alias';
const KIND_LABEL: Record<Kind, string> = {
  ok: 'No tiene errores: imprime lo esperado',
  shadow: 'El constructor no guarda un dato: el parámetro se llama igual que el atributo y falta this (self en Python)',
  uninit: 'El constructor no le da valor inicial a un atributo que después se usa',
  null: 'Llama a un método con una variable que no se refiere a ningún objeto (null)',
  alias: 'Se querían dos objetos, pero las dos variables se refieren al mismo objeto',
};

interface ErrT { kind: Kind; good: Program; bad: Program; explain: string }

const AFTER = (f: string, st: string) => `Al ejecutarlo: en Java el atributo se queda con su valor por defecto (0) y la salida sale mal; en C++ tiene basura (comportamiento indefinido); en Python el atributo ni siquiera existe y leer ${c(`self.${f}`)} da ${c('AttributeError')}. En Rust no se puede escribir así: al crear un ${c(st)} hay que dar valor a todos sus campos.`;

function errT(r: Rng, d: number, kind: Kind): ErrT | null {
  const K = r.pick(kind === 'null' || kind === 'alias' || kind === 'ok' ? CLASSES : CLASSES.filter(x => x.fromParam.length));
  const f = r.pick(K.fromParam);
  const s = scene(r, K, { n: d <= 1 ? 1 : 2, alias: false, copy: false, ops: d <= 1 ? 2 : 3, pairs: d === 3 ? 1 : 0, loops: d === 3, prints: true });
  const good = s.prog();
  const st = K.st;
  switch (kind) {
    case 'ok': {
      // Un programa correcto con algo que parece sospechoso: una referencia o una variable que empieza en null.
      if (r.bool()) {
        const to = 'a', op = K.ops(r);
        const p = { ...good, main: [...good.main.filter(x => x.k !== 'print'), salias(st, 'r', to), mexec(optr('r'), op.m, ...op.args), ...good.main.filter(x => x.k === 'print')] };
        return { kind, good: p, bad: p, explain: `${c('r')} se refiere a ${c(to)}, y se quería cambiar ese objeto: lo que se hace con ${c('r')} le pasa a ${c(to)}. El constructor da valor a todos los atributos (con ${c('this')} donde el parámetro se llama igual). No hay errores.` };
      }
      return { kind, good, bad: good, explain: `El constructor da valor a cada atributo (con ${c(`this.${f}`)}, porque el parámetro se llama igual) y cada método se llama con un objeto que existe. No hay errores.` };
    }
    case 'shadow': {
      const bad = { ...good, structs: [K.def({ bug: { kind: 'shadow', field: f } })] };
      return { kind, good, bad, explain: `En el constructor, el parámetro ${c(f)} se llama igual que el atributo, y ahí el nombre solo se refiere al parámetro: ${c(`${f} = ${f};`)} copia el parámetro en sí mismo y el atributo se queda sin valor. Debe ser ${c(`this.${f} = ${f};`)} (${c(`this->${f}`)} en C++, ${c(`self.${f}`)} en Python). ${AFTER(f, st)}` };
    }
    case 'uninit': {
      const bad = { ...good, structs: [K.def({ bug: { kind: 'uninit', field: f } })] };
      return { kind, good, bad, explain: `El constructor recibe ${c(f)} pero nunca lo guarda: falta ${c(`this.${f} = ${f};`)}, y después un método usa ese atributo. ${AFTER(f, st)}` };
    }
    case 'null': {
      // e empieza sin objeto y solo se le asigna uno si se cumple una condición que no se cumple.
      const fF = K.show[0];
      const o0 = good.main.find(x => x.k === 'onew') as { name: string };
      const op = K.ops(r);
      const val = run({ ...good, main: good.main.filter(x => x.k === 'onew') }).objects.get(o0.name)![K.def().fields.indexOf(fF)];
      const lim = Number(val.n) + r.int(1, 5) * (K === CONTADOR || K === RECT ? 1 : 10);
      const pre = good.main.filter(x => x.k !== 'print'), prints = good.main.filter(x => x.k === 'print');
      const at = pre.findIndex(x => x.k === 'onew' && x.name === o0.name) + (d <= 1 ? 1 : 2);
      const mk = (start: string | null) => [oset(st, 'elegido', start), iff(bin('>=', fld(o0.name, fF), k(lim)), [oset(st, 'elegido', o0.name, false)]), mexec(rref('elegido'), op.m, ...op.args)];
      const ins = (xs: Stmt[]) => [...pre.slice(0, at), ...xs, ...pre.slice(at), ...prints];
      return { kind, good: { ...good, main: ins(mk(o0.name)) }, bad: { ...good, main: ins(mk(null)) }, explain: `${c('elegido')} empieza en ${c('null')} (${c('nullptr')} en C++, ${c('None')} en Python): no se refiere a ningún objeto. Solo se le asigna ${c(o0.name)} si ${c(`${o0.name}.${fF} >= ${lim}`)}, y eso no se cumple; entonces ${c(`elegido.${op.m}(…)`)} no tiene objeto con qué trabajar: en Java es ${c('NullPointerException')}, en Python ${c('AttributeError')} y en C++ el programa usa una dirección inválida (comportamiento indefinido). Rust no tiene ${c('null')}: se usa ${c('Option')} y el compilador obliga a revisar si hay objeto.` };
    }
    case 'alias': {
      const from = 'a';
      const pre = good.main.filter(x => x.k !== 'print');
      const op1 = K.ops(r), op2 = K.ops(r);
      const more = (mkCopy: Stmt): Stmt[] => [...pre, mkCopy, mexec(obj(from), op1.m, ...op1.args), mexec(mkCopy.k === 'salias' ? optr('respaldo') : obj('respaldo'), op2.m, ...op2.args)];
      const pr = (main: Stmt[]) => [...main, showLine(K, 'respaldo', main.some(x => x.k === 'salias') ? optr('respaldo') : obj('respaldo')), showLine(K, from, obj(from))];
      const goodP = { ...good, main: pr(more(onew(st, 'respaldo', ...K.like(obj(from))))) };
      const badP = { ...good, main: pr(more(salias(st, 'respaldo', from))) };
      return { kind, good: goodP, bad: badP, explain: `${c('respaldo')} debía ser otro objeto con los datos de ${c(from)} (se crea con el constructor: ${c(`new ${st}(…)`)} en Java, ${c(`${st}(…)`)} en Python). Pero ${c(`respaldo = ${from}`)} en Java y Python (y ${c(`${st} &respaldo = ${from};`)} en C++) no crea un objeto: las dos variables se refieren al mismo, y lo que se hace con una se ve en la otra.` };
    }
  }
}

/** Qué pasa con el programa: el error con objetos o la salida. */
export function outcome(p: Program): { kind: 'null' | 'unset' | 'private' | 'out' | 'invalid'; out?: string } {
  try { return { kind: 'out', out: run(p).out.replace(/\n+$/, '') }; } catch (e) {
    return { kind: e instanceof ObjError && e.kind !== 'abstract' ? e.kind : 'invalid' };
  }
}

function errorsEx(r: Rng, d: number, base: Base): Exercise | null {
  const pool: Kind[] = d === 0 ? ['shadow', 'null', 'alias'] : ['shadow', 'uninit', 'null', 'alias'];
  const kind: Kind = r.int(0, 5) === 0 ? 'ok' : r.pick(pool);
  const t = errT(r, d, kind);
  if (!t) return null;
  const g = outcome(t.good), b = outcome(t.bad);
  if (g.kind !== 'out') return null;
  const want = kind === 'shadow' || kind === 'uninit' ? 'unset' : kind === 'null' ? 'null' : 'out';
  if (b.kind !== want) return null;
  if (kind === 'alias' && b.out === g.out) return null;
  if (kind === 'ok' && b.out !== g.out) return null;
  const others = r.shuffle((Object.keys(KIND_LABEL) as Kind[]).filter(x => x !== kind)).slice(0, 3);
  const all = r.shuffle([kind, ...others]);
  const options: ChoiceOption[] = all.map((x, i) => ({ id: 'abcd'[i], label: KIND_LABEL[x] }));
  const code = dropC(listingOf(t.bad));
  const steps: Step[] = [{ text: t.explain }];
  if (kind === 'alias') steps.push({ text: `Así sí son dos objetos (lo que el programa debía hacer), en C++: ${c(lineCpp(t.good.main.find(x => x.k === 'onew' && x.name === 'respaldo')!))}` });
  if (kind === 'ok' || kind === 'alias') steps.push(...execStep(code));
  // El programa con error se detiene: el rastreo es el del programa corregido.
  else steps.push({ text: 'El programa corregido, que imprime lo esperado:', code: dropC(listingOf(t.good)) });
  return {
    ...base,
    prompt: '¿Qué error tiene el programa?',
    given: ['El programa debería imprimir estos renglones:', ...g.out!.split('\n').map(c)],
    code,
    answer: { kind: 'choice', options, correct: options[all.indexOf(kind)].id },
    answerTex: `\\text{${KIND_LABEL[kind].replace(/:.*$/, '')}}`,
    hints: ['Revisa el constructor: ¿cada atributo recibe su valor? Si el parámetro se llama igual que el atributo, el atributo se escribe con this.', 'Solo el constructor crea un objeto; una variable puede referirse a otro objeto o a ninguno (null).'],
    steps,
  };
}

export const clErrors: Generator = {
  id: 'cl-errors',
  topic: 'classes',
  title: 'Errores con objetos',
  description: 'Identificar el error de un programa con clases que debería imprimir algo: el parámetro del constructor se llama igual que el atributo y falta this, el constructor no le da valor a un atributo, se llama un método con una variable en null o dos variables son el mismo objeto cuando se querían dos; o ver que no tiene. Con un objeto (normal), dos objetos (intermedio), y métodos que reciben otro objeto y ciclos (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = errorsEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = errorsEx(r, 0, base); if (ex) return ex; }
  },
};

export const classesGenerators: readonly Generator[] = [clTrace, clState, clErrors];
// (exportado para pruebas)
export const _test = { stateText, outcome, CLASSES };
