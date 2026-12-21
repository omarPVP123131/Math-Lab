// Pseudocódigo (0.55.0), al estilo de PSeInt, como sexta forma de los listados: lo escribe el mismo árbol de
// sintaxis que escribe C, C++, Java, Python y Rust, así que el pseudocódigo y las cinco versiones dicen lo
// mismo y el intérprete da la salida oficial. Es la forma principal en Introducción a la programación.
//
// Convenciones: asignación `<-`; comparación `=` y `<>`; `Y`, `O`, `NO`; `MOD` (residuo, como % en C); la
// división entre enteros se escribe `trunc(a / b)`, porque en PSeInt `/` siempre da decimales; tipos Entero,
// Real, Caracter y Logico; `Escribir … Sin Saltar` cuando no se cambia de renglón; los arreglos empiezan en 0.
// Lo que no tiene equivalente directo (break, continue, x++ dentro de una expresión, apuntadores, estructuras,
// un Retornar a media función) lanza NoPseudo con el motivo y el listado queda sin pseudocódigo.
import { markFirst, mk, mkc } from './marks';
import { decStr, declTypes, funcTypes, typeOf, type AsgOp, type BinOp, type Expr, type Func, type Program, type Stmt, type Ty } from './lang';

/** El programa no tiene pseudocódigo equivalente; `message` dice por qué. */
export class NoPseudo extends Error {}
const no = (why: string): never => { throw new NoPseudo(why); };

export const PS_TYPE: Record<Ty, string> = { int: 'Entero', double: 'Real', char: 'Caracter' };
const I = '    ';

// Precedencia: O < Y < NO < comparaciones < + - < * / MOD < - unario < átomos.
const PP: Record<BinOp, number> = { '||': 1, '&&': 2, '<': 4, '<=': 4, '>': 4, '>=': 4, '==': 4, '!=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6 };
const OPS: Record<BinOp, string> = { '||': 'O', '&&': 'Y', '<': '<', '<=': '<=', '>': '>', '>=': '>=', '==': '=', '!=': '<>', '+': '+', '-': '-', '*': '*', '/': '/', '%': 'MOD' };
const INV: Partial<Record<BinOp, BinOp>> = { '<': '>=', '<=': '>', '>': '<=', '>=': '<', '==': '!=', '!=': '==' };

let ENV = new Map<string, Ty>();
/** Instrucciones de la función que se escribe (para saber si la variable de un for se usa fuera de él). */
let ROOT: Stmt[] = [];
const tyOf = (e: Expr) => typeOf(e, ENV);
const isDbl = (e: Expr) => tyOf(e) === 'double';

function prec(e: Expr): number {
  if (e.k === 'bin') return e.op === '/' && !isDbl(e.a) && !isDbl(e.b) ? 9 : PP[e.op];
  if (e.k === 'not') return 3;
  if (e.k === 'neg' || (e.k === 'lit' && e.v.sign() < 0)) return 7;
  return 9;
}
function wrap(e: Expr, p: number, right: boolean): string {
  const s = ps(e);
  const q = prec(e);
  // Un número negativo o un - unario a la derecha de un operador va entre paréntesis: a - (-3), a * (-b).
  return q < p || (right && q === p && e.k === 'bin' && prec(e) !== 9) || (p === 4 && q === 4) || (right && q === 7 && p >= 4) ? `(${s})` : s;
}
const charLit = (code: bigint) => { const ch = String.fromCharCode(Number(code)); return ch === "'" ? `"'"` : `'${ch}'`; };

/** Una expresión en pseudocódigo. */
export function ps(e: Expr): string {
  switch (e.k) {
    case 'lit': return e.t === 'double' ? decStr(e.v) : e.t === 'char' ? charLit(e.v.n) : `${e.v.n}`;
    case 'var': return e.name;
    case 'neg': return `-${wrap(e.a, 7, true)}`;
    case 'not': {
      if (e.a.k === 'bin' && INV[e.a.op]) return ps({ ...e.a, op: INV[e.a.op]! });
      return `NO ${wrap(e.a, 3, true)}`;
    }
    case 'cast': {
      const from = tyOf(e.a);
      if (from === 'char' || e.t === 'char') return no('convierte entre caracteres y números, y el pseudocódigo no lo hace igual');
      if (e.t === 'int') return from === 'double' ? `trunc(${ps(e.a)})` : ps(e.a);
      return ps(e.a);
    }
    case 'inc': return no('usa ++ o -- dentro de una expresión');
    case 'call': return `${e.f}(${e.args.map(ps).join(', ')})`;
    case 'idx': return `${e.name}[${ps(e.i)}]`;
    case 'idx2': return `${e.name}[${ps(e.i)}, ${ps(e.j)}]`;
    case 'chr': return `Subcadena(${e.name}, ${ps(e.i)}, ${ps(e.i)})`;
    case 'len': return `Longitud(${e.name})`;
    case 'fnext': case 'fhas': return no('usa archivos, que el pseudocódigo de este curso no tiene');
    case 'dget': case 'dhas': case 'dsize': case 'chas': case 'csize': return no('usa mapas o conjuntos (map, set), que el pseudocódigo de este curso no tiene');
    case 'lget': case 'lsize': return no('usa listas (vector, ArrayList), que el pseudocódigo de este curso no tiene');
    case 'bin': {
      const p = PP[e.op];
      // División entre enteros: trunc(a / b), como en C (en PSeInt «/» da decimales).
      if (e.op === '/' && !isDbl(e.a) && !isDbl(e.b)) return `trunc(${wrap(e.a, 6, false)} / ${wrap(e.b, 6, true)})`;
      return `${wrap(e.a, p, false)} ${OPS[e.op]} ${wrap(e.b, p, true)}`;
    }
    default: return no('usa apuntadores, referencias o estructuras, que el pseudocódigo de este curso no tiene');
  }
}

const asg = (target: string, op: AsgOp, e: Expr): string => {
  if (op === '=') return `${target} <- ${ps(e)}`;
  const bop = op[0] as BinOp;
  return `${target} <- ${ps({ k: 'bin', op: bop, a: { k: 'var', name: target }, b: e })}`;
};
const printText = (s: Extract<Stmt, { k: 'print' }>): string => {
  const items = s.parts.map(p => (typeof p === 'string' ? JSON.stringify(p) : ps(p)));
  if (!items.length) return s.nl ? 'Escribir ""' : no('imprime nada');
  return `Escribir ${items.join(', ')}${s.nl ? '' : ' Sin Saltar'}`;
};

/** Ciclo for que se escribe como Para: `i = a; i <= b (o i < b, i >= b, i > b); i++ (i--, i += k, i -= k)`. */
function paraOf(s: Extract<Stmt, { k: 'for' }>): { v: string; from: string; to: string; step: number } | null {
  const init = s.init, upd = s.upd, c = s.c;
  if (!init || !upd || c.k !== 'bin') return null;
  let name: string, from: Expr;
  if (init.k === 'set' && init.op === '=') { name = init.name; from = init.e; }
  else if (init.k === 'decl' && init.vars.length === 1 && init.vars[0].init && init.t === 'int') { name = init.vars[0].name; from = init.vars[0].init; }
  else return null;
  let step: number;
  if (upd.k === 'step' && upd.name === name) step = upd.op === '++' ? 1 : -1;
  else if (upd.k === 'set' && upd.name === name && (upd.op === '+=' || upd.op === '-=') && upd.e.k === 'lit' && upd.e.t === 'int') step = Number(upd.e.v.n) * (upd.op === '+=' ? 1 : -1);
  else return null;
  if (!step || c.a.k !== 'var' || c.a.name !== name || ENV.get(name) === 'double') return null;
  // El cuerpo no puede cambiar la variable del ciclo.
  if (writes(s.body, name)) return null;
  // Si la variable se usa después del ciclo, su valor final (uno más allá del límite en C) no se puede
  // explicar con Para: se escribe con Mientras, que dice exactamente lo que hace el programa.
  if (init.k === 'set' && readsOutside(ROOT, s, name)) return null;
  const lim = c.b;
  const minus1 = (e: Expr, d: number) => (e.k === 'lit' && e.t === 'int' ? `${e.v.n + BigInt(d)}` : `${ps(e)} ${d < 0 ? '-' : '+'} ${Math.abs(d)}`);
  if (step > 0 && c.op === '<=') return { v: name, from: ps(from), to: ps(lim), step };
  if (step === 1 && c.op === '<') return { v: name, from: ps(from), to: minus1(lim, -1), step };
  if (step < 0 && c.op === '>=') return { v: name, from: ps(from), to: ps(lim), step };
  if (step === -1 && c.op === '>') return { v: name, from: ps(from), to: minus1(lim, 1), step };
  return null;
}
/** ¿Se lee `name` fuera del ciclo `skip`? (las asignaciones simples x = … y las declaraciones no son lecturas) */
function readsOutside(root: Stmt[], skip: Stmt, name: string): boolean {
  let hit = false;
  const walk = (x: unknown) => {
    if (hit || !x || typeof x !== 'object' || x === skip) return;
    if (Array.isArray(x)) { x.forEach(walk); return; }
    const o = x as Record<string, unknown>;
    if (o.k === 'var' && o.name === name) { hit = true; return; }
    if ((o.k === 'step' || o.k === 'inc') && o.name === name) { hit = true; return; }
    if (o.k === 'set' && o.name === name && o.op !== '=') { hit = true; return; }
    for (const [key, val] of Object.entries(o)) if (typeof val === 'object' && key !== 'v') walk(val);
  };
  walk(root);
  return hit;
}
function writes(body: Stmt[], name: string): boolean {
  let hit = false;
  const walk = (x: unknown) => {
    if (hit || !x || typeof x !== 'object') return;
    if (Array.isArray(x)) { x.forEach(walk); return; }
    const o = x as Record<string, unknown>;
    if ((o.k === 'set' || o.k === 'step' || o.k === 'inc' || o.k === 'read') && o.name === name) { hit = true; return; }
    Object.values(o).forEach(walk);
  };
  walk(body);
  return hit;
}

function block(ss: Stmt[], ind: string, fnRet: string | null): string[] {
  return ss.flatMap((s, k) => markFirst(s, stmt(s, ind, fnRet, k === ss.length - 1)));
}

function stmt(s: Stmt, ind: string, fnRet: string | null, last: boolean): string[] {
  const line = (x: string) => [ind + x];
  switch (s.k) {
    case 'decl': {
      if (s.t === 'T') return no('usa una función genérica');
      for (const x of s.vars) ENV.set(x.name, s.t);
      return [`${ind}Definir ${s.vars.map(x => x.name).join(', ')} Como ${PS_TYPE[s.t]}`, ...s.vars.filter(x => x.init).map(x => `${ind}${x.name} <- ${ps(x.init!)}`)];
    }
    case 'set': return line(asg(s.name, s.op, s.e));
    case 'step': return line(`${s.name} <- ${s.name} ${s.op === '++' ? '+' : '-'} 1`);
    case 'read': return line(`Leer ${s.name}`);
    case 'print': return line(printText(s));
    case 'if': {
      const out = [`${mkc(s)}${ind}Si ${ps(s.c)} Entonces`, ...block(s.then, ind + I, fnRet)];
      if (s.els?.length) out.push(`${ind}SiNo`, ...block(s.els, ind + I, fnRet));
      out.push(`${ind}FinSi`);
      return out;
    }
    case 'while': return [`${mkc(s)}${ind}Mientras ${ps(s.c)} Hacer`, ...block(s.body, ind + I, fnRet), `${ind}FinMientras`];
    case 'do': {
      // Repetir … Hasta Que <condición de salida>: la contraria de la del do-while.
      const exit = ps({ k: 'not', a: s.c });
      return [`${ind}Repetir`, ...block(s.body, ind + I, fnRet), `${mkc(s)}${ind}Hasta Que ${exit}`];
    }
    case 'for': {
      const p = paraOf(s);
      if (p) {
        ENV.set(p.v, 'int');
        const head = `${mkc(s)}${ind}Para ${p.v} <- ${p.from} Hasta ${p.to}${p.step !== 1 ? ` Con Paso ${p.step}` : ''} Hacer`;
        const pre = s.init?.k === 'decl' ? [`${ind}Definir ${p.v} Como Entero`] : [];
        return [...pre, head, ...block(s.body, ind + I, fnRet), `${ind}FinPara`];
      }
      // Otro for: el equivalente con Mientras.
      const init = s.init ? markFirst(s.init, stmt(s.init, ind, fnRet, false)) : [];
      const upd = s.upd ? markFirst(s.upd, stmt(s.upd, ind + I, fnRet, false)) : [];
      return [...init, `${mkc(s)}${ind}Mientras ${ps(s.c)} Hacer`, ...block(s.body, ind + I, fnRet), ...upd, `${ind}FinMientras`];
    }
    case 'switch': {
      const out = [`${mkc(s)}${ind}Segun ${ps(s.e)} Hacer`];
      for (const c of s.cases) {
        const body = c.body.length && c.body[c.body.length - 1].k === 'break' ? c.body.slice(0, -1) : c.body;
        if (!c.body.length || (c.body[c.body.length - 1].k !== 'break' && c !== s.cases[s.cases.length - 1]) || body.some(x => x.k === 'break')) no('tiene casos que caen al siguiente (sin break)');
        out.push(`${ind}${I}${c.dflt ? 'De Otro Modo' : c.labels.join(', ')}:`, ...block(body, ind + I + I, fnRet));
      }
      return [...out, `${ind}FinSegun`];
    }
    case 'ret': {
      if (fnRet === null) return s.e ? no('regresa un valor desde el programa principal') : no('termina el programa a la mitad');
      if (!last) return no('regresa un valor a media función (en PSeInt la función termina al final)');
      return s.e ? line(`${fnRet} <- ${ps(s.e)}`) : [];
    }
    case 'exec': return line(`${s.f}(${s.args.map(ps).join(', ')})`);
    case 'arr': {
      if (s.init) return [`${ind}Dimension ${s.name}[${s.init.length}]`, ...s.init.map((x, i) => `${ind}${s.name}[${i}] <- ${x}`)];
      return [`${ind}Dimension ${s.name}[${s.sizeE ? ps(s.sizeE) : s.size}]`];
    }
    case 'aset': return line(asg(`${s.name}[${ps(s.i)}]`, s.op, s.e));
    case 'astep': { const t = `${s.name}[${ps(s.i)}]`; return line(`${t} <- ${t} ${s.op === '++' ? '+' : '-'} 1`); }
    case 'break': return no('usa break, que el pseudocódigo no tiene');
    case 'continue': return no('usa continue, que el pseudocódigo no tiene');
    case 'fopen': case 'fclose': case 'fprint': case 'fread': case 'feach': return no('usa archivos, que el pseudocódigo de este curso no tiene');
    case 'dnew': case 'dput': case 'dinc': case 'ddel': case 'dfor': case 'cnew': case 'cadd': case 'cdel': case 'cfor': return no('usa mapas o conjuntos (map, set), que el pseudocódigo de este curso no tiene');
    case 'list': case 'ladd': case 'ldel': case 'lput': case 'lfor': return no('usa listas (vector, ArrayList), que el pseudocódigo de este curso no tiene');
    default: return no('usa apuntadores, referencias o estructuras, que el pseudocódigo de este curso no tiene');
  }
}

/** Nombre de la variable de regreso de una función: «resultado», salvo que choque con otro nombre. */
const retName = (f: Func) => { const used = new Set([...funcTypes(f).keys(), ...f.params.map(p => p.name)]); return ['resultado', 'res', 'r'].find(n => !used.has(n)) ?? 'resultado_'; };

function funcLines(f: Func): string[] {
  ENV = funcTypes(f);
  ROOT = f.body;
  for (const p of f.params) if (p.t !== 'int' && p.t !== 'double' && p.t !== 'char') no('tiene parámetros que no son números ni caracteres');
  const params = f.params.map(p => p.name).join(', ');
  if (f.ret === 'P') no('usa apuntadores a nodos, que el pseudocódigo de este curso no tiene');
  if (f.ret === 'void') return [`${mk(f)}SubProceso ${f.name}(${params})`, ...block(f.body, I, ''), 'FinSubProceso'];
  const r = retName(f);
  const lastS = f.body[f.body.length - 1];
  if (!lastS || lastS.k !== 'ret') no('no termina con su valor de regreso');
  // Tipos de los parámetros, como comentario (PSeInt no los declara en la cabecera).
  const types = f.params.length ? [`${I}// ${f.params.map(p => `${p.name}: ${PS_TYPE[p.t as Ty]}`).join(', ')}; regresa ${PS_TYPE[f.ret as Ty]}`] : [];
  return [`${mk(f)}Funcion ${r} <- ${f.name}(${params})`, ...types, `${I}Definir ${r} Como ${PS_TYPE[f.ret as Ty]}`, ...block(f.body, I, r), 'FinFuncion'];
}

/**
 * Pseudocódigo de un programa. Con `full`, las funciones (SubProceso y Funcion) y después el algoritmo
 * principal (`Algoritmo <name>` … `FinAlgoritmo`); sin `full`, solo las instrucciones de main.
 */
export function emitPseudo(p: Program, full: boolean, name = 'Programa'): string {
  if (p.structs?.length) no('usa estructuras, que el pseudocódigo de este curso no tiene');
  const funcs = p.funcs.flatMap(f => [...funcLines(f), '']);
  ENV = declTypes(p.main);
  ROOT = p.main;
  if (!full) return block(p.main, '', null).join('\n');
  return [...funcs, `Algoritmo ${name}`, ...block(p.main, I, null), 'FinAlgoritmo'].join('\n');
}

/**
 * Textos en pseudocódigo de las piezas de un algoritmo sin funciones (para su diagrama de flujo, desde 0.57.0):
 * `expr` escribe una condición o expresión y `line` una instrucción simple, con los tipos de las variables de
 * `main` (para saber si una división es entera).
 */
export function pseudoTexts(main: Stmt[]): { expr: (e: Expr) => string; line: (s: Stmt) => string } {
  const env = declTypes(main);
  const withEnv = <T>(f: () => T): T => { const old = ENV, oldRoot = ROOT; ENV = env; ROOT = main; try { return f(); } finally { ENV = old; ROOT = oldRoot; } };
  return {
    expr: e => withEnv(() => ps(e)),
    line: s => withEnv(() => stmt(s, '', null, false).join(' · ')),
  };
}
