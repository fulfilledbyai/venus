import { defineConfig } from 'vite';
// Relative base so the built site works from any folder (GitHub Pages, a USB stick, a kiosk).
export default defineConfig({ base: './', build: { target: 'es2022', chunkSizeWarningLimit: 1200 } });
