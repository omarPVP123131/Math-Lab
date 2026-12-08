// Geometría analítica: lectura y evaluación de lo que escribe el alumno con varias variables.
//  - ecuaciones en x, y (y z): «x^2 + y^2 - 4x = 0», «y = 2x - 3», «\frac{x-1}{2} = \frac{y+2}{3} = \frac{z-3}{-3}»;
//  - puntos y vectores: «(2, -1, 3)», «P(1, 2)», «\langle 2, -1\rangle», «2\hat{i} - \hat{j} + 3\hat{k}»;
//  - parametrizaciones: «x = 1 + 2t, y = -2 + 3t, z = 3 - 3t» o «(1 + 2t, -2 + 3t, 3 - 3t)».
// Se usan el tokenizador y el parser de expresiones; la evaluación es en coma flotante (véase docs/verificacion.md).
import { ParseError, type Ast } from '../parsing';
import { parseExprTokens } from '../parsing/expr';
import { splitTop } from '../parsing/stream';
import { tokenize, type Tok } from '../parsing/tokenizer';

export type Env = Readonly<Record<string, number>>;

const FUNCS = new Set(['ln', 'exp', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot']);

/** Valor de una expresión con las variables de `env` (NaN fuera del dominio o si falta una variable). */
export function evalAt(a: Ast, env: Env): number {
  const ev = (b: Ast) => evalAt(b, env);
  switch (a.k) {
    case 'num': return a.v.toNumber();
    case 'pi': return Math.PI;
    case 'e': return Math.E;
    case 'var': return env[a.name] ?? NaN;
    case 'neg': return -ev(a.a);
    case 'abs': return Math.abs(ev(a.a));
    case 'add': return ev(a.a) + ev(a.b);
    case 'sub': return ev(a.a) - ev(a.b);
    case 'mul': return ev(a.a) * ev(a.b);
    case 'div': { const d = ev(a.b); return d === 0 ? NaN : ev(a.a) / d; }
    case 'pow': { const b = ev(a.a), e = ev(a.b); return b === 0 && e < 0 ? NaN : Math.pow(b, e); }
    case 'sqrt': {
      const r = ev(a.a), n = a.n ? ev(a.n) : 2;
      if (!Number.isInteger(n) || n < 2) return NaN;
      if (r < 0) return n % 2 === 1 ? -Math.pow(-r, 1 / n) : NaN;
      return n === 2 ? Math.sqrt(r) : Math.pow(r, 1 / n);
    }
    case 'fn': {
      const u = ev(a.a);
      switch (a.name) {
        case 'ln': return u > 0 ? Math.log(u) : NaN;
        case 'exp': return Math.exp(u);
        case 'sin': return Math.sin(u);
        case 'cos': return Math.cos(u);
        case 'tan': return Math.tan(u);
        case 'sec': return 1 / Math.cos(u);
        case 'csc': return 1 / Math.sin(u);
        case 'cot': return Math.cos(u) / Math.sin(u);
      }
      return NaN;
    }
    default: return NaN;
  }
}

/** Variables que aparecen en la expresión. */
export function varsOf(a: Ast, acc = new Set<string>()): Set<string> {
  switch (a.k) {
    case 'var': acc.add(a.name); break;
    case 'num': case 'pi': case 'e': case 'i': break;
    case 'neg': case 'abs': case 'conj': case 'fn': varsOf(a.a, acc); break;
    case 'sqrt': varsOf(a.a, acc); if (a.n) varsOf(a.n, acc); break;
    default: varsOf(a.a, acc); varsOf(a.b, acc);
  }
  return acc;
}

/** Comprueba que la expresión solo use números, funciones reales y las variables permitidas. */
export function checkExpr(a: Ast, allowed: readonly string[], what: string): void {
  switch (a.k) {
    case 'var':
      if (!allowed.includes(a.name)) throw new ParseError(allowed.length ? `${what} solo puede usar ${list(allowed)}: sobra «${a.name}».` : `Escribe números, sin variables: sobra «${a.name}».`);
      return;
    case 'i': throw new ParseError('Aquí no se usan números complejos ni las letras $i$, $j$ como variables.');
    case 'pm': throw new ParseError('Escribe una sola expresión, sin $\\pm$.');
    case 'conj': throw new ParseError('La barra (conjugado) no se usa aquí.');
    case 'fn':
      if (a.name === 'log') throw new ParseError('Para el logaritmo natural escribe $\\ln$.');
      if (!FUNCS.has(a.name)) throw new ParseError(`La función «${a.name}» no se usa en estas respuestas.`);
      checkExpr(a.a, allowed, what); return;
    case 'num': case 'pi': case 'e': return;
    case 'neg': case 'abs': checkExpr(a.a, allowed, what); return;
    case 'sqrt': checkExpr(a.a, allowed, what); if (a.n) checkExpr(a.n, allowed, what); return;
    default: checkExpr(a.a, allowed, what); checkExpr(a.b, allowed, what);
  }
}

/** Nombre de una variable en los mensajes: en coordenadas polares y del espacio, t es θ, s es φ y p es ρ. */
const PRETTY: Record<string, string> = { t: '\\theta', s: '\\varphi', p: '\\rho' };
const list = (xs: readonly string[]) => xs.map(v => `$${xs.includes('r') || xs.includes('p') ? PRETTY[v] ?? v : v}$`).join(xs.length === 2 ? ' y ' : ', ').replace(/, ([^,]*)$/, ' y $1');

/** Quita marcas de grados y espacios de LaTeX. */
/** Parámetros griegos: θ como t y φ como s (si esas letras no se usan ya). */
const greek = (s: string) => {
  const sub = (src: string, re: RegExp, v: string) => (re.test(src) && !new RegExp(`(?<![a-z\\\\])${v}(?![a-z])`).test(src.replace(re, '')) ? src.replace(re, ` ${v} `) : src);
  return sub(sub(sub(s, /\\(?:theta|vartheta)(?![a-zA-Z])|θ/g, 't'), /\\(?:phi|varphi)(?![a-zA-Z])|[φϕ]/g, 's'), /\\(?:rho|varrho)(?![a-zA-Z])|ρ/g, 'p');
};
const clean = (src: string) => greek(src.replace(/\^\s*\{\s*\\circ\s*\}|\^\s*\\circ|°|\\degree/g, '').replace(/\\[,;:! ]/g, ' '));

/** Partes separadas por «=» (en el nivel superior). */
function splitEq(toks: Tok[]): Tok[][] {
  const parts: Tok[][] = [[]]; let depth = 0;
  for (const k of toks) {
    if (k.t === 'sym' && ['(', '[', '{'].includes(k.v)) depth++;
    if (k.t === 'sym' && [')', ']', '}'].includes(k.v)) depth--;
    if (depth === 0 && k.t === 'sym' && k.v === '=') { parts.push([]); continue; }
    parts[parts.length - 1].push(k);
  }
  return parts;
}

/**
 * Ecuaciones separadas por comas (o punto y coma); cada una puede encadenar varias igualdades
 * («a = b = c»). Devuelve, por ecuación, sus miembros.
 */
export function parseEquations(src: string, vars: readonly string[]): Ast[][] {
  const toks = tokenize(clean(src));
  if (!toks.length) throw new ParseError('Respuesta vacía');
  return splitTop(toks).map(eq => {
    const members = splitEq(eq);
    if (members.length < 2) throw new ParseError('Escribe una ecuación, con el signo $=$.');
    return members.map(m => {
      if (!m.length) throw new ParseError('A un lado del signo $=$ no hay nada.');
      const a = parseExprTokens(m);
      checkExpr(a, vars, 'La ecuación');
      return a;
    });
  });
}

/** Lado izquierdo menos lado derecho de cada igualdad («a = b = c» da a − b y b − c). */
export function differences(eqs: Ast[][]): ((env: Env) => number)[] {
  return eqs.flatMap(ms => ms.slice(1).map((m, k) => (env: Env) => evalAt(ms[k], env) - evalAt(m, env)));
}

/** Quita «P», «P =», «\vec{v} =», «v =» del principio. */
function dropName(src: string): string {
  return src.replace(/^\s*(?:\\(?:vec|overrightarrow|mathbf|hat)\s*\{[^{}]*\}|[A-Za-z](?:_\{?\w+\}?)?(?:'|\\prime)?)\s*(?:=|(?=\\left\s*\(|\(|\\langle))/, '');
}

/**
 * Componentes de un punto o vector: «(2, -1, 3)», «2, -1, 3», «P(1, 2)», «\langle 2, -1\rangle» o, para
 * vectores, con los unitarios «2\hat{i} - \hat{j} + 3\hat{k}».
 */
export function parseTuple(src: string, n: number): Ast[] {
  let s = clean(src).trim();
  const unit = /\\(?:hat|vec|mathbf|boldsymbol|bm)\s*\{?\s*([ijk])\s*\}?/;
  if (unit.test(s) || (!/[,;]/.test(s) && /(?<![a-zA-Z\\])[ijk](?![a-zA-Z])/.test(s))) return parseUnits(s.replace(new RegExp(unit.source, 'g'), ' $1 '), n);
  s = dropName(s);
  let toks = tokenize(s);
  if (!toks.length) throw new ParseError('Respuesta vacía');
  // Paréntesis exteriores que encierran todo: «(a, b)», «[a, b]».
  const first = toks[0], last = toks[toks.length - 1];
  if (first.t === 'sym' && (first.v === '(' || first.v === '[') && last.t === 'sym' && (last.v === ')' || last.v === ']')) {
    let depth = 0, wraps = true;
    toks.forEach((k, i) => {
      if (k.t === 'sym' && ['(', '['].includes(k.v)) depth++;
      if (k.t === 'sym' && [')', ']'].includes(k.v)) { depth--; if (depth === 0 && i < toks.length - 1) wraps = false; }
    });
    if (wraps) toks = toks.slice(1, -1);
  }
  const parts = splitTop(toks);
  if (parts.length !== n) throw new ParseError(`Escribe ${n} componentes separadas por comas, p. ej. $${n === 2 ? '(3,\\ -1)' : '(3,\\ -1,\\ 2)'}$; escribiste ${parts.length}.`);
  return parts.map(p => { const a = parseExprTokens(p); checkExpr(a, [], 'Cada componente'); return a; });
}

/** «2i − j + 3k»: la componente de cada unitario es el coeficiente (la expresión es lineal en i, j, k). */
function parseUnits(s: string, n: number): Ast[] {
  const toks = tokenize(dropName(s)).map(k => (k.t === 'id' && 'ijk'.includes(k.v) ? { t: 'id' as const, v: k.v.toUpperCase() } : k));
  const a = parseExprTokens(toks);
  const names = ['I', 'J', 'K'].slice(0, n);
  checkExpr(a, names, 'El vector');
  const zero = Object.fromEntries(names.map(v => [v, 0]));
  const c0 = evalAt(a, zero);
  if (Math.abs(c0) > 1e-12) throw new ParseError('Cada término del vector debe llevar su unitario ($\\hat{i}$, $\\hat{j}$' + (n === 3 ? ', $\\hat{k}$' : '') + ').');
  // Coeficientes como números (se comprueba la linealidad con dos escalas).
  return names.map(v => {
    const c1 = evalAt(a, { ...zero, [v]: 1 }), c2 = evalAt(a, { ...zero, [v]: 2 });
    if (!Number.isFinite(c1) || Math.abs(c2 - 2 * c1) > 1e-9 * Math.max(1, Math.abs(c1))) throw new ParseError('Escribe el vector como suma de múltiplos de los unitarios.');
    return numAst(c1);
  });
}

/** Un número como AST (para los coeficientes de los unitarios). */
function numAst(v: number): Ast {
  const src = Number.isInteger(v) ? String(Math.abs(v)) : Math.abs(v).toPrecision(15);
  const a = parseExprTokens(tokenize(src));
  return v < 0 ? { k: 'neg', a } : a;
}

/**
 * Parametrización: «x = 1 + 2t, y = 3t» (en cualquier orden) o las componentes en orden «(1 + 2t, 3t)».
 * Devuelve la expresión de cada variable y los parámetros que usan (letras que no son variables).
 */
export function parseParam(src: string, vars: readonly string[]): { comps: Ast[]; params: string[] } {
  let s = clean(src).trim();
  s = s.replace(/^\s*(?:\\vec\s*\{\s*r\s*\}|\\mathbf\s*\{\s*r\s*\}|r)\s*(?:\(\s*[a-z](?:\s*,\s*[a-z])?\s*\))?\s*=/, '');
  let toks = tokenize(s);
  // «(x, y, z) = …» al principio.
  const eqAt = toks.findIndex(k => k.t === 'sym' && k.v === '=');
  if (eqAt > 0 && toks.slice(0, eqAt).every(k => k.t === 'sym' || (k.t === 'id' && vars.includes(k.v)))) toks = toks.slice(eqAt + 1);
  const vec = vectorForm(toks, vars.length);
  if (vec) toks = vec;
  if (!toks.length) throw new ParseError('Respuesta vacía');
  const first = toks[0], last = toks[toks.length - 1];
  if (first.t === 'sym' && first.v === '(' && last.t === 'sym' && last.v === ')') {
    let depth = 0, wraps = true;
    toks.forEach((k, i) => {
      if (k.t === 'sym' && k.v === '(') depth++;
      if (k.t === 'sym' && k.v === ')') { depth--; if (depth === 0 && i < toks.length - 1) wraps = false; }
    });
    if (wraps) toks = toks.slice(1, -1);
  }
  const parts = splitTop(toks);
  if (parts.length !== vars.length) throw new ParseError(`Escribe ${vars.length} ecuaciones separadas por comas: ${vars.map(v => `$${v} = \\ldots$`).join(', ')}.`);
  const comps: (Ast | undefined)[] = vars.map(() => undefined);
  parts.forEach((p, i) => {
    const sides = splitEq(p);
    let idx = i;
    if (sides.length === 2) {
      const lhs = sides[0];
      const name = lhs.length === 1 && lhs[0].t === 'id' ? lhs[0].v : lhs.length === 4 && lhs[0].t === 'id' && lhs[1].t === 'sym' && lhs[1].v === '(' ? lhs[0].v : '';
      idx = vars.indexOf(name);
      if (idx < 0) throw new ParseError(`Cada ecuación empieza con ${list(vars)}: «${vars.join(' = …, ')} = …».`);
      p = sides[1];
    } else if (sides.length > 2) throw new ParseError('Cada coordenada lleva un solo signo $=$.');
    if (comps[idx]) throw new ParseError(`Escribiste dos veces la ecuación de $${vars[idx]}$.`);
    comps[idx] = parseExprTokens(p);
  });
  const all = comps as Ast[];
  const used = new Set<string>();
  all.forEach(a => varsOf(a).forEach(v => used.add(v)));
  for (const v of used) if (vars.includes(v)) throw new ParseError(`Las coordenadas se escriben en función del parámetro, sin $${v}$.`);
  const params = [...used].filter(v => v !== 'I').sort();
  all.forEach(a => checkExpr(a, params, 'La parametrización'));
  return { comps: all, params };
}

/**
 * Forma vectorial «(1, -2, 3) + t(2, 3, -3)» (suma de múltiplos de tuplas): devuelve los tokens de la lista de
 * componentes «(1)+(t)*(2), …», o null si la expresión no tiene esa forma.
 */
function vectorForm(toks: Tok[], n: number): Tok[] | null {
  // Términos del nivel superior, con su signo.
  const terms: { sign: string; toks: Tok[] }[] = [];
  let depth = 0, cur: Tok[] = [], sign = '+';
  for (const k of toks) {
    if (k.t === 'sym' && ['(', '[', '{'].includes(k.v)) depth++;
    if (k.t === 'sym' && [')', ']', '}'].includes(k.v)) depth--;
    if (depth === 0 && k.t === 'sym' && (k.v === '+' || k.v === '-') && cur.length) { terms.push({ sign, toks: cur }); cur = []; sign = k.v; continue; }
    if (depth === 0 && k.t === 'sym' && k.v === ',') return null;
    if (depth === 0 && k.t === 'sym' && (k.v === '+' || k.v === '-') && !cur.length) { sign = sign === k.v ? '+' : '-'; continue; }
    cur.push(k);
  }
  if (cur.length) terms.push({ sign, toks: cur });
  if (!terms.length) return null;
  const comps: Tok[][] = Array.from({ length: n }, () => []);
  for (const t of terms) {
    // La tupla: un grupo entre paréntesis con comas en su nivel superior.
    let start = -1, end = -1; depth = 0;
    for (let i = 0; i < t.toks.length; i++) {
      const k = t.toks[i];
      if (k.t === 'sym' && k.v === '(') { if (depth === 0) start = i; depth++; }
      else if (k.t === 'sym' && k.v === ')') { depth--; if (depth === 0) { const inner = t.toks.slice(start + 1, i); if (splitTop(inner).length === n && n > 1) { end = i; break; } } }
    }
    if (end < 0) return null;
    const parts = splitTop(t.toks.slice(start + 1, end));
    const before = t.toks.slice(0, start).filter(k => !(k.t === 'sym' && k.v === '*') && !(k.t === 'cmd' && k.v === 'times'));
    const after = t.toks.slice(end + 1).filter(k => !(k.t === 'sym' && k.v === '*'));
    const factor = [...before, ...after];
    parts.forEach((p, i) => {
      comps[i].push({ t: 'sym', v: t.sign }, { t: 'sym', v: '(' }, ...(factor.length ? [{ t: 'sym', v: '(' } as Tok, ...factor, { t: 'sym', v: ')' } as Tok, { t: 'sym', v: '*' } as Tok] : []), { t: 'sym', v: '(' }, ...p, { t: 'sym', v: ')' }, { t: 'sym', v: ')' });
    });
  }
  return comps.flatMap((c, i) => (i ? [{ t: 'sym', v: ',' } as Tok, ...c] : c));
}

/** Rango numérico de una matriz (filas), con tolerancia relativa. */
export function rank(rows: number[][], tol = 1e-7): number {
  const m = rows.map(r => [...r]);
  const scale = Math.max(1, ...m.flat().map(Math.abs));
  let rk = 0;
  const cols = m[0]?.length ?? 0;
  for (let c = 0; c < cols && rk < m.length; c++) {
    let p = rk;
    for (let i = rk + 1; i < m.length; i++) if (Math.abs(m[i][c]) > Math.abs(m[p][c])) p = i;
    if (Math.abs(m[p][c]) <= tol * scale) continue;
    [m[rk], m[p]] = [m[p], m[rk]];
    for (let i = 0; i < m.length; i++) if (i !== rk) {
      const f = m[i][c] / m[rk][c];
      for (let j = c; j < cols; j++) m[i][j] -= f * m[rk][j];
    }
    rk++;
  }
  return rk;
}

/** Puntos de muestra fijos (no enteros) para comparar ecuaciones en n variables. */
export function samplePoints(n: number, count = 14): number[][] {
  const base = [-2.37, 1.43, 0.77, -0.83, 2.91, -1.61, 3.67, 0.31, -0.29, 2.19, 4.53, -3.13, 1.07, -4.21, 5.29, -2.71];
  return Array.from({ length: count }, (_, k) => Array.from({ length: n }, (_, j) => base[(k * 3 + j * 5) % base.length] + 0.13 * j));
}
