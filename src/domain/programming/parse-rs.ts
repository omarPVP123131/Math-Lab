// Lectura del código en Rust que escribe el alumno (Escritura de programas, desde 0.30.0): un subconjunto
// de Rust que produce el mismo árbol de lang.ts, para ejecutarlo con el intérprete. Admite funciones con
// parámetros i32, bool, &[i32] y &mut [i32]; let y let mut (también sin valor inicial y con sombreado),
// arreglos [0; N], [1, 2, 3] y vec![0; n]; if/else (también como valor: let x = if c { a } else { b };),
// while, loop, for sobre un rango (a..b, a..=b, .rev(), .step_by(k)) o sobre los elementos de un arreglo,
// break, continue, return y la expresión final de la función sin return; llamadas (también recursivas),
// abs, max, min, len, swap, i32::MAX e i32::MIN, y print!/println! con {} y {nombre}.
//
// Como el compilador, revisa que las condiciones sean bool, que no se mezclen i32 y bool, que una variable
// que cambia se declare con let mut y que un arreglo que se modifica se reciba como &mut [i32] y se pase con
// &mut a. La división entera y el residuo truncan hacia cero, como en C: se ejecuta con las reglas de C.
//
// Desde 0.32.0, cadenas como parámetros (&str, solo se leen): s.len(), s.as_bytes()[i] (un u8, que se compara
// con b'a'), let b = s.as_bytes(), for c in s.chars(), for b in s.bytes(), parámetros y variables char,
// "aeiou".contains(c), as i32, as u8, as char (de un u8) y los métodos de char y u8 (is_ascii_digit,
// is_alphabetic, to_ascii_uppercase…). Como el compilador, no deja mezclar char, u8 e i32.
import { at, bin, call, cast, ch, exec, fn, int, neg, not, print, ret, set, aset, arr, type BinOp, type Expr, type Func, type Stmt, type ParamTy } from './lang';
import { CodeError, charFn, pure, type Parsed } from './parse';

interface Tok { t: 'id' | 'num' | 'str' | 'chr' | 'byte' | 'op' | 'eof'; v: string; line: number; col: number }

const OPS = ['..=', '...', '<<=', '>>=', '..', '->', '=>', '::', '+=', '-=', '*=', '/=', '%=', '==', '!=', '<=', '>=', '&&', '||', '<<', '>>',
  '+', '-', '*', '/', '%', '=', '<', '>', '!', '(', ')', '{', '}', '[', ']', ';', ',', '.', '&', '?', ':', '|', '^', '~', '#', '@', '$'];

function tokenize(src: string): Tok[] {
  const toks: Tok[] = [];
  let i = 0, line = 1, col = 1;
  const adv = (n: number) => { for (let k = 0; k < n; k++) { if (src[i] === '\n') { line++; col = 1; } else col++; i++; } };
  const unesc = (s: string, l: number, c: number) => s.replace(/\\(.)/g, (_, x: string) => {
    const m: Record<string, string> = { n: '\n', '\\': '\\', '"': '"', "'": "'" };
    if (!(x in m)) throw new CodeError(x === 't' ? 'el tabulador \\t no se admite: usa espacios' : `secuencia de escape no admitida: \\${x} (solo \\n, \\\\, \\" y \\')`, l, c);
    return m[x];
  });
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) { adv(1); continue; }
    if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') adv(1); continue; }
    const l = line, c = col;
    if (src.startsWith('/*', i)) {
      // En Rust los comentarios /* */ se pueden anidar.
      let depth = 0;
      do {
        if (i >= src.length) throw new CodeError('comentario /* sin cerrar', l, c);
        if (src.startsWith('/*', i)) { depth++; adv(2); } else if (src.startsWith('*/', i)) { depth--; adv(2); } else adv(1);
      } while (depth > 0);
      continue;
    }
    if (/[0-9]/.test(ch)) {
      const m = /^[0-9][0-9_]*(\.[0-9][0-9_]*)?([eE][-+]?[0-9]+)?[a-zA-Z0-9_]*/.exec(src.slice(i))![0];
      const digits = m.replace(/(i32|i64|u32|u64|usize|isize|u8)$/, '').replace(/_/g, '');
      if (/[.eE]/.test(m.replace(/(i32|i64|u32|u64|usize|isize|u8)$/, '')) || /f(32|64)$/.test(m)) throw new CodeError(`${m}: en estos ejercicios solo se usan números enteros`, l, c);
      if (!/^[0-9]+$/.test(digits)) throw new CodeError(`número no válido: ${m}`, l, c);
      // 0..n: el punto no es decimal.
      toks.push({ t: 'num', v: String(BigInt(digits)), line: l, col: c }); adv(m.length); continue;
    }
    if (src.startsWith("b'", i)) {
      // b'a': el byte (u8) del carácter.
      const m = /^b'(\\.|[^'\\\n])'/.exec(src.slice(i));
      if (!m) throw new CodeError("byte mal escrito: se escribe b'a'", l, c);
      toks.push({ t: 'byte', v: unesc(m[1], l, c), line: l, col: c }); adv(m[0].length); continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i))![0];
      toks.push({ t: 'id', v: m, line: l, col: c }); adv(m.length); continue;
    }
    if (ch === '"') {
      let j = i + 1;
      while (j < src.length && src[j] !== '"' && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1;
      if (src[j] !== '"') throw new CodeError('cadena sin cerrar: falta la comilla "', l, c);
      const raw = src.slice(i + 1, j);
      if (/[^\x20-\x7e]/.test(raw)) throw new CodeError('las cadenas solo pueden tener caracteres ASCII (sin acentos ni ñ)', l, c);
      toks.push({ t: 'str', v: unesc(raw, l, c), line: l, col: c }); adv(j + 1 - i); continue;
    }
    if (ch === "'") {
      const m = /^'(\\.|[^'\\\n])'/.exec(src.slice(i));
      if (!m) throw new CodeError("carácter mal escrito: se escribe entre comillas simples, como '*'", l, c);
      toks.push({ t: 'chr', v: unesc(m[1], l, c), line: l, col: c }); adv(m[0].length); continue;
    }
    // Un número seguido de .. (0..n) no debe leerse como decimal: ya se resolvió arriba con la expresión regular.
    const op = OPS.find(o => src.startsWith(o, i));
    if (!op) throw new CodeError(`carácter inesperado: ${ch}`, l, c);
    toks.push({ t: 'op', v: op, line: l, col: c }); adv(op.length);
  }
  toks.push({ t: 'eof', v: '', line, col });
  return toks;
}

/** 'str': texto para imprimir; 'text': una cadena &str; 'bytes': s.as_bytes(); 'char' y 'u8': un carácter. */
type T = 'int' | 'bool' | 'arr' | 'void' | 'str' | 'text' | 'bytes' | 'char' | 'u8' | 'mat';
type Scalar = 'int' | 'bool' | 'char' | 'u8';
const RN: Record<string, string> = { int: 'i32', bool: 'bool', char: 'char', u8: 'u8' };
/** Métodos de char (y los is_ascii_*, to_ascii_* también de u8). */
const CHAR_RS: Record<string, string> = {
  is_ascii_digit: 'digit', is_alphabetic: 'alpha', is_ascii_alphabetic: 'alpha', is_alphanumeric: 'alnum', is_ascii_alphanumeric: 'alnum',
  is_uppercase: 'upper', is_ascii_uppercase: 'upper', is_lowercase: 'lower', is_ascii_lowercase: 'lower', is_whitespace: 'space', is_ascii_whitespace: 'space',
  to_ascii_uppercase: 'toupper', to_ascii_lowercase: 'tolower',
};
/** Segmento de una impresión: texto, un valor o una cadena repetida ("*".repeat(n)). */
type Seg = { lit: string } | { e: Expr } | { rep: string; n: Expr };
interface E { e: Expr; t: T; tok: Tok; name?: string; lv?: 'var' | 'idx'; str?: string; rep?: { s: string; n: Expr }; borrow?: 'ref' | 'mut' }
interface Sig { name: string; ret: 'int' | 'bool' | 'void'; params: { t: 'int' | 'bool' | 'arr' | 'str' | 'char' | 'mat'; name: string; mut: boolean; cols?: number }[]; tok: Tok }
interface FnInfo { loops: boolean; calls: Set<string> }
/** Variable visible: nombre interno (único en la función), tipo y si se puede modificar. */
interface Var { id: string; t: 'int' | 'bool' | 'arr' | 'text' | 'bytes' | 'char' | 'u8' | 'mat'; mut: boolean; slice?: boolean; init: boolean; of?: string }
/** Bloque que puede terminar en un valor (la expresión final sin ;). */
interface TBlock { stmts: Stmt[]; val?: E | TIf }
interface TIf { c: E; then: TBlock; els?: TBlock; tok: Tok }

const BUILTIN: Record<string, Func> = {
  __abs: fn('__abs', 'int', [['int', 'x']], [{ k: 'if', c: bin('<', { k: 'var', name: 'x' }, int(0)), then: [ret(neg({ k: 'var', name: 'x' }))] }, ret({ k: 'var', name: 'x' })]),
  __max: fn('__max', 'int', [['int', 'x'], ['int', 'y']], [{ k: 'if', c: bin('>', { k: 'var', name: 'x' }, { k: 'var', name: 'y' }), then: [ret({ k: 'var', name: 'x' })] }, ret({ k: 'var', name: 'y' })]),
  __min: fn('__min', 'int', [['int', 'x'], ['int', 'y']], [{ k: 'if', c: bin('<', { k: 'var', name: 'x' }, { k: 'var', name: 'y' }), then: [ret({ k: 'var', name: 'x' })] }, ret({ k: 'var', name: 'y' })]),
};
const INT_TYPES = new Set(['i32']);
const OTHER_INTS = new Set(['i64', 'i128', 'i16', 'i8', 'u8', 'u16', 'u32', 'u64', 'u128', 'usize', 'isize']);
const NO_TYPES: Record<string, string> = {
  f32: 'en estos ejercicios todo es entero (i32)', f64: 'en estos ejercicios todo es entero (i32)',
  String: 'en estos ejercicios no se usan variables de texto: imprime cada parte con print!', str: 'en estos ejercicios no se usan variables de texto: imprime cada parte con print!',
  char: 'en estos ejercicios no se usan variables char: imprime el texto con print!', Vec: 'recibe el arreglo como &[i32] (o &mut [i32] si lo modificas)',
};
const BAD_STMT: Record<string, string> = {
  match: 'match no se admite en este editor: usa if y else if',
  struct: 'en estos ejercicios solo se escriben funciones (sin struct)', impl: 'en estos ejercicios solo se escriben funciones (sin impl)',
  enum: 'en estos ejercicios solo se escriben funciones (sin enum)', const: 'const no se admite: escribe el número o usa let',
  static: 'static no se admite: usa variables locales', unsafe: 'unsafe no se admite', mod: 'mod no se admite: escribe las funciones directamente',
  trait: 'en estos ejercicios solo se escriben funciones (sin trait)',
};

export function parseRust(src: string): Parsed {
  const toks = tokenize(src);
  let p = 0;
  const peek = (k = 0) => toks[Math.min(p + k, toks.length - 1)];
  const next = () => toks[p++];
  const is = (v: string, k = 0) => { const t = peek(k); return (t.t === 'op' || t.t === 'id') && t.v === v; };
  const fail = (m: string, t: Tok = peek()): never => { throw new CodeError(m, t.line, t.col); };
  const what = (t: Tok) => (t.t === 'eof' ? 'el final del código' : t.t === 'str' ? 'una cadena' : `«${t.v}»`);
  const expect = (v: string, why = '') => { if (!is(v)) fail(`se esperaba «${v}»${why} y hay ${what(peek())}`); return next(); };
  const ident = (why: string) => { const t = peek(); if (t.t !== 'id') fail(`se esperaba ${why} y hay ${what(t)}`); return next().v; };
  const imported = new Set<string>();

  // ── 1. Firmas ──
  interface Def { sig: Sig; body: number }
  const defs: Def[] = [];
  const skipBlock = () => {
    const open = expect('{');
    let depth = 1;
    while (depth > 0) {
      const t = next();
      if (t.t === 'eof') fail('falta cerrar una llave «}»', open);
      if (t.t === 'op' && t.v === '{') depth++;
      if (t.t === 'op' && t.v === '}') depth--;
    }
  };
  const badType = (t: Tok): never => {
    if (OTHER_INTS.has(t.v)) return fail(`${t.v}: en estos ejercicios los enteros son i32`, t);
    if (t.v in NO_TYPES) return fail(`${t.v}: ${NO_TYPES[t.v]}`, t);
    return fail(`se esperaba un tipo (i32, bool, &[i32] o &mut [i32]) y hay ${what(t)}`, t);
  };
  /** Tipo de un parámetro: i32, bool, &[i32] o &mut [i32]. */
  const paramType = (): { t: Sig['params'][number]['t']; mut: boolean; cols?: number } => {
    if (is('&')) {
      next();
      const mut = is('mut') ? (next(), true) : false;
      if (is('str') || is('String')) {
        if (mut) fail('en estos ejercicios la cadena solo se lee: recíbela como &str');
        next(); return { t: 'str', mut: false };
      }
      if (is('Vec')) fail(is('Vec', 2) ? 'recibe la matriz como &[[i32; C]] (o &mut [[i32; C]]), con el número de columnas C' : 'recibe el arreglo como &[i32] (o &mut [i32]), no como &Vec<i32>');
      expect('[', ' (un arreglo se recibe como &[i32] o &mut [i32])');
      if (is('Vec')) fail('recibe la matriz como &[[i32; C]] (o &mut [[i32; C]]), con el número de columnas C');
      if (is('[')) {
        // Matriz: &[[i32; C]], un arreglo de renglones de C columnas.
        next();
        const et = peek(); if (!is('i32')) badType(et); next();
        expect(';', ' y el número de columnas: &[[i32; 3]]');
        const ct = peek(); if (ct.t !== 'num') fail('el número de columnas es un número: &[[i32; 3]]', ct);
        next(); expect(']'); 
        if (is(';')) fail('el parámetro no lleva el número de renglones: &[[i32; C]] recibe una matriz con cualquier número de renglones');
        expect(']');
        return { t: 'mat', mut, cols: Number(ct.v.replace(/\D+$/, '')) };
      }
      const et = peek(); if (!is('i32')) badType(et); next();
      if (is(';')) fail('el parámetro no lleva tamaño: &[i32] recibe un arreglo de cualquier longitud');
      expect(']');
      return { t: 'arr', mut };
    }
    if (is('[')) fail('un arreglo se recibe por referencia: &[i32] (o &mut [i32] si la función lo modifica)');
    const t = peek();
    if (INT_TYPES.has(t.v)) { next(); return { t: 'int', mut: false }; }
    if (t.v === 'bool') { next(); return { t: 'bool', mut: false }; }
    if (t.v === 'char') { next(); return { t: 'char', mut: false }; }
    if (t.v === 'String' || t.v === 'str') fail('la cadena se recibe como &str');
    return badType(t);
  };
  const retType = (): Sig['ret'] => {
    if (!is('->')) return 'void';
    next();
    if (is('(') && is(')', 1)) { next(); next(); return 'void'; }
    const t = peek();
    if (INT_TYPES.has(t.v)) { next(); return 'int'; }
    if (t.v === 'bool') { next(); return 'bool'; }
    if (is('&') || is('[') || is('Vec')) fail('una función no puede devolver un arreglo en estos ejercicios');
    return badType(t);
  };
  const skipAttr = () => { next(); if (is('!')) next(); expect('['); let d = 1; while (d > 0) { const t = next(); if (t.t === 'eof') fail('falta «]»'); if (t.v === '[') d++; if (t.v === ']') d--; } };
  while (peek().t !== 'eof') {
    if (is('#')) { skipAttr(); continue; }
    if (is('use')) {
      next();
      const start = p;
      while (!is(';')) { if (peek().t === 'eof') fail('falta «;» al final de use'); next(); }
      const text = toks.slice(start, p).map(t => t.v).join('');
      next();
      for (const f of ['max', 'min']) if (new RegExp(`^std::cmp::(${f}|\\{.*\\b${f}\\b.*\\})$`).test(text)) imported.add(f);
      continue;
    }
    if (is('pub')) next();
    if (peek().t === 'id' && peek().v in BAD_STMT && BAD_STMT[peek().v]) fail(BAD_STMT[peek().v]);
    if (!is('fn')) fail(`se esperaba fn (fuera de una función solo puede haber funciones) y hay ${what(peek())}`);
    const t0 = next();
    const nameTok = peek();
    const name = ident('el nombre de la función');
    if (name === 'main') {
      // main no se ejecuta: las pruebas llaman directamente a la función pedida.
      expect('('); expect(')', ': main no recibe parámetros'); if (is('->')) fail('main no devuelve nada en estos ejercicios');
      skipBlock(); continue;
    }
    if (is('<')) fail('las funciones genéricas no se admiten', peek());
    expect('(', ` después de ${name}`);
    const params: Sig['params'] = [];
    while (!is(')')) {
      if (params.length) { expect(',', ' entre parámetros'); if (is(')')) break; }
      const pt0 = peek();
      const mut = is('mut') ? (next(), true) : false;
      const pn = ident('el nombre del parámetro');
      expect(':', ` después de ${pn} (cada parámetro lleva su tipo: ${pn}: i32)`);
      const ty = paramType();
      if (mut && ty.t === 'arr') fail(`mut va dentro del tipo: ${pn}: &mut [i32]`, pt0);
      if (mut && ty.t === 'mat') fail(`mut va dentro del tipo: ${pn}: &mut [[i32; ${ty.cols}]]`, pt0);
      if (mut && ty.t === 'str') fail(`la cadena solo se lee: ${pn}: &str, sin mut`, pt0);
      if (params.some(x => x.name === pn)) fail(`el parámetro ${pn} está repetido`, pt0);
      params.push({ t: ty.t, name: pn, mut: ty.t === 'arr' || ty.t === 'mat' ? ty.mut : mut, ...(ty.cols ? { cols: ty.cols } : {}) });
    }
    expect(')');
    const ret0 = retType();
    if (is('where')) fail('where no se admite');
    if (!is('{')) fail('se esperaba «{» con el cuerpo de la función');
    if (defs.some(d => d.sig.name === name)) fail(`la función ${name} está definida dos veces`, nameTok);
    defs.push({ sig: { name, ret: ret0, params, tok: t0 }, body: p });
    skipBlock();
  }
  if (!defs.length) fail('no hay ninguna función: escribe la función que pide el enunciado', toks[0]);
  const sigs = new Map(defs.map(d => [d.sig.name, d.sig]));

  // ── 2. Cuerpos ──
  const used = new Set<string>();
  const info = new Map<string, FnInfo>();
  let cur: Sig, curInfo: FnInfo;
  let scopes: Map<string, Var>[] = [];
  let names = new Set<string>();
  let locals: string[] = [];
  let charLocals: string[] = [];
  let temps = 0;
  let loopDepth = 0;
  const lookup = (name: string) => { for (let k = scopes.length - 1; k >= 0; k--) { const x = scopes[k].get(name); if (x) return x; } return undefined; };
  /** Nombre interno único en la función (para el sombreado: let x = …; let x = …;). */
  const fresh = (name: string) => { let id = name, k = 2; while (names.has(id)) id = `${name}_${k++}`; names.add(id); return id; };
  const declare = (name: string, t: Var['t'], mut: boolean, tok: Tok, init: boolean): Var => {
    if (sigs.has(name)) fail(`${name} ya es el nombre de una función`, tok);
    if (name === '_') fail('usa un nombre para la variable', tok);
    const x: Var = { id: fresh(name), t, mut, init };
    if (t === 'char') charLocals.push(x.id);
    else if (t !== 'arr' && t !== 'bytes' && t !== 'text') locals.push(x.id);
    scopes[scopes.length - 1].set(name, x);
    return x;
  };
  const tmp = (base: string) => { const id = `__${base}${temps++}`; names.add(id); locals.push(id); return id; };

  const notValue = (x: E) => x.t === 'arr' || x.t === 'void' || x.t === 'str' || x.t === 'text' || x.t === 'bytes' || x.t === 'mat';
  const needBool = (x: E, where: string) => {
    if (notValue(x)) bad(x);
    if (x.t !== 'bool') fail(`en Rust ${where} debe ser bool (por ejemplo, x != 0)`, x.tok);
  };
  const needInt = (x: E, where: string) => {
    if (notValue(x)) bad(x);
    if (x.t === 'bool') fail(`en Rust ${where} no puede ser bool`, x.tok);
    if (x.t === 'char') fail(`en Rust un char no es un número (${where}): para su código usa ${x.name && !x.name.includes('(') ? x.name : 'c'} as i32`, x.tok);
    if (x.t === 'u8') fail(`${where} debe ser i32 y el valor es u8: conviértelo con as i32 (por ejemplo, b[i] as i32 - b'0' as i32)`, x.tok);
  };
  const bad = (x: E): never => fail(x.t === 'arr' ? `${x.name ?? 'el arreglo'} es un arreglo: usa uno de sus elementos, como ${x.name ?? 'a'}[i]` : x.t === 'mat' ? `${x.name} es una matriz: usa uno de sus elementos, como ${x.name}[i][j]` : x.t === 'void' ? 'esa función no devuelve un valor'
    : x.t === 'text' ? `${x.name} es una cadena: usa su longitud (${x.name}.len()), sus bytes (${x.name}.as_bytes()[i]) o recórrela con for c in ${x.name}.chars()`
    : x.t === 'bytes' ? `${x.name} son los bytes de una cadena: usa uno, como ${x.name}[i]` : 'una cadena solo puede ir en print! o println!', x.tok);
  const assignable = (target: Scalar, x: E, tok: Tok) => {
    if (notValue(x)) bad(x);
    if (target !== x.t) fail(`se esperaba un ${RN[target]} y el valor es ${RN[x.t]}${x.t === 'char' || x.t === 'u8' ? ' (conviértelo con as)' : ''}`, tok);
  };
  /** s[i] de una cadena como u8: el intérprete guarda el byte como número. */
  const byteAt = (s: string, i: Expr): Expr => cast('int', { k: 'chr', name: s, i });
  const lit = (e: Expr): number | null => (e.k === 'lit' ? Number(e.v.n) : e.k === 'neg' && e.a.k === 'lit' ? -Number(e.a.v.n) : null);

  // Expresiones, de menor a mayor precedencia. Las comparaciones no se encadenan (a < b < c no compila).
  const LEVELS: BinOp[][] = [['||'], ['&&'], ['==', '!=', '<', '<=', '>', '>='], ['+', '-'], ['*', '/', '%']];
  const binary = (level: number): E => {
    if (level === LEVELS.length) return castExpr();
    let a = binary(level + 1);
    let compared = false;
    for (;;) {
      const t = peek();
      if (t.t === 'op' && ['|', '^', '&', '<<', '>>'].includes(t.v) && level === 2) fail(`el operador ${t.v} trabaja con bits; para «y» y «o» lógicos usa && y ||`, t);
      if (t.t !== 'op' || !LEVELS[level].includes(t.v as BinOp)) break;
      next();
      const op = t.v as BinOp;
      if (level === 2 && compared) fail('en Rust las comparaciones no se encadenan: escribe a < b && b < c', t);
      const b = binary(level + 1);
      if (op === '&&' || op === '||') { needBool(a, `cada lado de ${op}`); needBool(b, `cada lado de ${op}`); a = { e: bin(op, a.e, b.e), t: 'bool', tok: t }; continue; }
      if (level === 2) {
        compared = true;
        if (a.t === 'arr' || b.t === 'arr' || a.t === 'mat' || b.t === 'mat') fail('no se comparan arreglos completos: compara sus elementos', t);
        if (notValue(a) || notValue(b)) bad(notValue(a) ? a : b);
        if (a.t !== b.t) fail(`en Rust no se compara un ${RN[a.t]} con un ${RN[b.t]}${(a.t === 'u8' && b.t === 'char') || (a.t === 'char' && b.t === 'u8') ? ": un u8 se compara con b'a' y un char con 'a'" : a.t === 'char' || b.t === 'char' || a.t === 'u8' || b.t === 'u8' ? ' (conviértelo con as i32)' : ''}`, t);
        if (a.t === 'bool' && op !== '==' && op !== '!=') fail('los bool solo se comparan con == y !=', t);
        a = { e: bin(op, a.e, b.e), t: 'bool', tok: t }; continue;
      }
      needInt(a, `un operando de ${op}`); needInt(b, `un operando de ${op}`);
      a = { e: bin(op, a.e, b.e), t: 'int', tok: t };
    }
    if (level === 0 && (is('|') || is('^') || is('&') || is('<<') || is('>>'))) fail(`el operador ${peek().v} trabaja con bits; para «y» y «o» lógicos usa && y ||`);
    return a;
  };
  const expr = (): E => binary(0);
  /** x as i32, x as usize: en estos ejercicios todo es entero, así que la conversión no cambia el valor. */
  const castExpr = (): E => {
    let x = unary();
    while (is('as')) {
      next();
      const ty = peek();
      if (ty.v === 'char') {
        if (x.t !== 'u8') fail(x.t === 'char' ? 'ya es un char' : 'en Rust solo un u8 se convierte con as char (un i32, no)', ty);
        next(); x = { e: cast('char', x.e), t: 'char', tok: x.tok }; continue;
      }
      if (ty.v === 'f64' || ty.v === 'f32') fail(`as ${ty.v}: en estos ejercicios todo es entero`, ty);
      if (!INT_TYPES.has(ty.v) && !OTHER_INTS.has(ty.v)) fail(`se esperaba un tipo entero después de as y hay ${what(ty)}`, ty);
      next();
      if (x.t === 'bool') { x = { ...x, t: 'int', lv: undefined }; continue; } // true as i32 = 1 (con lenient, el bool ya es 0 o 1)
      if (x.t === 'char' || x.t === 'u8') {
        // c as i32, c as u8, b as i32: el código del carácter.
        const e = x.t === 'char' ? cast('int', x.e) : x.e;
        x = ty.v === 'u8' ? { e, t: 'u8', tok: x.tok } : { e, t: 'int', tok: x.tok };
        continue;
      }
      needInt(x, 'lo que se convierte con as');
      x = { ...x, lv: undefined, tok: x.tok };
    }
    return x;
  };
  const unary = (): E => {
    const t = peek();
    if (is('-')) {
      next(); const x = unary(); needInt(x, 'el operando de -');
      const n = lit(x.e);
      return { e: n !== null && x.e.k === 'lit' ? int(-n) : neg(x.e), t: 'int', tok: t };
    }
    if (is('!')) {
      next(); const x = unary();
      if (x.t === 'int') fail('en Rust ! sobre un i32 invierte sus bits; para negar una condición, aplícalo a un bool (por ejemplo, !(x == 0) o x != 0)', t);
      needBool(x, 'el operando de !');
      return { e: not(x.e), t: 'bool', tok: t };
    }
    if (is('*')) {
      // *x: el valor de un elemento recorrido con for x in a.iter() (en estos ejercicios es el mismo número).
      next(); const x = unary(); needInt(x, 'el operando de *'); return { ...x, lv: undefined };
    }
    if (is('&')) {
      next(); const mut = is('mut') ? (next(), true) : false;
      const x = unary();
      if (x.t === 'text' && !mut) return x; // &s con s: &str (se convierte solo)
      if (x.t !== 'arr' && x.t !== 'mat') fail('& solo se usa para pasar un arreglo a una función: &a (o &mut a si la función lo modifica)', t);
      if (mut) { const vr = lookup(x.name!); if (vr && !vr.mut && !vr.slice) fail(`para pasar &mut ${x.name}, declara el arreglo con let mut ${x.name}`, t); if (vr?.slice && !vr.mut) fail(x.t === 'mat' ? `${x.name} es de solo lectura: para modificarla, el parámetro debe ser &mut [[i32; …]]` : `${x.name} es &[i32] (de solo lectura): para modificarlo, el parámetro debe ser &mut [i32]`, t); }
      return { ...x, borrow: mut ? 'mut' : 'ref' };
    }
    return postfix();
  };
  const args = (): E[] => {
    expect('(');
    const out: E[] = [];
    while (!is(')')) { if (out.length) { expect(',', ' entre argumentos'); if (is(')')) break; } out.push(expr()); }
    expect(')');
    return out;
  };
  const builtinCall = (b: '__abs' | '__max' | '__min', as: E[], tok: Tok): E => {
    const n = b === '__abs' ? 1 : 2;
    if (as.length !== n) fail(`${b.slice(2)} recibe ${n} ${n === 1 ? 'argumento' : 'argumentos'}`, tok);
    as.forEach(x => needInt(x, 'el argumento'));
    used.add(b);
    return { e: call(b, ...as.map(x => x.e)), t: 'int', tok };
  };
  const callExpr = (name: string, tok: Tok): E => {
    const sig = sigs.get(name);
    if (!sig) {
      if (imported.has(name)) return builtinCall(`__${name}` as '__max' | '__min', args(), tok);
      if (name === 'max' || name === 'min') fail(`${name} no está definida: usa a.${name}(b) o std::cmp::${name}(a, b)`, tok);
      if (name === 'abs') fail('abs no está definida: usa x.abs()', tok);
      fail(`la función ${name} no está definida`, tok);
    }
    const as = args();
    if (as.length !== sig!.params.length) fail(`${name} recibe ${sig!.params.length} ${sig!.params.length === 1 ? 'argumento' : 'argumentos'} y se llama con ${as.length}`, tok);
    as.forEach((x, i) => {
      const q = sig!.params[i];
      if (q.t === 'arr') {
        if (x.t !== 'arr') fail(`el argumento ${i + 1} de ${name} debe ser un arreglo (&${q.mut ? 'mut ' : ''}a)`, x.tok);
        const vr = lookup(x.name!)!;
        if (!x.borrow && !vr.slice) fail(`pasa el arreglo como referencia: &${q.mut ? 'mut ' : ''}${x.name}`, x.tok);
        if (q.mut && !(x.borrow === 'mut' || (vr.slice && !x.borrow && vr.mut))) fail(`${name} modifica el arreglo: pásalo como &mut ${x.name}${vr.slice && !vr.mut ? ` (y recibe ${x.name} como &mut [i32])` : ''}`, x.tok);
      } else if (q.t === 'mat') {
        if (x.t !== 'mat') fail(`el argumento ${i + 1} de ${name} debe ser una matriz (${q.mut ? '&mut ' : ''}m)`, x.tok);
        const vr = lookup(x.name!)!;
        const pc = cur.params.find(z => z.name === x.name)?.cols;
        if (pc && q.cols && pc !== q.cols) fail(`${name} recibe una matriz de ${q.cols} columnas y ${x.name} tiene ${pc}`, x.tok);
        if (q.mut && !(x.borrow === 'mut' || (vr.slice && !x.borrow && vr.mut))) fail(`${name} modifica la matriz: pásala como &mut ${x.name}${vr.slice && !vr.mut ? ` (y recibe ${x.name} como &mut [[i32; …]])` : ''}`, x.tok);
      } else if (q.t === 'str') { if (x.t !== 'text') fail(`el argumento ${i + 1} de ${name} debe ser una cadena (&str)`, x.tok); }
      else assignable(q.t, x, x.tok);
    });
    curInfo.calls.add(name);
    return { e: call(name, ...as.map(x => x.e)), t: sig!.ret === 'void' ? 'void' : sig!.ret, tok };
  };
  /** std::cmp::max(a, b), i32::abs(x), i32::MAX. */
  const pathExpr = (first: string, tok: Tok): E => {
    const parts = [first];
    while (is('::')) { next(); parts.push(ident('un nombre después de ::')); }
    const path = parts.join('::');
    if (path === 'i32::MAX') return { e: int(2147483647), t: 'int', tok };
    if (path === 'i32::MIN') return { e: int(-2147483648), t: 'int', tok };
    const f = parts[parts.length - 1];
    if (['std::cmp::max', 'cmp::max', 'i32::max'].includes(path)) return builtinCall('__max', args(), tok);
    if (['std::cmp::min', 'cmp::min', 'i32::min'].includes(path)) return builtinCall('__min', args(), tok);
    if (path === 'i32::abs') return builtinCall('__abs', args(), tok);
    if (path === 'i32::pow' || f === 'pow') fail('pow no se admite: calcula la potencia con un ciclo', tok);
    if (parts[0] === 'Vec' || parts[0] === 'String') fail(`${path} no se admite: usa un arreglo como [0; 10] o vec![0; n]`, tok);
    return fail(`${path} no se admite (solo std::cmp::max, std::cmp::min, i32::abs, i32::MAX e i32::MIN)`, tok);
  };
  const METHODS_NO: Record<string, string> = {
    pow: 'pow no se admite: calcula la potencia con un ciclo', iter: 'iter() solo se usa en un for: for x in a.iter()',
    sort: 'sort no se admite: ordena con ciclos', reverse: 'reverse no se admite: invierte el arreglo con un ciclo',
    push: 'push no se admite: crea el arreglo con su tamaño, como vec![0; n]', to_string: 'to_string no se admite: imprime el número con {}',
    clone: 'clone no se admite en estos ejercicios', sum: 'sum no se admite: suma los elementos con un ciclo',
    contains: 'contains no se admite: búscalo con un ciclo', signum: 'signum no se admite: compáralo con 0',
    unwrap: 'unwrap no se admite', checked_add: 'en estos ejercicios no se usan las operaciones checked_*',
  };
  const postfix = (): E => {
    let x = primary();
    while (is('.')) {
      const dot = next();
      const m = ident('un método después de «.»');
      if (x.t === 'text' || x.t === 'bytes') { x = textMethod(x, m, dot); continue; }
      if (x.t === 'char' || x.t === 'u8') {
        if (m === 'to_digit') fail("to_digit devuelve un Option: usa c as i32 - '0' as i32", dot);
        if (m === 'to_uppercase' || m === 'to_lowercase') fail(`${m} devuelve un iterador: usa ${m.replace('to_', 'to_ascii_')}()`, dot);
        const kind = CHAR_RS[m];
        if (!kind || (x.t === 'u8' && !/^(is|to)_ascii_/.test(m))) fail(`el método ${m} no se admite con un ${RN[x.t]} (sí ${Object.keys(CHAR_RS).filter(k => x.t === 'char' || /^(is|to)_ascii_/.test(k)).join(', ')})`, dot);
        expect('('); expect(')', ` después de ${m}(`);
        if (!pure(x.e)) fail(`a ${m}() se le aplica una variable o un carácter de la cadena, sin llamadas`, x.tok);
        const r = charFn(kind, x.e);
        x = r.bool ? { e: r.e, t: 'bool', tok: x.tok } : x.t === 'char' ? { e: cast('char', r.e), t: 'char', tok: x.tok } : { e: r.e, t: 'u8', tok: x.tok };
        continue;
      }
      if (m === 'contains' && x.t === 'str' && x.e.k === 'lit' && x.str) {
        // "aeiou".contains(c)  →  c == 'a' || c == 'e' || …
        const as = args();
        if (as.length !== 1 || as[0].t !== 'char') fail('contains recibe un char: "aeiou".contains(c)', dot);
        if (!pure(as[0].e)) fail('a contains pásale una variable o un carácter, sin llamadas', as[0].tok);
        const cs = [...new Set(x.str)];
        x = { e: cs.map(c => bin('==', as[0].e, ch(c))).reduce((a, b) => bin('||', a, b)), t: 'bool', tok: x.tok };
        continue;
      }
      if (m === 'len') {
        expect('('); expect(')');
        if (x.t !== 'arr' && x.t !== 'mat') fail(`${x.name ?? 'eso'} no es un arreglo: len() mide un arreglo`, dot);
        x = { e: { k: 'alen', name: lookup(x.name!)!.id }, t: 'int', tok: x.tok };
        continue;
      }
      if (m === 'abs' || m === 'max' || m === 'min') {
        if (x.t === 'arr' || x.t === 'mat') fail(`${m} no se aplica a un arreglo: recórrelo con un ciclo`, dot);
        const as = args();
        x = builtinCall(`__${m}`, [x, ...as], dot);
        continue;
      }
      if (m === 'repeat') {
        if (x.str === undefined || x.e.k !== 'lit' || x.t !== 'str') fail('repeat se aplica a una cadena entre comillas, como "*".repeat(n)', dot);
        const as = args();
        if (as.length !== 1) fail('repeat recibe cuántas veces se repite: "*".repeat(n)', dot);
        needInt(as[0], 'el argumento de repeat');
        x = { e: int(0), t: 'str', tok: x.tok, rep: { s: x.str!, n: as[0].e } };
        continue;
      }
      if (m === 'swap') fail('swap es una instrucción: a.swap(i, j);', dot);
      fail(METHODS_NO[m] ?? `el método ${m} no se admite`, dot);
    }
    if (is('?')) fail('el operador ? no se admite en estos ejercicios');
    if ((is('+') && is('+', 1)) || (is('-') && is('-', 1))) fail('Rust no tiene ++ ni --: usa x += 1 o x -= 1');
    return x;
  };
  /** Métodos de una cadena (&str) o de sus bytes. */
  const textMethod = (x: E, m: string, dot: Tok): E => {
    const s = x.t === 'bytes' ? lookup(x.name!)?.of ?? x.name! : lookup(x.name!)!.id;
    const empty = () => { expect('('); expect(')', ` después de ${m}(`); };
    if (m === 'len') { empty(); return { e: { k: 'len', name: s }, t: 'int', tok: x.tok }; }
    if (x.t === 'bytes') fail(m === 'iter' ? 'iter() solo se usa en un for: for &b in s.as_bytes()' : `el método ${m} no se admite con los bytes de la cadena (sí len() y b[i])`, dot);
    if (m === 'as_bytes') {
      empty();
      if (is('[')) { next(); const i = expr(); needInt(i, 'el índice'); expect(']', ' para cerrar el índice'); return { e: byteAt(s, i.e), t: 'u8', tok: x.tok }; }
      return { e: { k: 'var', name: s }, t: 'bytes', tok: x.tok, name: x.name };
    }
    if (m === 'chars' || m === 'bytes') {
      empty();
      if (is('.') && is('count', 1)) { next(); next(); expect('('); expect(')'); return { e: { k: 'len', name: s }, t: 'int', tok: x.tok }; }
      if (is('.') && is('nth', 1)) fail(`nth devuelve un Option: usa ${x.name}.as_bytes()[i] (un u8)`, peek(1));
      return fail(`${x.name}.${m}() solo se usa en un for (for c in ${x.name}.${m}()) o con .count()`, dot);
    }
    return fail(`el método ${m} de las cadenas no se admite en estos ejercicios: recorre la cadena con un ciclo`, dot);
  };
  const primary = (): E => {
    const t = peek();
    if (t.t === 'byte') { next(); return { e: int(t.v.charCodeAt(0)), t: 'u8', tok: t }; }
    if (t.t === 'num') {
      next();
      if (BigInt(t.v) > 2147483647n) fail(`${t.v} no cabe en un i32`, t);
      return { e: int(Number(t.v)), t: 'int', tok: t };
    }
    if (t.t === 'chr') { next(); return { e: ch(t.v), t: 'char', tok: t, str: t.v }; }
    if (t.t === 'str') { next(); return { e: int(0), t: 'str', tok: t, str: t.v }; }
    if (is('(')) {
      next();
      if (is(')')) fail('() no es un valor que se use en estos ejercicios', t);
      const x = expr();
      if (is(',')) fail('las tuplas no se admiten en estos ejercicios', peek());
      expect(')');
      return { ...x, lv: undefined };
    }
    if (is('if')) fail('un if como valor va completo en un let, una asignación, un return o al final de la función (let x = if c { a } else { b };)', t);
    if (is('[')) fail('un arreglo se crea en un let: let a = [0; 10];', t);
    if (is('|')) fail('las funciones anónimas (closures) no se admiten', t);
    if (t.t === 'id') {
      if (t.v === 'true' || t.v === 'false') { next(); return { e: int(t.v === 'true' ? 1 : 0), t: 'bool', tok: t }; }
      if (t.v === 'vec') fail('vec! solo se usa al declarar un arreglo: let mut b = vec![0; n];', t);
      if (['println', 'print'].includes(t.v)) fail(`${t.v}! es una instrucción, no un valor`, t);
      if (t.v in BAD_STMT && BAD_STMT[t.v]) fail(BAD_STMT[t.v], t);
      next();
      if (is('::')) return pathExpr(t.v, t);
      if (is('!')) fail(`la macro ${t.v}! no se admite (solo print!, println! y vec!)`, t);
      if (is('(')) return callExpr(t.v, t);
      const vr = lookup(t.v);
      if (!vr) fail(sigs.has(t.v) ? `${t.v} es una función: llámala con paréntesis, como ${t.v}(…)` : `la variable ${t.v} no está declarada (en Rust se declara con let)`, t);
      if (is('[') && vr!.t === 'bytes') {
        next(); const i = expr(); needInt(i, 'el índice'); expect(']', ' para cerrar el índice');
        return { e: byteAt(vr!.of!, i.e), t: 'u8', tok: t, name: `${t.v}[i]` };
      }
      if (is('[') && vr!.t === 'text') fail(`en Rust una cadena no se indexa: usa ${t.v}.as_bytes()[i] (un u8) o recórrela con for c in ${t.v}.chars()`, peek());
      if (is('[') && vr!.t === 'mat') {
        next(); const i = expr(); needInt(i, 'el índice del renglón'); expect(']', ' para cerrar el índice');
        if (!is('[')) fail(is('.') && is('len', 1) ? `usa el parámetro de las columnas en lugar de ${t.v}[i].len()` : `${t.v}[…] es un renglón completo: en estos ejercicios se usa un elemento, como ${t.v}[i][j]`, t);
        next(); const j = expr(); needInt(j, 'el índice de la columna'); expect(']', ' para cerrar el índice');
        return { e: { k: 'idx2', name: vr!.id, i: i.e, j: j.e }, t: 'int', tok: t, name: t.v, lv: 'idx' };
      }
      if (is('[')) {
        if (vr!.t !== 'arr') fail(`${t.v} no es un arreglo`, t);
        next(); const i = expr(); needInt(i, 'el índice'); expect(']', ' para cerrar el índice');
        if (is('[')) fail('solo se admiten arreglos de una dimensión', peek());
        return { e: at(vr!.id, i.e), t: 'int', tok: t, name: t.v, lv: 'idx' };
      }
      return { e: { k: 'var', name: vr!.id }, t: vr!.t, tok: t, name: t.v, lv: vr!.t === 'arr' || vr!.t === 'text' || vr!.t === 'bytes' || vr!.t === 'mat' ? undefined : 'var' };
    }
    return fail(`se esperaba una expresión y hay ${what(t)}`, t);
  };

  // ── Impresión ──
  const segsOf = (x: E): Seg[] => {
    if (x.rep) return [{ rep: x.rep.s, n: x.rep.n }];
    if (x.str !== undefined) return [{ lit: x.str }];
    if (x.t === 'arr') fail(`un arreglo no se imprime con {}: imprime sus elementos con un ciclo`, x.tok);
    if (x.t === 'void') bad(x);
    if (x.t === 'bool') fail('imprimir un bool muestra true o false; en estos ejercicios se imprimen números y texto', x.tok);
    if (x.t === 'text' || x.t === 'bytes') fail('en estos ejercicios no se imprime la cadena completa: imprime sus caracteres', x.tok);
    return [{ e: x.e }];
  };
  const emitSegs = (segs: Seg[], nl: boolean): Stmt[] => {
    const out: Stmt[] = [];
    let parts: (string | Expr)[] = [];
    const flush = (withNl: boolean) => { if (parts.length || withNl) out.push(print(withNl, ...parts)); parts = []; };
    for (const s of segs) {
      if ('lit' in s) {
        const pieces = s.lit.split('\n');
        pieces.forEach((piece, i) => { if (piece) parts.push(piece); if (i < pieces.length - 1) flush(true); });
      } else if ('e' in s) parts.push(s.e);
      else {
        flush(false);
        const k = tmp('k'), lim = tmp('fin');
        out.push(set(lim, s.n), { k: 'for', init: set(k, int(0)), c: bin('<', { k: 'var', name: k }, { k: 'var', name: lim }), upd: set(k, int(1), '+='), body: emitSegs([{ lit: s.rep }], false) });
      }
    }
    flush(nl);
    return out.filter(s => !(s.k === 'print' && !s.nl && !s.parts.length));
  };
  const printMacro = (): Stmt[] => {
    const t = next();
    const nl = t.v === 'println';
    expect('!');
    const close = is('(') ? ')' : is('[') ? ']' : '}';
    next();
    if (is(close)) { next(); expect(';', ` después de ${t.v}!()`); return nl ? [print(true)] : []; }
    const f = peek();
    if (f.t !== 'str') fail(`${t.v}! empieza con una cadena de formato entre comillas, como ${t.v}!("{}", x)`, f);
    next();
    const as: E[] = [];
    while (is(',')) { next(); if (is(close)) break; as.push(expr()); }
    expect(close); expect(';', ' al final de la instrucción');
    const segs: Seg[] = [];
    let k = 0, txt = '';
    const s = f.v;
    for (let q = 0; q < s.length; q++) {
      const ch = s[q];
      if (ch === '{' && s[q + 1] === '{') { txt += '{'; q++; continue; }
      if (ch === '}' && s[q + 1] === '}') { txt += '}'; q++; continue; }
      if (ch === '}') fail('una } sola en el formato se escribe }}', f);
      if (ch !== '{') { txt += ch; continue; }
      const end = s.indexOf('}', q);
      if (end < 0) fail('falta cerrar { en el formato', f);
      const inner = s.slice(q + 1, end);
      q = end;
      if (txt) { segs.push({ lit: txt }); txt = ''; }
      if (inner === '') {
        if (k >= as.length) fail(`falta el valor de un {} en ${t.v}!`, f);
        segs.push(...segsOf(as[k++]));
      } else if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(inner)) {
        const vr = lookup(inner);
        if (!vr) fail(`{${inner}}: la variable ${inner} no está declarada`, f);
        if (vr!.t !== 'int') fail(vr!.t === 'arr' ? `un arreglo no se imprime con {${inner}}: imprime sus elementos con un ciclo` : 'imprimir un bool muestra true o false; en estos ejercicios se imprimen números y texto', f);
        segs.push({ e: { k: 'var', name: vr!.id } });
      } else fail(`{${inner}}: en estos ejercicios el formato solo usa {} o {nombre}`, f);
    }
    if (txt) segs.push({ lit: txt });
    if (k < as.length) fail(`${t.v}! tiene más valores que {}`, as[k].tok);
    return emitSegs(segs, nl);
  };

  // ── Instrucciones ──
  const lowerT = (b: TBlock, mk: (x: E) => Stmt[]): Stmt[] => [...b.stmts, ...(b.val ? lowerV(b.val, mk) : [])];
  const lowerV = (v: E | TIf, mk: (x: E) => Stmt[]): Stmt[] =>
    'then' in v ? [{ k: 'if', c: v.c.e, then: lowerT(v.then, mk), ...(v.els ? { els: lowerT(v.els, mk) } : {}) }] : mk(v);
  const hasVal = (v: E | TIf | undefined): boolean => !!v && ('then' in v ? hasVal(v.then.val) || hasVal(v.els?.val) : v.t !== 'void');
  /** Un if como valor: todas las ramas terminan en un valor y hay else. */
  const fullValue = (v: E | TIf): boolean => ('then' in v ? !!v.els && !!v.then.val && !!v.els.val && fullValue(v.then.val) && fullValue(v.els.val) : v.t !== 'void');

  /** Bloque entre llaves; la última expresión sin ; queda como su valor. */
  const block = (): TBlock => {
    expect('{');
    scopes.push(new Map());
    const out: TBlock = { stmts: [] };
    while (!is('}')) {
      if (peek().t === 'eof') fail('falta cerrar una llave «}»');
      const r = statement();
      if ('val' in r) {
        if (!is('}')) {
          if (hasVal(r.val)) fail(r.val && 'then' in r.val ? 'este if produce un valor que no se usa: ¿falta return?' : 'falta «;» al final de la instrucción', peek());
          out.stmts.push(...lowerV(r.val, x => (x.e.k === 'call' ? [exec(x.e.f, ...x.e.args)] : [])));
          continue;
        }
        out.val = r.val;
        break;
      }
      out.stmts.push(...r.stmts);
    }
    expect('}');
    scopes.pop();
    return out;
  };
  /** Bloque que no produce valor (cuerpo de un ciclo). */
  const stmtBlock = (): Stmt[] => {
    const b = block();
    if (b.val && hasVal(b.val)) fail('falta «;» al final de la última instrucción del ciclo', toks[p - 1]);
    return lowerT(b, x => (x.e.k === 'call' ? [exec(x.e.f, ...x.e.args)] : []));
  };
  const ifExpr = (): TIf => {
    const t = expect('if');
    if (is('let')) fail('if let no se admite en estos ejercicios', peek());
    const c = expr(); needBool(c, 'la condición de un if');
    if (!is('{')) fail('después de la condición del if va el bloque entre llaves { … }');
    const then = block();
    let els: TBlock | undefined;
    if (is('else')) {
      next();
      if (is('if')) { const inner = ifExpr(); els = { stmts: [], val: inner }; }
      else els = block();
    }
    return { c, then, ...(els ? { els } : {}), tok: t };
  };
  /** Valor de un let, una asignación o un return: una expresión o un if con else. */
  const value = (): E | TIf => {
    if (!is('if')) return expr();
    const v = ifExpr();
    if (!fullValue(v)) fail('un if usado como valor necesita else, y cada rama debe terminar en un valor (sin ;)', v.tok);
    return v;
  };
  const arrayInit = (name: string, mut: boolean, tok: Tok): Stmt[] => {
    const macro = is('vec') ? (next(), expect('!'), true) : false;
    const open = expect('[', macro ? ' después de vec!' : '');
    if (is(']')) fail('un arreglo vacío no sirve en estos ejercicios: créalo con su tamaño, como [0; 10]', open);
    const first = expr(); needInt(first, 'un elemento del arreglo');
    if (is(';')) {
      next();
      const n = expr(); needInt(n, 'el tamaño del arreglo');
      expect(']');
      if (lit(first.e) !== 0) fail('en estos ejercicios un arreglo se crea con ceros: [0; n]', first.tok);
      const size = lit(n.e);
      if (!macro && size === null) fail('el tamaño de un arreglo [0; N] debe ser un número fijo; si depende de una variable, usa vec![0; n]', n.tok);
      if (size !== null && (size < 1 || size > 1000)) fail('el tamaño del arreglo debe estar entre 1 y 1000', n.tok);
      const vr = declare(name, 'arr', mut, tok, true);
      return [size !== null ? { k: 'arr', name: vr.id, size } : { k: 'arr', name: vr.id, sizeE: n.e }];
    }
    const vals = [first];
    while (is(',')) { next(); if (is(']')) break; const x = expr(); needInt(x, 'un elemento del arreglo'); vals.push(x); }
    expect(']');
    const nums = vals.map(x => lit(x.e));
    if (nums.some(x => x === null)) fail('los valores iniciales de un arreglo deben ser números', vals[nums.indexOf(null)].tok);
    const vr = declare(name, 'arr', mut, tok, true);
    return [arr(vr.id, nums as number[])];
  };
  const letStmt = (): Stmt[] => {
    next();
    const mut = is('mut') ? (next(), true) : false;
    if (is('(')) fail('las tuplas no se admiten: declara cada variable con su propio let', peek());
    const nt = peek();
    const name = ident('el nombre de la variable');
    let ty: Scalar | 'arr' | null = null;
    if (is(':')) {
      next();
      if (is('[')) {
        next(); const et = peek(); if (!is('i32')) badType(et); next(); expect(';', ' en el tipo [i32; N]');
        const s = peek(); if (s.t !== 'num') fail('el tamaño del tipo [i32; N] debe ser un número fijo', s); next(); expect(']');
        ty = 'arr';
      } else if (is('Vec')) { next(); expect('<'); if (!is('i32')) badType(peek()); next(); expect('>'); ty = 'arr'; }
      else if (is('&')) fail('en un let no hace falta escribir el tipo de una referencia', peek());
      else { const t = peek(); if (INT_TYPES.has(t.v)) ty = 'int'; else if (t.v === 'bool') ty = 'bool'; else if (t.v === 'char') ty = 'char'; else if (t.v === 'u8') ty = 'u8'; else badType(t); next(); }
    }
    if (!is('=')) {
      expect(';', ' después de la declaración (let x: i32; o let x = valor;)');
      if (!ty) fail(`escribe el tipo o el valor inicial de ${name}: let ${name}: i32; o let ${name} = 0;`, nt);
      if (ty === 'arr') fail('un arreglo se crea con sus valores: let a = [0; 10];', nt);
      declare(name, ty!, mut, nt, false);
      return [];
    }
    const eq = next();
    if (is('[') || (is('vec') && is('!', 1))) {
      if (ty && ty !== 'arr') fail(`${name} es ${RN[ty]} y el valor es un arreglo`, eq);
      const s = arrayInit(name, mut, nt);
      expect(';', ' al final de la declaración');
      return s;
    }
    const v0 = value();
    expect(';', ' al final de la declaración');
    // El valor se calcula antes de declarar la variable: let x = x + 1; usa la x anterior.
    let target: Scalar | null = ty === 'arr' ? fail('se esperaba un arreglo, como [0; 10]', eq) : ty;
    const pending: E[] = [];
    lowerV(v0, x => { pending.push(x); return []; });
    if (pending.length === 1 && pending[0].t === 'bytes' && !('then' in v0)) {
      // let b = s.as_bytes();  →  b[i] es s.as_bytes()[i].
      if (ty) fail('en un let no hace falta escribir el tipo de los bytes', nt);
      if (mut) fail(`los bytes de la cadena solo se leen: let ${name} = …; sin mut`, nt);
      const src0 = pending[0].e as { name: string };
      if (sigs.has(name)) fail(`${name} ya es el nombre de una función`, nt);
      scopes[scopes.length - 1].set(name, { id: fresh(name), t: 'bytes', mut: false, init: true, of: src0.name });
      return [];
    }
    for (const x of pending) {
      if (x.t === 'text') fail(`no hace falta otro nombre para la cadena: usa ${x.name} directamente`, x.tok);
      if (x.t === 'arr') fail(`no se copia un arreglo completo: declara otro con let b = [0; n]; y copia sus elementos`, x.tok);
      if (x.t === 'str') fail('en estos ejercicios no se usan variables de texto: imprime cada parte con print!', x.tok);
      if (x.t === 'void') bad(x);
      target ??= x.t as Scalar;
      assignable(target!, x, x.tok);
    }
    const vr = declare(name, target!, mut, nt, true);
    return lowerV(v0, x => [set(vr.id, x.e)]);
  };
  const forStmt = (): Stmt[] => {
    next();
    const amp = is('&') ? (next(), true) : false;
    const nt = peek();
    const name = ident('la variable del for');
    if (name === 'mut') fail('la variable del for no lleva mut: toma un valor nuevo en cada vuelta', nt);
    expect('in', ' después de la variable del for');
    curInfo.loops = true;
    // Rango: a..b, a..=b, (a..b).rev(), (a..b).step_by(k).
    const save = p;
    let paren = false;
    if (is('(')) { next(); paren = true; }
    const lt = peek();
    const isText = (k: number) => peek(k).t === 'id' && ['text', 'bytes'].includes(lookup(peek(k).v)?.t ?? '');
    const arrWalk = !paren && (is('&') || isText(0) || (peek().t === 'id' && ['arr', 'mat'].includes(lookup(peek().v)?.t ?? '') && (is('{', 1) || (is('.', 1) && (is('iter', 2) || is('iter_mut', 2))))));
    const first = arrWalk ? null : expr();
    if (first && (is('..') || is('..='))) {
      if (amp) fail('en un for sobre un rango la variable va sin &', nt);
      needInt(first, 'el inicio del rango');
      const incl = next().v === '..=';
      const last = expr(); needInt(last, 'el final del rango');
      let rev = false, stepK = 1;
      if (paren) {
        expect(')');
        while (is('.')) {
          next(); const m = ident('rev o step_by');
          if (m === 'rev') { expect('('); expect(')'); rev = true; continue; }
          if (m === 'step_by') {
            expect('('); const s = expr(); expect(')');
            const k = lit(s.e); if (k === null || k < 1) fail('el paso de step_by debe ser un número fijo mayor que 0', s.tok);
            stepK = k!; continue;
          }
          fail(`.${m}() no se admite en el rango del for (solo .rev() y .step_by(k))`);
        }
      } else if (is('.')) fail('para usar .rev() o .step_by(k), el rango va entre paréntesis: (a..b).rev()');
      if (!is('{')) fail('después del rango del for va el bloque entre llaves { … }');
      // Los extremos se calculan una vez; la variable toma cada valor y no se puede modificar (como en Rust).
      const lo = tmp('ini'), hi = tmp('fin'), k = tmp('i');
      scopes.push(new Map());
      const vr = declare(name, 'int', false, nt, true);
      loopDepth++; const body = stmtBlock(); loopDepth--;
      scopes.pop();
      const V = (n: string): Expr => ({ k: 'var', name: n });
      const head: Stmt[] = [set(lo, first.e), set(hi, last.e)];
      if (!rev) {
        // k va de lo a hi (sin incluir hi, o incluyéndolo con ..=).
        return [...head, { k: 'for', init: set(k, V(lo)), c: bin(incl ? '<=' : '<', V(k), V(hi)), upd: set(k, int(stepK), '+='), body: [set(vr.id, V(k)), ...body] }];
      }
      // (lo..hi).rev(): de hi - 1 (o hi con ..=) hacia abajo, hasta lo.
      const startE: Expr = incl ? V(hi) : bin('-', V(hi), int(1));
      return [...head, { k: 'if', c: bin(incl ? '<=' : '<', V(lo), V(hi)), then: [{ k: 'for', init: set(k, startE), c: bin('>=', V(k), V(lo)), upd: set(k, int(stepK), '-='), body: [set(vr.id, V(k)), ...body] }] }];
    }
    // Recorrido de un arreglo: for x in a.iter(), for &x in a.iter(), for x in &a, for x in a.
    p = save;
    if (paren) fail('se esperaba un rango, como (0..n).rev()', lt);
    const borrow = is('&') ? (next(), true) : false;
    const tv = peek().t === 'id' ? lookup(peek().v) : undefined;
    if (tv && (tv.t === 'text' || tv.t === 'bytes')) {
      // Recorrido de una cadena: s.chars() (char), s.bytes() o s.as_bytes() (u8), o los bytes b de let b = s.as_bytes().
      const st = next();
      let kind: 'char' | 'u8' = 'u8';
      if (tv.t === 'text') {
        if (!is('.')) fail(`para recorrer la cadena usa ${st.v}.chars() (cada char) o ${st.v}.bytes() (cada u8)`, st);
        next(); const m = ident('chars, bytes o as_bytes');
        if (!['chars', 'bytes', 'as_bytes'].includes(m)) fail(`.${m}() no se admite en el for (sí .chars(), .bytes() y .as_bytes())`);
        expect('('); expect(')');
        if (m === 'chars') kind = 'char';
      }
      if (is('.') && is('iter', 1)) { next(); next(); expect('('); expect(')'); }
      if (is('.')) { const m = peek(1).v; fail(m === 'enumerate' ? `enumerate no se admite: usa for i in 0..${st.v}.len() y ${st.v}.as_bytes()[i]` : m === 'rev' ? `rev no se admite: recorre los índices de atrás hacia adelante, con (0..${st.v}.len()).rev()` : `.${m}() no se admite en el for`); }
      if (kind === 'char' && (amp || borrow)) fail('chars() da cada char por valor: se escribe for c in s.chars(), sin &', nt);
      if (!is('{')) fail('después de la cadena del for va el bloque entre llaves { … }');
      const sname = tv.t === 'bytes' ? tv.of! : tv.id;
      const k = tmp('i');
      scopes.push(new Map());
      const vr = declare(name, kind, false, nt, true);
      loopDepth++; const body = stmtBlock(); loopDepth--;
      scopes.pop();
      const item: Expr = kind === 'char' ? { k: 'chr', name: sname, i: { k: 'var', name: k } } : byteAt(sname, { k: 'var', name: k });
      return [{ k: 'for', init: set(k, int(0)), c: bin('<', { k: 'var', name: k }, { k: 'len', name: sname }), upd: set(k, int(1), '+='), body: [set(vr.id, item), ...body] }];
    }
    if (is('mut')) fail('en estos ejercicios no se modifican los elementos con for x in a.iter_mut(): usa for i in 0..a.len()');
    const at0 = peek();
    const an = ident('un rango o un arreglo');
    const av = lookup(an);
    if (av?.t === 'mat') fail(`en estos ejercicios la matriz se recorre con índices: for i in 0..f { for j in 0..c { … ${an}[i][j] … } }`, at0);
    if (!av || av.t !== 'arr') fail(av ? `${an} no es un arreglo: el for recorre un rango (0..n) o un arreglo` : `la variable ${an} no está declarada`, at0);
    if (is('.')) {
      next(); const m = ident('iter');
      if (m === 'iter_mut') fail('en estos ejercicios no se modifican los elementos con iter_mut(): usa for i in 0..a.len()');
      if (m !== 'iter') fail(`.${m}() no se admite en el for (solo .iter())`);
      if (borrow) fail('se escribe for x in a.iter() o for x in &a');
      expect('('); expect(')');
    }
    if (!is('{')) fail('después del arreglo del for va el bloque entre llaves { … }');
    const k = tmp('i');
    scopes.push(new Map());
    const vr = declare(name, 'int', false, nt, true);
    loopDepth++; const body = stmtBlock(); loopDepth--;
    scopes.pop();
    return [{ k: 'for', init: set(k, int(0)), c: bin('<', { k: 'var', name: k }, { k: 'alen', name: av!.id }), upd: set(k, int(1), '+='), body: [set(vr.id, at(av!.id, { k: 'var', name: k })), ...body] }];
  };
  /** Revisa que se pueda modificar lo que está a la izquierda de una asignación. */
  const writable = (x: E, tok: Tok, first: boolean) => {
    const vr = lookup(x.name!)!;
    if (x.lv === 'var') {
      if (!vr.mut && !(first && !vr.init)) fail(`${x.name} no se puede modificar: declárala con let mut ${x.name}${cur.params.some(q => q.name === x.name) ? ` (o recibe el parámetro como mut ${x.name}: i32)` : ''}`, tok);
    } else if (!vr.mut) fail(vr.t === 'mat' ? `${x.name} es de solo lectura: para modificarla, el parámetro debe ser &mut [[i32; ${cur.params.find(q => q.name === x.name)?.cols ?? 'C'}]]` : vr.slice ? `${x.name} es &[i32] (de solo lectura): para modificarlo, el parámetro debe ser &mut [i32]` : `${x.name} no se puede modificar: declara el arreglo con let mut ${x.name}`, tok);
  };
  type R = { stmts: Stmt[] } | { val: E | TIf };
  const statement = (): R => {
    const t = peek();
    if (is(';')) { next(); return { stmts: [] }; }
    if (is('{')) { const b = block(); return b.val ? { val: { c: { e: bin('==', int(0), int(0)), t: 'bool', tok: t }, then: b, tok: t } } : { stmts: b.stmts }; }
    if ((is('println') || is('print')) && is('!', 1)) return { stmts: printMacro() };
    if (is('eprintln') || is('eprint') || is('dbg')) fail(`${t.v}! no se admite: imprime con print! o println!`);
    if (is('let')) return { stmts: letStmt() };
    if (is('if')) {
      const v = ifExpr();
      if (is(';')) {
        next();
        if (hasVal(v)) fail('este if produce un valor que no se usa: ¿falta return?', v.tok);
        return { stmts: lowerV(v, x => (x.e.k === 'call' ? [exec(x.e.f, ...x.e.args)] : [])) };
      }
      return { val: v };
    }
    if (is('while')) {
      next();
      if (is('let')) fail('while let no se admite en estos ejercicios');
      const c = expr(); needBool(c, 'la condición de un while');
      if (!is('{')) fail('después de la condición del while va el bloque entre llaves { … }');
      curInfo.loops = true; loopDepth++; const body = stmtBlock(); loopDepth--;
      return { stmts: [{ k: 'while', c: c.e, body }] };
    }
    if (is('loop')) {
      next(); curInfo.loops = true; loopDepth++; const body = stmtBlock(); loopDepth--;
      return { stmts: [{ k: 'while', c: bin('==', int(0), int(0)), body }] };
    }
    if (is('for')) return { stmts: forStmt() };
    if (is('return')) {
      next();
      if (is(';') || is('}')) { if (is(';')) next(); if (cur.ret !== 'void') fail(`${cur.name} debe devolver un valor: return seguido de una expresión`, t); return { stmts: [ret()] }; }
      const v0 = value();
      const ss = lowerV(v0, x => {
        if (cur.ret === 'void') fail(`${cur.name} no devuelve nada (no tiene -> i32): return no lleva valor`, x.tok);
        assignable(cur.ret as 'int' | 'bool', x, x.tok);
        return [ret(x.e)];
      });
      if (!is('}')) expect(';', ' al final de return');
      else if (is(';')) next();
      return { stmts: ss };
    }
    if (is('break') || is('continue')) {
      next(); if (!loopDepth) fail(`${t.v} solo puede ir dentro de un ciclo`, t);
      if (!is(';') && !is('}')) fail(`${t.v} no lleva valor ni etiqueta en estos ejercicios`);
      if (is(';')) next();
      return { stmts: [{ k: t.v as 'break' | 'continue' }] };
    }
    if (peek().t === 'id' && peek().v in BAD_STMT && BAD_STMT[peek().v]) fail(BAD_STMT[peek().v], t);
    if (is('fn')) fail('las funciones van fuera de otras funciones', t);
    // a.swap(i, j);
    if (peek().t === 'id' && is('.', 1) && is('swap', 2)) {
      const at0 = next(); const vr = lookup(at0.v);
      if (!vr || vr.t !== 'arr') fail(vr ? `${at0.v} no es un arreglo` : `la variable ${at0.v} no está declarada`, at0);
      next(); next();
      const as = args(); if (as.length !== 2) fail('swap recibe dos índices: a.swap(i, j)', at0);
      as.forEach(x => needInt(x, 'un índice de swap'));
      writable({ e: at(vr!.id, as[0].e), t: 'int', tok: at0, name: at0.v, lv: 'idx' }, at0, false);
      if (!is('}')) expect(';', ' al final de la instrucción'); else if (is(';')) next();
      const tv = tmp('t');
      return { stmts: [set(tv, at(vr!.id, as[0].e)), aset(vr!.id, as[0].e, at(vr!.id, as[1].e)), aset(vr!.id, as[1].e, { k: 'var', name: tv })] };
    }
    const x = expr();
    const asg = ['=', '+=', '-=', '*=', '/=', '%='];
    if (peek().t === 'op' && asg.includes(peek().v)) {
      const opTok = next();
      if (!x.lv) fail(x.t === 'arr' ? `no se puede asignar un arreglo completo: asigna sus elementos (${x.name}[i] = …)` : x.t === 'mat' ? `no se puede asignar una matriz completa: asigna sus elementos (${x.name}[i][j] = …)` : 'a la izquierda de = debe haber una variable o un elemento de un arreglo', opTok);
      const op = opTok.v as '=' | '+=' | '-=' | '*=' | '/=' | '%=';
      const v0 = op === '=' ? value() : expr();
      const vr = lookup(x.name!)!;
      writable(x, opTok, op === '=');
      if (!is('}')) expect(';', ' al final de la instrucción'); else if (is(';')) next();
      return {
        stmts: lowerV(v0, rhs => {
          if (x.lv === 'var') {
            if (op === '=') assignable(vr.t as Scalar, rhs, opTok); else { needInt(x, `la variable de ${op}`); needInt(rhs, `el lado derecho de ${op}`); }
            return [set(vr.id, rhs.e, op)];
          }
          if (op === '=') assignable('int', rhs, opTok); else needInt(rhs, `el lado derecho de ${op}`);
          if (x.e.k === 'idx2') return [{ k: 'mset', name: vr.id, i: x.e.i, j: x.e.j, op, e: rhs.e }];
          return [aset(vr.id, (x.e as { i: Expr }).i, rhs.e, op)];
        }),
      };
    }
    if (is(';')) {
      next();
      if (x.e.k === 'call') return { stmts: [exec(x.e.f, ...x.e.args)] };
      return fail('esta instrucción no hace nada: se esperaba una asignación, una llamada o println!', t);
    }
    if (is('}')) {
      if (x.e.k === 'call' && x.t === 'void') return { stmts: [exec(x.e.f, ...x.e.args)] };
      return { val: x };
    }
    return fail(`falta «;» al final de la instrucción (y hay ${what(peek())})`, peek());
  };

  const funcs: Func[] = defs.map(d => {
    cur = d.sig; curInfo = { loops: false, calls: new Set() }; info.set(d.sig.name, curInfo);
    names = new Set(d.sig.params.map(q => q.name)); locals = []; charLocals = []; temps = 0; loopDepth = 0;
    scopes = [new Map(d.sig.params.map(q => [q.name, { id: q.name, t: q.t === 'str' ? 'text' : q.t, mut: q.mut, init: true, ...(q.t === 'arr' || q.t === 'mat' ? { slice: true } : {}) } as Var]))];
    p = d.body;
    const b = block();
    let body = b.stmts;
    if (b.val) {
      if (d.sig.ret === 'void') {
        if (hasVal(b.val)) fail(`${d.sig.name} no devuelve nada (no tiene -> i32): sobra el valor del final o falta «;»`, 'then' in b.val ? b.val.tok : b.val.tok);
        body = [...body, ...lowerV(b.val, x => (x.e.k === 'call' ? [exec(x.e.f, ...x.e.args)] : []))];
      } else {
        // La expresión final (sin ;) es el valor que devuelve la función.
        body = [...body, ...lowerV(b.val, x => {
          if (x.t === 'void') return x.e.k === 'call' ? [exec(x.e.f, ...x.e.args)] : [];
          assignable(d.sig.ret as Scalar, x, x.tok);
          return [ret(x.e)];
        })];
      }
    }
    const ps: [ParamTy, string, number?][] = d.sig.params.map(q => q.t === 'mat' ? ['int[][]', q.name, q.cols] : [q.t === 'arr' ? 'int[]' : q.t === 'str' ? 'string' : q.t === 'char' ? 'char' : 'int', q.name]);
    // Como en Python, las variables se declaran al inicio (sin valor) y cada let es una asignación.
    const decls: Stmt[] = [
      ...(locals.length ? [{ k: 'decl', t: 'int', vars: locals.map(name => ({ name })) } as Stmt] : []),
      ...(charLocals.length ? [{ k: 'decl', t: 'char', vars: charLocals.map(name => ({ name })) } as Stmt] : []),
    ];
    return fn(d.sig.name, d.sig.ret === 'void' ? 'void' : 'int', ps, [...decls, ...body]);
  });
  for (const b of used) funcs.push(BUILTIN[b]);
  const outSigs = new Map([...sigs].map(([k, s]) => [k, { name: s.name, ret: s.ret, params: s.params.map(q => ({ t: q.t, name: q.name, ...(q.cols ? { cols: q.cols } : {}) })), tok: s.tok }]));
  return { funcs, sigs: outSigs as unknown as Parsed['sigs'], info };
}
