// Programación 3, Unidad 1 (0.74.0): clases abstractas e interfaces. Una interfaz (Figura, Descuento) solo dice qué
// métodos tiene una clase; una clase abstracta (Empleado) tiene atributos y métodos, y deja uno sin cuerpo (abstracto)
// para que cada hija lo implemente. No se pueden crear objetos de ninguna de las dos: sí de las hijas que implementan
// todos los métodos abstractos, y una variable, un parámetro o un arreglo del tipo de la interfaz se refiere a ellos.
//
// - ab-trace: qué imprime un programa con una función que recibe la interfaz (básico), además una variable de la
//   interfaz que cambia de objeto (normal), un arreglo de la interfaz recorrido con un ciclo (intermedio), y la clase
//   abstracta cuyo método normal llama al abstracto (difícil).
// - ab-can: de cuáles clases se puede crear un objeto: las hijas que implementan todo, no la interfaz ni la clase
//   abstracta, ni la hija a la que le falta un método (o lo escribe con otro nombre); sí la nieta que lo completa.
// - ab-errors: qué error tiene un programa: crea un objeto de la interfaz o de la clase abstracta, una hija no
//   implementa un método abstracto o lo escribe con otro nombre; o ninguno.
//
// C++, Java y Python tienen las dos cosas. Rust tiene interfaces (trait, &dyn Figura) pero no clases abstractas ni
// herencia, y C no tiene clases: sus pestañas lo explican (la de C muestra el programa en C++).
import type { ChoiceOption, Exercise, Generator, Step, TableSpec } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import {
  bin, decl, fld, fn, fset, isAbstract, listingOf, mcall, mexec, missingAbs, obj, ObjError, oself, oset, osuper, print, rarr, relem, ret, rref, run, sref,
  type CallRow, type Expr, type Func, type ORef, type Program, type RunOptions, type Stmt, type StructDef,
} from '../programming/lang';
import { c, execStep, outputExercise, type Base } from '../programming/shared';
import { callsStep } from '../programming/routines/lib';
import { iff, k, loop } from '../programming/structs/lib';
import { dropC } from '../prog2/classes';

const v = (name: string): Expr => ({ k: 'var', name });
type F = ReturnType<typeof fn>;

export const NO_C_AB = 'C no tiene clases, ni abstractas ni interfaces: lo más parecido es una struct con apuntadores a funciones que cada «hija» llena con las suyas. Este ejercicio usa C++, Java, Python y Rust.';

// ── Las familias ───────────────────────────────────────────────────────────────────────────────────

interface Op { m: string; args: Expr[] }
interface AKid {
  st: string;
  /** sus atributos propios (y los parámetros de su constructor, después de los de la base) */
  own: string[];
  /** la implementación de cada método abstracto */
  impl: Record<string, (S: ORef) => Stmt[]>;
  /** el nombre equivocado de cada método abstracto (ab-errors) */
  rename: Record<string, string>;
  /** la nieta que completa la clase si le falta un método (ab-can) */
  grand: string;
  /** sus métodos propios (los que cambian el objeto) */
  extra: (S: ORef) => F[];
  args: (r: Rng) => number[];
  /** una llamada a uno de sus métodos con el objeto mismo */
  op: (r: Rng) => Op;
  idea: string;
}
interface Fam {
  base: string; iface: boolean; self: string;
  /** atributos de la base (protegidos) y sus métodos normales; los abstractos regresan int */
  fields: string[];
  abs: { name: string; params: string[] }[];
  baseMs: (S: ORef) => F[];
  /** la función que recibe un objeto de la base: nombre, parámetros además del objeto, cuerpo y argumentos */
  fname: string; fparams: string[]; fbody: (x: ORef) => Stmt[]; fcall: (r: Rng) => Expr[];
  /** el arreglo, lo que se hace con cada elemento y lo que se imprime después */
  arr: string; each: (r: Rng) => { before: Stmt[]; body: (x: ORef, i: Expr) => Stmt[]; after: Stmt[] };
  /** lo que se hace con la variable de la base */
  refOp: (r: Rng, x: ORef) => Stmt[];
  /** cómo se imprime cada objeto al final (si el programa los cambia) */
  show?: (n: string, o: ORef) => Stmt;
  kids: AKid[];
  idea: string;
}

const FIGURA: Fam = {
  base: 'Figura', iface: true, self: 'f', fields: [],
  abs: [{ name: 'area', params: [] }, { name: 'perimetro', params: [] }],
  baseMs: () => [],
  fname: 'muestra', fparams: [], fbody: x => [print(true, 'area = ', mcall(x, 'area'), ', perimetro = ', mcall(x, 'perimetro'))], fcall: () => [],
  arr: 'figuras',
  each: () => ({
    before: [decl('int', ['total', k(0)])],
    body: (x, i) => [print(true, 'figuras[', i, ']: area = ', mcall(x, 'area')), { k: 'set', name: 'total', op: '+=', e: mcall(x, 'perimetro') } as Stmt],
    after: [print(true, 'perimetro total = ', v('total'))],
  }),
  refOp: (_r, x) => [print(true, 'p: area = ', mcall(x, 'area'))],
  kids: [
    {
      st: 'Cuadrado', own: ['lado'], grand: 'Baldosa',
      impl: { area: S => [ret(bin('*', fld(S, 'lado'), fld(S, 'lado')))], perimetro: S => [ret(bin('*', k(4), fld(S, 'lado')))] },
      rename: { area: 'getArea', perimetro: 'getPerimetro' },
      extra: S => [fn('crece', 'void', [['int', 'n']], [fset(S, 'lado', v('n'), '+=')])],
      args: r => [r.int(2, 9)], op: r => ({ m: 'crece', args: [k(r.int(1, 3))] }),
      idea: `${c('Cuadrado')} implementa ${c('Figura')} con su lado: el área es lado por lado y el perímetro, cuatro veces el lado; ${c('crece(n)')} le suma ${c('n')} al lado.`,
    },
    {
      st: 'Rectangulo', own: ['ancho', 'alto'], grand: 'Ventana',
      impl: { area: S => [ret(bin('*', fld(S, 'ancho'), fld(S, 'alto')))], perimetro: S => [ret(bin('*', k(2), bin('+', fld(S, 'ancho'), fld(S, 'alto'))))] },
      rename: { area: 'calculaArea', perimetro: 'calculaPerimetro' },
      extra: S => [fn('crece', 'void', [['int', 'n']], [fset(S, 'ancho', v('n'), '+='), fset(S, 'alto', v('n'), '+=')])],
      args: r => [r.int(2, 9), r.int(2, 9)], op: r => ({ m: 'crece', args: [k(r.int(1, 3))] }),
      idea: `${c('Rectangulo')} implementa ${c('Figura')} con su ancho y su alto: el área es ancho por alto y el perímetro, el doble de su suma; ${c('crece(n)')} le suma ${c('n')} a los dos.`,
    },
    {
      st: 'Triangulo', own: ['base', 'altura', 'lado'], grand: 'Banderin',
      impl: { area: S => [ret(bin('/', bin('*', fld(S, 'base'), fld(S, 'altura')), k(2)))], perimetro: S => [ret(bin('+', fld(S, 'base'), bin('*', k(2), fld(S, 'lado'))))] },
      rename: { area: 'superficie', perimetro: 'contorno' },
      extra: S => [fn('crece', 'void', [['int', 'n']], [fset(S, 'altura', v('n'), '+='), fset(S, 'lado', v('n'), '+=')])],
      args: r => { const b = r.int(1, 5) * 2; return [b, r.int(2, 8), r.int(b / 2 + 1, b / 2 + 6)]; }, op: r => ({ m: 'crece', args: [k(r.int(1, 3))] }),
      idea: `${c('Triangulo')} (isósceles) implementa ${c('Figura')}: el área es base por altura entre 2 (división entera) y el perímetro, la base más dos lados; ${c('crece(n)')} le suma ${c('n')} a la altura y al lado.`,
    },
  ],
  idea: `${c('Figura')} es una interfaz: solo dice que toda figura tiene ${c('area()')} y ${c('perimetro()')}, sin decir cómo se calculan.`,
};

const DESCUENTO: Fam = {
  base: 'Descuento', iface: true, self: 'd', fields: [],
  abs: [{ name: 'aplica', params: ['precio'] }],
  baseMs: () => [],
  fname: 'cobra', fparams: ['precio'], fbody: x => [print(true, v('precio'), ' -> ', mcall(x, 'aplica', v('precio')))], fcall: r => [k(r.int(2, 20) * 10)],
  arr: 'descuentos',
  each: r => {
    const p = r.int(4, 20) * 10;
    return {
      before: [decl('int', ['total', k(0)])],
      body: (x, i) => [decl('int', ['q', mcall(x, 'aplica', k(p))]), print(true, `descuentos[`, i, `]: ${p} -> `, v('q')), { k: 'set', name: 'total', op: '+=', e: v('q') } as Stmt],
      after: [print(true, 'total = ', v('total'))],
    };
  },
  refOp: (r, x) => { const p = r.int(2, 20) * 10; return [print(true, `p: ${p} -> `, mcall(x, 'aplica', k(p)))]; },
  kids: [
    {
      st: 'Porcentaje', own: ['pct'], grand: 'Temporada',
      impl: { aplica: S => [ret(bin('-', v('precio'), bin('/', bin('*', v('precio'), fld(S, 'pct')), k(100))))] },
      rename: { aplica: 'aplicar' },
      extra: S => [fn('cambia', 'void', [['int', 'x']], [fset(S, 'pct', v('x'))])],
      args: r => [r.pick([10, 20, 25, 50])], op: r => ({ m: 'cambia', args: [k(r.pick([10, 20, 30, 50]))] }),
      idea: `${c('Porcentaje')} implementa ${c('Descuento')}: le quita al precio ese porcentaje (${c('precio * pct / 100')}, división entera); ${c('cambia(x)')} cambia el porcentaje.`,
    },
    {
      st: 'Monto', own: ['monto'], grand: 'Cupon',
      impl: { aplica: S => [iff(bin('<', v('precio'), fld(S, 'monto')), [ret(k(0))]), ret(bin('-', v('precio'), fld(S, 'monto')))] },
      rename: { aplica: 'aplicaDescuento' },
      extra: S => [fn('cambia', 'void', [['int', 'x']], [fset(S, 'monto', v('x'))])],
      args: r => [r.int(1, 8) * 10], op: r => ({ m: 'cambia', args: [k(r.int(1, 8) * 10)] }),
      idea: `${c('Monto')} implementa ${c('Descuento')}: le resta al precio una cantidad fija, sin bajar de 0; ${c('cambia(x)')} cambia esa cantidad.`,
    },
    {
      st: 'Tope', own: ['pct', 'tope'], grand: 'Promocion',
      impl: { aplica: S => [decl('int', ['q', bin('/', bin('*', v('precio'), fld(S, 'pct')), k(100))]), iff(bin('>', v('q'), fld(S, 'tope')), [{ k: 'set', name: 'q', op: '=', e: fld(S, 'tope') } as Stmt]), ret(bin('-', v('precio'), v('q')))] },
      rename: { aplica: 'descuenta' },
      extra: S => [fn('cambia', 'void', [['int', 'x']], [fset(S, 'tope', v('x'))])],
      args: r => [r.pick([20, 30, 50]), r.int(1, 5) * 10], op: r => ({ m: 'cambia', args: [k(r.int(1, 5) * 10)] }),
      idea: `${c('Tope')} implementa ${c('Descuento')}: quita un porcentaje del precio, pero nunca más que el tope; ${c('cambia(x)')} cambia el tope.`,
    },
  ],
  idea: `${c('Descuento')} es una interfaz con un solo método, ${c('aplica(precio)')}, que regresa el precio con el descuento; cada clase lo calcula a su manera.`,
};

const EMPLEADO: Fam = {
  base: 'Empleado', iface: false, self: 'e', fields: ['horas'],
  abs: [{ name: 'pago', params: [] }],
  baseMs: E => [
    fn('trabaja', 'void', [['int', 'h']], [fset(E, 'horas', v('h'), '+=')]),
    fn('getHoras', 'int', [], [ret(fld(E, 'horas'))]),
    fn('cobra', 'int', [], [decl('int', ['p', mcall(E, 'pago')]), fset(E, 'horas', k(0)), ret(v('p'))]),
  ],
  fname: 'paga', fparams: ['h'], fbody: x => [mexec(x, 'trabaja', v('h')), print(true, 'cobra = ', mcall(x, 'cobra'))], fcall: r => [k(r.int(2, 9))],
  arr: 'empleados',
  each: r => { const h = r.int(2, 6); return { before: [], body: (x, i) => [mexec(x, 'trabaja', k(h)), print(true, 'empleados[', i, ']: pago = ', mcall(x, 'pago'))], after: [] }; },
  refOp: (r, x) => [mexec(x, 'trabaja', k(r.int(2, 9))), print(true, 'p: pago = ', mcall(x, 'pago'))],
  show: (n, o) => print(true, `${n}: horas = `, mcall(o, 'getHoras'), ', pago = ', mcall(o, 'pago')),
  kids: [
    {
      st: 'PorHora', own: ['tarifa'], grand: 'Mesero',
      impl: { pago: S => [ret(bin('*', fld(S, 'horas'), fld(S, 'tarifa')))] },
      rename: { pago: 'paga' },
      extra: () => [],
      args: r => [r.int(0, 5), r.int(2, 10) * 10], op: r => ({ m: 'trabaja', args: [k(r.int(2, 9))] }),
      idea: `${c('PorHora')} es un ${c('Empleado')} cuyo ${c('pago()')} es horas por tarifa.`,
    },
    {
      st: 'Fijo', own: ['sueldo'], grand: 'Gerente',
      impl: { pago: S => [ret(fld(S, 'sueldo'))] },
      rename: { pago: 'calculaPago' },
      extra: () => [],
      args: r => [r.int(0, 5), r.int(3, 9) * 100], op: r => ({ m: 'trabaja', args: [k(r.int(2, 9))] }),
      idea: `${c('Fijo')} es un ${c('Empleado')} cuyo ${c('pago()')} es su sueldo, sin importar las horas.`,
    },
    {
      st: 'ConExtras', own: ['tarifa'], grand: 'Guardia',
      impl: { pago: S => [iff(bin('>', fld(S, 'horas'), k(8)), [ret(bin('+', bin('*', k(8), fld(S, 'tarifa')), bin('*', bin('*', bin('-', fld(S, 'horas'), k(8)), fld(S, 'tarifa')), k(2))))]), ret(bin('*', fld(S, 'horas'), fld(S, 'tarifa')))] },
      rename: { pago: 'pagoTotal' },
      extra: () => [],
      args: r => [r.int(0, 6), r.int(2, 6) * 10], op: r => ({ m: 'trabaja', args: [k(r.int(2, 9))] }),
      idea: `${c('ConExtras')} es un ${c('Empleado')} que cobra horas por tarifa, y las que pasan de 8 al doble.`,
    },
  ],
  idea: `${c('Empleado')} es una clase abstracta: tiene las horas trabajadas (protegidas), ${c('trabaja(h)')}, ${c('getHoras()')} y ${c('cobra()')}, que regresa el ${c('pago()')} y pone las horas en 0; pero ${c('pago()')} es abstracto: cada hija dice cómo se calcula.`,
};

const FAMS = [FIGURA, DESCUENTO, EMPLEADO];
const ifs = (F: Fam) => (F.iface ? 'una interfaz' : 'una clase abstracta');

// ── Las clases ─────────────────────────────────────────────────────────────────────────────────────

/** Variante de una hija: le falta un método (`drop`), lo escribe con otro nombre (`rename`). */
interface KVar { drop?: string; rename?: string; prot?: boolean }

function baseDef(F: Fam): StructDef {
  const S = oself(F.self);
  const absMs = F.abs.map(a => ({ ...fn(a.name, 'int', a.params.map(p => ['int', p] as ['int', string]), []), abs: true }));
  if (F.iface) return { name: F.base, fields: [], cls: true, iface: true, self: F.self, methods: absMs };
  const ctor = fn(F.base, 'void', F.fields.map(f => ['int', f] as ['int', string]), F.fields.map(f => fset(S, f, v(f))));
  const [first, ...rest] = F.baseMs(S);
  // (el abstracto después de trabaja, antes de los que lo usan)
  return { name: F.base, fields: F.fields, cls: true, self: F.self, prot: true, ctor, methods: [first, ...absMs, ...rest] };
}
function kidDef(F: Fam, K: AKid, o: KVar = {}): StructDef {
  const S = oself(F.self);
  const params = [...F.fields, ...K.own].map(f => ['int', f] as ['int', string]);
  const ctor = fn(K.st, 'void', params, [...(F.iface ? [] : [mexec(osuper(F.base), F.base, ...F.fields.map(v))]), ...K.own.map(f => fset(S, f, v(f)))]);
  const impls = F.abs.filter(a => a.name !== o.drop).map(a => fn(a.name === o.rename ? K.rename[a.name] : a.name, 'int', a.params.map(p => ['int', p] as ['int', string]), K.impl[a.name](S)));
  return { name: K.st, base: F.base, fields: [...F.fields, ...K.own], cls: true, self: F.self, ...(o.prot ? { prot: true } : { priv: true }), ctor, methods: [...impls, ...K.extra(S)] };
}
/** La nieta que implementa el método que le falta a su madre (con los mismos atributos). */
function grandDef(F: Fam, K: AKid, m: string): StructDef {
  const S = oself(F.self);
  const all = [...F.fields, ...K.own];
  const a = F.abs.find(x => x.name === m)!;
  const ctor = fn(K.grand, 'void', all.map(f => ['int', f] as ['int', string]), [mexec(osuper(K.st), K.st, ...all.map(v))]);
  return { name: K.grand, base: K.st, fields: all, cls: true, self: F.self, priv: true, ctor, methods: [fn(m, 'int', a.params.map(p => ['int', p] as ['int', string]), K.impl[m](S))] };
}
const funcOf = (F: Fam, x = 'x'): Func => fn(F.fname, 'void', [['S&', x, F.base], ...F.fparams.map(p => ['int', p] as ['int', string])], F.fbody({ obj: x, via: 'ptr' }));

const IMPL = (F: Fam) => F.iface
  ? `Una clase que implementa ${c(F.base)} (${c(`class X : public ${F.base}`)} en C++, ${c(`class X implements ${F.base}`)} en Java, ${c(`class X(${F.base})`)} en Python, ${c(`impl ${F.base} for X`)} en Rust) tiene que definir ${F.abs.length > 1 ? 'todos sus métodos' : 'su método'}; entonces sus objetos se pueden usar donde se pide un ${c(F.base)}.`
  : `Las hijas heredan los atributos y los métodos de ${c(F.base)} y cada una implementa ${c('pago()')}. Un método normal de ${c(F.base)} que llama a ${c('pago()')} (como ${c('cobra()')}) usa la versión de la clase del objeto.`;
const ABS = (F: Fam) => F.iface
  ? `En C++ una interfaz es una clase con solo métodos virtuales puros (${c(`virtual int ${F.abs[0].name}(…) = 0;`)}); en Java se escribe ${c(`interface ${F.base}`)}; en Python, una clase que hereda de ${c('ABC')} con métodos ${c('@abstractmethod')}; en Rust, ${c(`trait ${F.base}`)}. No se pueden crear objetos de ella.`
  : `En C++ el método abstracto es virtual puro (${c('virtual int pago() = 0;')}); en Java, ${c('abstract int pago();')} en una ${c('abstract class')}; en Python, ${c('@abstractmethod')} en una clase que hereda de ${c('ABC')}. No se pueden crear objetos de ${c(F.base)}, solo de sus hijas.`;

// ── Programas ──────────────────────────────────────────────────────────────────────────────────────

type Form = 'fn' | 'ref' | 'arr';
interface Obj { n: string; K: AKid }
interface AScene {
  F: Fam; objs: Obj[]; forms: Form[]; main: Stmt[];
  prog: (o?: { k?: Record<string, KVar>; noReset?: boolean; main?: Stmt[] }) => Program;
  /** el arreglo, si lo hay: en qué orden tiene los objetos */
  arrNames?: string[];
}

function ascene(r: Rng, F: Fam, o: { nk: number; direct: number; forms: Form[] }): AScene {
  const kids = r.shuffle(F.kids).slice(0, o.nk);
  const objs: Obj[] = kids.map((K, i) => ({ n: 'abc'[i], K }));
  const main: Stmt[] = objs.map(x => ({ k: 'onew', st: x.K.st, name: x.n, args: x.K.args(r).map(k) } as Stmt));
  for (let i = 0; i < o.direct; i++) { const x = r.pick(objs); const op = x.K.op(r); main.push(mexec(obj(x.n), op.m, ...op.args)); }
  let arrNames: string[] | undefined;
  for (const f of o.forms) {
    if (f === 'fn') for (const x of r.shuffle(objs)) main.push({ k: 'exec', f: F.fname, args: [sref(obj(x.n)), ...F.fcall(r)] } as Stmt);
    else if (f === 'ref') {
      const [x, y] = r.shuffle(objs);
      main.push(oset(F.base, 'p', x.n), ...F.refOp(r, rref('p')), oset(F.base, 'p', y.n, false), ...F.refOp(r, rref('p')));
    } else {
      let names = r.shuffle(objs.map(x => x.n));
      if (names.join() === objs.map(x => x.n).join()) names = names.slice().reverse();
      arrNames = names;
      const e = F.each(r);
      main.push(rarr(F.base, F.arr, names), ...e.before, loop('i', k(0), '<', k(names.length), e.body(relem(F.arr, v('i')), v('i'))), ...e.after);
    }
  }
  if (F.show) main.push(...objs.map(x => F.show!(x.n, obj(x.n))));
  const funcs = o.forms.includes('fn') ? [funcOf(F)] : [];
  return {
    F, objs, forms: o.forms, main, arrNames,
    prog: (opt = {}) => {
      const b = baseDef(F);
      const base = opt.noReset ? { ...b, methods: b.methods!.map(m => (m.name === 'cobra' ? { ...m, body: m.body.filter(s => !(s.k === 'fset' && s.f === 'horas')) } : m)) } : b;
      return { structs: [base, ...kids.map(K => kidDef(F, K, opt.k?.[K.st]))], funcs, main: opt.main ?? main };
    },
  };
}

const outOf = (p: Program, opts: RunOptions = {}): string | null => { try { return run(p, opts).out.replace(/\n+$/, ''); } catch { return null; } };
const sceneText = (s: AScene) => [s.F.idea, ...[...new Set(s.objs.map(x => x.K))].map(K => K.idea), IMPL(s.F)].join(' ');
function formsText(s: AScene): string {
  const B = s.F.base, out: string[] = [];
  if (s.forms.includes('fn')) out.push(`${c(s.F.fname)} recibe un ${c(B)} (${c(`${B} &x`)} en C++, ${c(`&dyn ${B}`)} en Rust): no se puede crear un ${c(B)}, pero sí recibir una referencia a un objeto de una clase que ${s.F.iface ? 'lo implementa' : 'hereda de él'}, y cada llamada usa la versión de la clase de ese objeto.`);
  if (s.forms.includes('ref')) out.push(`${c('p')} es una variable de tipo ${c(B)} que se refiere a un objeto (${c(`${B} *p = &a;`)} en C++, ${c(`${B} p = a;`)} en Java); primero a uno y después a otro.`);
  if (s.forms.includes('arr')) out.push(`${c(s.F.arr)} guarda referencias a objetos de clases distintas (${c(`${B} *${s.F.arr}[]`)} en C++, ${c(`${B}[]`)} en Java), en el orden ${s.arrNames!.map(c).join(', ')}.`);
  return out.join(' ');
}

// ── ab-trace ───────────────────────────────────────────────────────────────────────────────────────

function traceScene(r: Rng, d: number): AScene {
  if (d === 0) return ascene(r, r.pick([FIGURA, DESCUENTO, EMPLEADO]), { nk: 2, direct: 0, forms: ['fn'] });
  if (d === 1) return ascene(r, r.pick(FAMS), { nk: 2, direct: r.int(0, 2), forms: r.bool() ? ['fn', 'ref'] : ['ref'] });
  if (d === 2) return ascene(r, r.pick(FAMS), { nk: r.int(2, 3), direct: r.int(0, 1), forms: r.bool() ? ['arr'] : ['fn', 'arr'] });
  const F = r.int(0, 2) ? EMPLEADO : r.pick([FIGURA, DESCUENTO]);
  return ascene(r, F, { nk: 3, direct: r.int(1, 2), forms: F === EMPLEADO ? r.pick([['fn', 'arr'], ['ref', 'arr']] as Form[][]) : ['ref', 'arr'] });
}

function traps(s: AScene, out: string): { expected: string; message: string }[] {
  const B = s.F.base, xs: { prog: Program; opts?: RunOptions; message: string }[] = [];
  if (s.arrNames) {
    const inOrder = s.main.map(x => (x.k === 'rarr' ? { ...x, to: s.objs.map(o => o.n) } : x));
    xs.push({ prog: s.prog({ main: inOrder }), message: `Esa sería la salida si ${c(s.F.arr)} tuviera los objetos en el orden en que se crearon; los tiene en el orden ${s.arrNames.map(c).join(', ')}.` });
  }
  if (s.forms.includes('ref')) {
    const i = s.main.findIndex(x => x.k === 'oset' && !x.decl);
    const first = s.main.find(x => x.k === 'oset' && x.decl) as Extract<Stmt, { k: 'oset' }>;
    const stay = s.main.map((x, j) => (j === i ? { ...x, to: first.to } as Stmt : x));
    xs.push({ prog: s.prog({ main: stay }), message: `Esa sería la salida si ${c('p')} se siguiera refiriendo al primer objeto. Después de ${c('p = …')} se refiere al otro, y se usa la versión de su clase.` });
  }
  if (s.F === EMPLEADO) xs.push({ prog: s.prog({ noReset: true }), message: `Esa sería la salida si ${c('cobra()')} no pusiera las horas en 0: regresa el pago y deja las horas en 0.` });
  if (s.forms.includes('fn') && s.F === EMPLEADO) xs.push({ prog: s.prog(), opts: { copyStructs: true }, message: `Esa sería la salida si ${c(s.F.fname)} recibiera una copia. Recibe una referencia a ${c(B)}: lo que hace (trabajar, cobrar) le pasa al objeto.` });
  return xs.flatMap(t => { const e = outOf(t.prog, t.opts ?? {}); return e === null || e === out ? [] : [{ expected: e, message: t.message }]; });
}

function traceEx(r: Rng, d: number, base: Base): Exercise | null {
  const s = traceScene(r, d);
  const p = s.prog();
  const out = outOf(p);
  if (out === null || out.split('\n').length > 14) return null;
  const ex = outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: p,
    hints: [`${c(s.F.base)} no tiene ${s.F.iface ? 'implementación de sus métodos' : `implementación de ${c('pago()')}`}: cada llamada usa la de la clase del objeto al que se refiere la variable.`, 'Fíjate a qué objeto se refiere cada variable, parámetro o elemento en cada llamada.'],
    steps: res => [
      { text: sceneText(s) },
      { text: [ABS(s.F), formsText(s)].join(' ') },
      callsStep('Llamadas a los constructores, las funciones y los métodos, con lo que regresa cada una (dentro de un método, Clase::metodo dice de qué clase es la versión que se usa):', res.calls.slice(0, 40) as CallRow[]),
    ],
    traps: traps(s, out),
  });
  dropC(ex.code!, NO_C_AB);
  ex.steps = [...ex.steps.filter(x => !x.exec), ...execStep(ex.code!)];
  return ex;
}

export const abTrace: Generator = {
  id: 'ab-trace',
  topic: 'abstract',
  title: 'Rastreo con interfaces',
  description: 'Salida de programas con una interfaz (Figura, Descuento) o una clase abstracta (Empleado) y las clases que la implementan: una función que recibe la interfaz (básico), además una variable de la interfaz que cambia de objeto (normal), un arreglo de la interfaz recorrido con un ciclo (intermedio) y la clase abstracta cuyo método normal llama al abstracto, con tres objetos (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = traceEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = traceEx(r, 0, base); if (ex) return ex; }
  },
};

// ── ab-can ─────────────────────────────────────────────────────────────────────────────────────────

type Status = 'ok' | 'drop' | 'rename';

function canEx(r: Rng, d: number, base: Base): Exercise | null {
  const F = r.pick(FAMS);
  const nk = d === 0 ? 2 : 3;
  const kids = r.shuffle(F.kids).slice(0, nk);
  const pool: Status[] = d === 0 ? ['drop'] : d === 1 ? ['drop', 'rename'] : ['drop', 'rename', 'ok'];
  const st: Status[] = kids.map((_, i) => (i === 0 ? 'ok' : i === 1 ? r.pick(pool.filter(x => x !== 'ok')) : r.pick(pool)));
  const order = r.shuffle(kids.map((_, i) => i));
  const vars: Record<string, KVar> = {};
  const ms: Record<string, string> = {};
  kids.forEach((K, i) => { if (st[i] !== 'ok') { const m = r.pick(F.abs).name; ms[K.st] = m; vars[K.st] = st[i] === 'drop' ? { drop: m } : { rename: m }; } });
  // Desde el nivel intermedio, una nieta completa una de las hijas a las que les falta un método.
  const half = d >= 2 ? kids.find((_K, i) => st[i] === 'drop' && (d === 3 || r.bool())) : undefined;
  // (con la nieta, los atributos de las hijas son protegidos: los usa; en todas, porque en Python dos hijas pueden tener
  // un atributo con el mismo nombre y se escribe igual en todo el programa)
  if (half) for (const K of kids) vars[K.st] = { ...vars[K.st], prot: true };
  const defs: StructDef[] = [baseDef(F), ...order.map(i => kidDef(F, kids[i], vars[kids[i].st])), ...(half ? [grandDef(F, half, ms[half.st])] : [])];
  const M = new Map(defs.map(x => [x.name, x]));
  const names = defs.map(x => x.name);
  const conc = names.filter(n => !isAbstract(n, M));
  // main: un objeto de cada clase concreta, que se pasa a la función.
  const main: Stmt[] = [];
  conc.forEach((n, i) => {
    const K = kids.find(x => x.st === n) ?? half!;
    main.push({ k: 'onew', st: n, name: 'abcd'[i], args: K.args(r).map(k) } as Stmt);
  });
  conc.forEach((_n, i) => main.push({ k: 'exec', f: F.fname, args: [sref(obj('abcd'[i])), ...F.fcall(r)] } as Stmt));
  const p: Program = { structs: defs, funcs: [funcOf(F)], main };
  if (outOf(p) === null) return null;
  // Opciones: la correcta, todas menos la base (la base es la única abstracta), con la base, y otra cercana.
  const label = (xs: string[]) => xs.map(c).join(', ');
  const cands = new Map<string, string[]>([[conc.join(), conc]]);
  const add = (xs: string[]) => { const ys = names.filter(n => xs.includes(n)); if (ys.length) cands.set(ys.join(), ys); };
  add(names.slice(1));
  add([F.base, ...conc]);
  for (let t = 0; t < 40 && cands.size < 6; t++) { const x = r.pick(names.slice(1)); add(conc.includes(x) ? conc.filter(y => y !== x) : [...conc, x]); }
  for (let t = 0; t < 80 && cands.size < 4; t++) add(names.filter(() => r.bool()));
  if (cands.size < 4) return null;
  const rest = r.shuffle([...cands.values()].slice(1)).slice(0, 3);
  const seqs = r.shuffle([conc, ...rest]);
  const options: ChoiceOption[] = seqs.map((xs, i) => ({ id: 'abcd'[i], label: label(xs) }));
  const correct = options[seqs.indexOf(conc)].id;
  const code = dropC(listingOf(p), NO_C_AB);
  const why = (n: string): string => {
    const d0 = M.get(n)!;
    if (d0.iface) return `es una interfaz`;
    if (n === F.base) return `es abstracta: ${c('pago()')} no tiene cuerpo`;
    const miss = missingAbs(n, M);
    if (!miss.length) return d0.base === F.base ? `implementa ${F.abs.map(a => c(a.name)).join(' y ')}` : `hereda de ${c(d0.base!)} y le agrega ${c(ms[d0.base!])}, que le faltaba`;
    const v0 = vars[n];
    if (v0?.rename) return `escribe ${c(kids.find(K => K.st === n)!.rename[v0.rename])} en lugar de ${c(v0.rename)}: es otro método, y ${c(v0.rename)} le falta`;
    return `no implementa ${miss.map(c).join(' ni ')}`;
  };
  const absKid = names.find(n => n !== F.base && !conc.includes(n))!;
  const table: TableSpec = { head: ['Clase', '¿Por qué?', '¿Objetos?'], rows: names.map(n => [c(n), why(n), conc.includes(n) ? 'Sí' : 'No']) };
  const steps: Step[] = [
    { text: [F.idea, ABS(F)].join(' ') },
    { text: `Una clase hija sigue siendo abstracta mientras le falte implementar un método abstracto (de su base o de más arriba); en Java tiene que declararse ${c('abstract class')}. En C++ el compilador rechaza ${c(`${absKid} x(…);`)} porque ${c(absKid)} es abstracta; en Python, crear el objeto da ${c('TypeError')}. Un método con otro nombre no implementa nada: es un método nuevo.${half ? ` Una clase que hereda de una abstracta y define lo que le falta ya es concreta: ${c(half.grand)} completa a ${c(half.st)}.` : ''}`, table },
    ...execStep(code),
  ];
  return {
    ...base,
    prompt: '¿De cuáles de estas clases se pueden crear objetos?',
    given: [`Las clases del programa: ${label(names)}. El ${c('main')} crea un objeto de cada clase de la que se puede.`],
    code,
    answer: { kind: 'choice', options, correct },
    answerTex: `\\text{${conc.join(', ')}}`,
    hints: [`De ${ifs(F) === 'una interfaz' ? 'una interfaz' : 'una clase abstracta'} no se crean objetos. ¿Qué métodos abstractos tiene ${c(F.base)}?`, 'Para cada clase hija, revisa que defina cada uno de esos métodos con el mismo nombre.'],
    steps,
  };
}

export const abCan: Generator = {
  id: 'ab-can',
  topic: 'abstract',
  title: '¿De qué clases hay objetos?',
  description: 'Elegir de cuáles clases de un programa se pueden crear objetos: no de la interfaz ni de la clase abstracta, ni de una hija a la que le falta un método abstracto (básico) o que lo escribe con otro nombre (normal); sí de la nieta que implementa lo que le faltaba (intermedio y difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = canEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = canEx(r, 0, base); if (ex) return ex; }
  },
};

// ── ab-errors ──────────────────────────────────────────────────────────────────────────────────────

type Kind = 'ok' | 'newBase' | 'drop' | 'rename';
const KIND_LABEL = (F: Fam): Record<Kind, string> => ({
  ok: 'No tiene errores: imprime lo esperado',
  newBase: `Crea un objeto de ${c(F.base)}, que es ${ifs(F)}: no compila`,
  drop: 'Una clase hija no implementa un método abstracto: sigue siendo abstracta y no se pueden crear objetos de ella',
  rename: 'Una clase hija escribe con otro nombre un método abstracto: no lo implementa, y no se pueden crear objetos de ella',
});

function errorKind(r: Rng): Kind { return r.int(0, 5) === 0 ? 'ok' : r.pick(['newBase', 'drop', 'rename'] as Kind[]); }

function errorsEx(r: Rng, d: number, base: Base, kind: Kind): Exercise | null {
  const F = r.pick(FAMS);
  const s = d === 0 ? ascene(r, F, { nk: 2, direct: 0, forms: ['fn'] }) : d === 1 ? ascene(r, F, { nk: 2, direct: 0, forms: ['ref'] }) : ascene(r, F, { nk: r.int(2, 3), direct: 0, forms: r.bool() ? ['arr'] : ['fn', 'arr'] });
  const good = s.prog();
  const gout = outOf(good);
  if (gout === null || gout.split('\n').length > 12) return null;
  const x = r.pick(s.objs), m = r.pick(F.abs).name;
  let bad: Program;
  if (kind === 'ok') bad = good;
  else if (kind === 'newBase') {
    // El objeto x se crea de la base (sin argumentos si es una interfaz).
    const args = F.iface ? [] : F.fields.map(() => k(r.int(0, 5)));
    bad = s.prog({ main: s.main.map(st => (st.k === 'onew' && st.name === x.n ? { ...st, st: F.base, args } as Stmt : st)) });
  } else bad = s.prog({ k: { [x.K.st]: kind === 'drop' ? { drop: m } : { rename: m } } });
  try { run(bad); if (kind !== 'ok') return null; } catch (e) { if (kind === 'ok' || !(e instanceof ObjError && e.kind === 'abstract')) return null; }
  const L = KIND_LABEL(F);
  const others = r.shuffle((Object.keys(L) as Kind[]).filter(y => y !== kind)).slice(0, 3);
  const all = r.shuffle([kind, ...others]);
  const options: ChoiceOption[] = all.map((y, i) => ({ id: 'abcd'[i], label: L[y] }));
  const code = dropC(listingOf(bad), NO_C_AB);
  const B = F.base, K = x.K;
  const explain: Record<Kind, string> = {
    ok: `El programa está bien. ${F.idea} ${IMPL(F)}`,
    newBase: `${c(x.n)} se crea como ${c(B)}, que es ${ifs(F)}: ${F.iface ? 'no tiene implementación de sus métodos' : `${c('pago()')} no tiene cuerpo`}, así que no se pueden crear objetos de ${c(B)}. No compila en C++ («cannot declare variable to be of abstract type») ni en Java («is abstract; cannot be instantiated»); en Python da ${c('TypeError')} al crearlo${F.iface ? `; en Rust ${c(B)} es un trait, no un tipo con constructor` : ''}. Va un objeto de una clase que ${F.iface ? 'implementa' : 'hereda de'} ${c(B)}: ${c(K.st)}. Lo que sí se puede declarar es una variable, un parámetro o un arreglo de tipo ${c(B)}.`,
    drop: `${c(K.st)} no define ${c(m)}, que es abstracto en ${c(B)}: entonces ${c(K.st)} también es abstracta y no se pueden crear objetos de ella. En C++ no compila ${c(`${K.st} ${x.n}(…);`)} («the following virtual functions are pure within»); en Java la clase tendría que declararse ${c('abstract')}, y aun así no se podría usar ${c(`new ${K.st}(…)`)}; en Python, crear el objeto da ${c('TypeError')}; en Rust, ${c(`impl ${B} for ${K.st}`)} sin ${c(m)} no compila (E0046). Hay que agregar ${c(m)} a ${c(K.st)}.`,
    rename: `${c(K.st)} define ${c(K.rename[m])}, no ${c(m)}: es un método nuevo, y ${c(m)} sigue sin implementar. ${c(K.st)} queda abstracta: no se pueden crear objetos de ella (en C++ y Java no compila, en Python da ${c('TypeError')}). Con ${c('override')} en C++ (o ${c('@Override')} en Java) el compilador habría dicho que ${c(K.rename[m])} no redefine nada.`,
  };
  const steps: Step[] = [{ text: explain[kind] }];
  if (kind === 'ok') steps.push(...execStep(code));
  else steps.push({ text: 'El programa corregido, que imprime lo esperado:', code: dropC(listingOf(good), NO_C_AB) }, callsStep('Llamadas del programa corregido, con lo que regresa cada una:', run(good).calls.slice(0, 40) as CallRow[]));
  return {
    ...base,
    prompt: '¿Qué error tiene el programa?',
    given: ['El programa debería imprimir estos renglones:', ...gout.split('\n').map(c)],
    code,
    answer: { kind: 'choice', options, correct: options[all.indexOf(kind)].id },
    answerTex: `\\text{${L[kind].replace(/:.*$/, '').replace(/`/g, '')}}`,
    hints: [`¿De qué clase es cada objeto que se crea? De ${ifs(F)} no se crean objetos.`, `Revisa que cada clase hija defina ${F.abs.map(a => c(a.name)).join(' y ')} con ese nombre exacto.`],
    steps,
  };
}

export const abErrors: Generator = {
  id: 'ab-errors',
  topic: 'abstract',
  title: 'Errores con clases abstractas',
  description: 'Identificar el error de un programa con una interfaz o una clase abstracta que debería imprimir algo: crea un objeto de la interfaz o de la clase abstracta, una clase hija no implementa un método abstracto, o lo escribe con otro nombre (y sigue siendo abstracta); o ver que no tiene. Con una función que recibe la interfaz (básico), una variable de la interfaz (normal) y un arreglo (intermedio y difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d), kind = errorKind(r);
    for (;;) { const ex = errorsEx(r, d, base, kind); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1), kind = errorKind(r);
    for (;;) { const ex = errorsEx(r, 0, base, kind); if (ex) return ex; }
  },
};

export const abstractGenerators: readonly Generator[] = [abTrace, abCan, abErrors];
// (exportado para pruebas)
export const _test = { FAMS, baseDef, kidDef, grandDef };
