import path from 'node:path'
import type { NextConfig } from 'next'

const monorepoRoot = path.join(import.meta.dirname, '..', '..')

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: monorepoRoot,
  transpilePackages: ['@tides/styleguide', '@tides/translations', '@tides/utils'],
  redirects: async () => [
    {
      source: '/ca/:path*',
      destination: '/es/:path*',
      permanent: true,
    },
  ],
}

export default nextConfig
