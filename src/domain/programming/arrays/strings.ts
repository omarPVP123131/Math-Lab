// Cadenas y caracteres: char[] en C, string en C++ y String en Java, con su longitud (strlen(s) o
// s.length()) y sus caracteres (s[i] o s.charAt(i)). Nivel normal: longitud, primer y último carácter, y
// posiciones donde aparece una letra. Nivel intermedio: imprimir al revés y contar vocales, palíndromos con dos
// índices, clasificar caracteres por rangos ('a' … 'z', '0' … '9'). Nivel difícil: aritmética de caracteres
// (cifrado César, convertir "4096" en número, frecuencias con f[s[i] - 'a']) y contar palabras con
// s[i - 1] protegido por el cortocircuito.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { at, astep, bin, cast, ch, chr, decl, len, print, run, set, str, v, zeros, type Expr, type Program, type Stmt } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { I, N, charStep, each, forI, iff, k, PALINDROMES, WORDS } from './lib';

interface Built { prog: Program; s: string; explain: string; hint: string; ascii?: boolean; traps?: { expected: string; message: string }[] }

const S = (i: Expr) => chr('s', i);
const lenDecl = (extra: [string, Expr][] = []) => decl('int', ['n', len('s')], ...extra);
const between = (e: Expr, lo: string, hi: string) => bin('&&', bin('>=', e, ch(lo)), bin('<=', e, ch(hi)));
const isVowel = (e: Expr) => ['a', 'e', 'i', 'o', 'u'].map(x => bin('==', e, ch(x))).reduce((p, q) => bin('||', p, q));
const lines = (...ls: string[]) => ls.join('\n');

function level1(r: Rng): Built {
  const w = r.pick(WORDS);
  if (r.bool()) {
    const j = r.int(1, w.length - 2);
    const main: Stmt[] = [str('s', w), lenDecl(), print(true, 'longitud: ', N), print(true, 'primero: ', S(k(0)), ', ultimo: ', S(bin('-', N, k(1)))), print(true, `s[${j}] = `, S(k(j)))];
    return {
      prog: { funcs: [], main }, s: w,
      explain: `El primer carácter tiene índice 0 y el último ${c('n - 1')} = ${w.length - 1}. ${c(`s[${j}]`)} (en Java ${c(`s.charAt(${j})`)}) es el carácter número ${j + 1} contando desde 1: ${c(`'${w[j]}'`)}. La longitud no cuenta el carácter nulo ${c("'\\0'")} con que C termina las cadenas.`,
      hint: 'Los índices de una cadena empiezan en 0, igual que en un arreglo.',
      traps: [
        { expected: lines(`longitud: ${w.length}`, `primero: ${w[0]}, ultimo: ${w[w.length - 1]}`, `s[${j}] = ${w[j - 1]}`), message: `Ese sería el carácter número ${j}, pero el índice ${j} corresponde al carácter número ${j + 1}: los índices empiezan en 0.` },
        { expected: lines(`longitud: ${w.length + 1}`, `primero: ${w[0]}, ultimo: ${w[w.length - 1]}`, `s[${j}] = ${w[j]}`), message: `strlen y length() no cuentan el carácter nulo del final: la longitud es ${w.length}.` },
      ],
    };
  }
  // Posiciones donde aparece una letra.
  let w2 = w, x = '';
  for (;;) {
    w2 = r.pick(WORDS);
    const counts = [...w2].filter((ch1, q) => w2.indexOf(ch1) !== q);
    if (counts.length) { x = r.pick(counts); break; }
  }
  const main: Stmt[] = [str('s', w2), lenDecl([['veces', k(0)]]), each([iff(bin('==', S(I), ch(x)), [print(false, I, ' '), step('veces')])]), print(true), print(true, 'veces: ', v('veces'))];
  const pos = [...w2].map((q, j) => (q === x ? j : -1)).filter(j => j >= 0);
  return {
    prog: { funcs: [], main }, s: w2,
    explain: `El ciclo revisa cada índice de 0 a ${w2.length - 1} y compara el carácter con ${c(`'${x}'`)} (comillas simples: un carácter, no una cadena). Aparece en los índices ${pos.join(', ')}.`,
    hint: 'Escribe la cadena con el índice de cada carácter debajo.',
    traps: [{ expected: lines(pos.map(j => j + 1).join(' ') + ' ', `veces: ${pos.length}`), message: 'Esas son las posiciones contadas desde 1; el programa imprime el índice i, que empieza en 0.' }],
  };
}
const step = (name: string): Stmt => ({ k: 'step', name, op: '++' });

function level2(r: Rng): Built {
  const kind = r.int(0, 2);
  if (kind === 0) {
    const w = r.pick(WORDS);
    const main: Stmt[] = [str('s', w), lenDecl([['vocales', k(0)]]), forI(bin('-', N, k(1)), '>=', k(0), [print(false, S(I)), iff(isVowel(S(I)), [step('vocales')])], { down: true }), print(true), print(true, 'vocales: ', v('vocales'))];
    const vc = [...w].filter(q => 'aeiou'.includes(q)).length;
    return {
      prog: { funcs: [], main }, s: w,
      explain: `El ciclo va de ${c('n - 1')} = ${w.length - 1} hasta 0: imprime los caracteres al revés, sin espacios entre ellos. Al mismo tiempo cuenta las vocales: ${vc}.`,
      hint: 'El ciclo empieza en el último índice, n - 1, y baja hasta 0 inclusive.',
      traps: [{ expected: lines([...w].reverse().slice(0, -1).join(''), `vocales: ${[...w].slice(1).filter(q => 'aeiou'.includes(q)).length}`), message: 'Con i >= 0 el ciclo también visita el índice 0: el primer carácter sí se imprime (al final).' }],
    };
  }
  if (kind === 1) {
    // Palíndromo con dos índices.
    const pal = r.bool();
    let w = r.pick(PALINDROMES);
    if (!pal) { const q = r.int(1, w.length - 2); const rep = w[q] === 'x' ? 'y' : 'x'; w = w.slice(0, q) + rep + w.slice(q + 1); if (w === [...w].reverse().join('')) w = w.slice(0, -1) + (w.endsWith('z') ? 'y' : 'z'); }
    const main: Stmt[] = [
      str('s', w), decl('int', ['i', k(0)]), lenDecl(), decl('int', ['j', bin('-', N, k(1))]),
      { k: 'while', c: bin('&&', bin('<', I, v('j')), bin('==', S(I), S(v('j')))), body: [step('i'), { k: 'step', name: 'j', op: '--' }] },
      print(true, 'i = ', I, ', j = ', v('j')),
      iff(bin('>=', I, v('j')), [print(true, 'es palindromo')], [print(true, 'no es palindromo')]),
    ];
    return {
      prog: { funcs: [], main }, s: w,
      explain: `${c('i')} avanza desde el principio y ${c('j')} retrocede desde el final mientras los caracteres coincidan. Si se cruzan (${c('i >= j')}), todos los pares coincidieron. Gracias al cortocircuito de ${c('&&')}, cuando ${c('i < j')} es falso ya no se comparan caracteres.`,
      hint: 'Compara el primer carácter con el último, el segundo con el penúltimo…',
    };
  }
  // Clasificar caracteres por rangos.
  const words = r.shuffle(WORDS).slice(0, 2);
  const s = `${words[0]} ${r.int(10, 999)} ${words[1].toUpperCase().slice(0, 3)}${words[1].slice(3)}`;
  const main: Stmt[] = [
    str('s', s), lenDecl([['minus', k(0)], ['mayus', k(0)], ['dig', k(0)], ['otros', k(0)]]),
    each([iff(between(S(I), 'a', 'z'), [step('minus')], [iff(between(S(I), 'A', 'Z'), [step('mayus')], [iff(between(S(I), '0', '9'), [step('dig')], [step('otros')])])])]),
    print(true, 'minusculas: ', v('minus'), ', mayusculas: ', v('mayus')),
    print(true, 'digitos: ', v('dig'), ', otros: ', v('otros')),
  ];
  return {
    prog: { funcs: [], main }, s,
    explain: `Los caracteres se comparan por su código: las minúsculas ${c("'a'")} … ${c("'z'")}, las mayúsculas ${c("'A'")} … ${c("'Z'")} y los dígitos ${c("'0'")} … ${c("'9'")} son rangos consecutivos. Los espacios caen en «otros».`,
    hint: 'Clasifica cada carácter; no olvides los espacios.',
    ascii: false,
  };
}

function level3(r: Rng): Built {
  const kind = r.int(0, 3);
  if (kind === 0) {
    // Cifrado César.
    // La clave hace que la letra mayor pase de la z (y que, sin el % 26, siga siendo un carácter imprimible).
    const w = r.pick(WORDS);
    const top = Math.max(...[...w].map(q => q.charCodeAt(0)));
    const key = Math.max(1, 123 - top + r.int(0, 3));
    const shifted = cast('char', bin('+', ch('a'), bin('%', bin('+', bin('-', S(I), ch('a')), k(key)), k(26))));
    const main: Stmt[] = [str('s', w), lenDecl(), each([print(false, shifted)]), print(true)];
    const enc = [...w].map(q => String.fromCharCode(97 + ((q.charCodeAt(0) - 97 + key) % 26))).join('');
    const naive = [...w].map(q => String.fromCharCode(q.charCodeAt(0) + key)).join('');
    return {
      prog: { funcs: [], main }, s: w, ascii: true,
      explain: `${c("s[i] - 'a'")} es la posición de la letra en el alfabeto (0 para a, 25 para z). Se le suma ${key}, ${c('% 26')} da la vuelta al pasar de la z, y ${c("'a' + …")} regresa a una letra; el cast a ${c('char')} hace que se imprima como carácter.`,
      hint: "Convierte cada letra en un número de 0 a 25 restándole 'a'.",
      traps: naive !== enc && /^[\x20-\x7e]+$/.test(naive) ? [{ expected: naive, message: 'Sin el % 26, las letras del final del alfabeto se convertirían en otros símbolos; el residuo hace que después de la z siga la a.' }] : [],
    };
  }
  if (kind === 1) {
    // Convertir una cadena de dígitos en número.
    const num = `${r.int(1, 9)}${r.int(0, 999).toString().padStart(3, '0')}`;
    const main: Stmt[] = [str('s', num), lenDecl([['valor', k(0)]]), each([set('valor', bin('+', bin('*', v('valor'), k(10)), bin('-', S(I), ch('0'))))]), print(true, 'valor = ', v('valor')), print(true, 'doble = ', bin('*', v('valor'), k(2)))];
    return {
      prog: { funcs: [], main }, s: num, ascii: true,
      explain: `${c("s[i] - '0'")} convierte el carácter de un dígito en su valor: ${c("'7' - '0'")} = 55 − 48 = 7. ${c('valor * 10 + dígito')} agrega el dígito a la derecha, así que al final ${c('valor')} es el número ${Number(num)} y su doble se calcula con aritmética de enteros.`,
      hint: "Los dígitos '0' … '9' tienen códigos consecutivos (48 … 57).",
    };
  }
  if (kind === 2) {
    // Frecuencias de letras con un arreglo de 26 ceros.
    let w: string;
    do w = r.pick(WORDS); while (new Set(w).size === w.length);
    const main: Stmt[] = [
      str('s', w), lenDecl(), zeros('f', 26),
      each([astep('f', bin('-', S(I), ch('a')))]),
      forI(k(0), '<', k(26), [iff(bin('>', at('f', I), k(1)), [print(true, cast('char', bin('+', ch('a'), I)), ': ', at('f', I))])]),
    ];
    return {
      prog: { funcs: [], main }, s: w, ascii: true,
      explain: `${c("f[s[i] - 'a']++")} cuenta cada letra en la casilla de su posición en el alfabeto (a → 0, b → 1, …). El segundo ciclo recorre las 26 casillas en orden alfabético e imprime las letras que aparecen más de una vez; ${c("(char) ('a' + i)")} convierte el índice otra vez en letra.`,
      hint: 'El segundo ciclo va en orden alfabético, no en el orden de la palabra.',
    };
  }
  // Contar palabras: s[i - 1] solo se evalúa si i > 0.
  const ws = r.shuffle(WORDS).slice(0, r.int(2, 4));
  const s = (r.bool() ? ' ' : '') + ws.map((x, q) => (q ? ' '.repeat(r.int(1, 2)) : '') + x.slice(0, r.int(3, 6))).join('') + (r.bool() ? ' ' : '');
  const main: Stmt[] = [
    str('s', s), lenDecl([['palabras', k(0)]]),
    each([iff(bin('&&', bin('!=', S(I), ch(' ')), bin('||', bin('==', I, k(0)), bin('==', S(bin('-', I, k(1))), ch(' ')))), [step('palabras'), print(false, I, ' ')])]),
    print(true), print(true, 'palabras: ', v('palabras')),
  ];
  return {
    prog: { funcs: [], main }, s,
    explain: `Una palabra empieza en un carácter que no es espacio y que está al principio o después de un espacio. Si ${c('i == 0')}, el ${c('||')} ya es verdadero y no evalúa ${c('s[i - 1]')}: el cortocircuito evita el índice −1, que estaría fuera de la cadena. El programa imprime el índice donde empieza cada palabra.`,
    hint: 'Busca los índices donde termina una racha de espacios (o donde empieza la cadena).',
  };
}

export const paStrings: Generator = {
  id: 'pa-str',
  topic: 'arrays',
  title: 'Cadenas y caracteres',
  description: 'Salida de programas con cadenas (char[] en C, string en C++, String en Java): longitud, primer y último carácter y posiciones de una letra (normal); al revés con conteo de vocales, palíndromos con dos índices y clasificación por rangos de caracteres (intermedio); cifrado César, convertir dígitos en número, frecuencias con f[s[i] - \'a\'] y contar palabras con cortocircuito (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      try { run(b.prog); } catch { continue; }
      return make(base, b);
    }
  },
};

function make(base: Base, b: Built) {
  const steps = (_res: ReturnType<typeof run>): Step[] => [charStep(b.s, 'n', b.ascii), { text: b.explain }];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'En C y C++ el carácter i es s[i]; en Java, s.charAt(i). La longitud es strlen(s) en C y s.length() en C++ y Java.'],
    steps,
    ...(b.traps?.length ? { traps: b.traps } : {}),
  });
}
