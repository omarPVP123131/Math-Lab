// Árbol de expresiones complejas para generar ejercicios y reducirlos paso a paso.
import { CS } from '../../../core/complex/complex';
import { Q } from '../../../core/numbers/rational';
import { Surd } from '../../../core/numbers/surd';
import { Step } from '../../types';

export type CE =
  | { op: 'lit'; z: CS }
  | { op: 'add' | 'sub' | 'mul' | 'div'; a: CE; b: CE }
  | { op: 'conj'; a: CE }
  | { op: 'pow'; a: CE; n: number };

export const L = (re: number, im: number): CE => ({ op: 'lit', z: CS.of(re, im) });
export const lit = (z: CS): CE => ({ op: 'lit', z });

const isLit = (e: CE): e is { op: 'lit'; z: CS } => e.op === 'lit';

export function ceTex(e: CE, ctx: 'top' | 'mul' | 'pow' | 'addR' = 'top'): string {
  switch (e.op) {
    case 'lit': {
      const t = e.z.tex();
      const re = e.z.re, im = e.z.im;
      const twoTerms = !re.isZero() && !im.isZero();
      const negative = (im.isZero() && re.sign() < 0) || (re.isZero() && im.sign() < 0);
      if (ctx === 'pow') return (twoTerms || negative || (re.isZero() && !im.isZero() && !(im.rational()?.isOne()))) ? `\\left(${t}\\right)` : t;
      if (ctx === 'mul') return (twoTerms || negative) ? `\\left(${t}\\right)` : t;
      if (ctx === 'addR') return (negative || twoTerms) ? `\\left(${t}\\right)` : t;
      return t;
    }
    case 'add': return wrap(`${ceTex(e.a, 'top')} + ${ceTex(e.b, 'addR')}`, ctx);
    case 'sub': return wrap(`${ceTex(e.a, 'top')} - ${ceTex(e.b, 'addR')}`, ctx);
    case 'mul': return wrapMul(`${ceTex(e.a, 'mul')}${ceTex(e.b, 'mul')}`, ctx);
    case 'div': return wrapMul(`\\dfrac{${ceTex(e.a)}}{${ceTex(e.b)}}`, ctx === 'pow' ? 'pow' : 'top');
    case 'conj': return `\\overline{${ceTex(e.a)}}`;
    case 'pow': return wrapMul(`${ceTex(e.a, 'pow')}^{${e.n}}`, ctx === 'pow' ? 'pow' : 'top');
  }
}
function wrap(s: string, ctx: string) { return ctx === 'top' ? s : `\\left(${s}\\right)`; }
function wrapMul(s: string, ctx: string) { return ctx === 'pow' ? `\\left(${s}\\right)` : s; }

export function ceEval(e: CE): CS {
  switch (e.op) {
    case 'lit': return e.z;
    case 'add': return ceEval(e.a).add(ceEval(e.b));
    case 'sub': return ceEval(e.a).sub(ceEval(e.b));
    case 'mul': return ceEval(e.a).mul(ceEval(e.b));
    case 'div': { const r = ceEval(e.a).div(ceEval(e.b)); if (!r) throw new Error('div inexacta'); return r; }
    case 'conj': return ceEval(e.a).conj();
    case 'pow': return ceEval(e.a).pow(e.n)!;
  }
}

/** Partes de un literal como texto con paréntesis si son negativas */
const p = (s: Surd) => (s.sign() < 0 || s.isCompound()) ? `\\left(${s.tex()}\\right)` : s.tex();
/** para potencias: también fracciones y radicales entre paréntesis */
const pw = (s: Surd) => (s.sign() < 0 || s.isCompound() || !(s.rational()?.isInt())) ? `\\left(${s.tex()}\\right)` : s.tex();

/** Explicación de una operación elemental entre literales. */
function explain(e: CE): { text: string; math: string; z: CS } {
  const z = ceEval(e);
  switch (e.op) {
    case 'add': case 'sub': {
      const x = (e.a as any).z as CS, y = (e.b as any).z as CS; const s = e.op === 'add' ? '+' : '-';
      return {
        text: e.op === 'add' ? 'Sumamos parte real con parte real e imaginaria con imaginaria.' : 'Restamos parte real con parte real e imaginaria con imaginaria (cuidado con los signos).',
        math: `${ceTex(e)} = \\left(${x.re.tex()} ${s} ${p(y.re)}\\right) + \\left(${x.im.tex()} ${s} ${p(y.im)}\\right)i = ${z.tex()}`,
        z,
      };
    }
    case 'mul': {
      const x = (e.a as any).z as CS, y = (e.b as any).z as CS;
      if (x.im.isZero() || y.im.isZero()) {
        return { text: 'Multiplicamos el escalar por cada parte (distributiva).', math: `${ceTex(e)} = ${z.tex()}`, z };
      }
      const a = x.re, b = x.im, c = y.re, d = y.im;
      if (a.isZero() || c.isZero()) {
        // un factor es imaginario puro: distribuimos sólo dos términos
        const [im, other] = a.isZero() ? [x, y] : [y, x];
        const bb = im.im, cc = other.re, dd = other.im;
        return {
          text: 'Distribuimos el factor imaginario puro y usamos $i^2=-1$.',
          math: `\\begin{aligned}${ceTex(e)} &= ${p(bb)}\\cdot ${p(cc)}\\,i + ${p(bb)}\\cdot ${p(dd)}\\,i^2 \\\\ &= ${p(bb.mul(dd).neg())} + ${p(bb.mul(cc))}\\,i = ${z.tex()}\\end{aligned}`,
          z,
        };
      }
      return {
        text: 'Aplicamos la propiedad distributiva y usamos $i^2=-1$.',
        math: `\\begin{aligned}${ceTex(e)} &= ${p(a)}\\cdot ${p(c)} + ${p(a)}\\cdot ${p(d)}\\,i + ${p(b)}\\cdot ${p(c)}\\,i + ${p(b)}\\cdot ${p(d)}\\,i^2 \\\\ &= \\left(${a.mul(c).tex()} - ${p(b.mul(d))}\\right) + \\left(${a.mul(d).tex()} + ${p(b.mul(c))}\\right)i \\\\ &= ${z.tex()}\\end{aligned}`,
        z,
      };
    }
    case 'div': {
      const x = (e.a as any).z as CS, y = (e.b as any).z as CS;
      if (y.im.isZero()) return { text: 'Dividimos cada parte entre el número real.', math: `${ceTex(e)} = ${z.tex()}`, z };
      const num = x.mul(y.conj()); const den = y.norm2();
      return {
        text: `Multiplicamos numerador y denominador por el conjugado del denominador, $\\overline{${y.tex()}} = ${y.conj().tex()}$. Recuerda que $(a+bi)(a-bi)=a^2+b^2$.`,
        math: `\\begin{aligned}${ceTex(e)} &= \\dfrac{${x.texParen()}${y.conj().texParen()}}{${y.texParen()}${y.conj().texParen()}} = \\dfrac{${num.tex()}}{${p(y.re)}^2 + ${p(y.im)}^2} \\\\ &= \\dfrac{${num.tex()}}{${den.tex()}} = ${z.tex()}\\end{aligned}`,
        z,
      };
    }
    case 'conj': {
      const x = (e.a as any).z as CS;
      return { text: 'El conjugado cambia el signo de la parte imaginaria: $\\overline{a+bi}=a-bi$.', math: `\\overline{${x.tex()}} = ${z.tex()}`, z };
    }
    case 'pow': {
      const x = (e.a as any).z as CS; const n = e.n;
      if (n === 2 && !x.re.isZero() && !x.im.isZero()) {
        const a = x.re, b = x.im;
        return {
          text: 'Usamos el binomio al cuadrado $(a+bi)^2 = a^2 + 2abi + b^2 i^2 = (a^2-b^2) + 2ab\\,i$.',
          math: `${ceTex(e)} = ${pw(a)}^2 + 2\\cdot ${p(a)}\\cdot ${p(b)}\\,i + ${pw(b)}^2i^2 = \\left(${a.mul(a).tex()} - ${b.mul(b).tex()}\\right) + ${p(a.mul(b).scale(Q.of(2)))}i = ${z.tex()}`,
          z,
        };
      }
      if (n === 3 && !x.re.isZero() && !x.im.isZero()) {
        const a = x.re, b = x.im;
        return {
          text: 'Usamos el binomio al cubo $(a+bi)^3 = a^3 + 3a^2(bi) + 3a(bi)^2 + (bi)^3 = (a^3-3ab^2) + (3a^2b - b^3)i$.',
          math: `${ceTex(e)} = \\left(${pw(a)}^3 - 3\\cdot ${p(a)}\\cdot ${pw(b)}^2\\right) + \\left(3\\cdot ${pw(a)}^2\\cdot ${p(b)} - ${pw(b)}^3\\right)i = ${z.tex()}`,
          z,
        };
      }
      return { text: `Calculamos la potencia multiplicando repetidamente (o con la forma polar).`, math: `${ceTex(e)} = ${z.tex()}`, z };
    }
  }
  return { text: '', math: '', z };
}

/** Reduce la expresión una operación a la vez (la más interna/izquierda). */
export function reduceSteps(e: CE): { steps: Step[]; result: CS } {
  const steps: Step[] = [];
  let cur = e;
  let guard = 0;
  while (!isLit(cur) && guard++ < 40) {
    const { tree, info } = reduceOne(cur);
    cur = tree;
    const whole = isLit(cur) ? '' : `\\text{La expresión queda: } ${ceTex(cur)}`;
    steps.push({ text: info.text, math: whole ? `\\begin{gathered}${info.math} \\\\[6pt] ${whole}\\end{gathered}` : info.math });
  }
  return { steps, result: (cur as any).z };
}

function reduceOne(e: CE): { tree: CE; info: { text: string; math: string } } {
  if (e.op === 'lit') throw new Error('nada que reducir');
  const kids: ('a' | 'b')[] = e.op === 'conj' || e.op === 'pow' ? ['a'] : ['a', 'b'];
  for (const k of kids) {
    const child = (e as any)[k] as CE;
    if (!isLit(child)) {
      const r = reduceOne(child);
      return { tree: { ...(e as any), [k]: r.tree }, info: r.info };
    }
  }
  const ex = explain(e);
  return { tree: lit(ex.z), info: { text: ex.text, math: ex.math } };
}
