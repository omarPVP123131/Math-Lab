import { defineConfig, type Plugin } from 'vite';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CDN_PRECACHE } from './src/services/cdn-manifest.ts';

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
  plugins: [precache()],
});
