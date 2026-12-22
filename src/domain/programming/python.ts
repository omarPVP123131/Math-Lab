// Python como cuarto lenguaje de los listados (0.29.0). El mismo árbol de sintaxis se escribe en Python
// cuando significa lo mismo: si el programa usa algo que Python no tiene (x++ dentro de una expresión,
// do-while con continue, switch con caídas entre casos) se lanza NoPython con el motivo, y el listado
// queda sin versión en Python. La comprobación de que la salida es la misma (por ejemplo, // y % redondean
// hacia abajo en Python y hacia cero en C) la hace pyListing ejecutando el programa con `pyCheck`.
//
// Las equivalencias son las mismas que en Java: una variable compartida o un parámetro por referencia es
// una lista de un elemento (a[0]), un apuntador a un arreglo es otro nombre de la misma lista y un objeto
// se maneja por referencia (una copia se crea con el constructor).
import { markAs, markFirst, mk, mkc } from './marks';
import { concreteOf, decStr, declTypes, funcTypes, NO_BINARY, ownFields, readsExc, strVars, tryBodies, typeOf, type AsgOp, type BinOp, type Expr, type Func, type ORef, type Param, type PExpr, type Program, type Stmt, type StructDef, type Ty } from './lang';

/** El programa no tiene una versión en Python con el mismo significado; `message` dice por qué. */
export class NoPython extends Error {}
const no = (why: string): never => { throw new NoPython(why); };

// Precedencia en Python: or < and < not < comparaciones < + - < * // % < - unario < átomos.
const PP: Record<BinOp, number> = { '||': 1, '&&': 2, '<': 4, '<=': 4, '>': 4, '>=': 4, '==': 4, '!=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6 };
const INV: Partial<Record<BinOp, BinOp>> = { '<': '>=', '<=': '>', '>': '<=', '>=': '<', '==': '!=', '!=': '==' };

let ENV = new Map<string, Ty>();
let STRUCTS = new Map<string, StructDef>();
/** Cadenas que cambian del programa que se escribe (0.66.0). */
let STRV_PY = new Set<string>();

const isCmp = (e: Expr) => e.k === 'bin' && PP[e.op] === 4;
const tyOf = (e: Expr) => typeOf(e, ENV);
const isChar = (e: Expr) => tyOf(e) === 'char';
const isDbl = (e: Expr) => tyOf(e) === 'double';

function prec(e: Expr): number {
  if (e.k === 'bin') return PP[e.op];
  if (e.k === 'not') return 3;
  if (e.k === 'neg' || (e.k === 'lit' && e.v.sign() < 0)) return 7;
  if (e.k === 'peq' || e.k === 'pcmp' || e.k === 'dhas' || e.k === 'chas') return 4;
  return 9;
}

/** El operando `e` de un operador de precedencia `p`, con paréntesis si hace falta. Una comparación dentro de otra siempre los lleva (en Python se encadenarían). */
function wrap(e: Expr, p: number, right: boolean): string {
  const s = py(e);
  if (p === 4 && (isCmp(e) || e.k === 'peq' || e.k === 'pcmp' || e.k === 'dhas' || e.k === 'chas')) return `(${s})`;
  const q = prec(e);
  return q < p || (right && q === p && e.k === 'bin') ? `(${s})` : s;
}
/** Un carácter usado como número: ord(c). */
const num = (e: Expr, p: number, right: boolean) => (isChar(e) ? `ord(${py(e)})` : wrap(e, p, right));
const charLit = (code: bigint) => { const ch = String.fromCharCode(Number(code)); return ch === "'" ? `"'"` : ch === '\\' ? `'\\\\'` : `'${ch}'`; };

function oref(o: ORef): string {
  if (o.via === 'self') return 'self';
  if (o.via === 'super') return 'super()';
  if (o.via === 'attr') return `self.${PRIV.get(o.obj) ?? ''}${o.obj}`;
  return o.i ? `${o.obj}[${py(o.i)}]` : o.obj;
}
/** Atributos privados (0.69.0): en Python se escriben con dos guiones bajos, self.__saldo. */
let PRIV = new Map<string, string>();
const fieldOf = (o: ORef, f: string) => `${oref(o)}.${PRIV.get(f) ?? ''}${f}`;
/** Llamada a un método; la del constructor de la base (0.71.0) es super().__init__(…). */
const callPy = (o: ORef, m: string, args: Expr[]) => `${oref(o)}.${o.via === 'super' && m === o.obj ? '__init__' : m}(${args.map(py).join(', ')})`;
const structOf = (st: string) => STRUCTS.get(st) ?? no(`estructura sin definir: ${st}`);
const newObj = (st: string, o: ORef) => `${st}(${structOf(st).fields.map(f => fieldOf(o, f)).join(', ')})`;

/** Expresión en Python. */
export function py(e: Expr): string {
  switch (e.k) {
    case 'lit': return e.t === 'double' ? decStr(e.v) : e.t === 'char' ? charLit(e.v.n) : `${e.v.n}`;
    case 'var': return e.name;
    case 'neg': return `-${num(e.a, 7, true)}`;
    case 'not': {
      // not (a < b) se escribe como la comparación contraria: a >= b.
      if (e.a.k === 'bin' && INV[e.a.op]) return py({ ...e.a, op: INV[e.a.op]! });
      if (e.a.k === 'pcmp') return py({ ...e.a, op: e.a.op === '==' ? '!=' : '==' });
      return `not ${wrap(e.a, 3, true)}`;
    }
    case 'cast': {
      const from = tyOf(e.a);
      if (e.t === 'int') return from === 'double' ? `int(${py(e.a)})` : from === 'char' ? `ord(${py(e.a)})` : py(e.a);
      if (e.t === 'char') return from === 'char' ? py(e.a) : `chr(${py(e.a)})`;
      return from === 'char' ? `float(ord(${py(e.a)}))` : `float(${py(e.a)})`;
    }
    case 'inc': return no('usa ++ o -- dentro de una expresión, y en Python no existen');
    case 'call': return `${e.f}(${e.args.map(py).join(', ')})`;
    case 'idx': return `${e.name}[${py(e.i)}]`;
    case 'idx2': return `${e.name}[${py(e.i)}][${py(e.j)}]`;
    case 'bvar': return `${e.name}[0]`;
    case 'deref': return `${e.name}[${e.i ? py(e.i) : '0'}]`;
    case 'rvar': return `${e.name}[0]`;
    case 'rarg': return e.name;
    case 'peq': return `${e.a} is ${e.b}`;
    case 'chr': return `${e.name}[${py(e.i)}]`;
    case 'len': case 'alen': return `len(${e.name})`;
    // Listas (0.77.0)
    case 'lget': return `${e.name}[${py(e.i)}]`;
    case 'lsize': case 'dsize': case 'csize': return `len(${e.name})`;
    // Mapas y conjuntos (0.78.0): dict y set; m[k] lanza KeyError si la clave no está.
    case 'dget': return `${e.name}[${py(e.key)}]`;
    case 'dhas': return `${wrap(e.key, 5, false)} in ${e.name}`;
    case 'chas': return `${wrap(e.e, 5, false)} in ${e.name}`;
    case 'fld': return fieldOf(e.o, e.f);
    case 'sval': return e.jcopy ? newObj(e.st, e.o) : oref(e.o);
    case 'sref': return oref(e.o);
    case 'mcall': return callPy(e.o, e.m, e.args);
    case 'nf': return `${pyP(e.p)}.${e.f}`;
    case 'pcmp': return `${pyP(e.a)} ${e.op === '==' ? 'is' : 'is not'} ${pyP(e.b)}`;
    case 'pa': return pyP(e.p);
    case 'fnext': case 'fhas': return no('lee un archivo número por número');
    case 'ftell': case 'sizeof': case 'feof': return no(NO_BINARY);
    case 'svar': return e.name;
    case 'scmp': return `${e.a} ${e.op} ${e.lit ? `"${pyStr(e.b)}"` : e.b}`;
    case 'bin': {
      const p = PP[e.op];
      if (p === 4) {
        // Un carácter se compara con otro tal cual ('a' < 'b'); con un número, por su código.
        const both = isChar(e.a) && isChar(e.b);
        const side = (x: Expr, right: boolean) => (both ? wrap(x, p, right) : num(x, p, right));
        return `${side(e.a, false)} ${e.op} ${side(e.b, true)}`;
      }
      if (p <= 2) return `${wrap(e.a, p, false)} ${e.op === '&&' ? 'and' : 'or'} ${wrap(e.b, p, true)}`;
      const ints = !isDbl(e.a) && !isDbl(e.b);
      const op = e.op === '/' && ints ? '//' : e.op;
      return `${num(e.a, p, false)} ${op} ${num(e.b, p, true)}`;
    }
  }
}

/** Apuntador en Python: None, p, p.sig, Nodo(…) o una llamada. */
export function pyP(e: PExpr): string {
  switch (e.k) {
    case 'null': return 'None';
    case 'pv': return e.name;
    case 'pl': return `${pyP(e.p)}.${e.f}`;
    case 'pnew': return `${e.st}(${e.args.map(py).join(', ')})`;
    case 'pcall': return `${e.f}(${e.args.map(py).join(', ')})`;
  }
}

/** Valor que se guarda en una variable de tipo t: float(…) si es entero y la variable double; chr(…) si es un número y la variable char. */
function conv(t: Ty | undefined, e: Expr): string {
  const et = tyOf(e);
  if (t === 'double' && et !== 'double') return e.k === 'lit' ? decStr(e.v) : `float(${py(e)})`;
  if (t === 'char' && et !== 'char') return `chr(${py(e)})`;
  if (t === 'int' && et === 'char') return `ord(${py(e)})`;
  return py(e);
}
function assign(target: string, t: Ty | undefined, op: AsgOp, e: Expr): string {
  if (op === '=') return `${target} = ${conv(t, e)}`;
  const bop = op[0] as BinOp;
  if (t === 'char') return `${target} = chr(ord(${target}) ${bop === '/' ? '//' : bop} ${num(e, PP[bop], true)})`;
  const pop = op === '/=' && t !== 'double' && !isDbl(e) ? '//=' : op;
  return `${target} ${pop} ${num(e, 0, true)}`;
}
const stepText = (target: string, t: Ty | undefined, op: '++' | '--') =>
  t === 'char' ? `${target} = chr(ord(${target}) ${op[0]} 1)` : `${target} ${op[0]}= 1`;

const pyStr = (s: string) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');

function printPy(s: { parts: (string | Expr)[]; nl: boolean }, file?: string): string {
  // En un archivo (0.65.0): el mismo print con file=h al final.
  if (file !== undefined) { const t = printPy(s); return t === 'print()' ? `print(file=${file})` : `${t.slice(0, -1)}, file=${file})`; }
  const parts = s.parts.filter(p => p !== '');
  const end = s.nl ? '' : ', end=""';
  if (!parts.length) return s.nl ? 'print()' : 'print(end="")';
  const [a, b] = parts;
  if (parts.length === 1) return typeof a === 'string' ? `print("${pyStr(a)}"${end})` : `print(${py(a)}${end})`;
  // print(x, end=" "): un valor seguido de un separador, sin salto de línea.
  if (parts.length === 2 && typeof a !== 'string' && typeof b === 'string' && !s.nl && !b.includes('\n')) return `print(${py(a)}, end="${pyStr(b)}")`;
  const f = parts.map(p => (typeof p === 'string' ? pyStr(p).replace(/[{}]/g, m => m + m) : `{${py(p)}}`)).join('');
  return `print(f"${f}"${end})`;
}

/**
 * Lo leído de un renglón (0.65.0): un entero, varios con map, o, si hay palabras (0.66.0), los campos del renglón
 * separados con split, cada uno en su variable (int() para los números).
 */
function takeLine(src: string, names: string[]): string[] {
  const strv = STRV_PY;
  if (!names.some(n => strv.has(n))) return [names.length === 1 ? `${names[0]} = int(${src})` : `${names.join(', ')} = map(int, ${src}.split())`];
  if (names.length === 1) return [`${names[0]} = ${src}.strip()`];
  return [`campos = ${src}.split()`, ...names.map((n, k) => (strv.has(n) ? `${n} = campos[${k}]` : `${n} = int(campos[${k}])`))];
}
/** Nombres de variables escalares que se asignan en un bloque (para decidir si un for puede ser range). */
function assigned(body: Stmt[], out = new Set<string>()): Set<string> {
  for (const s of body) {
    if (s.k === 'set' || s.k === 'step') out.add(s.name);
    if (s.k === 'decl') s.vars.forEach(x => out.add(x.name));
    if (s.k === 'if') { assigned(s.then, out); assigned(s.els ?? [], out); }
    if (s.k === 'while' || s.k === 'do') assigned(s.body, out);
    if (s.k === 'fread') s.names.forEach(n => out.add(n));
    if (s.k === 'feach') { s.names.forEach(n => out.add(n)); assigned(s.body, out); }
    // (0.77.0) una lista que cambia de tamaño (su len() no es fijo) y la variable de un for de cada elemento
    if (s.k === 'ladd' || s.k === 'ldel') out.add(s.name);
    if (s.k === 'lfor') { out.add(s.x); assigned(s.body, out); }
    // (0.78.0) un mapa o un conjunto que cambia de tamaño y las variables de sus for
    if (s.k === 'dput' || s.k === 'dinc' || s.k === 'ddel' || s.k === 'cadd' || s.k === 'cdel') out.add(s.name);
    if (s.k === 'cfor') { out.add(s.x); assigned(s.body, out); }
    if (s.k === 'dfor') { out.add(s.kx); out.add(s.vx); assigned(s.body, out); }
    if (s.k === 'for') { if (s.init) assigned([s.init], out); if (s.upd) assigned([s.upd], out); assigned(s.body, out); }
    if (s.k === 'switch') s.cases.forEach(c => assigned(c.body, out));
    if (s.k === 'try') tryBodies(s).forEach(b => assigned(b, out));
  }
  return out;
}
/** Expresión que no cambia mientras el ciclo corre si ninguna de sus variables se asigna en el cuerpo. */
function stable(e: Expr, changed: Set<string>): boolean {
  switch (e.k) {
    case 'lit': case 'len': return true;
    case 'var': case 'lsize': case 'dsize': case 'csize': return !changed.has(e.name);
    case 'neg': return stable(e.a, changed);
    case 'bin': return PP[e.op] >= 5 && stable(e.a, changed) && stable(e.b, changed);
    default: return false;
  }
}
const plusOne = (e: Expr, k: number): string => (e.k === 'lit' && e.t === 'int' ? `${Number(e.v.n) + k}` : `${wrap(e, 5, false)} ${k > 0 ? '+' : '-'} ${Math.abs(k)}`);

/** for (int i = a; i < b; i += k) como range(a, b, k), si el cuerpo no cambia i ni el límite. */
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
  if (changed.has(i) || !stable(c.b, changed) || isChar(c.b) || isDbl(c.b)) return null;
  const stop = c.op === '<' || c.op === '>' ? py(c.b) : plusOne(c.b, up ? 1 : -1);
  const start = py(a);
  const args = k === 1 && start === '0' ? [stop] : k === 1 ? [start, stop] : [start, stop, String(k)];
  return `for ${i} in range(${args.join(', ')}):`;
}

/** Lo que hay que hacer antes de un continue: la actualización de un for escrito como while. */
interface Loop { before: string[]; doWhile: boolean }
const I = '    ';
const ends = (body: Stmt[]) => { const l = body[body.length - 1]; return !!l && (l.k === 'break' || l.k === 'continue' || l.k === 'ret'); };

function block(body: Stmt[], ind: string, loop: Loop | null): string[] {
  const out: string[] = [];
  for (const s of body) out.push(...stmt(s, ind, loop));
  return out.length ? out : [`${ind}pass`];
}
/** Líneas de una instrucción; con marcas de rastreo, la primera lleva la de la instrucción. */
function stmt(s: Stmt, ind: string, loop: Loop | null): string[] {
  // for linea in h: lleva la marca de la condición; la lectura del renglón, la de la instrucción (0.65.0).
  if (s.k === 'feach') {
    if (s.rec) return no(NO_BINARY);
    const take = takeLine('linea', s.names);
    return [`${mkc(s)}${ind}for linea in ${s.h}:`, ...take.map((t, k) => `${k ? '' : mk(s)}${ind}${I}${t}`), ...block(s.body, ind + I, { before: [], doWhile: false }).filter(l => l.trim() !== 'pass')];
  }
  return markFirst(s, stmt0(s, ind, loop));
}
function stmt0(s: Stmt, ind: string, loop: Loop | null): string[] {
  const line = (x: string) => [ind + x];
  switch (s.k) {
    case 'decl': return s.vars.filter(x => x.init).map(x => `${ind}${x.name} = ${conv(s.t === 'T' ? undefined : s.t, x.init!)}`);
    case 'set': return line(assign(s.name, ENV.get(s.name), s.op, s.e));
    case 'step': return line(stepText(s.name, ENV.get(s.name), s.op));
    case 'print': return line(printPy(s));
    case 'if': {
      const out: string[] = [];
      let cur: Stmt | undefined = s, first = true;
      while (cur && cur.k === 'if') {
        out.push(`${mkc(cur)}${ind}${first ? 'if' : 'elif'} ${py(cur.c)}:`, ...block(cur.then, ind + I, loop));
        first = false;
        const els: Stmt[] | undefined = cur.els;
        if (els && els.length === 1 && els[0].k === 'if') { cur = els[0]; continue; }
        if (els) out.push(`${ind}else:`, ...block(els, ind + I, loop));
        cur = undefined;
      }
      return out;
    }
    case 'while': return [`${mkc(s)}${ind}while ${py(s.c)}:`, ...block(s.body, ind + I, { before: [], doWhile: false })];
    case 'do': {
      // do { … } while (c);  →  while True: … if not c: break
      const neg = py({ k: 'not', a: s.c });
      return [`${ind}while True:`, ...block(s.body, ind + I, { before: [], doWhile: true }), `${mkc(s)}${ind}${I}if ${neg}:`, `${ind}${I}${I}break`];
    }
    case 'for': {
      const head = rangeFor(s);
      if (head) return [mkc(s) + ind + head, ...block(s.body, ind + I, { before: [], doWhile: false })];
      // Como while: la actualización va al final del cuerpo y antes de cada continue.
      const upd = s.upd ? stmt(s.upd, '', null) : [];
      const inner = { before: upd, doWhile: false };
      const body = s.body.length ? block(s.body, ind + I, inner) : [];
      if (!ends(s.body)) body.push(...upd.map(u => ind + I + u));
      if (!body.length) body.push(`${ind}${I}pass`);
      return [...(s.init ? stmt(s.init, ind, loop) : []), `${mkc(s)}${ind}while ${py(s.c)}:`, ...body];
    }
    case 'break': return line('break');
    case 'continue': {
      if (!loop) return line('continue');
      if (loop.doWhile) return no('usa continue dentro de un do-while (en Python se saltaría la condición)');
      return [...loop.before.map(u => ind + u), ind + 'continue'];
    }
    case 'switch': return matchStmt(s, ind, loop);
    case 'ret': return line(s.e ? `return ${py(s.e)}` : 'return');
    case 'exec': return line(`${s.f}(${s.args.map(py).join(', ')})`);
    case 'read': return line(`${s.name} = int(input())`);
    case 'fopen': return s.bin ? no(NO_BINARY) : line(`${s.h} = open(${s.pvar ? s.path : `"${pyStr(s.path)}"`}, "${s.mode}")`);
    case 'fclose': return line(`${s.h}.close()`);
    case 'fprint': return line(printPy(s, s.h));
    case 'fread': return s.rec ? no(NO_BINARY) : takeLine(`${s.h}.readline()`, s.names).map(t => ind + t);
    case 'feach': return no('feach se escribe en stmt');
    case 'arr': return line(s.init ? `${s.name} = [${s.init.join(', ')}]` : `${s.name} = [0] * ${s.size}`);
    case 'str': return s.cap !== undefined && s.value === '' ? [] : line(`${s.name} = "${pyStr(s.value)}"`);
    case 'sset': return line(`${s.name} = ${s.from}`);
    case 'fwrite': case 'fseek': return no(NO_BINARY);
    case 'aset': return line(assign(`${s.name}[${py(s.i)}]`, 'int', s.op, s.e));
    case 'astep': return line(stepText(`${s.name}[${py(s.i)}]`, 'int', s.op));
    case 'mat': {
      if (!s.init) return line(`${s.name} = [[0] * ${s.cols} for _ in range(${s.rows})]`);
      const rows = s.init.map(r => `[${r.join(', ')}]`);
      const flat = `[${rows.join(', ')}]`;
      return flat.length > 40 ? [`${ind}${s.name} = [`, ...rows.map(r => `${ind}${I}${r},`), `${ind}]`] : line(`${s.name} = ${flat}`);
    }
    case 'mset': return line(assign(`${s.name}[${py(s.i)}][${py(s.j)}]`, 'int', s.op, s.e));
    case 'mstep': return line(stepText(`${s.name}[${py(s.i)}][${py(s.j)}]`, 'int', s.op));
    case 'box': return line(`${s.name} = [${py(s.init)}]`);
    case 'bset': return line(assign(`${s.name}[0]`, 'int', s.op, s.e));
    case 'ptr': return line(`${s.name} = ${s.to}`);
    case 'dset': return line(assign(`${s.name}[${s.i ? py(s.i) : '0'}]`, 'int', s.op, s.e));
    case 'rset': return line(assign(`${s.name}[0]`, 'int', s.op, s.e));
    case 'rstep': return line(stepText(`${s.name}[0]`, 'int', s.op));
    case 'sdecl': return line(`${s.name} = ${s.st}(${s.init.map(py).join(', ')})`);
    case 'sarr': {
      const items = s.init.map(r => `${s.st}(${r.join(', ')})`);
      const flat = `[${items.join(', ')}]`;
      return flat.length > 40 ? [`${ind}${s.name} = [`, ...items.map(r => `${ind}${I}${r},`), `${ind}]`] : line(`${s.name} = ${flat}`);
    }
    case 'fset': return line(assign(fieldOf(s.o, s.f), 'int', s.op, s.e));
    case 'fstep': return line(stepText(fieldOf(s.o, s.f), 'int', s.op));
    case 'scopy': return line(`${oref(s.to)} = ${newObj(s.st, s.from)}`);
    case 'salias': return line(`${s.name} = ${oref(s.to)}`);
    case 'sswap': {
      const a = `${s.name}[${py(s.i)}]`, b = `${s.name}[${py(s.j)}]`;
      return [`${ind}${s.tmp} = ${a}`, `${ind}${a} = ${b}`, `${ind}${b} = ${s.tmp}`];
    }
    case 'mexec': return line(callPy(s.o, s.m, s.args));
    case 'onew': return line(`${s.name} = ${s.st}(${s.args.map(py).join(', ')})`);
    case 'oset': return line(`${s.name} = ${s.to ?? 'None'}`);
    case 'rarr': return line(`${s.name} = [${s.to.join(', ')}]`);
    // (0.79.0) Atributos que se refieren a objetos y fábricas.
    case 'refset': return line(`self.${PRIV.get(s.f) ?? ''}${s.f} = ${s.to}`);
    case 'lrefadd': return line(`self.${PRIV.get(s.f) ?? ''}${s.f}.append(${s.to})`);
    case 'lreffor': return [`${mkc(s)}${ind}for ${s.x} in self.${PRIV.get(s.f) ?? ''}${s.f}:`, ...block(s.body, ind + I, { before: [], doWhile: false })];
    case 'retnew': return line(`return ${s.st}(${s.args.map(py).join(', ')})`);
    case 'ofact': return line(`${s.name} = ${s.f}(${s.args.map(py).join(', ')})`);
    // Listas (0.77.0)
    case 'list': return line(`${s.name} = [${s.init.join(', ')}]`);
    case 'ladd': return line(s.i ? `${s.name}.insert(${py(s.i)}, ${py(s.e)})` : `${s.name}.append(${py(s.e)})`);
    case 'ldel': return line(`del ${s.name}[${py(s.i)}]`);
    case 'lput': return line(`${s.name}[${py(s.i)}] = ${py(s.e)}`);
    case 'lfor': return [`${mkc(s)}${ind}for ${s.x} in ${s.name}:`, ...block(s.body, ind + I, { before: [], doWhile: false })];
    // Mapas y conjuntos (0.78.0): un dict recorre sus claves en el orden en que se agregaron y un set en ningún
    // orden fijo: sorted las da de menor a mayor, como map y set en C++, TreeMap y TreeSet en Java y BTreeMap en Rust.
    case 'dnew': return line(`${s.name} = {}`);
    case 'dput': return line(`${s.name}[${py(s.key)}] = ${py(s.e)}`);
    case 'dinc': return line(`${s.name}[${py(s.key)}] = ${s.name}.get(${py(s.key)}, 0) + 1`);
    case 'ddel': return line(`del ${s.name}[${py(s.key)}]`);
    case 'dfor': return [`${mkc(s)}${ind}for ${s.kx}, ${s.vx} in sorted(${s.name}.items()):`, ...block(s.body, ind + I, { before: [], doWhile: false })];
    case 'cnew': return line(`${s.name} = ${s.init.length ? `{${s.init.join(', ')}}` : 'set()'}`);
    case 'cadd': return line(`${s.name}.add(${py(s.e)})`);
    case 'cdel': return line(`${s.name}.discard(${py(s.e)})`);
    case 'cfor': return [`${mkc(s)}${ind}for ${s.x} in sorted(${s.name}):`, ...block(s.body, ind + I, { before: [], doWhile: false })];
    case 'pdecl': return line(`${s.name} = ${s.init ? pyP(s.init) : 'None'}`);
    case 'pset': return line(`${s.name} = ${pyP(s.e)}`);
    case 'lset': return line(`${pyP(s.p)}.${s.f} = ${pyP(s.e)}`);
    case 'nset': return line(assign(`${pyP(s.p)}.${s.f}`, 'int', s.op, s.e));
    case 'free': return [];
    // Excepciones (0.75.0): raise, try / except / finally; «as e» solo si se usa el mensaje.
    case 'throw': return line(`raise ${s.ex}()`);
    case 'rethrow': return line('raise');
    case 'pexc': return line(s.pre ? `print(f"${pyStr(s.pre).replace(/[{}]/g, m => m + m)}{${s.v}}")` : `print(${s.v})`);
    case 'try': return [
      `${ind}try:`, ...block(s.body, ind + I, loop),
      ...s.catches.flatMap(c => [`${mk(c)}${ind}except ${c.ex ?? 'Exception'}${readsExc(c.body, c.v) ? ` as ${c.v}` : ''}:`, ...block(c.body, ind + I, loop)]),
      ...(s.fin ? [`${mk(s.fin)}${ind}finally:`, ...block(s.fin, ind + I, loop)] : []),
    ];
  }
}

/** ¿Hay un break de este switch que no sea la última instrucción de un caso? (en un ciclo interno no cuenta) */
function midBreak(body: Stmt[]): boolean {
  return body.some(s => s.k === 'break' || (s.k === 'if' && (midBreak(s.then) || midBreak(s.els ?? []))));
}

/** switch sin caídas entre casos → match (Python 3.10). Con caídas no hay equivalente directo. */
function matchStmt(s: Extract<Stmt, { k: 'switch' }>, ind: string, loop: Loop | null): string[] {
  // Los casos vacíos comparten el cuerpo del siguiente (case 1: case 2: …).
  const groups: { labels: number[]; dflt: boolean; body: Stmt[] }[] = [];
  let pend: number[] = [], pendDflt = false;
  s.cases.forEach((c, k) => {
    pend.push(...c.labels); pendDflt ||= !!c.dflt;
    if (!c.body.length && k < s.cases.length - 1) return;
    const last = k === s.cases.length - 1;
    let body = c.body;
    if (body.length && body[body.length - 1].k === 'break') body = body.slice(0, -1);
    else if (!last && !ends(body)) no('tiene un switch en el que un caso sigue con el siguiente (sin break), y Python no lo permite');
    if (midBreak(body)) no('tiene un break en medio de un caso del switch');
    groups.push({ labels: pend, dflt: pendDflt, body });
    pend = []; pendDflt = false;
  });
  // El caso por defecto va al final (en Python, case _ tiene que ser el último).
  groups.sort((x, y) => Number(x.dflt) - Number(y.dflt));
  const out = [`${ind}match ${py(s.e)}:`];
  for (const g of groups) out.push(`${ind}${I}case ${g.dflt ? '_' : g.labels.join(' | ')}:`, ...block(g.body, ind + I + I, loop));
  return out;
}

const params = (f: Func, self = false) => [...(self ? ['self'] : []), ...f.params.map((p: Param) => p.name)].join(', ');

/** El constructor como __init__: es una copia, así que lleva la marca del rastreo del original. */
function initOf(f: Func): Func { const g = { ...f, name: '__init__' }; markAs(g, f, false); return g; }

function funcLines(f: Func, ind: string, self = false): string[] {
  const saved = ENV;
  ENV = funcTypes(f);
  const out = [`${mk(f)}${ind}def ${f.name}(${params(f, self)}):`, ...block(f.body, ind + I, null)];
  ENV = saved;
  return out;
}
/** Método abstracto (0.74.0): @abstractmethod y un cuerpo vacío (pass). */
const absLines = (m: Func) => [`${I}@abstractmethod`, `${mk(m)}${I}def ${m.name}(${params(m, true)}):`, `${I}${I}pass`];
function classLines(d: StructDef): string[] {
  // Con métodos abstractos (o una interfaz), la clase hereda de ABC; una interfaz no tiene __init__.
  const abc = !d.base && (d.iface || (d.methods ?? []).some(m => m.abs));
  // (0.85.0) Las listas de referencias empiezan vacías: self.__obs = [] al principio de __init__.
  const init0 = d.ctor ? funcLines(initOf(d.ctor), I, true) : [];
  if (init0.length && d.lrefs?.length) init0.splice(1, 0, ...d.lrefs.map(x => `${I}${I}self.${PRIV.get(x.name) ?? ''}${x.name} = []`));
  const init = d.ctor ? init0 : d.iface || (!d.fields.length && !d.links) ? [] : [
    `${I}def __init__(self, ${[...d.fields, ...(d.links ?? [])].join(', ')}):`,
    ...[...d.fields, ...(d.links ?? [])].map(f => `${I}${I}self.${f} = ${f}`)];
  const ms = (d.methods ?? []).flatMap(m => ['', ...(m.abs ? absLines(m) : funcLines(m, I, true))]);
  return [
    `class ${d.name}${d.base ? `(${d.base})` : abc ? '(ABC)' : ''}:`,
    ...init, ...(init.length ? ms : ms.slice(1)),
    ...(init.length || ms.length ? [] : [`${I}pass`]),
    '', '',
  ];
}

const has = (x: unknown, pred: (o: Record<string, unknown>) => boolean): boolean => {
  if (!x || typeof x !== 'object') return false;
  if (Array.isArray(x)) return x.some(y => has(y, pred));
  const o = x as Record<string, unknown>;
  return pred(o) || Object.values(o).some(y => has(y, pred));
};

/** Programa completo en Python: clases, funciones y después las instrucciones de main. Lanza NoPython si no tiene equivalente. */
export function emitPython(p: Program, full = true): string {
  STRV_PY = strVars(p);
  STRUCTS = new Map((p.structs ?? []).map(d => [d.name, d]));
  // Atributos privados (self.__x) y, con herencia (0.71.0), protegidos (self._x), según la clase que los declara.
  PRIV = new Map((p.structs ?? []).filter(d => d.priv || d.prot).flatMap(d => [...ownFields(d, STRUCTS), ...(d.refs ?? []).map(x => x.name), ...(d.lrefs ?? []).map(x => x.name)].map(f => [f, d.priv ? '__' : '_'] as [string, string])));
  // Clases de excepción (0.75.0): heredan de Exception (o de otra de ellas) y su mensaje es __str__.
  const excs = (p.excs ?? []).flatMap(x => [`class ${x.name}(${x.base ?? 'Exception'}):`, `${I}def __str__(self):`, `${I}${I}return "${pyStr(x.msg)}"`, '', '']);
  const classes = [...excs, ...(p.structs ?? []).flatMap(classLines)];
  const funcs = p.funcs.flatMap(f => [...funcLines(f, ''), '', '']);
  ENV = declTypes(p.main);
  const main = block(p.main, '', null);
  if (!full) return main.join('\n');
  const note: string[] = [];
  if (has(p, o => o.k === 'box' || o.t === 'int&')) note.push('# Python no tiene apuntadores ni paso por referencia de un int: la variable que se', '# comparte se guarda en una lista de 1 elemento y se usa como a[0].');
  if (has(p, o => o.k === 'free')) note.push('# Python libera solo la memoria de un nodo cuando ya nada lo apunta: no hay free.');
  if (has(p, o => o.k === 'salias' || o.k === 'scopy' || o.k === 'sval' || o.t === 'S&')) {
    const st = concreteOf(p.structs!);
    note.push(`# En Python un objeto se maneja por referencia: q = p no lo copia (q y p son el mismo`, st.ctor ? `# objeto). Otro objeto se crea llamando al constructor: ${st.name}(...).` : `# objeto). Una copia se crea con ${st.name}(${st.fields.map(f => `p.${f}`).join(', ')}).`);
  }
  const pr = (p.structs ?? []).find(d => d.prot);
  if (pr) note.push(`# Un guion bajo (_${ownFields(pr, STRUCTS)[0]}) indica que el atributo es protegido: lo usan la clase y sus hijas.`, '# Python no lo impide (es una costumbre); dos guiones bajos (__x) le cambian el nombre', '# dentro de su clase, y ni las hijas lo ven con ese nombre.');
  const pv = (p.structs ?? []).find(d => d.priv && !d.base && !(p.structs ?? []).some(x => x.base === d.name));
  if (pv) note.push(`# En Python nada es privado del todo: __${pv.fields[0]} solo cambia de nombre (por dentro es`, `# _${pv.name}__${pv.fields[0]}) para que no se use por accidente fuera de la clase. Otra forma de`, '# validar al asignar es @property.');
  // Clases abstractas e interfaces (0.74.0): ABC y abstractmethod, del módulo abc.
  const abs = (p.structs ?? []).some(d => d.iface || (d.methods ?? []).some(m => m.abs));
  if (abs) note.push('# Una clase que hereda de ABC y tiene metodos con @abstractmethod es abstracta: crear un objeto', '# de ella, o de una hija que no los implementa todos, da TypeError.');
  const imports = abs ? ['from abc import ABC, abstractmethod', ''] : [];
  return [...imports, ...note, ...(note.length ? [''] : []), ...classes, ...funcs, ...main].join('\n').replace(/\n{3,}$/, '\n');
}
