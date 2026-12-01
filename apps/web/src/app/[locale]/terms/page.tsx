import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getMarketingCopy } from '@/content'
import { LOCALES, isLocale } from '@/core/locale'
import { buildPageMetadata } from '@/core/seo'
import { LegalPage } from '@/modules/legal/components/legal-page'

type TermsRouteProps = {
  params: Promise<{ locale: string }>
}

export const dynamicParams = false
export const dynamic = 'force-static'

export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }))

export const generateMetadata = async ({ params }: TermsRouteProps): Promise<Metadata> => {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const copy = getMarketingCopy(locale)

  return buildPageMetadata({
    locale,
    path: '/terms',
    title: copy.meta.terms.title,
    description: copy.meta.terms.description,
  })
}

const TermsRoute = async ({ params }: TermsRouteProps) => {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  return <LegalPage slug="terms" locale={locale} />
}

export default TermsRoute
