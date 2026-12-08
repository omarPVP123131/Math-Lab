// Lienzo interactivo de la graficadora: dibuja una escena (src/core/graph) en SVG y permite moverse por
// ella. En el plano: arrastrar para desplazar, rueda o pellizco para acercar, puntos libres que se
// arrastran (o se mueven con las flechas). En el espacio: proyección ortogonal que gira al arrastrar.
import { buildScene, fmt, isBreak, niceStep, type Drawable, type Entry, type Scene } from '../../core/graph';
import { h } from '../dom';
import { esc } from '../adapters/katex';

export interface GrapherOpts {
  /** nombre accesible del lienzo */
  label: string;
  /** dimensión fija (si no, la de la escena) */
  dim?: 2 | 3;
  /** ventana inicial del plano [x0, x1, y0, y1] (se ajusta con la misma escala en los dos ejes) */
  box?: number[];
  /** medio lado inicial del cubo del espacio */
  L?: number;
  /** alto del lienzo en px */
  height?: number;
  /** cuadrícula a la que se ajustan los puntos arrastrados (si no, una fracción de la cuadrícula visible) */
  snap?: number;
  /** cuadrícula polar (radios múltiplos de dr, ángulos múltiplos de deg grados): se dibuja y los puntos se ajustan a ella */
  polar?: { dr: number; deg: number };
  /** nombres de los ejes (por omisión x, y) */
  axisNames?: [string, string];
  /** la rueda del ratón acerca siempre (página de la graficadora) o solo con Ctrl (dentro de un ejercicio) */
  wheel?: 'always' | 'ctrl';
  /** se movió un punto libre: el dueño actualiza los renglones y llama a set() */
  onDrag?(name: string, p: number[]): void;
  onDragEnd?(name: string): void;
}

export interface GrapherApi {
  el: HTMLElement;
  set(entries: Entry[]): Scene;
  scene(): Scene;
  /** vuelve a la vista inicial */
  reset(): void;
  /** cambia la ventana del plano o el cubo del espacio */
  view(box?: number[], L?: number): void;
  setDim(d?: 2 | 3): void;
}

const f1 = (v: number) => (Math.round(v * 10) / 10).toString();
/** «F_1» → «F₁» en las etiquetas. */
const subs = (t: string) => t.replace(/_\{?(\d+)\}?/g, (_, d: string) => [...d].map(c => String.fromCharCode(0x2080 + Number(c))).join(''));
const CLAMP = 1e5;
const cl = (v: number) => Math.max(-CLAMP, Math.min(CLAMP, v));

export function Grapher(o: GrapherOpts): GrapherApi {
  const H0 = o.height ?? 420;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'gr-svg');
  svg.setAttribute('tabindex', '0');
  svg.setAttribute('role', 'group');
  svg.setAttribute('aria-label', o.label);
  const desc = h('p', { class: 'sr-only', id: `gr-d${Math.random().toString(36).slice(2, 8)}` });
  svg.setAttribute('aria-describedby', desc.id);
  const zoomIn = h('button', { type: 'button', class: 'gr-btn', 'aria-label': 'Acercar', title: 'Acercar', html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' });
  const zoomOut = h('button', { type: 'button', class: 'gr-btn', 'aria-label': 'Alejar', title: 'Alejar', html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>' });
  const home = h('button', { type: 'button', class: 'gr-btn', 'aria-label': 'Vista inicial', title: 'Vista inicial', html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/></svg>' });
  const hint = h('div', { class: 'gr-hint', 'aria-hidden': 'true' });
  const el = h('div', { class: 'grapher' }, h('div', { class: 'gr-tools' }, zoomIn, zoomOut, home), hint, desc);
  el.prepend(svg as unknown as Node as HTMLElement);
  el.style.setProperty('--gr-h', `${H0}px`);

  let entries: Entry[] = [];
  let forced: 2 | 3 | undefined;
  let scene: Scene = buildScene([]);
  let dim: 2 | 3 = o.dim ?? 2;
  let W = 600, H = H0;
  // Plano: centro y escala (px por unidad). Espacio: ángulos de la cámara y medio lado del cubo.
  let cx = 0, cy = 0, s = 30;
  let theta = 0.45, phi = 0.38, L = o.L ?? 6;
  const initial = () => {
    const b = o.box ?? [-10, 10, -10, 10];
    cx = (b[0] + b[1]) / 2; cy = (b[2] + b[3]) / 2;
    s = Math.min(W / (b[1] - b[0]), H / (b[3] - b[2]));
    theta = 0.45; phi = 0.38; L = o.L ?? 6;
  };
  let sized = false;

  const box = () => [cx - W / 2 / s, cx + W / 2 / s, cy - H / 2 / s, cy + H / 2 / s];
  const X = (x: number) => cl(W / 2 + (x - cx) * s);
  const Y = (y: number) => cl(H / 2 - (y - cy) * s);
  const toWorld = (px: number, py: number) => [cx + (px - W / 2) / s, cy - (py - H / 2) / s];

  // Proyección ortogonal del espacio.
  const S3 = () => Math.min(W, H) / (2 * L * 1.75);
  const proj = (p: number[]): [number, number, number] => {
    const [x, y, z] = p;
    const r = -x * Math.sin(theta) + y * Math.cos(theta);
    const u = -Math.sin(phi) * (x * Math.cos(theta) + y * Math.sin(theta)) + Math.cos(phi) * z;
    const d = Math.cos(phi) * (x * Math.cos(theta) + y * Math.sin(theta)) + Math.sin(phi) * z;
    const k = S3();
    return [W / 2 + r * k, H / 2 - u * k, d];
  };

  const snapStep = () => o.snap ?? niceStep(W / s, Math.max(4, W / 90)) / 4;
  const snap = (v: number) => { const st = snapStep(); return Math.round(Math.round(v / st) * st * 1e9) / 1e9; };
  /** Ajuste de un punto: a la cuadrícula polar si la hay; si no, a la cartesiana. */
  const snapPt = (p: number[]): number[] => {
    if (!o.polar) return [snap(p[0]), snap(p[1])];
    const r = Math.round(Math.hypot(p[0], p[1]) / o.polar.dr) * o.polar.dr;
    if (r < 1e-12) return [0, 0];
    const st = (o.polar.deg * Math.PI) / 180, th = Math.round(Math.atan2(p[1], p[0]) / st) * st;
    const c = (v: number) => (Math.abs(v - Math.round(v)) < 1e-12 ? Math.round(v) : v);
    return [c(r * Math.cos(th)), c(r * Math.sin(th))];
  };

  function arrow(x1: number, y1: number, x2: number, y2: number, cls: string, size = 9): string {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const p = (t: number) => `${f1(x2 - size * Math.cos(a + t))},${f1(y2 - size * Math.sin(a + t))}`;
    return `<polygon points="${f1(x2)},${f1(y2)} ${p(0.42)} ${p(-0.42)}" class="${cls}"/>`;
  }

  function pathD(pts: number[][], P: (q: number[]) => number[], closed?: boolean): string {
    let d = '', pen = false;
    for (const q of pts) {
      if (isBreak(q)) { pen = false; continue; }
      const [a, b] = P(q);
      d += `${pen ? 'L' : 'M'}${f1(a)} ${f1(b)}`;
      pen = true;
    }
    return closed && d ? `${d}Z` : d;
  }

  /** Etiqueta de una poligonal: en un punto visible hacia el 70 % del trazo. */
  function pathLabel(pts: number[][], P: (q: number[]) => number[]): [number, number] | null {
    const vis = pts.filter(q => !isBreak(q)).map(P).filter(([a, b]) => a > 14 && a < W - 24 && b > 16 && b < H - 10);
    if (!vis.length) return null;
    const q = vis[Math.floor(vis.length * 0.72)];
    return [q[0], q[1]];
  }

  function itemsSvg(ds: Drawable[], P: (q: number[]) => number[]): string {
    const out: string[] = [], labels: string[] = [];
    // Etiquetas sin encimarse: se prueba arriba a la derecha, arriba a la izquierda, abajo a la derecha y abajo a la izquierda.
    const boxes: number[][] = [];
    const lbl = (x: number, y: number, t: string, c: number) => {
      const text = subs(t), w = 8.5 * [...text].length + 2, hh = 15;
      const cands: [number, number, boolean][] = [[x + 7, y - 7, false], [x - 7, y - 7, true], [x + 7, y + 18, false], [x - 7, y + 18, true]];
      const fits = (cd: [number, number, boolean]) => { const l = cd[2] ? cd[0] - w : cd[0]; return [l, cd[1] - hh + 3, l + w, cd[1] + 3]; };
      const pick = cands.find(cd => { const b = fits(cd); return !boxes.some(o => b[0] < o[2] && o[0] < b[2] && b[1] < o[3] && o[1] < b[3]); }) ?? cands[0];
      boxes.push(fits(pick));
      labels.push(`<text x="${f1(pick[0])}" y="${f1(pick[1])}"${pick[2] ? ' text-anchor="end"' : ''} class="gr-label gr-c${c}">${esc(text)}</text>`);
    };
    for (const d of ds) {
      if (d.t === 'path') {
        out.push(`<path d="${pathD(d.pts, P, d.closed)}" class="gr-path gr-c${d.color}${d.fill ? ' fill' : ''}${d.dash ? ' dash' : ''}"/>`);
        if (d.label) { const at = pathLabel(d.pts, P); if (at) lbl(at[0], at[1], d.label, d.color); }
      } else if (d.t === 'vec') {
        const [x1, y1] = P(d.from), [x2, y2] = P(d.to);
        out.push(`<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" class="gr-path gr-c${d.color}"/>${Math.hypot(x2 - x1, y2 - y1) > 4 ? arrow(x1, y1, x2, y2, `gr-head gr-c${d.color}`, 11) : ''}`);
        if (d.label) lbl((x1 + x2) / 2, (y1 + y2) / 2, d.label, d.color);
      }
    }
    for (const d of ds) {
      if (d.t !== 'pt') continue;
      const [x, y] = P(d.p);
      if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
      if (d.drag) {
        const coords = d.p.slice(0, 2).map(v => fmt(v)).join(', ');
        out.push(`<g class="gr-drag" data-drag="${esc(d.drag)}" tabindex="0" role="button" aria-roledescription="punto movible" aria-label="Punto ${esc(d.drag)} en (${coords}). Muévelo con las flechas."><circle cx="${f1(x)}" cy="${f1(y)}" r="16" class="gr-hit"/><circle cx="${f1(x)}" cy="${f1(y)}" r="7" class="gr-pt gr-c${d.color} big"/></g>`);
      } else out.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="4.5" class="gr-pt gr-c${d.color}${d.hollow ? ' hollow' : ''}"/>`);
      if (d.label) lbl(x, y, d.label, d.color);
    }
    return out.join('') + labels.join('');
  }

  function render2(): string {
    const [x0, x1, y0, y1] = box();
    const major = niceStep(x1 - x0, Math.max(4, W / 90));
    const minor = major / (String(major).startsWith('2') ? 4 : 5);
    const grid: string[] = [], gridMinor: string[] = [], ticks: string[] = [];
    const ax = Y(0), ay = X(0);
    const tickY = Math.min(Math.max(ax, 4), H - 18), tickX = Math.min(Math.max(ay, 30), W - 4);
    if (minor * s >= 7) {
      for (let x = Math.ceil(x0 / minor) * minor; x <= x1; x += minor) gridMinor.push(`M${f1(X(x))} 0V${H}`);
      for (let y = Math.ceil(y0 / minor) * minor; y <= y1; y += minor) gridMinor.push(`M0 ${f1(Y(y))}H${W}`);
    }
    for (let k = Math.ceil(x0 / major); k * major <= x1; k++) {
      const x = k * major, px = X(x);
      grid.push(`M${f1(px)} 0V${H}`);
      if (k !== 0 && px > 14 && px < W - 14) ticks.push(`<text x="${f1(px)}" y="${f1(tickY + 13)}" text-anchor="middle" class="gr-tick">${fmt(x).replace('-', '−')}</text>`);
    }
    for (let k = Math.ceil(y0 / major); k * major <= y1; k++) {
      const y = k * major, py = Y(y);
      grid.push(`M0 ${f1(py)}H${W}`);
      if (k !== 0 && py > 12 && py < H - 8) ticks.push(`<text x="${f1(tickX - 5)}" y="${f1(py + 4)}" text-anchor="end" class="gr-tick">${fmt(y).replace('-', '−')}</text>`);
    }
    const axes: string[] = [];
    const [nx, ny] = o.axisNames ?? ['x', 'y'];
    if (ax >= 0 && ax <= H) axes.push(`<line x1="0" y1="${f1(ax)}" x2="${W}" y2="${f1(ax)}" class="gr-axis"/>${arrow(W - 10, ax, W - 1, ax, 'gr-axhead')}<text x="${W - 8 - 8 * nx.length}" y="${f1(ax - 8)}" class="gr-axname">${esc(nx)}</text>`);
    if (ay >= 0 && ay <= W) axes.push(`<line x1="${f1(ay)}" y1="${H}" x2="${f1(ay)}" y2="0" class="gr-axis"/>${arrow(ay, 10, ay, 1, 'gr-axhead')}<text x="${f1(ay + 9)}" y="14" class="gr-axname">${esc(ny)}</text>`);
    // Cuadrícula polar: circunferencias cada dr y rayos cada deg grados (hasta la esquina más lejana visible).
    const polar: string[] = [];
    if (o.polar) {
      const rmax = Math.max(...[[x0, y0], [x0, y1], [x1, y0], [x1, y1]].map(([a, b]) => Math.hypot(a, b)));
      for (let r = o.polar.dr; r <= rmax && r * s < 1e5; r += o.polar.dr) { const R = r * s; polar.push(`M${f1(X(0) - R)} ${f1(Y(0))}a${f1(R)} ${f1(R)} 0 1 0 ${f1(2 * R)} 0a${f1(R)} ${f1(R)} 0 1 0 ${f1(-2 * R)} 0`); }
      for (let a = 0; a < 360; a += o.polar.deg) { const t = (a * Math.PI) / 180; polar.push(`M${f1(X(0))} ${f1(Y(0))}L${f1(X(rmax * Math.cos(t)))} ${f1(Y(rmax * Math.sin(t)))}`); }
    }
    const ds = scene.draw({ dim: 2, box: box(), px: W });
    return `${o.polar ? '' : `<path d="${gridMinor.join('')}" class="gr-grid minor"/>`}<path d="${grid.join('')}" class="gr-grid${o.polar ? ' minor' : ''}"/>${polar.length ? `<path d="${polar.join('')}" class="gr-grid polar"/>` : ''}${axes.join('')}${ticks.join('')}${itemsSvg(ds, q => [X(q[0]), Y(q[1])])}`;
  }

  function render3(): string {
    const st = niceStep(2 * L, 8);
    const P = (q: number[]) => proj(q);
    const grid: string[] = [];
    for (let k = Math.ceil(-L / st); k * st <= L + 1e-9; k++) {
      const v = k * st;
      grid.push(pathD([[v, -L, 0], [v, L, 0]], P), pathD([[-L, v, 0], [L, v, 0]], P));
    }
    const axes = (['x', 'y', 'z'] as const).map((n, i) => {
      const a = [0, 0, 0], b = [0, 0, 0]; a[i] = -L; b[i] = L * 1.12;
      const [x1, y1] = P(a), [x2, y2] = P(b);
      const ticks: string[] = [];
      for (let k = Math.ceil(-L / st); k * st <= L + 1e-9; k++) {
        if (!k) continue;
        const q = [0, 0, 0]; q[i] = k * st;
        const [tx, ty] = P(q);
        ticks.push(`<text x="${f1(tx + (i === 2 ? -6 : 0))}" y="${f1(ty + (i === 2 ? 4 : 13))}" text-anchor="${i === 2 ? 'end' : 'middle'}" class="gr-tick">${fmt(k * st).replace('-', '−')}</text>`);
      }
      return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" class="gr-axis"/>${arrow(x1, y1, x2, y2, 'gr-axhead')}<text x="${f1(x2 + 6)}" y="${f1(y2 - 4)}" class="gr-axname">${n}</text>${ticks.join('')}`;
    });
    // Cubo de referencia.
    const c = [-L, L];
    const edges: string[] = [];
    for (const a of c) for (const b of c) {
      edges.push(pathD([[-L, a, b], [L, a, b]], P), pathD([[a, -L, b], [a, L, b]], P), pathD([[a, b, -L], [a, b, L]], P));
    }
    const ds = scene.draw({ dim: 3, L });
    const depth = (d: Drawable) => {
      const pts = d.t === 'path' ? d.pts.filter(q => !isBreak(q)) : d.t === 'vec' ? [d.from, d.to] : [d.p];
      return pts.length ? pts.reduce((sum, q) => sum + proj(q)[2], 0) / pts.length : 0;
    };
    // Primero los planos (de atrás hacia delante), luego lo demás, también por profundidad.
    const planes = ds.filter(d => d.t === 'path' && d.fill).sort((a, b) => depth(a) - depth(b));
    const rest = ds.filter(d => !(d.t === 'path' && d.fill)).sort((a, b) => depth(a) - depth(b));
    return `<path d="${edges.join('')}" class="gr-cube"/><path d="${grid.join('')}" class="gr-grid"/>${itemsSvg(planes, P)}${axes.join('')}${itemsSvg(rest, P)}`;
  }

  let frame = 0;
  function render() {
    frame = 0;
    const focused = (document.activeElement as Element | null)?.closest?.('[data-drag]')?.getAttribute('data-drag');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', String(W));
    svg.setAttribute('height', String(H));
    svg.innerHTML = dim === 2 ? render2() : render3();
    hint.textContent = dim === 3 ? 'Arrastra para girar' : '';
    if (focused) (svg.querySelector(`[data-drag="${CSS.escape(focused)}"]`) as SVGGElement | null)?.focus();
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(render); };

  function describe() {
    const items = scene.objs.filter(x => !x.hidden).map(x => x.info || (x.name ? `${x.name} (${KIND_NAME[x.kind]})` : KIND_NAME[x.kind]));
    desc.textContent = `${dim === 3 ? 'Vista en el espacio.' : 'Plano cartesiano.'} ${items.length ? `Objetos: ${items.join('; ')}.` : 'Sin objetos.'}`;
  }

  // ---- tamaño ----
  const measure = () => {
    const w = Math.round(el.clientWidth);
    if (!w) return;
    const h0 = Math.round(el.clientHeight) || H0;
    if (w === W && h0 === H && sized) return;
    W = w; H = h0;
    if (!sized) { sized = true; initial(); }
    render();
  };
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(measure).observe(el);
  requestAnimationFrame(measure);

  // ---- interacción ----
  const pointers = new Map<number, { x: number; y: number }>();
  let dragging: string | null = null;
  let pinch = 0;
  const local = (ev: PointerEvent | WheelEvent) => { const r = svg.getBoundingClientRect(); return [(ev.clientX - r.left) * (W / r.width), (ev.clientY - r.top) * (H / r.height)]; };
  const zoomAt = (k: number, px = W / 2, py = H / 2) => {
    if (dim === 3) { L = Math.min(1000, Math.max(0.5, L / k)); schedule(); return; }
    const [wx, wy] = toWorld(px, py);
    s = Math.min(1e5, Math.max(0.05, s * k));
    cx = wx - (px - W / 2) / s; cy = wy + (py - H / 2) / s;
    schedule();
  };
  const move = (name: string, p: number[]) => o.onDrag?.(name, p);

  svg.addEventListener('pointerdown', ev => {
    const target = (ev.target as Element).closest('[data-drag]');
    svg.setPointerCapture(ev.pointerId);
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (target && dim === 2 && pointers.size === 1) { dragging = target.getAttribute('data-drag'); (target as SVGGElement).focus(); el.classList.add('dragging'); }
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); dragging = null; }
    ev.preventDefault();
  });
  svg.addEventListener('pointermove', ev => {
    const prev = pointers.get(ev.pointerId);
    if (!prev) return;
    const cur = { x: ev.clientX, y: ev.clientY };
    if (pointers.size === 2) {
      pointers.set(ev.pointerId, cur);
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) zoomAt(d / pinch);
      pinch = d;
      return;
    }
    pointers.set(ev.pointerId, cur);
    if (dragging) {
      const [px, py] = local(ev);
      const [wx, wy] = toWorld(px, py);
      move(dragging, snapPt([wx, wy]));
      return;
    }
    const r = svg.getBoundingClientRect(), k = W / r.width;
    const dx = (cur.x - prev.x) * k, dy = (cur.y - prev.y) * k;
    if (dim === 2) { cx -= dx / s; cy += dy / s; } else { theta -= dx * 0.008; phi = Math.max(-1.5, Math.min(1.5, phi + dy * 0.008)); }
    schedule();
  });
  const end = (ev: PointerEvent) => {
    pointers.delete(ev.pointerId);
    if (pointers.size < 2) pinch = 0;
    if (dragging && !pointers.size) { const n = dragging; dragging = null; el.classList.remove('dragging'); o.onDragEnd?.(n); }
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  svg.addEventListener('wheel', ev => {
    if (o.wheel === 'ctrl' && !ev.ctrlKey && !ev.metaKey) return;
    ev.preventDefault();
    const [px, py] = local(ev);
    zoomAt(Math.exp(-ev.deltaY * (ev.deltaMode === 1 ? 0.05 : 0.0015)), px, py);
  }, { passive: false });
  svg.addEventListener('keydown', ev => {
    const pt = (ev.target as Element).closest?.('[data-drag]');
    const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    if (pt && dim === 2 && arrows[ev.key]) {
      const name = pt.getAttribute('data-drag')!;
      const v = scene.value(name);
      if (Array.isArray(v)) {
        const st = snapStep() * (ev.shiftKey ? 4 : 1), [ddx, ddy] = arrows[ev.key];
        if (o.polar) {
          // ↑↓ cambian el radio y ←→ el ángulo (← en sentido contrario a las agujas del reloj).
          const k = ev.shiftKey ? 3 : 1;
          const r = Math.max(0, Math.hypot(v[0], v[1]) + ddy * o.polar.dr * k), t = Math.atan2(v[1], v[0]) - (ddx * k * o.polar.deg * Math.PI) / 180;
          move(name, snapPt([r * Math.cos(t), r * Math.sin(t)]));
        } else move(name, [snap(v[0] + ddx * st), snap(v[1] + ddy * st)]);
        o.onDragEnd?.(name);
      }
      ev.preventDefault();
      return;
    }
    if (arrows[ev.key]) {
      const [ddx, ddy] = arrows[ev.key];
      if (dim === 2) { cx += (ddx * W) / 10 / s; cy += (ddy * H) / 10 / s; } else { theta += ddx * 0.12; phi = Math.max(-1.5, Math.min(1.5, phi - ddy * 0.12)); }
      schedule(); ev.preventDefault();
    } else if (ev.key === '+' || ev.key === '=') { zoomAt(1.25); ev.preventDefault(); }
    else if (ev.key === '-' || ev.key === '_') { zoomAt(0.8); ev.preventDefault(); }
    else if (ev.key === '0' || ev.key === 'Home') { initial(); schedule(); ev.preventDefault(); }
  });
  zoomIn.addEventListener('click', () => zoomAt(1.4));
  zoomOut.addEventListener('click', () => zoomAt(1 / 1.4));
  home.addEventListener('click', () => { initial(); render(); });

  const api: GrapherApi = {
    el,
    set(next) {
      entries = next;
      scene = buildScene(entries, o.dim ? { dim: o.dim } : forced ? { dim: forced } : {});
      dim = o.dim ?? forced ?? scene.dim;
      el.dataset.dim = String(dim);
      describe();
      if (sized) schedule();
      return scene;
    },
    scene: () => scene,
    reset() { initial(); render(); },
    view(b, l) { if (b) o.box = b; if (l) o.L = l; initial(); if (sized) render(); },
    setDim(d) { forced = d; api.set(entries); },
  };
  return api;
}

const KIND_NAME: Record<string, string> = {
  number: 'número', slider: 'deslizador', point: 'punto', vector: 'vector', function: 'función', line: 'recta', implicit: 'curva',
  segment: 'segmento', ray: 'semirrecta', polygon: 'polígono', polyline: 'poligonal', circle: 'circunferencia', curve: 'curva paramétrica',
  plane: 'plano', surface: 'superficie', sum: 'suma de Riemann', integral: 'integral', points: 'puntos',
};
