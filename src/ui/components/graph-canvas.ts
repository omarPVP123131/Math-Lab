// Lienzo de las respuestas graficadas: los puntos movibles de la respuesta sobre la graficadora, con los objetos
// que se construyen con ellos (la recta por A y B, la circunferencia de centro C que pasa por P…). Se descarga
// la primera vez que aparece un ejercicio de este tipo (como la graficadora).
import type { GraphAnswerSpec } from '../../domain/types';
import type { Entry } from '../../core/graph';
import { graphStart, handlesText, parseHandles, handleKey, toPolarDeg } from '../../checking/graph';
import { Grapher } from './grapher';

export interface GraphCanvasApi {
  el: HTMLElement;
  /** coloca los puntos según el texto (si se entiende); devuelve si se pudo */
  setText(text: string): boolean;
  /** vuelve a las posiciones iniciales */
  reset(): void;
}

const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
export function GraphCanvas(spec: GraphAnswerSpec, label: string, onChange: (text: string) => void): GraphCanvasApi {
  const start = graphStart(spec);
  const pos = new Map(start);
  const fixedX = new Map<string, number>();
  for (const t of spec.targets) if (t.t === 'values') t.names.forEach((n, i) => fixedX.set(n, t.xs[i]));
  // Sin límites estrictos (el lienzo muestra más que la ventana); solo los puntos de abscisa fija no se mueven en x.
  const lim = (v: number) => Math.max(-1000, Math.min(1000, v));
  const clamp = (n: string, p: number[]) => [fixedX.get(n) ?? lim(p[0]), lim(p[1])];

  const entries = (): Entry[] => {
    const out: Entry[] = (spec.given ?? []).map((text, i) => ({ id: `g${i}`, text, locked: true, color: 7, ...(spec.givenLabels?.[i] ? { label: spec.givenLabels[i] } : {}) }));
    spec.targets.forEach((t, k) => {
      const color = k % 6;
      for (const n of t.names) { const p = pos.get(n)!; out.push({ id: `h:${n}`, text: `${n} = (${p[0]}, ${p[1]})`, color }); }
      const [a, b] = t.names;
      const build = t.t === 'line' ? `Line(${a}, ${b})`
        : t.t === 'circle' ? `Circle(${a}, ${b})`
          : t.t === 'parabola' ? `(x - x(${b}))^2 + (y - y(${b}))^2 = ((x - x(${a})) (x(${b}) - x(${a})) + (y - y(${a})) (y(${b}) - y(${a})) + (x(${b}) - x(${a}))^2 + (y(${b}) - y(${a}))^2)^2 / ((x(${b}) - x(${a}))^2 + (y(${b}) - y(${a}))^2)`
            : t.t === 'values' ? `Polyline(${t.names.join(', ')})` : '';
      if (t.t === 'pointset' && t.polygon && t.names.length > 2) {
        // Polígono por orden de ángulo (si son las raíces, se ve el polígono regular).
        const ord = [...t.names].sort((a2, b2) => toPolarDeg(pos.get(a2)!)[1] - toPolarDeg(pos.get(b2)!)[1]);
        out.push({ id: `c${k}`, text: `Polygon(${ord.join(', ')})`, locked: true, color });
      } else if (t.t === 'values' && t.bars) t.bars.forEach(([l, r], i) => { const n = t.names[i]; out.push({ id: `c${k}-${i}`, text: `Polygon((${l}, 0), (${r}, 0), (${r}, y(${n})), (${l}, y(${n})))`, locked: true, color }); });
      else if (build) out.push({ id: `c${k}`, text: build, locked: true, color });
    });
    return out;
  };

  const grapher = Grapher({
    label, dim: 2, box: spec.box, snap: spec.snap, polar: spec.polar, axisNames: spec.axes, wheel: 'ctrl', height: 420,
    onDrag(name, p) {
      const q = clamp(name, p);
      const old = pos.get(name);
      if (old && near(old[0], q[0]) && near(old[1], q[1])) return;
      pos.set(name, q);
      grapher.set(entries());
      onChange(handlesText(pos, spec));
    },
  });
  grapher.el.classList.add('gi-canvas');
  grapher.set(entries());

  return {
    el: grapher.el,
    setText(text) {
      let m: Map<string, number[]>;
      try { m = parseHandles(text); } catch { return false; }
      let any = false;
      for (const n of pos.keys()) { const p = m.get(handleKey(n)); if (p) { pos.set(n, clamp(n, p)); any = true; } }
      if (any) grapher.set(entries());
      return any;
    },
    reset() { for (const [n, p] of start) pos.set(n, p); grapher.set(entries()); },
  };
}
