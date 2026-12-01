import { SUPPORTED_LOCALES } from '@tides/translations'
import { SETTINGS_LANGUAGE_OPTION_LABEL_KEY } from '../../lib'
import { ChoiceList } from '../detail-choice-list'
import { DetailShell, DetailTitle } from '../detail-shell'
import type { SettingsDetailContext } from './settings-detail.types'

export const LanguageDetail = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { t, language, setLanguage, onBack } = ctx

  return (
    <DetailShell
      crumb={t('you.appearance.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle aside={t('you.appearance.language.aside')}>
        {t('you.appearance.language.label')}
      </DetailTitle>
      <ChoiceList
        value={language}
        onChange={(next) => {
          void setLanguage(next as (typeof SUPPORTED_LOCALES)[number])
        }}
        options={SUPPORTED_LOCALES.map((locale) => ({
          id: locale,
          label: t(SETTINGS_LANGUAGE_OPTION_LABEL_KEY[locale]),
        }))}
      />
    </DetailShell>
  )
}
