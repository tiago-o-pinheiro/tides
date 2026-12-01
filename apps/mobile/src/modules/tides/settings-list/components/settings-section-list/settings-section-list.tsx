import { Text, View } from 'react-native'
import Animated, { LinearTransition } from 'react-native-reanimated'
import { duration } from '@tides/styleguide'
import { useAuth } from '../../../../../core/services/auth/auth-store'
import { usePremium } from '../../../../../core/services/purchases/use-premium'
import { useHaze } from '../../../../../common/components'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'
import { useLanguage, useTranslate } from '../../../../language'
import { useNotifyPrefsContext } from '../../../../notifications'
import { useSettingsTogglePrefs } from '../../../settings-wheel/hooks/use-settings-toggle-prefs'
import { PlateGroup, SectionHeader, useControlScale } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import type { useRowSaveState } from '../../hooks/use-row-save-state'
import { filterSettingsSections } from '../../tree/filter-settings-sections'
import { SETTINGS_SECTIONS } from '../../tree/settings-sections'
import type { SettingsDetailRoute } from '../../tree/settings-sections.types'
import { renderSettingsRow } from './render-settings-row'
import { type SettingsRowContext } from './render-settings-row.types'
import { stylesFor } from './styles'
import { astrologyEnabledOf } from '../../lib'

type SettingsSectionListProps = {
  rowSaveState: ReturnType<typeof useRowSaveState>
  onOpenDetail: (route: SettingsDetailRoute) => void
  onOpenPaywall?: (() => void) | undefined
}

export const SettingsSectionList = ({
  rowSaveState,
  onOpenDetail,
  onOpenPaywall,
}: SettingsSectionListProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const { language } = useLanguage()
  const { user } = useAuth()
  const premium = usePremium()
  const notify = useNotifyPrefsContext()
  const haze = useHaze()
  const toggles = useSettingsTogglePrefs({ notifications: notify, haze, t })
  const ctl = useControlScale()
  const { isSaving, track, pulse, failure } = rowSaveState
  const reduceMotion = useReduceMotion()

  const astrologyCarried = usePlatformFeature('astrology')
  const sections = filterSettingsSections({
    sections: SETTINGS_SECTIONS,
    paywallEnabled: premium.paywallEnabled,
    astrologyCarried,
  })

  const ctx: SettingsRowContext = {
    t,
    language,
    scheme,
    colors,
    user,
    astrologyCarried,
    premium,
    notify,
    toggles,
    ctl,
    isSaving,
    track,
    pulse,
    failure,
    onOpenDetail,
    onOpenPaywall,
  }

  return (
    <>
      {sections.map((section) => (
        <View key={section.id} style={styles.section}>
          {section.headerKey ? (
            <SectionHeader title={t(section.headerKey)} />
          ) : (
            <View style={styles.spacer} />
          )}
          <Animated.View
            style={styles.rowStack}
            {...(reduceMotion
              ? {}
              : { layout: LinearTransition.duration(duration.gentle) })}
          >
            <PlateGroup>{section.rows.map((row) => renderSettingsRow(row, ctx))}</PlateGroup>
          </Animated.View>
          {section.hintKey ? (
            <Text style={styles.hint} maxFontSizeMultiplier={1.6}>
              {t(
                section.id === 'birth' && !astrologyEnabledOf(user)
                  ? 'you.birth.hint.off'
                  : section.hintKey,
              )}
            </Text>
          ) : null}
        </View>
      ))}
      <Text style={styles.version} maxFontSizeMultiplier={1.6} numberOfLines={1}>
        {t('you.version')}
      </Text>
    </>
  )
}
