// Vite: local dev server, bundler and builder (D-071). Settings: D-087.
// The game page is the root index.html. Legacy prototypes (src/poc, src/poc3d) are still served by `npm run dev` but are not bundled.
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',          // relative asset paths, so the build runs from any folder or a Pages sub-path
  publicDir: false,    // no public/ folder: nothing is copied into the build unless the code imports it
  server: { port: 5173, strictPort: false },
  build: { outDir: 'dist', target: 'es2022', chunkSizeWarningLimit: 6000 },
});
