import { View } from 'react-native'
import { PlaceSearch } from '../../../shared/components/place-search'
import { liveLocationInitial } from '../../lib'
import { DetailShell, DetailTitle } from '../detail-shell'
import { usePlaceCommit } from './hooks/use-place-commit'
import type { SettingsDetailContext } from './settings-detail.types'
import { useTheme } from '@tides/ui/theme'

export const LocationDetail = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { isLight: isLightTheme } = useTheme()
  const { t, user, language, rowSaveState, haze, onBack } = ctx
  const seed = liveLocationInitial(user?.locationLabel, user?.locationLat, user?.locationLng)
  const { picker } = usePlaceCommit({ kind: 'live', seed, language, rowSaveState, t, haze, onBack })

  return (
    <DetailShell
      crumb={t('you.sky.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle aside={t('you.sky.location.aside')}>
        {t('you.sky.location.label')}
      </DetailTitle>
      <View accessibilityLabel={t('you.sky.location.a11y')}>
        <PlaceSearch
          picker={picker}
          primaryLabel={t('onboarding.location.use-my-location')}
          searchLabel={t('onboarding.location.search-a-city')}
          searchPlaceholder={t('onboarding.location.search-placeholder')}
          deniedNote={t('onboarding.location.denied-note')}
          mode={isLightTheme ? 'light' : 'dark'}
        />
      </View>
    </DetailShell>
  )
}
