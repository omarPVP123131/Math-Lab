// Campos, copias y referencias: en C y C++ asignar una estructura copia sus campos (struct Punto b = a); un
// apuntador (struct Punto *r = &a, con r->x) o una referencia de C++ (Punto &r = a) son otro nombre para el
// mismo objeto. En Java todo objeto se maneja por referencia: Punto r = a no copia, y la copia se escribe
// new Punto(a.x, a.y). Nivel normal: copiar y modificar la copia (declarada o asignada después). Nivel intermedio: una
// copia y un apuntador o referencia al mismo objeto. Nivel difícil: lo mismo con elementos de un arreglo de
// estructuras.
// Trampas: la copia tomada por objeto compartido y el apuntador o referencia tomado por copia.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { fld, fset, fstep, obj, optr, print, salias, sarr, scopy, sdecl, v, decl, type Program, type Stmt, type StructDef } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { ALUMNO, HORA, PUNTO, RECT, aliasTrap, copyTrap, fieldsText, k, loop, objStep, outOf } from './lib';

interface Built { prog: Program; d: StructDef; explain: string; hint: string; copy: boolean; alias: boolean; target?: string }
const show = (name: string, d: StructDef, ptr = false): (string | ReturnType<typeof fld>)[] =>
  d.fields.flatMap((f, i) => [`${i ? ', ' : `${name}: `}${f} = `, fld(ptr ? optr(name) : name, f)]);

function level1(r: Rng): Built {
  const d = r.pick([PUNTO, RECT, HORA]);
  const [f0, f1] = d.fields;
  const a0 = r.int(1, 9), a1 = r.int(1, 9), b0 = r.int(10, 20), b1 = r.int(10, 20), s = r.int(2, 6), m = r.int(2, 3);
  const later = r.bool();
  const main: Stmt[] = later
    ? [sdecl(d.name, 'a', [k(a0), k(a1)]), sdecl(d.name, 'b', [k(b0), k(b1)]), scopy(d.name, 'b', 'a', false), fset('a', f0, k(s), '+='), fset('b', f1, k(m), '*='), print(true, ...show('a', d)), print(true, ...show('b', d))]
    : [sdecl(d.name, 'a', [k(a0), k(a1)]), scopy(d.name, 'b', 'a'), fset('b', f0, k(s), '+='), fset('a', f1, k(m), '*='), print(true, ...show('a', d)), print(true, ...show('b', d))];
  return {
    prog: { structs: [d], funcs: [], main }, d, copy: true, alias: false,
    explain: `${c(later ? 'b = a;' : `struct ${d.name} b = a;`)} copia los dos campos de ${c('a')} en ${c('b')}${later ? ' (los valores que tenía b se pierden)' : ''}. Desde ahí son objetos independientes: cambiar uno no cambia el otro.`,
    hint: 'Después de la copia, cada cambio afecta solo al objeto que se nombra.',
  };
}

function level2(r: Rng): Built {
  const d = r.pick([PUNTO, RECT, HORA]);
  const [f0, f1] = d.fields;
  const a0 = r.int(1, 9), a1 = r.int(1, 9), s = r.int(2, 6), t = r.int(1, 5), m = r.int(2, 3);
  const main: Stmt[] = [
    sdecl(d.name, 'a', [k(a0), k(a1)]),
    scopy(d.name, 'b', 'a'),
    salias(d.name, 'r', 'a'),
    fset(optr('r'), f0, k(s), '+='),
    fset('b', f1, k(m), '*='),
    fset('a', f1, k(t), '-='),
    fset('b', f0, fld(optr('r'), f0)),
    print(true, ...show('a', d)), print(true, ...show('b', d)), print(true, ...show('r', d, true)),
  ];
  return {
    prog: { structs: [d], funcs: [], main }, d, copy: true, alias: true,
    explain: `${c('b')} es una copia de ${c('a')}; ${c('r')} no es un objeto nuevo: es un apuntador a ${c('a')} en C (${c(`r->${f0}`)}), una referencia en C++ (${c(`${d.name} &r = a;`)}) y, en Java, otra variable que se refiere al mismo objeto (${c(`${d.name} r = a;`)}). Lo que se cambia por ${c('r')} cambia ${c('a')}, y ${c('r')} siempre muestra lo mismo que ${c('a')}.`,
    hint: 'Hay dos objetos, a y b; r es otro nombre de a.',
  };
}

function level3(r: Rng): Built {
  const d = ALUMNO;
  const notas = [r.int(50, 90), r.int(50, 90), r.int(50, 90)];
  const i = r.int(0, 2), j = r.pick([0, 1, 2].filter(x => x !== i)), q = r.pick([0, 1, 2].filter(x => x !== j));
  const s = r.int(5, 10), w = r.int(1, 5);
  const main: Stmt[] = [
    sarr(d.name, 'g', [[101, notas[0]], [102, notas[1]], [103, notas[2]]]), decl('int', ['n', k(3)]),
    scopy(d.name, 't', obj('g', k(i))),
    fset('t', 'nota', k(s), '+='),
    salias(d.name, 'r', obj('g', k(j))),
    fset(optr('r'), 'nota', k(w), '+='),
    scopy(d.name, obj('g', k(q)), 't', false),
    fset('t', 'nota', k(0)),
    fstep(optr('r'), 'nota'),
    loop('i', k(0), '<', v('n'), [print(true, fld(obj('g', v('i')), 'id'), ' ', fld(obj('g', v('i')), 'nota'))]),
    print(true, 't: ', fld('t', 'id'), ' ', fld('t', 'nota')),
  ];
  return {
    prog: { structs: [d], funcs: [], main }, d, copy: true, alias: true, target: `g[${j}]`,
    explain: `${c(`struct Alumno t = g[${i}];`)} copia el elemento ${i}: cambiar ${c('t')} no cambia el arreglo. ${c('r')} se refiere al elemento ${j} mismo (en C, ${c(`struct Alumno *r = &g[${j}];`)}; en C++, ${c(`Alumno &r = g[${j}];`)}; en Java, ${c(`Alumno r = g[${j}];`)}): los dos cambios a ${c('r->nota')} cambian ${c(`g[${j}]`)}. ${c(`g[${q}] = t;`)} copia ${c('t')} (con su nota aumentada) en el elemento ${q}; poner después ${c('t.nota = 0')} ya no afecta al arreglo.`,
    hint: 'Una copia es independiente desde el momento en que se hace; r es otro nombre del elemento.',
  };
}

export const psCopy: Generator = {
  id: 'ps-copy',
  topic: 'structs',
  title: 'Campos, copias y referencias',
  description: 'Salida de programas con estructuras: en C y C++ asignar una estructura copia sus campos, mientras que un apuntador (struct Punto *r = &a) o una referencia (Punto &r = a) dan otro nombre al mismo objeto; en Java los objetos siempre se manejan por referencia y la copia se hace con new. Copiar y modificar la copia (normal); una copia y una referencia al mismo objeto (intermedio); copias y referencias a elementos de un arreglo de estructuras (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      if (!outOf(b.prog)) continue;
      const traps: { expected: string; message: string }[] = [];
      if (b.copy) { const t = outOf(b.prog, { shareStructs: true }); if (t) traps.push({ expected: t, message: copyTrap(b.d.name) }); }
      if (b.alias) { const t = outOf(b.prog, { copyStructs: true }); if (t) traps.push({ expected: t, message: aliasTrap(b.d.name, b.target) }); }
      return make(base, b, traps);
    }
  },
};

function make(base: Base, b: Built, traps: { expected: string; message: string }[]) {
  const steps = (res: { mem: Parameters<typeof objStep>[2] }): Step[] => [
    { text: b.explain },
    objStep(`Objetos después de cada instrucción, cada uno como ${fieldsText(b.d)} (→ indica a qué objeto se refiere un apuntador o referencia):`, b.prog.main, res.mem),
  ];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'En C y C++, struct b = a copia los campos; un apuntador o una referencia no copia nada. En Java, solo new crea un objeto.'],
    steps,
    traps,
  });
}
