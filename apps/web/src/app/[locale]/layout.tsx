import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import '../globals.css'
import { SITE_FONT_VARIABLES } from '@/assets/fonts/site-fonts'
import { getMarketingCopy } from '@/content'
import { HTML_LANG_BY_LOCALE, LOCALES, isLocale } from '@/core/locale'
import { buildPageMetadata } from '@/core/seo'
import { TokenStyle, colors } from '@/core/theme'
import { ThemePreviewBoot } from '@/core/theme/theme-preview-boot'
import { ThemePreviewSync } from '@/core/theme/theme-preview-sync'

type LocaleRouteParams = {
  params: Promise<{ locale: string }>
}

type LocaleLayoutProps = LocaleRouteParams & {
  children: ReactNode
}

export const dynamicParams = false

export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }))

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'dark',
  themeColor: colors.background.base,
}

export const generateMetadata = async ({ params }: LocaleRouteParams): Promise<Metadata> => {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const copy = getMarketingCopy(locale)

  return {
    ...buildPageMetadata({
      locale,
      path: '',
      title: copy.meta.title,
      description: copy.meta.description,
    }),
    icons: {
      other: [{ rel: 'mask-icon', url: '/safari-pinned-tab.svg', color: colors.sage.hue }],
    },
  }
}

const LocaleLayout = async ({ children, params }: LocaleLayoutProps) => {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  return (
    <html
      lang={HTML_LANG_BY_LOCALE[locale]}
      className={SITE_FONT_VARIABLES}
      suppressHydrationWarning={process.env.NODE_ENV === 'development'}
    >
      <head>
        <TokenStyle />
        <ThemePreviewBoot />
      </head>
      <body>
        <ThemePreviewSync />
        {children}
      </body>
    </html>
  )
}

export default LocaleLayout
