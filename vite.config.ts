import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { copyFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

function githubPagesExtras() {
  return {
    name: 'github-pages-extras',
    closeBundle() {
      const dist = resolve(rootDir, 'dist')
      try {
        copyFileSync(resolve(dist, 'index.html'), resolve(dist, '404.html'))
      } catch {
        // index may be absent in failed builds
      }
      writeFileSync(resolve(dist, '.nojekyll'), '')
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), githubPagesExtras()],
  server: {
    host: true,
    // Allow external share tunnels (localtunnel / cloudflared) to hit the demo
    allowedHosts: true,
  },
  preview: {
    host: true,
    allowedHosts: true,
  },
})
