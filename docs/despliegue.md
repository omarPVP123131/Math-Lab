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
| `og-image.jpg` | Imagen de vista previa al compartir (1200 × 630) |
| `robots.txt`, `sitemap.xml` | Indexación por buscadores, con la URL pública del sitio |

## 2. Vercel

1. Importe el repositorio en Vercel. El archivo `vercel.json` define el comando de compilación (`npm run build`) y el directorio de salida (`dist`).
2. No se necesitan variables de entorno. La URL pública que aparece en la etiqueta canónica, en los metadatos para compartir y en `sitemap.xml` se toma, por este orden, de la variable `SITE_URL`, del dominio de producción que Vercel expone durante la compilación (`VERCEL_PROJECT_PRODUCTION_URL`) y, en su defecto, de `https://math-lab-iota.vercel.app`.
3. **Medición de visitas (opcional).** En el panel del proyecto, pestaña *Analytics*, pulse *Enable*. La aplicación carga `/_vercel/insights/script.js` solo en el sitio publicado por HTTPS (no en desarrollo, pruebas ni copias locales) y no lo carga si el navegador pide «No rastrear» o Global Privacy Control; las páginas de `/ejercicios/` lo incluyen siempre. Es anónimo y sin cookies, y todo es del mismo origen, así que la CSP no cambia. Si no se activa, la petición del script responde 404 y no afecta a nada.
4. **Páginas de temas.** La compilación escribe `dist/ejercicios/index.html` y una página por tema (`dist/ejercicios/<tema>/index.html`) con un ejemplo resuelto de cada tipo (`scripts/seo-pages.ts`), y las añade a `sitemap.xml`. Para que Google las encuentre antes, registre el sitio en Google Search Console y envíe `sitemap.xml`.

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
| `Content-Security-Policy` | Solo se ejecutan scripts del propio sitio y el script en línea del tema, autorizado por su hash SHA-256. No se permiten `'unsafe-inline'` ni `'unsafe-eval'` en scripts. Los estilos admiten `'unsafe-inline'` porque KaTeX y MathLive aplican estilos en línea. `object-src 'none'`, `base-uri 'self'`, `form-action 'none'` y `upgrade-insecure-requests`. |
| `frame-ancestors *` (dentro de la CSP) | Se permite incrustar Math Lab en otros sitios (aulas virtuales, wikis, blogs) mediante `iframe`. Para impedirlo, sustitúyase por `'self'`. |
| `X-Content-Type-Options: nosniff` | Impide que el navegador reinterprete el tipo de los archivos. |
| `Referrer-Policy: strict-origin-when-cross-origin` | No envía la ruta ni el fragmento a otros sitios. |
| `Permissions-Policy` | Desactiva cámara, micrófono, geolocalización, pagos, sensores y otras API que la aplicación no usa. |
| `Strict-Transport-Security: max-age=63072000; includeSubDomains` | Obliga a usar HTTPS. |
| `Cross-Origin-Opener-Policy: same-origin` | Aísla la ventana de las que abra o la abran. |

`npm run test:headers` comprueba en cada ejecución de la integración continua que la CSP no permite ningún origen externo (la aplicación no usa ninguno) y que incluye el hash vigente del script en línea. `vite preview` aplica las mismas cabeceras, de modo que la política puede probarse en local antes de desplegar.

Al no haber funciones sin servidor, el despliegue no consume cuota de cómputo.

## 3. Contenido estático y metadatos

El complemento `math-lab-static-content` de `vite.config.ts` completa `index.html` durante la compilación (y en desarrollo):

- **URL canónica y metadatos para compartir.** `canonical`, Open Graph (`og:url`, `og:image` con dimensiones y texto alternativo) y Twitter (`summary_large_image`), con la URL pública descrita en la sección anterior.
- **Datos estructurados.** Un bloque JSON-LD de tipo `WebApplication` con la versión de `package.json` y una descripción, unas palabras clave y una lista de funciones cuyas materias y cifras (tipos y temas) se generan a partir del registro.
- **Contenido sin JavaScript.** La pantalla de carga muestra qué es Math Lab y la lista de temas y tipos de ejercicio, generada a partir del registro de generadores, por lo que nunca queda desactualizada. Sin JavaScript se sustituye el indicador de carga por una explicación y por el enlace al modo sin interfaz.
- **Indexación.** Escribe `robots.txt` y `sitemap.xml` en `dist/`.

Los ejercicios se comparten con enlaces del tipo `#tipo/dificultad/semilla`. Los servicios que generan vistas previas no reciben el fragmento (la parte tras `#`), así que todos los enlaces muestran la misma imagen general.

### Textos para buscadores

Los textos escritos a mano son generales a propósito, para que no haya que cambiarlos cada vez que se añade una materia, un tema o un tipo de ejercicio: describen Math Lab como una plataforma para practicar «matemáticas, programación, música y más». Son estos:

| Dónde | Qué |
|---|---|
| `index.html` | `<title>`, `description`, Open Graph, Twitter y el texto de la pantalla de carga |
| `public/manifest.webmanifest` | `description` |
| `package.json` | `description` y `keywords` |
| Repositorio de GitHub | Descripción y temas (*About*), que se editan a mano en GitHub |

Lo que nombra materias concretas o da cifras se genera en la compilación: la lista de temas de la pantalla de carga, el JSON-LD, las páginas `/ejercicios/`, `sitemap.xml`, las instrucciones del servidor MCP y el [catálogo](catalogo.md). Solo hay que cambiar los textos generales si Math Lab deja de ser «matemáticas, programación, música y más».

La imagen `public/og-image.jpg` se genera con `node scripts/og-image.mjs`, que compone las fórmulas con KaTeX y hace la captura con Playwright. Requiere Playwright y su navegador (`npx playwright install chromium`).

## 4. Otros proveedores

El contenido de `dist/` puede publicarse en cualquier alojamiento estático (GitHub Pages, Netlify, Cloudflare Pages, un bucket de almacenamiento o un servidor web). Recomendaciones:

- Servir `assets/` con caché inmutable de larga duración.
- Servir `sw.js` sin caché.
- Replicar las cabeceras de seguridad de `vercel.json`, en particular la CSP.
- Las rutas de la aplicación usan el fragmento (`#tipo/dificultad/semilla`), por lo que no se necesitan reglas de reescritura.
- La aplicación funciona en un subdirectorio: el service worker, el manifiesto y la descarga usan rutas relativas. Si se publica en un subdirectorio, configure `base` en `vite.config.ts`.

## 5. Bibliotecas (KaTeX y MathLive)

KaTeX y MathLive se sirven desde el propio sitio, en `/assets/vendor/<biblioteca>@<versión>/`: la compilación copia los archivos de `node_modules` y comprueba que coinciden con su hash. Se cargan con *Subresource Integrity*; si el archivo recibido no coincide con el hash, el navegador lo rechaza y la aplicación muestra una pantalla de error con opción de reintento. Al no depender de otro dominio, el arranque se ahorra la conexión (DNS, TCP y TLS) con la CDN, y los archivos reciben la misma caché inmutable de un año que el resto de `/assets/`. Las versiones, las rutas, los hashes y la lista de fuentes están únicamente en `src/services/vendor-manifest.ts`. El procedimiento de actualización se describe en [CONTRIBUTING.md](../CONTRIBUTING.md#actualizar-katex-o-mathlive).

## 6. Uso sin conexión

La aplicación funciona sin conexión desde la primera visita completa.

1. **Precaché.** Durante la compilación, el complemento `math-lab-precache` de `vite.config.ts` completa `dist/sw.js` con la lista de archivos de `assets/`, entre ellos los de `assets/vendor/`: KaTeX (script y hoja de estilos), MathLive y las veinte fuentes WOFF2. Las fuentes de MathLive son idénticas a las de KaTeX, por lo que se descarga un único juego (unos 250 KB).
2. **Instalación.** El service worker descarga y guarda esa lista junto con la página y el manifiesto. Si alguna descarga falla, la instalación se repite en la siguiente visita, de modo que la caché nunca queda a medias.
3. **Estrategias.** Navegación: red primero, con la página guardada en la instalación como respaldo. Recursos inmutables (`/assets/`, con hash o con versión en la ruta): caché primero. Manifiesto e iconos: copia guardada mientras se actualiza en segundo plano.
4. **Versiones.** El nombre de la caché deriva de un hash de la lista de precaché y del propio `sw.js`, de modo que cada despliegue con cambios crea una caché nueva y elimina las anteriores al activarse. No hay que incrementar ninguna constante a mano.
5. **Actualización.** Cuando se publica una versión nueva, la aplicación muestra el aviso «Hay una versión nueva de Math Lab» con el botón *Actualizar*. La versión nueva no sustituye a la anterior hasta que el usuario lo acepta, para no recargar la página en mitad de un ejercicio. En sesiones largas se comprueba si hay actualizaciones cada hora.

El service worker solo se registra en compilaciones de producción.

Prueba manual: abra el sitio, espere al aviso «Math Lab ya está disponible sin conexión», active el modo sin conexión en las herramientas de desarrollo (*Network → Offline*), recargue y resuelva un ejercicio.

## 7. Integración continua

`.github/workflows/ci.yml` ejecuta, en Node 20 y 22, la instalación limpia, la comprobación de tipos, las baterías de pruebas (cabeceras, capas, parser, generadores, conjuntos por comprensión y modo sin interfaz) y la compilación, y publica `dist/` como artefacto.
