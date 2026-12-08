// Graficadora: lectura de expresiones en texto plano con la sintaxis de la barra de entrada de GeoGebra
// («2x^2 - 3», «sqrt(x+1)», «sin(2x)», «(a, b)», «f'(x)», «|x - 1|»), para que lo escrito aquí se
// pueda pegar tal cual en GeoGebra. Se admiten además alias en español («sen», «raiz») y símbolos
// Unicode («π», «√», «²», «·»). Las expresiones se compilan a funciones en coma flotante.

export class GraphError extends Error {}

/** Valor de una expresión: número o tupla (punto o vector, de 2 o 3 componentes). */
export type Value = number | number[];

export type Node =
  | { k: 'num'; v: number }
  | { k: 'var'; n: string }
  | { k: 'neg'; a: Node }
  | { k: 'bin'; op: '+' | '-' | '*' | '/' | '^'; a: Node; b: Node }
  /** llamada a función: integrada, del usuario (con `d` derivadas: f'(x)) o comando con valor */
  | { k: 'call'; f: string; args: Node[]; d?: number }
  | { k: 'tuple'; items: Node[] }
  | { k: 'abs'; a: Node };

/** Funciones de una variable (nombre en GeoGebra → implementación). */
export const BUILTINS: Record<string, (u: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  sec: u => 1 / Math.cos(u), csc: u => 1 / Math.sin(u), cot: u => Math.cos(u) / Math.sin(u),
  asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
  sqrt: u => (u < 0 ? NaN : Math.sqrt(u)), cbrt: Math.cbrt,
  exp: Math.exp, ln: u => (u > 0 ? Math.log(u) : NaN), log: u => (u > 0 ? Math.log10(u) : NaN),
  abs: Math.abs, sgn: Math.sign, floor: Math.floor, ceil: Math.ceil, round: Math.round,
};

/** Alias aceptados al escribir (español, abreviaturas) → nombre de GeoGebra. */
export const FN_ALIAS: Record<string, string> = {
  sen: 'sin', arcsin: 'asin', arcsen: 'asin', asen: 'asin', arccos: 'acos', arctan: 'atan', arctg: 'atan', tg: 'tan',
  senh: 'sinh', raiz: 'sqrt', raíz: 'sqrt', sqr: 'sqrt', signo: 'sgn', sign: 'sgn', cosec: 'csc', ctg: 'cot', cotan: 'cot',
};

/** Funciones con valor que pueden ir dentro de una expresión (los nombres de GeoGebra y su alias en español). */
export const VALUE_CMDS: Record<string, string> = {
  Midpoint: 'Midpoint', PuntoMedio: 'Midpoint', Distance: 'Distance', Distancia: 'Distance',
  Dot: 'Dot', ProductoEscalar: 'Dot', Cross: 'Cross', ProductoVectorial: 'Cross', ProductoCruz: 'Cross',
  UnitVector: 'UnitVector', VectorUnitario: 'UnitVector', Length: 'Length', Longitud: 'Length',
  Integral: 'Integral', Angle: 'Angle', Ángulo: 'Angle', Angulo: 'Angle',
  x: 'x', y: 'y', z: 'z',
};

export const CONSTANTS: Record<string, number> = { pi: Math.PI, e: Math.E };

type Tok = { t: 'num'; v: number; s: string } | { t: 'id'; v: string } | { t: 'sym'; v: string };

const SUPER = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Sustituye símbolos Unicode por su forma en texto: «π» → pi, «x²» → x^2, «·» → *, «−» → -. */
export function asciify(src: string): string {
  return src
    .replace(/[−–—]/g, '-').replace(/[·×⋅∙]/g, '*').replace(/÷/g, '/').replace(/π/g, ' pi ')
    .replace(/√/g, ' sqrt').replace(/\*\*/g, '^').replace(/[⟨〈]/g, '(').replace(/[⟩〉]/g, ')')
    .replace(/[′’]/g, "'").replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/∞/g, ' inf ')
    .replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => `^(${m.startsWith('⁻') ? '-' : ''}${[...m.replace('⁻', '')].map(c => SUPER.indexOf(c)).join('')})`);
}

function lex(src: string): Tok[] {
  const s = asciify(src);
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    const num = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(s.slice(i));
    if (num && /\d|\./.test(c)) {
      // «2e» es 2·e, no notación científica incompleta.
      let txt = num[0];
      if (num[2] && !/e[+-]?\d/i.test(num[2])) txt = num[1];
      out.push({ t: 'num', v: Number(txt), s: txt }); i += txt.length; continue;
    }
    const id = /^[A-Za-zÁÉÍÓÚáéíóúñÑ]+(?:_\{?[A-Za-z0-9]+\}?|[0-9]+(?![.\d]))?/.exec(s.slice(i));
    if (id) { out.push({ t: 'id', v: id[0].replace(/_\{([^}]*)\}/, '_$1') }); i += id[0].length; continue; }
    if ('+-*/^(),|\'[]{}=<>;:'.includes(c)) { out.push({ t: 'sym', v: c === '[' ? '(' : c === ']' ? ')' : c }); i++; continue; }
    throw new GraphError(`No se reconoce el símbolo «${c}».`);
  }
  return out;
}

/** Contexto de lectura: qué nombres existen (para separar «ax» en a·x y no confundir «sen» con s·e·n). */
export interface ParseCtx {
  /** nombres definidos en la escena (objetos, funciones del usuario, deslizadores) */
  names: ReadonlySet<string>;
  /** funciones del usuario (se llaman con paréntesis: f(2), f'(x)) */
  fns: ReadonlySet<string>;
  /** variables libres permitidas (x, y, z, t…) */
  vars: ReadonlySet<string>;
}

const isFn = (n: string) => n in BUILTINS || n in FN_ALIAS;

/**
 * Separa un identificador desconocido en nombres conocidos y letras sueltas: «ax» → a·x, «xy» → x·y,
 * «2pix» → 2·pi·x, «sinx» → sin x. Los nombres con subíndice o dígitos (F_1, A1) se conservan.
 */
function splitId(id: string, ctx: ParseCtx): string[] {
  if (ctx.names.has(id) || ctx.vars.has(id) || isFn(id) || id in CONSTANTS || id in VALUE_CMDS || /[_\d]/.test(id) || id.length === 1 || /^[A-Z][a-z]{2,}/.test(id)) return [id];
  const known = [...ctx.names, ...ctx.fns, ...Object.keys(BUILTINS), ...Object.keys(FN_ALIAS), ...Object.keys(CONSTANTS)].filter(n => n.length > 1).sort((a, b) => b.length - a.length);
  const out: string[] = [];
  let rest = id;
  while (rest) {
    const k = known.find(n => rest.startsWith(n));
    if (k) { out.push(k); rest = rest.slice(k.length); } else { out.push(rest[0]); rest = rest.slice(1); }
  }
  return out;
}

/** Lee una expresión completa. */
export function parseExpr(src: string, ctx: ParseCtx): Node {
  const raw = lex(src);
  // Identificadores separados según los nombres conocidos.
  const toks: Tok[] = raw.flatMap(t => (t.t === 'id' ? splitId(t.v, ctx).map(v => ({ t: 'id', v }) as Tok) : [t]));
  if (!toks.length) throw new GraphError('La entrada está vacía.');
  let i = 0;
  const peek = () => toks[i];
  const isSym = (v: string, t = peek()) => !!t && t.t === 'sym' && t.v === v;
  const expect = (v: string) => { if (!isSym(v)) throw new GraphError(v === ')' ? 'Falta cerrar un paréntesis.' : `Se esperaba «${v}».`); i++; };
  let absDepth = 0;

  // ¿El siguiente token empieza un factor? (para la multiplicación implícita «2x», «x(x+1)», «(x)(y)»)
  const startsFactor = (t = peek()) => !!t && (t.t === 'num' || t.t === 'id' || (t.t === 'sym' && (t.v === '(' || (t.v === '|' && absDepth === 0))));

  function expr(): Node {
    let a = term();
    while (isSym('+') || isSym('-')) { const op = (toks[i++] as { v: string }).v as '+' | '-'; a = { k: 'bin', op, a, b: term() }; }
    return a;
  }
  function term(): Node {
    let a = unary();
    for (;;) {
      if (isSym('*') || isSym('/')) { const op = (toks[i++] as { v: string }).v as '*' | '/'; a = { k: 'bin', op, a, b: unary() }; continue; }
      if (startsFactor()) { a = { k: 'bin', op: '*', a, b: power() }; continue; }
      return a;
    }
  }
  function unary(): Node {
    if (isSym('-')) { i++; return { k: 'neg', a: unary() }; }
    if (isSym('+')) { i++; return unary(); }
    return power();
  }
  function power(): Node {
    const base = primary();
    if (isSym('^')) { i++; return { k: 'bin', op: '^', a: base, b: unary() }; }
    return base;
  }
  function args(): Node[] {
    expect('(');
    const out: Node[] = [];
    if (isSym(')')) { i++; return out; }
    for (;;) {
      out.push(expr());
      if (isSym(',')) { i++; continue; }
      expect(')');
      return out;
    }
  }
  function primary(): Node {
    const t = peek();
    if (!t) throw new GraphError('La expresión termina antes de tiempo.');
    if (t.t === 'num') { i++; return { k: 'num', v: t.v }; }
    if (t.t === 'sym' && t.v === '(') {
      const items = args();
      if (!items.length) throw new GraphError('Hay paréntesis vacíos.');
      if (items.length === 1) return items[0];
      if (items.length > 3) throw new GraphError('Un punto o vector tiene 2 o 3 coordenadas.');
      return { k: 'tuple', items };
    }
    if (t.t === 'sym' && t.v === '|') {
      i++; absDepth++;
      const a = expr();
      absDepth--;
      expect('|');
      return { k: 'abs', a };
    }
    if (t.t === 'id') {
      i++;
      const name = FN_ALIAS[t.v] ?? t.v;
      if (name in BUILTINS) {
        // «sin^2(x)» = (sin x)^2; «sin x» sin paréntesis toma el siguiente factor.
        let pw: Node | null = null;
        if (isSym('^')) { i++; pw = primary(); }
        const arg = isSym('(') ? args() : [power()];
        if (arg.length !== 1) throw new GraphError(`${name} lleva un solo argumento.`);
        const call: Node = { k: 'call', f: name, args: arg };
        return pw ? { k: 'bin', op: '^', a: call, b: pw } : call;
      }
      if (ctx.fns.has(name)) {
        // Nombre de función como argumento de un comando: Integral(f, 0, 2).
        if (isSym(',') || isSym(')') || !peek()) return { k: 'var', n: name };
        let d = 0;
        while (isSym("'")) { i++; d++; }
        if (!isSym('(')) throw new GraphError(`Escribe la función con su argumento: ${name}(x).`);
        const a = args();
        if (a.length !== 1) throw new GraphError(`${name} lleva un solo argumento.`);
        return { k: 'call', f: name, args: a, ...(d ? { d } : {}) };
      }
      // x(A), y(A), z(A): coordenada de un punto (aunque x, y, z sean variables, si el argumento es un nombre en mayúscula).
      const coord = name.length === 1 && 'xyz'.includes(name) && isSym('(') && toks[i + 1]?.t === 'id' && /^[A-Z]/.test((toks[i + 1] as { v: string }).v) && isSym(')', toks[i + 2]);
      if (coord || (name in VALUE_CMDS && isSym('(') && !(name.length === 1 && (ctx.vars.has(name) || ctx.names.has(name))))) {
        return { k: 'call', f: VALUE_CMDS[name], args: args() };
      }
      if (name in CONSTANTS && !ctx.names.has(name)) return { k: 'num', v: CONSTANTS[name] };
      if (/^[A-Z][a-z]{2,}/.test(name) && !ctx.names.has(name)) {
        throw new GraphError(isSym('(') ? `${name}(…) no puede ir dentro de otra expresión: escríbelo en su propio renglón con un nombre (p: ${name}(…)) y usa ese nombre.` : `No se conoce ${name}.`);
      }
      return { k: 'var', n: name };
    }
    throw new GraphError(`Sobra «${(t as { v: string }).v}».`);
  }

  const node = expr();
  if (i < toks.length) {
    const t = toks[i];
    throw new GraphError(t.t === 'sym' && t.v === ')' ? 'Sobra un paréntesis que cierra.' : `No se entiende a partir de «${'s' in t ? t.s : t.v}».`);
  }
  return node;
}

/** Variables y nombres que aparecen (sin las funciones). */
export function namesIn(n: Node, acc = new Set<string>()): Set<string> {
  switch (n.k) {
    case 'var': acc.add(n.n); break;
    case 'neg': case 'abs': namesIn(n.a, acc); break;
    case 'bin': namesIn(n.a, acc); namesIn(n.b, acc); break;
    case 'call': if (!(n.f in BUILTINS) && !(n.f in VALUE_CMDS)) acc.add(n.f); n.args.forEach(a => namesIn(a, acc)); break;
    case 'tuple': n.items.forEach(a => namesIn(a, acc)); break;
  }
  return acc;
}

/** Entorno de evaluación: valores de variables y funciones del usuario. */
export interface EvalEnv {
  get(name: string): Value | undefined;
  fn(name: string): ((x: number) => number) | undefined;
  /** comandos con valor que necesitan la escena (Distance de punto a recta, etc.) */
  cmd?(name: string, args: Node[], ev: (n: Node) => Value): Value | undefined;
}

/** Derivada numérica de orden d (diferencias centrales). */
export function derivative(f: (x: number) => number, d: number): (x: number) => number {
  if (d <= 0) return f;
  const g = derivative(f, d - 1);
  return x => { const h = 1e-4 * Math.max(1, Math.abs(x)) * (d > 1 ? 10 : 1); return (g(x + h) - g(x - h)) / (2 * h); };
}

/** Integral definida por Simpson compuesto (256 tramos, o más si el intervalo es largo). */
export function integrate(f: (x: number) => number, a: number, b: number): number {
  if (a === b) return 0;
  const n = 512, hh = (b - a) / n;
  let s = f(a) + f(b);
  for (let k = 1; k < n; k++) s += f(a + k * hh) * (k % 2 ? 4 : 2);
  return (s * hh) / 3;
}

const asNum = (v: Value, what = 'La operación'): number => { if (typeof v !== 'number') throw new GraphError(`${what} espera un número, no un punto.`); return v; };
const asVec = (v: Value, what: string): number[] => { if (typeof v === 'number') throw new GraphError(`${what} espera un punto o vector.`); return v; };

function binop(op: string, a: Value, b: Value): Value {
  if (typeof a === 'number' && typeof b === 'number') {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return b === 0 ? NaN : a / b;
      default: return a === 0 && b < 0 ? NaN : Math.pow(a, b);
    }
  }
  if (typeof a !== 'number' && typeof b !== 'number') {
    if (a.length !== b.length) throw new GraphError('No se pueden combinar un punto del plano y uno del espacio.');
    if (op === '+') return a.map((x, i) => x + b[i]);
    if (op === '-') return a.map((x, i) => x - b[i]);
    if (op === '*') return a.reduce((s, x, i) => s + x * b[i], 0); // producto punto, como en GeoGebra
    throw new GraphError('Esa operación no está definida entre vectores.');
  }
  if (op === '*') return typeof a === 'number' ? (b as number[]).map(x => a * x) : a.map(x => x * (b as number));
  if (op === '/' && typeof b === 'number') return (a as number[]).map(x => x / b);
  throw new GraphError('Esa operación no está definida entre un número y un vector.');
}

/** Evalúa un nodo en un entorno (lanza GraphError si falta un nombre o los tipos no cuadran). */
/**
 * Versión compilada de una expresión numérica en x, y, z (para muestrear superficies: decenas de miles de
 * evaluaciones). Devuelve null si la expresión usa algo más (otros nombres, puntos, comandos, funciones del
 * usuario): entonces se usa `evaluate`.
 */
export function compileXYZ(n: Node, env: EvalEnv): ((x: number, y: number, z: number) => number) | null {
  type F = (x: number, y: number, z: number) => number;
  const go = (m: Node): F | null => {
    switch (m.k) {
      case 'num': { const v = m.v; return () => v; }
      case 'var': {
        if (m.n === 'x') return x => x;
        if (m.n === 'y') return (_x, y) => y;
        if (m.n === 'z') return (_x, _y, z) => z;
        if (m.n === 'pi') return () => Math.PI;
        if (m.n === 'e') return () => Math.E;
        return null; // otro nombre (un deslizador puede cambiar): se evalúa con `evaluate`
      }
      case 'neg': { const a = go(m.a); return a && ((x, y, z) => -a(x, y, z)); }
      case 'abs': { const a = go(m.a); return a && ((x, y, z) => Math.abs(a(x, y, z))); }
      case 'bin': {
        const a = go(m.a), b = go(m.b);
        if (!a || !b) return null;
        switch (m.op) {
          case '+': return (x, y, z) => a(x, y, z) + b(x, y, z);
          case '-': return (x, y, z) => a(x, y, z) - b(x, y, z);
          case '*': return (x, y, z) => a(x, y, z) * b(x, y, z);
          case '/': return (x, y, z) => { const d = b(x, y, z); return d === 0 ? NaN : a(x, y, z) / d; };
          default: return (x, y, z) => { const u = a(x, y, z), w = b(x, y, z); return u === 0 && w < 0 ? NaN : Math.pow(u, w); };
        }
      }
      case 'call': {
        if (!(m.f in BUILTINS) || m.args.length !== 1 || env.fn(m.f)) return null;
        const f = BUILTINS[m.f], a = go(m.args[0]);
        return a && ((x, y, z) => f(a(x, y, z)));
      }
      default: return null;
    }
  };
  try { return go(n); } catch { return null; }
}

export function evaluate(n: Node, env: EvalEnv): Value {
  const ev = (m: Node): Value => evaluate(m, env);
  switch (n.k) {
    case 'num': return n.v;
    case 'var': {
      const v = env.get(n.n);
      if (v === undefined) throw new GraphError(`No se ha definido ${n.n}.`);
      return v;
    }
    case 'neg': { const v = ev(n.a); return typeof v === 'number' ? -v : v.map(x => -x); }
    case 'abs': { const v = ev(n.a); return typeof v === 'number' ? Math.abs(v) : Math.hypot(...v); }
    case 'bin': return binop(n.op, ev(n.a), ev(n.b));
    case 'tuple': return n.items.map(m => asNum(ev(m), 'Cada coordenada'));
    case 'call': {
      if (n.f in BUILTINS) {
        const v = ev(n.args[0]);
        if (n.f === 'abs' && typeof v !== 'number') return Math.hypot(...v);
        return BUILTINS[n.f](asNum(v, n.f));
      }
      const uf = env.fn(n.f);
      if (uf) return derivative(uf, n.d ?? 0)(asNum(ev(n.args[0]), n.f));
      const custom = env.cmd?.(n.f, n.args, ev);
      if (custom !== undefined) return custom;
      const vs = () => n.args.map(ev);
      switch (n.f) {
        case 'x': case 'y': case 'z': {
          const p = asVec(ev(n.args[0]), n.f);
          return p['xyz'.indexOf(n.f)] ?? 0;
        }
        case 'Midpoint': { const [a, b] = vs().map(v => asVec(v, 'PuntoMedio')); return a.map((x, i) => (x + b[i]) / 2); }
        case 'Distance': { const [a, b] = vs().map(v => asVec(v, 'Distancia')); return Math.hypot(...a.map((x, i) => x - b[i])); }
        case 'Dot': { const [a, b] = vs().map(v => asVec(v, 'ProductoEscalar')); return a.reduce((s, x, i) => s + x * b[i], 0); }
        case 'Cross': {
          const [a, b] = vs().map(v => asVec(v, 'ProductoVectorial')).map(v => (v.length === 2 ? [...v, 0] : v));
          return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        }
        case 'UnitVector': { const a = asVec(ev(n.args[0]), 'VectorUnitario'); const r = Math.hypot(...a); return a.map(x => x / r); }
        case 'Length': { const a = ev(n.args[0]); return typeof a === 'number' ? Math.abs(a) : Math.hypot(...a); }
        case 'Angle': {
          const [a, b] = vs().map(v => asVec(v, 'Ángulo'));
          const c = a.reduce((s, x, i) => s + x * b[i], 0) / (Math.hypot(...a) * Math.hypot(...b));
          return Math.acos(Math.max(-1, Math.min(1, c)));
        }
      }
      throw new GraphError(`No se conoce la función ${n.f}.`);
    }
  }
}

/** Texto de un nodo con la sintaxis de GeoGebra (para exportar). */
export function show(n: Node, parent = 0): string {
  const wrap = (s: string, p: number) => (p < parent ? `(${s})` : s);
  switch (n.k) {
    case 'num': {
      if (Math.abs(n.v - Math.PI) < 1e-12) return 'pi';
      if (Math.abs(n.v - Math.E) < 1e-12) return 'e';
      const s = Number.isInteger(n.v) ? String(n.v) : String(Math.round(n.v * 1e10) / 1e10);
      return n.v < 0 ? wrap(s, 2) : s;
    }
    case 'var': return n.n;
    case 'neg': return wrap(`-${show(n.a, 3)}`, 2);
    case 'abs': return `abs(${show(n.a)})`;
    case 'tuple': return `(${n.items.map(m => show(m)).join(', ')})`;
    case 'call': return `${n.f}${"'".repeat(n.d ?? 0)}(${n.args.map(m => show(m)).join(', ')})`;
    case 'bin': {
      const p = n.op === '+' || n.op === '-' ? 1 : n.op === '^' ? 4 : 3;
      const l = show(n.a, n.op === '^' ? 5 : p);
      const r = show(n.b, n.op === '-' || n.op === '/' ? p + 1 : n.op === '^' ? 4 : p);
      if (n.op === '*') return wrap(/^\d+(\.\d+)?$/.test(l) && /^[a-zA-Z(]/.test(r) ? `${l}${r}` : `${l} * ${r}`, p);
      return wrap(n.op === '^' ? `${l}^${r}` : `${l} ${n.op} ${r}`, p);
    }
  }
}
