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

/**
 * Generador inclinado hacia lo sencillo (nivel Básico, desde 0.35.0): los enteros tienden al de menor valor
 * absoluto del intervalo (a 0 si el intervalo lo contiene) y `pick` a las primeras opciones, que en los
 * generadores son las más directas. Cualquier valor sigue siendo posible, así que los ejercicios siguen siendo
 * válidos; `bool`, `shuffle` y `sample` no cambian.
 */
export class SimpleRng extends Rng {
  /** Exponente de la inclinación: u^γ con u uniforme en [0, 1). */
  static readonly GAMMA = 1.8;
  private low(n: number): number { return Math.min(n - 1, Math.floor(Math.pow(this.next(), SimpleRng.GAMMA) * n)); }
  override int(a: number, b: number): number {
    if (b <= a) return a;
    if (a >= 0) return a + this.low(b - a + 1);
    if (b <= 0) return b - this.low(b - a + 1);
    // El intervalo contiene el 0: se elige el valor absoluto inclinado y después el signo.
    for (;;) {
      const m = this.low(Math.max(-a, b) + 1), x = m === 0 || this.next() < 0.5 ? m : -m;
      if (x >= a && x <= b) return x;
    }
  }
  override pick<T>(xs: readonly T[]): T { return xs[this.low(xs.length)]; }
}

