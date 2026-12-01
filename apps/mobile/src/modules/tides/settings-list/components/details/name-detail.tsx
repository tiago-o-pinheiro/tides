import { useState } from 'react'
import { View } from 'react-native'
import { trimmedName } from '../../../lib/trimmed-name'
import { FormField } from '../../../../../common/components'
import { patchMeOptimistic } from '../../../../../core/services/outbox'
import { DetailShell, DetailTitle } from '../detail-shell'
import { detailStylesFor } from './detail.styles'
import type { SettingsDetailContext } from './settings-detail.types'
import { useTheme } from '@tides/ui/theme'
import { Button } from '@tides/ui'

const NAME_MAX_LENGTH = 80

export const NameDetail = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { isLight: isLightTheme, scheme } = useTheme()
  const detailStyles = detailStylesFor(scheme)
  const { t, user, haze, rowSaveState, onBack } = ctx
  const [draft, setDraft] = useState(trimmedName(user?.name))
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    const trimmed = draft.trim()
    const outcome = await patchMeOptimistic({ name: trimmed.length === 0 ? null : trimmed })
    setSaving(false)
    if (outcome.status === 'failed') {
      rowSaveState.failure.set('name', trimmed)
      onBack()
      return
    }
    rowSaveState.failure.clear('name')
    haze.show({
      message: t('settings.saved.haze'),
      tone: 'acknowledged',
      dedupeKey: 'settings.saved',
      durationMs: 2200,
      throttleMs: 1500,
    })
    onBack()
  }

  return (
    <DetailShell
      crumb={t('you.account.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle aside={t('you.account.name.aside')}>
        {t('you.account.name.prompt')}
      </DetailTitle>
      <View style={detailStyles.fieldWrap}>
        <FormField
          mode={isLightTheme ? 'light' : 'dark'}
          autoFocus
          value={draft}
          onChangeText={setDraft}
          maxLength={NAME_MAX_LENGTH}
          accessibilityLabel={t('you.account.name.label')}
          hint={t('you.account.name.chars', { n: String(NAME_MAX_LENGTH - draft.length) })}
          autoCapitalize="sentences"
          autoCorrect={false}
          spellCheck={false}
        />
      </View>
      <View style={detailStyles.actionBlock}>
        <Button
          label={t('you.settings.action.save')}
          loading={saving}
          onPress={() => {
            void handleSave()
          }}
        />
      </View>
    </DetailShell>
  )
}
