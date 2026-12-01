import { useState } from 'react'
import { View } from 'react-native'
import { Button, QuietAction } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../../language'
import { AwarenessIntroHost } from '../../../awareness/components/awareness-intro-host'
import { NoticedSub } from '../noticed-sub'
import { stylesFor } from './styles'

type NoticedOfferProps = {
  onDismiss: () => void
}

export const NoticedOffer = ({ onDismiss }: NoticedOfferProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const [isIntroVisible, setIsIntroVisible] = useState(false)

  return (
    <View style={styles.body}>
      <NoticedSub />
      <View style={styles.actions}>
        <Button
          size="compact"
          variant="secondary"
          label={t('echoes.noticed.switch-on')}
          onPress={() => setIsIntroVisible(true)}
        />
        <QuietAction tone="tertiary" surface="plate" label={t('you.noticed.invite.dismiss')} onPress={onDismiss} />
      </View>
      <AwarenessIntroHost visible={isIntroVisible} onClose={() => setIsIntroVisible(false)} />
    </View>
  )
}
