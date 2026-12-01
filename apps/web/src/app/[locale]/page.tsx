import { notFound } from 'next/navigation'
import { isLocale } from '@/core/locale'
import { LandingPage } from '@/modules/landing/components/landing-page'

type LandingRouteProps = {
  params: Promise<{ locale: string }>
}

export const dynamic = 'force-static'

const LandingRoute = async ({ params }: LandingRouteProps) => {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  return <LandingPage locale={locale} />
}

export default LandingRoute
