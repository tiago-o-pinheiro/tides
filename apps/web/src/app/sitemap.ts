import type { MetadataRoute } from 'next'
import { SITE_ORIGIN } from '@/core/constants'
import { LEGAL_DOCUMENT_SLUGS } from '@/core/legal'
import { LOCALES } from '@/core/locale'

const sitemap = (): MetadataRoute.Sitemap =>
  LOCALES.flatMap((locale) => [
    { url: `${SITE_ORIGIN}/${locale}` },
    ...LEGAL_DOCUMENT_SLUGS.map((slug) => ({ url: `${SITE_ORIGIN}/${locale}/${slug}` })),
  ])

export default sitemap
