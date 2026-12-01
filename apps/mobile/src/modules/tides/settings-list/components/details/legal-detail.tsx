import { View } from 'react-native'
import { useOpenDocument } from '../../../../../common/hooks/use-open-document'
import { privacyUrl, termsUrl } from '../../../../../core/constants/legal-urls'
import { requestLegalNoticeReopen, useTermsReadOnly } from '../../../../../core/services/legal-notice'
import { SettingsRow } from '../settings-row'
import { DetailShell, DetailTitle } from '../detail-shell'
import type { SettingsDetailContext } from './settings-detail.types'

export const LegalDetail = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { t, language, onBack } = ctx
  const { failedToOpen, openDocument } = useOpenDocument()
  const termsReadOnly = useTermsReadOnly()

  return (
    <DetailShell
      crumb={t('you.legal.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle aside={failedToOpen ? t('you.legal.failed') : t('you.legal.aside')}>
        {t('you.legal.header')}
      </DetailTitle>
      <View>
        {termsReadOnly ? (
          <SettingsRow
            label={t('legal.notice.reopen.label')}
            sub={t('legal.notice.reopen.sub')}
            chevron
            onPress={requestLegalNoticeReopen}
          />
        ) : null}
        <SettingsRow
          label={t('you.legal.terms.label')}
          sub={t('you.legal.open-hint')}
          chevron
          onPress={() => openDocument(termsUrl(language))}
        />
        <SettingsRow
          label={t('you.legal.privacy.label')}
          sub={t('you.legal.open-hint')}
          chevron
          onPress={() => openDocument(privacyUrl(language))}
        />
      </View>
    </DetailShell>
  )
}
