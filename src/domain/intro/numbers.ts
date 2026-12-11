// Datos y sistemas numéricos (Introducción a la programación, 0.55.0): cómo guarda los números una computadora.
//  · in-base: cambio de base. Básico: binario de 4–5 bits ↔ decimal. Normal: 8 bits y octal. Intermedio:
//    hexadecimal ↔ decimal y binario ↔ hexadecimal/octal agrupando bits. Difícil: hexadecimal ↔ octal (pasando
//    por binario) y suma de dos números binarios con acarreos.
//  · in-bits: bits y bytes. Básico: cuántos valores caben en n bits, bits en k bytes. Normal: el mayor número sin
//    signo, cuántos bits hacen falta para un número. Intermedio: memoria de un texto, rango con signo. Difícil:
//    complemento a dos (escribir un negativo, leer un byte con signo, desbordamiento).
//  · in-types: tipos de dato y ASCII. Básico: qué tipo conviene para un dato. Normal: de qué tipo es un valor
//    escrito en pseudocódigo. Intermedio: códigos ASCII. Difícil: datos engañosos (teléfono, código postal) y el
//    tipo del resultado de una expresión.
import type { AnswerSpec, Exercise, Generator, Step, TableSpec } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { choiceSpec } from '../programming/shared';
import { c } from './shared';
import { texSafe } from './ipo';

type Base = ReturnType<typeof meta>;
const NAME: Record<number, string> = { 2: 'binario', 8: 'octal', 10: 'decimal', 16: 'hexadecimal' };
const DIG = '0123456789ABCDEF';
const inBase = (n: number, b: number) => n.toString(b).toUpperCase();
/** número con su base como subíndice, en LaTeX: 1011_{2} (la base 16 con letras en \mathrm) */
const sub = (s: string, b: number) => `${/[A-F]/.test(s) ? `\\mathrm{${s}}` : s}_{${b}}`;

function ans(value: number, b: number, traps: { value: string; message: string }[] = []): { answer: AnswerSpec; answerTex: string } {
  const s = inBase(value, b);
  // Las respuestas enteras no llevan trampas: el error típico (pesos al revés) se explica en los pasos.
  if (b === 10) return { answer: { kind: 'integer', value: BigInt(value), label: 'Número en decimal' }, answerTex: s };
  const tr = traps.filter((x, i) => x.value.replace(/^0+(?=.)/, '') !== s && traps.findIndex(y => y.value === x.value) === i);
  return { answer: { kind: 'token', form: 'base', base: b, accept: [s], label: `Número en ${NAME[b]}`, ...(tr.length ? { traps: tr } : {}) }, answerTex: sub(s, b) };
}

/** Tabla del valor posicional: cada dígito por su peso. */
function placeTable(s: string, b: number): TableSpec {
  const n = s.length;
  return {
    head: ['Dígito', ...[...s].map(ch => c(ch))],
    rows: [
      ['Peso', ...[...s].map((_, i) => `$${b}^{${n - 1 - i}} = ${b ** (n - 1 - i)}$`)],
      ['Valor', ...[...s].map((ch, i) => `$${DIG.indexOf(ch) * b ** (n - 1 - i)}$`)],
    ],
  };
}
/** Tabla de divisiones sucesivas. */
function divTable(n: number, b: number): TableSpec {
  const rows: string[][] = [];
  let q = n;
  while (q > 0) { const r = q % b; rows.push([`$${q}$`, `$${Math.floor(q / b)}$`, `$${r}$${b === 16 && r >= 10 ? ` (${c(DIG[r])})` : ''}`]); q = Math.floor(q / b); }
  return { head: ['Número', `Cociente entre ${b}`, 'Residuo'], rows };
}

function toDecimal(base: Base, s: string, b: number): Exercise {
  const n = parseInt(s, b);
  const terms = [...s].map((ch, i) => `${DIG.indexOf(ch)} \\cdot ${b}^{${s.length - 1 - i}}`).join(' + ');
  const steps: Step[] = [
    { text: `En base ${b}, cada posición vale ${b} veces más que la de su derecha: de derecha a izquierda, los pesos son $${b}^0 = 1$, $${b}^1 = ${b}$, $${b}^2 = ${b * b}$, …${b === 16 ? ` Los dígitos A–F valen 10–15.` : ''}`, table: placeTable(s, b) },
    { text: 'Se suma cada dígito por su peso:', math: `${sub(s, b)} = ${terms} = ${n}` },
  ];
  const rev = parseInt([...s].reverse().join(''), b);
  return {
    ...base,
    prompt: `Escribe en decimal el número ${NAME[b]} $${sub(s, b)}$.`,
    ...ans(n, 10),
    hints: [`Multiplica cada dígito por la potencia de ${b} de su posición, empezando con $${b}^0$ en el dígito de la derecha.`, 'Después suma los resultados.'],
    steps: rev !== n ? [...steps, { text: `Cuidado: los pesos crecen de derecha a izquierda. Si se toman al revés se obtiene ${rev}, que es otro número.` }] : steps,
  };
}

function fromDecimal(base: Base, n: number, b: number): Exercise {
  const s = inBase(n, b);
  const rev = [...s].reverse().join('');
  return {
    ...base,
    prompt: `Escribe el número decimal $${n}$ en ${NAME[b]}.`,
    ...ans(n, b, rev !== s ? [{ value: rev, message: 'Leíste los residuos de arriba hacia abajo: se leen de abajo hacia arriba (el último residuo es el dígito de la izquierda).' }] : []),
    hints: [`Divide entre ${b} y anota el residuo; repite con el cociente hasta que sea 0.`, 'Los residuos, leídos de abajo hacia arriba, son los dígitos del resultado.'],
    steps: [
      { text: `Divisiones sucesivas entre ${b}, hasta llegar a cociente 0:`, table: divTable(n, b) },
      { text: `Los residuos de abajo hacia arriba forman el número:`, math: `${n} = ${sub(s, b)}` },
      { text: 'Comprobación con el valor posicional:', table: placeTable(s, b) },
    ],
  };
}

/** binario ↔ hexadecimal u octal, agrupando bits (grupos de 4 o 3 desde la derecha). */
function group(base: Base, n: number, from: number, to: number): Exercise {
  const k = from === 16 || to === 16 ? 4 : 3, big = from === 2 ? to : from;
  const bits = n.toString(2), pad = bits.padStart(Math.ceil(bits.length / k) * k, '0');
  const groups = pad.match(new RegExp(`.{${k}}`, 'g'))!;
  const s = inBase(n, from);
  const table: TableSpec = { head: ['Grupo de bits', NAME[big]], rows: groups.map(g => [c(g), c(DIG[parseInt(g, 2)])]) };
  return {
    ...base,
    prompt: `Escribe el número ${NAME[from]} $${sub(s, from)}$ en ${NAME[to]}.`,
    ...ans(n, to),
    hints: [`Cada dígito ${NAME[big]} equivale exactamente a ${k} bits (${big === 16 ? '$\\mathrm{F} = 1111$' : '$7 = 111$'}).`, from === 2 ? `Agrupa los bits de ${k} en ${k} empezando por la derecha (completa con ceros a la izquierda).` : `Cambia cada dígito por sus ${k} bits.`],
    steps: [
      { text: `Como $${big} = 2^${k}$, cada dígito ${NAME[big]} son ${k} bits. ${from === 2 ? `Se agrupan los bits de ${k} en ${k} desde la derecha` : 'Se cambia cada dígito por sus bits'}:`, table },
      { text: 'Resultado:', math: `${sub(s, from)} = ${sub(inBase(n, to), to)}` },
    ],
  };
}

function hexOct(base: Base, n: number, from: number, to: number): Exercise {
  const s = inBase(n, from), t = inBase(n, to), bits = n.toString(2);
  return {
    ...base,
    prompt: `Escribe el número ${NAME[from]} $${sub(s, from)}$ en ${NAME[to]}.`,
    ...ans(n, to),
    hints: ['Pasa primero a binario (cada dígito hexadecimal son 4 bits y cada dígito octal, 3 bits).', `Después agrupa los bits de ${to === 16 ? 4 : 3} en ${to === 16 ? 4 : 3} desde la derecha.`],
    steps: [
      { text: `De ${NAME[from]} a binario, cada dígito por sus ${from === 16 ? 4 : 3} bits:`, table: { head: ['Dígito', 'Bits'], rows: [...s].map(ch => [c(ch), c(parseInt(ch, 16 === from ? 16 : 8).toString(2).padStart(from === 16 ? 4 : 3, '0'))]) } },
      { text: `En binario: ${c(bits)}. Se agrupa de ${to === 16 ? 4 : 3} en ${to === 16 ? 4 : 3} desde la derecha:`, table: { head: ['Grupo', NAME[to]], rows: bits.padStart(Math.ceil(bits.length / (to === 16 ? 4 : 3)) * (to === 16 ? 4 : 3), '0').match(new RegExp(`.{${to === 16 ? 4 : 3}}`, 'g'))!.map(g => [c(g), c(DIG[parseInt(g, 2)])]) } },
      { text: 'Resultado:', math: `${sub(s, from)} = ${sub(bits, 2)} = ${sub(t, to)}` },
    ],
  };
}

function binSum(base: Base, r: Rng): Exercise {
  let a = 0, b = 0;
  for (let k = 0; k < 30; k++) { a = r.int(20, 120); b = r.int(20, 120); if ((a & b) !== 0) break; }
  const s = a + b, w = Math.max(a.toString(2).length, b.toString(2).length, s.toString(2).length);
  const A = a.toString(2).padStart(w, '0'), B = b.toString(2).padStart(w, '0');
  // Acarreos, de derecha a izquierda.
  let carry = 0; const carries: string[] = [];
  for (let i = w - 1; i >= 0; i--) { const t = Number(A[i]) + Number(B[i]) + carry; carries.unshift(carry ? '1' : ''); carry = t >= 2 ? 1 : 0; }
  const xor = (a ^ b).toString(2);
  return {
    ...base,
    prompt: `Suma en binario $${sub(a.toString(2), 2)} + ${sub(b.toString(2), 2)}$. Escribe el resultado en binario.`,
    ...ans(s, 2, [{ value: xor, message: 'Olvidaste los acarreos: en binario 1 + 1 = 10, se escribe 0 y se lleva 1 a la columna de la izquierda.' }]),
    hints: ['Suma columna por columna desde la derecha, como en decimal: 0 + 0 = 0, 0 + 1 = 1, 1 + 1 = 10 (escribe 0 y lleva 1), 1 + 1 + 1 = 11 (escribe 1 y lleva 1).', `Comprueba en decimal: ${a} + ${b}.`],
    steps: [
      { text: 'Columna por columna desde la derecha (la primera fila son los acarreos):', table: { head: ['', ...Array.from({ length: w }, (_, i) => `$2^{${w - 1 - i}}$`)], rows: [['Lleva', ...carries.map(x => x || '·')], ['', ...[...A]], ['+', ...[...B]], ['=', ...[...s.toString(2).padStart(w, '0')]]] } },
      { text: 'Comprobación en decimal:', math: `${a} + ${b} = ${s} = ${sub(s.toString(2), 2)}` },
    ],
  };
}

function baseExercise(r: Rng, d: number, base: Base): Exercise {
  if (d === 0) return r.bool() ? toDecimal(base, inBase(r.int(5, 31), 2), 2) : fromDecimal(base, r.int(5, 31), 2);
  if (d === 1) {
    const k = r.int(0, 3);
    if (k === 0) return toDecimal(base, inBase(r.int(64, 255), 2), 2);
    if (k === 1) return fromDecimal(base, r.int(40, 255), 2);
    if (k === 2) return toDecimal(base, inBase(r.int(20, 511), 8), 8);
    return fromDecimal(base, r.int(20, 511), 8);
  }
  if (d === 2) {
    const k = r.int(0, 3);
    if (k === 0) return toDecimal(base, inBase(r.int(30, 4095), 16), 16);
    if (k === 1) return fromDecimal(base, r.int(30, 4095), 16);
    const n = r.int(40, 4095), to = r.pick([8, 16]);
    return k === 2 ? group(base, n, 2, to) : group(base, n, to, 2);
  }
  return r.bool(0.55) ? (r.bool() ? hexOct(base, r.int(60, 4095), 16, 8) : hexOct(base, r.int(60, 4095), 8, 16)) : binSum(base, r);
}

export const inBaseGen: Generator = {
  id: 'in-base',
  topic: 'numbers',
  title: 'Sistemas numéricos',
  description: 'Cambio entre binario, octal, decimal y hexadecimal: valor posicional, divisiones sucesivas, agrupar bits, pasar de hexadecimal a octal por binario y sumar en binario con acarreos.',
  generate(r, d, seed) { return baseExercise(r, d, meta(this, seed, d)); },
  generateBasic(r, seed) { return baseExercise(r, 0, meta(this, seed, 1)); },
};

// ── Bits y bytes ───────────────────────────────────────────────────────────────────────────────────

function intEx(base: Base, prompt: string, value: number | bigint, label: string, hints: string[], steps: Step[]): Exercise {
  return { ...base, prompt, answer: { kind: 'integer', value: BigInt(value), label }, answerTex: String(value), hints, steps };
}

function bitsExercise(r: Rng, d: number, base: Base): Exercise {
  if (d === 0) {
    if (r.bool()) {
      const n = r.int(2, 8);
      return intEx(base, `¿Cuántos valores distintos se pueden guardar con ${n} bits?`, 2 ** n, 'Valores distintos',
        ['Cada bit puede ser 0 o 1: cada bit que se agrega duplica las combinaciones.', 'Con 1 bit hay 2 valores; con 2 bits, 4; con 3 bits, 8…'],
        [{ text: `Cada bit tiene 2 posibilidades, así que con ${n} bits hay $${Array(n).fill('2').join(' \\cdot ')} = 2^{${n}} = ${2 ** n}$ combinaciones.` }, { text: `Por ejemplo, con 3 bits: ${['000', '001', '010', '011', '100', '101', '110', '111'].map(c).join(', ')} (8 valores).` }]);
    }
    const k = r.int(2, 16);
    return intEx(base, `¿Cuántos bits hay en ${k} bytes?`, 8 * k, 'Bits', ['Un byte son 8 bits.', 'Multiplica.'], [{ text: `1 byte = 8 bits, así que $${k} \\cdot 8 = ${8 * k}$ bits.` }, { text: `Por ejemplo, la letra A se guarda en un byte: ${c('01000001')}, que son 8 bits.` }]);
  }
  if (d === 1) {
    if (r.bool()) {
      const n = r.pick([4, 5, 6, 7, 8, 10, 12, 16]);
      return intEx(base, `¿Cuál es el número más grande que se puede guardar con ${n} bits sin signo (solo positivos y el 0)?`, 2 ** n - 1, 'Número más grande',
        [`Con ${n} bits hay $2^{${n}}$ valores, pero el primero es el 0.`, 'El más grande tiene todos los bits en 1.'],
        [{ text: `Con ${n} bits hay $2^{${n}} = ${2 ** n}$ valores: del 0 al ${2 ** n - 1}. El más grande es ${c('1'.repeat(n))}:`, math: `2^{${n}} - 1 = ${2 ** n - 1}` }, { text: `Por ejemplo, con 3 bits los valores van de ${c('000')} = 0 a ${c('111')} = 7 = $2^3 - 1$: son 8 valores, pero el primero es el 0.` }]);
    }
    const n = r.int(9, 3000), k = n.toString(2).length;
    return intEx(base, `¿Cuántos bits hacen falta, como mínimo, para guardar el número ${n} (sin signo)?`, k, 'Bits',
      ['Busca la menor potencia de 2 que sea mayor que el número.', `Con $k$ bits se guarda del 0 al $2^k - 1$.`],
      [{ text: `$2^{${k - 1}} = ${2 ** (k - 1)} \\le ${n} < 2^{${k}} = ${2 ** k}$: con ${k - 1} bits el máximo es ${2 ** (k - 1) - 1} (no alcanza) y con ${k} bits es ${2 ** k - 1}.` }, { text: `En binario, ${n} es ${c(n.toString(2))}: tiene ${k} cifras.` }]);
  }
  if (d === 2) {
    if (r.bool()) {
      const chars = r.int(20, 400);
      return intEx(base, `Un mensaje de ${chars} caracteres se guarda en ASCII (un byte por carácter). ¿Cuántos bits ocupa?`, chars * 8, 'Bits',
        ['Cada carácter ocupa un byte.', 'Un byte son 8 bits.'],
        [{ text: `${chars} caracteres son ${chars} bytes, y cada byte son 8 bits: $${chars} \\cdot 8 = ${chars * 8}$ bits.` }, { text: `Por ejemplo, «Hola» son 4 caracteres: 4 bytes, o sea, 32 bits. Los espacios y los signos de puntuación también cuentan como caracteres.` }]);
    }
    const n = r.pick([8, 16, 32]), low = r.bool();
    const v = low ? -(2n ** BigInt(n - 1)) : 2n ** BigInt(n - 1) - 1n;
    return intEx(base, `Un entero con signo de ${n} bits (complemento a dos, como un ${n === 8 ? 'byte con signo' : n === 16 ? 'short' : 'int'}) ¿cuál es el ${low ? 'valor más pequeño (el más negativo)' : 'valor más grande'} que puede guardar?`, v, low ? 'Valor mínimo' : 'Valor máximo',
      [`Con ${n} bits hay $2^{${n}}$ valores: la mitad son negativos y la otra mitad son el 0 y los positivos.`, low ? `El mínimo es $-2^{${n - 1}}$.` : `El máximo es $2^{${n - 1}} - 1$ (uno menos, porque el 0 ocupa un lugar de los no negativos).`],
      [{ text: `Con ${n} bits hay $2^{${n}}$ valores. En complemento a dos, la mitad ($2^{${n - 1}}$) son negativos y la otra mitad son el 0 y los positivos:`, math: `-2^{${n - 1}} = ${-(2n ** BigInt(n - 1))} \\quad\\text{hasta}\\quad 2^{${n - 1}} - 1 = ${2n ** BigInt(n - 1) - 1n}` }, { text: `El bit de la izquierda indica el signo: 0 para el cero y los positivos, 1 para los negativos. Con 8 bits, ${c('01111111')} es 127 (el mayor) y ${c('10000000')} es −128 (el menor).` }]);
  }
  // Difícil: complemento a dos con 8 bits.
  const k = r.int(0, 2);
  if (k === 0) {
    const x = r.int(2, 127), byte = ((256 - x) & 255).toString(2).padStart(8, '0'), pos = x.toString(2).padStart(8, '0');
    const inv = [...pos].map(b => (b === '1' ? '0' : '1')).join('');
    return {
      ...base,
      prompt: `Escribe $-${x}$ en complemento a dos con 8 bits.`,
      answer: { kind: 'token', form: 'base', base: 2, accept: [byte], label: 'Los 8 bits', traps: [{ value: inv, message: 'Solo invertiste los bits (complemento a uno): falta sumarle 1.' }, { value: '1' + pos.slice(1), message: 'Eso es «signo y magnitud» (poner el primer bit en 1): en complemento a dos se invierten los bits y se suma 1.' }].filter(t => t.value !== byte) },
      answerTex: sub(byte, 2),
      hints: [`Escribe ${x} en binario con 8 bits.`, 'Invierte todos los bits (los 0 por 1 y los 1 por 0) y súmale 1.'],
      steps: [
        { text: `${x} con 8 bits es ${c(pos)}.` },
        { text: `Se invierten los bits: ${c(inv)}. Se suma 1: ${c(byte)}.` },
        { text: `Comprobación: sin signo, ${c(byte)} vale ${256 - x}, y $${256 - x} - 256 = -${x}$. El primer bit en 1 indica que es negativo.` },
      ],
    };
  }
  if (k === 1) {
    const u = r.int(129, 254), s = u - 256, b = u.toString(2);
    return {
      ...base,
      prompt: `Un byte con signo (complemento a dos) guarda los bits ${c(b)}. ¿Qué número es, en decimal?`,
      answer: { kind: 'integer', value: BigInt(s), label: 'Número en decimal' },
      answerTex: String(s),
      hints: ['El primer bit es 1: el número es negativo.', 'Calcula su valor sin signo y réstale 256 (o invierte los bits, suma 1 y ponle el signo menos).'],
      steps: [
        { text: `Sin signo, ${c(b)} vale ${u}. Como el primer bit es 1, con signo es negativo: se le resta $2^8 = 256$.`, math: `${u} - 256 = ${s}` },
        { text: `Otra forma: se invierten los bits (${c([...b].map(x => (x === '1' ? '0' : '1')).join(''))}) y se suma 1 (${c((-s).toString(2).padStart(8, '0'))} = ${-s}); el número es $${s}$. Cuidado: ${u} sería la respuesta si el byte no tuviera signo.` },
      ],
    };
  }
  const a = r.int(100, 127), b = r.int(128 - a, 60), sum = a + b, wrapped = sum > 127 ? sum - 256 : sum;
  return {
    ...base,
    prompt: `En un byte con signo (de −128 a 127) se guarda $${a}$ y se le suma $${b}$. ¿Qué valor queda guardado?`,
    answer: { kind: 'integer', value: BigInt(wrapped), label: 'Valor guardado' },
    answerTex: String(wrapped),
    hints: [`${a} + ${b} = ${sum} no cabe: el mayor valor es 127.`, 'Al desbordarse, el resultado da la vuelta: se le resta 256.'],
    steps: [
      { text: `La suma verdadera es ${sum}, mayor que 127: el byte se desborda. En binario, ${sum} es ${c(sum.toString(2).padStart(8, '0'))}, y en complemento a dos ese byte, con el primer bit en 1, es negativo:`, math: `${sum} - 256 = ${wrapped}` },
      { text: 'Es como el cuentakilómetros de un auto que pasa de 999999 a 000000: después de 127 sigue −128. En C, C++ y Java pasa con los enteros (Rust detiene el programa en modo de depuración).' },
    ],
  };
}

export const inBits: Generator = {
  id: 'in-bits',
  topic: 'numbers',
  title: 'Bits y bytes',
  description: 'Cuántos valores caben en n bits, bits y bytes, el mayor número sin signo, cuántos bits necesita un número, la memoria de un texto y el rango con signo; complemento a dos y desbordamiento.',
  generate(r, d, seed) { return bitsExercise(r, d, meta(this, seed, d)); },
  generateBasic(r, seed) { return bitsExercise(r, 0, meta(this, seed, 1)); },
};

// ── Tipos de dato y ASCII ──────────────────────────────────────────────────────────────────────────

type T = 'Entero' | 'Real' | 'Caracter' | 'Logico' | 'Cadena';
const TYPES: T[] = ['Entero', 'Real', 'Caracter', 'Logico', 'Cadena'];
const TLABEL: Record<T, string> = { Entero: 'Entero', Real: 'Real', Caracter: 'Carácter', Logico: 'Lógico', Cadena: 'Cadena' };
const WHY: Record<T, string> = {
  Entero: 'un número sin decimales (se cuenta de uno en uno)',
  Real: 'un número que puede tener decimales',
  Caracter: 'una sola letra, dígito o símbolo, entre comillas simples',
  Logico: 'solo puede ser verdadero o falso',
  Cadena: 'un texto (varios caracteres), entre comillas dobles',
};
const IN_LANG: Record<T, string> = { Entero: '`int` (C, C++, Java), `int` (Python), `i32` (Rust)', Real: '`double` (C, C++, Java), `float` (Python), `f64` (Rust)', Caracter: '`char` (C, C++, Java, Rust); en Python, una cadena de largo 1', Logico: '`bool` (C, C++, Python, Rust), `boolean` (Java)', Cadena: '`char[]` (C), `string` (C++), `String` (Java, Rust), `str` (Python)' };

const DATA: [string, T][] = [
  ['la edad de una persona (en años cumplidos)', 'Entero'], ['el número de hermanos', 'Entero'], ['cuántos alumnos hay en un grupo', 'Entero'], ['el año de nacimiento', 'Entero'],
  ['el precio de un producto, con centavos', 'Real'], ['la estatura en metros', 'Real'], ['la temperatura con un decimal', 'Real'], ['el promedio de calificaciones con decimales', 'Real'],
  ['la inicial del nombre', 'Caracter'], ['la letra del grupo (A, B o C)', 'Caracter'], ['la respuesta de una pregunta de opción múltiple (a, b, c o d)', 'Caracter'],
  ['si el alumno aprobó o no', 'Logico'], ['si la puerta está abierta', 'Logico'], ['si un número es par', 'Logico'],
  ['el nombre de una persona', 'Cadena'], ['la dirección de una casa', 'Cadena'], ['el título de un libro', 'Cadena'],
];
const TRICKY: [string, T, string][] = [
  ['un número de teléfono (por ejemplo 5512345678)', 'Cadena', 'No se hacen cuentas con él y puede empezar con 0 o llevar «+52»: es un texto hecho de dígitos.'],
  ['un código postal (por ejemplo 01000)', 'Cadena', 'Si se guardara como entero se perdería el 0 de la izquierda (01000 quedaría 1000), y no se hacen cuentas con él.'],
  ['una cantidad de dinero en centavos (por ejemplo 1999 para $19.99)', 'Entero', 'Al contar en centavos ya no hay decimales: es un entero, y así no hay errores de redondeo.'],
  ['la matrícula de un alumno (por ejemplo 2026A0153)', 'Cadena', 'Tiene letras y dígitos: es un texto.'],
  ['el número de páginas de un libro', 'Entero', 'Se cuenta de una en una, sin decimales.'],
  ['el resultado de preguntar «¿es mayor de edad?»', 'Logico', 'La respuesta solo puede ser verdadero o falso.'],
];
const LITS: [string, T, string][] = [
  ['25', 'Entero', 'número sin punto decimal'], ['-3', 'Entero', 'número negativo sin punto decimal'], ['0', 'Entero', 'número sin punto decimal'],
  ['25.0', 'Real', 'tiene punto decimal (aunque sea .0)'], ['3.14', 'Real', 'tiene punto decimal'], ['-0.5', 'Real', 'tiene punto decimal'],
  ["'A'", 'Caracter', 'una sola letra entre comillas simples'], ["'7'", 'Caracter', 'un dígito entre comillas simples es un carácter, no un número'], ["' '", 'Caracter', 'el espacio también es un carácter'],
  ['"Hola"', 'Cadena', 'texto entre comillas dobles'], ['"25"', 'Cadena', 'dígitos entre comillas dobles son texto: no se puede sumar como número'], ['"A"', 'Cadena', 'entre comillas dobles es una cadena, aunque tenga una sola letra'],
  ['Verdadero', 'Logico', 'valor lógico'], ['Falso', 'Logico', 'valor lógico'],
];
const EXPRS: [string, T, string][] = [
  ['7 / 2', 'Real', 'en PSeInt, / siempre da decimales: 3.5'], ['trunc(7 / 2)', 'Entero', 'trunc quita los decimales: 3'], ['7 MOD 2', 'Entero', 'el residuo de dividir enteros es entero: 1'],
  ['5 > 3', 'Logico', 'una comparación es verdadera o falsa'], ['2 + 3 * 4', 'Entero', 'entre enteros, + y * dan enteros: 14'], ['2.5 * 2', 'Real', 'si uno de los números es real, el resultado es real: 5.0'],
  ['(4 < 9) Y (2 = 3)', 'Logico', 'Y combina dos valores lógicos: falso'], ['10 - 2.0', 'Real', '2.0 es real, así que el resultado es real: 8.0'],
];

function typeChoice(r: Rng, base: Base, prompt: string, correct: T, steps: Step[], hints: string[]): Exercise {
  const opts = r.shuffle(TYPES).map((t, i) => ({ id: ['a', 'b', 'c', 'd', 'e'][i], label: TLABEL[t] }));
  return { ...base, prompt, answer: choiceSpec(opts, opts.find(o => o.label === TLABEL[correct])!.id), answerTex: `\\text{${texSafe(TLABEL[correct])}}`, hints, steps };
}

function typesExercise(r: Rng, d: number, base: Base): Exercise {
  const HT = ['Pregúntate: ¿es un número? ¿Puede tener decimales? ¿Es una sola letra, un texto, o solo verdadero/falso?', '¿Se hacen cuentas con ese dato?'];
  if (d === 0) {
    const [what, t] = r.pick(DATA);
    return typeChoice(r, base, `¿Qué tipo de dato conviene para guardar ${what}?`, t,
      [{ text: `${what[0].toUpperCase() + what.slice(1)} es ${WHY[t]}: tipo ${TLABEL[t]}.` }, { text: `En los lenguajes: ${IN_LANG[t]}.` }], HT);
  }
  if (d === 1) {
    const [lit, t, why] = r.pick(LITS);
    return typeChoice(r, base, `En pseudocódigo, ¿de qué tipo es el valor ${c(lit)}?`, t,
      [{ text: `${c(lit)}: ${why}. Es de tipo ${TLABEL[t]}.` }, { text: 'Las comillas cambian el tipo: `7` es un entero, `\'7\'` un carácter y `"7"` una cadena.' }],
      ['Fíjate en el punto decimal y en las comillas: simples para un carácter, dobles para una cadena.', 'Verdadero y Falso (sin comillas) son valores lógicos.']);
  }
  if (d === 2) {
    // ASCII: 'A' = 65, 'a' = 97, '0' = 48.
    const k = r.int(0, 3);
    if (k === 0) {
      const off = r.int(1, 25), ch = String.fromCharCode(65 + off);
      return { ...base, prompt: `En ASCII, el código de ${c("'A'")} es 65 y las letras mayúsculas van seguidas en orden alfabético. ¿Cuál es el código de ${c(`'${ch}'`)}?`, answer: { kind: 'integer', value: BigInt(65 + off), label: 'Código ASCII' }, answerTex: String(65 + off),
        hints: ['Cuenta cuántas letras hay de la A a esa letra (sin contar la A).', 'Súmaselas a 65.'],
        steps: [{ text: `De ${c("'A'")} a ${c(`'${ch}'`)} hay ${off} letras de distancia (A es la posición 0, B la 1, …), así que su código es $65 + ${off} = ${65 + off}$.` }, { text: 'Cuidado: si cuentas la A como 1 obtendrías un código de más.' }] };
    }
    if (k === 1) {
      const off = r.int(0, 25), up = String.fromCharCode(65 + off), lo = String.fromCharCode(97 + off);
      return { ...base, prompt: `En ASCII, el código de ${c(`'${up}'`)} es ${65 + off}, y cada minúscula está 32 lugares después de su mayúscula. ¿Cuál es el código de ${c(`'${lo}'`)}?`, answer: { kind: 'integer', value: BigInt(97 + off), label: 'Código ASCII' }, answerTex: String(97 + off),
        hints: ['Las minúsculas empiezan en 97 (la a).', 'Suma 32.'], steps: [{ text: `$${65 + off} + 32 = ${97 + off}$.` }, { text: `Por eso, para pasar de mayúscula a minúscula, un programa suma 32 al código (${c("'a' - 'A' = 32")}); para pasar a mayúscula, resta 32.` }] };
    }
    const dgt = r.int(1, 9);
    if (k === 2) return { ...base, prompt: `En ASCII, el código del carácter ${c("'0'")} es 48 y los dígitos van seguidos. ¿Cuál es el código del carácter ${c(`'${dgt}'`)}?`, answer: { kind: 'integer', value: BigInt(48 + dgt), label: 'Código ASCII' }, answerTex: String(48 + dgt),
      hints: ['El carácter \'0\' no vale 0: su código es 48.', 'Súmale el dígito.'], steps: [{ text: `$48 + ${dgt} = ${48 + dgt}$.` }, { text: `El carácter ${c(`'${dgt}'`)} no es el número ${dgt}: es un símbolo cuyo código es ${48 + dgt}. Por eso ${c(`'${dgt}' - '0'`)} da ${dgt}, la forma de convertir un dígito en número.` }] };
    const code = r.int(66, 90), ch = String.fromCharCode(code);
    return { ...base, prompt: `En ASCII, ${c("'A'")} es 65 y las mayúsculas van seguidas. ¿Cuántas letras hay de ${c("'A'")} a ${c(`'${ch}'`)}, contando las dos?`, answer: { kind: 'integer', value: BigInt(code - 64), label: 'Letras' }, answerTex: String(code - 64),
      hints: [`Calcula el código de ${c(`'${ch}'`)}.`, 'La distancia entre los códigos más 1 (porque se cuentan las dos).'], steps: [{ text: `El código de ${c(`'${ch}'`)} es ${code}.` }, { text: `De 65 a ${code} hay $${code} - 65 + 1 = ${code - 64}$ letras: se suma 1 porque se cuentan las dos puntas (de la A a la C son 3 letras: A, B, C).` }] };
  }
  if (r.bool()) {
    const [what, t, why] = r.pick(TRICKY);
    return typeChoice(r, base, `¿Qué tipo de dato conviene para guardar ${what}?`, t, [{ text: `${why} Tipo ${TLABEL[t]}.` }, { text: `En los lenguajes: ${IN_LANG[t]}.` }], ['Que un dato tenga dígitos no lo hace número: piensa si se hacen cuentas con él y si importan los ceros de la izquierda.', '¿Puede tener decimales? ¿Puede tener letras?']);
  }
  const [e, t, why] = r.pick(EXPRS);
  return typeChoice(r, base, `En pseudocódigo (como en PSeInt), ¿de qué tipo es el resultado de ${c(e)}?`, t, [{ text: `${c(e)}: ${why}. Tipo ${TLABEL[t]}.` }, { text: 'Ojo: en C, C++ y Java, `7 / 2` entre enteros da 3 (entero); en Python, `7 / 2` da 3.5 y `7 // 2` da 3. En el pseudocódigo de este curso la división entera se escribe `trunc(7 / 2)`.' }],
    ['Una comparación (<, >, =) o una operación con Y, O, NO da un valor lógico.', 'Si en una cuenta aparece un número real (o la división /), el resultado es real.']);
}

export const inTypes: Generator = {
  id: 'in-types',
  topic: 'numbers',
  title: 'Tipos de dato y ASCII',
  description: 'Qué tipo de dato (Entero, Real, Carácter, Lógico, Cadena) conviene para cada dato, el tipo de un valor o de una expresión en pseudocódigo, y los códigos ASCII de letras y dígitos.',
  generate(r, d, seed) { return typesExercise(r, d, meta(this, seed, d)); },
  generateBasic(r, seed) { return typesExercise(r, 0, meta(this, seed, 1)); },
};
