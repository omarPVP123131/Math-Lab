// Páginas estáticas de cada tema (/ejercicios/<tema>/) y su índice (/ejercicios/), generadas en la
// compilación a partir del registro de generadores: un ejemplo resuelto de cada tipo de ejercicio,
// con las fórmulas ya compuestas por KaTeX y los pentagramas y diagramas en SVG. Sirven para que los
// buscadores encuentren el contenido sin ejecutar la aplicación y para compartir un tema concreto.
import katex from 'katex';
import { GENERATORS, makeExercise } from '../src/domain/registry';
import { AREA_LABEL, AREA_ORDER, AREA_TOPICS, DIFFICULTY_LABEL, TOPIC_LABEL, type Area, type Exercise, type Step, type Topic, type CodeListing, type TableSpec } from '../src/domain/types';

import { rich, tex, texProse, texWrapped, esc } from '../src/ui/adapters/katex';
import { staffSvg } from '../src/ui/components/staff';
import { vennSvg } from '../src/ui/components/venn';
import { sagittalSvg } from '../src/ui/components/sagittal';
import { digraphSvg } from '../src/ui/components/digraph';
import { plotSvg } from '../src/ui/components/plot';
import { highlight } from '../src/ui/components/code-view';
import { describeAudio } from '../src/domain/music/describe';

/** Nivel y semilla de los ejemplos: Normal y una semilla fija, para que las páginas no cambien entre compilaciones. */
const DIFF = 2;
const SEED = 7;

export const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const topicPath = (t: Topic) => `/ejercicios/${slug(TOPIC_LABEL[t])}/`;
/** «a, b y c». */
const listaEs = (xs: string[]) => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`;
const AREA_INTRO: Record<Area, string> = {
  algebra: 'Álgebra superior para el primer semestre de ingeniería y ciencias: conjuntos, relaciones, funciones, progresiones, binomio de Newton, inducción, números complejos y polinomios.',
  calculus: 'Cálculo diferencial e integral: dominio y límites, reglas de derivación, aplicaciones de la derivada, integral definida y técnicas de integración.',
  intro: 'Introducción a la programación desde cero: qué es un algoritmo, entrada, proceso y salida, pseudocódigo, sistemas numéricos (binario, octal, hexadecimal), bits y bytes, tipos de dato y ASCII, variables, asignación, entrada y salida, operadores y expresiones, diagramas de flujo y decisiones (Si, SiNo, Segun), ciclos (Mientras, Repetir, Para) con contadores y acumuladores, y subprocesos (funciones con parámetros); cada programa también en C, C++, Java, Python y Rust. Al final, del pseudocódigo al lenguaje: la línea equivalente, los errores típicos (= contra ==, división entera, punto y coma, sangría en Python) y primeros programas calificados con casos de prueba.',
  programming: 'Programación 1 en C, C++, Java, Python y Rust: rastreo de programas y escritura de funciones calificadas con casos de prueba.',
  prog2: 'Programación 2 en C, C++, Java, Python y Rust: memoria dinámica (malloc, new, free, delete) y listas enlazadas, con diagramas de memoria de cajas y flechas, rastreo paso a paso, errores típicos (fugas, apuntadores colgantes, perder la lista) y funciones sobre listas calificadas con casos de prueba.',
  prog3: 'Programación 3 en C++, Java, Python, Rust y C: clases abstractas e interfaces (traits en Rust), qué se puede instanciar y qué no, qué versión de un método se ejecuta, y los errores típicos; después vienen excepciones, genéricos, colecciones y estructuras de datos avanzadas.',
  music: 'Teoría musical desde lo básico hasta el nivel de admisión a la Facultad de Música de la UNAM y a conservatorios: lectura en claves, ritmo, intervalos, escalas, acordes, armonía y oído.',
  geometry: 'Geometría analítica en el plano y en el espacio: la recta, la circunferencia, la parábola, la elipse y la hipérbola, la ecuación general de segundo grado, vectores, ecuaciones paramétricas, la recta y el plano en el espacio, superficies cuádricas y coordenadas polares, cilíndricas y esféricas, con la gráfica en cada solución.',
};

const lang = { c: 'C', cpp: 'C++', java: 'Java', py: 'Python', rs: 'Rust' } as const;
function codeHtml(code: CodeListing): string {
  const block = (l: keyof typeof lang, src: string, open: boolean) =>
    `<details class="tp-code"${open ? ' open' : ''}><summary>${lang[l]}</summary><pre class="code" tabindex="0">${highlight(src, l)}</pre></details>`;
  const out = [block('c', code.c, true), block('cpp', code.cpp, false)];
  if (code.java !== undefined) out.push(block('java', code.java, false));
  if (code.py !== undefined) out.push(block('py', code.py, false));
  if (code.rs !== undefined) out.push(block('rs', code.rs, false));
  return `<div class="tp-codes">${out.join('')}</div>`;
}
const tableHtml = (t: TableSpec) => `<div class="tp-table" tabindex="0"><table>${t.caption ? `<caption>${rich(t.caption)}</caption>` : ''}<thead><tr>${t.head.map(c => `<th>${rich(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const fig = (svg: string, cls = '') => `<figure class="tp-fig ${cls}" tabindex="0">${svg}</figure>`;

function figures(x: Pick<Step, 'venn' | 'arrows' | 'graph' | 'staff' | 'audio' | 'plot'> & { figure?: Exercise['figure'] }): string {
  const out: string[] = [];
  if (x.figure) out.push(fig(vennSvg(x.figure, { decorative: false })));
  for (const v of x.venn ?? []) out.push(fig(vennSvg(v, { decorative: false })));
  if (x.arrows) out.push(fig(sagittalSvg(x.arrows)));
  if (x.graph) out.push(fig(digraphSvg(x.graph)));
  if (x.plot) out.push(fig(plotSvg(x.plot)));
  if (x.staff) out.push(fig(staffSvg(x.staff, 1.25), 'staff'));
  if (x.audio) out.push(`<p class="tp-audio">🔊 ${esc(describeAudio(x.audio))} <span>(en la aplicación se escucha)</span></p>`);
  return out.join('');
}

function exerciseHtml(ex: Exercise): string {
  const parts: string[] = [];
  if (ex.given?.length) parts.push(`<ul class="tp-given">${ex.given.map(g => `<li>${rich(g)}</li>`).join('')}</ul>`);
  if (ex.code) parts.push(codeHtml(ex.code));
  parts.push(`<div class="tp-prompt">${rich(ex.prompt)}</div>`);
  if (ex.display) parts.push(`<div class="tp-display" tabindex="0">${tex(ex.display, true)}</div>`);
  parts.push(figures(ex));
  if (ex.answer.kind === 'choice') parts.push(`<ol class="tp-options" type="a">${ex.answer.options.map(o => `<li>${rich(o.label)}</li>`).join('')}</ol>`);
  const steps = ex.steps.map(s => `<li>${rich(s.text)}${s.math ? `<div class="tp-display" tabindex="0">${texWrapped(s.math)}</div>` : ''}${s.table ? tableHtml(s.table) : ''}${s.code ? codeHtml(s.code) : ''}${figures(s)}</li>`).join('');
  const answer = ex.answer.kind === 'choice'
    ? rich(ex.answer.options.find(o => o.id === (ex.answer as { correct: string }).correct)?.label ?? ex.answerTex)
    : (p => (p ? `<div class="final-prose">${p}</div>` : tex(ex.answerTex, true)))(texProse(ex.answerTex));  // como en la solución de la aplicación
  parts.push(`<details class="tp-sol"><summary>Ver la solución paso a paso</summary><ol class="tp-steps">${steps}</ol><p class="tp-answer-h">Respuesta</p><div class="tp-display" tabindex="0">${answer}</div></details>`);
  return parts.join('\n');
}

export interface SeoPage { path: string; html: string }
interface Ctx { siteUrl: string; css: string[]; version: string }

const STYLE = `
.tp { max-width: 860px; margin: 0 auto; padding: 1.25rem 1rem 3rem; font: 400 1rem/1.6 var(--font); color: var(--ink); }
.tp a { color: var(--accent-strong); }
.tp-top { display: flex; align-items: center; gap: .6rem; font-weight: 700; font-size: 1.1rem; text-decoration: none; color: var(--ink) !important; }
.tp-top img { width: 32px; height: 32px; }
.tp-crumbs { font-size: .9rem; color: var(--muted); margin: 1rem 0 .25rem; }
.tp h1 { font-size: clamp(1.6rem, 4vw, 2.2rem); line-height: 1.2; margin: .25rem 0 .75rem; }
.tp h2 { font-size: 1.3rem; margin: 2.25rem 0 .5rem; }
.tp-lead { font-size: 1.08rem; color: var(--muted); }
.tp-cta { display: inline-flex; align-items: center; gap: .4rem; background: var(--accent); color: var(--accent-ink) !important; padding: .7rem 1.2rem; border-radius: 12px; font-weight: 700; text-decoration: none; margin: .5rem 0; }
.tp-card { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); padding: 1rem 1.15rem; margin: .75rem 0 1.25rem; }
.tp-card .tp-h { margin: 0 0 .15rem; font-size: 1.1rem; }
.tp-desc { color: var(--muted); margin: 0 0 .75rem; font-size: .95rem; }
.tp-meta { font-size: .85rem; color: var(--muted); display: flex; flex-wrap: wrap; gap: .5rem 1rem; justify-content: space-between; align-items: center; margin-top: .75rem; }
.tp-given { padding-left: 1.2rem; }
.tp-display { overflow-x: auto; overflow-y: hidden; padding: .25rem 0; }
.tp-fig { margin: .5rem 0; overflow-x: auto; max-width: 100%; }
.tp-fig svg { max-width: 100%; height: auto; }
.tp-fig.staff svg { max-width: none; }
.tp-codes { margin: .5rem 0; }
.tp-code summary { cursor: pointer; font-weight: 600; font-size: .9rem; padding: .2rem 0; }
.tp-sol { margin-top: .75rem; border-top: 1px dashed var(--line-2); padding-top: .6rem; }
.tp-sol > summary { cursor: pointer; font-weight: 700; color: var(--accent-strong); }
.tp-steps li { margin: .5rem 0; }
.tp-answer-h { font-weight: 700; margin: .75rem 0 0; }
.tp-table { overflow-x: auto; }
.tp-table table { border-collapse: collapse; font-size: .9rem; margin: .4rem 0; }
.tp-table th, .tp-table td { border: 1px solid var(--line); padding: .25rem .55rem; text-align: left; }
.tp-audio { color: var(--muted); }
.tp-audio span { font-size: .85rem; }
.tp-topics { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: .75rem; padding: 0; list-style: none; }
.tp-topics a { display: block; height: 100%; box-sizing: border-box; background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: .75rem .9rem; text-decoration: none; color: var(--ink); }
.tp-topics a:hover { border-color: var(--accent); }
.tp-topics small { display: block; color: var(--muted); }
.tp-foot { margin-top: 3rem; font-size: .85rem; color: var(--muted); border-top: 1px solid var(--line); padding-top: 1rem; }
`;

function layout(c: Ctx, o: { path: string; title: string; description: string; body: string; jsonLd: object }): string {
  const url = `${c.siteUrl}${o.path}`;
  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(o.title)}</title>
    <meta name="description" content="${esc(o.description)}" />
    <link rel="canonical" href="${url}" />
    <meta name="theme-color" content="#4f46e5" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Math Lab" />
    <meta property="og:locale" content="es_MX" />
    <meta property="og:title" content="${esc(o.title)}" />
    <meta property="og:description" content="${esc(o.description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${c.siteUrl}/og-image.jpg" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" href="/favicon.ico" sizes="48x48" />
    <link rel="icon" href="/icon.svg" type="image/svg+xml" />
${c.css.map(h => `    <link rel="stylesheet" href="${h}" />`).join('\n')}
    <style>${STYLE.replace(/\n\s*/g, ' ').trim()}</style>
    <script type="application/ld+json">${JSON.stringify(o.jsonLd).replace(/</g, '\\u003c')}</script>
    <script defer src="/_vercel/insights/script.js"></script>
  </head>
  <body>
    <main class="tp">
      <a class="tp-top" href="/"><img src="/icon.svg" alt="" width="32" height="32" />Math Lab</a>
${o.body}
      <footer class="tp-foot">
        <p>Math Lab genera ejercicios nuevos al momento y los califica con aritmética exacta. Gratuito y sin conexión tras la primera visita. Versión ${esc(c.version)}.</p>
        <p>© 2026 omarPVP123131 · Software libre con licencia AGPL-3.0 · <a href="https://github.com/omarPVP123131/Math-Lab">Código fuente</a> · Visitas contadas de forma anónima, sin cookies.</p>
      </footer>
    </main>
  </body>
</html>
`;
}

function topicPage(c: Ctx, t: Topic, area: Area): SeoPage {
  const label = TOPIC_LABEL[t];
  const gens = GENERATORS.filter(g => g.topic === t);
  const path = topicPath(t);
  const cards = gens.map(g => {
    const ex = makeExercise(g.id, DIFF, SEED);
    return `      <section class="tp-card" id="${g.id}">
        <h2 class="tp-h">${esc(g.title)}</h2>
        <p class="tp-desc">${rich(g.description)}</p>
${exerciseHtml(ex)}
        <p class="tp-meta"><span>Ejemplo de nivel ${DIFFICULTY_LABEL[DIFF]} · id <code>${g.id}/${DIFF}/${SEED}</code></span><a href="/#${g.id}/${DIFF}/${SEED}">Resolverlo en Math Lab →</a></p>
      </section>`;
  }).join('\n');
  const others = AREA_TOPICS[area].filter(x => x !== t).map(x => `<li><a href="${topicPath(x)}">${esc(TOPIC_LABEL[x])}</a></li>`).join('');
  const description = `Ejercicios de ${label.toLowerCase()} resueltos paso a paso (${AREA_LABEL[area]}): ${gens.map(g => g.title.toLowerCase()).join(', ')}. Practica con ejercicios nuevos y calificación al instante.`;
  const body = `      <p class="tp-crumbs"><a href="/ejercicios/">Ejercicios</a> › ${esc(AREA_LABEL[area])}</p>
      <h1>${esc(label)}: ejercicios resueltos paso a paso</h1>
      <p class="tp-lead">${gens.length} tipos de ejercicio de ${esc(label.toLowerCase())}, cada uno con un ejemplo resuelto. En Math Lab cada ejercicio es nuevo: se genera al momento en cuatro niveles (Básico, Normal, Intermedio y Difícil), se califica al instante y trae pistas.</p>
      <a class="tp-cta" href="/#${gens[0].id}/1/${SEED}">Practicar ${esc(label.toLowerCase())} →</a>
${cards}
      <h2>Más temas de ${esc(AREA_LABEL[area])}</h2>
      <ul>${others}</ul>`;
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'LearningResource', name: `${label}: ejercicios resueltos`, description,
    url: `${c.siteUrl}${path}`, inLanguage: 'es', isAccessibleForFree: true, learningResourceType: 'Ejercicios resueltos',
    educationalLevel: 'Bachillerato y universidad', about: label, teaches: gens.map(g => g.title),
    isPartOf: { '@type': 'WebApplication', name: 'Math Lab', url: `${c.siteUrl}/` },
    license: 'https://www.gnu.org/licenses/agpl-3.0.html',
    breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Ejercicios', item: `${c.siteUrl}/ejercicios/` },
      { '@type': 'ListItem', position: 2, name: label, item: `${c.siteUrl}${path}` },
    ] },
  };
  return { path, html: layout(c, { path, title: `${label}: ejercicios resueltos paso a paso | Math Lab`, description, body, jsonLd }) };
}

function indexPage(c: Ctx): SeoPage {
  const path = '/ejercicios/';
  const areas = AREA_ORDER.map(a => {
    if (!AREA_TOPICS[a].length) return `      <h2>${esc(AREA_LABEL[a])} <small>(próximamente)</small></h2>`;
    const items = AREA_TOPICS[a].map(t => {
      const n = GENERATORS.filter(g => g.topic === t).length;
      return `<li><a href="${topicPath(t)}"><strong>${esc(TOPIC_LABEL[t])}</strong><small>${n} tipos de ejercicio</small></a></li>`;
    }).join('');
    return `      <h2>${esc(AREA_LABEL[a])}</h2>\n      <p>${esc(AREA_INTRO[a])}</p>\n      <ul class="tp-topics">${items}</ul>`;
  }).join('\n');
  const description = `Ejercicios resueltos paso a paso de ${listaEs(AREA_ORDER.filter(a => AREA_TOPICS[a].length).map(a => AREA_LABEL[a].toLowerCase()))}, con práctica ilimitada y calificación exacta. Gratis.`;
  const body = `      <h1>Ejercicios resueltos de matemáticas, programación y música</h1>
      <p class="tp-lead">${GENERATORS.length} tipos de ejercicio con ejemplos resueltos paso a paso. En la aplicación cada ejercicio se genera al momento, en cuatro niveles, y se califica al instante.</p>
      <a class="tp-cta" href="/">Abrir Math Lab →</a>
${areas}`;
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Ejercicios resueltos — Math Lab', description, url: `${c.siteUrl}${path}`, inLanguage: 'es',
    hasPart: AREA_ORDER.flatMap(a => AREA_TOPICS[a]).map(t => ({ '@type': 'LearningResource', name: TOPIC_LABEL[t], url: `${c.siteUrl}${topicPath(t)}` })),
  };
  return { path, html: layout(c, { path, title: 'Ejercicios resueltos de matemáticas, programación y música | Math Lab', description, body, jsonLd }) };
}

/** Todas las páginas: el índice y una por tema con contenido. */
export function seoPages(c: Ctx): SeoPage[] {
  // Los adaptadores de la interfaz componen LaTeX con window.katex; en la compilación se usa el de Node.
  const g = globalThis as unknown as { window?: { katex?: unknown } };
  g.window ??= {};
  g.window.katex ??= katex;
  const pages = [indexPage(c)];
  for (const a of AREA_ORDER) for (const t of AREA_TOPICS[a]) pages.push(topicPage(c, t, a));
  return pages;
}
