// Optimización: tanque de acero de base cuadrada y volumen fijo con el menor peso posible (el peso es
// proporcional al área de las placas). Nivel normal: abierto o cerrado con lado entero (V = 500 ft³ da una
// base de 10 × 10 y altura 5). Nivel intermedio: el mismo problema con raíces cúbicas (V = 800 ft³ da
// x = 2∛200, h = ∛200). Nivel difícil: placas de distinto peso por pie cuadrado, o un tanque cilíndrico.
import type { Generator, Step, Trap } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { type Base, q, cbrt, cbrtQ, realPart, choicePart, appExercise, type Real } from './shared';

interface Case {
  prompt: string;
  /** nombres de las partes: lado o radio, altura y lo que se minimiza */
  xName: string; xTitle: string;
  x: Real; h: Real; best: Real;
  bestTitle: string; bestUnit: string; bestPrompt: string;
  unit: string;
  xTraps: Trap<Real[]>[]; hTraps: Trap<Real[]>[]; bestTraps: Trap<Real[]>[];
  steps: Step[];
  why: { prompt: string; correct: string; wrong: string[] };
}

const isCube = (n: number) => Math.round(Math.cbrt(n)) ** 3 === n;

const WHY_PLATE = {
  prompt: '¿Cómo se tomó en cuenta el peso del tanque?',
  correct: 'Las placas tienen el mismo espesor, así que el peso es proporcional al área de acero: minimizar el peso equivale a minimizar el área.',
  wrong: [
    'El peso es proporcional al volumen, que está fijo, así que no influye en el resultado.',
    'Se minimizó el volumen del tanque, porque un tanque más pequeño pesa menos.',
    'Se maximizó el área para que las paredes soporten el peso del agua.',
  ],
};

/**
 * Tanque de placas iguales con base cuadrada (x × x) o rectangular (x × 2x), abierto (una base) o
 * cerrado (dos). Con β = área de la base / x², σ = área de las paredes / (x·h) y nb bases:
 * A(x) = nb·β·x² + σV/(βx), x³ = σV/(2·nb·β²), h = (2·nb·β/σ)·x y A mínima = 3·nb·β·x².
 */
function box(r: Rng, d: number): Case {
  for (;;) {
    const open = r.bool(0.65), rect = r.bool(0.35);
    const nb = open ? 1 : 2, beta = rect ? 2 : 1, sigma = rect ? 6 : 4;
    const u = r.bool(0.7) ? 'ft' : 'm';
    const den = 2 * nb * beta * beta;
    let V: number;
    if (d === 1) {
      // Lado entero: V = den·k³/σ.
      const k = r.int(2, 16);
      if ((den * k ** 3) % sigma !== 0) continue;
      V = (den * k ** 3) / sigma;
      if (V < 20 || V > 9000) continue;
    } else {
      V = r.bool(0.15) ? 800 : 50 * r.int(2, 50);
      if ((sigma * V) % den !== 0 || isCube((sigma * V) / den)) continue;
    }
    const N = (sigma * V) / den;
    const x = cbrt(N), h = cbrt(N, q(2 * nb * beta, sigma));
    const best = cbrt(N * N, q(3 * nb * beta));
    const baseA = beta === 1 ? 'x^{2}' : '2x^{2}';
    const A = `${nb === 1 ? baseA : `2\\cdot ${baseA}`} + ${sigma}xh`;
    const k1 = nb * beta, k2 = (sigma * V) / beta;
    const hRatio = q(2 * nb * beta, sigma);
    const hx = hRatio.isOne() ? 'x' : `\\frac{${hRatio.n === 1n ? '' : hRatio.n}x}{${hRatio.d}}`;
    const walls = rect ? `dos paredes de $x \\times h$ y dos de $2x \\times h$: $2xh + 4xh = 6xh$` : `cuatro paredes de $x \\times h$: $4xh$`;
    const steps: Step[] = [
      { text: `Sea $x$ ${rect ? 'el ancho de la base (el largo es $2x$)' : 'el lado de la base cuadrada'} y $h$ la altura, en ${u}. El volumen está fijo: $${baseA}h = ${V}$, así que $h = \\frac{${V}}{${baseA}}$.` },
      { text: `El acero tiene el mismo espesor en todas las placas, así que el peso es (densidad × espesor) × área: **minimizar el peso es minimizar el área**. ${open ? 'El tanque es abierto: una base' : 'El tanque es cerrado: base y tapa'} de área $${baseA}$ y ${walls}.`, math: `A = ${A}` },
      { text: 'Sustituimos $h$ para tener una función de una sola variable, con $x > 0$:', math: `A(x) = ${k1 === 1 ? '' : k1}x^{2} + \\frac{${k2}}{x}` },
      { text: 'Derivamos e igualamos a cero:', math: `A'(x) = ${2 * k1}x - \\frac{${k2}}{x^{2}} = 0 \\iff ${2 * k1}x^{3} = ${k2} \\iff x^{3} = ${N}` },
      { text: x.tex === `\\sqrt[3]{${N}}` ? 'Despejamos ($' + N + '$ no tiene factores que sean cubos perfectos, así que la raíz ya está simplificada):' : `Despejamos y simplificamos la raíz cúbica${isCube(N) ? '' : ` (sacamos los cubos perfectos de $${N}$)`}:`, math: `x = \\sqrt[3]{${N}}${x.tex === `\\sqrt[3]{${N}}` ? '' : ` = ${x.tex}`}` },
      { text: 'Es un mínimo: la segunda derivada es positiva para todo $x > 0$ (y es el único punto crítico).', math: `A''(x) = ${2 * k1} + \\frac{${2 * k2}}{x^{3}} > 0` },
      { text: `Altura (usando $x^{3} = ${N}$):`, math: `h = \\frac{${V}}{${baseA}} = ${hx} = ${h.tex}${rect ? `, \\qquad \\text{largo} = 2x = ${cbrt(N, q(2)).tex}` : ''}` },
      { text: `Área mínima: en el óptimo $\\frac{${k2}}{x} = ${2 * k1}x^{2}$, así que`, math: `A = ${3 * k1}x^{2} = ${best.tex}\\ \\text{${u}}^{2}` },
    ];
    const other = (nb2: number) => q(sigma * V, 2 * nb2 * beta * beta);
    const xTraps: Trap<Real[]>[] = [
      open
        ? { value: [cbrtQ(other(2))], message: `El tanque es abierto (sin tapa): $A = ${baseA} + ${sigma}xh$, con una sola base.` }
        : { value: [cbrtQ(other(1))], message: `El tanque es cerrado: la tapa también es de acero, $A = 2\\cdot ${baseA} + ${sigma}xh$.` },
      { value: [cbrt(2 * N)], message: `Revisa el despeje: de $${2 * k1}x = \\frac{${k2}}{x^{2}}$ sale $x^{3} = ${N}$.` },
    ];
    const what = rect ? 'rectangular, con el largo igual al doble del ancho,' : 'cuadrada';
    return {
      prompt: `Se va a construir un tanque de acero ${open ? '**abierto** (sin tapa)' : '**cerrado**'} de base ${what} con un volumen de $${V}\\ \\text{${u}}^{3}$. Todas las placas tienen el mismo espesor. ¿Qué dimensiones hacen que el tanque pese lo menos posible?`,
      xName: 'x', xTitle: rect ? 'Ancho de la base' : 'Lado de la base', x, h, best, unit: u,
      bestTitle: 'Área mínima', bestUnit: `\\text{${u}}^{2}`, bestPrompt: `Área total de acero mínima, en $\\text{${u}}^{2}$`,
      xTraps,
      hTraps: hRatio.isOne() ? [{ value: [cbrt(N, q(1, 2))], message: 'Calcula $h = \\frac{V}{\\text{área de la base}}$ con el valor óptimo de $x$: aquí sale $h = x$.' }] : [{ value: [x], message: `La altura no es igual al lado: $h = \\frac{${V}}{${baseA}} = ${hx}$.` }],
      bestTraps: [{ value: [cbrt(N * N, q(2 * nb * beta))], message: `Falta el área de ${nb === 1 ? 'la base' : 'la base y la tapa'}.` }],
      steps,
      why: WHY_PLATE,
    };
  }
}

/** Base y paredes de distinto peso por ft² (tanque abierto): W = wb·x² + ws·4xh. */
function weighted(r: Rng): Case {
  for (;;) {
    const wb = r.pick([2, 3, 4, 5]), ws = r.pick([1, 2, 3]);
    const V = r.pick([200, 250, 300, 400, 500, 600, 750, 800, 1000, 1200]);
    if (wb === ws || (2 * ws * V) % wb !== 0) continue;
    const N = (2 * ws * V) / wb;
    const x = cbrt(N), h = cbrt(N, q(wb, 2 * ws));
    const best = cbrt(N * N, q(3 * wb));
    const steps: Step[] = [
      { text: `Sea $x$ el lado de la base y $h$ la altura (ft). Volumen: $x^{2}h = ${V}$, así que $h = \\frac{${V}}{x^{2}}$.` },
      { text: `Las placas no pesan lo mismo: cada una pesa (peso por ft²) × (área). El peso total es`, math: `W = ${wb}\\,x^{2} + ${ws}\\cdot 4xh` },
      { text: 'En función de $x > 0$:', math: `W(x) = ${wb}x^{2} + \\frac{${4 * ws * V}}{x}` },
      { text: 'Derivamos e igualamos a cero:', math: `W'(x) = ${2 * wb}x - \\frac{${4 * ws * V}}{x^{2}} = 0 \\iff x^{3} = \\frac{${4 * ws * V}}{${2 * wb}} = ${N}` },
      { text: 'Despejamos:', math: `x = \\sqrt[3]{${N}}${x.tex === `\\sqrt[3]{${N}}` ? '' : ` = ${x.tex}`}` },
      { text: 'Es un mínimo, porque la segunda derivada es positiva para $x > 0$:', math: `W''(x) = ${2 * wb} + \\frac{${8 * ws * V}}{x^{3}} > 0` },
      { text: 'Altura (en el óptimo, $x^{3} = ' + N + '$):', math: `h = \\frac{${V}}{x^{2}} = \\frac{${V}\\,x}{x^{3}} = ${q(V, N).isOne() ? 'x' : `${q(V, N).tex()}\\,x`} = ${h.tex}` },
      { text: `Peso mínimo: en el óptimo $\\frac{${4 * ws * V}}{x} = ${2 * wb}x^{2}$, así que`, math: `W = ${3 * wb}x^{2} = ${best.tex}\\ \\text{lb}` },
    ];
    return {
      prompt: `Un tanque de acero **abierto** de base cuadrada debe contener $${V}\\ \\text{ft}^{3}$. La placa de la base es más gruesa y pesa $${wb}\\ \\text{lb/ft}^{2}$; las paredes pesan $${ws}\\ \\text{lb/ft}^{2}$. ¿Qué dimensiones dan el tanque más ligero?`,
      xName: 'x', xTitle: 'Lado de la base', x, h, best,
      bestTitle: 'Peso mínimo', bestUnit: '\\text{lb}', unit: 'ft', bestPrompt: 'Peso mínimo del tanque, en lb',
      xTraps: [
        { value: [cbrt(2 * V)], message: 'Ese es el óptimo si todas las placas pesaran lo mismo. Aquí cada área se multiplica por su peso por ft².' },
        { value: [cbrt((2 * wb * V) / ws)], message: 'Intercambiaste los pesos de la base y de las paredes.' },
      ],
      hTraps: [{ value: [cbrt(N, q(1, 2))], message: `Con pesos distintos la altura ya no es $\\frac{x}{2}$: calcula $h = \\frac{V}{x^{2}}$.` }],
      bestTraps: [{ value: [cbrt(N * N, q(3))], message: 'Eso es el área, no el peso: multiplica cada área por su peso por ft².' }],
      steps,
      why: {
        prompt: '¿Cómo se tomó en cuenta el peso del tanque?',
        correct: 'Se multiplicó cada área por el peso por pie cuadrado de su placa y se minimizó la suma $W = w_b x^{2} + w_s\\cdot 4xh$.',
        wrong: [
          'Se minimizó el área total; los pesos por pie cuadrado solo sirven al final para calcular el peso.',
          'Se sumaron los pesos por pie cuadrado y se multiplicaron por el volumen.',
          'El peso no influye en las dimensiones, porque el volumen está fijo.',
        ],
      },
    };
  }
}

/** Tanque cilíndrico abierto de volumen c³: r = c/∛π, h = r. */
function cylinder(r: Rng): Case {
  const c = r.int(2, 12);
  const u = r.bool(0.6) ? 'ft' : 'm';
  const V = c ** 3;
  const x: Real = { tex: `\\frac{${c}}{\\sqrt[3]{\\pi}}`, v: c / Math.cbrt(Math.PI) };
  const best: Real = { tex: `${3 * c * c}\\sqrt[3]{\\pi}`, v: 3 * c * c * Math.cbrt(Math.PI) };
  const steps: Step[] = [
    { text: `Sea $r$ el radio de la base y $h$ la altura (${u}). Volumen: $\\pi r^{2}h = ${V}$, así que $h = \\frac{${V}}{\\pi r^{2}}$.` },
    { text: 'Con placas del mismo espesor, el peso es proporcional al área: fondo circular más pared lateral (sin tapa).', math: 'A = \\pi r^{2} + 2\\pi r h' },
    { text: 'En función de $r > 0$:', math: `A(r) = \\pi r^{2} + \\frac{${2 * V}}{r}` },
    { text: 'Derivamos e igualamos a cero:', math: `A'(r) = 2\\pi r - \\frac{${2 * V}}{r^{2}} = 0 \\iff r^{3} = \\frac{${V}}{\\pi}` },
    { text: `Como $${V} = ${c}^{3}$:`, math: `r = \\sqrt[3]{\\frac{${V}}{\\pi}} = ${x.tex}` },
    { text: 'Es un mínimo:', math: `A''(r) = 2\\pi + \\frac{${4 * V}}{r^{3}} > 0` },
    { text: 'Altura:', math: `h = \\frac{${V}}{\\pi r^{2}} = \\frac{r^{3}}{r^{2}} = r = ${x.tex}` },
    { text: 'Área mínima: en el óptimo $2\\pi r h = 2\\pi r^{2}$, así que', math: `A = 3\\pi r^{2} = 3\\pi\\cdot\\frac{${c * c}}{\\sqrt[3]{\\pi^{2}}} = ${best.tex}\\ \\text{${u}}^{2}` },
  ];
  return {
    prompt: `Se va a construir un tanque de acero cilíndrico **abierto** (sin tapa) con un volumen de $${V}\\ \\text{${u}}^{3}$, con placas del mismo espesor. ¿Qué radio y qué altura hacen que pese lo menos posible?`,
    xName: 'r', xTitle: 'Radio de la base', x, h: x, best, unit: u,
    bestTitle: 'Área mínima', bestUnit: `\\text{${u}}^{2}`, bestPrompt: `Área total de acero mínima, en $\\text{${u}}^{2}$`,
    xTraps: [
      { value: [{ tex: `\\frac{${c}}{\\sqrt[3]{2\\pi}}`, v: c / Math.cbrt(2 * Math.PI) }], message: 'El tanque es abierto: solo hay un fondo, $A = \\pi r^{2} + 2\\pi r h$.' },
      { value: [{ tex: `${c}`, v: c }], message: 'Falta dividir entre $\\pi$: de $A\'(r) = 0$ sale $r^{3} = \\frac{V}{\\pi}$.' },
    ],
    hTraps: [{ value: [{ tex: `\\frac{${2 * c}}{\\sqrt[3]{\\pi}}`, v: 2 * c / Math.cbrt(Math.PI) }], message: 'Calcula $h = \\frac{V}{\\pi r^{2}}$ con el radio óptimo: en el tanque abierto sale $h = r$.' }],
    bestTraps: [{ value: [{ tex: `${2 * c * c}\\sqrt[3]{\\pi}`, v: 2 * c * c * Math.cbrt(Math.PI) }], message: 'Falta el área del fondo, $\\pi r^{2}$.' }],
    steps,
    why: WHY_PLATE,
  };
}

export const appOptimize: Generator = {
  id: 'app-opt', topic: 'applications', title: 'Optimización: tanque de peso mínimo',
  description: 'Tanque de acero de volumen fijo (base cuadrada, abierto o cerrado; placas de distinto peso; cilíndrico) con el menor peso posible: dimensiones exactas, justificación del mínimo y del papel del peso.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const c = d < 3 ? box(r, d) : r.bool(0.6) ? weighted(r) : cylinder(r);
    const unit = c.unit;
    const parts = [
      realPart('x', c.xTitle, `${c.xTitle} $${c.xName}$, en ${unit} (valor exacto)`, c.x, c.xTraps, `$${c.xName} =$`, `\\text{${unit}}`),
      realPart('h', 'Altura', `Altura $h$, en ${unit} (valor exacto)`, c.h, c.hTraps, '$h =$', `\\text{${unit}}`),
      realPart('best', c.bestTitle, c.bestPrompt, c.best, c.bestTraps, c.bestTitle, c.bestUnit),
      choicePart(r, 'why', 'Justificación', c.why.prompt, c.why.correct, c.why.wrong),
    ];
    return appExercise(base, {
      prompt: `${c.prompt} Da valores exactos (con raíces si hace falta) y justifica que es un mínimo.`,
      parts,
      hints: [
        'Escribe la cantidad a minimizar (área o peso) con dos variables y usa el volumen para dejar una sola.',
        'Deriva, iguala a cero y despeja; comprueba el mínimo con la segunda derivada.',
        'Simplifica las raíces cúbicas sacando cubos perfectos: $\\sqrt[3]{1600} = \\sqrt[3]{8\\cdot 200} = 2\\sqrt[3]{200}$.',
      ],
      steps: c.steps,
    });
  },
};
