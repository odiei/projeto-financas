// eslint.config.js
import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier';

export default [
  // 1. Configurações Globais
  {
    files: ['src/**/*.{js,mjs,cjs,ts}'],
    languageOptions: { globals: globals.node },
  },

  // 2. Regras recomendadas do Javascript
  pluginJs.configs.recommended,

  // 3. Regras recomendadas do TypeScript (Ótimas!)
  ...tseslint.configs.recommended,

  // 4. Desliga regras de formatação do ESLint que brigam com o Prettier
  eslintConfigPrettier,

  // 5. Suas regras manuais (Se quiser forçar algo)
  {
    rules: {
      'prefer-const': 'error', // Obriga usar const se a variável não mudar
      '@typescript-eslint/no-explicit-any': 'warn', // Avisa se usar 'any'
    },
  },
];
