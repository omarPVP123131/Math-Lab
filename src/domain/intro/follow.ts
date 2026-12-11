// Seguir un algoritmo (ia-follow): un algoritmo en pseudocódigo que lee datos del teclado; el alumno dice qué
// escribe en pantalla con los datos dados. Básico: dos o tres instrucciones con un dato. Normal: problemas de
// la vida diaria en secuencia (minutos a horas, promedio, cifras de un número, cambio en billetes, intercambio).
// Intermedio: decisiones (Si … SiNo, anidadas). Difícil: ciclos (Para, Mientras, centinela, máximo de una lista).
import type { Generator, Step } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { bin, decl, int, not, print, read, run, set, step, v, type Expr, type Stmt } from '../programming/lang';
import { ps } from '../programming/pseudo';
import { traceTable } from '../programming/shared';
import { c, followExercise, outOf, typed, valueTable } from './shared';

interface Follow {
  /** nombre del algoritmo (Algoritmo <name>) */
  name: string;
  /** qué hace, en palabras (sin revelar la salida) */
  story: string;
  body: Stmt[];
  input: number[];
  traps?: { expected: string; message: string }[];
  /** variables de la tabla del ciclo (si hay un ciclo con trace 'l') */
  loopVars?: string[];
  /** explicación del paso clave */
  key?: string;
}

const div = (a: Expr, b: Expr) => bin('/', a, b);
const mod = (a: Expr, b: Expr) => bin('%', a, b);
const W = 'Escribir';

/** El mismo algoritmo con la condición del primer Si al revés (la otra rama). */
function flipFirstIf(body: Stmt[]): Stmt[] | null {
  const k = body.findIndex(s => s.k === 'if');
  if (k < 0) return null;
  const s = body[k] as Extract<Stmt, { k: 'if' }>;
  return [...body.slice(0, k), { ...s, c: not(s.c) }, ...body.slice(k + 1)];
}

// ── Secuencia ──────────────────────────────────────────────────────────────────────────────────────

function minutos(r: Rng, big: boolean): Follow {
  const m = big ? r.int(125, 595) : r.int(61, 179);
  return {
    name: 'MinutosAHoras', story: 'convierte una cantidad de minutos a horas y minutos',
    body: [decl('int', ['m'], ['h'], ['r']), read('m'), set('h', div(v('m'), int(60))), set('r', mod(v('m'), int(60))), print(true, v('h'), ' h ', v('r'), ' min')],
    input: [m],
    key: `${c('trunc(m / 60)')} es la división sin decimales (cuántas horas completas caben) y ${c('m MOD 60')} es el residuo (los minutos que sobran).`,
    traps: [{ expected: `${Math.floor(m / 60)} h ${m} min`, message: 'Los minutos que se escriben son los que sobran después de quitar las horas completas: el residuo m MOD 60.' }],
  };
}
function rectangulo(r: Rng, big: boolean): Follow {
  const b = r.int(2, big ? 25 : 9), h = r.int(2, big ? 25 : 9);
  return {
    name: 'Rectangulo', story: 'calcula el área y el perímetro de un rectángulo (primero lee la base y luego la altura)',
    body: [decl('int', ['b'], ['h']), read('b'), read('h'), print(true, 'Area: ', bin('*', v('b'), v('h'))), print(true, 'Perimetro: ', bin('*', int(2), bin('+', v('b'), v('h'))))],
    input: [b, h],
    key: `Los paréntesis se calculan primero: ${c('2 * (b + h)')} suma la base y la altura y luego multiplica por 2.`,
    traps: [{ expected: `Area: ${b * h}\nPerimetro: ${2 * b + h}`, message: 'En 2 * (b + h) primero se hace la suma del paréntesis y después se multiplica por 2.' }],
  };
}
function intercambio(r: Rng): Follow {
  const a = r.int(1, 20); let b = r.int(1, 20); while (b === a) b = r.int(1, 20);
  return {
    name: 'Intercambio', story: 'intercambia los valores de dos variables usando una variable auxiliar',
    body: [decl('int', ['a'], ['b'], ['t']), read('a'), read('b'), set('t', v('a')), set('a', v('b')), set('b', v('t')), print(true, 'a = ', v('a'), ', b = ', v('b'))],
    input: [a, b],
    key: `Una asignación ${c('x <- y')} copia el valor de ${c('y')} en ${c('x')} y el valor anterior de ${c('x')} se pierde; por eso se guarda antes ${c('a')} en ${c('t')}.`,
    traps: [
      { expected: `a = ${a}, b = ${b}`, message: 'Las asignaciones sí cambian las variables: después de t <- a, a <- b y b <- t los valores quedan intercambiados.' },
      { expected: `a = ${b}, b = ${b}`, message: 'Eso pasaría sin la variable auxiliar t; aquí b recibe el valor que se guardó en t (el de a al principio).' },
    ],
  };
}
function edad(r: Rng): Follow {
  const hoy = 2026, nac = r.int(1960, 2015);
  return {
    name: 'Edad', story: 'calcula la edad que cumple una persona este año (primero lee el año de nacimiento y luego el año actual)',
    body: [decl('int', ['nac'], ['hoy'], ['e']), read('nac'), read('hoy'), set('e', bin('-', v('hoy'), v('nac'))), print(true, 'Cumples ', v('e'))],
    input: [nac, hoy],
    traps: [{ expected: `Cumples ${nac - hoy}`, message: 'La resta es hoy - nac: el año actual menos el de nacimiento.' }],
  };
}
function acumula(r: Rng, big: boolean): Follow {
  const a = r.int(2, big ? 15 : 6), k1 = r.int(2, 4), k2 = r.int(1, 9), k3 = r.int(2, 3);
  return {
    name: 'Cuentas', story: 'hace varias cuentas seguidas con la misma variable',
    body: [decl('int', ['a'], ['x']), read('a'), set('x', bin('*', v('a'), int(k1))), set('x', bin('+', v('x'), int(k2))), set('x', bin('*', v('x'), int(k3))), print(true, 'x = ', v('x'))],
    input: [a],
    key: `Cada asignación usa el valor que tiene ${c('x')} en ese momento y lo reemplaza por el nuevo: se avanza línea por línea.`,
    traps: [{ expected: `x = ${a * k1 + k2 * k3}`, message: 'Las instrucciones se ejecutan en orden: primero x <- a * ' + k1 + ', después a ese resultado se le suma ' + k2 + ' y al final todo se multiplica por ' + k3 + '.' }],
  };
}
function promedio(r: Rng): Follow {
  const xs = [r.int(5, 10), r.int(4, 10), r.int(5, 10)];
  return {
    name: 'Promedio', story: 'calcula el promedio entero de tres calificaciones',
    body: [decl('int', ['c1'], ['c2'], ['c3'], ['s'], ['p']), read('c1'), read('c2'), read('c3'), set('s', bin('+', bin('+', v('c1'), v('c2')), v('c3'))), set('p', div(v('s'), int(3))), print(true, 'Suma: ', v('s')), print(true, 'Promedio: ', v('p'))],
    input: xs,
    key: `${c('trunc(s / 3)')} divide y quita los decimales (no redondea): por ejemplo, ${c('trunc(26 / 3)')} es ${c('8')}.`,
    traps: [{ expected: `Suma: ${xs[0] + xs[1] + xs[2]}\nPromedio: ${Math.round((xs[0] + xs[1] + xs[2]) / 3)}`, message: 'trunc quita los decimales sin redondear: siempre se queda con la parte entera.' }],
  };
}
function cifras(r: Rng): Follow {
  const n = r.int(102, 987);
  return {
    name: 'Cifras', story: 'separa las cifras de un número de tres cifras',
    body: [decl('int', ['n'], ['ce'], ['de'], ['u']), read('n'), set('u', mod(v('n'), int(10))), set('de', mod(div(v('n'), int(10)), int(10))), set('ce', div(v('n'), int(100))), print(true, v('ce'), ' ', v('de'), ' ', v('u'))],
    input: [n],
    key: `${c('n MOD 10')} es la última cifra (las unidades); ${c('trunc(n / 10)')} quita la última cifra.`,
    traps: [{ expected: `${n % 10} ${Math.floor(n / 10) % 10} ${Math.floor(n / 100)}`, message: 'Se escriben en el orden ce, de, u: centenas, decenas y unidades.' }],
  };
}
function billetes(r: Rng): Follow {
  const x = r.int(2, 9) * 100 + r.int(1, 99);
  return {
    name: 'Billetes', story: 'calcula cuántos billetes de 100 pesos caben en una cantidad y cuánto sobra',
    body: [decl('int', ['x'], ['b'], ['s']), read('x'), set('b', div(v('x'), int(100))), set('s', mod(v('x'), int(100))), print(true, v('b'), ' billetes y sobran ', v('s'))],
    input: [x],
    traps: [{ expected: `${x / 100} billetes y sobran ${x % 100}`, message: 'trunc(x / 100) da cuántos billetes completos caben, sin decimales.' }],
  };
}

// ── Decisiones ─────────────────────────────────────────────────────────────────────────────────────

function mayor(r: Rng): Follow {
  const a = r.int(-9, 30); let b = r.int(-9, 30); while (b === a) b = r.int(-9, 30);
  return {
    name: 'Mayor', story: 'compara dos números',
    body: [decl('int', ['a'], ['b']), read('a'), read('b'), { k: 'if', c: bin('>', v('a'), v('b')), then: [print(true, 'Mayor: ', v('a'))], els: [print(true, 'Mayor: ', v('b'))] }, print(true, 'Fin')],
    input: [a, b],
  };
}
function parImpar(r: Rng): Follow {
  const n = r.int(10, 99);
  return {
    name: 'ParImpar', story: 'dice si un número es par o impar',
    body: [decl('int', ['n']), read('n'), { k: 'if', c: bin('==', mod(v('n'), int(2)), int(0)), then: [print(true, v('n'), ' es par')], els: [print(true, v('n'), ' es impar')] }],
    input: [n],
    key: `Un número es par si al dividirlo entre 2 el residuo es 0: ${c(`${n} MOD 2`)} = ${c(String(n % 2))}.`,
  };
}
function aprobado(r: Rng): Follow {
  const xs = [r.int(3, 10), r.int(3, 10), r.int(3, 10)];
  return {
    name: 'Aprobado', story: 'calcula el promedio de tres calificaciones y dice si el alumno aprobó (con 6 o más)',
    body: [decl('int', ['c1'], ['c2'], ['c3'], ['p']), read('c1'), read('c2'), read('c3'), set('p', div(bin('+', bin('+', v('c1'), v('c2')), v('c3')), int(3))), print(true, 'Promedio: ', v('p')),
      { k: 'if', c: bin('>=', v('p'), int(6)), then: [print(true, 'Aprobado')], els: [print(true, 'Reprobado')] }],
    input: xs,
  };
}
function descuento(r: Rng): Follow {
  const t = r.bool() ? r.int(50, 99) * 10 : r.int(10, 49) * 10;
  return {
    name: 'Descuento', story: 'aplica un descuento del 10 % a las compras de 500 pesos o más',
    body: [decl('int', ['t'], ['d']), read('t'), { k: 'if', c: bin('>=', v('t'), int(500)), then: [set('d', div(v('t'), int(10)))], els: [set('d', int(0))] }, print(true, 'Descuento: ', v('d')), print(true, 'Pagas: ', bin('-', v('t'), v('d')))],
    input: [t],
  };
}
function etapa(r: Rng): Follow {
  const e = r.pick([r.int(3, 11), r.int(12, 17), r.int(18, 70), 12, 18]);
  return {
    name: 'Etapa', story: 'dice la etapa de la vida según la edad (con decisiones anidadas)',
    body: [decl('int', ['e']), read('e'), { k: 'if', c: bin('<', v('e'), int(12)), then: [print(true, 'Infancia')], els: [{ k: 'if', c: bin('<', v('e'), int(18)), then: [print(true, 'Adolescencia')], els: [print(true, 'Adultez')] }] }],
    input: [e],
    key: `La segunda decisión solo se revisa si la primera fue falsa (está dentro del ${c('SiNo')}). Ojo con los límites: ${c('e < 12')} es falsa si ${c('e')} vale exactamente 12.`,
  };
}
function tarifa(r: Rng): Follow {
  const k = r.bool() ? r.int(20, 100) : r.int(101, 180);
  return {
    name: 'Tarifa', story: 'calcula el costo de la luz: los primeros 100 kWh cuestan 2 pesos cada uno y los que pasan de 100, 3 pesos',
    body: [decl('int', ['k'], ['costo']), read('k'), { k: 'if', c: bin('<=', v('k'), int(100)), then: [set('costo', bin('*', v('k'), int(2)))], els: [set('costo', bin('+', int(200), bin('*', bin('-', v('k'), int(100)), int(3))))] }, print(true, 'Costo: ', v('costo'))],
    input: [k],
  };
}

// ── Ciclos ─────────────────────────────────────────────────────────────────────────────────────────

const para = (i: string, from: Expr, to: Expr, body: Stmt[]): Stmt => ({ k: 'for', init: decl('int', [i, from]), c: bin('<=', v(i), to), upd: step(i), body, trace: { id: 'l', vars: [] } });

function sumaN(r: Rng): Follow {
  const n = r.int(4, 8);
  const loop = para('i', int(1), v('n'), [set('s', v('i'), '+='), print(false, v('s'), ' ')]);
  return {
    name: 'SumaHastaN', story: 'va sumando los números del 1 al n y escribe cada suma parcial',
    body: [decl('int', ['n'], ['s', int(0)]), read('n'), { ...loop, trace: { id: 'l', vars: ['i', 's'] } } as Stmt, print(true, ''), print(true, 'Total: ', v('s'))],
    input: [n], loopVars: ['i', 's'],
    key: `${c('Para i <- 1 Hasta n')} repite el cuerpo con ${c('i')} = 1, 2, …, ${n}; ${c('s')} es un acumulador: cada vuelta le suma ${c('i')}.`,
  };
}
function factorial(r: Rng): Follow {
  const n = r.int(3, 7);
  const loop = para('i', int(2), v('n'), [set('f', v('i'), '*=')]);
  return {
    name: 'Factorial', story: 'calcula el factorial de n (el producto 1 · 2 · 3 · … · n)',
    body: [decl('int', ['n'], ['f', int(1)]), read('n'), { ...loop, trace: { id: 'l', vars: ['i', 'f'] } } as Stmt, print(true, v('n'), '! = ', v('f'))],
    input: [n], loopVars: ['i', 'f'],
    key: `El acumulador de un producto empieza en 1 (no en 0): cada vuelta lo multiplica por ${c('i')}.`,
  };
}
function sumaCifras(r: Rng): Follow {
  const n = r.int(105, 9876);
  return {
    name: 'SumaCifras', story: 'suma las cifras de un número quitándole la última cifra en cada vuelta',
    body: [decl('int', ['n'], ['s', int(0)]), read('n'), { k: 'while', c: bin('>', v('n'), int(0)), body: [set('s', mod(v('n'), int(10)), '+='), set('n', div(v('n'), int(10)))], trace: { id: 'l', vars: ['n', 's'] } }, print(true, 'Suma: ', v('s'))],
    input: [n], loopVars: ['n', 's'],
    key: `${c('n MOD 10')} es la última cifra y ${c('trunc(n / 10)')} la quita; el ciclo termina cuando ${c('n')} llega a 0.`,
  };
}
function tabla(r: Rng): Follow {
  const n = r.int(3, 12), k = r.int(3, 5);
  const loop = para('i', int(1), int(k), [print(true, v('n'), ' x ', v('i'), ' = ', bin('*', v('n'), v('i')))]);
  return {
    name: 'Tabla', story: `escribe los primeros ${k} renglones de la tabla de multiplicar de un número`,
    body: [decl('int', ['n']), read('n'), { ...loop, trace: { id: 'l', vars: ['i'] } } as Stmt],
    input: [n], loopVars: ['i'],
  };
}
function cuentaPares(r: Rng): Follow {
  const a = r.int(1, 12), b = a + r.int(5, 12);
  const loop = para('i', v('a'), v('b'), [{ k: 'if', c: bin('==', mod(v('i'), int(2)), int(0)), then: [step('cnt')] }]);
  return {
    name: 'CuentaPares', story: 'cuenta los números pares que hay de a hasta b (incluidos los dos)',
    body: [decl('int', ['a'], ['b'], ['cnt', int(0)]), read('a'), read('b'), { ...loop, trace: { id: 'l', vars: ['i', 'cnt'] } } as Stmt, print(true, 'Pares: ', v('cnt'))],
    input: [a, b], loopVars: ['i', 'cnt'],
    key: `${c('cnt')} es un contador: aumenta en 1 solo en las vueltas en que ${c('i')} es par.`,
  };
}
function centinela(r: Rng): Follow {
  const xs = Array.from({ length: r.int(3, 5) }, () => r.int(1, 20));
  return {
    name: 'SumaHastaCero', story: 'lee números y los va sumando hasta que el usuario escribe 0',
    body: [decl('int', ['x'], ['s', int(0)]), read('x'), { k: 'while', c: bin('!=', v('x'), int(0)), body: [set('s', v('x'), '+='), read('x')], trace: { id: 'l', vars: ['x', 's'] } }, print(true, 'Suma: ', v('s'))],
    input: [...xs, 0], loopVars: ['x', 's'],
    key: `El 0 es el «centinela»: avisa que ya no hay más datos y no se suma. Cada vuelta suma el dato actual y lee el siguiente.`,
    traps: [{ expected: `Suma: ${xs.slice(0, -1).reduce((p, q) => p + q, 0)}`, message: 'El último dato antes del 0 también se suma: se lee al final de una vuelta y se suma al principio de la siguiente.' }],
  };
}
function maximo(r: Rng): Follow {
  const n = r.int(4, 6), xs = Array.from({ length: n }, () => r.int(1, 50));
  const loop = para('i', int(2), v('n'), [read('x'), { k: 'if', c: bin('>', v('x'), v('mayor')), then: [set('mayor', v('x'))] }]);
  return {
    name: 'Maximo', story: 'lee cuántos números son (n) y luego los n números, y escribe el mayor',
    body: [decl('int', ['n'], ['x'], ['mayor']), read('n'), read('x'), set('mayor', v('x')), { ...loop, trace: { id: 'l', vars: ['i', 'x', 'mayor'] } } as Stmt, print(true, 'Mayor: ', v('mayor'))],
    input: [n, ...xs], loopVars: ['i', 'x', 'mayor'],
    key: `${c('mayor')} empieza con el primer número; cada número nuevo que sea más grande lo reemplaza.`,
    traps: [{ expected: `Mayor: ${xs[xs.length - 1]}`, message: 'mayor solo cambia cuando llega un número más grande; no se queda con el último que se lee.' }],
  };
}

function pick(r: Rng, d: number): Follow {
  if (d === 0) return r.pick([() => acumula(r, false), () => minutos(r, false), () => rectangulo(r, false), () => edad(r)])();
  if (d === 1) return r.pick([() => minutos(r, true), () => rectangulo(r, true), () => intercambio(r), () => acumula(r, true), () => promedio(r), () => cifras(r), () => billetes(r)])();
  if (d === 2) return r.pick([mayor, parImpar, aprobado, descuento, etapa, tarifa])(r);
  return r.pick([sumaN, factorial, sumaCifras, tabla, cuentaPares, centinela, maximo])(r);
}

function build(base: ReturnType<typeof meta>, f: Follow) {
  const loop = f.body.find(s => (s.k === 'for' || s.k === 'while') && s.trace?.id === 'l');
  const traps = [...(f.traps ?? [])];
  const flipped = flipFirstIf(f.body);
  if (flipped) {
    const o = outOf(flipped, f.input);
    const s = f.body.find(x => x.k === 'if') as Extract<Stmt, { k: 'if' }>;
    if (o) traps.push({ expected: o, message: `Esa es la salida de la otra rama: con estos datos la condición ${c(ps(s.c))} es ${condValue(f.body, s, f.input) ? 'verdadera' : 'falsa'}.` });
  }
  return followExercise(base, {
    prompt: `Este algoritmo ${f.story}. Si ${typed(f.input)}, ¿qué escribe en la pantalla?`,
    given: ['Cada `Leer` toma el siguiente dato que escribe el usuario, en orden. En la pantalla solo aparece lo que escribe el algoritmo con `Escribir` (no lo que teclea el usuario).'],
    body: f.body, name: f.name, input: f.input,
    hints: [
      'Ve línea por línea, como lo haría la computadora: anota en una tabla el valor de cada variable después de cada instrucción.',
      f.key ?? `Cada ${c(W)} pasa al siguiente renglón al terminar (salvo que diga ${c('Sin Saltar')}).`,
    ],
    traps,
    steps: res => {
      const st: Step[] = [{ text: `Los datos se toman en orden: ${f.input.map((x, i) => `el ${i + 1}.º ${c('Leer')} recibe ${c(String(x))}`).join(', ')}.${f.key ? ' ' + f.key : ''}` }];
      if (loop && f.loopVars) {
        const pre = f.body.slice(0, f.body.indexOf(loop));
        st.push({ text: 'Hasta antes del ciclo:', table: valueTable(pre, f.input) });
        const cond = loop.k === 'for' || loop.k === 'while' ? ps(loop.c) : '';
        st.push({ text: `Tabla del ciclo: una fila cada vez que se revisa la condición ${c(cond)}${loop.k === 'for' ? ` (el ${c('Para')} la revisa antes de cada vuelta)` : ''}; el ciclo termina la primera vez que es falsa.`, table: traceTable(res.traces.l, f.loopVars, { cond, out: res.traces.l.some((x, i) => i > 0 && x.out !== res.traces.l[i - 1].out) }) });
      } else {
        st.push({ text: 'Valor de cada variable después de cada instrucción (las instrucciones que ocupan varias líneas, como un Si, cuentan como una):', table: valueTable(f.body, f.input) });
      }
      st.push({ text: 'Lo que queda escrito en la pantalla es la respuesta.' });
      return st;
    },
  });
}

/** Valor de la condición del Si `s` justo cuando se llega a él. */
function condValue(body: Stmt[], s: Extract<Stmt, { k: 'if' }>, input: number[]): boolean {
  const probe: Stmt[] = [...body.slice(0, body.indexOf(s)), { k: 'if', c: s.c, then: [print(true, 'V')], els: [print(true, 'F')] }];
  return run(probe, { input }).out.trimEnd().endsWith('V');
}

export const iaFollow: Generator = {
  id: 'ia-follow',
  topic: 'algorithms',
  title: 'Seguir un algoritmo',
  description: 'Qué escribe en pantalla un algoritmo en pseudocódigo con los datos que teclea el usuario: instrucciones en secuencia (minutos a horas, promedio, cifras, intercambio), decisiones (Si, SiNo, anidadas) y ciclos (Para, Mientras, centinela, máximo).',
  generate(r, d, seed) { return build(meta(this, seed, d), pick(r, d)); },
  generateBasic(r, seed) { return build(meta(this, seed, 1), pick(r, 0)); },
};
