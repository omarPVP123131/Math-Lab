// Parser de subconjuntos de ℝ escritos como intervalos: [2, \infty), (-\infty, 1) \cup (1, \infty),
// \mathbb{R} \setminus \{1\}, \{0\} \cup [1, 2], \varnothing. Admite también la notación francesa
// (]a, b[) y operaciones ∪, ∩ y \ entre conjuntos. Los extremos son racionales (exactos).
import { Q } from '../numbers/rational';
import { complement, difference, EMPTY, intersection, iv, point, REALS, union, type RealSet } from '../sets/intervals';
import { tokenize } from './tokenizer';
import { ParseError, Stream, numFromStr } from './stream';

/** Notaciones de ℝ, ∞ y operaciones que el tokenizador no distingue por sí solo. */
function prepare(src: string): string {
  return src
    .replace(/\\mathbb\s*\{\s*R\s*\}|\\mathbb\s+R|\\R(?![a-zA-Z])|\\Reals(?![a-zA-Z])|\\reals(?![a-zA-Z])|ℝ/g, '\\Reals ')
    .replace(/∞|\\infin(?![a-zA-Z])|\\infinity(?![a-zA-Z])/g, '\\infty ')
    .replace(/∪/g, '\\cup ').replace(/∩/g, '\\cap ').replace(/∖/g, '\\setminus ').replace(/∅/g, '\\emptyset ');
}

class IntervalParser {
  constructor(private s: Stream) {}

  /** union := inter ((∪ | \setminus) inter)* ; ∩ liga más fuerte. */
  set(): RealSet {
    let acc = this.inter();
    for (;;) {
      if (this.s.cmd('cup') || this.isWord('U') || this.isWord('u')) { this.s.next(); acc = union(acc, this.inter()); continue; }
      if (this.s.cmd('setminus') || this.s.sym('-') || this.s.sym('\\\\')) { this.s.next(); acc = difference(acc, this.inter()); continue; }
      return acc;
    }
  }

  private inter(): RealSet {
    let acc = this.atom();
    while (this.s.cmd('cap')) { this.s.next(); acc = intersection(acc, this.atom()); }
    return acc;
  }

  private isWord(v: string) { return this.s.is('id', v); }

  private atom(): RealSet {
    const s = this.s;
    const k = s.peek();
    if (!k) throw new ParseError('Falta un intervalo.');
    if (s.cmd('Reals')) { s.next(); return REALS; }
    if (this.isWord('R')) { s.next(); return REALS; }
    if (s.cmd('emptyset')) { s.next(); return EMPTY; }
    if (s.sym('\\{')) return this.finite();
    if (s.sym('{') && s.sym('}', 1)) { s.next(); s.next(); return EMPTY; }
    if (s.sym('{') && s.peek(1)?.t !== 'num' && !s.sym('-', 1)) { // agrupación {…} sin barra
      s.next(); const v = this.set(); s.expectSym('}'); return v;
    }
    if (s.sym('{')) return this.finite('{', '}');
    if (s.sym('[') || s.sym('(') || s.sym(']')) return this.interval();
    if (s.cmd('complement')) { s.next(); return complement(this.atom()); }
    throw new ParseError(`No se reconoce «${k.v}». Escriba intervalos como [2, ∞) o (-∞, 1) ∪ (1, ∞).`);
  }

  private finite(open = '\\{', close = '\\}'): RealSet {
    const s = this.s;
    s.expectSym(open);
    const pts: RealSet = [];
    if (s.sym(close)) { s.next(); return EMPTY; }
    for (;;) {
      const q = this.number();
      if (q === null) throw new ParseError('Un conjunto de puntos solo puede contener números, p. ej. {1, 2}.');
      pts.push(point(q));
      if (s.sym(',') || s.sym(';')) { s.next(); continue; }
      s.expectSym(close);
      return union(pts);
    }
  }

  private interval(): RealSet {
    const s = this.s;
    const openTok = s.next()!.v;
    const loC = openTok === '[';
    const lo = this.endpoint('lo');
    if (!(s.sym(',') || s.sym(';'))) throw new ParseError('Separe los extremos del intervalo con una coma, p. ej. [1, 3).');
    s.next();
    const hi = this.endpoint('hi');
    const closeTok = s.peek();
    if (!closeTok || closeTok.t !== 'sym' || ![']', ')', '['].includes(closeTok.v)) throw new ParseError('Falta cerrar el intervalo con ] o ).');
    s.next();
    const hiC = closeTok.v === ']';
    if ((lo === null && loC) || (hi === null && hiC)) throw new ParseError('∞ no es un número real: el extremo infinito va siempre con paréntesis, p. ej. [2, ∞).');
    if (lo !== null && hi !== null) {
      const c = lo.cmp(hi);
      if (c > 0) throw new ParseError(`El intervalo está al revés: el extremo izquierdo (${lo}) debe ser menor que el derecho (${hi}).`);
      if (c === 0 && !(loC && hiC)) throw new ParseError(`Ese intervalo no contiene ningún número. Para un solo punto escriba {${lo}}.`);
    }
    return union([iv(lo, loC, hi, hiC)]);
  }

  /** Número racional o ±∞ (devuelve null para ∞, que el llamador interpreta según el lado). */
  private endpoint(side: 'lo' | 'hi'): Q | null {
    const s = this.s;
    let sign = 1;
    while (s.sym('-') || s.sym('+')) { if (s.next()!.v === '-') sign = -sign; }
    if (s.cmd('infty')) {
      s.next();
      if ((side === 'lo') !== (sign < 0)) throw new ParseError(side === 'lo' ? 'El extremo izquierdo no puede ser +∞.' : 'El extremo derecho no puede ser −∞.');
      return null;
    }
    const q = this.unsigned();
    if (q === null) throw new ParseError('Cada extremo debe ser un número (entero, decimal o fracción) o ∞.');
    return sign < 0 ? q.neg() : q;
  }

  private number(): Q | null {
    const s = this.s;
    let sign = 1;
    while (s.sym('-') || s.sym('+')) { if (s.next()!.v === '-') sign = -sign; }
    const q = this.unsigned();
    return q === null ? null : sign < 0 ? q.neg() : q;
  }

  /** Entero, decimal, \frac{a}{b} o a/b. */
  private unsigned(): Q | null {
    const s = this.s;
    let q: Q | null = null;
    if (s.is('num')) q = numFromStr(s.next()!.v);
    else if (s.cmd('frac')) {
      s.next();
      const a = this.braced(); const b = this.braced();
      if (b.isZero()) throw new ParseError('División entre cero en un extremo.');
      q = a.div(b);
    } else if (s.cmd('sqrt') || s.cmd('pi')) throw new ParseError('En estos ejercicios los extremos son números racionales: escriba el valor exacto como entero o fracción.');
    else return null;
    if (s.sym('/') && s.is('num', undefined, 1)) {
      s.next(); const d = numFromStr(s.next()!.v);
      if (d.isZero()) throw new ParseError('División entre cero en un extremo.');
      q = q.div(d);
    }
    return q;
  }

  private braced(): Q {
    const s = this.s;
    s.expectSym('{');
    const q = this.number();
    if (q === null) throw new ParseError('Las fracciones de los extremos deben tener números en el numerador y el denominador.');
    s.expectSym('}');
    return q;
  }
}

/** Interpreta un subconjunto de ℝ. Lanza ParseError con un mensaje para el usuario. */
export function parseIntervals(src: string): RealSet {
  const toks = tokenize(prepare(src)).filter(t => !(t.t === 'sym' && t.v === '\\,'));
  if (!toks.length) throw new ParseError('Escriba un intervalo o una unión de intervalos.');
  // «x ∈ …» o «Dom(f) = …»: se toma lo que sigue al último signo igual o a \in.
  let start = 0;
  toks.forEach((t, k) => { if ((t.t === 'sym' && t.v === '=') || (t.t === 'cmd' && t.v === 'in')) start = k + 1; });
  const s = new Stream(toks.slice(start));
  const v = new IntervalParser(s).set();
  if (!s.done()) throw new ParseError(`Sobra «${s.peek()!.v}» al final. Una los intervalos con ∪.`);
  return v;
}
