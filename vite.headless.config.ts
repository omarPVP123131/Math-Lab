// Empaqueta la CLI sin interfaz en un único módulo ESM ejecutable con Node, sin dependencias.
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    ssr: 'src/headless/cli.ts',
    outDir: 'bin',
    emptyOutDir: false,
    target: 'node20',
    minify: false,
    sourcemap: false,
    rollupOptions: {
      output: { entryFileNames: 'math-lab.mjs', banner: '#!/usr/bin/env node' },
    },
  },
  ssr: { target: 'node' },
});
