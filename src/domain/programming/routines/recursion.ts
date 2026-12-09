// Recursión. Nivel normal: el valor que devuelve una función recursiva (factorial, suma, potencia, cifras,
// mcd de Euclides, Fibonacci, mitades), con la tabla de llamadas que bajan hasta el caso base y los valores
// que regresan; las trampas son el valor de la llamada vecina (un caso base corrido). Nivel intermedio: salida de
// funciones void que imprimen antes o después de la llamada recursiva (cuenta regresiva, cuenta
// ascendente, ambas, cifras al revés, binario); la trampa es el orden invertido. Nivel difícil: dos llamadas
// recursivas (árbol de llamadas de Fibonacci, el patrón de Hanoi) y una función que imprime y devuelve.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { bin, call, code, decl, exec, fn, int, listingOf, print, ret, run, v, type Expr, type Func, type Program, type Stmt } from '../lang';
import { c, execStep, numberSpec, outputExercise, type Base } from '../shared';
import { callsStep, iff } from './lib';

const N = v('n');
const minus = (e: Expr, k: number) => bin('-', e, int(k));

interface Rec { f: Func; arg: number[]; base: string; step: string; neighbor?: number[] }

function valueFunc(r: Rng): Rec {
  const kind = r.int(0, 6);
  switch (kind) {
    case 0: return { f: fn('factorial', 'int', [['int', 'n']], [iff(bin('<=', N, int(1)), [ret(int(1))]), ret(bin('*', N, call('factorial', minus(N, 1))))]), arg: [r.int(4, 7)], base: `${c('n <= 1')} devuelve 1`, step: `${c('n * factorial(n - 1)')}` };
    case 1: return { f: fn('suma', 'int', [['int', 'n']], [iff(bin('==', N, int(0)), [ret(int(0))]), ret(bin('+', N, call('suma', minus(N, 1))))]), arg: [r.int(4, 9)], base: `${c('n == 0')} devuelve 0`, step: `${c('n + suma(n - 1)')}` };
    case 2: return { f: fn('potencia', 'int', [['int', 'b'], ['int', 'e']], [iff(bin('==', v('e'), int(0)), [ret(int(1))]), ret(bin('*', v('b'), call('potencia', v('b'), minus(v('e'), 1))))]), arg: [r.int(2, 4), r.int(3, 5)], base: `${c('e == 0')} devuelve 1`, step: `${c('b * potencia(b, e - 1)')}` };
    case 3: return { f: fn('cifras', 'int', [['int', 'n']], [iff(bin('<', N, int(10)), [ret(N)]), ret(bin('+', bin('%', N, int(10)), call('cifras', bin('/', N, int(10)))))]), arg: [r.int(1000, 99999)], base: `${c('n < 10')} devuelve ${c('n')}`, step: `${c('n % 10 + cifras(n / 10)')} (la última cifra más la suma de las demás)` };
    case 4: {
      const g = r.int(2, 9);
      return { f: fn('mcd', 'int', [['int', 'a'], ['int', 'b']], [iff(bin('==', v('b'), int(0)), [ret(v('a'))]), ret(call('mcd', v('b'), bin('%', v('a'), v('b'))))]), arg: [g * r.int(5, 20), g * r.int(2, 12)], base: `${c('b == 0')} devuelve ${c('a')}`, step: `${c('mcd(b, a % b)')}` };
    }
    case 5: return { f: fn('fib', 'int', [['int', 'n']], [iff(bin('<', N, int(2)), [ret(N)]), ret(bin('+', call('fib', minus(N, 1)), call('fib', minus(N, 2))))]), arg: [r.int(5, 9)], base: `${c('n < 2')} devuelve ${c('n')}`, step: `${c('fib(n - 1) + fib(n - 2)')}` };
    default: return { f: fn('mitades', 'int', [['int', 'n']], [iff(bin('==', N, int(1)), [ret(int(0))]), ret(bin('+', int(1), call('mitades', bin('/', N, int(2)))))]), arg: [r.int(5, 200)], base: `${c('n == 1')} devuelve 0`, step: `${c('1 + mitades(n / 2)')} (cuántas veces se puede dividir entre 2)` };
  }
}

function level1(base: Base, r: Rng) {
  for (;;) {
    const rec = valueFunc(r);
    const f = rec.f;
    const callExpr = call(f.name, ...rec.arg.map(int));
    const prog: Program = { funcs: [f], main: [print(true, callExpr)] };
    let res;
    try { res = run(prog, { maxSteps: 50000 }); } catch { continue; }
    if (res.calls.length > 60 || res.calls.length < 4) continue;
    const value = Q.of(BigInt(res.out.trim()));
    // Trampas: el valor de la llamada con el argumento principal ±1 (caso base corrido una vez).
    const traps = [-1, 1].flatMap(dk => {
      const args = rec.arg.map((a, i) => (i === rec.arg.length - 1 ? a + dk : a));
      if (f.name === 'mcd') return [];
      try { const o = run({ funcs: [f], main: [print(true, call(f.name, ...args.map(int)))] }).out.trim(); return [{ value: Q.of(BigInt(o)), message: `Ese es el valor de ${c(`${f.name}(${args.join(', ')})`)}: revisa en qué llamada se detiene la recursión (el caso base).` }]; } catch { return []; }
    });
    const label = c(code(callExpr));
    const two = f.name === 'fib';
    const steps: Step[] = [
      { text: `Caso base: ${rec.base}. Paso recursivo: ${rec.step}. Cada llamada espera a que termine la siguiente; ${two ? 'cada llamada que no es caso base hace dos llamadas, así que se forma un árbol' : 'las llamadas bajan hasta el caso base'} y los valores regresan en orden inverso.` },
      callsStep(`Llamadas (${res.calls.length} en total) y lo que devuelve cada una:`, res.calls, { max: 18 }),
      { text: `Por lo tanto, ${label} devuelve ${c(value.toString())}.` },
    ];
    const listed = listingOf(prog);
    steps.push(...execStep(listed));
    return {
      ...base,
      prompt: `¿Qué valor devuelve ${label}?`,
      code: listed,
      answer: numberSpec(value, label, traps),
      answerTex: value.tex(),
      hints: [`Escribe las llamadas una debajo de otra hasta llegar al caso base (${rec.base}).`, 'Después sube: cada llamada usa el valor que le devolvió la de abajo.'],
      steps,
    };
  }
}

interface Built { prog: Program; explain: string; hint: string; trapProg?: Program; trapMsg?: string }

function level2(r: Rng): Built {
  const kind = r.int(0, 4);
  const stop = (e: Expr): Stmt => iff(e, [ret()]);
  if (kind <= 2) {
    // Antes, después o ambos: f(n - k) entre dos impresiones.
    const k = r.pick([1, 1, 2]), n0 = r.int(4, 7) + (k === 2 ? 3 : 0);
    const pre = kind !== 1, post = kind !== 0;
    const mk = (a: boolean, b: boolean) => fn('f', 'void', [['int', 'n']], [stop(bin('<=', N, int(0))), ...(a ? [print(false, N, ' ')] : []), exec('f', minus(N, k)), ...(b ? [print(false, N, ' ')] : [])]);
    const main: Stmt[] = [exec('f', int(n0)), print(true)];
    const explain = kind === 0 ? 'Cada llamada imprime su n antes de llamar a la siguiente: los valores salen al bajar, de mayor a menor.'
      : kind === 1 ? 'Cada llamada imprime su n después de que termina la llamada recursiva: nada sale al bajar, y los valores salen al regresar, del caso base hacia arriba (de menor a mayor).'
        : 'Cada llamada imprime su n al bajar y otra vez al regresar: primero de mayor a menor y después de menor a mayor.';
    return {
      prog: { funcs: [mk(pre, post)], main }, explain, hint: 'Lo que está antes de la llamada recursiva se ejecuta al bajar; lo que está después, al regresar (en orden inverso).',
      ...(kind === 2 ? {} : { trapProg: { funcs: [mk(post, pre)], main }, trapMsg: 'Ese es el orden inverso: lo que se imprime antes de la llamada recursiva sale al bajar y lo que se imprime después sale al regresar.' }),
    };
  }
  if (kind === 3) {
    // Cifras al revés: imprimir n % 10 y después recursión con n / 10 (o al revés, en orden).
    const n0 = r.int(1000, 99999), rev = r.bool();
    const mk = (first: boolean) => fn('cifras', 'void', [['int', 'n']], [stop(bin('==', N, int(0))), ...(first ? [print(false, bin('%', N, int(10)), ' '), exec('cifras', bin('/', N, int(10)))] : [exec('cifras', bin('/', N, int(10))), print(false, bin('%', N, int(10)), ' ')])]);
    return {
      prog: { funcs: [mk(rev)], main: [exec('cifras', int(n0)), print(true)] },
      explain: rev ? `Cada llamada imprime la última cifra (${c('n % 10')}) y después llama con el resto (${c('n / 10')}): las cifras salen de derecha a izquierda.` : `Cada llamada primero procesa las demás cifras (${c('n / 10')}) y después imprime la última: al regresar, las cifras salen de izquierda a derecha.`,
      hint: `${c('n % 10')} es la última cifra y ${c('n / 10')} el número sin ella.`,
      trapProg: { funcs: [mk(!rev)], main: [exec('cifras', int(n0)), print(true)] }, trapMsg: 'Esas son las cifras en el orden contrario: fíjate si la impresión va antes o después de la llamada recursiva.',
    };
  }
  // Binario: f(n / 2) y después n % 2.
  const n0 = r.int(9, 60);
  const mk = (after: boolean) => fn('binario', 'void', [['int', 'n']], [stop(bin('==', N, int(0))), ...(after ? [exec('binario', bin('/', N, int(2))), print(false, bin('%', N, int(2)))] : [print(false, bin('%', N, int(2))), exec('binario', bin('/', N, int(2)))])]);
  return {
    prog: { funcs: [mk(true)], main: [exec('binario', int(n0)), print(true)] },
    explain: `Cada llamada divide entre 2 y, al regresar, imprime el residuo: los residuos salen del último al primero, que es la representación de ${n0} en binario.`,
    hint: 'Divide entre 2 repetidamente anotando los residuos; la impresión va después de la llamada, así que salen en orden inverso.',
    trapProg: { funcs: [mk(false)], main: [exec('binario', int(n0)), print(true)] }, trapMsg: 'Esos son los residuos en el orden en que se calculan; como la impresión va después de la llamada recursiva, salen al revés.',
  };
}

function level3(r: Rng): Built {
  const kind = r.int(0, 2);
  if (kind === 0) {
    const n0 = r.int(3, 5);
    const f = fn('arbol', 'void', [['int', 'n']], [print(false, N, ' '), iff(bin('>=', N, int(2)), [exec('arbol', minus(N, 1)), exec('arbol', minus(N, 2))])]);
    return { prog: { funcs: [f], main: [exec('arbol', int(n0)), print(true)] }, explain: `Cada llamada imprime su n al entrar y, si n ≥ 2, termina por completo ${c('arbol(n - 1)')} (con todas sus llamadas) antes de empezar ${c('arbol(n - 2)')}. Es un recorrido en preorden del árbol de llamadas.`, hint: `Dibuja el árbol: ${n0} tiene como hijos a ${n0 - 1} y ${n0 - 2}; recórrelo de izquierda a derecha, anotando cada número al llegar.` };
  }
  if (kind === 1) {
    const n0 = r.int(2, 4);
    const f = fn('hanoi', 'void', [['int', 'n']], [iff(bin('==', N, int(0)), [ret()]), exec('hanoi', minus(N, 1)), print(false, N, ' '), exec('hanoi', minus(N, 1))]);
    return { prog: { funcs: [f], main: [exec('hanoi', int(n0)), print(true)] }, explain: `${c('hanoi(n)')} imprime lo de ${c('hanoi(n - 1)')}, después n y otra vez lo de ${c('hanoi(n - 1)')}: es el orden de los discos que se mueven en las Torres de Hanoi.`, hint: `${c('hanoi(1)')} imprime 1; ${c('hanoi(2)')} imprime 1 2 1. Construye cada nivel con el anterior.` };
  }
  // Función que imprime y devuelve: las dos llamadas en instrucciones separadas (el orden queda definido).
  const n0 = r.int(3, 5);
  const f = fn('g', 'int', [['int', 'n']], [print(false, 'g', N, ' '), iff(bin('<', N, int(2)), [ret(int(1))]), decl('int', ['a', call('g', minus(N, 1))]), decl('int', ['b', call('g', minus(N, 2))]), ret(bin('+', v('a'), v('b')))]);
  const main: Stmt[] = [decl('int', ['r', call('g', int(n0))]), print(true), print(true, 'r = ', v('r'))];
  return { prog: { funcs: [f], main }, explain: `Cada llamada imprime ${c('g')} y su n al entrar. ${c('a')} se calcula por completo (con todas sus llamadas) antes de empezar ${c('b')}, porque están en instrucciones distintas. El valor devuelto es el número de hojas del árbol (las llamadas con n < 2).`, hint: 'Anota cada llamada al entrar, en preorden; al final, r es la suma de los 1 que devuelven los casos base.' };
}

export const pfRecursion: Generator = {
  id: 'pf-rec',
  topic: 'routines',
  title: 'Recursión',
  description: 'Valor que devuelve una función recursiva (factorial, suma, potencia, cifras, mcd, Fibonacci, mitades) con la tabla de llamadas; orden de la salida cuando se imprime antes o después de la llamada recursiva (cuentas, cifras al revés, binario); dos llamadas recursivas (árbol de Fibonacci, Hanoi).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    if (d === 1) return level1(base, r);
    for (;;) {
      const b = d === 2 ? level2(r) : level3(r);
      let trap: string | null = null;
      try {
        const out = run(b.prog).out;
        if (out.length > 160) continue;
        if (b.trapProg) trap = run(b.trapProg).out.replace(/\n+$/, '');
      } catch { continue; }
      return make(base, b, trap);
    }
  },
};

function make(base: Base, b: Built, trap: string | null) {
  const steps = (res: ReturnType<typeof run>): Step[] => [
    { text: b.explain },
    callsStep('Llamadas en el orden en que empiezan; «Imprime» incluye lo que sale durante las llamadas internas:', res.calls, { out: true, max: 20 }),
  ];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Una llamada no continúa con su siguiente instrucción hasta que la llamada recursiva termina por completo.'],
    steps,
    ...(trap && b.trapMsg ? { traps: [{ expected: trap, message: b.trapMsg }] } : {}),
  });
}

