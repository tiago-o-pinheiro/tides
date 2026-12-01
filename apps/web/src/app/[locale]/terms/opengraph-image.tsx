import { getMarketingCopy } from '@/content'
import { readLegalDocument } from '@/core/legal'
import { LOCALES, isLocale, resolveLocale } from '@/core/locale'
import {
  SOCIAL_CARD_CONTENT_TYPE,
  SOCIAL_CARD_SIZE,
  renderLegalSocialCard,
  socialCardNotFound,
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
      alt: getMarketingCopy(locale).meta.terms.title,
      size: SOCIAL_CARD_SIZE,
      contentType: SOCIAL_CARD_CONTENT_TYPE,
    },
  ]
}

const TermsSocialCard = async ({ params }: SocialCardRouteProps) => {
  const { locale } = await params
  if (!isLocale(locale)) return socialCardNotFound()

  const legalDocument = await readLegalDocument('terms', locale)
  return renderLegalSocialCard(legalDocument.title, locale)
}

export default TermsSocialCard
