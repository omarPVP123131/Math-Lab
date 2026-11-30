// Verifica la separación por capas: cada capa sólo puede importar de las permitidas.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative, sep } from 'node:path';

const SRC = resolve('src');
type Layer = 'core' | 'domain' | 'checking' | 'services' | 'ui' | 'app' | 'headless' | 'types';
const ALLOWED: Record<Layer, Layer[]> = {
  core: ['core'],
  domain: ['core', 'domain'],
  checking: ['core', 'domain', 'checking'],
  services: ['services', 'domain'],
  ui: ['ui', 'core', 'domain', 'checking', 'services'],
  app: ['app', 'ui', 'core', 'domain', 'checking', 'services'],
  headless: ['headless', 'core', 'domain', 'checking'],
  types: [],
};
/** importaciones sólo-de-tipos permitidas además de las anteriores */
const TYPE_ONLY: Partial<Record<Layer, Layer[]>> = { ui: ['app'] };

const files = (d: string): string[] => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : p.endsWith('.ts') ? [p] : []; });
const layerOf = (p: string) => relative(SRC, p).split(sep)[0] as Layer;

let errors = 0;
for (const f of files(SRC)) {
  const from = layerOf(f);
  if (from === 'types') continue;
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/^import\s+(type\s+)?[^'"]*from\s+'(\.[^']+)'/gm)) {
    const to = layerOf(resolve(dirname(f), m[2]));
    const typeOnly = !!m[1];
    const ok = ALLOWED[from].includes(to) || (typeOnly && (TYPE_ONLY[from] ?? []).includes(to));
    if (!ok) { errors++; console.log(`✗ ${relative(SRC, f)} (${from}) importa ${m[2]} (${to})${typeOnly ? ' [type]' : ''}`); }
  }
  const rel = relative(SRC, f).split(sep).join('/');
  const pure = from === 'core' || from === 'domain' || from === 'checking' || from === 'headless';
  if (pure && /\b(document|window|localStorage|navigator)\./.test(src)) {
    errors++; console.log(`✗ ${rel} usa APIs del navegador en una capa pura`);
  }
  // Sólo el punto de entrada de la CLI puede usar Node; el resto de headless es portable.
  if (pure && rel !== 'headless/cli.ts' && (/from\s+'node:/.test(src) || /\bprocess\./.test(src))) {
    errors++; console.log(`✗ ${rel} usa APIs de Node fuera de headless/cli.ts`);
  }
}
console.log(`capas: ${errors ? errors + ' violaciones' : 'todo bien'}`);
if (errors) process.exit(1);
