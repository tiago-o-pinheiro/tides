import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { PopupSheet } from '../../../../../common/components/popup-scaffold'
import { useTranslate } from '../../../../language'
import { EssaySheetFoot } from './essay-sheet-foot'
import { useAnnounceKept } from './hooks/use-announce-kept'
import { useKeptDot } from './hooks/use-kept-dot'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type EssaySheetProps = {
  essay: Models.Essay
  visible: boolean
  isKept: boolean
  keptFull: boolean
  onClose: () => void
  onKeep: () => void
  onUnkeep: () => void
  onDecline: () => void
}

export const EssaySheet = ({
  essay,
  visible,
  isKept,
  keptFull,
  onClose,
  onKeep,
  onUnkeep,
  onDecline,
}: EssaySheetProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const { dotStyle } = useKeptDot(isKept)
  useAnnounceKept(isKept, visible)

  return (
    <PopupSheet
      visible={visible}
      onClose={onClose}
      emblem={null}
      identity={
        <View
          style={styles.dotSlot}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Animated.View style={[styles.dot, dotStyle]} />
        </View>
      }
      title={essay.title}
      body={essay.body}
      bodyRegister="essay"
      foot={
        <EssaySheetFoot
          isKept={isKept}
          keptFull={keptFull}
          onKeep={onKeep}
          onUnkeep={onUnkeep}
          onDecline={onDecline}
        />
      }
      a11yLabel={isKept ? `${t('you.essay.kept')}. ${essay.title}` : essay.title}
      closeA11yLabel={t('popup.action.close')}
    />
  )
}
