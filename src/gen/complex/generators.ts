import { CS, angleTex, argExact, cos12, sin12, fromPolar, modulus, norm02, normPrincipal } from '../../math/complex';
import { Q } from '../../math/rational';
import { Surd } from '../../math/surd';
import { Difficulty, Exercise, Generator, Rng, Step } from '../types';
import { CE, L, ceEval, ceTex, lit, reduceSteps } from './cexpr';

const gz = (r: Rng, m: number, nonzeroIm = true) => CS.of(r.int(-m, m), nonzeroIm ? r.nz(-m, m) : r.int(-m, m));
const Lr = (r: Rng, m: number) => lit(gz(r, m));

function base(type: string, seed: number, d: Difficulty) { return { type, seed, difficulty: d }; }

// ===================== 1. Operaciones en forma binómica =====================
export const opsBinomial: Generator = {
  id: 'c-ops', topic: 'complex', title: 'Operaciones en forma binómica',
  description: 'Suma, resta, producto, conjugado y potencias pequeñas.',
  generate(r, d, seed) {
    let e: CE;
    const m = d === 1 ? 5 : d === 2 ? 6 : 4;
    if (d === 1) {
      const k = r.pick(['add', 'sub', 'mul', 'mul'] as const);
      e = { op: k, a: Lr(r, m), b: Lr(r, m) };
    } else if (d === 2) {
      e = r.pick<() => CE>([
        () => ({ op: 'add', a: { op: 'mul', a: Lr(r, m), b: Lr(r, m) }, b: Lr(r, m) }),
        () => ({ op: 'pow', a: Lr(r, m), n: 2 }),
        () => ({ op: 'mul', a: Lr(r, m), b: { op: 'conj', a: Lr(r, m) } }),
        () => { const a = Lr(r, m), b = Lr(r, m); return { op: 'mul', a: { op: 'sub', a, b }, b: { op: 'add', a, b } }; },
      ])();
    } else {
      e = r.pick<() => CE>([
        () => ({ op: 'pow', a: Lr(r, 3), n: 3 }),
        () => ({ op: 'mul', a: { op: 'mul', a: Lr(r, m), b: Lr(r, m) }, b: Lr(r, 3) }),
        () => { const z = Lr(r, m); return { op: 'sub', a: { op: 'pow', a: z, n: 2 }, b: { op: 'mul', a: z, b: { op: 'conj', a: z } } }; },
        () => ({ op: 'sub', a: { op: 'pow', a: Lr(r, 3), n: 3 }, b: { op: 'mul', a: L(0, r.nz(-4, 4)), b: Lr(r, m) } }),
      ])();
    }
    const { steps, result } = reduceSteps(e);
    return {
      ...base(this.id, seed, d),
      prompt: 'Calcula y expresa el resultado en forma binómica $a+bi$:',
      display: ceTex(e),
      answer: { kind: 'complex', target: result, form: 'binomial' },
      answerTex: result.tex(),
      hints: [
        'Trabaja una operación a la vez, empezando por la más interna.',
        'Recuerda que $i^2 = -1$ y que $\\overline{a+bi} = a-bi$.',
      ],
      steps: [...steps, { text: 'Resultado en forma binómica:', math: result.tex() }],
    };
  },
};

// ===================== 2. División / cocientes =====================
function niceDen(r: Rng, m: number): CS {
  for (;;) { const z = gz(r, m); const n = z.norm2().rational()!; if (n.toNumber() <= 50) return z; }
}
export const division: Generator = {
  id: 'c-div', topic: 'complex', title: 'División de complejos',
  description: 'Cocientes usando el conjugado del denominador.',
  generate(r, d, seed) {
    let e: CE;
    if (d === 1) {
      // cociente con resultado entero gaussiano la mitad de las veces
      const den = niceDen(r, 3);
      const num = r.bool() ? den.mul(gz(r, 3, false)) : gz(r, 6);
      e = { op: 'div', a: lit(num.isZero() ? CS.of(1, 1) : num), b: lit(den) };
    } else if (d === 2) {
      e = r.pick<() => CE>([
        () => ({ op: 'add', a: { op: 'div', a: Lr(r, 5), b: lit(niceDen(r, 3)) }, b: Lr(r, 3) }),
        () => ({ op: 'div', a: { op: 'mul', a: Lr(r, 3), b: Lr(r, 3) }, b: lit(niceDen(r, 3)) }),
        () => ({ op: 'div', a: Lr(r, 5), b: { op: 'conj', a: lit(niceDen(r, 3)) } }),
      ])();
    } else {
      e = r.pick<() => CE>([
        () => ({ op: 'add', a: { op: 'div', a: Lr(r, 4), b: lit(niceDen(r, 2)) }, b: { op: 'div', a: Lr(r, 4), b: lit(niceDen(r, 2)) } }),
        () => ({ op: 'div', a: { op: 'pow', a: Lr(r, 2), n: 2 }, b: { op: 'sub', a: Lr(r, 3), b: Lr(r, 3) } }),
        () => ({ op: 'pow', a: { op: 'div', a: Lr(r, 3), b: lit(niceDen(r, 2)) }, n: 2 }),
      ])();
    }
    // Evitar denominadores cero
    try { ceEval(e); } catch { return division.generate(r, d, seed); }
    if (hasZeroDen(e)) return division.generate(r, d, seed);
    const { steps, result } = reduceSteps(e);
    return {
      ...base(this.id, seed, d),
      prompt: 'Calcula y expresa el resultado en forma binómica $a+bi$ (puedes usar fracciones):',
      display: ceTex(e),
      answer: { kind: 'complex', target: result, form: 'binomial' },
      answerTex: result.tex(),
      hints: [
        'Para dividir, multiplica numerador y denominador por el conjugado del denominador.',
        '$(a+bi)(a-bi) = a^2 + b^2$, así el denominador queda real.',
      ],
      steps: [...steps, { text: 'Resultado en forma binómica:', math: result.tex() }],
    };
  },
};
function hasZeroDen(e: CE): boolean {
  if (e.op === 'lit') return false;
  if (e.op === 'div' && ceEval(e.b).isZero()) return true;
  if (e.op === 'conj' || e.op === 'pow') return hasZeroDen(e.a);
  return hasZeroDen(e.a) || hasZeroDen(e.b);
}

// ===================== 3. Potencias de i =====================
const IPOW = [CS.ONE, CS.I, CS.of(-1), CS.of(0, -1)];
const IPOW_T = ['1', 'i', '-1', '-i'];
export const powersOfI: Generator = {
  id: 'c-powi', topic: 'complex', title: 'Potencias de i',
  description: 'Ciclo de las potencias de la unidad imaginaria.',
  generate(r, d, seed) {
    const steps: Step[] = [{ text: 'Las potencias de $i$ se repiten cada 4:', math: 'i^0=1,\\quad i^1=i,\\quad i^2=-1,\\quad i^3=-i' }];
    let display: string; let target: CS;
    const red = (n: number) => { const k = ((n % 4) + 4) % 4; steps.push({ text: `Dividimos el exponente entre 4: $${n} = 4\\cdot ${Math.floor(n / 4)} + ${k}$.`, math: `i^{${n}} = \\left(i^4\\right)^{${Math.floor(n / 4)}}\\, i^{${k}} = i^{${k}} = ${IPOW_T[k]}` }); return IPOW[k]; };
    if (d === 1) {
      const n = r.int(10, 150);
      display = `i^{${n}}`; target = red(n);
    } else if (d === 2) {
      const n1 = r.int(20, 300), n2 = r.int(20, 300), a = r.nz(-5, 5), b = r.nz(-5, 5);
      display = `${a === 1 ? '' : a === -1 ? '-' : a}i^{${n1}} ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}i^{${n2}}`;
      const x = red(n1), y = red(n2);
      target = x.scale(Q.of(a)).add(y.scale(Q.of(b)));
      steps.push({ text: 'Sustituimos y simplificamos:', math: `${display} = ${a}\\left(${x.tex()}\\right) + ${b < 0 ? `\\left(${b}\\right)` : b}\\left(${y.tex()}\\right) = ${target.tex()}` });
    } else {
      if (r.bool()) {
        const n = r.int(10, 60);
        display = `i + i^2 + i^3 + \\cdots + i^{${n}}`;
        const q = Math.floor(n / 4), k = n % 4;
        let s = CS.ZERO; for (let j = 1; j <= k; j++) s = s.add(IPOW[j % 4]);
        target = s;
        steps.push({ text: 'Cada bloque de 4 potencias consecutivas suma cero:', math: 'i + i^2 + i^3 + i^4 = i - 1 - i + 1 = 0' });
        steps.push({ text: `Hay $${n}$ términos: $${n} = 4\\cdot${q} + ${k}$. Los primeros $${4 * q}$ términos suman $0$; sobran los últimos $${k}$.`, math: k === 0 ? `\\text{Suma} = 0` : `\\text{Suma} = ${Array.from({ length: k }, (_, j) => `i^{${4 * q + j + 1}}`).join(' + ')} = ${Array.from({ length: k }, (_, j) => IPOW_T[(j + 1) % 4]).join(' + ').replace(/\+ -/g, '- ')} = ${target.tex()}` });
      } else {
        const n1 = r.int(30, 400), n2 = r.int(30, 400), n3 = r.int(5, 99);
        display = `\\dfrac{i^{${n1}} \\cdot i^{${n2}}}{i^{${n3}}}`;
        const n = n1 + n2 - n3;
        steps.push({ text: 'Usamos las leyes de los exponentes: $i^a i^b / i^c = i^{a+b-c}$.', math: `${display} = i^{${n1}+${n2}-${n3}} = i^{${n}}` });
        target = red(n);
      }
    }
    steps.push({ text: 'Resultado:', math: target.tex() });
    return {
      ...base(this.id, seed, d), prompt: 'Simplifica:', display,
      answer: { kind: 'complex', target, form: 'binomial' }, answerTex: target.tex(),
      hints: ['$i^4 = 1$, así que sólo importa el residuo del exponente al dividir entre 4.'],
      steps,
    };
  },
};

// ===================== utilidades polares =====================
interface NiceZ { z: CS; r: Surd; t: Q }
/** Complejo "bonito" con argumento múltiplo de π/4 o π/6. */
function niceComplex(r: Rng, opts: { quarters?: boolean; sixths?: boolean; axes?: boolean; scale?: number[] }): NiceZ {
  const ks: number[] = [];
  for (let k = 0; k < 24; k++) {
    if (k % 6 === 0 && opts.axes) ks.push(k);
    else if (k % 3 === 0 && k % 6 !== 0 && opts.quarters) ks.push(k);
    else if (k % 2 === 0 && k % 6 !== 0 && opts.sixths) ks.push(k);
  }
  const k = r.pick(ks);
  const t = normPrincipal(Q.of(k, 12));
  // módulo: para π/4 usar s√2 (componentes enteras); para π/6 usar 2s
  let rr: Surd;
  const s = r.pick(opts.scale ?? [1, 2, 3]);
  if (k % 6 === 0) rr = Surd.rat(r.int(1, 6));
  else if (k % 3 === 0) rr = Surd.sqrtInt(2n, Q.of(s));
  else rr = Surd.rat(2 * s);
  const z = fromPolar(rr, t)!;
  return { z, r: rr, t };
}
const polarTex = (r: Surd, t: Q) => {
  const rt = r.rational()?.isOne() ? '' : (r.isCompound() ? `\\left(${r.tex()}\\right)` : r.tex());
  return `${rt}\\left(\\cos ${angleTexP(t)} + i\\sin ${angleTexP(t)}\\right)`;
};
const angleTexP = (t: Q) => { const a = angleTex(t); return t.sign() < 0 ? `\\left(${a}\\right)` : a; };
const expTex = (r: Surd, t: Q) => {
  const rc = r.rational()?.isOne() ? '' : (r.isCompound() ? `\\left(${r.tex()}\\right)` : r.tex());
  if (t.isZero()) return r.tex();
  return `${rc}e^{${t.sign() < 0 ? '-' : ''}i${angleTex(t.abs())}}`;
};
/** término  coef·var  con signo, p.ej. "+ 3z", "- iz", "+ (2-i)z" */
export function coefTerm(c: CS, v: string): string {
  if (c.isZero()) return '';
  const two = !c.re.isZero() && !c.im.isZero();
  if (two) return `+ \\left(${c.tex()}\\right)${v}`;
  const t = c.tex();
  const neg = t.startsWith('-');
  let body = neg ? t.slice(1) : t;
  if (body === '1' && v) body = '';
  return `${neg ? '-' : '+'} ${body}${v}`;
}

function quadrantText(z: CS): string {
  const a = z.re.sign(), b = z.im.sign();
  if (b === 0) return a > 0 ? 'sobre el eje real positivo' : 'sobre el eje real negativo';
  if (a === 0) return b > 0 ? 'sobre el eje imaginario positivo' : 'sobre el eje imaginario negativo';
  if (a > 0 && b > 0) return 'en el cuadrante I';
  if (a < 0 && b > 0) return 'en el cuadrante II';
  if (a < 0 && b < 0) return 'en el cuadrante III';
  return 'en el cuadrante IV';
}

/** Pasos para pasar z (exacto) a forma polar. */
export function toPolarSteps(z: CS, name = 'z'): { steps: Step[]; r: Surd; t: Q } {
  const r = modulus(z)!; const t = argExact(z)!;
  const steps: Step[] = [];
  const a = z.re, b = z.im;
  const sq = (s: Surd) => (s.sign() < 0 || s.isCompound() || !s.isRational()) ? `\\left(${s.tex()}\\right)` : s.tex();
  steps.push({ text: `Módulo de $${name} = ${z.tex()}$:`, math: `|${name}| = \\sqrt{${sq(a)}^2 + ${sq(b)}^2} = \\sqrt{${z.norm2().tex()}} = ${r.tex()}` });
  if (!a.isZero() && !b.isZero()) {
    const ref = argExact(new CS(a.sign() < 0 ? a.neg() : a, b.sign() < 0 ? b.neg() : b))!;
    const ratio = b.mul(a.inv() ?? Surd.ONE);
    steps.push({ text: `El punto está ${quadrantText(z)}. Ángulo de referencia:`, math: `\\alpha = \\arctan\\left|\\dfrac{${b.tex()}}{${a.tex()}}\\right| = \\arctan\\left(${(ratio.sign() < 0 ? ratio.neg() : ratio).tex()}\\right) = ${angleTex(ref)}` });
    const quad = a.sign() > 0 ? (b.sign() > 0 ? 'I' : 'IV') : (b.sign() > 0 ? 'II' : 'III');
    const rule = { I: '\\theta = \\alpha', II: '\\theta = \\pi - \\alpha', III: '\\theta = -\\pi + \\alpha', IV: '\\theta = -\\alpha' }[quad];
    steps.push({ text: `Ajustamos según el cuadrante ${quad} (argumento principal en $(-\\pi, \\pi]$):`, math: `${rule} = ${angleTex(t)}` });
  } else {
    steps.push({ text: `El punto está ${quadrantText(z)}, así que el argumento es directo:`, math: `\\theta = ${angleTex(t)}` });
  }
  return { steps, r, t };
}

// ===================== 4. Forma polar =====================
export const polarForm: Generator = {
  id: 'c-polar', topic: 'complex', title: 'Forma polar y exponencial',
  description: 'Módulo, argumento y conversión entre formas.',
  generate(r, d, seed) {
    const mode = d === 3 ? r.pick(['prod', 'quot', 'toBin']) : r.pick(['toPolar', 'toPolar', 'toBin']);
    const opts = d === 1 ? { quarters: true, axes: true, scale: [1, 2, 3] } : { quarters: true, sixths: true, axes: false, scale: [1, 2, 3] };
    if (mode === 'toPolar') {
      const { z } = niceComplex(r, opts);
      const { steps, r: rr, t } = toPolarSteps(z);
      steps.push({ text: 'Forma polar y exponencial:', math: `z = ${polarTex(rr, t)} = ${expTex(rr, t)}` });
      return {
        ...base(this.id, seed, d),
        prompt: 'Expresa en forma polar: da el **módulo** $r$ y un **argumento** $\\theta$ (en radianes) de',
        display: `z = ${z.tex()}`,
        answer: { kind: 'polar', r: rr, t },
        answerTex: `r = ${rr.tex()},\\quad \\theta = ${angleTex(t)} \\;(+2k\\pi)`,
        hints: ['$r = \\sqrt{a^2+b^2}$.', 'Ubica el cuadrante antes de calcular el ángulo; $\\arctan$ sola no basta.'],
        steps,
      };
    }
    if (mode === 'toBin') {
      const { z, r: rr, t } = niceComplex(r, opts);
      const useExp = r.bool();
      const tShow = r.bool() ? norm02(t) : t;
      const c = cos12(Number(tShow.mul(Q.of(12)).n)), s = sin12(Number(tShow.mul(Q.of(12)).n));
      const disp = useExp ? `z = ${expTex(rr, tShow)}` : `z = ${polarTex(rr, tShow)}`;
      return {
        ...base(this.id, seed, d),
        prompt: 'Expresa en forma binómica $a+bi$:',
        display: disp,
        answer: { kind: 'complex', target: z, form: 'binomial' },
        answerTex: z.tex(),
        hints: ['$r\\,e^{i\\theta} = r(\\cos\\theta + i\\sin\\theta)$.', 'Usa los valores exactos de seno y coseno de los ángulos notables.'],
        steps: [
          ...(useExp ? [{ text: 'Por la fórmula de Euler:', math: `${expTex(rr, tShow)} = ${polarTex(rr, tShow)}` }] : []),
          { text: 'Valores exactos:', math: `\\cos ${angleTexP(tShow)} = ${c.tex()}, \\qquad \\sin ${angleTexP(tShow)} = ${s.tex()}` },
          { text: 'Multiplicamos por el módulo:', math: `z = ${rr.tex()}\\left(${c.tex()}\\right) + ${rr.tex()}\\left(${s.tex()}\\right)i = ${z.tex()}` },
        ],
      };
    }
    // producto / cociente en forma polar
    const A = niceComplex(r, opts), B = niceComplex(r, opts);
    const prod = mode === 'prod';
    const rr = prod ? A.r.mul(B.r) : A.r.mul(B.r.inv()!);
    const t = normPrincipal(prod ? A.t.add(B.t) : A.t.sub(B.t));
    const raw = prod ? A.t.add(B.t) : A.t.sub(B.t);
    return {
      ...base(this.id, seed, d),
      prompt: `Sean $z_1 = ${expTex(A.r, A.t)}$ y $z_2 = ${expTex(B.r, B.t)}$. Da el módulo y un argumento de`,
      display: prod ? 'z_1 \\cdot z_2' : '\\dfrac{z_1}{z_2}',
      answer: { kind: 'polar', r: rr, t },
      answerTex: `r = ${rr.tex()},\\quad \\theta = ${angleTex(t)}\\;(+2k\\pi)`,
      hints: [prod ? 'Al multiplicar: los módulos se multiplican y los argumentos se suman.' : 'Al dividir: los módulos se dividen y los argumentos se restan.'],
      steps: [
        { text: prod ? 'En forma polar, el producto multiplica módulos y suma argumentos:' : 'En forma polar, el cociente divide módulos y resta argumentos:', math: prod ? 'r_1e^{i\\theta_1}\\cdot r_2e^{i\\theta_2} = r_1r_2\\,e^{i(\\theta_1+\\theta_2)}' : '\\dfrac{r_1e^{i\\theta_1}}{r_2e^{i\\theta_2}} = \\dfrac{r_1}{r_2}\\,e^{i(\\theta_1-\\theta_2)}' },
        { text: 'Módulo:', math: prod ? `r = ${A.r.tex()} \\cdot ${B.r.tex()} = ${rr.tex()}` : `r = \\dfrac{${A.r.tex()}}{${B.r.tex()}} = ${rr.tex()}` },
        { text: 'Argumento:', math: `\\theta = ${angleTex(A.t)} ${prod ? '+' : '-'} ${angleTexP(B.t)} = ${angleTex(raw)}${raw.eq(t) ? '' : ` \\equiv ${angleTex(t)} \\pmod{2\\pi}`}` },
        { text: 'Resultado:', math: `${expTex(rr, t)} = ${fromPolar(rr, t)!.tex()}` },
      ],
    };
  },
};

// ===================== 5. De Moivre =====================
export const deMoivre: Generator = {
  id: 'c-moivre', topic: 'complex', title: 'Potencias (De Moivre)',
  description: 'Potencias grandes vía forma polar.',
  generate(r, d, seed) {
    const bases: [number, number, number][] = [ // (re, im con √3 si tercer =1)
      [1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0], [1, 1, 3], [1, -1, 3], [-1, 1, 3], [3, 1, -1], [3, -1, -1], [-3, 1, -1],
    ];
    const mk = ([a, b, s]: [number, number, number], k: number): CS => {
      // s=0: a+bi ; s=3: a + b√3 i ; s=-1: a√... => √3·sign + b i
      if (s === 0) return CS.of(a * k, b * k);
      if (s === 3) return new CS(Surd.rat(a * k), Surd.sqrtInt(3n, Q.of(b * k)));
      return new CS(Surd.sqrtInt(3n, Q.of(Math.sign(a) * k)), Surd.rat(b * k));
    };
    const k = d === 1 ? 1 : r.pick([1, 1, 2]);
    const nMax = k === 2 ? 10 : 24;
    const zb = mk(r.pick(bases), k);
    const n = Math.min(nMax, d === 1 ? r.int(4, 8) : d === 2 ? r.int(6, 14) : r.int(10, 24));
    const { steps, r: rr, t } = toPolarSteps(zb);
    const rn = rr.pow(n);
    const tn = t.mul(Q.of(n));
    const tr = normPrincipal(tn);
    const res = fromPolar(rn, tr)!;
    steps.push({ text: 'Por el teorema de De Moivre, $\\left[r(\\cos\\theta + i\\sin\\theta)\\right]^n = r^n(\\cos n\\theta + i\\sin n\\theta)$:', math: `z^{${n}} = ${rr.isRational() ? rr.tex() : `\\left(${rr.tex()}\\right)`}^{${n}}\\left(\\cos ${angleTexP(tn)} + i\\sin ${angleTexP(tn)}\\right)` });
    steps.push({ text: 'Calculamos el módulo y reducimos el ángulo módulo $2\\pi$:', math: `${rr.isRational() ? rr.tex() : `\\left(${rr.tex()}\\right)`}^{${n}} = ${rn.tex()}, \\qquad ${angleTex(tn)} \\equiv ${angleTex(tr)} \\pmod{2\\pi}` });
    const kk = Number(tr.mul(Q.of(12)).n);
    steps.push({ text: 'Valores exactos del ángulo reducido:', math: `\\cos ${angleTexP(tr)} = ${cos12(kk).tex()}, \\qquad \\sin ${angleTexP(tr)} = ${sin12(kk).tex()}` });
    steps.push({ text: 'Multiplicamos por el módulo:', math: `z^{${n}} = ${rn.tex()}\\left(${cos12(kk).tex()}\\right) + ${rn.tex()}\\left(${sin12(kk).tex()}\\right)i = ${res.tex()}` });
    return {
      ...base(this.id, seed, d),
      prompt: 'Calcula usando el teorema de De Moivre y expresa en forma binómica:',
      display: `\\left(${zb.tex()}\\right)^{${n}}`,
      answer: { kind: 'complex', target: res, form: 'binomial' },
      answerTex: res.tex(),
      hints: ['Primero pasa la base a forma polar.', 'Eleva el módulo a la $n$ y multiplica el argumento por $n$; luego reduce el ángulo.'],
      steps,
    };
  },
};

// ===================== 6. Raíces n-ésimas =====================
export const nthRoots: Generator = {
  id: 'c-roots', topic: 'complex', title: 'Raíces n-ésimas',
  description: 'Todas las raíces de un complejo (fórmula de De Moivre).',
  generate(r, d, seed) {
    const n = d === 1 ? r.pick([2, 3, 4]) : d === 2 ? r.pick([3, 4, 6]) : r.pick([4, 5, 6]);
    const s = d === 1 ? r.pick([1, 2, 3]) : r.pick([1, 2]);
    const phiK = d === 1 ? r.pick([0, 6, 12, 18]) : r.pick([0, 6, 12, 18, 3, 9, 15, 21, 4, 8, 16, 20, 2, 10, 14, 22]); // en π/12
    const phi = Q.of(phiK, 12);
    const R = Surd.rat(s ** n);
    // w exacto cuando es posible (para φ múltiplo de π/4 con R entero hay √2): construimos w = R cis φ
    const w = fromPolar(R, phi)!;
    const rr = Surd.rat(s);
    const ts = Array.from({ length: n }, (_, k) => norm02(phi.add(Q.of(2 * k)).div(Q.of(n))));
    const steps: Step[] = [];
    const disp = d === 3 && r.bool() ? `z^{${n}} ${coefTerm(w.neg(), '')} = 0` : `z^{${n}} = ${w.tex()}`;
    if (disp.endsWith('= 0')) steps.push({ text: 'Despejamos:', math: `z^{${n}} = ${w.tex()}` });
    const pol = toPolarSteps(w, 'w');
    steps.push(...pol.steps);
    const phiP = pol.t;
    steps.push({ text: `Por De Moivre, las ${n} raíces tienen módulo $\\sqrt[${n}]{${R.tex()}} = ${rr.tex()}$ y argumentos`, math: `\\theta_k = \\dfrac{${angleTex(phiP)} + 2k\\pi}{${n}}, \\qquad k = 0, 1, \\dots, ${n - 1}` });
    const rows = ts.map((t, k) => {
      const zk = fromPolar(rr, t);
      return `z_{${k}} &= ${expTex(rr, t)}${zk ? ` = ${zk.tex()}` : ''}`;
    });
    steps.push({ text: 'Las raíces (argumentos en $[0, 2\\pi)$):', math: `\\begin{aligned}${rows.join(' \\\\ ')}\\end{aligned}` });
    steps.push({ text: 'Geométricamente forman un polígono regular de ' + n + ' lados inscrito en la circunferencia de radio ' + s + '.' });
    return {
      ...base(this.id, seed, d),
      prompt: `Encuentra todas las soluciones de la ecuación. Da el **módulo común** $r$ y la **lista de los ${n} argumentos** separados por comas (cualquier representante módulo $2\\pi$):`,
      display: disp,
      answer: { kind: 'roots', r: rr, ts },
      answerTex: `r = ${rr.tex()},\\quad \\theta \\in \\left\\{${ts.map(angleTex).join(',\\ ')}\\right\\}`,
      hints: ['Escribe el lado derecho en forma polar $R\\,e^{i\\varphi}$.', `Las raíces son $\\sqrt[n]{R}\\,e^{i(\\varphi + 2k\\pi)/n}$ con $k=0,\\dots,n-1$.`],
      steps,
    };
  },
};

// ===================== 7. Ecuaciones =====================
export const equations: Generator = {
  id: 'c-eq', topic: 'complex', title: 'Ecuaciones en ℂ',
  description: 'Lineales y cuadráticas con soluciones complejas.',
  generate(r, d, seed) {
    if (d === 1) {
      // z² + bz + c = 0 con raíces p ± qi
      const p = r.int(-5, 5), q = r.int(1, 5);
      const b = -2 * p, c = p * p + q * q;
      const disc = b * b - 4 * c;
      const poly = `z^2 ${b === 0 ? '' : b > 0 ? `+ ${b === 1 ? '' : b}z` : `- ${b === -1 ? '' : -b}z`} + ${c} = 0`;
      const z1 = CS.of(p, q), z2 = CS.of(p, -q);
      return {
        ...base(this.id, seed, d), prompt: 'Resuelve en $\\mathbb{C}$ (escribe las soluciones separadas por coma, o usa $\\pm$):', display: poly,
        answer: { kind: 'complexList', targets: [z1, z2], form: 'binomial' },
        answerTex: `z = ${p === 0 ? '' : p} \\pm ${q === 1 ? '' : q}i`,
        hints: ['Usa la fórmula general $z = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}$.', 'Si $\\Delta < 0$, entonces $\\sqrt{\\Delta} = i\\sqrt{|\\Delta|}$.'],
        steps: [
          { text: 'Calculamos el discriminante:', math: `\\Delta = b^2 - 4ac = ${b < 0 ? `(${b})` : b}^2 - 4(1)(${c}) = ${disc}` },
          { text: 'Como $\\Delta < 0$, su raíz es imaginaria:', math: `\\sqrt{${disc}} = i\\sqrt{${-disc}} = ${2 * q}i` },
          { text: 'Fórmula general:', math: `z = \\dfrac{${-b} \\pm ${2 * q}i}{2} = ${p === 0 ? '' : p} \\pm ${q === 1 ? '' : q}i` },
          { text: 'Soluciones (son conjugadas, como siempre que los coeficientes son reales):', math: `z_1 = ${z1.tex()}, \\qquad z_2 = ${z2.tex()}` },
        ],
      };
    }
    if (d === 2) {
      // (a)z + b = c
      const z = gz(r, 4, false); const a = gz(r, 3); const b = gz(r, 5, false);
      const c = a.mul(z).add(b);
      const diff = c.sub(b);
      const { steps: divSteps } = reduceSteps({ op: 'div', a: lit(diff), b: lit(a) });
      return {
        ...base(this.id, seed, d), prompt: 'Resuelve para $z$ y expresa en forma binómica:',
        display: `${a.texParen()}\\,z ${b.isZero() ? '' : `+ ${b.texParen()}`} = ${c.tex()}`,
        answer: { kind: 'complex', target: z, form: 'binomial' }, answerTex: `z = ${z.tex()}`,
        hints: ['Despeja $z$ como en una ecuación lineal real.', 'Al final tendrás que dividir entre un complejo: usa el conjugado.'],
        steps: [
          { text: 'Pasamos el término independiente restando:', math: `${a.texParen()}\\,z = ${c.tex()} - ${b.texParen()} = ${diff.tex()}` },
          { text: 'Despejamos $z$:', math: `z = \\dfrac{${diff.tex()}}{${a.tex()}}` },
          ...divSteps,
          { text: 'Solución:', math: `z = ${z.tex()}` },
        ],
      };
    }
    // d=3: cuadrática con coeficientes complejos, raíces enteras gaussianas
    let z1 = gz(r, 3, false), z2 = gz(r, 3, false);
    while (z1.eq(z2) || (z1.im.isZero() && z2.im.isZero())) z2 = gz(r, 3);
    const B = z1.add(z2).neg(), Cc = z1.mul(z2);
    const disc = B.mul(B).sub(Cc.scale(Q.of(4)));
    const root = z1.sub(z2); // √Δ = ±(z1−z2)
    const sr = root.re.sign() < 0 || (root.re.isZero() && root.im.sign() < 0) ? root.neg() : root;
    const x = sr.re, y = sr.im;
    const poly = `z^2 ${coefTerm(B, 'z')} ${coefTerm(Cc, '')} = 0`;
    const mag = modulus(disc)!;
    return {
      ...base(this.id, seed, d), prompt: 'Resuelve en $\\mathbb{C}$ (soluciones separadas por coma):', display: poly,
      answer: { kind: 'complexList', targets: [z1, z2], form: 'binomial' },
      answerTex: `z_1 = ${z1.tex()},\\quad z_2 = ${z2.tex()}`,
      hints: ['La fórmula general funciona igual con coeficientes complejos.', 'Para $\\sqrt{\\Delta}$ plantea $(x+yi)^2 = \\Delta$: $x^2-y^2 = \\operatorname{Re}\\Delta$, $2xy = \\operatorname{Im}\\Delta$, $x^2+y^2 = |\\Delta|$.'],
      steps: [
        { text: 'Discriminante:', math: `\\Delta = b^2 - 4ac = ${B.texParen()}^2 - 4${Cc.texParen()} = ${disc.tex()}` },
        { text: 'Buscamos $x+yi$ con $(x+yi)^2 = \\Delta$. Igualando partes y usando el módulo:', math: `\\begin{cases} x^2 - y^2 = ${disc.re.tex()} \\\\ 2xy = ${disc.im.tex()} \\\\ x^2 + y^2 = |\\Delta| = ${mag.tex()} \\end{cases}` },
        { text: 'Sumando y restando las ecuaciones 1 y 3:', math: `x^2 = ${x.mul(x).tex()},\\quad y^2 = ${y.mul(y).tex()} \\;\\Rightarrow\\; \\sqrt{\\Delta} = \\pm\\left(${sr.tex()}\\right)` },
        { text: 'Fórmula general:', math: `z = \\dfrac{${B.neg().texParen()} \\pm \\left(${sr.tex()}\\right)}{2}` },
        { text: 'Soluciones:', math: `z_1 = ${z1.tex()}, \\qquad z_2 = ${z2.tex()}` },
      ],
    };
  },
};

export const complexGenerators: Generator[] = [opsBinomial, division, powersOfI, polarForm, deMoivre, nthRoots, equations];
