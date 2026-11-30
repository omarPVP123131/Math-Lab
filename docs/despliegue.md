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
| `sw.js` | Service worker para uso sin conexión |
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
| Todas | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` | Endurecimiento básico. |

Al no haber funciones sin servidor, el despliegue no consume cuota de cómputo.

## 3. Otros proveedores

El contenido de `dist/` puede publicarse en cualquier alojamiento estático (GitHub Pages, Netlify, Cloudflare Pages, un bucket de almacenamiento o un servidor web). Recomendaciones:

- Servir `assets/` con caché inmutable de larga duración.
- Servir `sw.js` sin caché.
- Las rutas de la aplicación usan el fragmento (`#tipo/dificultad/semilla`), por lo que no se necesitan reglas de reescritura.
- La aplicación funciona en un subdirectorio: el service worker, el manifiesto y la descarga usan rutas relativas. Si se publica en un subdirectorio, configure `base` en `vite.config.ts`.

## 4. Bibliotecas por CDN

KaTeX y MathLive se cargan desde jsDelivr con versión fija y *Subresource Integrity*; si el archivo recibido no coincide con el hash, el navegador lo rechaza y la aplicación muestra una pantalla de error con opción de reintento. Las versiones y los hashes están únicamente en `src/services/cdn.ts`. El procedimiento de actualización se describe en [CONTRIBUTING.md](../CONTRIBUTING.md#actualizar-las-bibliotecas-de-la-cdn).

Si la política de la organización no permite CDN externas, pueden servirse copias locales de los mismos archivos ajustando las URL de `src/services/cdn.ts`.

## 5. Uso sin conexión

`public/sw.js` aplica dos estrategias:

- **Navegación:** red primero, con la última página guardada como respaldo.
- **Recursos inmutables** (`/assets/` y archivos de jsDelivr con versión): caché primero.

El service worker solo se registra en compilaciones de producción. Al modificar su lógica, incremente la constante `CACHE` del archivo para invalidar las cachés anteriores.

## 6. Integración continua

`.github/workflows/ci.yml` ejecuta, en Node 20 y 22, la instalación limpia, la comprobación de tipos, las cuatro baterías de pruebas y la compilación, y publica `dist/` como artefacto.
