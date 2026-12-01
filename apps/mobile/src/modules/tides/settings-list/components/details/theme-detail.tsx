import { isThemeScheme, useThemePreference } from '../../../../../core/services/theme-preference'
import { SETTINGS_THEME_OPTIONS, SETTINGS_THEME_OPTION_LABEL_KEY } from '../../lib'
import { ChoiceList } from '../detail-choice-list'
import { DetailShell, DetailTitle } from '../detail-shell'
import type { SettingsDetailContext } from './settings-detail.types'

export const ThemeDetail = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { t, onBack } = ctx
  const { scheme, chooseScheme } = useThemePreference()

  return (
    <DetailShell
      crumb={t('you.appearance.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle>{t('you.appearance.theme.label')}</DetailTitle>
      <ChoiceList
        value={scheme}
        onChange={(next) => {
          if (isThemeScheme(next)) chooseScheme(next)
        }}
        options={SETTINGS_THEME_OPTIONS.map((option) => ({
          id: option,
          label: t(SETTINGS_THEME_OPTION_LABEL_KEY[option]),
        }))}
      />
    </DetailShell>
  )
}
