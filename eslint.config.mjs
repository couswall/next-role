import {defineConfig, globalIgnores} from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypeScript from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier/flat';

export default defineConfig([
    ...nextVitals,
    ...nextTypeScript,
    prettier,
    {
        files: ['**/*.{ts,tsx}'],
        rules: {
            '@typescript-eslint/no-explicit-any': 'error',
        },
    },
    globalIgnores([
        'src/generated/prisma/**',
        'node_modules.incomplete/**',
        '.next/**',
        'out/**',
        'dist/**',
        'coverage/**',
        'playwright-report/**',
        'test-results/**',
        'blob-report/**',
        'next-env.d.ts',
        '.npm-cache/**',
        '.corepack/**',
        '.pnpm-store/**',
        '.husky/_/**',
    ]),
]);
