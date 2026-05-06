import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/ask':         { target: 'http://localhost:5000', changeOrigin: true },
      '/filter':      { target: 'http://localhost:5000', changeOrigin: true },
      '/health':      { target: 'http://localhost:5000', changeOrigin: true },
      '/auth':        { target: 'http://localhost:5000', changeOrigin: true },
      '/save':        { target: 'http://localhost:5000', changeOrigin: true },
      '/admin':       { target: 'http://localhost:5000', changeOrigin: true },
      '/eligibility': { target: 'http://localhost:5000', changeOrigin: true },
      '/compare':     { target: 'http://localhost:5000', changeOrigin: true },
      '/recommend':   { target: 'http://localhost:5000', changeOrigin: true },
      '/explain':     { target: 'http://localhost:5000', changeOrigin: true },
      '/guide':       { target: 'http://localhost:5000', changeOrigin: true },
      '/suggest':     { target: 'http://localhost:5000', changeOrigin: true },
    },
  },
});
