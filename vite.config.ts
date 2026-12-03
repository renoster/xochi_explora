import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';

// base './' keeps every URL relative, so the same build works on
// GitHub Pages (https://<user>.github.io/<repo>/), locally, or any other host.
export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(
      `${process.env.npm_package_version ?? '0.0.0'} · ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`
    )
  },
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'prompt', // a parent confirms updates (spec §13.2)
      injectRegister: false, // registered manually in src/core/pwa.svelte.ts
      manifest: {
        name: 'Xochi Explora',
        short_name: 'Xochi',
        description: 'Entdecke Tiere mit Xochi · Descubre animales con Xochi',
        lang: 'de',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'landscape',
        background_color: '#bfe6f7',
        theme_color: '#2bb5b8',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        // Precache everything: the game must work fully offline (airplane mode).
        globPatterns: ['**/*.{js,css,html,svg,png,webp,wav,mp3,m4a,json}'],
        globIgnores: ['voice-samples/**'], // comparison page, not part of the offline game
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
        cleanupOutdatedCaches: true
      }
    })
  ]
});
