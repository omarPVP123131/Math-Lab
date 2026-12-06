// Llamadas y valor de retorno: salida de un programa que llama a funciones. Nivel normal: una función sin
// ciclos (cuadrado, mayor, valor absoluto, lineal, signo) llamada con literales, variables, expresiones y
// llamadas anidadas. Nivel intermedio: una función con un ciclo (suma, factorial, potencia, cifras, divisores,
// primo, mcd) llamada dentro de un for. Nivel difícil: una función que llama a otra (mcm con mcd, contar primos,
// raíz digital, combinaciones) y una función void que imprime.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { bin, call, decl, exec, fn, int, print, ret, run, set, step, v, type Expr, type Program, type Stmt } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { callOf, callsStep, iff, looped, simple, type Lib } from './lib';

interface Built { prog: Program; what: string[]; hint: string }

function level1(r: Rng): Built {
  const kind = r.int(0, 4);
  const lib: Lib = kind === 0 ? simple.cuadrado() : kind === 1 ? (r.bool() ? simple.mayor() : simple.menor()) : kind === 2 ? simple.absoluto()
    : kind === 3 ? simple.lineal(r.int(2, 5), r.pick([-3, -2, -1, 1, 2, 3, 4])) : simple.signo();
  const f = lib.f, two = f.params.length === 2;
  const a = r.int(-6, 9), b = r.int(-6, 9);
  const A = v('a'), B = v('b');
  const main: Stmt[] = [decl('int', ['a', int(a)], ['b', int(b)])];
  if (two) {
    main.push(
      print(true, callOf(f, A, B)),
      print(true, callOf(f, bin('+', A, int(r.int(1, 4))), bin('-', B, int(r.int(1, 4))))),
      decl('int', ['r', callOf(f, callOf(f, A, int(r.int(-3, 8))), B)]),
      print(true, 'r = ', v('r')),
    );
  } else {
    main.push(
      print(true, callOf(f, r.int(-5, 6))),
      print(true, callOf(f, A), ' ', callOf(f, B)),
      decl('int', ['r', bin('+', callOf(f, bin('-', A, B)), int(r.int(1, 5)))]),
      print(true, 'r = ', v('r')),
    );
    if (kind !== 4) main.push(print(true, callOf(f, callOf(f, int(r.int(-3, 3))))));
  }
  return { prog: { funcs: [f], main }, what: [`${c(f.name)} ${lib.what}.`], hint: `Evalúa primero los argumentos, después entra a ${c(f.name)} con esos valores y sustituye la llamada por lo que devuelve.` };
}

function level2(r: Rng): Built {
  const opts: [Lib, number, number][] = [
    [looped.sumaHasta(), 1, 6], [looped.factorial(), 1, 7], [looped.sumaDigitos(), 0, 0], [looped.divisores(), 1, 12], [looped.esPrimo(), 1, 15], [looped.invierte(), 0, 0],
  ];
  const k = r.int(0, opts.length);
  if (k === opts.length) {
    // Potencia y mcd: dos parámetros.
    if (r.bool()) {
      const lib = looped.potencia(), base = r.int(2, 3), to = r.int(4, 6);
      const main: Stmt[] = [decl('int', ['i']), { k: 'for', init: set('i', int(0)), c: bin('<=', v('i'), int(to)), upd: step('i'), body: [print(false, callOf(lib.f, base, v('i')), ' ')] }, print(true)];
      return { prog: { funcs: [lib.f], main }, what: [`${c('potencia')} ${lib.what}; con ${c('e')} igual a 0 el ciclo no da ninguna vuelta y devuelve 1.`], hint: `En la vuelta con ${c('i')} igual a k se imprime ${c('potencia(' + base + ', k)')}.` };
    }
    const lib = looped.mcd(), g = r.int(2, 6);
    const pairs = Array.from({ length: 3 }, () => [g * r.int(2, 9), g * r.int(1, 7)] as const);
    const main: Stmt[] = [...pairs.map(([x, y]) => print(true, `mcd(${x}, ${y}) = `, callOf(lib.f, x, y)))];
    return { prog: { funcs: [lib.f], main }, what: [`${c('mcd')} ${lib.what}; modifica sus parámetros ${c('a')} y ${c('b')}, que son copias.`], hint: 'Rastrea el while de cada llamada: en cada vuelta, el par (a, b) pasa a (b, a % b).' };
  }
  const [lib, lo, hi] = opts[k];
  const f = lib.f;
  if (lo === 0) {
    const nums = Array.from({ length: 3 }, () => r.int(100, 9999));
    const main: Stmt[] = [decl('int', ['x', int(nums[0])]), print(true, callOf(f, v('x'))), print(true, 'x = ', v('x')), print(true, callOf(f, nums[1]) , ' ', callOf(f, nums[2]))];
    return { prog: { funcs: [f], main }, what: [`${c(f.name)} ${lib.what}. Dentro de la función, ${c('n')} se divide entre 10 hasta llegar a 0, pero es una copia: ${c('x')} no cambia.`], hint: `Aplica ${c(f.name)} a cada argumento por separado; ${c('n /= 10')} quita la última cifra.` };
  }
  const from = r.int(lo, Math.max(lo, hi - 5)), to = Math.min(hi, from + r.int(3, 5));
  const filter = k === 4;
  const body: Stmt[] = filter
    ? [iff(bin('==', callOf(f, v('i')), int(1)), [print(false, v('i'), ' '), step('cuenta')])]
    : [print(true, v('i'), ' -> ', callOf(f, v('i')))];
  const main: Stmt[] = [filter ? decl('int', ['cuenta', int(0)], ['i']) : decl('int', ['i']), { k: 'for', init: set('i', int(filter ? r.int(1, 10) : from)), c: bin('<=', v('i'), int(filter ? r.int(18, 30) : to)), upd: step('i'), body }, ...(filter ? [print(true), print(true, 'cuenta = ', v('cuenta'))] : [])];
  return { prog: { funcs: [f], main }, what: [`${c(f.name)} ${lib.what}.`], hint: filter ? `Solo se imprimen los ${c('i')} para los que ${c('esPrimo(i)')} devuelve 1.` : `Calcula ${c(f.name + '(i)')} para cada valor de ${c('i')} del ciclo.` };
}

function level3(r: Rng): Built {
  const kind = r.int(0, 4);
  if (kind === 0) {
    const g = looped.mcd();
    const mcm = fn('mcm', 'int', [['int', 'a'], ['int', 'b']], [ret(bin('*', bin('/', v('a'), call('mcd', v('a'), v('b'))), v('b')))]);
    const k = r.int(2, 5);
    const pairs = Array.from({ length: 3 }, () => [k * r.int(2, 8), k * r.int(2, 9)] as const);
    const main = pairs.map(([x, y]) => print(true, `${x} ${y}: mcd = `, call('mcd', int(x), int(y)), ', mcm = ', call('mcm', int(x), int(y))));
    return { prog: { funcs: [g.f, mcm], main }, what: [`${c('mcd')} ${g.what}.`, `${c('mcm')} llama a ${c('mcd')}: a / mcd(a, b) * b (primero se divide, de izquierda a derecha).`], hint: `Calcula primero ${c('mcd')} de cada par; ${c('mcm')} lo usa: ${c('a / mcd(a, b) * b')}.` };
  }
  if (kind === 1) {
    const p = looped.esPrimo();
    const cuenta = fn('cuentaPrimos', 'int', [['int', 'n']], [decl('int', ['k', int(0)]), { k: 'for', init: decl('int', ['i', int(2)]), c: bin('<=', v('i'), v('n')), upd: step('i'), body: [iff(bin('==', call('esPrimo', v('i')), int(1)), [step('k')])] }, ret(v('k'))]);
    const ns = r.shuffle([10, 12, 15, 20, 25, 30]).slice(0, 3).sort((x, y) => x - y);
    const main = ns.map(n => print(true, `primos hasta ${n}: `, call('cuentaPrimos', int(n))));
    return { prog: { funcs: [p.f, cuenta], main }, what: [`${c('esPrimo')} ${p.what}.`, `${c('cuentaPrimos(n)')} llama a ${c('esPrimo')} con 2, 3, …, n y cuenta los que devuelven 1.`], hint: 'Primos: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29. Cuenta cuántos hay hasta cada límite.' };
  }
  if (kind === 2) {
    const s = looped.sumaDigitos();
    const raiz = fn('raiz', 'int', [['int', 'n']], [{ k: 'while', c: bin('>=', v('n'), int(10)), body: [set('n', call('sumaDigitos', v('n')))] }, ret(v('n'))]);
    const xs = Array.from({ length: 3 }, () => r.int(1000, 99999));
    const main = xs.map(x => print(true, `${x} -> `, call('sumaDigitos', int(x)), ' -> ', call('raiz', int(x))));
    return { prog: { funcs: [s.f, raiz], main }, what: [`${c('sumaDigitos')} ${s.what}.`, `${c('raiz')} aplica ${c('sumaDigitos')} mientras el número tenga dos cifras o más (raíz digital).`], hint: `Para ${c('raiz')}, suma las cifras, y vuelve a sumar las del resultado hasta que quede una sola cifra.` };
  }
  if (kind === 3) {
    const fa = looped.factorial();
    const comb = fn('comb', 'int', [['int', 'n'], ['int', 'k']], [ret(bin('/', call('factorial', v('n')), bin('*', call('factorial', v('k')), call('factorial', bin('-', v('n'), v('k'))))))]);
    const n = r.int(4, 7);
    const main: Stmt[] = [decl('int', ['k']), { k: 'for', init: set('k', int(0)), c: bin('<=', v('k'), int(n)), upd: step('k'), body: [print(false, call('comb', int(n), v('k')), ' ')] }, print(true)];
    return { prog: { funcs: [fa.f, comb], main }, what: [`${c('factorial')} ${fa.what}.`, `${c('comb(n, k)')} = n! / (k! (n − k)!), el número de combinaciones (fila ${n} del triángulo de Pascal).`], hint: `${c('comb(' + n + ', k)')} vale lo mismo que ${c('comb(' + n + ', ' + n + ' - k)')}: la fila es simétrica.` };
  }
  // Función void que imprime una barra con el valor que devuelve otra.
  const f = r.bool() ? looped.sumaDigitos() : looped.divisores();
  const sym = r.pick(['*', '#', '=']);
  const barra = fn('barra', 'void', [['int', 'n']], [{ k: 'for', init: decl('int', ['i', int(0)]), c: bin('<', v('i'), v('n')), upd: step('i'), body: [print(false, sym)] }, print(true)]);
  const xs: Expr[] = Array.from({ length: 4 }, () => int(f.f.name === 'divisores' ? r.int(2, 12) : r.int(10, 321)));
  const main: Stmt[] = xs.map(x => exec('barra', call(f.f.name, x)));
  return { prog: { funcs: [f.f, barra], main }, what: [`${c(f.f.name)} ${f.what}.`, `${c('barra(n)')} es void: no devuelve nada, imprime n veces ${c(sym)} y un salto de línea. Su argumento es el valor de ${c(f.f.name)}, que se calcula antes de entrar.`], hint: `Cada línea tiene tantos ${c(sym)} como el valor de ${c(f.f.name)} para ese número.` };
}

export const pfCalls: Generator = {
  id: 'pf-calls',
  topic: 'routines',
  title: 'Llamadas y valor de retorno',
  description: 'Salida de programas que llaman a funciones: argumentos que son expresiones, llamadas anidadas, funciones con ciclos (suma, factorial, potencia, cifras, divisores, primos, mcd) dentro de un for, funciones que llaman a otras (mcm, contar primos, raíz digital, combinaciones) y funciones void que imprimen.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      try { if (run(b.prog).out.length > 400) continue; } catch { continue; }
      return make(base, b);
    }
  },
};

function make(base: Base, b: Built) {
  const steps = (res: ReturnType<typeof run>): Step[] => [
    { text: `${b.what.join(' ')} Cada llamada recibe copias de los valores de sus argumentos.` },
    callsStep('Llamadas en el orden en que se hacen (la sangría indica una llamada hecha desde otra función):', res.calls, { max: 16 }),
    { text: `La salida completa se obtiene sustituyendo cada llamada por el valor que devuelve en las instrucciones de ${c('main')}.` },
  ];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Una llamada termina en el primer return que se ejecuta; lo que haya después ya no se ejecuta.'],
    steps,
  });
}

