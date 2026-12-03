import { defineConfig } from 'vite';
// Relative base so the built site works from any folder (GitHub Pages, a USB stick, a kiosk).
// Two entry pages share one app: / (English) and /ru/ (Russian), so each has its own share preview.
export default defineConfig({
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 1200, rollupOptions: { input: { main: 'index.html', ru: 'ru/index.html' } } },
});
