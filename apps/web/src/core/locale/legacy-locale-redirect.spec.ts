import { describe, expect, it } from 'vitest'
import nextConfig from '../../../next.config'

describe('[legacy locale redirect]', () => {
  it('Given a retired Catalan URL, should preserve its path under Spanish', async () => {
    const redirects = await nextConfig.redirects?.()

    expect(redirects).toContainEqual({
      source: '/ca/:path*',
      destination: '/es/:path*',
      permanent: true,
    })
  })
})
