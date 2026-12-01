import { StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { spacing, typography } from '@tides/styleguide'
import { Wordmark } from '../../../modules/onboarding/components/wordmark'
import { useTranslate } from '../../../modules/language'
import type { AuthStatus } from '../../services/auth'
import { useBootWaitingCopy } from './hooks/use-boot-waiting-copy'
import { useLineBreath } from './hooks/use-line-breath'
import { byScheme, useTheme } from '@tides/ui/theme'

type BootWaitingViewProps = {
  authStatus: AuthStatus
}

export const BootWaitingView = ({ authStatus }: BootWaitingViewProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const copy = useBootWaitingCopy(authStatus)
  const lineBreathStyle = useLineBreath(copy.show)

  return (
    <View style={styles.bootCenter}>
      <Wordmark mode="dark" />
      {copy.show ? (
        <Animated.Text
          style={[typography.body, styles.bootLine, lineBreathStyle]}
          maxFontSizeMultiplier={1.4}
        >
          {t(copy.textKey)}
        </Animated.Text>
      ) : null}
    </View>
  )
}

const stylesFor = byScheme((colors) => StyleSheet.create({
  bootCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bootLine: {
    marginTop: spacing[8],
    maxWidth: '78%',
    textAlign: 'center',
    color: colors.text.tertiary,
  },
}))
