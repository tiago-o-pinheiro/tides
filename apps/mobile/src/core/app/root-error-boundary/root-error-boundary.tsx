import { Component, Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import * as Sentry from '@sentry/react-native'
import { colors, duration, easingCurve, layout, sizes, spacing, typography } from '@tides/styleguide/static'
import { dictionaries, type SupportedLocale } from '@tides/translations'
import { getActiveLanguageIfSet } from '../../../modules/language/active-language'
import { getPersistedLanguage } from '../../../modules/language/language-storage'
import { pickLocale } from '../../../modules/language/pick-locale'

type Props = { children: ReactNode }
type State = { failed: boolean; attempt: number }

const initialLocale = (): SupportedLocale => {
  try {
    return getActiveLanguageIfSet() ?? pickLocale()
  } catch {
    return 'en'
  }
}

const RootFallback = ({ onRetry }: { onRetry: () => void }) => {
  const [locale, setLocale] = useState<SupportedLocale>(initialLocale)
  const opacityRef = useRef<Animated.Value | null>(null)
  if (opacityRef.current === null) opacityRef.current = new Animated.Value(1)
  const opacity = opacityRef.current

  useEffect(() => {
    let mounted = true
    void getPersistedLanguage()
      .then((persisted) => {
        if (mounted && persisted) setLocale(persisted)
      })
      .catch(() => {})
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    let mounted = true
    let animation: Animated.CompositeAnimation | null = null
    const show = (reduceMotion: boolean) => {
      animation?.stop()
      if (reduceMotion) {
        opacity.setValue(1)
        return
      }
      opacity.setValue(0)
      animation = Animated.timing(opacity, {
        toValue: 1,
        duration: duration.gentle,
        easing: Easing.bezier(...easingCurve.gentle),
        useNativeDriver: true,
      })
      animation.start()
    }
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (mounted) show(value)
      })
      .catch(() => {
        if (mounted) show(false)
      })
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      if (mounted) show(value)
    })
    return () => {
      mounted = false
      subscription.remove()
      animation?.stop()
    }
  }, [opacity])

  const copy = dictionaries[locale] ?? dictionaries.en

  return (
    <View style={styles.ground}>
      <Animated.View style={[styles.content, { opacity }]}>
        <Text style={styles.line} maxFontSizeMultiplier={1.4} numberOfLines={3}>
          {copy['app.fallback.line']}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copy['app.fallback.action.a11y']}
          onPress={onRetry}
          hitSlop={spacing[3]}
          style={styles.action}
        >
          <Text style={styles.actionText}>{copy['app.fallback.action']}</Text>
        </Pressable>
      </Animated.View>
    </View>
  )
}

export class RootErrorBoundary extends Component<Props, State> {
  override state: State = { failed: false, attempt: 0 }

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true }
  }

  override componentDidCatch(error: Error): void {
    Sentry.captureException(error)
  }

  private retry = (): void => {
    this.setState((state) => ({ failed: false, attempt: state.attempt + 1 }))
  }

  override render(): ReactNode {
    if (this.state.failed) return <RootFallback onRetry={this.retry} />
    return <Fragment key={this.state.attempt}>{this.props.children}</Fragment>
  }
}

const styles = StyleSheet.create({
  ground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.base,
    paddingHorizontal: layout.screenGutter,
    paddingVertical: spacing[14],
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  line: {
    ...typography.title2,
    color: colors.text.primary,
    textAlign: 'center',
    maxWidth: sizes.text.narrowMeasure,
  },
  action: {
    marginTop: spacing[8],
  },
  actionText: {
    ...typography.action,
    color: colors.sage.ink,
    paddingBottom: spacing[1],
    borderBottomWidth: 1,
    borderBottomColor: colors.sage.emph,
  },
})
