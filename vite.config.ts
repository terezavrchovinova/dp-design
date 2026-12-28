import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  plugins: [tailwindcss()],
  build: {
    // Inlined images would sit in both the pre-rendered HTML and the JavaScript.
    assetsInlineLimit: 0,
  },
})
