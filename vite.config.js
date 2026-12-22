import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { flagService } from './server/flags.js'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

function install(server) {
  // Use Vite's module cache in development so editing a lesson keeps the server running.
  const catalog = '/src/slides/catalog.js'
  const load = async () => {
    const mod = server.ssrLoadModule
      ? await server.ssrLoadModule(catalog)
      : await import(pathToFileURL(resolve('.' + catalog)).href)
    return mod.slides
  }
  const db = flagService(load)
  server.middlewares.use(db.handle)
  server.httpServer?.once('close', db.close)
}

export default defineConfig({
  plugins: [react(), { name: 'split-flags', configureServer: install, configurePreviewServer: install }],
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.data/**'] },
    watch: { ignored: ['**/.data/**'] },
  },
  preview: { host: '127.0.0.1' },
})
