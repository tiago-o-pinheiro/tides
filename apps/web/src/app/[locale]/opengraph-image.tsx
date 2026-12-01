import { getMarketingCopy } from '@/content'
import { LOCALES, resolveLocale } from '@/core/locale'
import {
  SOCIAL_CARD_CONTENT_TYPE,
  SOCIAL_CARD_SIZE,
  renderLandingSocialCard,
} from '@/core/social-card'

type SocialCardRouteProps = {
  params: Promise<{ locale: string }>
}

export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }))

export const generateImageMetadata = async ({ params }: SocialCardRouteProps) => {
  const locale = resolveLocale((await params).locale)

  return [
    {
      id: 'card',
      alt: getMarketingCopy(locale).og.alt,
      size: SOCIAL_CARD_SIZE,
      contentType: SOCIAL_CARD_CONTENT_TYPE,
    },
  ]
}

const SocialCard = async ({ params }: SocialCardRouteProps) => {
  const locale = resolveLocale((await params).locale)

  const copy = getMarketingCopy(locale)

  return renderLandingSocialCard({ locale, headline: copy.site.hero.title, sub: copy.og.sub })
}

export default SocialCard
