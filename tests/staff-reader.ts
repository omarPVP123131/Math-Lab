// Lector de pentagramas: lee el SVG que dibuja la aplicación como lo leería un músico (claves, armadura,
// cabezas de nota, alteraciones, plicas, corchetes, puntillos, silencios y barras) y devuelve las notas.
// No usa las tablas del dibujo (CLEF_BOTTOM, keyPositions…): la altura sale de la clave leída y de la
// teoría (la clave de sol marca el Sol4, la de fa el Fa3, la de do el Do4), así que comparar lo leído con
// lo que pide el ejercicio comprueba de verdad que el pentagrama dice lo que debe.

export type ReadClef = 'treble' | 'french' | 'bass' | 'baritone' | 'soprano' | 'mezzo' | 'alto' | 'tenor';
export type ReadDur = 'w' | 'h' | 'q' | '8' | '16' | '32';
export type ReadItem =
  | { bar: 'single' | 'double' | 'final'; x: number }
  | { rest: ReadDur; dots: number; x: number }
  | { notes: { p: string; s: number; mark: boolean; d?: ReadDur }[]; dur: ReadDur; dots: number; x: number; fig?: string[] };
export interface StaffReading { clefs: ReadClef[]; key: number; time?: [number, number]; items: ReadItem[]; problems: string[] }

const STEPS = 'CDEFGAB';
const num = (s: string) => Number(s);
const attr = (el: string, a: string) => { const m = el.match(new RegExp(`\\s${a}="([^"]*)"`)); return m ? m[1] : undefined; };
const near = (a: number, b: number, t = 0.6) => Math.abs(a - b) <= t;

interface Line { x1: number; y1: number; x2: number; y2: number; w: number; cls?: string }
interface Acc { kind: number; x: number; y: number; idx: number }
interface Head { x: number; y: number; kind: 'w' | 'hollow' | 'filled'; mark: boolean; idx: number }

/** Centro y tipo de una alteración a partir de sus trazos. */
function readAcc(g: string, idx: number): Acc | null {
  const lines = [...g.matchAll(/<line [^>]*\/>/g)].map(m => ({ x1: num(attr(m[0], 'x1')!), y1: num(attr(m[0], 'y1')!), x2: num(attr(m[0], 'x2')!), y2: num(attr(m[0], 'y2')!), w: num(attr(m[0], 'stroke-width')!) }));
  const paths = [...g.matchAll(/<path [^>]*\/>/g)].map(m => attr(m[0], 'd')!);
  const rects = [...g.matchAll(/<rect [^>]*\/>/g)].map(m => ({ x: num(attr(m[0], 'x')!), y: num(attr(m[0], 'y')!) }));
  if (rects.length === 4 && lines.length === 2) { const xs = rects.map(r => r.x), ys = rects.map(r => r.y); return { kind: 2, x: (Math.min(...xs) + Math.max(...xs) + 2.8) / 2, y: (Math.min(...ys) + Math.max(...ys) + 2.8) / 2, idx }; }
  if (paths.length === 2 && lines.length === 2) { const ys = lines.map(l => l.y2 - 5); return { kind: -2, x: (lines[0].x1 + lines[1].x1) / 2 + 3, y: (ys[0] + ys[1]) / 2, idx }; }
  if (paths.length === 1 && lines.length === 1) return { kind: -1, x: lines[0].x1 + 3, y: lines[0].y2 - 5, idx };
  if (lines.length === 4) {
    const thick = lines.filter(l => l.w > 2);
    if (thick.length !== 2) return null;
    const span = Math.abs(thick[0].x2 - thick[0].x1);
    const y = (thick[0].y1 + thick[0].y2 + thick[1].y1 + thick[1].y2) / 4;
    const x = (thick[0].x1 + thick[0].x2) / 2;
    return { kind: span > 7 ? 1 : 0, x, y, idx };
  }
  return null;
}

/** Centro del primer contorno de un trazo de elipse «M x,y L … Z». */
function ellipseCenter(d: string): { x: number; y: number; subpaths: number } {
  const subs = d.split('M').filter(Boolean);
  const pts = subs[0].replace(/Z/g, '').split('L').map(p => p.split(',').map(Number));
  return { x: pts.reduce((a, p) => a + p[0], 0) / pts.length, y: pts.reduce((a, p) => a + p[1], 0) / pts.length, subpaths: subs.length };
}

export function readStaff(svg: string): StaffReading {
  const problems: string[] = [];
  // Se quitan los grupos (clave, alteración, nota fantasma) y se dejan marcas en su lugar para conservar el orden.
  const groups: string[] = [];
  let body = svg.replace(/<g class="(clef|acc|ghost)"[\s\S]*?<\/g>/g, m => { groups.push(m); return `<grp n="${groups.length - 1}"/>`; });
  // Un grupo de clave contiene subelementos sin <g> anidados, salvo el doble bemol (dos <g class="acc"> seguidos), que ya se separó.
  const els = [...body.matchAll(/<(grp|line|path|rect|circle|text)\b[^>]*?(?:\/>|>[^<]*<\/text>)/g)].map(m => m[0]);

  const lines: Line[] = []; const accs: Acc[] = []; const heads: Head[] = []; const clefEls: { type: 'G' | 'F' | 'C'; y: number; idx: number }[] = [];
  const texts: { cls: string; x: number; y: number; t: string }[] = [];
  const flags: { x: number; y: number }[] = []; const dots: { x: number; y: number }[] = [];
  const rests: { dur: ReadDur; x: number; y: number }[] = [];
  const ties: { x1: number; x2: number; y: number }[] = []; const rects: { x: number; y: number; w: number; h: number; idx: number }[] = [];
  const smallCircles: { x: number; y: number }[] = [];
  const beams: { x1: number; y1: number; x2: number; y2: number; th: number }[] = [];
  els.forEach((el, idx) => {
    if (el.startsWith('<grp')) {
      const g = groups[Number(attr(el, 'n'))];
      if (g.startsWith('<g class="ghost"')) return;
      if (g.startsWith('<g class="clef"')) {
        const t = g.match(/translate\(([-\d.]+),([-\d.]+)\)/)!;
        const type = g.includes('M12.5,3.5') ? 'G' : g.includes('<rect') ? 'C' : 'F';
        clefEls.push({ type, y: num(t[2]), idx });
        return;
      }
      const a = readAcc(g, idx);
      if (!a) problems.push('alteración ilegible');
      else accs.push(a);
      return;
    }
    if (el.startsWith('<line')) {
      lines.push({ x1: num(attr(el, 'x1')!), y1: num(attr(el, 'y1')!), x2: num(attr(el, 'x2')!), y2: num(attr(el, 'y2')!), w: num(attr(el, 'stroke-width')!), cls: attr(el, 'class') });
      return;
    }
    if (el.startsWith('<path')) {
      const cls = attr(el, 'class') ?? '';
      const d = attr(el, 'd')!;
      if (cls === 'brace') return;
      if (cls === 'tie') {
        // Ligadura de prolongación: «M x1,y Q … x2,y Q … x1,y Z».
        const m = d.match(/^M([-\d.]+),([-\d.]+) Q[-\d.]+,[-\d.]+ ([-\d.]+),([-\d.]+)/)!;
        ties.push({ x1: num(m[1]), x2: num(m[3]), y: num(m[2]) });
        return;
      }
      if (cls === 'beam') {
        // Barra: paralelogramo «M x1,y1 L x2,y2 L x2,y2+g L x1,y1+g Z».
        const pts = d.replace(/Z/, '').slice(1).split('L').map(q => q.split(',').map(Number));
        const ya = Math.min(pts[0][1], pts[3][1]), yb = Math.min(pts[1][1], pts[2][1]);
        beams.push({ x1: pts[0][0], y1: ya, x2: pts[1][0], y2: yb, th: Math.abs(pts[3][1] - pts[0][1]) });
        return;
      }
      if (/\bnh\b/.test(cls)) {
        const c = ellipseCenter(d);
        // Redonda: dos contornos, el exterior casi horizontal y ancho (radio 7.2); blanca: dos contornos girados.
        const pts = d.split('M')[1].replace(/Z/, '').split('L').map(p => p.split(',').map(Number));
        const wdt = Math.max(...pts.map(p => p[0])) - Math.min(...pts.map(p => p[0]));
        heads.push({ x: c.x, y: c.y, kind: c.subpaths === 1 ? 'filled' : wdt > 14 ? 'w' : 'hollow', mark: /\bmk\b/.test(cls), idx });
        return;
      }
      const sw = attr(el, 'stroke-width');
      if (sw === '2') { const m = d.match(/^M([-\d.]+),([-\d.]+)/)!; flags.push({ x: num(m[1]), y: num(m[2]) }); return; }
      if (sw === '2.4') { const m = d.match(/^M([-\d.]+),([-\d.]+)/)!; rests.push({ dur: 'q', x: num(m[1]) + 2, y: num(m[2]) + 15 }); return; }
      return; // ganchos de los silencios de corchea (se cuentan por sus círculos)
    }
    if (el.startsWith('<rect')) { rects.push({ x: num(attr(el, 'x')!), y: num(attr(el, 'y')!), w: num(attr(el, 'width')!), h: num(attr(el, 'height')!), idx }); return; }
    if (el.startsWith('<circle')) {
      const r = num(attr(el, 'r')!), x = num(attr(el, 'cx')!), y = num(attr(el, 'cy')!);
      if (near(r, 1.8, 0.01)) dots.push({ x, y });
      else if (near(r, 2.3, 0.01)) smallCircles.push({ x, y });
      return;
    }
    if (el.startsWith('<text')) { const t = el.match(/>([^<]*)<\/text>/)![1]; texts.push({ cls: attr(el, 'class') ?? '', x: num(attr(el, 'x')!), y: num(attr(el, 'y')!), t }); }
  });

  // Pentagramas: grupos de cinco líneas horizontales separadas 10 unidades.
  const sl = lines.filter(l => l.cls === 'sl').map(l => l.y1).sort((a, b) => a - b);
  if (sl.length % 5 !== 0 || !sl.length) { problems.push(`líneas del pentagrama: ${sl.length}`); return { clefs: [], key: 0, items: [], problems }; }
  const staves: { top: number; bottom: number }[] = [];
  for (let i = 0; i < sl.length; i += 5) {
    const g = sl.slice(i, i + 5);
    if (!g.every((y, j) => j === 0 || near(y - g[j - 1], 10))) problems.push('líneas del pentagrama mal espaciadas');
    staves.push({ top: g[0], bottom: g[4] });
  }
  const staffOf = (y: number) => { let best = 0, bd = Infinity; staves.forEach((s, i) => { const d = y < s.top ? s.top - y : y > s.bottom ? y - s.bottom : 0; if (d < bd) { bd = d; best = i; } }); return best; };
  // Pentagrama de una cabeza: el que la contiene; fuera de él, el que tiene su línea adicional junto a la nota
  // (como lo ve un músico: las líneas adicionales cuelgan del pentagrama al que pertenece la nota).
  const ledgers = lines.filter(l => !l.cls && near(l.w, 1.1, 0.01) && near(l.y1, l.y2, 0.01) && near(l.x2 - l.x1, 20, 0.5));
  const headStaff = (x: number, y: number) => {
    const inside = staves.findIndex(s => y >= s.top - 5.5 && y <= s.bottom + 5.5);
    if (inside >= 0) return inside;
    const hasLedger = (ly: number) => ledgers.some(l => near(l.y1, ly, 0.5) && Math.abs((l.x1 + l.x2) / 2 - x) <= 14);
    // Cadena de líneas adicionales que sale del pentagrama: la cabeza tiene que estar en ella o justo al lado.
    const reach = (from: number, dir: number) => { let ly = from; while (hasLedger(ly + dir * 10)) ly += dir * 10; return ly; };
    const cand = staves.map((s, i) => {
      if (y < s.top) { const end = reach(s.top, -1); return { i, ok: end < s.top && y >= end - 5.5 }; }
      const end = reach(s.bottom, 1); return { i, ok: end > s.bottom && y <= end + 5.5 };
    }).filter(c => c.ok);
    if (cand.length === 1) return cand[0].i;
    if (cand.length > 1) problems.push('nota con líneas adicionales de dos pentagramas');
    return staffOf(y);
  };
  const posOf = (y: number, s: number) => { const p = (staves[s].bottom - y) / 5; if (!near(p, Math.round(p), 0.15)) problems.push(`altura fuera de línea o espacio (${p.toFixed(2)})`); return Math.round(p); };

  // Claves: la altura del glifo dice en qué línea está; el tipo, qué nota marca.
  const clefs: ReadClef[] = []; const bottomDia: number[] = [];
  if (clefEls.length !== staves.length) problems.push(`claves: ${clefEls.length} para ${staves.length} pentagramas`);
  clefEls.forEach(c => {
    const s = staffOf(c.y);
    const pos = posOf(c.y, s);
    if (pos % 2 !== 0) problems.push('clave fuera de una línea');
    const line = pos / 2 + 1;
    const ref = c.type === 'G' ? 4 * 7 + 4 : c.type === 'F' ? 3 * 7 + 3 : 4 * 7; // Sol4, Fa3, Do4
    const name: ReadClef | undefined = c.type === 'G' ? ({ 1: 'french', 2: 'treble' } as Record<number, ReadClef>)[line] : c.type === 'F' ? ({ 3: 'baritone', 4: 'bass' } as Record<number, ReadClef>)[line] : ({ 1: 'soprano', 2: 'mezzo', 3: 'alto', 4: 'tenor' } as Record<number, ReadClef>)[line];
    if (!name) problems.push(`clave de ${c.type} en la línea ${line}`);
    clefs[s] = name ?? 'treble';
    bottomDia[s] = ref - pos;
  });
  const pitchAt = (s: number, pos: number) => { const d = bottomDia[s] + pos; return { step: ((d % 7) + 7) % 7, oct: Math.floor(d / 7), dia: d }; };

  // Armadura: alteraciones entre la clave y el primer elemento que no lo es.
  // En el dibujo, tras cada clave vienen su armadura y su compás; lo primero que no es eso ya es música.
  const kindAt = new Map<number, string>();
  els.forEach((el, idx) => { if (el.startsWith('<grp')) { const g = groups[Number(attr(el, 'n'))]; kindAt.set(idx, g.startsWith('<g class="clef"') ? 'clef' : g.startsWith('<g class="acc"') ? 'acc' : 'ghost'); } else kindAt.set(idx, el.startsWith('<text') && attr(el, 'class') === 'ts' ? 'ts' : 'other'); });
  const firstClef = Math.min(...clefEls.map(c => c.idx));
  let boundary = els.length;
  for (let i = firstClef; i < els.length; i++) if (!['clef', 'acc', 'ts'].includes(kindAt.get(i)!)) { boundary = i; break; }
  const keyAccs = accs.filter(a => a.idx > firstClef && a.idx < boundary);
  const noteAccs = accs.filter(a => !keyAccs.includes(a));
  let key = 0;
  staves.forEach((_, s) => {
    const mine = keyAccs.filter(a => staffOf(a.y) === s).sort((a, b) => a.x - b.x);
    if (!mine.length) { if (s === 0) key = 0; else if (key !== 0) problems.push('armadura distinta entre pentagramas'); return; }
    const kind = mine[0].kind;
    if (!mine.every(a => a.kind === kind) || Math.abs(kind) !== 1) problems.push('armadura con alteraciones mezcladas');
    const order = kind > 0 ? 'FCGDAEB' : 'BEADGCF';
    const names = mine.map(a => STEPS[pitchAt(s, posOf(a.y, s)).step]).join('');
    if (names !== order.slice(0, mine.length)) problems.push(`armadura en ${clefs[s]}: se lee ${names}, debía ser ${order.slice(0, mine.length)}`);
    const k = kind * mine.length;
    if (s === 0) key = k; else if (k !== key) problems.push('armadura distinta entre pentagramas');
  });
  const keyAlt = (step: number) => { const order = key > 0 ? 'FCGDAEB' : 'BEADGCF'; return order.slice(0, Math.abs(key)).includes(STEPS[step]) ? Math.sign(key) : 0; };

  // Compás.
  const ts = texts.filter(t => t.cls === 'ts' && staffOf(t.y) === 0).sort((a, b) => a.y - b.y);
  const time: [number, number] | undefined = ts.length === 2 ? [Number(ts[0].t), Number(ts[1].t)] : undefined;

  // Barras: verticales de la línea de arriba del primer pentagrama a la de abajo del último (sin la llave de x = 4).
  const top = staves[0].top, bot = staves[staves.length - 1].bottom;
  const barLines = lines.filter(l => l.cls !== 'sl' && near(l.x1, l.x2) && near(l.y1, top) && near(l.y2, bot) && l.cls !== 'sys' && !near(l.x1, 4) && near(l.w, 1.2, 0.05)).map(l => l.x1).sort((a, b) => a - b);
  const finalRects = rects.filter(r => near(r.w, 4) && near(r.y, top) && near(r.h, bot - top)).map(r => r.x);
  const bars: { bar: 'single' | 'double' | 'final'; x: number }[] = [];
  for (let i = 0; i < barLines.length; i++) {
    const x = barLines[i];
    const fr = finalRects.find(fx => near(fx, x + 3, 0.6));
    if (fr !== undefined) { bars.push({ bar: 'final', x: x + 3 }); continue; }
    if (i + 1 < barLines.length && near(barLines[i + 1] - x, 4)) { bars.push({ bar: 'double', x: x + 2 }); i++; continue; }
    bars.push({ bar: 'single', x });
  }

  // Silencios de redonda (cuelga de la 4.ª línea) y blanca (se apoya en la 3.ª); de corchea y menores por sus círculos.
  for (const r of rects) {
    if (!near(r.w, 12) || !near(r.h, 5)) continue;
    const s = staffOf(r.y), ymid = staves[s].bottom - 20;
    rests.push({ dur: near(r.y, ymid - 10) ? 'w' : 'h', x: r.x + 6, y: ymid });
  }
  const restCircles = smallCircles.sort((a, b) => a.x - b.x);
  const usedC = new Set<number>();
  restCircles.forEach((c, i) => {
    if (usedC.has(i)) return;
    const grp = restCircles.map((d, j) => ({ d, j })).filter(({ d }) => Math.abs(d.x - c.x) < 6 && Math.abs(d.y - c.y) < 30);
    grp.forEach(({ j }) => usedC.add(j));
    const n = grp.length;
    rests.push({ dur: (['8', '16', '32'] as ReadDur[])[n - 1] ?? '32', x: Math.max(...grp.map(g => g.d.x)) + 3, y: c.y });
  });

  // Puntillos de los silencios: justo a la derecha del silencio, en el tercer espacio.
  const usedDots = new Set<{ x: number; y: number }>();
  const restDots = rests.map(r => {
    const s = staffOf(r.y);
    const mine = dots.filter(d => d.x > r.x + 4 && d.x < r.x + 22 && near(d.y, staves[s].bottom - 25, 1));
    mine.forEach(d => usedDots.add(d));
    return mine.length;
  });
  // Columnas de notas: cabezas agrupadas por x (las segundas de un acorde se corren 12 unidades).
  const hs = [...heads].sort((a, b) => a.x - b.x);
  const cols: Head[][] = [];
  for (const h of hs) { const c = cols[cols.length - 1]; if (c && h.x - c[0].x <= 26) c.push(h); else cols.push([h]); }

  const items: ReadItem[] = [];
  const stems = lines.filter(l => near(l.w, 1.3) && near(l.x1, l.x2));
  const usedAcc = new Set<Acc>();
  const ORDER: ReadDur[] = ['32', '16', '8', 'q', 'h', 'w'];
  const noteItems = cols.map(col => {
    const cx = Math.min(...col.map(h => h.x));
    // Cada pentagrama de la columna tiene su figura (la redonda del cantus bajo dos blancas, por ejemplo).
    const groups = new Map<number, Head[]>();
    for (const h of col) { const s = headStaff(h.x, h.y); groups.set(s, [...(groups.get(s) ?? []), h]); }
    const durOf = new Map<Head, ReadDur>();
    for (const g of groups.values()) { const d = groupDur(g); for (const h of g) durOf.set(h, d); }
    const dur = [...durOf.values()].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))[0];
    const nd = dots.filter(d => !usedDots.has(d) && d.x > cx + 8 && d.x < cx + 40 && col.some(h => Math.abs(h.y - d.y) <= 5.5)).length;
    const perHead = col.length ? Math.round(nd / col.length) : 0;
    return { cx, col, dur, durOf, dots: perHead };
  });
  function groupDur(col: Head[]): ReadDur {
    const kinds = new Set(col.map(h => h.kind));
    if (kinds.size > 1) problems.push('cabezas de distinto tipo en un acorde');
    const kind = col[0].kind;
    // Plica y corchetes: a 5.7 unidades a la derecha o a la izquierda de alguna cabeza, y tocándola.
    const stem = stems.find(l => col.some(h => (near(l.x1, h.x + 5.7, 1) || near(l.x1, h.x - 5.7, 1)) && h.y >= Math.min(l.y1, l.y2) - 4 && h.y <= Math.max(l.y1, l.y2) + 4));
    let dur: ReadDur;
    if (kind === 'w') { dur = 'w'; if (stem) problems.push('redonda con plica'); }
    else if (kind === 'hollow') { dur = 'h'; if (!stem) problems.push('blanca sin plica'); }
    else {
      if (!stem) problems.push('negra sin plica');
      // Corchetes junto a la plica, o barras que la cruzan (una barra cuenta como un corchete).
      const sy1 = stem ? Math.min(stem.y1, stem.y2) : 0, sy2 = stem ? Math.max(stem.y1, stem.y2) : 0;
      const nb = stem ? beams.filter(b => stem.x1 >= Math.min(b.x1, b.x2) - 0.6 && stem.x1 <= Math.max(b.x1, b.x2) + 0.6 && (() => { const t = b.x2 === b.x1 ? 0 : (stem.x1 - b.x1) / (b.x2 - b.x1); const yt = b.y1 + t * (b.y2 - b.y1); return yt + b.th >= sy1 - 0.6 && yt <= sy2 + 0.6; })()).length : 0;
      const nfl = stem ? flags.filter(f => near(f.x, stem.x1, 0.6)).length : 0;
      if (nb && nfl) problems.push('nota con barra y corchete a la vez');
      const nf = nb + nfl;
      dur = (['q', '8', '16', '32'] as ReadDur[])[nf] ?? '32';
    }
    return dur;
  }

  // Alteraciones de cada nota y lectura con las reglas del compás.
  const events = [...bars.map(b => ({ x: b.x, b })), ...rests.map((r, i) => ({ x: r.x, r: { ...r, dots: restDots[i] } })), ...noteItems.map(n => ({ x: n.cx, n }))].sort((a, b) => a.x - b.x);
  let measure = new Map<string, number>();
  const lastAlt = new Map<string, number>();   // última alteración de cada nota, sin borrar en la barra (ligaduras)
  for (const e of events) {
    if ('b' in e) { items.push(e.b); measure = new Map(); continue; }
    if ('r' in e) { items.push({ rest: e.r.dur, dots: e.r.dots, x: e.r.x }); continue; }
    const n = e.n;
    const staffOfHead = n.col.map(h => headStaff(h.x, h.y));
    const read = n.col.map((h, hi) => {
      const s = staffOfHead[hi];
      const pos = posOf(h.y, s);
      const pt = pitchAt(s, pos);
      // Las alteraciones se alinean con las cabezas del mismo pentagrama.
      const cx = Math.min(...n.col.filter((_, j) => staffOfHead[j] === s).map(q => q.x));
      const acc = noteAccs.filter(a => !usedAcc.has(a) && near(a.y, h.y, 2) && a.x < cx - 6 && a.x > cx - 14 - 4 * 11 - 14).sort((a, b) => b.x - a.x)[0];
      return { h, s, pos, pt, acc };
    });
    // Primero todas las alteraciones de la columna (pueden estar escalonadas).
    read.forEach(r => { if (r.acc) usedAcc.add(r.acc); });
    // Unísono: las cabezas a la misma altura comparten la alteración.
    read.forEach(r => { if (!r.acc) { const twin = read.find(q => q !== r && q.acc && q.s === r.s && q.pos === r.pos); if (twin) r.acc = twin.acc; } });
    const notes = read.map(r => {
      const k = `${r.s}:${r.pt.dia}`;
      // La nota a la que llega una ligadura conserva la alteración de la ligada, aunque haya barra en medio.
      const tiedIn = !r.acc && lastAlt.has(k) && ties.some(t => Math.abs(t.x2 - (r.h.x - 7)) <= 4 && Math.abs(t.y - r.h.y) <= 6.5);
      const alt = r.acc ? r.acc.kind : tiedIn ? lastAlt.get(k)! : measure.has(k) ? measure.get(k)! : keyAlt(r.pt.step);
      return { r, alt, k };
    });
    for (const x of notes) { measure.set(x.k, x.alt); lastAlt.set(x.k, x.alt); }
    // Cifrado (bajo cifrado): las líneas de texto «fig» debajo del último pentagrama, centradas en la columna.
    const figT = texts.filter(t => t.cls === 'fig' && Math.abs(t.x - n.cx) <= 10).sort((a, b) => a.y - b.y);
    if (figT.some(t => t.y - 10 <= staves[staves.length - 1].bottom)) problems.push('cifrado dentro del pentagrama');
    const fig = figT.map(t => t.t);
    items.push({ notes: notes.map(x => ({ p: `${STEPS[x.r.pt.step]}${x.alt === 2 ? '##' : x.alt === 1 ? '#' : x.alt === -1 ? 'b' : x.alt === -2 ? 'bb' : ''}${x.r.pt.oct}`, s: x.r.s, mark: x.r.h.mark, ...(n.durOf.get(x.r.h) !== n.dur ? { d: n.durOf.get(x.r.h) } : {}) })), dur: n.dur, dots: n.dots, x: n.cx, ...(fig.length ? { fig } : {}) });
  }
  // Un silencio en un pentagrama y una nota en el otro, en la misma columna: el silencio primero (como en la
  // especificación), aunque su dibujo quede unas unidades a la derecha.
  for (let i = 0; i + 1 < items.length; i++) {
    const a = items[i], c = items[i + 1];
    if ('notes' in a && 'rest' in c && Math.abs(c.x - a.x) < 14) { items[i] = c; items[i + 1] = a; }
  }
  const orphan = noteAccs.filter(a => !usedAcc.has(a));
  if (orphan.length) problems.push(`${orphan.length} alteración(es) sin nota`);
  return { clefs, key, time, items, problems };
}

/**
 * Lee un pentagrama partido en sistemas (renglones): cada uno tiene que repetir clave y armadura; el compás va
 * en el primero. Devuelve la lectura de todo el fragmento, como si estuviera en un solo renglón.
 */
export function readSystems(svgs: string[]): StaffReading {
  const rs = svgs.map(readStaff);
  if (!rs.length) return { clefs: [], key: 0, items: [], problems: ['ningún sistema'] };
  const problems = rs.flatMap((r, i) => r.problems.map(p => rs.length > 1 ? `sistema ${i + 1}: ${p}` : p));
  rs.forEach((r, i) => {
    if (i === 0) return;
    if (r.clefs.join() !== rs[0].clefs.join()) problems.push(`sistema ${i + 1}: claves ${r.clefs.join()} ≠ ${rs[0].clefs.join()}`);
    if (r.key !== rs[0].key) problems.push(`sistema ${i + 1}: armadura ${r.key} ≠ ${rs[0].key}`);
    if (r.time) problems.push(`sistema ${i + 1}: repite el compás`);
    const prev = rs[i - 1].items, barred = rs.some(x => x.items.some(it => 'bar' in it));
    if (!prev.length) problems.push(`sistema ${i}: vacío`);
    else if (barred && !('bar' in prev[prev.length - 1])) problems.push(`sistema ${i}: no termina en barra`);
  });
  return { clefs: rs[0].clefs, key: rs[0].key, time: rs[0].time, items: rs.flatMap(r => r.items), problems };
}
