// Rust como quinto lenguaje de los listados (0.30.0). El mismo árbol de sintaxis se escribe en Rust cuando
// significa lo mismo y compila: la división entera y el residuo truncan hacia cero como en C, así que la
// salida es la misma; lo que Rust no tiene (x++ dentro de una expresión, do-while con continue, switch con
// caídas entre casos) o no permite (dos nombres para la misma variable usados a la vez, que el verificador
// de préstamos rechaza) lanza NoRust con el motivo, y el listado queda sin versión en Rust.
//
// Equivalencias: int, double y char son i32, f64 y char, y las conversiones se escriben con `as` (Rust no
// convierte solo); un índice se convierte a usize; un arreglo se pasa como &[i32] (o &mut [i32] si la
// función lo modifica); un int por referencia es &mut i32 (se usa *x y se llama con &mut a); una estructura
// es un struct con #[derive(Clone, Copy)] (una asignación la copia, como en C) y sus métodos van en un impl.
import { markFirst, mk, mkc } from './marks';
import { decStr, declTypes, funcTypes, typeOf, type AsgOp, type BinOp, type Expr, type Func, type ORef, type Param, type ParamTy, type Program, type Stmt, type StructDef, type Ty } from './lang';

/** El programa no tiene una versión en Rust con el mismo significado; `message` dice por qué. */
export class NoRust extends Error {}
const no = (why: string): never => { throw new NoRust(why); };

// Precedencia en Rust: || < && < comparaciones (no se encadenan) < + - < * / % < as < unarios.
const PR: Record<BinOp, number> = { '||': 3, '&&': 4, '<': 9, '<=': 9, '>': 9, '>=': 9, '==': 9, '!=': 9, '+': 11, '-': 11, '*': 12, '/': 12, '%': 12 };
const INV: Partial<Record<BinOp, BinOp>> = { '<': '>=', '<=': '>', '>': '<=', '>=': '<', '==': '!=', '!=': '==' };
const RT: Record<Ty, string> = { int: 'i32', double: 'f64', char: 'char' };

let ENV = new Map<string, Ty>();
let STRUCTS = new Map<string, StructDef>();
let FUNCS = new Map<string, Func>();
/** Parámetros de la función actual (para saber si un nombre ya es una referencia). */
let PARAMS = new Map<string, Param>();
/** Apuntadores declarados: a una variable (`*p`) o a un arreglo (`p[i]`). */
let PTRS = new Map<string, 'scalar' | 'array'>();
/** Parámetros que la función modifica (arreglos, matrices, estructuras): se pasan con &mut. */
let MUTP = new Map<string, boolean[]>();
/** Métodos que modifican el objeto (&mut self). */
let MUTSELF = new Map<string, boolean>();

const tyOf = (e: Expr) => typeOf(e, ENV);
/** ¿Apunta `name` a un arreglo? (un apuntador a un arreglo o un parámetro arreglo: *(a + i) es a[i]) */
const isArrPtr = (name: string) => PTRS.get(name) === 'array' || PARAMS.get(name)?.t === 'int[]';
const isCmp = (e: Expr) => e.k === 'bin' && PR[e.op] === 9;

function prec(e: Expr): number {
  if (e.k === 'bin') return PR[e.op];
  if (e.k === 'cast') return 13;
  if (e.k === 'neg' || e.k === 'not' || e.k === 'rvar' || (e.k === 'deref' && !e.i && !isArrPtr(e.name)) || (e.k === 'lit' && e.v.sign() < 0)) return 14;
  if (e.k === 'len' || e.k === 'alen' || e.k === 'chr') return 13; // terminan en «as i32» o «as char»
  return 16;
}
/** El operando `e` de un operador de precedencia `p`, con paréntesis si hace falta. */
function wrap(s: string, e: Expr, p: number, right: boolean): string {
  const q = prec(e);
  // Una comparación dentro de otra, o una conversión (as) junto a < o >, siempre lleva paréntesis.
  if (p === 9 && (isCmp(e) || q === 13)) return `(${s})`;
  if (right && p >= 11 && s.startsWith('-')) return `(${s})`;
  return q < p || (right && q === p && e.k === 'bin') ? `(${s})` : s;
}
const charLit = (code: bigint) => { const ch = String.fromCharCode(Number(code)); return ch === "'" ? `'\\''` : ch === '\\' ? `'\\\\'` : `'${ch}'`; };

/** Contadores de for que solo se usan como índices: Rust los deduce como usize y no hace falta convertirlos. */
let USIZE = new Set<string>();
/** Índice de un arreglo: los literales y los contadores usize tal cual; lo demás, convertido a usize. */
function ix(e: Expr): string {
  if (e.k === 'lit' && e.t === 'int' && e.v.sign() >= 0) return `${e.v.n}`;
  if (e.k === 'var' && USIZE.has(e.name)) return e.name;
  const s = rs(e);
  return `${prec(e) < 13 || prec(e) === 13 ? `(${s})` : s} as usize`;
}
/** El valor de `e` como número del tipo `t` (i32 o f64): convierte los char y los enteros. */
function asNum(e: Expr, t: 'int' | 'double', p: number, right: boolean): string {
  const et = tyOf(e);
  if (t === 'double' && et !== 'double') {
    if (e.k === 'lit' && e.t === 'int') return decStr(e.v);
    const inner = et === 'char' ? `${rs(e)} as i32` : wrap(rs(e), e, 13, false);
    return wrap(`${inner} as f64`, { k: 'cast', t: 'double', a: e }, p, right);
  }
  if (et === 'char') return wrap(e.k === 'chr' ? `${e.name}.as_bytes()[${ix(e.i)}] as i32` : `${rs(e)} as i32`, { k: 'cast', t: 'int', a: e }, p, right);
  return wrap(rs(e), e, p, right);
}

function oref(o: ORef): string {
  if (o.via === 'self') return 'self';
  return o.i ? `${o.obj}[${ix(o.i)}]` : o.obj;
}
const fieldOf = (o: ORef, f: string) => `${oref(o)}.${f}`;
/** Una estructura como valor (se copia): p, g[i], *r o *self. */
const sValue = (o: ORef) => (o.via === 'self' ? '*self' : o.via === 'ptr' ? `*${o.obj}` : oref(o));
/** Una estructura por referencia mutable: &mut p, &mut g[i]; un apuntador o self ya lo son. */
const sRef = (o: ORef, mut: boolean) => (o.via === 'self' ? 'self' : o.via === 'ptr' ? o.obj : `&${mut ? 'mut ' : ''}${oref(o)}`);
const structOf = (st: string) => STRUCTS.get(st) ?? no(`estructura sin definir: ${st}`);

/** Argumento `a` para el parámetro `p` de una función o un método. */
function arg(a: Expr, p: Param | undefined, mut: boolean): string {
  if (!p) return rs(a);
  if (p.t === 'int[]' || p.t === 'int[][]' || p.t === 'S[]') {
    if (a.k !== 'var') return no('pasa a una función algo que no es un arreglo con nombre');
    return PARAMS.has(a.name) || PTRS.has(a.name) ? a.name : `&${mut ? 'mut ' : ''}${a.name}`;
  }
  if (p.t === 'string') return a.k === 'var' ? a.name : rs(a);
  if (p.t === 'int&') {
    if (a.k !== 'rarg') return rs(a);
    return PARAMS.get(a.name)?.t === 'int&' ? a.name : `&mut ${a.name}`;
  }
  if (p.t === 'S') return a.k === 'sval' ? sValue(a.o) : rs(a);
  if (p.t === 'S&') return a.k === 'sref' ? sRef(a.o, mut) : rs(a);
  if (p.t === 'double' || p.t === 'int') return asNum(a, p.t, 0, false);
  return rs(a);
}
function callArgs(f: Func | undefined, args: Expr[], self?: string): string {
  if (!f) return args.map(rs).join(', ');
  const mp = MUTP.get(self ? `${self}.${f.name}` : f.name) ?? [];
  // Un mismo arreglo o variable no puede pasarse dos veces si una de ellas es &mut.
  const names = args.map(a => (a.k === 'var' || a.k === 'rarg' ? a.name : a.k === 'sref' && !a.o.via ? a.o.obj : null));
  names.forEach((n, i) => {
    if (n && (mp[i] || f.params[i]?.t === 'int&') && names.some((m, j) => j !== i && m === n)) no(`pasa ${n} dos veces a ${f.name}, una de ellas para modificarlo, y Rust no permite dos referencias a la vez si una modifica`);
    if (n && (mp[i] || f.params[i]?.t === 'int&') && args.some((x, j) => j !== i && mentions(x, n))) no(`pasa ${n} para modificarlo y a la vez lo usa en otro argumento, y Rust no lo permite`);
  });
  return args.map((a, i) => arg(a, f.params[i], !!mp[i] || f.params[i]?.t === 'int&')).join(', ');
}
const methodOf = (st: string | undefined, m: string) => (st ? STRUCTS.get(st)?.methods?.find(x => x.name === m) : undefined) ?? [...STRUCTS.values()].flatMap(d => d.methods ?? []).find(x => x.name === m);
const stOfMethod = (m: string) => [...STRUCTS.values()].find(d => d.methods?.some(x => x.name === m))?.name;

/** Expresión en Rust. */
export function rs(e: Expr): string {
  switch (e.k) {
    case 'lit': return e.t === 'double' ? decStr(e.v) : e.t === 'char' ? charLit(e.v.n) : `${e.v.n}`;
    case 'var': return e.name;
    case 'neg': return `-${tyOf(e.a) === 'char' ? `(${rs(e.a)} as i32)` : wrap(rs(e.a), e.a, 14, true)}`;
    case 'not': {
      if (e.a.k === 'bin' && INV[e.a.op]) return rs({ ...e.a, op: INV[e.a.op]! });
      return `!${wrap(rs(e.a), e.a, 14, true)}`;
    }
    case 'cast': {
      const from = tyOf(e.a);
      const a = wrap(rs(e.a), e.a, 13, false);
      if (e.t === 'int') return from === 'int' ? rs(e.a) : `${a} as i32`;
      if (e.t === 'char') return from === 'char' ? rs(e.a) : `${a} as u8 as char`;
      return from === 'double' ? rs(e.a) : from === 'char' ? `${a} as i32 as f64` : `${a} as f64`;
    }
    case 'inc': return no('usa ++ o -- dentro de una expresión, y en Rust no existen');
    case 'call': { const f = FUNCS.get(e.f); return `${e.f}(${callArgs(f, e.args)})`; }
    case 'idx': return `${e.name}[${ix(e.i)}]`;
    case 'idx2': return `${e.name}[${ix(e.i)}][${ix(e.j)}]`;
    case 'bvar': return e.name;
    case 'deref': return isArrPtr(e.name) ? `${e.name}[${e.i ? ix(e.i) : '0'}]` : e.i ? no('suma un número a un apuntador') : `*${e.name}`;
    case 'rvar': return `*${e.name}`;
    case 'rarg': return `&mut ${e.name}`;
    case 'peq': return no('compara apuntadores (en Rust, dos referencias a la misma variable no pueden existir si una modifica)');
    case 'chr': return `${e.name}.as_bytes()[${ix(e.i)}] as char`;
    case 'len': case 'alen': return `${e.name}.len() as i32`;
    case 'fld': return fieldOf(e.o, e.f);
    case 'sval': return sValue(e.o);
    case 'sref': return sRef(e.o, true);
    case 'mcall': {

      const m = methodOf(undefined, e.m);
      const owner = stOfMethod(e.m);
      const key = `${owner}.${e.m}`, recv = e.o.via === 'self' ? null : e.o.obj;
      const mp = MUTP.get(key) ?? [];
      e.args.forEach((a, i) => {
        const byRef = a.k === 'sref' || a.k === 'rarg' || (a.k === 'var' && m?.params[i]?.t.endsWith(']'));
        const self = a.k === 'sref' && a.o.via === 'self' && e.o.via === 'self';
        if ((self || (recv && byRef && mentions(a, recv))) && (MUTSELF.get(key) || mp[i])) no(`llama a ${e.m} sobre ${recv ?? 'el objeto'} y le pasa ${recv ?? 'el objeto'} (o uno de sus elementos) para modificarlo, y Rust no permite dos referencias a la vez si una modifica`);
      });
      return `${oref(e.o)}.${e.m}(${callArgs(m, e.args, owner)})`;
    }
    case 'bin': {
      const p = PR[e.op];
      if (p === 9) {
        const ta = tyOf(e.a), tb = tyOf(e.b);
        if (ta === 'char' && tb === 'char') return `${wrap(rs(e.a), e.a, p, false)} ${e.op} ${wrap(rs(e.b), e.b, p, true)}`;
        const t = ta === 'double' || tb === 'double' ? 'double' : 'int';
        return `${asNum(e.a, t, p, false)} ${e.op} ${asNum(e.b, t, p, true)}`;
      }
      if (p <= 4) return `${wrap(rs(e.a), e.a, p, false)} ${e.op} ${wrap(rs(e.b), e.b, p, true)}`;
      const t = tyOf(e.a) === 'double' || tyOf(e.b) === 'double' ? 'double' : 'int';
      return `${asNum(e.a, t, p, false)} ${e.op} ${asNum(e.b, t, p, true)}`;
    }
  }
}

/** Valor que se guarda en un lugar de tipo t (convierte a f64 o desde char). */
function conv(t: Ty | undefined, e: Expr): string {
  const et = tyOf(e);
  if (t === 'double' && et !== 'double') return asNum(e, 'double', 0, false);
  if (t === 'int' && et === 'char') return `${rs(e)} as i32`;
  if (t === 'char' && et !== 'char') return `${wrap(rs(e), e, 13, false)} as u8 as char`;
  return rs(e);
}
function assign(target: string, t: Ty | undefined, op: AsgOp, e: Expr): string {
  if (op === '=') return `${target} = ${conv(t, e)};`;
  const bop = op[0] as BinOp;
  if (t === 'char') return `${target} = (${target} as i32 ${bop} ${asNum(e, 'int', PR[bop], true)}) as u8 as char;`;
  return `${target} ${op} ${asNum(e, t === 'double' ? 'double' : 'int', 0, true)};`;
}
const stepText = (target: string, t: Ty | undefined, op: '++' | '--') =>
  t === 'char' ? `${target} = (${target} as u8 ${op[0]} 1) as char;` : `${target} ${op[0]}= 1;`;

const rsStr = (s: string) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/[{}]/g, m => m + m);

function printRs(s: Extract<Stmt, { k: 'print' }>): string {
  const parts = s.parts.filter(p => p !== '');
  const mac = s.nl ? 'println!' : 'print!';
  if (!parts.length) return s.nl ? 'println!();' : '';
  const fmt = parts.map(p => (typeof p === 'string' ? rsStr(p) : '{}')).join('');
  const args = parts.filter((p): p is Expr => typeof p !== 'string').map(rs);
  return `${mac}("${fmt}"${args.map(a => `, ${a}`).join('')});`;
}

// ── Análisis: qué se modifica (para mut y &mut) ──
type Obj = Record<string, unknown>;
const walk = (x: unknown, f: (o: Obj) => void): void => {
  if (!x || typeof x !== 'object') return;
  if (Array.isArray(x)) { x.forEach(y => walk(y, f)); return; }
  f(x as Obj);
  Object.values(x as Obj).forEach(y => walk(y, f));
};
/** ¿Menciona la expresión o instrucción el nombre `n` (como variable, arreglo, objeto o apuntador)? */
function mentions(x: unknown, n: string): boolean {
  let hit = false;
  walk(x, o => {
    if ((typeof o.k === 'string' && (o.name === n || o.to === n || o.a === n || o.b === n)) || (o.obj === n && o.via !== 'self')) hit = true;
  });
  return hit;
}
/** Nombres modificados en un cuerpo, y el uso de &mut de cada uno. */
function written(body: unknown, fnName?: string): Set<string> {
  const w = new Set<string>();
  walk(body, o => {
    switch (o.k) {
      case 'set': case 'step': case 'aset': case 'astep': case 'mset': case 'mstep': case 'bset': w.add(o.name as string); break;
      case 'sswap': w.add(o.name as string); break;
      case 'inc': w.add(o.name as string); break;
      case 'fset': case 'fstep': { const r = o.o as ORef; w.add(r.via === 'self' ? '#self' : r.obj); break; }
      case 'scopy': { const r = o.to as ORef; if (!o.decl) w.add(r.via === 'self' ? '#self' : r.obj); break; }
      case 'mexec': case 'mcall': { const r = o.o as ORef; if (MUTSELF.get(`${stOfMethod(o.m as string)}.${o.m}`)) w.add(r.via === 'self' ? '#self' : r.obj); break; }
      case 'call': case 'exec': {
        const f = FUNCS.get(o.f as string);
        const mp = MUTP.get(o.f as string) ?? [];
        (o.args as Expr[]).forEach((a, i) => {
          const pt = f?.params[i]?.t;
          if (a.k === 'rarg') w.add(a.name);
          else if (mp[i] && a.k === 'var') w.add(a.name);
          else if (mp[i] && a.k === 'sref') w.add(a.o.via === 'self' ? '#self' : a.o.obj);
          void pt;
        });
        break;
      }
      case 'dset': w.add(`*${o.name as string}`); break;
      case 'rset': case 'rstep': break;
    }
  });
  // Métodos llamados con argumentos por referencia.
  walk(body, o => {
    if (o.k !== 'mexec' && o.k !== 'mcall') return;
    const owner = stOfMethod(o.m as string);
    const mp = MUTP.get(`${owner}.${o.m}`) ?? [];
    (o.args as Expr[]).forEach((a, i) => { if (mp[i] && a.k === 'var') w.add(a.name); if (mp[i] && a.k === 'sref') w.add(a.o.via === 'self' ? '#self' : a.o.obj); if (a.k === 'rarg') w.add(a.name); });
  });
  void fnName;
  return w;
}
/** Lo modificado en un cuerpo, contando lo que se modifica a través de un apuntador o un alias (y `*p`: p se usa para modificar). */
function mutSet(body: unknown): Set<string> {
  const w = written(body);
  // Leer: la primera asignación de una variable declarada sin valor no necesita mut; sí, si se lee otra vez
  // (dos Leer, o un Leer dentro de un ciclo) o si además se asigna.
  const reads = new Map<string, number>();
  walk(body, o => { if (o.k === 'read') reads.set(o.name as string, (reads.get(o.name as string) ?? 0) + 1); });
  walk(body, o => { if (o.k === 'while' || o.k === 'do' || o.k === 'for') walk(o.body, q => { if (q.k === 'read') reads.set(q.name as string, 2); }); });
  for (const [n, c] of reads) if (c > 1) w.add(n);
  const links: [string, string][] = [];
  walk(body, o => {
    if (o.k === 'ptr') links.push([o.name as string, o.to as string]);
    if (o.k === 'salias') { const t = o.to as ORef; links.push([o.name as string, t.via === 'self' ? '#self' : t.obj]); }
  });
  for (let changed = true; changed;) {
    changed = false;
    for (const [n, t] of links) {
      if ((w.has(n) || w.has(`*${n}`)) && !(w.has(t) && w.has(`*${t}`) && w.has(`*${n}`))) {
        const before = w.size;
        w.add(t); w.add(`*${t}`); w.add(`*${n}`);
        if (w.size !== before) changed = true;
      }
    }
  }
  return w;
}
/** Qué parámetros modifica cada función y qué métodos modifican el objeto (punto fijo). */
function analyze(p: Program): void {
  MUTP = new Map(); MUTSELF = new Map();
  const all: { key: string; f: Func; method: boolean }[] = [
    ...p.funcs.map(f => ({ key: f.name, f, method: false })),
    ...(p.structs ?? []).flatMap(d => (d.methods ?? []).map(f => ({ key: `${d.name}.${f.name}`, f, method: true }))),
  ];
  for (let round = 0; round < 10; round++) {
    let changed = false;
    for (const { key, f, method } of all) {
      const w = mutSet(f.body);
      const mp = f.params.map(x => w.has(x.name) || w.has(`*${x.name}`));
      const old = MUTP.get(key);
      if (!old || old.some((b, i) => b !== mp[i])) { MUTP.set(key, mp); changed = true; }
      if (method) { const ms = w.has('#self'); if (MUTSELF.get(key) !== ms) { MUTSELF.set(key, ms); changed = true; } }
    }
    if (!changed) break;
  }
}

/** Comprueba que un préstamo (apuntador o alias) no se use a la vez que la variable a la que apunta. */
function checkBorrows(body: Stmt[]): void {
  body.forEach((s, k) => {
    let name: string | null = null, target: string | null = null;
    if (s.k === 'ptr') {
      if (!s.decl) no('cambia a dónde apunta un apuntador, y en Rust una referencia no se reasigna a otra variable así');
      name = s.name; target = s.to;
    }
    if (s.k === 'salias') { name = s.name; target = s.to.via === 'self' ? null : s.to.obj; }
    if (name && target) {
      const rest = body.slice(k + 1);
      let last = -1;
      rest.forEach((r, j) => { if (mentions(r, name!)) last = j; });
      const mut = written(rest).has(`*${name}`) || written(rest).has(name);
      for (let j = 0; j <= last; j++) {
        const r = rest[j];
        const w = written(r);
        if (mentions(r, target) && (mut || w.has(target))) no(`usa ${target} mientras ${name} (otro nombre para ${target}) sigue en uso, y el verificador de préstamos de Rust no lo permite`);
      }
      if (PTRS.has(target) || PARAMS.get(target)?.t === 'int&') { if (mut) no('crea una referencia a otra referencia que modifica'); }
    }
    for (const b of nested(s)) checkBorrows(b);
  });
}
const nested = (s: Stmt): Stmt[][] =>
  s.k === 'if' ? [s.then, s.els ?? []] : s.k === 'while' || s.k === 'do' || s.k === 'for' ? [s.body] : s.k === 'switch' ? s.cases.map(c => c.body) : [];

/** Variables que necesitan mut (se modifican, o se prestan con &mut). */
let MUTV = new Set<string>();

// ── Instrucciones ──
const I = '    ';
interface Loop { before: string[]; doWhile: boolean }
const ends = (body: Stmt[]) => { const l = body[body.length - 1]; return !!l && (l.k === 'break' || l.k === 'continue' || l.k === 'ret'); };
const mutKw = (n: string) => (MUTV.has(n) ? 'mut ' : '');

function assigned(body: Stmt[], out = new Set<string>()): Set<string> {
  for (const n of written(body)) out.add(n);
  walk(body, o => { if (o.k === 'decl') (o.vars as { name: string }[]).forEach(x => out.add(x.name)); });
  return out;
}
function stable(e: Expr, changed: Set<string>): boolean {
  switch (e.k) {
    case 'lit': case 'len': return true;
    case 'var': return !changed.has(e.name);
    case 'neg': return stable(e.a, changed);
    case 'bin': return PR[e.op] >= 11 && stable(e.a, changed) && stable(e.b, changed);
    default: return false;
  }
}
const plus = (e: Expr, k: number): string => (e.k === 'lit' && e.t === 'int' ? `${Number(e.v.n) + k}` : `${wrap(rs(e), e, 11, false)} ${k > 0 ? '+' : '-'} ${Math.abs(k)}`);
const isLitInt = (e: Expr) => e.k === 'lit' && e.t === 'int';

/** for (int i = a; i < b; i += k) como for i in a..b (o .rev(), .step_by(k)), si el cuerpo no cambia i ni el límite. */
function rangeFor(s: Extract<Stmt, { k: 'for' }>): string | null {
  const init = s.init, c = s.c, upd = s.upd;
  if (!init || init.k !== 'decl' || init.vars.length !== 1 || init.t !== 'int' || !init.vars[0].init) return null;
  const i = init.vars[0].name, a = init.vars[0].init;
  if (c.k !== 'bin' || c.a.k !== 'var' || c.a.name !== i || !['<', '<=', '>', '>='].includes(c.op)) return null;
  let k: number;
  if (upd?.k === 'step' && upd.name === i) k = upd.op === '++' ? 1 : -1;
  else if (upd?.k === 'set' && upd.name === i && (upd.op === '+=' || upd.op === '-=') && upd.e.k === 'lit' && upd.e.t === 'int' && upd.e.v.sign() > 0) k = (upd.op === '+=' ? 1 : -1) * Number(upd.e.v.n);
  else return null;
  const up = c.op === '<' || c.op === '<=';
  if (up !== k > 0) return null;
  const changed = assigned(s.body);
  if (changed.has(i) || !stable(c.b, changed) || tyOf(c.b) !== 'int' || tyOf(a) !== 'int') return null;
  const usize = onlyIndex(s.body, i) && [a, c.b].every(x => (x.k === 'lit' && x.v.sign() >= 0) || x.k === 'alen' || x.k === 'len');
  if (usize) USIZE.add(i); else USIZE.delete(i);
  // a..b: los extremos con + y - no necesitan paréntesis; con un contador usize, len() va sin convertir.
  const lo = (x: Expr) => (usize && (x.k === 'alen' || x.k === 'len') ? `${x.name}.len()` : wrap(rs(x), x, 10, false));
  const step = Math.abs(k) === 1 ? '' : `.step_by(${Math.abs(k)})`;
  if (up) {
    const range = `${lo(a)}..${c.op === '<=' ? '=' : ''}${lo(c.b)}`;
    return `for ${i} in ${step ? `(${range})${step}` : range} {`;
  }
  // Hacia abajo: for i in (b..=a).rev() (con > el límite no se incluye: b + 1).
  const bottom = c.op === '>=' ? lo(c.b) : isLitInt(c.b) ? plus(c.b, 1) : `${wrap(rs(c.b), c.b, 11, false)} + 1`;
  return `for ${i} in (${bottom}..=${lo(a)}).rev()${step} {`;
}

/** ¿Se usa `i` en el cuerpo solo como índice completo (a[i], m[i][j], g[i].x)? */
function onlyIndex(body: Stmt[], i: string): boolean {
  let uses = 0, asIndex = 0;
  const isI = (x: unknown) => !!x && typeof x === 'object' && (x as Obj).k === 'var' && (x as Obj).name === i;
  walk(body, o => {
    if (o.k === 'var' && o.name === i) uses++;
    if (['idx', 'idx2', 'aset', 'astep', 'mset', 'mstep', 'deref', 'dset'].includes(o.k as string) || (typeof o.obj === 'string' && o.k === undefined)) {
      if (isI(o.i)) asIndex++;
      if (isI(o.j)) asIndex++;
    }
  });
  return uses > 0 && uses === asIndex;
}

function block(body: Stmt[], ind: string, loop: Loop | null): string[] {
  const out: string[] = [];
  for (const s of body) out.push(...stmt(s, ind, loop));
  return out;
}
/** Líneas de una instrucción; con marcas de rastreo, la primera lleva la de la instrucción. */
function stmt(s: Stmt, ind: string, loop: Loop | null): string[] {
  return markFirst(s, stmt0(s, ind, loop));
}
function stmt0(s: Stmt, ind: string, loop: Loop | null): string[] {
  const line = (x: string) => (x ? [ind + x] : []);
  switch (s.k) {
    case 'decl': s.vars.forEach(x => USIZE.delete(x.name)); return s.vars.map(x => {
      if (!x.init) return `${ind}let ${mutKw(x.name)}${x.name}: ${RT[s.t]};`;
      const lit = x.init.k === 'lit' && x.init.t === s.t;
      const ann = s.t === 'int' && !lit && tyOf(x.init) === 'int' ? '' : '';
      return `${ind}let ${mutKw(x.name)}${x.name}${ann} = ${conv(s.t, x.init)};`;
    });
    case 'set': return line(assign(s.name, ENV.get(s.name), s.op, s.e));
    case 'step': return line(stepText(s.name, ENV.get(s.name), s.op));
    case 'print': return line(printRs(s));
    case 'if': {
      const out: string[] = [];
      let cur: Stmt | undefined = s, first = true;
      while (cur && cur.k === 'if') {
        out.push(`${mkc(cur)}${first ? ind : `${ind}} else `}if ${rs(cur.c)} {`, ...block(cur.then, ind + I, loop));
        first = false;
        const els: Stmt[] | undefined = cur.els;
        if (els && els.length === 1 && els[0].k === 'if') { cur = els[0]; continue; }
        if (els) out.push(`${ind}} else {`, ...block(els, ind + I, loop));
        cur = undefined;
      }
      out.push(`${ind}}`);
      return out;
    }
    case 'while': return [`${mkc(s)}${ind}while ${rs(s.c)} {`, ...block(s.body, ind + I, { before: [], doWhile: false }), `${ind}}`];
    case 'do': {
      const neg = rs({ k: 'not', a: s.c });
      return [`${ind}loop {`, ...block(s.body, ind + I, { before: [], doWhile: true }), `${mkc(s)}${ind}${I}if ${neg} {`, `${ind}${I}${I}break;`, `${ind}${I}}`, `${ind}}`];
    }
    case 'for': {
      const head = rangeFor(s);
      if (head) return [mkc(s) + ind + head, ...block(s.body, ind + I, { before: [], doWhile: false }), `${ind}}`];
      // Como while: la actualización va al final del cuerpo y antes de cada continue.
      const upd = s.upd ? stmt(s.upd, '', null) : [];
      const body = block(s.body, ind + I, { before: upd, doWhile: false });
      if (!ends(s.body)) body.push(...upd.map(u => ind + I + u));
      return [...(s.init ? stmt(s.init, ind, loop) : []), `${mkc(s)}${ind}while ${rs(s.c)} {`, ...body, `${ind}}`];
    }
    case 'break': return line('break;');
    case 'continue': {
      if (!loop) return line('continue;');
      if (loop.doWhile) return no('usa continue dentro de un do-while (en Rust, en un loop, se saltaría la condición)');
      return [...loop.before.map(u => ind + u), `${ind}continue;`];
    }
    case 'switch': return matchStmt(s, ind, loop);
    case 'ret': return line(s.e ? `return ${conv(CUR_RET, s.e)};` : 'return;');
    case 'exec': return line(`${rs({ k: 'call', f: s.f, args: s.args, t: 'int' })};`);
    case 'read': return line(`${s.name} = leer_entero();`);
    case 'arr': return line(s.init ? `let ${mutKw(s.name)}${s.name} = [${s.init.join(', ')}];` : `let ${mutKw(s.name)}${s.name} = [0; ${s.size}];`);
    case 'str': return line(`let ${s.name} = "${s.value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}";`);
    case 'aset': return line(assign(`${s.name}[${ix(s.i)}]`, 'int', s.op, s.e));
    case 'astep': return line(stepText(`${s.name}[${ix(s.i)}]`, 'int', s.op));
    case 'mat': {
      if (!s.init) return line(`let ${mutKw(s.name)}${s.name} = [[0; ${s.cols}]; ${s.rows}];`);
      const rows = s.init.map(r => `[${r.join(', ')}]`);
      const flat = `[${rows.join(', ')}]`;
      return flat.length > 40 ? [`${ind}let ${mutKw(s.name)}${s.name} = [`, ...rows.map(r => `${ind}${I}${r},`), `${ind}];`] : line(`let ${mutKw(s.name)}${s.name} = ${flat};`);
    }
    case 'mset': return line(assign(`${s.name}[${ix(s.i)}][${ix(s.j)}]`, 'int', s.op, s.e));
    case 'mstep': return line(stepText(`${s.name}[${ix(s.i)}][${ix(s.j)}]`, 'int', s.op));
    case 'box': return line(`let ${mutKw(s.name)}${s.name} = ${conv('int', s.init)};`);
    case 'bset': return line(assign(s.name, 'int', s.op, s.e));
    case 'ptr': {
      const kind = PTRS.get(s.to) ?? (s.how === 'addr' ? 'scalar' : 'array');
      PTRS.set(s.name, kind);
      const mut = MUTV.has(`*${s.name}`);
      if (PTRS.has(s.to) || PARAMS.has(s.to)) return line(`let ${s.name} = ${mut ? `&mut *${s.to}` : `&*${s.to}`};`);
      return line(`let ${s.name} = &${mut ? 'mut ' : ''}${s.to};`);
    }
    case 'dset': return line(assign(rs(s.i ? { k: 'deref', name: s.name, i: s.i } : { k: 'deref', name: s.name }), 'int', s.op, s.e));
    case 'rset': return line(assign(`*${s.name}`, 'int', s.op, s.e));
    case 'rstep': return line(stepText(`*${s.name}`, 'int', s.op));
    case 'sdecl': { const d = structOf(s.st); return line(`let ${mutKw(s.name)}${s.name} = ${s.st} { ${d.fields.map((f, i) => `${f}: ${conv('int', s.init[i])}`).join(', ')} };`); }
    case 'sarr': {
      const d = structOf(s.st);
      const items = s.init.map(r => `${s.st} { ${d.fields.map((f, i) => `${f}: ${r[i]}`).join(', ')} }`);
      const flat = `[${items.join(', ')}]`;
      return flat.length > 60 ? [`${ind}let ${mutKw(s.name)}${s.name} = [`, ...items.map(r => `${ind}${I}${r},`), `${ind}];`] : line(`let ${mutKw(s.name)}${s.name} = ${flat};`);
    }
    case 'fset': return line(assign(fieldOf(s.o, s.f), 'int', s.op, s.e));
    case 'fstep': return line(stepText(fieldOf(s.o, s.f), 'int', s.op));
    case 'scopy': return line(s.decl ? `let ${mutKw(s.to.obj)}${s.to.obj} = ${sValue(s.from)};` : `${oref(s.to)} = ${sValue(s.from)};`);
    case 'salias': {
      const mut = MUTV.has(`*${s.name}`) || MUTV.has(s.name);
      if (s.to.via === 'self') return line(`let ${s.name} = ${mut ? '&mut *self' : '&*self'};`);
      if (s.to.via === 'ptr') return line(`let ${s.name} = ${mut ? `&mut *${s.to.obj}` : `&*${s.to.obj}`};`);
      return line(`let ${s.name} = &${mut ? 'mut ' : ''}${oref(s.to)};`);
    }
    case 'sswap': {
      const a = `${s.name}[${ix(s.i)}]`, b = `${s.name}[${ix(s.j)}]`;
      return [`${ind}let ${s.tmp} = ${a};`, `${ind}${a} = ${b};`, `${ind}${b} = ${s.tmp};`];
    }
    case 'mexec': return line(`${rs({ k: 'mcall', o: s.o, m: s.m, args: s.args })};`);
  }
}

function midBreak(body: Stmt[]): boolean {
  return body.some(s => s.k === 'break' || (s.k === 'if' && (midBreak(s.then) || midBreak(s.els ?? []))));
}
function matchStmt(s: Extract<Stmt, { k: 'switch' }>, ind: string, loop: Loop | null): string[] {
  const groups: { labels: number[]; dflt: boolean; body: Stmt[] }[] = [];
  let pend: number[] = [], pendDflt = false;
  s.cases.forEach((c, k) => {
    pend.push(...c.labels); pendDflt ||= !!c.dflt;
    if (!c.body.length && k < s.cases.length - 1) return;
    const last = k === s.cases.length - 1;
    let body = c.body;
    if (body.length && body[body.length - 1].k === 'break') body = body.slice(0, -1);
    else if (!last && !ends(body)) no('tiene un switch en el que un caso sigue con el siguiente (sin break), y match no lo permite');
    if (midBreak(body)) no('tiene un break en medio de un caso del switch');
    groups.push({ labels: pend, dflt: pendDflt, body });
    pend = []; pendDflt = false;
  });
  groups.sort((x, y) => Number(x.dflt) - Number(y.dflt));
  // match debe cubrir todos los valores: sin default, se agrega _ => {}.
  if (!groups.some(g => g.dflt)) groups.push({ labels: [], dflt: true, body: [] });
  const lit = (n: number) => (tyOf(s.e) === 'char' ? charLit(BigInt(n)) : String(n));
  const out = [`${ind}match ${rs(s.e)} {`];
  for (const g of groups) {
    const pat = g.dflt ? '_' : g.labels.map(lit).join(' | ');
    const body = block(g.body, ind + I + I, loop);
    out.push(...(body.length ? [`${ind}${I}${pat} => {`, ...body, `${ind}${I}}`] : [`${ind}${I}${pat} => {}`]));
  }
  out.push(`${ind}}`);
  return out;
}

let CUR_RET: Ty | undefined;

function paramText(x: Param, mut: boolean): string {
  const t: ParamTy = x.t;
  switch (t) {
    case 'int': case 'double': case 'char': return `${mut ? 'mut ' : ''}${x.name}: ${RT[t]}`;
    case 'int[]': return `${x.name}: &${mut ? 'mut ' : ''}[i32]`;
    case 'int[][]': return `${x.name}: &${mut ? 'mut ' : ''}[[i32; ${x.cols ?? no('matriz sin columnas')}]]`;
    case 'string': return `${x.name}: &str`;
    case 'int&': return `${x.name}: &mut i32`;
    case 'S': return `${mut ? 'mut ' : ''}${x.name}: ${x.st}`;
    case 'S&': return `${x.name}: &${mut ? 'mut ' : ''}${x.st}`;
    case 'S[]': return `${x.name}: &${mut ? 'mut ' : ''}[${x.st}]`;
  }
}

function funcLines(f: Func, ind: string, key: string, self?: 'ref' | 'mut'): string[] {
  const saved = { ENV, PARAMS, PTRS, MUTV, CUR_RET, USIZE };
  USIZE = new Set();
  ENV = funcTypes(f);
  PARAMS = new Map(f.params.map(x => [x.name, x]));
  PTRS = new Map();
  CUR_RET = f.ret === 'void' ? undefined : f.ret;
  const mp = MUTP.get(key) ?? [];
  MUTV = mutSet(f.body);
  checkBorrows(f.body);
  const ps = f.params.map((x, i) => paramText(x, !!mp[i] || MUTV.has(x.name)));
  const head = `${mk(f)}${ind}fn ${f.name}(${[...(self ? [self === 'mut' ? '&mut self' : '&self'] : []), ...ps].join(', ')})${f.ret === 'void' ? '' : ` -> ${RT[f.ret]}`} {`;
  const out = [head, ...block(f.body, ind + I, null), `${ind}}`];
  ({ ENV, PARAMS, PTRS, MUTV, CUR_RET, USIZE } = saved);
  return out;
}
function structLines(d: StructDef): string[] {
  const def = ['#[derive(Clone, Copy)]', `struct ${d.name} {`, ...d.fields.map(f => `${I}${f}: i32,`), '}', ''];
  const ms = d.methods ?? [];
  if (!ms.length) return def;
  const fns = ms.flatMap((m, k) => [...(k ? [''] : []), ...funcLines(m, I, `${d.name}.${m.name}`, MUTSELF.get(`${d.name}.${m.name}`) ? 'mut' : 'ref')]);
  return [...def, `impl ${d.name} {`, ...fns, '}', ''];
}

const has = (x: unknown, pred: (o: Obj) => boolean): boolean => { let hit = false; walk(x, o => { if (pred(o)) hit = true; }); return hit; };

/** Programa completo en Rust: estructuras, funciones y main. Lanza NoRust si no tiene equivalente. */
export function emitRust(p: Program, full = true): string {
  STRUCTS = new Map((p.structs ?? []).map(d => [d.name, d]));
  FUNCS = new Map(p.funcs.map(f => [f.name, f]));
  USIZE = new Set();
  analyze(p);
  const structs = (p.structs ?? []).flatMap(structLines);
  const funcs = p.funcs.flatMap(f => [...funcLines(f, '', f.name), '']);
  ENV = declTypes(p.main);
  PARAMS = new Map(); PTRS = new Map(); CUR_RET = undefined;
  MUTV = mutSet(p.main);
  checkBorrows(p.main);
  if (!full) return block(p.main, '', null).join('\n');
  const main = ['fn main() {', ...block(p.main, I, null), '}'];
  // Leer del teclado: una función auxiliar que lee un renglón y lo convierte en i32.
  const reader = has(p, o => o.k === 'read') ? ['use std::io::{self, Write};', '', 'fn leer_entero() -> i32 {', `${I}io::stdout().flush().unwrap();`, `${I}let mut linea = String::new();`, `${I}io::stdin().read_line(&mut linea).unwrap();`, `${I}linea.trim().parse().unwrap()`, '}', ''] : [];
  const note: string[] = [];
  if (has(p, o => o.t === 'int&' || o.k === 'box')) note.push('// En Rust, un i32 por referencia es &mut i32: dentro se usa como *x y se pasa como &mut a.');
  if (has(p, o => o.k === 'salias' || o.k === 'scopy' || o.k === 'sval' || o.t === 'S&')) note.push('// Con #[derive(Clone, Copy)], q = p copia la estructura (como en C); &mut p es otro nombre para p.');
  return [...note, ...(note.length ? [''] : []), ...reader, ...structs, ...funcs, ...main].join('\n');
}
