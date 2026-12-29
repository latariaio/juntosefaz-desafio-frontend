import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'
import { securityHeaders } from './security-headers.ts'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')

  return {
    plugins: [
      vue(),
      tailwindcss(),
      {
        name: 'security-headers',
        generateBundle() {
          this.emitFile({ type: 'asset', fileName: '_headers', source: securityHeaders(env.VITE_API_URL) })
        },
      },
    ],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      // o navegador chama /api no próprio endereço e o Vite repassa para o backend
      proxy: { '/api': process.env.API_PROXY ?? 'http://localhost:3000' },
    },
  }
})
