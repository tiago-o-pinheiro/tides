import { type ReactNode } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { useKeyboardHeight } from '../../../../../common/hooks/use-keyboard-height'
import { IconButton } from '@tides/ui'
import { detailScrollBottomInset, stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type DetailHeaderProps = {
  crumb: string
  onBack: () => void
  backLabel: string
}

export const DetailHeader = ({ crumb, onBack, backLabel }: DetailHeaderProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  return (
    <View style={styles.header}>
      <IconButton glyph="back" onPress={onBack} accessibilityLabel={backLabel} />
      <Text style={styles.crumb} maxFontSizeMultiplier={1.3} numberOfLines={1}>
        {crumb}
      </Text>
    </View>
  )
}

type DetailBodyProps = {
  children: ReactNode
}

export const DetailBody = ({ children }: DetailBodyProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { keyboardHeight } = useKeyboardHeight()
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingBottom: detailScrollBottomInset + keyboardHeight },
      ]}
      bounces={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="none"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  )
}

type DetailTitleProps = {
  children: ReactNode
  aside?: string | null | undefined
  centered?: boolean
}

export const DetailTitle = ({ children, aside, centered = false }: DetailTitleProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  return (
    <View style={styles.titleWrap}>
      <Text
        style={[styles.title, centered ? styles.textCentered : null]}
        maxFontSizeMultiplier={1.3}
      >
        {children}
      </Text>
      {aside ? (
        <Text
          style={[styles.aside, centered ? styles.textCentered : null]}
          maxFontSizeMultiplier={1.6}
        >
          {aside}
        </Text>
      ) : null}
    </View>
  )
}

type DetailShellProps = {
  crumb: string
  onBack: () => void
  backLabel: string
  children: ReactNode
}

export const DetailShell = ({ crumb, onBack, backLabel, children }: DetailShellProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  return (
    <View style={styles.container}>
      <DetailHeader crumb={crumb} onBack={onBack} backLabel={backLabel} />
      <DetailBody>{children}</DetailBody>
    </View>
  )
}
