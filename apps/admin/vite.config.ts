import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The styleguide is reachable only through its `src/*` subpaths: its root
// index pulls in react-native-reanimated, which breaks the Vite build.
const packagesRoot = resolve(__dirname, '../../packages')

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@tides/models': resolve(packagesRoot, 'models/src/index.ts'),
      '@tides/utils': resolve(packagesRoot, 'utils/src/index.ts'),
      '@tides/helpers': resolve(packagesRoot, 'helpers/src/index.ts'),
      '@tides/http-client': resolve(packagesRoot, 'http-client/src/index.ts'),
      '@tides/react-kit': resolve(packagesRoot, 'react-kit/src/index.ts'),
      '@tides/styleguide/src': resolve(packagesRoot, 'styleguide/src'),
    },
  },
  server: {
    port: 4173,
  },
  preview: {
    port: 4173,
  },
})
