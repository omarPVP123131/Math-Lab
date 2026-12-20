// Programación 3 (0.74.0): clases abstractas e interfaces. El intérprete (no se crean objetos de una interfaz, de una
// clase abstracta ni de una hija a la que le falta un método; la nieta que lo completa sí), los listados (virtual
// puro en C++, interface/abstract en Java, ABC en Python, trait en Rust) y los tres generadores: respuestas
// coherentes, listados en ASCII, la opción correcta de ab-can y el error de ab-errors.
import { bin, decl, fld, fn, fset, isAbstract, listingOf, mcall, missingAbs, obj, ObjError, oself, oset, osuper, mexec, print, rarr, relem, ret, rref, run, sref, type Program, type Stmt, type StructDef } from '../src/domain/programming/lang';
import { k, loop } from '../src/domain/programming/structs/lib';
import { GENERATORS, makeExercise } from '../src/domain/registry';
import { AREA_TOPICS, AREA_UNITS, AREA_LABEL, AREA_SLUG, type Difficulty } from '../src/domain/types';
import { _test } from '../src/domain/prog3/abstract';
import { emitRust, NoRust } from '../src/domain/programming/rust';
import { emitPython } from '../src/domain/programming/python';

let fails = 0, checks = 0;
const ok = (c: unknown, name: string, detail?: unknown) => { checks++; if (!c) { fails++; console.log('FALLO', name, detail === undefined ? '' : JSON.stringify(detail, (_, x) => typeof x === 'bigint' ? String(x) : x)); } };
const N = Number(process.env.N ?? 30);
const v = (name: string) => ({ k: 'var', name } as const);

// ── La materia ──
ok(AREA_LABEL.prog3 === 'Programación 3' && AREA_SLUG.prog3 === 'programacion-3', 'nombre y dirección de Programación 3');
ok(JSON.stringify(AREA_TOPICS.prog3) === JSON.stringify(['abstract']), 'temas de Programación 3');
ok(AREA_UNITS.prog3.flatMap(u => u.topics).join() === AREA_TOPICS.prog3.join(), 'las unidades cubren los temas');
ok(GENERATORS.filter(g => AREA_TOPICS.prog3.includes(g.topic)).map(g => g.id).join() === 'ab-trace,ab-can,ab-errors', 'tipos de Programación 3 en orden');

// ── Intérprete ──
const S = oself('f');
const fig: StructDef = { name: 'Figura', fields: [], cls: true, iface: true, self: 'f', methods: [{ ...fn('area', 'int', [], []), abs: true }, { ...fn('perimetro', 'int', [], []), abs: true }] };
const cua: StructDef = { name: 'Cuadrado', base: 'Figura', fields: ['lado'], cls: true, self: 'f', priv: true,
  ctor: fn('Cuadrado', 'void', [['int', 'lado']], [fset(S, 'lado', v('lado'))]),
  methods: [fn('area', 'int', [], [ret(bin('*', fld(S, 'lado'), fld(S, 'lado')))]), fn('perimetro', 'int', [], [ret(bin('*', k(4), fld(S, 'lado')))])] };
const rec: StructDef = { name: 'Rectangulo', base: 'Figura', fields: ['ancho', 'alto'], cls: true, self: 'f', priv: true,
  ctor: fn('Rectangulo', 'void', [['int', 'ancho'], ['int', 'alto']], [fset(S, 'ancho', v('ancho')), fset(S, 'alto', v('alto'))]),
  methods: [fn('area', 'int', [], [ret(bin('*', fld(S, 'ancho'), fld(S, 'alto')))]), fn('perimetro', 'int', [], [ret(bin('*', k(2), bin('+', fld(S, 'ancho'), fld(S, 'alto'))))])] };
const muestra = fn('muestra', 'void', [['S&', 'x', 'Figura']], [print(true, 'area = ', mcall({ obj: 'x', via: 'ptr' }, 'area'))]);
const figMain: Stmt[] = [
  { k: 'onew', st: 'Cuadrado', name: 'a', args: [k(3)] } as Stmt,
  { k: 'onew', st: 'Rectangulo', name: 'b', args: [k(2), k(5)] } as Stmt,
  { k: 'exec', f: 'muestra', args: [sref(obj('a'))] } as Stmt,
  oset('Figura', 'p', 'b'), print(true, 'p: ', mcall(rref('p'), 'perimetro')),
  rarr('Figura', 'fs', ['b', 'a']), decl('int', ['t', k(0)]),
  loop('i', k(0), '<', k(2), [{ k: 'set', name: 't', op: '+=', e: mcall(relem('fs', v('i')), 'area') } as Stmt]),
  print(true, 't = ', v('t')),
];
const figP: Program = { structs: [fig, cua, rec], funcs: [muestra], main: figMain };
{
  ok(run(figP).out === 'area = 9\np: 14\nt = 19\n', 'la interfaz con dos clases', run(figP).out);
  const M = new Map(figP.structs!.map(d => [d.name, d]));
  ok(isAbstract('Figura', M) && !isAbstract('Cuadrado', M), 'la interfaz es abstracta; la clase que la implementa, no');
  const errOf = (p: Program) => { try { run(p); return null; } catch (e) { return e instanceof ObjError ? `${e.kind}: ${e.message}` : `otro: ${(e as Error).message}`; } };
  const e1 = errOf({ ...figP, main: [{ k: 'onew', st: 'Figura', name: 'a', args: [] } as Stmt] });
  ok(e1?.startsWith('abstract') && /interfaz/.test(e1), 'no se crean objetos de una interfaz', e1);
  const half = { ...cua, methods: cua.methods!.filter(m => m.name !== 'perimetro') };
  const M2 = new Map([fig, half].map(d => [d.name, d]));
  ok(missingAbs('Cuadrado', M2).join() === 'perimetro', 'a la hija le falta perimetro');
  const e2 = errOf({ structs: [fig, half], funcs: [], main: [{ k: 'onew', st: 'Cuadrado', name: 'a', args: [k(2)] } as Stmt] });
  ok(e2?.startsWith('abstract') && /perimetro/.test(e2), 'no se crean objetos de una hija incompleta', e2);
  // La nieta que completa a la hija.
  const halfP = { ...half, prot: true, priv: undefined };
  const nieta: StructDef = { name: 'Baldosa', base: 'Cuadrado', fields: ['lado'], cls: true, self: 'f', priv: true,
    ctor: fn('Baldosa', 'void', [['int', 'lado']], [mexec(osuper('Cuadrado'), 'Cuadrado', v('lado'))]), methods: [fn('perimetro', 'int', [], [ret(bin('*', k(4), fld(S, 'lado'))) ])] };
  const pn: Program = { structs: [fig, halfP, nieta], funcs: [], main: [{ k: 'onew', st: 'Baldosa', name: 'a', args: [k(2)] } as Stmt, print(true, mcall(obj('a'), 'area'), ' ', mcall(obj('a'), 'perimetro'))] };
  ok(run(pn).out === '4 8\n', 'la nieta completa a la hija', errOf(pn));
}

// ── Listados ──
{
  const l = listingOf(figP);
  ok(l.cpp.includes('virtual int area() = 0;') && l.cpp.includes('class Cuadrado : public Figura') && l.cpp.includes('int area() override'), 'C++: virtual puro y override');
  ok(l.cpp.includes('Figura *fs[] = {&b, &a};') && l.cpp.includes('void muestra(Figura &x)'), 'C++: arreglo y parámetro de la interfaz');
  ok(l.java!.includes('interface Figura {') && l.java!.includes('    int area();') && l.java!.includes('class Cuadrado implements Figura') && l.java!.includes('@Override'), 'Java: interface e implements', l.java);
  ok(l.py!.startsWith('from abc import ABC, abstractmethod') && l.py!.includes('class Figura(ABC):') && l.py!.includes('    @abstractmethod\n    def area(self):\n        pass'), 'Python: ABC y abstractmethod', l.py);
  ok(!/[^\x00-\x7f]/.test(l.py!) && !/[^\x00-\x7f]/.test(l.java!), 'listados en ASCII');
  const rs = emitRust(figP);
  ok(rs.includes('trait Figura {') && rs.includes('    fn area(&self) -> i32;') && rs.includes('impl Figura for Cuadrado {'), 'Rust: trait e impl', rs);
  ok(rs.includes('fn muestra(x: &dyn Figura)') && rs.includes('let p: &dyn Figura = &b;') && rs.includes('let fs: [&dyn Figura; 2] = [&b, &a];'), 'Rust: &dyn Figura', rs);
  // Clase abstracta con atributos: Java abstract class, sin versión en Rust.
  const E = oself('e');
  const emp: StructDef = { name: 'Empleado', fields: ['horas'], cls: true, self: 'e', prot: true, ctor: fn('Empleado', 'void', [['int', 'horas']], [fset(E, 'horas', v('horas'))]),
    methods: [{ ...fn('pago', 'int', [], []), abs: true }, fn('cobra', 'int', [], [decl('int', ['p', mcall(E, 'pago')]), fset(E, 'horas', k(0)), ret(v('p'))])] };
  const ph: StructDef = { name: 'PorHora', base: 'Empleado', fields: ['horas', 'tarifa'], cls: true, self: 'e', priv: true,
    ctor: fn('PorHora', 'void', [['int', 'horas'], ['int', 'tarifa']], [mexec(osuper('Empleado'), 'Empleado', v('horas')), fset(E, 'tarifa', v('tarifa'))]),
    methods: [fn('pago', 'int', [], [ret(bin('*', fld(E, 'horas'), fld(E, 'tarifa')))])] };
  const ep: Program = { structs: [emp, ph], funcs: [], main: [{ k: 'onew', st: 'PorHora', name: 'b', args: [k(3), k(50)] } as Stmt, print(true, mcall(obj('b'), 'cobra'), ' ', mcall(obj('b'), 'cobra'))] };
  ok(run(ep).out === '150 0\n', 'el método normal de la base llama al abstracto', run(ep).out);
  const le = listingOf(ep);
  ok(le.java!.includes('abstract class Empleado {') && le.java!.includes('public abstract int pago();') && le.java!.includes('class PorHora extends Empleado'), 'Java: abstract class', le.java);
  ok(le.cpp.includes('virtual int pago() = 0;'), 'C++: pago virtual puro');
  let why = '';
  try { emitRust(ep); } catch (e) { if (e instanceof NoRust) why = e.message; }
  ok(/clases abstractas/.test(why), 'Rust explica que no hay clases abstractas', why);
  const py = emitPython(ep);
  ok(py.includes('class Empleado(ABC):') && py.includes('class PorHora(Empleado):'), 'Python: la base hereda de ABC, la hija de la base', py);
}

// ── Generadores ──
const { FAMS, baseDef, kidDef } = _test;
for (const F of FAMS) {
  const M = new Map([baseDef(F), ...F.kids.map(K => kidDef(F, K))].map(d => [d.name, d]));
  ok(isAbstract(F.base, M) && F.kids.every(K => !isAbstract(K.st, M)), `${F.base}: base abstracta, hijas concretas`);
  ok(F.kids.every(K => F.abs.every(a => isAbstract(K.st, new Map([baseDef(F), kidDef(F, K, { drop: a.name })].map(d => [d.name, d]))))), `${F.base}: sin un método, la hija es abstracta`);
}
for (const id of ['ab-trace', 'ab-can', 'ab-errors']) {
  for (const d of [1, 2, 3, 4] as Difficulty[]) for (let s = 1; s <= N; s++) {
    const ex = makeExercise(id, d, s);
    const tag = `${id}/${d}/${s}`;
    ok(ex.code && ex.code.noC && ex.code.c === ex.code.cpp, `${tag}: la pestaña de C explica y muestra C++`);
    for (const l of ['cpp', 'java', 'py', 'rs'] as const) ok(!/[^\x00-\x7f]/.test(ex.code?.[l] ?? ''), `${tag}: ${l} en ASCII`);
    ok(ex.code?.rs !== undefined || !!ex.code?.noRs, `${tag}: Rust o su explicación`);
    if (ex.answer.kind === 'choice') {
      const a = ex.answer;
      ok(a.options.length === 4 && new Set(a.options.map(o => o.label)).size === 4 && a.options.some(o => o.id === a.correct), `${tag}: cuatro opciones distintas y la correcta entre ellas`, a.options);
    }
    if (id === 'ab-trace') ok(ex.answer.kind === 'output' && ex.answer.expected.length > 0, `${tag}: salida`);
  }
}
// ab-can: la respuesta son las clases que crea el main.
for (let s = 1; s <= N; s++) {
  const ex = makeExercise('ab-can', 3, s);
  if (ex.answer.kind !== 'choice') continue;
  const a = ex.answer;
  const right = a.options.find(o => o.id === a.correct)!.label.replace(/`/g, '').split(', ');
  const made = [...ex.code!.cpp.matchAll(/^ {4}(\w+) [a-d]\(/gm)].map(m => m[1]);
  ok(right.join() === made.join(), `ab-can/3/${s}: la opción correcta son las clases de las que main crea objetos`, { right, made });
}
// ab-errors: con error, el programa se detiene al crear el objeto; sin error, imprime lo esperado.
const kinds = new Set<string>();
for (let s = 1; s <= N * 2; s++) {
  const ex = makeExercise('ab-errors', 1 + (s % 4) as Difficulty, s);
  if (ex.answer.kind !== 'choice') continue;
  const a = ex.answer;
  const label = a.options.find(o => o.id === a.correct)!.label;
  kinds.add(label.startsWith('Crea') ? 'Crea' : label.split(' ').slice(0, 5).join(' '));
  ok(label.startsWith('No tiene errores') ? ex.steps.length > 0 : ex.steps.some(st => st.code), `ab-errors/${s}: el programa corregido en la solución`);
}
ok(kinds.size === 4, 'ab-errors: aparecen los cuatro casos', [...kinds]);

console.log(`prog3: ${checks - fails}/${checks} comprobaciones`);
if (fails) process.exit(1);
