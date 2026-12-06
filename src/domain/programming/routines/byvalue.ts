// Paso por valor y alcance: una función recibe copias de los argumentos, así que modificar un parámetro no
// cambia la variable de quien llama (en C, C++ y Java, para int). Nivel normal: una función que modifica su
// parámetro y lo devuelve; main la llama descartando el resultado y después asignándolo. Nivel intermedio: el
// intercambio que no intercambia, con los mismos nombres en main o al revés. Nivel difícil: variables locales
// con el mismo nombre que las de main, una función que llama a otra y parámetros que cambian en un ciclo.
// La trampa es la salida que resultaría si los argumentos se pasaran por referencia.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { bin, call, decl, exec, fn, int, print, ret, run, set, step, v, type Program, type Stmt } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { callsStep } from './lib';

interface Built { prog: Program; explain: string; hint: string }

function level1(r: Rng): Built {
  const k = r.int(2, 5), x0 = r.int(2, 9);
  const name = r.pick(['x', 'n', 'valor']);
  const pname = r.bool() ? name : r.pick(['a', 'm', 'p'].filter(p => p !== name));
  const P = v(pname);
  const kind = r.int(0, 2);
  const body: Stmt[] = kind === 0 ? [set(pname, int(k), '*='), ret(P)] : kind === 1 ? [set(pname, bin('+', P, int(k))), ret(P)] : [step(pname), set(pname, int(k), '*='), ret(P)];
  const fname = ['escala', 'suma', 'avanza'][kind];
  const f = fn(fname, 'int', [['int', pname]], body);
  const X = v(name);
  const main: Stmt[] = [
    decl('int', [name, int(x0)]),
    exec(fname, X),
    print(true, `${name} = `, X),
    set(name, call(fname, X)),
    print(true, `${name} = `, X),
    decl('int', ['y', call(fname, bin('+', X, int(1)))]),
    print(true, `${name} = `, X, ', y = ', v('y')),
  ];
  return {
    prog: { funcs: [f], main },
    explain: `${c(fname)} modifica su parámetro ${c(pname)}, que es una copia: ${c(`${fname}(${name});`)} no cambia ${c(name)} y su resultado se descarta. Solo ${c(`${name} = ${fname}(${name});`)} cambia ${c(name)}, porque asigna lo que devuelve la función.`,
    hint: `Una llamada como instrucción suelta (${c(`${fname}(${name});`)}) calcula un valor que nadie guarda.`,
  };
}

function level2(r: Rng): Built {
  const a = r.int(1, 9), b = r.int(1, 9) + 10;
  const crossed = r.bool();
  // intercambia(int a, int b): los nombres de main coinciden (o están cruzados) con los de la función.
  const f = fn('intercambia', 'void', [['int', 'a'], ['int', 'b']], [decl('int', ['t', v('a')]), set('a', v('b')), set('b', v('t')), print(true, 'dentro: a = ', v('a'), ', b = ', v('b'))]);
  const main: Stmt[] = [
    decl('int', ['a', int(a)], ['b', int(b)]),
    print(true, 'antes: a = ', v('a'), ', b = ', v('b')),
    crossed ? exec('intercambia', v('b'), v('a')) : exec('intercambia', v('a'), v('b')),
    print(true, 'despues: a = ', v('a'), ', b = ', v('b')),
  ];
  if (r.bool()) {
    const g = fn('reinicia', 'void', [['int', 'a']], [set('a', int(0)), print(true, 'reinicia: a = ', v('a'))]);
    main.push(exec('reinicia', v('a')), print(true, 'final: a = ', v('a')));
    return { prog: { funcs: [f, g], main }, explain: explainSwap(crossed) + ` Lo mismo con ${c('reinicia')}: pone en 0 su copia.`, hint: hintSwap };
  }
  return { prog: { funcs: [f], main }, explain: explainSwap(crossed), hint: hintSwap };
}
const explainSwap = (crossed: boolean) => `${c('intercambia')} sí intercambia sus parámetros ${c('a')} y ${c('b')}, pero son copias de los valores de main${crossed ? ` (y además se llama con ${c('(b, a)')}: el parámetro ${c('a')} recibe el valor de la ${c('b')} de main)` : ''}. Las variables de main no cambian: un intercambio así necesita apuntadores en C, referencias en C++ o devolver los valores.`;
const hintSwap = 'Los nombres iguales no hacen que sean las mismas variables: cada función tiene las suyas.';

function level3(r: Rng): Built {
  const kind = r.int(0, 2);
  if (kind === 0) {
    // Suma con un while que agota el parámetro; main conserva su variable con el mismo nombre.
    const n0 = r.int(3, 6);
    const f = fn('suma', 'int', [['int', 'n']], [decl('int', ['s', int(0)]), { k: 'while', c: bin('>', v('n'), int(0)), body: [set('s', v('n'), '+='), step('n', '--')] }, print(true, 'en suma: n = ', v('n')), ret(v('s'))]);
    const main: Stmt[] = [decl('int', ['n', int(n0)], ['s', int(r.int(1, 9))]), decl('int', ['t', call('suma', v('n'))]), print(true, 'n = ', v('n'), ', s = ', v('s'), ', t = ', v('t')), set('n', call('suma', bin('+', v('n'), int(1)))), print(true, 'n = ', v('n'))];
    return { prog: { funcs: [f], main }, explain: `Dentro de ${c('suma')}, ${c('n')} baja hasta 0 y ${c('s')} es una variable local: ninguna de las dos es la de main, aunque se llamen igual. En main, ${c('n')} solo cambia cuando se le asigna el resultado.`, hint: 'La s de main no es la s de suma: cada función tiene sus propias variables locales.' };
  }
  if (kind === 1) {
    // f llama a g; cada una modifica su copia.
    const k = r.int(2, 4), m = r.int(1, 5), x0 = r.int(1, 6);
    const g = fn('g', 'int', [['int', 'x']], [set('x', int(k), '*='), print(true, 'g: x = ', v('x')), ret(v('x'))]);
    const f = fn('f', 'int', [['int', 'x']], [set('x', int(m), '+='), decl('int', ['y', call('g', v('x'))]), print(true, 'f: x = ', v('x'), ', y = ', v('y')), ret(bin('+', v('x'), v('y')))]);
    const main: Stmt[] = [decl('int', ['x', int(x0)]), decl('int', ['y', call('f', v('x'))]), print(true, 'main: x = ', v('x'), ', y = ', v('y'))];
    return { prog: { funcs: [g, f], main }, explain: `Hay tres variables ${c('x')} distintas: la de main, el parámetro de ${c('f')} y el de ${c('g')}. ${c('g')} multiplica su copia sin cambiar la ${c('x')} de ${c('f')}, y ${c('f')} suma a la suya sin cambiar la de main.`, hint: `Lleva una columna por función: main, ${c('f')} y ${c('g')}, cada una con su ${c('x')}.` };
  }
  // Un for en main que pasa su contador a una función que lo modifica.
  const lim = r.int(3, 5), k = r.int(2, 3);
  const f = fn('salto', 'int', [['int', 'i']], [set('i', int(k), '*='), ret(v('i'))]);
  const main: Stmt[] = [decl('int', ['i'], ['total', int(0)]), { k: 'for', init: set('i', int(1)), c: bin('<=', v('i'), int(lim)), upd: step('i'), body: [set('total', call('salto', v('i')), '+='), print(false, v('i'), ' ')] }, print(true), print(true, 'total = ', v('total'))];
  return { prog: { funcs: [f], main }, explain: `${c('salto')} multiplica su copia de ${c('i')}: el contador del for de main no cambia y el ciclo da sus ${lim} vueltas normales. ${c('total')} acumula lo que devuelve ${c('salto')}.`, hint: 'Si la función cambiara el contador de main, el ciclo daría menos vueltas; no es así.' };
}

export const pfByValue: Generator = {
  id: 'pf-value',
  topic: 'routines',
  title: 'Paso por valor y alcance',
  description: 'Funciones que modifican sus parámetros sin cambiar las variables de quien llama: resultados descartados frente a asignados, el intercambio que no intercambia, variables locales con el mismo nombre que las de main, una función que llama a otra y un contador de for pasado a una función.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      let trap: string;
      try { run(b.prog); trap = run(b.prog, { byRef: true }).out.replace(/\n+$/, ''); } catch { continue; }
      if (trap === run(b.prog).out.replace(/\n+$/, '')) continue;
      return make(base, b, trap);
    }
  },
};

function make(base: Base, b: Built, trap: string) {
  const steps = (res: ReturnType<typeof run>): Step[] => [
    { text: b.explain },
    callsStep('Llamadas y lo que imprime cada una:', res.calls, { out: true }),
  ];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Al llamar, cada parámetro recibe una copia del valor del argumento; lo que la función haga con su copia no afecta a la variable original.'],
    steps,
    traps: [{ expected: trap, message: 'Esa sería la salida si la función modificara las variables de quien la llama. En C, C++ y Java los int se pasan por valor: la función trabaja con una copia.' }],
  });
}
