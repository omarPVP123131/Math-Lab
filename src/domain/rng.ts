// Generador pseudoaleatorio determinista: misma semilla ⇒ mismo ejercicio.
/** mulberry32 */
export class Rng {
  private s: number;
  constructor(seed: number) { this.s = seed >>> 0; }
  next(): number {
    let t = (this.s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(a: number, b: number): number { return a + Math.floor(this.next() * (b - a + 1)); }
  /** entero en [a,b] distinto de 0 */
  nz(a: number, b: number): number { let x = 0; while (x === 0) x = this.int(a, b); return x; }
  pick<T>(xs: readonly T[]): T { return xs[Math.floor(this.next() * xs.length)]; }
  bool(p = 0.5) { return this.next() < p; }
  shuffle<T>(xs: T[]): T[] { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  sample<T>(xs: readonly T[], k: number): T[] { return this.shuffle([...xs]).slice(0, k); }
}
