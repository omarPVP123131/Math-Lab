// Programación 3 (0.74.0): clases abstractas e interfaces. El intérprete (no se crean objetos de una interfaz, de una
// clase abstracta ni de una hija a la que le falta un método; la nieta que lo completa sí), los listados (virtual
// puro en C++, interface/abstract en Java, ABC en Python, trait en Rust) y los tres generadores: respuestas
// coherentes, listados en ASCII, la opción correcta de ab-can y el error de ab-errors.
// Excepciones (0.75.0): throw / try / catch / finally en el intérprete (el primer catch que coincide, la herencia, volver a
// lanzar, la excepción que nadie atrapa), los listados de C++, Java y Python, Rust que lo explica, el rastreo y los
// generadores ex-trace, ex-catch y ex-errors.
// Genéricos (0.76.0): funciones con el parámetro de tipo T en el intérprete (T toma el tipo de los argumentos; dos tipos
// no compilan), los listados (template, <T extends Comparable<T>> con compareTo, Python sin tipos, Rust con PartialOrd),
// los double que se imprimen y los generadores gn-trace, gn-type y gn-inst.
// Listas (0.77.0): vector / ArrayList / list / Vec en el intérprete (insertar y quitar recorren a los demás, la posición
// que no existe detiene el programa y ningún catch la atrapa, no se cambia una lista mientras se recorre, Integer == Integer
// en Java), los cuatro listados, el paso a paso y los generadores li-trace, li-final y li-errors.
// Mapas y conjuntos (0.78.0): map / TreeMap / dict / BTreeMap y set / TreeSet / set / BTreeSet en el intérprete (claves
// únicas, se recorren de menor a mayor, la clave que no está detiene el programa, no se cambian mientras se recorren),
// las trampas (orden de llegada, repetidos, no reemplazar, contar en 1), los listados y co-trace, co-final y co-errors.
// Complejidad (0.80.0): la interpolación de T(n), el orden de cada plantilla de cx-order medido con el intérprete (cómo
// crece lo que regresa la función al duplicar n), las respuestas de cx-time rehechas aparte y los generadores cx-count,
// cx-order y cx-time.
// Tablas hash (0.81.0): un simulador aparte (h(k) = k mod m; sondeo lineal, cuadrático y doble hash; encadenamiento)
// rehace la salida de ht-trace desde el listado y las respuestas de ht-place y ht-cost desde el enunciado; cada nivel
// tiene sus casos (una colisión, vuelta a la casilla 0, buscar, cuadrático y doble hash, rehash).
// Montículos (0.82.0): un simulador aparte (subir, bajar por el hijo que gana, sacar la raíz, construir de abajo hacia
// arriba, heapsort) rehace la salida de pq-trace desde el listado de Python y las respuestas de pq-place y pq-cost desde
// el enunciado; cada nivel tiene sus casos (de mínimos y de máximos, insertar, sacar, construir, heapsort).
// Grafos (0.83.0): un simulador aparte (vecinos por fila, DFS recursivo, BFS con cola, distancias, componentes y Dijkstra,
// todos con los vecinos de menor a mayor) rehace la salida de gf-trace desde el listado de Python y las respuestas de
// gf-repr y gf-search desde el enunciado; cada nivel tiene sus casos y el grafo dibujado con o sin flechas.
// Ordenamientos avanzados (0.84.0): un simulador aparte (mezcla, mergesort recursivo y de abajo hacia arriba, quicksort
// con el pivote del centro y con el último, conteo y radix con ordenamientos estables de JavaScript) rehace la salida de
// so-trace desde el listado de Python y las respuestas de so-step y so-cost desde el enunciado; cada nivel tiene su caso.
// Patrón observador (0.85.0): una lista de referencias a objetos de la interfaz en el intérprete y en los listados; un
// simulador aparte rehace desde el listado de Python la salida de ob-trace, las cuentas de ob-count y la salida con error
// de ob-errors (los errores de tipos no compilan y no tienen Python); cada nivel tiene su caso.
// Patrones de diseño (0.79.0): estrategia (un atributo que se refiere a un objeto de la interfaz, cambia) y fábrica (una
// función que regresa un objeto nuevo como la interfaz) en el intérprete y en los cinco listados, y pt-trace, pt-which y
// pt-errors (el programa con error falla en el intérprete y el bueno no; Python sin los errores de tipos).
import { bin, decl, fld, fn, fset, isAbstract, listingOf, mcall, missingAbs, obj, ObjError, oself, oset, osuper, mexec, print, rarr, relem, ret, rref, run, sref, type Program, type Stmt, type StructDef } from '../src/domain/programming/lang';
import { k, loop } from '../src/domain/programming/structs/lib';
import { GENERATORS, makeExercise } from '../src/domain/registry';
import { AREA_TOPICS, AREA_UNITS, AREA_LABEL, AREA_SLUG, type Difficulty } from '../src/domain/types';
import { _test } from '../src/domain/prog3/abstract';
import { at, call, ctch, InvalidProgram, pexc, rethrow, set, thr, tryS, Uncaught, type ExcDef } from '../src/domain/programming/lang';
import { iff } from '../src/domain/programming/structs/lib';
import { NO_EXC } from '../src/domain/programming/rust';
import { traceOf } from '../src/domain/programming/stepper';
import { emitRust, NoRust } from '../src/domain/programming/rust';
import { emitPython } from '../src/domain/programming/python';
import { ch, dbl, dblOut, programOf, type Expr } from '../src/domain/programming/lang';
import { _test as _gn } from '../src/domain/prog3/generics';
import { Q } from '../src/core/numbers/rational';
import { ladd, ldel, lfor, lget, list, lput, lsize, RANGE } from '../src/domain/programming/lang';
import { _test as _li } from '../src/domain/prog3/lists';
import { cadd, cdel, cfor, chas, cnew, csize, ddel, dfor, dget, dhas, dinc, dnew, dput, dsize } from '../src/domain/programming/lang';
import { _test as _mp } from '../src/domain/prog3/maps';
import { _test as _pt } from '../src/domain/prog3/patterns';
import { Rng } from '../src/domain/rng';
import { _test as _gf } from '../src/domain/prog3/graph';
import { _test as _so } from '../src/domain/prog3/advsort';
import { _test as _ob } from '../src/domain/prog3/observer';
import { TypeMismatch } from '../src/domain/programming/lang';
import { _test as _cx, CLASSES, type Cls } from '../src/domain/prog3/complexity';
import { _test as _ht } from '../src/domain/prog3/hash';
import { _test as _pq } from '../src/domain/prog3/heap';

let fails = 0, checks = 0;
const ok = (c: unknown, name: string, detail?: unknown) => { checks++; if (!c) { fails++; console.log('FALLO', name, detail === undefined ? '' : JSON.stringify(detail, (_, x) => typeof x === 'bigint' ? String(x) : x)); } };
const N = Number(process.env.N ?? 30);
const v = (name: string) => ({ k: 'var', name } as const);

// ── La materia ──
ok(AREA_LABEL.prog3 === 'Programación 3' && AREA_SLUG.prog3 === 'programacion-3', 'nombre y dirección de Programación 3');
ok(JSON.stringify(AREA_TOPICS.prog3) === JSON.stringify(['abstract', 'exceptions', 'generics', 'lists', 'maps', 'patterns', 'observer', 'complexity', 'hashing', 'heaps', 'graphs', 'advsort']), 'temas de Programación 3');
ok(AREA_UNITS.prog3.flatMap(u => u.topics).join() === AREA_TOPICS.prog3.join(), 'las unidades cubren los temas');
ok(GENERATORS.filter(g => AREA_TOPICS.prog3.includes(g.topic)).map(g => g.id).join() === 'ab-trace,ab-can,ab-errors,ex-trace,ex-catch,ex-errors,gn-trace,gn-type,gn-inst,li-trace,li-final,li-errors,co-trace,co-final,co-errors,pt-trace,pt-which,pt-errors,ob-trace,ob-count,ob-errors,cx-count,cx-order,cx-time,ht-trace,ht-place,ht-cost,pq-trace,pq-place,pq-cost,gf-trace,gf-repr,gf-search,so-trace,so-step,so-cost', 'tipos de Programación 3 en orden');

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

// ── Excepciones (0.75.0) ──
{
  const excs: ExcDef[] = [{ name: 'ErrorBanco', msg: 'error en la cuenta' }, { name: 'MontoInvalido', base: 'ErrorBanco', msg: 'monto incorrecto' }, { name: 'SaldoInsuficiente', base: 'ErrorBanco', msg: 'saldo insuficiente' }];
  const retira = fn('retira', 'int', [['int', 's'], ['int', 'm']], [iff(bin('<=', v('m'), k(0)), [thr('MontoInvalido')]), iff(bin('>', v('m'), v('s')), [thr('SaldoInsuficiente')]), ret(bin('-', v('s'), v('m')))]);
  const intenta = fn('intenta', 'int', [['int', 's'], ['int', 'm']], [
    tryS([set('s', call('retira', v('s'), v('m'))), print(true, 'ok ', v('m'))], [ctch('MontoInvalido', [print(true, 'invalido ', v('m'))]), ctch('ErrorBanco', [pexc('se pasa: '), rethrow()])], [print(true, 'fin ', v('m'))]),
    ret(v('s')),
  ]);
  const body = (ms: number[], tail: Stmt[] = []): Program => ({ excs, funcs: [retira, intenta], main: [
    { k: 'arr', name: 'ms', init: ms } as Stmt, decl('int', ['s', k(100)]),
    loop('i', k(0), '<', k(ms.length), [tryS([set('s', call('intenta', v('s'), at('ms', v('i'))))], [ctch(null, [pexc('main: ')])])]),
    print(true, 's = ', v('s')), ...tail,
  ] });
  const P = body([30, -5, 200, 20]);
  const want = 'ok 30\nfin 30\ninvalido -5\nfin -5\nse pasa: saldo insuficiente\nfin 200\nmain: saldo insuficiente\nok 20\nfin 20\ns = 50\n';
  ok(run(P).out === want, 'excepciones: catch de la hija, de la base, throw; y finally', run(P).out);
  const calls = run(P).calls;
  ok(calls.some(r => r.thrown === 'SaldoInsuficiente' && r.f === 'intenta'), 'la tabla de llamadas dice qué excepción lanza cada una', calls);
  // La que nadie atrapa: Uncaught con lo que imprimió antes.
  const U = body([30], [set('s', call('retira', v('s'), k(500))), print(true, 'no llega')]);
  let u: Uncaught | null = null;
  try { run(U); } catch (e) { if (e instanceof Uncaught) u = e; }
  ok(u?.ex === 'SaldoInsuficiente' && u.out === 'ok 30\nfin 30\ns = 70\n', 'la excepción que nadie atrapa detiene el programa', u && { ex: u.ex, out: u.out });
  // Un catch que nunca se usa: inválido, salvo con lateCatch (C++ y Python usan el primero que coincide).
  const late: Program = { excs, funcs: [retira], main: [decl('int', ['s', k(10)]), tryS([set('s', call('retira', v('s'), k(50)))], [ctch('ErrorBanco', [print(true, 'base')]), ctch('SaldoInsuficiente', [print(true, 'hija')])])] };
  let inval = '';
  try { run(late); } catch (e) { if (e instanceof InvalidProgram) inval = e.message; }
  ok(/nunca se usa/.test(inval), 'un catch después del de su base nunca se usa', inval);
  ok(run(late, { lateCatch: true }).out === 'base\n', 'con lateCatch se usa el primero que coincide');
  // Listados.
  const l = listingOf(P);
  ok(l.cpp.includes('class MontoInvalido : public ErrorBanco {') && l.cpp.includes('const char *what() const noexcept override { return "monto incorrecto"; }') && l.cpp.includes('throw SaldoInsuficiente();'), 'C++: clases de excepción y throw', l.cpp);
  ok(l.cpp.includes('} catch (const MontoInvalido &) {') && l.cpp.includes('} catch (const ErrorBanco &e) {') && l.cpp.includes('        throw;') && l.cpp.includes('} catch (...) {') && l.cpp.includes('} catch (const exception &e) {'), 'C++: catch, throw; y el finally con catch (...)', l.cpp);
  ok(l.java!.includes('class ErrorBanco extends RuntimeException {') && l.java!.includes('throw new MontoInvalido();') && l.java!.includes('} finally {') && l.java!.includes('throw e;') && l.java!.includes('} catch (Exception e) {'), 'Java: RuntimeException, throw new, finally', l.java);
  ok(l.py!.includes('class ErrorBanco(Exception):') && l.py!.includes('raise MontoInvalido()') && l.py!.includes('except MontoInvalido:') && l.py!.includes('except ErrorBanco as e:') && l.py!.includes('        raise\n') && l.py!.includes('finally:'), 'Python: Exception, raise, except, finally', l.py);
  ok(!/[^\x00-\x7f]/.test(l.cpp + l.java! + l.py!), 'listados de excepciones en ASCII');
  ok(l.rs === undefined && !!l.noRs?.includes(NO_EXC), 'Rust explica que usa Result', l.noRs);
  // Rastreo: en C++ el finally tiene dos lugares (dentro de catch (...) cuando sale una excepción, y después del try).
  const t = traceOf(l)!;
  const finLines = new Set(t.frames.filter(f => /^Imprime `fin /.test(f.note)).map(f => f.line.cpp));
  const finJava = new Set(t.frames.filter(f => /^Imprime `fin /.test(f.note)).map(f => f.line.java));
  ok(finLines.size === 2 && finJava.size === 1, 'rastreo: el finally en sus dos lugares de C++ y en uno de Java', { cpp: [...finLines], java: [...finJava] });
  ok(t.frames.some(f => /se atrapa aquí/.test(f.note)) && t.frames.some(f => /Se vuelve a lanzar/.test(f.note)), 'rastreo: dónde se atrapa y dónde se vuelve a lanzar');
  const tu = traceOf(listingOf(U))!;
  ok(/Ninguna función atrapó `SaldoInsuficiente`/.test(tu.frames[tu.frames.length - 1].note), 'rastreo: la excepción que nadie atrapa', tu.frames[tu.frames.length - 1].note);
  const flow = t.flows?.cpp?.find(f => f.fn === 'intenta');
  ok(!!flow && JSON.stringify(flow).includes('¿Salió una excepción?'), 'diagrama: el rombo de la excepción que salió');
}
for (const id of ['ex-trace', 'ex-catch', 'ex-errors']) {
  for (const d of [1, 2, 3, 4] as Difficulty[]) for (let s = 1; s <= N; s++) {
    const ex = makeExercise(id, d, s);
    const tag = `${id}/${d}/${s}`;
    ok(ex.code && ex.code.noC && ex.code.c === ex.code.cpp && /excepciones/.test(ex.code.noC), `${tag}: la pestaña de C explica y muestra C++`);
    ok(!!ex.code?.noRs?.includes(NO_EXC), `${tag}: Rust explica Result`);
    for (const l of ['cpp', 'java', 'py'] as const) ok(!/[^\x00-\x7f]/.test(ex.code?.[l] ?? ''), `${tag}: ${l} en ASCII`);
    if (ex.answer.kind === 'choice') {
      const a = ex.answer;
      ok(a.options.length >= 3 && new Set(a.options.map(o => o.label)).size === a.options.length && a.options.some(o => o.id === a.correct), `${tag}: opciones distintas y la correcta entre ellas`, a.options);
    }
    if (id === 'ex-trace') {
      ok(ex.answer.kind === 'output' && ex.answer.expected.length > 0 && (ex.answer.traps ?? []).every(tr => tr.expected !== (ex.answer as { expected: string }).expected), `${tag}: salida y trampas distintas`);
      ok(/throw /.test(ex.code!.cpp) && /try \{/.test(ex.code!.cpp), `${tag}: lanza y atrapa`);
    }
  }
}
// ex-catch: la opción correcta es el catch donde el rastreo dice «se atrapa aquí» (o ninguno, si el programa se detiene).
{
  const seen = new Set<string>();
  for (const d of [1, 2, 3, 4] as Difficulty[]) for (let s = 1; s <= N; s++) {
    const ex = makeExercise('ex-catch', d, s);
    if (ex.answer.kind !== 'choice') continue;
    const a = ex.answer, right = a.options.find(o => o.id === a.correct)!;
    const t = traceOf(ex.code!)!;
    const at = t.frames.find(f => /se atrapa aquí/.test(f.note));
    const stops = /Ninguna función atrapó/.test(t.frames[t.frames.length - 1].note);
    seen.add(stops ? 'ninguno' : /de `procesa`/.test(right.label) ? 'procesa' : 'main');
    if (stops) { ok(right.label.startsWith('Ninguno'), `ex-catch/${d}/${s}: ninguno la atrapa`, right.label); continue; }
    const line = ex.code!.java!.split('\n')[at!.line.java!].trim().replace(/^\} /, '').replace(/ \{$/, '');
    ok(right.label.includes(`\`${line}\``), `ex-catch/${d}/${s}: la opción correcta es el catch del rastreo`, { line, right: right.label });
    ok(right.langLabel?.py !== undefined && right.langLabel.cpp !== undefined, `ex-catch/${d}/${s}: el catch escrito en C++ y Python`);
  }
  ok(seen.size === 3, 'ex-catch: lo atrapa main, procesa o ninguno', [...seen]);
  // (0.86.0) En el normal, los cuatro casos parejos: el primer catch, uno después del de la otra hija, el de la base y
  // el de cualquier excepción (cada uno entre el 15 % y el 35 % de 200 semillas).
  const kinds = new Map<string, number>();
  for (let s = 1; s <= 200; s++) {
    const ex = makeExercise('ex-catch', 2, s);
    const rows = ex.steps[1].table!.rows, at = rows.findIndex(r0 => r0[1] === 'Sí');
    const k0 = /cualquier excepción/.test(rows[at][2]) ? 'any' : /hereda/.test(rows[at][2]) ? 'base' : at === 0 ? 'first' : 'later';
    kinds.set(k0, (kinds.get(k0) ?? 0) + 1);
  }
  ok(['first', 'later', 'base', 'any'].every(k0 => (kinds.get(k0) ?? 0) >= 30 && (kinds.get(k0) ?? 0) <= 70), 'ex-catch/2: los cuatro casos parejos', Object.fromEntries(kinds));
}
// ex-errors: los cuatro casos; con error, el programa corregido en la solución.
{
  const kinds = new Set<string>();
  for (let s = 1; s <= N * 2; s++) {
    const ex = makeExercise('ex-errors', 1 + (s % 4) as Difficulty, s);
    if (ex.answer.kind !== 'choice') continue;
    const a = ex.answer, label = a.options.find(o => o.id === a.correct)!.label;
    kinds.add(label.split(' ').slice(0, 2).join(' '));
    ok(label.startsWith('No tiene errores') ? ex.steps.some(st => st.exec) : ex.steps.some(st => st.code), `ex-errors/${s}: el rastreo o el programa corregido en la solución`);
  }
  ok(kinds.size === 4, 'ex-errors: aparecen los cuatro casos', [...kinds]);
}

// ── Genéricos (0.76.0) ──
{
  const { MAYOR, MAYOR3, MAYOR3M, LIMITA } = _gn;
  const tc = (t: 'int' | 'double' | 'char', f: string, ...args: Expr[]): Expr => ({ k: 'call', f, args, t });
  const P: Program = { funcs: [MAYOR, MAYOR3, LIMITA], main: [
    decl('int', ['n', k(4)]), decl('double', ['x', dbl(5, 2)]), decl('char', ['c', ch('q')]),
    print(true, tc('int', 'mayor', v('n'), k(9))), print(true, tc('double', 'mayor', v('x'), dbl(29, 4))), print(true, tc('char', 'mayor', v('c'), ch('Z'))),
    print(true, tc('char', 'mayorDe3', ch('b'), v('c'), ch('m'))), print(true, tc('double', 'limita', dbl(1, 4), v('x'), dbl(31, 4))),
  ] };
  ok(run(P).out === '9\n7.25\nq\nq\n2.5\n', 'genéricos: T toma int, double y char; variable local de tipo T', run(P).out);
  const P2: Program = { funcs: [MAYOR, MAYOR3M], main: [print(true, tc('double', 'mayorDe3', dbl(3, 2), dbl(11, 4), dbl(9, 4)))] };
  ok(run(P2).out === '2.75\n', 'genéricos: una genérica que llama a otra con su mismo T', run(P2).out);
  const mixed: Program = { funcs: [MAYOR], main: [decl('int', ['n', k(4)]), print(true, tc('int', 'mayor', v('n'), dbl(5, 2)))] };
  let msg = '';
  try { run(mixed); } catch (e) { if (e instanceof InvalidProgram) msg = e.message; }
  ok(/T no puede ser int y double/.test(msg), 'genéricos: argumentos de dos tipos no compilan', msg);
  ok(dblOut(Q.of(29, 4)) === '7.25' && dblOut(Q.of(3)) === null && dblOut(Q.of(1, 10)) === null && dblOut(Q.of(1, 1024)) === null, 'double que se imprime igual en todos los lenguajes');
  const l = listingOf(P);
  ok(l.cpp.includes('template <typename T>\nT mayor(T a, T b) {') && l.cpp.includes('    T m = a;'), 'C++: template y variable de tipo T', l.cpp);
  ok(l.java!.includes('static <T extends Comparable<T>> T mayor(T a, T b) {') && l.java!.includes('if (a.compareTo(b) > 0) {') && l.java!.includes('if (b.compareTo(m) > 0) {'), 'Java: <T extends Comparable<T>> y compareTo', l.java);
  ok(l.py!.includes('def mayor(a, b):') && l.py!.includes('print(mayor(x, 7.25))'), 'Python: sin tipos', l.py);
  ok(l.rs!.includes('fn mayor<T: PartialOrd + Copy>(a: T, b: T) -> T {') && l.rs!.includes('let mut m = a;'), 'Rust: PartialOrd + Copy', l.rs);
  for (const lang of ['cpp', 'java', 'py', 'rs'] as const) ok(!/[^\x00-\x7f]/.test(l[lang] ?? ''), `genéricos: ${lang} en ASCII`);
  // Con dos tipos, Python lo ejecuta y Rust muestra el listado (que no compila).
  const lm = listingOf(mixed);
  ok(lm.py !== undefined && lm.rs !== undefined, 'genéricos: con dos tipos hay versiones en Python y en Rust', { noPy: lm.noPy, noRs: lm.noRs });
  const t = traceOf(l)!;
  ok(t.frames.length > 5 && t.frames.some(f => /mayorDe3/.test(JSON.stringify(f))), 'rastreo paso a paso de las funciones genéricas');
}
for (const id of ['gn-trace', 'gn-type', 'gn-inst']) {
  const answers = new Set<string>();
  for (const d of [1, 2, 3, 4] as Difficulty[]) for (let s = 1; s <= N; s++) {
    const ex = makeExercise(id, d, s);
    const tag = `${id}/${d}/${s}`;
    ok(ex.code && ex.code.noC && ex.code.c === ex.code.cpp && /genéricas/.test(ex.code.noC), `${tag}: la pestaña de C explica y muestra C++`);
    ok(ex.code?.py !== undefined && ex.code?.rs !== undefined, `${tag}: versiones en Python y Rust`, { noPy: ex.code?.noPy, noRs: ex.code?.noRs });
    ok(/template <typename T>/.test(ex.code!.cpp), `${tag}: una función genérica`);
    for (const l of ['cpp', 'java', 'py', 'rs'] as const) ok(!/[^\x00-\x7f]/.test(ex.code?.[l] ?? ''), `${tag}: ${l} en ASCII`);
    ok(!/mayor\((\w+), \1\)/.test(ex.code!.cpp), `${tag}: sin argumentos repetidos`);
    if (ex.answer.kind === 'choice') {
      const a = ex.answer, right = a.options.find(o => o.id === a.correct)!;
      ok(a.options.length === 4 && new Set(a.options.map(o => o.label)).size === 4 && !!right, `${tag}: cuatro opciones distintas y la correcta entre ellas`, a.options);
      answers.add(right.label.slice(0, 12));
      if (id === 'gn-type') {
        const st = ex.steps.find(x => x.code)!;
        let out = '', err = '';
        try { out = run(programOf(st.code!)!.prog).out; } catch (e) { err = (e as Error).message; }
        if (right.label.startsWith('No compila')) ok(/T no puede ser/.test(err), `${tag}: con dos tipos, el intérprete rechaza la llamada`, err);
        else ok(out !== '' && !err, `${tag}: la llamada agregada se ejecuta`, err);
      }
      if (id === 'gn-inst') {
        const types = new Set(run(programOf(ex.code!)!.prog).calls.filter(r => r.f === 'mayor').map(r => (r.args[0] as { t: string }).t));
        ok(right.label.startsWith(`${types.size}: `) && [...types].every(tt => right.label.includes(`mayor<${tt}>`)), `${tag}: la opción correcta son los tipos de T`, { right: right.label, types: [...types] });
      }
    } else ok(ex.answer.kind === 'output' && (ex.answer.traps ?? []).length > 0, `${tag}: salida con trampas`);
  }
  if (id === 'gn-type') ok(answers.size === 4, 'gn-type: int, double, char y no compila', [...answers]);
  if (id === 'gn-inst') ok([...answers].some(x => x.startsWith('1:')) && [...answers].some(x => x.startsWith('3:')), 'gn-inst: una y tres versiones', [...answers]);
}

// ── Listas (0.77.0) ──
{
  const P: Program = { funcs: [], main: [
    list('v', [5, 8, 2]), ladd('v', k(9)), ladd('v', k(7), k(1)), ldel('v', k(3)), lput('v', k(0), bin('+', lget('v', k(0)), k(10))),
    print(true, lsize('v')), lfor('x', 'v', [print(false, v('x'), ' ')]), print(true, ''),
  ] };
  ok(run(P).out === '4\n15 7 8 9 \n', 'listas: agregar, insertar (los demás se recorren), quitar y cambiar', run(P).out);
  const l = listingOf(P);
  ok(l.cpp.includes('#include <vector>') && l.cpp.includes('vector<int> v = {5, 8, 2};') && l.cpp.includes('v.push_back(9);') && l.cpp.includes('v.insert(v.begin() + 1, 7);') && l.cpp.includes('v.erase(v.begin() + 3);') && l.cpp.includes('v.at(0) = v.at(0) + 10;') && l.cpp.includes('for (int x : v) {'), 'C++: vector', l.cpp);
  ok(l.java!.includes('import java.util.ArrayList;') && l.java!.includes('ArrayList<Integer> v = new ArrayList<>(List.of(5, 8, 2));') && l.java!.includes('v.add(1, 7);') && l.java!.includes('v.remove(3);') && l.java!.includes('v.set(0, v.get(0) + 10);'), 'Java: ArrayList<Integer>', l.java);
  ok(l.py!.includes('v = [5, 8, 2]') && l.py!.includes('v.append(9)') && l.py!.includes('v.insert(1, 7)') && l.py!.includes('del v[3]') && l.py!.includes('print(len(v))'), 'Python: list', l.py);
  ok(l.rs!.includes('let mut v: Vec<i32> = vec![5, 8, 2];') && l.rs!.includes('v.push(9);') && l.rs!.includes('v.insert(1, 7);') && l.rs!.includes('v.remove(3);') && l.rs!.includes('for &x in &v {'), 'Rust: Vec<i32>', l.rs);
  for (const lang of ['cpp', 'java', 'py', 'rs'] as const) ok(!/[^\x00-\x7f]/.test(l[lang] ?? ''), `listas: ${lang} en ASCII`);
  // La posición que no existe detiene el programa (ningún catch la atrapa) y lo explica.
  const out: Program = { funcs: [], main: [list('v', [1, 2]), print(true, lget('v', k(0))), print(true, lget('v', k(2))), print(true, 'fin')] };
  let stop: Uncaught | null = null;
  try { run(out); } catch (e) { if (e instanceof Uncaught) stop = e; }
  ok(stop?.ex === RANGE && stop.out === '1\n' && /no existe: la lista tiene 2 elementos/.test(stop.message), 'listas: fuera de rango se detiene', stop?.message);
  const t = traceOf(listingOf(out))!;
  ok(/no existe/.test(JSON.stringify(t.frames[t.frames.length - 1])) && !/Ninguna función atrapó/.test(JSON.stringify(t.frames[t.frames.length - 1])), 'listas: el paso a paso explica por qué se detiene');
  const bad = (p: Program) => { try { run(p); return false; } catch (e) { return e instanceof InvalidProgram; } };
  ok(bad({ funcs: [], main: [list('v', [1, 2]), lfor('x', 'v', [ladd('v', v('x'))])] }), 'listas: no se cambia una lista mientras se recorre');
  ok(bad({ funcs: [], main: [list('v', [1, 2]), ldel('v', k(2))] }), 'listas: quitar una posición que no existe no está definido en C++');
  ok(bad({ funcs: [], main: [list('v', [1, 2]), print(true, bin('==', lget('v', k(0)), lget('v', k(1))))] }), 'listas: Integer == Integer en Java');
  ok(listingOf({ funcs: [], main: [list('v', [1, 2]), lput('v', bin('-', lsize('v'), k(1)), k(5))] }).rs === undefined, 'listas: v[v.len() - 1] = x no compila en Rust');
  // Los modelos de quien se equivoca en li-final.
  const ops = [{ op: 'ins', i: 1, x: 40 }, { op: 'del', i: 2 }] as Parameters<typeof _li.simulate>[1];
  ok(_li.simulate([3, 2, 9], ops, 'ok')!.join() === '3,40,9' && _li.simulate([3, 2, 9], ops, 'noShift')!.join() === '3,40,2' && _li.simulate([3, 2, 9], ops, 'after')!.join() === '3,2,9' && _li.simulate([3, 2, 9], ops, 'byValue')!.join() === '3,40,9', 'li-final: los modelos', ['ok', 'noShift', 'after', 'byValue'].map(m => _li.simulate([3, 2, 9], ops, m as 'ok')));
}
for (const id of ['li-trace', 'li-final', 'li-errors']) {
  const answers = new Set<string>();
  for (const d of [1, 2, 3, 4] as Difficulty[]) for (let s = 1; s <= N; s++) {
    const ex = makeExercise(id, d, s);
    const tag = `${id}/${d}/${s}`;
    ok(ex.code && ex.code.noC && ex.code.c === ex.code.cpp && /listas/.test(ex.code.noC), `${tag}: la pestaña de C explica y muestra C++`);
    ok(ex.code?.py !== undefined && ex.code?.rs !== undefined && ex.code?.java !== undefined, `${tag}: versiones en Java, Python y Rust`, { noPy: ex.code?.noPy, noRs: ex.code?.noRs });
    for (const lang of ['cpp', 'java', 'py', 'rs'] as const) ok(!/[^\x00-\x7f]/.test((ex.code?.[lang] ?? '').replace(/[\x01-\x04][0-9]*[\x01-\x04]/g, '')), `${tag}: ${lang} en ASCII`);
    ok(ex.steps.some(st => st.exec), `${tag}: paso a paso`);
    const a = ex.answer;
    if (id === 'li-trace') { ok(a.kind === 'output' && a.expected === run(programOf(ex.code!)!.prog).out.replace(/\n+$/, ''), `${tag}: la salida es la del intérprete`); continue; }
    if (a.kind !== 'choice') { ok(false, `${tag}: opción múltiple`); continue; }
    ok(new Set(a.options.map(o => o.label)).size === a.options.length, `${tag}: opciones distintas`);
    const right = a.options.find(o => o.id === a.correct)!;
    answers.add(right.label.slice(0, 14));
    if (id === 'li-final') {
      let cells: string[] = [];
      run(programOf(ex.code!)!.prog, { onStep: (e, stack) => { if (e.k === 'run') cells = stack()[0].vars.find(x => x.name === 'v')?.cells ?? cells; } });
      ok(right.label === `\`[${cells.join(', ')}]\``, `${tag}: la opción correcta es la lista que queda`, { right: right.label, cells });
    } else {
      let stops = false;
      try { run(programOf(ex.code!)!.prog); } catch (e) { stops = e instanceof Uncaught; }
      ok(stops === /no existe/.test(right.label), `${tag}: se detiene si y solo si la respuesta es «se sale»`, right.label);
      if (!/^Ninguno/.test(right.label)) ok(ex.steps.some(st => st.code), `${tag}: el programa corregido`);
    }
  }
  if (id === 'li-errors') ok(answers.size === 4, 'li-errors: los cuatro errores', [...answers]);
}

// ── Mapas y conjuntos (0.78.0) ──
{
  const P: Program = { funcs: [], main: [
    cnew('s', [5, 3, 5]), cadd('s', k(1)), cadd('s', k(3)), cdel('s', k(5)), cdel('s', k(8)),
    print(true, csize('s')), iff(chas('s', k(1)), [print(true, 'si')]), cfor('x', 's', [print(false, v('x'), ' ')]), print(true, ''),
    dnew('m'), dput('m', k(7), k(70)), dput('m', k(2), k(20)), dput('m', k(7), k(71)), dinc('m', k(2)), dinc('m', k(4)), ddel('m', k(4)),
    iff(dhas('m', k(2)), [print(true, dget('m', k(2)))]), print(true, dsize('m')), dfor('c', 'n', 'm', [print(true, v('c'), ': ', v('n'))]),
  ] };
  ok(run(P).out === '2\nsi\n1 3 \n21\n2\n2: 21\n7: 71\n', 'mapas y conjuntos: claves únicas, reemplazar, contar y quitar; de menor a mayor', run(P).out);
  ok(run(P, { coll: 'insertion' }).out === '2\nsi\n3 1 \n21\n2\n7: 71\n2: 21\n', 'trampa: en el orden en que se agregaron', run(P, { coll: 'insertion' }).out);
  ok(run(P, { coll: 'list' }).out.startsWith('4\nsi\n3 5 1 3 \n'), 'trampa: el conjunto guarda los repetidos', run(P, { coll: 'list' }).out);
  ok(run(P, { coll: 'keepFirst' }).out.endsWith('7: 70\n') && run(P, { coll: 'incOne' }).out.includes('2: 1\n'), 'trampas: no reemplazar y contar en 1');
  const l = listingOf(P);
  ok(l.cpp.includes('#include <map>') && l.cpp.includes('#include <set>') && l.cpp.includes('set<int> s = {5, 3, 5};') && l.cpp.includes('m[2]++;') && l.cpp.includes('m.at(2)') && l.cpp.includes('m.count(2) > 0') && l.cpp.includes('for (auto [c, n] : m) {'), 'C++: map y set', l.cpp);
  ok(l.java!.includes('import java.util.TreeMap;') && l.java!.includes('TreeSet<Integer> s = new TreeSet<>(List.of(5, 3, 5));') && l.java!.includes('m.put(2, m.getOrDefault(2, 0) + 1);') && l.java!.includes('for (int c : m.keySet()) {') && l.java!.includes('int n = m.get(c);'), 'Java: TreeMap y TreeSet', l.java);
  ok(l.py!.includes('s = {5, 3, 5}') && l.py!.includes('s.discard(8)') && l.py!.includes('for x in sorted(s):') && l.py!.includes('m[2] = m.get(2, 0) + 1') && l.py!.includes('for c, n in sorted(m.items()):') && l.py!.includes('if 2 in m:'), 'Python: dict y set con sorted', l.py);
  ok(l.rs!.includes('use std::collections::{BTreeMap, BTreeSet};') && l.rs!.includes('*m.entry(2).or_insert(0) += 1;') && l.rs!.includes('m.remove(&4);') && l.rs!.includes('for (&c, &n) in &m {') && l.rs!.includes('m[&2]'), 'Rust: BTreeMap y BTreeSet', l.rs);
  for (const lang of ['cpp', 'java', 'py', 'rs'] as const) ok(!/[^\x00-\x7f]/.test((l[lang] ?? '').replace(/[\x01-\x04][0-9]*[\x01-\x04]/g, '')), `mapas: ${lang} en ASCII`);
  // La clave que no está detiene el programa; imprimirla directamente no (Java imprimiría null).
  let stop: Uncaught | null = null;
  try { run({ funcs: [], main: [dnew('m'), dput('m', k(1), k(5)), print(true, 'a'), decl('int', ['z', dget('m', k(3))])] }); } catch (e) { if (e instanceof Uncaught) stop = e; }
  ok(stop?.ex === RANGE && stop.out === 'a\n' && /la clave 3 no está/.test(stop.message), 'mapas: la clave que no está se detiene', stop?.message);
  const bad = (p: Program) => { try { run(p); return false; } catch (e) { return e instanceof InvalidProgram; } };
  ok(bad({ funcs: [], main: [dnew('m'), print(true, dget('m', k(1)))] }), 'mapas: no se imprime directamente una clave que no está (null en Java)');
  ok(bad({ funcs: [], main: [dnew('m'), dput('m', k(1), k(1)), dfor('c', 'n', 'm', [dput('m', k(2), v('n'))])] }), 'mapas: no se cambia un mapa mientras se recorre');
  ok(bad({ funcs: [], main: [dnew('m'), ddel('m', k(1))] }), 'mapas: quitar una clave que no está (KeyError en Python)');
  ok(bad({ funcs: [], main: [cnew('s', [1]), cfor('x', 's', [cadd('s', k(2))])] }), 'conjuntos: no se cambia un conjunto mientras se recorre');
  // Los modelos de co-final.
  const ops = [{ op: 'put', key: 3, x: 10 }, { op: 'put', key: 5, x: 3 }, { op: 'put', key: 3, x: 20 }, { op: 'inc', key: 9 }, { op: 'del', key: 3 }] as Parameters<typeof _mp.simulate>[0];
  const sim = (m: string) => JSON.stringify(_mp.simulate(ops, m as 'ok'));
  ok(sim('ok') === '[[5,3],[9,1]]' && sim('keepFirst') === '[[5,3],[9,1]]' && sim('dupKey') === '[[3,10],[5,3],[9,1]]' && sim('delValue') === '[[3,20],[9,1]]' && sim('incSkip') === '[[5,3]]', 'co-final: los modelos', ['ok', 'keepFirst', 'dupKey', 'delValue', 'incSkip'].map(sim));
}
for (const id of ['co-trace', 'co-final', 'co-errors']) {
  const answers = new Set<string>();
  for (const d of [1, 2, 3, 4] as Difficulty[]) for (let s = 1; s <= N; s++) {
    const ex = makeExercise(id, d, s);
    const tag = `${id}/${d}/${s}`;
    ok(ex.code && ex.code.noC && ex.code.c === ex.code.cpp && /mapas/.test(ex.code.noC), `${tag}: la pestaña de C explica y muestra C++`);
    ok(ex.code?.py !== undefined && ex.code?.rs !== undefined && ex.code?.java !== undefined, `${tag}: versiones en Java, Python y Rust`, { noPy: ex.code?.noPy, noRs: ex.code?.noRs });
    for (const lang of ['cpp', 'java', 'py', 'rs'] as const) ok(!/[^\x00-\x7f]/.test((ex.code?.[lang] ?? '').replace(/[\x01-\x04][0-9]*[\x01-\x04]/g, '')), `${tag}: ${lang} en ASCII`);
    ok(ex.steps.some(st => st.exec), `${tag}: paso a paso`);
    if (id !== 'co-errors') ok(ex.steps.some(st => st.table), `${tag}: tabla de la colección`);
    const a = ex.answer;
    if (id === 'co-trace') {
      ok(a.kind === 'output' && a.expected === run(programOf(ex.code!)!.prog).out.replace(/\n+$/, '') && (a.traps ?? []).length > 0, `${tag}: la salida es la del intérprete, con trampas`);
      continue;
    }
    if (a.kind !== 'choice') { ok(false, `${tag}: opción múltiple`); continue; }
    ok(a.options.length === 4 && new Set(a.options.map(o => o.label)).size === 4, `${tag}: cuatro opciones distintas`);
    const right = a.options.find(o => o.id === a.correct)!;
    answers.add(right.label.slice(0, 14));
    if (id === 'co-final') {
      let text = '';
      run(programOf(ex.code!)!.prog, { onStep: (e, stack) => { if (e.k === 'run') text = stack()[0].vars.find(x => x.name === 'm')?.text ?? text; } });
      ok(right.label === `\`${text}\``, `${tag}: la opción correcta es el mapa que queda`, { right: right.label, text });
    } else {
      let stops = false;
      try { run(programOf(ex.code!)!.prog); } catch (e) { stops = e instanceof Uncaught; }
      ok(stops === /todavía no está/.test(right.label), `${tag}: se detiene si y solo si la respuesta es «lee una clave que no está»`, right.label);
      if (!/^Ninguno/.test(right.label)) ok(ex.steps.some(st => st.code), `${tag}: el programa corregido`);
    }
  }
  if (id === 'co-errors') ok(answers.size === 4, 'co-errors: los cuatro errores', [...answers]);
}

// ── Patrones de diseño (0.79.0) ──
{
  const F = _pt.FAMS[0];
  const tries = (f: () => unknown) => { try { f(); return null; } catch (e) { return e; } };
  // Una escena de cada clase, con el programa bueno y los que tienen error.
  for (const kind of ['strategy', 'factory', 'both'] as const) {
    let sc: ReturnType<typeof _pt.scene> | null = null;
    for (let s = 1; s < 50 && !sc; s++) sc = _pt.scene(new Rng(s), F, kind, { n: 2, calls: 2, sets: 1 }) ?? null;
    if (!sc) { ok(false, `patrones: escena ${kind}`); continue; }
    const good = _pt.progOf(sc);
    ok(tries(() => run(good)) === null, `patrones ${kind}: el programa bueno corre`);
    const l = listingOf(good);
    ok(l.cpp && l.java && !l.noPy && !l.noRs, `patrones ${kind}: listados en C++, Java, Python y Rust`, { noPy: l.noPy, noRs: l.noRs });
    if (kind !== 'factory') {
      const e = tries(() => run(_pt.progOf(sc!, { noSet: true })));
      ok(e instanceof ObjError && e.kind === 'unset', `patrones ${kind}: usar la estrategia antes de guardarla`, String(e));
      ok(/class Caja|class Paqueteria/.test(l.cpp) && /->/.test(l.cpp) && /&'a dyn/.test(l.rs ?? ''), `patrones ${kind}: atributo apuntador en C++ y &'a dyn en Rust`);
    }
    if (kind !== 'strategy') {
      ok(/delete \w+;/.test(l.cpp) && /virtual ~\w+\(\) \{\}/.test(l.cpp) && /Box<dyn \w+>/.test(l.rs ?? ''), `patrones ${kind}: delete y destructor virtual en C++, Box<dyn> en Rust`);
      const e = tries(() => run(_pt.progOf(sc!, { swap: [0, F.iface] })));
      ok(e instanceof ObjError && e.kind === 'abstract', `patrones ${kind}: la fábrica no crea objetos de la interfaz`, String(e));
      const x = sc.main.find(st => st.k === 'ofact') as Stmt & { name: string };
      const kid = sc.objs.find(o => o.n === x.name)!.K.st;
      const vc = _pt.progOf(sc, { main: sc.main.map(st => (st === x ? { ...st, st: kid } : st)) });
      ok(tries(() => run(vc)) instanceof TypeMismatch, `patrones ${kind}: lo que regresa la fábrica no va en una variable de una clase concreta`);
      ok(!!listingOf(vc).noPy && !!listingOf(vc).rs, `patrones ${kind}: error de tipos sin versión en Python, con la de Rust`);
    }
    const ni = tries(() => run(_pt.progOf(sc!, { noImpl: sc!.objs[0].K.st })));
    ok(ni instanceof TypeMismatch, `patrones ${kind}: una clase que no implementa la interfaz`, String(ni));
  }
}
for (const id of ['pt-trace', 'pt-which', 'pt-errors']) {
  const answers = new Set<string>();
  for (const d of [1, 2, 3, 4] as Difficulty[]) for (let s = 1; s <= N; s++) {
    const ex = makeExercise(id, d, s);
    const tag = `${id}/${d}/${s}`;
    ok(ex.code && ex.code.noC && ex.code.c === ex.code.cpp && /apuntador a función/.test(ex.code.noC), `${tag}: la pestaña de C explica y muestra C++`);
    ok(ex.code?.java !== undefined, `${tag}: versión en Java`);
    if (id !== 'pt-errors') ok(ex.code?.py !== undefined && ex.code?.rs !== undefined, `${tag}: versiones en Python y Rust`, { noPy: ex.code?.noPy, noRs: ex.code?.noRs });
    for (const lang of ['cpp', 'java', 'py', 'rs'] as const) ok(!/[^\x00-\x7f]/.test((ex.code?.[lang] ?? '').replace(/[\x01-\x04][0-9]*[\x01-\x04]/g, '')), `${tag}: ${lang} en ASCII`);
    ok(ex.steps.length > 0, `${tag}: solución`);
    const a = ex.answer;
    if (id === 'pt-trace') {
      ok(a.kind === 'output' && a.expected === run(programOf(ex.code!)!.prog).out.replace(/\n+$/, ''), `${tag}: la salida es la del intérprete`);
      ok(ex.steps.some(st => st.exec), `${tag}: paso a paso`);
      if (d >= 2) ok((a.kind === 'output' && a.traps?.length) || 0, `${tag}: con trampas`);
      continue;
    }
    if (a.kind !== 'choice') { ok(false, `${tag}: opción múltiple`); continue; }
    ok(a.options.length >= 3 && new Set(a.options.map(o => o.label)).size === a.options.length, `${tag}: opciones distintas`);
    const right = a.options.find(o => o.id === a.correct)!;
    answers.add(right.label.replace(/`[^`]*`/g, '#').slice(0, 18));
    const prog = programOf(ex.code!)!.prog;
    if (id === 'pt-which') {
      const strat = (prog.structs ?? []).some(x => x.refs?.length), fact = prog.funcs.some(f => f.ret === 'O');
      const want = strat && fact ? /^Los dos/ : strat ? /^Estrategia/ : fact ? /^Fábrica/ : /^Ninguno/;
      ok(want.test(right.label), `${tag}: el patrón que usa`, right.label);
    } else {
      let fine = true;
      try { run(prog); } catch { fine = false; }
      ok(fine === /^No tiene errores/.test(right.label), `${tag}: falla si y solo si tiene error`, right.label);
      if (!fine) ok(ex.steps.some(st => st.code), `${tag}: el programa corregido`);
    }
  }
  if (id === 'pt-which') ok(answers.size === 4, 'pt-which: los cuatro casos', [...answers]);
  if (id === 'pt-errors') ok(answers.size === 6, 'pt-errors: los seis casos', [...answers]);
}

// ── Complejidad (0.80.0) ──
{
  const p = _cx.interpolate([1, 2, 3, 4], [0, 1, 3, 6]);
  ok(p.tex('n') === '\\frac{1}{2}n^{2} - \\frac{1}{2}n', 'interpolación: 0, 1, 3, 6 es n(n-1)/2', p.tex('n'));
  // Cada plantilla de cx-order: lo que regresa con n y con 4n (o n + 4 para 2^n) crece como dice su orden.
  const growth: Record<Cls, (a: number, b: number) => boolean> = {
    '1': (a, b) => a === b,
    log: (a, b) => b - a >= 1 && b - a <= 3,
    sqrt: (a, b) => b / a >= 1.6 && b / a <= 2.6,
    n: (a, b) => b / a >= 3.5 && b / a <= 4.5,
    nlog: (a, b) => b / a > 4.5 && b / a < 7,
    n2: (a, b) => b / a >= 14 && b / a <= 18,
    n3: (a, b) => b / a >= 56 && b / a <= 70,
    '2n': (a, b) => b / a >= 15 && b / a <= 17,
  };
  const seen = new Set<Cls>();
  for (let s = 1; s <= 6; s++) for (const t of _cx.orderTemplates(new Rng(s))) {
    seen.add(t.cls);
    const [n1, n2] = t.cls === '2n' ? [8, 12] : t.cls === 'n3' ? [8, 32] : [64, 256];
    const [a, b] = _cx.valuesOf(t.f, [n1, n2]);
    ok(growth[t.cls](a, b), `cx-order: ${t.f.name} crece como ${t.cls}`, { a, b, why: t.why.slice(0, 60) });
    ok(!t.traps.includes(t.cls) && t.traps.every(x => CLASSES.includes(x)), `cx-order: trampas de ${t.cls}`);
  }
  ok(seen.size === CLASSES.length, 'cx-order: las plantillas cubren los ocho órdenes', [...seen]);
}
for (const id of ['cx-count', 'cx-order', 'cx-time']) {
  const answers = new Set<string>();
  for (const d of [1, 2, 3, 4] as Difficulty[]) for (let s = 1; s <= N; s++) {
    const ex = makeExercise(id, d, s);
    const tag = `${id}/${d}/${s}`;
    const a = ex.answer;
    // Como pide el simulacro: al menos dos pasos de solución y la respuesta escrita.
    ok(ex.steps.length >= 2 && ex.answerTex.length > 0, `${tag}: dos pasos de solución y respuesta`, ex.steps.length);
    if (id === 'cx-time') {
      ok(!ex.code && a.kind === 'number' && a.value.isInt() && a.value.sign() > 0, `${tag}: un número entero positivo, sin programa`);
      if (a.kind !== 'number') continue;
      // La respuesta, rehecha desde el enunciado.
      const x = Number(a.value.n);
      let want: number | null = null;
      const m1 = ex.prompt.match(/\$O\((n|n\^2|n\^3)\)\$ tarda (\d+) \S+ con \$n = ([\d\\,]+)\$ datos\. Si su tiempo es proporcional a \$[^$]+\$, ¿cuánto tarda, en \S+, con \$n = ([\d\\,]+)\$/);
      const m2 = ex.prompt.match(/\$O\((n|n\^2|n\^3)\)\$ tarda (\d+) \S+ con \$n = ([\d\\,]+)\$ datos\. Si su tiempo es proporcional a \$[^$]+\$, ¿cuál es el \$n\$ más grande que procesa en (\d+) /);
      const m3 = ex.prompt.match(/O\(\\log n\)\$ .* tarda (\d+) \S+ con \$n = 2\^\{(\d+)\}.* con \$n = 2\^\{(\d+)\}\$/);
      const m4 = ex.prompt.match(/O\(n \\log n\)\$ .* tarda (\d+) \S+ con \$n = 2\^\{(\d+)\}\$ datos.* con \$n = 2\^\{(\d+)\}\$/);
      const m5 = ex.prompt.match(/A hace \$(\d+)n(?: \+ (\d+))?\$ operaciones y el B hace \$(\d*)n\^2\$/);
      const m6 = ex.prompt.match(/A hace \$(\d+)\\,n \\log_2 n\$ operaciones y el B hace \$(\d*)n\^2\$/);
      const num = (t: string) => Number(t.replace(/\\,/g, ''));
      const pw = (c: string) => (c === 'n' ? 1 : Number(c.slice(-1)));
      if (m1) want = Number(m1[2]) * (num(m1[4]) / num(m1[3])) ** pw(m1[1]);
      else if (m2) want = num(m2[3]) * Math.round((Number(m2[4]) / Number(m2[2])) ** (1 / pw(m2[1])));
      else if (m3) want = Number(m3[1]) * Number(m3[3]) / Number(m3[2]);
      else if (m4) want = Number(m4[1]) * 2 ** (Number(m4[3]) - Number(m4[2])) * Number(m4[3]) / Number(m4[2]);
      else if (m5) { const [p, q, c] = [Number(m5[1]), Number(m5[2] ?? 0), Number(m5[3] || 1)]; let n = 1; while (!(c * n * n > p * n + q)) n++; want = n; }
      else if (m6) { const [p, c] = [Number(m6[1]), Number(m6[2] || 1)]; let n = 2; while (!(p * n * Math.log2(n) < c * n * n)) n *= 2; want = n; }
      ok(want === x, `${tag}: la respuesta rehecha desde el enunciado`, { want, x, prompt: ex.prompt.slice(0, 120) });
      answers.add(m1 ? 'escala' : m2 ? 'inversa' : m3 ? 'log' : m4 ? 'nlog' : m5 ? 'cruce' : m6 ? 'cruce-log' : '?');
      continue;
    }
    ok(ex.code && !ex.code.noC && ex.code.py !== undefined && ex.code.rs !== undefined && ex.code.java !== undefined, `${tag}: el programa en los cinco lenguajes`);
    for (const lang of ['c', 'cpp', 'java', 'py', 'rs'] as const) ok(!/[^\x00-\x7f]/.test((ex.code?.[lang] ?? '').replace(/[\x01-\x04][0-9]*[\x01-\x04]/g, '')), `${tag}: ${lang} en ASCII`);
    ok(ex.steps.some(st => st.exec) && ex.steps.some(st => st.table), `${tag}: tabla y paso a paso`);
    const out = run(programOf(ex.code!)!.prog).out;
    if (id === 'cx-count') {
      if (a.kind !== 'proof') { ok(false, `${tag}: tres partes`); continue; }
      const [val, T, O] = a.parts;
      ok(val.spec.kind === 'number' && out === `cuenta(${val.title.match(/\d+/)![0]}) = ${val.spec.value.n}\n`, `${tag}: lo que imprime`, out);
      if (T.spec.kind !== 'poly' || O.spec.kind !== 'choice') { ok(false, `${tag}: partes`); continue; }
      const f = programOf(ex.code!)!.prog.funcs[0];
      const ys = _cx.valuesOf(f, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      const Tp = T.spec.target;
      ok(ys.every((y, i) => Tp.eval(Q.of(i + 1)).eq(Q.of(y))), `${tag}: T(n) coincide con el programa para n = 1…10`, Tp.tex('n'));
      ok(O.spec.correct === ['a', 'b', 'c', 'd'][Tp.degree], `${tag}: el orden es el grado de T(n)`);
      ok((T.spec.traps ?? []).every(t => !t.value.equals(Tp)), `${tag}: ninguna trampa es la respuesta`);
      answers.add(String(Tp.degree));
    } else {
      if (a.kind !== 'choice') { ok(false, `${tag}: opción múltiple`); continue; }
      ok(a.options.length === 4 && new Set(a.options.map(o => o.label)).size === 4, `${tag}: cuatro opciones distintas`);
      const order = CLASSES.map(c => a.options.findIndex(o => o.label === `$${({ '1': 'O(1)', log: 'O(\\log n)', sqrt: 'O(\\sqrt{n})', n: 'O(n)', nlog: 'O(n \\log n)', n2: 'O(n^2)', n3: 'O(n^3)', '2n': 'O(2^n)' })[c]}$`)).filter(i => i >= 0);
      ok(order.length === 4 && order.every((x, i) => i === 0 || x > order[i - 1]), `${tag}: opciones de menor a mayor`);
      ok(/^(cuenta|llamadas)\(\d+\) = \d+\n$/.test(out), `${tag}: imprime lo que regresa la función`, out);
      answers.add(a.options.find(o => o.id === a.correct)!.label);
    }
  }
  if (id === 'cx-count') ok(answers.size === 3, 'cx-count: grados 1, 2 y 3', [...answers]);
  if (id === 'cx-order') ok(answers.size === 8, 'cx-order: los ocho órdenes', [...answers]);
  if (id === 'cx-time') ok(['escala', 'inversa', 'log', 'nlog', 'cruce', 'cruce-log'].every(k => answers.has(k)) && !answers.has('?'), 'cx-time: las seis clases de pregunta', [...answers]);
}

// ── Tablas hash (0.81.0) ──
{
  type Met = 'lin' | 'quad' | 'dbl';
  /** Simulador propio: la tabla final y, por clave, su casilla y cuántas casillas revisó. */
  const sim = (keys: number[], m: number, met: Met) => {
    const t: (number | null)[] = Array(m).fill(null), at: Record<number, { slot: number; probes: number; home: number }> = {};
    for (const key of keys) {
      let i = key % m, j = 0, probes = 1;
      const p = 1 + (key % (m - 1));
      while (t[i] !== null) {
        j++; probes++;
        i = met === 'lin' ? (i + 1) % m : met === 'quad' ? (key % m + j * j) % m : (i + p) % m;
        if (probes > 3 * m) throw new Error('sin casilla');
      }
      t[i] = key; at[key] = { slot: i, probes, home: key % m };
    }
    return { t, at };
  };
  const look = (t: (number | null)[], x: number) => { const m = t.length; let i = x % m, probes = 1; while (t[i] !== null && t[i] !== x) { i = (i + 1) % m; probes++; } return { probes, pos: t[i] === x ? i : -1 }; };
  const norm = (x: string) => x.replace(/[ \t]+$/gm, '').replace(/\n+$/, '');
  ok(_ht.nextPrime(10) === 11 && _ht.nextPrime(14) === 17 && _ht.nextPrime(13) === 13, 'ht: el primer primo desde un número');
  ok(_ht.probe('quad', 38, 11, 2) === (5 + 4) % 11 && _ht.probe('dbl', 38, 11, 1) === 3 && _ht.step2(38, 11) === 9, 'ht: casillas de los sondeos cuadrático y doble hash');
  // inserta y busca en el intérprete: sondeo lineal con vuelta a la casilla 0.
  {
    const p = _ht.traceProgram({ m: 7, keys: [6, 13, 20, 3], method: 'lin', mode: 'count', queries: [27, 13, 5] });
    ok(run(p).out === 'busca(27) = 4\nbusca(13) = 2\nbusca(5) = 1\n', 'ht: busca cuenta las casillas revisadas, con vuelta a la 0', run(p).out);
    const q = _ht.traceProgram({ m: 7, keys: [6, 13, 20, 3], method: 'lin', mode: 'table', queries: [] });
    ok(norm(run(q).out) === '13 20 -1 3 -1 -1 6', 'ht: la tabla después de chocar en la última casilla', run(q).out);
  }
  const seen: Record<string, Set<string>> = {};
  const mark = (id: string, d: number, k: string) => { (seen[`${id}/${d}`] ??= new Set()).add(k); };
  for (const id of ['ht-trace', 'ht-place', 'ht-cost']) for (const d of [1, 2, 3, 4] as Difficulty[]) for (let s = 1; s <= N; s++) {
    const ex = makeExercise(id, d, s), tag = `${id}/${d}/${s}`, a = ex.answer;
    ok(ex.steps.length >= 2 && ex.answerTex.length > 0, `${tag}: dos pasos de solución y respuesta`);
    if (!(id === 'ht-cost' && d === 1)) ok(ex.steps.some(st => st.table), `${tag}: la tabla en la solución`);
    if (id === 'ht-trace') {
      ok(ex.code && !ex.code.noC && ex.code.py !== undefined && ex.code.rs !== undefined && ex.code.java !== undefined, `${tag}: el programa en los cinco lenguajes`);
      for (const lang of ['c', 'cpp', 'java', 'py', 'rs'] as const) ok(!/[^\x00-\x7f]/.test((ex.code?.[lang] ?? '').replace(/[\x01-\x04][0-9]*[\x01-\x04]/g, '')), `${tag}: ${lang} en ASCII`);
      if (a.kind !== 'output' || !ex.code) { ok(false, `${tag}: salida`); continue; }
      ok(norm(run(programOf(ex.code)!.prog).out) === norm(a.expected), `${tag}: la salida es la del intérprete`);
      const py = ex.code.py!.replace(/[\x01-\x04][0-9]*[\x01-\x04]/g, '');
      const m = Number(py.match(/^m = (\d+)$/m)![1]), keys = [...py.matchAll(/inserta\(t, m, (\d+)\)/g)].map(x => Number(x[1]));
      const met: Met = /j \* j/.test(py) ? 'quad' : /paso/.test(py) ? 'dbl' : 'lin';
      const { t, at } = sim(keys, m, met);
      const queries = [...py.matchAll(/busca\(t, m, (\d+)\)/g)].map(x => Number(x[1]));
      const mode = queries.length ? (/revisadas/.test(py) ? 'count' : 'pos') : / -> /.test(py) ? 'slots' : 'table';
      const want = mode === 'table' ? t.map(x => x ?? -1).join(' ')
        : mode === 'slots' ? keys.map(k => `${k} -> ${at[k].slot}`).join('\n')
          : queries.map(q => `busca(${q}) = ${mode === 'count' ? look(t, q).probes : look(t, q).pos}`).join('\n');
      ok(norm(a.expected) === want, `${tag}: la salida rehecha con el simulador`, { want, got: a.expected });
      ok((a.traps ?? []).length >= 1 && (a.traps ?? []).every(x => norm(x.expected) !== norm(a.expected)), `${tag}: trampas distintas de la respuesta`);
      const col = keys.filter(k => at[k].probes > 1);
      if (d === 1) ok(met === 'lin' && mode === 'table' && col.length === 1 && at[col[0]].probes === 2, `${tag}: básico, una colisión`);
      if (d === 2) ok(met === 'lin' && col.length >= 2 && keys.some(k => at[k].slot < at[k].home || at[k].probes >= 3), `${tag}: normal, varias colisiones con vuelta a la 0 o una racha`);
      if (d === 3) ok(met === 'lin' && queries.length === 3 && queries.some(q => !keys.includes(q) && look(t, q).probes >= 3), `${tag}: intermedio, busca una que no está`);
      if (d === 4) { const lin = sim(keys, m, 'lin').t; ok(met !== 'lin' && t.some((x, i) => x !== lin[i]), `${tag}: difícil, distinto del sondeo lineal`); }
      mark(id, d, `${met}-${mode}`);
      continue;
    }
    ok(!ex.code, `${tag}: sin programa`);
    const m0 = ex.prompt.match(/\$m = (\d+)\$/), kk = ex.prompt.match(/las claves ([\d, ]+)\./);
    const keys = kk ? kk[1].split(', ').map(Number) : [];
    if (id === 'ht-place') {
      if (a.kind !== 'proof' || !m0) { ok(false, `${tag}: partes`); continue; }
      const m = Number(m0[1]);
      const met: Met | 'chain' = /encadenamiento/.test(ex.prompt) ? 'chain' : /sondeo lineal/.test(ex.prompt) ? 'lin' : /cuadrático/.test(ex.prompt) ? 'quad' : 'dbl';
      ok(met === ['chain', 'lin', 'quad', 'dbl'][d - 1], `${tag}: el método del nivel`, met);
      const val = (k: string) => { const p = a.parts.find(x => x.key === k); return p && p.spec.kind === 'number' ? p.spec.value : null; };
      if (met === 'chain') {
        const x = Number(a.parts[0].title.match(/\d+/)![0]);
        const lens = Array.from({ length: m }, (_, i) => keys.filter(k => k % m === i).length);
        ok(val('casilla')?.eq(Q.of(x % m)) && val('llena')?.eq(Q.of(Math.max(...lens))) && val('alpha')?.eq(Q.of(keys.length, m)), `${tag}: encadenamiento rehecho`);
      } else {
        const { t, at } = sim(keys, m, met);
        const x = Number(a.parts[0].title.match(/\d+/)![0]), sl = Number(a.parts[2].title.match(/\d+/)![0]);
        ok(val('casilla')?.eq(Q.of(at[x].slot)) && val('revisadas')?.eq(Q.of(at[x].probes)) && val('clave')?.eq(Q.of(t[sl]!)), `${tag}: casilla, casillas revisadas y clave rehechas`, { x, sl });
        ok(at[x].probes === Math.max(...keys.map(k => at[k].probes)), `${tag}: la clave que más casillas revisa`);
      }
      for (const p of a.parts) if (p.spec.kind === 'number') { const v0 = p.spec.value; ok((p.spec.traps ?? []).every(x => !x.value.eq(v0)), `${tag}: ninguna trampa es la respuesta`); }
      mark(id, d, met);
      continue;
    }
    // ht-cost
    let want: Q | null = null, kind = '?';
    const casillas = ex.prompt.match(/de (\d+) casillas/), nn = ex.prompt.match(/guarda (\d+) claves/), lim = ex.prompt.match(/pasaría de ([\d.]+)\. ¿Cuántas/);
    if (a.kind === 'number') {
      if (nn && casillas) { want = Q.of(Number(nn[1]), Number(casillas[1])); kind = 'alpha'; }
      else if (lim && casillas) { want = Q.of(Math.floor(Number(lim[1]) * Number(casillas[1]) + 1e-9)); kind = 'max'; }
      else if (m0 && /encadenamiento/.test(ex.prompt)) {
        const m = Number(m0[1]), lens = Array.from({ length: m }, (_, i) => keys.filter(k => k % m === i).length);
        if (/que no está recorre/.test(ex.prompt)) { want = Q.of(keys.length, m); kind = 'chain-miss'; }
        else { want = Q.of(lens.reduce((s2, l) => s2 + (l * (l + 1)) / 2, 0), keys.length); kind = 'chain-hit'; }
      } else if (m0 && /sondeo lineal/.test(ex.prompt)) {
        const m = Number(m0[1]), { t, at } = sim(keys, m, 'lin'), q = ex.prompt.match(/al buscar la clave (\d+), que no está/);
        if (q) { want = Q.of(look(t, Number(q[1])).probes); kind = 'lin-miss'; }
        else { want = Q.of(keys.reduce((s2, k) => s2 + at[k].probes, 0), keys.length); kind = 'lin-hit'; }
      }
      ok(want !== null && a.value.eq(want), `${tag}: la respuesta rehecha desde el enunciado`, { kind, want: want?.toString(), got: a.value.toString() });
      ok((a.traps ?? []).every(x => !x.value.eq(a.value)), `${tag}: ninguna trampa es la respuesta`);
    } else if (a.kind === 'proof') {
      const m = Number(ex.prompt.match(/empieza con \$m = (\d+)\$/)![1]), max = Math.floor(0.75 * m), m2 = _ht.nextPrime(2 * m);
      const old = sim(keys.slice(0, max), m, 'lin').t.filter((x): x is number => x !== null);
      const { at } = sim([...old, ...keys.slice(max)], m2, 'lin');
      const x = Number(a.parts[1].title.match(/\d+/)![0]);
      const [p1, p2] = a.parts;
      ok(keys.length > max && p1.spec.kind === 'number' && p1.spec.value.eq(Q.of(m2)) && p2.spec.kind === 'number' && p2.spec.value.eq(Q.of(at[x].slot)), `${tag}: rehash rehecho`);
      kind = 'rehash';
    }
    mark(id, d, kind);
  }
  const has = (k: string, xs: string[]) => xs.every(x => seen[k]?.has(x));
  ok(has('ht-trace/1', ['lin-table']) && has('ht-trace/2', ['lin-table', 'lin-slots']) && has('ht-trace/3', ['lin-count', 'lin-pos']) && seen['ht-trace/4'] && [...seen['ht-trace/4']].some(x => x.startsWith('quad')) && [...seen['ht-trace/4']].some(x => x.startsWith('dbl')), 'ht-trace: los casos de cada nivel', Object.fromEntries(Object.entries(seen).map(([k, v0]) => [k, [...v0]])));
  ok(has('ht-cost/1', ['alpha', 'max']) && has('ht-cost/2', ['chain-hit', 'chain-miss']) && has('ht-cost/3', ['lin-hit', 'lin-miss']) && has('ht-cost/4', ['rehash']), 'ht-cost: los casos de cada nivel');
}

// ── Montículos (0.82.0) ──
{
  type K = 'min' | 'max';
  const bt = (k: K, a: number, b: number) => (k === 'min' ? a < b : a > b);
  /** Simulador propio: subir la última clave; bajar la de la posición i comparándola con sus dos hijos a la vez. */
  const up = (h: number[], k: K) => { let i = h.length - 1, c = 0; while (i > 0) { const p = (i - 1) >> 1; if (!bt(k, h[i], h[p])) break; [h[i], h[p]] = [h[p], h[i]]; i = p; c++; } return { pos: i, c }; };
  const down = (h: number[], n: number, i: number, k: K) => {
    let c = 0;
    for (;;) {
      const l = 2 * i + 1, r = l + 1;
      let b = i;
      if (l < n && bt(k, h[l], h[b])) b = l;
      if (r < n && bt(k, h[r], h[b])) b = r;
      if (b === i) return { pos: i, c };
      [h[i], h[b]] = [h[b], h[i]]; i = b; c++;
    }
  };
  const pop = (h: number[], k: K) => { const top = h[0], last = h.pop()!; let r0 = { pos: 0, c: 0 }; if (h.length) { h[0] = last; r0 = down(h, h.length, 0, k); } return { top, last, ...r0 }; };
  const buildH = (a: number[], k: K) => { const h = [...a]; let c = 0; for (let i = Math.floor(h.length / 2) - 1; i >= 0; i--) c += down(h, h.length, i, k).c; return { h, c }; };
  const insAll = (keys: number[], k: K) => { const h: number[] = [], cs: number[] = []; for (const x of keys) { h.push(x); cs.push(up(h, k).c); } return { h, cs }; };
  const valid = (h: number[], k: K) => h.every((x, i) => i === 0 || !bt(k, x, h[(i - 1) >> 1]));
  /** Niveles de un montículo de n claves, contando: el menor L con 2^L - 1 >= n. */
  const levels = (n: number) => { let L = 0; while (2 ** L - 1 < n) L++; return L; };
  const hgt = (i: number, n: number): number => (2 * i + 1 < n ? 1 + hgt(2 * i + 1, n) : 0);
  const norm = (x: string) => x.replace(/[ \t]+$/gm, '').replace(/\n+$/, '');
  const nums = (x: string) => x.split(/,\s*/).map(Number);

  ok(_pq.heightAt(0, 7) === 2 && _pq.heightAt(2, 7) === 1 && _pq.heightAt(3, 7) === 0 && _pq.heightAt(1, 10) === 2 && _pq.heightAt(4, 10) === 1, 'pq: altura de una posición');
  ok(_pq.isHeap([1, 3, 2, 7, 4], 'min') && !_pq.isHeap([1, 3, 2, 0], 'min') && _pq.isHeap([9, 4, 8, 1], 'max'), 'pq: es o no es montículo');
  {
    const p = _pq.traceProgram({ kind: 'min', keys: [5, 3, 8, 1], mode: 'array', pops: 0 });
    ok(norm(run(p).out) === '1 3 8 5', 'pq: inserta sube las claves (intérprete)', run(p).out);
    const q = _pq.traceProgram({ kind: 'max', keys: [2, 9, 4, 7, 1, 8], mode: 'build', pops: 1 });
    ok(norm(run(q).out) === '9 7 8 2 1 4\nsale 9\n8 7 4 2 1', 'pq: construir y sacar (intérprete)', run(q).out);
    const w = _pq.traceProgram({ kind: 'min', keys: [5, 3, 8, 1], mode: 'swaps', pops: 0 });
    ok(norm(run(w).out) === '5: 0\n3: 1\n8: 0\n1: 2', 'pq: inserta regresa los intercambios', run(w).out);
  }
  const seen: Record<string, Set<string>> = {};
  const mark = (id: string, d: number, k: string) => { (seen[`${id}/${d}`] ??= new Set()).add(k); };
  for (const id of ['pq-trace', 'pq-place', 'pq-cost']) for (const d of [1, 2, 3, 4] as Difficulty[]) for (let s = 1; s <= N; s++) {
    const ex = makeExercise(id, d, s), tag = `${id}/${d}/${s}`, a = ex.answer;
    ok(ex.steps.length >= 2 && ex.answerTex.length > 0, `${tag}: dos pasos de solución y respuesta`);
    if (!(id === 'pq-cost' && d <= 2)) ok(ex.steps.some(st => st.table), `${tag}: la tabla en la solución`);
    if (id !== 'pq-cost') ok(ex.steps.some(st => st.heap && st.heap.links.length === 2), `${tag}: el montículo dibujado como árbol`);
    if (id === 'pq-trace') {
      ok(ex.code && !ex.code.noC && ex.code.py !== undefined && ex.code.rs !== undefined && ex.code.java !== undefined, `${tag}: el programa en los cinco lenguajes`);
      for (const lang of ['c', 'cpp', 'java', 'py', 'rs'] as const) ok(!/[^\x00-\x7f]/.test((ex.code?.[lang] ?? '').replace(/[\x01-\x04][0-9]*[\x01-\x04]/g, '')), `${tag}: ${lang} en ASCII`);
      if (a.kind !== 'output' || !ex.code) { ok(false, `${tag}: salida`); continue; }
      ok(norm(run(programOf(ex.code)!.prog).out) === norm(a.expected), `${tag}: la salida es la del intérprete`);
      const py = ex.code.py!.replace(/[\x01-\x04][0-9]*[\x01-\x04]/g, '');
      const isBuild = /construir\(t, n\)/.test(py), isPop = !isBuild && /def sacar/.test(py), isSwaps = /cambios/.test(py);
      const kind: K = isBuild ? (/t\[h \+ 1\] < t\[h\]/.test(py) ? 'min' : 'max') : /t\[i\] < t\[\(i - 1\) \/\/ 2\]/.test(py) ? 'min' : 'max';
      const lines: string[] = [];
      let keys: number[], h: number[], cs: number[] = [];
      if (isBuild) {
        keys = nums(py.match(/^t = \[([\d, ]+)\]$/m)![1]);
        h = buildH(keys, kind).h;
        lines.push(h.join(' '));
        const pops = (py.match(/print\(f"sale/g) ?? []).length;
        for (let q = 0; q < pops; q++) lines.push(`sale ${pop(h, kind).top}`);
        lines.push(h.join(' '));
      } else {
        keys = nums(py.match(/^claves = \[([\d, ]+)\]$/m)![1]);
        ({ h, cs } = insAll(keys, kind));
        if (isSwaps) keys.forEach((x, i) => lines.push(`${x}: ${cs[i]}`));
        if (isPop) { const pops = Number(py.match(/for j in range\((\d+)\):\n\s+print\(f"sale/)![1]); for (let q = 0; q < pops; q++) lines.push(`sale ${pop(h, kind).top}`); }
        if (!isSwaps) lines.push(h.join(' '));
      }
      ok(norm(a.expected) === lines.join('\n'), `${tag}: la salida rehecha con el simulador`, { want: lines.join('\n'), got: a.expected });
      ok((a.traps ?? []).length >= 1 && (a.traps ?? []).every(x => norm(x.expected) !== norm(a.expected)), `${tag}: trampas distintas de la respuesta`);
      const mode = isBuild ? 'build' : isPop ? 'pop' : isSwaps ? 'swaps' : 'array';
      if (d === 1) ok(kind === 'min' && mode === 'array' && Math.max(...cs) <= 1 && cs.reduce((x, y) => x + y, 0) >= 2, `${tag}: básico, de mínimos y una subida por clave`);
      if (d === 2) ok((mode === 'array' || mode === 'swaps') && cs.some(x => x >= 2), `${tag}: normal, una clave sube dos niveles o más`);
      if (d === 3) ok(mode === 'pop', `${tag}: intermedio, sacar la raíz`);
      if (d === 4) ok(mode === 'build' && !valid(keys, kind), `${tag}: difícil, construir`);
      mark(id, d, `${kind}-${mode}`);
      continue;
    }
    ok(!ex.code, `${tag}: sin programa`);
    if (id === 'pq-place') {
      if (a.kind !== 'proof') { ok(false, `${tag}: partes`); continue; }
      const val = (k: string) => { const p = a.parts.find(x => x.key === k); return p && p.spec.kind === 'number' ? Number(p.spec.value.n) : NaN; };
      for (const p of a.parts) if (p.spec.kind === 'number') { const v0 = p.spec.value; ok((p.spec.traps ?? []).every(x => !x.value.eq(v0)), `${tag}: ninguna trampa es la respuesta`); }
      const kind: K = /montículo de mínimos/.test(ex.prompt) ? 'min' : 'max';
      if (d === 4) {
        const keys = nums(ex.prompt.match(/en este orden: ([\d, ]+)\./)![1]), b = buildH(keys, kind), q = Number(a.parts[2].title.match(/\d+/)![0]);
        ok(val('raiz') === b.h[0] && val('cambios') === b.c && val('pos') === b.h[q], `${tag}: construir rehecho`, { b, q });
        ok(b.h[q] !== insAll(keys, kind).h[q], `${tag}: la posición preguntada distingue de insertar una por una`);
        mark(id, d, `build-${kind}`);
        continue;
      }
      const h = nums(ex.prompt.match(/\(posiciones 0 a \d+\): ([\d, ]+)\./)![1]);
      ok(valid(h, kind), `${tag}: el arreglo del enunciado es un montículo`);
      if (d === 1) {
        const pos = a.parts.map(p => Number(p.prompt.match(/\(posición (\d+)\)/)![1]));
        ok(val('padre') === Math.floor((pos[0] - 1) / 2) && val('hijo') === h[2 * pos[1] + 2] && val('nivel') === levels(pos[2] + 1) - 1, `${tag}: padre, hijo derecho y nivel rehechos`, pos);
        mark(id, d, 'pos');
      } else if (d === 2) {
        const x = Number(ex.prompt.match(/Se inserta la clave (\d+)\./)![1]), h2 = [...h, x], r0 = up(h2, kind);
        ok(val('pos') === r0.pos && val('cambios') === r0.c && val('ultima') === h2[h.length] && r0.c >= 2, `${tag}: insertar rehecho`, { r0 });
        mark(id, d, `ins-${kind}`);
      } else {
        const h2 = [...h], r0 = pop(h2, kind);
        ok(val('raiz') === h2[0] && val('cambios') === r0.c && val('pos') === r0.pos && Number(a.parts[2].title.match(/\d+/)![0]) === r0.last, `${tag}: sacar la raíz rehecho`, { r0 });
        mark(id, d, `pop-${kind}`);
      }
      continue;
    }
    // pq-cost
    if (a.kind !== 'number') { ok(false, `${tag}: número`); continue; }
    let want = NaN, kind = '?';
    const P = ex.prompt, g = (re: RegExp) => { const m0 = P.match(re); return m0 ? Number(m0[1]) : null; };
    let n: number | null;
    if ((n = g(/¿Cuántos niveles tiene un montículo binario con (\d+) claves/)) !== null) { want = levels(n); kind = 'levels'; }
    else if ((n = g(/como máximo, un montículo binario de (\d+) niveles/)) !== null) { want = 2 ** n - 1; kind = 'max'; }
    else if ((n = g(/tiene (\d+) claves\. Al insertar/)) !== null) { want = levels(n + 1) - 1; kind = 'ins'; }
    else if ((n = g(/tiene (\d+) claves\. Al sacar la raíz/)) !== null) { want = levels(n - 1) - 1; kind = 'pop'; }
    else if ((n = g(/con un arreglo de (\d+) claves, de abajo hacia arriba/)) !== null) { want = Array.from({ length: n }, (_, i) => hgt(i, n!)).reduce((x, y) => x + y, 0); kind = 'bottom'; }
    else if ((n = g(/insertando (\d+) claves una por una/)) !== null) { want = Array.from({ length: n }, (_, i) => levels(i + 1) - 1).reduce((x, y) => x + y, 0); kind = 'top'; }
    else if (/Heapsort/.test(P)) {
      const keys = nums(P.match(/el arreglo ([\d, ]+): primero/)![1]), b = buildH(keys, 'max'), h = b.h;
      let sw = 0;
      for (let e = h.length - 1; e >= 1; e--) { [h[0], h[e]] = [h[e], h[0]]; sw += down(h, e, 0, 'max').c; }
      ok(h.join() === [...keys].sort((x, y) => x - y).join(), `${tag}: heapsort ordena`);
      if (/mientras construye/.test(P)) { want = b.c; kind = 'hs-build'; } else { want = sw; kind = 'hs-sort'; }
    }
    ok(a.value.eq(Q.of(want)), `${tag}: la respuesta rehecha desde el enunciado`, { kind, want, got: a.value.toString() });
    ok((a.traps ?? []).every(x => !x.value.eq(a.value)), `${tag}: ninguna trampa es la respuesta`);
    mark(id, d, kind);
  }
  const has = (k: string, xs: string[]) => xs.every(x => seen[k]?.has(x));
  ok(has('pq-trace/1', ['min-array']) && has('pq-trace/2', ['min-array', 'max-array', 'min-swaps', 'max-swaps']) && has('pq-trace/3', ['min-pop', 'max-pop']) && has('pq-trace/4', ['min-build', 'max-build']), 'pq-trace: los casos de cada nivel', Object.fromEntries(Object.entries(seen).map(([k, v0]) => [k, [...v0]])));
  ok(has('pq-place/1', ['pos']) && has('pq-place/2', ['ins-min', 'ins-max']) && has('pq-place/3', ['pop-min', 'pop-max']) && has('pq-place/4', ['build-min', 'build-max']), 'pq-place: los casos de cada nivel');
  ok(has('pq-cost/1', ['levels', 'max']) && has('pq-cost/2', ['ins', 'pop']) && has('pq-cost/3', ['bottom', 'top']) && has('pq-cost/4', ['hs-build', 'hs-sort']), 'pq-cost: los casos de cada nivel');
}

// ── Grafos (0.83.0) ──
{
  type M = number[][];
  const nb = (A: M, v: number) => A[v].flatMap((e, j) => (e ? [j] : []));
  const bfsS = (A: M, s: number) => {
    const n = A.length, dist = Array(n).fill(-1), par = Array(n).fill(-1), order: number[] = [], q = [s];
    dist[s] = 0;
    while (q.length) { const v = q.shift()!; order.push(v); for (const w of nb(A, v)) if (dist[w] < 0) { dist[w] = dist[v] + 1; par[w] = v; q.push(w); } }
    return { dist, par, order };
  };
  const dfsS = (A: M, s: number) => {
    const seen = Array(A.length).fill(false), par = Array(A.length).fill(-1), order: number[] = [];
    const go = (v: number) => { seen[v] = true; order.push(v); for (const w of nb(A, v)) if (!seen[w]) { par[w] = v; go(w); } };
    go(s);
    return { order, par };
  };
  const dijS = (W: (number | null)[][], s: number) => {
    const n = W.length, d = Array(n).fill(Infinity), prev = Array(n).fill(-1), done = Array(n).fill(false), fixed: number[] = [];
    d[s] = 0;
    for (let k = 0; k < n; k++) {
      let x = -1;
      for (let i = 0; i < n; i++) if (!done[i] && d[i] < Infinity && (x < 0 || d[i] < d[x])) x = i;
      if (x < 0) break;
      done[x] = true; fixed.push(x);
      for (let y = 0; y < n; y++) { const w = W[x][y]; if (w !== null && d[x] + w < d[y]) { d[y] = d[x] + w; prev[y] = x; } }
    }
    return { d, prev, fixed };
  };
  const norm = (x: string) => x.replace(/[ \t]+$/gm, '').replace(/\n+$/, '');
  /** El grafo del enunciado: los vértices, las aristas o flechas (con su peso) o la matriz. */
  const fromPrompt = (t: string) => {
    const mm = t.match(/\\begin\{pmatrix\}(.*?)\\end\{pmatrix\}/);
    if (mm) { const A = mm[1].split('\\\\').map(r => r.split('&').map(x => Number(x.trim()))); return { A, W: A.map(r => r.map(() => null as number | null)), directed: !A.every((r, i) => r.every((e, j) => e === A[j][i])) }; }
    const n = Number(t.match(/vértices 0 a (\d+)/)![1]) + 1, A: M = Array.from({ length: n }, () => Array(n).fill(0)), W = A.map(r => r.map(() => null as number | null));
    const directed = /grafo dirigido/.test(t);
    for (const m of t.matchAll(/(\d+)([–→])(\d+)(?: \((\d+)\))?/g)) {
      const a = Number(m[1]), b = Number(m[3]), w = m[4] ? Number(m[4]) : null;
      A[a][b] = 1; W[a][b] = w;
      if (m[2] === '–') { A[b][a] = 1; W[b][a] = w; }
    }
    return { A, W, directed };
  };
  const numIn = (x: string, re: RegExp) => { const m = x.match(re); if (!m) throw new Error(`sin ${re} en: ${x}`); return Number(m[1]); };

  {
    const A = [[0, 1, 1, 0], [1, 0, 0, 1], [1, 0, 0, 1], [0, 1, 1, 0]];
    ok(_gf.dfs(A, 0).order.join() === '0,1,3,2' && _gf.bfs(A, 0).order.join() === '0,1,2,3' && _gf.bfs(A, 0).dist.join() === '0,1,1,2', 'gf: DFS y BFS de un ciclo');
    ok(_gf.components([[0, 1, 0], [1, 0, 0], [0, 0, 0]]).join() === '1,1,2', 'gf: componentes');
    const p = _gf.traceProgram({ A, mode: 'bfs', s: 0 });
    ok(norm(run(p).out) === '0 1 2 3', 'gf: bfs en el intérprete', run(p).out);
    const q = _gf.traceProgram({ A, mode: 'dfs', s: 3 });
    ok(norm(run(q).out) === '3 1 0 2', 'gf: dfs en el intérprete', run(q).out);
  }
  const seen: Record<string, Set<string>> = {};
  const mark = (id: string, d: number, k: string) => { (seen[`${id}/${d}`] ??= new Set()).add(k); };
  for (const id of ['gf-trace', 'gf-repr', 'gf-search']) for (const d of [1, 2, 3, 4] as Difficulty[]) for (let s = 1; s <= N; s++) {
    const ex = makeExercise(id, d, s), tag = `${id}/${d}/${s}`, a = ex.answer;
    ok(ex.steps.length >= 2 && ex.answerTex.length > 0, `${tag}: dos pasos de solución y respuesta`);
    ok(ex.steps.some(st => st.table), `${tag}: la tabla en la solución`);
    if (id === 'gf-trace') {
      ok(ex.code && !ex.code.noC && ex.code.py !== undefined && ex.code.rs !== undefined && ex.code.java !== undefined, `${tag}: el programa en los cinco lenguajes`);
      for (const lang of ['c', 'cpp', 'java', 'py', 'rs'] as const) ok(!/[^\x00-\x7f]/.test((ex.code?.[lang] ?? '').replace(/[\x01-\x04][0-9]*[\x01-\x04]/g, '')), `${tag}: ${lang} en ASCII`);
      if (a.kind !== 'output' || !ex.code) { ok(false, `${tag}: salida`); continue; }
      ok(norm(run(programOf(ex.code)!.prog).out) === norm(a.expected), `${tag}: la salida es la del intérprete`);
      const py = ex.code.py!.replace(/[\x01-\x04][0-9]*[\x01-\x04]/g, '');
      const A: M = [...py.match(/^g = \[\n([\s\S]*?)\n\]$/m)![1].matchAll(/\[([\d, ]+)\]/g)].map(m => m[1].split(', ').map(Number));
      const n = A.length, sym = A.every((r, i) => r.every((e, j) => e === A[j][i]));
      const mode = /def distancias/.test(py) ? 'dist' : /def bfs/.test(py) ? 'bfs' : /def dfs/.test(py) ? 'dfs' : /def marca/.test(py) ? 'comp' : 'nbrs';
      const lines: string[] = [];
      if (mode === 'nbrs') for (let i = 0; i < n; i++) lines.push(`${i}:` + nb(A, i).map(j => ` ${j}`).join(''));
      if (mode === 'dfs') lines.push(dfsS(A, numIn(py, /^dfs\(g, n, visto, (\d+)\)$/m)).order.join(' '));
      if (mode === 'bfs') lines.push(bfsS(A, numIn(py, /^bfs\(g, n, (\d+)\)$/m)).order.join(' '));
      if (mode === 'dist') bfsS(A, numIn(py, /^distancias\(g, n, (\d+), dist\)$/m)).dist.forEach((x, i) => lines.push(`${i}: ${x}`));
      if (mode === 'comp') {
        const comp = Array(n).fill(0); let c = 0;
        for (let v = 0; v < n; v++) if (!comp[v]) { c++; for (const x of dfsS(A, v).order) comp[x] = c; }
        lines.push(`componentes: ${c}`, comp.join(' '));
        ok(c >= 2, `${tag}: más de una componente`);
      }
      ok(norm(a.expected) === lines.join('\n'), `${tag}: la salida rehecha con el simulador`, { mode, want: lines.join('\n'), got: a.expected });
      ok((a.traps ?? []).length >= 1 && (a.traps ?? []).every(x => norm(x.expected) !== norm(a.expected)), `${tag}: trampas distintas de la respuesta`);
      const und = mode !== 'nbrs' && mode !== 'dist';
      ok(sym === und, `${tag}: la matriz es simétrica solo sin dirección`);
      const fig = ex.steps.find(st => st.graph)?.graph;
      ok(!!fig && fig.graph === true && !!fig.undirected === und, `${tag}: el grafo dibujado ${und ? 'sin' : 'con'} flechas`);
      if (mode === 'dist') ok(bfsS(A, numIn(py, /^distancias\(g, n, (\d+), dist\)$/m)).dist.some(x => x < 0), `${tag}: algún vértice no se alcanza`);
      ok(mode === (['nbrs', 'dfs', 'bfs'] as const)[d - 1] || (d === 4 && (mode === 'dist' || mode === 'comp')), `${tag}: el caso del nivel`, mode);
      mark(id, d, mode);
      continue;
    }
    ok(!ex.code, `${tag}: sin programa`);
    if (a.kind !== 'proof') { ok(false, `${tag}: partes`); continue; }
    const val = (k: string) => { const p = a.parts.find(x => x.key === k); return p && p.spec.kind === 'number' ? Number(p.spec.value.n) : NaN; };
    const part = (k: string) => a.parts.find(x => x.key === k)!;
    for (const p of a.parts) if (p.spec.kind === 'number') { const v0 = p.spec.value; ok((p.spec.traps ?? []).every(x => !x.value.eq(v0)), `${tag}: ninguna trampa es la respuesta`); }
    // (0.86.0) Cada parte tiene al menos una trampa con su explicación.
    for (const p of a.parts) ok(p.spec.kind === 'number' && (p.spec.traps ?? []).length >= 1, `${tag}: ${p.key} con trampa`);
    const g = fromPrompt(ex.prompt), A = g.A, n = A.length, ones = A.flat().reduce((x, y) => x + y, 0);
    const keys = a.parts.map(p => p.key).join();
    if (id === 'gf-repr') {
      if (d === 1) { const x = numIn(part('grado').title, /de (\d+)/); ok(!g.directed && val('grado') === nb(A, x).length && val('aristas') === ones / 2 && val('suma') === ones, `${tag}: grado, aristas y suma rehechos`); }
      if (d === 2) { const x = numIn(part('salida').title, /de (\d+)/), y = numIn(part('entrada').title, /de (\d+)/); ok(g.directed && val('salida') === nb(A, x).length && val('entrada') === A.filter(r => r[y]).length && val('unos') === ones, `${tag}: grados de salida y de entrada rehechos`); }
      if (d === 3) { const x = numIn(part('grado').title, /de (\d+)/); ok(!g.directed && val('aristas') === ones / 2 && val('grado') === nb(A, x).length && val('casillas') === n * n && val('listas') === ones, `${tag}: aristas, grado, casillas y listas rehechos`); }
      if (d === 4) {
        const [, x, y] = part('caminos').title.match(/De (\d+) a (\d+)/)!.map(Number), z = numIn(part('alcanza').prompt, /desde (\d+)/);
        let c2 = 0; for (let k0 = 0; k0 < n; k0++) c2 += A[x][k0] * A[k0][y];
        ok(g.directed && val('caminos') === c2 && val('alcanza') === bfsS(A, z).dist.filter(t => t > 0).length, `${tag}: caminos de dos flechas y alcanzables rehechos`, { c2 });
      }
      mark(id, d, keys);
      continue;
    }
    // gf-search
    ok(!g.directed && ex.steps.some(st => st.graph?.undirected), `${tag}: grafo sin dirección dibujado`);
    const s0 = numIn(ex.prompt, /desde (\d+)/);
    if (d === 1) {
      const b = bfsS(A, s0), x = numIn(part('dist').prompt, /de \d+ a (\d+)/), L = numIn(part('capa').prompt, /exactamente a (\d+) aristas?/);
      ok(val('dist') === b.dist[x] && val('capa') === b.dist.filter(t => t === L).length, `${tag}: distancia y capa rehechas`);
    }
    if (d === 2 || d === 3) {
      const r0 = d === 2 ? dfsS(A, s0) : bfsS(A, s0), k0 = numIn(part('k').title, /Lugar (\d+)/), x = numIn(part('padre').title, /de (\d+)/);
      ok(/(profundidad|anchura)/.exec(ex.prompt)![1] === (d === 2 ? 'profundidad' : 'anchura'), `${tag}: el recorrido del nivel`);
      ok(val('k') === r0.order[k0 - 1] && val('padre') === r0.par[x], `${tag}: lugar y padre rehechos`, { order: r0.order });
    }
    if (d === 4) {
      const dj = dijS(g.W, s0), x = numIn(part('dist').title, /a (\d+)/);
      ok(g.W.flat().some(w => w !== null) && val('dist') === dj.d[x] && (!part('prev') || val('prev') === dj.prev[x]) && (!part('orden') || val('orden') === dj.fixed.indexOf(x) + 1), `${tag}: Dijkstra rehecho`, { dj });
      ok(new Set(dj.d).size === n, `${tag}: distancias distintas`);
    }
    mark(id, d, keys);
  }
  const has = (k: string, xs: string[]) => xs.every(x => seen[k]?.has(x));
  ok(has('gf-trace/1', ['nbrs']) && has('gf-trace/2', ['dfs']) && has('gf-trace/3', ['bfs']) && has('gf-trace/4', ['dist', 'comp']), 'gf-trace: los casos de cada nivel', Object.fromEntries(Object.entries(seen).map(([k, v0]) => [k, [...v0]])));
  ok(has('gf-repr/1', ['grado,aristas,suma']) && has('gf-repr/2', ['salida,entrada,unos']) && has('gf-repr/3', ['aristas,grado,casillas,listas']) && has('gf-repr/4', ['caminos,alcanza']), 'gf-repr: los casos de cada nivel');
  ok(has('gf-search/1', ['dist,capa']) && has('gf-search/2', ['k,padre']) && has('gf-search/3', ['k,padre']) && has('gf-search/4', ['dist,prev,orden']), 'gf-search: los casos de cada nivel');
}

// ── Ordenamientos avanzados (0.84.0) ──
{
  const norm = (x: string) => x.replace(/[ \t]+$/gm, '').replace(/\n+$/, '');
  const nums = (x: string) => x.split(/,\s*/).map(Number);
  const numIn = (x: string, re: RegExp) => { const m = x.match(re); if (!m) throw new Error(`sin ${re} en: ${x}`); return Number(m[1]); };
  const mergeS = (a: number[], b: number[]) => { const o: number[] = []; let i = 0, j = 0, cmp = 0; while (i < a.length && j < b.length) { cmp++; o.push(a[i] < b[j] ? a[i++] : b[j++]); } return { o: [...o, ...a.slice(i), ...b.slice(j)], cmp, rest: a.length - i + b.length - j }; };
  const tdS = (a0: number[]) => { const a = [...a0], cs: number[] = []; const go = (lo: number, hi: number) => { if (lo >= hi) return; const m = (lo + hi) >> 1; go(lo, m); go(m + 1, hi); const r0 = mergeS(a.slice(lo, m + 1), a.slice(m + 1, hi + 1)); a.splice(lo, hi - lo + 1, ...r0.o); cs.push(r0.cmp); }; go(0, a.length - 1); return cs; };
  const partS = (a: number[], lo: number, hi: number) => { const p = a[(lo + hi) >> 1]; let i = lo, j = hi, sw = 0; while (i <= j) { while (a[i] < p) i++; while (a[j] > p) j--; if (i <= j) { [a[i], a[j]] = [a[j], a[i]]; i++; j--; sw++; } } return { p, i, j, sw }; };
  const lomutoComps = (a0: number[]) => { const a = [...a0]; let cmp = 0; const go = (lo: number, hi: number) => { if (lo >= hi) return; let i = lo; for (let j = lo; j < hi; j++) { cmp++; if (a[j] < a[hi]) { [a[i], a[j]] = [a[j], a[i]]; i++; } } [a[i], a[hi]] = [a[hi], a[i]]; go(lo, i - 1); go(i + 1, hi); }; go(0, a.length - 1); return { cmp, parts: 0 }; };

  {
    ok(_so.merge2([1, 4, 9], [2, 3]).comps === 3 && _so.merge2([1, 4, 9], [2, 3]).out.join() === '1,2,3,4,9', 'so: mezcla');
    ok(_so.bottomUp([5, 1, 4, 2, 3]).map(p => p.after.join(' ')).join('|') === '1 5 2 4 3|1 2 4 5 3|1 2 3 4 5', 'so: mergesort de abajo hacia arriba');
    ok(_so.radix([31, 12, 22, 11], 2).map(p => p.after.join(' ')).join('|') === '31 11 12 22|11 12 22 31', 'so: radix estable');
    const q = _so.traceProgram({ mode: 'quick', a: [3, 1, 2] });
    ok(norm(run(q).out) === '0-2 p=1: 1 3 2\n1-2 p=3: 1 2 3', 'so: quicksort con el pivote del centro (intérprete)', run(q).out);
  }
  const seen: Record<string, Set<string>> = {};
  const mark = (id: string, d: number, k: string) => { (seen[`${id}/${d}`] ??= new Set()).add(k); };
  for (const id of ['so-trace', 'so-step', 'so-cost']) for (const d of [1, 2, 3, 4] as Difficulty[]) for (let s = 1; s <= N; s++) {
    const ex = makeExercise(id, d, s), tag = `${id}/${d}/${s}`, a = ex.answer;
    ok(ex.steps.length >= 2 && ex.answerTex.length > 0, `${tag}: dos pasos de solución y respuesta`);
    if (id === 'so-trace') {
      ok(ex.code && !ex.code.noC && ex.code.py !== undefined && ex.code.rs !== undefined && ex.code.java !== undefined, `${tag}: el programa en los cinco lenguajes`);
      for (const lang of ['c', 'cpp', 'java', 'py', 'rs'] as const) ok(!/[^\x00-\x7f]/.test((ex.code?.[lang] ?? '').replace(/[\x01-\x04][0-9]*[\x01-\x04]/g, '')), `${tag}: ${lang} en ASCII`);
      if (a.kind !== 'output' || !ex.code) { ok(false, `${tag}: salida`); continue; }
      ok(norm(run(programOf(ex.code)!.prog).out) === norm(a.expected), `${tag}: la salida es la del intérprete`);
      ok(ex.steps.some(st => st.table), `${tag}: la tabla en la solución`);
      const py = ex.code.py!.replace(/[\x01-\x04][0-9]*[\x01-\x04]/g, '');
      const arrOf = (name: string) => nums(py.match(new RegExp(`^${name} = \\[([\\d, ]+)\\]$`, 'm'))![1]);
      const mode = /def mezclar\(a, na/.test(py) ? 'merge' : /def mezclar/.test(py) ? 'bottom' : /def quick/.test(py) ? 'quick' : 'radix';
      const lines: string[] = [];
      if (mode === 'merge') { const m = mergeS(arrOf('a'), arrOf('b')); lines.push(m.o.join(' '), `comparaciones: ${m.cmp}`); ok(m.rest >= 2, `${tag}: sobran al menos dos`); }
      if (mode === 'bottom') {
        const x = arrOf('a'), n = x.length;
        for (let w = 1; w < n; w *= 2) { for (let lo = 0; lo + w < n; lo += 2 * w) { const hi = Math.min(lo + 2 * w, n); x.splice(lo, hi - lo, ...[...x.slice(lo, hi)].sort((p, q) => p - q)); } lines.push(`w=${w}: ${x.join(' ')}`); }
      }
      if (mode === 'quick') {
        const x = arrOf('a');
        const go = (lo: number, hi: number) => { const r0 = partS(x, lo, hi); lines.push(`${lo}-${hi} p=${r0.p}: ${x.join(' ')}`); if (lo < r0.j) go(lo, r0.j); if (r0.i < hi) go(r0.i, hi); };
        go(0, x.length - 1);
      }
      if (mode === 'radix') {
        let x = arrOf('a');
        const top = numIn(py, /while e <= (\d+):/);
        for (let e = 1; e <= top; e *= 10) { x = [...x].sort((p, q) => Math.floor(p / e) % 10 - Math.floor(q / e) % 10); lines.push(`e=${e}: ${x.join(' ')}`); }
        ok(x.join() === [...x].sort((p, q) => p - q).join(), `${tag}: radix termina ordenado`);
      }
      ok(norm(a.expected) === lines.join('\n'), `${tag}: la salida rehecha con el simulador`, { mode, want: lines.join('\n'), got: a.expected });
      ok((a.traps ?? []).length >= 2 && (a.traps ?? []).every(x => norm(x.expected) !== norm(a.expected)), `${tag}: dos trampas distintas de la respuesta`);
      ok(mode === (['merge', 'bottom', 'quick', 'radix'] as const)[d - 1], `${tag}: el caso del nivel`, mode);
      mark(id, d, mode);
      continue;
    }
    ok(!ex.code, `${tag}: sin programa`);
    if (a.kind !== 'proof') { ok(false, `${tag}: partes`); continue; }
    const val = (k: string) => { const p = a.parts.find(x => x.key === k); return p && p.spec.kind === 'number' ? Number(p.spec.value.n) : NaN; };
    const part = (k: string) => a.parts.find(x => x.key === k)!;
    for (const p of a.parts) if (p.spec.kind === 'number') { const v0 = p.spec.value; ok((p.spec.traps ?? []).every(x => !x.value.eq(v0)), `${tag}: ninguna trampa es la respuesta`); }
    const keys = a.parts.map(p => p.key).join(), t = ex.prompt;
    if (id === 'so-step') {
      ok(ex.steps.some(st => st.table), `${tag}: la tabla en la solución`);
      if (d === 1) {
        const A = nums(t.match(/\$A = \(([\d, ]+)\)\$/)![1]), B = nums(t.match(/\$B = \(([\d, ]+)\)\$/)![1]), m = mergeS(A, B), q = numIn(part('pos').title, /Posición (\d+)/);
        ok(val('comps') === m.cmp && val('pos') === m.o[q] && val('resto') === m.rest, `${tag}: la mezcla rehecha`);
      }
      if (d === 2) { const x = nums(t.match(/arreglo \$\(([\d, ]+)\)\$/)![1]), cs = tdS(x); ok(val('mezclas') === x.length - 1 && cs.length === x.length - 1 && val('comps') === cs.reduce((p, q) => p + q, 0) && val('ultima') === cs[cs.length - 1], `${tag}: mergesort rehecho`, cs); }
      if (d === 3) {
        const x = nums(t.match(/arreglo \$\(([\d, ]+)\)\$/)![1]), r0 = partS(x, 0, x.length - 1), q = numIn(part('pos').title, /Posición (\d+)/);
        ok(val('pivote') === r0.p && val('cambios') === r0.sw && val('pos') === x[q], `${tag}: la partición rehecha`, r0);
      }
      if (d === 4) {
        const x = nums(t.match(/arreglo \$\(([\d, ]+)\)\$/)![1]), v0 = numIn(part('cuenta').title, /de (\d+)/);
        const cnt = x.filter(y => y === v0).length, less = x.filter(y => y < v0).length;
        ok(val('cuenta') === cnt && val('acum') === cnt + less && val('pos') === less && cnt >= 2, `${tag}: el conteo rehecho`);
      }
      mark(id, d, keys);
      continue;
    }
    // so-cost
    if (d === 1) { const [na, nb] = [numIn(t, /una de (\d+)/), numIn(t, /otra de (\d+)/)]; ok(val('min') === Math.min(na, nb) && val('max') === na + nb - 1 && val('copias') === na + nb, `${tag}: cotas de la mezcla rehechas`); }
    if (d === 2) { const n = numIn(t, /\$n = (\d+)\$/), k = Math.log2(n); ok(Number.isInteger(k) && val('niveles') === k && val('mezclas') === n - 1 && val('peor') === n * k - n + 1, `${tag}: mergesort rehecho`); }
    if (d === 3) {
      const x = nums(part('comps').prompt.match(/\$\(([\d, ]+)\)\$/)![1]), m = numIn(part('ordenado').prompt, /arreglo de (\d+) números/);
      ok(val('comps') === lomutoComps(x).cmp && val('ordenado') === m * (m - 1) / 2 && val('llamadas') === m - 1 && lomutoComps(Array.from({ length: m }, (_, i) => i)).cmp === m * (m - 1) / 2, `${tag}: quicksort rehecho`);
    }
    if (d === 4) { const n = numIn(t, /\$n = (\d+)\$/), dd = numIn(t, /hasta (\d+) cifras/), k = Math.log2(n); ok(val('pasadas') === dd && val('coloca') === dd * n && val('mezcla') === n * k - n + 1, `${tag}: radix contra mergesort rehecho`); }
    mark(id, d, keys);
  }
  const has = (k: string, xs: string[]) => xs.every(x => seen[k]?.has(x));
  ok(has('so-trace/1', ['merge']) && has('so-trace/2', ['bottom']) && has('so-trace/3', ['quick']) && has('so-trace/4', ['radix']), 'so-trace: los casos de cada nivel', Object.fromEntries(Object.entries(seen).map(([k, v0]) => [k, [...v0]])));
  ok(has('so-step/1', ['comps,pos,resto']) && has('so-step/2', ['mezclas,comps,ultima']) && has('so-step/3', ['pivote,cambios,pos']) && has('so-step/4', ['cuenta,acum,pos']), 'so-step: los casos de cada nivel');
  ok(has('so-cost/1', ['min,max,copias']) && has('so-cost/2', ['niveles,mezclas,peor']) && has('so-cost/3', ['comps,ordenado,llamadas']) && has('so-cost/4', ['pasadas,coloca,mezcla']), 'so-cost: los casos de cada nivel');
}

// ── Patrón observador (0.85.0) ──
{
  const strip = (x: string) => x.replace(/[\x01-\x04][0-9]*[\x01-\x04]/g, '');
  const norm = (x: string) => x.replace(/[ \t]+$/gm, '').replace(/\n+$/, '');
  // Lo que imprime cada clase de observador al recibir x (escrito aparte del generador).
  const SAYS: Record<string, (f: number, x: number) => string | null> = {
    Pantalla: (f, x) => `pantalla ${f}: ${x}`, Alarma: (f, x) => (x > f ? `alarma: ${x} > ${f}` : null), Diferencia: (f, x) => `diferencia: ${x - f}`,
    Cliente: (f, x) => `cliente ${f}: ${x}`, Oferta: (f, x) => (x <= f ? `oferta: ${x}` : null), Ahorro: (f, x) => (x < f ? `ahorro: ${f - x}` : null),
  };
  const SUBJ = new Set(['Termometro', 'Producto']);
  /** Rehace la ejecución desde el listado de Python: objetos, suscripciones y cambios. */
  const simPy = (py0: string) => {
    const py = strip(py0);
    const guard = /if (t|nuevo) != self\.__(temp|precio):/.test(py);
    const before = /for o in self\.__obs:\n\s+o\.\w+\(self\.__\w+\)\n\s+self\.__\w+ = (t|nuevo)/.test(py);
    const objs = new Map<string, { st: string; f: number }>(), subj = new Map<string, { val: number; obs: string[] }>();
    const lines: string[] = [], per = new Map<string, number>();
    let calls = 0, notifying = 0, sets = 0;
    for (const l of py.split('\n')) {
      let m = l.match(/^(\w+) = (\w+)\((-?\d+)\)$/);
      if (m) { if (SUBJ.has(m[2])) subj.set(m[1], { val: Number(m[3]), obs: [] }); else objs.set(m[1], { st: m[2], f: Number(m[3]) }); continue; }
      m = l.match(/^(\w+)\.suscribe\((\w+)\)$/);
      if (m) { subj.get(m[1])!.obs.push(m[2]); continue; }
      m = l.match(/^(\w+)\.cambia\((-?\d+)\)$/);
      if (m) {
        const S = subj.get(m[1])!, x = Number(m[2]);
        sets++;
        if (guard && x === S.val) continue;
        notifying++;
        const shown = before ? S.val : x;
        S.val = x;
        for (const o of S.obs) { calls++; per.set(o, (per.get(o) ?? 0) + 1); const O = objs.get(o)!; const t = SAYS[O.st](O.f, shown); if (t !== null) lines.push(t); }
      }
    }
    return { out: lines.join('\n'), calls, per, notifying, sets, guard, before, subj, objs };
  };
  // El intérprete y los cinco listados con una lista de referencias.
  {
    const [F] = _ob.FAMS;
    const s = { F, objs: [{ n: 'a', K: F.kids[0], x: 3 }, { n: 'b', K: F.kids[1], x: 30 }], subs: [{ n: 'th', init: 20 }], evs: [{ k: 'sub', s: 0, o: 0 }, { k: 'set', s: 0, x: 25 }, { k: 'sub', s: 0, o: 1 }, { k: 'sub', s: 0, o: 0 }, { k: 'set', s: 0, x: 35 }] as const, guard: false };
    const p = _ob.progOf(s as never);
    ok(norm(run(p).out) === 'pantalla 3: 25\npantalla 3: 35\nalarma: 35 > 30\npantalla 3: 35', 'ob: la lista avisa en orden, con repetidos (intérprete)', run(p).out);
    const L = listingOf(p);
    const has = (lang: 'cpp' | 'java' | 'py' | 'rs', xs: string[]) => xs.every(x => strip(L[lang] ?? '').includes(x));
    ok(has('cpp', ['#include <vector>', 'vector<Observador *> obs;', 'obs.push_back(&o);', 'for (Observador *o : obs) {', 'o->actualiza(temp);']), 'ob: C++ con vector<Observador *>');
    ok(has('java', ['import java.util.ArrayList;', 'private ArrayList<Observador> obs = new ArrayList<>();', 'obs.add(o);', 'for (Observador o : obs) {']), 'ob: Java con ArrayList');
    ok(has('py', ['self.__obs = []', 'self.__obs.append(o)', 'for o in self.__obs:']), 'ob: Python con una lista');
    ok(has('rs', ["obs: Vec<&'a dyn Observador>,", 'obs: Vec::new()', "fn suscribe(&mut self, o: &'a dyn Observador) {", 'self.obs.push(o);', 'for o in &self.obs {']), 'ob: Rust con Vec<&dyn>');
    ok(norm(simPy(L.py!).out) === norm(run(p).out), 'ob: el simulador del listado coincide con el intérprete');
    // Suscribir un objeto de otra clase a una lista de una clase concreta no compila.
    const bad = { ...p, structs: p.structs!.map(d => (d.name === 'Termometro' ? _ob.subjDef(F, { as: 'Pantalla' }) : d)) };
    let tm = false; try { run(bad); } catch (e) { tm = e instanceof TypeMismatch; }
    ok(tm, 'ob: una lista de Pantalla no acepta una Alarma (no compila)');
  }
  const seen: Record<string, Set<string>> = {};
  const mark = (id: string, d: number, k0: string) => { (seen[`${id}/${d}`] ??= new Set()).add(k0); };
  for (const id of ['ob-trace', 'ob-count', 'ob-errors']) for (const d of [1, 2, 3, 4] as Difficulty[]) for (let s = 1; s <= N; s++) {
    const ex = makeExercise(id, d, s), tag = `${id}/${d}/${s}`, a = ex.answer;
    ok(ex.steps.length >= 2 && ex.answerTex.length > 0, `${tag}: dos pasos de solución y respuesta`);
    ok(!!ex.code && !!ex.code.noC && ex.code.cpp !== undefined && ex.code.java !== undefined && ex.code.rs !== undefined, `${tag}: C++, Java y Rust, y la nota de C`);
    for (const lang of ['cpp', 'java', 'py', 'rs'] as const) ok(!/[^\x00-\x7f]/.test(strip(ex.code?.[lang] ?? '')), `${tag}: ${lang} en ASCII`);
    if (!ex.code) continue;
    if (id !== 'ob-errors') {
      ok(ex.code.py !== undefined, `${tag}: versión en Python`);
      const sim = simPy(ex.code.py!), got = norm(run(programOf(ex.code)!.prog).out);
      ok(norm(sim.out) === got, `${tag}: la salida rehecha desde el listado de Python`, { sim: sim.out, got });
      ok(ex.steps.some(st => st.table), `${tag}: la tabla de la lista en la solución`);
      const kind = sim.subj.size === 2 ? 'dos' : sim.guard ? 'cambia' : [...sim.subj.values()][0].obs.length > new Set([...sim.subj.values()][0].obs).size ? 'repite' : 'una';
      ok(d === 3 ? kind === 'dos' : d === 4 ? kind === 'cambia' : kind === 'una' || kind === 'repite', `${tag}: el caso del nivel`, kind);
      mark(id, d, kind);
      if (id === 'ob-trace') {
        if (a.kind !== 'output') { ok(false, `${tag}: salida`); continue; }
        ok(norm(a.expected) === got, `${tag}: la respuesta es la salida`);
        ok((a.traps ?? []).length >= (d === 1 ? 1 : 2) && (a.traps ?? []).every(x => norm(x.expected) !== got && x.expected.trim() !== ''), `${tag}: trampas distintas de la respuesta`);
        continue;
      }
      if (a.kind !== 'proof') { ok(false, `${tag}: partes`); continue; }
      const val = (k0: string) => { const p = a.parts.find(x => x.key === k0); return p && p.spec.kind === 'number' ? Number(p.spec.value.n) : NaN; };
      for (const p of a.parts) if (p.spec.kind === 'number') { const v0 = p.spec.value; ok((p.spec.traps ?? []).every(x => !x.value.eq(v0)), `${tag}: ninguna trampa es la respuesta`); }
      ok(Number.isNaN(val('llamadas')) || val('llamadas') === sim.calls, `${tag}: llamadas rehechas`, [val('llamadas'), sim.calls]);
      ok(Number.isNaN(val('renglones')) || val('renglones') === (sim.out ? sim.out.split('\n').length : 0), `${tag}: renglones rehechos`);
      ok(Number.isNaN(val('avisos')) || val('avisos') === sim.notifying, `${tag}: avisos rehechos`);
      const tamP = a.parts.find(x => x.key === 'tam');
      if (tamP) { const sn = tamP.prompt.match(/`(\w+)\.obs`/)![1]; ok(val('tam') === sim.subj.get(sn)!.obs.length, `${tag}: tamaño de la lista rehecho`); }
      const deP = a.parts.find(x => x.key === 'de');
      if (deP) { const on = deP.prompt.match(/del objeto `(\w+)`/)![1]; ok(val('de') === (sim.per.get(on) ?? 0), `${tag}: avisos al objeto rehechos`); }
      ok(a.parts.length === 3, `${tag}: tres partes`);
      continue;
    }
    // ob-errors: el programa con error no compila (sin versión en Python) o imprime otra cosa; el bueno imprime lo esperado.
    if (a.kind !== 'choice') { ok(false, `${tag}: opciones`); continue; }
    const label = a.options.find(o => o.id === a.correct)!.label;
    const want = ex.given!.slice(1).map(x => x.replace(/^`|`$/g, '')).join('\n');
    let out: string | null = null, err: unknown = null;
    try { out = norm(run(programOf(ex.code)!.prog).out); } catch (e) { err = e; }
    const bug = /^No tiene errores/.test(label) ? 'ok' : /no compila/.test(label) ? (/concreta/.test(label) ? 'concrete' : 'noImpl') : /antes de guardar/.test(label) ? 'before' : 'late';
    if (bug === 'ok') ok(out === want, `${tag}: sin error imprime lo esperado`);
    else if (bug === 'concrete' || bug === 'noImpl') ok(err instanceof TypeMismatch && !!ex.code.noPy && ex.code.py === undefined, `${tag}: el error de tipos no compila y no tiene Python`);
    else { ok(out !== null && out !== want && ex.code.py !== undefined, `${tag}: el error corre e imprime otra cosa`); if (out !== null) ok(norm(simPy(ex.code.py!).out) === out, `${tag}: la salida con error rehecha desde Python`); }
    if (bug === 'before' && ex.code.py) ok(simPy(ex.code.py).before, `${tag}: avisa antes de guardar`);
    if (bug !== 'ok') { const fixed = ex.steps.find(st => st.code)?.code; ok(!!fixed && norm(run(programOf(fixed)!.prog).out) === want, `${tag}: el corregido imprime lo esperado`); }
    ok(new Set(a.options.map(o => o.label)).size === 4, `${tag}: cuatro opciones distintas`);
    mark(id, d, bug);
  }
  const has = (k0: string, xs: string[]) => xs.every(x => seen[k0]?.has(x));
  ok(has('ob-trace/2', ['repite']) && has('ob-trace/3', ['dos']) && has('ob-trace/4', ['cambia']), 'ob-trace: los casos de cada nivel', Object.fromEntries(Object.entries(seen).map(([k0, v0]) => [k0, [...v0]])));
  ok(has('ob-count/3', ['dos']) && has('ob-count/4', ['cambia']), 'ob-count: los casos de cada nivel');
  ok(has('ob-errors/1', ['ok', 'concrete', 'noImpl', 'late']) && has('ob-errors/2', ['concrete', 'noImpl', 'before', 'late']), 'ob-errors: los casos de cada nivel');
}

console.log(`prog3: ${checks - fails}/${checks} comprobaciones`);
if (fails) process.exit(1);
