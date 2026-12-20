// Programación 1: semántica del intérprete común a C, C++ y Java (división entera que trunca hacia cero,
// residuo con el signo del dividendo, conversiones, incrementos, cortocircuito, switch con fall-through y
// ciclos), listados en los tres lenguajes y verificación de la salida escrita por el alumno.
// La comparación con compiladores reales está en scripts/verify-programs.ts (npm run verify:programs).
import { emitPython } from '../src/domain/programming/python';
import { pyVersion, rsVersion } from '../src/domain/programming/lang';
import { emitRust, NoRust } from '../src/domain/programming/rust';
import { read } from '../src/domain/programming/lang';
import { arr, aset, at, at2, bin, box, bvar, call, cast, ch, chr, dbl, decl, deref, dset, exec, fn, inc, int, len, listing, listingOf, mat, mset, mstep, mzeros, peq, print, ptr, rarg, ret, rset, rstep, run, rvar, set, step, str, v, zeros, sdecl, scopy, salias, fset, fld, optr, mexec, sval, sref, oself, type Expr, type Program, type Stmt } from '../src/domain/programming/lang';
import { binaria, bubble, bubblePasses, insertion, insertionPasses, muestra, selection, selectionPasses } from '../src/domain/programming/sorting/lib';
import { checkOutput } from '../src/checking/output';
import { check } from '../src/checking/check';
import { traceOf } from '../src/domain/programming/stepper';
import { GENERATORS, makeExercise } from '../src/domain/registry';
import { AREA_TOPICS } from '../src/domain/types';

let fails = 0, checks = 0;
const ok = (c: unknown, name: string, detail?: unknown) => { checks++; if (!c) { fails++; console.log('FALLO', name, detail ?? ''); } };
const out = (body: Stmt[]) => run(body).out;

// Aritmética entera y conversiones.
ok(out([print(true, bin('/', int(-7), int(2)), ' ', bin('%', int(-7), int(2)), ' ', bin('%', int(7), int(-2)))]) === '-3 -1 1\n', 'división y residuo con negativos');
const val = (body: Stmt[], x: string) => { const w = run(body).env.get(x); return w && 'v' in w ? `${w.t} ${w.v.toString()}` : String(w); };
ok(val([decl('double', ['r', bin('/', int(7), dbl(2))])], 'r') === 'double 7/2', 'división real con un double');
ok(val([decl('double', ['r', bin('/', int(7), int(2))])], 'r') === 'double 3', 'división entera antes de guardar en un double');
ok(val([decl('int', ['r', cast('int', dbl(-27, 10))])], 'r') === 'int -2', '(int) trunca hacia cero');
ok(out([print(true, cast('int', dbl(-27, 10)))]) === '-2\n', 'se imprime el entero convertido');
// Imprimir un double: printf, cout y println formatean distinto un double entero (3, 3.0) o uno inexacto en binario
// (0.1); esos se rechazan. Desde 0.76.0 se imprimen los demás, con seis cifras a lo más (0.5, 7.25).
for (const [x, why] of [[dbl(3, 1), 'entero'], [dbl(1, 10), 'inexacto en binario'], [dbl(1234567, 4), 'de más de seis cifras']] as const) {
  let threw = false; try { run([print(true, x)]); } catch { threw = true; } ok(threw, `imprimir un double ${why} se rechaza`);
}
ok(out([print(true, dbl(1, 2), ' ', dbl(29, 4))]) === '0.5 7.25\n', 'se imprime un double exacto de pocas cifras');
// a++ + ++a es comportamiento indefinido en C y C++ (en Java vale 12): el intérprete lo rechaza.
{ let threw = false; try { run([decl('int', ['a', int(5)]), decl('int', ['b', bin('+', inc('a', '++', true), inc('a', '++', false))])]); } catch { threw = true; } ok(threw, 'a++ + ++a se rechaza'); }
ok(out([decl('int', ['a', int(5)]), decl('int', ['b', bin('*', inc('a', '++', true), int(2))]), print(true, v('a'), ' ', v('b'))]) === '6 10\n', 'a++ vale el valor anterior');
ok(out([decl('int', ['a', int(5)]), decl('int', ['b', bin('*', inc('a', '++', false), int(2))]), print(true, v('a'), ' ', v('b'))]) === '6 12\n', '++a vale el nuevo');
// Cortocircuito: el lado derecho no se evalúa.
{
  const body: Stmt[] = [decl('int', ['i', int(0)], ['j', int(0)]), { k: 'if', c: bin('&&', bin('>', v('i'), int(5)), bin('>', inc('j', '++', true), int(0))), then: [] }, print(true, v('j'))];
  ok(out(body) === '0\n', 'cortocircuito de &&');
  ok(run(body, { noShort: true }).out === '1\n', 'sin cortocircuito (trampa) se evalúa el lado derecho');
}
// switch sin break.
{
  const sw: Stmt = { k: 'switch', e: v('x'), cases: [
    { labels: [1], body: [print(false, 'a')] },
    { labels: [2], body: [print(false, 'b')] },
    { labels: [], dflt: true, body: [print(false, 'c'), { k: 'break' }] },
    { labels: [3], body: [print(false, 'd')] },
  ] };
  ok(out([decl('int', ['x', int(1)]), sw]) === 'abc', 'fall-through hasta el break de default');
  ok(out([decl('int', ['x', int(3)]), sw]) === 'd', 'case 3 después de default');
  ok(out([decl('int', ['x', int(9)]), sw]) === 'c', 'default en medio');
}
// Ciclos: valor final del contador y do-while que se ejecuta una vez.
{
  const r = run([decl('int', ['c', int(0)], ['i']), { k: 'for', init: set('i', int(1)), c: bin('<=', v('i'), int(10)), upd: set('i', int(3), '+='), body: [step('c')] }]);
  ok(String(r.env.get('i')?.t === 'int' && (r.env.get('i') as { v: { n: bigint } }).v.n) === '13' && (r.env.get('c') as { v: { n: bigint } }).v.n === 4n, 'for con paso 3: i = 13, cuatro vueltas');
  ok(out([decl('int', ['x', int(5)]), { k: 'do', body: [print(false, v('x')), set('x', int(1), '-=')], c: bin('>', v('x'), int(10)) }]) === '5', 'do-while ejecuta una vez');
  let threw = false;
  try { run([decl('int', ['x', int(0)]), { k: 'while', c: bin('>=', v('x'), int(0)), body: [step('x')] }], { maxSteps: 500 }); } catch { threw = true; }
  ok(threw, 'un ciclo infinito se detecta');
}
// Listados.
{
  const l = listing([decl('int', ['x', int(3)]), print(true, 'x = ', v('x'))], true);
  ok(l.c.includes('printf("x = %d\\n", x);') && l.c.includes('#include <stdio.h>'), 'listado en C', l.c);
  ok(l.cpp.includes('cout << "x = " << x << endl;'), 'listado en C++', l.cpp);
  ok(l.java!.includes('System.out.println("x = " + x);') && l.java!.includes('public class Main'), 'listado en Java', l.java);
}
// Verificación de la salida.
{
  const spec = { kind: 'output' as const, expected: '1 2 3 \nfin' };
  ok(checkOutput(spec, '1 2 3\r\nfin\n\n').status === 'correct', 'espacios finales, \\r\\n y saltos finales no cuentan');
  ok(checkOutput(spec, '1 2 3 fin').status === 'partial', 'faltan saltos de línea: parcial');
  ok(checkOutput(spec, '123\nfin').status === 'partial', 'faltan espacios: parcial');
  const w = checkOutput(spec, '1 2 3\nfn');
  ok(w.status === 'wrong' && w.message.includes('línea 2') && w.message.includes('primera línea es correcta'), 'mensaje de la primera línea distinta', w);
  ok(checkOutput(spec, '1 2 3').message.includes('Faltan líneas'), 'faltan líneas');
  ok(checkOutput(spec, '   ').status === 'error', 'respuesta vacía');
}
// Funciones: paso por valor, variables locales, recursión y reglas de rechazo.
{
  const dup = fn('duplica', 'void', [['int', 'x']], [set('x', int(2), '*='), print(true, 'dentro ', v('x'))]);
  const fact = fn('fact', 'int', [['int', 'n']], [{ k: 'if', c: bin('<=', v('n'), int(1)), then: [ret(int(1))] }, ret(bin('*', v('n'), call('fact', bin('-', v('n'), int(1)))))]);
  const p: Program = { funcs: [dup, fact], main: [decl('int', ['x', int(5)]), exec('duplica', v('x')), print(true, 'fuera ', v('x')), print(true, call('fact', int(6)))] };
  const r = run(p);
  ok(r.out === 'dentro 10\nfuera 5\n720\n', 'paso por valor y recursión', r.out);
  ok(run(p, { byRef: true }).out.includes('fuera 10'), 'trampa por referencia');
  ok(r.calls.length === 7 && r.calls[6].depth === 6 && r.calls[1].ret?.t === 'int', 'tabla de llamadas', r.calls.length);
  const L = listingOf(p);
  ok(L.c.includes('void duplica(int x) {') && L.c.indexOf('int fact(int n)') < L.c.indexOf('int main(void)'), 'C: funciones antes de main');
  ok(L.java!.includes('    static int fact(int n) {') && L.java!.includes('System.out.println(fact(6));'), 'Java: métodos static');
  ok(L.cpp.includes('cout << fact(6) << endl;'), 'C++: llamada en cout');
  const noArgs = fn('cinco', 'int', [], [ret(int(5))]);
  const q = listingOf({ funcs: [noArgs], main: [print(true, call('cinco'))] });
  ok(q.c.includes('int cinco(void)') && q.cpp.includes('int cinco()') && q.java!.includes('static int cinco()'), 'función sin parámetros');
  const loud = fn('f', 'int', [['int', 'n']], [print(false, v('n'), ' '), ret(v('n'))]);
  const rejects = (prog: Program, msg: string, name: string) => { try { run(prog); ok(false, name, 'no se rechazó'); } catch (e) { ok((e as Error).message.includes(msg), name, (e as Error).message); } };
  rejects({ funcs: [loud], main: [print(true, call('f', int(1)))] }, 'dentro de una impresión', 'una función que imprime dentro de cout/printf');
  rejects({ funcs: [loud], main: [decl('int', ['a', bin('+', call('f', int(1)), call('f', int(2)))])] }, 'dos llamadas', 'dos llamadas hermanas que imprimen');
  rejects({ funcs: [fn('g', 'int', [['int', 'n']], [{ k: 'if', c: bin('>', v('n'), int(0)), then: [ret(v('n'))] }])], main: [decl('int', ['a', call('g', int(-1))])] }, 'sin return', 'función int que termina sin return');
  rejects({ funcs: [fn('g', 'int', [['int', 'n']], [ret(call('g', v('n')))])], main: [decl('int', ['a', call('g', int(1))])] }, 'recursión demasiado profunda', 'recursión infinita');
  rejects({ funcs: [dup], main: [decl('int', ['a', call('duplica', int(1))])] }, 'void', 'usar el valor de una función void');
  rejects({ funcs: [fn('h', 'int', [['int', 'n']], [ret(dbl(5, 2))])], main: [decl('int', ['a', call('h', int(1))])] }, 'double', 'devolver un double en una función int');
  // g(f(x)): los argumentos se evalúan antes de la llamada en los tres lenguajes, así que se acepta.
  const g = fn('g', 'int', [['int', 'n']], [print(false, 'g '), ret(bin('+', v('n'), int(1)))]);
  ok(run({ funcs: [loud, g], main: [decl('int', ['a', call('g', call('f', int(3)))]), print(true, v('a'))] }).out === '3 g 4\n', 'llamada anidada que imprime');
  // Un return dentro de un ciclo termina la función.
  const first = fn('primero', 'int', [['int', 'n']], [{ k: 'for', init: decl('int', ['i', int(2)]), c: bin('<=', v('i'), v('n')), upd: step('i'), body: [{ k: 'if', c: bin('==', bin('%', v('n'), v('i')), int(0)), then: [ret(v('i'))] }] }, ret(v('n'))]);
  ok(run({ funcs: [first], main: [print(true, call('primero', int(91)))] }).out === '7\n', 'return dentro de un for');
  // Trampas de la salida.
  const spec = { kind: 'output' as const, expected: 'a\nb', traps: [{ expected: 'b\na', message: 'Orden inverso.' }] };
  ok(checkOutput(spec, 'b\na  \n').message.includes('Orden inverso.') && checkOutput(spec, 'b\na').status === 'wrong', 'trampa de salida');
}

// Arreglos y cadenas: se comparten al pasarlos a funciones, se rechazan los índices fuera de rango y la
// longitud de una cadena solo se guarda en un int (compararla o imprimirla directamente da avisos en gcc/g++).
{
  const rejects = (prog: Program, msg: string, name: string) => { try { run(prog); ok(false, name, 'no se rechazó'); } catch (e) { ok((e as Error).message.includes(msg), name, (e as Error).message); } };
  const forI = (n: Expr, body: Stmt[]): Stmt => ({ k: 'for', init: decl('int', ['i', int(0)]), c: bin('<', v('i'), n), upd: step('i'), body });
  const dobla = fn('dobla', 'void', [['int[]', 'a'], ['int', 'n']], [forI(v('n'), [aset('a', v('i'), int(2), '*=')]), set('n', int(0))]);
  const p: Program = { funcs: [dobla], main: [arr('a', [3, 1, 4]), decl('int', ['n', int(3)]), exec('dobla', v('a'), v('n')), forI(v('n'), [print(false, at('a', v('i')), ' ')]), print(true, v('n'))] };
  ok(run(p).out === '6 2 8 3\n', 'un arreglo pasado a una función se modifica; un int no');
  ok(run(p, { copyArrays: true }).out === '3 1 4 3\n', 'trampa: el arreglo copiado');
  rejects({ funcs: [], main: [arr('a', [1, 2, 3]), print(true, at('a', int(3)))] }, 'fuera de rango', 'a[n] está fuera del arreglo');
  rejects({ funcs: [], main: [arr('a', [1, 2, 3]), aset('a', int(-1), int(0))] }, 'fuera de rango', 'a[-1] está fuera del arreglo');
  rejects({ funcs: [], main: [str('s', 'hola'), print(true, len('s'))] }, 'se guarda primero en un int', 'strlen dentro de una impresión');
  rejects({ funcs: [], main: [str('s', 'hola'), print(true, chr('s', int(4)))] }, 'fuera de la cadena', 's[4] de una cadena de 4 caracteres');
  const q: Program = { funcs: [], main: [str('s', 'hola'), decl('int', ['n', len('s')]), print(true, chr('s', bin('-', v('n'), int(1))), ' ', bin('-', chr('s', int(0)), ch('a')))] };
  ok(run(q).out === 'a 7\n', 'caracteres y aritmética de caracteres');
  const L = listingOf(q);
  ok(L.c.includes('#include <string.h>') && L.c.includes('char s[] = "hola";') && L.c.includes('int n = strlen(s);') && L.c.includes('printf("%c %d\\n", s[n - 1], s[0] - \'a\');'), 'cadena en C', L.c);
  ok(L.cpp.includes('#include <string>') && L.cpp.includes('string s = "hola";') && L.cpp.includes('int n = s.length();'), 'cadena en C++', L.cpp);
  ok(L.java!.includes('String s = "hola";') && L.java!.includes('s.charAt(n - 1)') && L.java!.includes("(s.charAt(0) - 'a')"), 'cadena en Java', L.java);
  const z = listingOf({ funcs: [], main: [zeros('f', 26), print(true, at('f', int(0)))] });
  ok(z.c.includes('int f[26] = {0};') && z.java!.includes('int[] f = new int[26];'), 'arreglo de ceros en cada lenguaje');
}

// Matrices: se comparten como los arreglos, cada índice se revisa con su propio límite (m[0][cols] está fuera
// aunque la memoria de C lo pondría en la fila siguiente) y el parámetro lleva el número de columnas en C y C++.
{
  const rejects = (prog: Program, msg: string, name: string) => { try { run(prog); ok(false, name, 'no se rechazó'); } catch (e) { ok((e as Error).message.includes(msg), name, (e as Error).message); } };
  const loopV = (name: string, n: Expr, body: Stmt[]): Stmt => ({ k: 'for', init: decl('int', [name, int(0)]), c: bin('<', v(name), n), upd: step(name), body });
  const uno = fn('uno', 'void', [['int[][]', 'm', 3], ['int', 'filas']], [loopV('i', v('filas'), [mstep('m', v('i'), int(2))]), set('filas', int(0))]);
  const p: Program = { funcs: [uno], main: [mat('m', [[1, 2, 3], [4, 5, 6]]), mzeros('z', 2, 2), decl('int', ['filas', int(2)]), exec('uno', v('m'), v('filas')), mset('z', int(1), int(0), at2('m', int(1), int(2))), print(true, at2('m', int(0), int(2)), ' ', at2('z', int(1), int(0)), ' ', v('filas'))] };
  ok(run(p).out === '4 7 2\n', 'una matriz pasada a una función se modifica');
  ok(run(p, { copyArrays: true }).out === '3 6 2\n', 'trampa: la matriz copiada');
  rejects({ funcs: [], main: [mat('m', [[1, 2], [3, 4]]), print(true, at2('m', int(0), int(2)))] }, 'columna', 'm[0][2] en una matriz de 2 columnas');
  rejects({ funcs: [], main: [mat('m', [[1, 2], [3, 4]]), print(true, at2('m', int(2), int(0)))] }, 'fila', 'm[2][0] en una matriz de 2 filas');
  rejects({ funcs: [uno], main: [mat('m', [[1, 2], [3, 4]]), exec('uno', v('m'), int(2))] }, 'columnas', 'matriz de otro número de columnas');
  const L = listingOf(p);
  ok(L.c.includes('void uno(int m[][3], int filas)') && L.c.includes('int m[2][3] = {{1, 2, 3}, {4, 5, 6}};') && L.c.includes('int z[2][2] = {{0}};'), 'matriz en C', L.c);
  ok(L.java!.includes('static void uno(int[][] m, int filas)') && L.java!.includes('int[][] m = {{1, 2, 3}, {4, 5, 6}};') && L.java!.includes('int[][] z = new int[2][2];'), 'matriz en Java', L.java);
}

// Apuntadores y referencias: *p es la variable misma, p = &b cambia el destino, p == q compara direcciones; un
// parámetro por referencia es int *x en C, int &x en C++ y un arreglo de un elemento en Java.
{
  const rejects = (prog: Program, msg: string, name: string) => { try { run(prog); ok(false, name, 'no se rechazó'); } catch (e) { ok((e as Error).message.includes(msg), name, (e as Error).message); } };
  const p: Program = { funcs: [], main: [box('a', int(5)), box('b', int(9)), ptr('p', 'a', 'addr'), ptr('q', 'p', 'name'), dset('p', int(3), '+='), ptr('p', 'b', 'addr', false), dset('q', deref('p'), '+='), print(true, bvar('a'), ' ', bvar('b'), ' ', deref('p')), { k: 'if', c: peq('p', 'q'), then: [print(true, 'iguales')], els: [print(true, 'distintos')] }] };
  ok(run(p).out === '17 9 9\ndistintos\n', 'apuntadores: *p, p = &b y p == q', run(p).out);
  ok(run(p).mem[2].ptrs.p === 'a' && run(p).mem[5].ptrs.p === 'b' && run(p).mem[7].boxes.a === 17, 'tabla de memoria', run(p).mem);
  const L = listingOf(p);
  ok(L.c.includes('int *p = &a;') && L.c.includes('int *q = p;') && L.c.includes('*p += 3;') && L.c.includes('p = &b;') && L.c.includes('if (p == q)'), 'apuntadores en C', L.c);
  ok(L.java!.includes('int[] a = {5};') && L.java!.includes('int[] p = a;') && L.java!.includes('p[0] += 3;') && L.java!.includes('p = b;') && L.java!.includes('arreglo de 1 elemento'), 'apuntadores en Java', L.java);
  const sw = fn('cambia', 'void', [['int&', 'x'], ['int', 'y']], [decl('int', ['t', rvar('x')]), rset('x', v('y')), set('y', v('t')), rstep('x')]);
  const q: Program = { funcs: [sw], main: [box('a', int(1)), decl('int', ['b', int(2)]), exec('cambia', rarg('a'), v('b')), print(true, bvar('a'), ' ', v('b'))] };
  ok(run(q).out === '3 2\n', 'parámetro por referencia y por valor');
  ok(run(q, { refAsValue: true }).out === '1 2\n', 'trampa: el & olvidado');
  const R = listingOf(q);
  ok(R.c.includes('void cambia(int *x, int y)') && R.c.includes('int t = *x;') && R.c.includes('(*x)++;') && R.c.includes('cambia(&a, b);'), 'referencia en C', R.c);
  ok(R.cpp.includes('void cambia(int &x, int y)') && R.cpp.includes('int t = x;') && R.cpp.includes('x++;') && R.cpp.includes('cambia(a, b);'), 'referencia en C++', R.cpp);
  ok(R.java!.includes('static void cambia(int[] x, int y)') && R.java!.includes('x[0]++;') && R.java!.includes('cambia(a, b);'), 'referencia en Java', R.java);
  rejects({ funcs: [], main: [decl('int', ['a', int(1)]), ptr('p', 'a', 'addr')] }, 'variable compartida', '&a de una variable no compartida');
  rejects({ funcs: [], main: [box('a', int(1)), ptr('p', 'a', 'name')] }, 'falta el &', 'int *p = a con a entero');
  rejects({ funcs: [], main: [arr('a', [1, 2]), arr('b', [3, 4]), ptr('a', 'b', 'name', false)] }, 'no es un apuntador', 'un arreglo no se reasigna');
  const al: Program = { funcs: [], main: [arr('a', [1, 2, 3]), ptr('b', 'a', 'name'), aset('b', int(1), int(7)), dset('b', int(10), '+=', int(2)), print(true, at('a', int(1)), ' ', at('a', int(2)))] };
  ok(run(al).out === '7 13\n', 'un apuntador a un arreglo es un alias');
}

// Estructuras y clases: asignar una estructura la copia (en Java, con new), un apuntador o referencia es el mismo
// objeto, y una función recibe la estructura por valor (copia) o por referencia.
{
  const rejects = (prog: Program, msg: string, name: string) => { try { run(prog); ok(false, name, 'no se rechazó'); } catch (e) { ok((e as Error).message.includes(msg), name, (e as Error).message); } };
  const P = { name: 'Punto', fields: ['x', 'y'] };
  const p: Program = { structs: [P], funcs: [], main: [sdecl('Punto', 'a', [int(3), int(7)]), scopy('Punto', 'b', 'a'), salias('Punto', 'r', 'a'), fset('b', 'x', int(10), '+='), fset(optr('r'), 'y', int(1)), print(true, fld('a', 'x'), ' ', fld('a', 'y'), ' ', fld('b', 'x'), ' ', fld('b', 'y'))] };
  ok(run(p).out === '3 1 13 7\n', 'copia y alias de una estructura', run(p).out);
  ok(run(p, { shareStructs: true }).out === '13 1 13 1\n', 'trampa: la copia compartida');
  ok(run(p, { copyStructs: true }).out === '3 7 13 7\n', 'trampa: el alias como copia');
  const L = listingOf(p);
  ok(L.c.includes('struct Punto {') && L.c.includes('struct Punto a = {3, 7};') && L.c.includes('struct Punto b = a;') && L.c.includes('struct Punto *r = &a;') && L.c.includes('r->y = 1;'), 'estructura en C', L.c);
  ok(L.cpp.includes('Punto b = a;') && L.cpp.includes('Punto &r = a;') && L.cpp.includes('r.y = 1;'), 'estructura en C++', L.cpp);
  ok(L.java!.includes('Punto a = new Punto(3, 7);') && L.java!.includes('Punto b = new Punto(a.x, a.y);') && L.java!.includes('Punto r = a;'), 'estructura en Java', L.java);
  const crece = fn('crece', 'void', [['S&', 'q', 'Punto']], [fset(optr('q'), 'x', int(2), '*=')]);
  const nada = fn('nada', 'void', [['S', 'q', 'Punto']], [fset('q', 'x', int(0))]);
  const f: Program = { structs: [P], funcs: [crece, nada], main: [sdecl('Punto', 'a', [int(3), int(7)]), exec('crece', sref('a')), exec('nada', sval('a', 'Punto', true)), print(true, fld('a', 'x'))] };
  ok(run(f).out === '6\n', 'estructura por referencia y por valor', run(f).out);
  ok(run(f, { shareStructs: true }).out === '0\n', 'trampa: el paso por valor compartido');
  const F = listingOf(f);
  ok(F.c.includes('void crece(struct Punto *q)') && F.c.includes('crece(&a);') && F.c.includes('nada(a);'), 'parámetros de estructura en C', F.c);
  ok(F.java!.includes('nada(new Punto(a.x, a.y));'), 'copia explícita en Java', F.java);
  const C = { name: 'Contador', fields: ['n'], cls: true, self: 'ct', methods: [fn('suma', 'void', [['int', 'k']], [fset(oself('ct'), 'n', v('k'), '+=')])] };
  const m: Program = { structs: [C], funcs: [], main: [sdecl('Contador', 'ct', [int(1)]), mexec('ct', 'suma', int(4)), print(true, fld('ct', 'n'))] };
  ok(run(m).out === '5\n', 'método de una clase', run(m).out);
  const M = listingOf(m);
  ok(M.c.includes('suma(&ct, 4);') && M.cpp.includes('class Contador') && M.cpp.includes('ct.suma(4);') && M.java!.includes('ct.suma(4);'), 'método en C, C++ y Java', M);
  rejects({ structs: [P], funcs: [], main: [sdecl('Punto', 'a', [int(3)])] }, '', 'faltan campos al declarar');
}

// Búsqueda y ordenamiento: los tres algoritmos del intérprete imprimen las mismas pasadas que sus versiones
// en TypeScript (con las que se escriben las soluciones), y la búsqueda binaria encuentra cada elemento.
{
  const algos = [['burbuja', bubble({ passes: true }), bubblePasses], ['selección', selection({ passes: true }), selectionPasses], ['inserción', insertion({ passes: true }), insertionPasses]] as const;
  for (const a of [[5, 1, 4, 2, 8], [9, 7, 5, 3, 1, 0], [1, 2, 3, 4], [3, 3, 1, 2]]) for (const [name, body, ts] of algos) {
    const out = run({ funcs: [muestra], main: [arr('a', a), decl('int', ['n', int(a.length)]), body] }).out;
    const want = ts(a).map(p => p.after.join(' ') + ' \n').join('');
    ok(out === want, `${name} de {${a.join(', ')}}: pasadas`, { out, want });
  }
  const s = [2, 5, 8, 13, 21, 34, 55];
  const found = s.map(x => run({ funcs: [binaria()], main: [arr('a', s), decl('int', ['n', int(s.length)]), print(true, call('binaria', v('a'), v('n'), int(x)))] }).out);
  ok(found.join('') === '0\n1\n2\n3\n4\n5\n6\n', 'búsqueda binaria de cada elemento', found);
  ok(run({ funcs: [binaria()], main: [arr('a', s), decl('int', ['n', int(s.length)]), print(true, call('binaria', v('a'), v('n'), int(9)))] }).out === '-1\n', 'búsqueda binaria de un valor ausente');
}

// Cada ejercicio muestra un programa completo, distinto en cada lenguaje (si fuera el mismo texto en C, C++ y Java,
// cambiar de pestaña no cambiaría nada).
const pyTypes = new Map<string, number>(), rsTypes = new Map<string, number>();
for (const g of GENERATORS.filter(g => AREA_TOPICS.programming.includes(g.topic))) for (const d of [1, 2, 3, 4] as const) for (let seed = 1; seed <= 8; seed++) {
  // En «Escritura de programas» el listado completo está en la solución (el enunciado no tiene programa).
  const ex = makeExercise(g.id, d, seed);
  const code = ex.answer.kind === 'code' ? ex.steps.find(st => st.code)?.code : ex.code;
  const id = `${g.id}/${d}/${seed}`;
  ok(code, `${id}: tiene listado`);
  if (!code) continue;
  ok(code.c !== code.cpp && code.c !== code.java && code.cpp !== code.java, `${id}: el listado es distinto en cada lenguaje`);
  ok(code.c.includes('int main(void)') && code.cpp.includes('int main()') && code.java!.includes('public static void main'), `${id}: programa completo con main`);
  // Python: o hay versión (solo ASCII, sin llaves de bloque ni punto y coma) o una razón.
  ok((code.py === undefined) !== (code.noPy === undefined), `${id}: versión en Python o la razón de que no la haya`, code.noPy);
  if (code.py !== undefined) ok(!/;\s*$/m.test(code.py) && !/[^\x00-\x7f]/.test(code.py) && !/\b(printf|cout|System\.out|int main)\b/.test(code.py), `${id}: la versión en Python parece Python`, code.py);
  pyTypes.set(g.id, (pyTypes.get(g.id) ?? 0) + (code.py !== undefined ? 1 : 0));
  // Rust: o hay versión (solo ASCII, con println! o print!, sin printf ni cout) o una razón.
  ok((code.rs === undefined) !== (code.noRs === undefined), `${id}: versión en Rust o la razón de que no la haya`, code.noRs);
  if (code.rs !== undefined) ok(!/[^\x00-\x7f]/.test(code.rs) && /\bfn main\(\)/.test(code.rs) && !/\b(printf|cout|System\.out|int main|def )\b/.test(code.rs) && !/\+\+|--/.test(code.rs.replace(/\/\/.*$/gm, '')), `${id}: la versión en Rust parece Rust`, code.rs);
  rsTypes.set(g.id, (rsTypes.get(g.id) ?? 0) + (code.rs !== undefined ? 1 : 0));
}
ok([...rsTypes.values()].filter(n => n > 0).length >= 0.7 * rsTypes.size, 'tipos con versión en Rust', Object.fromEntries(rsTypes));
// Al menos 3 de cada 4 tipos de ejercicio tienen versión en Python en alguna semilla.
ok([...pyTypes.values()].filter(n => n > 0).length >= 0.75 * pyTypes.size, 'tipos con versión en Python', Object.fromEntries(pyTypes));

// ── Versión en Python (0.29.0) ──
{
  const py = (body: Stmt[]) => emitPython({ funcs: [], main: body }, false);
  ok(py([decl('int', ['a', int(7)], ['b', bin('/', v('a'), int(2))]), print(true, v('b'))]).includes('b = a // 2'), 'la división entera se escribe con //');
  ok(py([decl('int', ['s', int(0)]), { k: 'for', init: decl('int', ['i', int(0)]), c: bin('<', v('i'), int(5)), upd: step('i'), body: [set('s', v('i'), '+=')] }]).includes('for i in range(5):'), 'for con contador: range');
  ok(py([decl('int', ['i', int(0)]), { k: 'do', body: [step('i')], c: bin('<', v('i'), int(3)) }]).includes('while True:'), 'do-while: while True con break');
  const neg7 = { funcs: [], main: [decl('int', ['a', int(-7)]), print(true, bin('/', v('a'), int(2)))] } as Program;
  ok('noPy' in pyVersion(neg7, true) && /negativos/.test((pyVersion(neg7, true) as { noPy: string }).noPy), '-7 / 2 no tiene versión en Python (// redondea hacia abajo)');
  const pos = { funcs: [], main: [decl('int', ['a', int(7)]), print(true, bin('/', v('a'), int(2)), ' ', bin('%', v('a'), int(2)))] } as Program;
  ok('py' in pyVersion(pos, true), 'con positivos sí hay versión en Python');
  { let threw = false; try { emitPython({ funcs: [], main: [decl('int', ['a', int(1)], ['b', bin('+', inc('a', '++', true), int(1))])] }, false); } catch { threw = true; } ok(threw, 'a++ dentro de una expresión no tiene versión en Python'); }
  ok(run([decl('int', ['a', int(-7)]), print(true, bin('/', v('a'), int(2)), ' ', bin('%', v('a'), int(2)))], { py: true }).out === '-4 1\n', 'con py, // y % redondean hacia abajo');
}
// ── Versión en Rust (0.30.0) ──
{
  const r = (body: Stmt[], funcs: Program['funcs'] = []) => emitRust({ funcs, main: body }, true);
  const neg7 = { funcs: [], main: [decl('int', ['a', int(-7)]), print(true, bin('/', v('a'), int(2)), ' ', bin('%', v('a'), int(2)))] } as Program;
  ok('rs' in rsVersion(neg7, true) && (rsVersion(neg7, true) as { rs: string }).rs.includes('a / 2'), '-7 / 2 sí tiene versión en Rust (trunca hacia cero como C)');
  ok(r([decl('int', ['s', int(0)]), { k: 'for', init: decl('int', ['i', int(0)]), c: bin('<', v('i'), int(5)), upd: step('i'), body: [set('s', v('i'), '+=')] }]).includes('for i in 0..5 {'), 'for con contador: rango');
  ok(r([decl('int', ['s', int(0)]), { k: 'for', init: decl('int', ['i', int(9)]), c: bin('>=', v('i'), int(0)), upd: set('i', int(3), '-='), body: [set('s', v('i'), '+=')] }]).includes('for i in (0..=9).rev().step_by(3) {'), 'for hacia abajo: rev y step_by');
  ok(r([decl('int', ['i', int(0)]), { k: 'do', body: [step('i')], c: bin('<', v('i'), int(3)) }]).includes('loop {'), 'do-while: loop con break');
  ok(/let mut s = 0;[\s\S]*let t = 1;/.test(r([decl('int', ['s', int(0)], ['t', int(1)]), set('s', v('t'), '+='), print(true, v('s'))])), 'mut solo en lo que cambia');
  { let threw = false; try { emitRust({ funcs: [], main: [decl('int', ['a', int(1)], ['b', bin('+', inc('a', '++', true), int(1))])] }, false); } catch (e) { threw = e instanceof NoRust; } ok(threw, 'a++ dentro de una expresión no tiene versión en Rust'); }
}
// ── Completar el hueco en Python y Rust (0.36.0) ──
{
  // Índices como en Python: a[-1] es el último; más allá de -n sigue siendo un error.
  const neg = (i: number) => { try { return run([arr('a', [4, 5, 6]), print(true, at('a', int(i)))], { pyIndex: true }).out; } catch { return 'error'; } };
  ok(neg(-1) === '6\n' && neg(-3) === '4\n' && neg(-4) === 'error' && neg(3) === 'error', 'pyIndex: a[-1] es el último elemento', [neg(-1), neg(-3), neg(-4), neg(3)]);
  const full = { 'pl-complete': [1, 2, 3, 4], 'pf-complete': [1, 2, 3, 4], 'pa-bounds': [1, 2, 3, 4], 'pm-cond': [1, 2, 3, 4], 'po-complete': [1, 4], 'pp-alias': [1, 2] } as Record<string, number[]>;
  for (const [id, levels] of Object.entries(full)) for (const d of levels as (1 | 2 | 3 | 4)[]) {
    let py = 0, rs = 0;
    for (let seed = 1; seed <= 10; seed++) {
      const ex = makeExercise(id, d, seed);
      if (ex.code?.py) py++;
      if (ex.code?.rs) rs++;
      if (ex.answer.kind !== 'choice') continue;
      const a = ex.answer;
      for (const l of ['py', 'rs'] as const) {
        const src = ex.code?.[l];
        if (src === undefined) { ok(!a.options.some(o => o.langLabel?.[l]), `${id}/${d}/${seed}: sin versión en ${l}, sin opciones en ${l}`); continue; }
        const holes = src.split('__________').length - 1;
        ok(holes >= 1 && holes <= 3, `${id}/${d}/${seed}: el listado en ${l} tiene el hueco`, src);
        ok(holes === 1 || src.startsWith(l === 'py' ? '# Cada opcion llena' : '// Cada opcion llena'), `${id}/${d}/${seed}: con varios huecos, el comentario dice cómo se llenan`);
        const labels = a.options.map(o => o.langLabel?.[l] ?? o.label);
        ok(new Set(labels).size === labels.length, `${id}/${d}/${seed}: las opciones en ${l} son distintas`, labels);
        if (l === 'py') ok(labels.every(x => !/&&|\|\||\bint /.test(x)), `${id}/${d}/${seed}: las opciones en Python no usan la sintaxis de C`, labels);
        if (l === 'rs') ok(labels.every(x => !/\+\+|--|\bint /.test(x)), `${id}/${d}/${seed}: las opciones en Rust no usan la sintaxis de C`, labels);
      }
      // Los pasos con versión en otro lenguaje cambian la columna del código, no el número de filas.
      for (const st of ex.steps) for (const l of ['py', 'rs'] as const) {
        const t = st.byLang?.[l]?.table;
        if (t && st.table) ok(t.rows.length === st.table.rows.length, `${id}/${d}/${seed}: la tabla en ${l} tiene las mismas filas`);
      }
    }
    ok(py >= 8, `${id}, nivel ${d}: versión en Python`, py);
    ok(rs >= 8, `${id}, nivel ${d}: versión en Rust`, rs);
  }
  // En Python, la opción con a[j - 1] lee a[-1] (el último) en lugar de salirse del arreglo: la tabla lo dice.
  let seen = false;
  for (let seed = 1; seed <= 60 && !seen; seed++) {
    const ex = makeExercise('po-complete', 2, seed);
    const st = ex.steps.find(x => x.byLang?.py?.table);
    if (!ex.code?.py || !st) continue;
    const i = st.table!.rows.findIndex(r => /se sale/.test(r[2]));
    if (i >= 0 && !/se sale/.test(st.byLang!.py!.table!.rows[i][2])) seen = /a\[-1\]/.test(ex.steps[0].byLang?.py?.text ?? '');
  }
  ok(seen, 'po-complete: en Python, la opción que se sale del arreglo lee a[-1] y la explicación lo dice');
}
// ── Rastreo paso a paso (0.49.0) ──
{
  const WITHOUT = new Set(['pe-eval', 'pc-logic', 'pl-complete', 'pf-complete', 'pa-bounds', 'pm-cond', 'po-complete']);
  for (const g of GENERATORS.filter(x => /^p[eclfamsop]-/.test(x.id) && !x.id.startsWith('pw-'))) {
    for (const d of [1, 2, 3, 4] as const) for (let seed = 1; seed <= 4; seed++) {
      const ex = makeExercise(g.id, d, seed);
      if (!ex.code) continue;
      const st = ex.steps.find(x => x.exec);
      const w = `${g.id}/${d}/${seed}`;
      if (!st) { ok(WITHOUT.has(g.id), `${w}: rastreo paso a paso`); continue; }
      ok(st === ex.steps[ex.steps.length - 1], `${w}: el rastreo es el último paso`);
      const fr = st.exec!.frames;
      ok(fr[0].kind === 'start' && fr[fr.length - 1].kind === 'end', `${w}: inicio y fin del rastreo`);
      const a = ex.answer;
      if (a.kind === 'output' && !st.exec!.truncated) ok(fr[fr.length - 1].out.replace(/\n+$/, '') === a.expected, `${w}: la salida al final del rastreo es la respuesta`);
      // Cada paso intermedio tiene línea en todos los lenguajes del listado, dentro del listado.
      for (const l of ['c', 'cpp', 'java', 'py', 'rs'] as const) {
        const text = ex.code[l];
        if (text === undefined) continue;
        const n = text.split('\n').length;
        const bad = fr.slice(1, -1).filter(f => f.line[l] === undefined || f.line[l]! < 0 || f.line[l]! >= n || !text.split('\n')[f.line[l]!].trim());
        ok(!bad.length, `${w}: línea del rastreo en ${l}`, bad[0]?.note);
      }
      // Las condiciones se marcan en una línea con if, while, for, do o match/switch (o su cierre en do-while).
      const cond = fr.find(f => f.kind === 'cond');
      if (cond) ok(/\b(if|elif|while|for|switch|match)\b/.test(ex.code.c.split('\n')[cond.line.c!]), `${w}: la condición está en su línea`, ex.code.c.split('\n')[cond.line.c!]);
    }
  }
  // Los apuntadores señalan a la variable de main y las llamadas recursivas apilan marcos.
  const ptrEx = makeExercise('pp-fn', 4, 2).steps.find(x => x.exec)!.exec!;
  ok(ptrEx.frames.some(f => f.stack.length === 2 && f.stack[1].vars.some(v => v.kind === 'ref' && v.to?.[0] === 0)), 'pp-fn: la referencia señala a main');
  const rec = makeExercise('pf-rec', 1, 2).steps.find(x => x.exec)!.exec!;
  ok(Math.max(...rec.frames.map(f => f.stack.length)) > 3, 'pf-rec: un marco por llamada');
  const sorted = makeExercise('po-sort', 2, 3).steps.find(x => x.exec)!.exec!;
  ok(sorted.bars === true && sorted.frames.some(f => f.reads.length === 2), 'po-sort: barras y casillas comparadas');
}
// ── Pseudocódigo y Leer (0.55.0, Introducción a la programación) ──
{
  const body: Stmt[] = [
    decl('int', ['n'], ['s', int(0)]), read('n'),
    { k: 'for', init: decl('int', ['i', int(1)]), c: bin('<=', v('i'), v('n')), upd: step('i'), body: [set('s', v('i'), '+=')] },
    { k: 'if', c: bin('==', bin('%', v('s'), int(2)), int(0)), then: [print(true, 'par')], els: [print(true, 'impar')] },
    print(true, bin('/', v('s'), int(2)), ' ', bin('-', v('n'), bin('-', v('s'), int(1))), ' ', bin('-', v('n'), int(-3))),
  ];
  const l = listing(body, true, { ps: 'Prueba', input: [4] });
  ok(l.ps !== undefined && l.ps.startsWith('Algoritmo Prueba') && l.ps.trimEnd().endsWith('FinAlgoritmo'), 'pseudocódigo: Algoritmo … FinAlgoritmo');
  for (const line of ['Definir n, s Como Entero', 'Leer n', 'Para i <- 1 Hasta n Hacer', 'Si s MOD 2 = 0 Entonces', 'SiNo', 'FinSi', 'Escribir trunc(s / 2), " ", n - (s - 1), " ", n - (-3)'])
    ok(l.ps!.includes(line), `pseudocódigo: ${line}`, l.ps);
  ok(run(body, { input: [4] }).out === 'par\n5 -5 7\n', 'Leer: el dato se usa en el programa');
  // trunc( ) agrupa el dividendo y el divisor completos (0.56.0): (a + b) / 3 y a / (b * c) entre enteros.
  const tr = listing([decl('int', ['a', int(7)], ['b', int(5)], ['c', int(2)]), print(true, bin('/', bin('+', v('a'), v('b')), int(3)), ' ', bin('/', v('a'), bin('*', v('b'), v('c'))), ' ', bin('/', bin('%', v('a'), int(4)), int(2)))], true, { ps: 'T' });
  ok(tr.ps!.includes('trunc((a + b) / 3), " ", trunc(a / (b * c)), " ", trunc(a MOD 4 / 2)'), 'pseudocódigo: paréntesis dentro de trunc', tr.ps);
  { let msg = ''; try { run(body, { input: [] }); } catch (e) { msg = (e as Error).message; } ok(/faltan datos de entrada/.test(msg), 'Leer sin datos: error claro', msg); }
  ok(l.c.includes('scanf("%d", &n);') && l.cpp.includes('cin >> n;') && l.java!.includes('import java.util.Scanner;') && l.java!.includes('n = sc.nextInt();'), 'Leer en C, C++ y Java');
  ok(l.py?.includes('n = int(input())') === true && l.rs?.includes('n = leer_entero();') === true && l.rs.includes('flush()'), 'Leer en Python y Rust', [l.py, l.rs]);
  // Un for cuya variable se usa después del ciclo no se escribe con Para (su valor final no es el mismo).
  const after: Stmt[] = [decl('int', ['i'], ['s', int(0)]), { k: 'for', init: set('i', int(0)), c: bin('<', v('i'), int(3)), upd: step('i'), body: [set('s', int(2), '+=')] }, print(true, v('i'), ' ', v('s'))];
  const la = listing(after, true, { ps: 'Despues' });
  ok(la.ps!.includes('Mientras i < 3 Hacer') && !la.ps!.includes('Para'), 'for con la variable usada después: Mientras', la.ps);
  // Lo que el pseudocódigo no tiene (break) deja el listado sin pseudocódigo, sin romper los otros lenguajes.
  const brk = listing([decl('int', ['i', int(0)]), { k: 'while', c: bin('<', v('i'), int(9)), body: [step('i'), { k: 'if', c: bin('==', v('i'), int(3)), then: [{ k: 'break' }] }] }, print(true, v('i'))], true, { ps: 'Corte' });
  ok(brk.ps === undefined && brk.c.includes('break;'), 'break: sin pseudocódigo');
  // El rastreo paso a paso tiene línea de pseudocódigo y usa los datos guardados.
  const t = traceOf(l)!;
  ok(t.frames.some(f => f.line.ps !== undefined) && t.frames[t.frames.length - 1].out === 'par\n5 -5 7\n', 'rastreo con pseudocódigo y datos de entrada');
}
// ── Respuesta corta de texto (orden de líneas, número en otra base) ──
{
  const ord = { kind: 'token' as const, form: 'order' as const, accept: ['A C B', 'C A B'], letters: 'ABC', traps: [{ value: 'B A C', message: 'B usa a.' }] };
  ok(check(ord, { main: 'a, c, b' }).status === 'correct' && check(ord, { main: 'CAB' }).status === 'correct', 'orden: cualquier orden válido, con o sin separadores');
  ok(check(ord, { main: 'B A C' }).message.includes('B usa a.'), 'orden: trampa con su explicación');
  ok(check(ord, { main: 'A B' }).status === 'error' && check(ord, { main: 'A A C' }).status === 'error' && check(ord, { main: 'A C D' }).status === 'error', 'orden: falta, se repite o no existe una línea');
  ok(check(ord, { main: 'B C A' }).status === 'wrong', 'orden: equivocado');
  const withDeps = { ...ord, deps: [{ letter: 'B', after: 'A', why: 'B usa lo que calcula A.' }] };
  ok(check(withDeps, { main: 'B C A' }).message.includes('la línea B debe ir después de la A. B usa lo que calcula A.'), 'orden: regla de orden que no se cumple, explicada');
  // Ningún orden válido rompe una regla de los ejercicios generados.
  for (let seed = 1; seed <= 40; seed++) for (const d of [1, 2, 3, 4] as const) {
    const a = makeExercise('ia-order', d, seed).answer;
    if (a.kind === 'token') ok(a.accept.every(w => (a.deps ?? []).every(dp => w.indexOf(dp.letter) > w.indexOf(dp.after))), `ia-order/${d}/${seed}: las reglas valen en todo orden aceptado`);
  }
  const hex = { kind: 'token' as const, form: 'base' as const, base: 16, accept: ['3F'] };
  ok(['3f', '0x3F', '003F'].every(x => check(hex, { main: x }).status === 'correct'), 'base 16: minúsculas, prefijo y ceros a la izquierda');
  ok(check(hex, { main: '3G' }).status === 'error' && check({ ...hex, base: 2, accept: ['101'] }, { main: '121' }).status === 'error', 'base: dígitos que no existen en esa base');
}
console.log(`programación: ${checks} comprobaciones, ${fails} fallos`);
if (fails) process.exit(1);
