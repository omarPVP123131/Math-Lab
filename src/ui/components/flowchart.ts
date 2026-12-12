// Dibuja un FlowSpec (dominio) como diagrama de flujo en SVG (0.57.0). Cada bloque tiene una entrada arriba al
// centro y una salida abajo al centro. Un rombo con Si y SiNo abre dos columnas (Sí a la derecha, No a la
// izquierda) que se juntan abajo en un punto; una cadena «Si … SiNo Si …» y los casos de un Segun se dibujan
// como una lista vertical: las condiciones (o los casos) bajan por una columna central, cada rama sale a la
// derecha y todas regresan por un riel a la derecha hasta el punto donde se juntan. Los textos largos se parten
// en renglones (después de Leer o Escribir, antes de Y u O), para que el diagrama quepa en un celular. Los
// símbolos siguen la norma de siempre: óvalo (Inicio, Fin), paralelogramo (Leer, Escribir), rectángulo
// (proceso) y rombo (decisión).
import type { FlowNode, FlowSpec } from '../../domain/types';
import { flowText } from '../../domain/programming/flow';

let uid = 0;
/** Escapa texto para SVG (sin depender del adaptador de KaTeX, así las pruebas en Node lo pueden importar). */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f = (x: number) => x.toFixed(1);

const CH = 7.8;            // ancho de un carácter (monoespaciado de 13 px)
const LH = 15;             // alto de un renglón
const H = 34;              // alto de un símbolo de un renglón
const DH = 52;             // alto de un rombo de un renglón
const GAP = 22;            // espacio vertical entre símbolos (con su flecha)
const SKEW = 12;           // inclinación del paralelogramo
const TAG = 13;            // separación del círculo de la letra
const TAGW = 2 * 9 + TAG;  // lo que ocupa la letra a la izquierda
const SHAPE_MAX = 16;      // caracteres por renglón en un símbolo
const COND_MAX = 17;       // caracteres por renglón en un rombo
const tw = (lines: string[]) => Math.max(...lines.map(s => s.length)) * CH;

/** Parte un texto por espacios en renglones de a lo más `max` caracteres (una palabra larga queda sola). */
function words(s: string, max: number): string[] {
  const out: string[] = [];
  for (const w of s.split(' ')) {
    const last = out[out.length - 1];
    if (last !== undefined && (last + ' ' + w).length <= max) out[out.length - 1] = last + ' ' + w;
    else out.push(w);
  }
  return out;
}
/** Renglones de un símbolo: `Escribir` y `Leer` van solos en el primero si el texto no cabe. */
export function shapeLines(text: string): string[] {
  if (text.length <= SHAPE_MAX) return [text];
  const m = /^(Escribir|Leer) (.*)$/.exec(text);
  if (m) return [m[1], ...words(m[2], SHAPE_MAX)];
  const a = /^(\S+ <-) (.*)$/.exec(text);
  if (a) return [a[1], ...words(a[2], SHAPE_MAX)];
  return words(text, SHAPE_MAX);
}
/** Renglones de una condición: se parte antes de cada Y u O. */
export function condLines(text: string): string[] {
  if (text.length <= COND_MAX) return [text];
  const out: string[] = [];
  for (const p of text.split(/ (?=(?:Y|O) )/)) {
    const last = out[out.length - 1];
    if (last !== undefined && (last + ' ' + p).length <= COND_MAX) out[out.length - 1] = last + ' ' + p;
    else out.push(p);
  }
  return out;
}
/** Renglones centrados en (cx, cy). */
function texts(lines: string[], cx: number, cy: number, cls: string): string {
  const y0 = cy - ((lines.length - 1) * LH) / 2 + 4.5;
  if (lines.length === 1) return `<text x="${f(cx)}" y="${f(y0)}" class="${cls}">${esc(lines[0])}</text>`;
  return `<text x="${f(cx)}" y="${f(y0)}" class="${cls}">${lines.map((l, i) => `<tspan x="${f(cx)}"${i ? ` dy="${LH}"` : ''}>${esc(l)}</tspan>`).join('')}</text>`;
}

interface Block { l: number; r: number; h: number; draw: (cx: number, y: number) => string }

function shape(n: Exclude<FlowNode, { k: 'if' | 'switch' }>): Block {
  const lines = n.k === 'term' ? [n.text] : shapeLines(n.text);
  const t = tw(lines), h = H + LH * (lines.length - 1);
  const w = n.k === 'io' ? Math.max(96, t + 20 + 2 * SKEW) : n.k === 'term' ? Math.max(84, t + 34) : Math.max(84, t + 22);
  return {
    l: w / 2 + (n.tag ? TAGW : 0), r: w / 2, h,
    draw: (cx, y) => {
      const x0 = cx - w / 2, cls = `fc-shape fc-${n.k}${n.mark ? ' on' : ''}`;
      const body = n.k === 'term'
        ? `<rect x="${f(x0)}" y="${f(y)}" width="${f(w)}" height="${h}" rx="${h / 2}" class="${cls}"/>`
        : n.k === 'io'
          ? `<path d="M${f(x0 + SKEW)} ${f(y)}H${f(x0 + w)}L${f(x0 + w - SKEW)} ${f(y + h)}H${f(x0)}Z" class="${cls}"/>`
          : `<rect x="${f(x0)}" y="${f(y)}" width="${f(w)}" height="${h}" class="${cls}"/>`;
      return body + texts(lines, cx, y + h / 2, `fc-text${n.k === 'term' ? ' fc-term-text' : ''}`) + tagMark(n.tag, x0 - TAG, y + h / 2);
    },
  };
}

const tagMark = (tag: string | undefined, x: number, y: number) =>
  tag ? `<circle cx="${f(x - 9)}" cy="${f(y)}" r="9.5" class="fc-tag"/><text x="${f(x - 9)}" y="${f(y + 4.5)}" class="fc-tag-text">${esc(tag)}</text>` : '';

const arrow = (x: number, y1: number, y2: number, id: string) => `<line x1="${f(x)}" y1="${f(y1)}" x2="${f(x)}" y2="${f(y2 - 1)}" class="fc-line" marker-end="url(#${id})"/>`;
const harrow = (x1: number, x2: number, y: number, id: string) => `<line x1="${f(x1)}" y1="${f(y)}" x2="${f(x2 - 1)}" y2="${f(y)}" class="fc-line" marker-end="url(#${id})"/>`;
const line = (pts: [number, number][]) => `<polyline points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" class="fc-line"/>`;
const label = (x: number, y: number, s: string, anchor: 'start' | 'end' | 'middle') => `<text x="${f(x)}" y="${f(y)}" class="fc-label" text-anchor="${anchor}">${esc(s)}</text>`;

function seq(ns: FlowNode[], id: string): Block {
  const bs = ns.map(n => node(n, id));
  if (!bs.length) return { l: 0, r: 0, h: 0, draw: () => '' };
  return {
    l: Math.max(...bs.map(b => b.l)), r: Math.max(...bs.map(b => b.r)),
    h: bs.reduce((a, b) => a + b.h, 0) + GAP * (bs.length - 1),
    draw: (cx, y) => {
      let out = '', yy = y;
      bs.forEach((b, k) => {
        if (k) { out += arrow(cx, yy, yy + GAP, id); yy += GAP; }
        out += b.draw(cx, yy); yy += b.h;
      });
      return out;
    },
  };
}

interface Diamond { dw: number; dh: number; l: number; draw: (cx: number, y: number) => string }
function diamond(text: string, tag: string | undefined, mark: boolean | undefined): Diamond {
  const lines = condLines(text), k = lines.length;
  // El texto (medio ancho t/2, medio alto hb) cabe en el rombo de semiejes A y B si t/2A + hb/B <= 1.
  const dh = DH + 22 * (k - 1), B = dh / 2, hb = 7 + (LH / 2) * (k - 1);
  const dw = Math.max(110, (2 * (tw(lines) / 2)) / (1 - hb / B) + 22);
  return {
    dw, dh, l: dw / 2 + (tag ? TAGW - 4 : 0),
    draw: (cx, y) => {
      const cls = `fc-shape fc-if${mark ? ' on' : ''}`;
      return `<path d="M${f(cx)} ${f(y)}L${f(cx + dw / 2)} ${f(y + dh / 2)}L${f(cx)} ${f(y + dh)}L${f(cx - dw / 2)} ${f(y + dh / 2)}Z" class="${cls}"/>`
        + texts(lines, cx, y + dh / 2, 'fc-text') + tagMark(tag, cx - dw / 2 - TAG + 4, y + dh / 2 - 16);
    },
  };
}

/** Rombo con dos columnas: Sí a la derecha y No a la izquierda. */
function ifBlock(n: Extract<FlowNode, { k: 'if' }>, id: string): Block {
  const d = diamond(n.text, n.tag, n.mark);
  const yes = seq(n.yes, id), no = seq(n.no, id);
  const xr = Math.max(d.dw / 2 + 16, yes.l + 12), xl = -Math.max(d.dw / 2 + 16, no.r + 12);
  const hb = Math.max(yes.h, no.h);
  const h = d.dh / 2 + 20 + hb + 18;
  return {
    l: Math.max(-xl + no.l, d.l), r: Math.max(xr + yes.r, d.dw / 2), h,
    draw: (cx, y) => {
      const ym = y + d.dh / 2, yb = ym + 20, yj = yb + hb + 18;
      let out = d.draw(cx, y);
      for (const [x, b, lab] of [[xr, yes, 'Sí'], [xl, no, 'No']] as const) {
        const X = cx + x, side = x > 0 ? 1 : -1;
        out += line([[cx + side * d.dw / 2, ym], [X, ym], ...(b.h ? [] : [[X, yj] as [number, number]])]);
        out += label(cx + side * (d.dw / 2 + 4), ym - 5, lab, side > 0 ? 'start' : 'end');
        if (b.h) out += arrow(X, ym, yb, id) + b.draw(X, yb) + line([[X, yb + b.h], [X, yj]]);
        out += line([[X, yj], [cx, yj]]);
      }
      return out + `<circle cx="${f(cx)}" cy="${f(yj)}" r="3.2" class="fc-dot"/>`;
    },
  };
}

/** Lista vertical: una cadena de Si … SiNo Si … (un rombo por fila) o los casos de un Segun (un rombo arriba
 *  y una fila por caso). Cada rama sale a la derecha de su fila y regresa por el riel de la derecha. */
interface Row { sel: Diamond | null; label: string; body: FlowNode[] }
function listBlock(head: Diamond | null, rows: Row[], last: FlowNode[] | null, id: string): Block {
  const bs = rows.map(rw => seq(rw.body, id));
  const els = last && last.length ? seq(last, id) : null;
  const reach = rows.map(rw => (rw.sel ? rw.sel.dw / 2 + 24 : rw.label.length * CH * 0.92 + 18));
  const X = Math.max(...rows.map((_, k) => reach[k] + Math.max(bs[k].l, 12)));
  const Xr = Math.max(X + Math.max(...bs.map(b => b.r), 12) + 12, els ? els.r + 14 : 0);
  const lay: { ym: number; selTop: number; top: number; enterTop: boolean; exit: number }[] = [];
  let yy = head ? head.dh + 14 : 0;
  rows.forEach((rw, k) => {
    const first = rw.body[0];
    const enterTop = !!first && (first.k === 'if' || first.k === 'switch');
    const ym = rw.sel ? yy + rw.sel.dh / 2 : yy + 16;
    const firstH = first && !enterTop ? node(first, id).h : H;
    const top = enterTop ? ym + 16 : ym - firstH / 2;
    const exit = bs[k].h ? top + bs[k].h + 8 : ym;
    lay.push({ ym, selTop: yy, top, enterTop, exit });
    yy = Math.max(rw.sel ? yy + rw.sel.dh : ym, exit) + GAP;
  });
  const elsTop = yy;
  const yj = els ? elsTop + els.h + 18 : yy - GAP + 22;
  return {
    l: Math.max(head ? head.l : 0, ...rows.map(rw => (rw.sel ? rw.sel.l : 0)), els ? els.l : 0, 20),
    r: Xr + 2, h: yj,
    draw: (cx, y) => {
      const Y = (v: number) => y + v;
      let out = head ? head.draw(cx, y) : '';
      let from = head ? Y(head.dh) : y;
      rows.forEach((rw, k) => {
        const L = lay[k], b = bs[k], bx = cx + X;
        if (rw.sel) {
          if (k > 0 || head) out += arrow(cx, from, Y(L.selTop), id);
          out += rw.sel.draw(cx, Y(L.selTop)) + label(cx + rw.sel.dw / 2 + 4, Y(L.ym) - 5, 'Sí', 'start');
          from = Y(L.selTop + rw.sel.dh);
          out += label(cx - 6, from + 13, 'No', 'end');
        } else {
          out += line([[cx, from], [cx, Y(L.ym)]]) + `<circle cx="${f(cx)}" cy="${f(Y(L.ym))}" r="2.6" class="fc-dot"/>` + label(cx + 7, Y(L.ym) - 5, rw.label, 'start');
          from = Y(L.ym);
        }
        const x0 = cx + (rw.sel ? rw.sel.dw / 2 : 0);
        if (!b.h) out += line([[x0, Y(L.ym)], [cx + Xr, Y(L.ym)]]);
        else {
          out += L.enterTop ? line([[x0, Y(L.ym)], [bx, Y(L.ym)]]) + arrow(bx, Y(L.ym), Y(L.top), id) : harrow(x0, bx - b.l, Y(L.ym), id);
          out += b.draw(bx, Y(L.top)) + line([[bx, Y(L.top + b.h)], [bx, Y(L.exit)], [cx + Xr, Y(L.exit)]]);
        }
      });
      const railTop = Math.min(...lay.map((L, k) => Y(bs[k].h ? L.exit : L.ym)));
      out += line([[cx + Xr, railTop], [cx + Xr, Y(yj)], [cx, Y(yj)]]);
      if (els) out += arrow(cx, from, Y(elsTop), id) + els.draw(cx, Y(elsTop)) + line([[cx, Y(elsTop + els.h)], [cx, Y(yj)]]);
      else if (rows[rows.length - 1].sel) out += line([[cx, from], [cx, Y(yj)]]);
      return out + `<circle cx="${f(cx)}" cy="${f(Y(yj))}" r="3.2" class="fc-dot"/>`;
    },
  };
}

/** Una cadena «Si … SiNo Si … SiNo …» con al menos dos condiciones. */
function chainOf(n: Extract<FlowNode, { k: 'if' }>): { conds: Extract<FlowNode, { k: 'if' }>[]; last: FlowNode[] } | null {
  const conds = [n];
  let cur = n;
  while (cur.no.length === 1 && cur.no[0].k === 'if') { cur = cur.no[0]; conds.push(cur); }
  return conds.length >= 2 ? { conds, last: cur.no } : null;
}

function node(n: FlowNode, id: string): Block {
  if (n.k === 'if') {
    const ch = chainOf(n);
    return ch ? listBlock(null, ch.conds.map(x => ({ sel: diamond(x.text, x.tag, x.mark), label: 'Sí', body: x.yes })), ch.last, id) : ifBlock(n, id);
  }
  if (n.k === 'switch') return listBlock(diamond(n.text, n.tag, n.mark), n.cases.map(cs => ({ sel: null, label: cs.label, body: cs.body })), null, id);
  return shape(n);
}

/** Ancho natural del diagrama en píxeles (para las pruebas de ancho en el celular). */
export function flowWidth(spec: FlowSpec): number {
  const b = seq(spec.nodes, 'x');
  return b.l + b.r + 16;
}

export function flowchartSvg(spec: FlowSpec): string {
  const id = `fc${++uid}`;
  const b = seq(spec.nodes, id);
  const pad = 8, vw = b.l + b.r + 2 * pad, vh = b.h + 2 * pad;
  const desc = flowText(spec).join('\n');
  const svg = `<svg class="flowchart" viewBox="${f(-b.l - pad)} ${-pad} ${f(vw)} ${f(vh)}" width="${Math.round(vw)}" height="${Math.round(vh)}" `
    + `style="min-width:${Math.round(Math.min(vw, Math.max(300, vw * 0.8)))}px" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${id}t">`
    + `<title id="${id}t">Diagrama de flujo. ${esc(desc.replace(/\n\s*/g, '. '))}</title>`
    + `<defs><marker id="${id}" viewBox="0 0 10 10" refX="10" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto"><path d="M0 0L10 5L0 10z" class="fc-head"/></marker></defs>`
    + b.draw(0, 0) + '</svg>';
  return `<figure class="flow-fig"><div class="flow-scroll">${svg}</div>${spec.caption ? `<figcaption>${esc(spec.caption)}</figcaption>` : ''}</figure>`;
}
