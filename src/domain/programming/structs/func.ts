// Estructuras y funciones: una estructura se pasa por valor (la función recibe una copia: struct Punto p en C,
// Punto p en C++) o por referencia (struct Punto *p con p->x en C, Punto &p en C++). En Java la función siempre
// recibe una referencia al objeto, así que para pasar una copia el listado la crea con new. Nivel normal: la misma
// operación por valor y por referencia. Nivel intermedio: funciones que calculan con una estructura y otras que la
// modifican, con una copia de por medio. Nivel difícil: funciones que reciben un arreglo de estructuras (se
// comparte) y un elemento por valor.
// Trampas: el paso por valor tomado por referencia, la referencia tomada por copia y el arreglo copiado.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { bin, call, decl, exec, fld, fn, fset, obj, optr, print, ret, sarr, scopy, sdecl, set, sref, sval, v, type Program, type RunOptions, type Stmt, type StructDef } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { callsStep } from '../routines/lib';
import { ALUMNO, PUNTO, RECT, copyTrap, iff, k, loop, outOf } from './lib';

interface Built { prog: Program; d: StructDef; explain: string; hint: string; traps: { opts: RunOptions; message: string }[] }
const callI = call;
const show = (name: string, d: StructDef, label = `${name}: `): Stmt => print(true, ...d.fields.flatMap((f, i) => [`${i ? ', ' : label}${f} = `, fld(name, f)]));

function level1(r: Rng): Built {
  const d = r.pick([PUNTO, RECT]);
  const [f0, f1] = d.fields;
  const a0 = r.int(1, 9), a1 = r.int(1, 9), m = r.int(2, 4), s = r.int(1, 5);
  const p = d.name === 'Punto' ? 'p' : 'r';
  const byVal = fn('copiaEscalada', 'void', [['S', p, d.name], ['int', 'k']], [fset(p, f0, v('k'), '*='), fset(p, f1, v('k'), '*='), print(true, ...d.fields.flatMap((f, i) => [`${i ? ', ' : 'dentro: '}${f} = `, fld(p, f)]))]);
  const byRef = fn('escala', 'void', [['S&', p, d.name], ['int', 'k']], [fset(optr(p), f0, v('k'), '*='), fset(optr(p), f1, v('k'), '*=')]);
  const main: Stmt[] = [sdecl(d.name, 'a', [k(a0), k(a1)]), exec('copiaEscalada', sval('a', d.name, true), k(m)), show('a', d), exec('escala', sref('a'), k(m)), show('a', d), fset('a', f0, k(s), '+='), exec('copiaEscalada', sval('a', d.name, true), k(2)), show('a', d)];
  return {
    prog: { structs: [d], funcs: [byVal, byRef], main }, d,
    explain: `${c('copiaEscalada')} recibe ${c(p)} por valor: trabaja sobre una copia de ${c('a')}, imprime la copia escalada y al terminar la copia desaparece; ${c('a')} no cambia. ${c('escala')} la recibe por referencia (${c(`struct ${d.name} *${p}`)} con ${c(`${p}->${f0}`)} en C, ${c(`${d.name} &${p}`)} en C++): cambia la ${c('a')} de main. En Java la función recibiría siempre el mismo objeto, por eso el listado de Java pasa ${c(`new ${d.name}(a.${f0}, a.${f1})`)} a ${c('copiaEscalada')}.`,
    hint: 'Solo la función que recibe un apuntador o una referencia cambia a.',
    traps: [{ opts: { shareStructs: true }, message: 'Esa sería la salida si copiaEscalada recibiera el objeto mismo. Por valor recibe una copia: lo que le hace no cambia a. (En Java sí cambiaría, y por eso su listado pasa una copia hecha con new.)' }, { opts: { copyStructs: true }, message: `Esa sería la salida si escala recibiera una copia. Recibe un apuntador (struct ${d.name} *${p} en C) o una referencia (${d.name} &${p} en C++; en Java, el objeto mismo): lo que hace con ${p} cambia la a de main.` }],
  };
}

function level2(r: Rng): Built {
  const d = RECT;
  const a0 = r.int(2, 9), a1 = r.int(2, 9), dx = r.int(1, 4), m = r.int(2, 3);
  const area = fn('area', 'int', [['S', 'r', 'Rect']], [ret(bin('*', fld('r', 'ancho'), fld('r', 'alto')))]);
  const per = fn('perimetro', 'int', [['S', 'r', 'Rect']], [ret(bin('*', k(2), bin('+', fld('r', 'ancho'), fld('r', 'alto'))))]);
  const crece = fn('crece', 'void', [['S&', 'r', 'Rect'], ['int', 'd']], [fset(optr('r'), 'ancho', v('d'), '+='), fset(optr('r'), 'alto', v('d'), '+=')]);
  const main: Stmt[] = [
    sdecl('Rect', 'a', [k(a0), k(a1)]),
    print(true, 'area ', callI('area', sval('a', 'Rect', false)), ', perimetro ', callI('perimetro', sval('a', 'Rect', false))),
    scopy('Rect', 'b', 'a'),
    exec('crece', sref('a'), k(dx)),
    fset('b', 'ancho', k(m), '*='),
    print(true, 'a: area ', callI('area', sval('a', 'Rect', false)), ', perimetro ', callI('perimetro', sval('a', 'Rect', false))),
    print(true, 'b: area ', callI('area', sval('b', 'Rect', false)), ', perimetro ', callI('perimetro', sval('b', 'Rect', false))),
  ];
  return {
    prog: { structs: [d], funcs: [area, per, crece], main }, d,
    explain: `${c('area')} y ${c('perimetro')} reciben el rectángulo por valor y solo lo leen (en Java reciben la referencia, lo que da igual porque no lo cambian). ${c('b')} es una copia de ${c('a')} hecha antes de ${c('crece')}: ${c('crece')} cambia ${c('a')} (por referencia), y ${c(`b.ancho *= ${m}`)} cambia solo ${c('b')}.`,
    hint: 'Anota los campos de a y de b después de cada instrucción.',
    traps: [{ opts: { shareStructs: true }, message: copyTrap('Rect') }, { opts: { copyStructs: true }, message: 'Esa sería la salida si crece recibiera una copia. Recibe un apuntador (C) o una referencia (C++, Java): cambia el rectángulo a de main.' }],
  };
}

function level3(r: Rng): Built {
  const d = ALUMNO;
  const n = r.int(4, 5), lim = 60, extra = r.int(5, 15);
  let notas: number[];
  do notas = Array.from({ length: n }, () => r.int(35, 95)); while (notas.filter(x => x < lim).length < 2 || notas.filter(x => x >= lim).length < 1);
  const I = v('i');
  const bon = fn('bonifica', 'void', [['S[]', 'g', 'Alumno'], ['int', 'n'], ['int', 'extra']], [loop('i', k(0), '<', v('n'), [iff(bin('<', fld(obj('g', I), 'nota'), k(lim)), [fset(obj('g', I), 'nota', v('extra'), '+=')])])]);
  const mejor = fn('mejor', 'int', [['S[]', 'g', 'Alumno'], ['int', 'n']], [decl('int', ['b', k(0)]), loop('i', k(1), '<', v('n'), [iff(bin('>', fld(obj('g', I), 'nota'), fld(obj('g', v('b')), 'nota')), [set('b', I)])]), ret(v('b'))]);
  const anula = fn('anula', 'void', [['S', 'a', 'Alumno']], [fset('a', 'nota', k(0))]);
  const j = r.int(0, n - 1);
  const main: Stmt[] = [
    sarr('Alumno', 'g', notas.map((x, i) => [101 + i, x])), decl('int', ['n', k(n)]),
    exec('bonifica', v('g'), v('n'), k(extra)),
    exec('anula', sval(obj('g', k(j)), 'Alumno', true)),
    decl('int', ['b', callI('mejor', v('g'), v('n'))]),
    print(true, 'mejor: ', fld(obj('g', v('b')), 'id'), ' con ', fld(obj('g', v('b')), 'nota')),
    loop('i', k(0), '<', v('n'), [print(false, fld(obj('g', I), 'nota'), ' ')]), print(true),
  ];
  return {
    prog: { structs: [d], funcs: [bon, mejor, anula], main }, d,
    explain: `Un arreglo de estructuras se comparte con la función en los tres lenguajes: ${c('bonifica')} suma ${extra} a las notas menores que ${lim} del arreglo de main. En cambio, ${c(`anula(g[${j}])`)} recibe el elemento por valor (una copia; en Java, ${c(`new Alumno(g[${j}].id, g[${j}].nota)`)}), así que poner su nota en 0 no cambia el arreglo. ${c('mejor')} devuelve la posición de la mayor nota (con ${c('>')}, el primero en caso de empate).`,
    hint: 'bonifica cambia el arreglo; anula solo cambia una copia.',
    traps: [{ opts: { copyArrays: true }, message: 'Esa sería la salida si el arreglo se copiara al pasarlo. Un arreglo se pasa por su dirección (C, C++) o su referencia (Java): bonifica cambia las notas de main.' }, { opts: { shareStructs: true }, message: 'Esa sería la salida si anula recibiera el elemento mismo. Por valor recibe una copia. (En Java sí lo recibiría, y por eso su listado pasa una copia hecha con new.)' }],
  };
}

export const psFunc: Generator = {
  id: 'ps-func',
  topic: 'structs',
  title: 'Estructuras y funciones',
  description: 'Salida de programas que pasan estructuras a funciones: por valor (una copia: struct Punto p, Punto p) o por referencia (struct Punto *p con p->x en C, Punto &p en C++); en Java la función recibe siempre una referencia y la copia se hace con new. La misma operación por valor y por referencia (normal); funciones que calculan y que modifican, con una copia (intermedio); un arreglo de estructuras compartido y un elemento por valor (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      if (!outOf(b.prog)) continue;
      const traps = b.traps.flatMap(t => { const o = outOf(b.prog, t.opts); return o ? [{ expected: o, message: t.message }] : []; });
      return make(base, b, traps);
    }
  },
};

function make(base: Base, b: Built, traps: { expected: string; message: string }[]) {
  const steps = (res: { calls: Parameters<typeof callsStep>[1] }): Step[] => [
    { text: b.explain },
    callsStep('Llamadas, con el valor de cada estructura al llamar, y lo que se imprime en cada una:', res.calls, { out: true }),
  ];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Por valor, la función trabaja con una copia; por referencia (apuntador en C), con el objeto de quien llama.'],
    steps,
    traps,
  });
}
