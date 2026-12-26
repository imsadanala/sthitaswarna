import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    proxy: {
      '/api/gold-rates': {
        target: 'https://www.goodreturns.in',
        changeOrigin: true,
        rewrite: () => '/gold-rates/',
        secure: true,
      },
    },
  },
});