import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the site from /sali/, locally it runs from the root.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? (process.env.SALI_BASE ?? '/sali/') : '/',
  plugins: [react()],
  server: { port: 5180, open: true },
}));
