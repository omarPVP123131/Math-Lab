// Aritmética racional exacta con BigInt.
const babs = (a: bigint) => (a < 0n ? -a : a);
export function bgcd(a: bigint, b: bigint): bigint {
  a = babs(a); b = babs(b);
  while (b) { [a, b] = [b, a % b]; }
  return a;
}

export class Q {
  readonly n: bigint;
  readonly d: bigint;
  constructor(n: bigint | number, d: bigint | number = 1n) {
    let N = BigInt(n), D = BigInt(d);
    if (D === 0n) throw new Error('División entre cero');
    if (D < 0n) { N = -N; D = -D; }
    const g = bgcd(N, D) || 1n;
    this.n = N / g; this.d = D / g;
  }
  static of(n: number | bigint, d: number | bigint = 1): Q { return new Q(BigInt(n), BigInt(d)); }
  static readonly ZERO = new Q(0n);
  static readonly ONE = new Q(1n);
  add(o: Q) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o: Q) { return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o: Q) { return new Q(this.n * o.n, this.d * o.d); }
  div(o: Q) { return new Q(this.n * o.d, this.d * o.n); }
  neg() { return new Q(-this.n, this.d); }
  inv() { return new Q(this.d, this.n); }
  pow(k: number): Q {
    if (k < 0) return this.inv().pow(-k);
    let r: Q = Q.ONE; for (let i = 0; i < k; i++) r = r.mul(this); return r;
  }
  isZero() { return this.n === 0n; }
  isOne() { return this.n === 1n && this.d === 1n; }
  isInt() { return this.d === 1n; }
  sign() { return this.n > 0n ? 1 : this.n < 0n ? -1 : 0; }
  abs() { return this.n < 0n ? this.neg() : this; }
  eq(o: Q) { return this.n === o.n && this.d === o.d; }
  cmp(o: Q) { const x = this.n * o.d - o.n * this.d; return x > 0n ? 1 : x < 0n ? -1 : 0; }
  toNumber() { return Number(this.n) / Number(this.d); }
  /** floor como bigint */
  floor(): bigint { const q = this.n / this.d; return (this.n < 0n && q * this.d !== this.n) ? q - 1n : q; }
  /** LaTeX del valor (con signo). */
  tex(): string {
    if (this.d === 1n) return this.n.toString();
    const s = this.n < 0n ? '-' : '';
    return `${s}\\frac{${babs(this.n)}}{${this.d}}`;
  }
  toString() { return this.d === 1n ? `${this.n}` : `${this.n}/${this.d}`; }
}
