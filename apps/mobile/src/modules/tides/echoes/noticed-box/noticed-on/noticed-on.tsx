import { useState } from 'react'
import { Text, View } from 'react-native'
import { type Models } from '@tides/models'
import { sizes, typography } from '@tides/styleguide'
import { BoxRule } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../language'
import { NoticedImpression } from '../../../awareness/components/noticed-impression'
import { usePinnedImpression } from '../../../awareness/hooks/use-pinned-impression'
import { selectEchoesImpression } from '../../../awareness/lib/select-echoes-impression'
import { NoticedSub } from '../noticed-sub'
import { stylesFor } from './styles'

type NoticedOnProps = {
  view: Models.AwarenessView
}

export const NoticedOn = ({ view }: NoticedOnProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const [isBusy, setIsBusy] = useState(false)
  const impression = usePinnedImpression(view, isBusy, selectEchoesImpression)
  const emptyLineHeight = useCappedLineHeight(typography.voiceSmall.lineHeight, sizes.fontScaleCeiling.body)
  const isAnswered = impression?.state === 'confirmed'

  return (
    <View style={styles.body}>
      {isAnswered ? null : <NoticedSub />}
      <BoxRule />
      {impression === null ? (
        <Text style={[styles.empty, { lineHeight: emptyLineHeight }]} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
          {t('awareness.review.empty')}
        </Text>
      ) : (
        <NoticedImpression
          key={impression.key}
          impression={impression}
          view={view}
          onBusyChange={setIsBusy}
          unansweredRegister="pencil"
        />
      )}
    </View>
  )
}
