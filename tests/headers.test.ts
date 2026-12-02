// Coherencia de la configuración de despliegue: cabeceras de seguridad de vercel.json,
// hashes de los scripts en línea de index.html y marcadores del service worker.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { VENDOR, VENDOR_FILES } from '../src/services/vendor-manifest';

const errors: string[] = [];
const expect = (ok: boolean, msg: string) => { if (!ok) errors.push(msg); };

const cfg = JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
const all = Object.fromEntries((cfg.headers.find(h => h.source === '/(.*)')?.headers ?? []).map(h => [h.key.toLowerCase(), h.value]));

for (const k of ['content-security-policy', 'x-content-type-options', 'referrer-policy', 'permissions-policy', 'strict-transport-security'])
  expect(!!all[k], `falta la cabecera ${k}`);

const csp = Object.fromEntries((all['content-security-policy'] ?? '').split(';').map(d => d.trim().split(/\s+/)).filter(p => p[0]).map(([k, ...v]) => [k, v]));
const has = (dir: string, v: string) => (csp[dir] ?? csp['default-src'] ?? []).includes(v);

// Cada script en línea de index.html debe estar autorizado por su hash.
const html = readFileSync('index.html', 'utf8');
for (const [, body] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  const hash = `'sha256-${createHash('sha256').update(body).digest('base64')}'`;
  expect(has('script-src', hash), `script-src no incluye el hash del script en línea de index.html: ${hash}`);
}
// La precarga de KaTeX del script en línea debe usar las mismas URL e integridad que el manifiesto.
const SESSION_KEY = /SESSION_KEY = '([^']+)'/.exec(readFileSync('src/services/auth.ts', 'utf8'))?.[1];
expect(!!SESSION_KEY && html.includes(`localStorage.getItem('${SESSION_KEY}')`), 'index.html comprueba la sesión con otra clave que services/auth.ts');
for (const f of ['Main-Regular', 'Math-Italic']) {
  const url = `${VENDOR.mathlive.fonts}/KaTeX_${f}.woff2`;
  expect(html.includes(`'${url}'`) && VENDOR_FILES.some(v => v.url === url), `index.html precarga la fuente ${f} con otra URL que vendor-manifest.ts`);
}
for (const r of [VENDOR.katex.js, VENDOR.katex.css]) expect(html.includes(`'${r.url}', '${r.sri}'`), `index.html precarga ${r.url} con otra URL o integridad que vendor-manifest.ts`);
// Las bibliotecas se sirven desde el propio sitio, dentro de /assets (caché inmutable y precaché).
for (const v of VENDOR_FILES) expect(v.url.startsWith('/assets/vendor/') && /@\d+\.\d+\.\d+\//.test(v.url), `${v.url}: las bibliotecas van en /assets/vendor/<nombre>@<versión>/`);
expect(!has('script-src', "'unsafe-inline'") && !has('script-src', "'unsafe-eval'"), "script-src no debe permitir 'unsafe-inline' ni 'unsafe-eval'");

// La aplicación no usa orígenes externos: la CSP no debe permitir ninguno.
for (const [dir, vals] of Object.entries(csp)) for (const v of vals) if (/^https?:/.test(v)) expect(false, `${dir} permite un origen externo que no se usa: ${v}`);
expect(!/jsdelivr|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/%SITE_URL%[^"]*/g, '').replace(/https:\/\/github\.com[^"]*/g, '')), 'index.html no debe pedir recursos a otros dominios');
expect(has('object-src', "'none'"), "object-src debe ser 'none'");
expect(!!csp['base-uri'], 'falta base-uri');
expect(!!csp['frame-ancestors'], 'falta frame-ancestors (política de incrustación explícita)');

// El service worker debe conservar los marcadores que completa la compilación.
const sw = readFileSync('public/sw.js', 'utf8');
expect(sw.includes("const BUILD = 'dev';") && sw.includes('const PRECACHE = { local: [] };'), 'public/sw.js ha perdido los marcadores BUILD/PRECACHE');

if (errors.length) { for (const e of errors) console.error('  ✗', e); process.exit(1); }
console.log(`cabeceras: ${Object.keys(all).length} cabeceras y CSP coherentes`);
