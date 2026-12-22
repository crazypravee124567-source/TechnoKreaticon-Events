import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { installApi } from './server/development.js'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    { name: 'summit-local-api', configureServer: installApi, configurePreviewServer: installApi },
  ],
  server: {
    host: process.env.SITES_MANAGED_LINUX_CONTAINER === '1' ? '0.0.0.0' : '127.0.0.1',
    allowedHosts: ['terminal.local'],
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.local/**', '**/*.sqlite*'] },
  },
  build: {
    outDir: 'dist/client',
    chunkSizeWarningLimit: 780,
    rolldownOptions: {
      output: {
        codeSplitting: { groups: [
          { name: 'three', test: /node_modules[\\/]three[\\/]/ },
          { name: 'motion', test: /node_modules[\\/](gsap|@studio-freight)/ },
          { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom)[\\/]/ },
        ] },
      },
    },
  },
})
