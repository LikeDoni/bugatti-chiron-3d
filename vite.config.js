import { defineConfig } from 'vite';

// Vite-Konfiguration
// - publicDir: Alles in /public wird unter "/" ausgeliefert
//   (hier liegt das .glb-Modell und optional die HDRI-Datei).
// - assetsInclude: stellt sicher, dass .glb/.hdr als Assets behandelt werden.
// - server.fs.allow: erlaubt das Ausliefern großer Asset-Dateien.
export default defineConfig({
  root: '.',
  // Relative Basis -> funktioniert lokal UND auf GitHub Pages (unter /repo/)
  base: './',
  publicDir: 'public',
  assetsInclude: ['**/*.glb', '**/*.hdr'],
  server: {
    host: true,
    open: true,
    fs: { strict: false },
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1500,
  },
});
