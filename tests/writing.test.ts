// Escritura de programas (0.28.0): el analizador de C, C++ y Java que lee el código del alumno, el
// verificador que lo ejecuta con los casos de prueba y los generadores (la solución oficial, escrita en cada
// lenguaje, debe leerse y pasar todas las pruebas en los tres; el código inicial, no).
import { parseProgram, CodeError } from '../src/domain/programming/parse';
import { checkCode } from '../src/checking/code';
import { check } from '../src/checking/check';
import { GENERATORS, makeExercise } from '../src/domain/registry';
import type { CodeSpec } from '../src/domain/types';

let fails = 0, checks = 0;
const ok = (c: unknown, name: string, detail?: unknown) => { checks++; if (!c) { fails++; console.log('FALLO', name, detail ?? ''); } };

// ── Analizador ──
const err = (src: string, lang: 'c' | 'cpp' | 'java') => { try { parseProgram(src, lang); return null; } catch (e) { return e instanceof CodeError ? e : null; } };
{
  const e = err('int f(int n) {\n  return n\n}', 'c');
  ok(e && e.line === 3 && e.col === 1 && /;/.test(e.message), 'falta ; : línea y columna del siguiente símbolo', e);
  ok(err('static int f(int n) { if (n) return 1; return 0; }', 'java')?.message.includes('booleana'), 'Java: condición entera no compila');
  ok(err('int f(int n) { if (n) return 1; return 0; }', 'c') === null, 'C: condición entera sí');
  ok(err('static int f(int n) { boolean b = n; return 0; }', 'java')?.message.includes('boolean'), 'Java: int en un boolean');
  ok(err('int f(int n) { double x = 1; return n; }', 'c')?.message.includes('double'), 'double no se admite');
  ok(err('int f(int n) { return g(n); }', 'c')?.message.includes('no está definida'), 'función no definida');
  ok(err('int f(int n) { return m; }', 'c')?.message.includes('no está declarada'), 'variable no declarada');
  ok(err('int f(int n) { int n = 2; return n; }', 'c')?.message.includes('ya está declarada'), 'variable repetida');
  ok(err('int f(int n) { return 1 + (n > 0 ? 1 : 2); }', 'c')?.message.includes('? :'), '? : dentro de una expresión');
  ok(err('void f(int n) { cout << n; }', 'cpp')?.message.includes('using namespace std'), 'cout sin using namespace std');
  ok(err('int f(int n) { printf("%f", n); return 0; }', 'c')?.message.includes('%d'), 'printf solo con %d');
  ok(err('int f(int n) { break; }', 'c')?.message.includes('ciclo'), 'break fuera de un ciclo');
  ok(err('int f(int a[], int n) { return a; }', 'c')?.message.includes('arreglo'), 'devolver un arreglo');
  // Las funciones pueden usarse antes de escribirse; main se ignora; Java con o sin clase.
  ok(parseProgram('int f(int n) { return g(n) + 1; }\nint g(int n) { return n; }\nint main(void) { return 0; }', 'c').funcs.length === 2, 'función escrita más abajo; main se ignora');
  ok(parseProgram('public class Main { static int f(int n) { return n; } public static void main(String[] args) { System.out.println(f(2)); } }', 'java').funcs.length === 1, 'Java dentro de una clase');
}

// ── Verificador, con una tarea propia ──
const spec = (o: Partial<CodeSpec> & Pick<CodeSpec, 'fn' | 'params' | 'tests'>): CodeSpec => ({ kind: 'code', ret: 'int', mode: 'ret', starter: { c: '', cpp: '', java: '' }, ...o });
const fact = spec({ fn: 'fact', params: [{ t: 'int', name: 'n' }], tests: [{ args: [0], expected: '1' }, { args: [5], expected: '120' }, { args: [10], expected: '3628800' }], recursion: true });
const st = (src: string, lang = 'c', s = fact) => checkCode(s, src, lang);
ok(st('int fact(int n) { if (n == 0) return 1; return n * fact(n - 1); }').status === 'correct', 'recursiva correcta (C)');
ok(st('static int fact(int n) { return n == 0 ? 1 : n * fact(n - 1); }', 'java').status === 'correct', '? : como valor de return (Java)');
ok(st('int fact(int n) { int f = 1; while (n > 1) { f *= n; n--; } return f; }').status === 'partial', 'con ciclo: pasa las pruebas pero no es recursiva');
{ const r = st('int fact(int n) { return n * fact(n - 1); }'); ok(r.status === 'wrong' && r.message.includes('sin terminar'), 'sin caso base', r); }
{ const r = st('int fact(int n) { if (n == 0) return 0; return n * fact(n - 1); }'); ok(r.status === 'wrong' && r.message.includes('`fact(0)`') && r.message.includes('Pasa 0 de 3'), 'primer caso que falla', r); }
{ const r = st('int fact(int m) { if (m <= 1) return 1; return m * fact(m - 1); }', 'cpp'); ok(r.status === 'correct', 'el nombre del parámetro puede cambiar', r); }
{ const r = st('int fact(int a, int b) { return 1; }'); ok(r.status === 'error' && r.message.includes('int fact(int n)'), 'firma distinta', r); }
{ const r = st('int factorial(int n) { return 1; }'); ok(r.status === 'error' && r.message.includes('No encuentro'), 'otro nombre', r); }
{ const r = st(''); ok(r.status === 'error', 'código vacío'); }
{ const r = st('int fact(int n) { while (1) { } }'); ok(r.status === 'wrong' && r.message.includes('no termina'), 'ciclo infinito', r); }
const tri = spec({ fn: 'tri', ret: 'void', mode: 'out', params: [{ t: 'int', name: 'n' }], tests: [{ args: [2], expected: '*\n**' }, { args: [3], expected: '*\n**\n***' }] });
ok(st('void tri(int n) { for (int i = 1; i <= n; i++) { for (int j = 0; j < i; j++) printf("*"); printf("\\n"); } }', 'c', tri).status === 'correct', 'patrón impreso (printf)');
ok(st('#include <iostream>\nusing namespace std;\nvoid tri(int n) { for (int i = 1; i <= n; i++) { for (int j = 0; j < i; j++) cout << \'*\'; cout << endl; } }', 'cpp', tri).status === 'correct', 'patrón impreso (cout y un carácter)');
ok(st('static void tri(int n) { String s = ""; }', 'java', tri).status === 'error', 'String no se admite');
ok(st('static void tri(int n) { for (int i = 1; i <= n; i++) { for (int j = 0; j < i; j++) System.out.print("* "); System.out.println(); } }', 'java', tri).status === 'partial', 'espacios de más: parcial');
const inv = spec({ fn: 'inv', ret: 'void', mode: 'arr', arg: 0, params: [{ t: 'int[]', name: 'a' }, { t: 'int', name: 'n' }], tests: [{ args: [[1, 2, 3], 3], expected: '3 2 1 ' }] });
ok(st('void inv(int *a, int n) { for (int i = 0; i < n / 2; i++) { int t = a[i]; a[i] = a[n - 1 - i]; a[n - 1 - i] = t; } }', 'c', inv).status === 'correct', 'arreglo modificado (int *a)');
{ const r = st('void inv(int a[], int n) { for (int i = 0; i < n; i++) { int t = a[i]; a[i] = a[n - 1 - i]; a[n - 1 - i] = t; } }', 'c', inv); ok(r.status === 'wrong' && r.message.includes('{3, 2, 1}') && r.message.includes('{1, 2, 3}'), 'arreglo que queda igual', r); }
{ const r = st('void inv(int a[], int n) { a[n] = 0; }', 'c', inv); ok(r.status === 'wrong' && r.message.includes('se sale del arreglo'), 'índice fuera del arreglo', r); }
// El lenguaje llega en la clave lang (por defecto, C); check() delega en checkCode.
ok(check(fact, { main: 'static int fact(int n) { if (n == 0) return 1; return n * fact(n - 1); }', lang: 'java' }).status === 'correct', 'check con lang = java');

// ── Generadores: la solución pasa en los tres lenguajes y el código inicial no ──
const ids = GENERATORS.filter(g => g.topic === 'writing').map(g => g.id);
ok(ids.join() === 'pw-num,pw-print,pw-arr,pw-rec', 'tipos de Escritura de programas', ids);
const N = Number(process.env.N ?? 40);
for (const id of ids) for (const d of [1, 2, 3] as const) for (let seed = 1; seed <= N; seed++) {
  const ex = makeExercise(id, d, seed);
  const a = ex.answer;
  const name = `${id}/${d}/${seed}`;
  if (a.kind !== 'code') { ok(false, `${name}: respuesta de tipo code`); continue; }
  const sol = ex.steps.find(s => s.code)?.code;
  ok(sol && a.tests.length >= 4, `${name}: solución y al menos 4 pruebas`);
  if (!sol) continue;
  for (const lang of ['c', 'cpp', 'java'] as const) {
    const r = checkCode(a, sol[lang], lang);
    ok(r.status === 'correct', `${name} (${lang}): la solución pasa`, r.message);
    ok(a.starter[lang].includes(`${a.fn}(`), `${name} (${lang}): el código inicial tiene la firma`);
  }
  ok(checkCode(a, a.starter.c, 'c').status !== 'correct', `${name}: el código inicial no pasa`);
  ok(new Set(a.tests.map(t => JSON.stringify(t.args))).size === a.tests.length, `${name}: pruebas sin repetir`);
}
console.log(`escritura de programas: ${checks} comprobaciones, ${fails} fallos`);
if (fails) process.exit(1);
