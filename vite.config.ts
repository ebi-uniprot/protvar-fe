import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'

// Env names and build paths kept from the Create React App setup, so CI and deploy scripts are unchanged:
// REACT_APP_* variables, PUBLIC_URL (base path), BUILD_PATH (output, default build/), hashed assets under static/.
export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env }
  const base = `${(env.PUBLIC_URL || '').replace(/\/$/, '')}/`
  return {
    base,
    envPrefix: 'REACT_APP_',
    plugins: [react(), svgr()],
    assetsInclude: ['**/*.sdf'],
    build: {
      outDir: env.BUILD_PATH || 'build',
      emptyOutDir: true,   // also when BUILD_PATH is outside the project (Vite only empties it by default inside)
      assetsDir: 'static',
      sourcemap: env.GENERATE_SOURCEMAP === 'true',
      chunkSizeWarningLimit: 6000,   // pdbe-molstar alone is ~5 MB
    },
    server: { port: 3000 },
  }
})
