import { Text, View } from 'react-native'
import { sizes } from '@tides/styleguide'
import { parseBirthTime } from '@tides/astro'
import type { ChromeGlyphName } from '@tides/ui'
import { ChromeGlyph, RowChevron, PlateGroup, PlateRow, QuietAction, SectionHeader } from '@tides/ui'
import { DetailShell } from '../detail-shell'
import { detailStylesFor } from './detail.styles'
import type { SettingsDetailContext } from './settings-detail.types'
import {
  astrologyEnabledOf,
  firstMissingBirthDetail,
  formatBirthDateDisplay,
  hasAnyBirthData,
  isBirthDateLocked,
  isBirthPlaceLocked,
} from '../../lib'
import { useTheme } from '@tides/ui/theme'

const ASTROLOGY_ROW_ID = 'astrology'

export const AstrologyLayerDetail = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { scheme, colors } = useTheme()
  const detailStyles = detailStylesFor(scheme)
  const { t, user, language, toggles, rowSaveState, onBack, onOpenDetail } = ctx
  const value = astrologyEnabledOf(user)
  const hasBirthDate = isBirthDateLocked(user)
  const parsedBirthTime = parseBirthTime(user?.birthTime)
  const hasBirthPlace = isBirthPlaceLocked(user)
  const birthTimeValue = parsedBirthTime
    ? `${String(parsedBirthTime.hour).padStart(2, '0')}:${String(parsedBirthTime.minute).padStart(2, '0')}`
    : undefined

  const birthTile = (name: ChromeGlyphName) => (
    <View style={detailStyles.birthTile}>
      <ChromeGlyph name={name} size={sizes.explainRow.glyph} color={colors.text.secondary} />
    </View>
  )
  const lockMark = (
    <View style={detailStyles.lockMark}>
      <ChromeGlyph name="lock" size={sizes.astro.chipGlyph} color={colors.text.tertiaryOnSurface} />
    </View>
  )

  return (
    <DetailShell
      crumb={t('you.birth.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <SectionHeader
        eyebrow={t('you.birth.header')}
        title={t('you.birth.astrology.label')}
        sub={t('you.birth.astrology.prompt')}
      />
      <View style={detailStyles.birthRows}>
        <PlateGroup>
          <PlateRow
            label={t('you.birth.astrology.label')}
            sub={t(value ? 'you.birth.astrology.state.on' : 'you.birth.astrology.state.off')}
            disabled={rowSaveState.isSaving(ASTROLOGY_ROW_ID)}
            toggle={{
              on: value,
              onChange: (next) => {
                const missing = next ? firstMissingBirthDetail(user) : null
                if (missing !== null) {
                  onOpenDetail({ kind: missing, pendingEnable: true })
                  return
                }
                rowSaveState.track(ASTROLOGY_ROW_ID, () => toggles.handleAstrologyLayerChange(next))
              },
              onLabel: t('you.notifications.toggle.on'),
              offLabel: t('you.notifications.toggle.off'),
            }}
          />
        </PlateGroup>
      </View>
      <View style={detailStyles.birthRows}>
        <PlateGroup>
          <PlateRow
            leading={birthTile('calendar')}
            label={t('you.birth.date.label')}
            sub={hasBirthDate ? formatBirthDateDisplay(user?.birthDate, language) : t('you.birth.not-added')}
            trailing={hasBirthDate ? lockMark : <RowChevron />}
            onPress={() => onOpenDetail({ kind: 'birth-date' })}
          />
          <PlateRow
            leading={birthTile('clock')}
            label={t('you.birth.time.label')}
            sub={birthTimeValue ?? t('you.birth.not-added')}
            trailing={<RowChevron />}
            onPress={() => onOpenDetail({ kind: 'birth-time' })}
          />
          <PlateRow
            leading={birthTile('place')}
            label={t('you.birth.place.label')}
            sub={hasBirthPlace ? (user?.birthPlace ?? t('you.birth.not-added')) : t('you.birth.not-added')}
            trailing={hasBirthPlace ? lockMark : <RowChevron />}
            onPress={() => onOpenDetail({ kind: 'birth-place' })}
          />
        </PlateGroup>
      </View>
      <Text style={detailStyles.proseBlock} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
        {t(value ? 'you.birth.astrology.aside.on' : 'you.birth.astrology.aside.off')}
      </Text>
      {hasAnyBirthData(user) ? (
        <View style={detailStyles.birthRemoveRow}>
          <QuietAction
            tone="tertiary"
            label={t('you.birth.remove.label')}
            accessibilityHint={t('you.birth.remove.prompt')}
            onPress={() => onOpenDetail({ kind: 'birth-remove' })}
          />
        </View>
      ) : null}
    </DetailShell>
  )
}
