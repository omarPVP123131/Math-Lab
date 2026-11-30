# Contribuir a Álgebra Lab

¡Gracias por tu interés! Este documento explica cómo está organizado el código y cómo hacer los cambios más habituales.

## Puesta en marcha

```bash
npm install
npm run dev     # servidor de desarrollo
npm run check   # typecheck + tests + build: debe pasar antes de abrir un PR
```

## Arquitectura

El código está separado en capas; cada una sólo puede importar de las que están a su derecha:

```
app → ui → checking → domain → core
          services ↗
```

| Capa | Qué contiene | Reglas |
|---|---|---|
| `src/core` | Racionales, radicales, complejos, conjuntos, parsers de LaTeX | Puro: sin DOM, sin aleatoriedad, sin dependencias |
| `src/domain` | `types.ts` (contratos), `rng.ts`, generadores, `registry.ts` | Puro y determinista dada la semilla |
| `src/checking` | `check()` y `validateField()` | Puro; mensajes para el usuario en español |
| `src/services` | CDN, `localStorage`, router | Única capa (con `ui`) que toca APIs del navegador |
| `src/ui` | Componentes DOM, adaptadores KaTeX/MathLive, CSS | No contiene lógica matemática; sólo puede importar *tipos* de `app` |
| `src/app` | `main.ts` (composición), `store.ts`, `controller.ts`, `shortcuts.ts` | El controlador no toca el DOM |

`npm run test:layers` falla si alguna importación rompe estas reglas o si una capa pura usa `window`/`document`/`localStorage`.

### Flujo de datos

1. `router` lee `#tipo/dificultad/semilla` → `controller.open()` → `makeExercise()` (dominio).
2. El `store` notifica a los componentes suscritos a las claves que cambiaron (`exercise`, `attempt`, `stats`, `prefs`…).
3. Al verificar, `ExercisePanel` lee los campos → `controller.submit()` → `check()` → el store actualiza `attempt.result` y `stats`.

## Añadir un tipo de ejercicio

1. Crea `src/domain/<tema>/<nombre>.ts` exportando un `Generator`:

   ```ts
   import type { Generator } from '../types';

   export const miGenerador: Generator = {
     id: 'c-algo',                 // único, prefijo c- (complejos) o s- (conjuntos)
     topic: 'complex',
     title: 'Título corto',
     description: 'Una línea para la barra lateral.',
     generate(rng, d, seed) {
       // usa SÓLO rng para el azar (reproducibilidad) y aritmética exacta de core
       return {
         type: this.id, difficulty: d, seed,
         prompt: 'Calcula $z$:',        // texto con $...$ para matemáticas
         display: 'z = \\dots',         // LaTeX principal
         answer: { kind: 'complex', target: z, form: 'binomial' },
         answerTex: '...',
         hints: ['...', '...'],
         steps: [{ text: '...', math: '...' }],
       };
     },
   };
   ```

2. Regístralo en `src/domain/<tema>/index.ts` (el orden es el de la barra lateral).
3. Si necesitas un tipo de respuesta nuevo, añádelo a `AnswerSpec` en `domain/types.ts`, su calificación en `checking/check.ts`, su validación en `checking/validate.ts`, sus campos en `ui/components/answer-fields.ts` y su caso en `tests/generators.test.ts`.
4. Ejecuta `npm test`: el test de generadores crea cientos de ejercicios de cada tipo y dificultad, compila todo el LaTeX con KaTeX y comprueba que la respuesta oficial se califica como correcta. Usa `npm run show -- c-algo 2 123` para inspeccionar uno.

**Principios:** genera al revés (elige la solución y construye el enunciado), mantén los números «bonitos» en Básico, y prefiere aritmética exacta; si algo sólo puede compararse numéricamente, marca `exact: false`.

## Actualizar KaTeX o MathLive (CDN)

Las versiones y hashes viven sólo en `src/services/cdn.ts`.

1. Cambia la versión en las URLs.
2. Calcula los hashes SRI nuevos:

   ```bash
   for u in \
     https://cdn.jsdelivr.net/npm/katex@X.Y.Z/dist/katex.min.js \
     https://cdn.jsdelivr.net/npm/katex@X.Y.Z/dist/katex.min.css \
     https://cdn.jsdelivr.net/npm/mathlive@X.Y.Z/mathlive.min.js; do
     echo "$u"; echo "sha384-$(curl -sL "$u" | openssl dgst -sha384 -binary | openssl base64 -A)"
   done
   ```

3. Actualiza la versión de `katex` en `devDependencies` para que los tests usen la misma.
4. Revisa en el navegador: editor, teclado virtual, fuentes y fórmulas. Si un hash no coincide, el navegador bloquea el archivo y la app muestra la pantalla de error.

## Convenciones

- TypeScript estricto, sin dependencias de runtime nuevas (usa la CDN si de verdad hace falta una librería).
- Textos de la interfaz y mensajes en **español**; identificadores en inglés.
- Commits al estilo [Conventional Commits](https://www.conventionalcommits.org/es/) (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`).
- Anota tu cambio en `CHANGELOG.md`, sección «Sin publicar».

## Publicar una versión

1. Mueve «Sin publicar» a una sección `[x.y.z] — fecha` en el changelog.
2. `npm version x.y.z` (actualiza `package.json` y crea la etiqueta `vx.y.z`).
3. `git push --follow-tags`.
