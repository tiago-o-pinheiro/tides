import { useState } from 'react'
import {
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { sizes, spacing, typography } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../common/hooks/use-capped-line-height'
import { useNowBand } from '../../../common/hooks/use-now-band'
import { APP_NAME } from '../../../core/constants/app.constants'
import { useTranslate } from '../../language'
import { SignInFooter, type OnbMode } from '../components'
import { FooterLayoutProvider } from '../components/footer-layout.context'
import {
  EntryPortrait,
  entryPortraitHeight,
  portraitOffset,
  signinFontScaleCeiling,
  signinInkForBand,
} from '../components/entry-portrait'

export type GoogleSignInViewProps = {
  mode?: OnbMode
  onEmail?: () => void
}

export const GoogleSignInView = ({
  mode = 'dark',
  onEmail,
}: GoogleSignInViewProps) => {
  const t = useTranslate()
  const { colors } = useTheme()
  const band = useNowBand()
  const insets = useSafeAreaInsets()
  const { width, height: windowHeight } = useWindowDimensions()
  const [textBottom, setTextBottom] = useState(0)
  const [panelHeight, setPanelHeight] = useState(0)

  const panelTop = panelHeight === 0 ? 0 : windowHeight - panelHeight
  const ceiling = signinFontScaleCeiling(windowHeight)
  const brandLineHeight = useCappedLineHeight(typography.signinBrand.lineHeight, ceiling)
  const promiseLineHeight = useCappedLineHeight(typography.signinPromise.lineHeight, ceiling)
  const subLineHeight = useCappedLineHeight(typography.body.lineHeight, ceiling)
  const ink = signinInkForBand(band)
  const offset = portraitOffset({
    textBottom,
    portraitHeight: entryPortraitHeight(width, insets.top),
    gap: spacing[6],
  })

  const handlePanelLayout = (event: LayoutChangeEvent) => {
    setPanelHeight(event.nativeEvent.layout.height)
  }

  const handleTextLayout = (event: LayoutChangeEvent) => {
    const { y, height } = event.nativeEvent.layout
    setTextBottom(y + height)
  }

  return (
    <View style={[styles.flex, { backgroundColor: colors.background.base }]}>
      <EntryPortrait band={band} offset={offset} panelTop={panelTop} />
      <View
        onLayout={handleTextLayout}
        style={[styles.text, { paddingTop: insets.top + spacing[2] }]}
      >
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={ceiling}
          style={[typography.signinBrand, { color: ink.primary, lineHeight: brandLineHeight }]}
        >
          {APP_NAME}
        </Text>
        <Text
          maxFontSizeMultiplier={ceiling}
          style={[
            typography.signinPromise,
            styles.promise,
            { color: ink.primary, lineHeight: promiseLineHeight },
          ]}
        >
          {t('signin.promise.title')}
        </Text>
        <Text
          maxFontSizeMultiplier={ceiling}
          style={[typography.body, styles.sub, { color: ink.secondary, lineHeight: subLineHeight }]}
        >
          {t('signin.promise.sub')}
        </Text>
      </View>
      <FooterLayoutProvider value={handlePanelLayout}>
        <SignInFooter mode={mode} {...(onEmail ? { onEmail } : {})} />
      </FooterLayoutProvider>
    </View>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  text: {
    alignItems: 'center',
    paddingHorizontal: sizes.signin.panelPadding,
  },
  promise: {
    marginTop: spacing[6],
    textAlign: 'center',
  },
  sub: {
    marginTop: spacing[3],
    textAlign: 'center',
  },
})
