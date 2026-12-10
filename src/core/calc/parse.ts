// Calculadora: lectura de expresiones en texto plano, como en una calculadora científica o en la barra
// de GeoGebra: «2(3 + 4)^2», «sqrt(8)», «sen 30°», «5!», «nCr(10, 3)», «(1, 2, 3)·(4, 5, 6)», «|3 - 4i|»,
// «a = 2/3». Se admiten los nombres en español (sen, raiz, mcd…) y los símbolos Unicode (π, √, ², ·, ×, ÷).
import { CalcError } from './value';

export type CNode =
  | { k: 'num'; s: string }
  | { k: 'name'; n: string }
  | { k: 'neg'; a: CNode }
  | { k: 'bin'; op: '+' | '-' | '*' | '/' | '^' | 'dot' | 'cross'; a: CNode; b: CNode }
  | { k: 'call'; f: string; args: CNode[] }
  | { k: 'tuple'; items: CNode[] }
  | { k: 'abs'; a: CNode }
  | { k: 'fact'; a: CNode }
  | { k: 'deg'; a: CNode };

export interface Statement { assign?: string; expr: CNode }

/** Funciones: nombre canónico → número de argumentos admitido [mín, máx]. */
export const FUNCS: Record<string, [number, number]> = {
  sin: [1, 1], cos: [1, 1], tan: [1, 1], sec: [1, 1], csc: [1, 1], cot: [1, 1],
  asin: [1, 1], acos: [1, 1], atan: [1, 2], sinh: [1, 1], cosh: [1, 1], tanh: [1, 1],
  sqrt: [1, 2], cbrt: [1, 1], root: [2, 2], exp: [1, 1], ln: [1, 1], log: [1, 2],
  abs: [1, 1], floor: [1, 1], ceil: [1, 1], round: [1, 2], sgn: [1, 1],
  mod: [2, 2], gcd: [2, 8], lcm: [2, 8], nCr: [2, 2], nPr: [2, 2], fact: [1, 1],
  re: [1, 1], im: [1, 1], conj: [1, 1], arg: [1, 1],
  dot: [2, 2], cross: [2, 2], norm: [1, 1], unit: [1, 1], angle: [2, 2], dist: [2, 2], proj: [2, 2], mid: [2, 2],
  deg: [1, 1], rad: [1, 1],
};

/** Alias (español, abreviaturas, nombres de GeoGebra) → nombre canónico. */
export const ALIAS: Record<string, string> = {
  sen: 'sin', tg: 'tan', cosec: 'csc', ctg: 'cot', cotan: 'cot',
  arcsin: 'asin', arcsen: 'asin', asen: 'asin', arccos: 'acos', arctan: 'atan', arctg: 'atan', atan2: 'atan',
  senh: 'sinh', raiz: 'sqrt', 'raíz': 'sqrt', cbrt: 'cbrt', raizc: 'cbrt', nroot: 'root', raizn: 'root',
  log10: 'log', valabs: 'abs', piso: 'floor', techo: 'ceil', redondear: 'round', signo: 'sgn', sign: 'sgn',
  mcd: 'gcd', mcm: 'lcm', comb: 'nCr', binom: 'nCr', perm: 'nPr', factorial: 'fact',
  Re: 're', Im: 'im', conjugado: 'conj', Arg: 'arg',
  punto: 'dot', escalar: 'dot', Dot: 'dot', ProductoEscalar: 'dot',
  cruz: 'cross', vectorial: 'cross', Cross: 'cross', ProductoVectorial: 'cross', ProductoCruz: 'cross',
  norma: 'norm', modulo: 'norm', 'módulo': 'norm', Length: 'norm', Longitud: 'norm',
  unitario: 'unit', UnitVector: 'unit', VectorUnitario: 'unit',
  angulo: 'angle', 'ángulo': 'angle', Angle: 'angle', Angulo: 'angle', 'Ángulo': 'angle',
  distancia: 'dist', Distance: 'dist', Distancia: 'dist', proyeccion: 'proj', 'proyección': 'proj',
  medio: 'mid', puntomedio: 'mid', Midpoint: 'mid', PuntoMedio: 'mid',
  grados: 'deg', radianes: 'rad',
};

export const CONSTS = new Set(['pi', 'e', 'i', 'ans']);
const CONST_ALIAS: Record<string, string> = { 'π': 'pi', Pi: 'pi', PI: 'pi', Ans: 'ans', ANS: 'ans', res: 'ans' };

const SUPER = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Símbolos Unicode y operadores escritos de otra forma → texto simple. */
export function normalizeInput(src: string): string {
  return src.normalize('NFC')
    .replace(/[−–—]/g, '-').replace(/[×✕]/g, '*').replace(/[·⋅∙•]/g, '·').replace(/÷/g, '/').replace(/\*\*/g, '^')
    .replace(/π/g, ' pi ').replace(/√/g, ' sqrt ').replace(/∛/g, ' cbrt ').replace(/º/g, '°')
    .replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => `^(${m.startsWith('⁻') ? '-' : ''}${[...m.replace('⁻', '')].map(c => SUPER.indexOf(c)).join('')})`);
}

type Tok = { t: 'num'; v: string } | { t: 'id'; v: string } | { t: 'sym'; v: string };

function lex(src: string): Tok[] {
  const s = normalizeInput(src);
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    const num = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (num) {
      if (/^\d+\.\d*\./.test(s.slice(i))) throw new CalcError('Un número tiene dos puntos decimales.');
      out.push({ t: 'num', v: num[0] }); i += num[0].length; continue;
    }
    const id = /^[A-Za-zÁÉÍÓÚáéíóúÑñ_][A-Za-zÁÉÍÓÚáéíóúÑñ_0-9]*/.exec(s.slice(i));
    if (id) { out.push({ t: 'id', v: id[0] }); i += id[0].length; continue; }
    if ('+-*/^(),!°=|·'.includes(c)) { out.push({ t: 'sym', v: c }); i++; continue; }
    if (c === '[' || c === '{') { out.push({ t: 'sym', v: '(' }); i++; continue; }
    if (c === ']' || c === '}') { out.push({ t: 'sym', v: ')' }); i++; continue; }
    if (c === '%') throw new CalcError('Para el residuo usa mod(a, b); para un porcentaje, multiplica por /100.');
    if (c === ';') throw new CalcError('Separa los argumentos con comas: mod(7, 3).');
    throw new CalcError(`No reconozco el símbolo «${c}».`);
  }
  return out;
}

const canonFn = (id: string): string | null => {
  if (id in FUNCS) return id;
  if (id in ALIAS) return ALIAS[id];
  const low = id.toLowerCase();
  if (low in FUNCS) return low;
  if (low in ALIAS) return ALIAS[low];
  return null;
};
const canonConst = (id: string): string | null => (CONSTS.has(id) ? id : CONST_ALIAS[id] ?? null);

/** Nombres reservados (no se pueden usar como variables). */
export function isReserved(name: string): boolean { return canonFn(name) !== null || canonConst(name) !== null; }

/**
 * Separa un identificador desconocido en nombres conocidos: «pix» → pi·x, «2ab» → a·b (si existen), «sen2x».
 * Si no se puede, lo deja entero (y la evaluación dirá que no está definido).
 */
function splitId(id: string, known: ReadonlySet<string>): string[] {
  if (canonFn(id) || canonConst(id) || known.has(id)) return [id];
  const names = [...known, ...Object.keys(FUNCS), ...Object.keys(ALIAS), ...CONSTS, 'π'].filter(n => n.length > 1).sort((a, b) => b.length - a.length);
  const out: string[] = [];
  let rest = id;
  while (rest) {
    const k = names.find(n => rest.startsWith(n));
    if (k) { out.push(k); rest = rest.slice(k.length); continue; }
    if (known.has(rest[0]) || canonConst(rest[0])) { out.push(rest[0]); rest = rest.slice(1); continue; }
    return [id];
  }
  return out;
}

/** Lee una línea: «expresión» o «nombre = expresión». `known`: variables definidas. */
export function parseStatement(src: string, known: ReadonlySet<string> = new Set()): Statement {
  let toks = lex(src);
  if (!toks.length) throw new CalcError('Escribe una operación.');
  let assign: string | undefined;
  if (toks.length >= 2 && toks[0].t === 'id' && toks[1].t === 'sym' && toks[1].v === '=') {
    assign = toks[0].v;
    if (isReserved(assign)) throw new CalcError(`«${assign}» es el nombre de una función o constante; elige otro nombre para la variable.`);
    toks = toks.slice(2);
    if (!toks.length) throw new CalcError(`Falta el valor de ${assign} después de «=».`);
  }
  if (toks.some(t => t.t === 'sym' && t.v === '=')) throw new CalcError('Solo se puede asignar una variable al principio: «a = 3». Para comparar, réstalos.');
  const expr = parseTokens(toks.flatMap(t => (t.t === 'id' ? splitId(t.v, known).map(v => ({ t: 'id', v }) as Tok) : [t])));
  return { assign, expr };
}

function parseTokens(toks: Tok[]): CNode {
  let i = 0;
  const peek = (o = 0) => toks[i + o];
  const isSym = (v: string, t = peek()) => !!t && t.t === 'sym' && t.v === v;
  const expect = (v: string) => {
    if (!isSym(v)) throw new CalcError(v === ')' ? 'Falta cerrar un paréntesis.' : v === '|' ? 'Falta cerrar el valor absoluto con «|».' : `Se esperaba «${v}».`);
    i++;
  };
  let absDepth = 0;
  const startsFactor = (t = peek()) => !!t && (t.t === 'num' || t.t === 'id' || (t.t === 'sym' && (t.v === '(' || (t.v === '|' && absDepth === 0))));

  function expr(): CNode {
    let a = term();
    while (isSym('+') || isSym('-')) { const op = peek().v as '+' | '-'; i++; a = { k: 'bin', op, a, b: term() }; }
    return a;
  }
  function term(): CNode {
    let a = unary();
    for (;;) {
      if (isSym('*') || isSym('/')) { const op = peek().v as '*' | '/'; i++; a = { k: 'bin', op, a, b: unary() }; }
      else if (isSym('·')) { i++; a = { k: 'bin', op: 'dot', a, b: unary() }; }
      // «(1, 2, 3) x (4, 5, 6)»: producto cruz entre vectores escritos entre paréntesis
      else if (a.k === 'tuple' && peek()?.t === 'id' && peek().v === 'x' && isSym('(', peek(1))) { i++; a = { k: 'bin', op: 'cross', a, b: unary() }; }
      else if (startsFactor()) a = { k: 'bin', op: '*', a, b: power() };
      else return a;
    }
  }
  function unary(): CNode {
    if (isSym('-')) { i++; return { k: 'neg', a: unary() }; }
    if (isSym('+')) { i++; return unary(); }
    return power();
  }
  function power(): CNode {
    const base = postfix();
    if (isSym('^')) { i++; return { k: 'bin', op: '^', a: base, b: unary() }; }
    return base;
  }
  function postfix(): CNode {
    let a = primary();
    for (;;) {
      if (isSym('!')) { i++; a = { k: 'fact', a }; }
      else if (isSym('°')) { i++; a = { k: 'deg', a }; }
      else return a;
    }
  }
  function args(): CNode[] {
    expect('(');
    const out = [expr()];
    while (isSym(',')) { i++; out.push(expr()); }
    expect(')');
    return out;
  }
  function primary(): CNode {
    const t = peek();
    if (!t) throw new CalcError('La operación está incompleta.');
    if (t.t === 'num') { i++; return { k: 'num', s: t.v }; }
    if (t.t === 'id') {
      i++;
      const f = canonFn(t.v);
      if (f) {
        let a: CNode[];
        if (isSym('(')) a = args();
        else if (isSym('^') && f !== 'deg') {   // «sen^2 x» = (sen x)²
          i++; const e = unary(); const arg = startsFactor() ? power() : null;
          if (!arg) throw new CalcError(`Falta el argumento de ${t.v}.`);
          return { k: 'bin', op: '^', a: { k: 'call', f, args: [arg] }, b: e };
        }
        else if (startsFactor() || isSym('-')) a = [isSym('-') ? (i++, { k: 'neg', a: power() } as CNode) : power()];
        else throw new CalcError(`Falta el argumento de ${t.v}: escribe ${t.v}(…).`);
        const [lo, hi] = FUNCS[f];
        if (a.length < lo || a.length > hi) {
          throw new CalcError(lo === hi ? `${t.v} lleva ${lo === 1 ? 'un argumento' : `${lo} argumentos`}.` : `${t.v} lleva de ${lo} a ${hi} argumentos.`);
        }
        return { k: 'call', f, args: a };
      }
      const c = canonConst(t.v);
      return { k: 'name', n: c ?? t.v };
    }
    if (isSym('(')) {
      const items = args();
      return items.length === 1 ? items[0] : { k: 'tuple', items };
    }
    if (isSym('|')) {
      i++; absDepth++;
      const a = expr();
      absDepth--; expect('|');
      return { k: 'abs', a };
    }
    if (isSym(',')) throw new CalcError('Para decimales usa punto (1.5); la coma separa coordenadas, como en (1, 5).');
    if (isSym(')')) throw new CalcError('Sobra un paréntesis de cierre o falta un número.');
    throw new CalcError(`Falta un número antes de «${t.v}».`);
  }

  const out = expr();
  if (i < toks.length) {
    const t = toks[i];
    if (t.t === 'sym' && t.v === ',') throw new CalcError('Para decimales usa punto (1.5); para un vector o un punto, escribe las coordenadas entre paréntesis: (1, 5).');
    if (t.t === 'sym' && t.v === ')') throw new CalcError('Sobra un paréntesis de cierre.');
    throw new CalcError(`No entiendo lo que sigue a partir de «${t.v}».`);
  }
  return out;
}
