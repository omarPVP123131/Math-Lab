// Programación 1: semántica del intérprete común a C, C++ y Java (división entera que trunca hacia cero,
// residuo con el signo del dividendo, conversiones, incrementos, cortocircuito, switch con fall-through y
// ciclos), listados en los tres lenguajes y verificación de la salida escrita por el alumno.
// La comparación con compiladores reales está en scripts/verify-programs.ts (npm run verify:programs).
import { bin, cast, dbl, decl, inc, int, listing, print, run, set, step, v, type Stmt } from '../src/domain/programming/lang';
import { checkOutput } from '../src/checking/output';
import { GENERATORS, makeExercise } from '../src/domain/registry';
import { AREA_TOPICS } from '../src/domain/types';

let fails = 0, checks = 0;
const ok = (c: unknown, name: string, detail?: unknown) => { checks++; if (!c) { fails++; console.log('FALLO', name, detail ?? ''); } };
const out = (body: Stmt[]) => run(body).out;

// Aritmética entera y conversiones.
ok(out([print(true, bin('/', int(-7), int(2)), ' ', bin('%', int(-7), int(2)), ' ', bin('%', int(7), int(-2)))]) === '-3 -1 1\n', 'división y residuo con negativos');
const val = (body: Stmt[], x: string) => { const w = run(body).env.get(x); return w && w.t !== 'bool' ? `${w.t} ${w.v.toString()}` : String(w); };
ok(val([decl('double', ['r', bin('/', int(7), dbl(2))])], 'r') === 'double 7/2', 'división real con un double');
ok(val([decl('double', ['r', bin('/', int(7), int(2))])], 'r') === 'double 3', 'división entera antes de guardar en un double');
ok(val([decl('int', ['r', cast('int', dbl(-27, 10))])], 'r') === 'int -2', '(int) trunca hacia cero');
ok(out([print(true, cast('int', dbl(-27, 10)))]) === '-2\n', 'se imprime el entero convertido');
// Imprimir un double se rechaza: printf, cout y println lo formatean distinto.
{ let threw = false; try { run([print(true, dbl(1, 2))]); } catch { threw = true; } ok(threw, 'imprimir un double se rechaza'); }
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
  ok(l.java.includes('System.out.println("x = " + x);') && l.java.includes('public class Main'), 'listado en Java', l.java);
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
// Cada ejercicio muestra un programa completo, distinto en cada lenguaje (si fuera el mismo texto en C, C++ y Java,
// cambiar de pestaña no cambiaría nada).
for (const g of GENERATORS.filter(g => AREA_TOPICS.programming.includes(g.topic))) for (const d of [1, 2, 3] as const) for (let seed = 1; seed <= 8; seed++) {
  const code = makeExercise(g.id, d, seed).code;
  const id = `${g.id}/${d}/${seed}`;
  ok(code, `${id}: tiene listado`);
  if (!code) continue;
  ok(code.c !== code.cpp && code.c !== code.java && code.cpp !== code.java, `${id}: el listado es distinto en cada lenguaje`);
  ok(code.c.includes('int main(void)') && code.cpp.includes('int main()') && code.java.includes('public static void main'), `${id}: programa completo con main`);
}
console.log(`programación: ${checks} comprobaciones, ${fails} fallos`);
if (fails) process.exit(1);
