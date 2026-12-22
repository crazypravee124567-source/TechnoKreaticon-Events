import { build } from 'vite'
import { readFileSync } from 'node:fs'

// Serve the same shell on direct visits to every React Router route.
await build({
  configFile: false,
  publicDir: false,
  define: { 'globalThis.__SUMMIT_HTML__': JSON.stringify(readFileSync('dist/client/index.html', 'utf8')) },
  build: {
    ssr: 'server/index.js', outDir: 'dist/server',
    rolldownOptions: { output: { entryFileNames: 'index.js', format: 'es' } },
  },
})
