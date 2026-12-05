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
// Una variable de texto se guarda como una lista de piezas (BUF lugares) y su longitud (__n_nombre): cada
// cadena fija ocupa un lugar con su número en la tabla de piezas de la función; un número ocupa dos (la
// marca -1 y el valor). Al imprimirla, un ciclo recorre las piezas e imprime cada una.
import { bin, call, decl, exec, fn, int, neg, not, print, ret, set, v, aset, arr, at, type BinOp, type Expr, type Func, type Stmt, type ParamTy } from './lang';
import { CodeError, type Parsed } from './parse';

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
type T = 'int' | 'bool' | 'arr' | 'void' | 'str';
/** Segmento de texto impreso: literal, valor de una expresión o repetición (cadena * n). */
type Seg = { lit: string } | { e: Expr } | { rep: Seg[]; n: Expr } | { buf: string };
interface E { e: Expr; t: T; tok: Tok; name?: string; lv?: 'var' | 'idx'; segs?: Seg[]; pure?: boolean; mixed?: boolean }
interface Sig { name: string; ret: 'int' | 'bool' | 'void'; params: { t: 'int' | 'bool' | 'arr'; name: string }[]; tok: Tok }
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
const KEYWORDS = new Set(['def', 'return', 'if', 'elif', 'else', 'while', 'for', 'in', 'break', 'continue', 'pass', 'and', 'or', 'not', 'True', 'False', 'None', 'is', 'lambda', 'global', 'nonlocal', 'class', 'import', 'from', 'try', 'except', 'with', 'yield', 'del', 'match', 'case']);

/**
 * `kinds`: tipo de cada parámetro de la función pedida ('int' o 'arr'), que en Python no se escribe; sin él
 * se deduce del uso (una lista se indexa, se mide con len o se recorre).
 */
export function parsePython(src: string, kinds?: { fn: string; params: ('int' | 'arr')[] }): Parsed {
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
  const skipType = () => {
    // Anotación de tipo (int, list[int], List[int]): se ignora.
    ident('un tipo');
    if (is('[')) { let d = 0; do { const t = next(); if (t.v === '[') d++; if (t.v === ']') d--; } while (d > 0); }
  };
  while (peek().t !== 'eof') {
    if (peek().t === 'nl') { next(); continue; }
    if (peek().t === 'indent') fail('sangría inesperada: las funciones empiezan sin sangría');
    if (is('import') || is('from')) fail('en estos ejercicios no se usa import', peek());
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
      if (is(':')) { next(); skipType(); }
      if (is('=')) fail('los parámetros con valor por omisión no se admiten', peek());
      if (params.some(x => x.name === pn)) fail(`el parámetro ${pn} está repetido`, pt);
      params.push({ t: 'int', name: pn });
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
  if (!defs.length) fail('no hay ninguna función: escribe la función que pide el enunciado (def …)', toks[0]);
  const sigs = new Map(defs.map(d => [d.sig.name, d.sig]));
  // Un parámetro es una lista si se indexa (a[i]), se mide (len(a)) o se recorre (for x in a); una función
  // devuelve un valor si tiene algún return con expresión.
  for (const d of defs) {
    for (let k = d.body; k < d.end; k++) {
      const t = toks[k], nx = toks[k + 1], pv = toks[k - 1];
      const prm = d.sig.params.find(x => x.name === t.v && t.t === 'id');
      if (prm && ((nx?.t === 'op' && nx.v === '[') || (pv?.v === '(' && toks[k - 2]?.v === 'len') || (pv?.v === 'in' && nx?.v === ':'))) prm.t = 'arr';
      if (t.t === 'id' && t.v === 'return' && nx && nx.t !== 'nl') d.sig.ret = 'int';
    }
    if (kinds && kinds.fn === d.sig.name && kinds.params.length === d.sig.params.length) d.sig.params.forEach((q, i) => { q.t = kinds.params[i]; });
  }

  // ── 2. Cuerpos ──
  const used = new Set<string>();
  const info = new Map<string, FnInfo>();
  let cur: Sig, curInfo: FnInfo;
  let vars = new Map<string, 'int' | 'arr' | 'str'>(); // variables de la función (en Python no se declaran)
  let pieces: string[] = []; // cadenas fijas que se guardan en variables de texto (su número es la posición + 1)
  let pending: { sel: Stmt; at0: Expr }[] = []; // impresiones de variables de texto, para agregarles las piezas
  const piece = (s: string) => { const i = pieces.indexOf(s); if (i >= 0) return i + 1; pieces.push(s); return pieces.length; };
  let temps = 0;
  let loopDepth = 0;
  const tmp = (base: string) => { const n = `__${base}${temps++}`; vars.set(n, 'int'); return n; };

  const needInt = (x: E, where: string) => { if (x.t === 'arr' || x.t === 'void' || x.t === 'str') bad(x, where); };
  const bad = (x: E, where = ''): never => fail(
    x.t === 'arr' ? `${x.name ?? 'esa lista'} es una lista: usa uno de sus elementos, como ${x.name ?? 'a'}[i]`
      : x.t === 'void' ? `${x.name ?? 'esa función'} no devuelve un valor (no tiene return con valor)`
        : `el texto solo se junta (con + o +=) y se imprime${where ? ` (aquí se esperaba ${where})` : ''}`, x.tok);

  // Expresiones: or < and < not < comparaciones < + - < * // % < unario < potencia < primario.
  const orExpr = (): E => {
    let a = andExpr();
    while (is('or')) { const t = next(); const b = andExpr(); [a, b].forEach(x => needInt(x, 'un valor')); a = { e: bin('||', a.e, b.e), t: 'bool', tok: t, pure: a.pure && b.pure, mixed: a.mixed || b.mixed || a.t === 'int' || b.t === 'int' }; }
    return a;
  };
  const andExpr = (): E => {
    let a = notExpr();
    while (is('and')) { const t = next(); const b = notExpr(); [a, b].forEach(x => needInt(x, 'un valor')); a = { e: bin('&&', a.e, b.e), t: 'bool', tok: t, pure: a.pure && b.pure, mixed: a.mixed || b.mixed || a.t === 'int' || b.t === 'int' }; }
    return a;
  };
  const notExpr = (): E => {
    if (is('not')) { const t = next(); const x = notExpr(); needInt(x, 'un valor'); return { e: not(x.e), t: 'bool', tok: t, pure: x.pure }; }
    return compare();
  };
  const CMP = ['<', '<=', '>', '>=', '==', '!='];
  const compare = (): E => {
    const first = arith();
    if (is('in') || (is('not') && is('in', 1))) fail('el operador in no se admite: busca con un ciclo');
    if (is('is')) fail('is compara objetos; para comparar números usa == o !=');
    if (!(peek().t === 'op' && CMP.includes(peek().v))) return first;
    // a < b < c  →  a < b and b < c (la expresión de en medio se evalúa dos veces: no puede tener llamadas).
    let left = first, out: E | null = null;
    while (peek().t === 'op' && CMP.includes(peek().v)) {
      const t = next();
      const right = arith();
      [left, right].forEach(x => { if (x.t === 'arr') fail('no se comparan listas completas: compara sus elementos', t); needInt(x, 'un número'); });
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
    if (name === 'len') {
      const as = args();
      if (as.length !== 1 || as[0].t !== 'arr' || !as[0].name) fail('len recibe una lista, como len(a)', tok);
      return { e: { k: 'alen', name: as[0].name! }, t: 'int', tok, pure: true };
    }
    if (name === 'int') { const as = args(); if (as.length !== 1) fail('int recibe un argumento', tok); needInt(as[0], 'un número'); return as[0]; }
    if (name === 'str') fail('str(x) solo se usa dentro de print', tok);
    const b = ({ abs: '__abs', max: '__max', min: '__min' } as Record<string, string>)[name];
    if (b && !sigs.has(name)) {
      const as = args();
      if (as.some(x => x.t === 'arr')) fail(`${name} de una lista no se admite: recórrela con un ciclo`, tok);
      const n = b === '__abs' ? 1 : 2;
      if (as.length !== n) fail(`${name} recibe ${n} ${n === 1 ? 'argumento' : 'argumentos'} en estos ejercicios`, tok);
      as.forEach(x => needInt(x, 'un número'));
      used.add(b);
      return { e: call(b, ...as.map(x => x.e)), t: 'int', tok, pure: as.every(x => x.pure) };
    }
    const sig = sigs.get(name);
    if (!sig) fail(vars.has(name) ? `${name} es una variable, no una función` : `la función ${name} no está definida`, tok);
    const as = args();
    if (as.length !== sig!.params.length) fail(`${name} recibe ${sig!.params.length} ${sig!.params.length === 1 ? 'argumento' : 'argumentos'} y se llama con ${as.length}`, tok);
    as.forEach((x, i) => {
      if (sig!.params[i].t === 'arr') { if (x.t !== 'arr') fail(`el argumento ${i + 1} de ${name} debe ser una lista`, x.tok); }
      else needInt(x, 'un número');
    });
    curInfo.calls.add(name);
    return { e: call(name, ...as.map(x => x.e)), t: sig!.ret === 'void' ? 'void' : 'int', tok, name, pure: false };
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
      if (x.t === 'str') segs.push(...x.segs!); else { needInt(x, 'un valor'); segs.push({ e: x.e }); }
      k = close + 1;
    }
    if (lit) segs.push({ lit });
    return segs;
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
      if (t.v === 'None') fail('None no se admite: la función devuelve un número', t);
      if (KEYWORDS.has(t.v)) fail(`no se esperaba ${t.v} aquí`, t);
      next();
      if (t.v === 'str' && is('(')) {
        next(); const y = orExpr(); expect(')');
        if (y.t === 'bool') fail('imprimir un booleano muestra True o False; en estos ejercicios se imprimen números y texto', t);
        x = y.t === 'str' ? y : (needInt(y, 'un número'), { e: int(0), t: 'str', tok: t, segs: [{ e: y.e }] });
      } else if (is('(')) x = callExpr(t.v, t);
      else {
        const kind = vars.get(t.v) ?? (cur.params.find(q => q.name === t.v)?.t === 'arr' ? 'arr' : cur.params.some(q => q.name === t.v) ? 'int' : undefined);
        if (!kind) return fail(sigs.has(t.v) ? `${t.v} es una función: llámala con paréntesis, como ${t.v}(…)` : `la variable ${t.v} no está definida`, t);
        x = kind === 'str' ? { e: int(0), t: 'str', tok: t, name: t.v, lv: 'var', segs: [{ buf: t.v }] } : kind === 'arr' ? { e: v(t.v), t: 'arr', tok: t, name: t.v, pure: true } : { e: v(t.v), t: 'int', tok: t, name: t.v, lv: 'var', pure: true };
      }
    } else return fail(`se esperaba un valor y hay ${what(t)}`, t);
    while (is('[') || is('.')) {
      const bt = next();
      if (bt.v === '.') { const m = ident('un método'); fail(x.t === 'str' ? `los métodos de texto (.${m}) no se admiten en estos ejercicios` : m === 'append' ? 'append no se admite: crea la lista con su tamaño (b = [0] * n) y asigna b[i]' : `.${m} no se admite en estos ejercicios`, bt); }
      if (x.t !== 'arr') fail(x.t === 'str' ? 'en estos ejercicios no se indexan cadenas' : `${x.name ?? 'eso'} no es una lista`, bt);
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
  const emitSegs = (segs: Seg[], end: string): Stmt[] => {
    const out: Stmt[] = [];
    let curParts: (string | Expr)[] = [];
    const flushParts = (nl: boolean) => { if (curParts.length || nl) out.push(print(nl, ...curParts)); curParts = []; };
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
          const inner = emitSegsRaw(s.rep);
          out.push(set(lim, s.n), { k: 'for', init: { k: 'set', name: k, op: '=', e: int(0) }, c: bin('<', v(k), v(lim)), upd: { k: 'step', name: k, op: '++' }, body: inner });
        } else {
          // Variable de texto: se recorren sus piezas.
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
    return out.filter(s => !(s.k === 'print' && !s.nl && !s.parts.length));
  };
  const emitSegsRaw = (segs: Seg[]): Stmt[] => emitSegs(segs, '');

  const printStmt = (): Stmt[] => {
    expect('(');
    const items: E[] = [];
    let sep = ' ', end = '\n', count = 0;
    while (!is(')')) {
      if (count++) expect(',', ' entre los valores de print');
      if (is(')')) break;
      if (peek().t === 'id' && is('=', 1)) {
        const kw = next(); next();
        const s = peek();
        if (s.t !== 'str') fail(`${kw.v}= lleva una cadena entre comillas, como ${kw.v}=" "`, s);
        next();
        if (kw.v === 'end') end = s.v; else if (kw.v === 'sep') sep = s.v; else fail(`print no admite ${kw.v}= en estos ejercicios (solo sep= y end=)`, kw);
        continue;
      }
      if (is('*')) fail('print(*…) no se admite: imprime los valores con un ciclo y end=" "');
      const x = orExpr();
      if (x.t === 'bool') fail('imprimir un booleano muestra True o False; en estos ejercicios se imprimen números y texto', x.tok);
      if (x.t === 'arr') fail('imprimir una lista completa muestra corchetes y comas: imprime sus elementos con un ciclo', x.tok);
      if (x.t === 'void') bad(x);
      items.push(x);
    }
    next();
    endLine();
    const segs: Seg[] = [];
    items.forEach((x, i) => { if (i) segs.push({ lit: sep }); if (x.t === 'str') segs.push(...x.segs!); else segs.push({ e: x.e }); });
    return emitSegs(segs, end);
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
    if (target.lv === 'var' && (rhs.t === 'str' || vars.get(target.name!) === 'str')) return strAssign(target.name!, rhs, op, tok);
    if (rhs.t === 'str') fail('una cadena solo puede ir en print', rhs.tok);
    if (rhs.t === 'void') bad(rhs);
    const aop = (op === '//=' ? '/=' : op) as '=' | '+=' | '-=' | '*=' | '/=' | '%=';
    if (target.lv === 'idx') {
      if (rhs.t === 'arr') fail('no se guarda una lista dentro de otra', rhs.tok);
      return [aset(target.name!, (target.e as { i: Expr }).i, rhs.e, aop)];
    }
    const name = target.name!;
    if (rhs.t === 'arr') fail(`no se admite ${name} = ${rhs.name}: dos nombres para la misma lista; crea otra con [0] * n y copia los elementos`, tok);
    if (op !== '=' && !vars.has(name) && !cur.params.some(q => q.name === name)) fail(`la variable ${name} no tiene valor todavía`, target.tok);
    if (cur.params.find(q => q.name === name)?.t === 'arr' || vars.get(name) === 'arr') fail(`${name} es una lista: asigna sus elementos (${name}[i] = …)`, tok);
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

  const forStmt = (): Stmt[] => {
    const vt = peek();
    const name = ident('la variable del for');
    if (is(',')) fail('el for recorre con una sola variable', peek());
    expect('in', ' en el for');
    curInfo.loops = true;
    if (cur.params.find(q => q.name === name)?.t === 'arr' || vars.get(name) === 'arr') fail(`${name} es una lista`, vt);
    vars.set(name, 'int');
    if (is('range')) {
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
    if (a.t !== 'arr' || a.lv) fail('el for recorre range(…) o una lista', lt);
    header(' al final de la línea del for');
    const k = tmp('i');
    loopDepth++; const body = suite(); loopDepth--;
    return [{ k: 'for', init: { k: 'set', name: k, op: '=', e: int(0) }, c: bin('<', v(k), { k: 'alen', name: a.name! }), upd: { k: 'step', name: k, op: '++' }, body: [set(name, at(a.name!, v(k))), ...body] }];
  };

  const ifStmt = (): Stmt[] => {
    const c = orExpr(); needInt(c, 'una condición');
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
    if (is('if')) { next(); return ifStmt(); }
    if (is('elif') || is('else')) fail(`${t.v} sin un if antes (¿la sangría es la misma que la del if?)`);
    if (is('while')) {
      next(); const c = orExpr(); needInt(c, 'una condición'); header(' al final de la condición');
      curInfo.loops = true; loopDepth++; const body = suite(); loopDepth--;
      return [{ k: 'while', c: c.e, body }];
    }
    if (is('for')) { next(); return forStmt(); }
    if (is('return')) {
      next();
      if (peek().t === 'nl') { next(); if (cur.ret !== 'void') fail(`${cur.name} debe devolver un valor en todos sus return`, t); return [ret()]; }
      const v0 = value();
      endLine();
      return lower(v0, x => { if (x.t === 'arr') fail('en estos ejercicios no se devuelve una lista: la función la modifica', x.tok); if (x.t === 'str') fail('la función devuelve un número, no una cadena', x.tok); if (x.t === 'void') bad(x); return [ret(x.e)]; });
    }
    if (is('break') || is('continue')) { next(); if (!loopDepth) fail(`${t.v} solo puede ir dentro de un ciclo`, t); endLine(); return [{ k: t.v as 'break' | 'continue' }]; }
    if (is('def')) fail('las funciones se definen sin sangría, una después de otra (no dentro de otra)', t);
    if (is('print') && is('(', 1)) { next(); return printStmt(); }
    if (['global', 'nonlocal', 'import', 'from', 'class', 'try', 'with', 'lambda', 'del', 'match'].includes(t.v) && t.t === 'id') fail(`${t.v} no se admite en estos ejercicios`, t);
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
      const tmps = vals.map(x => { if (x.t !== 'int' && x.t !== 'bool') bad(x, 'un número'); const n = tmp('t'); return { n, x }; });
      return [...tmps.map(({ n, x }) => set(n, x.e)), ...targets.flatMap((tg, i) => assignTo(tg, { e: v(tmps[i].n), t: 'int', tok: eq }, '=', eq))];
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
      if (!x.lv) fail(x.t === 'arr' ? `no se puede asignar una lista completa: asigna sus elementos (${x.name}[i] = …)` : 'a la izquierda de = debe haber una variable o un elemento de una lista', opTok);
      if (opTok.v === '=') { const v0 = value(); endLine(); return lower(v0, rhs => assignTo(x, rhs, '=', opTok)); }
      const v0 = value(); endLine();
      return lower(v0, rhs => { if (vars.get(x.name ?? '') !== 'str') needInt(rhs, 'un número'); return assignTo(x, rhs, opTok.v, opTok); });
    }
    if ((is('+') && is('+', 1)) || (is('-') && is('-', 1))) fail('en Python no existen ++ ni --: usa x += 1 o x -= 1');
    if (x.e.k === 'call') { endLine(); return [exec(x.e.f, ...x.e.args)]; }
    return fail('esta instrucción no hace nada: se esperaba una asignación, una llamada o print', t);
  };

  const funcs: Func[] = defs.map(d => {
    cur = d.sig; curInfo = { loops: false, calls: new Set() }; info.set(d.sig.name, curInfo);
    vars = new Map(); temps = 0; pieces = []; pending = [];
    p = d.body;
    next(); // indent
    const body: Stmt[] = [];
    while (peek().t !== 'dedent' && peek().t !== 'eof') body.push(...statement());
    // En Python las variables no se declaran: se declaran todas al inicio de la función (sin valor).
    const locals = [...vars].filter(([n, k]) => k === 'int' && !d.sig.params.some(q => q.name === n)).map(([n]) => [n] as [string]);
    const bufs = [...vars].filter(([, k]) => k === 'str').map(([n]): Stmt => ({ k: 'arr', name: n, size: BUF }));
    for (const { sel, at0 } of pending) {
      let chain: Stmt[] = [];
      pieces.forEach((pc, i) => { chain = [{ k: 'if', c: bin('==', at0, int(i + 1)), then: emitSegsRaw([{ lit: pc }]), ...(chain.length ? { els: chain } : {}) }]; });
      if (chain.length) (sel as { els?: Stmt[] }).els = chain;
    }
    const ps: [ParamTy, string][] = d.sig.params.map(q => [q.t === 'arr' ? 'int[]' : 'int', q.name]);
    return fn(d.sig.name, d.sig.ret === 'void' ? 'void' : 'int', ps, [...(locals.length ? [decl('int', ...locals)] : []), ...bufs, ...body]);
  });
  for (const b of used) funcs.push(BUILTIN[b]);
  return { funcs, sigs: sigs as unknown as Parsed['sigs'], info };
}
