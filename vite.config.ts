import { defineConfig, type Plugin } from 'vite';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { seoPages, topicPath } from './scripts/seo-pages.ts';
import { VENDOR, VENDOR_FILES } from './src/services/vendor-manifest.ts';
import { GENERATORS } from './src/domain/registry.ts';
import { AREA_LABEL, AREA_ORDER, AREA_TOPICS, TOPIC_LABEL, TOPIC_ORDER } from './src/domain/types.ts';
import pkg from './package.json' with { type: 'json' };

/**
 * URL pública del sitio, sin barra final. Prioridad: SITE_URL, el dominio de producción que
 * Vercel expone durante la compilación y, por último, el despliegue oficial.
 */
const SITE_URL = (process.env.SITE_URL
  ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://math-lab-iota.vercel.app'))
  .replace(/\/+$/, '');

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Contenido estático de index.html: URL canónica, datos estructurados y lista de temas y tipos
 * generada a partir del registro de generadores (no puede quedar desactualizada). Escribe
 * además robots.txt y sitemap.xml en la compilación.
 */
function staticContent(): Plugin {
  let outDir = 'dist';
  const css: string[] = [];
  // Lista por materias: cada una con sus temas y tipos; las que aún no tienen temas, como «próximamente».
  const topics = AREA_ORDER.map(a => {
    if (!AREA_TOPICS[a].length) return `          <h2 class="boot-area">${esc(AREA_LABEL[a])} <span>próximamente</span></h2>`;
    return [`          <h2 class="boot-area">${esc(AREA_LABEL[a])}</h2>`, ...AREA_TOPICS[a].map(t => {
      const items = GENERATORS.filter(g => g.topic === t).map(g => `              <li>${esc(g.title)}</li>`).join('\n');
      return `          <div>\n            <h3><a href="${topicPath(t)}">${esc(TOPIC_LABEL[t])}</a></h3>\n            <ul>\n${items}\n            </ul>\n          </div>`;
    })].join('\n');
  }).join('\n');
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Math Lab',
    url: `${SITE_URL}/`,
    alternateName: 'Math Lab: matemáticas, programación y teoría musical',
    description: `Plataforma libre y gratuita para practicar matemáticas, programación, música y más, con ejercicios ilimitados generados al momento, calificación exacta al instante, pistas graduales y soluciones paso a paso. Materias: ${AREA_ORDER.filter(a => AREA_TOPICS[a].length).map(a => AREA_LABEL[a]).join(', ')}. Funciona sin conexión.`,
    keywords: ['ejercicios resueltos', 'matemáticas', 'programación', 'música', ...AREA_ORDER.filter(a => AREA_TOPICS[a].length).map(a => AREA_LABEL[a]), 'C', 'C++', 'Java', 'Python', 'Rust', 'simulacro de examen'].join(', '),
    audience: { '@type': 'EducationalAudience', educationalRole: 'student', audienceType: 'Estudiantes de bachillerato y universidad' },
    featureList: [`${GENERATORS.length} tipos de ejercicio en ${TOPIC_ORDER.length} temas`, 'Calificación exacta al instante', 'Pistas graduales y soluciones paso a paso', 'Código calificado con casos de prueba en el navegador', 'Rastreo paso a paso de programas', 'Simulacro de examen', 'Funciona sin conexión'],
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Cualquiera (navegador web)',
    inLanguage: 'es',
    isAccessibleForFree: true,
    softwareVersion: pkg.version,
    license: 'https://www.gnu.org/licenses/agpl-3.0.html',
    author: { '@type': 'Person', name: 'omarPVP123131', url: 'https://github.com/omarPVP123131' },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    about: TOPIC_ORDER.map(t => TOPIC_LABEL[t]),
    image: `${SITE_URL}/og-image.jpg`,
  }).replace(/</g, '\\u003c');
  return {
    name: 'math-lab-static-content',
    configResolved(c) { outDir = resolve(c.root, c.build.outDir); },
    transformIndexHtml(html) {
      const out = html.replaceAll('%SITE_URL%', SITE_URL).replace('%JSON_LD%', jsonLd).replace('%STATIC_TOPICS%', topics);
      if (/%[A-Z_]+%/.test(out)) throw new Error('static-content: quedan marcadores sin sustituir en index.html');
      return out;
    },
    generateBundle(_, bundle) {
      // Hoja de estilos de la aplicación: las páginas de temas la reutilizan (pentagramas, diagramas, código).
      for (const f of Object.values(bundle)) if (f.type === 'asset' && /^assets\/index-[^/]+\.css$/.test(f.fileName)) css.push('/' + f.fileName);
    },
    writeBundle() {
      if (!css.length) throw new Error('static-content: no se encontró la hoja de estilos de la compilación');
      // Páginas estáticas de cada tema, con ejemplos resueltos, para buscadores y para compartir.
      const pages = seoPages({ siteUrl: SITE_URL, css: [VENDOR.katex.css.url, ...css], version: pkg.version });
      for (const p of pages) {
        mkdirSync(resolve(outDir, '.' + p.path), { recursive: true });
        writeFileSync(resolve(outDir, '.' + p.path, 'index.html'), p.html);
      }
      writeFileSync(resolve(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
      const urls = [`  <url><loc>${SITE_URL}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
        ...pages.map(p => `  <url><loc>${SITE_URL}${p.path}</loc><changefreq>monthly</changefreq><priority>${p.path === '/ejercicios/' ? '0.9' : '0.8'}</priority></url>`)];
      writeFileSync(resolve(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
    },
  };
}

/**
 * Bibliotecas de terceros (KaTeX, MathLive y sus fuentes) servidas desde el propio sitio: la
 * compilación las copia de node_modules a /assets/vendor/<biblioteca>@<versión>/ (y comprueba que
 * coinciden con su hash SRI), y el servidor de desarrollo las sirve desde node_modules.
 */
function vendor(): Plugin {
  const read = (src: string) => readFileSync(resolve('node_modules', src));
  return {
    name: 'math-lab-vendor',
    generateBundle() {
      for (const f of VENDOR_FILES) {
        const data = read(f.src);
        if (f.sri && `sha384-${createHash('sha384').update(data).digest('base64')}` !== f.sri)
          throw new Error(`vendor: ${f.src} no coincide con su hash SRI de vendor-manifest.ts (¿otra versión instalada?)`);
        this.emitFile({ type: 'asset', fileName: f.url.slice(1), source: data });
      }
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const f = VENDOR_FILES.find(v => v.url === req.url?.split('?')[0]);
        if (!f) return next();
        const type = f.url.endsWith('.js') ? 'text/javascript' : f.url.endsWith('.css') ? 'text/css' : 'font/woff2';
        res.setHeader('Content-Type', type);
        res.end(read(f.src));
      });
    },
  };
}

/**
 * Completa dist/sw.js con la lista de recursos que deben quedar guardados en la instalación:
 * los archivos de la compilación (con hash) y las bibliotecas de /assets/vendor. El identificador de
 * compilación deriva de esa lista, por lo que cada despliegue con cambios crea una caché nueva
 * y activa el aviso de actualización.
 */
function precache(): Plugin {
  let outDir = 'dist';
  const local: string[] = [];
  return {
    name: 'math-lab-precache',
    apply: 'build',
    configResolved(c) { outDir = resolve(c.root, c.build.outDir); },
    generateBundle(_, bundle) {
      for (const f of Object.keys(bundle)) if (f.startsWith('assets/') && !f.endsWith('.map')) local.push('./' + f);
    },
    writeBundle() {
      local.sort();
      const lists = { local };
      const build = createHash('sha256').update(JSON.stringify(lists)).update(readFileSync('public/sw.js')).digest('hex').slice(0, 10);
      const file = resolve(outDir, 'sw.js');
      const src = readFileSync('public/sw.js', 'utf8');
      const out = src
        .replace("const BUILD = 'dev';", `const BUILD = '${build}';`)
        .replace('const PRECACHE = { local: [] };', `const PRECACHE = ${JSON.stringify(lists)};`);
      if (out === src || out.includes("BUILD = 'dev'")) throw new Error('precache: no se encontraron los marcadores de public/sw.js');
      writeFileSync(file, out);
    },
  };
}

/** Cabeceras de vercel.json aplicadas también en `vite preview`, para probar la CSP en local. */
function vercelHeaders(): Record<string, string> {
  const cfg = JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
  const all = cfg.headers.find(h => h.source === '/(.*)');
  return Object.fromEntries((all?.headers ?? []).map(h => [h.key, h.value]));
}

export default defineConfig({
  server: { host: '0.0.0.0', port: 5173, allowedHosts: true },
  preview: { host: '0.0.0.0', allowedHosts: true, headers: vercelHeaders() },
  build: { target: 'es2022', chunkSizeWarningLimit: 1500 },
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [staticContent(), vendor(), precache()],
});
