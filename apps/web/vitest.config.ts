import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  oxc: { jsx: 'react-jsx' },
  resolve: {
    alias: {
      '@': path.join(import.meta.dirname, 'src'),
    },
  },
})
