import { defineConfig } from 'vitest/config';

export default defineConfig({
  define: { __KIT_VERSION__: JSON.stringify('0.0.0-test') },
  test: {
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.{test,spec}.{ts,tsx}'],
    },
  },
});
