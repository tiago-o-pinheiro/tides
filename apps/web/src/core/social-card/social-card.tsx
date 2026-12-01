import { ImageResponse } from 'next/og'
import { APP_NAME } from '@/core/constants'
import type { Locale } from '@/core/locale'
import { colors } from '@/core/theme'
import { readSocialCardAssets, type SocialCardAssets } from './social-card.assets'

export const SOCIAL_CARD_SIZE = { width: 1200, height: 630 } as const
export const SOCIAL_CARD_CONTENT_TYPE = 'image/png'

const CANVAS_INSET = 88
const TEXT_COLUMN_WIDTH = 600
const MARK_GLYPH_SIZE = 56
const MARK_GAP = 14
const MARK_SIZE = 44
const MARK_LINE_HEIGHT = 48
const MARK_TO_HEADLINE_GAP = 64
const HEADLINE_SIZE = 64
const HEADLINE_LINE_HEIGHT = 70
const HEADLINE_TRACKING = -0.64
const SUB_SIZE = 26
const SUB_LINE_HEIGHT = 36
const SUB_GAP = 24
const LEGAL_TITLE_SIZE = 56
const LEGAL_TITLE_LINE_HEIGHT = 64
const LEGAL_TITLE_MAX_WIDTH = 900
const SCREEN_LEFT = 708
const SCREEN_TOP = 96
const SCREEN_WIDTH = 420
const SCREEN_HEIGHT = 534
const SCREEN_RADIUS = 28
const GRADIENT_END_STOP = '70%'

const CORMORANT = 'Cormorant Garamond'
const DM_SANS = 'DM Sans'

const cardFonts = (assets: SocialCardAssets) => [
  { name: CORMORANT, data: assets.cormorantMedium, weight: 500 as const, style: 'normal' as const },
  { name: DM_SANS, data: assets.dmSansRegular, weight: 400 as const, style: 'normal' as const },
]

const shellStyle = {
  display: 'flex',
  position: 'relative' as const,
  overflow: 'hidden',
  width: SOCIAL_CARD_SIZE.width,
  height: SOCIAL_CARD_SIZE.height,
  backgroundColor: colors.background.base,
  backgroundImage: `linear-gradient(180deg, ${colors.atmosphere.evening.a} 0%, ${colors.background.base} ${GRADIENT_END_STOP})`,
}

const textColumnStyle = {
  display: 'flex',
  flexDirection: 'column' as const,
  position: 'absolute' as const,
  left: CANVAS_INSET,
  top: CANVAS_INSET,
}

const markRowStyle = { display: 'flex', alignItems: 'center', columnGap: MARK_GAP }

const wordmarkStyle = {
  display: 'flex',
  fontFamily: CORMORANT,
  fontWeight: 500,
  fontSize: MARK_SIZE,
  lineHeight: `${MARK_LINE_HEIGHT}px`,
  color: colors.text.primary,
}

type MarkRowProps = { assets: SocialCardAssets }

const MarkRow = ({ assets }: MarkRowProps) => (
  <div style={markRowStyle}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={assets.crescentDataUri} width={MARK_GLYPH_SIZE} height={MARK_GLYPH_SIZE} alt="" />
    <div style={wordmarkStyle}>{APP_NAME}</div>
  </div>
)

type ScreenExcerptProps = { assets: SocialCardAssets }

const ScreenExcerpt = ({ assets }: ScreenExcerptProps) => (
  <div
    style={{
      display: 'flex',
      position: 'absolute',
      left: SCREEN_LEFT,
      top: SCREEN_TOP,
      width: SCREEN_WIDTH,
      height: SCREEN_HEIGHT,
      overflow: 'hidden',
      borderRadius: `${SCREEN_RADIUS}px ${SCREEN_RADIUS}px 0 0`,
      borderTop: `1px solid ${colors.material.hairlineCream}`,
      borderLeft: `1px solid ${colors.material.hairlineCream}`,
      borderRight: `1px solid ${colors.material.hairlineCream}`,
    }}
  >
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={assets.screenDataUri} width={SCREEN_WIDTH} height={SCREEN_HEIGHT} alt="" />
  </div>
)

type LandingCardInput = {
  locale: Locale
  headline: string
  sub: string
}

export const renderLandingSocialCard = async ({
  locale,
  headline,
  sub,
}: LandingCardInput): Promise<ImageResponse> => {
  const assets = await readSocialCardAssets(locale)

  return new ImageResponse(
    (
      <div style={shellStyle}>
        <div style={{ ...textColumnStyle, width: TEXT_COLUMN_WIDTH }}>
          <MarkRow assets={assets} />
          <div
            style={{
              display: 'flex',
              marginTop: MARK_TO_HEADLINE_GAP,
              fontFamily: CORMORANT,
              fontWeight: 500,
              fontSize: HEADLINE_SIZE,
              lineHeight: `${HEADLINE_LINE_HEIGHT}px`,
              letterSpacing: HEADLINE_TRACKING,
              color: colors.text.primary,
            }}
          >
            {headline}
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: SUB_GAP,
              fontFamily: DM_SANS,
              fontWeight: 400,
              fontSize: SUB_SIZE,
              lineHeight: `${SUB_LINE_HEIGHT}px`,
              color: colors.text.secondary,
            }}
          >
            {sub}
          </div>
        </div>
        <ScreenExcerpt assets={assets} />
      </div>
    ),
    { ...SOCIAL_CARD_SIZE, fonts: cardFonts(assets) },
  )
}

export const socialCardNotFound = () =>
  new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain' } })

export const renderLegalSocialCard = async (
  title: string,
  locale: Locale,
): Promise<ImageResponse> => {
  const assets = await readSocialCardAssets(locale)

  return new ImageResponse(
    (
      <div style={shellStyle}>
        <div style={textColumnStyle}>
          <MarkRow assets={assets} />
          <div
            style={{
              display: 'flex',
              marginTop: MARK_TO_HEADLINE_GAP,
              maxWidth: LEGAL_TITLE_MAX_WIDTH,
              fontFamily: CORMORANT,
              fontWeight: 500,
              fontSize: LEGAL_TITLE_SIZE,
              lineHeight: `${LEGAL_TITLE_LINE_HEIGHT}px`,
              color: colors.text.primary,
            }}
          >
            {title}
          </div>
        </div>
      </div>
    ),
    { ...SOCIAL_CARD_SIZE, fonts: cardFonts(assets) },
  )
}
