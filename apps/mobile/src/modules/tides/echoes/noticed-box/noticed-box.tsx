import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { sizes } from '@tides/styleguide'
import { BoxHeader, Plate } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useAuth } from '../../../../core/services/auth'
import { useTranslate } from '../../../language'
import { TideLineMark } from '../../components/tide-line-mark'
import { useInviteDismissed } from '../../you/components/awareness-invite/hooks/use-invite-dismissed'
import { useBoxCrossfade } from '../hooks/use-box-crossfade'
import { noticedModeOf } from '../lib/noticed-mode'
import { sectionMotion } from '../section-motion'
import { type SectionMotionProps } from '../section-motion.types'
import { NoticedOffer } from './noticed-offer'
import { NoticedOn } from './noticed-on'
import { stylesFor } from './styles'

type NoticedBoxProps = SectionMotionProps & {
  view: Models.AwarenessView | null
  supportActive?: boolean
}

type NoticedBoxForProps = SectionMotionProps & {
  view: Models.AwarenessView
  user: Models.User
  supportActive: boolean
}

const NoticedBoxFor = ({ view, user, supportActive, entering, layout }: NoticedBoxForProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const { isDismissed, dismiss } = useInviteDismissed(user.id)
  const crossfade = useBoxCrossfade()
  const mode = noticedModeOf({
    view,
    consent: user.awarenessConsent,
    offerable: user.awarenessOfferable,
    entryCount: user.entryCount,
    dismissed: isDismissed,
    supportActive,
  })
  if (mode === 'hidden') return null

  return (
    <Animated.View {...sectionMotion({ entering, layout })}>
      <Plate variant="raised">
        <View style={styles.body}>
          <BoxHeader title={t('echoes.noticed.title')} glyph={<TideLineMark size={sizes.boxHeader.mark} />} />
          <Animated.View key={mode} {...crossfade}>
            {mode === 'offer' ? <NoticedOffer onDismiss={dismiss} /> : <NoticedOn view={view} />}
          </Animated.View>
        </View>
      </Plate>
    </Animated.View>
  )
}

export const NoticedBox = ({ view, supportActive = false, entering, layout }: NoticedBoxProps) => {
  const { user } = useAuth()
  if (user === null || view === null) return null

  return <NoticedBoxFor view={view} user={user} supportActive={supportActive} entering={entering} layout={layout} />
}
