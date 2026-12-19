// Programación 2, Unidad 6 (0.70.0): escribir una clase. El código inicial trae la clase con sus atributos privados y
// las firmas del constructor y de los métodos; el alumno escribe los cuerpos en C++, Java, Python o Rust y se califica
// con pruebas que crean objetos y llaman a sus métodos (el analizador de cada lenguaje lee la clase y el intérprete la
// ejecuta).
//
// en-write: un atributo o dos sin validación (un contador, una cuenta, un rectángulo; básico y normal); un setter que
// valida y que usan el constructor y los demás métodos (las clases de en-*; intermedio); métodos que regresan un
// resultado y cambian el objeto: un reloj que da la vuelta, una alcancía con capacidad y una cuenta que cuenta sus
// retiros (difícil). C no tiene clases: su pestaña lo explica.
import type { ClassOp, CodeClass, CodeListing, CodeMethod, CodeSpec, CodeTest, Exercise, Generator, Step } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { bin, decl, fld, fn, fset, listingOf, mexec, oself, ret, v, type Expr, type Stmt, type StructDef } from '../programming/lang';
import { c, type Base } from '../programming/shared';
import { iff, k } from '../programming/structs/lib';
import { classMain, opsText, runClassTest } from '../programming/harness';
import { classStarter } from '../programming/class-text';
import { snake } from '../programming/rust';
import { dropC } from './classes';

/** Un método del enunciado: su firma (para el código inicial y la verificación) y qué hace, en palabras. */
interface WMethod extends CodeMethod { say: string }
interface WTask {
  cls: Omit<CodeClass, 'methods'> & { methods: WMethod[] };
  /** qué hace el constructor */
  ctorSay: string;
  sol: StructDef;
  /** argumentos del constructor: normales o un caso extremo */
  ctorArgs: (r: Rng, edge: boolean) => number[];
  /** los métodos que cambian el objeto, con sus argumentos (normales o extremos) */
  muts: { m: string; args: (r: Rng, edge: boolean) => number[] }[];
  /** los métodos que solo leen (getters o cálculos) */
  reads: string[];
  idea: string;
  hints: string[];
}

const NO_C_W = 'C no tiene clases: no hay constructores, métodos ni private. Este ejercicio se escribe en C++, Java, Python o Rust.';
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const M = (name: string, ret: 'int' | 'void', params: string[], mut: boolean, say: string): WMethod => ({ name, ret, params, mut, say });
const get = (f: string, say = `regresa ${c(f)}`) => M(`get${cap(f)}`, 'int', [], false, say);
const S = (self: string) => oself(self);
const add = (o: ReturnType<typeof oself>, f: string, e: Expr): Stmt => fset(o, f, bin('+', fld(o, f), e));

// ── Básico y normal: sin validación ───────────────────────────────────────────────────────────────

function contador(): WTask {
  const o = S('c');
  return {
    cls: { name: 'Contador', fields: ['valor'], ctor: ['inicial'], methods: [get('valor'), M('incrementa', 'void', [], true, `le suma 1 a ${c('valor')}`), M('suma', 'void', ['n'], true, `le suma ${c('n')} a ${c('valor')}`), M('reinicia', 'void', [], true, `deja ${c('valor')} en 0`)] },
    ctorSay: `guarda ${c('inicial')} en ${c('valor')}`,
    sol: { name: 'Contador', fields: ['valor'], cls: true, self: 'c', priv: true, ctor: fn('Contador', 'void', [['int', 'inicial']], [fset(o, 'valor', v('inicial'))]),
      methods: [fn('getValor', 'int', [], [ret(fld(o, 'valor'))]), fn('incrementa', 'void', [], [add(o, 'valor', k(1))]), fn('suma', 'void', [['int', 'n']], [add(o, 'valor', v('n'))]), fn('reinicia', 'void', [], [fset(o, 'valor', k(0))])] },
    ctorArgs: (r, e) => [e ? r.pick([0, -r.int(1, 9)]) : r.int(1, 20)],
    muts: [{ m: 'incrementa', args: () => [] }, { m: 'incrementa', args: () => [] }, { m: 'suma', args: (r, e) => [e ? -r.int(1, 9) : r.int(2, 15)] }, { m: 'reinicia', args: () => [] }],
    reads: ['getValor'],
    idea: `El constructor guarda el valor inicial en el atributo; cada método cambia ${c('valor')} del objeto con que se llama (${c('this')} en C++ y Java, ${c('self')} en Python y Rust) y ${c('getValor')} lo regresa sin cambiarlo.`,
    hints: ['Dentro de un método, valor es el atributo del objeto: this->valor (C++), this.valor (Java), self.__valor (Python), self.valor (Rust).', 'incrementa y suma cambian el atributo: valor = valor + 1, valor = valor + n.'],
  };
}

function cuentaSimple(): WTask {
  const o = S('c');
  return {
    cls: { name: 'Cuenta', fields: ['saldo'], ctor: ['inicial'], methods: [get('saldo'), M('deposita', 'void', ['m'], true, `le suma ${c('m')} al saldo`), M('retira', 'void', ['m'], true, `le resta ${c('m')} al saldo (aunque quede negativo)`)] },
    ctorSay: `guarda ${c('inicial')} en ${c('saldo')}`,
    sol: { name: 'Cuenta', fields: ['saldo'], cls: true, self: 'c', priv: true, ctor: fn('Cuenta', 'void', [['int', 'inicial']], [fset(o, 'saldo', v('inicial'))]),
      methods: [fn('getSaldo', 'int', [], [ret(fld(o, 'saldo'))]), fn('deposita', 'void', [['int', 'm']], [add(o, 'saldo', v('m'))]), fn('retira', 'void', [['int', 'm']], [fset(o, 'saldo', bin('-', fld(o, 'saldo'), v('m')))])] },
    ctorArgs: (r, e) => [e ? 0 : r.int(1, 20) * 10],
    muts: [{ m: 'deposita', args: r => [r.int(1, 15) * 10] }, { m: 'retira', args: (r, e) => [e ? r.int(30, 40) * 10 : r.int(1, 5) * 10] }],
    reads: ['getSaldo'],
    idea: `El saldo es un atributo privado: solo se cambia con ${c('deposita')} y ${c('retira')} y solo se lee con ${c('getSaldo')}. Cada método trabaja con el saldo del objeto con que se llama.`,
    hints: ['El constructor no regresa nada: solo guarda el valor inicial en el atributo.', 'retira resta aunque el saldo quede negativo (en este ejercicio no se valida).'],
  };
}

function rectangulo(): WTask {
  const o = S('r');
  const b = fld(o, 'base'), a = fld(o, 'altura');
  return {
    cls: { name: 'Rectangulo', fields: ['base', 'altura'], ctor: ['b', 'a'], methods: [M('area', 'int', [], false, 'regresa base × altura'), M('perimetro', 'int', [], false, 'regresa 2 × (base + altura)'), M('escala', 'void', ['f'], true, `multiplica la base y la altura por ${c('f')}`), M('setBase', 'void', ['b'], true, `cambia la base por ${c('b')}`)] },
    ctorSay: `guarda ${c('b')} en ${c('base')} y ${c('a')} en ${c('altura')}`,
    sol: { name: 'Rectangulo', fields: ['base', 'altura'], cls: true, self: 'r', priv: true, ctor: fn('Rectangulo', 'void', [['int', 'b'], ['int', 'a']], [fset(o, 'base', v('b')), fset(o, 'altura', v('a'))]),
      methods: [fn('area', 'int', [], [ret(bin('*', b, a))]), fn('perimetro', 'int', [], [ret(bin('*', k(2), bin('+', b, a)))]), fn('escala', 'void', [['int', 'f']], [fset(o, 'base', bin('*', b, v('f'))), fset(o, 'altura', bin('*', a, v('f')))]), fn('setBase', 'void', [['int', 'b']], [fset(o, 'base', v('b'))])] },
    ctorArgs: (r, e) => (e ? [r.int(1, 9), 1] : [r.int(2, 12), r.int(2, 12)]),
    muts: [{ m: 'escala', args: (r, e) => [e ? r.pick([0, 1]) : r.int(2, 3)] }, { m: 'setBase', args: r => [r.int(1, 15)] }],
    reads: ['area', 'perimetro'],
    idea: `El constructor guarda los dos lados; ${c('area')} y ${c('perimetro')} los usan sin cambiarlos y ${c('escala')} y ${c('setBase')} cambian el objeto, así que después de ellos el área y el perímetro son otros.`,
    hints: ['area y perimetro solo leen los atributos: regresan el cálculo con return.', 'escala cambia los dos atributos.'],
  };
}

// ── Intermedio: un setter que valida (las clases de en-*) ──────────────────────────────────────────

interface VK { st: string; f: string; self: string; lo: number; hi?: number; start: number; ops: [string, string]; p: string; good: (r: Rng) => number; bad: (r: Rng) => number; step: (r: Rng) => number }
const VKS: VK[] = [
  { st: 'Cuenta', f: 'saldo', self: 'c', lo: 0, start: 0, ops: ['deposita', 'retira'], p: 'm', good: r => r.int(1, 20) * 10, bad: r => -r.int(1, 5) * 10, step: r => r.int(2, 12) * 10 },
  { st: 'Termostato', f: 'temp', self: 't', lo: 10, hi: 30, start: 20, ops: ['sube', 'baja'], p: 'g', good: r => r.int(11, 29), bad: r => (r.bool() ? r.int(31, 40) : r.int(0, 9)), step: r => r.int(2, 9) },
  { st: 'Alumno', f: 'calif', self: 'al', lo: 0, hi: 100, start: 0, ops: ['suma', 'resta'], p: 'p', good: r => r.int(5, 19) * 5, bad: r => (r.bool() ? r.int(21, 25) * 5 : -r.int(1, 4) * 5), step: r => r.int(1, 6) * 5 },
  { st: 'Bocina', f: 'volumen', self: 'bo', lo: 0, hi: 10, start: 5, ops: ['subir', 'bajar'], p: 'n', good: r => r.int(1, 9), bad: r => (r.bool() ? r.int(11, 15) : -r.int(1, 3)), step: r => r.int(1, 5) },
];

function validated(K: VK): WTask {
  const o = S(K.self), f = K.f, sn = `set${cap(f)}`;
  const valid = K.hi === undefined ? `${c(`x >= ${K.lo}`)}` : `está entre ${K.lo} y ${K.hi}`;
  const cond = (x: Expr): Expr => (K.hi === undefined ? bin('>=', x, k(K.lo)) : bin('&&', bin('>=', x, k(K.lo)), bin('<=', x, k(K.hi))));
  const [up, down] = K.ops;
  return {
    cls: { name: K.st, fields: [f], ctor: ['inicial'], methods: [
      get(f), M(sn, 'void', ['x'], true, `guarda ${c('x')} en ${c(f)} solo si ${valid}; si no, no cambia nada`),
      M(up, 'void', [K.p], true, `le suma ${c(K.p)} a ${c(f)}, con ${c(sn)}`), M(down, 'void', [K.p], true, `le resta ${c(K.p)} a ${c(f)}, con ${c(sn)}`)] },
    ctorSay: `pone ${c(f)} en ${K.start} y después guarda ${c('inicial')} con ${c(sn)} (así, un valor inicial no válido deja ${c(f)} en ${K.start})`,
    sol: { name: K.st, fields: [f], cls: true, self: K.self, priv: true, ctor: fn(K.st, 'void', [['int', 'inicial']], [fset(o, f, k(K.start)), mexec(o, sn, v('inicial'))]),
      methods: [fn(`get${cap(f)}`, 'int', [], [ret(fld(o, f))]), fn(sn, 'void', [['int', 'x']], [iff(cond(v('x')), [fset(o, f, v('x'))])]),
        fn(up, 'void', [['int', K.p]], [mexec(o, sn, bin('+', fld(o, f), v(K.p)))]), fn(down, 'void', [['int', K.p]], [mexec(o, sn, bin('-', fld(o, f), v(K.p)))])] },
    ctorArgs: (r, e) => [e ? K.bad(r) : K.good(r)],
    muts: [{ m: sn, args: (r, e) => [e ? K.bad(r) : K.good(r)] }, { m: up, args: (r, e) => [e ? K.step(r) * 4 : K.step(r)] }, { m: down, args: (r, e) => [e ? K.step(r) * 4 : K.step(r)] }],
    reads: [`get${cap(f)}`],
    idea: `Todo cambio de ${c(f)} pasa por ${c(sn)}, que revisa el valor: el constructor (después de empezar en ${K.start}) y ${c(up)} y ${c(down)} calculan el nuevo valor y se lo pasan al setter. Así el objeto nunca queda con un valor no válido: si el cálculo se sale del rango, ${c(f)} se queda como estaba.`,
    hints: [`${sn} guarda solo si el valor es válido: if (${K.hi === undefined ? `x >= ${K.lo}` : `x >= ${K.lo} && x <= ${K.hi}`}).`, `${up} no cambia el atributo directo: llama a ${sn}(${f} + ${K.p}).`],
  };
}

// ── Difícil: métodos que regresan un resultado ─────────────────────────────────────────────────────

function reloj(): WTask {
  const o = S('r');
  const h = fld(o, 'horas'), m = fld(o, 'minutos');
  return {
    cls: { name: 'Reloj', fields: ['horas', 'minutos'], ctor: ['h', 'm'], methods: [get('horas'), get('minutos'),
      M('avanza', 'void', ['min'], true, `avanza ${c('min')} minutos (${c('min')} ≥ 0): los minutos pasan de 59 a 0 sumando una hora, y las horas de 23 a 0`),
      M('totalMinutos', 'int', [], false, 'regresa cuántos minutos han pasado desde las 0:00 (horas × 60 + minutos)')] },
    ctorSay: `guarda ${c('h')} en ${c('horas')} (de 0 a 23) y ${c('m')} en ${c('minutos')} (de 0 a 59)`,
    sol: { name: 'Reloj', fields: ['horas', 'minutos'], cls: true, self: 'r', priv: true, ctor: fn('Reloj', 'void', [['int', 'h'], ['int', 'm']], [fset(o, 'horas', v('h')), fset(o, 'minutos', v('m'))]),
      methods: [fn('getHoras', 'int', [], [ret(h)]), fn('getMinutos', 'int', [], [ret(m)]),
        fn('avanza', 'void', [['int', 'min']], [fset(o, 'minutos', bin('+', m, v('min'))), fset(o, 'horas', bin('%', bin('+', h, bin('/', m, k(60))), k(24))), fset(o, 'minutos', bin('%', m, k(60)))]),
        fn('totalMinutos', 'int', [], [ret(bin('+', bin('*', h, k(60)), m))])] },
    ctorArgs: (r, e) => (e ? [r.pick([23, 0]), r.pick([59, 0])] : [r.int(1, 22), r.int(0, 59)]),
    muts: [{ m: 'avanza', args: (r, e) => [e ? r.pick([0, 60, r.int(1500, 3000)]) : r.int(5, 150)] }, { m: 'avanza', args: r => [r.int(1, 59)] }],
    reads: ['getHoras', 'getMinutos', 'totalMinutos'],
    idea: `${c('avanza')} suma los minutos y después reparte: las horas completas que caben en los minutos (${c('minutos / 60')}) se suman a las horas, que dan la vuelta con ${c('% 24')}, y los minutos se quedan con el residuo (${c('minutos % 60')}). El orden importa: las horas se calculan antes de quitarles a los minutos las horas completas.`,
    hints: ['Suma primero los minutos; luego horas = (horas + minutos / 60) % 24 y minutos = minutos % 60.', 'Con 1500 minutos se dan más de 24 horas de vuelta: % 24 lo resuelve.'],
  };
}

function alcancia(): WTask {
  const o = S('a');
  const mo = fld(o, 'monedas'), cp = fld(o, 'capacidad');
  return {
    cls: { name: 'Alcancia', fields: ['monedas', 'capacidad'], ctor: ['cap'], methods: [get('monedas'),
      M('mete', 'int', ['n'], true, `guarda ${c('n')} monedas (n ≥ 0) hasta llenar la capacidad y regresa cuántas no cupieron (0 si cupieron todas)`),
      M('vacia', 'int', [], true, 'regresa cuántas monedas tenía y la deja con 0')] },
    ctorSay: `deja la alcancía vacía (${c('monedas')} en 0) y guarda ${c('cap')} en ${c('capacidad')}`,
    sol: { name: 'Alcancia', fields: ['monedas', 'capacidad'], cls: true, self: 'a', priv: true, ctor: fn('Alcancia', 'void', [['int', 'cap']], [fset(o, 'monedas', k(0)), fset(o, 'capacidad', v('cap'))]),
      methods: [fn('getMonedas', 'int', [], [ret(mo)]),
        fn('mete', 'int', [['int', 'n']], [iff(bin('<=', bin('+', mo, v('n')), cp), [fset(o, 'monedas', bin('+', mo, v('n'))), ret(k(0))]), decl('int', ['sobran', bin('-', bin('+', mo, v('n')), cp)]), fset(o, 'monedas', cp), ret(v('sobran'))]),
        fn('vacia', 'int', [], [decl('int', ['t', mo]), fset(o, 'monedas', k(0)), ret(v('t'))])] },
    ctorArgs: (r, e) => [e ? r.int(1, 3) : r.int(10, 30)],
    muts: [{ m: 'mete', args: (r, e) => [e ? r.int(20, 40) : r.int(1, 12)] }, { m: 'mete', args: r => [r.int(0, 8)] }, { m: 'vacia', args: () => [] }],
    reads: ['getMonedas'],
    idea: `${c('mete')} tiene dos casos: si las monedas nuevas caben (${c('monedas + n <= capacidad')}), se suman y no sobra ninguna; si no, la alcancía se llena y sobran ${c('monedas + n - capacidad')} (se calcula antes de llenarla). ${c('vacia')} guarda en una variable cuántas había antes de dejarla en 0, para poder regresarlas.`,
    hints: ['Calcula las que sobran antes de cambiar monedas.', 'En vacia, guarda las monedas en una variable local antes de ponerlas en 0.'],
  };
}

function cuentaRetiros(): WTask {
  const o = S('c');
  const sa = fld(o, 'saldo');
  return {
    cls: { name: 'Cuenta', fields: ['saldo', 'retiros'], ctor: ['inicial'], methods: [get('saldo'), get('retiros', `regresa cuántos retiros se han hecho`),
      M('deposita', 'void', ['m'], true, `le suma ${c('m')} al saldo si ${c('m > 0')} (si no, no hace nada)`),
      M('retira', 'int', ['m'], true, `si ${c('m > 0')} y ${c('m <= saldo')}, le resta ${c('m')} al saldo, cuenta el retiro y regresa 1; si no, no cambia nada y regresa 0`)] },
    ctorSay: `guarda ${c('inicial')} en ${c('saldo')} si no es negativo (si lo es, el saldo empieza en 0) y pone ${c('retiros')} en 0`,
    sol: { name: 'Cuenta', fields: ['saldo', 'retiros'], cls: true, self: 'c', priv: true,
      ctor: fn('Cuenta', 'void', [['int', 'inicial']], [fset(o, 'saldo', k(0)), iff(bin('>=', v('inicial'), k(0)), [fset(o, 'saldo', v('inicial'))]), fset(o, 'retiros', k(0))]),
      methods: [fn('getSaldo', 'int', [], [ret(sa)]), fn('getRetiros', 'int', [], [ret(fld(o, 'retiros'))]),
        fn('deposita', 'void', [['int', 'm']], [iff(bin('>', v('m'), k(0)), [add(o, 'saldo', v('m'))])]),
        fn('retira', 'int', [['int', 'm']], [iff(bin('&&', bin('>', v('m'), k(0)), bin('<=', v('m'), sa)), [fset(o, 'saldo', bin('-', sa, v('m'))), add(o, 'retiros', k(1)), ret(k(1))]), ret(k(0))])] },
    ctorArgs: (r, e) => [e ? -r.int(1, 5) * 10 : r.int(5, 20) * 10],
    muts: [{ m: 'deposita', args: (r, e) => [e ? -r.int(1, 5) * 10 : r.int(1, 10) * 10] }, { m: 'retira', args: (r, e) => [e ? r.pick([0, -10, r.int(40, 60) * 10]) : r.int(1, 8) * 10] }, { m: 'retira', args: r => [r.int(1, 6) * 10] }],
    reads: ['getSaldo', 'getRetiros'],
    idea: `${c('retira')} revisa las dos condiciones antes de cambiar nada: solo si el retiro es válido resta, suma 1 a ${c('retiros')} y regresa 1; en otro caso llega al final y regresa 0 sin tocar el objeto. El constructor también valida: un saldo inicial negativo se queda en 0.`,
    hints: ['retira regresa 1 dentro del if (después de cambiar el saldo y los retiros) y 0 al final.', 'El retiro de todo el saldo sí se puede: m <= saldo.'],
  };
}

const T1 = [contador, cuentaSimple, rectangulo];
const T3 = [reloj, alcancia, cuentaRetiros];

// ── Las pruebas ────────────────────────────────────────────────────────────────────────────────────

/** Una prueba: se crea el objeto (o dos, para ver que cada uno guarda lo suyo) y se llaman sus métodos. */
function testOps(r: Rng, t: WTask, edge: boolean, two: boolean): ClassOp[] {
  const rets = new Set(t.cls.methods.filter(m => m.ret === 'int').map(m => m.name));
  const ops: ClassOp[] = [{ o: 'a', args: t.ctorArgs(r, edge) }];
  const objs = two ? ['a', 'b'] : ['a'];
  if (two) ops.push({ o: 'b', args: t.ctorArgs(r, false) });
  const read = (o: string, m = r.pick(t.reads)) => ops.push({ o, m, args: [], show: true });
  if (edge) read('a');
  const n = r.int(2, 4);
  for (let i = 0; i < n; i++) {
    const o = r.pick(objs), mu = r.pick(t.muts);
    ops.push({ o, m: mu.m, args: mu.args(r, edge && r.bool(0.6)), ...(rets.has(mu.m) ? { show: true } : {}) });
    if (r.bool(0.5)) read(o);
  }
  for (const o of objs) for (const m of t.reads) read(o, m);
  return ops;
}

/** El resultado de una prueba en una línea: lo que regresan las llamadas que se muestran, separado por comas. */
const resultLine = (exp: string) => exp.split('\n').join(', ');

function writeEx(r: Rng, base: Base, t: WTask, d: number): Exercise | null {
  const cls: CodeClass = { name: t.cls.name, fields: t.cls.fields, ctor: t.cls.ctor, methods: t.cls.methods.map(({ say: _s, ...m }) => m) };
  const spec0 = { cls };
  const tests: CodeTest[] = [];
  const seen = new Set<string>();
  const normal: CodeTest[] = [];
  const plan = [false, false, true, true, false, true, false].map((edge, i) => ({ edge, two: d >= 2 && i % 3 === 1 }));
  for (const pl of plan) {
    const ops = testOps(r, t, pl.edge, pl.two);
    const tc: CodeTest = { args: [], expected: '', ops };
    let out: string;
    try { out = runClassTest(t.sol, spec0, tc, false).out; } catch { return null; }
    // Python, Java y Rust deben dar lo mismo que C++ (sin negativos en / y %, siempre es así).
    try { if (runClassTest(t.sol, spec0, tc, false, 'py').out !== out || runClassTest(t.sol, spec0, tc, false, 'java').out !== out) return null; } catch { return null; }
    tc.expected = out.replace(/\n+$/, '');
    const key = JSON.stringify(ops);
    if (seen.has(key)) continue;
    seen.add(key);
    tests.push(tc);
    if (!pl.edge) normal.push(tc);
  }
  // Que las pruebas distingan algo: no todas con la misma salida.
  if (new Set(tests.map(x => x.expected)).size < 3) return null;
  // Los ejemplos: las dos pruebas normales (sin extremos) en que las llamadas regresan más valores distintos.
  const variety = (tc: CodeTest) => new Set(tc.expected.split('\n')).size;
  const exs = [...normal].sort((x, y) => variety(y) - variety(x)).slice(0, 2);
  tests.splice(0, tests.length, ...exs, ...tests.filter(x => !exs.includes(x)));
  const spec: CodeSpec = { kind: 'code', fn: cls.name, ret: 'void', params: [], mode: 'out', tests, starter: classStarter(cls), cls, label: 'Tu clase' };
  const shown = 2;
  // Listado de la solución: la clase y un main con el primer ejemplo.
  const ex0 = tests[0];
  const listing: CodeListing = dropC(listingOf({ funcs: [], main: classMain(spec0, ex0, 'cpp'), structs: [t.sol] }), NO_C_W);
  const rsNames = cls.methods.some(m => snake(m.name) !== m.name);
  const steps: Step[] = [
    { text: t.idea },
    { text: `Una solución, con un ${c('main')} que hace el primer ejemplo (imprime lo que regresa cada llamada que se muestra):`, code: listing },
    { text: `Las ${tests.length} pruebas con que se verifica (tu clase debe dar lo mismo en todas):`, table: { head: ['Pasos', 'Regresan'], rows: tests.map(tc => [c(opsText(spec0, tc.ops!)), c(resultLine(tc.expected))]) } },
  ];
  const what = [
    `El constructor ${t.ctorSay}.`,
    ...t.cls.methods.map(m => `${c(`${m.name}(${m.params.join(', ')})`)} ${m.say}.`),
  ];
  return {
    ...base,
    prompt: `Completa la clase ${c(cls.name)}: sus atributos ${cls.fields.map(f => c(f)).join(' y ')} son privados (enteros) y faltan los cuerpos del constructor y de los métodos.`,
    given: [
      ...what,
      'Las firmas ya están escritas en el editor, en el lenguaje que elijas (C++, Java, Python o Rust).' + (rsNames ? ` En Rust los métodos van en snake_case (${c(snake(cls.methods.find(m => snake(m.name) !== m.name)!.name))}) y el constructor es ${c('new')}.` : ' En Rust, el constructor es new.'),
      ...tests.slice(0, shown).map(tc => `Ejemplo: ${c(opsText(spec0, tc.ops!))} → regresan ${c(resultLine(tc.expected))}.`),
      `Además de los ejemplos, se prueba con otros casos (${tests.length} en total), incluidos los extremos.`,
    ],
    answer: spec,
    answerTex: `\\begin{array}{l}${tests.map(tc => `\\texttt{${opsText(spec0, tc.ops!).replace(/[_{}#$%&]/g, x => `\\${x}`)}}\\;\\to\\;\\texttt{${resultLine(tc.expected)}}`).join(' \\\\[2pt] ')}\\end{array}`,
    hints: t.hints,
    steps,
  };
}

function pickTask(r: Rng, d: number): WTask {
  if (d <= 1) return r.pick(T1)();
  if (d === 2) return validated(r.pick(VKS));
  return r.pick(T3)();
}

export const enWrite: Generator = {
  id: 'en-write',
  topic: 'encapsulation',
  title: 'Escribir una clase',
  description: 'Escribir el constructor y los métodos de una clase con atributos privados, a partir de sus firmas, en C++, Java, Python o Rust, verificada con pruebas que crean objetos y llaman a sus métodos: un contador, una cuenta y un rectángulo (básico y normal); un setter que valida y que usan el constructor y los demás métodos (intermedio); un reloj que da la vuelta, una alcancía con capacidad y una cuenta que cuenta sus retiros, con métodos que regresan un resultado (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; i < 200; i++) { const ex = writeEx(r, base, pickTask(r, d), d); if (ex) return ex; }
    throw new Error('en-write: ninguna tarea dio un ejercicio');
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let i = 0; i < 200; i++) { const ex = writeEx(r, base, r.pick([contador, cuentaSimple])(), 1); if (ex) return ex; }
    throw new Error('en-write: ninguna tarea dio un ejercicio');
  },
};

// (exportado para pruebas)
export const _wtest = { T1, T3, VKS, validated, writeEx };
