import { Q } from '../../../core/numbers/rational';
import { complement, point, toTex as realsTex, union } from '../../../core/sets/intervals';
import type { Rng } from '../../rng';
import type { Exercise, Generator, Step } from '../../types';
import { meta } from '../../shared';
import { image, naturalDomain, quad, rat, polyTex, shiftTex, fnTex, plusFracTex, type RealFn } from './real';
import {
  arrowSpec, FN_NAMES, imagesTex, literal, pairsTex, randomFinFn, rangeItems, setTex, shapeStep, signature, tableTex, qt, type FinFn,
} from './shared';

/** Fórmulas enteras para funciones definidas en conjuntos finitos de números. */
export const INT_FORMULAS: { tex: string; f: (x: number) => number }[] = [
  { tex: 'x^{2}', f: x => x * x },
  { tex: '|x|', f: x => Math.abs(x) },
  { tex: 'x^{2}-1', f: x => x * x - 1 },
  { tex: '|x-1|', f: x => Math.abs(x - 1) },
  { tex: 'x^{2}-2x', f: x => x * x - 2 * x },
  { tex: '2x+1', f: x => 2 * x + 1 },
  { tex: '3-x', f: x => 3 - x },
  { tex: 'x+2', f: x => x + 2 },
];

/**
 * Función de un conjunto de enteros consecutivos a un conjunto de números que contiene su rango
 * (con `extra` valores de más). Devuelve también la fórmula.
 */
export function formulaFn(r: Rng, opts: { size?: [number, number]; extra?: number; formula?: (typeof INT_FORMULAS)[number] } = {}): { fn: FinFn; formula: string } {
  const F = opts.formula ?? r.pick(INT_FORMULAS);
  const n = r.int(...(opts.size ?? [4, 6]));
  const start = r.int(-3, 1);
  const A = Array.from({ length: n }, (_, i) => start + i);
  const values = A.map(F.f);
  const R = [...new Set(values)];
  const extra = opts.extra ?? r.int(0, 2);
  const lo = Math.min(...R), hi = Math.max(...R);
  const candidates = Array.from({ length: hi - lo + 5 }, (_, i) => lo - 2 + i).filter(v => !R.includes(v));
  const B = [...R, ...r.sample(candidates, extra)].sort((a, b) => a - b).map(String);
  const fn: FinFn = { name: r.pick(FN_NAMES), A: { name: 'A', items: A.map(String) }, B: { name: 'B', items: B }, map: values.map(v => B.indexOf(String(v))) };
  return { fn, formula: F.tex };
}

const RANGE_HINTS = [
  'El **dominio** es el conjunto de salida, el **codominio** el de llegada y el **rango** (conjunto imagen) está formado solo por los elementos del codominio que son imagen de alguno del dominio.',
  'Calcule la imagen de cada elemento del dominio y reúnalas; los valores repetidos se escriben una sola vez.',
];

function finiteRange(g: Generator, r: Rng, d: 1 | 2, seed: number): Exercise {
  const askMissing = r.bool(0.3);
  let fn: FinFn;
  let given: string[] = [];
  let display: string | undefined;
  let how: string;
  let arrows;
  if (d === 1) {
    const n = r.int(3, 4);
    fn = randomFinFn(r, n, r.int(3, 5));
    arrows = arrowSpec(fn);
    how = 'el diagrama sagital';
  } else {
    const made = formulaFn(r, { extra: askMissing ? r.int(1, 2) : r.int(0, 2) });
    fn = made.fn;
    const asTable = r.bool();
    display = asTable ? tableTex(fn) : pairsTex(fn);
    given = [`$${fn.A.name} = ${setTex(fn.A.items)}$`, `$${fn.B.name} = ${setTex(fn.B.items)}$`];
    how = asTable ? 'la tabla' : 'su conjunto de pares ordenados';
  }
  const R = rangeItems(fn);
  const missing = fn.B.items.filter(b => !R.includes(b));
  const ans = askMissing ? missing : R;
  const prompt = askMissing
    ? `La función $${signature(fn)}$ está dada por ${how}. ¿Qué elementos del **codominio** no son imagen de ningún elemento? (Escriba $\\varnothing$ si no hay ninguno.)`
    : `La función $${signature(fn)}$ está dada por ${how}. Escriba su **rango** (conjunto imagen).`;
  const steps: Step[] = [
    { text: `Dominio (conjunto de salida) y codominio (conjunto de llegada):`, math: `${fn.A.name} = ${setTex(fn.A.items)}, \\qquad ${fn.B.name} = ${setTex(fn.B.items)}` },
    { text: 'Imagen de cada elemento del dominio:', math: imagesTex(fn) },
    { text: `El rango reúne esas imágenes, sin repetir:`, math: `\\text{rango} = ${setTex(R)}`, ...(d === 1 ? { arrows: arrowSpec(fn, { to: fn.B.items.map((_, j) => j).filter(j => fn.map.includes(j)), caption: 'En azul, los elementos del rango.' }) } : {}) },
  ];
  if (askMissing) steps.push({ text: missing.length ? 'Los elementos del codominio que quedan fuera del rango son:' : `El rango es todo el codominio ($${fn.name}$ es sobreyectiva), así que no queda ninguno:`, math: `${fn.B.name} \\setminus \\text{rango} = ${setTex(missing)}` });
  return {
    ...meta(g, seed, d),
    prompt, given, display,
    ...(arrows ? { arrows } : {}),
    answer: { kind: 'setLiteral', canon: literal(ans) },
    answerTex: setTex(ans),
    hints: askMissing ? [RANGE_HINTS[0], 'Busque los elementos del codominio a los que no llega ninguna flecha (o que no aparecen como segunda componente).'] : RANGE_HINTS,
    steps,
  };
}

// ── Nivel avanzado: dominio natural y rango de funciones reales ───────────────

function realRange(g: Generator, r: Rng, seed: number): Exercise {
  const fname = r.pick(FN_NAMES);
  const kind = r.pick(['ratDom', 'ratRange', 'quadRange', 'twoPoles'] as const);
  const hints = [
    'El **dominio natural** son los $x$ reales para los que la fórmula tiene sentido: aquí, que el denominador no se anule.',
    'Para el **rango**, piense qué valores $y$ puede tomar $f(x)$: despeje $x$ de $y = f(x)$ o lleve la fórmula a una forma que muestre su gráfica.',
  ];
  if (kind === 'twoPoles') {
    // f(x) = (x + c)/((x − p)(x − s)) con p ≠ s y sin factores comunes
    const p = r.int(-5, 5); let s = r.int(-5, 5); while (s === p) s = r.int(-5, 5);
    let c = r.int(-6, 6); while (c === -p || c === -s) c = r.int(-6, 6);
    const [p1, p2] = [Math.min(p, s), Math.max(p, s)];
    const den = polyTex([Q.ONE, Q.of(-(p1 + p2)), Q.of(p1 * p2)]);
    const num = polyTex([Q.ONE, Q.of(c)]);
    const D = complement(union([point(Q.of(p1))], [point(Q.of(p2))]));
    const steps: Step[] = [
      { text: 'La fórmula solo tiene sentido si el denominador no es cero. Se buscan sus raíces factorizando:', math: `${den} = (${shiftTex('x', Q.of(p1))})(${shiftTex('x', Q.of(p2))}) = 0 \\iff x = ${p1} \\ \\text{o}\\ x = ${p2}` },
      { text: `El numerador no se anula en esos puntos, pero aunque lo hiciera seguirían excluidos: con $x = ${p1}$ o $x = ${p2}$ la fórmula pide dividir entre cero.` },
      { text: 'Dominio natural: todos los reales salvo esos dos.', math: `\\operatorname{Dom} ${fname} = ${realsTex(D)} = (-\\infty,\\ ${p1}) \\cup (${p1},\\ ${p2}) \\cup (${p2},\\ \\infty)` },
    ];
    return {
      ...meta(g, seed, 3),
      prompt: `Determine el **dominio natural** de la función real $${fname}$. Escríbalo con intervalos.`,
      display: `${fname}(x) = \\frac{${num}}{${den}}`,
      answer: { kind: 'interval', target: D }, answerTex: realsTex(D), hints, steps,
    };
  }
  let f: RealFn;
  if (kind === 'quadRange') f = quad(r.pick([1, -1, 2, -2]), r.int(-4, 4), r.int(-6, 6));
  else f = rat(r.nz(-4, 4), r.int(-4, 4), r.int(-3, 3));
  const D = naturalDomain(f);
  const askDomain = kind === 'ratDom';
  const target = askDomain ? D : image(f, D);
  const steps: Step[] = [];
  if (askDomain && f.k === 'rat') {
    steps.push({ text: 'El único problema es dividir entre cero: el denominador se anula cuando', math: `${shiftTex('x', f.p)} = 0 \\iff x = ${qt(f.p)}` });
    steps.push({ text: 'Dominio natural: todos los reales salvo ese punto.', math: `\\operatorname{Dom} ${fname} = ${realsTex(D)} = (-\\infty,\\ ${qt(f.p)}) \\cup (${qt(f.p)},\\ \\infty)` });
  } else if (f.k === 'rat') {
    steps.push({ text: `El dominio es $${realsTex(D)}$ (el denominador se anula en $x = ${qt(f.p)}$).` });
    steps.push(shapeStep(fname, f));
    steps.push({ text: `La fracción $${plusFracTex(Q.ZERO, f.n, shiftTex('x', f.p))}$ toma cualquier valor real **excepto** $0$ (su numerador nunca es cero). Por tanto $${fname}(x)$ toma cualquier valor excepto $${qt(f.q)}$.` });
    steps.push({ text: `Comprobación despejando $x$ de $y = ${fname}(x)$: se obtiene $x = ${plusFracTex(f.p, f.n, shiftTex('y', f.q))}$, que existe para todo $y \\neq ${qt(f.q)}$.`, math: `\\text{rango} = ${realsTex(target)}` });
  } else if (f.k === 'quad') {
    const up = f.a.sign() > 0;
    steps.push(shapeStep(fname, f));
    steps.push({ text: `Como $(${shiftTex('x', f.h)})^{2}$ toma todos los valores $\\ge 0$, ${up ? `al multiplicar por $${qt(f.a)}$ y sumar $${qt(f.c)}$ se obtienen todos los valores $\\ge ${qt(f.c)}$` : `al multiplicar por $${qt(f.a)}$ (negativo) y sumar $${qt(f.c)}$ se obtienen todos los valores $\\le ${qt(f.c)}$`}. El valor $${qt(f.c)}$ se alcanza en el vértice.`, math: `\\text{rango} = ${realsTex(target)}` });
  }
  return {
    ...meta(g, seed, 3),
    prompt: askDomain ? `Determine el **dominio natural** de la función real $${fname}$. Escríbalo con intervalos.` : `Determine el **rango** de la función real $${fname}$ (definida en su dominio natural). Escríbalo con intervalos.`,
    display: `${fname}(x) = ${fnTex(f)}`,
    answer: { kind: 'interval', target }, answerTex: realsTex(target), hints, steps,
  };
}

export const fnRange: Generator = {
  id: 'f-range', topic: 'functions', title: 'Dominio, codominio y rango',
  description: 'Dominio, codominio y rango de funciones dadas por diagramas sagitales, tablas, pares ordenados o fórmulas reales.',
  generate(r, d, seed) { return d === 3 ? realRange(this, r, seed) : finiteRange(this, r, d, seed); },
};

