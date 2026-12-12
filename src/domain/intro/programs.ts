// Algoritmos con decisiones (Introducción a la programación, Unidad 3, desde 0.57.0), compartidos por los temas
// Diagramas de flujo y Decisiones. Cada uno lee sus datos con Leer (en el orden de `vars`), toma decisiones con
// Si … SiNo o Segun y escribe un resultado. Los textos van sin acentos ni eñes (así se ven igual en los seis
// lenguajes) y son cortos, para que el diagrama de flujo quepa en el celular.
import type { Rng } from '../rng';
import { bin, decl, int, print, read, set, v, type Expr, type Stmt } from '../programming/lang';

export interface Prog {
  /** nombre del algoritmo (Algoritmo <name>) */
  name: string;
  /** qué hace, en palabras (sin revelar la salida) */
  story: string;
  body: Stmt[];
  /** variables que se leen, en orden */
  vars: string[];
  /** valores posibles de cada dato (para buscar contraejemplos y elegir opciones) */
  dom: [number, number][];
  /** datos interesantes (cerca de los límites de las condiciones) */
  pick: (r: Rng) => number[];
  /** mensajes fijos que escribe cada rama (para preguntar qué datos llegan a ella); vacío si escribe valores */
  msgs: string[];
  /** 1: un Si; 2: Si … SiNo con condición compuesta o dos datos; 3: anidadas, en cadena o Segun; 4: varias a la vez */
  level: 1 | 2 | 3 | 4;
  /** forma: si las decisiones son independientes (varios Si seguidos), en cadena (SiNo Si), anidadas o Segun */
  shape: 'one' | 'seq' | 'chain' | 'nested' | 'switch';
}

export const si = (c: Expr, then: Stmt[], els?: Stmt[]): Stmt => ({ k: 'if', c, then, ...(els ? { els } : {}) });
export const segun = (e: Expr, cases: { labels?: number[]; body: Stmt[] }[]): Stmt => ({
  k: 'switch', e, cases: cases.map(c => (c.labels ? { labels: c.labels, body: [...c.body, { k: 'break' }] } : { labels: [], dflt: true, body: c.body })),
});
export const say = (s: string): Stmt => print(true, s);
const ge = (a: Expr, b: Expr) => bin('>=', a, b), gt = (a: Expr, b: Expr) => bin('>', a, b), lt = (a: Expr, b: Expr) => bin('<', a, b), le = (a: Expr, b: Expr) => bin('<=', a, b);
const eq = (a: Expr, b: Expr) => bin('==', a, b), ne = (a: Expr, b: Expr) => bin('!=', a, b);
const Y = (a: Expr, b: Expr) => bin('&&', a, b), O = (a: Expr, b: Expr) => bin('||', a, b);
const md = (a: Expr, k: number) => bin('%', a, int(k));
/** Un valor cerca de un límite: el límite, uno antes o uno después (o cualquiera del dominio). */
const near = (r: Rng, lims: number[], lo: number, hi: number) => {
  const x = r.bool(0.75) ? r.pick(lims) + r.pick([-1, 0, 0, 1]) : r.int(lo, hi);
  return Math.min(hi, Math.max(lo, x));
};

// ── Nivel 1: un Si ──────────────────────────────────────────────────────────────

function aprobado(r: Rng): Prog {
  const cut = r.pick([6, 7]);
  return {
    name: 'Calificacion', story: `decide si una calificación (de 0 a 10) aprueba; se aprueba con ${cut} o más`,
    body: [decl('int', ['cal']), read('cal'), si(ge(v('cal'), int(cut)), [say('Aprobado')], [say('Reprobado')])],
    vars: ['cal'], dom: [[0, 10]], pick: r => [near(r, [cut], 0, 10)], msgs: ['Aprobado', 'Reprobado'], level: 1, shape: 'one',
  };
}
function parImpar(): Prog {
  return {
    name: 'ParImpar', story: 'dice si un número es par o impar',
    body: [decl('int', ['n']), read('n'), si(eq(md(v('n'), 2), int(0)), [say('Par')], [say('Impar')])],
    vars: ['n'], dom: [[0, 99]], pick: r => [r.int(1, 99)], msgs: ['Par', 'Impar'], level: 1, shape: 'one',
  };
}
function votar(): Prog {
  return {
    name: 'Votar', story: 'dice si una persona ya puede votar (a los 18 años o más)',
    body: [decl('int', ['edad']), read('edad'), si(ge(v('edad'), int(18)), [say('Puede votar')], [say('Aun no')])],
    vars: ['edad'], dom: [[0, 90]], pick: r => [near(r, [18], 0, 90)], msgs: ['Puede votar', 'Aun no'], level: 1, shape: 'one',
  };
}
function descuento(r: Rng): Prog {
  const lim = r.pick([300, 500, 1000]);
  return {
    name: 'Descuento', story: `aplica un descuento de 10 % a las compras de ${lim} pesos o más`,
    body: [decl('int', ['total']), read('total'), si(ge(v('total'), int(lim)), [set('total', bin('-', v('total'), bin('/', v('total'), int(10))))]), print(true, 'Pagas ', v('total'))],
    vars: ['total'], dom: [[10, 3000]], pick: r => [r.bool(0.4) ? lim + r.pick([-10, 0, 10]) : 10 * r.int(5, 200)], msgs: [], level: 1, shape: 'one',
  };
}
function calor(r: Rng): Prog {
  const t0 = r.pick([28, 30, 32]);
  return {
    name: 'Clima', story: `avisa cuando la temperatura pasa de ${t0} grados`,
    body: [decl('int', ['t']), read('t'), si(gt(v('t'), int(t0)), [say('Hace calor')]), print(true, 'Temperatura: ', v('t'))],
    vars: ['t'], dom: [[-5, 45]], pick: r => [near(r, [t0], -5, 45)], msgs: ['Hace calor'], level: 1, shape: 'one',
  };
}

// ── Nivel 2: Si … SiNo con dos datos o condición compuesta ──────────────────────

function mayor(): Prog {
  return {
    name: 'Mayor', story: 'escribe el mayor de dos números',
    body: [decl('int', ['a'], ['b']), read('a'), read('b'), si(gt(v('a'), v('b')), [print(true, 'Mayor: ', v('a'))], [print(true, 'Mayor: ', v('b'))])],
    vars: ['a', 'b'], dom: [[0, 20], [0, 20]], pick: r => { const a = r.int(1, 20); return [a, r.bool(0.2) ? a : r.int(1, 20)]; }, msgs: [], level: 2, shape: 'one',
  };
}
function multiplo(r: Rng): Prog {
  const k = r.pick([3, 4, 5, 6, 7]);
  return {
    name: 'Multiplo', story: `dice si un número es múltiplo de ${k}`,
    body: [decl('int', ['n']), read('n'), si(eq(md(v('n'), k), int(0)), [say(`Multiplo de ${k}`)], [say(`No es multiplo de ${k}`)])],
    vars: ['n'], dom: [[0, 99]], pick: r => [r.bool(0.5) ? k * r.int(1, 12) : r.int(1, 99)], msgs: [`Multiplo de ${k}`, `No es multiplo de ${k}`], level: 2, shape: 'one',
  };
}
function boleto(r: Rng): Prog {
  const kid = r.pick([10, 12]), old = r.pick([60, 65]);
  return {
    name: 'Boleto', story: `cobra medio boleto a quien tiene menos de ${kid} años o ${old} o más`,
    body: [decl('int', ['edad']), read('edad'), si(O(lt(v('edad'), int(kid)), ge(v('edad'), int(old))), [say('Medio boleto')], [say('Boleto entero')])],
    vars: ['edad'], dom: [[0, 99]], pick: r => [near(r, [kid, old], 0, 99)], msgs: ['Medio boleto', 'Boleto entero'], level: 2, shape: 'one',
  };
}
function rango(r: Rng): Prog {
  const lo = r.int(1, 10), hi = lo + r.int(5, 15);
  return {
    name: 'Rango', story: `revisa si un número está entre ${lo} y ${hi} (incluidos)`,
    body: [decl('int', ['x']), read('x'), si(Y(ge(v('x'), int(lo)), le(v('x'), int(hi))), [say('Dentro')], [say('Fuera')])],
    vars: ['x'], dom: [[0, 40]], pick: r => [near(r, [lo, hi], 0, 40)], msgs: ['Dentro', 'Fuera'], level: 2, shape: 'one',
  };
}
function extra(r: Rng): Prog {
  const t = r.pick([50, 60, 80]);
  return {
    name: 'Sueldo', story: `calcula el pago de una semana: ${t} pesos por hora y el doble por cada hora después de las 40`,
    body: [decl('int', ['h'], ['pago']), read('h'),
      si(gt(v('h'), int(40)), [set('pago', bin('+', bin('*', int(40), int(t)), bin('*', bin('-', v('h'), int(40)), int(2 * t))))], [set('pago', bin('*', v('h'), int(t)))]),
      print(true, 'Pago: ', v('pago'))],
    vars: ['h'], dom: [[0, 60]], pick: r => [near(r, [40], 20, 60)], msgs: [], level: 2, shape: 'one',
  };
}

// ── Nivel 3: anidadas, en cadena, varios Si seguidos y Segun ─────────────────────

function signo(): Prog {
  return {
    name: 'Signo', story: 'dice si un número es positivo, negativo o cero',
    body: [decl('int', ['n']), read('n'), si(gt(v('n'), int(0)), [say('Positivo')], [si(lt(v('n'), int(0)), [say('Negativo')], [say('Cero')])])],
    vars: ['n'], dom: [[-20, 20]], pick: r => [r.bool(0.3) ? 0 : r.int(-20, 20)], msgs: ['Positivo', 'Negativo', 'Cero'], level: 3, shape: 'nested',
  };
}
function letras(r: Rng): Prog {
  const [a, b, c] = r.pick([[9, 8, 6], [9, 7, 6], [10, 8, 6]]);
  const m = ['Excelente', 'Muy bien', 'Suficiente', 'Reprobado'];
  return {
    name: 'Nivel', story: `da el nivel de una calificación de 0 a 10: ${a} o más es excelente, ${b} o más muy bien, ${c} o más suficiente`,
    body: [decl('int', ['cal']), read('cal'),
      si(ge(v('cal'), int(a)), [say(m[0])], [si(ge(v('cal'), int(b)), [say(m[1])], [si(ge(v('cal'), int(c)), [say(m[2])], [say(m[3])])])])],
    vars: ['cal'], dom: [[0, 10]], pick: r => [near(r, [a, b, c], 0, 10)], msgs: m, level: 3, shape: 'chain',
  };
}
function varios(r: Rng): Prog {
  const k = r.pick([3, 5]), big = r.pick([20, 50]);
  return {
    name: 'Revisar', story: `revisa tres cosas de un número, cada una por separado: si es par, si es múltiplo de ${k} y si es mayor que ${big}`,
    body: [decl('int', ['n']), read('n'),
      si(eq(md(v('n'), 2), int(0)), [say('Es par')]), si(eq(md(v('n'), k), int(0)), [say(`Es multiplo de ${k}`)]), si(gt(v('n'), int(big)), [say(`Mayor que ${big}`)])],
    vars: ['n'], dom: [[1, 99]], pick: r => { const opts = Array.from({ length: 99 }, (_, i) => i + 1).filter(n => (n % 2 === 0 ? 1 : 0) + (n % k === 0 ? 1 : 0) + (n > big ? 1 : 0) >= 2); return [r.bool(0.8) ? r.pick(opts) : r.int(1, 99)]; },
    msgs: ['Es par', `Es multiplo de ${k}`, `Mayor que ${big}`], level: 3, shape: 'seq',
  };
}
function menu(r: Rng): Prog {
  const food = r.shuffle(['Tacos', 'Pizza', 'Sopa', 'Torta', 'Pozole']).slice(0, 3);
  return {
    name: 'Menu', story: `muestra el platillo que corresponde a la opción del menú (1, 2 o 3)`,
    body: [decl('int', ['op']), read('op'), segun(v('op'), [{ labels: [1], body: [say(food[0])] }, { labels: [2], body: [say(food[1])] }, { labels: [3], body: [say(food[2])] }, { body: [say('Elige 1, 2 o 3')] }])],
    vars: ['op'], dom: [[0, 9]], pick: r => [r.bool(0.75) ? r.int(1, 3) : r.pick([0, 4, 5, 7])], msgs: [...food, 'Elige 1, 2 o 3'], level: 3, shape: 'switch',
  };
}
function semana(): Prog {
  return {
    name: 'Semana', story: 'dice si un día de la semana (1 = lunes … 7 = domingo) es de escuela o de descanso',
    body: [decl('int', ['d']), read('d'), segun(v('d'), [{ labels: [1, 2, 3, 4, 5], body: [say('Escuela')] }, { labels: [6, 7], body: [say('Descanso')] }, { body: [say('No existe')] }])],
    vars: ['d'], dom: [[0, 9]], pick: r => [r.bool(0.8) ? r.int(1, 7) : r.pick([0, 8, 9])], msgs: ['Escuela', 'Descanso', 'No existe'], level: 3, shape: 'switch',
  };
}

// ── Nivel 4: varias decisiones a la vez ─────────────────────────────────────────

function triangulo(): Prog {
  const a = v('a'), b = v('b'), c = v('c');
  return {
    name: 'Triangulo', story: 'clasifica un triángulo por sus tres lados',
    body: [decl('int', ['a'], ['b'], ['c']), read('a'), read('b'), read('c'),
      si(Y(eq(a, b), eq(b, c)), [say('Equilatero')], [si(O(O(eq(a, b), eq(b, c)), eq(a, c)), [say('Isosceles')], [say('Escaleno')])])],
    vars: ['a', 'b', 'c'], dom: [[1, 12], [1, 12], [1, 12]],
    pick: r => { const x = r.int(2, 9); const k = r.int(0, 3); return k === 0 ? [x, x, x] : k === 1 ? r.shuffle([x, x, x + r.int(1, 3)]) : r.shuffle([x, x + 1, x + 2]); },
    msgs: ['Equilatero', 'Isosceles', 'Escaleno'], level: 4, shape: 'nested',
  };
}
function bisiesto(): Prog {
  const a = v('a');
  return {
    name: 'Bisiesto', story: 'dice si un año es bisiesto: múltiplo de 4 pero no de 100, o múltiplo de 400',
    body: [decl('int', ['a']), read('a'), si(O(Y(eq(md(a, 4), int(0)), ne(md(a, 100), int(0))), eq(md(a, 400), int(0))), [say('Bisiesto')], [say('No bisiesto')])],
    vars: ['a'], dom: [[1890, 2110]], pick: r => [r.pick([1900, 2000, 2100, 1600 + 400 * r.int(0, 1), 4 * r.int(475, 525), r.int(1890, 2110)])], msgs: ['Bisiesto', 'No bisiesto'], level: 4, shape: 'one',
  };
}
function mayor3(): Prog {
  const a = v('a'), b = v('b'), c = v('c');
  return {
    name: 'MayorDeTres', story: 'escribe el mayor de tres números',
    body: [decl('int', ['a'], ['b'], ['c']), read('a'), read('b'), read('c'),
      si(ge(a, b), [si(ge(a, c), [print(true, a)], [print(true, c)])], [si(ge(b, c), [print(true, b)], [print(true, c)])])],
    vars: ['a', 'b', 'c'], dom: [[0, 30], [0, 30], [0, 30]], pick: r => [r.int(1, 30), r.int(1, 30), r.int(1, 30)], msgs: [], level: 4, shape: 'nested',
  };
}
function calculadora(): Prog {
  const a = v('a'), b = v('b');
  return {
    name: 'Calculadora', story: 'hace la operación que se elige (1 suma, 2 resta, 3 multiplicación, 4 división entera) con dos números',
    body: [decl('int', ['op'], ['a'], ['b']), read('op'), read('a'), read('b'),
      segun(v('op'), [
        { labels: [1], body: [print(true, bin('+', a, b))] }, { labels: [2], body: [print(true, bin('-', a, b))] }, { labels: [3], body: [print(true, bin('*', a, b))] },
        { labels: [4], body: [si(ne(b, int(0)), [print(true, bin('/', a, b))], [say('No se puede')])] }, { body: [say('Elige de 1 a 4')] }])],
    vars: ['op', 'a', 'b'], dom: [[0, 6], [0, 30], [0, 9]], pick: r => [r.bool(0.85) ? r.int(1, 4) : r.pick([0, 5, 6]), r.int(5, 30), r.bool(0.15) ? 0 : r.int(2, 9)], msgs: [], level: 4, shape: 'switch',
  };
}
function reloj(): Prog {
  const h = v('h');
  return {
    name: 'Reloj', story: 'pasa una hora del formato de 24 horas (0 a 23) al de 12 horas',
    body: [decl('int', ['h']), read('h'),
      si(eq(h, int(0)), [say('12 am')], [si(lt(h, int(12)), [print(true, h, ' am')], [si(eq(h, int(12)), [say('12 pm')], [print(true, bin('-', h, int(12)), ' pm')])])])],
    vars: ['h'], dom: [[0, 23]], pick: r => [r.bool(0.4) ? r.pick([0, 11, 12, 13, 23]) : r.int(0, 23)], msgs: [], level: 4, shape: 'chain',
  };
}

/** Los algoritmos de un nivel (1 a 4). */
export function progs(r: Rng, level: 1 | 2 | 3 | 4): Prog[] {
  const all = [aprobado(r), parImpar(), votar(), descuento(r), calor(r), mayor(), multiplo(r), boleto(r), rango(r), extra(r),
    signo(), letras(r), varios(r), menu(r), semana(), triangulo(), bisiesto(), mayor3(), calculadora(), reloj()];
  return all.filter(p => p.level === level);
}
/** Todos los algoritmos hasta un nivel. */
export const progsUpTo = (r: Rng, level: 1 | 2 | 3 | 4): Prog[] => ([1, 2, 3, 4] as const).filter(l => l <= level).flatMap(l => progs(r, l));
