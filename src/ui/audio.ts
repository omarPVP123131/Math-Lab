// Síntesis de sonido para el entrenamiento auditivo (Web Audio): un timbre parecido al de un piano
// (armónicos que decaen) con envolvente de ataque rápido. Sin archivos de audio: funciona sin conexión.
import type { AudioSpec } from '../domain/types';
import { FP, freq, type FullPitch } from '../core/music/theory';

let ctx: AudioContext | null = null;
let wave: PeriodicWave | null = null;
let current: { stop(): void } | null = null;

function context(): AudioContext | null {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    ctx = new AC();
    // Armónicos con amplitudes decrecientes (timbre de cuerda percutida).
    const n = 12, real = new Float32Array(n), imag = new Float32Array(n);
    const amp = [0, 1, 0.55, 0.32, 0.22, 0.14, 0.1, 0.06, 0.05, 0.03, 0.02, 0.015];
    for (let i = 1; i < n; i++) imag[i] = amp[i];
    wave = ctx.createPeriodicWave(real, imag);
  }
  return ctx;
}

export const audioSupported = () => typeof window !== 'undefined' && !!(window.AudioContext ?? (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext);

/** Reproduce el fragmento; devuelve su duración en segundos. Detiene lo que estuviera sonando. */
export function play(spec: AudioSpec, onEnd?: () => void): number {
  const ac = context();
  if (!ac) return 0;
  current?.stop();
  void ac.resume();
  const beat = 60 / (spec.bpm ?? 80);
  const t0 = ac.currentTime + 0.06;
  const master = ac.createGain();
  master.gain.value = 0.9;
  const comp = ac.createDynamicsCompressor();
  master.connect(comp).connect(ac.destination);
  const oscs: OscillatorNode[] = [];
  let end = 0;
  for (const ev of spec.events) {
    const start = t0 + ev.t * beat, dur = Math.max(0.25, ev.d * beat);
    const level = (0.32 / Math.sqrt(ev.p.length)) * (ev.v ?? 1);
    for (const code of ev.p) {
      const f = freq(FP(code));
      const osc = ac.createOscillator();
      if (wave) osc.setPeriodicWave(wave); else osc.type = 'triangle';
      osc.frequency.value = f;
      const g = ac.createGain();
      // Las notas graves suenan más tiempo; las agudas decaen antes.
      const decay = Math.min(2.4, Math.max(0.7, 300 / f));
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(level, start + 0.012);
      g.gain.setTargetAtTime(level * 0.45, start + 0.012, decay / 3);
      g.gain.setTargetAtTime(0, start + dur, 0.09);
      osc.connect(g).connect(master);
      osc.start(start);
      osc.stop(start + dur + 0.6);
      oscs.push(osc);
    }
    end = Math.max(end, ev.t * beat + Math.max(0.25, ev.d * beat) + 0.3);
  }
  let done = false;
  const timer = setTimeout(() => { if (!done) { done = true; current = null; onEnd?.(); } }, (end + 0.1) * 1000);
  current = {
    stop() {
      if (done) return;
      done = true; clearTimeout(timer);
      const now = ac.currentTime;
      master.gain.setTargetAtTime(0, now, 0.03);
      oscs.forEach(o => { try { o.stop(now + 0.2); } catch { /* ya detenido */ } });
      current = null; onEnd?.();
    },
  };
  return end;
}
export function stopAudio() { current?.stop(); }

/** Toca notas al momento (una tecla del piano o un acorde), sin detener lo que esté sonando. */
export function playPitches(ps: FullPitch[], dur = 1.1, gap = 0): void {
  const ac = context();
  if (!ac || !ps.length) return;
  void ac.resume();
  const t0 = ac.currentTime + 0.02;
  const level = 0.3 / Math.sqrt(gap ? 1 : ps.length);
  ps.forEach((p, i) => {
    const f = freq(p);
    const start = t0 + i * gap;
    const osc = ac.createOscillator();
    if (wave) osc.setPeriodicWave(wave); else osc.type = 'triangle';
    osc.frequency.value = f;
    const g = ac.createGain();
    const decay = Math.min(2.4, Math.max(0.7, 300 / f));
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(level, start + 0.012);
    g.gain.setTargetAtTime(level * 0.45, start + 0.012, decay / 3);
    g.gain.setTargetAtTime(0, start + dur, 0.09);
    osc.connect(g).connect(ac.destination);
    osc.start(start);
    osc.stop(start + dur + 0.6);
  });
}

/** Reloj del audio (segundos) para programar el metrónomo; null sin Web Audio. */
export function audioClock(): AudioContext | null {
  const ac = context();
  if (ac) void ac.resume();
  return ac;
}

/** Golpe del metrónomo en el instante `at` del reloj de audio: `level` 2 = tiempo fuerte, 1 = acento, 0 = débil. */
export function clickAt(at: number, level: 0 | 1 | 2, volume = 0.8): void {
  const ac = context();
  if (!ac) return;
  const osc = ac.createOscillator();
  osc.type = 'square';
  osc.frequency.value = level === 2 ? 1760 : level === 1 ? 1320 : 990;
  const g = ac.createGain();
  const peak = (level === 2 ? 0.32 : level === 1 ? 0.22 : 0.15) * volume;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(peak, at + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
  osc.connect(g).connect(ac.destination);
  osc.start(at);
  osc.stop(at + 0.06);
}
