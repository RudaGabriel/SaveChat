// SaveChat — eslint.config.mjs
// Versão 1.7.0 (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor
// (os créditos ficam somente na documentação).
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// Regras recomendadas do ESLint, com os ambientes de cada parte do projeto:
// página/popup (navegador + APIs de extensão), service worker e Node (testes e
// ferramentas). Bibliotecas de terceiros e pastas geradas são ignoradas.
import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['inpage/vendor/**', 'node_modules/**', 'dist/**', 'coverage/**'] },
  js.configs.recommended,
  {
    files: ['popup.js', 'content.js', 'inpage/app.js', 'inpage/i18n.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...globals.browser, ...globals.webextensions }
    }
  },
  {
    files: ['background.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...globals.serviceworker, ...globals.webextensions }
    }
  },
  {
    files: ['testes/**/*.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'commonjs', globals: { ...globals.node } }
  },
  {
    files: ['testes/**/*.mjs', 'ferramentas/**/*.mjs', 'eslint.config.mjs'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: { ...globals.node } }
  },
  {
    // Funções executadas dentro do navegador pelo Playwright (testes de navegador e capturas).
    files: ['testes/navegador/**/*.mjs', 'ferramentas/gerar-capturas.mjs'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } }
  },
  {
    rules: {
      // Variáveis iniciadas por "_" são intencionalmente não usadas.
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' }],
      // Blocos catch vazios são usados de propósito para ignorar falhas não críticas.
      'no-empty': ['error', { allowEmptyCatch: true }]
    }
  }
];
