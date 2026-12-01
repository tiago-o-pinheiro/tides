import type { Metadata } from 'next'
import { APP_NAME, SITE_ORIGIN } from '@/core/constants'
import { HTML_LANG_BY_LOCALE, LOCALES, OG_LOCALES, type Locale } from '@/core/locale'

type PageMetadataInput = {
  locale: Locale
  path: string
  title: string
  description: string
}

const alternateLanguages = (path: string): Record<string, string> => ({
  ...Object.fromEntries(
    LOCALES.map((candidate) => [HTML_LANG_BY_LOCALE[candidate], `/${candidate}${path}`]),
  ),
  'x-default': `/${LOCALES[0]}${path}`,
})

export const buildPageMetadata = ({
  locale,
  path,
  title,
  description,
}: PageMetadataInput): Metadata => {
  return {
    metadataBase: new URL(SITE_ORIGIN),
    title,
    description,
    robots: { index: true, follow: true },
    alternates: {
      canonical: `/${locale}${path}`,
      languages: alternateLanguages(path),
    },
    openGraph: {
      type: 'website',
      siteName: APP_NAME,
      locale: OG_LOCALES[locale],
      alternateLocale: LOCALES.filter((candidate) => candidate !== locale).map(
        (candidate) => OG_LOCALES[candidate],
      ),
      url: `/${locale}${path}`,
      title,
      description,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}
