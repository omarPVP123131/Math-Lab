// Piezas de la Unidad 5 de Introducción a la programación (desde 0.59.0): el mismo programa escrito en los cinco
// lenguajes, la línea de cada lenguaje que traduce una instrucción del pseudocódigo, el catálogo de errores
// típicos de cada lenguaje y las opciones cuyo texto (y explicación) cambia con el lenguaje del listado.
import type { ChoiceOption, CodeLang, CodeListing, OtherLangs, Step, TableSpec } from '../types';
import type { Rng } from '../rng';
import { LANG_LABEL, print, run, type Program, type Stmt } from '../programming/lang';
import { c, introListing } from './shared';

export const LANGS5: readonly CodeLang[] = ['c', 'cpp', 'java', 'py', 'rs'];
export const OTHERS: readonly OtherLangs[] = ['cpp', 'java', 'py', 'rs'];
export type PerLang<T> = Record<CodeLang, T>;
/** Las vistas de un listado de Introducción: el pseudocódigo y los cinco lenguajes. */
export type View = CodeLang | 'ps';
const VIEWS: readonly View[] = ['ps', ...LANGS5];

/** Hueco de una línea en un listado (el mismo de los programas de Programación 1). */
export const HOLE = '__________';

/** El programa en pseudocódigo y en los cinco lenguajes; null si no se escribe igual en Python o en Rust. */
export function texts(p: Program | Stmt[], input: number[], name = 'Programa'): { listing: CodeListing; t: Record<View, string> } | null {
  let l: CodeListing;
  try { l = introListing(p, name, input.length ? input : undefined); } catch { return null; }
  if (l.py === undefined || l.rs === undefined || l.ps === undefined) return null;
  return { listing: l, t: { ps: l.ps, c: l.c, cpp: l.cpp, java: l.java!, py: l.py, rs: l.rs } };
}

/** Índice de la única línea en que difieren dos textos con el mismo número de líneas (null si no es una sola). */
export function diffAt(a: string, b: string): number | null {
  const x = a.split('\n'), y = b.split('\n');
  if (x.length !== y.length) return null;
  const d = x.flatMap((l, i) => (l !== y[i] ? [i] : []));
  return d.length === 1 ? d[0] : null;
}

/** Cambia una instrucción (por identidad) dentro de un cuerpo, también dentro de bloques. */
export function replaceIn(body: Stmt[], target: Stmt, repl: Stmt): Stmt[] {
  return body.map(s => {
    if (s === target) return repl;
    if (s.k === 'if') return { ...s, then: replaceIn(s.then, target, repl), ...(s.els ? { els: replaceIn(s.els, target, repl) } : {}) };
    if (s.k === 'while' || s.k === 'do' || s.k === 'for') return { ...s, body: replaceIn(s.body, target, repl) };
    return s;
  });
}
/** Lo mismo en un programa con funciones. */
export function replaceProg(p: Program | Stmt[], target: Stmt, repl: Stmt): Program | Stmt[] {
  if (Array.isArray(p)) return replaceIn(p, target, repl);
  return { ...p, funcs: p.funcs.map(f => ({ ...f, body: replaceIn(f.body, target, repl) })), main: replaceIn(p.main, target, repl) };
}

/** Agrega una instrucción antes de otra (por identidad), también dentro de bloques. */
function insertBefore(body: Stmt[], target: Stmt, m: Stmt): Stmt[] {
  return body.flatMap(s => {
    if (s === target) return [m, s];
    if (s.k === 'if') return [{ ...s, then: insertBefore(s.then, target, m), ...(s.els ? { els: insertBefore(s.els, target, m) } : {}) }];
    if (s.k === 'while' || s.k === 'do' || s.k === 'for') return [{ ...s, body: insertBefore(s.body, target, m) }];
    return [s];
  });
}

/**
 * Línea de una instrucción en cada lenguaje: se escribe el programa con una línea de marca justo antes de ella, y
 * la instrucción es la línea que sigue a la marca. null si en algún lenguaje no es así.
 */
export function stmtLines(p: Program | Stmt[], target: Stmt, base: Record<View, string>, input: number[]): PerLang<number> | null {
  const m = print(true, '@@M@@');
  const q = Array.isArray(p) ? insertBefore(p, target, m) : { ...p, funcs: p.funcs.map(f => ({ ...f, body: insertBefore(f.body, target, m) })), main: insertBefore(p.main, target, m) };
  const Q = texts(q, input);
  if (!Q) return null;
  const out = {} as PerLang<number>;
  for (const l of LANGS5) {
    const ls = Q.t[l].split('\n'), i = ls.findIndex(x => x.includes('@@M@@'));
    if (i < 0 || base[l].split('\n')[i] !== ls[i + 1]) return null;
    out[l] = i;
  }
  return out;
}

/** Instrucciones de un cuerpo en orden de lectura; `first`: es la primera de un bloque (de un Si o de un ciclo). */
export function walk(body: Stmt[], first = false, out: { s: Stmt; first: boolean }[] = []): { s: Stmt; first: boolean }[] {
  body.forEach((s, i) => {
    out.push({ s, first: first && i === 0 });
    if (s.k === 'if') { walk(s.then, true, out); if (s.els) walk(s.els, true, out); }
    if (s.k === 'while' || s.k === 'do' || s.k === 'for') walk(s.body, true, out);
  });
  return out;
}
export const walkProg = (p: Program | Stmt[]) => (Array.isArray(p) ? walk(p) : [...p.funcs.flatMap(f => walk(f.body)), ...walk(p.main)]);

/** Salida del programa con cada entrada (null si alguna falla o no termina). */
export function outputs(p: Program | Stmt[], inputs: number[][]): string[] | null {
  try { return inputs.map(input => run(p, { input, maxSteps: 20000 }).out); } catch { return null; }
}

// ── Errores típicos ────────────────────────────────────────────────────────────

export interface Mistake { kind: string; text: string; why: string }
export interface MistakeContext {
  /** variables del programa (para el error de mayúsculas) */
  vars: string[];
  /** la línea que sigue (en Rust, una instrucción antes de `}` puede no llevar `;`) */
  next?: string;
  /** la línea es la primera de un bloque (para el error de sangría en Python) */
  first?: boolean;
  /** se incluye el error de sangría de Python (cambia la línea de lugar; solo para «encuentra el error») */
  indent?: boolean;
}
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Cambia la primera aparición de `name` como palabra, fuera de las comillas (en Python, también dentro de {…} de un f-string). */
function recase(t: string, name: string, py: boolean): string | null {
  const NAME = name[0].toUpperCase() + name.slice(1);
  if (NAME === name) return null;
  const parts = t.split('"');
  for (let i = 0; i < parts.length; i++) {
    const re = i % 2 === 0 ? new RegExp(`\\b${esc(name)}\\b`) : py ? new RegExp(`\\{${esc(name)}\\}`) : null;
    if (re && re.test(parts[i])) { parts[i] = parts[i].replace(re, m => m.replace(name, NAME)); return parts.join('"'); }
  }
  return null;
}

/**
 * Errores típicos que se pueden cometer al escribir esta línea en ese lenguaje: la línea con el error y por qué
 * está mal. Todos son errores de verdad: no compila, falla al ejecutarse o no hace lo que dice el pseudocódigo.
 */
export function mistakes(lang: CodeLang, raw: string, o: MistakeContext): Mistake[] {
  const ind = /^\s*/.exec(raw)![0], t = raw.trim(), L = LANG_LABEL[lang];
  const out: Mistake[] = [];
  const add = (kind: string, text: string, why: string) => { if (text !== t && !out.some(m => m.text.trim() === text)) out.push({ kind, text: ind + text, why }); };
  const cfam = lang === 'c' || lang === 'cpp' || lang === 'java';
  const py = lang === 'py', rs = lang === 'rs';
  const isFor = /^for\b/.test(t);
  // Punto y coma.
  if ((cfam || rs) && t.endsWith(';') && !isFor && !(rs && (o.next ?? '').trim().startsWith('}')))
    add('semi', t.slice(0, -1), `Falta el punto y coma: en ${L} cada instrucción termina con ${c(';')}.`);
  // = contra ==.
  // En C y C++, «x = 0» con una variable a la izquierda compila (asigna); con una expresión, no compila.
  const asgLeft = /(^|\(|&& |\|\| )[A-Za-z_]\w*$/.test(t.slice(0, t.indexOf(' == ')));
  if (t.includes(' == ')) add('eq', t.replace(' == ', ' = '), lang === 'c' || lang === 'cpp'
    ? (asgLeft ? `Con un solo ${c('=')} no se compara: se asigna. La condición cambia el valor de la variable y casi siempre resulta verdadera; para comparar se usa ${c('==')}.`
      : `Con un solo ${c('=')} no se compara: se intenta asignar, y a la izquierda de ${c('=')} solo puede ir una variable, así que no compila. Para comparar se usa ${c('==')}.`)
    : lang === 'java' ? `Con un solo ${c('=')} no se compara, se asigna; y en Java la condición debe ser verdadera o falsa, así que no compila. Para comparar se usa ${c('==')}.`
      : py ? `En Python, un solo ${c('=')} dentro de una condición es un error de sintaxis: para comparar se usa ${c('==')}.`
        : `En Rust, ${c('=')} asigna y no puede ser una condición: no compila. Para comparar se usa ${c('==')}.`);
  // Paréntesis, llaves y dos puntos.
  const cHead = /^(if|while) \((.*)\) \{$/.exec(t);
  if (cfam && cHead) {
    add('parens', `${cHead[1]} ${cHead[2]} {`, `En ${L}, la condición de ${c(cHead[1])} va entre paréntesis.`);
    add('colonBlock', `${cHead[1]} (${cHead[2]}):`, `En ${L}, el bloque va entre llaves ${c('{ }')}; los dos puntos al final son de Python.`);
  }
  const rHead = /^(if|while) (.*) \{$/.exec(t);
  if (rs && rHead) add('colonBlock', `${rHead[1]} ${rHead[2]}:`, `En Rust, el bloque va entre llaves ${c('{ }')}; los dos puntos al final son de Python.`);
  const pHead = /^(if|elif|while|for|else)\b(.*):$/.exec(t);
  if (py && pHead) {
    add('colon', t.slice(0, -1), `En Python, la línea de ${c(pHead[1])} termina con dos puntos ${c(':')}: con ellos empieza el bloque.`);
    const ph = /^(if|while) (.*):$/.exec(t);
    if (ph) add('braces', `${ph[1]} (${ph[2]}) {`, `Python no usa llaves: el bloque empieza con ${c(':')} y se marca con la sangría.`);
  }
  // Operadores del pseudocódigo.
  if (t.includes(' % ')) add('psMod', t.replace(' % ', ' MOD '), `${c('MOD')} es del pseudocódigo: en ${L}, el residuo se escribe con ${c('%')}.`);
  if (t.includes(' != ')) add('psNe', t.replace(' != ', ' <> '), `${c('<>')} es del pseudocódigo: en ${L}, «distinto de» se escribe ${c('!=')}.`);
  const AND = py ? ' and ' : ' && ', OR = py ? ' or ' : ' || ';
  if (t.includes(AND)) add('psAnd', t.replace(AND, ' Y '), `${c('Y')} es del pseudocódigo: en ${L}, «y» se escribe ${c(AND.trim())}.`);
  if (t.includes(OR)) add('psOr', t.replace(OR, ' O '), `${c('O')} es del pseudocódigo: en ${L}, «o» se escribe ${c(OR.trim())}.`);
  if (py && t.includes(' and ')) add('pyAnd', t.replace(' and ', ' && '), `En Python, «y» se escribe ${c('and')}; ${c('&&')} es de C, C++, Java y Rust.`);
  // Asignación.
  const asg = cfam || rs ? /^(\w+) = (.+);$/.exec(t) : py ? /^(\w+) = (.+)$/.exec(t) : null;
  if (asg && !/^(int|let|double|char)$/.test(asg[1])) {
    const end = cfam || rs ? ';' : '';
    add('arrow', `${asg[1]} <- ${asg[2]}${end}`, `La flecha ${c('<-')} es del pseudocódigo; en ${L}, la asignación se escribe con ${c('=')}. (Escrita así, ${L} lee «${asg[1]} menor que menos …»: una comparación, que no guarda nada.)`);
    if (!/^\w+$/.test(asg[2]) && !/\(\)/.test(asg[2]))
      add('swap', `${asg[2]} = ${asg[1]}${end}`, `La variable que recibe el valor va a la izquierda del ${c('=')}, y la expresión a la derecha: así escrita, no compila.`);
  }
  const plus = py ? /^(\w+) \+= 1$/.exec(t) : rs ? /^(\w+) \+= 1;$/.exec(t) : null;
  if (plus) add('incr', `${plus[1]}++${rs ? ';' : ''}`, `${L} no tiene el operador ${c('++')}: se escribe ${c(`${plus[1]} += 1`)}.`);
  // División.
  if ((cfam || rs) && t.includes(' / ')) add('divComment', t.replace(' / ', ' // '), `En ${L}, ${c('//')} empieza un comentario: lo que sigue en la línea se ignora. La división entre enteros se escribe con ${c('/')}.`);
  if (py && t.includes(' // ')) add('pyDiv', t.replace(' // ', ' / '), `En Python, ${c('/')} siempre da decimales (7 / 2 da 3.5); la división entera, la de ${c('trunc( )')} en el pseudocódigo, es ${c('//')}.`);
  // Ciclo Para.
  if (isFor && cfam) {
    const f = /^for \((.*?); (.*?); (.*?)\) \{$/.exec(t);
    if (f) add('forCommas', `for (${f[1]}, ${f[2]}, ${f[3]}) {`, `Las tres partes del ${c('for')} (inicio, condición y cambio) se separan con punto y coma, no con comas.`);
    if (t.includes(' <= ')) add('forLess', t.replace(' <= ', ' < '), `Con ${c('<')}, la variable no llega al límite y el ciclo da una vuelta menos; el ${c('Hasta')} del pseudocódigo incluye el límite, así que es ${c('<=')}.`);
  }
  if (isFor && py) {
    const m = /range\(([^,]+), (.+?) \+ 1(, -?\d+)?\)/.exec(t);
    const st = m?.[3] ?? '';
    if (m) add('range', t.replace(m[0], `range(${m[1]}, ${m[2]}${st})`), `${c('range')} se detiene antes del segundo número: ${st ? `si la cuenta cae justo en ${c(m[2])}, ese valor se salta` : `así, el ciclo no llega a ${c(m[2])} y da una vuelta menos`}. El ${c('Hasta')} del pseudocódigo incluye el límite: ${c(`range(${m[1]}, ${m[2]} + 1${st})`)}.`);
    const k = /range\(([^,]+), (\d+)\)/.exec(t);
    if (k && !m) add('range', t.replace(k[0], `range(${k[1]}, ${Number(k[2]) - 1})`), `${c('range')} se detiene antes del segundo número: con ${c(String(Number(k[2]) - 1))}, el último valor es ${Number(k[2]) - 2} y el ciclo da una vuelta menos que el ${c('Hasta')} del pseudocódigo.`);
  }
  if (isFor && rs) {
    const fr = /^for (\w+) in (.*) \{$/.exec(t);
    if (fr) add('colonBlock', `for ${fr[1]} in ${fr[2]}:`, `En Rust, el bloque va entre llaves ${c('{ }')}; los dos puntos al final son de Python.`);
    const rg = /^for (\w+) in (\w+)\.\.=(\w+) \{$/.exec(t);
    if (rg) add('pyRange', `for ${rg[1]} in range(${rg[2]}, ${rg[3]} + 1) {`, `${c('range( )')} es de Python: en Rust, el rango de ${c(rg[2])} a ${c(rg[3])} incluido se escribe ${c(`${rg[2]}..=${rg[3]}`)}.`);
  }
  if (isFor && rs && t.includes('..=')) add('range', t.replace('..=', '..'), `En Rust, ${c('a..b')} no incluye ${c('b')}: el ciclo da una vuelta menos. El ${c('Hasta')} del pseudocódigo incluye el límite: ${c('a..=b')}.`);
  // Entrada y salida.
  const amp = /scanf\("%d", &(\w+)\)/.exec(t);
  if (lang === 'c' && amp) add('amp', t.replace(`&${amp[1]}`, amp[1]), `${c('scanf')} necesita la dirección de la variable: ${c(`&${amp[1]}`)}. Sin ${c('&')}, el número no llega a ${c(amp[1])} y el programa puede fallar.`);
  if (lang === 'cpp' && t.includes('cin >> ')) add('cin', t.replace(/cin >> /g, 'cin << '), `Con ${c('cin')}, las flechas apuntan hacia la variable (${c('cin >> n')}): el dato va del teclado a la variable.`);
  if (lang === 'cpp' && t.startsWith('cout << ')) add('cout', t.replace(/ << /g, ' >> '), `Con ${c('cout')}, las flechas apuntan hacia ${c('cout')} (${c('cout << …')}): el texto va hacia la pantalla.`);
  if (lang === 'java' && t.includes('System.out.')) add('javaCase', t.replace('System.out.', 'system.out.'), `Java distingue mayúsculas: la clase es ${c('System')}, con S mayúscula.`);
  if (lang === 'java' && t.includes('sc.nextInt()')) add('javaCase', t.replace('sc.nextInt()', 'sc.nextint()'), `Java distingue mayúsculas: el método es ${c('nextInt')}, con I mayúscula.`);
  if (py && t.includes('int(input())')) add('pyInput', t.replace('int(input())', 'input()'), `${c('input()')} lee texto: sin ${c('int( )')}, la variable guarda un texto (${c('"7"')}, no 7) y no se puede operar como número.`);
  const pp = /^print\((.*)\)$/.exec(t);
  if (py && pp) add('pyPrint', `print ${pp[1]}`, `En Python 3, ${c('print')} es una función: lo que se escribe va entre paréntesis.`);
  if (rs && /\bprintln?!\(/.test(t)) add('bang', t.replace(/\b(println?)!\(/, '$1('), `${c('println!')} y ${c('print!')} son macros de Rust: se escriben con ${c('!')}.`);
  // Sangría (Python).
  if (py && o.indent && o.first && ind.length >= 4) out.push({ kind: 'indent', text: ind.slice(4) + t, why: `En Python, la sangría marca qué líneas van dentro del bloque: esta línea debe ir con sangría, debajo de la línea que termina en ${c(':')}. Sin ella, el bloque queda vacío y Python marca error.` });
  // Mayúsculas en un nombre (no en la variable que recibe un valor ni en la que se lee: ahí, en Python, sería otra variable nueva).
  const isRead = /scanf|cin >>|nextInt|input\(\)|leer_entero/.test(t);
  // (Tampoco en el encabezado de un Para: ahí se declara la variable del ciclo.)
  if (!isRead && !isFor) {
    const lhs = /^(?:let mut )?(\w+) (=|\+=|-=|\*=) (.+?);?$/.exec(t);
    const scope = lhs ? lhs[3] : t;
    for (const name of o.vars) {
      const changed = recase(scope, name, py);
      if (!changed) continue;
      const text = lhs ? t.slice(0, t.length - scope.length - (t.endsWith(';') && !scope.endsWith(';') ? 1 : 0)) + changed + (t.endsWith(';') && !scope.endsWith(';') ? ';' : '') : changed;
      const N = name[0].toUpperCase() + name.slice(1);
      add('case', text, `${c(N)} y ${c(name)} son nombres distintos: ${L} distingue mayúsculas y minúsculas, y ${c(N)} no existe en el programa.`);
      break;
    }
  }
  return out;
}

// ── Opciones por lenguaje ──────────────────────────────────────────────────────

export interface Slot { text: string; why: string }
const IDS = ['a', 'b', 'c', 'd'];

/**
 * Pregunta de opción múltiple cuyas opciones son líneas de código: en cada lenguaje, la correcta y tres
 * equivocadas (cada una con su porqué). El texto de cada opción sigue al lenguaje del listado (`langLabel`) y la
 * tabla de la solución también (`byLang`). La opción correcta tiene la misma letra en todos los lenguajes.
 */
export function langChoice(r: Rng, correct: PerLang<Slot>, wrongs: PerLang<Slot[]>, opts: { head?: [string, string] } = {}): { options: ChoiceOption[]; correctId: string; table: Step } {
  const k = r.int(0, 3);
  const order = (l: CodeLang): Slot[] => { const w = wrongs[l].slice(0, 3); return [...w.slice(0, k), correct[l], ...w.slice(k)]; };
  const per = Object.fromEntries(LANGS5.map(l => [l, order(l)])) as PerLang<Slot[]>;
  const options: ChoiceOption[] = IDS.map((id, i) => ({
    id, label: c(per.c[i].text.trim()),
    // También en C: así la respuesta de la solución se muestra como código en cada lenguaje.
    langLabel: Object.fromEntries(LANGS5.map(l => [l, c(per[l][i].text.trim())])) as Partial<Record<CodeLang, string>>,
  }));
  const head = opts.head ?? ['Opción', '¿Por qué?'];
  const tableOf = (l: CodeLang): TableSpec => ({ head, rows: per[l].map((s, i) => [`${IDS[i]}) ${c(s.text.trim())}`, i === k ? `**Correcta.** ${s.why}` : s.why]) });
  const table: Step = {
    text: 'Cada opción, en el lenguaje del listado:',
    table: tableOf('c'),
    byLang: Object.fromEntries(OTHERS.map(l => [l, { table: tableOf(l) }])),
  };
  return { options, correctId: IDS[k], table };
}

/** Un paso con un texto distinto en cada lenguaje. */
export function langStep(text: (l: CodeLang) => string, extra: Partial<Step> = {}): Step {
  return { text: text('c'), ...extra, byLang: Object.fromEntries(OTHERS.map(l => [l, { text: text(l) }])) };
}

/** Línea `i` de un texto, sin la sangría. */
export const lineAt = (s: string, i: number) => s.split('\n')[i];
/** El texto con la línea `i` cambiada (con su sangría). */
export function withLine(s: string, i: number, line: string): string {
  const ls = s.split('\n');
  ls[i] = line;
  return ls.join('\n');
}
/** El texto con la línea `i` cambiada por el hueco, con la misma sangría. */
export const holed = (s: string, i: number) => withLine(s, i, /^\s*/.exec(lineAt(s, i))![0] + HOLE);
export { VIEWS };
