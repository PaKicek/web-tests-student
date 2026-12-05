import js from '@eslint/js';
import globals from 'globals';
import playwright from 'eslint-plugin-playwright';

export default [
    {
        ignores: ['node_modules/', 'test-results/', 'playwright-report/'],
    },
    js.configs.recommended,
    playwright.configs['flat/recommended'],
    {
        files: ['**/*.js'],
        languageOptions: {
            globals: {
                ...globals.node,
                ...globals.browser,
            },
        },
        rules: {
            'no-console': 'error',
            eqeqeq: ['error', 'always'],
            'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
        },
    },
];
