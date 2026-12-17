// Dibuja un FlowSpec (dominio) como diagrama de flujo en SVG (0.57.0). Cada bloque tiene una entrada arriba al
// centro y una salida abajo al centro. Un rombo con Si y SiNo abre dos columnas (Sí a la derecha, No a la
// izquierda) que se juntan abajo en un punto; una cadena «Si … SiNo Si …» y los casos de un Segun se dibujan
// como una lista vertical: las condiciones (o los casos) bajan por una columna central, cada rama sale a la
// derecha y todas regresan por un riel a la derecha hasta el punto donde se juntan. Los textos largos se parten
// en renglones (después de Leer o Escribir, antes de Y u O), para que el diagrama quepa en un celular. Los
// símbolos siguen la norma de siempre: óvalo (Inicio, Fin), paralelogramo (Leer, Escribir), rectángulo
// (proceso) y rombo (decisión).
//
// Desde 0.63.0 también dibuja el diagrama de un programa con sus líneas de código (rastreo paso a paso): ciclos
// (un rombo, o un hexágono con el encabezado de un for, con la flecha de regreso por la izquierda y la salida
// por la derecha; en un do-while el rombo va después del cuerpo), llamadas (proceso predefinido), return (óvalo
// donde el camino termina) y break o continue (su flecha va a la salida o al regreso del ciclo). Cada símbolo
// lleva `data-n` con sus instrucciones y cada rama `data-l` y `data-b`, para que el rastreo los resalte.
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
let SHAPE_MAX = 16;        // caracteres por renglón en un símbolo
let COND_MAX = 17;         // caracteres por renglón en un rombo
/** Diagrama con líneas de código (más anchas; los encabezados de las funciones en monoespaciada). */
let CODE = false;
const LOOP_J = 0;          // altura del punto donde entra la flecha de regreso de un ciclo (arriba del bloque)
const RAIL = 18;           // separación de los rieles de un ciclo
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
  if (CODE) return words(text, SHAPE_MAX);
  const a = /^(\S+ <-) (.*)$/.exec(text);
  if (a) return [a[1], ...words(a[2], SHAPE_MAX)];
  return words(text, SHAPE_MAX);
}
/** Renglones de una condición: se parte antes de cada Y u O (en código, antes de &&, ||, and, or). */
export function condLines(text: string): string[] {
  if (text.length <= COND_MAX) return [text];
  if (CODE) {
    const out: string[] = [];
    for (const p of text.split(/ (?=(?:&&|\|\||and|or) )/)) {
      if (p.length > COND_MAX) { out.push(...words(p, COND_MAX)); continue; }
      const last = out[out.length - 1];
      if (last !== undefined && (last + ' ' + p).length <= COND_MAX) out[out.length - 1] = last + ' ' + p;
      else out.push(p);
    }
    return out;
  }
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

/** Contexto de dibujo: el id de la punta de flecha y, dentro de un ciclo, a dónde van break y continue. */
interface Ctx {
  id: string;
  /** break: x absoluta del riel de salida y, si hace falta, hasta dónde baja y a qué x regresa */
  brk?: { x: number; down?: number; back?: number };
  /** continue: x absoluta del riel de regreso y, si hace falta, hasta dónde va (y) y a qué x entra */
  cont?: { x: number; to?: number; back?: number };
}
interface Block { l: number; r: number; h: number; stop?: boolean; draw: (cx: number, y: number, ctx: Ctx) => string }

/** Envuelve un símbolo para resaltarlo en el rastreo (`data-n`: sus instrucciones). */
const grp = (ids: number[] | undefined, body: string) => (ids && ids.length ? `<g class="fc-n" data-n="${ids.join(' ')}">${body}</g>` : body);

type Simple = Extract<FlowNode, { k: 'term' | 'io' | 'proc' | 'call' | 'ret' | 'jump' }>;
function shape(n: Simple): Block {
  const lines = n.k === 'term' && !CODE ? [n.text] : n.k === 'term' && (n.text === 'Inicio' || n.text === 'Fin') ? [n.text] : shapeLines(n.text);
  const t = tw(lines), h = H + LH * (lines.length - 1);
  const round = n.k === 'term' || n.k === 'ret';
  const w = n.k === 'io' ? Math.max(96, t + 20 + 2 * SKEW) : round ? Math.max(84, t + 34) : n.k === 'call' ? Math.max(96, t + 36) : n.k === 'jump' ? Math.max(70, t + 24) : Math.max(84, t + 22);
  const mono = CODE && (n.k !== 'term' || (n.text !== 'Inicio' && n.text !== 'Fin'));
  return {
    l: w / 2 + (n.tag ? TAGW : 0), r: w / 2, h, stop: n.k === 'ret' || n.k === 'jump',
    draw: (cx, y, ctx) => {
      const x0 = cx - w / 2, cls = `fc-shape fc-${n.k}${n.mark ? ' on' : ''}`;
      let body: string;
      if (round) body = `<rect x="${f(x0)}" y="${f(y)}" width="${f(w)}" height="${h}" rx="${h / 2}" class="${cls}"/>`;
      else if (n.k === 'io') body = `<path d="M${f(x0 + SKEW)} ${f(y)}H${f(x0 + w)}L${f(x0 + w - SKEW)} ${f(y + h)}H${f(x0)}Z" class="${cls}"/>`;
      else if (n.k === 'call') body = `<rect x="${f(x0)}" y="${f(y)}" width="${f(w)}" height="${h}" class="${cls}"/><path d="M${f(x0 + 8)} ${f(y)}V${f(y + h)}M${f(x0 + w - 8)} ${f(y)}V${f(y + h)}" class="fc-shape fc-call-bar"/>`;
      else if (n.k === 'jump') body = `<rect x="${f(x0)}" y="${f(y)}" width="${f(w)}" height="${h}" rx="8" class="${cls}"/>`;
      else body = `<rect x="${f(x0)}" y="${f(y)}" width="${f(w)}" height="${h}" class="${cls}"/>`;
      let out = grp(n.ids, body + texts(lines, cx, y + h / 2, `fc-text${n.k === 'term' && !mono ? ' fc-term-text' : ''}`)) + tagMark(n.tag, x0 - TAG, y + h / 2);
      // break y continue: la flecha va al riel de salida o al de regreso del ciclo.
      if (n.k === 'jump') {
        const ym = y + h / 2;
        const j = n.brk ? ctx.brk : ctx.cont;
        if (j) {
          const from = j.x < cx ? x0 : x0 + w;
          const down = n.brk ? ctx.brk?.down : ctx.cont?.to;
          const back = n.brk ? ctx.brk?.back : ctx.cont?.back;
          if (down === undefined) out += seg(from, ym, j.x, ym, ctx.id);
          else out += line([[from, ym], [j.x, ym], [j.x, down]]) + seg(j.x, down, back ?? cx, down, ctx.id);
        }
      }
      return out;
    },
  };
}

const tagMark = (tag: string | undefined, x: number, y: number) =>
  tag ? `<circle cx="${f(x - 9)}" cy="${f(y)}" r="9.5" class="fc-tag"/><text x="${f(x - 9)}" y="${f(y + 4.5)}" class="fc-tag-text">${esc(tag)}</text>` : '';

const arrow = (x: number, y1: number, y2: number, id: string) => `<line x1="${f(x)}" y1="${f(y1)}" x2="${f(x)}" y2="${f(y2 - 1)}" class="fc-line" marker-end="url(#${id})"/>`;
const harrow = (x1: number, x2: number, y: number, id: string) => `<line x1="${f(x1)}" y1="${f(y)}" x2="${f(x2 - 1)}" y2="${f(y)}" class="fc-line" marker-end="url(#${id})"/>`;
/** Flecha recta en cualquier dirección (horizontal o vertical). */
const seg = (x1: number, y1: number, x2: number, y2: number, id: string) => {
  const dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1);
  return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2 - dx)}" y2="${f(y2 - dy)}" class="fc-line" marker-end="url(#${id})"/>`;
};
const line = (pts: [number, number][]) => `<polyline points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" class="fc-line"/>`;
/** Etiqueta de una rama; con `of` (la condición) y `b` (rama Sí o No) el rastreo la resalta cuando se toma. */
const label = (x: number, y: number, s: string, anchor: 'start' | 'end' | 'middle', of?: number[], b?: 'y' | 'n') =>
  `<text x="${f(x)}" y="${f(y)}" class="fc-label" text-anchor="${anchor}"${of && of.length && b ? ` data-l="${of.join(' ')}" data-b="${b}"` : ''}>${esc(s)}</text>`;

function seq(ns: FlowNode[]): Block {
  const bs = ns.map(n => node(n));
  if (!bs.length) return { l: 0, r: 0, h: 0, draw: () => '' };
  return {
    l: Math.max(...bs.map(b => b.l)), r: Math.max(...bs.map(b => b.r)),
    h: bs.reduce((a, b) => a + b.h, 0) + GAP * (bs.length - 1),
    stop: bs.some(b => b.stop),
    draw: (cx, y, ctx) => {
      let out = '', yy = y;
      bs.forEach((b, k) => {
        if (k) { if (!bs[k - 1].stop) out += arrow(cx, yy, yy + GAP, ctx.id); yy += GAP; }
        out += b.draw(cx, yy, ctx); yy += b.h;
      });
      return out;
    },
  };
}

interface Diamond { dw: number; dh: number; l: number; draw: (cx: number, y: number) => string }
function diamond(text: string, tag: string | undefined, mark: boolean | undefined, ids?: number[]): Diamond {
  const lines = condLines(text), k = lines.length;
  // El texto (medio ancho t/2, medio alto hb) cabe en el rombo de semiejes A y B si t/2A + hb/B <= 1.
  const dh = DH + 22 * (k - 1), B = dh / 2, hb = 7 + (LH / 2) * (k - 1);
  const dw = Math.max(110, (2 * (tw(lines) / 2)) / (1 - hb / B) + 22);
  return {
    dw, dh, l: dw / 2 + (tag ? TAGW - 4 : 0),
    draw: (cx, y) => {
      const cls = `fc-shape fc-if${mark ? ' on' : ''}`;
      return grp(ids, `<path d="M${f(cx)} ${f(y)}L${f(cx + dw / 2)} ${f(y + dh / 2)}L${f(cx)} ${f(y + dh)}L${f(cx - dw / 2)} ${f(y + dh / 2)}Z" class="${cls}"/>`
        + texts(lines, cx, y + dh / 2, 'fc-text')) + tagMark(tag, cx - dw / 2 - TAG + 4, y + dh / 2 - 16);
    },
  };
}
/** Hexágono con el encabezado completo de un for (o de un «Para»). */
function hexagon(text: string, mark: boolean | undefined, ids?: number[]): Diamond {
  const lines = condLines(text);
  const dh = H + 6 + LH * (lines.length - 1), s = 14;
  const dw = Math.max(110, tw(lines) + 2 * s + 18);
  return {
    dw, dh, l: dw / 2,
    draw: (cx, y) => {
      const x0 = cx - dw / 2, x1 = cx + dw / 2, ym = y + dh / 2;
      return grp(ids, `<path d="M${f(x0)} ${f(ym)}L${f(x0 + s)} ${f(y)}H${f(x1 - s)}L${f(x1)} ${f(ym)}L${f(x1 - s)} ${f(y + dh)}H${f(x0 + s)}Z" class="fc-shape fc-loop${mark ? ' on' : ''}"/>`
        + texts(lines, cx, ym, 'fc-text'));
    },
  };
}

/** Rombo con dos columnas: Sí a la derecha y No a la izquierda. */
function ifBlock(n: Extract<FlowNode, { k: 'if' }>): Block {
  const d = diamond(n.text, n.tag, n.mark, n.ids);
  const yes = seq(n.yes), no = seq(n.no);
  const xr = Math.max(d.dw / 2 + 16, yes.l + 12), xl = -Math.max(d.dw / 2 + 16, no.r + 12);
  const hb = Math.max(yes.h, no.h);
  const h = d.dh / 2 + 20 + hb + 18;
  const both = !!yes.stop && !!no.stop;
  return {
    l: Math.max(-xl + no.l, d.l), r: Math.max(xr + yes.r, d.dw / 2), h, stop: both,
    draw: (cx, y, ctx) => {
      const ym = y + d.dh / 2, yb = ym + 20, yj = yb + hb + 18;
      let out = d.draw(cx, y);
      for (const [x, b, lab, br] of [[xr, yes, 'Sí', 'y'], [xl, no, 'No', 'n']] as const) {
        const X = cx + x, side = x > 0 ? 1 : -1;
        out += line([[cx + side * d.dw / 2, ym], [X, ym], ...(b.h ? [] : [[X, yj] as [number, number]])]);
        out += label(cx + side * (d.dw / 2 + 4), ym - 5, lab, side > 0 ? 'start' : 'end', n.ids, br);
        if (b.h) { out += arrow(X, ym, yb, ctx.id) + b.draw(X, yb, ctx); if (!b.stop) out += line([[X, yb + b.h], [X, yj]]); }
        if (!b.stop) out += line([[X, yj], [cx, yj]]);
      }
      return out + (both ? '' : `<circle cx="${f(cx)}" cy="${f(yj)}" r="3.2" class="fc-dot"/>`);
    },
  };
}

/** ¿Hay un break (o un continue) de este ciclo en el cuerpo? (no cuenta los de un ciclo de adentro) */
function hasJump(ns: FlowNode[], brk: boolean): boolean {
  return ns.some(n => (n.k === 'jump' && !!n.brk === brk) || (n.k === 'if' && (hasJump(n.yes, brk) || hasJump(n.no, brk))) || (n.k === 'switch' && n.cases.some(c => hasJump(c.body, brk))));
}

/**
 * Ciclo. Con la condición antes (while, for): un punto arriba donde entra la flecha de regreso, el rombo (o el
 * hexágono del encabezado), el cuerpo abajo y la salida por la derecha hasta el punto de abajo. Con la condición
 * después (do-while): el cuerpo y luego el rombo, que regresa por la izquierda y sale por abajo.
 */
function loopBlock(n: Extract<FlowNode, { k: 'loop' }>): Block {
  const body = seq(n.body);
  const d = n.test === 'head' ? hexagon(n.text, n.mark, n.ids) : diamond(n.text, n.tag, n.mark, n.ids);
  const yesLab = n.test === 'head' ? 'vuelta' : 'Sí', noLab = n.test === 'head' ? 'fin' : 'No';
  if (n.test !== 'post') {
    const yD = LOOP_J + 18, ym = yD + d.dh / 2, yb = yD + d.dh + 22;
    const yBack = body.h ? yb + body.h + 14 : yD + d.dh + 18;
    const xL = -(Math.max(d.dw / 2, body.l) + RAIL), xR = Math.max(d.dw / 2 + 22, body.r + RAIL);
    const yEnd = yBack + 16;
    return {
      l: -xL + 4 + (n.tag ? TAGW : 0), r: xR + 4, h: yEnd,
      draw: (cx, y, ctx) => {
        let out = line([[cx, y], [cx, y + LOOP_J]]) + `<circle cx="${f(cx)}" cy="${f(y + LOOP_J)}" r="3.2" class="fc-dot"/>` + arrow(cx, y + LOOP_J, y + yD, ctx.id) + d.draw(cx, y + yD);
        const inner: Ctx = { id: ctx.id, brk: { x: cx + xR }, cont: { x: cx + xL } };
        out += label(cx + 6, y + yD + d.dh + 13, yesLab, 'start', n.ids, 'y');
        if (body.h) out += arrow(cx, y + yD + d.dh, y + yb, ctx.id) + body.draw(cx, y + yb, inner);
        if (!body.stop || !body.h) out += line([[cx, body.h ? y + yb + body.h : y + yD + d.dh], [cx, y + yBack], [cx + xL, y + yBack], [cx + xL, y + LOOP_J]]) + harrow(cx + xL, cx - 3, y + LOOP_J, ctx.id);
        else out += line([[cx + xL, y + yBack], [cx + xL, y + LOOP_J]]) + harrow(cx + xL, cx - 3, y + LOOP_J, ctx.id);
        out += line([[cx + d.dw / 2, y + ym], [cx + xR, y + ym], [cx + xR, y + yEnd], [cx, y + yEnd]]) + label(cx + d.dw / 2 + 4, y + ym - 5, noLab, 'start', n.ids, 'n');
        return out + `<circle cx="${f(cx)}" cy="${f(y + yEnd)}" r="3.2" class="fc-dot"/>`;
      },
    };
  }
  // do-while
  const brk = hasJump(n.body, true), cont = hasJump(n.body, false);
  const yb = LOOP_J + 18;
  const yD = body.h ? yb + body.h + GAP : yb;
  const ym = yD + d.dh / 2, yEnd = yD + d.dh + 16;
  const xL = -(Math.max(d.dw / 2, body.l) + RAIL);
  const xR = Math.max(d.dw / 2, body.r) + RAIL, xR2 = xR + (brk ? 12 : 0);
  // inv: el rombo pregunta si se sale (Python, Rust, pseudocódigo), así que Sí es la salida.
  const repeat = n.inv ? 'No' : 'Sí', exit = n.inv ? 'Sí' : 'No';
  return {
    l: -xL + 4 + (n.tag ? TAGW : 0), r: Math.max(d.dw / 2, (brk || cont) ? xR2 + 4 : 0, body.r), h: yEnd,
    draw: (cx, y, ctx) => {
      let out = line([[cx, y], [cx, y + LOOP_J]]) + `<circle cx="${f(cx)}" cy="${f(y + LOOP_J)}" r="3.2" class="fc-dot"/>`;
      const inner: Ctx = { id: ctx.id, brk: { x: cx + xR, down: y + yEnd, back: cx + 3 }, cont: { x: cx + xR2, to: y + yD - 9, back: cx + 2 } };
      if (body.h) {
        out += arrow(cx, y + LOOP_J, y + yb, ctx.id) + body.draw(cx, y + yb, inner);
        if (!body.stop) out += arrow(cx, y + yb + body.h, y + yD, ctx.id);
      } else out += arrow(cx, y + LOOP_J, y + yD, ctx.id);
      out += d.draw(cx, y + yD);
      out += line([[cx - d.dw / 2, y + ym], [cx + xL, y + ym], [cx + xL, y + LOOP_J]]) + harrow(cx + xL, cx - 3, y + LOOP_J, ctx.id) + label(cx - d.dw / 2 - 4, y + ym - 5, repeat, 'end', n.ids, 'y');
      out += line([[cx, y + yD + d.dh], [cx, y + yEnd]]) + label(cx + 6, y + yD + d.dh + 12, exit, 'start', n.ids, 'n');
      return out + `<circle cx="${f(cx)}" cy="${f(y + yEnd)}" r="3.2" class="fc-dot"/>`;
    },
  };
}

/** Lista vertical: una cadena de Si … SiNo Si … (un rombo por fila) o los casos de un Segun (un rombo arriba
 *  y una fila por caso). Cada rama sale a la derecha de su fila y regresa por el riel de la derecha. */
interface Row { sel: Diamond | null; label: string; body: FlowNode[]; ids?: number[] }
function listBlock(head: Diamond | null, rows: Row[], last: FlowNode[] | null): Block {
  const bs = rows.map(rw => seq(rw.body));
  const els = last && last.length ? seq(last) : null;
  const reach = rows.map(rw => (rw.sel ? rw.sel.dw / 2 + 24 : rw.label.length * CH * 0.92 + 18));
  const X = Math.max(...rows.map((_, k) => reach[k] + Math.max(bs[k].l, 12)));
  const Xr = Math.max(X + Math.max(...bs.map(b => b.r), 12) + 12, els ? els.r + 14 : 0);
  const lay: { ym: number; selTop: number; top: number; enterTop: boolean; exit: number }[] = [];
  let yy = head ? head.dh + 14 : 0;
  rows.forEach((rw, k) => {
    const first = rw.body[0];
    const enterTop = !!first && (first.k === 'if' || first.k === 'switch' || first.k === 'loop');
    const ym = rw.sel ? yy + rw.sel.dh / 2 : yy + 16;
    const firstH = first && !enterTop ? node(first).h : H;
    const top = enterTop ? ym + 16 : ym - firstH / 2;
    const exit = bs[k].h ? top + bs[k].h + 8 : ym;
    lay.push({ ym, selTop: yy, top, enterTop, exit });
    yy = Math.max(rw.sel ? yy + rw.sel.dh : ym, exit) + GAP;
  });
  const elsTop = yy;
  const yj = els ? elsTop + els.h + 18 : yy - GAP + 22;
  const allStop = bs.every(b => b.stop) && !!els?.stop;
  return {
    l: Math.max(head ? head.l : 0, ...rows.map(rw => (rw.sel ? rw.sel.l : 0)), els ? els.l : 0, 20),
    r: Xr + 2, h: yj, stop: allStop,
    draw: (cx, y, ctx) => {
      const id = ctx.id;
      const Y = (v: number) => y + v;
      let out = head ? head.draw(cx, y) : '';
      let from = head ? Y(head.dh) : y;
      rows.forEach((rw, k) => {
        const L = lay[k], b = bs[k], bx = cx + X;
        if (rw.sel) {
          if (k > 0 || head) out += arrow(cx, from, Y(L.selTop), id);
          out += rw.sel.draw(cx, Y(L.selTop)) + label(cx + rw.sel.dw / 2 + 4, Y(L.ym) - 5, 'Sí', 'start', rw.ids, 'y');
          from = Y(L.selTop + rw.sel.dh);
          out += label(cx - 6, from + 13, 'No', 'end', rw.ids, 'n');
        } else {
          out += line([[cx, from], [cx, Y(L.ym)]]) + `<circle cx="${f(cx)}" cy="${f(Y(L.ym))}" r="2.6" class="fc-dot"/>` + label(cx + 7, Y(L.ym) - 5, rw.label, 'start');
          from = Y(L.ym);
        }
        const x0 = cx + (rw.sel ? rw.sel.dw / 2 : 0);
        if (!b.h) out += line([[x0, Y(L.ym)], [cx + Xr, Y(L.ym)]]);
        else {
          out += L.enterTop ? line([[x0, Y(L.ym)], [bx, Y(L.ym)]]) + arrow(bx, Y(L.ym), Y(L.top), id) : harrow(x0, bx - b.l, Y(L.ym), id);
          out += b.draw(bx, Y(L.top), ctx);
          if (!b.stop) out += line([[bx, Y(L.top + b.h)], [bx, Y(L.exit)], [cx + Xr, Y(L.exit)]]);
        }
      });
      const live = lay.filter((_, k) => !bs[k].stop || !bs[k].h);
      const railTop = live.length ? Math.min(...lay.map((L, k) => (bs[k].stop && bs[k].h ? Infinity : Y(bs[k].h ? L.exit : L.ym)))) : Y(yj);
      if (live.length) out += line([[cx + Xr, railTop], [cx + Xr, Y(yj)], [cx, Y(yj)]]);
      if (els) { out += arrow(cx, from, Y(elsTop), id) + els.draw(cx, Y(elsTop), ctx); if (!els.stop) out += line([[cx, Y(elsTop + els.h)], [cx, Y(yj)]]); }
      else if (rows[rows.length - 1].sel) out += line([[cx, from], [cx, Y(yj)]]);
      return out + (allStop ? '' : `<circle cx="${f(cx)}" cy="${f(Y(yj))}" r="3.2" class="fc-dot"/>`);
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

function node(n: FlowNode): Block {
  if (n.k === 'if') {
    const ch = chainOf(n);
    return ch ? listBlock(null, ch.conds.map(x => ({ sel: diamond(x.text, x.tag, x.mark, x.ids), label: 'Sí', body: x.yes, ids: x.ids })), ch.last) : ifBlock(n);
  }
  if (n.k === 'switch') return listBlock(diamond(n.text, n.tag, n.mark, n.ids), n.cases.map(cs => ({ sel: null, label: cs.label, body: cs.body })), null);
  if (n.k === 'loop') return loopBlock(n);
  return shape(n);
}

/** Ajusta los anchos de renglón al modo del diagrama (texto corto o líneas de código). */
function withMode<T>(spec: FlowSpec, fn: () => T): T {
  const saved = [CODE, SHAPE_MAX, COND_MAX] as const;
  CODE = !!spec.code; SHAPE_MAX = CODE ? 30 : 16; COND_MAX = CODE ? 24 : 17;
  try { return fn(); } finally { [CODE, SHAPE_MAX, COND_MAX] = saved; }
}

/** Ancho natural del diagrama en píxeles (para las pruebas de ancho en el celular). */
export function flowWidth(spec: FlowSpec): number {
  return withMode(spec, () => { const b = seq(spec.nodes); return b.l + b.r + 16; });
}

export function flowchartSvg(spec: FlowSpec): string {
  return withMode(spec, () => {
    const id = `fc${++uid}`;
    const b = seq(spec.nodes);
    const pad = 8, vw = b.l + b.r + 2 * pad, vh = b.h + 2 * pad;
    const desc = flowText(spec).join('\n');
    const svg = `<svg class="flowchart${spec.code ? ' fc-code' : ''}" viewBox="${f(-b.l - pad)} ${-pad} ${f(vw)} ${f(vh)}" width="${Math.round(vw)}" height="${Math.round(vh)}" `
      + `style="min-width:${Math.round(Math.min(vw, Math.max(300, vw * 0.8)))}px" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${id}t">`
      + `<title id="${id}t">Diagrama de flujo. ${esc(desc.replace(/\n\s*/g, '. '))}</title>`
      + `<defs><marker id="${id}" viewBox="0 0 10 10" refX="10" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto"><path d="M0 0L10 5L0 10z" class="fc-head"/></marker></defs>`
      + b.draw(0, 0, { id }) + '</svg>';
    return `<figure class="flow-fig"><div class="flow-scroll">${svg}</div>${spec.caption ? `<figcaption>${esc(spec.caption)}</figcaption>` : ''}</figure>`;
  });
}
