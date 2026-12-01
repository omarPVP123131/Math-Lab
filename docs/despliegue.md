# Despliegue

Math Lab se compila a un sitio estático. No requiere servidor de aplicaciones, base de datos ni funciones sin servidor, por lo que su coste de operación se limita a la transferencia de archivos estáticos.

## 1. Compilación

```bash
npm ci
npm run build
```

El script `build` ejecuta, en este orden:

1. la comprobación de tipos de la aplicación web y del código de Node (`npm run typecheck`);
2. la compilación de la aplicación web con Vite en `dist/`;
3. la compilación del modo sin interfaz en `bin/math-lab.mjs` (`npm run build:cli`);
4. la copia de `bin/math-lab.mjs` a `dist/math-lab.mjs`, para que el archivo pueda descargarse desde el propio despliegue.

Contenido de `dist/`:

| Ruta | Contenido |
|---|---|
| `index.html` | Documento principal |
| `assets/` | JavaScript y CSS con hash de contenido (≈ 110 KB y 20 KB; 38 KB y 5 KB comprimidos) |
| `sw.js` | Service worker para uso sin conexión, con la lista de precaché completada por la compilación |
| `manifest.webmanifest`, `icon*.png`, `icon.svg`, `apple-touch-icon.png` | Instalación como aplicación |
| `math-lab.mjs` | Modo sin interfaz descargable |

## 2. Vercel

1. Importe el repositorio en Vercel. El archivo `vercel.json` define el comando de compilación (`npm run build`) y el directorio de salida (`dist`).
2. No se necesitan variables de entorno.

Cabeceras configuradas en `vercel.json`:

| Ruta | Cabecera | Motivo |
|---|---|---|
| `/assets/*` | `Cache-Control: public, max-age=31536000, immutable` | Los nombres incluyen un hash de contenido. |
| `/sw.js` | `Cache-Control: no-cache` | Permite que el navegador detecte nuevas versiones del service worker. |
| `/math-lab.mjs` | `Content-Disposition: attachment` | Se descarga en lugar de mostrarse. |
| Todas | Cabeceras de seguridad | Véase la tabla siguiente. |

Cabeceras de seguridad, aplicadas a todas las rutas:

| Cabecera | Valor y motivo |
|---|---|
| `Content-Security-Policy` | Solo se ejecutan scripts del propio sitio, de `https://cdn.jsdelivr.net` y el script en línea del tema, autorizado por su hash SHA-256. No se permiten `'unsafe-inline'` ni `'unsafe-eval'` en scripts. Los estilos admiten `'unsafe-inline'` porque KaTeX y MathLive aplican estilos en línea. `object-src 'none'`, `base-uri 'self'`, `form-action 'none'` y `upgrade-insecure-requests`. |
| `frame-ancestors *` (dentro de la CSP) | Se permite incrustar Math Lab en otros sitios (aulas virtuales, wikis, blogs) mediante `iframe`. Para impedirlo, sustitúyase por `'self'`. |
| `X-Content-Type-Options: nosniff` | Impide que el navegador reinterprete el tipo de los archivos. |
| `Referrer-Policy: strict-origin-when-cross-origin` | No envía la ruta ni el fragmento a otros sitios. |
| `Permissions-Policy` | Desactiva cámara, micrófono, geolocalización, pagos, sensores y otras API que la aplicación no usa. |
| `Strict-Transport-Security: max-age=63072000; includeSubDomains` | Obliga a usar HTTPS. |
| `Cross-Origin-Opener-Policy: same-origin` | Aísla la ventana de las que abra o la abran. |

`npm run test:headers` comprueba en cada ejecución de la integración continua que la CSP permite exactamente los orígenes de la CDN que usa la aplicación y que incluye el hash vigente del script en línea. `vite preview` aplica las mismas cabeceras, de modo que la política puede probarse en local antes de desplegar.

Al no haber funciones sin servidor, el despliegue no consume cuota de cómputo.

## 3. Otros proveedores

El contenido de `dist/` puede publicarse en cualquier alojamiento estático (GitHub Pages, Netlify, Cloudflare Pages, un bucket de almacenamiento o un servidor web). Recomendaciones:

- Servir `assets/` con caché inmutable de larga duración.
- Servir `sw.js` sin caché.
- Replicar las cabeceras de seguridad de `vercel.json`, en particular la CSP.
- Las rutas de la aplicación usan el fragmento (`#tipo/dificultad/semilla`), por lo que no se necesitan reglas de reescritura.
- La aplicación funciona en un subdirectorio: el service worker, el manifiesto y la descarga usan rutas relativas. Si se publica en un subdirectorio, configure `base` en `vite.config.ts`.

## 4. Bibliotecas por CDN

KaTeX y MathLive se cargan desde jsDelivr con versión fija y *Subresource Integrity*; si el archivo recibido no coincide con el hash, el navegador lo rechaza y la aplicación muestra una pantalla de error con opción de reintento. Las versiones, los hashes y la lista de fuentes están únicamente en `src/services/cdn-manifest.ts`. El procedimiento de actualización se describe en [CONTRIBUTING.md](../CONTRIBUTING.md#actualizar-las-bibliotecas-de-la-cdn).

Si la política de la organización no permite CDN externas, pueden servirse copias locales de los mismos archivos ajustando las URL de `src/services/cdn-manifest.ts` y la CSP de `vercel.json`.

## 5. Uso sin conexión

La aplicación funciona sin conexión desde la primera visita completa.

1. **Precaché.** Durante la compilación, el complemento `math-lab-precache` de `vite.config.ts` completa `dist/sw.js` con la lista de archivos de `assets/` y de los recursos de la CDN: KaTeX (script y hoja de estilos), MathLive y las veinte fuentes WOFF2. Las fuentes de MathLive son idénticas a las de KaTeX, por lo que se descarga un único juego (unos 250 KB).
2. **Instalación.** El service worker descarga y guarda esa lista junto con la página y el manifiesto. Si alguna descarga falla, la instalación se repite en la siguiente visita, de modo que la caché nunca queda a medias.
3. **Estrategias.** Navegación: red primero, con la página guardada en la instalación como respaldo. Recursos inmutables (`/assets/` y archivos de jsDelivr con versión): caché primero. Manifiesto e iconos: copia guardada mientras se actualiza en segundo plano.
4. **Versiones.** El nombre de la caché deriva de un hash de la lista de precaché y del propio `sw.js`, de modo que cada despliegue con cambios crea una caché nueva y elimina las anteriores al activarse. No hay que incrementar ninguna constante a mano.
5. **Actualización.** Cuando se publica una versión nueva, la aplicación muestra el aviso «Hay una versión nueva de Math Lab» con el botón *Actualizar*. La versión nueva no sustituye a la anterior hasta que el usuario lo acepta, para no recargar la página en mitad de un ejercicio. En sesiones largas se comprueba si hay actualizaciones cada hora.

El service worker solo se registra en compilaciones de producción.

Prueba manual: abra el sitio, espere al aviso «Math Lab ya está disponible sin conexión», active el modo sin conexión en las herramientas de desarrollo (*Network → Offline*), recargue y resuelva un ejercicio.

## 6. Integración continua

`.github/workflows/ci.yml` ejecuta, en Node 20 y 22, la instalación limpia, la comprobación de tipos, las baterías de pruebas (cabeceras, capas, parser, generadores, conjuntos por comprensión y modo sin interfaz) y la compilación, y publica `dist/` como artefacto.
