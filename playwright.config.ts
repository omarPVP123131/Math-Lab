import { defineConfig, devices } from '@playwright/test';

/**
 * Pruebas de extremo a extremo sobre la compilación de producción (`npm run build` antes).
 * `vite preview` sirve dist/ con las mismas cabeceras que Vercel, incluida la CSP,
 * y con el service worker activo.
 */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // En CI, «github» deja cada fallo como anotación del job, visible sin iniciar sesión (los registros no lo son).
  reporter: process.env.CI ? [['list'], ['github'], ['html', { open: 'never', outputFolder: 'playwright-report' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173/',
    // Sesión ya iniciada (inicio de sesión simulado); login.spec.ts prueba la pantalla de acceso.
    storageState: 'tests/e2e/sesion.json',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'movil', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173/',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
