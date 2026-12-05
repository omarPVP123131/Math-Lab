// Lectura del código que escribe el alumno (C, C++ o Java) para «Escritura de programas»: un analizador de
// un subconjunto de los tres lenguajes que produce el mismo árbol de lang.ts, para ejecutarlo con el
// intérprete (con `lenient`, las reglas de C para números y booleanos). Admite funciones con parámetros int
// y arreglos de int, variables int y booleanas, arreglos locales de tamaño constante, if/else, while,
// do-while, for, break, continue, return, llamadas (también recursivas), abs, max y min, y la impresión de
// cada lenguaje (printf, cout y System.out). Los errores llevan línea y columna, y en Java se revisan los
// tipos como lo haría el compilador (una condición debe ser booleana, un int no es un boolean).
//
// Desde 0.32.0 también admite cadenas como parámetros, solo para leerlas (char s[] o char *s en C, string en
// C++, String en Java): sus caracteres (s[i], s.at(i), s.charAt(i)), su longitud (strlen, length, size), el
// fin de cadena '\0' en C y C++, variables char y las funciones de ctype.h y Character (isdigit,
// Character.isLetter, toupper…).
//
// Desde 0.34.0 admite estructuras de campos int (struct en C y C++, una clase con campos y constructor en
// Java): como parámetros por valor, por apuntador (C) o referencia (C++) y en arreglos; sus campos (p.x,
// p->x, (*p).x, g[i].x), copias locales (struct Punto q = g[i];, que en Java es otra referencia al mismo
// objeto) y la asignación de una estructura completa (g[i] = g[j]).
import { fld, obj, scopy, sdecl, type ORef } from './lang';
import { bin, call, cast, ch, decl, exec, fn, inc, int, neg, not, print, ret, set, step, v, aset, astep, arr, zeros, at, type BinOp, type Expr, type Func, type Stmt, type ParamTy } from './lang';

export type SrcLang = 'c' | 'cpp' | 'java';

/** Error de escritura o de tipos en el código del alumno, con su posición (desde 1). */
export class CodeError extends Error {
  constructor(message: string, public line: number, public col: number) { super(message); }
}

interface Tok { t: 'id' | 'num' | 'str' | 'chr' | 'op' | 'eof'; v: string; line: number; col: number }

const OPS = ['<<=', '>>=', '++', '--', '+=', '-=', '*=', '/=', '%=', '==', '!=', '<=', '>=', '&&', '||', '<<', '>>', '::', '->',
  '+', '-', '*', '/', '%', '=', '<', '>', '!', '(', ')', '{', '}', '[', ']', ';', ',', '.', '&', '?', ':', '|', '^', '~'];

function tokenize(src: string, lang: SrcLang): Tok[] {
  const toks: Tok[] = [];
  let i = 0, line = 1, col = 1;
  const adv = (n: number) => { for (let k = 0; k < n; k++) { if (src[i] === '\n') { line++; col = 1; } else col++; i++; } };
  const unesc = (s: string, l: number, c: number) => s.replace(/\\(.)/g, (_, x: string) => {
    const m: Record<string, string> = { n: '\n', '\\': '\\', '"': '"', "'": "'", 0: '\0' };
    if (!(x in m)) throw new CodeError(x === 't' ? 'el tabulador \\t no se admite: usa espacios' : `secuencia de escape no admitida: \\${x} (solo \\n, \\0, \\\\, \\" y \\')`, l, c);
    return m[x];
  });
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) { adv(1); continue; }
    if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') adv(1); continue; }
    if (src.startsWith('/*', i)) {
      const l = line, c = col;
      const end = src.indexOf('*/', i + 2);
      if (end < 0) throw new CodeError('comentario /* sin cerrar', l, c);
      adv(end + 2 - i); continue;
    }
    const l = line, c = col;
    if (ch === '#' && lang !== 'java') { while (i < src.length && src[i] !== '\n') adv(1); continue; }
    if (/[0-9]/.test(ch)) {
      const m = /^[0-9]+(\.[0-9]*)?([eE][-+]?[0-9]+)?[a-zA-Z]*/.exec(src.slice(i))![0];
      if (/[.eE]/.test(m) && !/^[0-9]+$/.test(m)) throw new CodeError(`${m}: en estos ejercicios solo se usan números enteros`, l, c);
      if (!/^[0-9]+$/.test(m)) throw new CodeError(`número no válido: ${m}`, l, c);
      if (m.length > 1 && m[0] === '0') throw new CodeError(`${m}: un número que empieza con 0 se lee en octal; escríbelo sin el 0 inicial`, l, c);
      toks.push({ t: 'num', v: m, line: l, col: c }); adv(m.length); continue;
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
      if (!m) throw new CodeError("carácter mal escrito: se escribe entre comillas simples, como 'a'", l, c);
      toks.push({ t: 'chr', v: unesc(m[1], l, c), line: l, col: c }); adv(m[0].length); continue;
    }
    const op = OPS.find(o => src.startsWith(o, i));
    if (!op) throw new CodeError(`carácter inesperado: ${ch}`, l, c);
    toks.push({ t: 'op', v: op, line: l, col: c }); adv(op.length);
  }
  toks.push({ t: 'eof', v: '', line, col });
  return toks;
}

/** Tipo estático de una expresión (los booleanos se guardan como int en el árbol). */
/** 'str': texto fijo para imprimir; 'text': una cadena (parámetro), que solo se lee carácter por carácter. */
/** 'obj': una estructura (variable, elemento de un arreglo o apuntador en C); 'sarr': arreglo de estructuras; 'addr': &p en C. */
type T = 'int' | 'bool' | 'arr' | 'void' | 'str' | 'text' | 'mat' | 'obj' | 'sarr' | 'addr';
/** `ch`: la expresión es un carácter (s[i], 'a', una variable char), no un número. */
/** Con estructuras: `o` es el objeto, `st` su tipo, `f` el campo (lv 'fld') y `ptr` indica un apuntador de C. */
interface E { e: Expr; t: T; tok: Tok; name?: string; lv?: 'var' | 'idx' | 'fld'; str?: string; plus?: [E, E]; ch?: boolean; o?: ORef; st?: string; f?: string; ptr?: boolean }
/** 'obj': estructura (en C++ y Java también el parámetro por referencia); 'optr': apuntador a estructura (C); 'sarr': arreglo de estructuras. */
type Kind = 'int' | 'bool' | 'arr' | 'str' | 'char' | 'mat' | 'obj' | 'optr' | 'sarr';
/** `cols`: columnas de un parámetro matriz (en Java no se escriben: 0). */
/** Estructuras: 'st' por valor (en Java, el objeto), 'stref' por apuntador (C) o referencia (C++), 'starr' arreglo; `st` es su tipo. */
interface Sig { name: string; ret: 'int' | 'bool' | 'void'; params: { t: 'int' | 'bool' | 'arr' | 'str' | 'mat' | 'st' | 'stref' | 'starr'; name: string; cols?: number; st?: string }[]; tok: Tok }
interface FnInfo { loops: boolean; calls: Set<string> }

export interface Parsed {
  funcs: Func[];
  /** firma de cada función del alumno (tipos tal como los escribió) */
  sigs: Map<string, Sig>;
  /** si cada función tiene ciclos y a quién llama (para pedir recursión) */
  info: Map<string, FnInfo>;
  /** estructuras definidas: nombre → campos */
  structs: Map<string, string[]>;
}

const BUILTIN: Record<string, Func> = {
  __abs: fn('__abs', 'int', [['int', 'x']], [{ k: 'if', c: bin('<', v('x'), int(0)), then: [ret(neg(v('x')))] }, ret(v('x'))]),
  __max: fn('__max', 'int', [['int', 'x'], ['int', 'y']], [{ k: 'if', c: bin('>', v('x'), v('y')), then: [ret(v('x'))] }, ret(v('y'))]),
  __min: fn('__min', 'int', [['int', 'x'], ['int', 'y']], [{ k: 'if', c: bin('<', v('x'), v('y')), then: [ret(v('x'))] }, ret(v('y'))]),
};

const TYPE_WORDS: Record<SrcLang, Record<string, 'int' | 'bool' | 'void'>> = {
  c: { int: 'int', void: 'void', bool: 'bool', _Bool: 'bool', char: 'int' },
  cpp: { int: 'int', void: 'void', bool: 'bool', char: 'int' },
  java: { int: 'int', void: 'void', boolean: 'bool', char: 'int' },
};
const NO_TYPES = new Set(['double', 'float', 'long', 'short', 'string', 'String', 'unsigned', 'auto', 'var', 'vector', 'Integer']);

/** Funciones de caracteres (ctype.h en C y C++, Character en Java): se escriben como comparaciones. */
export const CTYPE: Record<string, string> = { isdigit: 'digit', isalpha: 'alpha', isalnum: 'alnum', isupper: 'upper', islower: 'lower', isspace: 'space', toupper: 'toupper', tolower: 'tolower' };
const JCHAR: Record<string, string> = { isDigit: 'digit', isLetter: 'alpha', isLetterOrDigit: 'alnum', isUpperCase: 'upper', isLowerCase: 'lower', isWhitespace: 'space', toUpperCase: 'toupper', toLowerCase: 'tolower' };
const between = (x: Expr, a: string, b: string) => bin('&&', bin('>=', x, ch(a)), bin('<=', x, ch(b)));
export function charFn(kind: string, x: Expr): { e: Expr; bool: boolean } {
  const up = between(x, 'A', 'Z'), low = between(x, 'a', 'z'), dig = between(x, '0', '9');
  switch (kind) {
    case 'digit': return { e: dig, bool: true };
    case 'upper': return { e: up, bool: true };
    case 'lower': return { e: low, bool: true };
    case 'alpha': return { e: bin('||', up, low), bool: true };
    case 'alnum': return { e: bin('||', bin('||', up, low), dig), bool: true };
    case 'space': return { e: bin('||', bin('==', x, ch(' ')), bin('==', x, ch('\n'))), bool: true };
    // toupper(x) = x - 32·(x es minúscula): el booleano vale 1 o 0 (el código del alumno se ejecuta con lenient).
    case 'toupper': return { e: bin('-', x, bin('*', int(32), low)), bool: false };
    default: return { e: bin('+', x, bin('*', int(32), up)), bool: false };
  }
}
/** ¿Se puede evaluar dos veces sin efectos (sin llamadas ni ++)? */
export const pure = (e: Expr): boolean => {
  const o = e as unknown as Record<string, unknown>;
  if (e.k === 'call' || e.k === 'inc') return false;
  return Object.values(o).every(x => (x && typeof x === 'object' && 'k' in (x as object) ? pure(x as Expr) : true));
};

export function parseProgram(src: string, lang: SrcLang): Parsed {
  const toks = tokenize(src, lang);
  let p = 0;
  const peek = (k = 0) => toks[Math.min(p + k, toks.length - 1)];
  const next = () => toks[p++];
  const is = (v: string, k = 0) => { const t = peek(k); return (t.t === 'op' || t.t === 'id') && t.v === v; };
  let ternaryOk = false;
  const fail = (m: string, t: Tok = peek()): never => { throw new CodeError(m, t.line, t.col); };
  const what = (t: Tok) => (t.t === 'eof' ? 'el final del código' : t.t === 'str' ? 'una cadena' : `«${t.v}»`);
  const expect = (v: string, why = '') => { if (!is(v)) fail(`se esperaba «${v}»${why} y hay ${what(peek())}`); return next(); };
  const ident = (why: string) => { const t = peek(); if (t.t !== 'id') fail(`se esperaba ${why} y hay ${what(t)}`); return next().v; };
  const types = TYPE_WORDS[lang];
  const isType = (k = 0) => peek(k).t === 'id' && peek(k).v in types;
  const noType = (k = 0) => peek(k).t === 'id' && NO_TYPES.has(peek(k).v);
  const java = lang === 'java';
  const MODS = new Set(['public', 'private', 'protected', 'static', 'final']);

  // Estructuras: sus nombres se reúnen antes (una clase de Java puede estar después de las funciones que la
  // usan); con typedef, en C el tipo se escribe sin struct.
  const stNames = new Set<string>(), typedefs = new Set<string>();
  const structs = new Map<string, string[]>();
  for (let k = 0; k + 2 < toks.length; k++) {
    const a = toks[k], b = toks[k + 1], c = toks[k + 2];
    if (a.t === 'id' && a.v === (java ? 'class' : 'struct') && b.t === 'id' && c.v === '{') stNames.add(b.v);
    if (!java && a.v === 'typedef' && b.v === 'struct') {
      let j = k + 2; while (j < toks.length && toks[j].v !== '}' && toks[j].t !== 'eof') j++;
      if (toks[j + 1]?.t === 'id') { stNames.add(toks[j + 1].v); typedefs.add(toks[j + 1].v); }
    }
  }
  /** ¿Empieza un tipo estructura en peek(k)? (struct Punto, o Punto en C++, Java y con typedef) */
  const stAt = (k = 0): { name: string; len: number } | null => {
    if (!java && is('struct', k) && peek(k + 1).t === 'id') return { name: peek(k + 1).v, len: 2 };
    const t = peek(k);
    if (t.t !== 'id' || !stNames.has(t.v)) return null;
    if (lang === 'c' && !typedefs.has(t.v)) {
      if (peek(k + 1).t === 'id' || is('*', k + 1)) fail(`en C el tipo se escribe struct ${t.v}`, t);
      return null;
    }
    return { name: t.v, len: 1 };
  };

  // ── 1. Firmas: se leen todas antes de los cuerpos, para poder llamar a una función escrita más abajo ──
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
  let word = ''; // el último tipo leído, tal como se escribió (char se lee como int)
  const readType = (where: string): 'int' | 'bool' | 'void' => {
    if (lang === 'cpp' && is('const')) next();
    if (noType()) fail(/^(string|String)$/.test(peek().v) ? `${peek().v}: las cadenas solo se reciben como parámetro; para recorrerlas usa un índice` : `${peek().v}: en estos ejercicios solo se usan ${java ? 'int, char y boolean' : 'int y char'}${java ? '' : ' (y bool)'}`);
    if (!isType()) fail(`se esperaba un tipo (${Object.keys(types).join(', ')}) ${where} y hay ${what(peek())}`);
    word = peek().v;
    return types[next().v];
  };
  const readParams = (): Sig['params'] => {
    const ps: Sig['params'] = [];
    expect('(');
    if (is('void') && is(')', 1)) next();
    while (!is(')')) {
      if (ps.length) expect(',', ' entre parámetros');
      const isConst = lang !== 'java' && is('const');
      if (isConst) next();
      const t0 = peek();
      const sa = stAt();
      if (sa) {
        // Estructuras: struct Punto p, struct Punto *p, struct Punto g[] (C); Punto p, Punto &p, const Punto &p,
        // Punto g[] (C++); Punto p, Punto[] g (Java).
        p += sa.len;
        let k: 'st' | 'stref' | 'starr' = 'st';
        if (java && is('[')) { next(); expect(']'); k = 'starr'; }
        else if (is('*')) {
          if (lang !== 'c') fail(java ? 'en Java no hay apuntadores: el parámetro es el objeto' : `en C++ la estructura se pasa por referencia: ${sa.name} &nombre`, peek());
          next(); k = 'stref';
          if (is('*')) fail('** no se admite en estos ejercicios', peek());
        } else if (is('&')) {
          if (lang !== 'cpp') fail(lang === 'c' ? `en C no hay referencias: usa un apuntador, struct ${sa.name} *p` : 'en Java no hay referencias con &: el parámetro es el objeto', peek());
          next(); k = isConst ? 'st' : 'stref';
        }
        const name = ident('el nombre del parámetro');
        if (is('[')) {
          if (k !== 'st') fail('un arreglo de estructuras se recibe como ' + (java ? `${sa.name}[] ${name}` : `${lang === 'c' ? 'struct ' : ''}${sa.name} ${name}[]`), t0);
          next(); if (peek().t === 'num') next(); expect(']'); k = 'starr';
          if (is('[')) fail('solo se admiten arreglos de estructuras de una dimensión', peek());
        }
        if (ps.some(x => x.name === name)) fail(`el parámetro ${name} está repetido`, t0);
        ps.push({ t: k, name, st: sa.name });
        continue;
      }
      // Cadenas: String s (Java), string s, const string &s o std::string s (C++).
      if ((java && is('String')) || (lang === 'cpp' && (is('string') || (is('std') && is('::', 1) && is('string', 2))))) {
        if (is('std')) { next(); next(); }
        next();
        if (lang === 'cpp' && is('&')) next();
        const name = ident('el nombre del parámetro');
        if (ps.some(x => x.name === name)) fail(`el parámetro ${name} está repetido`, t0);
        ps.push({ t: 'str', name });
        continue;
      }
      const ty = readType('del parámetro');
      if (ty === 'void') fail('un parámetro no puede ser void', t0);
      let isArr = false, dims = 0, cols = 0;
      if (java && is('[')) { next(); expect(']'); isArr = true; dims = 1; if (is('[')) { next(); expect(']'); dims = 2; } }
      if (!java && is('*')) { next(); isArr = true; if (is('*')) fail('int ** no se admite: una matriz se recibe como int m[][C], con el número de columnas', t0); }
      if (lang === 'cpp' && is('&')) fail('en estos ejercicios los parámetros int se pasan por valor (sin &)');
      const name = ident('el nombre del parámetro');
      if (is('[')) {
        next(); if (peek().t === 'num') next(); expect(']'); isArr = true; dims++;
        if (is('[')) {
          const ct = next();
          if (java) { expect(']'); }
          else {
            if (peek().t !== 'num') fail(`en ${lang === 'c' ? 'C' : 'C++'} el parámetro matriz lleva el número de columnas: int ${name}[][3]`, ct);
            cols = Number(next().v); expect(']');
          }
          dims++;
        }
      }
      if (dims > 2) fail('solo se admiten matrices de dos dimensiones', t0);
      if (dims === 2) {
        if (word !== 'int') fail('solo se admiten matrices de int', t0);
        if (ps.some(x => x.name === name)) fail(`el parámetro ${name} está repetido`, t0);
        ps.push({ t: 'mat', name, cols });
        continue;
      }
      if (isArr && word === 'char') {
        if (lang === 'cpp') fail(`en C++ la cadena se recibe como string ${name}`, t0);
        if (java) fail(`en Java la cadena se recibe como String ${name}`, t0);
      } else if (isArr && word !== 'int') fail('solo se admiten arreglos de int', t0);
      if (ps.some(x => x.name === name)) fail(`el parámetro ${name} está repetido`, t0);
      ps.push({ t: isArr ? (word === 'char' ? 'str' : 'arr') : ty as 'int' | 'bool', name });
    }
    expect(')');
    return ps;
  };
  const readDef = () => {
    while (java && peek().t === 'id' && MODS.has(peek().v)) next();
    const t0 = peek();
    const rs = stAt();
    if (rs && peek(rs.len).t === 'id' && is('(', rs.len + 1)) fail('en estos ejercicios las funciones devuelven int o void, no estructuras', t0);
    if (rs && is('{', rs.len)) fail('las estructuras se definen antes de las funciones, en el nivel principal', t0);
    const ret0 = readType('al inicio de la función');
    if (word === 'char') fail('en estos ejercicios las funciones devuelven int (un carácter se devuelve como su código)', t0);
    if (java && is('[')) fail('una función no puede devolver un arreglo en estos ejercicios');
    const nameTok = peek();
    const name = ident('el nombre de la función');
    if (name === 'main') {
      // main no se ejecuta: las pruebas llaman directamente a la función pedida.
      expect('('); let d = 1; while (d > 0) { const t = next(); if (t.t === 'eof') fail('falta «)»', nameTok); if (t.v === '(') d++; if (t.v === ')') d--; }
      skipBlock(); return;
    }
    if (!is('(')) fail(`se esperaba «(» después de ${name}: fuera de una función solo puede haber funciones`, peek());
    const params = readParams();
    if (is(';') && !java) { next(); return; } // prototipo
    if (!is('{')) fail('se esperaba «{» con el cuerpo de la función');
    if (defs.some(d => d.sig.name === name)) fail(`la función ${name} está definida dos veces`, nameTok);
    defs.push({ sig: { name, ret: ret0, params, tok: t0 }, body: p });
    skipBlock();
  };
  /** Los campos de una estructura (todos int): int a; int b, c; */
  const fieldDecl = (fields: string[]) => {
    const ft = peek();
    if (!is('int')) fail(ft.t === 'id' && (ft.v in types || NO_TYPES.has(ft.v) || stNames.has(ft.v)) ? `${ft.v}: en estos ejercicios los campos son int` : `se esperaba un campo (int nombre;) y hay ${what(ft)}`, ft);
    next();
    for (;;) {
      const nt = peek(); const f = ident('el nombre del campo');
      if (fields.includes(f)) fail(`el campo ${f} está repetido`, nt);
      if (is('[')) fail('en estos ejercicios los campos son int (sin arreglos)', peek());
      if (is('=')) fail('los campos no llevan valor inicial', peek());
      fields.push(f);
      if (is(',')) { next(); continue; }
      break;
    }
    expect(';', ' después del campo');
  };
  const addStruct = (name: string, fields: string[], tok: Tok) => {
    if (!fields.length) fail(`${name} no tiene campos`, tok);
    if (structs.has(name)) fail(`la estructura ${name} está definida dos veces`, tok);
    structs.set(name, fields);
  };
  /** struct Punto { int x; int y; };  o  typedef struct [Punto] { … } Punto; */
  const cStruct = () => {
    const t0 = peek();
    const td = is('typedef'); if (td) next();
    expect('struct', ' después de typedef');
    const tag = peek().t === 'id' ? next().v : '';
    if (!td && !tag) fail('la estructura necesita un nombre: struct Punto { … };', t0);
    expect('{', ` con los campos de ${tag || 'la estructura'}`);
    const fields: string[] = [];
    while (!is('}')) { if (peek().t === 'eof') fail(`falta cerrar la llave de ${tag || 'la estructura'}`, t0); fieldDecl(fields); }
    next();
    const alias = td ? ident('el nombre del tipo después de «}»') : '';
    if (!td && peek().t === 'id') fail(`después de la llave de ${tag} va «;» (las variables se declaran dentro de las funciones)`);
    expect(';', ' después de la llave de la estructura');
    for (const n of new Set([tag, alias].filter(Boolean))) addStruct(n, fields, t0);
  };
  /**
   * Una clase de Java: con campos (int) y su constructor es una estructura; si solo tiene métodos static, es
   * la clase que los contiene (class Main { … }). Puede haber clases anidadas (static class Punto).
   */
  const javaClass = () => {
    const t0 = expect('class');
    const nameTok = peek();
    const name = ident('el nombre de la clase');
    if (is('extends') || is('implements')) fail('en estos ejercicios las clases no heredan', peek());
    expect('{');
    const fields: string[] = [];
    let methods = 0, ctor = -1;
    while (!is('}')) {
      if (peek().t === 'eof') fail('falta cerrar la llave de la clase', t0);
      const save = p;
      while (peek().t === 'id' && MODS.has(peek().v)) next();
      if (is('class')) { javaClass(); continue; }
      if (is(name) && is('(', 1)) {
        const ct = next(); next();
        if (ctor >= 0) fail(`la clase ${name} tiene dos constructores`, ct);
        ctor = 0;
        while (!is(')')) {
          if (ctor) expect(',', ' entre parámetros');
          if (!is('int')) fail('el constructor recibe los campos, que son int', peek());
          next(); ident('el nombre del parámetro'); ctor++;
        }
        next(); skipBlock(); continue;
      }
      if ((isType() || noType() || stAt()) && peek(1).t === 'id' && (is(';', 2) || is(',', 2) || is('=', 2) || is('[', 2))) { fieldDecl(fields); continue; }
      p = save; readDef(); methods++;
    }
    next();
    if (fields.length) {
      if (methods) fail(`la clase ${name} tiene campos y métodos: en estos ejercicios la clase solo guarda sus campos (con su constructor) y las funciones van aparte, como static`, nameTok);
      if (ctor < 0) fail(`falta el constructor de ${name} (está en el código inicial): ${name}(${fields.map(f => `int ${f}`).join(', ')})`, nameTok);
      if (ctor !== fields.length) fail(`el constructor de ${name} recibe sus ${fields.length} campos`, nameTok);
      addStruct(name, fields, nameTok);
    } else if (ctor >= 0) fail(`la clase ${name} tiene constructor pero no campos`, nameTok);
  };
  while (peek().t !== 'eof') {
    if (java) {
      const save = p;
      while (peek().t === 'id' && MODS.has(peek().v)) next();
      if (is('class')) { javaClass(); continue; }
      p = save; readDef(); continue;
    }
    if (is('using')) { next(); expect('namespace'); ident('std'); expect(';'); continue; }
    if (is('typedef') || (is('struct') && (is('{', 1) || (peek(1).t === 'id' && is('{', 2))))) { cStruct(); continue; }
    readDef();
  }
  for (const d of defs) for (const q of d.sig.params) if (q.st && !structs.has(q.st)) fail(`falta la definición de ${java ? 'la clase' : 'struct'} ${q.st} (está en el código inicial)`, d.sig.tok);
  if (!defs.length) fail('no hay ninguna función: escribe la función que pide el enunciado', toks[0]);
  const sigs = new Map(defs.map(d => [d.sig.name, d.sig]));

  // ── 2. Cuerpos ──
  const used = new Set<string>();
  const info = new Map<string, FnInfo>();
  let cur: Sig, curInfo: FnInfo;
  let scopes: Map<string, Kind>[] = [];
  /** tipo de cada variable estructura (o arreglo de estructuras) de la función actual */
  let vst = new Map<string, string>();
  let loopDepth = 0;
  /** Columnas de la matriz `name` (un parámetro de la función actual; 0 si no se escribieron, como en Java). */
  const matCols = (name: string) => cur.params.find(q => q.name === name)?.cols ?? 0;
  const lookup = (name: string) => { for (let k = scopes.length - 1; k >= 0; k--) { const x = scopes[k].get(name); if (x) return x; } return undefined; };
  const declare = (name: string, t: Kind, tok: Tok) => {
    if (scopes[scopes.length - 1].has(name)) fail(`la variable ${name} ya está declarada`, tok);
    // Ocultar una variable con otra del mismo nombre no compila en Java y confunde en C y C++: no se admite.
    if (lookup(name)) fail(java ? `en Java no se puede volver a declarar ${name} dentro de su alcance` : `ya hay una variable ${name} en este alcance: usa otro nombre`, tok);
    if (sigs.has(name) && !java) fail(`${name} ya es el nombre de una función`, tok);
    scopes[scopes.length - 1].set(name, t);
  };
  const notValue = (x: E) => x.t === 'arr' || x.t === 'void' || x.t === 'str' || x.t === 'text' || x.t === 'mat' || x.t === 'obj' || x.t === 'sarr' || x.t === 'addr';
  const needBool = (x: E, where: string) => { if (notValue(x)) bad(x); if (java && x.t !== 'bool') fail(`en Java ${where} debe ser booleana (por ejemplo, x != 0)`, x.tok); };
  const needInt = (x: E, where: string) => { if (notValue(x)) bad(x); if (java && x.t === 'bool') fail(`en Java ${where} no puede ser un boolean`, x.tok); };
  const charAt = (s: string) => (java ? `${s}.charAt(i)` : `${s}[i]`);
  const fieldEx = (st?: string) => (st && structs.get(st)?.[0]) || 'campo';
  const bad = (x: E): never => fail(x.t === 'obj' ? `${x.name} es una estructura: usa uno de sus campos, como ${x.name}${x.ptr ? '->' : x.o?.i ? '[i].' : '.'}${fieldEx(x.st)}`
    : x.t === 'sarr' ? `${x.name} es un arreglo de estructuras: usa un campo de uno de sus elementos, como ${x.name}[i].${fieldEx(x.st)}`
    : x.t === 'addr' ? '& solo se usa para pasar una estructura a una función que recibe un apuntador' : x.t === 'arr' ? `${x.name ?? 'el arreglo'} es un arreglo: usa uno de sus elementos, como ${x.name ?? 'a'}[i]` : x.t === 'mat' ? `${x.name} es una matriz: usa uno de sus elementos, como ${x.name}[i][j]` : x.t === 'void' ? 'esa función es void y no devuelve un valor'
    : x.t === 'text' ? `${x.name} es una cadena: usa uno de sus caracteres, como ${charAt(x.name!)}, o su longitud` : 'una cadena solo puede ir en una instrucción de impresión', x.tok);
  const assignable = (target: 'int' | 'bool', x: E, tok: Tok) => {
    if (notValue(x)) bad(x);
    if (java && target !== x.t) fail(target === 'int' ? 'en Java un boolean no se puede guardar en un int' : 'en Java un int no se puede guardar en un boolean', tok);
  };

  /** El valor que se guarda en una variable char: un número se convierte (como (char) en Java). */
  const toChar = (x: E): Expr => (x.ch ? x.e : cast('char', x.e));

  // Expresiones, de menor a mayor precedencia.
  const PREC: [string[], BinOp[]][] = [[['||'], ['||']], [['&&'], ['&&']], [['==', '!='], ['==', '!=']], [['<', '<=', '>', '>='], ['<', '<=', '>', '>=']], [['+', '-'], ['+', '-']], [['*', '/', '%'], ['*', '/', '%']]];
  const binary = (level: number, allowStr: boolean): E => {
    if (level === PREC.length) return unary(allowStr);
    let a = binary(level + 1, allowStr);
    for (;;) {
      const t = peek();
      if (t.t !== 'op' || !PREC[level][0].includes(t.v)) break;
      next();
      const op = t.v as BinOp;
      const b = binary(level + 1, allowStr);
      if (op === '+' && allowStr && (a.t === 'str' || b.t === 'str')) {
        a = { e: a.e, t: 'str', tok: t, plus: [a, b] }; continue;
      }
      if (a.t === 'str' || b.t === 'str') fail('una cadena solo puede ir en una instrucción de impresión', a.t === 'str' ? a.tok : b.tok);
      if (op === '&&' || op === '||') { needBool(a, `cada lado de ${op}`); needBool(b, `cada lado de ${op}`); a = { e: bin(op, a.e, b.e), t: 'bool', tok: t }; continue; }
      if (op === '==' || op === '!=') {
        if (a.t === 'arr' || b.t === 'arr' || a.t === 'mat' || b.t === 'mat') fail('no se comparan arreglos completos: compara sus elementos', t);
        if (a.t === 'obj' || b.t === 'obj' || a.t === 'sarr' || b.t === 'sarr' || a.t === 'addr' || b.t === 'addr') fail('no se comparan estructuras completas: compara sus campos', t);
        if (java && a.t !== b.t) fail('en Java no se compara un int con un boolean', t);
        if (a.t === 'void' || b.t === 'void') bad(a.t === 'void' ? a : b);
        a = { e: bin(op, a.e, b.e), t: 'bool', tok: t }; continue;
      }
      needInt(a, `un operando de ${op}`); needInt(b, `un operando de ${op}`);
      a = { e: bin(op, a.e, b.e), t: ['<', '<=', '>', '>='].includes(op) ? 'bool' : 'int', tok: t };
    }
    if (is('?') && !ternaryOk) fail('el operador ? : solo se admite como valor completo de un return, una asignación o una declaración (x = c ? a : b;); en otros lugares usa if y else');
    if (is('&') || is('|') || is('^')) fail(`el operador ${peek().v} trabaja con bits; para «y» y «o» lógicos usa && y ||`);
    return a;
  };
  const expr = (allowStr = false): E => { const saved = ternaryOk; ternaryOk = false; try { return binary(0, allowStr); } finally { ternaryOk = saved; } };
  // Operador ? : como valor completo de return, asignación o declaración: se convierte en if y else.
  type V = E | { tern: true; c: E; a: V; b: V };
  const value = (): V => {
    const saved = ternaryOk; ternaryOk = true;
    try {
      const c0 = binary(0, false);
      if (!is('?')) return c0;
      next(); needBool(c0, 'la condición de ? :');
      const a = value(); expect(':', ' en el operador ? :'); const b = value();
      return { tern: true, c: c0, a, b };
    } finally { ternaryOk = saved; }
  };
  const lower = (x: V, mk: (e: E) => Stmt[]): Stmt[] =>
    'tern' in x ? [{ k: 'if', c: x.c.e, then: lower(x.a, mk), els: lower(x.b, mk) }] : mk(x);
  const one = (ss: Stmt[]): Stmt => (ss.length === 1 ? ss[0] : { k: 'if', c: bin('==', int(0), int(0)), then: ss });
  const builtin = (name: string, tok: Tok): string | null => {
    const m: Record<string, string> = { abs: '__abs', max: '__max', min: '__min' };
    if (java) {
      if (name === 'Math' && is('.')) { next(); const f = ident('una función de Math'); if (!(f in m)) fail(`Math.${f} no se admite (solo Math.abs, Math.max y Math.min)`, tok); return m[f]; }
      return null;
    }
    if (name === 'std' && is('::')) { next(); const f = ident('una función de std'); if (!(f in m)) fail(`std::${f} no se admite (solo abs, max y min)`, tok); return m[f]; }
    if (name in m && !sigs.has(name) && is('(')) return m[name];
    return null;
  };
  const args = (): E[] => {
    expect('(');
    const out: E[] = [];
    while (!is(')')) { if (out.length) expect(',', ' entre argumentos'); out.push(expr()); }
    expect(')');
    return out;
  };
  const textArg = (f: string, tok: Tok): E => {
    const as = args();
    if (as.length !== 1 || as[0].t !== 'text') fail(`${f} recibe una cadena, como ${f}(s)`, tok);
    return as[0];
  };
  const charCall = (f: string, kind: string, tok: Tok): E => {
    const as = args();
    if (as.length !== 1) fail(`${f} recibe un carácter, como ${f}(${java ? 's.charAt(i)' : 's[i]'})`, tok);
    needInt(as[0], `el argumento de ${f}`);
    if (!pure(as[0].e)) fail(`a ${f} pásale una variable o un carácter de la cadena, sin llamadas ni ++`, as[0].tok);
    const r = charFn(kind, as[0].e);
    // toupper/tolower dan un carácter (en C, su código como int; se guarda igual en una variable char).
    return r.bool ? { e: r.e, t: 'bool', tok } : { e: cast('char', r.e), t: 'int', tok, ch: true };
  };
  const callExpr = (name: string, tok: Tok): E => {
    if (!sigs.has(name)) {
      if (lang === 'c' && name === 'strlen') {
        if (!/#include\s*<string\.h>/.test(src)) fail('strlen necesita #include <string.h>', tok);
        const s = textArg('strlen', tok);
        return { e: { k: 'len', name: s.name! }, t: 'int', tok };
      }
      if (lang === 'cpp' && name === 'strlen') fail('en C++ la longitud de un string es s.length()', tok);
      if (!java && name in CTYPE && is('(')) {
        if (lang === 'c' && !/#include\s*<ctype\.h>/.test(src)) fail(`${name} necesita #include <ctype.h>`, tok);
        return charCall(name, CTYPE[name], tok);
      }
      if (java && name === 'Character' && is('.')) {
        next(); const f = ident('una función de Character');
        if (!(f in JCHAR)) fail(`Character.${f} no se admite (sí isDigit, isLetter, isLetterOrDigit, isUpperCase, isLowerCase, isWhitespace, toUpperCase y toLowerCase)`, tok);
        return charCall(`Character.${f}`, JCHAR[f], tok);
      }
    }
    const b = builtin(name, tok);
    if (b) {
      const as = args();
      const n = b === '__abs' ? 1 : 2;
      if (as.length !== n) fail(`${b.slice(2)} recibe ${n} ${n === 1 ? 'argumento' : 'argumentos'}`, tok);
      as.forEach(x => needInt(x, 'el argumento'));
      used.add(b);
      return { e: call(b, ...as.map(x => x.e)), t: 'int', tok };
    }
    const sig = sigs.get(name);
    if (!sig) fail(java && name === 'System' ? 'System.out solo se usa para imprimir, como instrucción' : `la función ${name} no está definida`, tok);
    const as = args();
    if (as.length !== sig!.params.length) fail(`${name} recibe ${sig!.params.length} ${sig!.params.length === 1 ? 'argumento' : 'argumentos'} y se llama con ${as.length}`, tok);
    as.forEach((x, i) => {
      const pt = sig!.params[i].t;
      if (pt === 'arr') { if (x.t !== 'arr') fail(x.t === 'mat' ? `el argumento ${i + 1} de ${name} debe ser un arreglo, y ${x.name} es una matriz` : `el argumento ${i + 1} de ${name} debe ser un arreglo`, x.tok); }
      else if (pt === 'mat') {
        if (x.t !== 'mat') fail(`el argumento ${i + 1} de ${name} debe ser una matriz`, x.tok);
        const want = sig!.params[i].cols ?? 0, have = matCols(x.name!);
        if (want && have && want !== have) fail(`${name} recibe una matriz de ${want} columnas y ${x.name} tiene ${have}`, x.tok);
      }
      else if (pt === 'str') { if (x.t !== 'text') fail(`el argumento ${i + 1} de ${name} debe ser una cadena`, x.tok); }
      else if (pt === 'starr') { if (x.t !== 'sarr' || x.st !== sig!.params[i].st) fail(`el argumento ${i + 1} de ${name} debe ser un arreglo de ${sig!.params[i].st}`, x.tok); }
      else if (pt === 'st' || pt === 'stref') {
        const want = sig!.params[i].st!;
        if (pt === 'stref' && lang === 'c') {
          if (!(x.t === 'addr' || (x.t === 'obj' && x.ptr)) || x.st !== want) fail(`el argumento ${i + 1} de ${name} es un apuntador a struct ${want}: pásale una dirección, como &${x.t === 'obj' && x.name ? x.name : 'p'}`, x.tok);
        } else if (x.t !== 'obj' || x.ptr || x.st !== want) fail(x.t === 'addr' ? `${name} recibe la estructura${pt === 'stref' ? ' por referencia' : ''}, sin &` : `el argumento ${i + 1} de ${name} debe ser una estructura ${want}`, x.tok);
      }
      else assignable(pt, x, x.tok);
    });
    curInfo.calls.add(name);
    const argE = (x: E, i: number): Expr => {
      const pt = sig!.params[i].t;
      if (pt === 'st') return { k: 'sval', o: x.o!, st: x.st!, jcopy: false };
      if (pt === 'stref') return { k: 'sref', o: x.o! };
      return x.e;
    };
    return { e: call(name, ...as.map(argE)), t: sig!.ret === 'void' ? 'void' : sig!.ret, tok };
  };
  const unary = (allowStr: boolean): E => {
    const t = peek();
    if (is('-')) { next(); const x = unary(false); needInt(x, 'el operando de -'); return { e: x.e.k === 'lit' ? int(-Number((x.e as { v: { n: bigint } }).v.n)) : neg(x.e), t: 'int', tok: t }; }
    if (is('+')) { next(); return unary(false); }
    if (is('!')) { next(); const x = unary(false); needBool(x, 'el operando de !'); return { e: not(x.e), t: 'bool', tok: t }; }
    if (is('++') || is('--')) {
      next(); const x = postfix(false);
      if (x.lv !== 'var') fail(`${t.v} solo se aplica a una variable`, t);
      needInt(x, `el operando de ${t.v}`);
      return { e: inc(x.name!, t.v as '++' | '--', false), t: 'int', tok: t, name: x.name, lv: undefined };
    }
    if (is('(') && (isType(1) || noType(1)) && is(')', 2)) {
      next(); const ty = peek(); next(); next();
      if (ty.v !== 'int' && ty.v !== 'char') fail(`la conversión (${ty.v}) no se admite: en estos ejercicios todo es int o char`, ty);
      const x = unary(false); needInt(x, 'lo que se convierte');
      return ty.v === 'char' ? { e: x.ch ? x.e : cast('char', x.e), t: 'int', tok: t, ch: true } : { e: x.ch ? cast('int', x.e) : x.e, t: 'int', tok: t };
    }
    if (lang === 'c' && is('&') && peek(1).t === 'id' && (lookup(peek(1).v) === 'obj' || lookup(peek(1).v) === 'sarr')) {
      next(); const x = postfix(false);
      if (x.t !== 'obj' || x.ptr) fail('& solo se usa para pasar una estructura por apuntador: &p o &g[i]', t);
      return { ...x, t: 'addr', lv: undefined, tok: t };
    }
    if (is('*') && lang === 'c' && peek(1).t === 'id' && lookup(peek(1).v) === 'optr') fail(`para leer un campo por medio del apuntador escribe ${peek(1).v}->campo (o (*${peek(1).v}).campo)`, t);
    if (is('*') || is('&')) fail(`${t.v} es de apuntadores; en estos ejercicios los arreglos se usan con corchetes, como a[i]`, t);
    return postfix(allowStr);
  };
  const postfix = (allowStr: boolean): E => {
    const x = primary(allowStr);
    if (is('++') || is('--')) {
      const t = next();
      if (x.lv !== 'var') fail(`${t.v} solo se aplica a una variable${x.lv === 'idx' ? ' en una expresión (como instrucción sí: a[i]++;)' : x.lv === 'fld' ? ' en una expresión (como instrucción sí: p.x++;)' : ''}`, t);
      needInt(x, `el operando de ${t.v}`);
      return { e: inc(x.name!, t.v as '++' | '--', true), t: 'int', tok: x.tok, name: x.name };
    }
    return x;
  };
  const primary = (allowStr: boolean): E => {
    const t = peek();
    if (t.t === 'num') {
      next();
      if (BigInt(t.v) > 2147483647n) fail(`${t.v} no cabe en un int`, t);
      return { e: int(Number(t.v)), t: 'int', tok: t };
    }
    if (t.t === 'chr') { next(); return allowStr ? { e: ch(t.v), t: 'int', tok: t, str: t.v, ch: true } : { e: ch(t.v), t: 'int', tok: t, ch: true }; }
    if (t.t === 'str') { next(); if (!allowStr) fail('una cadena solo puede ir en una instrucción de impresión', t); return { e: int(0), t: 'str', tok: t, str: t.v }; }
    if (lang === 'c' && is('(') && is('*', 1) && peek(2).t === 'id' && is(')', 3) && lookup(peek(2).v) === 'optr') {
      // (*p).campo es lo mismo que p->campo.
      next(); next(); const nt = next(); next();
      if (!is('.')) fail(`(*${nt.v}) es la estructura completa: usa uno de sus campos, (*${nt.v}).campo`, peek());
      next(); return field({ obj: nt.v, via: 'ptr' }, vst.get(nt.v)!, nt, nt.v);
    }
    if (is('(')) { next(); const saved = ternaryOk; ternaryOk = false; const x = expr(allowStr); ternaryOk = saved; expect(')'); return { ...x, lv: undefined }; }
    if (t.t === 'id') {
      if (t.v === 'true' || t.v === 'false') {
        if (lang === 'c' && !src.includes('stdbool')) fail(`${t.v} en C necesita #include <stdbool.h>`, t);
        next(); return { e: int(t.v === 'true' ? 1 : 0), t: 'bool', tok: t };
      }
      if (t.v === 'new' && java && stNames.has(peek(1).v)) fail(`new ${peek(1).v}(…) solo se usa al declarar una variable o al asignar la estructura completa: ${peek(1).v} q = new ${peek(1).v}(…); o g[i] = new ${peek(1).v}(…);`, t);
      if (t.v === 'new') fail(java ? 'new int[…] solo se usa al declarar un arreglo: int[] b = new int[5];' : 'new no se admite en estos ejercicios', t);
      if (types[t.v] || noType()) fail(`no se esperaba el tipo ${t.v} aquí`, t);
      next();
      if (is('(') || (java && (t.v === 'Math' || t.v === 'Character') && is('.')) || (!java && t.v === 'std' && is('::'))) return callExpr(t.v, t);
      const kind = lookup(t.v);
      if (!kind) fail(sigs.has(t.v) ? `${t.v} es una función: llámala con paréntesis, como ${t.v}(…)` : `la variable ${t.v} no está declarada`, t);
      if (kind === 'str') return strUse(t);
      if (kind === 'obj' || kind === 'optr' || kind === 'sarr') return structUse(t, kind);
      if (is('.') && java && (kind === 'arr' || kind === 'mat')) { next(); const f = ident('un campo'); fail(f === 'length' ? `usa el parámetro de ${kind === 'mat' ? 'los renglones' : 'la longitud'} en lugar de ${t.v}.length` : `${t.v}.${f} no se admite`, t); }
      if (kind === 'mat') {
        if (!is('[')) return { e: v(t.v), t: 'mat', tok: t, name: t.v };
        next(); const i = expr(); needInt(i, 'el índice del renglón'); expect(']', ' para cerrar el índice');
        if (!is('[')) fail(java && is('.') && is('length', 1) ? `usa el parámetro de las columnas en lugar de ${t.v}[i].length` : `${t.v}[…] es un renglón completo: en estos ejercicios se usa un elemento, como ${t.v}[i][j]`, t);
        next(); const j = expr(); needInt(j, 'el índice de la columna'); expect(']', ' para cerrar el índice');
        if (is('[')) fail(`${t.v} tiene dos dimensiones`, peek());
        if (is('.') && java) { next(); const f = ident('un campo'); fail(f === 'length' ? `usa el parámetro de las columnas en lugar de ${t.v}[i].length` : `.${f} no se admite`, t); }
        return { e: { k: 'idx2', name: t.v, i: i.e, j: j.e }, t: 'int', tok: t, name: t.v, lv: 'idx' };
      }
      if (is('[')) {
        if (kind !== 'arr') fail(`${t.v} no es un arreglo`, t);
        next(); const i = expr(); needInt(i, 'el índice'); expect(']', ' para cerrar el índice');
        if (is('[')) fail('solo se admiten arreglos de una dimensión', peek());
        return { e: at(t.v, i.e), t: 'int', tok: t, name: t.v, lv: 'idx' };
      }
      if (kind === 'char') return { e: v(t.v), t: 'int', tok: t, name: t.v, lv: 'var', ch: true };
      return { e: v(t.v), t: kind as T, tok: t, name: t.v, lv: kind === 'arr' ? undefined : 'var' };
    }
    return fail(`se esperaba una expresión y hay ${what(t)}`, t);
  };
  /** Un campo después de «.» o «->»: siempre un int. */
  const field = (o: ORef, st: string, t: Tok, name: string): E => {
    const ft = peek(); const f = ident('el nombre de un campo');
    const fs = structs.get(st)!;
    if (!fs.includes(f)) fail(`${st} no tiene el campo ${f} (sus campos son ${fs.join(', ')})`, ft);
    if (is('(')) fail(`${f} es un campo, no un método`, peek());
    if (is('.') || is('->') || is('[')) fail(`${f} es un campo int`, peek());
    return { e: fld(o, f), t: 'int', tok: t, name, lv: 'fld', o, f };
  };
  /** Una estructura: p.x, p->x (apuntador en C), g[i].x, o la estructura completa (como argumento o en una copia). */
  const structUse = (t: Tok, kind: 'obj' | 'optr' | 'sarr'): E => {
    const name = t.v, st = vst.get(name)!;
    const fx = () => (peek(1).t === 'id' ? peek(1).v : fieldEx(st));
    let o: ORef;
    if (kind === 'sarr') {
      if (java && is('.') && is('length', 1)) fail(`usa el parámetro de la longitud en lugar de ${name}.length`, t);
      if (!is('[')) {
        if (is('.') || is('->')) fail(`${name} es un arreglo de estructuras: usa un campo de uno de sus elementos, como ${name}[i].${fx()}`, peek());
        return { e: v(name), t: 'sarr', tok: t, name, st };
      }
      next(); const p0 = p; const i = expr(); needInt(i, 'el índice'); expect(']', ' para cerrar el índice');
      if (is('[')) fail(`${name} es un arreglo de una dimensión`, peek());
      // El índice tal como está escrito (g[j + 1]), para el mensaje.
      const ix = toks.slice(p0, p - 1).map(k => k.v).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');
      if (is('->')) fail(`${name}[${ix}] es una estructura, no un apuntador: el campo se lee con ${name}[${ix}].${fx()}`, peek());
      o = { obj: name, i: i.e };
    } else if (kind === 'optr') {
      if (is('.')) fail(`${name} es un apuntador: el campo se lee con ${name}->${fx()}`, peek());
      o = { obj: name, via: 'ptr' };
      if (!is('->')) return { e: v(name), t: 'obj', tok: t, name, st, o, ptr: true };
      next(); return field(o, st, t, name);
    } else {
      if (is('->')) fail(`${name} no es un apuntador: el campo se lee con ${name}.${fx()}`, peek());
      o = { obj: name };
    }
    if (!is('.')) return { e: v(name), t: 'obj', tok: t, name, st, o };
    next(); return field(o, st, t, name);
  };
  /** Una cadena: s[i] (o s.at(i), s.charAt(i)), su longitud o la cadena completa (como argumento). */
  const strUse = (t: Tok): E => {
    const s = t.v;
    const charOf = (iTok: Tok): E => {
      const i = expr(); needInt(i, 'el índice');
      // En C y C++ s[longitud] es el '\0' del final: se admite para los ciclos while (s[i] != '\0').
      return { e: { k: 'chr', name: s, i: i.e, ...(java ? {} : { nul: true }) }, t: 'int', tok: iTok, name: s, ch: true };
    };
    if (is('[')) {
      if (java) fail(`en Java los caracteres de un String se leen con ${s}.charAt(i)`, peek());
      next(); const x = charOf(t); expect(']', ' para cerrar el índice');
      if (is('[')) fail(`${s} es una cadena: tiene una sola dimensión`, peek());
      return x;
    }
    if (is('.')) {
      if (lang === 'c') fail(`en C una cadena es un arreglo de char: usa ${s}[i] y strlen(${s})`, peek());
      next(); const mt = peek(); const m = ident('un método de la cadena');
      const ok = java ? ['charAt', 'length'] : ['at', 'length', 'size'];
      if (!ok.includes(m)) fail(`${s}.${m} no se admite (solo ${ok.map(x => `${s}.${x}(…)`).join(', ')})`, mt);
      if (m === 'length' || m === 'size') { expect('('); expect(')', ` después de ${s}.${m}(`); return { e: { k: 'len', name: s }, t: 'int', tok: t }; }
      expect('('); const x = charOf(t); expect(')', ` para cerrar ${s}.${m}(…)`);
      if (m === 'at') (x.e as { nul?: boolean }).nul = undefined;
      return x;
    }
    return { e: v(s), t: 'text', tok: t, name: s };
  };

  /** Instrucciones de impresión: cada \n dentro de un texto termina una línea (print con salto). */
  const prints = (parts: (string | Expr)[], nl: boolean): Stmt[] => {
    const out: Stmt[] = [];
    let cur: (string | Expr)[] = [];
    for (const x of parts) {
      if (typeof x !== 'string' || !x.includes('\n')) { cur.push(x); continue; }
      const pieces = x.split('\n');
      pieces.forEach((piece, i) => {
        if (piece) cur.push(piece);
        if (i < pieces.length - 1) { out.push(print(true, ...cur)); cur = []; }
      });
    }
    if (cur.length || nl) out.push(print(nl, ...cur));
    return out;
  };

  // Impresión: printf, puts, cout y System.out.
  const strParts = (x: E): (string | Expr)[] => {
    if (x.t === 'str' && x.plus) {
      const side = (y: E) => (y.t === 'str' || y.str !== undefined ? strParts(y) : [y.e]);
      return [...side(x.plus[0]), ...side(x.plus[1])];
    }
    if (x.str !== undefined) return [x.str];
    if (x.t === 'arr' || x.t === 'void' || x.t === 'obj' || x.t === 'sarr' || x.t === 'addr' || x.t === 'mat') bad(x);
    if (x.t === 'bool') fail('imprimir un boolean muestra true o false; en estos ejercicios se imprimen números y texto', x.tok);
    return [x.e];
  };
  const printStmt = (): Stmt[] | null => {
    const t = peek();
    if (lang === 'c' || lang === 'cpp') {
      if (is('printf') && is('(', 1)) {
        next(); next();
        const f = peek(); if (f.t !== 'str') fail('printf empieza con una cadena de formato entre comillas', f);
        next();
        const as: E[] = [];
        while (is(',')) { next(); as.push(expr()); }
        expect(')'); expect(';', ' al final de la instrucción');
        const parts: (string | Expr)[] = [];
        let k = 0, lit = '';
        for (let q = 0; q < f.v.length; q++) {
          if (f.v[q] !== '%') { lit += f.v[q]; continue; }
          const spec = f.v[++q];
          if (spec === '%') { lit += '%'; continue; }
          if (spec !== 'd' && spec !== 'i') fail(`%${spec ?? ''}: en estos ejercicios printf solo imprime enteros con %d`, f);
          if (k >= as.length) fail(`falta el valor de un %d en printf`, f);
          if (lit) parts.push(lit); lit = '';
          needInt(as[k], 'lo que se imprime con %d'); parts.push(as[k++].e);
        }
        if (lit) parts.push(lit);
        if (k < as.length) fail('printf tiene más valores que %d', as[k].tok);
        return prints(parts, false);
      }
      if (is('puts') && is('(', 1)) {
        next(); next(); const s = peek(); if (s.t !== 'str') fail('puts imprime una cadena entre comillas', s); next(); expect(')'); expect(';');
        return prints([s.v], true);
      }
      if (is('putchar') && is('(', 1)) {
        next(); next(); const s = peek(); if (s.t !== 'chr') fail("putchar imprime un carácter, como putchar('*')", s); next(); expect(')'); expect(';');
        return prints([s.v], false);
      }
    }
    if (lang === 'cpp' && (is('cout') || (is('std') && is('::', 1) && is('cout', 2)))) {
      if (is('std')) { next(); next(); }
      if (!src.includes('using namespace std') && t.v === 'cout') fail('cout necesita using namespace std; (o escribe std::cout)', t);
      next();
      const parts: (string | Expr)[] = [];
      if (!is('<<')) fail('después de cout va <<');
      while (is('<<')) {
        next();
        if (is('endl') || (is('std') && is('::', 1) && is('endl', 2))) { if (is('std')) { next(); next(); } next(); parts.push('\n'); continue; }
        const x = binary(4, true); // << tiene menor precedencia que + y -
        if (x.t === 'str' && x.plus) fail('en C++ las cadenas no se unen con +: usa << entre cada parte', x.tok);
        if (x.str !== undefined) parts.push(x.str);
        else { if (x.t === 'arr' || x.t === 'void') bad(x); parts.push(x.e); }
      }
      expect(';', ' al final de la instrucción');
      return prints(parts, false);
    }
    if (java && is('System') && is('.', 1)) {
      next(); next(); if (!is('out')) fail('se esperaba System.out'); next(); expect('.');
      const m = ident('print, println o printf');
      if (m !== 'print' && m !== 'println' && m !== 'printf') fail(`System.out.${m} no se admite: usa print, println o printf`, t);
      expect('(');
      if (m === 'printf') {
        const f = peek(); if (f.t !== 'str') fail('printf empieza con una cadena de formato entre comillas', f); next();
        const as: E[] = []; while (is(',')) { next(); as.push(expr()); }
        expect(')'); expect(';');
        const parts: (string | Expr)[] = []; let k = 0, lit = '';
        for (let q = 0; q < f.v.length; q++) {
          if (f.v[q] !== '%') { lit += f.v[q]; continue; }
          const spec = f.v[++q];
          if (spec === '%') { lit += '%'; continue; }
          if (spec === 'n') { lit += '\n'; continue; }
          if (spec !== 'd') fail(`%${spec ?? ''}: en estos ejercicios printf solo imprime enteros con %d`, f);
          if (k >= as.length) fail('falta el valor de un %d en printf', f);
          if (lit) parts.push(lit); lit = '';
          needInt(as[k], 'lo que se imprime con %d'); parts.push(as[k++].e);
        }
        if (lit) parts.push(lit);
        return prints(parts, false);
      }
      if (is(')')) { if (m === 'print') fail('System.out.print necesita algo que imprimir'); next(); expect(';'); return prints([], true); }
      const x = expr(true);
      expect(')'); expect(';', ' al final de la instrucción');
      if (x.t === 'bool') fail('imprimir un boolean muestra true o false; en estos ejercicios se imprimen números y texto', x.tok);
      return prints(strParts(x), m === 'println');
    }
    return null;
  };

  // Instrucciones.
  /** Bloque o instrucción. Con `top` (el cuerpo de una función), las variables comparten el alcance de los parámetros. */
  const block = (top = false): Stmt[] => {
    if (is('{')) {
      next(); if (!top) scopes.push(new Map());
      const out: Stmt[] = [];
      while (!is('}')) { if (peek().t === 'eof') fail('falta cerrar una llave «}»'); out.push(...statement()); }
      next(); if (!top) scopes.pop();
      return out;
    }
    scopes.push(new Map());
    const s = statement();
    scopes.pop();
    return s;
  };
  const declStmt = (inFor: boolean): Stmt[] => {
    const t0 = peek();
    const ty = readType('');
    const isChar = word === 'char';
    if (ty === 'void') fail('una variable no puede ser void', t0);
    let jarr = false;
    if (java && is('[')) { next(); expect(']'); jarr = true; }
    const out: Stmt[] = [];
    const vars: [string, Expr?][] = [];
    const flush = () => { if (vars.length) { out.push(decl(isChar ? 'char' : 'int', ...vars)); vars.length = 0; } };
    for (;;) {
      const nt = peek();
      const name = ident('el nombre de la variable');
      let isArr = jarr, size: number | null = null;
      if (is('[')) {
        next(); isArr = true;
        if (!is(']')) { const s = peek(); if (s.t !== 'num') fail('el tamaño de un arreglo local debe ser un número fijo, como int b[10];', s); next(); size = Number(s.v); }
        expect(']');
      }
      if (isArr) {
        if (ty !== 'int' || isChar) fail(isChar ? 'no se admiten arreglos de char: la cadena se recibe como parámetro' : 'solo se admiten arreglos de int', t0);
        declare(name, 'arr', nt);
        let init: number[] | null = null;
        if (is('=')) {
          next();
          if (java && is('new')) {
            next(); if (!is('int')) fail('se esperaba new int[tamaño]'); next(); expect('[');
            const s = peek(); if (s.t !== 'num') fail('el tamaño del arreglo debe ser un número fijo, como new int[10]', s); next(); expect(']');
            size = Number(s.v);
          } else {
            expect('{', ' con los valores del arreglo'); init = [];
            while (!is('}')) {
              if (init.length) expect(',');
              const neg1 = is('-') ? (next(), -1) : 1;
              const s = peek(); if (s.t !== 'num') fail('los valores iniciales de un arreglo deben ser números', s); next();
              init.push(neg1 * Number(s.v));
            }
            next();
          }
        }
        flush();
        if (size === null && init === null) fail('falta el tamaño del arreglo', nt);
        if (size !== null && (size < 1 || size > 1000)) fail('el tamaño del arreglo debe estar entre 1 y 1000', nt);
        if (init && size !== null && init.length > size) fail('hay más valores que el tamaño del arreglo', nt);
        if (init && init.length && !(init.length === 1 && init[0] === 0 && size)) out.push(arr(name, [...init, ...Array(Math.max(0, (size ?? init.length) - init.length)).fill(0)]));
        else out.push(zeros(name, size ?? init!.length));
        if (java && init && size === null && !init.length) fail('un arreglo vacío no sirve en estos ejercicios', nt);
      } else {
        let init: V | undefined;
        let at0: Tok | undefined;
        if (is('=')) { at0 = next(); init = inFor ? expr() : value(); }
        const asg = (x: E) => { assignable(ty as 'int' | 'bool', x, at0!); return isChar ? toChar(x) : x.e; };
        const kind: Kind = isChar ? 'char' : ty as 'int' | 'bool';
        if (init && 'tern' in init) {
          // int x = c ? a : b;  →  int x; if (c) x = a; else x = b;
          declare(name, kind, nt);
          vars.push([name]); flush();
          out.push(...lower(init, x => [set(name, asg(x))]));
        } else {
          const e = init ? asg(init) : undefined;
          declare(name, kind, nt);
          vars.push(e ? [name, e] : [name]);
        }
      }
      if (is(',')) { next(); continue; }
      break;
    }
    flush();
    if (!inFor) expect(';', ' al final de la declaración');
    return out;
  };
  /**
   * Variable estructura local: struct Punto q = {1, 2}; o = g[i]; (una copia en C y C++); en Java,
   * Punto q = new Punto(1, 2); o = g[i]; (otra referencia al mismo objeto).
   */
  const structDecl = (sa: { name: string; len: number }): Stmt[] => {
    const t0 = peek(); p += sa.len;
    const st = sa.name, fs = structs.get(st);
    if (!fs) fail(`${st} no es una estructura definida`, t0);
    if (is('{')) fail('las estructuras se definen fuera de las funciones', peek());
    const alt = `guarda el índice (int k = 0;) o una copia (${java ? '' : lang === 'c' ? 'struct ' : ''}${st} q = ${java ? 'g[0]' : 'g[0]'};)`;
    if (is('*') || is('&')) fail(`en estos ejercicios no se declaran ${is('*') ? 'apuntadores' : 'referencias'} a estructuras: ${alt}`, peek());
    if (is('[')) fail('en estos ejercicios no se declaran arreglos de estructuras locales: trabaja con el que recibe la función', peek());
    const nt = peek(); const name = ident('el nombre de la variable');
    if (is('[')) fail('en estos ejercicios no se declaran arreglos de estructuras locales: trabaja con el que recibe la función', peek());
    if (!is('=')) fail(`la estructura ${name} necesita un valor inicial: ${java ? `${st} ${name} = new ${st}(…);` : `${lang === 'c' ? 'struct ' : ''}${st} ${name} = {…};`} o una copia de otra`, peek());
    next();
    let out: Stmt;
    const ctorArgs = (close: string): Expr[] => {
      const es: Expr[] = [];
      while (!is(close)) { if (es.length) expect(','); const x = expr(); needInt(x, 'el valor de un campo'); es.push(x.e); }
      next();
      if (es.length !== fs!.length) fail(`${st} tiene ${fs!.length} campos (${fs!.join(', ')}) y se dan ${es.length} valores`, nt);
      return es;
    };
    if (java && is('new')) {
      next(); const ct = peek(); if (ident('el nombre de la clase') !== st) fail(`se esperaba new ${st}(…)`, ct);
      expect('('); out = sdecl(st, name, ctorArgs(')'));
    } else if (!java && is('{')) { next(); out = sdecl(st, name, ctorArgs('}')); }
    else {
      const r = expr();
      if (r.t !== 'obj' || r.ptr) fail(r.ptr ? `${r.name} es un apuntador: ${alt}` : `${name} se inicializa con ${java ? `new ${st}(…)` : 'valores entre llaves'} o con otra estructura ${st}`, r.tok);
      if (r.st !== st) fail(`${r.name} es ${r.st} y ${name} es ${st}`, r.tok);
      out = scopy(st, name, r.o!, true);
    }
    declare(name, 'obj', nt); vst.set(name, st);
    expect(';', ' al final de la declaración');
    return [out];
  };
  /** a[i]++ o m[i][j]++ como instrucción. */
  const elemStep = (x: E, o: '++' | '--'): Stmt => x.lv === 'fld' ? { k: 'fstep', o: x.o!, f: x.f!, op: o } : x.e.k === 'idx2' ? { k: 'mstep', name: x.name!, i: x.e.i, j: x.e.j, op: o } : astep(x.name!, (x.e as { i: Expr }).i, o);
  /** Asignación, incremento o llamada (sin el ; final). */
  let newCount = 0;
  const simple = (): Stmt => {
    const t = peek();
    if (is('++') || is('--')) {
      next(); const x = postfix(false);
      if (x.lv === 'var') { needInt(x, `el operando de ${t.v}`); return step(x.name!, t.v as '++' | '--', true); }
      if (x.lv === 'idx') return elemStep(x, t.v as '++' | '--');
      fail(`${t.v} solo se aplica a una variable o a un elemento de un arreglo`, t);
    }
    // Un elemento de arreglo con ++ al final se trata aparte (a[i]++ no es una expresión del árbol).
    const x = primary(false);
    if ((is('++') || is('--')) && x.lv) {
      const o = next().v as '++' | '--';
      if (x.lv === 'var') { needInt(x, `el operando de ${o}`); return step(x.name!, o); }
      return elemStep(x, o);
    }
    const asg = ['=', '+=', '-=', '*=', '/=', '%='];
    if (peek().t === 'op' && asg.includes(peek().v)) {
      const opTok = next();
      if (x.t === 'obj') {
        // Una estructura completa: se copian los campos (en Java, la variable o el elemento pasa a ser otra referencia).
        if (opTok.v !== '=') fail(`${opTok.v} no se aplica a una estructura completa: usa sus campos`, opTok);
        if (x.ptr) fail(`no se reasigna el apuntador ${x.name}: cambia los campos (${x.name}->${fieldEx(x.st)} = …)`, opTok);
        if (java && is('new')) {
          // g[j] = new Alumno(…): un objeto nuevo (en una variable auxiliar) al que pasa a referirse g[j].
          next(); const ct = peek(); if (ident('el nombre de la clase') !== x.st) fail(`se esperaba new ${x.st}(…)`, ct);
          expect('(');
          const fs = structs.get(x.st!)!, es: Expr[] = [];
          while (!is(')')) { if (es.length) expect(','); const v = expr(); needInt(v, 'el valor de un campo'); es.push(v.e); }
          next();
          if (es.length !== fs.length) fail(`${x.st} tiene ${fs.length} campos (${fs.join(', ')}) y se dan ${es.length} valores`, ct);
          const tmp = `__new${newCount++}`;
          return { k: 'if', c: int(1), then: [sdecl(x.st!, tmp, es), scopy(x.st!, x.o!, obj(tmp), false)] };
        }
        const r = expr();
        if (r.t !== 'obj' || r.ptr) fail(r.ptr ? `${r.name} es un apuntador: copia los campos uno por uno` : `a una estructura ${x.st} solo se le asigna otra estructura ${x.st}`, r.tok);
        if (r.st !== x.st) fail(`${r.name} es ${r.st} y ${x.name} es ${x.st}`, r.tok);
        return scopy(x.st!, x.o!, r.o!, false);
      }
      if (!x.lv) fail(x.t === 'arr' ? `no se puede asignar un arreglo completo: asigna sus elementos (${x.name}[i] = …)` : x.t === 'mat' ? `no se puede asignar una matriz completa: asigna sus elementos (${x.name}[i][j] = …)` : x.e.k === 'chr' || x.t === 'text' ? `la cadena ${x.name} solo se lee: en estos ejercicios no se cambian sus caracteres` : 'a la izquierda de = debe haber una variable o un elemento de un arreglo', opTok);
      const v0 = value();
      const op = opTok.v as '=' | '+=' | '-=' | '*=' | '/=' | '%=';
      return one(lower(v0, rhs => {
        if (x.lv === 'var') {
          const k = lookup(x.name!);
          if (k === 'char') {
            if (op !== '=') fail(`${x.name} es char: en estos ejercicios se le asigna un valor con = (para contar o sumar, usa una variable int)`, opTok);
            assignable('int', rhs, opTok);
            return [set(x.name!, toChar(rhs))];
          }
          const vt = k as 'int' | 'bool';
          if (op === '=') assignable(vt, rhs, opTok); else { needInt(x, `la variable de ${op}`); needInt(rhs, `el lado derecho de ${op}`); }
          return [set(x.name!, rhs.e, op)];
        }
        if (op === '=') assignable('int', rhs, opTok); else needInt(rhs, `el lado derecho de ${op}`);
        if (x.lv === 'fld') return [{ k: 'fset', o: x.o!, f: x.f!, op, e: rhs.e }];
        if (x.e.k === 'idx2') return [{ k: 'mset', name: x.name!, i: x.e.i, j: x.e.j, op, e: rhs.e }];
        return [aset(x.name!, (x.e as { i: Expr }).i, rhs.e, op)];
      }));
    }
    if (x.e.k === 'call') return exec(x.e.f, ...x.e.args);
    return fail('esta instrucción no hace nada: se esperaba una asignación, un incremento o una llamada', t);
  };
  const statement = (): Stmt[] => {
    const t = peek();
    if (is(';')) { next(); return []; }
    if (is('{')) return block();
    const pr = printStmt(); if (pr) return pr;
    if (is('if')) {
      next(); expect('(', ' después de if'); const c = expr(); needBool(c, 'la condición de un if'); expect(')', ' para cerrar la condición');
      const then = block();
      let els: Stmt[] | undefined;
      if (is('else')) { next(); els = block(); }
      return [{ k: 'if', c: c.e, then, ...(els ? { els } : {}) }];
    }
    if (is('while')) {
      next(); expect('(', ' después de while'); const c = expr(); needBool(c, 'la condición de un while'); expect(')', ' para cerrar la condición');
      curInfo.loops = true; loopDepth++; const body = block(); loopDepth--;
      return [{ k: 'while', c: c.e, body }];
    }
    if (is('do')) {
      next(); curInfo.loops = true; loopDepth++; const body = block(); loopDepth--;
      expect('while', ' después del cuerpo de do'); expect('('); const c = expr(); needBool(c, 'la condición de un do-while'); expect(')'); expect(';', ' después de do { … } while (…)');
      return [{ k: 'do', body, c: c.e }];
    }
    if (is('for')) {
      next(); expect('(', ' después de for');
      scopes.push(new Map());
      let init: Stmt | undefined;
      if (!is(';')) {
        if (isType() || noType()) {
          const ds = declStmt(true);
          if (ds.length !== 1 || ds[0].k !== 'decl') fail('en la inicialización del for solo se declaran variables int', t);
          init = ds[0];
        } else init = simple();
      }
      expect(';', ' después de la inicialización del for');
      let c: Expr = bin('==', int(0), int(0));
      if (!is(';')) { const x = expr(); needBool(x, 'la condición de un for'); c = x.e; }
      expect(';', ' después de la condición del for');
      let upd: Stmt | undefined;
      if (!is(')')) upd = simple();
      if (is(',')) fail('en estos ejercicios el for actualiza una sola variable (sin coma)');
      expect(')', ' para cerrar el for');
      curInfo.loops = true; loopDepth++; const body = block(); loopDepth--;
      scopes.pop();
      return [{ k: 'for', ...(init ? { init } : {}), c, ...(upd ? { upd } : {}), body }];
    }
    if (is('return')) {
      next();
      if (is(';')) { next(); if (cur.ret !== 'void') fail(`${cur.name} debe devolver un valor: return seguido de una expresión`, t); return [ret()]; }
      const v0 = value();
      const ss = lower(v0, x => {
        if (cur.ret === 'void') fail(`${cur.name} es void: return no lleva valor`, x.tok);
        assignable(cur.ret as 'int' | 'bool', x, x.tok);
        return [ret(x.e)];
      });
      expect(';', ' al final de return');
      return ss;
    }
    if (is('break') || is('continue')) {
      next(); if (!loopDepth) fail(`${t.v} solo puede ir dentro de un ciclo`, t); expect(';');
      return [{ k: t.v as 'break' | 'continue' }];
    }
    if (is('switch')) fail('switch no se admite en este editor: usa if y else if', t);
    const sa = stAt();
    if (sa && (peek(sa.len).t === 'id' || is('*', sa.len) || is('&', sa.len) || is('[', sa.len) || is('{', sa.len))) return structDecl(sa);
    if (isType() || noType() || (lang === 'cpp' && is('const'))) return declStmt(false);
    if (peek().t === 'id' && peek(1).t === 'id') fail(`${t.v} no es un tipo que se admita aquí (usa int${java ? ' o boolean' : ''})`, t);
    const s = simple();
    expect(';', ' al final de la instrucción');
    return [s];
  };

  const funcs: Func[] = defs.map(d => {
    cur = d.sig; curInfo = { loops: false, calls: new Set() }; info.set(d.sig.name, curInfo);
    scopes = [new Map(d.sig.params.map((q): [string, Kind] => [q.name, q.t === 'st' ? 'obj' : q.t === 'stref' ? (lang === 'c' ? 'optr' : 'obj') : q.t === 'starr' ? 'sarr' : q.t]))];
    vst = new Map(d.sig.params.filter(q => q.st).map(q => [q.name, q.st!]));
    p = d.body;
    const body = block(true);
    const ps: [ParamTy, string, (number | string)?][] = d.sig.params.map((q): [ParamTy, string, (number | string)?] => q.t === 'mat' ? ['int[][]', q.name, q.cols || undefined]
      : q.t === 'st' ? ['S', q.name, q.st] : q.t === 'stref' ? ['S&', q.name, q.st] : q.t === 'starr' ? ['S[]', q.name, q.st]
      : [q.t === 'arr' ? 'int[]' : q.t === 'str' ? 'string' : 'int', q.name]);
    return fn(d.sig.name, d.sig.ret === 'void' ? 'void' : 'int', ps, body);
  });
  for (const b of used) funcs.push(BUILTIN[b]);
  return { funcs, sigs, info, structs };
}
