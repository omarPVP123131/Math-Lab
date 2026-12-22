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
//
// Nodos (Programación 2, 0.60.0): un apuntador es Option<Box<Nodo>> y cada nodo tiene un solo dueño. Se
// escribe en Rust lo que tiene una versión idiomática: crear un nodo delante de otro (cab = Some(Box::new(…))),
// recorrer la lista con while let Some(nodo) = p, funciones que reciben la lista prestada (&Option<Box<Nodo>>)
// o que la reciben y regresan la nueva cabeza, y liberar toda la lista (drop). Dos apuntadores al mismo nodo,
// cambiar un enlace o usar un nodo fuera de un recorrido lanzan NoRust con el motivo.
import { markAs, markFirst, mk, mkc } from './marks';
import { Q } from '../../core/numbers/rational';
import { decStr, declTypes, funcTypes, isAbstract, missingAbs, NO_BINARY, strVars, typeOf, type AsgOp, type BinOp, type Expr, type Func, type ORef, type Param, type ParamTy, type PExpr, type Program, type Stmt, type StructDef, type Ty, type TyG } from './lang';

/** El programa no tiene una versión en Rust con el mismo significado; `message` dice por qué. */
export class NoRust extends Error {}
const no = (why: string): never => { throw new NoRust(why); };
/** La expresión usa la lista (su tamaño o un elemento). */
const usesList = (e: unknown, name: string): boolean => {
  if (!e || typeof e !== 'object' || Object.getPrototypeOf(e) !== Object.prototype && !Array.isArray(e)) return false;
  const o = e as Record<string, unknown>;
  if ((o.k === 'lsize' || o.k === 'lget') && o.name === name) return true;
  return Object.values(o).some(x => usesList(x, name));
};

// Precedencia en Rust: || < && < comparaciones (no se encadenan) < + - < * / % < as < unarios.
const PR: Record<BinOp, number> = { '||': 3, '&&': 4, '<': 9, '<=': 9, '>': 9, '>=': 9, '==': 9, '!=': 9, '+': 11, '-': 11, '*': 12, '/': 12, '%': 12 };
const INV: Partial<Record<BinOp, BinOp>> = { '<': '>=', '<=': '>', '>': '<=', '>=': '<', '==': '!=', '!=': '==' };
const RT: Record<Ty, string> = { int: 'i32', double: 'f64', char: 'char' };
/** (0.76.0) Con el parámetro de tipo de una función genérica. */
const RTG: Record<TyG, string> = { ...RT, T: 'T' };

let ENV = new Map<string, Ty>();
let STRUCTS = new Map<string, StructDef>();
/** Cadenas que cambian del programa que se escribe (0.66.0). */
let STRV_RS = new Set<string>();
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
  if (e.k === 'len' || e.k === 'alen' || e.k === 'chr' || e.k === 'lsize' || e.k === 'dsize' || e.k === 'csize') return 13; // terminan en «as i32» o «as char»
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
  // (0.77.0) v.len() - 1: ya es usize (con la lista vacía sería un pánico, como v[-1] fuera de rango)
  if (e.k === 'bin' && e.op === '-' && e.a.k === 'lsize' && e.b.k === 'lit' && e.b.t === 'int' && e.b.v.sign() > 0) return `${e.a.name}.len() - ${e.b.v.n}`;
  if (e.k === 'var' && USIZE.has(e.name)) return e.name;
  const s = rs(e);
  return `${prec(e) < 13 || prec(e) === 13 ? `(${s})` : s} as usize`;
}
/** Una clave prestada (0.78.0): &k, &3 o &(k + 1). */
const keyRef = (e: Expr): string => (e.k === 'var' || e.k === 'lit' ? `&${rs(e)}` : `&(${rs(e)})`);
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
  if (o.via === 'attr') return `self.${o.obj}`;
  return o.i ? `${o.obj}[${ix(o.i)}]` : o.obj;
}
const fieldOf = (o: ORef, f: string) => `${oref(o)}.${f}`;
/** Una estructura como valor (se copia): p, g[i], *r o *self. */
const sValue = (o: ORef) => (o.via === 'self' ? '*self' : o.via === 'ptr' ? `*${o.obj}` : oref(o));
/** Una estructura por referencia mutable: &mut p, &mut g[i]; un apuntador o self ya lo son. */
const sRef = (o: ORef, mut: boolean) => (o.via === 'self' ? 'self' : o.via === 'ptr' ? o.obj : FACT.has(o.obj) && !o.i ? `&*${o.obj}` : `&${mut ? 'mut ' : ''}${oref(o)}`);
/** (0.79.0) Variables con el Box<dyn …> que regresó una fábrica: como referencia se escriben &*b (el objeto, no el Box). */
let FACT = new Set<string>();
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
  if (f.params.some(x => x.t === 'P')) return args.map((a, i) => (f.params[i]?.t === 'P' ? pArg(a, f) : arg(a, f.params[i], false))).join(', ');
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
    case 'nf': return `${cursorNode(e.p)}.${e.f}`;
    case 'pcmp': {
      if (e.b.k === 'null' && e.a.k === 'pv' && !isCursor(e.a.name) && !(CURSOR && CURSOR.p === e.a.name)) return `${e.a.name}.is_${e.op === '==' ? 'none' : 'some'}()`;
      // p->sig == NULL con el nodo ya desenvuelto (let Some(nodo) = p else …): nodo.sig.is_none().
      if (e.b.k === 'null' && e.a.k === 'pl' && CURSOR && isPv(e.a.p, CURSOR.p) && !isCursor(CURSOR.p)) return `${CURSOR.node}.${e.a.f}.is_${e.op === '==' ? 'none' : 'some'}()`;
      return no('compara dos apuntadores a nodos, y en Rust cada nodo tiene un solo dueño: no hay dos apuntadores al mismo nodo');
    }
    case 'pa': return no('usa un apuntador como valor');
    case 'chr': return `${e.name}.as_bytes()[${ix(e.i)}] as char`;
    case 'len': case 'alen': return `${e.name}.len() as i32`;
    // Listas (0.77.0): Vec<i32>; una posición que no existe detiene el programa (pánico).
    case 'lget': return `${e.name}[${ix(e.i)}]`;
    case 'lsize': case 'dsize': case 'csize': return `${e.name}.len() as i32`;
    // Mapas y conjuntos (0.78.0): BTreeMap y BTreeSet (ordenados); m[&k] es un pánico si la clave no está.
    case 'dget': return `${e.name}[${keyRef(e.key)}]`;
    case 'dhas': return `${e.name}.contains_key(${keyRef(e.key)})`;
    case 'chas': return `${e.name}.contains(${keyRef(e.e)})`;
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
      return `${oref(e.o)}.${snake(e.m)}(${callArgs(m, e.args, owner)})`;
    }
    case 'fnext': case 'fhas': return no('lee un archivo número por número');
    case 'ftell': case 'sizeof': case 'feof': return no(NO_BINARY);
    case 'svar': return e.name;
    case 'scmp': return `${e.a} ${e.op} ${e.lit ? `"${e.b.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"` : e.b}`;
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
      case 'ladd': case 'ldel': case 'lput': w.add(o.name as string); break;
      case 'dput': case 'dinc': case 'ddel': case 'cadd': case 'cdel': w.add(o.name as string); break;
      case 'sset': w.add(o.name as string); break;
      case 'inc': w.add(o.name as string); break;
      case 'fset': case 'fstep': { const r = o.o as ORef; w.add(r.via === 'self' ? '#self' : r.obj); break; }
      case 'lrefadd': w.add('#self'); break;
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
      case 'pset': w.add(o.name as string); break;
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
  // Archivos (0.65.0): lo que se lee de un renglón cuenta como un Leer; dentro de un ciclo (o en feach), como varios.
  walk(body, o => { if (o.k === 'fread') for (const n of o.names as string[]) reads.set(n, (reads.get(n) ?? 0) + 1); if (o.k === 'feach') for (const n of o.names as string[]) reads.set(n, 2); });
  walk(body, o => { if (o.k === 'while' || o.k === 'do' || o.k === 'for' || o.k === 'feach') walk(o.body, q => { if (q.k === 'fread') for (const n of q.names as string[]) reads.set(n, 2); }); });
  for (const [n, c] of reads) if (c > 1) w.add(n);
  if (Array.isArray(body)) heapMut(body as Stmt[], w);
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
  s.k === 'if' ? [s.then, s.els ?? []] : s.k === 'while' || s.k === 'do' || s.k === 'for' || s.k === 'feach' || s.k === 'lfor' || s.k === 'dfor' || s.k === 'cfor' || s.k === 'lreffor' ? [s.body] : s.k === 'switch' ? s.cases.map(c => c.body) : [];

/** Variables que necesitan mut (se modifican, o se prestan con &mut). */
let MUTV = new Set<string>();

// ── Nodos (Programación 2) ──
/** Apuntadores de la función actual: dueño, parámetro prestado (de solo lectura o para modificar) o cursor de un recorrido. */
type PKind = 'own' | 'ref' | 'mut' | 'cref' | 'cmut';
let PVARS = new Map<string, PKind>();
/** Recorrido que se está escribiendo: el apuntador del ciclo y el nombre del nodo en while let Some(nodo) = p. */
let CURSOR: { p: string; node: string; own?: boolean } | null = null;
/** Lo que queda por ejecutar en cada bloque abierto (para saber si un apuntador se usa después de moverlo). */
let REST: Stmt[][] = [];
/** Apuntadores declarados dentro de cada ciclo abierto. */
let LOOPDECL: Set<string>[] = [];
/** Variable que recibe el apuntador que se está escribiendo (moverla y reasignarla en la misma instrucción vale). */
let TARGET: string | null = null;
const RETURNING = '#ret';
const isCursor = (n: string) => { const k = PVARS.get(n); return k === 'cref' || k === 'cmut'; };
const hasK = (x: unknown, k: string) => has(x, o => o.k === k);
const isPv = (e: PExpr, n: string) => e.k === 'pv' && e.name === n;
const optT = (st: string) => `Option<Box<${st}>>`;
/**
 * ¿Recibe `f` sus nodos para liberarlos (free del parámetro, como liberar un árbol: liberar(raiz->izq);
 * liberar(raiz->der); free(raiz);)? En Rust el parámetro se recibe por valor (es el dueño) y se suelta con drop.
 */
const consumes = (f: Func | undefined): boolean => !!f && f.ret !== 'P' && has(f.body, o => o.k === 'free' && (o.p as PExpr).k === 'pv' && f.params.some(x => x.t === 'P' && x.name === (o.p as { name: string }).name));
/** Parámetro apuntador que se recibe por valor: la función regresa la nueva cabeza o libera los nodos. */
const owns = (f: Func | undefined) => !!f && (f.ret === 'P' || consumes(f));
/** El nodo del recorrido actual (p->dato dentro de while let Some(nodo) = p es nodo.dato). */
function cursorNode(p: PExpr): string {
  if (CURSOR && isPv(p, CURSOR.p)) return CURSOR.node;
  return no('usa un campo de un nodo fuera de un recorrido (en Rust habría que desenvolver el Option)');
}
/** ¿Se puede mover el dueño `x` aquí? Sí, si después nadie lo usa o lo primero que se hace con él es reasignarlo. */
function canMove(x: string): boolean {
  if (TARGET === x || TARGET === RETURNING) return true;
  const r = REST[REST.length - 1] ?? [];
  const j = r.findIndex(t => mentions(t, x));
  if (j >= 0) { const t = r[j]; return t.k === 'pset' && t.name === x && !mentions(t.e, x); }
  if (LOOPDECL.length && !LOOPDECL[LOOPDECL.length - 1].has(x)) return false;
  return !REST.slice(0, -1).some(f => f.some(t => mentions(t, x)));
}
/** Apuntador como valor que se guarda (se mueve): None, un dueño, Some(Box::new(Nodo { … })) o una llamada. */
function rsP(e: PExpr): string {
  switch (e.k) {
    case 'null': return 'None';
    case 'pv': {
      if (guardedOwn(e)) {
        // Some(nodo) mueve el nodo: vale al regresarlo o si después ya no se usa.
        if (TARGET !== RETURNING && (REST[REST.length - 1] ?? []).some(t => mentions(t, e.name))) return no(`mueve ${e.name} y después lo vuelve a usar, y en Rust cada nodo tiene un solo dueño`);
        return `Some(${CURSOR!.node})`;
      }
      if (PVARS.get(e.name) !== 'own') return no(`copia ${e.name}, que solo recorre la lista, en otro apuntador (en Rust ${e.name} es un préstamo, no el dueño del nodo)`);
      if (!canMove(e.name)) return no(`deja dos apuntadores al mismo nodo (${e.name} sigue en uso), y en Rust cada nodo tiene un solo dueño`);
      return e.name;
    }
    case 'pl':
      if (guardedOwn(e.p)) return `${CURSOR!.node}.${e.f}.take()`;
      return no('copia el enlace de un nodo en otro apuntador, y en Rust el enlace es el dueño del nodo al que apunta (habría que sacarlo con take())');
    case 'pnew': {
      if (!e.args.length) return no('reserva un nodo sin darle valores (malloc), y en Rust un nodo se crea con todos sus campos');
      const d = structOf(e.st), n = d.fields.length;
      const fs = d.fields.map((f, i) => `${f}: ${conv('int', e.args[i])}`);
      const ls = (d.links ?? []).map((f, i) => { const a = e.args[n + i]; return `${f}: ${a.k === 'pa' ? rsP(a.p) : no('un enlace no es un apuntador')}`; });
      return `Some(Box::new(${e.st} { ${[...fs, ...ls].join(', ')} }))`;
    }
    case 'pcall': { const f = FUNCS.get(e.f); return `${e.f}(${callArgs(f, e.args)})`; }
  }
}
/** Argumento para un parámetro apuntador: se mueve si la función regresa la nueva cabeza; si no, se presta. */
function pArg(a: Expr, f: Func): string {
  if (a.k !== 'pa') return no('pasa un número donde va un apuntador');
  if (owns(f)) return rsP(a.p);
  const mut = hasK(f.body, 'nset');
  if (a.p.k === 'null') return mut ? '&mut None' : '&None';
  // Después de let Some(nodo) = p else {…}: p->sig se presta como &nodo.sig.
  if (a.p.k === 'pl' && CURSOR && isPv(a.p.p, CURSOR.p) && !isCursor(CURSOR.p)) {
    if (mut && PVARS.get(CURSOR.p) !== 'mut') return no('modifica los nodos de una lista prestada para solo leerla');
    return `&${mut ? 'mut ' : ''}${CURSOR.node}.${a.p.f}`;
  }
  if (a.p.k !== 'pv') return no('presta a una función algo que no es una variable apuntador');
  if (CURSOR && a.p.name === CURSOR.p && !isCursor(CURSOR.p) && PVARS.get(CURSOR.p) === 'mut') return no(`vuelve a prestar ${a.p.name} mientras usa su primer nodo`);
  const k = PVARS.get(a.p.name);
  if (k === 'own') return `&${mut ? 'mut ' : ''}${a.p.name}`;
  if (k === 'mut' || (k === 'ref' && !mut)) return a.p.name;
  return no(`pasa ${a.p.name} a una función mientras recorre la lista`);
}
/** while (p != NULL) { …; p = p->sig; } o for (…; p != NULL; p = p->sig): el apuntador, el enlace y el cuerpo sin el avance. */
function travLoop(s: Stmt | undefined): { p: string; link: string; body: Stmt[] } | null {
  if (!s || (s.k !== 'while' && s.k !== 'for')) return null;
  const c = s.c;
  if (c.k !== 'pcmp' || c.op !== '!=' || c.a.k !== 'pv' || c.b.k !== 'null') return null;
  const p = c.a.name;
  const adv = s.k === 'for' ? s.upd : s.body[s.body.length - 1];
  if (!adv || adv.k !== 'pset' || adv.name !== p || adv.e.k !== 'pl' || !isPv(adv.e.p, p)) return null;
  return { p, link: adv.e.f, body: s.k === 'for' ? s.body : s.body.slice(0, -1) };
}
/** p = cab antes de un recorrido: p se vuelve un préstamo de cab (let mut p = &cab;). */
function cursorStart(p: string, from: PExpr, decl: boolean, loop: Stmt): string {
  const t = travLoop(loop)!;
  const mut = hasK(t.body, 'nset');
  if (from.k !== 'pv') return no('empieza un recorrido en algo que no es la cabeza de la lista');
  const k = PVARS.get(from.name);
  let src: string;
  if (k === 'own') src = `&${mut ? 'mut ' : ''}${from.name}`;
  else if (k === 'mut' || (k === 'ref' && !mut)) src = from.name;
  else return no('empieza un recorrido dentro de otro');
  // Un cursor que ya modificó los nodos (&mut) también sirve para solo leerlos.
  const kind: PKind = mut || (!decl && PVARS.get(p) === 'cmut') ? 'cmut' : 'cref';
  if (kind === 'cmut' && k === 'own') src = `&mut ${from.name}`;
  if (kind === 'cmut' && k === 'ref') return no('modifica los nodos de una lista prestada para solo leerla');
  if (!decl && PVARS.get(p) !== kind) return no(`usa ${p} para recorrer la lista de dos formas distintas`);
  PVARS.set(p, kind);
  return decl ? `let mut ${p} = ${src};` : `${p} = ${src};`;
}
/** Recorrido: while let Some(nodo) = p { …; p = &nodo.sig; } */
function travLines(s: Stmt, ind: string, initLines: string[]): string[] {
  const t = travLoop(s)!;
  const k = PVARS.get(t.p);
  if (k !== 'cref' && k !== 'cmut' && k !== 'ref' && k !== 'mut') return no(`recorre la lista con ${t.p}, que es el dueño de los nodos (en Rust se recorre con un préstamo)`);
  const mut = k === 'cmut' || k === 'mut';
  if (hasK(t.body, 'nset') && !mut) return no('modifica los nodos con un recorrido de solo lectura');
  if (CURSOR) return no('recorre la lista dentro de otro recorrido');
  if (hasK(t.body, 'continue')) return no('usa continue dentro de un recorrido');
  const node = [...ENV.keys(), ...PVARS.keys()].includes('nodo') ? 'n' : 'nodo';
  const adv = `${t.p} = &${mut ? 'mut ' : ''}${node}.${t.link};`;
  const advStmt = s.k === 'for' ? s.upd! : (s as Extract<Stmt, { k: 'while' }>).body[(s as Extract<Stmt, { k: 'while' }>).body.length - 1];
  CURSOR = { p: t.p, node };
  LOOPDECL.push(new Set());
  try {
    const body = block(t.body, ind + I, { before: [adv], doWhile: false });
    const tail = ends(t.body) ? [] : markFirst(advStmt, [ind + I + adv]);
    return [...initLines, `${mkc(s)}${ind}while let Some(${node}) = ${t.p} {`, ...body, ...tail, `${ind}}`];
  } finally { CURSOR = null; LOOPDECL.pop(); }
}
/** while (cab != NULL) { aux = cab; cab = cab->sig; free(aux); }: liberar toda la lista es drop(cab). */
function freeLoop(s: Stmt): string | null {
  if (s.k !== 'while' || s.c.k !== 'pcmp' || s.c.op !== '!=' || s.c.a.k !== 'pv' || s.c.b.k !== 'null' || s.body.length !== 3) return null;
  const h = s.c.a.name, [a, b, c] = s.body;
  const aux = (a.k === 'pdecl' || a.k === 'pset') && (a.k === 'pdecl' ? a.init : a.e) ? a.name : null;
  const from = a.k === 'pdecl' ? a.init : a.k === 'pset' ? a.e : undefined;
  if (!aux || !from || !isPv(from, h)) return null;
  if (b.k !== 'pset' || b.name !== h || b.e.k !== 'pl' || !isPv(b.e.p, h) || c.k !== 'free' || !isPv(c.p, aux)) return null;
  if (PVARS.get(h) !== 'own') return no('libera una lista que no le pertenece');
  if (!canMove(h)) return no(`libera la lista y después vuelve a usar ${h}`);
  return h;
}
/** Parámetro apuntador: Option<Box<Nodo>> si la función regresa la nueva cabeza; si no, &Option<Box<Nodo>> (o &mut). */
function pParam(f: Func, x: Param, mut: boolean): string {
  const t = owns(f) ? optT(x.st!) : `&${hasK(f.body, 'nset') ? 'mut ' : ''}${optT(x.st!)}`;
  return `${mut ? 'mut ' : ''}${x.name}: ${t}`;
}
/** Dueños que se prestan con &mut (un recorrido que modifica los nodos o una función que los modifica): necesitan mut. */
function heapMut(body: Stmt[], w: Set<string>): void {
  body.forEach((s, i) => {
    const nx = body[i + 1];
    const init = s.k === 'for' && s.init ? s.init : (s.k === 'pdecl' || s.k === 'pset') ? s : null;
    const loop = s.k === 'for' ? s : nx;
    const t = travLoop(loop);
    if (init && t && (init.k === 'pdecl' || init.k === 'pset') && init.name === t.p && hasK(t.body, 'nset')) {
      const from = init.k === 'pdecl' ? init.init : init.e;
      if (from?.k === 'pv') w.add(from.name);
    }
    for (const b of nested(s)) heapMut(b, w);
  });
  walk(body, o => {
    if (o.k !== 'call' && o.k !== 'exec' && o.k !== 'pcall') return;
    const f = FUNCS.get(o.f as string);
    if (!f || f.ret === 'P' || !hasK(f.body, 'nset')) return;
    (o.args as Expr[]).forEach((a, i) => { if (f.params[i]?.t === 'P' && a.k === 'pa' && a.p.k === 'pv') w.add(a.p.name); });
  });
}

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
    case 'var': case 'lsize': case 'dsize': case 'csize': return !changed.has(e.name);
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
  const usize = onlyIndex(s.body, i) && [a, c.b].every(x => (x.k === 'lit' && x.v.sign() >= 0) || x.k === 'alen' || x.k === 'len' || x.k === 'lsize');
  if (usize) USIZE.add(i); else USIZE.delete(i);
  // a..b: los extremos con + y - no necesitan paréntesis; con un contador usize, len() va sin convertir.
  const lo = (x: Expr) => (usize && (x.k === 'alen' || x.k === 'len' || x.k === 'lsize') ? `${x.name}.len()` : wrap(rs(x), x, 10, false));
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
    if (['idx', 'idx2', 'aset', 'astep', 'mset', 'mstep', 'deref', 'dset', 'lget', 'lput', 'ldel'].includes(o.k as string) || (typeof o.obj === 'string' && o.k === undefined)) {
      if (isI(o.i)) asIndex++;
      if (isI(o.j)) asIndex++;
    }
  });
  return uses > 0 && uses === asIndex;
}

function block(body: Stmt[], ind: string, loop: Loop | null): string[] {
  const out: string[] = [];
  let guarded = false;
  try {
    body.forEach((s, i) => {
      REST.push(body.slice(i + 1));
      try {
        const g = guardOf(s, i < body.length - 1);
        if (g) {
          // Recursión sobre una lista prestada (0.62.0): if (p == NULL) return …; y después p->dato, p->sig.
          const node = [...ENV.keys(), ...PVARS.keys()].includes('nodo') ? 'n' : 'nodo';
          // Dueño (la función regresa la nueva cabeza): el nodo se saca del Option y se modifica con take().
          const own = PVARS.get(g) === 'own';
          const rest = body.slice(i + 1);
          const mutN = own && has(rest, o => (o.k === 'lset' || o.k === 'nset') && isPv(o.p as PExpr, g));
          const takes = own && has(rest, o => o.k === 'pl' && isPv(o.p as PExpr, g));
          out.push(`${mkc(s)}${ind}let Some(${mutN || takes ? 'mut ' : ''}${node}) = ${g} else {`, ...block((s as Extract<Stmt, { k: 'if' }>).then, ind + I, loop), `${ind}};`);
          CURSOR = { p: g, node, own };
          guarded = true;
          return;
        }
        out.push(...stmt(s, ind, loop, body[i + 1]));
      } finally { REST.pop(); }
    });
  } finally { if (guarded) CURSOR = null; }
  return out;
}
/**
 * if (p == NULL) { …; return …; } al nivel de la función, con p una lista prestada (&Option<Box<Nodo>>) y más
 * instrucciones después: en Rust es let Some(nodo) = p else { … }; y lo que sigue usa nodo. Devuelve p.
 */
function guardOf(s: Stmt, more: boolean): string | null {
  if (!more || CURSOR || LOOPDECL.length || REST.length !== 1 || s.k !== 'if' || s.els || !ends(s.then)) return null;
  const c = s.c;
  if (c.k !== 'pcmp' || c.op !== '==' || c.a.k !== 'pv' || c.b.k !== 'null') return null;
  const k = PVARS.get(c.a.name);
  if (k === 'own' && !PARAMS.has(c.a.name)) return null;
  return k === 'ref' || k === 'mut' || k === 'own' ? c.a.name : null;
}
/** Después de let Some(nodo) = cab else {…} con cab dueño: ¿es `e` el apuntador cab? */
const guardedOwn = (e: PExpr) => !!CURSOR?.own && isPv(e, CURSOR.p);
/** Cuerpo de un ciclo: los apuntadores que se declaran dentro se pueden mover en cada vuelta. */
function loopBlock(body: Stmt[], ind: string, loop: Loop | null): string[] {
  LOOPDECL.push(new Set());
  try { return block(body, ind, loop); } finally { LOOPDECL.pop(); }
}
/**
 * Lo leído de un renglón (0.65.0): un entero con parse, varios con numeros(); con palabras (0.66.0), palabras()
 * separa el renglón y cada campo va a su variable (los números, con parse).
 */
function takeRs(src: string, names: string[]): string[] {
  if (!names.some(n => STRV_RS.has(n))) return names.length === 1 ? [`${names[0]} = ${src}.trim().parse().unwrap();`] : [`let campos = numeros(&${src});`, ...names.map((n, k) => `${n} = campos[${k}];`)];
  if (names.length === 1) return [`${names[0]} = ${src}.trim().to_string();`];
  return [`let campos = palabras(&${src});`, ...names.map((n, k) => (STRV_RS.has(n) ? `${n} = campos[${k}].clone();` : `${n} = campos[${k}].parse().unwrap();`))];
}
/** Líneas de una instrucción; con marcas de rastreo, la primera lleva la de la instrucción. */
function stmt(s: Stmt, ind: string, loop: Loop | null, next?: Stmt): string[] {
  // while let Some(Ok(linea)) = h.next() lleva la marca de la condición; la lectura del renglón, la de la instrucción (0.65.0).
  if (s.k === 'feach') {
    if (s.rec) return no(NO_BINARY);
    const take = takeRs('linea', s.names);
    return [`${mkc(s)}${ind}while let Some(Ok(linea)) = ${s.h}.next() {`, ...take.map((t, k) => `${k ? '' : mk(s)}${ind}${I}${t}`), ...loopBlock(s.body, ind + I, { before: [], doWhile: false }), `${ind}}`];
  }
  return markFirst(s, stmt0(s, ind, loop, next));
}
function stmt0(s: Stmt, ind: string, loop: Loop | null, next?: Stmt): string[] {
  const line = (x: string) => (x ? [ind + x] : []);
  switch (s.k) {
    case 'pdecl': case 'pset': {
      const name = s.name, init = s.k === 'pdecl' ? s.init : s.e;
      if (init && travLoop(next)?.p === name && next!.k === 'while') return line(cursorStart(name, init, s.k === 'pdecl', next!));
      if (s.k === 'pset' && PVARS.get(name) !== 'own') return no(`cambia a dónde apunta ${name}, que es un préstamo (no es su dueño)`);
      if (CURSOR && CURSOR.p === name) return no(`cambia a dónde apunta ${name} después de usar su primer nodo`);
      if (!init) return no('declara un apuntador sin valor');
      if (s.k === 'pdecl') { PVARS.set(name, 'own'); LOOPDECL[LOOPDECL.length - 1]?.add(name); }
      TARGET = name;
      try {
        if (s.k === 'pset') return line(`${name} = ${rsP(init)};`);
        if (init.k === 'null') return line(`let ${mutKw(name)}${name}: ${optT(s.st)} = None;`);
        return line(`let ${mutKw(name)}${name} = ${rsP(init)};`);
      } finally { TARGET = null; }
    }
    case 'lset':
      if (guardedOwn(s.p)) {
        // cab->sig = cab o cab->sig = f(cab, …): el nodo se movería dentro de su propio enlace.
        const whole = (o: Obj) => (o.k === 'pv' && o.name === CURSOR!.p) || (o.k === 'pa' && (o.p as PExpr).k === 'pv' && (o.p as { name: string }).name === CURSOR!.p);
        if (whole(s.e as unknown as Obj) || has(s.e, o => o.k === 'pcall' && (o.args as Obj[]).some(whole))) return no(`guarda ${CURSOR!.p} (o lo que regresa una función que lo recibe completo) en su propio enlace, y en Rust el nodo ya se habría movido`);
        return line(`${CURSOR!.node}.${s.f} = ${rsP(s.e)};`);
      }
      return no('cambia el enlace de un nodo que ya existe, y en Rust habría que sacar el nodo siguiente de su dueño con take(): el programa sería otro');
    case 'nset': return line(assign(`${cursorNode(s.p)}.${s.f}`, 'int', s.op, s.e));
    case 'free': {
      if (s.p.k === 'null') return [];
      if (guardedOwn(s.p)) return line(`drop(${CURSOR!.node});`);
      if (s.p.k !== 'pv' || PVARS.get(s.p.name) !== 'own') return no('libera un nodo que no es el dueño de la lista');
      if (!canMove(s.p.name)) return no(`libera ${s.p.name} y después lo vuelve a usar`);
      return line(`drop(${s.p.name});`);
    }
    case 'decl': s.vars.forEach(x => USIZE.delete(x.name)); return s.vars.map(x => {
      if (!x.init) return `${ind}let ${mutKw(x.name)}${x.name}: ${RTG[s.t]};`;
      if (s.t === 'T') return `${ind}let ${mutKw(x.name)}${x.name} = ${rs(x.init)};`;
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
    case 'while': {
      const h = freeLoop(s);
      if (h) return [`${mkc(s)}${ind}drop(${h}); // libera todos los nodos de la lista`];
      if (travLoop(s)) return travLines(s, ind, []);
      return [`${mkc(s)}${ind}while ${rs(s.c)} {`, ...loopBlock(s.body, ind + I, { before: [], doWhile: false }), `${ind}}`];
    }
    case 'do': {
      const neg = rs({ k: 'not', a: s.c });
      return [`${ind}loop {`, ...loopBlock(s.body, ind + I, { before: [], doWhile: true }), `${mkc(s)}${ind}${I}if ${neg} {`, `${ind}${I}${I}break;`, `${ind}${I}}`, `${ind}}`];
    }
    case 'for': {
      const tl = travLoop(s);
      if (tl) {
        const init = s.init;
        if (init && (init.k === 'pdecl' || init.k === 'pset') && init.name === tl.p) {
          const from = init.k === 'pdecl' ? init.init : init.e;
          if (!from) return no('declara un apuntador sin valor');
          return travLines(s, ind, markFirst(init, [ind + cursorStart(tl.p, from, init.k === 'pdecl', { ...s, k: 'while', body: [...s.body, s.upd!] } as Stmt)]));
        }
        if (init) return no('empieza un recorrido con otra instrucción');
        return travLines(s, ind, []);
      }
      const head = rangeFor(s);
      if (head) return [mkc(s) + ind + head, ...loopBlock(s.body, ind + I, { before: [], doWhile: false }), `${ind}}`];
      // Como while: la actualización va al final del cuerpo y antes de cada continue.
      const upd = s.upd ? stmt(s.upd, '', null) : [];
      const body = loopBlock(s.body, ind + I, { before: upd, doWhile: false });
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
    case 'ret': {
      if (s.e?.k === 'pa') { const p = s.e.p; TARGET = RETURNING; try { return line(`return ${rsP(p)};`); } finally { TARGET = null; } }
      return line(s.e ? `return ${conv(CUR_RET, s.e)};` : 'return;');
    }
    case 'exec': return line(`${rs({ k: 'call', f: s.f, args: s.args, t: 'int' })};`);
    case 'read': return line(`${s.name} = leer_entero();`);
    case 'fopen': {
      if (s.bin) return no(NO_BINARY);
      // Leer: las líneas de un BufReader; escribir: un BufWriter (guarda lo escrito en memoria hasta cerrarlo, como los demás lenguajes).
      const path = s.pvar ? s.path : `"${s.path}"`;
      if (s.mode === 'r') return line(`let mut ${s.h} = BufReader::new(File::open(${path}).unwrap()).lines();`);
      return line(`let mut ${s.h} = BufWriter::new(${s.mode === 'w' ? `File::create(${path})` : `OpenOptions::new().append(true).create(true).open(${path})`}.unwrap());`);
    }
    case 'fclose': return line(`drop(${s.h});`);
    case 'fprint': {
      const parts = s.parts.filter(p => p !== '');
      if (!parts.length) return s.nl ? line(`writeln!(${s.h}).unwrap();`) : [];
      const fmt = parts.map(p => (typeof p === 'string' ? rsStr(p) : '{}')).join('');
      const args = parts.filter((p): p is Expr => typeof p !== 'string').map(rs);
      return line(`${s.nl ? 'writeln!' : 'write!'}(${s.h}, "${fmt}"${args.map(a => `, ${a}`).join('')}).unwrap();`);
    }
    case 'fread': return s.rec ? no(NO_BINARY) : takeRs(`${s.h}.next().unwrap().unwrap()`, s.names).map(t => ind + t);
    case 'feach': return no('feach se escribe en stmt');
    case 'arr': return line(s.init ? `let ${mutKw(s.name)}${s.name} = [${s.init.join(', ')}];` : `let ${mutKw(s.name)}${s.name} = [0; ${s.size}];`);
    case 'str': {
      const lit = `"${s.value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
      if (s.cap === undefined) return line(`let ${s.name} = ${lit};`);
      // Una cadena que cambia (0.66.0) es un String: sin valor, se declara con su tipo (como un i32 sin valor).
      return line(s.value === '' ? `let ${mutKw(s.name)}${s.name}: String;` : `let ${mutKw(s.name)}${s.name} = String::from(${lit});`);
    }
    case 'sset': return line(`${s.name} = ${s.from}.clone();`);
    case 'fwrite': case 'fseek': return no(NO_BINARY);
    case 'aset': return line(assign(`${s.name}[${ix(s.i)}]`, 'int', s.op, s.e));
    // Listas (0.77.0): Vec<i32> (con mut si cambia).
    case 'list': return line(`let ${mutKw(s.name)}${s.name}: Vec<i32> = ${s.init.length ? `vec![${s.init.join(', ')}]` : 'Vec::new()'};`);
    case 'ladd': return line(s.i ? `${s.name}.insert(${ix(s.i)}, ${conv('int', s.e)});` : `${s.name}.push(${conv('int', s.e)});`);
    case 'ldel': return line(`${s.name}.remove(${ix(s.i)});`);
    case 'lput': {
      // (v[v.len() - 1] = x no compila: el índice pide v prestado mientras v[..] ya lo tiene para cambiarlo, error E0502)
      if (usesList(s.i, s.name)) no(`en Rust, ${s.name}[${s.name}.len() - 1] = x no compila (el índice usa ${s.name} mientras se cambia)`);
      return line(assign(`${s.name}[${ix(s.i)}]`, 'int', '=', s.e));
    }
    case 'lfor': return [`${mkc(s)}${ind}for &${s.x} in &${s.name} {`, ...loopBlock(s.body, ind + I, { before: [], doWhile: false }), `${ind}}`];
    case 'lreffor': return [`${mkc(s)}${ind}for ${s.x} in &self.${s.f} {`, ...loopBlock(s.body, ind + I, { before: [], doWhile: false }), `${ind}}`];
    // Mapas y conjuntos (0.78.0)
    case 'dnew': return line(`let ${mutKw(s.name)}${s.name}: BTreeMap<i32, i32> = BTreeMap::new();`);
    case 'dput': return line(`${s.name}.insert(${conv('int', s.key)}, ${conv('int', s.e)});`);
    case 'dinc': return line(`*${s.name}.entry(${conv('int', s.key)}).or_insert(0) += 1;`);
    case 'ddel': return line(`${s.name}.remove(${keyRef(s.key)});`);
    case 'dfor': return [`${mkc(s)}${ind}for (&${s.kx}, &${s.vx}) in &${s.name} {`, ...loopBlock(s.body, ind + I, { before: [], doWhile: false }), `${ind}}`];
    case 'cnew': return line(`let ${mutKw(s.name)}${s.name}: BTreeSet<i32> = ${s.init.length ? `BTreeSet::from([${s.init.join(', ')}])` : 'BTreeSet::new()'};`);
    case 'cadd': return line(`${s.name}.insert(${conv('int', s.e)});`);
    case 'cdel': return line(`${s.name}.remove(${keyRef(s.e)});`);
    case 'cfor': return [`${mkc(s)}${ind}for &${s.x} in &${s.name} {`, ...loopBlock(s.body, ind + I, { before: [], doWhile: false }), `${ind}}`];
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
    case 'onew': {
      // (0.79.0) Un constructor que recibe un objeto por referencia (una interfaz): &a.
      const ctor = STRUCTS.get(s.st)?.ctor;
      const as = ctor && ctor.params.some(x => x.t === 'S&') ? callArgs(ctor, s.args, s.st) : s.args.map(a => conv('int', a)).join(', ');
      return line(`let ${mutKw(s.name)}${s.name} = ${s.st}::new(${as});`);
    }
    // Con una interfaz (0.74.0): una variable &dyn Figura y un arreglo de referencias [&dyn Figura; n].
    case 'oset': {
      if (s.to === null || !STRUCTS.get(s.st)?.iface) return no(NO_NULL);
      if (!s.decl) return line(`${s.name} = &${s.to};`);
      const again = has(ROOT, o => o.k === 'oset' && o.name === s.name && !o.decl);
      return line(`let ${again ? 'mut ' : ''}${s.name}: &dyn ${s.st} = &${s.to};`);
    }
    // (0.79.0) Una fábrica regresa un Box<dyn Figura>: el objeto se crea en el heap y la variable es su dueña.
    case 'retnew': return line(`return Box::new(${s.st}::new(${s.args.map(a => conv('int', a)).join(', ')}));`);
    case 'ofact': return line(`let ${s.name}${FUNCS.get(s.f)?.rst === s.st ? '' : `: Box<${STRUCTS.get(s.st)?.iface ? 'dyn ' : ''}${s.st}>`} = ${rs({ k: 'call', f: s.f, args: s.args, t: 'int' })};`);
    case 'refset': return line(`self.${s.f} = ${s.to};`);
    case 'lrefadd': return line(`self.${s.f}.push(${s.to});`);
    case 'rarr': {
      if (!STRUCTS.get(s.st)?.iface) return no(NO_INHERIT);
      return line(`let ${s.name}: [&dyn ${s.st}; ${s.to.length}] = [${s.to.map(x => `&${x}`).join(', ')}];`);
    }
    case 'throw': case 'rethrow': case 'pexc': case 'try': return no(NO_EXC);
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

/** (0.79.0) Dentro de una estructura con atributos que se refieren a objetos: las referencias viven lo mismo que ella ('a). */
let LIFE = false;
function paramText(x: Param, mut: boolean): string {
  const t: ParamTy = x.t;
  switch (t) {
    case 'int': case 'double': case 'char': case 'T': return `${mut ? 'mut ' : ''}${x.name}: ${RTG[t]}`;
    case 'int[]': return `${x.name}: &${mut ? 'mut ' : ''}[i32]`;
    case 'int[][]': return `${x.name}: &${mut ? 'mut ' : ''}[[i32; ${x.cols ?? no('matriz sin columnas')}]]`;
    case 'string': return `${x.name}: &str`;
    case 'int&': return `${x.name}: &mut i32`;
    case 'S': return `${mut ? 'mut ' : ''}${x.name}: ${x.st}`;
    // Una interfaz (0.74.0) es un trait: el parámetro es &dyn Figura (sus métodos solo leen el objeto).
    case 'S&': return STRUCTS.get(x.st!)?.iface ? `${x.name}: &${LIFE ? "'a " : ''}dyn ${x.st}` : `${x.name}: &${LIFE ? "'a " : ''}${mut ? 'mut ' : ''}${x.st}`;
    case 'S[]': return `${x.name}: &${mut ? 'mut ' : ''}[${x.st}]`;
    case 'P': return no('tiene un parámetro apuntador');
  }
}

function funcLines(f: Func, ind: string, key: string, self?: 'ref' | 'mut'): string[] {
  const saved = { ENV, PARAMS, PTRS, MUTV, CUR_RET, USIZE, PVARS };
  USIZE = new Set();
  ENV = funcTypes(f);
  PARAMS = new Map(f.params.map(x => [x.name, x]));
  PTRS = new Map();
  CUR_RET = f.ret === 'void' || f.ret === 'P' || f.ret === 'T' || f.ret === 'O' ? undefined : f.ret;
  PVARS = new Map(f.params.filter(x => x.t === 'P').map(x => [x.name, owns(f) ? 'own' : hasK(f.body, 'nset') ? 'mut' : 'ref'] as [string, PKind]));
  const mp = MUTP.get(key) ?? [];
  MUTV = mutSet(f.body);
  checkBorrows(f.body);
  const ps = f.params.map((x, i) => (x.t === 'P' ? pParam(f, x, MUTV.has(x.name)) : paramText(x, !!mp[i] || MUTV.has(x.name))));
  const rt = f.ret === 'void' ? '' : f.ret === 'P' ? ` -> ${optT(f.rst!)}` : f.ret === 'O' ? ` -> Box<dyn ${f.rst}>` : ` -> ${RTG[f.ret]}`;
  // Función genérica (0.76.0): T se puede comparar (PartialOrd) y copiar (Copy), como un i32, un f64 o un char.
  const head = `${mk(f)}${ind}fn ${self ? snake(f.name) : f.name}${f.tp ? '<T: PartialOrd + Copy>' : ''}(${[...(self ? [self === 'mut' ? '&mut self' : '&self'] : []), ...ps].join(', ')})${rt} {`;
  const out = [head, ...block(f.body, ind + I, null), `${ind}}`];
  ({ ENV, PARAMS, PTRS, MUTV, CUR_RET, USIZE, PVARS } = saved);
  return out;
}
/** El bloque de main o de la función que se escribe (para ver si una variable se vuelve a asignar). */
let ROOT: unknown = null;
/** Una interfaz (0.74.0) como trait: la firma de cada método, sin cuerpo; sus métodos solo leen el objeto (&self). */
function traitLines(d: StructDef): string[] {
  const ms = d.methods ?? [];
  for (const m of ms) if ([...STRUCTS.values()].some(x => x.base === d.name && MUTSELF.get(`${x.name}.${m.name}`))) no(`${m.name} cambia el objeto en alguna clase, y el trait tendría que recibir &mut self`);
  return [`trait ${d.name} {`, ...ms.map(m => `${mk(m)}${I}fn ${snake(m.name)}(${['&self', ...m.params.map(x => paramText(x, false))].join(', ')})${m.ret === 'void' ? '' : ` -> ${RT[m.ret as 'int']}`};`), '}', ''];
}
function structLines(d: StructDef): string[] {
  if (d.iface) return traitLines(d);
  // La clase que implementa una interfaz: sus métodos propios en impl Cuadrado y los de la interfaz en impl Figura for Cuadrado.
  const ifc = d.base ? STRUCTS.get(d.base) : undefined;
  if (ifc?.iface) {
    const names = new Set((ifc.methods ?? []).map(m => m.name));
    const mine = (d.methods ?? []).filter(m => !names.has(m.name)), theirs = (d.methods ?? []).filter(m => names.has(m.name));
    // (sin mod: el impl del trait, fuera de él, no vería los campos privados)
    const own = structLines({ ...d, base: undefined, methods: mine, priv: false });
    const impl = theirs.flatMap((m, i) => [...(i ? [''] : []), ...funcLines(m, I, `${d.name}.${m.name}`, 'ref')]);
    return [...own, `impl ${ifc.name} for ${d.name} {`, ...impl, '}', ''];
  }
  if (d.links) return [`struct ${d.name} {`, ...d.fields.map(f => `${I}${f}: i32,`), ...d.links.map(f => `${I}${f}: ${optT(d.name)},`), '}', ''];
  if (d.refs?.length || d.lrefs?.length) return refStructLines(d);
  const def = ['#[derive(Clone, Copy)]', `struct ${d.name} {`, ...d.fields.map(f => `${I}${f}: i32,`), '}', ''];
  const ms = d.methods ?? [];
  if (!ms.length && !d.ctor) return def;
  // Un método que asigna a un parámetro que se llama como un atributo (falta this): en Rust el atributo siempre es
  // self.f, y el parámetro no se puede cambiar.
  // (En el constructor, ctorLines ya explica que en Rust todos los campos deben tener valor.)
  for (const m of ms) {
    if (has(m.body, o => o.k === 'set' && d.fields.includes(o.name as string) && m.params.some(x => x.name === o.name))) no(`en Rust el atributo siempre se escribe self.${m.params.find(x => d.fields.includes(x.name))!.name}, así que el error de olvidar this no se puede escribir`);
  }
  const ctor = d.ctor ? ctorLines(d, d.ctor) : [];
  if (!ms.length && !ctor.length) return def;
  const fns = ms.flatMap((m, k) => [...(k || ctor.length ? [''] : []), ...funcLines(m, I, `${d.name}.${m.name}`, MUTSELF.get(`${d.name}.${m.name}`) ? 'mut' : 'ref')]);
  if (!d.priv) return [...def, `impl ${d.name} {`, ...ctor, ...fns, '}', ''];
  // Atributos privados (0.69.0): en Rust lo privado se decide por módulo. La estructura y sus métodos van en un mod;
  // fuera solo se usa lo que lleva pub (la estructura, el constructor y los métodos, no los campos).
  const pub = (l: string) => l.replace(/^((?:[\u0001\u0003]\d+[\u0002\u0004])*)(\s*)(fn |struct )/, '$1$2pub $3');
  const inner = [...def.slice(0, -1).map(pub), '', `impl ${d.name} {`, ...[...ctor, ...fns].map(pub), '}'];
  const MK = /^((?:[\u0001\u0003]\d+[\u0002\u0004])*)/;
  const indent = (l: string) => (l.trim() === '' ? l : l.replace(MK, `$1${I}`));
  return [`mod ${modOf(d)} {`, ...inner.map(indent), '}', '', `use ${modOf(d)}::${d.name};`, ''];
}
/**
 * (0.79.0) Una estructura con atributos que se refieren a objetos: cada uno es una referencia &'a dyn Descuento, que
 * debe vivir lo mismo que la estructura (el parámetro de tiempo de vida 'a). En el programa de Rust (rustRefs) esos
 * atributos ya están en `fields` y refset es una asignación a self.d; aquí se escriben con su tipo. (Sin mod: el trait
 * tendría que importarse en él; los campos no se usan fuera de los métodos.)
 */
function refStructLines(d: StructDef): string[] {
  const refs = new Map((d.refs ?? []).map(x => [x.name, x.st]));
  // (0.85.0) Una lista de referencias es un Vec<&'a dyn Observador>, que empieza vacío (Vec::new()).
  const lrefs = new Map((d.lrefs ?? []).map(x => [x.name, x.st]));
  const dyn = (st: string) => `&'a ${STRUCTS.get(st)?.iface ? 'dyn ' : ''}${st}`;
  const def = [`struct ${d.name}<'a> {`, ...d.fields.map(f => `${I}${f}: ${refs.has(f) ? dyn(refs.get(f)!) : lrefs.has(f) ? `Vec<${dyn(lrefs.get(f)!)}>` : 'i32'},`), '}', ''];
  LIFE = true;
  try {
    const vnew = (l: string) => [...lrefs.keys()].reduce((x, f) => x.replace(new RegExp(`\\b${f}: 0\\b`), `${f}: Vec::new()`), l);
    const ctor = d.ctor ? ctorLines(d, d.ctor).map((l, i) => (i === 0 ? l.replace(` -> ${d.name} {`, ` -> ${d.name}<'a> {`) : vnew(l))) : [];
    const ms = d.methods ?? [];
    const fns = ms.flatMap((m, k) => [...(k || ctor.length ? [''] : []), ...funcLines(m, I, `${d.name}.${m.name}`, MUTSELF.get(`${d.name}.${m.name}`) ? 'mut' : 'ref')]);
    return [...def, `impl<'a> ${d.name}<'a> {`, ...ctor, ...fns, '}', ''];
  } finally { LIFE = false; }
}
/** (0.79.0) El programa como se escribe en Rust: los atributos que se refieren a objetos son campos más, y refset, una asignación. */
function rustRefs(p: Program): Program {
  if (!(p.structs ?? []).some(d => d.refs?.length || d.lrefs?.length)) return p;
  // (copia solo lo que cambia: lo demás conserva sus marcas del rastreo)
  const fix = (x: unknown): unknown => {
    if (Array.isArray(x)) { const ys = x.map(fix); return ys.some((y, i) => y !== x[i]) ? ys : x; }
    if (!x || typeof x !== 'object' || Object.getPrototypeOf(x) !== Object.prototype) return x;
    if ((x as Stmt).k === 'refset') { const r = x as Extract<Stmt, { k: 'refset' }>; const y: Stmt = { k: 'fset', o: { obj: 'self', via: 'self' }, f: r.f, op: '=', e: { k: 'var', name: r.to } }; markAs(y, x, false); return y; }
    const es = Object.entries(x).map(([k, v]) => [k, fix(v)] as [string, unknown]);
    if (es.every(([k, v]) => v === (x as Record<string, unknown>)[k])) return x;
    const y = Object.fromEntries(es); markAs(y, x, false); return y;
  };
  const fixF = (f: Func): Func => { const g = { ...f, body: fix(f.body) as Stmt[] }; markAs(g, f, false); return g; };
  // (0.85.0) Una lista de referencias es un campo más, que el constructor crea vacío (el 0 se escribe Vec::new()).
  const vinit = (d: StructDef, f: Func): Func => (d.lrefs?.length ? { ...f, body: [...d.lrefs.map((x): Stmt => ({ k: 'fset', o: { obj: 'self', via: 'self' }, f: x.name, op: '=', e: { k: 'lit', t: 'int', v: Q.of(0) } })), ...f.body] } : f);
  return { ...p, structs: (p.structs ?? []).map(d => (d.refs?.length || d.lrefs?.length ? { ...d, fields: [...d.fields, ...(d.refs ?? []).map(x => x.name), ...(d.lrefs ?? []).map(x => x.name)], ctor: d.ctor && vinit(d, fixF(d.ctor)), methods: (d.methods ?? []).map(fixF) } : d)) };
}
/** El módulo de una clase con atributos privados: su nombre en minúsculas. */
const modOf = (d: StructDef) => d.name.toLowerCase();
/** Nombre de un método en Rust (0.69.0): en snake_case, como getSaldo → get_saldo. */
export const snake = (m: string) => m.replace(/[A-Z]/g, x => `_${x.toLowerCase()}`);
/** Sin null en Rust (0.68.0). */
const NO_NULL = 'Rust no tiene null: una variable que puede no referirse a ningún objeto es un Option (None o Some), y el compilador obliga a revisarla antes de usarla';
/** Campos que un cuerpo asigna con = en todos los caminos (sin ciclos): en Rust, todos deben tener valor al crear la estructura. */
function fieldsSet(body: Stmt[], acc = new Set<string>()): Set<string> {
  for (const s of body) {
    if (s.k === 'fset' && s.op === '=' && s.o.via === 'self') acc.add(s.f);
    if (s.k === 'if' && s.els) { const a = fieldsSet(s.then), b = fieldsSet(s.els); for (const f of a) if (b.has(f)) acc.add(f); }
  }
  return acc;
}
/**
 * Constructor en Rust (0.68.0): fn new(…) -> Cuenta. Si el cuerpo solo da valor a cada campo, con los parámetros,
 * es la estructura escrita con esos valores; si no, una variable con la estructura en ceros que el cuerpo modifica.
 */
function ctorLines(d: StructDef, f: Func): string[] {
  const miss = d.fields.filter(x => !fieldsSet(f.body).has(x));
  if (miss.length) no(`en Rust todos los campos deben tener valor al crear la estructura (aquí falta ${miss.join(', ')}), así que este error no se puede escribir`);
  const me = d.self ?? 'nuevo';
  // Las primeras instrucciones que dan valor a cada campo (con valores que no usan otros campos ni métodos) son la
  // estructura escrita con esos valores; si son todo el cuerpo, eso es lo que regresa.
  const plain = (x: Stmt) => x.k === 'fset' && x.op === '=' && x.o.via === 'self' && !has(x.e, o => o.k === 'fld' || o.k === 'mcall');
  let n = 0;
  const seen = new Set<string>();
  while (n < f.body.length && plain(f.body[n]) && !seen.has((f.body[n] as { f: string }).f)) { seen.add((f.body[n] as { f: string }).f); n++; }
  const lit = seen.size === d.fields.length;
  const toMe = (x: unknown): unknown => Array.isArray(x) ? x.map(toMe) : x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype ? (('via' in x && (x as ORef).via === 'self') ? { ...(x as ORef), obj: me, via: undefined } : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, toMe(v)]))) : x;
  // Las instrucciones que se escriben aquí son copias: llevan las marcas del rastreo de las originales.
  const nf = (body: Stmt[]): Func => { const g = { ...f, name: 'new', body }; markAs(g, f, false); return g; };
  const head = (l: string) => l.replace(/ \{$/, ` -> ${d.name} {`);
  const MARK = /[\u0001\u0003]\d+[\u0002\u0004]/g;
  if (lit) {
    const vals = d.fields.map(x => (f.body.slice(0, n).find(s => s.k === 'fset' && s.f === x) as { e: Expr }).e);
    const lit0: Stmt = { k: 'sdecl', st: d.name, name: me, init: vals };
    markAs(lit0, f.body[0]);
    const rest = toMe(f.body.slice(n)) as Stmt[];
    markAs(rest, f.body.slice(n));
    const lines = funcLines(nf([lit0, ...rest]), I, `${d.name}::new`);
    // Todas las asignaciones de la estructura literal caen en su renglón.
    const marks = f.body.slice(1, n).map(s => mk(s)).join('');
    const lead = (lines[1].match(MARK) ?? []).join('');
    const text = lines[1].replace(MARK, '').trim().replace(/\b(\w+): \1\b/g, '$1');
    if (!rest.length) return [head(lines[0]), `${I}${I}${lead}${marks}${text.replace(/^let (mut )?\w+ = /, '').replace(/;$/, '')}`, lines[lines.length - 1]];
    return [head(lines[0]), `${I}${I}${lead}${marks}${text}`, ...lines.slice(2, -1), `${I}${I}${me}`, lines[lines.length - 1]];
  }
  const zero: Stmt = { k: 'sdecl', st: d.name, name: me, init: d.fields.map(() => ({ k: 'lit', t: 'int', v: Q.of(0) }) as Expr) };
  const rest = toMe(f.body) as Stmt[];
  markAs(rest, f.body);
  const lines = funcLines(nf([zero, ...rest]), I, `${d.name}::new`);
  return [head(lines[0]), ...lines.slice(1, -1), `${I}${I}${me}`, lines[lines.length - 1]];
}

const has = (x: unknown, pred: (o: Obj) => boolean): boolean => { let hit = false; walk(x, o => { if (pred(o)) hit = true; }); return hit; };

/** Programa completo en Rust: estructuras, funciones y main. Lanza NoRust si no tiene equivalente. */
/** Por qué un programa con herencia no tiene versión en Rust. */
/** Por qué una clase abstracta no tiene versión en Rust (0.74.0). */
export const NO_ABSTRACT = 'Rust no tiene clases abstractas ni herencia: un trait (lo más parecido) solo tiene las firmas de los métodos (y quizá su versión por omisión), sin atributos ni constructor; cada estructura guarda sus propios campos e implementa el trait';
/** Por qué un programa con excepciones no tiene versión en Rust (0.75.0). */
export const NO_EXC = 'Rust no tiene excepciones. Una función que puede fallar regresa Result<T, E>: Ok(valor) si todo salió bien o Err(error), y quien la llama decide qué hacer con match (como un catch) o pasa el error a quien la llamó con el operador ? (como no atraparla); panic! detiene el programa y no se atrapa como una excepción';
export const NO_INHERIT = 'Rust no tiene herencia: una estructura no hereda los campos ni los métodos de otra. Lo más parecido es darle un campo con la otra estructura (composición) y que las dos implementen un mismo trait, como se verá con las interfaces';
export function emitRust(p0: Program, full = true): string {
  const p = rustRefs(p0);
  FACT = new Set(p.main.flatMap(x => (x.k === 'ofact' ? [x.name] : [])));
  STRV_RS = strVars(p);
  STRUCTS = new Map((p.structs ?? []).map(d => [d.name, d]));
  FUNCS = new Map(p.funcs.map(f => [f.name, f]));
  USIZE = new Set();
  // Excepciones (0.75.0): Rust no las tiene (usa Result).
  if (p.excs?.length || has(p, o => o.k === 'try' || o.k === 'throw')) throw new NoRust(NO_EXC);
  // Herencia (0.71.0): Rust no la tiene. Sí tiene interfaces (0.74.0): un trait que implementan las estructuras.
  const sts = p.structs ?? [];
  if (sts.some(d => d.base && !STRUCTS.get(d.base)?.iface) || sts.some(d => d.iface && d.base)) throw new NoRust(sts.some(d => (d.methods ?? []).some(m => m.abs)) ? NO_ABSTRACT : NO_INHERIT);
  if (sts.some(d => !d.iface && (d.methods ?? []).some(m => m.abs))) throw new NoRust(NO_ABSTRACT);
  // Una estructura que no implementa todo el trait no compila (no hay «clases abstractas»), y de un trait no se crean valores.
  const part = sts.find(d => !d.iface && isAbstract(d.name, STRUCTS));
  if (part) throw new NoRust(`en Rust no hay clases abstractas: impl ${part.base} for ${part.name} tiene que definir todos los métodos del trait (${missingAbs(part.name, STRUCTS).join(', ')} no está), si no, no compila (error E0046)`);
  const tnew = (has(p.main, o => o.k === 'onew' && !!STRUCTS.get(o.st as string)?.iface) ? sts.find(d => d.iface) : undefined);
  // (0.79.0) Una fábrica que crea un objeto del trait.
  const fnew = sts.find(d => d.iface && has(p.funcs, o => o.k === 'retnew' && o.st === d.name));
  if (fnew) throw new NoRust(`${fnew.name} es un trait: solo dice qué métodos tiene una estructura, no es una estructura, y no se pueden crear valores de él (Box::new(${fnew.name}::new(…)) no existe)`);
  if (tnew) throw new NoRust(`${tnew.name} es un trait: solo dice qué métodos tiene una estructura, no es una estructura, y no se pueden crear valores de él (${tnew.name}::new no existe)`);
  analyze(p);
  const structs = (p.structs ?? []).flatMap(structLines);
  const funcs = p.funcs.flatMap(f => [...funcLines(f, '', f.name), '']);
  ENV = declTypes(p.main);
  ROOT = p.main;
  PARAMS = new Map(); PTRS = new Map(); CUR_RET = undefined; PVARS = new Map(); CURSOR = null; REST = []; LOOPDECL = []; TARGET = null;
  MUTV = mutSet(p.main);
  checkBorrows(p.main);
  if (!full) return block(p.main, '', null).join('\n');
  const main = ['fn main() {', ...block(p.main, I, null), '}'];
  // Leer del teclado: una función auxiliar que lee un renglón y lo convierte en i32.
  const reader = has(p, o => o.k === 'read') ? ['use std::io::{self, Write};', '', 'fn leer_entero() -> i32 {', `${I}io::stdout().flush().unwrap();`, `${I}let mut linea = String::new();`, `${I}io::stdin().read_line(&mut linea).unwrap();`, `${I}linea.trim().parse().unwrap()`, '}', ''] : [];
  // Archivos (0.65.0): solo lo que se usa de std::fs y std::io; numeros() separa los enteros de un renglón.
  const fileUse: string[] = [];
  if (has(p, o => o.k === 'fopen')) {
    if (reader.length) no('lee del teclado y de un archivo');
    const rd = has(p, o => o.k === 'fopen' && o.mode === 'r'), wr = has(p, o => o.k === 'fopen' && o.mode !== 'r'), ap = has(p, o => o.k === 'fopen' && o.mode === 'a');
    const io = [...(rd ? ['BufRead', 'BufReader'] : []), ...(wr ? ['BufWriter', 'Write'] : [])];
    fileUse.push(ap ? 'use std::fs::{File, OpenOptions};' : 'use std::fs::File;', `use std::io::{${io.join(', ')}};`, '');
    const many = (o: Record<string, unknown>) => (o.k === 'fread' || o.k === 'feach') && (o.names as string[]).length > 1;
    const words = (o: Record<string, unknown>) => (o.names as string[]).some(n => STRV_RS.has(n));
    if (has(p, o => many(o) && !words(o))) fileUse.push('fn numeros(linea: &str) -> Vec<i32> {', `${I}linea.split_whitespace().map(|t| t.parse().unwrap()).collect()`, '}', '');
    if (has(p, o => many(o) && words(o))) fileUse.push('fn palabras(linea: &str) -> Vec<String> {', `${I}linea.split_whitespace().map(|t| t.to_string()).collect()`, '}', '');
  }
  // Mapas y conjuntos (0.78.0)
  const colls = [...(has(p, o => o.k === 'dnew') ? ['BTreeMap'] : []), ...(has(p, o => o.k === 'cnew') ? ['BTreeSet'] : [])];
  if (colls.length) fileUse.push(colls.length > 1 ? `use std::collections::{${colls.join(', ')}};` : `use std::collections::${colls[0]};`, '');
  const note: string[] = [];
  if (has(p, o => o.k === 'fopen')) note.push('// En Rust un archivo se cierra solo cuando su variable deja de existir; drop lo cierra antes.');
  if (has(p, o => o.t === 'int&' || o.k === 'box')) note.push('// En Rust, un i32 por referencia es &mut i32: dentro se usa como *x y se pasa como &mut a.');
  if (has(p, o => o.k === 'pnew' || o.k === 'pdecl')) note.push('// En Rust un apuntador a un nodo es Option<Box<Nodo>>: None es NULL y cada nodo tiene un', '// solo propietario (owner). La memoria se libera sola cuando el propietario deja de existir\n// (o con drop).');
  const ifc = sts.find(d => d.iface);
  if (ifc) note.push(`// En Rust una interfaz es un trait: cada estructura lo implementa (impl ${ifc.name} for ...), y`, `// &dyn ${ifc.name} es una referencia a cualquier estructura que lo implementa.`);
  else if (has(p, o => o.k === 'salias' || o.k === 'scopy' || o.k === 'sval' || o.t === 'S&')) note.push('// Con #[derive(Clone, Copy)], q = p copia la estructura (como en C); &mut p es otro nombre para p.');
  return [...note, ...(note.length ? [''] : []), ...reader, ...fileUse, ...structs, ...funcs, ...main].join('\n');
}
