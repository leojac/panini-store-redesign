import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';
// defineConfig de vitest/config acepta también la sección `test`: una sola configuración
// para dev, build y pruebas, así las pruebas nunca corren sin jsdom.
import { defineConfig } from 'vitest/config';
import { normalizeBaseHref } from './src/shared/config/base';

const ruta = (carpeta: string): string =>
  fileURLToPath(new URL(`./src/${carpeta}`, import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const base = normalizeBaseHref(env.VITE_BASE_HREF);

  // Puerto asignado al proyecto; se cambia en .env con DEV_PORT.
  const port = Number(env.DEV_PORT) || 5173;

  return {
    base,
    server: { port, strictPort: true },
    preview: { port, strictPort: true },
    plugins: [react()],
    resolve: {
      alias: {
        '@app': ruta('app'),
        '@pages': ruta('pages'),
        '@widgets': ruta('widgets'),
        '@features': ruta('features'),
        '@entities': ruta('entities'),
        '@shared': ruta('shared'),
        '@styles': ruta('styles'),
      },
    },
    build: { chunkSizeWarningLimit: 500 },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
      css: false,
      coverage: {
        provider: 'v8',
        reporter: ['text', 'html', 'lcov'],
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/**/*.test.{ts,tsx}', 'src/**/index.ts', 'src/**/*.d.ts', 'src/main.tsx'],
        thresholds: { statements: 25, branches: 20, functions: 20, lines: 25 },
      },
    },
  };
});
