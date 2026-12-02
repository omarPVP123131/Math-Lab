// Service worker de Math Lab: uso sin conexión desde la primera visita.
//
//  - Instalación: descarga y guarda la página y los recursos de la compilación (/assets), entre
//    ellos KaTeX, MathLive y sus fuentes. Si alguna descarga falla, la instalación se repite en
//    la siguiente visita, de modo que la caché nunca queda incompleta.
//  - Navegación: red primero; sin conexión, la página guardada en la instalación.
//  - Recursos de /assets (con hash o con versión en la ruta): caché primero (son inmutables).
//  - Actualización: la versión nueva queda en espera hasta que la página la acepta
//    (mensaje SKIP_WAITING), salvo en la primera instalación, que se activa de inmediato.
//
// BUILD y PRECACHE los sustituye la compilación (plugin precache de vite.config.ts); en
// desarrollo el service worker no se registra.
const BUILD = 'dev';
const PRECACHE = { local: [] };

const CACHE = `math-lab-${BUILD}`;
const SHELL = ['./', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([...SHELL, ...PRECACHE.local]);
    // Primera instalación: no hay versión anterior que respetar.
    if (!self.registration.active) await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('math-lab-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

const isImmutable = url => url.origin === self.location.origin && url.pathname.includes('/assets/');

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) cache.put(request, res.clone());
  return res;
}

async function networkFirst(request) {
  try {
    return await fetch(request);
  } catch {
    // La página guardada corresponde exactamente a los recursos precacheados de esta versión.
    const cache = await caches.open(CACHE);
    return (await cache.match('./')) || Response.error();
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  const fresh = fetch(request).then(res => { if (res.ok) cache.put(request, res.clone()); return res; }).catch(() => hit);
  return hit || fresh;
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (request.mode === 'navigate') event.respondWith(networkFirst(request));
  else if (isImmutable(url)) event.respondWith(cacheFirst(request));
  else if (url.origin === self.location.origin && SHELL.some(p => url.pathname === p.slice(1))) event.respondWith(staleWhileRevalidate(request));
});
