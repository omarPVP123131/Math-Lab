# Guía de contribución

Gracias por su interés en contribuir a Math Lab. Este documento describe el entorno de desarrollo, las convenciones del proyecto y los procedimientos para los cambios más habituales.

**Licencia de las contribuciones.** Math Lab se distribuye bajo la GNU AGPL versión 3 o posterior (véanse [LICENSE](LICENSE) y [NOTICE](NOTICE)). Al abrir un pull request, usted declara que es autor de lo que aporta y acepta que se publique bajo esa licencia; además, otorga a omarPVP123131, titular del proyecto, permiso para distribuirlo también bajo otras licencias. Así el proyecto conserva un único titular y puede seguir decidiendo su licencia.

## Entorno de desarrollo

Requisitos: Node.js 20 o posterior y npm.

```bash
npm install          # instala dependencias y compila bin/math-lab.mjs
npm run dev          # servidor de desarrollo en http://localhost:5173
npm run check        # pruebas y compilación; debe completarse sin errores antes de abrir un pull request
```

## Arquitectura

El código se organiza en capas con dependencias en un único sentido. Antes de modificar el proyecto, lea [docs/arquitectura.md](docs/arquitectura.md). Reglas principales:

- `core`, `domain` y `checking` son puros: no utilizan APIs del navegador ni de Node.
- `ui` no contiene lógica matemática y solo importa tipos de `app`.
- `headless` solo depende de `core`, `domain` y `checking`; únicamente `src/headless/cli.ts` utiliza APIs de Node.
- El controlador (`src/app/controller.ts`) no manipula el DOM.

`npm run test:layers` verifica estas reglas automáticamente.

## Añadir un tipo de ejercicio

1. Cree `src/domain/<tema>/<nombre>.ts` y exporte un `Generator`:

   ```ts
   import type { Generator } from '../types';

   export const miGenerador: Generator = {
     id: 'c-ejemplo',            // único; prefijo c- (complejos) o s- (conjuntos)
     topic: 'complex',
     title: 'Título breve',
     description: 'Una línea para la barra lateral.',
     generate(rng, d, seed) {
       // Utilice exclusivamente rng para el azar (reproducibilidad)
       // y la aritmética exacta de src/core.
       return {
         type: this.id, difficulty: d, seed,
         prompt: 'Calcula $z$:',            // texto con LaTeX entre $...$
         display: 'z = \\dots',             // expresión principal
         answer: { kind: 'complex', target: z, form: 'binomial' },
         answerTex: '...',
         hints: ['...', '...'],
         steps: [{ text: '...', math: '...' }],
       };
     },
   };
   ```

2. Regístrelo en `src/domain/<tema>/index.ts`. El orden determina la posición en la barra lateral.
3. Si necesita un tipo de respuesta nuevo:
   - añádalo a `AnswerSpec` en `src/domain/types.ts`;
   - describa sus campos en `src/domain/answer-fields.ts` (incluidos el formato y los ejemplos en texto plano);
   - implemente la calificación en `src/checking/check.ts` y la validación en `src/checking/validate.ts`;
   - añada su caso a `tests/generators.test.ts` y a `tests/headless.test.ts`.
4. Ejecute `npm test`. La prueba de generadores crea cientos de ejercicios de cada tipo y nivel, compila su LaTeX con KaTeX y comprueba que la respuesta oficial se califica como correcta. La prueba del modo sin interfaz verifica, además, que los ejemplos en texto plano documentados sean válidos.
5. Regenere el catálogo con `npm run docs:catalog`.
   Si el tipo nuevo introduce notación que aún no figura en el glosario, añádala a `src/domain/glossary.ts` (significado, ejemplo y, si puede formar parte de una respuesta, su escritura); `npm run test:glossary` falla e indica el comando LaTeX y el ejercicio cuando falta una entrada.
   Si el tipo nuevo introduce otra forma de respuesta o notación, añada un caso a las pruebas de extremo a extremo (`tests/e2e/practica.spec.ts`) y compruebe con `npm run build && npm run test:e2e` que axe no informa de infracciones. La notación nueva debe tener lectura en español en `texToSpeech` (`src/ui/a11y.ts`).
6. Inspeccione ejercicios concretos con `npm run cli -- new --type c-ejemplo --seed 1` y `npm run cli -- solution`.

Criterios de diseño de los generadores:

- Generar en sentido inverso: elegir primero la solución y construir después el enunciado.
- Mantener números sencillos en el nivel Básico.
- Utilizar aritmética exacta; si una comparación solo puede ser numérica, el verificador debe indicarlo con `exact: false`.
- Redactar pistas graduales, de la orientación general al paso concreto, sin revelar la respuesta.

## Ampliar el modo sin interfaz

Cada operación se declara una única vez en `src/headless/protocol.ts` (método JSON-RPC, nombre de herramienta MCP, descripción y esquema JSON de parámetros). Para añadir una operación:

1. Implemente la lógica en `src/headless/session.ts` o `src/headless/api.ts`.
2. Declárela en `OPERATIONS`; queda disponible automáticamente en JSON-RPC, en MCP y en `rpc.describe`.
3. Si procede, añada un comando en `src/headless/cli.ts` y su formato en `src/headless/markdown.ts`.
4. Documéntela en `docs/headless.md` y añada pruebas en `tests/headless.test.ts`.

## Actualizar KaTeX o MathLive

KaTeX y MathLive se instalan como dependencias de desarrollo (`katex` y `mathlive`, con versión exacta) y la compilación copia sus archivos a `dist/assets/vendor/<biblioteca>@<versión>/`: el sitio no pide nada a otros dominios. Las versiones, las rutas, los hashes de integridad y la lista de fuentes se definen únicamente en `src/services/vendor-manifest.ts`. De ese módulo se derivan la carga en la aplicación, la copia en la compilación, la precaché del service worker y la prueba de cabeceras.

1. Instale la versión nueva con versión exacta: `npm install -D --save-exact katex@X.Y.Z` (o `mathlive@X.Y.Z`).
2. Actualice la versión en `src/services/vendor-manifest.ts` y calcule los hashes nuevos:

   ```bash
   for f in node_modules/katex/dist/katex.min.js node_modules/katex/dist/katex.min.css node_modules/mathlive/mathlive.min.js; do
     echo "$f"; echo "sha384-$(openssl dgst -sha384 -binary "$f" | openssl base64 -A)"
   done
   ```

3. Actualice las rutas y los hashes de la precarga de `index.html` (script en línea) y, con ello, su hash en la CSP de `vercel.json` (véase la sección siguiente).
4. Compruebe que las fuentes de MathLive siguen siendo idénticas a las de KaTeX (la aplicación usa un único juego, el de KaTeX). Si dejaran de serlo, apunte `VENDOR.mathlive.fonts` a un directorio propio y añada sus archivos a `VENDOR_FILES`.
5. `npm run build` falla si un archivo instalado no coincide con su hash de `vendor-manifest.ts` (otra versión instalada, por ejemplo), y `npm run test:headers` falla si la precarga de `index.html` o la CSP no corresponden al manifiesto.
6. Compruebe en el navegador, con `npm run build && npx vite preview`, el editor, el teclado virtual, las fuentes, las fórmulas y el uso sin conexión. `vite preview` aplica las mismas cabeceras que Vercel.

## Modificar el script en línea de `index.html`

La CSP autoriza el único script en línea (la aplicación del tema antes del primer pintado) mediante su hash SHA-256. Si se modifica, `npm run test:headers` falla e indica el hash nuevo, que debe sustituir al anterior en la directiva `script-src` de `vercel.json`.

## Convenciones

- TypeScript estricto, sin variables ni parámetros sin usar.
- Sin dependencias de ejecución nuevas. Si una biblioteca es imprescindible en la web, instálela con versión exacta y sírvala desde `/assets/vendor/` con SRI, como KaTeX y MathLive.
- Textos de la interfaz, mensajes y documentación en español, con registro formal. Identificadores de código en inglés.
- Sin emojis en la interfaz ni en la documentación; los iconos de la interfaz son SVG (`src/ui/icons.ts`).
- Mensajes de commit según [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/): `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`.
- Registre los cambios visibles en la sección «Sin publicar» de `CHANGELOG.md`.

## Pull requests

1. Cree una rama a partir de `main`.
2. Mantenga cada pull request centrado en un único cambio.
3. Complete la plantilla, incluidas capturas si modifica la interfaz.
4. Verifique que `npm run check` se completa sin errores.

## Publicación de versiones

1. Traslade la sección «Sin publicar» del registro de cambios a una nueva sección `[x.y.z] — AAAA-MM-DD`.
2. Actualice la versión en `src/headless/version.ts` (una prueba comprueba que coincide con `package.json`).
3. Ejecute `npm version x.y.z`, que actualiza `package.json` y crea la etiqueta `vx.y.z`.
4. Publique con `git push --follow-tags`.

## Seguridad

Para comunicar una vulnerabilidad, siga el procedimiento de [SECURITY.md](SECURITY.md).
