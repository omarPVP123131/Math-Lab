// Enlaces a la graficadora: la lista de objetos va en la dirección (#graficadora?d=3&b=…&e=…) para
// abrir una gráfica de un ejercicio, compartirla o volver a ella. También convierte la gráfica de una
// solución (PlotSpec) en renglones de la graficadora.
import type { PlotSpec } from './types';

export interface GraphLink { lines: string[]; dim?: 2 | 3; box?: number[] }

const toB64 = (s: string) => {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64 = (s: string) => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
};

/** Parámetros de la dirección (sin «?»): d (dimensión), b (ventana del plano o medio lado del cubo), e (renglones). */
export function encodeGraph(g: GraphLink): string {
  const ps: string[] = [];
  if (g.dim) ps.push(`d=${g.dim}`);
  if (g.box?.length) ps.push(`b=${g.box.map(v => Math.round(v * 1000) / 1000).join(',')}`);
  if (g.lines.length) ps.push(`e=${toB64(g.lines.join('\n'))}`);
  return ps.join('&');
}

/** Lee los parámetros; lo que no se entienda se ignora. */
export function decodeGraph(q: string): GraphLink {
  const out: GraphLink = { lines: [] };
  for (const part of q.replace(/^\?/, '').split('&')) {
    const [k, v = ''] = part.split('=');
    if (k === 'd' && (v === '2' || v === '3')) out.dim = Number(v) as 2 | 3;
    else if (k === 'b') {
      const b = v.split(',').map(Number);
      if ((b.length === 4 && b.every(Number.isFinite) && b[1] > b[0] && b[3] > b[2]) || (b.length === 1 && b[0] > 0)) out.box = b;
    } else if (k === 'e' && v) {
      try { out.lines = fromB64(v).split('\n').map(l => l.slice(0, 2000)).slice(0, 200); } catch { /* enlace dañado */ }
    }
  }
  return out;
}

const r3 = (v: number) => { const x = Math.round(v * 1000) / 1000; return Object.is(x, -0) ? '0' : String(x); };
const tuple = (p: number[]) => `(${p.map(r3).join(', ')})`;
/** ¿La etiqueta sirve como nombre en la graficadora («A», «P_1», «F'» no)? */
const nameOf = (label: string | undefined, upper: boolean) => {
  if (!label) return null;
  const plain = label.trim().replace(/ℓ/g, 'l').replace(/[₀-₉]/g, c => String(c.charCodeAt(0) - 0x2080));
  const m = /^([A-Za-z])(?:_?\{?(\d+)\}?)?$/.exec(plain);
  if (!m || (upper && !/[A-Z]/.test(m[1])) || (!upper && !/[a-z]/.test(m[1]))) return null;
  // x, y, z son las variables y e, i constantes de la graficadora: no sirven como nombre (el vector z de un complejo).
  if (!m[2] && /^[xyzei]$/.test(m[1])) return null;
  return m[2] ? `${m[1]}_${m[2]}` : m[1];
};

/**
 * Renglones de la graficadora que reproducen la gráfica de una solución: los puntos y vectores con su
 * nombre, las curvas con su ecuación si la traen (`src`) y si no como poligonal.
 */
export function plotToLines(p: PlotSpec): GraphLink {
  const lines: string[] = [];
  const used = new Set<string>();
  const uniq = (n: string | null) => (n && !used.has(n) ? (used.add(n), n) : null);
  for (const it of p.items) {
    if (it.t === 'pt' && it.open) continue; // punto hueco: no pertenece a la gráfica (la graficadora no los dibuja huecos)
    if (it.t === 'pt') {
      const n = uniq(nameOf(it.label, true));
      lines.push(n ? `${n} = ${tuple(it.p)}` : tuple(it.p));
    } else if (it.t === 'vec') {
      const n = uniq(nameOf(it.label?.replace(/^\\vec\{?|\}$/g, ''), false));
      const zero = it.from.every(v => v === 0);
      lines.push(`${n ? `${n} = ` : ''}Vector(${zero ? tuple(it.to) : `${tuple(it.from)}, ${tuple(it.to)}`})`);
    } else if (it.src === '') {
      continue; // parte de otra curva (la otra rama de una hipérbola)
    } else if (it.src) {
      const n = uniq(nameOf(it.label, false));
      lines.push(n && !/^[A-Za-z]\w*\s*[:=]|^[a-z]\w*\(\s*x\s*\)\s*=/.test(it.src) ? `${n}: ${it.src}` : it.src);
    } else {
      // Poligonal: a lo más ~120 vértices, y un renglón de menos de 2000 caracteres (el límite al leer el enlace).
      let line = '';
      for (let step = Math.max(1, Math.ceil(it.pts.length / 120)); ; step++) {
        const pts = it.pts.filter((_, k) => k % step === 0 || k === it.pts.length - 1);
        if (it.closed && !it.fill) pts.push(pts[0]);
        line = `${it.closed && it.fill ? 'Polygon' : 'Polyline'}(${pts.map(tuple).join(', ')})`;
        if (line.length < 2000 || pts.length <= 4) break;
      }
      lines.push(line);
    }
  }
  return { lines, dim: p.dim, box: p.dim === 2 ? p.box : [Math.max(...p.box)] };
}

/** Dirección de la graficadora con esa gráfica. */
export const graphHash = (g: GraphLink) => `#graficadora${g.lines.length || g.dim || g.box ? `?${encodeGraph(g)}` : ''}`;
