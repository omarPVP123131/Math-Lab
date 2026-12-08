// Graficadora: cada renglón de la lista se convierte en un objeto (número o deslizador, punto, vector,
// función, ecuación, recta, curva, plano, suma de Riemann…). Los objetos se evalúan de forma perezosa
// (el orden de los renglones no importa) y se dibujan en una ventana del plano o en el cubo del espacio.
// La sintaxis es la de la barra de entrada de GeoGebra, para poder copiar los comandos tal cual.
import { BUILTINS, GraphError, compileXYZ, derivative, evaluate, integrate, namesIn, parseExpr, show, type EvalEnv, type Node, type ParseCtx, type Value } from './expr';
import { BREAK, clipLine, clipSegment, fmt, marchingSquares, planeInCube, roots, sampleCurve, sampleFunction, surfaceSlices } from './sample';

/** Un renglón de la lista. `range`: mínimo, máximo y paso del deslizador; `locked`: no se puede editar ni arrastrar. */
/** `label`: rótulo que se dibuja en lugar del nombre (p. ej. «f′» para una curva definida como g(x)). */
export interface Entry { id: string; text: string; hidden?: boolean; locked?: boolean; color?: number; range?: [number, number, number]; label?: string }

export type Kind =
  | 'number' | 'slider' | 'point' | 'vector' | 'function' | 'line' | 'implicit' | 'segment' | 'ray'
  | 'polygon' | 'polyline' | 'circle' | 'curve' | 'plane' | 'surface' | 'sum' | 'integral' | 'points';

/** Lo que se dibuja, en coordenadas del mundo (2 o 3 componentes). En `path`, [NaN, NaN] corta el trazo. */
export type Drawable =
  | { t: 'path'; pts: number[][]; color: number; fill?: boolean; closed?: boolean; dash?: boolean; thin?: boolean; entry: string; label?: string }
  | { t: 'pt'; p: number[]; color: number; label?: string; entry: string; drag?: string; hollow?: boolean }
  | { t: 'vec'; from: number[]; to: number[]; color: number; label?: string; entry: string };

/** Ventana de dibujo: en el plano [x0, x1, y0, y1]; en el espacio, el cubo [-L, L]³. */
export type Frame = { dim: 2; box: number[]; px: number } | { dim: 3; L: number };

export interface GObj {
  entry: string;
  name: string;
  /** nombre puesto automáticamente (A, B…, f, g…) */
  auto: boolean;
  kind: Kind;
  dim: 2 | 3;
  color: number;
  hidden: boolean;
  locked: boolean;
  /** texto para la lista: el valor calculado («A = (1, 2)», «Integral = 2.67») */
  info?: string;
  /** comandos de GeoGebra que lo reproducen */
  ggb: string[];
  /** punto libre (coordenadas escritas como números): se puede arrastrar */
  free?: boolean;
  slider?: { min: number; max: number; step: number; value: number };
}

export interface Scene {
  objs: GObj[];
  /** error de cada renglón (por id) */
  errors: Map<string, string>;
  /** nombres usados sin definir (la interfaz ofrece crearlos como deslizadores) */
  missing: string[];
  /** 3 si algún objeto es del espacio */
  dim: 2 | 3;
  value(name: string): Value | undefined;
  draw(f: Frame): Drawable[];
  /** comandos para GeoGebra, uno por objeto visible o necesario */
  geogebra(): string[];
}

/** Paleta: índices; la interfaz los traduce a colores con buen contraste. */
export const PALETTE_SIZE = 8;

const RESERVED = new Set(['x', 'y', 'z']);

/** Comandos de dibujo (nombre de GeoGebra y alias en español). */
const COMMANDS: Record<string, string> = {
  Line: 'Line', Recta: 'Line', Segment: 'Segment', Segmento: 'Segment', Ray: 'Ray', Semirrecta: 'Ray',
  Vector: 'Vector', Polygon: 'Polygon', Polígono: 'Polygon', Poligono: 'Polygon', Polyline: 'Polyline', Polilínea: 'Polyline', Polilinea: 'Polyline',
  Circle: 'Circle', Circunferencia: 'Circle', Curve: 'Curve', Curva: 'Curve',
  Plane: 'Plane', Plano: 'Plane', PerpendicularPlane: 'PerpendicularPlane', PlanoPerpendicular: 'PerpendicularPlane',
  Tangent: 'Tangent', Tangente: 'Tangent', Derivative: 'Derivative', Derivada: 'Derivative',
  Integral: 'Integral', IntegralBetween: 'IntegralBetween', IntegralEntre: 'IntegralBetween',
  LeftSum: 'LeftSum', SumaIzquierda: 'LeftSum', RectangleSum: 'RectangleSum', SumaRectángulos: 'RectangleSum', SumaRectangulos: 'RectangleSum',
  LowerSum: 'LowerSum', SumaInferior: 'LowerSum', UpperSum: 'UpperSum', SumaSuperior: 'UpperSum',
  TrapezoidalSum: 'TrapezoidalSum', SumaTrapecios: 'TrapezoidalSum', SumaTrapezoidal: 'TrapezoidalSum',
  Extremum: 'Extremum', Extremo: 'Extremum', Root: 'Root', Raíz: 'Root', Raiz: 'Root', Intersect: 'Intersect', Interseca: 'Intersect',
  Slider: 'Slider', Deslizador: 'Slider',
};

/** Divide «a, b, (c, d)» por las comas del nivel superior. */
function splitArgs(s: string): string[] {
  const out: string[] = []; let depth = 0, cur = '';
  for (const c of s) {
    if (c === '(' || c === '[' || c === '{') depth++;
    if (c === ')' || c === ']' || c === '}') depth--;
    if (c === ',' && depth === 0) { out.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** Posición del «=» del nivel superior (o -1). */
function topEq(s: string): number {
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === '=' && depth === 0 && s[i + 1] !== '=' && s[i - 1] !== '<' && s[i - 1] !== '>' && s[i - 1] !== '!') return i;
  }
  return -1;
}

interface Head { name?: string; arg?: string; rest: string; colon: boolean }

/** Separa el nombre: «A = (1, 2)», «f(x) = x^2», «c: x^2 + y^2 = 9», «y = 2x + 1» (sin nombre). */
function splitHead(text: string): Head {
  const s = text.trim().replace(/;+$/, '');
  const colon = /^([A-Za-z][A-Za-z0-9_]*)\s*:(?!=)\s*(.*)$/s.exec(s);
  if (colon) return { name: colon[1], rest: colon[2], colon: true };
  const fn = /^([A-Za-z][A-Za-z0-9_]*)\s*\(\s*([a-z])\s*\)\s*=(?!=)\s*(.*)$/s.exec(s);
  if (fn && !(fn[1] in COMMANDS) && !(fn[1] in BUILTINS)) return { name: fn[1], arg: fn[2], rest: fn[3], colon: false };
  const def = /^([A-Za-z][A-Za-z0-9_]*)\s*=(?!=)\s*(.*)$/s.exec(s);
  if (def && !RESERVED.has(def[1]) && topEq(def[2]) < 0) return { name: def[1], rest: def[2], colon: false };
  return { rest: s, colon: false };
}

/** ¿El texto es un comando «Nombre(…)» completo? */
function asCommand(rest: string): { cmd: string; args: string[]; raw: string } | null {
  const m = /^([A-Za-zÁÉÍÓÚáéíóú]+)\s*\((.*)\)\s*$/s.exec(rest.trim());
  if (!m || !(m[1] in COMMANDS)) return null;
  // El paréntesis final debe cerrar el del comando.
  let depth = 0;
  const body = m[2];
  for (const c of body) { if (c === '(') depth++; if (c === ')') depth--; if (depth < 0) return null; }
  return { cmd: COMMANDS[m[1]], args: splitArgs(body), raw: m[1] };
}

const isUpper = (n: string) => /^[A-Z]/.test(n);
const POINT_NAMES = 'ABCDEFGHIJKLMNOPQRSTUVW'.split('');
const FN_NAMES = ['f', 'g', 'h', 'p', 'q', 'r', 's'];

/** Vista textual de un punto o vector: «(1, −2)». */
export const tupleText = (v: number[]) => `(${v.map(x => fmt(x)).join(', ')})`;

interface Impl {
  obj: GObj;
  /** valor (números, puntos, vectores) */
  value?: () => Value;
  /** y = f(x) */
  fn?: (x: number) => number;
  /** representación implícita F(x, y) = 0 (para intersecar) */
  implicit?: (x: number, y: number) => number;
  draw?: (f: Frame) => Drawable[];
  /** recta del plano ax + by + c = 0, recta del espacio p + s·d o plano n·p = c (para Distance) */
  line2?: () => [number, number, number];
  line3?: () => [number[], number[]];
  plane?: () => [number[], number];
}

export function buildScene(entries: Entry[], opts: { dim?: 2 | 3 } = {}): Scene {
  const s = build(entries, opts);
  // Con objetos del espacio, las ecuaciones de primer grado en x, y también son planos (como en GeoGebra 3D).
  return !opts.dim && s.dim === 3 ? build(entries, { dim: 3 }) : s;
}

function build(entries: Entry[], opts: { dim?: 2 | 3 }): Scene {
  const errors = new Map<string, string>();
  const missing = new Set<string>();
  const heads = entries.map(e => splitHead(e.text));

  // ---- nombres ----
  const explicit = new Set(heads.filter(h => h.name).map(h => h.name!));
  const fns = new Set<string>();
  heads.forEach(h => {
    if (!h.name) return;
    const cmd = asCommand(h.rest);
    if (h.arg || cmd?.cmd === 'Derivative') fns.add(h.name);
    else if (!h.colon && !cmd && topEq(h.rest) < 0 && /(?<![A-Za-z])x(?![A-Za-z(])/.test(h.rest)) fns.add(h.name);
  });
  // Nombres automáticos para puntos y funciones sin nombre.
  const taken = new Set(explicit);
  const nextFree = (pool: string[], base: string) => {
    const k = pool.find(n => !taken.has(n));
    if (k) { taken.add(k); return k; }
    for (let i = 1; ; i++) { const n = `${base}_${i}`; if (!taken.has(n)) { taken.add(n); return n; } }
  };
  const autos = heads.map(h => {
    if (h.name || !h.rest.trim()) return null;
    const r = h.rest.trim();
    if (asCommand(r) || topEq(r) >= 0) return null;
    if (/^\(.*\)$/s.test(r) && splitArgs(r.slice(1, -1)).length >= 2 && !/(?<![A-Za-z])t(?![A-Za-z])/.test(r)) return nextFree(POINT_NAMES, 'P');
    if (/(?<![A-Za-z])x(?![A-Za-z(])/.test(r) && !/(?<![A-Za-z])[yz](?![A-Za-z])/.test(r)) { const n = nextFree(FN_NAMES, 'f'); fns.add(n); return n; }
    return null;
  });
  const names = new Set([...explicit, ...autos.filter((n): n is string => !!n)]);

  const impls = new Map<string, Impl>(); // por nombre
  const all: Impl[] = [];
  const ctxFor = (vars: string[]): ParseCtx => ({ names, fns, vars: new Set(vars) });

  // ---- evaluación perezosa ----
  const evaluating = new Set<string>();
  const cache = new Map<string, Value>();
  const valueOf = (name: string): Value | undefined => {
    if (cache.has(name)) return cache.get(name);
    const im = impls.get(name);
    if (!im?.value) return undefined;
    if (evaluating.has(name)) throw new GraphError(`${name} depende de sí mismo.`);
    evaluating.add(name);
    try { const v = im.value(); cache.set(name, v); return v; } finally { evaluating.delete(name); }
  };
  const fnOf = (name: string) => impls.get(name)?.fn;
  const envWith = (local: Record<string, number>): EvalEnv => ({
    get: n => (n in local ? local[n] : valueOf(n)),
    fn: fnOf,
    cmd: (name, args, ev) => {
      if (name === 'Integral') {
        if (args.length !== 3) throw new GraphError('Integral(f, a, b).');
        const a = ev(args[1]), b = ev(args[2]);
        if (typeof a !== 'number' || typeof b !== 'number') throw new GraphError('Los límites de la integral son números.');
        const g = args[0].k === 'var' && fns.has(args[0].n) ? fnOf(args[0].n) : (x: number) => { const v = evaluate(args[0], envWith({ ...local, x })); return typeof v === 'number' ? v : NaN; };
        if (!g) throw new GraphError('Integral necesita una función.');
        return integrate(g, a, b);
      }
      if (name === 'Distance' && args.length === 2) {
        const [pa, pb] = args;
        const target = pb.k === 'var' ? impls.get(pb.n) : undefined;
        const other = pa.k === 'var' ? impls.get(pa.n) : undefined;
        const geo = target?.line2 || target?.line3 || target?.plane ? target : other?.line2 || other?.line3 || other?.plane ? other : undefined;
        if (!geo) return undefined;
        const P = ev(geo === target ? pa : pb);
        if (typeof P === 'number') throw new GraphError('Distance(punto, recta) o Distance(punto, plano).');
        if (geo.plane) { const [n, c] = geo.plane(); return Math.abs(n[0] * P[0] + n[1] * P[1] + n[2] * (P[2] ?? 0) - c) / Math.hypot(...n); }
        if (geo.line2) { const [a, b, c] = geo.line2(); return Math.abs(a * P[0] + b * P[1] + c) / Math.hypot(a, b); }
        const [p, d] = geo.line3!();
        const w = [0, 1, 2].map(i => (P[i] ?? 0) - p[i]);
        const cr = [w[1] * d[2] - w[2] * d[1], w[2] * d[0] - w[0] * d[2], w[0] * d[1] - w[1] * d[0]];
        return Math.hypot(...cr) / Math.hypot(...d);
      }
      return undefined;
    },
  });
  const constEnv = envWith({});
  const num = (n: Node, what = 'El valor'): number => { const v = evaluate(n, constEnv); if (typeof v !== 'number') throw new GraphError(`${what} debe ser un número.`); return v; };
  const vec = (n: Node, what = 'El argumento'): number[] => { const v = evaluate(n, constEnv); if (typeof v === 'number') throw new GraphError(`${what} debe ser un punto o un vector.`); return v; };
  /** Nombres sin definir de una expresión (fuera de las variables permitidas). */
  const checkNames = (n: Node, vars: string[]) => {
    const bad = [...namesIn(n)].filter(v => !names.has(v) && !vars.includes(v) && !fns.has(v));
    if (bad.length) {
      bad.forEach(b => { if (/^[a-wA-W]$/.test(b) || /^[a-w]_\w+$/.test(b)) missing.add(b); });
      throw new GraphError(bad.length === 1 ? `No se ha definido ${bad[0]}.` : `No se han definido ${bad.join(', ')}.`);
    }
  };
  const parse = (src: string, vars: string[]) => { const n = parseExpr(src, ctxFor(vars)); checkNames(n, vars); return n; };
  /** Función de x: un nombre de función o una expresión en x. */
  const fnArg = (src: string): { f: (x: number) => number; text: string } => {
    const t = src.trim();
    if (fns.has(t)) return { f: x => { const g = fnOf(t); return g ? g(x) : NaN; }, text: t };
    const n = parse(t, ['x']);
    return { f: x => { try { const v = evaluate(n, envWith({ x })); return typeof v === 'number' ? v : NaN; } catch { return NaN; } }, text: show(n) };
  };

  // ---- cada renglón ----
  // Colores en el orden de los renglones; se procesan en orden de dependencias (se puede usar un
  // nombre antes del renglón que lo define, como en GeoGebra).
  let colorNext = 0;
  const colors = entries.map((e, idx) => (!heads[idx].rest.trim() && !heads[idx].name ? 0 : e.color ?? colorNext++ % PALETTE_SIZE));
  const firstOwner = new Map<string, number>();
  heads.forEach((h, idx) => { const n = h.name ?? autos[idx]; if (n && !firstOwner.has(n)) firstOwner.set(n, idx); });
  const deps = heads.map((h, idx) => {
    const own = h.name ?? autos[idx];
    const ids = new Set(h.rest.match(/[A-Za-z]\w*/g) ?? []);
    return [...ids].filter(n => n !== own && firstOwner.has(n)).map(n => firstOwner.get(n)!);
  });
  const order: number[] = [], done = new Set<number>();
  while (order.length < entries.length) {
    let next = -1;
    for (let i = 0; i < entries.length; i++) if (!done.has(i) && deps[i].every(d => done.has(d))) { next = i; break; }
    if (next < 0) next = entries.findIndex((_, i) => !done.has(i));
    order.push(next); done.add(next);
  }
  const position = new Map(entries.map((e, idx) => [e.id, idx]));
  order.forEach(idx => {
    const e = entries[idx];
    const h = heads[idx];
    if (!h.rest.trim() && !h.name) return;
    const obj: GObj = {
      entry: e.id, name: h.name ?? autos[idx] ?? '', auto: !h.name && !!autos[idx], kind: 'number', dim: 2,
      color: colors[idx], hidden: !!e.hidden, locked: !!e.locked, ggb: [],
    };
    const im: Impl = { obj };
    try {
      classify(e, h, im);
      if (obj.name) {
        if (impls.has(obj.name) || firstOwner.get(obj.name) !== idx) throw new GraphError(`El nombre ${obj.name} ya se usó en otro renglón.`);
        impls.set(obj.name, im);
      }
      all.push(im);
    } catch (err) {
      errors.set(e.id, err instanceof GraphError ? err.message : 'No se pudo leer este renglón.');
    }
  });

  function classify(e: Entry, h: Head, im: Impl) {
    const obj = im.obj;
    const rest = h.rest.trim();
    if (!rest) throw new GraphError('Falta lo que va después del signo.');
    const label = obj.name;
    const named = (txt: string, sep = ' = ') => (obj.name ? `${obj.name}${sep}${txt}` : txt);

    // f(x) = …
    if (h.arg) {
      const v = h.arg;
      const n = parse(rest, [v]);
      const f = (x: number) => { try { const r = evaluate(n, envWith({ [v]: x })); return typeof r === 'number' ? r : NaN; } catch { return NaN; } };
      obj.kind = 'function';
      im.fn = f;
      im.implicit = (x, y) => y - f(x);
      im.draw = fr => drawFn(f, fr, obj, label);
      const body = v === 'x' ? show(n) : show(parse(rest.replace(new RegExp(`(?<![A-Za-z])${v}(?![A-Za-z])`, 'g'), 'x'), ['x']));
      obj.ggb = [`${obj.name}(x) = ${body}`];
      return;
    }

    const cmd = asCommand(rest);
    if (cmd) return command(cmd, im);

    const eq = topEq(rest);
    if (eq >= 0) {
      // Ecuación: «y = 2x + 1», «x^2 + y^2 = 9», «2x - y + z = 3».
      const L = rest.slice(0, eq), R = rest.slice(eq + 1);
      if (topEq(R) >= 0) throw new GraphError('Escribe una sola igualdad por renglón.');
      const ln = parse(L, ['x', 'y', 'z']), rn = parse(R, ['x', 'y', 'z']);
      const used = new Set([...namesIn(ln), ...namesIn(rn)].filter(v => RESERVED.has(v)));
      if (!used.size) throw new GraphError('La ecuación no tiene x, y ni z.');
      const cl = compileXYZ(ln, envWith({})), cr = cl && compileXYZ(rn, envWith({}));
      const F3 = cl && cr ? (x: number, y: number, z: number) => cl(x, y, z) - cr(x, y, z) : (x: number, y: number, z: number) => {
        try { const env = envWith({ x, y, z }), a = evaluate(ln, env), b = evaluate(rn, env); return typeof a === 'number' && typeof b === 'number' ? a - b : NaN; } catch { return NaN; }
      };
      const text = `${show(ln)} = ${show(rn)}`;
      obj.ggb = [obj.name ? `${obj.name}: ${text}` : text];
      const lin = linear(F3);
      const is3 = used.has('z') || (opts.dim === 3 && lin !== null);
      if (is3) {
        obj.dim = 3;
        if (!lin) {
          // Superficie F(x, y, z) = 0 (cuádricas y demás): alambre de cortes con planos paralelos a los coordenados.
          obj.kind = 'surface';
          obj.info = `${obj.name ? `${obj.name}: ` : ''}superficie: cortes con planos paralelos a los coordenados`;
          const cache = new Map<number, number[][]>();
          im.draw = fr => {
            if (fr.dim !== 3) return [];
            let pts = cache.get(fr.L);
            if (!pts) { pts = surfaceSlices(F3, fr.L); cache.set(fr.L, pts); }
            return [{ t: 'path', pts, color: obj.color, entry: obj.entry, label }];
          };
          return;
        }
        obj.kind = 'plane';
        const [nx, ny, nz, c0] = lin;
        im.plane = () => [[nx, ny, nz], -c0];
        obj.info = `${obj.name ? `${obj.name}: ` : ''}${planeText([nx, ny, nz], -c0)}`;
        im.draw = fr => (fr.dim === 3 ? [{ t: 'path', pts: planeInCube([nx, ny, nz], -c0, fr.L), color: obj.color, closed: true, fill: true, entry: obj.entry, label }] : []);
        return;
      }
      // y = f(x) con f sin y: se dibuja como función (más preciso que la curva implícita).
      const lhsY = ln.k === 'var' && ln.n === 'y' && !namesIn(rn).has('y');
      const F = (x: number, y: number) => F3(x, y, 0);
      im.implicit = F;
      if (lhsY) {
        const f = (x: number) => { try { const r = evaluate(rn, envWith({ x })); return typeof r === 'number' ? r : NaN; } catch { return NaN; } };
        obj.kind = lin ? 'line' : 'function';
        if (lin) { im.line2 = () => [lin[0], lin[1], lin[3]]; obj.info = `${obj.name ? `${obj.name}: ` : ''}${line2Text(lin[0], lin[1], lin[3])}`; }
        im.fn = f;
        im.draw = fr => drawFn(f, fr, obj, label);
        return;
      }
      if (lin) {
        const [a, b, , c] = lin;
        if (Math.abs(a) < 1e-12 && Math.abs(b) < 1e-12) throw new GraphError('La ecuación no describe ninguna recta.');
        obj.kind = 'line';
        im.line2 = () => [a, b, c];
        obj.info = `${obj.name ? `${obj.name}: ` : ''}${line2Text(a, b, c)}`;
        const p = Math.abs(b) > Math.abs(a) ? [0, -c / b] : [-c / a, 0];
        im.draw = fr => drawLine(p, [b, -a], fr, obj, label);
        return;
      }
      obj.kind = 'implicit';
      const ci = conicInfo(F);
      if (ci) obj.info = `${obj.name ? `${obj.name}: ` : ''}${ci}`;
      im.draw = fr => (fr.dim === 2
        ? [{ t: 'path', pts: marchingSquares(F, fr.box, Math.min(220, Math.round(fr.px / 3)), Math.min(220, Math.round(fr.px / 3))), color: obj.color, entry: obj.entry, label }]
        : [{ t: 'path', pts: marchingSquares(F, [-fr.L, fr.L, -fr.L, fr.L], 90, 90).map(q => (q.length === 2 && !Number.isNaN(q[0]) ? [q[0], q[1], 0] : q)), color: obj.color, entry: obj.entry, label }]);
      return;
    }

    // Expresión sin «=»: número, punto, vector, función de x o curva paramétrica en t.
    const tFree = !names.has('t');
    const yz = [...namesIn(parseExpr(rest, ctxFor(['x', 'y', 'z', 't'])))].filter(v => v === 'y' || v === 'z');
    if (yz.length) throw new GraphError(`Con ${yz.join(' y ')} hace falta una ecuación (con el signo =), por ejemplo y = 2x + 1.`);
    const n = parse(rest, tFree ? ['x', 't'] : ['x']);
    const used = namesIn(n);
    if (used.has('x')) {
      if (h.colon) throw new GraphError('Para una función escribe f(x) = …');
      const f = (x: number) => { try { const r = evaluate(n, envWith({ x })); return typeof r === 'number' ? r : NaN; } catch { return NaN; } };
      obj.kind = 'function';
      im.fn = f;
      im.implicit = (x, y) => y - f(x);
      im.draw = fr => drawFn(f, fr, obj, label);
      obj.ggb = [obj.name ? `${obj.name}(x) = ${show(n)}` : show(n)];
      return;
    }
    if (tFree && used.has('t')) {
      if (n.k !== 'tuple') throw new GraphError('Una curva paramétrica se escribe como (x(t), y(t)) o con Curve(…).');
      const comps = n.items;
      const trig = /sin|cos|tan/.test(show(n));
      const [a, b] = trig ? [0, 2 * Math.PI] : [-10, 10];
      return curveObj(im, comps, 't', a, b, named);
    }
    // Constante: deslizador (número escrito tal cual), número calculado, punto o vector.
    const v = evaluate(n, constEnv);
    if (typeof v === 'number') {
      const literal = /^\s*[-+]?\s*(\d+\.?\d*|\.\d+)\s*$/.test(rest);
      if (literal && obj.name) {
        const [mn, mx, st] = e.range ?? defaultRange(obj.name, v);
        obj.kind = 'slider';
        obj.slider = { min: Math.min(mn, v), max: Math.max(mx, v), step: st, value: v };
        obj.ggb = [`${obj.name} = Slider(${fmt(obj.slider.min)}, ${fmt(obj.slider.max)}, ${fmt(st)})`, `SetValue(${obj.name}, ${fmt(v)})`];
      } else {
        obj.kind = 'number';
        obj.ggb = [named(show(n))];
      }
      im.value = () => num(n);
      obj.info = `${obj.name ? `${obj.name} = ` : ''}${fmt(v)}`;
      return;
    }
    const vector = !!obj.name && !isUpper(obj.name);
    obj.kind = vector ? 'vector' : 'point';
    obj.dim = v.length === 3 ? 3 : 2;
    obj.free = n.k === 'tuple' && n.items.every(c => c.k === 'num' || (c.k === 'neg' && c.a.k === 'num'));
    im.value = () => vec(n);
    obj.info = `${obj.name ? `${obj.name} = ` : ''}${tupleText(v)}`;
    obj.ggb = [named(show(n))];
    im.draw = fr => {
      const p = lift(vec(n), fr);
      if (vector) return [{ t: 'vec', from: p.map(() => 0), to: p, color: obj.color, label, entry: obj.entry }];
      return [{ t: 'pt', p, color: obj.color, label, entry: obj.entry, ...(obj.free && !obj.locked ? { drag: obj.name } : {}) }];
    };
  }

  function curveObj(im: Impl, comps: Node[], tv: string, a: number, b: number, named: (t: string) => string) {
    const obj = im.obj;
    if (comps.length < 2 || comps.length > 3) throw new GraphError('La curva lleva 2 o 3 componentes.');
    obj.kind = 'curve';
    obj.dim = comps.length === 3 ? 3 : 2;
    const at = (t: number) => comps.map(c => { try { const r = evaluate(c, envWith({ [tv]: t })); return typeof r === 'number' ? r : NaN; } catch { return NaN; } });
    im.draw = fr => [{ t: 'path', pts: sampleCurve(t => lift(at(t), fr), a, b, 600), color: obj.color, entry: obj.entry, label: obj.name || undefined }];
    obj.ggb = [named(`Curve(${comps.map(c => show(c)).join(', ')}, ${tv}, ${fmt(a)}, ${fmt(b)})`.replace(/, 6\.2832\)$/, ', 2pi)'))];
  }

  function command(c: { cmd: string; args: string[]; raw: string }, im: Impl) {
    const obj = im.obj;
    const A = c.args;
    const label = obj.name || undefined;
    const need = (k: number, sig: string) => { if (A.length !== k) throw new GraphError(`${c.raw} se escribe así: ${c.raw}(${sig}).`); };
    const named = (txt: string) => (obj.name ? `${obj.name} = ${txt}` : txt);
    const pts = (xs: string[]) => xs.map(s => parse(s, []));
    const ggb = (args: string[]) => named(`${c.cmd}(${args.join(', ')})`);
    /** ¿El argumento es un vector (objeto vector, o tupla con nombre en minúscula)? */
    const isVectorArg = (s: string) => { const im2 = impls.get(s.trim()); return im2?.obj.kind === 'vector'; };
    switch (c.cmd) {
      case 'Slider': {
        if (A.length < 2 || A.length > 3) throw new GraphError('Slider(mínimo, máximo, paso).');
        if (!obj.name) throw new GraphError('Dale nombre al deslizador: n = Slider(1, 10, 1).');
        const [mn, mx, st] = [num(parse(A[0], [])), num(parse(A[1], [])), A[2] ? num(parse(A[2], [])) : 0.1];
        if (!(mx > mn) || !(st > 0)) throw new GraphError('El máximo debe ser mayor que el mínimo y el paso, positivo.');
        const v = mn;
        obj.kind = 'slider';
        obj.slider = { min: mn, max: mx, step: st, value: v };
        im.value = () => v;
        obj.info = `${obj.name} = ${fmt(v)}`;
        obj.ggb = [`${obj.name} = Slider(${fmt(mn)}, ${fmt(mx)}, ${fmt(st)})`];
        return;
      }
      case 'Line': case 'Segment': case 'Ray': {
        need(2, c.cmd === 'Line' ? 'A, B' : 'A, B');
        const [pa, pb] = pts(A);
        const dirArg = c.cmd === 'Line' && isVectorArg(A[1]);
        obj.kind = c.cmd === 'Line' ? 'line' : c.cmd === 'Segment' ? 'segment' : 'ray';
        const ends = () => { const p = vec(pa), q = vec(pb); if (p.length !== q.length) throw new GraphError('Los dos puntos deben ser del plano o los dos del espacio.'); return dirArg ? [p, p.map((x, i) => x + q[i])] : [p, q]; };
        obj.dim = ends()[0].length === 3 ? 3 : 2;
        if (obj.dim === 2) {
          const [p, q] = ends();
          const d = [q[0] - p[0], q[1] - p[1]];
          if (Math.hypot(...d) < 1e-12) throw new GraphError('Los dos puntos son iguales.');
          if (c.cmd === 'Line') {
            im.implicit = (x, y) => (x - p[0]) * d[1] - (y - p[1]) * d[0];
            im.line2 = () => { const [P, Q] = ends(); const D = [Q[0] - P[0], Q[1] - P[1]]; return [D[1], -D[0], -(D[1] * P[0] - D[0] * P[1])]; };
          }
        } else if (c.cmd === 'Line') im.line3 = () => { const [P, Q] = ends(); return [P, Q.map((x, i) => x - P[i])]; };
        im.draw = fr => {
          const [p, q] = ends().map(v => lift(v, fr));
          if (c.cmd === 'Line') return drawLine(p, q.map((x, i) => x - p[i]), fr, obj, label);
          const [lo, hi] = bounds(fr, p.length);
          const s = clipSegment(p, q, lo, hi, c.cmd === 'Ray');
          return s ? [{ t: 'path', pts: s, color: obj.color, entry: obj.entry, label }] : [];
        };
        obj.ggb = [ggb(A.map(s => show(parse(s, []))))];
        if (im.line2) { const [a, b, cc] = im.line2(); obj.info = `${obj.name ? `${obj.name}: ` : ''}${line2Text(a, b, cc)}`; }
        if (im.line3) { const [p, d] = im.line3(); obj.info = `${obj.name ? `${obj.name}: ` : ''}${tupleText(p)} + t${tupleText(d)}`; }
        if (obj.kind === 'segment') obj.info = `${obj.name ? `${obj.name} = ` : 'Longitud = '}${fmt(Math.hypot(...ends()[0].map((x, i) => x - ends()[1][i])))}`;
        return;
      }
      case 'Vector': {
        if (A.length < 1 || A.length > 2) throw new GraphError('Vector(B) o Vector(A, B).');
        const ps = pts(A);
        const ends = () => (ps.length === 1 ? [vec(ps[0]).map(() => 0), vec(ps[0])] : [vec(ps[0]), vec(ps[1])]);
        obj.kind = 'vector';
        obj.dim = ends()[1].length === 3 ? 3 : 2;
        im.value = () => { const [p, q] = ends(); return q.map((x, i) => x - p[i]); };
        im.draw = fr => { const [p, q] = ends().map(v => lift(v, fr)); return [{ t: 'vec', from: p, to: q, color: obj.color, label, entry: obj.entry }]; };
        obj.info = `${obj.name ? `${obj.name} = ` : ''}${tupleText((() => { const [p, q] = ends(); return q.map((x, i) => x - p[i]); })())}`;
        obj.ggb = [ggb(ps.map(p => show(p)))];
        return;
      }
      case 'Polygon': case 'Polyline': {
        if (A.length < 2) throw new GraphError(`${c.raw} necesita al menos dos puntos.`);
        const ps = pts(A);
        obj.kind = c.cmd === 'Polygon' ? 'polygon' : 'polyline';
        obj.dim = vec(ps[0]).length === 3 ? 3 : 2;
        im.draw = fr => [{ t: 'path', pts: ps.map(p => lift(vec(p), fr)), closed: c.cmd === 'Polygon', fill: c.cmd === 'Polygon', color: obj.color, entry: obj.entry, label }];
        if (c.cmd === 'Polygon' && obj.dim === 2) {
          const P = ps.map(p => vec(p));
          const area = Math.abs(P.reduce((s, p, i) => s + p[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * p[1], 0)) / 2;
          obj.info = `${obj.name ? `${obj.name}: ` : ''}área = ${fmt(area)}`;
        }
        obj.ggb = [ggb(ps.map(p => show(p)))];
        return;
      }
      case 'Circle': {
        need(2, 'centro, radio');
        const [pc, pr] = pts(A);
        const center = () => vec(pc, 'El centro');
        const radius = () => { const v = evaluate(pr, constEnv); if (typeof v === 'number') return Math.abs(v); const c0 = center(); return Math.hypot(...v.map((x, i) => x - c0[i])); };
        if (center().length !== 2) throw new GraphError('Circle es del plano: usa un centro (h, k).');
        obj.kind = 'circle';
        im.implicit = (x, y) => { const [h0, k0] = center(), r = radius(); return (x - h0) ** 2 + (y - k0) ** 2 - r * r; };
        im.draw = fr => { const [h0, k0] = center(), r = radius(); return [{ t: 'path', pts: sampleCurve(t => lift([h0 + r * Math.cos(t), k0 + r * Math.sin(t)], fr), 0, 2 * Math.PI, 240), closed: true, color: obj.color, entry: obj.entry, label }]; };
        obj.info = `${obj.name ? `${obj.name}: ` : ''}radio = ${fmt(radius())}`;
        obj.ggb = [ggb([show(pc), show(pr)])];
        return;
      }
      case 'Curve': {
        if (A.length !== 5 && A.length !== 6) throw new GraphError('Curve(x(t), y(t), t, inicio, fin) o con z(t).');
        const k = A.length - 3;
        const tv = A[k].trim();
        if (!/^[a-z]$/.test(tv) || RESERVED.has(tv)) throw new GraphError('El parámetro de la curva es una letra, como t.');
        const comps = A.slice(0, k).map(s => parse(s, [tv]));
        const a = num(parse(A[k + 1], [])), b = num(parse(A[k + 2], []));
        curveObj(im, comps, tv, a, b, named);
        obj.ggb = [named(`Curve(${comps.map(x => show(x)).join(', ')}, ${tv}, ${show(parse(A[k + 1], []))}, ${show(parse(A[k + 2], []))})`)];
        return;
      }
      case 'Plane': case 'PerpendicularPlane': {
        const ps = pts(A);
        const nc = (): [number[], number] => {
          if (c.cmd === 'PerpendicularPlane') {
            need(2, 'punto, vector normal');
            const p = vec(ps[0]), n = vec(ps[1]);
            return [n, n[0] * p[0] + n[1] * p[1] + n[2] * p[2]];
          }
          need(3, 'A, B, C');
          const [p, q, r] = ps.map(x => vec(x));
          const u = q.map((x, i) => x - p[i]), w = r.map((x, i) => x - p[i]);
          const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
          if (Math.hypot(...n) < 1e-12) throw new GraphError('Los tres puntos están alineados.');
          return [n, n[0] * p[0] + n[1] * p[1] + n[2] * p[2]];
        };
        if (ps.some(p => vec(p).length !== 3)) throw new GraphError('Los puntos del plano llevan tres coordenadas.');
        const [n0, c0] = nc();
        obj.kind = 'plane';
        obj.dim = 3;
        im.plane = nc;
        im.draw = fr => { if (fr.dim !== 3) return []; const [n, cc] = nc(); return [{ t: 'path', pts: planeInCube(n, cc, fr.L), closed: true, fill: true, color: obj.color, entry: obj.entry, label }]; };
        obj.info = `${obj.name ? `${obj.name}: ` : ''}${planeText(n0, c0)}`;
        obj.ggb = [ggb(ps.map(p => show(p)))];
        return;
      }
      case 'Tangent': {
        need(2, 'x₀, f');
        const a0 = parse(A[0], []);
        const { f, text } = fnArg(A[1]);
        const df = derivative(f, 1);
        obj.kind = 'line';
        const at = () => { const a = num(a0, 'El punto de tangencia'); return { a, fa: f(a), m: df(a) }; };
        im.implicit = (x, y) => { const { a, fa, m } = at(); return y - fa - m * (x - a); };
        im.line2 = () => { const { a, fa, m } = at(); return [m, -1, fa - m * a]; };
        im.fn = x => { const { a, fa, m } = at(); return fa + m * (x - a); };
        im.draw = fr => { const { a, fa, m } = at(); return Number.isFinite(fa) && Number.isFinite(m) ? drawLine([a, fa], [1, m], fr, obj, label) : []; };
        const { a, fa, m } = at();
        obj.info = Number.isFinite(m) ? `${obj.name ? `${obj.name}: ` : ''}${line2Text(m, -1, fa - m * a)}` : 'La función no es derivable ahí.';
        obj.ggb = [ggb([show(a0), text])];
        return;
      }
      case 'Derivative': {
        if (A.length < 1 || A.length > 2) throw new GraphError('Derivative(f) o Derivative(f, n).');
        const { f, text } = fnArg(A[0]);
        const k = A[1] ? Math.round(num(parse(A[1], []))) : 1;
        if (k < 1 || k > 3) throw new GraphError('Se admiten derivadas de orden 1 a 3.');
        const g = derivative(f, k);
        obj.kind = 'function';
        im.fn = g;
        im.implicit = (x, y) => y - g(x);
        im.draw = fr => drawFn(g, fr, obj, label, true);
        obj.ggb = [named(`Derivative(${text}${A[1] ? `, ${k}` : ''})`)];
        return;
      }
      case 'Integral': case 'IntegralBetween': {
        const between = c.cmd === 'IntegralBetween';
        need(between ? 4 : 3, between ? 'f, g, a, b' : 'f, a, b');
        const F = fnArg(A[0]), G = between ? fnArg(A[1]) : null;
        const an = parse(A[between ? 2 : 1], []), bn = parse(A[between ? 3 : 2], []);
        const lim = () => [num(an, 'El límite inferior'), num(bn, 'El límite superior')];
        const value = () => { const [a, b] = lim(); return integrate(x => F.f(x) - (G ? G.f(x) : 0), a, b); };
        obj.kind = 'integral';
        im.value = value;
        im.draw = fr => {
          const [a, b] = lim();
          const top = sampleCurve(x => lift([x, F.f(x)], fr), a, b, 200);
          const bot = sampleCurve(x => lift([x, G ? G.f(x) : 0], fr), a, b, 200).reverse();
          return [{ t: 'path', pts: [...top, ...bot], closed: true, fill: true, color: obj.color, entry: obj.entry }];
        };
        obj.info = `${obj.name || 'Integral'} = ${fmt(value())}`;
        obj.ggb = [ggb([F.text, ...(G ? [G.text] : []), show(an), show(bn)])];
        return;
      }
      case 'LeftSum': case 'RectangleSum': case 'LowerSum': case 'UpperSum': case 'TrapezoidalSum': {
        const rect = c.cmd === 'RectangleSum';
        need(rect ? 5 : 4, rect ? 'f, a, b, n, posición (0 a 1)' : 'f, a, b, n');
        const F = fnArg(A[0]);
        const [an, bn, nn] = [A[1], A[2], A[3]].map(s => parse(s, []));
        const pos = rect ? parse(A[4], []) : null;
        const setup = () => {
          const a = num(an), b = num(bn), n = Math.round(num(nn, 'El número de rectángulos'));
          if (n < 1 || n > 2000) throw new GraphError('El número de rectángulos va de 1 a 2000.');
          return { a, b, n, w: (b - a) / n };
        };
        const heights = () => {
          const { a, n, w } = setup();
          return Array.from({ length: n }, (_, i) => {
            const l = a + i * w, r = l + w;
            switch (c.cmd) {
              case 'LeftSum': return [F.f(l)];
              case 'RectangleSum': return [F.f(l + w * Math.min(1, Math.max(0, num(pos!))))];
              case 'TrapezoidalSum': return [F.f(l), F.f(r)];
              default: {
                const vals = Array.from({ length: 21 }, (_, k) => F.f(l + (k * w) / 20)).filter(Number.isFinite);
                return [c.cmd === 'LowerSum' ? Math.min(...vals) : Math.max(...vals)];
              }
            }
          });
        };
        const value = () => { const { w } = setup(); return heights().reduce((s, hh) => s + (hh.length === 2 ? (hh[0] + hh[1]) / 2 : hh[0]) * w, 0); };
        obj.kind = 'sum';
        im.value = value;
        im.draw = fr => {
          const { a, w } = setup();
          const out: number[][] = [];
          heights().forEach((hh, i) => {
            const l = a + i * w, r = l + w;
            if (!hh.every(Number.isFinite)) return;
            const [hl, hr] = hh.length === 2 ? hh : [hh[0], hh[0]];
            out.push(...[[l, 0], [l, hl], [r, hr], [r, 0]].map(p => lift(p, fr)), lift([l, 0], fr), BREAK);
          });
          return [{ t: 'path', pts: out, fill: true, closed: false, color: obj.color, entry: obj.entry }];
        };
        obj.info = `${obj.name || 'Suma'} = ${fmt(value())}`;
        obj.ggb = [ggb([F.text, ...[an, bn, nn].map(x => show(x)), ...(pos ? [show(pos)] : [])])];
        return;
      }
      case 'Extremum': case 'Root': {
        if (A.length !== 1 && A.length !== 3) throw new GraphError(`${c.raw}(f) o ${c.raw}(f, a, b).`);
        const F = fnArg(A[0]);
        const [an, bn] = A.length === 3 ? [parse(A[1], []), parse(A[2], [])] : [null, null];
        const found = (): number[][] => {
          const a = an ? num(an) : -10, b = bn ? num(bn) : 10;
          if (c.cmd === 'Root') return roots(F.f, a, b).map(x => [x, 0]);
          const df = derivative(F.f, 1);
          return roots(df, a, b).filter(x => { const d2 = derivative(F.f, 2)(x); return Math.abs(d2) > 1e-6 || Math.sign(df(x - 1e-3)) !== Math.sign(df(x + 1e-3)); }).map(x => [x, F.f(x)]);
        };
        obj.kind = 'points';
        im.draw = fr => found().map(p => ({ t: 'pt', p: lift(p, fr), color: obj.color, entry: obj.entry }) as Drawable);
        const ps = found();
        obj.info = ps.length ? ps.map(p => tupleText(p)).join(', ') : c.cmd === 'Root' ? 'Sin raíces en el intervalo.' : 'Sin extremos en el intervalo.';
        obj.ggb = [named(`${c.cmd}(${[F.text, ...(an && bn ? [show(an), show(bn)] : [])].join(', ')})`)];
        return;
      }
      case 'Intersect': {
        need(2, 'objeto, objeto');
        const [n1, n2] = A.map(s => s.trim());
        const f1 = impls.get(n1), f2 = impls.get(n2);
        if (!f1 || !f2) throw new GraphError('Interseca dos objetos con nombre (rectas, funciones, circunferencias, cónicas).');
        obj.kind = 'points';
        const found = (): number[][] => {
          const F = f1.implicit, G = f2.implicit;
          if (!F || !G) throw new GraphError('Solo se intersecan curvas del plano (rectas, funciones, circunferencias y ecuaciones en x, y).');
          return intersect(F, G, f1.fn, f2.fn);
        };
        im.draw = fr => found().map(p => ({ t: 'pt', p: lift(p, fr), color: obj.color, entry: obj.entry }) as Drawable);
        obj.info = ''; // se calcula al dibujar (los objetos pueden venir después)
        obj.ggb = [named(`Intersect(${n1}, ${n2})`)];
        im.value = () => { const ps = found(); if (!ps.length) throw new GraphError('No se cortan.'); return ps[0]; };
        return;
      }
    }
    throw new GraphError(`No se conoce el comando ${c.raw}.`);
  }

  // Valores que dependen de otros renglones: se calculan ya, para mostrar los errores en su renglón.
  for (const im of all) {
    try {
      if (im.obj.kind === 'points' && im.draw) {
        const ps = im.draw({ dim: 2, box: [-10, 10, -10, 10], px: 300 }).filter(d => d.t === 'pt').map(d => (d as { p: number[] }).p);
        if (/Intersect/.test(im.obj.ggb[0] ?? '')) im.obj.info = ps.length ? ps.map(p => tupleText(p)).join(', ') : 'No se cortan en la ventana [−10, 10].';
      }
      if (im.obj.name && im.value) valueOf(im.obj.name);
    } catch (err) {
      errors.set(im.obj.entry, err instanceof GraphError ? err.message : 'No se pudo calcular.');
      im.obj.hidden = true;
    }
  }

  all.sort((p, q) => position.get(p.obj.entry)! - position.get(q.obj.entry)!);
  const objs = all.map(i => i.obj).filter(o => !errors.has(o.entry));
  const relabel = new Map(entries.filter(e => e.label).map(e => [e.id, e.label!]));
  const dim: 2 | 3 = opts.dim ?? (objs.some(o => o.dim === 3) ? 3 : 2);
  return {
    objs, errors, missing: [...missing].filter(m => !names.has(m)), dim,
    value: n => { try { return valueOf(n); } catch { return undefined; } },
    draw(fr) {
      const out: Drawable[] = [];
      for (const im of all) {
        if (im.obj.hidden || errors.has(im.obj.entry) || !im.draw) continue;
        try { out.push(...im.draw(fr)); } catch { /* el error ya se mostró en su renglón */ }
      }
      return relabel.size ? out.map(d => (relabel.has(d.entry) && d.label ? { ...d, label: relabel.get(d.entry) } : d)) : out;
    },
    geogebra: () => all.filter(i => !errors.has(i.obj.entry)).flatMap(i => i.obj.ggb.concat(i.obj.hidden && i.obj.name ? [`SetVisibleInView(${i.obj.name}, 1, false)`] : [])),
  };

  // ---- dibujo ----
  function lift(p: number[], fr: Frame): number[] { return fr.dim === 3 ? (p.length === 2 ? [p[0], p[1], 0] : p) : p.slice(0, 2); }
  function bounds(fr: Frame, d: number): [number[], number[]] {
    if (fr.dim === 2) return [[fr.box[0], fr.box[2]], [fr.box[1], fr.box[3]]];
    return [Array(d).fill(-fr.L), Array(d).fill(fr.L)];
  }
  function drawLine(p: number[], d: number[], fr: Frame, obj: GObj, label?: string): Drawable[] {
    const P = lift(p, fr), D = fr.dim === 3 ? (d.length === 2 ? [d[0], d[1], 0] : d) : d.slice(0, 2);
    const [lo, hi] = bounds(fr, P.length);
    const s = clipLine(P, D, lo, hi);
    return s ? [{ t: 'path', pts: s, color: obj.color, entry: obj.entry, label }] : [];
  }
  function drawFn(f: (x: number) => number, fr: Frame, obj: GObj, label?: string, dash = false): Drawable[] {
    if (fr.dim === 2) return [{ t: 'path', pts: sampleFunction(f, fr.box, Math.max(200, Math.round(fr.px * 1.2))), color: obj.color, entry: obj.entry, label, ...(dash ? { dash: true } : {}) }];
    const L = fr.L;
    const pts = sampleFunction(f, [-L, L, -L, L], 300).map(q => (Number.isNaN(q[0]) ? q : q[1] < -L || q[1] > L ? [NaN, NaN] : [q[0], q[1], 0]));
    return [{ t: 'path', pts, color: obj.color, entry: obj.entry, label }];
  }
}

/** Rango por omisión de un deslizador: n (entero, 1 a 50) o −5 a 5 con paso 0.1. */
function defaultRange(name: string, v: number): [number, number, number] {
  if ((name === 'n' || name === 'N') && Number.isInteger(v) && v >= 1) return [1, Math.max(50, v), 1];
  const big = Math.max(5, Math.ceil(Math.abs(v)));
  return [-big, big, Number.isInteger(v) && Math.abs(v) > 5 ? 1 : 0.1];
}

/** Coeficientes [a, b, c, d] si F(x, y, z) = ax + by + cz + d (comprobado en varios puntos), o null. */
function linear(F: (x: number, y: number, z: number) => number): [number, number, number, number] | null {
  const d = F(0, 0, 0);
  const a = F(1, 0, 0) - d, b = F(0, 1, 0) - d, c = F(0, 0, 1) - d;
  if (![a, b, c, d].every(Number.isFinite)) return null;
  const probes = [[2.37, -1.13, 0.71], [-3.9, 4.4, -2.2], [0.5, 7.25, 3.3], [-6.1, -2.7, 5.9]];
  for (const [x, y, z] of probes) {
    const v = F(x, y, z), w = a * x + b * y + c * z + d;
    if (!Number.isFinite(v) || Math.abs(v - w) > 1e-9 * Math.max(1, Math.abs(v), Math.abs(w))) return null;
  }
  return [a, b, c, d];
}

/** Recta ax + by + c = 0 como texto: «y = 2x − 3» o «x = 4». */
function line2Text(a: number, b: number, c: number): string {
  const z = (v: number) => fmt(v) === '0' || fmt(v) === '-0';
  if (z(b)) return `x = ${fmt(-c / a).replace('-', '−')}`;
  const m = -a / b, q = -c / b;
  const mt = z(m) ? '' : fmt(m) === '1' ? 'x' : fmt(m) === '-1' ? '−x' : `${fmt(m).replace('-', '−')}x`;
  const qt = z(q) ? '' : `${q < 0 ? (mt ? ' − ' : '−') : mt ? ' + ' : ''}${fmt(Math.abs(q))}`;
  return `y = ${mt + qt || '0'}`;
}

/**
 * Tipo de cónica si F(x, y) es un polinomio de segundo grado (se ajustan sus seis coeficientes y se
 * comprueban en otros puntos): circunferencia (con centro y radio), elipse, parábola o hipérbola.
 */
function conicInfo(F: (x: number, y: number) => number): string | null {
  const f0 = F(0, 0);
  const fx1 = F(1, 0), fxm = F(-1, 0), fy1 = F(0, 1), fym = F(0, -1), f11 = F(1, 1);
  const A = (fx1 + fxm) / 2 - f0, D = (fx1 - fxm) / 2, C = (fy1 + fym) / 2 - f0, E = (fy1 - fym) / 2;
  const B = f11 - f0 - A - C - D - E;
  const coef = [A, B, C, D, E, f0];
  if (!coef.every(Number.isFinite)) return null;
  for (const [x, y] of [[2.3, -1.7], [-3.1, 2.9], [0.7, 4.2], [-5.5, -0.6]]) {
    const v = F(x, y), w = A * x * x + B * x * y + C * y * y + D * x + E * y + f0;
    if (!Number.isFinite(v) || Math.abs(v - w) > 1e-7 * Math.max(1, Math.abs(v))) return null;
  }
  const sc = Math.max(...coef.map(Math.abs));
  const zero = (v: number) => Math.abs(v) < 1e-9 * sc;
  if (zero(A) && zero(B) && zero(C)) return null;
  const disc = B * B - 4 * A * C;
  if (zero(disc)) return 'parábola';
  if (disc > 0) return 'hipérbola';
  if (zero(B) && zero(A - C)) {
    const h = -D / (2 * A), k = -E / (2 * A), r2 = h * h + k * k - f0 / A;
    if (r2 < -1e-12) return 'no tiene puntos (r² < 0)';
    return `circunferencia de centro ${tupleText([h, k])} y radio ${fmt(Math.sqrt(Math.max(0, r2)))}`;
  }
  return 'elipse';
}

function planeText(n: number[], c: number): string {
  const terms = n.map((k, i) => [k, 'xyz'[i]] as const).filter(([k]) => Math.abs(k) > 1e-12);
  const s = terms.map(([k, v], i) => `${k < 0 ? (i ? ' − ' : '−') : i ? ' + ' : ''}${Math.abs(Math.abs(k) - 1) < 1e-12 ? '' : fmt(Math.abs(k))}${v}`).join('');
  return `${s} = ${fmt(c).replace('-', '−')}`;
}

/**
 * Puntos donde F = 0 y G = 0 en [−10, 10]²: si una es una función, se buscan las raíces de G(x, f(x));
 * si no, se marcha sobre la curva F y se refina con Newton en las dos ecuaciones.
 */
function intersect(F: (x: number, y: number) => number, G: (x: number, y: number) => number, f?: (x: number) => number, g?: (x: number) => number): number[][] {
  const box = [-10, 10, -10, 10];
  if (f) return roots(x => G(x, f(x)), -10, 10, 4000).map(x => [x, f(x)]).filter(p => Number.isFinite(p[1]));
  if (g) return roots(x => F(x, g(x)), -10, 10, 4000).map(x => [x, g(x)]).filter(p => Number.isFinite(p[1]));
  const curve = marchingSquares(F, box, 200, 200);
  const out: number[][] = [];
  for (let k = 0; k + 1 < curve.length; k++) {
    const a = curve[k], b = curve[k + 1];
    if (Number.isNaN(a[0]) || Number.isNaN(b[0])) continue;
    const ga = G(a[0], a[1]), gb = G(b[0], b[1]);
    if (!(ga * gb <= 0) || (ga === 0 && gb === 0)) continue;
    let p = [a[0] + (b[0] - a[0]) * (ga / (ga - gb || 1)), a[1] + (b[1] - a[1]) * (ga / (ga - gb || 1))];
    for (let it = 0; it < 30; it++) {
      const h = 1e-7;
      const f0 = F(p[0], p[1]), g0 = G(p[0], p[1]);
      const fx = (F(p[0] + h, p[1]) - f0) / h, fy = (F(p[0], p[1] + h) - f0) / h;
      const gx = (G(p[0] + h, p[1]) - g0) / h, gy = (G(p[0], p[1] + h) - g0) / h;
      const det = fx * gy - fy * gx;
      if (Math.abs(det) < 1e-14) break;
      const dx = (f0 * gy - fy * g0) / det, dy = (fx * g0 - f0 * gx) / det;
      p = [p[0] - dx, p[1] - dy];
      if (Math.hypot(dx, dy) < 1e-13) break;
    }
    if (Math.abs(F(p[0], p[1])) < 1e-7 && Math.abs(G(p[0], p[1])) < 1e-7 && !out.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-5)) out.push(p);
  }
  return out;
}

/**
 * Comandos para pegar en la barra de entrada de GeoGebra de una vez: Execute({"A = (1, 2)", …}).
 */
export function geogebraExecute(cmds: string[]): string {
  return `Execute({${cmds.map(c => `"${c.replace(/"/g, '')}"`).join(', ')}})`;
}
