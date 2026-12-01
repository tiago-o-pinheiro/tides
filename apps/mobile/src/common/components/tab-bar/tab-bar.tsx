import { useCallback } from 'react'
import * as Haptics from 'expo-haptics'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { navBottomPad, navHeight, navVeilHeight, TAB_LABEL_FONT_SCALE_CEILING, typography } from '@tides/styleguide'
import { TabBar as TabBarBase } from '@tides/ui'
import { useCappedLineHeight } from '../../hooks/use-capped-line-height'
import { useHazeClearance } from '../haze-host'
import { useTranslate } from '../../../modules/language'

export type TabKey = 'today' | 'journey' | 'notice'

type TabBarProps = {
  value: TabKey
  onChange: (key: TabKey) => void
  labels: Record<TabKey, string>
  covered: boolean
}

const TABS: readonly TabKey[] = ['today', 'journey', 'notice'] as const

export const TabBar = ({ value, onChange, labels, covered }: TabBarProps) => {
  const t = useTranslate()
  const insets = useSafeAreaInsets()
  const labelLineHeight = useCappedLineHeight(
    typography.tabLabel.lineHeight,
    TAB_LABEL_FONT_SCALE_CEILING,
  )
  useHazeClearance(covered ? null : navHeight(insets.bottom))

  const handleChange = useCallback(
    (key: string) => {
      const next = key as TabKey
      if (next !== value) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
      onChange(next)
    },
    [value, onChange],
  )

  return (
    <TabBarBase
      items={TABS.map((key) => ({ key, label: labels[key] }))}
      value={value}
      onChange={handleChange}
      bottomPad={navBottomPad(insets.bottom)}
      veilHeight={navVeilHeight(insets.bottom)}
      labelLineHeight={labelLineHeight}
      accessibilityLabel={t('nav.a11y')}
    />
  )
}
