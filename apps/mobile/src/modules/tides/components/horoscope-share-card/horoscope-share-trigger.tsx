import { Fragment, type Dispatch, type SetStateAction } from 'react'
import { useAppFonts } from '../../../../common/hooks/useAppFonts'
import { useTranslate } from '../../../language'
import type { AstroArtKey } from '../../../../common/lib/astro-art'
import { HoroscopeShareCanvas } from './horoscope-share-canvas'
import { useShareCapture } from './hooks/use-share-capture'
import { type SharePhase } from './hooks/use-share-phase'
import { SharePill } from './share-pill'

type HoroscopeShareTriggerProps = {
  title: string
  firstParagraph: string
  weekRange: string
  artKey: AstroArtKey | null
  phase: SharePhase
  setPhase: Dispatch<SetStateAction<SharePhase>>
  reduceMotion: boolean
}

export const HoroscopeShareTrigger = ({
  title,
  firstParagraph,
  weekRange,
  artKey,
  phase,
  setPhase,
  reduceMotion,
}: HoroscopeShareTriggerProps) => {
  const t = useTranslate()
  const { ready: fontsReady } = useAppFonts()
  const { canvasRef, settled, handleSettleChange, handleShare } = useShareCapture({
    phase,
    setPhase,
    fontsReady,
  })

  return (
    <Fragment>
      <SharePill
        label={t('notice.horoscope.share')}
        accessibilityLabel={t('notice.horoscope.share')}
        accessibilityHint={`${t('notice.horoscope.share.a11y')} ${t('notice.horoscope.share.disclosure')}`}
        busy={phase === 'preparing'}
        disabled={!fontsReady || !settled}
        reduceMotion={reduceMotion}
        onPress={handleShare}
      />
      <HoroscopeShareCanvas
        ref={canvasRef}
        weekRange={weekRange}
        title={title}
        firstParagraph={firstParagraph}
        artKey={artKey}
        onSettleChange={handleSettleChange}
      />
    </Fragment>
  )
}
