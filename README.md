# Álgebra Lab

Ejercicios **procedurales** de Álgebra Superior (números complejos y álgebra de conjuntos), con editor matemático embebido (MathLive), verificación **exacta** y solución paso a paso. 100 % estático: no hay backend.

## Ejecutar
```bash
npm install
npm run dev        # http://localhost:5173
npm test           # genera miles de ejercicios y verifica que todo cuadre
npm run build      # salida en dist/
```

## Desplegar en Vercel
Importa el repo en Vercel; detecta Vite solo (`vercel.json` ya incluido). Es un sitio estático:
no hay funciones serverless, así que no consume cómputo; los assets llevan caché inmutable de 1 año.

## Arquitectura
```
src/math/rational.ts   Racionales exactos con BigInt
src/math/surd.ts       Números q0 + Σ qk·√mk (radicales exactos)
src/math/complex.ts    Complejos exactos, cos/sin exactos en múltiplos de π/12, forma polar
src/math/latex.ts      Tokenizador + parsers de LaTeX (expresiones, conjuntos, literales)
src/math/evaluate.ts   Evaluación exacta (con respaldo numérico 1e-9)
src/math/sets.ts       Tablas de pertenencia, equivalencia, conjuntos finitos
src/gen/complex/*      Generadores: operaciones, división, potencias de i, polar, De Moivre, raíces, ecuaciones
src/gen/sets/*         Generadores: operaciones, simplificación por leyes, identidades, cardinalidad, A×B / P(A); Venn SVG
src/check.ts           Verificación de respuestas (incluye forma binómica, ±, listas, mód 2π)
src/main.ts            Interfaz
```
Cada ejercicio queda determinado por `tipo/dificultad/semilla` (en la URL, compartible).

## Añadir un tipo de ejercicio
Crea un `Generator` (ver `src/gen/types.ts`) que devuelva enunciado, `AnswerSpec`, pistas y pasos, y regístralo en `src/gen/registry.ts`.
