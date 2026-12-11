// Entrada, proceso y salida (ia-ipo): todo algoritmo recibe datos (entrada), los transforma (proceso) y entrega
// un resultado (salida). Básico: cuáles son los datos de entrada o cuál es la salida de un problema sencillo.
// Normal: entrada, salida o proceso de cualquier problema del banco. Intermedio: qué dato no hace falta o qué
// dato falta para poder resolverlo. Difícil: cuál de cuatro algoritmos en pseudocódigo resuelve el problema (los
// otros escriben antes de calcular, usan datos que no leyeron, olvidan leer uno o usan la fórmula equivocada).
import type { Exercise, Generator, Step } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { bin, decl, int, print, read, set, v, type Expr, type Stmt } from '../programming/lang';
import { choiceSpec } from '../programming/shared';
import { c, introListing, psLine } from './shared';

interface Pb {
  /** «calcular el área de un rectángulo» */
  task: string;
  ins: string[];
  out: string;
  proc: string;
  /** un dato que se menciona pero no hace falta */
  extra: string;
  /** variables de entrada, de salida, fórmula correcta y una equivocada (para Difícil) */
  vin: string[]; vout: string; f: Expr; wrong: Expr;
}

const V = v, I = int;
const mul = (a: Expr, b: Expr) => bin('*', a, b), add = (a: Expr, b: Expr) => bin('+', a, b), sub = (a: Expr, b: Expr) => bin('-', a, b), div = (a: Expr, b: Expr) => bin('/', a, b);

const BANK: Pb[] = [
  { task: 'calcular el área de un rectángulo', ins: ['la base', 'la altura'], out: 'el área', proc: 'multiplicar la base por la altura', extra: 'el color del rectángulo', vin: ['b', 'h'], vout: 'area', f: mul(V('b'), V('h')), wrong: add(V('b'), V('h')) },
  { task: 'calcular el pago de un trabajador', ins: ['las horas trabajadas', 'el pago por hora'], out: 'el pago total', proc: 'multiplicar las horas trabajadas por el pago por hora', extra: 'la edad del trabajador', vin: ['horas', 'ph'], vout: 'pago', f: mul(V('horas'), V('ph')), wrong: add(V('horas'), V('ph')) },
  { task: 'calcular la velocidad media de un viaje', ins: ['la distancia recorrida', 'el tiempo del viaje'], out: 'la velocidad media', proc: 'dividir la distancia entre el tiempo', extra: 'la marca del auto', vin: ['d', 't'], vout: 'vel', f: div(V('d'), V('t')), wrong: mul(V('d'), V('t')) },
  { task: 'calcular la edad que cumple una persona este año', ins: ['el año de nacimiento', 'el año actual'], out: 'la edad', proc: 'restar el año de nacimiento al año actual', extra: 'el día de la semana en que nació', vin: ['nac', 'hoy'], vout: 'edad', f: sub(V('hoy'), V('nac')), wrong: sub(V('nac'), V('hoy')) },
  { task: 'calcular el cambio que se le da a un cliente', ins: ['el precio del producto', 'el dinero con que paga'], out: 'el cambio', proc: 'restar el precio al dinero con que paga', extra: 'el nombre del cajero', vin: ['precio', 'dinero'], vout: 'cambio', f: sub(V('dinero'), V('precio')), wrong: add(V('dinero'), V('precio')) },
  { task: 'calcular el rendimiento de gasolina de un auto (kilómetros por litro)', ins: ['los kilómetros recorridos', 'los litros que gastó'], out: 'los kilómetros por litro', proc: 'dividir los kilómetros entre los litros', extra: 'el color del auto', vin: ['km', 'litros'], vout: 'rend', f: div(V('km'), V('litros')), wrong: div(V('litros'), V('km')) },
  { task: 'calcular el costo de una llamada', ins: ['los minutos que duró', 'el costo por minuto'], out: 'el costo de la llamada', proc: 'multiplicar los minutos por el costo por minuto', extra: 'el número al que se llamó', vin: ['min', 'cpm'], vout: 'costo', f: mul(V('min'), V('cpm')), wrong: add(V('min'), V('cpm')) },
  { task: 'calcular el promedio de dos calificaciones', ins: ['la primera calificación', 'la segunda calificación'], out: 'el promedio', proc: 'sumar las dos calificaciones y dividir entre 2', extra: 'el nombre de la materia', vin: ['c1', 'c2'], vout: 'prom', f: div(add(V('c1'), V('c2')), I(2)), wrong: add(V('c1'), div(V('c2'), I(2))) },
  { task: 'calcular el perímetro de un cuadrado', ins: ['la medida del lado'], out: 'el perímetro', proc: 'multiplicar el lado por 4', extra: 'el área de la mesa donde está dibujado', vin: ['lado'], vout: 'per', f: mul(I(4), V('lado')), wrong: mul(V('lado'), V('lado')) },
  { task: 'convertir una distancia de kilómetros a metros', ins: ['la distancia en kilómetros'], out: 'la distancia en metros', proc: 'multiplicar los kilómetros por 1000', extra: 'la hora del día', vin: ['km'], vout: 'm', f: mul(V('km'), I(1000)), wrong: div(V('km'), I(1000)) },
  { task: 'calcular cuánto se paga por varios boletos de cine del mismo precio', ins: ['el número de boletos', 'el precio de un boleto'], out: 'el total a pagar', proc: 'multiplicar el número de boletos por el precio de uno', extra: 'el nombre de la película', vin: ['n', 'precio'], vout: 'total', f: mul(V('n'), V('precio')), wrong: add(V('n'), V('precio')) },
  { task: 'calcular el total de una compra con el 16 % de IVA', ins: ['el precio sin IVA'], out: 'el total con IVA', proc: 'sumarle al precio el 16 % del precio', extra: 'la forma de pago', vin: ['p'], vout: 'total', f: add(V('p'), div(mul(V('p'), I(16)), I(100))), wrong: mul(V('p'), I(16)) },
];

const IDS = ['a', 'b', 'c', 'd'];
/** Texto plano seguro dentro de \\text{}. */
export const texSafe = (s: string) => s.replace(/[`{}\\]/g, '').replace(/·/g, '|').replace(/([%&#_$])/g, '\\$1');
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const list = (xs: string[]) => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);

function choice(r: Rng, correct: string, wrongs: string[]): { options: { id: string; label: string }[]; correctId: string } {
  const labels = [correct, ...wrongs.filter((w, i) => w !== correct && wrongs.indexOf(w) === i)].slice(0, 4);
  const shuffled = r.shuffle(labels);
  return { options: shuffled.map((label, i) => ({ id: IDS[i], label })), correctId: IDS[shuffled.indexOf(correct)] };
}

const ipoTable = (p: Pb) => ({ head: ['Entrada', 'Proceso', 'Salida'], rows: [[cap(list(p.ins)), cap(p.proc), cap(p.out)]] });

function exercise(base: ReturnType<typeof meta>, o: { prompt: string; given?: string[]; correct: string; wrongs: string[]; r: Rng; hints: string[]; steps: Step[] }): Exercise {
  const ch = choice(o.r, o.correct, o.wrongs);
  if (ch.options.length < 3) throw new Error('ia-ipo: pocas opciones');
  return {
    ...base, prompt: o.prompt, ...(o.given ? { given: o.given } : {}),
    answer: choiceSpec(ch.options, ch.correctId),
    answerTex: `\\text{${texSafe(o.correct)}}`,
    hints: o.hints, steps: o.steps,
  };
}

const HINTS = [
  'La entrada son los datos que hay que conocer (o pedir al usuario) antes de empezar; la salida es lo que el problema pide como resultado.',
  'El proceso es lo que se hace con los datos de entrada para obtener la salida (las cuentas).',
];

function basicQ(r: Rng, base: ReturnType<typeof meta>, normal: boolean): Exercise {
  const p = r.pick(normal ? BANK : BANK.filter(b => b.ins.length <= 2 && b.vin.length <= 2));
  const others = r.shuffle(BANK.filter(b => b !== p));
  const kind = normal ? r.pick(['in', 'out', 'proc'] as const) : r.pick(['in', 'out'] as const);
  const steps: Step[] = [{ text: `En el problema «${p.task}»:`, table: ipoTable(p) }];
  if (kind === 'in') {
    const wrongs = [list([...p.ins, p.out]), cap(p.out), ...(p.ins.length > 1 ? [cap(p.ins[0]), cap(p.ins[1])] : []), list([...p.ins, p.extra]), cap(p.proc)].map(cap);
    steps.push({ text: `Para ${p.out} hace falta conocer ${list(p.ins)}: son los datos de entrada. ${cap(p.out)} no es entrada: es lo que se calcula (la salida).` });
    return exercise(base, { r, prompt: `Un algoritmo debe ${p.task}. ¿Cuáles son sus datos de entrada?`, correct: cap(list(p.ins)), wrongs, hints: HINTS, steps });
  }
  if (kind === 'out') {
    const wrongs = [...p.ins.map(cap), cap(p.proc), cap(p.extra), cap(others[0].out)];
    steps.push({ text: `Lo que el problema pide como resultado es ${p.out}: esa es la salida. ${cap(list(p.ins))} ${p.ins.length > 1 ? 'son datos' : 'es un dato'} de entrada.` });
    return exercise(base, { r, prompt: `Un algoritmo debe ${p.task}. ¿Cuál es su salida?`, correct: cap(p.out), wrongs: r.shuffle(wrongs), hints: HINTS, steps });
  }
  steps.push({ text: `El proceso transforma la entrada en la salida: ${p.proc}. Las otras opciones son procesos de otros problemas.` });
  return exercise(base, { r, prompt: `Un algoritmo debe ${p.task}. Su entrada es ${list(p.ins)} y su salida, ${p.out}. ¿Cuál es el proceso?`, correct: cap(p.proc), wrongs: others.slice(0, 3).map(o => cap(o.proc)), hints: HINTS, steps });
}

function dataQ(r: Rng, base: ReturnType<typeof meta>): Exercise {
  const twoIns = BANK.filter(b => b.ins.length >= 2);
  if (r.bool()) {
    const p = r.pick(BANK);
    const data = r.shuffle([...p.ins, p.extra]);
    const steps: Step[] = [
      { text: `Para ${p.task} se hace esto: ${p.proc}.`, table: ipoTable(p) },
      { text: `${cap(p.extra)} no aparece en el proceso: no hace falta. Un buen algoritmo pide solo los datos que usa.` },
    ];
    return exercise(base, { r, prompt: `Un algoritmo debe ${p.task}. Se tienen estos datos: ${list(data)}. ¿Cuál NO hace falta?`, correct: cap(p.extra), wrongs: [...p.ins.map(cap), 'Todos hacen falta'], hints: HINTS, steps });
  }
  const p = r.pick(twoIns);
  const k = r.int(0, p.ins.length - 1);
  const have = p.ins.filter((_, i) => i !== k);
  const steps: Step[] = [
    { text: `Para ${p.task} el proceso es: ${p.proc}.`, table: ipoTable(p) },
    { text: `Con solo ${list(have)} no se puede: falta ${p.ins[k]}. ${cap(p.out)} es el resultado (no se conoce al principio) y ${p.extra} no se usa.` },
  ];
  return exercise(base, { r, prompt: `Un algoritmo debe ${p.task}, y solo se le da ${list(have)}. ¿Qué dato de entrada falta para poder resolverlo?`, correct: cap(p.ins[k]), wrongs: [cap(p.out), cap(p.extra), 'No falta ningún dato'], hints: HINTS, steps });
}

function algoQ(r: Rng, base: ReturnType<typeof meta>, seed: number): Exercise {
  const p = r.pick(BANK);
  const reads = p.vin.map(n => read(n));
  const calc = set(p.vout, p.f), out = print(true, v(p.vout));
  const line = (ss: Stmt[]) => c(ss.map(psLine).join(' · '));
  const right = line([...reads, calc, out]);
  const variants: { label: string; why: string }[] = [
    { label: line([...reads, out, calc]), why: `escribe ${c(p.vout)} antes de calcularlo` },
    { label: line([read(p.vout), calc, out]), why: `lee ${c(p.vout)} (que es la salida) y usa ${list(p.vin.map(c))} sin haberl${p.vin.length > 1 ? 'os' : 'o'} leído` },
    { label: line([...reads, set(p.vout, p.wrong), out]), why: `usa la fórmula equivocada (${c(psLine(set(p.vout, p.wrong)))}); el proceso correcto es ${p.proc}` },
    ...(p.vin.length > 1 ? [{ label: line([reads[0], calc, out]), why: `no lee ${c(p.vin[1])}, que se usa en la cuenta` }] : []),
  ];
  const wrongs = r.sample(variants, 3);
  const program: Stmt[] = [decl('int', ...[...p.vin, p.vout].map(n => [n] as [string])), ...reads, calc, out];
  const steps: Step[] = [
    { text: `Entrada: ${list(p.ins)} (${list(p.vin.map(c))}); proceso: ${p.proc}; salida: ${p.out} (${c(p.vout)}). El algoritmo correcto lee la entrada, después calcula y al final escribe.` },
    { text: 'Por qué fallan los otros:', table: { head: ['Algoritmo', 'Error'], rows: wrongs.map(w => [w.label, cap(w.why) + '.']) } },
    { text: 'El algoritmo correcto completo, en pseudocódigo y en C, C++, Java, Python y Rust:', code: introListing(program, 'Problema', p.vin.map((_, i) => 2 + ((seed + i) % 5))) },
  ];
  return exercise(base, {
    r, prompt: `¿Cuál de estos algoritmos sirve para ${p.task}? (${list(p.vin.map(c))} ${p.vin.length > 1 ? 'son' : 'es'} ${list(p.ins)}, y ${c(p.vout)} es ${p.out}; ${c('·')} separa las líneas.)`,
    correct: right, wrongs: wrongs.map(w => w.label),
    hints: ['Revisa en cada opción que todo dato se lea antes de usarse y que el resultado se escriba después de calcularlo.', 'Comprueba también que la cuenta sea la del problema.'],
    steps,
  });
}

export const iaIpo: Generator = {
  id: 'ia-ipo',
  topic: 'algorithms',
  title: 'Entrada, proceso y salida',
  description: 'Los datos de entrada, el proceso y la salida de un problema de la vida diaria; qué dato no hace falta o cuál falta; y cuál de cuatro algoritmos en pseudocódigo lo resuelve.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    if (d === 1) return basicQ(r, base, true);
    if (d === 2) return dataQ(r, base);
    return algoQ(r, base, seed);
  },
  generateBasic(r, seed) { return basicQ(r, meta(this, seed, 1), false); },
};
