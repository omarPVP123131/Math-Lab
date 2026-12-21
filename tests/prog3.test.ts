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
import { TypeMismatch } from '../src/domain/programming/lang';

let fails = 0, checks = 0;
const ok = (c: unknown, name: string, detail?: unknown) => { checks++; if (!c) { fails++; console.log('FALLO', name, detail === undefined ? '' : JSON.stringify(detail, (_, x) => typeof x === 'bigint' ? String(x) : x)); } };
const N = Number(process.env.N ?? 30);
const v = (name: string) => ({ k: 'var', name } as const);

// ── La materia ──
ok(AREA_LABEL.prog3 === 'Programación 3' && AREA_SLUG.prog3 === 'programacion-3', 'nombre y dirección de Programación 3');
ok(JSON.stringify(AREA_TOPICS.prog3) === JSON.stringify(['abstract', 'exceptions', 'generics', 'lists', 'maps', 'patterns']), 'temas de Programación 3');
ok(AREA_UNITS.prog3.flatMap(u => u.topics).join() === AREA_TOPICS.prog3.join(), 'las unidades cubren los temas');
ok(GENERATORS.filter(g => AREA_TOPICS.prog3.includes(g.topic)).map(g => g.id).join() === 'ab-trace,ab-can,ab-errors,ex-trace,ex-catch,ex-errors,gn-trace,gn-type,gn-inst,li-trace,li-final,li-errors,co-trace,co-final,co-errors,pt-trace,pt-which,pt-errors', 'tipos de Programación 3 en orden');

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

console.log(`prog3: ${checks - fails}/${checks} comprobaciones`);
if (fails) process.exit(1);
