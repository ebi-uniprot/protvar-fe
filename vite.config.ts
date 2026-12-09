import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'
import { readdir, readFile, writeFile, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { brotliCompress, constants } from 'node:zlib'

// Brotli (max quality) copies of the built text files, served by nginx's brotli_static: smaller than nginx's
// on-the-fly level and no compression work per request (the Mol* viewer bundle alone is ~5.7 MB)
function precompress(): Plugin {
  let outDir = 'dist'
  const brotli = promisify(brotliCompress)
  return {
    name: 'precompress-brotli',
    apply: 'build',
    configResolved(c) { outDir = c.build.outDir },
    async closeBundle() {
      const files: string[] = []
      const walk = async (d: string) => {
        for (const e of await readdir(d, { withFileTypes: true }))
          e.isDirectory() ? await walk(join(d, e.name)) : files.push(join(d, e.name))
      }
      await walk(outDir)
      // not config.json: edited after the build (per deployment), and nginx would keep serving a stale .br
      const compress = (f: string) => /\.(js|css|html|svg|json|txt|csv|md)$/.test(f) && !f.endsWith('config.json')
      await Promise.all(files.filter(compress).map(async f => {
        if ((await stat(f)).size < 1024) return
        const data = await readFile(f)
        const br = await brotli(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_SIZE_HINT]: data.length } })
        if (br.length < data.length * 0.9) await writeFile(f + '.br', br)
      }))
    },
  }
}

export default defineConfig({
  base: '/ProtVar/',
  plugins: [react(), svgr(), precompress()],
  assetsInclude: ['**/*.sdf'],
  build: {
    emptyOutDir: true,   // also when --outDir is outside the project (Vite only empties it by default inside)
    chunkSizeWarningLimit: 6000,   // pdbe-molstar alone is ~5.7 MB
  },
  server: { port: 3000 },
})
