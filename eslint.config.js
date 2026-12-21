import js from '@eslint/js';
// Variante de jsx-a11y compatible con ESLint 10 (la original solo soporta hasta ESLint 9).
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// Capas, de arriba abajo: app → pages → widgets → features → entities → shared.
const CAPAS = ['app', 'pages', 'widgets', 'features', 'entities'];

/** Una capa no importa las de arriba, y desde otra capa se importa la frontera (index.ts) del slice. */
function reglaDeCapa(capasProhibidas) {
  const patrones = [];

  if (capasProhibidas.length > 0) {
    patrones.push({
      group: capasProhibidas.map((capa) => `@${capa}/*`),
      message: 'Dirección de dependencias inválida: una capa solo importa las de abajo.',
    });
  }

  const capasConSlices = CAPAS.slice(1);
  if (capasConSlices.length > 0) {
    patrones.push({
      group: capasConSlices.map((capa) => `@${capa}/*/*`),
      message:
        'Importa desde la frontera pública del slice (index.ts), no desde un archivo interno.',
    });
  }

  return [
    'error',
    {
      patterns: patrones,
    },
  ];
}

export default tseslint.config(
  { ignores: ['dist/', 'coverage/', 'node_modules/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser } },
    plugins: { 'react-hooks': reactHooks, 'jsx-a11y-x': jsxA11y },
    rules: {
      ...jsxA11y.configs.recommended.rules,
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'no-restricted-imports': reglaDeCapa([]),
    },
  },
  {
    files: ['scripts/**', '*.config.{js,cjs,ts}', 'commitlint.config.cjs'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ['public/config.js', 'public/theme-init.js'],
    languageOptions: { globals: { ...globals.browser } },
  },
  { files: ['src/pages/**/*.{ts,tsx}'], rules: { 'no-restricted-imports': reglaDeCapa(['app']) } },
  {
    files: ['src/widgets/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': reglaDeCapa(['app', 'pages']) },
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': reglaDeCapa(['app', 'pages', 'widgets']) },
  },
  {
    files: ['src/entities/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': reglaDeCapa(['app', 'pages', 'widgets', 'features']) },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': reglaDeCapa(CAPAS) },
  },
);
