import { defineConfig, type Plugin } from 'vite';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CDN_PRECACHE } from './src/services/cdn-manifest.ts';
import { GENERATORS } from './src/domain/registry.ts';
import { TOPIC_LABEL, TOPIC_ORDER } from './src/domain/types.ts';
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
  const topics = TOPIC_ORDER.map(t => {
    const items = GENERATORS.filter(g => g.topic === t).map(g => `              <li>${esc(g.title)}</li>`).join('\n');
    return `          <div>\n            <h2>${esc(TOPIC_LABEL[t])}</h2>\n            <ul>\n${items}\n            </ul>\n          </div>`;
  }).join('\n');
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Math Lab',
    url: `${SITE_URL}/`,
    description: 'Ejercicios procedurales de álgebra superior con verificación exacta, pistas graduales y soluciones paso a paso.',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Cualquiera (navegador web)',
    inLanguage: 'es',
    isAccessibleForFree: true,
    softwareVersion: pkg.version,
    license: 'https://opensource.org/licenses/MIT',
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
    writeBundle() {
      writeFileSync(resolve(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
      writeFileSync(resolve(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE_URL}/</loc><changefreq>weekly</changefreq></url>\n</urlset>\n`);
    },
  };
}

/**
 * Completa dist/sw.js con la lista de recursos que deben quedar guardados en la instalación:
 * los archivos de la compilación (con hash) y las bibliotecas de la CDN. El identificador de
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
      const lists = { local, cdn: [...CDN_PRECACHE] };
      const build = createHash('sha256').update(JSON.stringify(lists)).update(readFileSync('public/sw.js')).digest('hex').slice(0, 10);
      const file = resolve(outDir, 'sw.js');
      const src = readFileSync('public/sw.js', 'utf8');
      const out = src
        .replace("const BUILD = 'dev';", `const BUILD = '${build}';`)
        .replace('const PRECACHE = { local: [], cdn: [] };', `const PRECACHE = ${JSON.stringify(lists)};`);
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
  plugins: [staticContent(), precache()],
});
