// Calculadora: evaluación exacta (racionales, radicales, complejos, múltiplos de π) con valor numérico.
import { Q, bgcd } from '../numbers/rational';
import { Surd } from '../numbers/surd';
import { CS, argExact, cos12, modulus, sin12 } from '../complex/complex';
import { parseStatement, type CNode } from './parse';
import {
  CalcError, add, approx, asInt, asQ, asSurd, ccos, cdiv, clog, csDiv, csin, div, exact, isRealNum, mul, neg,
  ofInt, ofPi, ofQ, ofSurd, pow, qNum, type Num, type Val, type Vec,
} from './value';

export type AngleMode = 'deg' | 'rad';

export interface CalcEnv {
  angle: AngleMode;
  vars: ReadonlyMap<string, Val>;
  ans?: Val;
}

export interface Evaluated { value: Val; assign?: string; notes: string[] }

const isVec = (v: Val): v is Vec => v.kind === 'vec';
const vec = (items: Num[]): Vec => ({ kind: 'vec', items });

function scalar(v: Val, what: string): Num {
  if (isVec(v)) throw new CalcError(`${what} no se aplica a vectores ni a puntos.`);
  return v;
}

function decimalQ(s: string): Q {
  const [int, frac = ''] = s.split('.');
  return new Q(BigInt((int || '0') + frac), 10n ** BigInt(frac.length));
}

const FACT_MAX = 3000n;
function factorial(n: bigint): bigint { let r = 1n; for (let k = 2n; k <= n; k++) r *= k; return r; }

/** Ángulo θ = t·π exacto según el modo (o null). */
function anglePi(v: Num, mode: AngleMode): Q | null {
  if (mode === 'rad') return v.pi ?? (v.ex?.isZero() ? Q.ZERO : null);
  const q = asQ(v);
  return q ? q.div(Q.of(180)) : null;
}
function angleRad(v: Num, mode: AngleMode): number {
  if (!isRealNum(v)) {
    if (mode === 'deg') throw new CalcError('Con ángulos complejos usa el modo RAD.');
    return NaN;
  }
  return mode === 'rad' ? v.n.re : v.n.re * Math.PI / 180;
}
/** Ángulo θ (en radianes) como resultado, en la unidad del modo; exacto si θ = kπ/12. */
function angleOut(theta: number, mode: AngleMode, exactK: number | null): Num {
  if (exactK !== null) return mode === 'rad' ? ofPi(Q.of(exactK, 12)) : ofInt(15 * exactK);
  return approx(mode === 'rad' ? theta : theta * 180 / Math.PI);
}
const k12 = (theta: number): number | null => {
  const x = theta / (Math.PI / 12), k = Math.round(x);
  return Math.abs(x - k) < 1e-9 ? k : null;
};

/** Avisos de modo: π en DEG, o un ángulo «de grados» (30, 45, 90…) en RAD. */
function modeNote(v: Num, mode: AngleMode, note?: (s: string) => void) {
  if (!note) return;
  if (mode === 'deg' && v.pi) note('Estás en modo DEG: un ángulo con π se toma en grados (π/6 serían 0.52°). Para radianes cambia a RAD.');
  const q = mode === 'rad' ? asQ(v) : null;
  if (q && q.isInt() && q.n !== 0n && q.n % 15n === 0n) note(`Estás en modo RAD: ${q.n} se toma en radianes. Para grados escribe ${q.n}° o cambia a DEG.`);
}

function trig(f: 'sin' | 'cos' | 'tan', v: Num, mode: AngleMode, note?: (s: string) => void): Num {
  modeNote(v, mode, note);
  const t = anglePi(v, mode);
  if (t) {
    const k12x = t.mul(Q.of(12));
    if (k12x.isInt()) {
      const k = Number(k12x.n % 24n);
      const s = sin12(k), c = cos12(k);
      if (f === 'sin') return ofSurd(s);
      if (f === 'cos') return ofSurd(c);
      if (c.isZero()) throw new CalcError(`La tangente no está definida en ${mode === 'deg' ? `${t.mul(Q.of(180))}°` : 'ese ángulo'} (el coseno vale 0).`);
      const z = csDiv(new CS(s, Surd.ZERO), new CS(c, Surd.ZERO));
      if (z) return exact(z);
    }
  }
  if (!isRealNum(v)) {
    angleRad(v, mode);
    const z = v.n, s = csin(z), c = ccos(z);
    const r = f === 'sin' ? s : f === 'cos' ? c : cdiv(s, c);
    return approx(r.re, r.im);
  }
  const x = angleRad(v, mode);
  const r = f === 'sin' ? Math.sin(x) : f === 'cos' ? Math.cos(x) : Math.tan(x);
  if (f === 'tan' && Math.abs(Math.cos(x)) < 1e-15) throw new CalcError('La tangente no está definida en ese ángulo (el coseno vale 0).');
  return approx(r);
}

function invTrig(f: 'asin' | 'acos' | 'atan', v: Num, mode: AngleMode): Num {
  if (!isRealNum(v)) throw new CalcError(`${f === 'asin' ? 'arcsen' : f === 'acos' ? 'arccos' : 'arctan'} solo se calcula para números reales.`);
  const x = v.n.re;
  if (f !== 'atan' && Math.abs(x) > 1 + 1e-12) throw new CalcError(`${f === 'asin' ? 'arcsen' : 'arccos'}(x) solo existe para −1 ≤ x ≤ 1.`);
  const theta = f === 'asin' ? Math.asin(Math.max(-1, Math.min(1, x))) : f === 'acos' ? Math.acos(Math.max(-1, Math.min(1, x))) : Math.atan(x);
  const k = k12(theta), s = asSurd(v);
  let ok: number | null = null;
  if (k !== null && s) {
    const fwd = f === 'asin' ? sin12(k) : f === 'acos' ? cos12(k) : (cos12(k).isZero() ? null : (() => { const z = csDiv(new CS(sin12(k), Surd.ZERO), new CS(cos12(k), Surd.ZERO)); return z?.re ?? null; })());
    if (fwd && fwd.eq(s)) ok = k;
  }
  return angleOut(theta, mode, ok);
}

function logExact(base: Q, x: Q): Q | null {
  if (base.sign() <= 0 || x.sign() <= 0 || base.isOne()) return null;
  const r = Math.log(qNum(x)) / Math.log(qNum(base));
  if (!isFinite(r)) return null;
  for (let q = 1; q <= 12; q++) {
    const p = Math.round(r * q);
    if (Math.abs(r * q - p) > 1e-9 || Math.abs(p) > 4000) continue;
    // base^p = x^q
    const lhs = base.pow(p), rhs = x.pow(q);
    if (lhs.eq(rhs)) return Q.of(p, q);
  }
  return null;
}

function absNum(v: Num): Num {
  if (v.ex) {
    if (v.ex.im.isZero()) return v.ex.re.sign() < 0 ? neg(v) : v;
    const m = modulus(v.ex); if (m) return ofSurd(m);
    return pow(ofSurd(v.ex.norm2()), ofQ(Q.of(1, 2)));
  }
  if (v.pi) return ofPi(v.pi.abs());
  return approx(Math.hypot(v.n.re, v.n.im));
}

function intArg(v: Val, what: string): bigint {
  const n = scalar(v, what);
  const k = asInt(n);
  if (k === null) {
    if (isRealNum(n) && Number.isInteger(n.n.re) && Math.abs(n.n.re) < 2 ** 53) return BigInt(n.n.re);
    throw new CalcError(`${what} solo se calcula con números enteros.`);
  }
  return k;
}

// ── Vectores ─────────────────────────────────────────────────────────────────
function vecOp(op: '+' | '-', a: Vec, b: Vec): Vec {
  if (a.items.length !== b.items.length) throw new CalcError(`No se pueden ${op === '+' ? 'sumar' : 'restar'} vectores o puntos de ${a.items.length} y ${b.items.length} coordenadas.`);
  return vec(a.items.map((x, i) => add(x, b.items[i], op === '-')));
}
function dotV(a: Vec, b: Vec): Num {
  if (a.items.length !== b.items.length) throw new CalcError(`El producto punto necesita vectores con el mismo número de componentes (${a.items.length} y ${b.items.length}).`);
  return a.items.reduce((s, x, i) => add(s, mul(x, b.items[i])), ofInt(0));
}
function crossV(a: Vec, b: Vec): Vec {
  const e = (v: Vec) => { if (v.items.length === 2) return [...v.items, ofInt(0)]; if (v.items.length === 3) return v.items; throw new CalcError('El producto cruz es de vectores del espacio (3 componentes) o del plano (2).'); };
  const [a1, a2, a3] = e(a), [b1, b2, b3] = e(b);
  const d = (p: Num, q: Num, r: Num, s: Num) => add(mul(p, q), mul(r, s), true);
  return vec([d(a2, b3, a3, b2), d(a3, b1, a1, b3), d(a1, b2, a2, b1)]);
}
const normV = (a: Vec): Num => pow(dotV(a, a), ofQ(Q.of(1, 2)));
const asVecArg = (v: Val, what: string): Vec => { if (!isVec(v)) throw new CalcError(`${what} se aplica a vectores o puntos: escribe las coordenadas entre paréntesis, como (1, 2, 3).`); return v; };

// ── Evaluación ───────────────────────────────────────────────────────────────

export function evaluateNode(node: CNode, env: CalcEnv, notes: string[] = []): Val {
  const note = (s: string) => { if (!notes.includes(s)) notes.push(s); };
  const ev = (n: CNode): Val => evaluateNode(n, env, notes);
  const evN = (n: CNode, what: string): Num => scalar(ev(n), what);
  switch (node.k) {
    case 'num': return ofQ(decimalQ(node.s));
    case 'name': {
      if (node.n === 'pi') return ofPi(Q.ONE);
      if (node.n === 'e') return approx(Math.E);
      if (node.n === 'i') return exact(CS.I);
      if (node.n === 'ans') { if (!env.ans) throw new CalcError('Todavía no hay un resultado anterior (ans).'); return env.ans; }
      const v = env.vars.get(node.n);
      if (!v && /^e\d+$/.test(node.n)) throw new CalcError(`Para una potencia de 10 escribe 10^${node.n.slice(1)} (por ejemplo, 3*10^${node.n.slice(1)}).`);
      if (!v) throw new CalcError(`«${node.n}» no está definida. Puedes definirla con «${node.n} = …».`);
      return v;
    }
    case 'neg': { const v = ev(node.a); return isVec(v) ? vec(v.items.map(neg)) : neg(v); }
    case 'tuple': {
      if (node.items.length > 3) throw new CalcError('Los puntos y vectores tienen 2 o 3 coordenadas.');
      return vec(node.items.map(n => evN(n, 'Una coordenada')));
    }
    case 'abs': { const v = ev(node.a); return isVec(v) ? normV(v) : absNum(v); }
    case 'fact': {
      const k = intArg(ev(node.a), 'El factorial');
      if (k < 0n) throw new CalcError('El factorial solo existe para enteros no negativos.');
      if (k > FACT_MAX) throw new CalcError(`El factorial es demasiado grande (máximo ${FACT_MAX}!).`);
      return ofQ(new Q(factorial(k)));
    }
    case 'deg': {
      const v = evN(node.a, 'El símbolo de grados');
      return env.angle === 'deg' ? v : mul(v, ofPi(Q.of(1, 180)));
    }
    case 'bin': {
      const a = ev(node.a), b = ev(node.b);
      if (node.op === 'dot') {
        if (isVec(a) && isVec(b)) return dotV(a, b);
        if (isVec(a) || isVec(b)) return mulVal(a, b);
        return mul(a as Num, b as Num);
      }
      if (node.op === 'cross') return crossV(asVecArg(a, 'El producto cruz'), asVecArg(b, 'El producto cruz'));
      switch (node.op) {
        case '+': case '-':
          if (isVec(a) && isVec(b)) return vecOp(node.op, a, b);
          if (isVec(a) || isVec(b)) throw new CalcError(`No se puede ${node.op === '+' ? 'sumar' : 'restar'} un número y un vector.`);
          return add(a, b, node.op === '-');
        case '*': return mulVal(a, b);
        case '/':
          if (isVec(b)) throw new CalcError('No se puede dividir entre un vector.');
          if (isVec(a)) return vec(a.items.map(x => div(x, b)));
          return div(a, b);
        case '^': {
          const x = scalar(a, 'La potencia'), y = scalar(b, 'Un exponente');
          if (x.ex?.isZero() && y.ex?.isZero()) throw new CalcError('0⁰ no está definido.');
          const r = pow(x, y);
          if (!isRealNum(r) && isRealNum(x) && isRealNum(y)) note('El resultado es complejo (raíz par de un número negativo).');
          return r;
        }
      }
      break;
    }
    case 'call': return callFn(node.f, node.args, env, ev, evN, note);
  }
  throw new CalcError('No se pudo evaluar.');
}

function mulVal(a: Val, b: Val): Val {
  if (isVec(a) && isVec(b)) throw new CalcError('Para multiplicar vectores usa · (producto punto: u·v) o cruz(u, v).');
  if (isVec(a)) return vec(a.items.map(x => mul(x, b as Num)));
  if (isVec(b)) return vec(b.items.map(x => mul(a, x)));
  return mul(a, b);
}

function callFn(f: string, args: CNode[], env: CalcEnv, ev: (n: CNode) => Val, evN: (n: CNode, w: string) => Num, note: (s: string) => void): Val {
  const mode = env.angle;
  const a0 = () => evN(args[0], NAME[f] ?? f);
  switch (f) {
    case 'sin': case 'cos': case 'tan': return trig(f, a0(), mode, note);
    case 'sec': case 'csc': case 'cot': {
      const base = trig(f === 'sec' ? 'cos' : f === 'csc' ? 'sin' : 'tan', a0(), mode, note);
      if (base.ex?.isZero() || Math.abs(base.n.re) < 1e-15 && !base.n.im) throw new CalcError(`${NAME[f]} no está definida en ese ángulo.`);
      return div(ofInt(1), base);
    }
    case 'asin': case 'acos': return invTrig(f, a0(), mode);
    case 'atan': {
      if (args.length === 1) return invTrig('atan', a0(), mode);
      const y = evN(args[0], 'arctan'), x = evN(args[1], 'arctan');
      if (!isRealNum(x) || !isRealNum(y)) throw new CalcError('arctan(y, x) se calcula con números reales.');
      if (x.ex && y.ex) { const t = argExact(new CS(x.ex.re, y.ex.re)); if (t) return mode === 'rad' ? ofPi(t) : ofQ(t.mul(Q.of(180))); }
      return angleOut(Math.atan2(y.n.re, x.n.re), mode, null);
    }
    case 'sinh': case 'cosh': case 'tanh': {
      const v = a0(); if (!isRealNum(v)) throw new CalcError(`${f} se calcula con números reales.`);
      if (v.ex?.isZero()) return ofInt(f === 'cosh' ? 1 : 0);
      return approx(Math[f](v.n.re));
    }
    case 'sqrt': {
      if (args.length === 2) return callFn('root', args, env, ev, evN, note);
      const v = a0();
      const r = pow(v, ofQ(Q.of(1, 2)));
      if (!isRealNum(r) && isRealNum(v)) note('La raíz cuadrada de un número negativo es imaginaria: √(−a) = i√a.');
      return r;
    }
    case 'cbrt': return pow(a0(), ofQ(Q.of(1, 3)));
    case 'root': {
      const x = evN(args[0], 'La raíz'), n = intArg(ev(args[1]), 'El índice de la raíz');
      if (n < 1n || n > 64n) throw new CalcError('El índice de la raíz es un entero de 1 a 64.');
      const r = pow(x, ofQ(new Q(1n, n)));
      if (!isRealNum(r) && isRealNum(x)) note('La raíz de índice par de un número negativo no es real; se muestra la raíz principal compleja.');
      return r;
    }
    case 'exp': {
      const v = a0();
      if (v.ex?.isZero()) return ofInt(1);
      return pow(approx(Math.E), v);
    }
    case 'ln': case 'log': {
      let base: Num | null = null, x: Num;
      if (args.length === 2) { base = evN(args[0], 'La base del logaritmo'); x = evN(args[1], 'El logaritmo'); }
      else x = a0();
      if (x.ex?.isZero() || (x.n.re === 0 && x.n.im === 0)) throw new CalcError('El logaritmo de 0 no existe.');
      if (f === 'log' && !base) base = ofInt(10);
      const qx = asQ(x);
      if (qx?.isOne()) return ofInt(0);
      if (base) {
        const qb = asQ(base);
        if (qb && (qb.sign() <= 0 || qb.isOne())) throw new CalcError('La base del logaritmo debe ser positiva y distinta de 1.');
        if (qb && qx) { const e = logExact(qb, qx); if (e) return ofQ(e); }
      }
      if (!isRealNum(x) || x.n.re < 0) {
        note('El logaritmo de un número negativo o complejo es complejo (rama principal).');
        const l = clog(x.n);
        const d = base ? clog(base.n) : { re: 1, im: 0 };
        const r = cdiv(l, d);
        return approx(r.re, r.im);
      }
      const l = Math.log(x.n.re);
      return approx(base ? l / Math.log(base.n.re) : l);
    }
    case 'abs': { const v = ev(args[0]); return isVec(v) ? normV(v) : absNum(v); }
    case 'floor': case 'ceil': case 'round': case 'sgn': {
      const v = a0();
      if (!isRealNum(v)) throw new CalcError(`${NAME[f]} se calcula con números reales.`);
      const q = asQ(v);
      if (f === 'sgn') return ofInt(q ? q.sign() : Math.sign(v.n.re));
      if (f === 'round' && args.length === 2) {
        const d = intArg(ev(args[1]), 'El número de decimales');
        if (d < 0n || d > 15n) throw new CalcError('Redondea a entre 0 y 15 decimales.');
        const p = 10n ** d;
        if (q) { const s = q.mul(new Q(p)); const r = roundHalfAway(s); return ofQ(new Q(r, p)); }
        return ofQ(new Q(BigInt(Math.round(Math.abs(v.n.re) * Number(p))) * (v.n.re < 0 ? -1n : 1n), p));
      }
      if (q) return ofQ(new Q(f === 'floor' ? q.floor() : f === 'ceil' ? -q.neg().floor() : roundHalfAway(q)));
      const x = v.n.re;
      return ofInt(BigInt(f === 'floor' ? Math.floor(x) : f === 'ceil' ? Math.ceil(x) : Math.sign(x) * Math.round(Math.abs(x))));
    }
    case 'mod': {
      const a = evN(args[0], 'mod'), b = evN(args[1], 'mod');
      const qa = asQ(a), qb = asQ(b);
      if (b.ex?.isZero() || b.n.re === 0 && b.n.im === 0) throw new CalcError('mod(a, 0) no está definido: no se divide entre 0.');
      if (qa && qb) return ofQ(qa.sub(qb.mul(new Q(qa.div(qb).floor()))));
      if (!isRealNum(a) || !isRealNum(b)) throw new CalcError('mod se calcula con números reales.');
      return approx(a.n.re - b.n.re * Math.floor(a.n.re / b.n.re));
    }
    case 'gcd': case 'lcm': {
      const ks = args.map(n => intArg(ev(n), f === 'gcd' ? 'El mcd' : 'El mcm'));
      if (f === 'gcd') return ofQ(new Q(ks.reduce((g, k) => bgcd(g, k), 0n)));
      if (ks.some(k => k === 0n)) return ofInt(0);
      return ofQ(new Q(ks.reduce((l, k) => { const a = l < 0n ? -l : l, b = k < 0n ? -k : k; return a / bgcd(a, b) * b; }, 1n)));
    }
    case 'nCr': case 'nPr': {
      const n = intArg(ev(args[0]), f === 'nCr' ? 'Las combinaciones' : 'Las permutaciones');
      const r = intArg(ev(args[1]), f === 'nCr' ? 'Las combinaciones' : 'Las permutaciones');
      if (n < 0n || r < 0n) throw new CalcError(`${f === 'nCr' ? 'C(n, r)' : 'P(n, r)'} se calcula con n y r enteros no negativos.`);
      if (r > n) return ofInt(0);
      const k = f === 'nCr' && r > n - r ? n - r : r;
      if (k > 20000n) throw new CalcError('El resultado es demasiado grande.');
      let num = 1n; for (let j = 0n; j < k; j++) num *= n - j;
      return ofQ(new Q(f === 'nCr' ? num / factorial(k) : num));
    }
    case 'fact': return evaluateNode({ k: 'fact', a: args[0] }, env);
    case 're': case 'im': case 'conj': {
      const v = a0();
      if (f === 'conj') return v.ex ? exact(v.ex.conj()) : v.pi ? v : approx(v.n.re, -v.n.im);
      if (v.ex) return ofSurd(f === 're' ? v.ex.re : v.ex.im);
      if (v.pi) return f === 're' ? v : ofInt(0);
      return approx(f === 're' ? v.n.re : v.n.im);
    }
    case 'arg': {
      const v = a0();
      if (v.ex?.isZero() || (v.n.re === 0 && v.n.im === 0)) throw new CalcError('El argumento de 0 no está definido.');
      if (v.ex) { const t = argExact(v.ex); if (t) return mode === 'rad' ? ofPi(t) : ofQ(t.mul(Q.of(180))); }
      return angleOut(Math.atan2(v.n.im, v.n.re), mode, null);
    }
    case 'dot': return dotV(asVecArg(ev(args[0]), 'El producto punto'), asVecArg(ev(args[1]), 'El producto punto'));
    case 'cross': return crossV(asVecArg(ev(args[0]), 'El producto cruz'), asVecArg(ev(args[1]), 'El producto cruz'));
    case 'norm': { const v = ev(args[0]); return isVec(v) ? normV(v) : absNum(v); }
    case 'unit': {
      const v = asVecArg(ev(args[0]), 'El vector unitario'); const n = normV(v);
      if (n.ex?.isZero()) throw new CalcError('El vector cero no tiene vector unitario.');
      return vec(v.items.map(x => div(x, n)));
    }
    case 'angle': {
      const u = asVecArg(ev(args[0]), 'El ángulo entre vectores'), w = asVecArg(ev(args[1]), 'El ángulo entre vectores');
      const nu = normV(u), nw = normV(w);
      if (nu.ex?.isZero() || nw.ex?.isZero()) throw new CalcError('El ángulo con el vector cero no está definido.');
      const c = div(dotV(u, w), mul(nu, nw));
      const cl = c.ex ? c : approx(Math.max(-1, Math.min(1, c.n.re)));
      return invTrig('acos', cl, mode);
    }
    case 'dist': return normV(vecOp('-', asVecArg(ev(args[0]), 'La distancia'), asVecArg(ev(args[1]), 'La distancia')));
    case 'proj': {
      const u = asVecArg(ev(args[0]), 'La proyección'), w = asVecArg(ev(args[1]), 'La proyección');
      const ww = dotV(w, w); if (ww.ex?.isZero()) throw new CalcError('No se proyecta sobre el vector cero.');
      const k = div(dotV(u, w), ww);
      return vec(w.items.map(x => mul(k, x)));
    }
    case 'mid': { const s = vecOp('+', asVecArg(ev(args[0]), 'El punto medio'), asVecArg(ev(args[1]), 'El punto medio')); return vec(s.items.map(x => div(x, ofInt(2)))); }
    case 'deg': {   // radianes → grados
      const v = a0();
      if (v.pi) return ofQ(v.pi.mul(Q.of(180)));
      if (!isRealNum(v)) throw new CalcError('grados(x) convierte un ángulo real.');
      return v.ex?.isZero() ? ofInt(0) : approx(v.n.re * 180 / Math.PI);
    }
    case 'rad': {   // grados → radianes
      const v = a0(); const q = asQ(v);
      if (q) return ofPi(q.div(Q.of(180)));
      if (!isRealNum(v)) throw new CalcError('radianes(x) convierte un ángulo real.');
      return approx(v.n.re * Math.PI / 180);
    }
  }
  throw new CalcError(`No se conoce la función ${f}.`);
}

function roundHalfAway(q: Q): bigint {
  const a = q.abs(); const f = a.floor(); const r = a.sub(new Q(f));
  const up = r.cmp(Q.of(1, 2)) >= 0 ? f + 1n : f;
  return q.sign() < 0 ? -up : up;
}

/** Nombre en español de cada función (para los mensajes). */
export const NAME: Record<string, string> = {
  sin: 'sen', cos: 'cos', tan: 'tan', sec: 'sec', csc: 'csc', cot: 'cot', asin: 'arcsen', acos: 'arccos', atan: 'arctan',
  sqrt: 'La raíz', cbrt: 'La raíz cúbica', exp: 'exp', ln: 'ln', log: 'log', abs: 'El valor absoluto',
  floor: 'piso', ceil: 'techo', round: 'redondear', sgn: 'signo', re: 'Re', im: 'Im', conj: 'El conjugado', arg: 'El argumento',
  deg: 'grados', rad: 'radianes',
};

/** Evalúa una línea de la calculadora. Lanza CalcError con un mensaje en español. */
export function evaluateLine(src: string, env: CalcEnv): Evaluated {
  const st = parseStatement(src, new Set(env.vars.keys()));
  const notes: string[] = [];
  const value = evaluateNode(st.expr, env, notes);
  const nums = value.kind === 'vec' ? value.items : [value];
  if (nums.some(n => !isFinite(n.n.re) || !isFinite(n.n.im))) throw new CalcError('El resultado no es un número finito.');
  return { value, assign: st.assign, notes };
}

