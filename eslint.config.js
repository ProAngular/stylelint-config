import eslint from '@eslint/js';
import jsdoc from 'eslint-plugin-jsdoc';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['coverage/', 'dist/']),
  eslint.configs.recommended,
  {
    files: ['**/*.ts'],
    extends: [
      tseslint.configs.recommendedTypeChecked,
      tseslint.configs.stylisticTypeChecked,
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: { jsdoc },
    rules: {
      /**
       * Every function has an explicit return type.
       * @see https://typescript-eslint.io/rules/explicit-function-return-type/
       */
      '@typescript-eslint/explicit-function-return-type': 'error',

      /**
       * Off because it conflicts with explicit types on every variable.
       * @see https://typescript-eslint.io/rules/no-inferrable-types/
       */
      '@typescript-eslint/no-inferrable-types': 'off',

      /**
       * No type assertions that narrow without a check.
       * @see https://typescript-eslint.io/rules/no-unsafe-type-assertion/
       */
      '@typescript-eslint/no-unsafe-type-assertion': 'error',

      /**
       * Exported functions explain what a caller needs to know.
       * @see https://github.com/gajus/eslint-plugin-jsdoc/blob/main/docs/rules/require-jsdoc.md
       */
      'jsdoc/require-jsdoc': ['error', { publicOnly: true }],

      /**
       * Every variable has an explicit type, and names are exported one by one.
       * @see https://eslint.org/docs/latest/rules/no-restricted-syntax
       */
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ExportAllDeclaration',
          message: 'Export names explicitly. Do not use export *.',
        },
        {
          selector:
            'VariableDeclarator:not(ForOfStatement > VariableDeclaration > VariableDeclarator, ForInStatement > VariableDeclaration > VariableDeclarator):not([id.typeAnnotation])',
          message: 'Give every variable an explicit type.',
        },
      ],
    },
  },
);
