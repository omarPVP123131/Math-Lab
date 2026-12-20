// Lectura del código que escribe el alumno en Python (0.29.0) para «Escritura de programas»: un analizador de
// un subconjunto de Python que produce el mismo árbol de lang.ts que parse.ts, para ejecutarlo con el
// intérprete con la semántica de Python (`py`: // y % redondean hacia abajo) y las reglas de verdad de
// Python para números (`lenient`). Admite funciones (def) con parámetros enteros y listas de enteros,
// asignaciones (también múltiples: a, b = b, a + b), if/elif/else, while, for con range o sobre una lista,
// break, continue, return, pass, llamadas (también recursivas), abs, max, min y len, listas creadas con
// [0] * n o con sus valores, la expresión condicional como valor completo, e impresión con print (sep, end,
// f-strings, str(x) y repetición de cadenas como "*" * n), y variables de texto que se van juntando
// (fila += "*") para imprimirlas después. Las instrucciones fuera de las funciones se ignoran (como main en
// C): las pruebas llaman directamente a la función pedida.
//
// Desde 0.32.0, cadenas como parámetros (solo se leen): s[i], len(s), for c in s, variables con un carácter,
// comparaciones con 'a' (también 'a' <= c <= 'z'), c in "aeiou", ord, chr y los métodos de un carácter
// (isdigit, isalpha, isalnum, isupper, islower, isspace, upper, lower). Un parámetro es una cadena si lo dice
// la firma pedida o una anotación (s: str), o si se le pasa una cadena; es un carácter si se anota (c: str
// en una función que lo compara) o si se compara con un texto de una letra.
//
// Desde 0.34.0, clases con __init__ que solo guarda sus campos (enteros), como registros: parámetros objeto o
// lista de objetos (p.x, g[i].x, len(g), for a in g), otro nombre para un objeto (t = g[i]: el mismo objeto,
// como en Python), objetos nuevos (Punto(1, 2)) y el cambio de un elemento (g[i] = g[j]).
//
// Desde 0.60.0 (Programación 2), nodos: una clase cuyo __init__ guarda también enlaces a otros nodos
// (self.sig = sig, con sig=None por omisión, o self.sig = None), variables y parámetros que se refieren a un
// nodo, None, p.dato y p.sig (encadenados), Nodo(…), is None / is not None, un nodo como condición (while p:)
// y funciones que regresan un nodo (la nueva cabeza de la lista).
//
// Una variable de texto se guarda como una lista de piezas (BUF lugares) y su longitud (__n_nombre): cada
// cadena fija ocupa un lugar con su número en la tabla de piezas de la función; un número ocupa dos (la
// marca -1 y el valor). Al imprimirla, un ciclo recorre las piezas e imprime cada una.
import { fld, mcall, mexec, oself, osuper, scopy, sdecl, type ORef } from './lang';
import { lset, nf, nset, NUL, pcmp, pdecl, pset, type PExpr } from './lang';
import { bin, call, cast, ch, decl, exec, fn, int, neg, not, print, ret, set, v, aset, arr, at, type BinOp, type Expr, type Func, type Stmt, type ParamTy } from './lang';
import { CodeError, charFn, type ClassInfo, type Parsed } from './parse';
import { fclose, fopen, fprint, sbuf, type FLine, type FMode } from './lang';

interface Tok { t: 'id' | 'num' | 'str' | 'fstr' | 'op' | 'nl' | 'indent' | 'dedent' | 'eof'; v: string; line: number; col: number }

const OPS = ['**=', '//=', '->', '**', '//', '+=', '-=', '*=', '/=', '%=', '==', '!=', '<=', '>=', '+', '-', '*', '/', '%', '=', '<', '>', '(', ')', '[', ']', '{', '}', ',', ':', '.', ';', '&', '|', '^', '~', '!', '@'];

function tokenize(src: string): Tok[] {
  const toks: Tok[] = [];
  const lines = src.split('\n');
  const stack = [0];
  let depth = 0; // paréntesis abiertos: dentro de ellos los saltos de línea no cuentan
  const unesc = (s: string, l: number, c: number) => s.replace(/\\(.)/g, (_, x: string) => {
    const m: Record<string, string> = { n: '\n', '\\': '\\', '"': '"', "'": "'" };
    if (!(x in m)) throw new CodeError(x === 't' ? 'el tabulador \\t no se admite: usa espacios' : `secuencia de escape no admitida: \\${x} (solo \\n, \\\\, \\" y \\')`, l, c);
    return m[x];
  });
  for (let ln = 0; ln < lines.length; ln++) {
    const text = lines[ln];
    const line = ln + 1;
    if (!text.trim() || /^\s*#/.test(text)) continue;
    let i = 0;
    if (depth === 0) {
      const lead = /^[ \t]*/.exec(text)![0];
      if (lead.includes('\t')) throw new CodeError('la sangría tiene tabuladores: usa espacios (el editor sangra con 4)', line, 1);
      const w = lead.length;
      if (w > stack[stack.length - 1]) { stack.push(w); toks.push({ t: 'indent', v: '', line, col: 1 }); }
      else {
        while (w < stack[stack.length - 1]) { stack.pop(); toks.push({ t: 'dedent', v: '', line, col: 1 }); }
        if (w !== stack[stack.length - 1]) throw new CodeError('la sangría de esta línea no coincide con la de ningún bloque anterior', line, 1);
      }
      i = w;
    }
    while (i < text.length) {
      const ch = text[i];
      const col = i + 1;
      if (ch === ' ' || ch === '\t') { i++; continue; }
      if (ch === '#') break;
      if (ch === '\\' && i === text.length - 1) throw new CodeError('no se admite partir una línea con \\: usa paréntesis', line, col);
      if (/[0-9]/.test(ch)) {
        const m = /^[0-9_]+(\.[0-9]*)?([eE][-+]?[0-9]+)?[a-zA-Z]*/.exec(text.slice(i))![0];
        if (/[.eE]/.test(m) && !/^[0-9]+$/.test(m)) throw new CodeError(`${m}: en estos ejercicios solo se usan números enteros`, line, col);
        if (!/^[0-9]+$/.test(m)) throw new CodeError(`número no válido: ${m}`, line, col);
        if (m.length > 1 && m[0] === '0') throw new CodeError(`${m}: un número entero no puede empezar con 0`, line, col);
        toks.push({ t: 'num', v: m, line, col }); i += m.length; continue;
      }
      const sm = /^([fF]?)("|')/.exec(text.slice(i));
      if (sm && (sm[1] || /["']/.test(ch))) {
        const q = sm[2];
        if (text.startsWith(q.repeat(3), i + sm[1].length)) throw new CodeError('las cadenas de triple comilla no se admiten', line, col);
        let j = i + sm[0].length;
        while (j < text.length && text[j] !== q) j += text[j] === '\\' ? 2 : 1;
        if (text[j] !== q) throw new CodeError(`cadena sin cerrar: falta la comilla ${q}`, line, col);
        const raw = text.slice(i + sm[0].length, j);
        if (/[^\x20-\x7e]/.test(raw)) throw new CodeError('las cadenas solo pueden tener caracteres ASCII (sin acentos ni ñ)', line, col);
        toks.push(sm[1] ? { t: 'fstr', v: raw, line, col: col } : { t: 'str', v: unesc(raw, line, col), line, col });
        i = j + 1; continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(text.slice(i))![0];
        toks.push({ t: 'id', v: m, line, col }); i += m.length; continue;
      }
      const op = OPS.find(o => text.startsWith(o, i));
      if (!op) throw new CodeError(`carácter inesperado: ${ch}`, line, col);
      if (op === '(' || op === '[' || op === '{') depth++;
      if ((op === ')' || op === ']' || op === '}') && depth > 0) depth--;
      toks.push({ t: 'op', v: op, line, col }); i += op.length;
    }
    if (depth === 0) toks.push({ t: 'nl', v: '', line, col: text.length + 1 });
  }
  const end = lines.length;
  if (depth > 0) throw new CodeError('falta cerrar un paréntesis o un corchete', end, 1);
  while (stack.length > 1) { stack.pop(); toks.push({ t: 'dedent', v: '', line: end, col: 1 }); }
  toks.push({ t: 'eof', v: '', line: end, col: 1 });
  return toks;
}

/** Tipo estático: 'str' es texto que solo puede imprimirse (segmentos de la impresión). */
/** 'str': texto para imprimir; 'text': una cadena (parámetro) que se lee; 'char': uno de sus caracteres. */
/** 'obj': un objeto (registro); 'sarr': lista de objetos; 'new': Punto(1, 2), solo como valor de una asignación. */
type T = 'int' | 'bool' | 'arr' | 'void' | 'str' | 'text' | 'char' | 'mat' | 'obj' | 'sarr' | 'new' | 'ptr';
type PK = 'int' | 'bool' | 'arr' | 'str' | 'char' | 'mat' | 'st' | 'starr' | 'nptr';
const CHAR_METHODS: Record<string, string> = { isdigit: 'digit', isalpha: 'alpha', isalnum: 'alnum', isupper: 'upper', islower: 'lower', isspace: 'space', upper: 'toupper', lower: 'tolower' };
/** Segmento de texto impreso: literal, valor de una expresión o repetición (cadena * n). */
type Seg = { lit: string } | { e: Expr } | { rep: Seg[]; n: Expr } | { buf: string };
/** Con nodos (t 'ptr'): `pe` es la referencia (sin st, None); lv 'link' es p.sig y 'nfld' p.dato, con `np` el nodo. */
interface E { e: Expr; t: T; tok: Tok; name?: string; lv?: 'var' | 'idx' | 'fld' | 'link' | 'nfld'; segs?: Seg[]; pure?: boolean; mixed?: boolean; o?: ORef; st?: string; f?: string; args?: Expr[]; pe?: PExpr; np?: PExpr }
interface Sig { name: string; ret: 'int' | 'bool' | 'void' | 'ptr'; rst?: string; params: { t: PK; name: string; ann?: boolean; st?: string }[]; tok: Tok }
interface FnInfo { loops: boolean; calls: Set<string> }

const BUILTIN: Record<string, Func> = {
  __abs: fn('__abs', 'int', [['int', 'x']], [{ k: 'if', c: bin('<', v('x'), int(0)), then: [ret(neg(v('x')))] }, ret(v('x'))]),
  __max: fn('__max', 'int', [['int', 'x'], ['int', 'y']], [{ k: 'if', c: bin('>', v('x'), v('y')), then: [ret(v('x'))] }, ret(v('y'))]),
  __min: fn('__min', 'int', [['int', 'x'], ['int', 'y']], [{ k: 'if', c: bin('<', v('x'), v('y')), then: [ret(v('x'))] }, ret(v('y'))]),
};
const UNSUPPORTED: Record<string, string> = {
  sum: 'sum no se admite: suma los elementos con un ciclo',
  sorted: 'sorted no se admite: ordena con un ciclo',
  reversed: 'reversed no se admite: recorre la lista con range de atrás hacia adelante',
  input: 'input no se admite: la función recibe sus datos como parámetros',
  list: 'list no se admite: crea la lista con [0] * n',
  enumerate: 'enumerate no se admite: usa for i in range(len(a))',
  pow: 'pow no se admite: calcula la potencia con un ciclo',
  round: 'round no se admite: en estos ejercicios todo es entero',
  float: 'float no se admite: en estos ejercicios todo es entero',
  divmod: 'divmod no se admite: usa // y %',
  map: 'map no se admite: usa un ciclo',
  any: 'any no se admite: usa un ciclo', all: 'all no se admite: usa un ciclo',
};
/** Lugares de una variable de texto. */
const BUF = 4000;
/** Nombres habituales de un enlace (cuando el ejercicio no dice cuáles son). */
const LINK_NAMES = new Set(['sig', 'siguiente', 'next', 'ant', 'anterior', 'prev', 'izq', 'der', 'izquierdo', 'derecho', 'left', 'right']);
const KEYWORDS = new Set(['def', 'return', 'if', 'elif', 'else', 'while', 'for', 'in', 'break', 'continue', 'pass', 'and', 'or', 'not', 'True', 'False', 'None', 'is', 'lambda', 'global', 'nonlocal', 'class', 'import', 'from', 'try', 'except', 'with', 'yield', 'del', 'match', 'case']);

/**
 * `kinds`: tipo de cada parámetro de la función pedida ('int' o 'arr'), que en Python no se escribe; sin él
 * se deduce del uso (una lista se indexa, se mide con len o se recorre).
 */
export function parsePython(src: string, kinds?: { fn: string; params: ('int' | 'arr' | 'str' | 'mat' | 'st' | 'starr' | 'nptr')[]; st?: (string | undefined)[]; links?: Record<string, string[]> }, opts: { classes?: boolean } = {}): Parsed {
  const toks = tokenize(src);
  let p = 0;
  const peek = (k = 0) => toks[Math.min(p + k, toks.length - 1)];
  const next = () => toks[p++];
  const is = (val: string, k = 0) => { const t = peek(k); return (t.t === 'op' || t.t === 'id') && t.v === val; };
  const fail = (m: string, t: Tok = peek()): never => { throw new CodeError(m, t.line, t.col); };
  const what = (t: Tok) => (t.t === 'eof' ? 'el final del código' : t.t === 'nl' ? 'el final de la línea' : t.t === 'indent' ? 'una sangría' : t.t === 'dedent' ? 'el final del bloque' : t.t === 'str' || t.t === 'fstr' ? 'una cadena' : `«${t.v}»`);
  const expect = (val: string, why = '') => { if (!is(val)) fail(`se esperaba «${val}»${why} y hay ${what(peek())}`); return next(); };
  const ident = (why: string) => { const t = peek(); if (t.t !== 'id' || KEYWORDS.has(t.v)) fail(`se esperaba ${why} y hay ${what(t)}`); return next().v; };
  const endLine = (why = '') => { if (is(';')) fail('en estos ejercicios va una instrucción por línea (sin ;)'); if (peek().t !== 'nl') fail(`se esperaba el final de la línea${why} y hay ${what(peek())}`); next(); };

  // ── 1. Firmas (def nombre(parámetros):) y el cuerpo de cada una; lo demás se salta ──
  interface Def { sig: Sig; body: number; end: number }
  const defs: Def[] = [];
  /** Salta el bloque con sangría que empieza en la posición actual (después del salto de línea). */
  const skipBlock = () => {
    if (peek().t !== 'indent') return;
    let d = 0;
    do { const t = next(); if (t.t === 'indent') d++; if (t.t === 'dedent') d--; } while (d > 0 && peek().t !== 'eof');
  };
  const skipStatement = () => {
    while (peek().t !== 'nl' && peek().t !== 'eof') next();
    if (peek().t === 'nl') next();
    skipBlock();
  };
  const skipType = (): string => {
    // Anotación de tipo (int, list[int], List[int], str): solo cuenta str.
    const w = ident('un tipo');
    if (is('[')) { let d = 0; do { const t = next(); if (t.v === '[') d++; if (t.v === ']') d--; } while (d > 0); return ''; }
    return w;
  };
  const structs = new Map<string, string[]>();
  /** Enlaces de cada clase nodo, y el orden de los parámetros de su __init__ (los enlaces pueden valer None por omisión). */
  const links = new Map<string, string[]>();
  const ctors = new Map<string, { params: string[]; min: number }>();
  /** class Punto: con def __init__(self, x, y): self.x = x … (un registro: solo guarda sus campos). */
  const pyClass = () => {
    const t0 = next();
    const nameTok = peek();
    const name = ident('el nombre de la clase');
    if (is('(')) { next(); if (is('object')) next(); if (!is(')')) fail('en estos ejercicios las clases no heredan', peek()); next(); }
    expect(':', ' al final de la línea de class');
    if (peek().t !== 'nl') fail('el cuerpo de la clase va en las líneas siguientes, con sangría');
    next();
    if (peek().t !== 'indent') fail(`se esperaba el cuerpo de ${name} con sangría`);
    next();
    while (peek().t === 'nl') next();
    if (!(is('def') && is('__init__', 1))) fail(`la clase ${name} solo tiene su constructor, def __init__(self, …), que guarda los campos`, peek());
    next(); next(); expect('(');
    if (!is('self')) fail('el primer parámetro de __init__ es self', peek());
    next();
    const fields: string[] = [];
    const noneDef = new Set<string>();
    while (is(',')) {
      next(); const ft = peek(); const f = ident('el nombre de un campo');
      if (fields.includes(f)) fail(`el campo ${f} está repetido`, ft);
      if (is(':')) { next(); if (is('Optional') || is(name)) { next(); if (is('[')) { next(); ident('un tipo'); expect(']'); } } else skipType(); }
      if (is('=')) { next(); if (!is('None')) fail('solo un enlace puede tener valor por omisión, y es None', peek()); next(); noneDef.add(f); }
      else if (noneDef.size) fail('después de un parámetro con valor por omisión, los demás también lo llevan', ft);
      fields.push(f);
    }
    expect(')'); if (is('->')) { next(); expect('None'); }
    expect(':', ' al final de la línea de def');
    if (peek().t !== 'nl') fail('el cuerpo de __init__ va en las líneas siguientes, con sangría');
    next();
    if (peek().t !== 'indent') fail('se esperaba el cuerpo de __init__ con sangría');
    next();
    const set0 = new Set<string>();
    const lk: string[] = [...noneDef];
    const order: string[] = [];
    while (peek().t !== 'dedent' && peek().t !== 'eof') {
      if (peek().t === 'nl') { next(); continue; }
      const st = peek();
      if (!(is('self') && is('.', 1))) fail('__init__ solo guarda cada campo: self.campo = campo', st);
      next(); next(); const ft = peek(); const f = ident('el nombre del campo');
      if (is(':')) { next(); if (is('Optional') || is(name)) { next(); if (is('[')) { next(); ident('un tipo'); expect(']'); } } else skipType(); }
      expect('=', ' en self.campo = campo');
      const vt = peek();
      if (vt.t === 'id' && vt.v === 'None' && !fields.includes(f)) {
        // self.sig = None: un enlace que empieza sin nodo.
        if (set0.has(f) || lk.includes(f) && order.includes(f)) fail(`el campo ${f} está repetido`, ft);
        next(); if (!lk.includes(f)) lk.push(f); order.push(f); set0.add(f); endLine(); continue;
      }
      if (vt.t !== 'id' || vt.v !== f || !fields.includes(f)) fail(`__init__ solo guarda cada campo con su parámetro: self.${f} = ${f}`, vt);
      next(); set0.add(f); order.push(f); endLine();
    }
    if (peek().t === 'dedent') next();
    for (const f of fields) if (!set0.has(f)) fail(`__init__ no guarda el campo ${f} (falta self.${f} = ${f})`, nameTok);
    // Enlaces: los que dice el ejercicio, los que valen None por omisión o se guardan como None, y los que el
    // código usa como nodos (x.f is None, x.f = None, x.f.otro).
    const given = kinds?.links?.[name];
    for (const f of fields) {
      if (lk.includes(f)) continue;
      const re = new RegExp(`\\.${f}\\s*(is\\b|=\\s*None\\b|\\.\\w)`);
      if (given ? given.includes(f) : re.test(src) || LINK_NAMES.has(f)) lk.push(f);
    }
    if (lk.length) {
      const ints = fields.filter(f => !lk.includes(f));
      const ordered = [...order.filter(f => lk.includes(f))];
      for (const f of lk) if (!ordered.includes(f)) ordered.push(f);
      links.set(name, ordered);
      ctors.set(name, { params: fields, min: fields.length - noneDef.size });
      if (structs.has(name)) fail(`la clase ${name} está definida dos veces`, t0);
      structs.set(name, ints);
      while (peek().t === 'nl') next();
      if (peek().t !== 'dedent' && peek().t !== 'eof') fail(`la clase ${name} solo tiene __init__: las funciones van fuera de la clase, sin sangría`, peek());
      if (peek().t === 'dedent') next();
      return;
    }
    while (peek().t === 'nl') next();
    if (peek().t !== 'dedent' && peek().t !== 'eof') fail(`la clase ${name} solo tiene __init__: las funciones van fuera de la clase, sin sangría`, peek());
    if (peek().t === 'dedent') next();
    if (!fields.length) fail(`${name} no tiene campos`, nameTok);
    if (structs.has(name)) fail(`la clase ${name} está definida dos veces`, t0);
    structs.set(name, fields);
  };
  // Clases con métodos (0.70.0, solo con opts.classes): __init__ y los métodos, cada uno con self como primer parámetro;
  // los atributos son los que se crean con self.x = … (los privados empiezan con dos guiones bajos, self.__x).
  // Herencia (0.73.0): `base`, la clase de la que hereda (definida antes); `superCtor`, si __init__ llama al de la base.
  interface CDef { name: string; fields: string[]; tok: Tok; ctor?: Def; methods: Def[]; base?: string; superCtor?: boolean }
  const cdefs: CDef[] = [];
  let curCls: CDef | null = null;
  const cdOf = (n: string) => cdefs.find(x => x.name === n);
  const chainCd = (cd: CDef): CDef[] => { const out: CDef[] = []; for (let d: CDef | undefined = cd; d && out.length < 10; d = d.base ? cdOf(d.base) : undefined) out.push(d); return out; };
  const hasField = (cd: CDef, f: string) => chainCd(cd).some(d => d.fields.includes(f));
  const allFields = (cd: CDef) => chainCd(cd).reverse().flatMap(d => d.fields);
  const findMethod = (cd: CDef, m: string): Def | undefined => { for (const d of chainCd(cd)) { const md = d.methods.find(x => x.sig.name === m); if (md) return md; } return undefined; };
  const pyOClass = () => {
    const t0 = next();
    const nameTok = peek();
    const name = ident('el nombre de la clase');
    let base: string | undefined;
    if (is('(')) {
      next();
      if (is('object')) next();
      else if (!is(')')) {
        // Herencia (0.73.0): class Ahorro(Cuenta), con Cuenta definida antes.
        const bt = peek(); base = ident('el nombre de la clase base');
        if (base === name) fail(`${name} no puede heredar de sí misma`, bt);
        if (!cdefs.some(c => c.name === base)) fail(`la clase base ${base} debe estar definida antes de ${name}`, bt);
        if (is(',')) fail('en estos ejercicios una clase hereda de una sola clase', peek());
      }
      expect(')');
    }
    expect(':', ' al final de la línea de class');
    if (peek().t !== 'nl') fail('el cuerpo de la clase va en las líneas siguientes, con sangría');
    next();
    if (peek().t !== 'indent') fail(`se esperaba el cuerpo de ${name} con sangría`);
    next();
    if (cdefs.some(c => c.name === name)) fail(`la clase ${name} está definida dos veces`, t0);
    const cd: CDef = { name, fields: [], tok: nameTok, methods: [], ...(base ? { base } : {}) };
    const bcd = base ? cdOf(base) : undefined;
    while (peek().t !== 'dedent' && peek().t !== 'eof') {
      if (peek().t === 'nl') { next(); continue; }
      if (is('@')) fail('en estos ejercicios no se usan decoradores (@property, @staticmethod): escribe métodos normales, como en el código inicial', peek());
      if (!is('def')) fail(peek().t === 'id' && is('=', 1) ? 'los atributos se crean en __init__, con self.atributo = valor' : `dentro de la clase solo van sus métodos (def …), con sangría`, peek());
      const dt = next();
      const mt = peek(); const m = ident('el nombre del método');
      expect('(', ` después de ${m}`);
      if (!is('self')) fail(`el primer parámetro de ${m} es self`, peek());
      next();
      const params: Sig['params'] = [];
      while (is(',')) {
        next(); const pt = peek(); const pn = ident('el nombre del parámetro');
        if (pn === 'self') fail('self va una sola vez, como primer parámetro', pt);
        if (is(':')) { next(); skipType(); }
        if (is('=')) fail('los parámetros con valor por omisión no se admiten', peek());
        if (params.some(x => x.name === pn)) fail(`el parámetro ${pn} está repetido`, pt);
        params.push({ t: 'int', name: pn });
      }
      expect(')');
      if (is('->')) { next(); if (is('None')) next(); else skipType(); }
      expect(':', ' al final de la línea de def');
      if (peek().t !== 'nl') fail(`el cuerpo de ${m} va en las líneas siguientes, con sangría`);
      next();
      if (peek().t !== 'indent') fail(`se esperaba el cuerpo de ${m} con sangría`);
      const body = p;
      skipBlock();
      const d: Def = { sig: { name: m, ret: 'void', params, tok: dt }, body, end: p };
      // Regresa un valor si algún return lleva expresión.
      for (let k = body; k < p; k++) if (toks[k].t === 'id' && toks[k].v === 'return' && toks[k + 1] && toks[k + 1].t !== 'nl') d.sig.ret = 'int';
      if (m === '__init__') {
        if (cd.ctor) fail(`${name} tiene dos __init__`, mt);
        if (d.sig.ret !== 'void') fail('__init__ no regresa nada (sin return con valor)', mt);
        cd.ctor = d;
      } else {
        if (cd.methods.some(x => x.sig.name === m)) fail(`el método ${m} está definido dos veces`, mt);
        if (m.startsWith('__') && m.endsWith('__')) fail(`${m} no se admite en estos ejercicios: escribe los métodos del código inicial`, mt);
        cd.methods.push(d);
      }
    }
    if (peek().t === 'dedent') next();
    // Un método con el nombre de uno de la base lo redefine: con los mismos parámetros (0.73.0).
    for (const m of bcd ? cd.methods : []) {
      const b = findMethod(bcd!, m.sig.name);
      if (b && b.sig.params.length !== m.sig.params.length) fail(`${m.sig.name} ya está en ${base} con ${b.sig.params.length} ${b.sig.params.length === 1 ? 'parámetro' : 'parámetros'} (además de self): para redefinirlo, escríbelo con los mismos parámetros`, m.sig.tok);
    }
    // Los atributos: los que se crean con self.x = … (primero los de __init__, en orden).
    for (const d of [...(cd.ctor ? [cd.ctor] : []), ...cd.methods]) {
      for (let k = d.body; k + 3 < d.end; k++) {
        if (toks[k].t === 'id' && toks[k].v === 'self' && toks[k + 1].v === '.' && toks[k + 2].t === 'id' && toks[k + 3].v === '=' && ['nl', 'indent', 'dedent'].includes(toks[k - 1]?.t)) {
          const f = toks[k + 2].v;
          if (cd.methods.some(x => x.sig.name === f) || (bcd && findMethod(bcd, f))) fail(`${f} es un método: un atributo necesita otro nombre`, toks[k + 2]);
          // Un atributo heredado ya existe: asignarlo no crea otro (0.73.0).
          if (bcd && hasField(bcd, f)) continue;
          if (!cd.fields.includes(f)) {
            if (d !== cd.ctor) fail(`el atributo ${f} se crea en ${d.sig.name}: todos los atributos se crean en __init__`, toks[k + 2]);
            cd.fields.push(f);
          }
        }
      }
    }
    cdefs.push(cd);
  };
  while (peek().t !== 'eof') {
    if (peek().t === 'nl') { next(); continue; }
    if (peek().t === 'indent') fail('sangría inesperada: las funciones empiezan sin sangría');
    if (opts.classes && is('class')) { pyOClass(); continue; }
    if (is('import') || is('from')) fail('en estos ejercicios no se usa import', peek());
    if (is('class')) { pyClass(); continue; }
    if (!is('def')) { skipStatement(); continue; }
    const t0 = next();
    const nameTok = peek();
    const name = ident('el nombre de la función');
    expect('(', ` después de ${name}`);
    const params: Sig['params'] = [];
    while (!is(')')) {
      if (params.length) expect(',', ' entre parámetros');
      const pt = peek();
      const pn = ident('el nombre del parámetro');
      let ann = '';
      if (is(':')) { next(); ann = skipType(); }
      if (is('=')) fail('los parámetros con valor por omisión no se admiten', peek());
      if (params.some(x => x.name === pn)) fail(`el parámetro ${pn} está repetido`, pt);
      params.push({ t: ann === 'str' ? 'str' : 'int', name: pn, ...(ann === 'str' ? { ann: true } : {}) });
    }
    next();
    if (is('->')) { next(); if (is('None')) next(); else skipType(); }
    expect(':', ' al final de la línea de def');
    if (peek().t !== 'nl') fail('el cuerpo de la función va en las líneas siguientes, con sangría');
    next();
    if (peek().t !== 'indent') fail(`se esperaba el cuerpo de ${name} con sangría`);
    if (defs.some(d => d.sig.name === name)) fail(`la función ${name} está definida dos veces`, nameTok);
    const body = p;
    skipBlock();
    defs.push({ sig: { name, ret: 'void', params, tok: t0 }, body, end: p });
  }
  if (opts.classes && !cdefs.length) fail('no hay ninguna clase: escribe la clase que pide el enunciado (está en el código inicial)', toks[0]);
  if (!defs.length && !opts.classes) fail('no hay ninguna función: escribe la función que pide el enunciado (def …)', toks[0]);
  const sigs = new Map(defs.map(d => [d.sig.name, d.sig]));
  // Un parámetro es una lista si se indexa (a[i]), se mide (len(a)) o se recorre (for x in a); una función
  // devuelve un valor si tiene algún return con expresión.
  for (const d of defs) {
    for (let k = d.body; k < d.end; k++) {
      const t = toks[k], nx = toks[k + 1], pv = toks[k - 1];
      const prm = d.sig.params.find(x => x.name === t.v && t.t === 'id');
      // Un objeto: p.campo (un campo de alguna clase); una lista de objetos: g[i].campo.
      const ofField = (f?: Tok) => (f?.t === 'id' && !(f.v in CHAR_METHODS) ? [...structs].find(([, fs]) => fs.includes(f.v))?.[0] : undefined);
      const ofNode = (f?: Tok) => (f?.t === 'id' ? [...links].find(([n, ls]) => ls.includes(f.v) || structs.get(n)!.includes(f.v))?.[0] : undefined);
      if (prm && prm.t === 'int' && nx?.v === '.' && ofNode(toks[k + 2])) { prm.t = 'nptr'; prm.st = ofNode(toks[k + 2]); }
      if (prm && prm.t === 'int' && links.size && ((nx?.v === 'is') || (pv?.v === 'is' && toks[k - 2]?.t === 'id'))) { prm.t = 'nptr'; prm.st = [...links.keys()][0]; }
      if (prm && prm.t === 'int' && nx?.v === '.' && ofField(toks[k + 2])) { prm.t = 'st'; prm.st = ofField(toks[k + 2]); }
      if (prm && (prm.t === 'int' || prm.t === 'arr') && nx?.v === '[') {
        let q = k + 2, depth = 1;
        while (q < d.end && depth > 0) { if (toks[q].v === '[') depth++; else if (toks[q].v === ']') depth--; q++; }
        if (depth === 0 && toks[q]?.v === '.' && ofField(toks[q + 1])) { prm.t = 'starr'; prm.st = ofField(toks[q + 1]); }
      }
      if (prm && prm.t === 'int' && ((nx?.t === 'op' && nx.v === '[') || (pv?.v === '(' && toks[k - 2]?.v === 'len') || (pv?.v === 'in' && nx?.v === ':'))) prm.t = 'arr';
      // Una matriz (lista de listas) se indexa dos veces: m[i][j].
      if (prm && prm.t === 'arr' && nx?.v === '[') {
        let q = k + 2, depth = 1;
        while (q < d.end && depth > 0) { if (toks[q].v === '[') depth++; else if (toks[q].v === ']') depth--; q++; }
        if (depth === 0 && toks[q]?.v === '[') prm.t = 'mat';
      }
      // Un carácter: se compara con un texto de una letra, se busca en un texto (c in "aeiou"), se le aplica un
      // método de carácter (c.isdigit()) o se pasa a ord.
      const cmpStr = (a?: Tok, b?: Tok) => a?.t === 'op' && ['==', '!=', '<', '<=', '>', '>='].includes(a.v) && b?.t === 'str' && b.v.length === 1;
      if (prm && (prm.t === 'int' || prm.ann) && (cmpStr(nx, toks[k + 2]) || (pv && cmpStr(pv, toks[k - 2]) && toks[k - 2].t === 'str')
        || (nx?.v === 'in' && toks[k + 2]?.t === 'str') || (nx?.v === '.' && toks[k + 2]?.v in CHAR_METHODS) || (pv?.v === '(' && toks[k - 2]?.v === 'ord'))) prm.t = 'char';
      if (t.t === 'id' && t.v === 'return' && nx && nx.t !== 'nl') d.sig.ret = 'int';
    }
    if (kinds && kinds.fn === d.sig.name && kinds.params.length === d.sig.params.length) d.sig.params.forEach((q, i) => { q.t = kinds.params[i]; if (kinds.st?.[i]) q.st = kinds.st[i]; else delete q.st; });
    for (const q of d.sig.params) if ((q.t === 'st' || q.t === 'starr') && (!q.st || !structs.has(q.st))) fail(`falta la clase ${q.st ?? 'del parámetro ' + q.name} (está en el código inicial)`, d.sig.tok);
  }
  // Una cadena que se pasa a otra función (f(s), con s parámetro cadena) hace cadena a ese parámetro.
  for (let changed = true; changed;) {
    changed = false;
    for (const d of defs) {
      for (let k = d.body; k < d.end; k++) {
        const callee = sigs.get(toks[k].v);
        if (toks[k].t !== 'id' || !callee || toks[k + 1]?.v !== '(') continue;
        let arg = 0, depth = 0;
        for (let j = k + 2; j < d.end; j++) {
          const x = toks[j];
          if (x.v === '(' || x.v === '[') depth++;
          else if (x.v === ')' || x.v === ']') { if (depth === 0) break; depth--; }
          else if (x.v === ',' && depth === 0) { arg++; continue; }
          const before = toks[j - 1].v, after = toks[j + 1]?.v;
          if (x.t === 'id' && depth === 0 && (before === '(' || before === ',') && (after === ',' || after === ')')) {
            const q = callee.params[arg];
            if (q && q.t !== 'str' && d.sig.params.find(z => z.name === x.v)?.t === 'str' && !(kinds && kinds.fn === callee.name)) { q.t = 'str'; changed = true; }
          }
        }
      }
    }
  }

  // Un parámetro que se pasa como enlace de un nodo nuevo (Nodo(x, cab)) o a un parámetro nodo de otra función
  // también es un nodo.
  /** Nombres de la función que se refieren a nodos (parámetros y variables), por cómo se usan. */
  const nodeNames = (d: Def): Set<string> => {
    const node = new Set(d.sig.params.filter(q => q.t === 'nptr').map(q => q.name));
    const allF = new Set([...links].flatMap(([n, ls]) => [...ls, ...structs.get(n)!]));
    const allL = new Set([...links.values()].flat());
    const isStart = (k: number) => !toks[k - 1] || ['nl', 'indent', 'dedent'].includes(toks[k - 1].t);
    for (let changed = true; changed;) {
      changed = false;
      const add = (n?: Tok) => { if (n?.t === 'id' && !KEYWORDS.has(n.v) && !node.has(n.v) && !sigs.has(n.v) && !links.has(n.v)) { node.add(n.v); changed = true; } };
      for (let k = d.body; k < d.end; k++) {
        const t = toks[k], nx = toks[k + 1], pv = toks[k - 1];
        if (t.t !== 'id') continue;
        if (nx?.v === '.' && allF.has(toks[k + 2]?.v) && pv?.v !== '.') add(t);
        if (nx?.v === 'is' || (pv?.v === 'is' && nx?.t !== 'id') || (pv?.v === 'not' && toks[k - 2]?.v === 'is')) { if (t.v !== 'None') add(t); }
        if (pv?.v === 'is' && t.v !== 'None') add(toks[k - 2]);
        if (isStart(k) && nx?.v === '=' && sigs.get(toks[k + 2]?.v)?.ret === 'ptr' && toks[k + 3]?.v === '(') add(t);
        // x.sig = nombre, nombre = x.sig, a = b entre nodos, a = Nodo(…), a = None
        if (pv?.v === '=' && allL.has(toks[k - 2]?.v) && toks[k - 3]?.v === '.' && nx?.t === 'nl') add(t);
        if (isStart(k) && nx?.v === '=') {
          const r = toks[k + 2], r2 = toks[k + 3];
          if ((r?.t === 'id' && r.v === 'None') || (r && links.has(r.v) && r2?.v === '(')) add(t);
          else if (r?.t === 'id' && r2?.v === '.' && allL.has(toks[k + 4]?.v)) { let j = k + 5; while (toks[j]?.v === '.' && allL.has(toks[j + 1]?.v)) j += 2; if (toks[j]?.t === 'nl') add(t); }
          else if (r?.t === 'id' && r2?.t === 'nl') { if (node.has(r.v)) add(t); else if (node.has(t.v)) add(r); }
        }
      }
    }
    return node;
  };
  for (let changed = links.size > 0; changed;) {
    changed = false;
    for (const d of defs) {
      if (!(kinds && kinds.fn === d.sig.name)) {
        const ns = nodeNames(d);
        for (const q of d.sig.params) if (q.t === 'int' && ns.has(q.name)) { q.t = 'nptr'; q.st = [...links.keys()][0]; changed = true; }
      }
      // Regresa un nodo si algún return da None, un nodo nuevo, una función que regresa un nodo o un nombre que
      // se refiere a un nodo (sin un campo entero al final: return p.dato es un número).
      if (d.sig.ret !== 'ptr') {
        const ns = nodeNames(d);
        const allL = new Set([...links.values()].flat());
        for (let k = d.body; k < d.end; k++) {
          if (!(toks[k].t === 'id' && toks[k].v === 'return')) continue;
          const r = toks[k + 1], r2 = toks[k + 2];
          let j = k + 2; while (toks[j]?.v === '.' && allL.has(toks[j + 1]?.v)) j += 2;
          if ((r?.v === 'None' && r.t === 'id') || (r && (links.has(r.v) || sigs.get(r.v)?.ret === 'ptr') && r2?.v === '(') || (r?.t === 'id' && ns.has(r.v) && toks[j]?.t === 'nl')) {
            d.sig.ret = 'ptr'; d.sig.rst = [...links.keys()][0]; changed = true; break;
          }
        }
      }
      for (let k = d.body; k < d.end; k++) {
        const nm = toks[k].v;
        if (toks[k].t !== 'id' || toks[k + 1]?.v !== '(' || !(links.has(nm) || sigs.has(nm))) continue;
        let arg = 0, depth = 0;
        for (let j = k + 2; j < d.end; j++) {
          const x = toks[j];
          if (x.v === '(' || x.v === '[') depth++;
          else if (x.v === ')' || x.v === ']') { if (depth === 0) break; depth--; }
          else if (x.v === ',' && depth === 0) { arg++; continue; }
          const before = toks[j - 1].v, after = toks[j + 1]?.v;
          if (!(x.t === 'id' && depth === 0 && (before === '(' || before === ',') && (after === ',' || after === ')'))) continue;
          const q = d.sig.params.find(z => z.name === x.v);
          if (!q || q.t !== 'int') continue;
          const st = links.has(nm) ? (links.get(nm)!.includes(ctors.get(nm)!.params[arg] ?? '') ? nm : undefined)
            : sigs.get(nm)!.params[arg]?.t === 'nptr' ? sigs.get(nm)!.params[arg].st : undefined;
          if (st && !(kinds && kinds.fn === d.sig.name)) { q.t = 'nptr'; q.st = st; changed = true; }
        }
      }
    }
  }

  for (const d of defs) for (const q of d.sig.params) if (q.t === 'nptr' && (!q.st || !links.has(q.st))) fail(`falta la clase ${q.st ?? 'Nodo'} (está en el código inicial)`, d.sig.tok);

  // ── 2. Cuerpos ──
  const used = new Set<string>();
  const info = new Map<string, FnInfo>();
  let cur: Sig, curInfo: FnInfo;
  let vars = new Map<string, 'int' | 'arr' | 'str' | 'char' | 'obj' | 'nptr' | 'fin' | 'fout' | 'sbuf' | 'line' | 'fields'>(); // variables de la función (en Python no se declaran)
  let vst = new Map<string, string>(); // clase de cada objeto o lista de objetos (parámetros y variables)
  let pieces: string[] = []; // cadenas fijas que se guardan en variables de texto (su número es la posición + 1)
  let pending: { sel: Stmt; at0: Expr }[] = []; // impresiones de variables de texto, para agregarles las piezas
  const piece = (s: string) => { const i = pieces.indexOf(s); if (i >= 0) return i + 1; pieces.push(s); return pieces.length; };
  let temps = 0;
  let loopDepth = 0;
  const tmp = (base: string) => { const n = `__${base}${temps++}`; vars.set(n, 'int'); return n; };
  /** for linea in h: sin conversión al principio: int(linea) dentro de una expresión es el número del renglón (0.67.0). */
  const lineInt = new Map<string, string>();

  const needInt = (x: E, where: string) => { if (x.t === 'arr' || x.t === 'void' || x.t === 'str' || x.t === 'text' || x.t === 'char' || x.t === 'mat' || x.t === 'obj' || x.t === 'sarr' || x.t === 'new' || x.t === 'ptr') bad(x, where); };
  /** Un nodo como condición: «p» es p is not None. */
  const asBool = (x: E): E => (x.t === 'ptr' ? { e: pcmp(x.pe!, '!=', NUL), t: 'bool', tok: x.tok, pure: true } : x);
  const defNode = () => [...links.keys()][0];
  const fieldEx = (st?: string) => (st && structs.get(st)?.[0]) || 'campo';
  const bad = (x: E, where = ''): never => fail(
    x.t === 'ptr' ? `${x.name ?? 'eso'} se refiere a un nodo: usa uno de sus campos, como ${x.name ?? 'p'}.${fieldEx(x.st ?? defNode())}, o compáralo con is None`
    : x.t === 'obj' ? `${x.name ?? 'eso'}${x.o?.i ? '[i]' : ''} es un objeto: usa uno de sus campos, como ${x.name}${x.o?.i ? '[i]' : ''}.${fieldEx(x.st)}`
      : x.t === 'sarr' ? `${x.name} es una lista de objetos: usa un campo de uno de ellos, como ${x.name}[i].${fieldEx(x.st)}`
      : x.t === 'new' ? `un objeto nuevo (${x.st}(…)) solo se guarda en una variable: q = ${x.st}(…)`
      : x.t === 'arr' ? `${x.name ?? 'esa lista'} es una lista: usa uno de sus elementos, como ${x.name ?? 'a'}[i]`
      : x.t === 'mat' ? `${x.name} es una matriz: usa uno de sus elementos, como ${x.name}[i][j]`
      : x.t === 'text' ? `${x.name} es una cadena: usa uno de sus caracteres, como ${x.name}[i], o su longitud, len(${x.name})`
      : x.t === 'char' ? `${x.name && !x.name.includes('[') ? x.name : 'eso'} es un carácter, no un número: compáralo con otro carácter (como == 'a') o usa ord(…) para su código`
      : x.t === 'void' ? `${x.name ?? 'esa función'} no devuelve un valor (no tiene return con valor)`
        : `el texto solo se junta (con + o +=) y se imprime${where ? ` (aquí se esperaba ${where})` : ''}`, x.tok);

  // Expresiones: or < and < not < comparaciones < + - < * // % < unario < potencia < primario.
  const orExpr = (): E => {
    let a = andExpr();
    while (is('or')) { const t = next(); a = asBool(a); const b = asBool(andExpr()); [a, b].forEach(x => needInt(x, 'un valor')); a = { e: bin('||', a.e, b.e), t: 'bool', tok: t, pure: a.pure && b.pure, mixed: a.mixed || b.mixed || a.t === 'int' || b.t === 'int' }; }
    return a;
  };
  const andExpr = (): E => {
    let a = notExpr();
    while (is('and')) { const t = next(); a = asBool(a); const b = asBool(notExpr()); [a, b].forEach(x => needInt(x, 'un valor')); a = { e: bin('&&', a.e, b.e), t: 'bool', tok: t, pure: a.pure && b.pure, mixed: a.mixed || b.mixed || a.t === 'int' || b.t === 'int' }; }
    return a;
  };
  const notExpr = (): E => {
    if (is('not') && !is('in', 1)) { const t = next(); const x = notExpr(); if (x.t === 'ptr') return { e: pcmp(x.pe!, '==', NUL), t: 'bool', tok: t, pure: true }; needInt(x, 'un valor'); return { e: not(x.e), t: 'bool', tok: t, pure: x.pure }; }
    return compare();
  };
  const CMP = ['<', '<=', '>', '>=', '==', '!='];
  const compare = (): E => {
    const first = arith();
    if (is('in') || (is('not') && is('in', 1))) {
      // c in "aeiou"  →  c == 'a' or c == 'e' or …
      const negd = is('not'); if (negd) next();
      const it = next(), r = peek();
      if (first.t !== 'char' || r.t !== 'str' || !r.v.length) fail('el operador in solo se admite para buscar un carácter en un texto fijo, como c in "aeiou"; para lo demás busca con un ciclo', it);
      if (!first.pure) fail('a la izquierda de in va una variable o un carácter de la cadena, sin llamadas', first.tok);
      next();
      const e = [...new Set(r.v)].map(c => bin(negd ? '!=' : '==', first.e, ch(c))).reduce((a, b) => bin(negd ? '&&' : '||', a, b));
      return { e, t: 'bool', tok: it, pure: true };
    }
    if (is('is')) {
      const t = next(); const negd = is('not'); if (negd) next();
      const r = arith();
      if (first.t !== 'ptr' || r.t !== 'ptr') fail(first.t === 'ptr' || r.t === 'ptr' ? 'is compara un nodo con None o con otro nodo' : 'is compara objetos; para comparar números usa == o !=', t);
      return { e: pcmp(first.pe!, negd ? '!=' : '==', r.pe!), t: 'bool', tok: t, pure: true };
    }
    if ((first.t === 'ptr') && (is('==') || is('!='))) {
      // p == None funciona en Python (aunque lo usual es is None): se acepta.
      const t = next(); const r = arith();
      if (r.t !== 'ptr') fail(`${first.name ?? 'eso'} se refiere a un nodo: se compara con None o con otro nodo`, t);
      return { e: pcmp(first.pe!, t.v as '==' | '!=', r.pe!), t: 'bool', tok: t, pure: true };
    }
    if (!(peek().t === 'op' && CMP.includes(peek().v))) return first;
    // a < b < c  →  a < b and b < c (la expresión de en medio se evalúa dos veces: no puede tener llamadas).
    let left = first, out: E | null = null;
    while (peek().t === 'op' && CMP.includes(peek().v)) {
      const t = next();
      let right = arith();
      // Un carácter se compara con otro carácter o con un texto de una letra ('a').
      if (left.t === 'char' || right.t === 'char') {
        const asChar = (x: E): E => {
          if (x.t === 'char') return x;
          if (x.t === 'str' && x.segs?.length === 1 && 'lit' in x.segs[0] && x.segs[0].lit.length === 1 && !x.name) return { e: ch(x.segs[0].lit), t: 'char', tok: x.tok, pure: true };
          return fail(x.t === 'str' ? 'un carácter se compara con un texto de una sola letra, como \'a\'' : 'en Python un carácter no se compara con un número: usa ord(c) para su código, o compáralo con otro carácter', t);
        };
        left = asChar(left); right = asChar(right);
      } else [left, right].forEach(x => { if (x.t === 'arr' || x.t === 'mat') fail('no se comparan listas completas: compara sus elementos', t); if (x.t === 'text') fail('no se comparan cadenas completas: compara sus caracteres con un ciclo', t); needInt(x, 'un número'); });
      const c: E = { e: bin(t.v as BinOp, left.e, right.e), t: 'bool', tok: t, pure: left.pure && right.pure };
      if (out && !left.pure) fail('en una comparación encadenada (a < b < c) el valor de en medio no puede tener llamadas a funciones', left.tok);
      out = out ? { e: bin('&&', out.e, c.e), t: 'bool', tok: t, pure: out.pure && c.pure } : c;
      left = right;
    }
    return out!;
  };
  const arith = (): E => {
    let a = term();
    while (is('+') || is('-')) {
      const t = next();
      const b = term();
      if (a.t === 'char' || b.t === 'char') fail('en Python un carácter no se suma ni se resta: usa ord(c) para su código', t);
      if (a.t === 'str' || b.t === 'str') {
        if (t.v === '+' && a.t === 'str' && b.t === 'str') { a = { e: int(0), t: 'str', tok: t, segs: [...a.segs!, ...b.segs!] }; continue; }
        fail(t.v === '+' ? 'en Python no se suma un número con una cadena: usa str(x) o una f-string' : 'no se puede restar a una cadena', t);
      }
      needInt(a, 'un número'); needInt(b, 'un número');
      a = { e: bin(t.v as BinOp, a.e, b.e), t: 'int', tok: t, pure: a.pure && b.pure };
    }
    return a;
  };
  const term = (): E => {
    let a = unary();
    for (;;) {
      const t = peek();
      if (is('/')) fail('en Python / da un número con decimales; para la división entera usa //', t);
      if (!(is('*') || is('//') || is('%'))) break;
      next();
      const b = unary();
      if (t.v === '*' && (a.t === 'str' || b.t === 'str')) {
        // "*" * n: repetición de una cadena.
        const [s, n] = a.t === 'str' ? [a, b] : [b, a];
        if (n.t === 'str') fail('no se multiplica una cadena por otra', t);
        needInt(n, 'el número de veces');
        a = { e: int(0), t: 'str', tok: t, segs: [{ rep: s.segs!, n: n.e }] };
        continue;
      }
      if (a.t === 'str' || b.t === 'str') fail('una cadena solo se repite con * (como "*" * n)', t);
      needInt(a, 'un número'); needInt(b, 'un número');
      a = { e: bin(t.v === '//' ? '/' : (t.v as BinOp), a.e, b.e), t: 'int', tok: t, pure: a.pure && b.pure };
    }
    return a;
  };
  const unary = (): E => {
    const t = peek();
    if (is('-')) { next(); const x = unary(); needInt(x, 'un número'); return { e: x.e.k === 'lit' ? int(-Number((x.e as { v: { n: bigint } }).v.n)) : neg(x.e), t: 'int', tok: t, pure: x.pure }; }
    if (is('+')) { next(); return unary(); }
    if (is('~') || is('!')) fail(t.v === '!' ? 'en Python la negación se escribe not' : 'el operador ~ trabaja con bits', t);
    const x = primary();
    if (is('**')) fail('el operador ** no se admite en estos ejercicios: calcula la potencia con un ciclo (o con recursión)');
    if (is('&') || is('|') || is('^')) fail(`el operador ${peek().v} trabaja con bits; para «y» y «o» lógicos usa and y or`);
    return x;
  };
  const args = (): E[] => {
    expect('(');
    const out: E[] = [];
    while (!is(')')) { if (out.length) expect(',', ' entre argumentos'); if (peek().t === 'id' && is('=', 1)) fail('los argumentos con nombre solo se usan en print (sep= y end=)'); out.push(orExpr()); }
    expect(')');
    return out;
  };
  const callExpr = (name: string, tok: Tok): E => {
    if (name in UNSUPPORTED) fail(UNSUPPORTED[name], tok);
    if (name === 'print') fail('print es una instrucción: va sola en su línea', tok);
    if (name === 'len' && !sigs.has(name)) {
      const as = args();
      if (as.length === 1 && as[0].t === 'text') return { e: { k: 'len', name: as[0].name! }, t: 'int', tok, pure: true };
      if (as.length === 1 && (as[0].t === 'mat' || as[0].t === 'sarr')) return { e: { k: 'alen', name: as[0].name! }, t: 'int', tok, pure: true };
      if (as.length !== 1 || as[0].t !== 'arr' || !as[0].name) fail('len recibe una lista o una cadena, como len(a)', tok);
      return { e: { k: 'alen', name: as[0].name! }, t: 'int', tok, pure: true };
    }
    if ((name === 'ord' || name === 'chr') && !sigs.has(name)) {
      const as = args();
      if (as.length !== 1) fail(`${name} recibe un argumento`, tok);
      const x = as[0];
      if (name === 'chr') { needInt(x, 'un número'); return { e: cast('char', x.e), t: 'char', tok, pure: x.pure }; }
      if (x.t === 'str' && x.segs?.length === 1 && 'lit' in x.segs[0] && x.segs[0].lit.length === 1) return { e: int(x.segs[0].lit.charCodeAt(0)), t: 'int', tok, pure: true };
      if (x.t !== 'char') fail('ord recibe un carácter, como ord(s[i]) u ord(\'a\')', x.tok);
      return { e: cast('int', x.e), t: 'int', tok, pure: x.pure };
    }
    if (name === 'int') { const as = args(); if (as.length !== 1) fail('int recibe un argumento', tok); needInt(as[0], 'un número'); return as[0]; }
    if (name === 'str') fail('str(x) solo se usa dentro de print', tok);
    const b = ({ abs: '__abs', max: '__max', min: '__min' } as Record<string, string>)[name];
    if (b && !sigs.has(name)) {
      const as = args();
      if (as.some(x => x.t === 'arr' || x.t === 'mat')) fail(`${name} de una ${as.some(x => x.t === 'mat') ? 'matriz' : 'lista'} no se admite: recórrela con un ciclo`, tok);
      const n = b === '__abs' ? 1 : 2;
      if (as.length !== n) fail(`${name} recibe ${n} ${n === 1 ? 'argumento' : 'argumentos'} en estos ejercicios`, tok);
      as.forEach(x => needInt(x, 'un número'));
      used.add(b);
      return { e: call(b, ...as.map(x => x.e)), t: 'int', tok, pure: as.every(x => x.pure) };
    }
    if (links.has(name) && !sigs.has(name)) {
      const c = ctors.get(name)!, fs = structs.get(name)!, lk = links.get(name)!;
      const as = args();
      if (as.length < c.min || as.length > c.params.length) fail(`${name}(…) recibe ${c.min === c.params.length ? c.min : `de ${c.min} a ${c.params.length}`} valores (${c.params.join(', ')}) y se dan ${as.length}`, tok);
      const byName = new Map<string, E>(c.params.map((n, i) => [n, as[i]]));
      const ea: Expr[] = [];
      for (const f of fs) { const x = byName.get(f)!; needInt(x, 'el valor de un campo'); ea.push(x.e); }
      for (const f of lk) {
        const x = byName.get(f);
        if (x && x.t !== 'ptr') fail(`${f} se refiere a otro nodo (o a None)`, x.tok);
        ea.push({ k: 'pa', p: x ? x.pe! : NUL });
      }
      return { e: int(0), t: 'ptr', tok, st: name, pe: { k: 'pnew', st: name, args: ea }, name: `${name}(…)`, pure: false };
    }
    if (structs.has(name) && !sigs.has(name)) {
      const fs = structs.get(name)!;
      const as = args();
      if (as.length !== fs.length) fail(`${name}(…) recibe sus ${fs.length} campos (${fs.join(', ')}) y se dan ${as.length}`, tok);
      as.forEach(x => needInt(x, 'el valor de un campo'));
      return { e: int(0), t: 'new', tok, st: name, args: as.map(x => x.e) };
    }
    const sig = sigs.get(name);
    if (!sig && name === 'open') fail('abre el archivo en su propia línea y guárdalo en una variable: ent = open("datos.txt", "r") (o with open(…) as ent:); después recórrelo con for linea in ent:', tok);
    if (!sig) fail(vars.has(name) ? `${name} es una variable, no una función` : `la función ${name} no está definida`, tok);
    const as = args();
    if (as.length !== sig!.params.length) fail(`${name} recibe ${sig!.params.length} ${sig!.params.length === 1 ? 'argumento' : 'argumentos'} y se llama con ${as.length}`, tok);
    as.forEach((x, i) => {
      const pt = sig!.params[i].t;
      if (pt === 'arr') { if (x.t !== 'arr') fail(x.t === 'mat' ? `el argumento ${i + 1} de ${name} debe ser una lista, y ${x.name} es una matriz` : `el argumento ${i + 1} de ${name} debe ser una lista`, x.tok); }
      else if (pt === 'mat') { if (x.t !== 'mat') fail(`el argumento ${i + 1} de ${name} debe ser una matriz (lista de listas)`, x.tok); }
      else if (pt === 'str') { if (x.t !== 'text') fail(`el argumento ${i + 1} de ${name} debe ser una cadena`, x.tok); }
      else if (pt === 'char') { if (x.t !== 'char') fail(`el argumento ${i + 1} de ${name} debe ser un carácter (como s[i])`, x.tok); }
      else if (pt === 'st') { if (x.t !== 'obj' || x.st !== sig!.params[i].st) fail(`el argumento ${i + 1} de ${name} debe ser un objeto ${sig!.params[i].st}`, x.tok); }
      else if (pt === 'starr') { if (x.t !== 'sarr' || x.st !== sig!.params[i].st) fail(`el argumento ${i + 1} de ${name} debe ser una lista de objetos ${sig!.params[i].st}`, x.tok); }
      else if (pt === 'nptr') { if (x.t !== 'ptr') fail(`el argumento ${i + 1} de ${name} debe ser un nodo (o None)`, x.tok); }
      else needInt(x, 'un número');
    });
    curInfo.calls.add(name);
    const argE = (x: E, i: number): Expr => (sig!.params[i].t === 'st' ? { k: 'sval', o: x.o!, st: x.st!, jcopy: false } : sig!.params[i].t === 'nptr' ? { k: 'pa', p: x.pe! } : x.e);
    if (sig!.ret === 'ptr') return { e: int(0), t: 'ptr', tok, name, st: sig!.rst, pe: { k: 'pcall', f: name, args: as.map(argE) }, pure: false };
    return { e: call(name, ...as.map(argE)), t: sig!.ret === 'void' ? 'void' : 'int', tok, name, pure: false };
  };
  /** Contenido de una f-string: texto y {expresiones}. */
  const fstring = (t: Tok): Seg[] => {
    const segs: Seg[] = [];
    let lit = '', k = 0;
    const s = t.v;
    while (k < s.length) {
      if (s.startsWith('{{', k)) { lit += '{'; k += 2; continue; }
      if (s.startsWith('}}', k)) { lit += '}'; k += 2; continue; }
      if (s[k] === '}') fail('en una f-string, } va duplicado (}}) si es texto', t);
      if (s[k] !== '{') {
        if (s[k] === '\\') { const m: Record<string, string> = { n: '\n', '\\': '\\', '"': '"', "'": "'" }; const x = s[k + 1]; if (!(x in m)) fail(`secuencia de escape no admitida: \\${x}`, t); lit += m[x]; k += 2; continue; }
        lit += s[k++]; continue;
      }
      const close = s.indexOf('}', k);
      if (close < 0) fail('en una f-string falta cerrar una llave }', t);
      const inner = s.slice(k + 1, close);
      if (/[:!]/.test(inner.replace(/[<>=!]=/g, ''))) fail('en una f-string solo se escribe {expresión}, sin formato (:) ni conversión (!)', t);
      if (lit) segs.push({ lit }); lit = '';
      // La expresión se lee con el mismo analizador, sobre sus propios símbolos.
      const sub = tokenize(inner.trim() || '?').filter(x => x.t !== 'nl' && x.t !== 'eof' && x.t !== 'indent' && x.t !== 'dedent');
      const saved = { toks: toks.slice(), p };
      toks.splice(0, toks.length, ...sub.map(x => ({ ...x, line: t.line, col: t.col })), { t: 'eof', v: '', line: t.line, col: t.col });
      p = 0;
      const x = orExpr();
      if (peek().t !== 'eof') fail('expresión mal escrita dentro de la f-string', t);
      toks.splice(0, toks.length, ...saved.toks); p = saved.p;
      if (x.t === 'bool') fail('imprimir un booleano muestra True o False; en estos ejercicios se imprimen números y texto', t);
      if (x.t === 'str') segs.push(...x.segs!); else { if (x.t !== 'char') needInt(x, 'un valor'); segs.push({ e: x.e }); }
      k = close + 1;
    }
    if (lit) segs.push({ lit });
    return segs;
  };
  /** self.atributo (un entero) o self.metodo(…), dentro de un método. */
  const selfUse = (t: Tok): E => {
    const cd = curCls!;
    next();
    if (!is('.')) fail('self se usa con un atributo o un método: self.atributo o self.metodo(…)', peek());
    next();
    const nt = peek(); const n = ident('un atributo o un método');
    const o = oself('self');
    if (is('(')) {
      if (n === '__init__') fail(cd.base ? `el __init__ de ${cd.base} se llama con super().__init__(…), dentro del __init__ de ${cd.name}` : '__init__ no se llama desde un método', nt);
      // También los métodos heredados (0.73.0).
      const md = findMethod(cd, n);
      const all = [...new Set(chainCd(cd).flatMap(d => d.methods.map(x => x.sig.name)))];
      if (!md) fail(`${cd.name} no tiene el método ${n}${all.length ? ` (sus métodos son ${all.join(', ')})` : ''}`, nt);
      const sig = md!.sig;
      const as = args();
      if (as.length !== sig.params.length) fail(`${n} recibe ${sig.params.length} ${sig.params.length === 1 ? 'argumento' : 'argumentos'} y se llama con ${as.length}`, nt);
      as.forEach(x => needInt(x, 'un número'));
      return { e: mcall(o, n, ...as.map(x => x.e)), t: sig.ret === 'void' ? 'void' : 'int', tok: t };
    }
    if (!hasField(cd, n)) {
      const fs = allFields(cd);
      const alt = fs.find(f => f.replace(/^_+/, '') === n.replace(/^_+/, ''));
      fail(alt ? `${cd.name} no tiene el atributo ${n}: se llama ${alt} (self.${alt})` : findMethod(cd, n) ? `${n} es un método: llámalo con paréntesis, self.${n}(…)` : `${cd.name} no tiene el atributo ${n} (sus atributos son ${fs.join(', ') || 'ninguno'}; se crean en __init__)`, nt);
    }
    if (is('.') || is('[')) fail(`${n} es un atributo entero`, peek());
    return { e: fld(o, n), t: 'int', tok: t, name: `self.${n}`, lv: 'fld', o, f: n, pure: true };
  };
  /** super().metodo(…), la versión de la base, y super().__init__(…), su constructor (solo dentro de __init__). (0.73.0) */
  const superUse = (t: Tok): E => {
    const cd = curCls!;
    const bcd = cd.base ? cdOf(cd.base) : undefined;
    if (!bcd) fail(`super() solo se usa en una clase que hereda de otra: class ${cd.name}(Base)`, t);
    next();
    expect('(', ' después de super');
    if (!is(')')) fail('en estos ejercicios se escribe super() sin argumentos', peek());
    next();
    expect('.', ' después de super()');
    const nt = peek(); const n = ident('un método de la base');
    if (!is('(')) fail(`con super() se llama a un método de ${bcd!.name}, como super().${n}(…); un atributo heredado se usa con self: self.${n}`, nt);
    if (n === '__init__') {
      if (cur.name !== '__init__') fail(`super().__init__(…) solo se llama dentro del __init__ de ${cd.name}`, nt);
      if (cd.superCtor) fail(`el __init__ de ${bcd!.name} se llama una sola vez`, nt);
      cd.superCtor = true;
      const n0 = bcd!.ctor ? bcd!.ctor.sig.params.length : 0;
      const as = args();
      if (as.length !== n0) fail(`el __init__ de ${bcd!.name} recibe ${n0} ${n0 === 1 ? 'argumento' : 'argumentos'} (además de self) y se llama con ${as.length}`, nt);
      as.forEach(x => needInt(x, 'un número'));
      return { e: mcall(osuper(bcd!.name), bcd!.name, ...as.map(x => x.e)), t: 'void', tok: t };
    }
    const md = findMethod(bcd!, n);
    if (!md) fail(`${bcd!.name} no tiene el método ${n}`, nt);
    const sig = md!.sig;
    const as = args();
    if (as.length !== sig.params.length) fail(`${n} recibe ${sig.params.length} ${sig.params.length === 1 ? 'argumento' : 'argumentos'} y se llama con ${as.length}`, nt);
    as.forEach(x => needInt(x, 'un número'));
    return { e: mcall(osuper(bcd!.name), n, ...as.map(x => x.e)), t: sig.ret === 'void' ? 'void' : 'int', tok: t };
  };
  const primary = (): E => {
    const t = peek();
    let x: E;
    if (t.t === 'num') {
      next();
      if (BigInt(t.v) > 2147483647n) fail(`${t.v} es demasiado grande para estos ejercicios (máximo 2147483647)`, t);
      x = { e: int(Number(t.v)), t: 'int', tok: t, pure: true };
    } else if (t.t === 'str') { next(); x = { e: int(0), t: 'str', tok: t, segs: t.v ? [{ lit: t.v }] : [] }; }
    else if (t.t === 'fstr') { next(); x = { e: int(0), t: 'str', tok: t, segs: fstring(t) }; }
    else if (is('(')) {
      next(); const y = orExpr();
      if (is(',')) fail('las tuplas no se admiten', peek());
      expect(')'); x = { ...y, lv: undefined };
    } else if (is('[')) return fail('una lista se crea en una asignación: b = [0] * n o b = [1, 2, 3]', t);
    else if (t.t === 'id') {
      if (t.v === 'True' || t.v === 'False') { next(); return { e: int(t.v === 'True' ? 1 : 0), t: 'bool', tok: t, pure: true }; }
      if (t.v === 'None') { if (!links.size) fail('None no se admite: la función devuelve un número', t); next(); return { e: int(0), t: 'ptr', tok: t, pe: NUL, name: 'None', pure: true }; }
      if (KEYWORDS.has(t.v)) fail(`no se esperaba ${t.v} aquí`, t);
      if (t.v === 'self' && curCls) return selfUse(t);
      if (t.v === 'super' && curCls) return superUse(t);
      next();
      if (t.v === 'str' && is('(')) {
        next(); const y = orExpr(); expect(')');
        if (y.t === 'bool') fail('imprimir un booleano muestra True o False; en estos ejercicios se imprimen números y texto', t);
        x = y.t === 'str' ? y : (y.t !== 'char' && needInt(y, 'un número'), { e: int(0), t: 'str', tok: t, segs: [{ e: y.e }] });
      } else if (t.v === 'int' && is('(') && peek(1).t === 'id' && lineInt.has(peek(1).v) && is(')', 2 + stripAt(2))) {
        // int(linea): el renglón completo es un número.
        const h = lineInt.get(peek(1).v)!; p += 2 + stripAt(2) + 1;
        x = { e: v(h), t: 'int', tok: t, pure: true };
      } else if (is('(')) x = callExpr(t.v, t);
      else {
        const pk = cur.params.find(q => q.name === t.v)?.t;
        const kind = vars.get(t.v) ?? (pk === 'arr' ? 'arr' : pk === 'mat' ? 'mat' : pk === 'str' ? 'text' : pk === 'char' ? 'char' : pk === 'st' ? 'obj' : pk === 'starr' ? 'sarr' : pk === 'nptr' ? 'nptr' : pk ? 'int' : undefined);
        if (!kind) return fail(sigs.has(t.v) ? `${t.v} es una función: llámala con paréntesis, como ${t.v}(…)` : structs.has(t.v) ? `${t.v} es una clase: un objeto se crea con ${t.v}(…)` : `la variable ${t.v} no está definida`, t);
        if (kind === 'sbuf') return { e: { k: 'svar', name: t.v }, t: 'str', tok: t, name: t.v, segs: [{ e: { k: 'svar', name: t.v } }] };
        if (kind === 'line') return fail(lineInt.has(t.v) ? `usa el renglón como número: int(${t.v})` : `${t.v} es el renglón como texto: conviértelo al principio del ciclo, con int(${t.v}), con map(int, ${t.v}.split()) o con campos = ${t.v}.split()`, t);
        if (kind === 'fields') return fail(`toma los campos de ${t.v} al principio del ciclo, cada uno en su variable (nombre = ${t.v}[0], nota = int(${t.v}[1]))`, t);
        if (kind === 'fin' || kind === 'fout') return fail(is('.') && (is('readline', 1) || is('read', 1)) ? `lee un renglón así: x = int(${t.v}.readline()), o recorre el archivo con for linea in ${t.v}:` : `${t.v} es un archivo: se lee con for linea in ${t.v}: o int(${t.v}.readline()), se escribe con print(…, file=${t.v}) y se cierra con ${t.v}.close()`, t);
        x = kind === 'nptr' ? { e: int(0), t: 'ptr', tok: t, name: t.v, lv: 'var', st: vst.get(t.v), pe: { k: 'pv', name: t.v }, pure: true }
          : kind === 'obj' ? { e: v(t.v), t: 'obj', tok: t, name: t.v, lv: 'var', o: { obj: t.v }, st: vst.get(t.v), pure: true }
          : kind === 'sarr' ? { e: v(t.v), t: 'sarr', tok: t, name: t.v, st: vst.get(t.v), pure: true }
          : kind === 'mat' ? { e: v(t.v), t: 'mat', tok: t, name: t.v, pure: true }
          : kind === 'text' ? { e: v(t.v), t: 'text', tok: t, name: t.v, pure: true }
          : kind === 'char' ? { e: v(t.v), t: 'char', tok: t, name: t.v, lv: 'var', pure: true }
          : kind === 'str' ? { e: int(0), t: 'str', tok: t, name: t.v, lv: 'var', segs: [{ buf: t.v }] } : kind === 'arr' ? { e: v(t.v), t: 'arr', tok: t, name: t.v, pure: true } : { e: v(t.v), t: 'int', tok: t, name: t.v, lv: 'var', pure: true };
      }
    } else return fail(`se esperaba un valor y hay ${what(t)}`, t);
    while (is('[') || is('.')) {
      const bt = next();
      if (x.t === 'ptr') {
        if (bt.v === '[') fail(`${x.name ?? 'eso'} se refiere a un nodo, no a una lista`, bt);
        const xst = x.st;
        if (!xst) fail('None no tiene campos', bt);
        const ft = peek(); const f = ident('el nombre de un campo');
        const fs = structs.get(xst!)!, lk = links.get(xst!) ?? [];
        if (is('(')) fail(`${f} es un campo, no un método`, peek());
        const label = `${x.name ?? 'p'}.${f}`;
        if (fs.includes(f)) { x = { e: nf(x.pe!, f), t: 'int', tok: x.tok, name: label, lv: 'nfld', np: x.pe, f, pure: true }; if (is('.') || is('[')) fail(`${f} es un campo entero`, peek()); continue; }
        if (lk.includes(f)) { x = { e: int(0), t: 'ptr', tok: x.tok, name: label, lv: 'link', st: x.st, np: x.pe, f, pe: { k: 'pl', p: x.pe!, f }, pure: true }; continue; }
        fail(`${x.st} no tiene el campo ${f} (sus campos son ${[...fs, ...lk].join(', ')})`, ft);
      }
      if (bt.v === '.' && x.t === 'obj') {
        const ft = peek(); const f = ident('el nombre de un campo');
        const fs = structs.get(x.st!)!;
        if (!fs.includes(f)) fail(`${x.st} no tiene el campo ${f} (sus campos son ${fs.join(', ')})`, ft);
        if (is('(')) fail(`${f} es un campo, no un método`, peek());
        if (is('.') || is('[')) fail(`${f} es un campo entero`, peek());
        x = { e: fld(x.o!, f), t: 'int', tok: x.tok, name: x.name, lv: 'fld', o: x.o, f, pure: x.pure };
        continue;
      }
      if (x.t === 'sarr') {
        if (bt.v === '.') fail(`${x.name} es una lista de objetos: usa un campo de uno de ellos, como ${x.name}[i].${fieldEx(x.st)}`, bt);
        if (is(':', 0) || (peek(1).t === 'op' && peek(1).v === ':')) fail('las rebanadas (g[i:j]) no se admiten', bt);
        const i = orExpr(); needInt(i, 'un índice'); expect(']');
        if (is('[')) fail(`${x.name}[…] es un objeto, no una lista`, peek());
        x = { e: v(x.name!), t: 'obj', tok: x.tok, name: x.name, lv: 'idx', o: { obj: x.name!, i: i.e }, st: x.st, pure: i.pure };
        continue;
      }
      if (x.t === 'obj' && bt.v === '[') fail(`${x.name} es un objeto, no una lista`, bt);
      if (bt.v === '.' && x.t === 'char') {
        const mt = peek(); const m = ident('un método');
        if (!(m in CHAR_METHODS)) fail(`.${m} no se admite con un carácter (sí isdigit, isalpha, isalnum, isupper, islower, isspace, upper y lower)`, mt);
        expect('('); expect(')', ` después de .${m}(`);
        if (!x.pure) fail(`a .${m}() se le aplica una variable o un carácter de la cadena, sin llamadas`, x.tok);
        const r = charFn(CHAR_METHODS[m], x.e);
        x = r.bool ? { e: r.e, t: 'bool', tok: x.tok, pure: true } : { e: cast('char', r.e), t: 'char', tok: x.tok, pure: true };
        continue;
      }
      if (bt.v === '.' && x.t === 'text') { const m = ident('un método'); fail(`los métodos de cadena (.${m}) no se admiten: recorre ${x.name} con un ciclo`, bt); }
      if (bt.v === '[' && x.t === 'text') {
        if (is(':', 0) || (peek(1).t === 'op' && peek(1).v === ':') || is('::')) fail('las rebanadas (s[i:j], s[::-1]) no se admiten: recorre la cadena con un índice', bt);
        const i = orExpr(); needInt(i, 'un índice');
        expect(']');
        x = { e: { k: 'chr', name: x.name!, i: i.e }, t: 'char', tok: x.tok, name: `${x.name}[…]`, pure: i.pure };
        continue;
      }
      if (bt.v === '[' && x.t === 'mat') {
        if (is(':', 0) || (peek(1).t === 'op' && peek(1).v === ':')) fail('las rebanadas (m[i:j]) no se admiten', bt);
        const i = orExpr(); needInt(i, 'un índice'); expect(']');
        if (!is('[')) fail(`${x.name}[…] es un renglón completo: en estos ejercicios se usa un elemento, como ${x.name}[i][j] (y el número de columnas es el parámetro)`, bt);
        next();
        const j = orExpr(); needInt(j, 'un índice'); expect(']');
        x = { e: { k: 'idx2', name: x.name!, i: i.e, j: j.e }, t: 'int', tok: x.tok, name: x.name, lv: 'idx', pure: i.pure && j.pure };
        continue;
      }
      if (bt.v === '.') { const m = ident('un método'); fail(x.t === 'str' ? `los métodos de texto (.${m}) no se admiten en estos ejercicios` : m === 'append' ? 'append no se admite: crea la lista con su tamaño (b = [0] * n) y asigna b[i]' : `.${m} no se admite en estos ejercicios`, bt); }
      if (x.t !== 'arr') fail(x.t === 'str' ? 'en estos ejercicios no se indexan textos fijos' : x.t === 'char' ? 'un carácter no se indexa' : `${x.name ?? 'eso'} no es una lista`, bt);
      if (is(':', 0) || (peek(1).t === 'op' && peek(1).v === ':')) fail('las rebanadas (a[i:j]) no se admiten', bt);
      const i = orExpr(); needInt(i, 'un índice');
      expect(']');
      x = { e: at(x.name!, i.e), t: 'int', tok: x.tok, name: x.name, lv: 'idx', pure: i.pure };
    }
    return x;
  };

  /** Valor de una asignación o un return: admite la expresión condicional (a if c else b), que se convierte en if/else. */
  type V = E | { tern: true; c: E; a: V; b: V };
  const value = (): V => {
    const a = orExpr();
    if (a.mixed) fail('con números, and y or devuelven uno de los números (no True o False): úsalos solo en condiciones, o compara antes (n != 0 and …)', a.tok);
    if (!is('if')) return a;
    next(); const c = orExpr(); needInt(c, 'una condición');
    expect('else', ' en la expresión condicional (a if c else b)');
    const b = value();
    return { tern: true, c, a, b };
  };
  const lower = (x: V, mk: (e: E) => Stmt[]): Stmt[] => ('tern' in x ? [{ k: 'if', c: x.c.e, then: lower(x.a, mk), els: lower(x.b, mk) }] : mk(x));

  /** Instrucciones de print a partir de segmentos: repeticiones como ciclos y los saltos de línea partidos. */
  const emitSegs = (segs: Seg[], end: string, h?: string): Stmt[] => {
    const out: Stmt[] = [];
    let curParts: (string | Expr)[] = [];
    // Con `h` (0.67.0), lo mismo pero en el archivo h.
    const flushParts = (nl: boolean) => { if (curParts.length || nl) out.push(h ? fprint(h, nl, ...curParts) : print(nl, ...curParts)); curParts = []; };
    const addLit = (s: string) => {
      const pieces = s.split('\n');
      pieces.forEach((piece, i) => { if (piece) curParts.push(piece); if (i < pieces.length - 1) flushParts(true); });
    };
    const walk = (ss: Seg[]) => {
      for (const s of ss) {
        if ('lit' in s) addLit(s.lit);
        else if ('e' in s) curParts.push(s.e);
        else if ('rep' in s) {
          flushParts(false);
          const k = tmp('k'), lim = tmp('fin');
          const inner = emitSegs(s.rep, '', h);
          out.push(set(lim, s.n), { k: 'for', init: { k: 'set', name: k, op: '=', e: int(0) }, c: bin('<', v(k), v(lim)), upd: { k: 'step', name: k, op: '++' }, body: inner });
        } else {
          // Variable de texto: se recorren sus piezas.
          if (h) fail(`en estos ejercicios una variable de texto (${s.buf}) se imprime en la pantalla; en el archivo se escribe cada parte directamente`);
          flushParts(false);
          const k = tmp('k'), b = s.buf, at0 = at(b, v(k));
          // Las piezas se conocen al terminar la función: el if de cada pieza se agrega entonces.
          const sel: Stmt = { k: 'if', c: bin('==', at0, int(-1)), then: [set(k, int(1), '+='), print(false, at(b, v(k)))] };
          pending.push({ sel, at0 });
          out.push(set(k, int(0)), { k: 'while', c: bin('<', v(k), v(`__n_${b}`)), body: [sel, set(k, int(1), '+=')] });
        }
      }
    };
    walk(segs);
    addLit(end);
    flushParts(false);
    return out.filter(s => !((s.k === 'print' || s.k === 'fprint') && !s.nl && !s.parts.length));
  };
  const emitSegsRaw = (segs: Seg[]): Stmt[] => emitSegs(segs, '');

  const printStmt = (): Stmt[] => {
    expect('(');
    const items: E[] = [];
    let sep = ' ', end = '\n', count = 0;
    let fileH: string | undefined;
    while (!is(')')) {
      if (count++) expect(',', ' entre los valores de print');
      if (is(')')) break;
      if (peek().t === 'id' && is('=', 1)) {
        const kw = next(); next();
        if (kw.v === 'file') {
          // print(…, file=h): lo mismo, en el archivo h (0.67.0)
          const ht = peek(); const h = ident('la variable del archivo');
          if (!fileVar(h)) fail(`${h} no es una variable de archivo`, ht);
          if (fileVar(h) !== 'fout') fail(`${h} se abrió para leer: no se puede escribir en él`, ht);
          fileH = h; continue;
        }
        const s = peek();
        if (s.t !== 'str') fail(`${kw.v}= lleva una cadena entre comillas, como ${kw.v}=" "`, s);
        next();
        if (kw.v === 'end') end = s.v; else if (kw.v === 'sep') sep = s.v; else fail(`print no admite ${kw.v}= en estos ejercicios (solo sep=, end= y file=)`, kw);
        continue;
      }
      if (is('*')) fail('print(*…) no se admite: imprime los valores con un ciclo y end=" "');
      const x = orExpr();
      if (x.t === 'bool') fail('imprimir un booleano muestra True o False; en estos ejercicios se imprimen números y texto', x.tok);
      if (x.t === 'arr' || x.t === 'mat' || x.t === 'sarr') fail('imprimir una lista completa muestra corchetes y comas: imprime sus elementos con un ciclo', x.tok);
      if (x.t === 'void' || x.t === 'obj' || x.t === 'new' || x.t === 'ptr') bad(x);
      items.push(x);
    }
    next();
    endLine();
    const segs: Seg[] = [];
    items.forEach((x, i) => { if (i) segs.push({ lit: sep }); if (x.t === 'str') segs.push(...x.segs!); else segs.push({ e: x.e }); });
    return emitSegs(segs, end, fileH);
  };

  /** Agrega texto al final de una variable de texto. */
  const strAppend = (name: string, segs: Seg[]): Stmt[] => {
    const n = `__n_${name}`;
    return segs.flatMap((s): Stmt[] => {
      if ('lit' in s) return s.lit ? [aset(name, v(n), int(piece(s.lit))), set(n, int(1), '+=')] : [];
      if ('e' in s) return [aset(name, v(n), int(-1)), aset(name, bin('+', v(n), int(1)), s.e), set(n, int(2), '+=')];
      const k = tmp('k'), lim = tmp('fin');
      if ('rep' in s) return [set(lim, s.n), { k: 'for', init: { k: 'set', name: k, op: '=', e: int(0) }, c: bin('<', v(k), v(lim)), upd: { k: 'step', name: k, op: '++' }, body: strAppend(name, s.rep) }];
      return [set(lim, v(`__n_${s.buf}`)), { k: 'for', init: { k: 'set', name: k, op: '=', e: int(0) }, c: bin('<', v(k), v(lim)), upd: { k: 'step', name: k, op: '++' }, body: [aset(name, v(n), at(s.buf, v(k))), set(n, int(1), '+=')] }];
    });
  };
  /** Asignación a una variable de texto (fila = "", fila += "*", fila = fila + str(i)). */
  const strAssign = (name: string, rhs: E, op: string, tok: Tok): Stmt[] => {
    const kind = vars.get(name);
    if (rhs.t !== 'str') fail(kind === 'str' ? `${name} guarda texto: solo se le junta texto, como ${name} += "*" o ${name} += str(x)` : 'una cadena solo puede ir en print', rhs.tok);
    if (cur.params.some(q => q.name === name) || (kind && kind !== 'str')) fail(`${name} ya guarda ${kind === 'arr' ? 'una lista' : 'un número'}: usa otra variable para el texto`, tok);
    if (op !== '=' && op !== '+=') fail(`con texto solo se usan = y +=`, tok);
    if (op === '+=' && kind !== 'str') fail(`la variable ${name} no tiene valor todavía`, tok);
    vars.set(name, 'str'); vars.set(`__n_${name}`, 'int');
    const segs = rhs.segs!;
    const selfAt = segs.findIndex(s => 'buf' in s && s.buf === name);
    if (op === '+=') return strAppend(name, segs);
    if (selfAt === 0) return strAppend(name, segs.slice(1));
    if (selfAt > 0) fail(`solo se admite juntar texto al final: ${name} = ${name} + … (o ${name} += …)`, tok);
    return [set(`__n_${name}`, int(0)), ...strAppend(name, segs)];
  };

  /** Destino de una asignación: variable (se crea si no existe) o elemento de una lista. */
  const assignTo = (target: E, rhs: E, op: string, tok: Tok): Stmt[] => {
    if (target.lv === 'nfld') {
      needInt(rhs, 'un número');
      return [nset(target.np!, target.f!, rhs.e, (op === '//=' ? '/=' : op) as '=' | '+=' | '-=' | '*=' | '/=' | '%=')];
    }
    const tn = target.name ?? '';
    const isNodeVar = target.lv === 'var' && (vars.get(tn) === 'nptr' || cur.params.find(q => q.name === tn)?.t === 'nptr');
    if (rhs.t === 'ptr' || target.lv === 'link' || isNodeVar) {
      if (op !== '=') fail(`${op} no se aplica a un nodo: para avanzar escribe p = p.${links.get(target.st ?? defNode())?.[0] ?? 'sig'}`, tok);
      if (rhs.t !== 'ptr') fail(`${tn || 'eso'} se refiere a un nodo: a la derecha va otro nodo (o None)`, rhs.tok);
      if (target.lv === 'link') return [lset(target.np!, target.f!, rhs.pe!)];
      if (target.lv !== 'var') fail('a la izquierda de = debe haber una variable o un campo', tok);
      if (vars.has(tn) && vars.get(tn) !== 'nptr') fail(`${tn} ya guarda otro valor: usa otra variable para el nodo`, tok);
      if (cur.params.some(q => q.name === tn && q.t !== 'nptr')) fail(`${tn} es un parámetro que no es un nodo: usa otra variable`, tok);
      const st = rhs.st ?? target.st ?? vst.get(tn) ?? defNode();
      if (!cur.params.some(q => q.name === tn)) { vars.set(tn, 'nptr'); vst.set(tn, st); }
      return [pset(tn, rhs.pe!)];
    }
    // Objetos: un campo es un entero; una variable o un elemento de una lista de objetos toma otro objeto
    // (el mismo, no una copia) o uno nuevo.
    if (target.lv === 'fld') {
      needInt(rhs, 'un número');
      return [{ k: 'fset', o: target.o!, f: target.f!, op: (op === '//=' ? '/=' : op) as '=' | '+=' | '-=' | '*=' | '/=' | '%=', e: rhs.e }];
    }
    const name0 = target.name ?? '';
    if (rhs.t === 'obj' || rhs.t === 'new' || target.t === 'obj' || (target.lv === 'var' && vars.get(name0) === 'obj')) {
      if (op !== '=') fail(`${op} no se aplica a un objeto: usa sus campos`, tok);
      if (rhs.t !== 'obj' && rhs.t !== 'new') fail(`${name0}${target.lv === 'idx' ? '[i]' : ''} guarda un objeto: a la izquierda va otra variable para ese valor`, tok);
      const st = rhs.st!;
      if (target.lv === 'var' && cur.params.some(q => q.name === name0)) fail(`${name0} = … solo cambia a qué objeto se refiere el nombre ${name0} dentro de la función: el objeto que recibió no cambia; cambia sus campos (${name0}.${fieldEx(rhs.st)} = …)`, tok);
      if (target.lv === 'var' && vars.has(name0) && vars.get(name0) !== 'obj') fail(`${name0} ya guarda ${vars.get(name0) === 'arr' ? 'una lista' : 'un número'}: usa otra variable para el objeto`, tok);
      if (target.t === 'obj' && target.st !== st) fail(`${name0} guarda objetos ${target.st} y el valor es ${st}`, tok);
      if (target.lv === 'idx') {
        if (rhs.t === 'obj') return [scopy(st, target.o!, rhs.o!, false)];
        const tn = `__o${temps++}`;
        return [sdecl(st, tn, rhs.args!), scopy(st, target.o!, tn, false)];
      }
      const known = vars.get(name0) === 'obj';
      if (known && vst.get(name0) !== st) fail(`${name0} guarda objetos ${vst.get(name0)} y el valor es ${st}`, tok);
      vars.set(name0, 'obj'); vst.set(name0, st);
      return [rhs.t === 'new' ? sdecl(st, name0, rhs.args!) : scopy(st, name0, rhs.o!, true)];
    }
    if (rhs.t === 'sarr') fail(`no se admite otro nombre para la lista ${rhs.name}: úsala directamente`, rhs.tok);
    if (target.lv === 'var' && (rhs.t === 'str' || vars.get(target.name!) === 'str')) return strAssign(target.name!, rhs, op, tok);
    if (rhs.t === 'str') fail('una cadena solo puede ir en print', rhs.tok);
    if (rhs.t === 'void') bad(rhs);
    if (rhs.t === 'text') fail(`no se admite otro nombre para la cadena ${rhs.name}: úsala directamente`, rhs.tok);
    if (target.lv === 'var' && (rhs.t === 'char' || vars.get(target.name!) === 'char' || cur.params.find(q => q.name === target.name)?.t === 'char')) {
      const name = target.name!;
      if (rhs.t !== 'char') fail(`${name} guarda un carácter: usa otra variable para los números`, tok);
      if (op !== '=') fail(`a un carácter solo se le asigna otro con =`, tok);
      if (vars.get(name) === 'int' || vars.get(name) === 'arr' || ['int', 'arr', 'str'].includes(cur.params.find(q => q.name === name)?.t ?? '')) fail(`${name} ya guarda ${vars.get(name) === 'arr' ? 'una lista' : 'un número'}: usa otra variable para el carácter`, tok);
      vars.set(name, 'char');
      return [set(name, rhs.e)];
    }
    if (rhs.t === 'mat') fail(`no se admite otro nombre para la matriz ${rhs.name}: úsala directamente`, rhs.tok);
    if (rhs.t === 'char') fail('una lista guarda números: para el código del carácter usa ord(…)', rhs.tok);
    if (target.lv === 'idx' && target.e.k === 'chr') fail('las cadenas no se modifican (en Python son inmutables)', tok);
    const aop = (op === '//=' ? '/=' : op) as '=' | '+=' | '-=' | '*=' | '/=' | '%=';
    if (target.lv === 'idx') {
      if (rhs.t === 'arr') fail('no se guarda una lista dentro de otra', rhs.tok);
      if (target.e.k === 'idx2') return [{ k: 'mset', name: target.name!, i: target.e.i, j: target.e.j, op: aop, e: rhs.e }];
      return [aset(target.name!, (target.e as { i: Expr }).i, rhs.e, aop)];
    }
    const name = target.name!;
    if (rhs.t === 'arr') fail(`no se admite ${name} = ${rhs.name}: dos nombres para la misma lista; crea otra con [0] * n y copia los elementos`, tok);
    if (op !== '=' && !vars.has(name) && !cur.params.some(q => q.name === name)) fail(`la variable ${name} no tiene valor todavía`, target.tok);
    if (cur.params.find(q => q.name === name)?.t === 'arr' || vars.get(name) === 'arr') fail(`${name} es una lista: asigna sus elementos (${name}[i] = …)`, tok);
    if (cur.params.find(q => q.name === name)?.t === 'mat') fail(`${name} es una matriz: asigna sus elementos (${name}[i][j] = …)`, tok);
    vars.set(name, 'int');
    return [set(name, rhs.e, aop)];
  };

  const listAssign = (name: string, tok: Tok): Stmt[] => {
    // b = [0] * n  o  b = [1, 2, 3]
    if (vars.get(name) === 'int' || cur.params.some(q => q.name === name)) fail(`${name} ya es un número (o un parámetro): usa otro nombre para la lista`, tok);
    next();
    const vals: number[] = [];
    while (!is(']')) {
      if (vals.length) expect(',');
      const sgn = is('-') ? (next(), -1) : 1;
      const s = peek(); if (s.t !== 'num') fail('los valores de una lista deben ser números', s);
      next(); vals.push(sgn * Number(s.v));
    }
    next();
    vars.set(name, 'arr');
    if (is('*')) {
      next();
      if (vals.length !== 1) fail('para repetir, la lista tiene un solo valor: [0] * n', tok);
      const n = term(); needInt(n, 'el tamaño de la lista');
      if (vals[0] !== 0) fail('en estos ejercicios una lista se crea con ceros: [0] * n', tok);
      return [{ k: 'arr', name, sizeE: n.e }];
    }
    if (!vals.length) fail('una lista vacía no sirve sin append: créala con su tamaño, como b = [0] * n', tok);
    return [arr(name, vals)];
  };

  const suite = (): Stmt[] => {
    // Después de «:»: un bloque con sangría en las líneas siguientes, o una instrucción simple en la misma línea.
    if (peek().t !== 'nl') {
      if (['if', 'while', 'for', 'def', 'elif', 'else'].includes(peek().v) && peek().t === 'id') fail(`${peek().v} va en su propia línea, con sangría`);
      return statement();
    }
    next();
    if (peek().t !== 'indent') fail('se esperaba un bloque con sangría después de «:»');
    next();
    const out: Stmt[] = [];
    while (peek().t !== 'dedent' && peek().t !== 'eof') out.push(...statement());
    if (peek().t === 'dedent') next();
    return out;
  };
  const header = (why: string) => { expect(':', why); };

  // ── Archivos de texto (0.67.0): open, with, for linea in h, readline, print(…, file=h), h.write y close ──
  const fileVar = (n: string) => { const k = vars.get(n); return k === 'fin' || k === 'fout' ? k : undefined; };
  const PY_PATH = /^[\w-]+(\.[\w-]+)*$/;
  /** open("datos.txt", "r") (ya leído open): el nombre y el modo ("r" si no se escribe). */
  const openArgs = (): { path: string; mode: FMode } => {
    expect('(');
    const s = peek(); if (s.t !== 'str') fail('el nombre del archivo va entre comillas, como open("datos.txt")', s); next();
    if (!PY_PATH.test(s.v)) fail(`nombre de archivo no admitido: ${s.v} (usa solo letras, números y punto, como datos.txt)`, s);
    let mode = 'r';
    if (is(',')) {
      next();
      if (peek().t === 'id' && is('=', 1)) fail('el modo va como segundo valor, sin nombre: open("datos.txt", "r")', peek());
      const m = peek(); if (m.t !== 'str') fail('el modo va entre comillas: "r", "w" o "a"', m); next();
      mode = m.v.replace('t', '');
      if (mode !== 'r' && mode !== 'w' && mode !== 'a') fail(/b/.test(m.v) ? 'en este ejercicio los archivos son de texto: el modo es "r", "w" o "a"' : `modo no admitido: "${m.v}" (usa "r" para leer, "w" para escribir desde cero o "a" para agregar al final)`, m);
    }
    if (is(',')) fail('open recibe el nombre y el modo (nada más, en estos ejercicios)', peek());
    expect(')');
    return { path: s.v, mode: mode as FMode };
  };
  const openAs = (name: string, o: { path: string; mode: FMode }, t: Tok): Stmt => {
    if (cur.params.some(q => q.name === name)) fail(`${name} es un parámetro: el archivo va en otra variable`, t);
    const k = vars.get(name);
    if (k && k !== 'fin' && k !== 'fout') fail(`${name} ya guarda otra cosa: el archivo va en otra variable`, t);
    vars.set(name, o.mode === 'r' ? 'fin' : 'fout');
    return fopen(name, o.path, o.mode);
  };
  /** ¿Siguen estos tokens (palabras u operadores) a partir de peek(k)? */
  const seqAt = (k: number, ...vs: string[]) => vs.every((x, i) => is(x, k + i));
  /** .strip() opcional (la k de donde empieza); regresa cuántos tokens ocupa. */
  const stripAt = (k: number) => (seqAt(k, '.', 'strip', '(', ')') ? 4 : 0);
  /** Una variable que guarda lo leído: un número o, con `s`, una palabra (una cadena que cambia). */
  const readVar = (n: Tok, s: boolean) => {
    if (n.t !== 'id' || KEYWORDS.has(n.v)) fail('lo leído se guarda en una variable', n);
    if (cur.params.some(q => q.name === n.v)) fail(`${n.v} es un parámetro: guarda lo leído en otra variable`, n);
    const k = vars.get(n.v);
    if (k && k !== (s ? 'sbuf' : 'int')) fail(`${n.v} ya guarda ${k === 'sbuf' ? 'una palabra' : k === 'int' ? 'un número' : 'otra cosa'}: usa otra variable`, n);
    vars.set(n.v, s ? 'sbuf' : 'int');
    return n.v;
  };
  /** Cambia cada return del cuerpo de un with por: guardar el valor, cerrar el archivo y regresar (como hace with). */
  const closeOnReturn = (ss: Stmt[], h: string): Stmt[] => ss.flatMap((s): Stmt[] => {
    if (s.k === 'ret') {
      if (!s.e) return [fclose(h), s];
      const r = tmp('r');
      return [set(r, s.e), fclose(h), ret(v(r))];
    }
    if (s.k === 'if') return [{ ...s, then: closeOnReturn(s.then, h), ...(s.els ? { els: closeOnReturn(s.els, h) } : {}) }];
    if (s.k === 'while' || s.k === 'do' || s.k === 'feach') return [{ ...s, body: closeOnReturn(s.body, h) }];
    if (s.k === 'for') return [{ ...s, body: closeOnReturn(s.body, h) }];
    return [s];
  });
  const withStmt = (): Stmt[] => {
    const t = next();
    if (!is('open')) fail('en estos ejercicios with se usa para abrir un archivo: with open("datos.txt", "r") as ent:', peek());
    // with open(a) as x, open(b) as y: abre los dos (en ese orden) y al salir los cierra en orden inverso.
    const ops: Stmt[] = [], names: string[] = [];
    for (;;) {
      next(); const o = openArgs();
      expect('as', ' (with open(…) as nombre:)');
      const nt = peek(); const name = ident('el nombre de la variable del archivo');
      ops.push(openAs(name, o, nt)); names.push(name);
      if (!is(',')) break;
      next();
      if (!is('open')) fail('después de la coma va otro open(…) as nombre', peek());
    }
    header(' al final de la línea del with');
    let body = suite();
    void t;
    for (const n of [...names].reverse()) body = [...closeOnReturn(body, n), fclose(n)];
    return [...ops, ...body];
  };
  /** Las primeras líneas de for linea in h: cómo se convierte el renglón (int(linea), map(int, linea.split()) o campos = linea.split()). */
  const lineFields = (ln: string): { names: string[]; line: FLine; pre: Stmt[] } => {
    // x = int(linea)
    if (peek().t === 'id' && seqAt(1, '=', 'int', '(', ln)) {
      const k = 5 + stripAt(5);
      if (is(')', k) && peek(k + 1).t === 'nl') { const n = next(); p += k; next(); return { names: [readVar(n, false)], line: 'exact', pre: [] }; }
    }
    // a, b = map(int, linea.split())
    if (peek().t === 'id' && is(',', 1)) {
      let k = 0; const ns: Tok[] = [];
      while (peek(k).t === 'id' && (is(',', k + 1) || is('=', k + 1))) { ns.push(peek(k)); if (is('=', k + 1)) { k += 2; break; } k += 2; }
      if (seqAt(k, 'map', '(', 'int', ',', ln)) {
        let j = k + 5 + stripAt(k + 5);
        if (seqAt(j, '.', 'split', '(', ')', ')') && peek(j + 5).t === 'nl') { p += j + 5; next(); return { names: ns.map(n => readVar(n, false)), line: 'exact', pre: [] }; }
      }
      if (peek(k).t === 'id' && peek(k).v === ln && is('.', k + 1)) fail(`${ns.map(n => n.v).join(', ')} = ${ln}.split() deja palabras, no números: separa el renglón en campos (campos = ${ln}.split()) y convierte cada número con int(campos[1])`, peek(k));
    }
    // campos = linea.split(), y después n = campos[0] o x = int(campos[1])
    if (peek().t === 'id' && seqAt(1, '=', ln)) {
      const j = 3 + stripAt(3);
      if (seqAt(j, '.', 'split', '(', ')') && peek(j + 4).t === 'nl') {
        const ct = next(); const cname = ct.v; p += j + 3; next();
        if (cur.params.some(q => q.name === cname) || vars.has(cname)) fail(`${cname} ya se usa: los campos van en otra variable`, ct);
        const names: string[] = [];
        for (;;) {
          const n = peek();
          if (!(n.t === 'id' && is('=', 1))) break;
          let k = 2, asInt = false;
          if (seqAt(2, 'int', '(')) { asInt = true; k = 4; }
          if (!(peek(k).t === 'id' && peek(k).v === cname && is('[', k + 1) && peek(k + 2).t === 'num' && is(']', k + 3))) break;
          const idx = Number(peek(k + 2).v);
          if (asInt && !is(')', k + 4)) break;
          const end = k + 4 + (asInt ? 1 : 0);
          if (peek(end).t !== 'nl') break;
          if (idx !== names.length) fail(`toma los campos en orden, empezando por ${cname}[${names.length}]`, peek(k + 2));
          names.push(readVar(n, !asInt));
          p += end; next();
        }
        if (!names.length) fail(`después de ${cname} = ${ln}.split() toma cada campo en su variable: nombre = ${cname}[0], nota = int(${cname}[1])`, peek());
        vars.set(cname, 'fields');
        return { names, line: 'prefix', pre: [] };
      }
    }
    return { names: [], line: 'prefix', pre: [] };
  };
  /** for linea in h: (ya leído «for linea in»). */
  const forLines = (ln: Tok, h: string): Stmt[] => {
    if (fileVar(h) !== 'fin') fail(`${h} se abrió para escribir: no se puede leer`, peek());
    header(' al final de la línea del for');
    if (peek().t !== 'nl') fail('el cuerpo del for va en las líneas siguientes, con sangría', peek());
    next(); if (peek().t !== 'indent') fail('se esperaba un bloque con sangría después de «:»'); next();
    if (vars.has(ln.v) || cur.params.some(q => q.name === ln.v)) fail(`${ln.v} ya se usa: el renglón va en otra variable`, ln);
    vars.set(ln.v, 'line');
    curInfo.loops = true; loopDepth++;
    const f = lineFields(ln.v);
    // Sin conversión al principio: cada renglón es un número, que se usa como int(linea) en el cuerpo.
    if (!f.names.length) { const n = tmp('linea'); lineInt.set(ln.v, n); f.names = [n]; f.line = 'exact'; }
    const body: Stmt[] = [...f.pre];
    while (peek().t !== 'dedent' && peek().t !== 'eof') body.push(...statement());
    if (peek().t === 'dedent') next();
    loopDepth--;
    vars.delete(ln.v); lineInt.delete(ln.v);
    return [{ k: 'feach', h, names: f.names, body, line: f.line }];
  };
  /** Instrucciones con un archivo: abrir, leer un renglón, escribir y cerrar; null si no es una de ellas. */
  const fileStmtPy = (): Stmt[] | null => {
    const t = peek();
    if (is('with')) return withStmt();
    if (t.t !== 'id') return null;
    // h = open("datos.txt", "r")
    if (seqAt(1, '=', 'open', '(')) { next(); next(); next(); const o = openArgs(); endLine(); return [openAs(t.v, o, t)]; }
    // x = int(h.readline())
    if (seqAt(1, '=', 'int', '(') && peek(4).t === 'id' && fileVar(peek(4).v) && seqAt(5, '.', 'readline', '(', ')')) {
      const h = peek(4).v; if (fileVar(h) !== 'fin') fail(`${h} se abrió para escribir: no se puede leer`, peek(4));
      const k = 9 + stripAt(9);
      if (!is(')', k)) fail('se esperaba x = int(h.readline())', peek(k));
      const n = next(); p += k; endLine();
      return [{ k: 'fread', h, names: [readVar(n, false)], line: 'exact' }];
    }
    // a, b = map(int, h.readline().split())
    if (is(',', 1)) {
      let k = 0; const ns: Tok[] = [];
      while (peek(k).t === 'id' && (is(',', k + 1) || is('=', k + 1))) { ns.push(peek(k)); if (is('=', k + 1)) { k += 2; break; } k += 2; }
      if (seqAt(k, 'map', '(', 'int', ',') && peek(k + 4).t === 'id' && fileVar(peek(k + 4).v) && seqAt(k + 5, '.', 'readline', '(', ')')) {
        const h = peek(k + 4).v; if (fileVar(h) !== 'fin') fail(`${h} se abrió para escribir: no se puede leer`, peek(k + 4));
        const j = k + 9 + stripAt(k + 9);
        if (!seqAt(j, '.', 'split', '(', ')', ')')) fail('se esperaba a, b = map(int, h.readline().split())', peek(j));
        p += j + 5; endLine();
        return [{ k: 'fread', h, names: ns.map(n => readVar(n, false)), line: 'exact' }];
      }
    }
    // h.write(…), h.close()
    if (fileVar(t.v) && is('.', 1)) {
      next(); next(); const mt = peek(); const m = ident('un método del archivo');
      if (m === 'close') { expect('('); expect(')'); endLine(); return [fclose(t.v)]; }
      if (m === 'write') {
        if (fileVar(t.v) !== 'fout') fail(`${t.v} se abrió para leer: no se puede escribir en él`, mt);
        expect('(');
        const x = orExpr();
        if (x.t !== 'str') fail(x.t === 'int' || x.t === 'bool' ? `write escribe texto: convierte el número, como ${t.v}.write(str(x) + "\\n") o ${t.v}.write(f"{x}\\n")` : 'write escribe texto', x.tok);
        expect(')'); endLine();
        return emitSegs(x.segs!, '', t.v);
      }
      if (m === 'readline' || m === 'read' || m === 'readlines') fail(m === 'readline' ? `${t.v}.readline() es un valor: x = int(${t.v}.readline())` : `en estos ejercicios se lee renglón por renglón: for linea in ${t.v}: o int(${t.v}.readline())`, mt);
      if (m === 'writelines') fail(`en estos ejercicios se escribe con ${t.v}.write(…) o con print(…, file=${t.v})`, mt);
      return fail(`${t.v}.${m} no se admite`, mt);
    }
    return null;
  };

  const forStmt = (): Stmt[] => {
    const vt = peek();
    const name = ident('la variable del for');
    if (is(',')) fail('el for recorre con una sola variable', peek());
    expect('in', ' en el for');
    if (peek().t === 'id' && fileVar(peek().v) && is(':', 1)) return forLines(vt, next().v);
    curInfo.loops = true;
    if (cur.params.find(q => q.name === name)?.t === 'arr' || vars.get(name) === 'arr') fail(`${name} es una lista`, vt);
    if (is('range')) {
      if (vars.get(name) === 'char') fail(`${name} guarda un carácter: usa otra variable para el índice`, vt);
      vars.set(name, 'int');
      const rt = next();
      const as = args();
      if (as.length < 1 || as.length > 3) fail('range recibe 1, 2 o 3 argumentos', rt);
      as.forEach(x => needInt(x, 'un número'));
      let stepK = 1;
      if (as.length === 3) {
        const s = as[2].e;
        if (s.k !== 'lit') fail('el paso de range debe ser un número fijo, como range(n, 0, -1)', as[2].tok);
        stepK = Number((s as { v: { n: bigint } }).v.n);
        if (stepK === 0) fail('el paso de range no puede ser 0', as[2].tok);
      }
      const [start, stop] = as.length === 1 ? [int(0), as[0].e] : [as[0].e, as[1].e];
      header(' al final de la línea del for');
      // El límite se calcula una vez y la variable toma cada valor aunque el cuerpo la cambie (como en Python).
      const lim = tmp('fin'), k = tmp('i');
      loopDepth++; const body = suite(); loopDepth--;
      return [
        set(lim, stop),
        { k: 'for', init: { k: 'set', name: k, op: '=', e: start }, c: bin(stepK > 0 ? '<' : '>', v(k), v(lim)), upd: { k: 'set', name: k, op: '+=', e: int(stepK) }, body: [set(name, v(k)), ...body] },
      ];
    }
    const lt = peek();
    const a = primary();
    if (a.t === 'text') {
      // for c in s: c toma cada carácter.
      if (vars.get(name) === 'int' || cur.params.some(q => q.name === name)) fail(`${name} ya guarda un número: usa otra variable para el carácter`, vt);
      vars.set(name, 'char');
      header(' al final de la línea del for');
      const k = tmp('i');
      loopDepth++; const body = suite(); loopDepth--;
      return [{ k: 'for', init: { k: 'set', name: k, op: '=', e: int(0) }, c: bin('<', v(k), { k: 'len', name: a.name! }), upd: { k: 'step', name: k, op: '++' }, body: [set(name, { k: 'chr', name: a.name!, i: v(k) }), ...body] }];
    }
    if (a.t === 'sarr') {
      // for a in g: a es cada objeto (el mismo de la lista, no una copia).
      if ((vars.has(name) && vars.get(name) !== 'obj') || cur.params.some(q => q.name === name)) fail(`${name} ya guarda otro valor: usa otra variable para el objeto`, vt);
      vars.set(name, 'obj'); vst.set(name, a.st!);
      header(' al final de la línea del for');
      const k = tmp('i');
      loopDepth++; const body = suite(); loopDepth--;
      return [{ k: 'for', init: { k: 'set', name: k, op: '=', e: int(0) }, c: bin('<', v(k), { k: 'alen', name: a.name! }), upd: { k: 'step', name: k, op: '++' }, body: [scopy(a.st!, name, { obj: a.name!, i: v(k) }, true), ...body] }];
    }
    if (vars.get(name) === 'obj') fail(`${name} guarda un objeto`, vt);
    if (vars.get(name) === 'char') fail(`${name} guarda un carácter`, vt);
    vars.set(name, 'int');
    if (a.t === 'mat') fail(`en estos ejercicios la matriz se recorre con índices: for i in range(…): y ${a.name}[i][j]`, lt);
    if (a.t !== 'arr' || a.lv) fail('el for recorre range(…), una lista o una cadena', lt);
    header(' al final de la línea del for');
    const k = tmp('i');
    loopDepth++; const body = suite(); loopDepth--;
    return [{ k: 'for', init: { k: 'set', name: k, op: '=', e: int(0) }, c: bin('<', v(k), { k: 'alen', name: a.name! }), upd: { k: 'step', name: k, op: '++' }, body: [set(name, at(a.name!, v(k))), ...body] }];
  };

  const ifStmt = (): Stmt[] => {
    const c = asBool(orExpr()); needInt(c, 'una condición');
    header(' al final de la condición');
    const then = suite();
    let els: Stmt[] | undefined;
    if (is('elif')) { next(); els = ifStmt(); }
    else if (is('else')) { next(); header(' después de else'); els = suite(); }
    return [{ k: 'if', c: c.e, then, ...(els ? { els } : {}) }];
  };

  /** ¿La línea es una asignación múltiple (hay una coma antes del primer =, fuera de corchetes)? */
  const multiTarget = () => {
    let d = 0;
    for (let k = p; toks[k].t !== 'nl' && toks[k].t !== 'eof'; k++) {
      const x = toks[k];
      if (x.t !== 'op') continue;
      if (x.v === '(' || x.v === '[') d++;
      else if (x.v === ')' || x.v === ']') d--;
      else if (d === 0 && x.v === ',') return true;
      else if (d === 0 && x.v.endsWith('=') && !['==', '!=', '<=', '>='].includes(x.v)) return false;
    }
    return false;
  };
  const statement = (): Stmt[] => {
    const t = peek();
    if (t.t === 'indent') fail('sangría inesperada');
    if (t.t === 'nl') { next(); return []; }
    if (is('pass')) { next(); endLine(); return []; }
    const fs = fileStmtPy(); if (fs) return fs;
    if (is('if')) { next(); return ifStmt(); }
    if (is('elif') || is('else')) fail(`${t.v} sin un if antes (¿la sangría es la misma que la del if?)`);
    if (is('while')) {
      next(); const c = asBool(orExpr()); needInt(c, 'una condición'); header(' al final de la condición');
      curInfo.loops = true; loopDepth++; const body = suite(); loopDepth--;
      return [{ k: 'while', c: c.e, body }];
    }
    if (is('for')) { next(); return forStmt(); }
    if (is('return')) {
      next();
      if (peek().t === 'nl') { next(); if (cur.ret !== 'void') fail(`${cur.name} debe devolver un valor en todos sus return`, t); return [ret()]; }
      const v0 = value();
      endLine();
      return lower(v0, x => {
        if (cur.ret === 'ptr') { if (x.t !== 'ptr') fail(`${cur.name} regresa un nodo (o None) en todos sus return`, x.tok); return [{ k: 'ret', e: { k: 'pa', p: x.pe! } }]; }
        if (x.t === 'ptr') fail(`${cur.name} devuelve un número en otros return: aquí da un nodo`, x.tok);
        if (x.t === 'arr' || x.t === 'mat' || x.t === 'sarr') fail('en estos ejercicios no se devuelve una lista: la función la modifica', x.tok);
        if (x.t === 'obj' || x.t === 'new') fail('en estos ejercicios la función devuelve un número, no un objeto (por ejemplo, su posición en la lista)', x.tok);
        if (x.t === 'str' || x.t === 'text') fail('la función devuelve un número, no una cadena', x.tok);
        if (x.t === 'char') fail('la función devuelve un número, no un carácter: para su código usa ord(…)', x.tok);
        if (x.t === 'void') bad(x); return [ret(x.e)];
      });
    }
    if (is('break') || is('continue')) { next(); if (!loopDepth) fail(`${t.v} solo puede ir dentro de un ciclo`, t); endLine(); return [{ k: t.v as 'break' | 'continue' }]; }
    if (is('def')) fail('las funciones se definen sin sangría, una después de otra (no dentro de otra)', t);
    if (is('print') && is('(', 1)) { next(); return printStmt(); }
    if (is('class')) fail('las clases se definen sin sangría, fuera de las funciones', t);
    if (['global', 'nonlocal', 'import', 'from', 'try', 'lambda', 'del', 'match'].includes(t.v) && t.t === 'id') fail(`${t.v} no se admite en estos ejercicios`, t);
    // Asignación múltiple: a, b = b, a + b (los valores se calculan antes de asignar).
    if (t.t === 'id' && multiTarget()) {
      const targets: E[] = [];
      while (true) {
        const nt = peek();
        if (nt.t !== 'id') fail('a la izquierda de = van variables o elementos de una lista', nt);
        const known = vars.has(nt.v) || cur.params.some(q => q.name === nt.v);
        if (!known && peek(1).v !== '[') { next(); targets.push({ e: v(nt.v), t: 'int', tok: nt, name: nt.v, lv: 'var' }); }
        else { const x = primary(); if (!x.lv) fail('a la izquierda de = van variables o elementos de una lista', nt); targets.push(x); }
        if (!is(',')) break;
        next();
      }
      const eq = expect('=', ' en la asignación múltiple');
      const vals: E[] = [];
      do { if (vals.length) next(); vals.push(orExpr()); } while (is(','));
      if (vals.length !== targets.length) fail(`hay ${targets.length} variables y ${vals.length} valores`, eq);
      endLine();
      // Un objeto se guarda antes en otro nombre (el mismo objeto): g[i], g[j] = g[j], g[i] intercambia los objetos.
      const tmps = vals.map(x => {
        if (x.t === 'obj') { const n = `__o${temps++}`; return { n, x, pre: scopy(x.st!, n, x.o!, true) }; }
        if (x.t !== 'int' && x.t !== 'bool') bad(x, 'un número');
        const n = tmp('t'); return { n, x, pre: set(n, x.e) };
      });
      return [...tmps.map(({ pre }) => pre), ...targets.flatMap((tg, i) => assignTo(tg, tmps[i].x.t === 'obj' ? { e: v(tmps[i].n), t: 'obj', tok: eq, name: tmps[i].n, o: { obj: tmps[i].n }, st: tmps[i].x.st } : { e: v(tmps[i].n), t: 'int', tok: eq }, '=', eq))];
    }
    if (t.t === 'id' && is('=', 1) && is('[', 2)) { next(); next(); const s = listAssign(t.v, t); endLine(); return s; }
    if (t.t === 'id' && is('=', 1) && !vars.has(t.v) && !cur.params.some(q => q.name === t.v) && !sigs.has(t.v)) {
      // Primera asignación de una variable nueva.
      next(); const eq = next();
      const v0 = value(); endLine();
      return lower(v0, x => assignTo({ e: v(t.v), t: 'int', tok: t, name: t.v, lv: 'var' }, x, '=', eq));
    }
    if ((is('+') && is('+', 1)) || (is('-') && is('-', 1))) fail('en Python no existen ++ ni --: usa x += 1 o x -= 1');
    const x = primary();
    if ((is('+') && is('+', 1) && peek(2).t === 'nl') || (is('-') && is('-', 1) && peek(2).t === 'nl')) fail('en Python no existen ++ ni --: usa x += 1 o x -= 1');
    const asg = ['=', '+=', '-=', '*=', '//=', '%='];
    if (is('/=')) fail('/= da un número con decimales; para la división entera usa //=');
    if (is('**=')) fail('**= no se admite: calcula la potencia con un ciclo');
    if (peek().t === 'op' && asg.includes(peek().v)) {
      const opTok = next();
      if (!x.lv) fail(x.t === 'arr' ? `no se puede asignar una lista completa: asigna sus elementos (${x.name}[i] = …)` : x.t === 'mat' ? `no se puede asignar una matriz completa: asigna sus elementos (${x.name}[i][j] = …)` : x.e.k === 'chr' || x.t === 'text' ? 'las cadenas no se modifican (en Python son inmutables)' : 'a la izquierda de = debe haber una variable o un elemento de una lista', opTok);
      if (opTok.v === '=') { const v0 = value(); endLine(); return lower(v0, rhs => assignTo(x, rhs, '=', opTok)); }
      const v0 = value(); endLine();
      return lower(v0, rhs => { if (vars.get(x.name ?? '') !== 'str') needInt(rhs, 'un número'); return assignTo(x, rhs, opTok.v, opTok); });
    }
    if ((is('+') && is('+', 1)) || (is('-') && is('-', 1))) fail('en Python no existen ++ ni --: usa x += 1 o x -= 1');
    if (x.e.k === 'call') { endLine(); return [exec(x.e.f, ...x.e.args)]; }
    if (x.e.k === 'mcall') { endLine(); return [mexec(x.e.o, x.e.m, ...x.e.args)]; }
    return fail('esta instrucción no hace nada: se esperaba una asignación, una llamada o print', t);
  };

  const build = (d: Def): Func => {
    cur = d.sig; curInfo = { loops: false, calls: new Set() }; info.set(d.sig.name, curInfo);
    vars = new Map(); temps = 0; pieces = []; pending = [];
    vst = new Map(d.sig.params.filter(q => q.st).map(q => [q.name, q.st!]));
    p = d.body;
    next(); // indent
    const body: Stmt[] = [];
    while (peek().t !== 'dedent' && peek().t !== 'eof') body.push(...statement());
    // En Python las variables no se declaran: se declaran todas al inicio de la función (sin valor).
    const locals = [...vars].filter(([n, k]) => k === 'int' && !d.sig.params.some(q => q.name === n)).map(([n]) => [n] as [string]);
    const chars = [...vars].filter(([n, k]) => k === 'char' && !d.sig.params.some(q => q.name === n)).map(([n]) => [n] as [string]);
    const nodes = [...vars].filter(([n, k]) => k === 'nptr' && !d.sig.params.some(q => q.name === n)).map(([n]) => pdecl(vst.get(n)!, n));
    const bufs = [...vars].filter(([, k]) => k === 'str').map(([n]): Stmt => ({ k: 'arr', name: n, size: BUF }));
    const words = [...vars].filter(([, k]) => k === 'sbuf').map(([n]) => sbuf(n, '', 100));
    for (const { sel, at0 } of pending) {
      let chain: Stmt[] = [];
      pieces.forEach((pc, i) => { chain = [{ k: 'if', c: bin('==', at0, int(i + 1)), then: emitSegsRaw([{ lit: pc }]), ...(chain.length ? { els: chain } : {}) }]; });
      if (chain.length) (sel as { els?: Stmt[] }).els = chain;
    }
    const ps: [ParamTy, string, string?][] = d.sig.params.map((q): [ParamTy, string, string?] => q.t === 'st' ? ['S', q.name, q.st] : q.t === 'starr' ? ['S[]', q.name, q.st] : q.t === 'nptr' ? ['P', q.name, q.st]
      : [q.t === 'arr' ? 'int[]' : q.t === 'mat' ? 'int[][]' : q.t === 'str' ? 'string' : q.t === 'char' ? 'char' : 'int', q.name]);
    const fbody = [...(locals.length ? [decl('int', ...locals)] : []), ...(chars.length ? [decl('char', ...chars)] : []), ...nodes, ...bufs, ...words, ...body];
    if (d.sig.ret === 'ptr') return { ...fn(d.sig.name, 'void', ps, fbody), ret: 'P' as const, rst: d.sig.rst };
    return fn(d.sig.name, d.sig.ret === 'void' ? 'void' : 'int', ps, fbody);
  };
  const funcs: Func[] = defs.map(build);
  // Las clases (0.70.0): __init__ y cada método se leen como funciones cuyo objeto es self.
  const classes = new Map<string, ClassInfo>();
  for (const cd of cdefs) {
    curCls = cd;
    const ctor = cd.ctor ? { ...build(cd.ctor), name: cd.name } : undefined;
    const methods = cd.methods.map(build);
    // Con herencia (0.73.0), los atributos self._x son protegidos (los usan las hijas) y los self.__x, privados.
    const hier = !!cd.base || cdefs.some(x => x.base === cd.name);
    const prot = cd.fields.filter(f => /^_[^_]/.test(f));
    const access = !hier || cd.fields.some(f => f.startsWith('__')) ? { priv: true } : prot.length ? { prot: true } : {};
    classes.set(cd.name, {
      def: { name: cd.name, fields: allFields(cd), cls: true, self: 'self', ...access, methods, ...(ctor ? { ctor } : {}), ...(cd.base ? { base: cd.base } : {}) },
      ...(cd.base ? { base: cd.base, superCtor: !!cd.superCtor } : {}), ...(prot.length ? { prot } : {}),
      pub: cd.fields.filter(f => !f.startsWith('__')),
      sigs: new Map(cd.methods.map(m => [m.sig.name, { ret: m.sig.ret === 'int' ? 'int' : 'void', n: m.sig.params.length }])),
      ctor: cd.ctor ? cd.ctor.sig.params.length : null, line: cd.tok.line,
      hidden: cd.methods.map(m => m.sig.name).filter(m => m.startsWith('__')),
    });
  }
  curCls = null;
  for (const b of used) funcs.push(BUILTIN[b]);
  return { funcs, sigs: sigs as unknown as Parsed['sigs'], info, structs, links, ...(opts.classes ? { classes } : {}) };
}
