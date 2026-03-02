import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import pkg from './package.json'

const here = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [vue()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  resolve: {
    alias: {
      '@': resolve(here, 'src'),
    },
  },
  server: {
    port: 3102,
    host: '0.0.0.0',
    proxy: {
      '/admin': {
        target: 'http://127.0.0.1:10009',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/admin(?=\/|$)/, '') || '/',
      },
      '/chat': {
        target: 'http://127.0.0.1:10008',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/chat(?=\/|$)/, '') || '/',
      },
    },
  },
})
