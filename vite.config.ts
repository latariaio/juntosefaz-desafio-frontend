import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    // o navegador chama /api no próprio endereço e o Vite repassa para o backend
    proxy: { '/api': process.env.API_PROXY ?? 'http://localhost:3000' },
  },
})
