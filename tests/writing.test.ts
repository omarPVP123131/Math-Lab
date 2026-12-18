// Escritura de programas (0.28.0): el analizador de C, C++ y Java que lee el código del alumno, el
// verificador que lo ejecuta con los casos de prueba y los generadores (la solución oficial, escrita en cada
// lenguaje, debe leerse y pasar todas las pruebas en los tres; el código inicial, no) y, desde 0.29.0, el
// analizador de Python (la solución en Python también pasa) y, desde 0.30.0, el de Rust.
import { parseProgram, CodeError } from '../src/domain/programming/parse';
import { parsePython } from '../src/domain/programming/parse-py';
import { parseRust } from '../src/domain/programming/parse-rs';
import { checkCode } from '../src/checking/code';
import { callText } from '../src/domain/programming/harness';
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

// ── Python ──
const perr = (src: string) => { try { parsePython(src); return null; } catch (e) { return e instanceof CodeError ? e : null; } };
{
  const e = perr('def f(n):\n    if n > 0\n        return 1\n    return 0');
  ok(e && e.line === 2 && e.message.includes(':'), 'falta «:»: línea', e);
  ok(perr('def f(n):\n\treturn n')?.message.includes('tabuladores'), 'sangría con tabuladores');
  ok(perr('def f(n):\n    return n / 2')?.message.includes('//'), '/ da decimales: usar //');
  ok(perr('def f(n):\n    n++\n    return n')?.message.includes('+= 1'), '++ no existe en Python');
  ok(perr('def f(n):\n    return m')?.message.includes('no está definida'), 'variable no definida');
  ok(perr('def f(a, n):\n    a.append(1)')?.message.includes('append'), 'append no se admite');
  ok(perr('def f(n):\n    x = n and 3\n    return x')?.message.includes('and y or'), 'and con números como valor');
  ok(perr('def f(n):\n    return n ** 2')?.message.includes('**'), '** no se admite');
  ok(perr('def f(n):\n  if n:\n      return 1\n    return 0')?.message.includes('sangría'), 'sangría que no coincide');
  ok(perr('x = 1') !== null, 'sin funciones');
  const p = parsePython('def g(a, n):\n    return len(a) + a[0]\n\ndef f(n):\n    b = [1]\n    return g(b, n)\n\nprint(f(2))');
  ok(p.sigs.get('g')?.params[0].t === 'arr' && p.sigs.get('g')?.params[1].t === 'int', 'parámetro lista deducido por su uso');
}
const pfact = spec({ fn: 'fact', params: [{ t: 'int', name: 'n' }], tests: fact.tests, recursion: true });
ok(st('def fact(n):\n    if n == 0:\n        return 1\n    return n * fact(n - 1)', 'py', pfact).status === 'correct', 'Python: recursiva correcta');
ok(st('def fact(n):\n    return 1 if n == 0 else n * fact(n - 1)', 'py', pfact).status === 'correct', 'Python: expresión condicional');
ok(st('def fact(n):\n    f = 1\n    for i in range(2, n + 1):\n        f *= i\n    return f', 'py', pfact).status === 'partial', 'Python: con ciclo, no recursiva');
{ const r = st('def fact(n):\n    print(n)', 'py', pfact); ok(r.status === 'error' && r.message.includes('return'), 'Python: sin return', r); }
{ const r = st('def fact(a, b):\n    return 1', 'py', pfact); ok(r.status === 'error' && r.message.includes('def fact(n):'), 'Python: número de parámetros', r); }
ok(st('def tri(n):\n    for i in range(1, n + 1):\n        print("*" * i)', 'py', tri).status === 'correct', 'Python: repetición de cadenas');
ok(st('def tri(n):\n    for i in range(n):\n        fila = ""\n        for j in range(i + 1):\n            fila += "*"\n        print(fila)', 'py', tri).status === 'correct', 'Python: variable de texto que se va juntando');
ok(st('def tri(n):\n    for i in range(1, n + 1):\n        for j in range(i):\n            print("*", end="")\n        print()', 'py', tri).status === 'correct', 'Python: print con end');
ok(st('def inv(a, n):\n    i, j = 0, n - 1\n    while i < j:\n        a[i], a[j] = a[j], a[i]\n        i += 1\n        j -= 1', 'py', inv).status === 'correct', 'Python: intercambio con asignación múltiple');
{ const r = st('def inv(a, n):\n    x = a[-1]', 'py', inv); ok(r.status === 'wrong' && r.message.includes('negativo'), 'Python: índice negativo', r); }
const dm = spec({ fn: 'f', params: [{ t: 'int', name: 'n' }], tests: [{ args: [-7], expected: '-4' }] });
ok(st('def f(n):\n    return n // 2', 'py', dm).status === 'correct', 'Python: // redondea hacia abajo');
ok(check(fact, { main: 'def fact(n):\n    return 1 if n < 2 else n * fact(n - 1)', lang: 'py' }).status === 'correct', 'check con lang = py');

// ── Rust ──
const rerr = (src: string) => { try { parseRust(src); return null; } catch (e) { return e instanceof CodeError ? e : null; } };
{
  const e = rerr('fn f(n: i32) -> i32 {\n    let x = n\n    x\n}');
  ok(e && e.line === 3 && e.message.includes(';'), 'Rust: falta ; (línea del siguiente símbolo)', e);
  ok(rerr('fn f(n: i32) -> i32 { if n { 1 } else { 0 } }')?.message.includes('bool'), 'Rust: condición entera no compila');
  ok(rerr('fn f(n: i32) -> i32 { let x = 1; x += n; x }')?.message.includes('let mut'), 'Rust: modificar sin mut');
  ok(rerr('fn f(n: i32) -> i32 { n += 1; n }')?.message.includes('mut n: i32'), 'Rust: parámetro sin mut');
  ok(rerr('fn f(a: &[i32], n: i32) { a[0] = n; }')?.message.includes('&mut [i32]'), 'Rust: escribir en &[i32]');
  ok(rerr('fn g(a: &mut [i32]) { a[0] = 1; }\nfn f(a: &mut [i32], n: i32) { let b = [0; 3]; g(&b); }')?.message.includes('&mut b'), 'Rust: pasar &a a &mut [i32]');
  ok(rerr('fn f(n: i32) -> i32 { let mut i = 0; i++; i }')?.message.includes('+= 1'), 'Rust: ++ no existe');
  ok(rerr('fn f(n: i32) -> i64 { 0 }')?.message.includes('i32'), 'Rust: solo i32');
  ok(rerr('fn f(n: i32) -> i32 { let x = 2.5; 0 }')?.message.includes('enteros'), 'Rust: sin decimales');
  ok(rerr('fn f(n: i32) -> i32 { match n { 0 => 1, _ => 2 } }')?.message.includes('match'), 'Rust: match no se admite');
  ok(rerr('fn f(n: i32) -> bool { 0 < n < 5 }')?.message.includes('encadenan'), 'Rust: comparaciones encadenadas');
  ok(rerr('fn f(n: i32) -> i32 { let b = [0; n]; 0 }')?.message.includes('vec!'), 'Rust: [0; n] con tamaño variable');
  ok(rerr('fn f(n: i32) { println!("{:?}", n); }')?.message.includes('{}'), 'Rust: formato {:?}');
  ok(rerr('fn f(n: i32) -> i32 { !n }')?.message.includes('bits'), 'Rust: ! sobre un entero');
  ok(rerr('fn f(n: i32) { n }')?.message.includes('-> i32'), 'Rust: valor final en una función sin -> i32');
  ok(rerr('fn f(n: i32) -> i32 { let x = if n > 0 { 1 }; x }')?.message.includes('else'), 'Rust: if como valor sin else');
  ok(parseRust('fn f(n: i32) -> i32 { g(n) + 1 }\nfn g(n: i32) -> i32 { n }\nfn main() { println!("{}", f(2)); }').funcs.length === 2, 'Rust: función escrita más abajo; main se ignora');
}
const rs = (src: string, s = fact) => checkCode(s, src, 'rs');
ok(rs('fn fact(n: i32) -> i32 {\n    if n == 0 { 1 } else { n * fact(n - 1) }\n}').status === 'correct', 'Rust: if como expresión final');
ok(rs('fn fact(n: i32) -> i32 {\n    if n == 0 {\n        return 1;\n    }\n    n * fact(n - 1)\n}').status === 'correct', 'Rust: return y expresión final');
ok(rs('fn fact(n: i32) -> i32 { let mut f = 1; for i in 2..=n { f *= i; } f }').status === 'partial', 'Rust: con ciclo, no recursiva');
{ const r = rs('fn fact(n: i32) -> i32 { let mut f = 1; for i in 1..=n * 20 { f *= i; } f }'); ok(r.status === 'wrong' && r.message.includes('i32'), 'Rust: desbordamiento de i32', r); }
{ const r = rs('fn fact(n: u32) -> u32 { 1 }'); ok(r.status === 'error' && r.message.includes('i32'), 'Rust: tipo distinto en la firma', r); }
{ const r = rs('fn fact(n: i32) -> bool { true }'); ok(r.status === 'error' && r.message.includes('fn fact(n: i32) -> i32'), 'Rust: firma con -> bool', r); }
ok(rs('fn tri(n: i32) {\n    for i in 1..=n {\n        println!("{}", "*".repeat(i as usize));\n    }\n}', tri).status === 'correct', 'Rust: "*".repeat');
ok(rs('fn tri(n: i32) {\n    for i in 0..n {\n        for _j in 0..=i {\n            print!("*");\n        }\n        println!();\n    }\n}', tri).status === 'correct', 'Rust: print! y println!()');
ok(rs('fn inv(a: &mut [i32], n: i32) {\n    let (mut i, mut j) = (0, n - 1);\n}', inv).status === 'error', 'Rust: tuplas no se admiten');
ok(rs('fn inv(a: &mut [i32], n: i32) {\n    let mut i = 0;\n    let mut j = n - 1;\n    while i < j {\n        a.swap(i as usize, j as usize);\n        i += 1;\n        j -= 1;\n    }\n}', inv).status === 'correct', 'Rust: swap');
ok(rs('fn inv(a: &mut [i32], n: i32) {\n    for i in 0..(n / 2) as usize {\n        let t = a[i];\n        a[i] = a[a.len() - 1 - i];\n        a[a.len() - 1 - i] = t;\n    }\n}', inv).status === 'correct', 'Rust: índices usize y len()');
{
  const suma = spec({ fn: 'suma', params: [{ t: 'int[]', name: 'a' }, { t: 'int', name: 'n' }], tests: [{ args: [[1, 2, 3], 3], expected: '6' }, { args: [[5], 1], expected: '5' }] });
  ok(rs('fn suma(a: &[i32], n: i32) -> i32 {\n    let mut s = 0;\n    for x in a.iter() {\n        s += *x;\n    }\n    s\n}', suma).status === 'correct', 'Rust: for x in a.iter()');
  ok(rs('fn suma(a: &[i32], n: i32) -> i32 {\n    let mut s = 0;\n    for &x in a { s += x; }\n    s\n}', suma).status === 'correct', 'Rust: for &x in a');
  ok(rs('fn suma(a: &[i32], n: i32) -> i32 {\n    let mut s = 0;\n    for i in (0..n).rev() { s += a[i as usize]; }\n    let s = s * 1;\n    s\n}', suma).status === 'correct', 'Rust: (0..n).rev() y sombreado');
  ok(rs('fn suma(a: &[i32], n: i32) -> i32 {\n    let mut b = vec![0; n as usize];\n    let mut s = 0;\n    for i in 0..n as usize { b[i] = a[i]; s = s + b[i]; }\n    return s;\n}', suma).status === 'correct', 'Rust: vec![0; n]');
  ok(rs('use std::cmp::max;\nfn suma(a: &[i32], n: i32) -> i32 {\n    let mut m = i32::MIN;\n    let mut s = 0;\n    for i in 0..n { m = max(m, a[i as usize]); s += a[i as usize]; }\n    let r = if m > -1000 { s } else { 0 };\n    r\n}', suma).status === 'correct', 'Rust: use std::cmp::max, i32::MIN e if como valor');
}
ok(check(fact, { main: 'fn fact(n: i32) -> i32 { if n < 2 { 1 } else { n * fact(n - 1) } }', lang: 'rust' }).status === 'correct', 'check con lang = rust');

// ── Cadenas (0.32.0): parámetros que se leen carácter por carácter, en los cinco lenguajes ──
const voc = spec({ fn: 'vocales', params: [{ t: 'string', name: 's' }], tests: [{ args: ['hola mundo'], expected: '4' }, { args: [''], expected: '0' }, { args: ['xyz'], expected: '0' }, { args: ['aeiou'], expected: '5' }] });
const cmpS = spec({ fn: 'iguales', params: [{ t: 'string', name: 's' }, { t: 'string', name: 't' }], tests: [{ args: ['ab', 'ab'], expected: '1' }, { args: ['ab', 'abc'], expected: '0' }, { args: ['', ''], expected: '1' }, { args: ['a b', 'a  b'], expected: '0' }] });
const good: [string, string, CodeSpec?][] = [
  ['c', "#include <string.h>\nint vocales(char s[]) { int n = 0; for (int i = 0; s[i] != '\\0'; i++) { char c = s[i]; if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') n++; } return n; }"],
  ['c', "#include <string.h>\nint vocales(const char *s) { int n = 0; for (int i = 0; i < strlen(s); i++) if (s[i] == 'a' || s[i] == 'e' || s[i] == 'i' || s[i] == 'o' || s[i] == 'u') n++; return n; }"],
  ['c', "#include <ctype.h>\nint vocales(char s[]) { int n = 0, i = 0; while (s[i]) { char c = tolower(s[i]); i++; if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') n++; } return n; }"],
  ['cpp', "#include <string>\nusing namespace std;\nint vocales(const string &s) { int n = 0; for (int i = 0; i < (int)s.size(); i++) { char c = s.at(i); if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') n++; } return n; }"],
  ['cpp', "#include <string>\nusing namespace std;\nint vocales(std::string s) { int n = 0; for (int i = 0; i < s.length(); i++) if (s[i] == 'a' || s[i] == 'e' || s[i] == 'i' || s[i] == 'o' || s[i] == 'u') n++; return n; }"],
  ['java', "public class Main { static int vocales(String s) { int n = 0; for (int i = 0; i < s.length(); i++) { char c = Character.toLowerCase(s.charAt(i)); if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') n++; } return n; } }"],
  ['py', 'def vocales(s):\n    n = 0\n    for c in s:\n        if c in "aeiou":\n            n += 1\n    return n\n'],
  ['py', "def vocales(s):\n    n = 0\n    for i in range(len(s)):\n        if es_vocal(s[i]):\n            n += 1\n    return n\n\ndef es_vocal(c):\n    return c == 'a' or c == 'e' or c == 'i' or c == 'o' or c == 'u'\n"],
  ['py', "def vocales(s: str) -> int:\n    n = 0\n    for c in s:\n        if not c.isalpha() or c.upper() in 'BCDFGHJKLMNPQRSTVWXYZ':\n            continue\n        n += 1\n    return n\n"],
  ['rs', 'fn vocales(s: &str) -> i32 {\n    let mut n = 0;\n    for c in s.chars() {\n        if "aeiou".contains(c) { n += 1; }\n    }\n    n\n}'],
  ['rs', "fn vocales(s: &str) -> i32 {\n    let b = s.as_bytes();\n    let mut n = 0;\n    for i in 0..b.len() {\n        if b[i] == b'a' || b[i] == b'e' || b[i] == b'i' || b[i] == b'o' || b[i] == b'u' { n += 1; }\n    }\n    n\n}"],
  ['rs', "fn es_vocal(c: char) -> bool { c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u' }\nfn vocales(s: &str) -> i32 {\n    let mut n = 0;\n    for &b in s.as_bytes() { if es_vocal(b as char) { n += 1; } }\n    n\n}"],
  ['c', '#include <string.h>\nint iguales(char s[], char t[]) { int n = strlen(s); if (n != strlen(t)) return 0; for (int i = 0; i < n; i++) if (s[i] != t[i]) return 0; return 1; }', cmpS],
  ['java', 'static int iguales(String s, String t) { if (s.length() != t.length()) return 0; for (int i = 0; i < s.length(); i++) if (s.charAt(i) != t.charAt(i)) return 0; return 1; }', cmpS],
  ['py', 'def aux(s, t, i):\n    return s[i] == t[i]\n\ndef iguales(s, t):\n    if len(s) != len(t):\n        return 0\n    for i in range(len(s)):\n        if not aux(s, t, i):\n            return 0\n    return 1\n', cmpS],
  ['rs', 'fn iguales(s: &str, t: &str) -> i32 {\n    if s.len() != t.len() { return 0; }\n    let (a, b) = (1, 0);\n    a - b\n}', cmpS],
];
good.forEach(([lang, src, sp], i) => {
  const r = checkCode(sp ?? voc, src, lang);
  ok(i === good.length - 1 ? r.status === 'error' && /tuplas/.test(r.message) : r.status === 'correct', `cadenas: variante ${i + 1} (${lang})`, r.message);
});
const strErr: [string, string, RegExp][] = [
  ['c', 'int vocales(char s[]) { return strlen(s); }', /string\.h/],
  ['c', '#include <string.h>\nint vocales(char s[]) { s[0] = 0; return 0; }', /solo se lee/],
  ['c', 'int vocales(char s[]) { return s.length(); }', /strlen/],
  ['c', 'int vocales(char s[]) { return isdigit(s[0]); }', /ctype\.h/],
  ['cpp', 'int vocales(char s[]) { return 0; }', /string s/],
  ['cpp', '#include <string.h>\nint vocales(string s) { return strlen(s); }', /length\(\)/],
  ['cpp', 'int vocales(string s) { return s.find(0); }', /no se admite/],
  ['java', 'static int vocales(String s) { return s[0]; }', /charAt/],
  ['java', 'static int vocales(String s) { return s + 1; }', /es una cadena/],
  ['java', 'static int vocales(String s) { String t = s; return 0; }', /parámetro/],
  ['c', 'char primera(char s[]) { return s[0]; }', /devuelven int/],
  ['py', 'def vocales(s):\n    return s.count("a")\n', /métodos de cadena/],
  ['py', 'def vocales(s):\n    return s[::-1]\n', /rebanadas/],
  ['py', 'def vocales(s):\n    n = 0\n    for c in s:\n        if c > 3:\n            n += 1\n    return n\n', /ord/],
  ['py', 'def vocales(s):\n    return s[0]\n', /no un carácter/],
  ['py', 'def vocales(s):\n    s[0] = "x"\n    return 0\n', /inmutables/],
  ['rs', "fn vocales(s: &str) -> i32 { let mut n = 0; for i in 0..s.len() { if s[i] == 'a' { n += 1; } } n }", /no se indexa/],
  ['rs', "fn vocales(s: &str) -> i32 { let mut n = 0; for i in 0..s.len() { if s.as_bytes()[i] == 'a' { n += 1; } } n }", /b'a'/],
  ['rs', "fn vocales(s: &str) -> i32 { let mut n = 0; for c in s.chars() { n += c - 'a'; } n }", /as i32/],
  ['rs', 'fn vocales(s: &str) -> i32 { s.chars().nth(0).unwrap() as i32 }', /as_bytes/],
  ['rs', 'fn vocales(s: &mut str) -> i32 { 0 }', /&str/],
  ['rs', 'fn vocales(s: &str) -> i32 { let mut n = 0; for c in s.chars() { if c.to_digit(10) == 1 { n += 1; } } n }', /Option/],
  ['rs', 'fn vocales(s: &str) -> i32 { let x = 65; (x as char) as i32 }', /solo un u8/],
];
for (const [lang, src, re] of strErr) {
  const r = checkCode(voc, src, lang);
  ok(r.status === 'error' && re.test(r.message), `cadenas: error esperado ${re} (${lang})`, r.message);
}
// En C, s[longitud] es el '\0' (los ciclos while (s[i] != '\0')); un índice más allá se sale de la cadena.
ok(checkCode(voc, "int vocales(char s[]) { return s[20]; }", 'c').message.includes('fuera'), "cadenas: s[i] más allá del '\\0'");
ok(checkCode(voc, "int vocales(char s[]) { return s[10] + s[0] - s[0]; }", 'c').message.includes('tu función devuelve `0`'), "cadenas: s[longitud] es el '\\0' (vale 0)");
// La llamada con una cadena se muestra entre comillas, con las comillas internas escapadas.
const q = callText(cmpS, { args: ['x"y', 'a b'], expected: '' });
ok(q === 'iguales("x\\"y", "a b")', 'cadenas: llamada con comillas', q);

// ── Matrices (0.33.0): int m[][C] en C y C++, int[][] en Java, lista de listas en Python, &[[i32; C]] en Rust ──
const MP: CodeSpec['params'] = [{ t: 'int[][]', name: 'm', cols: 3 }, { t: 'int', name: 'f' }, { t: 'int', name: 'c' }];
const msum = spec({ fn: 'suma', params: MP, tests: [{ args: [[[1, 2, 3], [4, 5, 6]], 2, 3], expected: '21' }, { args: [[[1, -2, 3]], 1, 3], expected: '2' }] });
const mdbl = spec({ fn: 'dobla', ret: 'void', mode: 'arr', arg: 0, params: MP, tests: [{ args: [[[1, 2, 3], [4, 5, 6]], 2, 3], expected: '2 4 6 \n8 10 12 ' }] });
const matGood: [string, string, CodeSpec][] = [
  ['c', 'int suma(int m[][3], int f, int c) { int s = 0; for (int i = 0; i < f; i++) for (int j = 0; j < c; j++) s += m[i][j]; return s; }', msum],
  ['c', 'int suma(int m[2][3], int f, int c) { int s = 0; for (int i = 0; i < f; i++) for (int j = 0; j < 3; j++) s = s + m[i][j]; return s; }', msum],
  ['c', 'int fila(int x[][3], int i, int c) { int s = 0; for (int j = 0; j < c; j++) s += x[i][j]; return s; }\nint suma(int m[][3], int f, int c) { int s = 0; for (int i = 0; i < f; i++) s += fila(m, i, c); return s; }', msum],
  ['cpp', 'int suma(int m[][3], int f, int c) { int s = 0; for (int i = 0; i < f; i++) { for (int j = 0; j < c; j++) { s += m[i][j]; } } return s; }', msum],
  ['java', 'static int suma(int[][] m, int f, int c) { int s = 0; for (int i = 0; i < f; i++) for (int j = 0; j < c; j++) s += m[i][j]; return s; }', msum],
  ['java', 'static int suma(int m[][], int f, int c) { int s = 0; for (int i = 0; i < f; i++) for (int j = 0; j < c; j++) s += m[i][j]; return s; }', msum],
  ['py', 'def suma(m, f, c):\n    s = 0\n    for i in range(len(m)):\n        for j in range(c):\n            s += m[i][j]\n    return s', msum],
  ['py', 'def fila(m, i, c):\n    s = 0\n    for j in range(c):\n        s += m[i][j]\n    return s\n\ndef suma(m, f, c):\n    s = 0\n    for i in range(f):\n        s += fila(m, i, c)\n    return s', msum],
  ['rs', 'fn suma(m: &[[i32; 3]], f: i32, c: i32) -> i32 {\n    let mut s = 0;\n    for i in 0..f as usize {\n        for j in 0..c as usize {\n            s += m[i][j];\n        }\n    }\n    s\n}', msum],
  ['rs', 'fn t(x: &[[i32; 3]], i: i32) -> i32 { x[i as usize][0] + x[i as usize][1] + x[i as usize][2] }\nfn suma(m: &[[i32; 3]], f: i32, c: i32) -> i32 {\n    let mut s = 0;\n    for i in 0..m.len() { s += t(m, i as i32); }\n    s\n}', msum],
  ['c', 'void dobla(int m[][3], int f, int c) { for (int i = 0; i < f; i++) for (int j = 0; j < c; j++) m[i][j] *= 2; }', mdbl],
  ['java', 'static void dobla(int[][] m, int f, int c) { for (int i = 0; i < f; i++) for (int j = 0; j < c; j++) m[i][j]++; for (int i = 0; i < f; i++) for (int j = 0; j < c; j++) m[i][j] = 2 * m[i][j] - 2; }', mdbl],
  ['py', 'def dobla(m, f, c):\n    for i in range(f):\n        for j in range(c):\n            m[i][j] *= 2', mdbl],
  ['rs', 'fn dobla(m: &mut [[i32; 3]], f: i32, c: i32) {\n    for i in 0..f as usize {\n        for j in 0..c as usize {\n            m[i][j] += m[i][j];\n        }\n    }\n}', mdbl],
];
matGood.forEach(([lang, src, sp], i) => { const r = checkCode(sp, src, lang); ok(r.status === 'correct', `matrices: variante ${i + 1} (${lang})`, r.message); });
const matErr: [string, string, CodeSpec, RegExp][] = [
  ['c', 'int suma(int m[][], int f, int c) { return 0; }', msum, /número de columnas: int m\[\]\[3\]/],
  ['c', 'int suma(int m[][4], int f, int c) { return 0; }', msum, /La firma de `suma` debe ser `int suma\(int m\[\]\[3\], int f, int c\)`/],
  ['c', 'int suma(int **m, int f, int c) { return 0; }', msum, /int \*\*/],
  ['c', 'int suma(int m[][3], int f, int c) { return m[0]; }', msum, /renglón completo/],
  ['c', 'int suma(int m[][3], int f, int c) { return m; }', msum, /es una matriz: usa uno de sus elementos/],
  ['c', 'int fila(int r[], int c) { return r[0]; }\nint suma(int m[][3], int f, int c) { return fila(m, c); }', msum, /debe ser un arreglo, y m es una matriz/],
  ['c', 'int t(int x[][4], int f) { return 0; }\nint suma(int m[][3], int f, int c) { return t(m, f); }', msum, /recibe una matriz de 4 columnas y m tiene 3/],
  ['c', 'void dobla(int m[][3], int f, int c) { m = 0; }', mdbl, /no se puede asignar una matriz completa/],
  ['c', 'void dobla(int m[][3], int f, int c) { for (int i = 0; i < f; i++) for (int j = 0; j <= c; j++) m[i][j] *= 2; }', mdbl, /se sale de la matriz \(índice de columna fuera de rango/],
  ['java', 'static int suma(int[][] m, int f, int c) { return m.length; }', msum, /usa el parámetro de los renglones/],
  ['java', 'static int suma(int[][] m, int f, int c) { return m[0].length; }', msum, /usa el parámetro de las columnas/],
  ['py', 'def suma(m, f, c):\n    s = 0\n    for fila in m:\n        s += 1\n    return s', msum, /se recorre con índices/],
  ['py', 'def suma(m, f, c):\n    return sum(m[0])', msum, /no se admite/],
  ['py', 'def suma(m, f, c):\n    return len(m[0])', msum, /renglón completo/],
  ['py', 'def suma(m, f, c):\n    m = 0\n    return 0', msum, /asignar una matriz completa/],
  ['rs', 'fn suma(m: &[Vec<i32>], f: i32, c: i32) -> i32 { 0 }', msum, /&\[\[i32; C\]\]/],
  ['rs', 'fn suma(m: &[[i32; 4]], f: i32, c: i32) -> i32 { 0 }', msum, /debe ser `fn suma\(m: &\[\[i32; 3\]\], f: i32, c: i32\) -> i32`/],
  ['rs', 'fn suma(m: &[[i32; 3]], f: i32, c: i32) -> i32 {\n    let mut s = 0;\n    for fila in m.iter() { s += 1; }\n    s\n}', msum, /se recorre con índices/],
  ['rs', 'fn suma(m: &[[i32; 3]], f: i32, c: i32) -> i32 {\n    m[0][0] = 1;\n    0\n}', msum, /de solo lectura: para modificarla, el parámetro debe ser &mut \[\[i32; 3\]\]/],
  ['rs', 'fn suma(m: &[[i32; 3]], f: i32, c: i32) -> i32 { m[0].len() as i32 }', msum, /usa el parámetro de las columnas/],
  ['rs', 'fn suma(m: &[[i32; 3]; 2], f: i32, c: i32) -> i32 { 0 }', msum, /no lleva el número de renglones/],
];
matErr.forEach(([lang, src, sp, re], i) => { const r = checkCode(sp, src, lang); ok(re.test(r.message), `matrices: error ${i + 1} (${lang})`, r.message); });
// El resultado de una matriz modificada se muestra renglón por renglón, y la llamada con llaves anidadas.
const mw = checkCode(mdbl, 'void dobla(int m[][3], int f, int c) { m[0][0] = 2; }', 'c');
ok(mw.status === 'wrong' && mw.message.includes('la matriz debe quedar `{{2, 4, 6}, {8, 10, 12}}` y queda `{{2, 2, 3}, {4, 5, 6}}`'), 'matrices: mensaje de la matriz que queda', mw.message);
ok(callText(msum, msum.tests[0]) === 'suma({{1, 2, 3}, {4, 5, 6}}, 2, 3)', 'matrices: llamada con llaves anidadas');

// ── Estructuras (0.34.0): struct en C y C++ (también typedef), clase en Java y Python, struct Copy en Rust ──
const AL = { name: 'Alumno', fields: ['id', 'nota'] }, PT = { name: 'Punto', fields: ['x', 'y'] }, RC = { name: 'Rect', fields: ['ancho', 'alto'] };
const sapr = spec({ fn: 'aprobados', ret: 'int', params: [{ t: 'S[]', name: 'g', st: 'Alumno' }, { t: 'int', name: 'n' }], mode: 'ret', structs: [AL], tests: [{ args: [[[1, 80], [2, 50], [3, 70]], 3], expected: '2\n' }, { args: [[[4, 10]], 1], expected: '0\n' }] });
const smov = spec({ fn: 'mueve', ret: 'void', params: [{ t: 'S&', name: 'p', st: 'Punto' }, { t: 'int', name: 'dx' }, { t: 'int', name: 'dy' }], mode: 'arr', arg: 0, structs: [PT], tests: [{ args: [[1, 2], 3, -1], expected: '4 1\n' }] });
const sarea = spec({ fn: 'area', ret: 'int', params: [{ t: 'S', name: 'r', st: 'Rect' }], mode: 'ret', structs: [RC], tests: [{ args: [[3, 4]], expected: '12\n' }] });
const sord = spec({ fn: 'ordena', ret: 'void', params: [{ t: 'S[]', name: 'g', st: 'Alumno' }, { t: 'int', name: 'n' }], mode: 'arr', arg: 0, structs: [AL], tests: [{ args: [[[1, 80], [2, 50], [3, 70]], 3], expected: '2 50\n3 70\n1 80\n' }] });
const D = '#[derive(Clone, Copy)]\n';
// [especificación, lenguaje, código, null si es correcto o el mensaje esperado]
const stCases: [CodeSpec, string, string, RegExp | null][] = [
  [sapr, 'c', `#include <stdio.h>\nstruct Alumno {\n int id;\n int nota;\n};\nint aprobados(struct Alumno g[], int n) {\n int c = 0;\n for (int i = 0; i < n; i++) if (g[i].nota >= 60) c++;\n return c;\n}\n`, null],
  [sapr, 'cpp', `#include <iostream>\nusing namespace std;\nstruct Alumno { int id; int nota; };\nint aprobados(Alumno g[], int n) { int c = 0; for (int i = 0; i < n; i++) { if (g[i].nota >= 60) c++; } return c; }\n`, null],
  [sapr, 'java', `static class Alumno {\n int id;\n int nota;\n Alumno(int id, int nota) { this.id = id; this.nota = nota; }\n}\nstatic int aprobados(Alumno[] g, int n) { int c = 0; for (int i = 0; i < n; i++) { if (g[i].nota >= 60) c++; } return c; }\n`, null],
  [sapr, 'java', `public class Main {\n static int aprobados(Alumno[] g, int n) { int c = 0; for (int i = 0; i < n; i++) { if (g[i].nota >= 60) c++; } return c; }\n static class Alumno { int id, nota; Alumno(int id, int nota) { this.id = id; this.nota = nota; } }\n}\n`, null],
  [sapr, 'c', `typedef struct { int id; int nota; } Alumno;\nint aprobados(Alumno g[], int n) { int c = 0; for (int i = 0; i < n; i++) if (g[i].nota > 60) c++; return c; }\n`, null],
  [sapr, 'c', `struct Alumno { int nota; int id; };\nint aprobados(struct Alumno g[], int n) { return 0; }\n`, /campos `id`, `nota`, en ese orden/],
  [sapr, 'c', `struct Alumno { int id; int nota; };\nint aprobados(struct Alumno g[], int n) { int c = 0; for (int i = 0; i < n; i++) if (g[i]->nota >= 60) c++; return c; }\n`, /no un apuntador: el campo se lee con g\[i\]\.nota/],
  [sapr, 'c', `struct Alumno { int id; int nota; };\nint aprobados(Alumno g[], int n) { return 0; }\n`, /en C el tipo se escribe struct Alumno/],
  [smov, 'c', `struct Punto { int x; int y; };\nvoid mueve(struct Punto *p, int dx, int dy) { p->x += dx; (*p).y = (*p).y + dy; }\n`, null],
  [smov, 'c', `struct Punto { int x; int y; };\nvoid mueve(struct Punto *p, int dx, int dy) { p.x += dx; }\n`, /p es un apuntador: el campo se lee con p->x/],
  [smov, 'c', `struct Punto { int x; int y; };\nvoid mueve(struct Punto p, int dx, int dy) { p.x += dx; p.y += dy; }\n`, /La firma de `mueve` debe ser `void mueve\(struct Punto \*p, int dx, int dy\)`/],
  [smov, 'cpp', `struct Punto { int x; int y; };\nvoid mueve(Punto &p, int dx, int dy) { p.x += dx; p.y += dy; }\n`, null],
  [smov, 'cpp', `struct Punto { int x; int y; };\nvoid mueve(Punto &p, int dx, int dy) { p.x += dx; p.y -= dy; }\n`, /`p` debe quedar `\{x = 4, y = 1\}` y queda `\{x = 4, y = 3\}`/],
  [smov, 'java', `static class Punto { int x; int y; Punto(int x, int y) { this.x = x; this.y = y; } }\nstatic void mueve(Punto p, int dx, int dy) { p.x += dx; p.y += dy; }\n`, null],
  [sarea, 'c', `struct Rect { int ancho; int alto; };\nint area(struct Rect r) { return r.ancho * r.alto; }\n`, null],
  [sarea, 'cpp', `struct Rect { int ancho; int alto; };\nint area(const Rect &r) { return r.ancho * r.alto; }\n`, null],
  [sarea, 'java', `static class Rect { int ancho; int alto; Rect(int ancho, int alto) { this.ancho = ancho; this.alto = alto; } }\nstatic int area(Rect r) { return r.ancho * r.alto; }\n`, null],
  [sord, 'c', `struct Alumno { int id; int nota; };\nvoid ordena(struct Alumno g[], int n) { for (int i = 0; i < n - 1; i++) for (int j = 0; j < n - 1 - i; j++) if (g[j].nota > g[j + 1].nota) { struct Alumno t = g[j]; g[j] = g[j + 1]; g[j + 1] = t; } }\n`, null],
  [sord, 'java', `static class Alumno { int id; int nota; Alumno(int id, int nota) { this.id = id; this.nota = nota; } }\nstatic void ordena(Alumno[] g, int n) { for (int i = 0; i < n - 1; i++) for (int j = 0; j < n - 1 - i; j++) if (g[j].nota > g[j + 1].nota) { Alumno t = g[j]; g[j] = g[j + 1]; g[j + 1] = t; } }\n`, null],
  [sord, 'java', `static class Alumno { int id; int nota; Alumno(int id, int nota) { this.id = id; this.nota = nota; } }\nstatic void ordena(Alumno[] g, int n) { for (int i = 0; i < n - 1; i++) for (int j = 0; j < n - 1 - i; j++) if (g[j].nota > g[j + 1].nota) { Alumno t = g[j]; g[j].id = g[j + 1].id; g[j].nota = g[j+1].nota; g[j + 1].id = t.id; g[j+1].nota = t.nota; } }\n`, /En Java, `t = g\[j\]` no copia la estructura/],
  [sord, 'cpp', `struct Alumno { int id; int nota; };\nvoid ordena(Alumno g[], int n) { for (int i = 0; i < n - 1; i++) for (int j = 0; j < n - 1 - i; j++) if (g[j].nota > g[j + 1].nota) { Alumno t = g[j]; g[j].id = g[j + 1].id; g[j].nota = g[j+1].nota; g[j + 1].id = t.id; g[j+1].nota = t.nota; } }\n`, null],
  [sapr, 'py', `class Alumno:\n    def __init__(self, id, nota):\n        self.id = id\n        self.nota = nota\n\n\ndef aprobados(g, n):\n    c = 0\n    for a in g:\n        if a.nota >= 60:\n            c += 1\n    return c\n`, null],
  [sapr, 'py', `class Alumno:\n    def __init__(self, id, nota):\n        self.id = id\n        self.nota = nota\n\ndef aprobados(g, n):\n    c = 0\n    for i in range(len(g)):\n        if g[i].nota >= 60:\n            c += 1\n    return c\n`, null],
  [sapr, 'py', `class Alumno:\n    def __init__(self, id, nota):\n        self.id = id\n        self.nota = nota\n\ndef cuenta(g, n, m):\n    c = 0\n    for i in range(n):\n        if g[i].nota >= m:\n            c += 1\n    return c\n\ndef aprobados(g, n):\n    return cuenta(g, n, 60)\n`, null],
  [smov, 'py', `class Punto:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\ndef mueve(p, dx, dy):\n    p.x += dx\n    p.y = p.y + dy\n`, null],
  [smov, 'py', `class Punto:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\ndef mueve(p, dx, dy):\n    q = Punto(p.x + dx, p.y + dy)\n    p = q\n`, /solo cambia a qué objeto se refiere el nombre p/],
  [sarea, 'py', `class Rect:\n    def __init__(self, ancho, alto):\n        self.ancho = ancho\n        self.alto = alto\n\ndef area(r):\n    return r.ancho * r.alto\n`, null],
  [sord, 'py', `class Alumno:\n    def __init__(self, id, nota):\n        self.id = id\n        self.nota = nota\n\ndef ordena(g, n):\n    for i in range(n - 1):\n        for j in range(n - 1 - i):\n            if g[j].nota > g[j + 1].nota:\n                g[j], g[j + 1] = g[j + 1], g[j]\n`, null],
  [sord, 'py', `class Alumno:\n    def __init__(self, id, nota):\n        self.id = id\n        self.nota = nota\n\ndef ordena(g, n):\n    for i in range(n - 1):\n        for j in range(n - 1 - i):\n            if g[j].nota > g[j + 1].nota:\n                t = g[j]\n                g[j] = g[j + 1]\n                g[j + 1] = t\n`, null],
  [sord, 'py', `class Alumno:\n    def __init__(self, id, nota):\n        self.id = id\n        self.nota = nota\n\ndef ordena(g, n):\n    for i in range(n - 1):\n        for j in range(n - 1 - i):\n            if g[j].nota > g[j + 1].nota:\n                t = Alumno(g[j].id, g[j].nota)\n                g[j].id = g[j + 1].id\n                g[j].nota = g[j + 1].nota\n                g[j + 1].id = t.id\n                g[j + 1].nota = t.nota\n`, null],
  [sapr, 'py', `class Alumno:\n    def __init__(self, nota, id):\n        self.nota = nota\n        self.id = id\n\ndef aprobados(g, n):\n    return 0\n`, /La clase `Alumno` debe tener los campos `id`, `nota`, en ese orden/],
  [sapr, 'py', `def aprobados(g, n):\n    return 0\n`, /falta la clase Alumno/],
  [sapr, 'rs', `${D}struct Alumno {\n    id: i32,\n    nota: i32,\n}\n\nfn aprobados(g: &[Alumno], n: i32) -> i32 {\n    let mut c = 0;\n    for i in 0..n as usize {\n        if g[i].nota >= 60 { c += 1; }\n    }\n    c\n}\n`, null],
  [sapr, 'rs', `${D}struct Alumno { id: i32, nota: i32 }\nfn aprobados(g: &[Alumno], _n: i32) -> i32 {\n    let mut c = 0;\n    for a in g.iter() { if a.nota >= 60 { c += 1; } }\n    c\n}\n`, null],
  [sapr, 'rs', `${D}struct Alumno { id: i32, nota: i32 }\nfn aprobados(g: &[Alumno], n: i32) -> i32 {\n    let mut c = 0;\n    for i in 0..g.len() { let a = g[i]; if a.nota >= 60 { c += 1; } }\n    c\n}\n`, null],
  [sapr, 'rs', `struct Alumno { id: i32, nota: i32 }\nfn aprobados(g: &[Alumno], n: i32) -> i32 {\n    let mut c = 0;\n    for i in 0..g.len() { let a = g[i]; if a.nota >= 60 { c += 1; } }\n    c\n}\n`, /escribe #\[derive\(Clone, Copy\)\] antes de struct Alumno/],
  [smov, 'rs', `${D}struct Punto { x: i32, y: i32 }\nfn mueve(p: &mut Punto, dx: i32, dy: i32) {\n    p.x += dx;\n    p.y = p.y + dy;\n}\n`, null],
  [smov, 'rs', `${D}struct Punto { x: i32, y: i32 }\nfn mueve(p: &mut Punto, dx: i32, dy: i32) {\n    let q = Punto { y: p.y + dy, x: p.x + dx };\n    p.x = q.x; p.y = q.y;\n}\n`, null],
  [smov, 'rs', `${D}struct Punto { x: i32, y: i32 }\nfn mueve(p: Punto, dx: i32, dy: i32) {\n    p.x += dx;\n}\n`, /recibe el parámetro como mut p: Punto \(o como &mut Punto/],
  [sarea, 'rs', `${D}struct Rect { ancho: i32, alto: i32 }\nfn area(r: Rect) -> i32 {\n    r.ancho * r.alto\n}\n`, null],
  [sarea, 'rs', `${D}struct Rect { ancho: i32, alto: i32 }\nfn area(r: Rect) -> i32 {\n    r.ancho = 2;\n    r.ancho * r.alto\n}\n`, /mut r: Rect/],
  [sord, 'rs', `${D}struct Alumno { id: i32, nota: i32 }\nfn ordena(g: &mut [Alumno], n: i32) {\n    let n = n as usize;\n    for i in 0..n - 1 {\n        for j in 0..n - 1 - i {\n            if g[j].nota > g[j + 1].nota { g.swap(j, j + 1); }\n        }\n    }\n}\n`, null],
  [sord, 'rs', `${D}struct Alumno { id: i32, nota: i32 }\nfn ordena(g: &mut [Alumno], n: i32) {\n    let n = n as usize;\n    for i in 0..n - 1 {\n        for j in 0..n - 1 - i {\n            if g[j].nota > g[j + 1].nota { let t = g[j]; g[j] = g[j + 1]; g[j + 1] = t; }\n        }\n    }\n}\n`, null],
  [sord, 'rs', `${D}struct Alumno { id: i32, nota: i32 }\nfn ordena(g: &[Alumno], n: i32) {\n    g[0].nota = 1;\n}\n`, /g es &\[Alumno\] \(de solo lectura\): para modificarlo, el parámetro debe ser &mut \[Alumno\]/],
];
stCases.forEach(([sp, lang, src, re], i) => { const r = checkCode(sp, src, lang); ok(re ? re.test(r.message) : r.status === 'correct', `estructuras: caso ${i + 1} (${sp.fn}, ${lang})`, r.message); });
// La llamada muestra cada estructura entre llaves, y una sola prueba se nombra en singular.
ok(callText(sord, sord.tests[0]) === 'ordena({{1, 80}, {2, 50}, {3, 70}}, 3)', 'estructuras: llamada con un arreglo de estructuras');
ok(callText(smov, smov.tests[0]) === 'mueve({1, 2}, 3, -1)', 'estructuras: llamada con una estructura');
ok(checkCode(sarea, 'struct Rect { int ancho; int alto; };\nint area(struct Rect r) { return r.ancho * r.alto; }', 'c').message === '¡Correcto! Tu función pasa la prueba.', 'una sola prueba, en singular');

// ── Generadores: la solución pasa en los tres lenguajes y el código inicial no ──
const ids = GENERATORS.filter(g => g.topic === 'writing').map(g => g.id);
ok(ids.join() === 'pw-num,pw-print,pw-arr,pw-str,pw-mat,pw-st,pw-rec', 'tipos de Escritura de programas', ids);
const N = Number(process.env.N ?? 40);
let pyCount = 0;
for (const id of ids) for (const d of [1, 2, 3, 4] as const) for (let seed = 1; seed <= N; seed++) {
  const ex = makeExercise(id, d, seed);
  const a = ex.answer;
  const name = `${id}/${d}/${seed}`;
  if (a.kind !== 'code') { ok(false, `${name}: respuesta de tipo code`); continue; }
  const sol = ex.steps.find(s => s.code)?.code;
  ok(sol && a.tests.length >= 4, `${name}: solución y al menos 4 pruebas`);
  if (!sol) continue;
  for (const lang of ['c', 'cpp', 'java'] as const) {
    const r = checkCode(a, sol[lang]!, lang);
    ok(r.status === 'correct', `${name} (${lang}): la solución pasa`, r.message);
    ok(a.starter[lang]!.includes(`${a.fn}(`), `${name} (${lang}): el código inicial tiene la firma`);
  }
  ok(checkCode(a, a.starter.c, 'c').status !== 'correct', `${name}: el código inicial no pasa`);
  // Python: la solución en Python pasa y el código inicial no (si el ejercicio se ofrece en Python).
  ok((sol.py !== undefined) === (a.starter.py !== undefined), `${name}: Python en la solución y en el código inicial`);
  if (sol.py !== undefined && a.starter.py !== undefined) {
    const r = checkCode(a, sol.py, 'py');
    ok(r.status === 'correct', `${name} (py): la solución pasa`, r.message);
    ok((a.starter.py.startsWith(`def ${a.fn}(`) || a.starter.py.includes(`\n\ndef ${a.fn}(`)) && checkCode(a, a.starter.py, 'py').status !== 'correct', `${name} (py): el código inicial tiene la firma y no pasa`);
    pyCount++;
  }
  // Rust: la solución en Rust pasa y el código inicial no.
  ok(sol.rs !== undefined && a.starter.rs !== undefined, `${name}: versión en Rust`, sol.noRs);
  if (sol.rs !== undefined && a.starter.rs !== undefined) {
    const r = checkCode(a, sol.rs, 'rs');
    ok(r.status === 'correct', `${name} (rs): la solución pasa`, r.message);
    ok((a.starter.rs.startsWith(`fn ${a.fn}(`) || a.starter.rs.includes(`\n\nfn ${a.fn}(`)) && checkCode(a, a.starter.rs, 'rs').status !== 'correct', `${name} (rs): el código inicial tiene la firma y no pasa`);
  }
  ok(new Set(a.tests.map(t => JSON.stringify(t.args))).size === a.tests.length, `${name}: pruebas sin repetir`);
}
ok(pyCount >= 0.9 * ids.length * 3 * N, 'casi todos los ejercicios se ofrecen en Python', pyCount);
// ── Introducción, Unidad 5 (0.59.0): traducción y primeros programas, en el lenguaje que se elija ──
const LANGS5 = ['c', 'cpp', 'java', 'py', 'rs'] as const;
const u5 = GENERATORS.filter(g => g.topic === 'translate' || g.topic === 'firstprogs').map(g => g.id);
ok(u5.join() === 'it-line,it-errors,it-write,ip-seq,ip-dec,ip-loop', 'tipos de la Unidad 5', u5);
const N5 = Number(process.env.N5 ?? 25);
for (const id of u5) for (const d of [1, 2, 3, 4] as const) for (let seed = 1; seed <= N5; seed++) {
  const ex = makeExercise(id, d, seed);
  const a = ex.answer;
  const name = `${id}/${d}/${seed}`;
  if (a.kind === 'choice') {
    // Opciones en cada lenguaje: cuatro distintas, la correcta con la misma letra; el listado, en todos.
    ok(check(a, { choice: a.correct }).status === 'correct', `${name}: la correcta se califica bien`);
    for (const l of LANGS5) {
      const labels = a.options.map(o => o.langLabel?.[l] ?? o.label);
      ok(a.options.length === 4 && new Set(labels).size === 4, `${name} (${l}): cuatro opciones distintas`, labels);
      ok(ex.code?.[l] !== undefined, `${name} (${l}): listado`);
    }
    ok(ex.code?.ps !== undefined && ex.steps.length >= 2, `${name}: pseudocódigo y explicación`);
    continue;
  }
  if (a.kind !== 'code') { ok(false, `${name}: respuesta de tipo choice o code`); continue; }
  const sol = ex.steps.find(s => s.code)?.code;
  ok(sol && a.tests.length >= 4, `${name}: solución y al menos 4 pruebas`);
  if (!sol) continue;
  for (const l of LANGS5) {
    const src = sol[l], st = a.starter[l];
    ok(src !== undefined && st !== undefined, `${name} (${l}): solución y plantilla`);
    if (src === undefined || st === undefined) continue;
    const r = checkCode(a, src, l);
    ok(r.status === 'correct', `${name} (${l}): la solución pasa`, r.message);
    ok(st.includes(`${a.fn}(`) && checkCode(a, st, l).status !== 'correct', `${name} (${l}): la plantilla tiene la firma y no pasa`);
    // La guía de la plantilla: comentarios con el pseudocódigo (it-write), pasos (Básico y Normal) o pista (Intermedio).
    const cm = l === 'py' ? '#' : '//';
    if (id === 'it-write') ok(st.split('\n').some(x => x.trim().startsWith(cm + ' ')), `${name} (${l}): lo que falta, como comentarios`);
    else if (d <= 2) ok(st.includes(`${cm} 1. `), `${name} (${l}): los pasos en la plantilla`, st);
    else if (d === 3) ok(st.includes(`${cm} Pista: `), `${name} (${l}): la pista en la plantilla`, st);
    else ok(!st.includes(`${cm} 1. `) && !st.includes('Pista:'), `${name} (${l}): sin guía en Difícil`);
  }
  ok(new Set(a.tests.map(t => JSON.stringify(t.args))).size === a.tests.length, `${name}: pruebas sin repetir`);
}

console.log(`escritura de programas: ${checks} comprobaciones, ${fails} fallos`);
if (fails) process.exit(1);
