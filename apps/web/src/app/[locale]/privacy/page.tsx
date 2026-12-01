import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getMarketingCopy } from '@/content'
import { LOCALES, isLocale } from '@/core/locale'
import { buildPageMetadata } from '@/core/seo'
import { LegalPage } from '@/modules/legal/components/legal-page'

type PrivacyRouteProps = {
  params: Promise<{ locale: string }>
}

export const dynamicParams = false
export const dynamic = 'force-static'

export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }))

export const generateMetadata = async ({ params }: PrivacyRouteProps): Promise<Metadata> => {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const copy = getMarketingCopy(locale)

  return buildPageMetadata({
    locale,
    path: '/privacy',
    title: copy.meta.privacy.title,
    description: copy.meta.privacy.description,
  })
}

const PrivacyRoute = async ({ params }: PrivacyRouteProps) => {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  return <LegalPage slug="privacy" locale={locale} />
}

export default PrivacyRoute
