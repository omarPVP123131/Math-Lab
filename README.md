# Álgebra Lab

[![CI](https://github.com/OWNER/algebra-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/OWNER/algebra-lab/actions/workflows/ci.yml)
![versión](https://img.shields.io/badge/versión-0.2.0-4f46e5)
![licencia](https://img.shields.io/badge/licencia-MIT-green)

Ejercicios **procedurales** de Álgebra Superior —números complejos y álgebra de conjuntos— con editor matemático embebido, **verificación exacta** y **solución paso a paso**.
Todo corre en el navegador: sin backend, sin funciones serverless, sin cuentas.

- ♾️ Ejercicios infinitos y reproducibles: cada uno queda fijado por `tipo/dificultad/semilla` (en la URL, compartible).
- 🎯 Aritmética exacta: racionales `BigInt`, radicales `q₀ + Σ qₖ√mₖ`, ángulos notables `kπ/12`. Sólo se recurre a comparación numérica (10⁻⁹) cuando la forma exacta no aplica, y la interfaz lo indica.
- 🧮 Editor LaTeX ([MathLive](https://cortexjs.io/mathlive/)) con **teclado virtual propio** (funciona en móvil y dentro de iframes) y validación de sintaxis en vivo.
- 🪜 Pistas graduales, solución revelable paso a paso y diagramas de Venn generados.
- 🌗 Tema claro/oscuro/automático, diseño responsive, atajos de teclado, estadísticas locales.

## Contenido

| Tema | Tipos de ejercicio |
|---|---|
| Números complejos | Operaciones en forma binómica · División · Potencias de *i* · Forma polar y exponencial · Potencias (De Moivre) · Raíces n-ésimas · Ecuaciones en ℂ |
| Álgebra de conjuntos | Operaciones con conjuntos · Simplificación con leyes · ¿Identidad verdadera? · Cardinalidad e inclusión–exclusión · Producto cartesiano y conjunto potencia |

Cada tipo tiene tres dificultades (Básico, Intermedio, Avanzado).

## Inicio rápido

Requiere Node ≥ 20.

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # capas + parser + miles de ejercicios generados y verificados
npm run build        # sitio estático en dist/
npm run check        # typecheck + tests + build (lo mismo que la CI)
npm run show -- c-roots 2 42   # imprime un ejercicio concreto en la terminal
```

## Uso

### Atajos

| Atajo | Acción |
|---|---|
| `Enter` | Verificar (dentro de un campo) |
| `Alt+N` | Nuevo ejercicio |
| `Alt+H` | Siguiente pista |
| `Alt+S` | Ver solución |
| `Alt+K` | Mostrar/ocultar teclado virtual |
| `Alt+1` `Alt+2` `Alt+3` | Cambiar dificultad |
| `?` | Ayuda |
| `Esc` | Cerrar menú lateral (móvil) |

### Escribir sin teclado virtual

Dentro del editor puedes teclear: `cup`/`union` → ∪, `cap`/`inter` → ∩, `menos` → ∖, `delta` → △, `comp` → ᶜ, `vacio` → ∅, `pm` → ±, `cis`, `conj` → z̄, `sqrt` → √, `pi` → π, `/` → fracción, `^` → exponente.

### Teclado virtual

Botón ⌨️ (o `Alt+K`). Tiene capas **123**, **ℂ** (i, π, e^□, cis, |z|, z̄, raíces…), **∪ ∩** (operaciones de conjuntos, A/B/C, llaves) y **abc**; la capa adecuada se elige sola según el ejercicio. Las teclas no roban el foco del campo, así que puedes alternar entre teclado físico y virtual.

## Arquitectura

Separación en capas con dependencias en un solo sentido (lo verifica `tests/layers.test.ts`):

```
app ──▶ ui ──▶ checking ──▶ domain ──▶ core
  └──────┴──▶ services
```

| Capa | Carpeta | Responsabilidad | Puede importar |
|---|---|---|---|
| **core** | `src/core/` | Matemática exacta pura: racionales, radicales, complejos, conjuntos, parsers de LaTeX | — |
| **domain** | `src/domain/` | Contratos (`Exercise`, `AnswerSpec`, `Step`), RNG con semilla y los generadores | core |
| **checking** | `src/checking/` | Calificación de respuestas y validación de sintaxis en vivo | core, domain |
| **services** | `src/services/` | Navegador: carga de CDN con SRI, `localStorage`, router por hash | domain |
| **ui** | `src/ui/` | Componentes DOM sin framework, adaptadores de KaTeX/MathLive, estilos | todo lo anterior |
| **app** | `src/app/` | Raíz de composición: store observable, controlador (casos de uso), atajos | todo |

`core`, `domain` y `checking` no tocan el DOM: se prueban en Node directamente.

```
src/
├─ core/       numbers/ complex/ sets/ parsing/
├─ domain/     types.ts rng.ts registry.ts complex/* sets/*
├─ checking/   check.ts binomial.ts validate.ts
├─ services/   cdn.ts storage.ts router.ts
├─ ui/         dom.ts adapters/ components/ styles/
├─ app/        main.ts store.ts controller.ts shortcuts.ts
└─ types/      vendor.d.ts (globales de la CDN)
```

### Cómo se verifica una respuesta

- **Complejos**: se parsea el LaTeX a un AST, se evalúa con aritmética exacta y se compara con la respuesta; si es correcta pero no está en la forma pedida (p. ej. sin racionalizar), se marca como *parcial*.
- **Listas / raíces**: comparación como multiconjunto; los argumentos se comparan módulo 2π.
- **Expresiones de conjuntos**: equivalencia por tabla de pertenencia (todas las combinaciones) y, para simplificación, se exige no tener más operandos que la forma mínima.
- **Conjuntos por extensión**: forma canónica (orden y repetidos no importan); se informa cuántos faltan o sobran.

## Dependencias

En tiempo de ejecución **no hay dependencias npm**. KaTeX y MathLive se cargan desde [jsDelivr](https://www.jsdelivr.com/) con versión fija y *Subresource Integrity* (`src/services/cdn.ts`). El bundle propio pesa ≈ 98 KB (34 KB gzip).

Dependencias de desarrollo: `vite`, `typescript`, `tsx` y `katex` (sólo para validar en los tests que todo el LaTeX generado compila).

## Desplegar en Vercel

Importa el repositorio; `vercel.json` ya define build y salida. Es un sitio 100 % estático: no consume cómputo serverless, y los assets con hash llevan caché inmutable de un año. También funciona en GitHub Pages, Netlify o cualquier hosting estático.

## Contribuir

Ver [CONTRIBUTING.md](CONTRIBUTING.md) (cómo añadir un generador, actualizar la CDN, convenciones) y el [CHANGELOG](CHANGELOG.md).

## Licencia

[MIT](LICENSE)
