import path from 'path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  server: {
    proxy: {
      '/api/trt-egitim-news': {
        target: 'https://www.trthaber.com',
        changeOrigin: true,
        rewrite: () => '/egitim_articles.rss',
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  logLevel: 'error',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'PikselPano Dijital Pano',
        short_name: 'PikselPano',
        description: 'Okul dijital bilgi panosu',
        lang: 'tr',
        id: '/display',
        theme_color: '#1e3a5f',
        background_color: '#ffffff',
        display: 'standalone',
        display_override: ['fullscreen', 'standalone'],
        orientation: 'landscape',
        scope: '/display',
        start_url: '/display',
        categories: ['education', 'productivity'],
        icons: [
          { src: '/favicon.png', sizes: '32x32', type: 'image/png' },
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp}'],
      },
    }),
  ],
});
