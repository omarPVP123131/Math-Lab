// Del pseudocódigo al lenguaje (Introducción a la programación, Unidad 5, desde 0.59.0). El alumno elige su
// lenguaje con las pestañas del listado; las opciones y la explicación cambian con él.
//  · it-line: la línea equivalente. El programa está en pseudocódigo y, en cada lenguaje, con un hueco en la
//    línea que traduce una instrucción; hay que elegir esa línea. Las opciones equivocadas son de dos clases:
//    las que hacen otra cosa (se escriben con el mismo árbol de sintaxis y se ejecutan para comprobar que la
//    salida cambia) y los errores típicos de ese lenguaje (= contra ==, punto y coma, dos puntos, división
//    entera, MOD o <> del pseudocódigo, range que no incluye el límite…). Básico: Escribir, Leer y asignación.
//    Normal: fórmulas con trunc y MOD y Escribir con varias partes. Intermedio: la condición de un Si o de un
//    Mientras. Difícil: el encabezado de un Para (con paso, hacia abajo).
//  · it-errors: encontrar el error. El mismo programa en cada lenguaje tiene una línea con un error típico de
//    ese lenguaje; las opciones son cuatro líneas del programa. La solución dice por qué y cómo se corrige.
//  · it-write: traducir a código una función escrita en pseudocódigo, con plantilla guiada (ver translate-write.ts).
import type { CodeLang, Exercise, Generator, Step } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { bin, decl, int, print, read, ret, set, v, LANG_LABEL, type Expr, type Program, type Stmt } from '../programming/lang';
import { c, type Base } from './shared';
import {
  LANGS5, VIEWS, diffAt, holed, langChoice, langStep, lineAt, mistakes, outputs, stmtLines, texts, walkProg, withLine,
  type PerLang, type Slot, type View,
} from './translate-kit';
import { itWrite } from './translate-write';

type Lvl = 1 | 2 | 3 | 4;
const lvlOf = (d: number) => (d + 1) as Lvl;
const add = (a: Expr, b: Expr) => bin('+', a, b), sub = (a: Expr, b: Expr) => bin('-', a, b), mul = (a: Expr, b: Expr) => bin('*', a, b);
const dv = (a: Expr, b: Expr) => bin('/', a, b), md = (a: Expr, b: Expr) => bin('%', a, b);

/** Texto de \texttt: los símbolos especiales escapados (la barra invertida de «\n», con \textbackslash). */
export function ttCode(s: string): string {
  const map: Record<string, string> = { '\\': '\\textbackslash{}', '{': '\\{', '}': '\\}', '#': '\\#', '%': '\\%', '&': '\\&', '_': '\\_', $: '\\$', ' ': '~' };
  return `\\texttt{${[...s].map(ch => map[ch] ?? ch).join('')}}`;
}

// ── Banco de programas ─────────────────────────────────────────────────────────

type Kind = 'print' | 'read' | 'set' | 'if' | 'while' | 'for';
interface Alt { s: Stmt; why: (l: CodeLang) => string }
interface Prog {
  kind: Kind;
  /** el programa con `t` en el lugar de la instrucción elegida */
  mk: (t: Stmt) => Stmt[];
  target: Stmt;
  /** otras versiones de la instrucción, que hacen otra cosa */
  alts: Alt[];
  vars: string[];
  /** entradas: la primera es la del listado; las demás sirven para comprobar que cada versión hace otra cosa */
  inputs: number[][];
}
const same = (s: string) => () => s;
const NL: Record<CodeLang, string> = {
  c: `en C, el ${c('\\n')} del final de las comillas es el que cambia de renglón.`,
  cpp: `en C++, el que cambia de renglón es ${c('endl')}.`,
  java: `en Java, ${c('println')} cambia de renglón y ${c('print')} no.`,
  py: `en Python, ${c('end=""')} quita el cambio de renglón de ${c('print')}.`,
  rs: `en Rust, ${c('println!')} cambia de renglón y ${c('print!')} no.`,
};
const PAIRS: [string, string][] = [['a', 'b'], ['x', 'y'], ['p', 'q'], ['m', 'n']];
const RES = ['s', 'r', 'total', 'res'];
const inputsOf = (r: Rng, k: number, lo: number, hi: number, first?: number[]) =>
  [first ?? Array.from({ length: k }, () => r.int(lo, hi)), ...Array.from({ length: 5 }, () => Array.from({ length: k }, () => r.int(lo, hi)))];

/** Leer dos datos, calcular y escribir: la instrucción elegida es el Escribir, un Leer o la asignación. */
function seqProg(r: Rng, which: 'print' | 'read' | 'set'): Prog {
  const [a, b] = r.pick(PAIRS), s = r.pick(RES);
  const k = r.int(2, 5);
  const word = r.pick(['Resultado', 'Total', 'Valor']);
  const A = v(a), B = v(b);
  const formula = r.pick([
    { e: mul(add(A, B), int(k)), alts: [{ e: add(A, mul(B, int(k))), why: `Sin paréntesis se multiplica primero: calcula ${a} + ${b} × ${k}, no (${a} + ${b}) × ${k}.` }] },
    { e: mul(sub(A, B), int(k)), alts: [{ e: sub(A, mul(B, int(k))), why: `Sin paréntesis se multiplica primero: calcula ${a} - ${b} × ${k}.` }, { e: mul(sub(B, A), int(k)), why: `La resta está al revés: ${b} - ${a} no es lo mismo que ${a} - ${b}.` }] },
    { e: sub(mul(A, int(k)), B), alts: [{ e: mul(A, sub(int(k), B)), why: `Los paréntesis cambian el orden: calcula ${a} × (${k} - ${b}).` }, { e: sub(B, mul(A, int(k))), why: `La resta está al revés.` }] },
  ]);
  const P = print(true, `${word}: `, v(s)), R = read(b), S = set(s, formula.e);
  const mk = (t: Stmt): Stmt[] => [
    which === 'read' ? decl('int', [a, int(0)], [b, int(0)], [s]) : decl('int', [a], [b], [s]),
    read(a), which === 'read' ? t : R, which === 'set' ? t : S, which === 'print' ? t : P, print(true, 'Fin'),
  ];
  const vars = [a, b, s];
  const inputs = inputsOf(r, 2, 2, 20);
  if (which === 'print') return {
    kind: 'print', mk, target: P, vars, inputs, alts: [
      { s: print(false, `${word}: `, v(s)), why: l => `No cambia de renglón: «Fin» saldría pegado al resultado; ${NL[l]}` },
      { s: print(true, `${word}: ${s}`), why: same(`El nombre ${c(s)} quedó dentro de las comillas: se escribe la palabra «${s}», no su valor.`) },
      { s: print(true, `${word}: `, v(a)), why: same(`Escribe el valor de ${c(a)}, no el de ${c(s)}.`) },
    ],
  };
  if (which === 'read') return {
    kind: 'read', mk, target: R, vars, inputs, alts: [
      { s: read(a), why: same(`Guarda el segundo dato otra vez en ${c(a)}: ${c(b)} se queda en 0.`) },
      { s: print(true, v(b)), why: same(`Eso escribe ${c(b)} en la pantalla; ${c('Leer')} toma el dato del teclado y lo guarda en ${c(b)}.`) },
    ],
  };
  return {
    kind: 'set', mk, target: S, vars, inputs, alts: [
      ...formula.alts.map(x => ({ s: set(s, x.e), why: same(x.why) })),
      { s: set(a, formula.e), why: same(`Guarda el resultado en ${c(a)}, no en ${c(s)}.`) },
    ],
  };
}

/** Normal: promedio con trunc, una cifra con MOD o un Escribir con varias partes. */
function formulaProg(r: Rng): Prog {
  const kind = r.int(0, 2);
  if (kind === 0) {
    const [a, b] = r.pick(PAIRS), z = r.pick(['w', 'z', 'k']), p = r.pick(['prom', 'p', 'media']);
    const sum = add(add(v(a), v(b)), v(z));
    const S = set(p, dv(sum, int(3)));
    const mk = (t: Stmt): Stmt[] => [decl('int', [a], [b], [z], [p]), read(a), read(b), read(z), t, print(true, 'Promedio: ', v(p))];
    return {
      kind: 'set', mk, target: S, vars: [a, b, z, p], inputs: inputsOf(r, 3, 1, 30, [r.int(5, 10), r.int(5, 10), r.int(5, 10)]), alts: [
        { s: set(p, add(add(v(a), v(b)), dv(v(z), int(3)))), why: same(`Sin paréntesis, la división va primero: solo ${c(z)} se divide entre 3.`) },
        { s: set(p, md(sum, int(3))), why: l => `${c('%')} da el residuo de la división, no el cociente; ${c('trunc( )')} se escribe ${l === 'py' ? c('//') : c('/')} entre enteros.` },
      ],
    };
  }
  if (kind === 1) {
    const n = r.pick(['n', 'num', 'x']), u = r.pick(['u', 'cifra', 'd']);
    const S = set(u, md(v(n), int(10)));
    const mk = (t: Stmt): Stmt[] => [decl('int', [n], [u]), read(n), t, print(true, 'Última cifra: ', v(u))];
    return {
      kind: 'set', mk, target: S, vars: [n, u], inputs: inputsOf(r, 1, 11, 999, [r.int(123, 987)]), alts: [
        { s: set(u, dv(v(n), int(10))), why: () => `Eso divide entre 10 (quita la última cifra); la última cifra es el residuo: ${c(`${n} % 10`)}.` },
        { s: set(u, md(int(10), v(n))), why: same(`El residuo está al revés: ${c(`10 % ${n}`)} divide 10 entre ${c(n)}.`) },
      ],
    };
  }
  const [a, b] = r.pick(PAIRS), s = r.pick(RES);
  const P = print(true, v(a), ' + ', v(b), ' = ', v(s));
  const mk = (t: Stmt): Stmt[] => [decl('int', [a], [b], [s]), read(a), read(b), set(s, add(v(a), v(b))), t, print(true, 'Fin')];
  return {
    kind: 'print', mk, target: P, vars: [a, b, s], inputs: inputsOf(r, 2, 1, 50), alts: [
      { s: print(true, v(a), '+', v(b), '=', v(s)), why: same('Los espacios dentro de las comillas también se escriben: sin ellos sale todo junto, como «3+4=7».') },
      { s: print(true, `${a} + ${b} = `, v(s)), why: same(`${c(a)} y ${c(b)} quedaron dentro de las comillas: se escriben sus nombres, no sus valores.`) },
      { s: print(false, v(a), ' + ', v(b), ' = ', v(s)), why: l => `No cambia de renglón: «Fin» saldría pegado; ${NL[l]}` },
    ],
  };
}

/** Intermedio: la condición de un Si o de un Mientras. */
function condProg(r: Rng): Prog {
  const kind = r.int(0, 3);
  if (kind === 0) {
    const n = r.pick(['n', 'x', 'num']);
    const cnd = bin('==', md(v(n), int(2)), int(0));
    const I: Stmt = { k: 'if', c: cnd, then: [print(true, 'Par')], els: [print(true, 'Impar')] };
    const mk = (t: Stmt): Stmt[] => [decl('int', [n]), read(n), t];
    return {
      kind: 'if', mk, target: I, vars: [n], inputs: [[r.int(2, 99)], [0], [1], [2], [7], [10]], alts: [
        { s: { ...I, c: bin('!=', md(v(n), int(2)), int(0)) }, why: same(`Con ${c('!=')} la condición es la contraria: los pares irían a la otra rama.`) },
        { s: { ...I, c: bin('==', dv(v(n), int(2)), int(0)) }, why: same(`Divide entre 2 en lugar de sacar el residuo: solo vale 0 con ${c(n)} = 0 o 1.`) },
      ],
    };
  }
  if (kind === 1) {
    const e = r.pick(['edad', 'e', 'x']), lo = r.pick([12, 15, 18]), hi = lo + r.pick([5, 10, 20]);
    const cnd = bin('&&', bin('>=', v(e), int(lo)), bin('<=', v(e), int(hi)));
    const I: Stmt = { k: 'if', c: cnd, then: [print(true, 'Dentro')], els: [print(true, 'Fuera')] };
    const mk = (t: Stmt): Stmt[] => [decl('int', [e]), read(e), t];
    return {
      kind: 'if', mk, target: I, vars: [e], inputs: [[r.int(lo, hi)], [lo], [hi], [lo - 1], [hi + 1], [0]], alts: [
        { s: { ...I, c: bin('&&', bin('>', v(e), int(lo)), bin('<=', v(e), int(hi))) }, why: same(`Con ${c('>')}, el ${lo} queda fuera; el pseudocódigo dice ${c('>=')}.`) },
        { s: { ...I, c: bin('||', bin('>=', v(e), int(lo)), bin('<=', v(e), int(hi))) }, why: l => `Con ${l === 'py' ? c('or') : c('||')} («o») basta que se cumpla una de las dos: cualquier número cumple alguna. El pseudocódigo dice ${c('Y')}.` },
      ],
    };
  }
  if (kind === 2) {
    const n = r.pick(['n', 'x']), s = r.pick(['s', 'suma']);
    const W: Stmt = { k: 'while', c: bin('>', v(n), int(0)), body: [set(s, md(v(n), int(10)), '+='), set(n, dv(v(n), int(10)))] };
    const mk = (t: Stmt): Stmt[] => [decl('int', [n], [s, int(0)]), read(n), t, print(true, 'Suma de cifras: ', v(s))];
    return {
      kind: 'while', mk, target: W, vars: [n, s], inputs: [[r.int(100, 9999)], [5], [47], [302], [9999], [10]], alts: [
        { s: { ...W, c: bin('>', v(n), int(9)) }, why: same(`Con ${c(`${n} > 9`)} el ciclo se detiene cuando queda una cifra, y esa no se suma.`) },
        { s: { ...W, c: bin('<', v(n), int(0)) }, why: same(`La comparación está al revés: con un número positivo, el ciclo no da ni una vuelta.`) },
      ],
    };
  }
  const x = r.pick(['x', 'p', 'k']), cnt = r.pick(['veces', 'c', 'cuenta']), lim = r.pick([50, 100, 200, 500]);
  const W: Stmt = { k: 'while', c: bin('<=', v(x), v('lim')), body: [set(x, int(2), '*='), set(cnt, int(1), '+=')] };
  const mk = (t: Stmt): Stmt[] => [decl('int', ['lim'], [x, int(1)], [cnt, int(0)]), read('lim'), t, print(true, cnt === 'c' ? 'Vueltas: ' : `${cnt}: `, v(cnt))];
  return {
    kind: 'while', mk, target: W, vars: ['lim', x, cnt], inputs: [[lim], [1], [2], [8], [64], [100]], alts: [
      { s: { ...W, c: bin('<', v(x), v('lim')) }, why: same(`Con ${c('<')}, cuando ${c(x)} llega justo a ${c('lim')} el ciclo ya no da esa vuelta; el pseudocódigo dice ${c('<=')}.`) },
      { s: { ...W, c: bin('>=', v(x), v('lim')) }, why: same(`La comparación está al revés: el ciclo seguiría solo mientras ${c(x)} sea mayor, y empieza en 1.`) },
    ],
  };
}

/** Difícil: el encabezado de un Para (de 1 a n, con paso, hacia abajo). */
function forProg(r: Rng): Prog {
  const i = r.pick(['i', 'k', 'j']), n = r.pick(['n', 'm']);
  const kind = r.int(0, 2);
  const forOf = (from: Expr, op: '<=' | '>=' | '<' | '>', to: Expr, stepBy: number, body: Stmt[]): Stmt => ({
    k: 'for', init: decl('int', [i, from]), c: bin(op, v(i), to),
    upd: stepBy === 1 ? { k: 'step', name: i, op: '++' } : stepBy === -1 ? { k: 'step', name: i, op: '--' } : set(i, int(Math.abs(stepBy)), stepBy > 0 ? '+=' : '-='), body,
  });
  if (kind === 0) {
    const k = r.int(2, 9);
    const body = [print(true, v(i), ' x ', int(k), ' = ', mul(v(i), int(k)))];
    const F = forOf(int(1), '<=', v(n), 1, body);
    const mk = (t: Stmt): Stmt[] => [decl('int', [n]), read(n), t];
    return {
      kind: 'for', mk, target: F, vars: [n, i], inputs: [[r.int(4, 10)], [1], [3], [5], [10], [2]], alts: [
        { s: forOf(int(1), '<', v(n), 1, body), why: l => (l === 'py' ? `${c(`range(1, ${n})`)} se detiene antes de ${c(n)}` : l === 'rs' ? `${c(`1..${n}`)} no incluye ${c(n)}` : `Con ${c('<')}, ${c(i)} no llega a ${c(n)}`) + ': el ciclo da una vuelta menos que el Hasta del pseudocódigo.' },
        { s: forOf(int(0), '<=', v(n), 1, body), why: same(`Empieza en 0, no en 1: escribe una línea de más (la del 0).`) },
      ],
    };
  }
  if (kind === 1) {
    const st = r.pick([2, 3, 5]), a = r.int(0, 3);
    const body = [print(true, v(i))];
    const F = forOf(int(a), '<=', v(n), st, body);
    const mk = (t: Stmt): Stmt[] => [decl('int', [n]), read(n), t];
    return {
      kind: 'for', mk, target: F, vars: [n, i], inputs: [[a + st * r.int(3, 5)], [a], [a + 1], [a + st], [a + 2 * st + 1], [30]], alts: [
        { s: forOf(int(a), '<=', v(n), 1, body), why: same(`Avanza de 1 en 1: le falta el paso ${c(`Con Paso ${st}`)}.`) },
        { s: forOf(int(a), '<', v(n), st, body), why: l => (l === 'py' ? `${c('range')} se detiene antes del segundo número` : l === 'rs' ? `${c('..')} sin ${c('=')} no incluye el límite` : `Con ${c('<')} no se incluye ${c(n)}`) + `: cuando ${c(i)} llega justo a ${c(n)}, ya no lo escribe.` },
      ],
    };
  }
  const body = [print(true, v(i))];
  const F = forOf(v(n), '>=', int(1), -1, body);
  const mk = (t: Stmt): Stmt[] => [decl('int', [n]), read(n), t, print(true, 'Despegue')];
  return {
    kind: 'for', mk, target: F, vars: [n, i], inputs: [[r.int(3, 9)], [1], [2], [5], [0], [10]], alts: [
      { s: forOf(v(n), '>=', int(0), -1, body), why: same('Llega hasta 0: escribe un número de más.') },
      { s: forOf(v(n), '>', int(1), -1, body), why: l => (l === 'py' ? `Con ${c('range(n, 1, -1)')} el 1 ya no se escribe` : l === 'rs' ? `Con ${c('(2..=n).rev()')} el 1 ya no se escribe` : `Con ${c('>')} el 1 ya no se escribe`) + ': el Hasta 1 del pseudocódigo lo incluye.' },
    ],
  };
}

function progFor(r: Rng, lvl: Lvl): Prog {
  if (lvl === 1) return seqProg(r, r.pick(['print', 'read', 'set'] as const));
  if (lvl === 2) return r.int(0, 2) ? formulaProg(r) : seqProg(r, r.pick(['print', 'set'] as const));
  if (lvl === 3) return condProg(r);
  return forProg(r);
}

/** Cómo se traduce cada clase de instrucción, en cada lenguaje. */
function rule(kind: Kind, l: CodeLang): string {
  const cf = l === 'c' || l === 'cpp' || l === 'java';
  const ops = l === 'py'
    ? `${c('=')} se escribe ${c('==')}, ${c('<>')} es ${c('!=')}, ${c('MOD')} es ${c('%')}, ${c('Y')} es ${c('and')} y ${c('O')} es ${c('or')}`
    : `${c('=')} se escribe ${c('==')}, ${c('<>')} es ${c('!=')}, ${c('MOD')} es ${c('%')}, ${c('Y')} es ${c('&&')} y ${c('O')} es ${c('||')}`;
  switch (kind) {
    case 'print': return {
      c: `${c('printf')} escribe el texto; cada ${c('%d')} se cambia por el valor de una variable, y ${c('\\n')} cambia de renglón, como ${c('Escribir')}.`,
      cpp: `${c('cout <<')} escribe cada parte en orden; ${c('endl')} cambia de renglón, como ${c('Escribir')}.`,
      java: `${c('System.out.println')} escribe y cambia de renglón; las partes se unen con ${c('+')}.`,
      py: `${c('print( )')} escribe y cambia de renglón; en un f-string, cada ${c('{variable}')} se cambia por su valor.`,
      rs: `${c('println!')} escribe y cambia de renglón; cada ${c('{}')} se cambia por el valor que sigue.`,
    }[l];
    case 'read': return {
      c: `${c('scanf("%d", &n)')} lee un entero del teclado y lo guarda en la variable (el ${c('&')} da su dirección).`,
      cpp: `${c('cin >> n')} lee un entero del teclado y lo guarda en la variable.`,
      java: `${c('sc.nextInt()')} lee un entero, con el ${c('Scanner sc')} creado al principio del programa.`,
      py: `${c('int(input())')} lee una línea del teclado y la convierte en entero.`,
      rs: `La función ${c('leer_entero()')}, escrita al principio del programa, lee una línea y la convierte en entero.`,
    }[l];
    case 'set': return `La flecha ${c('<-')} se escribe ${c('=')}, y la expresión lleva los mismos paréntesis; ${c('MOD')} es ${c('%')}${l === 'py' ? ` y ${c('trunc(a / b)')} es ${c('a // b')}` : ` y ${c('trunc(a / b)')} es ${c('a / b')} (entre enteros, ${c('/')} ya trunca)`}.${cf || l === 'rs' ? ` La instrucción termina con ${c(';')}.` : ''}`;
    case 'if': return l === 'py' ? `${c('Si … Entonces')} es ${c('if …:')}, sin paréntesis y con dos puntos; ${ops}.` : l === 'rs' ? `${c('Si … Entonces')} es ${c('if … {')}, sin paréntesis; ${ops}.` : `${c('Si … Entonces')} es ${c('if (…) {')}, con la condición entre paréntesis; ${ops}.`;
    case 'while': return l === 'py' ? `${c('Mientras … Hacer')} es ${c('while …:')}, con dos puntos; ${ops}.` : l === 'rs' ? `${c('Mientras … Hacer')} es ${c('while … {')}; ${ops}.` : `${c('Mientras … Hacer')} es ${c('while (…) {')}; ${ops}.`;
    case 'for': return l === 'py' ? `${c('Para i <- a Hasta b')} es ${c('for i in range(a, b + 1)')}: ${c('range')} se detiene antes del segundo número, por eso el ${c('+ 1')}; el tercer número es el paso (negativo para bajar).`
      : l === 'rs' ? `${c('Para i <- a Hasta b')} es ${c('for i in a..=b')}: ${c('..=')} incluye el límite; ${c('.step_by(k)')} da el paso y ${c('.rev()')} recorre hacia atrás.`
        : `${c('Para i <- a Hasta b')} es ${c('for (int i = a; i <= b; i++)')}: el Hasta incluye el límite, así que se usa ${c('<=')}; hacia abajo, ${c('>=')} con ${c('i--')}.`;
  }
}

// ── La línea equivalente ───────────────────────────────────────────────────────

/** Programa elegido con sus versiones válidas: la línea de cada vista y el texto de cada versión. */
interface Located { P: Prog; T: NonNullable<ReturnType<typeof texts>>; idx: Record<View, number>; alts: { a: Alt; t: Record<View, string> }[] }
function locate(P: Prog): Located | null {
  const body = P.mk(P.target);
  const T = texts(body, P.inputs[0]);
  const outs = outputs(body, P.inputs);
  if (!T || !outs) return null;
  let idx: Record<View, number> | null = null;
  const alts: Located['alts'] = [];
  for (const a of P.alts) {
    const b = P.mk(a.s), A = texts(b, P.inputs[0]), o = outputs(b, P.inputs);
    if (!A || !o || o.every((x, i) => x === outs[i])) continue;
    const at = {} as Record<View, number>;
    let ok = true;
    for (const w of VIEWS) { const d = diffAt(T.t[w], A.t[w]); if (d === null || (idx && idx[w] !== d)) { ok = false; break; } at[w] = d; }
    if (!ok) continue;
    idx = idx ?? at;
    alts.push({ a, t: A.t });
  }
  return idx ? { P, T, idx, alts } : null;
}

function lineEx(r: Rng, base: Base, lvl: Lvl): Exercise | null {
  const L0 = locate(progFor(r, lvl));
  if (!L0) return null;
  const { P, T, idx, alts } = L0;
  const correct = {} as PerLang<Slot>, wrongs = {} as PerLang<Slot[]>;
  const nSem = Math.min(alts.length, r.pick([1, 2, 2]));
  const semOrder = r.shuffle(alts.map((_, i) => i));
  for (const l of LANGS5) {
    const line = lineAt(T.t[l], idx[l]);
    const sem = semOrder.map(i => ({ text: lineAt(alts[i].t[l], idx[l]), why: alts[i].a.why(l) }));
    const syn = r.shuffle(mistakes(l, line, { vars: P.vars, next: lineAt(T.t[l], idx[l] + 1) }));
    const picked: Slot[] = [];
    for (const s of [...sem.slice(0, nSem), ...syn, ...sem.slice(nSem)]) if (s.text.trim() !== line.trim() && !picked.some(p => p.text.trim() === s.text.trim())) picked.push(s);
    if (picked.length < 3) return null;
    correct[l] = { text: line, why: rule(P.kind, l) };
    wrongs[l] = picked.slice(0, 3);
  }
  const ps = lineAt(T.t.ps, idx.ps).trim();
  const ch = langChoice(r, correct, wrongs);
  const listing = { ...T.listing };
  for (const l of LANGS5) listing[l] = holed(T.t[l], idx[l]);
  const steps: Step[] = [
    langStep(l => `En pseudocódigo: ${c(ps)}. En ${LANG_LABEL[l]}: ${c(correct[l].text.trim())}. ${rule(P.kind, l)}`),
    ch.table,
    { text: 'El programa completo:', code: T.listing },
  ];
  return {
    ...base,
    prompt: `Al programa le falta la línea que traduce ${c(ps)}. ¿Cuál va en el hueco?`,
    given: ['Las opciones se ven en el lenguaje de la pestaña que elijas (C, C++, Java, Python o Rust).'],
    code: listing,
    answer: { kind: 'choice', options: ch.options, correct: ch.correctId },
    answerTex: ttCode(correct.c.text.trim()),
    hints: [
      'Primero, ¿qué hace la línea del pseudocódigo? Busca la opción que hace lo mismo y además está bien escrita.',
      `Revisa los detalles: ${c('=')} contra ${c('==')}, punto y coma, dos puntos, paréntesis y mayúsculas.`,
    ],
    steps,
  };
}

// ── Encontrar el error ─────────────────────────────────────────────────────────

/** Programas con funciones (Difícil): la función y quien la llama. */
function funcProg(r: Rng): { p: Program; vars: string[]; input: number[]; focus: Stmt } {
  const kind = r.int(0, 1);
  if (kind === 0) {
    const n = r.pick(['n', 'm']), s = r.pick(['s', 'suma']);
    const loop: Stmt = { k: 'for', init: decl('int', ['i', int(1)]), c: bin('<=', v('i'), v(n)), upd: { k: 'step', name: 'i', op: '++' }, body: [set(s, v('i'), '+=')] };
    const p: Program = {
      funcs: [{ name: 'sumaHasta', ret: 'int', params: [{ t: 'int', name: n }], body: [decl('int', [s, int(0)]), loop, ret(v(s))] }],
      main: [decl('int', ['x']), read('x'), print(true, 'Suma: ', { k: 'call', f: 'sumaHasta', args: [v('x')], t: 'int' })],
    };
    return { p, vars: [n, s, 'x', 'i'], input: [r.int(3, 9)], focus: loop };
  }
  const a = r.pick(['a', 'x']), b = r.pick(['b', 'y']);
  const iff: Stmt = { k: 'if', c: bin('>', v(a), v(b)), then: [set('m', v(a))], els: [set('m', v(b))] };
  const p: Program = {
    funcs: [{ name: 'mayor', ret: 'int', params: [{ t: 'int', name: a }, { t: 'int', name: b }], body: [decl('int', ['m']), iff, ret(v('m'))] }],
    main: [decl('int', ['p', int(0)], ['q', int(0)]), read('p'), read('q'), print(true, 'Mayor: ', { k: 'call', f: 'mayor', args: [v('p'), v('q')], t: 'int' })],
  };
  return { p, vars: [a, b, 'm', 'p', 'q'], input: [r.int(1, 20), r.int(1, 20)], focus: iff };
}

/** Instrucciones que pueden tener el error: las que ocupan una línea propia en todos los lenguajes. */
const ERR_KINDS = new Set(['set', 'print', 'read', 'if', 'while', 'for', 'ret', 'step']);

function errorsEx(r: Rng, base: Base, lvl: Lvl): Exercise | null {
  // El programa: del mismo banco (en Difícil, a veces con una función).
  let prog: Program | Stmt[], vars: string[], input: number[], focus: Stmt;
  if (lvl === 4 && r.bool()) ({ p: prog, vars, input, focus } = funcProg(r));
  else {
    const P = lvl === 1 ? seqProg(r, r.pick(['print', 'read', 'set'] as const)) : lvl === 2 ? formulaProg(r) : r.bool() ? condProg(r) : forProg(r);
    prog = P.mk(P.target); vars = P.vars; input = P.inputs[0]; focus = P.target;
  }
  const T = texts(prog, input);
  if (!T) return null;
  // Las líneas de cada instrucción en cada lenguaje.
  const cands: { s: Stmt; first: boolean; at: PerLang<number> }[] = [];
  for (const { s, first } of walkProg(prog)) {
    if (!ERR_KINDS.has(s.k)) continue;
    const at = stmtLines(prog, s, T.t, input);
    if (at && !cands.some(x => LANGS5.some(l => x.at[l] === at[l]))) cands.push({ s, first, at });
  }
  if (cands.length < 4) return null;
  // La instrucción con el error (casi siempre la del tema del nivel) y el error en cada lenguaje.
  const pool = r.shuffle(cands);
  const bad = r.int(0, 9) < 6 ? (pool.find(x => x.s === focus) ?? pool[0]) : pool[0];
  const errs = {} as PerLang<{ text: string; why: string; kind: string }>;
  for (const l of LANGS5) {
    const i = bad.at[l];
    const ms = mistakes(l, lineAt(T.t[l], i), { vars, next: lineAt(T.t[l], i + 1), first: bad.first, indent: true });
    if (!ms.length) return null;
    // Se prefieren los errores propios del lenguaje y los del pseudocódigo antes que el de mayúsculas.
    const pref = ms.filter(m => m.kind !== 'case');
    errs[l] = r.pick(pref.length && r.int(0, 4) ? pref : ms);
  }
  const others = r.shuffle(cands.filter(x => x !== bad)).slice(0, 3).sort((x, y) => x.at.c - y.at.c);
  const correct = {} as PerLang<Slot>, wrongs = {} as PerLang<Slot[]>;
  for (const l of LANGS5) {
    correct[l] = { text: errs[l].text, why: errs[l].why };
    wrongs[l] = others.map(o => ({ text: lineAt(T.t[l], o.at[l]), why: 'Está bien escrita.' }));
  }
  const ch = langChoice(r, correct, wrongs, { head: ['Línea', '¿Está bien?'] });
  const listing = { ...T.listing };
  for (const l of LANGS5) listing[l] = withLine(T.t[l], bad.at[l], errs[l].text);
  const good = (l: CodeLang) => lineAt(T.t[l], bad.at[l]).trim();
  const steps: Step[] = [
    langStep(l => `El error está en la línea ${bad.at[l] + 1}: ${c(errs[l].text.trim())}. ${errs[l].why}`),
    langStep(l => `Corregida: ${c(good(l))}.`, {}),
    ch.table,
    { text: 'El programa corregido, en pseudocódigo y en cada lenguaje:', code: T.listing },
  ];
  return {
    ...base,
    prompt: 'En el lenguaje que elijas, una línea del programa tiene un error típico: no compila, falla al ejecutarse o no hace lo que dice el pseudocódigo. ¿Cuál es?',
    given: ['Cada lenguaje tiene su propio error: cambia de pestaña para ver el programa en otro.'],
    code: listing,
    answer: { kind: 'choice', options: ch.options, correct: ch.correctId },
    answerTex: ttCode(errs.c.text.trim()),
    hints: [
      'Compara cada línea con la del pseudocódigo (la primera pestaña): ¿hace lo mismo?',
      `Revisa los detalles de ${'escritura'}: punto y coma, ${c('==')}, dos puntos, paréntesis, mayúsculas y los símbolos que solo existen en pseudocódigo (${c('<-')}, ${c('MOD')}, ${c('<>')}).`,
    ],
    steps,
  };
}

// ── Generadores ────────────────────────────────────────────────────────────────

function retry(make: () => Exercise | null, what: string): Exercise {
  for (let k = 0; k < 400; k++) { const ex = make(); if (ex) return ex; }
  throw new Error(`${what}: no se pudo generar`);
}

export const itLine: Generator = {
  id: 'it-line',
  topic: 'translate',
  title: 'La línea equivalente',
  description: 'Elegir, en el lenguaje que se elija (C, C++, Java, Python o Rust), la línea que traduce una instrucción del pseudocódigo: Escribir, Leer y asignaciones; fórmulas con trunc y MOD; la condición de un Si o de un Mientras; el encabezado de un Para. Las opciones equivocadas hacen otra cosa o tienen un error típico del lenguaje, y cada una se explica.',
  generate(r, d, seed) { return retry(() => lineEx(r, meta(this, seed, d), lvlOf(d)), this.id); },
  generateBasic(r, seed) { return retry(() => lineEx(r, meta(this, seed, 1), 1), this.id); },
};

export const itErrors: Generator = {
  id: 'it-errors',
  topic: 'translate',
  title: 'Encuentra el error',
  description: 'Encontrar la línea con un error típico en un programa escrito en el lenguaje que se elija: punto y coma, = contra ==, paréntesis, dos puntos y sangría en Python, MOD, <> o <- del pseudocódigo, división entera, range que no incluye el límite, scanf sin &, cin al revés, mayúsculas. La solución explica el error y da la línea corregida.',
  generate(r, d, seed) { return retry(() => errorsEx(r, meta(this, seed, d), lvlOf(d)), this.id); },
  generateBasic(r, seed) { return retry(() => errorsEx(r, meta(this, seed, 1), 1), this.id); },
};

export { itWrite };
