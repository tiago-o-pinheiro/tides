import { useEffect, useRef, useState } from 'react'
import { Text, View } from 'react-native'
import { Button, QuietAction } from '@tides/ui'
import { patchMeOptimistic } from '../../../../../core/services/outbox'
import { EditDate } from '../../../settings-wheel/components/edit-date'
import { formatBirthDateDisplay, isBirthDateLocked } from '../../lib'
import { BigValue } from '../detail-big-value'
import { DetailShell, DetailTitle } from '../detail-shell'
import { detailStylesFor } from './detail.styles'
import { useBirthDateDetail } from './hooks/use-birth-date-detail'
import type { SettingsDetailContext } from './settings-detail.types'
import { useTheme } from '@tides/ui/theme'

export const BirthDateDetail = ({
  ctx,
  pendingEnable = false,
}: {
  ctx: SettingsDetailContext
  pendingEnable?: boolean
}) => {
  const { t, user, language, haze, onBack, onPendingBirthStepSaved } = ctx

  const [draft, setDraft] = useState('')
  const [saving, setSaving] = useState(false)
  const active = useRef(false)
  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  }, [])

  const handleSave = async () => {
    setSaving(true)
    const outcome = await patchMeOptimistic({ birthDate: draft, ...(pendingEnable ? { astrologyEnabled: false } : {}) })
    if (!active.current) return
    setSaving(false)
    if (outcome.status === 'failed') {
      haze.show({
        message: t('settings.save.error.haze'),
        tone: 'unmet',
        dedupeKey: 'settings.save.error',
        durationMs: 2200,
        throttleMs: 1500,
      })
      return
    }
    if (pendingEnable) {
      if (outcome.status === 'ok') await onPendingBirthStepSaved(outcome.user)
      else onBack()
      return
    }
    if (outcome.status === 'ok') {
      haze.show({
        message: t('settings.saved.haze'),
        tone: 'acknowledged',
        dedupeKey: 'settings.saved',
        durationMs: 2200,
        throttleMs: 1500,
      })
    }
    onBack()
  }

  if (isBirthDateLocked(user)) {
    return <LockedBirthDate ctx={ctx} />
  }

  return (
    <UnsetBirthDate
      t={t}
      language={language}
      haze={haze}
      onBack={onBack}
      draft={draft}
      setDraft={setDraft}
      saving={saving}
      onSave={() => void handleSave()}
    />
  )
}

const LockedBirthDate = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { scheme } = useTheme()
  const detailStyles = detailStylesFor(scheme)
  const { t, user, language, haze, onBack } = ctx
  const { reanchorState, dateDraft, actions } = useBirthDateDetail({ user, t, haze, onBack })

  if (reanchorState === 'anchored') {
    return (
      <DetailShell
        crumb={t('you.birth.header')}
        onBack={onBack}
        backLabel={t('you.settings.action.back')}
      >
        <BigValue
          eyebrow={t('you.birth.date.label')}
          value={formatBirthDateDisplay(user?.birthDate, language)}
          dot
        />
        <Text style={detailStyles.microCentered} maxFontSizeMultiplier={1.6}>
          {t('you.birth.lock')}
        </Text>
        <Text
          style={[detailStyles.proseBlock, detailStyles.microCenteredTop]}
          maxFontSizeMultiplier={1.6}
        >
          {t('you.birth.date.reanchor.aside')}
        </Text>
        <View style={detailStyles.ghostBlock}>
          <QuietAction
            tone="sage"
            label={t('you.birth.date.revisit')}
            onPress={actions.onRevisit}
          />
        </View>
      </DetailShell>
    )
  }

  const prompt =
    reanchorState === 'editing'
      ? t('you.birth.date.reanchor.prompt')
      : t('you.birth.date.reanchor.confirm')
  const aside = reanchorState === 'confirm' ? t('you.birth.date.reanchor.aside') : undefined

  return (
    <DetailShell
      crumb={t('you.birth.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle aside={aside}>{prompt}</DetailTitle>
      {reanchorState === 'confirm' ? (
        <BigValue eyebrow={t('you.birth.date.label')} value={formatBirthDateDisplay(dateDraft, language)} />
      ) : (
        <EditDate initial={user?.birthDate ?? null} onDraftChange={actions.onDraftChange} />
      )}
      <View style={detailStyles.actionBlock}>
        <Button
          label={
            reanchorState === 'confirm'
              ? t('you.birth.date.reanchor.commit')
              : t('you.birth.date.reanchor.arm')
          }
          onPress={reanchorState === 'confirm' ? () => void actions.onCommit() : actions.onArm}
        />
      </View>
      <View style={detailStyles.ghostBlock}>
        <QuietAction
          tone="tertiary"
          label={t('you.settings.action.return')}
          onPress={actions.onReturn}
        />
      </View>
    </DetailShell>
  )
}

type UnsetBirthDateProps = Pick<
  SettingsDetailContext,
  't' | 'language' | 'haze' | 'onBack'
> & { draft: string; setDraft: (value: string) => void; saving: boolean; onSave: () => void }

const UnsetBirthDate = ({
  t,
  onBack,
  draft,
  setDraft,
  saving,
  onSave,
}: UnsetBirthDateProps) => {
  const { scheme } = useTheme()
  const detailStyles = detailStylesFor(scheme)

  return (
    <DetailShell
      crumb={t('you.birth.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle>{t('you.birth.date.prompt')}</DetailTitle>
      <EditDate initial={null} onDraftChange={setDraft} />
      <View style={detailStyles.actionBlock}>
        <Button
          label={t('you.settings.action.save')}
          loading={saving}
          disabled={draft.length === 0}
          onPress={onSave}
        />
      </View>
    </DetailShell>
  )
}
