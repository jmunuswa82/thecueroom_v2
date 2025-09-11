import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./test-setup.ts'],
    coverage: {
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'test-setup.ts',
        '**/*.d.ts',
        '**/*.config.*',
        '**/coverage/**',
        '**/dist/**',
        '**/.next/**',
        '**/migrations/**',
      ],
    },
    include: [
      'packages/**/*.{test,spec}.{js,ts,tsx}',
      'apps/web/**/*.{test,spec}.{js,ts,tsx}',
    ],
    exclude: [
      'node_modules',
      'dist',
      '.next',
      'apps/mobile/**/*', // Mobile tests use separate framework
    ],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './apps/web'),
      '@thecueroom/ui': path.resolve(__dirname, './packages/ui/src'),
      '@thecueroom/utils': path.resolve(__dirname, './packages/utils/src'),
      '@thecueroom/schemas': path.resolve(__dirname, './packages/schemas/src'),
      '@thecueroom/config': path.resolve(__dirname, './packages/config'),
    },
  },
});
