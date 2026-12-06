// Clases y métodos: un objeto agrupa datos y las operaciones sobre ellos. En C++ y Java son métodos
// (c.deposita(50), y dentro del método el campo se usa solo: saldo += m); C no tiene clases, y lo mismo se
// escribe con una estructura y funciones que reciben un apuntador (deposita(&c, 50), con c->saldo). Nivel normal:
// una cuenta (depositar y retirar con saldo suficiente) o un contador circular, con una secuencia de llamadas.
// Nivel intermedio: dos cuentas, una referencia a una de ellas, un respaldo (copia) y una transferencia. Nivel difícil: un
// arreglo de cuentas recorrido con un ciclo, con transferencias en cadena.
// Trampas: retirar sin revisar el saldo, el contador que no se reinicia, la referencia tomada por copia y la
// copia tomada por objeto compartido.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { bin, decl, fld, fn, fset, fstep, mcall, mexec, obj, oself, optr, print, ret, salias, sarr, scopy, sdecl, sref, v, type Program, type RunOptions, type StructDef } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { callsStep } from '../routines/lib';
import { aliasTrap, copyTrap, fieldsText, iff, k, loop, objStep, outOf } from './lib';

/** Cuenta con depositar, retirar (devuelve 1 si había saldo suficiente, 0 si no) y transferir a otra cuenta. */
function cuenta(checked = true, transfer = false): StructDef {
  const C = oself('c');
  const retira = fn('retira', 'int', [['int', 'm']], checked
    ? [iff(bin('>', v('m'), fld(C, 'saldo')), [ret(k(0))]), fset(C, 'saldo', v('m'), '-='), ret(k(1))]
    : [fset(C, 'saldo', v('m'), '-='), ret(k(1))]);
  const deposita = fn('deposita', 'void', [['int', 'm']], [fset(C, 'saldo', v('m'), '+=')]);
  const transfiere = fn('transfiere', 'void', [['S&', 'otra', 'Cuenta'], ['int', 'm']], [iff(bin('==', mcall(C, 'retira', v('m')), k(1)), [mexec(optr('otra'), 'deposita', v('m'))])]);
  return { name: 'Cuenta', fields: ['id', 'saldo'], cls: true, self: 'c', methods: [deposita, retira, ...(transfer ? [transfiere] : [])] };
}
/** Contador circular: avanza de 0 a limite − 1 y vuelve a 0, contando las vueltas. */
function contador(resets = true): StructDef {
  const K = oself('ct');
  const avanza = fn('avanza', 'void', [], [fstep(K, 'valor'), ...(resets ? [iff(bin('==', fld(K, 'valor'), fld(K, 'limite')), [fset(K, 'valor', k(0)), fstep(K, 'vueltas')])] : [])]);
  return { name: 'Contador', fields: ['valor', 'limite', 'vueltas'], cls: true, self: 'ct', methods: [avanza] };
}

interface Built { prog: Program; explain: string; hint: string; traps: { prog?: Program; opts?: RunOptions; message: string }[] }
const NOTE = `En C no hay métodos: ${c('c.deposita(50)')} se escribe ${c('deposita(&c, 50)')}, una función que recibe la dirección del objeto y usa ${c('c->saldo')}. En C++ y Java, dentro del método el campo se nombra solo (${c('saldo')}), porque se refiere al objeto con que se llamó.`;
const UNCHECKED = 'Esa sería la salida si retira no revisara el saldo. Cuando el monto es mayor que el saldo, retira devuelve 0 y no cambia nada.';

function level1(r: Rng): Built {
  if (r.bool()) {
    const lim = r.int(3, 5), n = r.int(lim + 2, 3 * lim);
    const build = (resets: boolean): Program => ({ structs: [contador(resets)], funcs: [], main: [
      sdecl('Contador', 'ct', [k(0), k(lim), k(0)]),
      loop('i', k(0), '<', k(n), [mexec('ct', 'avanza')]),
      print(true, 'valor = ', fld('ct', 'valor'), ', vueltas = ', fld('ct', 'vueltas')),
      mexec('ct', 'avanza'),
      print(true, 'valor = ', fld('ct', 'valor'), ', vueltas = ', fld('ct', 'vueltas')),
    ] });
    return {
      prog: build(true),
      explain: `Cada ${c('avanza')} suma 1 a ${c('valor')}; al llegar a ${lim} lo regresa a 0 y cuenta una vuelta. Después de ${n} llamadas, ${c('valor')} es ${n} mod ${lim} = ${n % lim} y ${c('vueltas')} es ${n} / ${lim} = ${Math.trunc(n / lim)} (división entera). ${NOTE.replace(/c\.deposita\(50\)/, 'ct.avanza()').replace(/deposita\(&c, 50\)/, 'avanza(&ct)').replace(/c->saldo/, 'ct->valor').replace('(`saldo`)', '(`valor`)')}`,
      hint: `El valor recorre 0, 1, …, ${lim - 1} y vuelve a 0.`,
      traps: [{ prog: build(false), message: `Esa sería la salida si avanza no regresara el valor a 0 al llegar a ${lim}.` }],
    };
  }
  const s0 = r.int(5, 20) * 10, id = r.int(1, 9), dep = r.int(2, 9) * 10, small = r.int(1, 5) * 10;
  const bal = s0 + dep, big = bal + r.int(1, 5) * 10;
  const build = (checked: boolean): Program => ({ structs: [cuenta(checked)], funcs: [], main: [
    sdecl('Cuenta', 'c', [k(id), k(s0)]),
    mexec('c', 'deposita', k(dep)),
    decl('int', ['ok', mcall('c', 'retira', k(big))]),
    print(true, `retiro de ${big}: `, v('ok'), ', saldo = ', fld('c', 'saldo')),
    decl('int', ['ok2', mcall('c', 'retira', k(small))]),
    print(true, `retiro de ${small}: `, v('ok2'), ', saldo = ', fld('c', 'saldo')),
  ] });
  return {
    prog: build(true),
    explain: `${c('deposita')} suma al saldo (queda ${bal}). ${c('retira')} devuelve 1 y resta solo si el monto no pasa del saldo: el retiro de ${big} es mayor que ${bal}, así que devuelve 0 y el saldo no cambia; el de ${small} sí procede. ${NOTE}`,
    hint: 'retira revisa primero si hay saldo suficiente.',
    traps: [{ prog: build(false), message: UNCHECKED }],
  };
}

function level2(r: Rng): Built {
  const s1 = r.int(5, 15) * 10, s2 = r.int(5, 15) * 10, x = r.int(1, 5) * 10, y = r.int(1, 5) * 10, w = r.int(2, 8) * 10;
  const build = (checked: boolean): Program => ({ structs: [cuenta(checked, true)], funcs: [], main: [
    sdecl('Cuenta', 'a', [k(1), k(s1)]),
    sdecl('Cuenta', 'b', [k(2), k(s2)]),
    scopy('Cuenta', 'respaldo', 'a'),
    salias('Cuenta', 'r', 'b'),
    mexec('a', 'deposita', k(x)),
    mexec(optr('r'), 'deposita', k(y)),
    mexec('a', 'transfiere', sref('b'), k(w)),
    mexec(optr('r'), 'transfiere', sref('a'), k(s2 + y + w + r.int(1, 3) * 10)),
    print(true, 'a: ', fld('a', 'saldo'), ', b: ', fld('b', 'saldo'), ', r: ', fld(optr('r'), 'saldo')),
    print(true, 'respaldo: ', fld('respaldo', 'saldo')),
  ] });
  return {
    prog: build(true),
    explain: `${c('respaldo')} es una copia de ${c('a')} hecha al principio: no cambia después (en Java, ${c('new Cuenta(a.id, a.saldo)')}). ${c('r')} es otro nombre de ${c('b')} (${c('struct Cuenta *r = &b;')} en C, ${c('Cuenta &r = b;')} en C++, ${c('Cuenta r = b;')} en Java): lo que se hace con ${c('r')} le pasa a ${c('b')}. ${c('transfiere')} retira de su objeto y, solo si pudo, deposita en la otra cuenta, que recibe por referencia; la última transferencia pide más de lo que tiene ${c('b')} y no hace nada. ${NOTE}`,
    hint: 'Hay tres objetos: a, b y respaldo; r es b.',
    traps: [
      { opts: { copyStructs: true }, message: aliasTrap('Cuenta', 'b') },
      { opts: { shareStructs: true }, message: copyTrap('Cuenta') },
      { prog: build(false), message: UNCHECKED },
    ],
  };
}

function level3(r: Rng): Built {
  const n = r.int(3, 4), m = r.int(3, 6) * 10;
  const saldos = Array.from({ length: n }, () => r.int(0, 8) * 10);
  const I = v('i');
  const build = (checked: boolean): Program => ({ structs: [cuenta(checked, true)], funcs: [], main: [
    sarr('Cuenta', 'g', saldos.map((s, i) => [i + 1, s])), decl('int', ['n', k(n)]),
    loop('i', k(0), '<', v('n'), [mexec(obj('g', I), 'deposita', bin('*', I, k(10)))]),
    loop('i', k(0), '<', bin('-', v('n'), k(1)), [mexec(obj('g', I), 'transfiere', sref(obj('g', bin('+', I, k(1)))), k(m))]),
    loop('i', k(0), '<', v('n'), [print(true, 'cuenta ', fld(obj('g', I), 'id'), ': ', fld(obj('g', I), 'saldo'))]),
  ] });
  return {
    prog: build(true),
    explain: `El primer ciclo deposita ${c('i * 10')} en la cuenta ${c('i')}. El segundo intenta transferir ${m} de cada cuenta a la siguiente, en orden: cada cuenta recibe antes de transferir, así que lo que llega puede alcanzar para la siguiente transferencia; si no alcanza, ${c('retira')} devuelve 0 y no se deposita nada. En C la llamada es ${c('transfiere(&g[i], &g[i + 1], ' + m + ')')}. ${NOTE}`,
    hint: 'Sigue las transferencias en orden: la cuenta i + 1 recibe antes de transferir.',
    traps: [{ prog: build(false), message: UNCHECKED }],
  };
}

export const psClass: Generator = {
  id: 'ps-class',
  topic: 'structs',
  title: 'Clases y métodos',
  description: 'Salida de programas con objetos y métodos: c.deposita(50) en C++ y Java; en C, una estructura y funciones que reciben su dirección, deposita(&c, 50). Una cuenta o un contador con una secuencia de llamadas (normal); dos cuentas, una referencia, una copia y transferencias (intermedio); un arreglo de cuentas con transferencias en cadena (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      const main = outOf(b.prog);
      if (!main) continue;
      const traps = b.traps.flatMap(t => { const o = outOf(t.prog ?? b.prog, t.opts ?? {}); return o ? [{ expected: o, message: t.message }] : []; });
      if (!traps.some(t => t.expected !== main)) continue;
      return make(base, b, traps);
    }
  },
};

function make(base: Base, b: Built, traps: { expected: string; message: string }[]) {
  const flat = !b.prog.main.some(s => s.k === 'for' || s.k === 'while');
  const steps = (res: { calls: Parameters<typeof callsStep>[1]; mem: Parameters<typeof objStep>[2] }): Step[] => [
    { text: b.explain },
    callsStep('Llamadas a métodos (con el objeto al llamar) y lo que devuelve cada una:', res.calls.slice(0, 40)),
    ...(flat ? [objStep(`Objetos después de cada instrucción de main, cada uno como ${fieldsText(b.prog.structs![0])} (→ indica a qué objeto se refiere un apuntador o referencia):`, b.prog.main, res.mem)] : []),
  ];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Un método trabaja sobre el objeto con que se llama: a.deposita(10) cambia a, no otra cuenta.'],
    steps,
    traps,
  });
}
