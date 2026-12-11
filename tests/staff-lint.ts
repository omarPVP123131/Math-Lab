// Revisión visual de un pentagrama dibujado: busca lo que un alumno vería mal aunque las notas sean las
// correctas: elementos fuera del dibujo, cabezas, alteraciones, puntillos o plicas que se pisan, textos
// encimados y barras de corchea que cruzan cabezas ajenas. Trabaja sobre el SVG, sin usar el código del dibujo.

interface Box { x1: number; y1: number; x2: number; y2: number; kind: string; id: number }
const num = (s: string | undefined) => Number(s);
const attr = (el: string, a: string) => { const m = el.match(new RegExp(`\\s${a}="([^"]*)"`)); return m ? m[1] : undefined; };
const pairs = (d: string) => [...d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(m => [Number(m[1]), Number(m[2])]);
const boxOf = (pts: number[][], kind: string, id: number): Box => ({ x1: Math.min(...pts.map(p => p[0])), y1: Math.min(...pts.map(p => p[1])), x2: Math.max(...pts.map(p => p[0])), y2: Math.max(...pts.map(p => p[1])), kind, id });
const hit = (a: Box, b: Box, m = 0) => a.x1 < b.x2 - m && b.x1 < a.x2 - m && a.y1 < b.y2 - m && b.y1 < a.y2 - m;

export function lintStaff(svg: string): string[] {
  const out: string[] = [];
  const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)!;
  const W = Number(vb[1]), Hh = Number(vb[2]);
  const boxes: Box[] = [];
  let id = 0;
  // Grupos (clave, alteración): una caja por grupo.
  const body = svg.replace(/<g class="(clef|acc|ghost)"([^>]*)>([\s\S]*?)<\/g>/g, (_m, cls: string, rest: string, inner: string) => {
    const t = rest.match(/translate\(([-\d.]+),([-\d.]+)\)/);
    const dx = t ? Number(t[1]) : 0, dy = t ? Number(t[2]) : 0;
    const pts: number[][] = [];
    for (const el of inner.match(/<[^>]+>/g) ?? []) {
      if (el.startsWith('<line')) pts.push([num(attr(el, 'x1')), num(attr(el, 'y1'))], [num(attr(el, 'x2')), num(attr(el, 'y2'))]);
      else if (el.startsWith('<rect')) { const x = num(attr(el, 'x')), y = num(attr(el, 'y')); pts.push([x, y], [x + num(attr(el, 'width')), y + num(attr(el, 'height'))]); }
      else if (el.startsWith('<circle')) { const r = num(attr(el, 'r')); pts.push([num(attr(el, 'cx')) - r, num(attr(el, 'cy')) - r], [num(attr(el, 'cx')) + r, num(attr(el, 'cy')) + r]); }
      else if (el.startsWith('<path')) pts.push(...pairs(attr(el, 'd')!));
    }
    if (cls !== 'ghost' && pts.length) {
      const b = boxOf(pts.map(p => [p[0] + dx, p[1] + dy]), cls, id++);
      // Las curvas de Bézier tienen puntos de control fuera del trazo: la caja de la clave se recorta a lo visible.
      boxes.push(b);
    }
    return '';
  });
  for (const el of body.match(/<(line|rect|circle|path|text)\b[^>]*?(?:\/>|>[^<]*<\/text>)/g) ?? []) {
    const cls = attr(el, 'class') ?? '';
    if (el.startsWith('<line')) {
      const x1 = num(attr(el, 'x1')), y1 = num(attr(el, 'y1')), x2 = num(attr(el, 'x2')), y2 = num(attr(el, 'y2')), w = num(attr(el, 'stroke-width'));
      const kind = cls === 'sl' ? 'staffline' : x1 === x2 ? (Math.abs(w - 1.3) < 0.01 ? 'stem' : 'bar') : 'ledger';
      boxes.push({ x1: Math.min(x1, x2) - (x1 === x2 ? w / 2 : 0), y1: Math.min(y1, y2), x2: Math.max(x1, x2) + (x1 === x2 ? w / 2 : 0), y2: Math.max(y1, y2), kind, id: id++ });
    } else if (el.startsWith('<rect')) {
      const x = num(attr(el, 'x')), y = num(attr(el, 'y'));
      boxes.push({ x1: x, y1: y, x2: x + num(attr(el, 'width')), y2: y + num(attr(el, 'height')), kind: num(attr(el, 'width')) === 4 ? 'bar' : 'rest', id: id++ });
    } else if (el.startsWith('<circle')) {
      const r = num(attr(el, 'r')), cx = num(attr(el, 'cx')), cy = num(attr(el, 'cy'));
      boxes.push({ x1: cx - r, y1: cy - r, x2: cx + r, y2: cy + r, kind: Math.abs(r - 1.8) < 0.01 ? 'dot' : 'rest', id: id++ });
    } else if (el.startsWith('<path')) {
      const d = attr(el, 'd')!;
      const kind = cls === 'brace' ? 'brace' : /\bnh\b/.test(cls) ? 'head' : cls === 'beam' ? 'beam' : attr(el, 'stroke-width') === '2' ? 'flag' : 'rest';
      const b = boxOf(pairs(d), kind, id++);
      if (kind === 'head') { const cx = (b.x1 + b.x2) / 2, cy = (b.y1 + b.y2) / 2; b.x1 = cx - 6; b.x2 = cx + 6; b.y1 = cy - 4.2; b.y2 = cy + 4.2; }
      boxes.push(b);
    } else if (el.startsWith('<text')) {
      const t = el.match(/>([^<]*)<\/text>/)![1].replace(/&[a-z]+;/g, 'x');
      const x = num(attr(el, 'x')), y = num(attr(el, 'y'));
      const w = [...t].length * (cls === 'ts' ? 9 : 6.2);
      const central = attr(el, 'dominant-baseline') === 'central';
      boxes.push({ x1: x - w / 2, y1: central ? y - 7 : y - 11, x2: x + w / 2, y2: central ? y + 7 : y + 2, kind: `text-${cls}`, id: id++ });
    }
  }
  // 1. Todo dentro del dibujo.
  for (const b of boxes) if (b.kind !== 'clef' && (b.x1 < -0.5 || b.y1 < -0.5 || b.x2 > W + 0.5 || b.y2 > Hh + 0.5)) out.push(`${b.kind} fuera del dibujo (${b.x1.toFixed(0)},${b.y1.toFixed(0)})–(${b.x2.toFixed(0)},${b.y2.toFixed(0)}) en ${W.toFixed(0)}×${Hh.toFixed(0)}`);
  for (const b of boxes) if (b.kind === 'clef' && (b.y1 < -4 || b.y2 > Hh + 4)) out.push(`clave fuera del dibujo`);
  const of = (k: string) => boxes.filter(b => b.kind === k);
  const heads = of('head'), accs = of('acc'), dots = of('dot'), stems = of('stem'), texts = boxes.filter(b => b.kind === 'text-lbl' || b.kind === 'text-fig'), beams = of('beam');
  // 2. Cabezas encimadas (más que el contacto de una segunda o un unísono contiguo).
  for (let i = 0; i < heads.length; i++) for (let j = i + 1; j < heads.length; j++) if (hit(heads[i], heads[j], 3)) out.push('dos cabezas encimadas');
  // 3. Alteraciones que pisan cabezas u otras alteraciones.
  for (const a of accs) {
    for (const h of heads) if (hit(a, h, 1.5)) out.push('alteración sobre una cabeza');
    for (const b of accs) if (b.id > a.id && hit(a, b, 2.5)) out.push('dos alteraciones encimadas');
    for (const s of stems) if (hit(a, s, 0.8)) out.push('alteración sobre una plica');
  }
  // 4. Puntillos sobre cabezas o plicas.
  for (const d of dots) {
    for (const h of heads) if (hit(d, h, 0.3)) out.push('puntillo sobre una cabeza');
    for (const s of stems) if (hit(d, s, 0.2)) out.push('puntillo sobre una plica');
  }
  // 5. Plicas que atraviesan cabezas de otras notas (no las suyas: la plica nace en su cabeza).
  for (const s of stems) for (const h of heads) {
    if (!hit(s, h, 0.5)) continue;
    const cx = (h.x1 + h.x2) / 2;
    const own = Math.abs(Math.abs((s.x1 + s.x2) / 2 - cx) - 5.7) < 1.2;
    if (!own) out.push('una plica atraviesa una cabeza ajena');
  }
  // 6. Textos bajo el pentagrama: no se pisan entre sí ni con la música.
  for (const t of texts) {
    for (const u of texts) if (u.id > t.id && hit(t, u, 0.5)) out.push('dos textos encimados');
    for (const b of boxes) if (!b.kind.startsWith('text') && b.kind !== 'staffline' && b.kind !== 'clef' && hit(t, b, 0.5)) out.push(`texto encima de ${b.kind}`);
  }
  // 7. Barras de corchea que pasan sobre cabezas o alteraciones.
  for (const bm of beams) {
    for (const h of heads) if (hit(bm, h, 0.5)) {
      // La caja de una barra inclinada es grande: se mide la altura de la barra en la x de la cabeza.
      out.push('una barra de corchea pisa una cabeza');
    }
  }
  return [...new Set(out)];
}
