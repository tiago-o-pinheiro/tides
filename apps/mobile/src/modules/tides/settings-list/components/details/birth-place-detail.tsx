import { Text, View } from 'react-native'
import { QuietAction } from '@tides/ui'
import { PlaceSearch } from '../../../shared/components/place-search'
import { birthPlaceInitial, isBirthPlaceLocked } from '../../lib'
import { BigValue } from '../detail-big-value'
import { DetailShell, DetailTitle } from '../detail-shell'
import { detailStylesFor } from './detail.styles'
import { usePlaceCommit } from './hooks/use-place-commit'
import type { SettingsDetailContext } from './settings-detail.types'
import { useTheme } from '@tides/ui/theme'

export const BirthPlaceDetail = ({
  ctx,
  pendingEnable = false,
}: {
  ctx: SettingsDetailContext
  pendingEnable?: boolean
}) => {
  const { scheme } = useTheme()
  const detailStyles = detailStylesFor(scheme)
  const { t, user, language, rowSaveState, haze, onBack } = ctx
  const seed = birthPlaceInitial(user?.birthPlace, user?.birthPlaceLat, user?.birthPlaceLng)
  const { picker } = usePlaceCommit({
    kind: 'birth',
    seed,
    language,
    rowSaveState,
    t,
    haze,
    onBack,
    ...(pendingEnable ? { onSaved: ctx.onPendingBirthStepSaved } : {}),
  })

  const { onOpenDetail } = ctx

  if (isBirthPlaceLocked(user)) {
    return (
      <DetailShell
        crumb={t('you.birth.header')}
        onBack={onBack}
        backLabel={t('you.settings.action.back')}
      >
        <BigValue eyebrow={t('you.birth.place.label')} value={user?.birthPlace ?? ''} dot />
        <Text style={detailStyles.microCentered} maxFontSizeMultiplier={1.6}>
          {t('you.birth.lock')}
        </Text>
        <Text
          style={[detailStyles.proseBlock, detailStyles.microCenteredTop]}
          maxFontSizeMultiplier={1.6}
        >
          {t('you.birth.place.aside')}
        </Text>
        <View style={detailStyles.ghostBlock}>
          <QuietAction
            tone="tertiary"
            label={t('you.birth.remove.label')}
            onPress={() => onOpenDetail({ kind: 'birth-remove' })}
          />
        </View>
      </DetailShell>
    )
  }

  return <UnsetBirthPlace ctx={ctx} picker={picker} />
}

const UnsetBirthPlace = ({
  ctx,
  picker,
}: {
  ctx: SettingsDetailContext
  picker: ReturnType<typeof usePlaceCommit>['picker']
}) => {
  const { isLight: isLightTheme } = useTheme()
  const { t, onBack } = ctx

  return (
    <DetailShell
      crumb={t('you.birth.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle>{t('you.birth.place.prompt')}</DetailTitle>
      <View accessibilityLabel={t('you.birth.place.a11y')}>
        <PlaceSearch
          picker={picker}
          primaryLabel={t('onboarding.birth-place.born-here')}
          searchLabel={t('onboarding.birth-place.search-a-city')}
          searchPlaceholder={t('onboarding.birth-place.search-placeholder')}
          deniedNote={t('onboarding.birth-place.denied-note')}
          mode={isLightTheme ? 'light' : 'dark'}
        />
      </View>
    </DetailShell>
  )
}
