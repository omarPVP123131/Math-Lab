# Changelog

Todos los cambios relevantes de este proyecto se documentan aquí.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/).

## [Sin publicar]

## [0.2.0] — 2026-11-30

Versión de pulido: sin temas nuevos; arquitectura, interfaz y robustez.

### Corregido
- **El teclado virtual no funcionaba.** Causa: cuando la página corre dentro de un iframe (vistas previas, embeds), MathLive no muestra su teclado: delega en un `VirtualKeyboardProxy` que espera que la ventana padre lo dibuje, y nadie lo hacía. Se reemplazó por un teclado propio que inserta directamente en el campo activo, sin robarle el foco.
- En táctil, con el teclado virtual abierto ya no aparece también el teclado del sistema (`inputmode="none"`).
- El teclado virtual ya no tapa el contenido: la página reserva su altura (`--kb-h`) y el resultado de la verificación se desplaza a la vista.
- El renderizador de Venn fallaba con conjuntos que no se llamaran A/B/C.

### Añadido
- Teclado virtual con capas **123 / ℂ / ∪ ∩ / abc**, elegida automáticamente según el ejercicio, y teclas ← → ⌫ Limpiar Verificar.
- Validación de sintaxis en vivo bajo cada campo («✓ Expresión válida» / motivo del error).
- Ejemplo de formato junto a cada campo de respuesta.
- Atajos globales (`Alt+N/H/S/K/1/2/3`, `?`, `Esc`) y diálogo de ayuda con sintaxis de escritura.
- Atajos de escritura en el editor: `cup`, `cap`, `menos`, `delta`, `comp`, `vacio`, `pm`, `cis`, `conj`…
- Solución revelable paso a paso («Siguiente paso» / «Mostrar todo»).
- Distintivo *exacta* / *numérica* en la retroalimentación.
- Botón «Compartir» (copia el enlace con la semilla) y semilla visible.
- Tema claro / oscuro / automático sin parpadeo al cargar.
- Menú lateral tipo cajón en móvil; contador de resueltos por tipo.
- Pantalla de carga y pantalla de error con reintento si la CDN falla.
- Archivos de proyecto: `CHANGELOG.md`, `CONTRIBUTING.md`, `LICENSE`, CI de GitHub Actions, plantillas de issues y PR.
- `tests/layers.test.ts`: impide que se rompa la separación por capas.
- Scripts `typecheck`, `test:*`, `check` y `show`.

### Cambiado
- **Arquitectura por capas**: `core` (matemática exacta) → `domain` (contratos y generadores) → `checking` (calificación) → `services` (navegador) → `ui` (componentes) → `app` (composición, store y controlador). Un archivo por generador.
- Interfaz reescrita en componentes sin framework con un store observable; estilos divididos en tokens, base, layout, componentes y teclado.
- **KaTeX y MathLive se cargan desde jsDelivr** con versión fija y SRI. Bundle: 1,145 KB → 98 KB (326 KB → 34 KB gzip). Sin dependencias npm en tiempo de ejecución.
- Los pasos con diagramas de Venn ahora son datos (`VennSpec`) y la UI dibuja el SVG.
- Claves de `localStorage` con espacio de nombres (`algebra-lab:stats:v1`, `algebra-lab:prefs:v1`); las estadísticas de 0.1.0 se migran automáticamente.
- Los tests terminan con código ≠ 0 si algo falla (aptos para CI). TypeScript con `noUnusedLocals`/`noUnusedParameters`.

### Eliminado
- Fuentes de MathLive copiadas en `public/` (ahora vienen de la CDN).

## [0.1.0] — 2026-11-29

### Añadido
- Primera versión (MVP): 12 tipos de ejercicio procedurales en dos temas.
  - Números complejos: operaciones, división, potencias de *i*, forma polar/exponencial, De Moivre, raíces n-ésimas, ecuaciones.
  - Conjuntos: operaciones, simplificación con leyes, identidades, cardinalidad, producto cartesiano y conjunto potencia.
- Núcleo de aritmética exacta (racionales `BigInt`, radicales, ángulos `kπ/12`).
- Editor MathLive, verificación exacta con respaldo numérico, pistas y solución paso a paso con diagramas de Venn.
- Estadísticas y racha en `localStorage`; ejercicios reproducibles por URL.
- Despliegue estático en Vercel.

[Sin publicar]: https://github.com/OWNER/algebra-lab/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/OWNER/algebra-lab/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/OWNER/algebra-lab/releases/tag/v0.1.0
