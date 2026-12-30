import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Files in /public (manifest.json, background.js, content.js) are copied into dist/ untouched.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: 'popup.html',
    },
  },
});
