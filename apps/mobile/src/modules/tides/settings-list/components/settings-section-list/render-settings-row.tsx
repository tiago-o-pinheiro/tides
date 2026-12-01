import type { ReactNode } from 'react'
import { PlateRow } from '@tides/ui'
import { Platform } from 'react-native'
import { sizes } from '@tides/styleguide'
import { deriveNotifyToggleState, formatReminderHour } from '../../../../notifications'
import {
  astrologyEnabledOf,
  reflectionLensOf,
  REFLECTION_LENS_OPTION_LABEL_KEY,
  SETTINGS_LANGUAGE_OPTION_LABEL_KEY,
  SETTINGS_THEME_OPTION_LABEL_KEY,
} from '../../lib'
import type { SettingsRow as SettingsRowDescriptor } from '../../tree/settings-sections.types'
import { AppleHealthRow } from '../apple-health-row'
import { AwarenessRow } from '../awareness-row'
import { DreamJournalRow } from '../dream-journal-row'
import { SettingsDot } from '../settings-dot'
import { SettingsRow } from '../settings-row'
import { AmbientSwitch } from '../../../../../common/widgets'
import { astrologyOn } from '../../../lib/astrology-on'
import { trimmedName } from '../../../lib/trimmed-name'
import { resolveTriggerSubKey } from '../details/trigger-detail.lib'
import type { SettingsRowContext } from './render-settings-row.types'

const toggleLabels = (ctx: SettingsRowContext) => ({
  onLabel: ctx.t('you.notifications.toggle.on'),
  offLabel: ctx.t('you.notifications.toggle.off'),
})

export const renderSettingsRow = (
  row: SettingsRowDescriptor,
  ctx: SettingsRowContext,
): ReactNode => {
  const {
    t,
    user,
    language,
    notify,
    premium,
    toggles,
    ctl,
    isSaving,
    track,
    pulse,
    failure,
    onOpenDetail,
  } = ctx

  switch (row.kind) {
    case 'plus': {
      const active = premium.isPremium && premium.hasStoreEntitlement
      const trial = premium.isTrialOnly
      const showDot = active || trial
      const value = active
        ? t('you.tidesplus.active')
        : trial
          ? t('you.tidesplus.trial')
          : premium.monthlyPackage && premium.yearlyPackage
            ? t('you.tidesplus.price', {
                monthly: premium.monthlyPackage.product.priceString,
                yearly: premium.yearlyPackage.product.priceString,
              })
            : premium.monthlyPackage
              ? t('you.tidesplus.price.monthly', {
                  monthly: premium.monthlyPackage.product.priceString,
                })
              : t('you.tidesplus.free')
      return (
        <SettingsRow
          key={row.id}
          label={t(row.labelKey)}
          felt={t(row.feltKey)}
          value={value}
          control={
            <>
              {showDot ? (
                <SettingsDot
                  size={Math.round(sizes.settings.stateDot.row * ctl)}
                  color={ctx.colors.sage.ink}
                  glow={ctx.scheme !== 'light'}
                />
              ) : null}
            </>
          }
          onPress={ctx.onOpenPaywall}
        />
      )
    }

    case 'name': {
      const failedDraft = failure.get('name')
      return (
        <SettingsRow
          key={row.id}
          label={t(row.labelKey)}
          value={failedDraft ?? (trimmedName(user?.name) || undefined)}
          valueMuted={failedDraft != null}
          sub={failedDraft != null ? t('settings.save.error.haze') : t(row.promptKey)}
          subFailed={failedDraft != null}
          onPress={() => onOpenDetail({ kind: 'name' })}
        />
      )
    }

    case 'email':
      return (
        <SettingsRow
          key={row.id}
          label={t(row.labelKey)}
          value={user?.email}
          sub={t(row.promptKey)}
          onPress={() => onOpenDetail({ kind: 'email' })}
        />
      )

    case 'language':
      return (
        <SettingsRow
          key={row.id}
          label={t(row.labelKey)}
          value={t(SETTINGS_LANGUAGE_OPTION_LABEL_KEY[language])}
          sub={t(row.promptKey)}
          onPress={() => onOpenDetail({ kind: 'language' })}
        />
      )

    case 'theme':
      return (
        <SettingsRow
          key={row.id}
          label={t(row.labelKey)}
          value={t(SETTINGS_THEME_OPTION_LABEL_KEY[ctx.scheme])}
          sub={t(row.promptKey)}
          onPress={() => onOpenDetail({ kind: 'theme' })}
        />
      )

    case 'lens':
      return (
        <SettingsRow
          key={row.id}
          label={t(row.labelKey)}
          value={t(REFLECTION_LENS_OPTION_LABEL_KEY[reflectionLensOf(user)])}
          sub={t(
            user?.aiReflectionsEnabled === true ? row.promptKey : 'you.reflection.lens.prompt.off',
          )}
          onPress={() => onOpenDetail({ kind: 'lens' })}
        />
      )

    case 'master': {
      const state = deriveNotifyToggleState(notify.prefs.master, notify.permission, notify.loaded)
      return (
        <PlateRow
          key={row.id}
          label={t(row.labelKey)}
          sub={[t(row.promptKey), state.stateNote ? t(state.stateNote) : null].filter(Boolean).join(' ')}
          disabled={!notify.loaded || isSaving('master')}
          toggle={{
            on: notify.prefs.master,
            blocked: state.blocked,
            ...(state.stateNote ? { stateNote: t(state.stateNote) } : {}),
            ...toggleLabels(ctx),
            onChange: (next) => {
              pulse('master')
              toggles.handleToggleChange('master', next)
            },
          }}
        />
      )
    }

    case 'trigger': {
      const gatedByLayer = row.prefKey === 'moonSign' && !astrologyEnabledOf(user)
      const subKey =
        row.prefKey === 'newInsight'
          ? resolveTriggerSubKey(row.prefKey, astrologyOn(user, ctx.astrologyCarried))
          : row.subKey
      const disabled = !notify.loaded || !notify.prefs.master || gatedByLayer || isSaving(row.id)
      return (
        <PlateRow
          key={row.id}
          label={t(row.labelKey)}
          sub={[t(subKey), gatedByLayer ? t('you.notifications.moon-sign.hint.off') : null].filter(Boolean).join(' ')}
          disabled={disabled}
          toggle={{
            on: notify.prefs[row.prefKey],
            ...toggleLabels(ctx),
            onChange: (next) => {
              if (disabled) return
              pulse(row.id)
              toggles.handleToggleChange(row.prefKey, next)
            },
          }}
        />
      )
    }

    case 'hour': {
      if (!notify.prefs.master || !notify.prefs.dailyReminder) return null
      return (
        <SettingsRow
          key={row.id}
          indent
          label={t(row.labelKey)}
          value={formatReminderHour(notify.prefs.dailyReminderHour, language)}
          sub={t(row.subKey)}
          onPress={() => onOpenDetail({ kind: 'hour' })}
        />
      )
    }

    case 'location': {
      const failedDraft = failure.get('location')
      const locating = isSaving('location')
      return (
        <SettingsRow
          key={row.id}
          label={t(row.labelKey)}
          value={locating ? undefined : (failedDraft ?? (user?.locationLabel ?? undefined))}
          valueMuted={failedDraft != null}
          sub={
            locating
              ? t('you.sky.location.locating')
              : failedDraft != null
                ? t('settings.save.error.haze')
                : t(row.promptKey)
          }
          subFelt={locating}
          subFailed={!locating && failedDraft != null}
          onPress={() => onOpenDetail({ kind: 'location' })}
        />
      )
    }

    case 'astrology': {
      const value = astrologyEnabledOf(user)
      return (
        <SettingsRow
          key={row.id}
          label={t(row.labelKey)}
          value={t(
            value ? 'you.notifications.toggle.on' : 'you.notifications.toggle.off',
          )}
          onPress={() => onOpenDetail({ kind: 'astrology-toggle' })}
        />
      )
    }

    case 'data-toggle': {
      if (row.toggleId === 'awareness') return <AwarenessRow key={row.id} row={row} ctx={ctx} />
      if (row.toggleId === 'dreams') return <DreamJournalRow key={row.id} row={row} ctx={ctx} />
      if (row.toggleId === 'appleHealth') return <AppleHealthRow key={row.id} row={row} ctx={ctx} />
      const isAi = row.toggleId === 'ai'
      const value = isAi ? (user?.aiReflectionsEnabled ?? true) : (user?.resurfacingEnabled ?? true)
      const { onLabel, offLabel } = toggleLabels(ctx)
      return (
        <SettingsRow
          key={row.id}
          label={t(row.labelKey)}
          sub={t(isAi && Platform.OS === 'ios' ? 'you.data.ai.prompt-ios' : row.promptKey)}
          control={
            <>
              <AmbientSwitch
                on={value}
                saving={isSaving(row.id)}
                onChange={(next) => {
                  if (isAi) {
                    track(row.id, () =>
                      toggles.handleAiReflectionsChange(
                        next,
                        'you.data.ai.toast.on',
                        'you.data.ai.toast.off',
                      ),
                    )
                  } else {
                    track(row.id, () => toggles.handleResurfacingChange(next))
                  }
                }}
                accessibilityLabel={t(row.labelKey)}
                onLabel={onLabel}
                offLabel={offLabel}
              />
            </>
          }
          onPress={() => onOpenDetail({ kind: 'data-toggle', id: row.toggleId })}
        />
      )
    }

    case 'export':
      return (
        <SettingsRow
          key={row.id}
          label={t(row.labelKey)}
          sub={t(row.promptKey)}
          onPress={() => onOpenDetail({ kind: 'export' })}
        />
      )

    case 'delete':
      return (
        <SettingsRow
          key={row.id}
          clay
          label={t(row.labelKey)}
          sub={t(row.promptKey)}
          onPress={() => onOpenDetail({ kind: 'delete' })}
        />
      )

    case 'resources':
      return (
        <SettingsRow
          key={row.id}
          label={t(row.labelKey)}
          sub={t(row.promptKey)}
          onPress={() => onOpenDetail({ kind: 'resources' })}
        />
      )

    case 'feedback':
      return (
        <SettingsRow
          key={row.id}
          label={t(row.labelKey)}
          sub={t(row.promptKey)}
          onPress={() => onOpenDetail({ kind: 'feedback' })}
        />
      )

    case 'legal':
      return (
        <SettingsRow
          key={row.id}
          label={t(row.labelKey)}
          sub={t(row.promptKey)}
          onPress={() => onOpenDetail({ kind: 'legal' })}
        />
      )

    case 'signout':
      return (
        <SettingsRow
          key={row.id}
          clay
          label={t(row.labelKey)}
          sub={t(row.promptKey)}
          onPress={() => onOpenDetail({ kind: 'signout' })}
        />
      )

    default: {
      const exhaustive: never = row
      return exhaustive
    }
  }
}
