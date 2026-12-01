import { useCallback } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { layout, spacing, typography } from '@tides/styleguide'
import { usePressFade } from '../../../../../common/hooks/use-press-fade'
import {
  type GeoResult,
  type UseBirthPlacePickerReturn,
} from '../../hooks/use-birth-place-picker'
import {
  useOnbTheme,
  type OnbMode,
} from '../../../../onboarding/components/onboarding.theme'
import { FormField } from '../../../../../common/components'
import { LocationSelectedPill } from '../../../../onboarding/components/location-selected-pill'
import { LocationGlyph } from '../location-glyph'
import { Button } from '@tides/ui'


export type PlaceSearchProps = {
  picker: UseBirthPlacePickerReturn
  primaryLabel: string
  searchLabel: string
  searchPlaceholder: string
  deniedNote: string
  acknowledging?: boolean
  mode?: OnbMode
}

export const PlaceSearch = ({
  picker,
  primaryLabel,
  searchLabel,
  searchPlaceholder,
  deniedNote,
  acknowledging = false,
  mode = 'dark',
}: PlaceSearchProps) => {
  const th = useOnbTheme(mode)

  const settled = picker.phase === 'selected'
  const searching = picker.phase === 'expanded'
  const denied = picker.phase === 'denied'

  const handleUseLocation = useCallback(() => {
    void picker.useDeviceLocation()
  }, [picker])

  const handleOpenSearch = useCallback(() => {
    picker.setQuery('')
    picker.expandSearch()
  }, [picker])

  const handlePickResult = useCallback(
    (result: GeoResult) => {
      picker.pickResult(result)
    },
    [picker],
  )

  return (
    <View style={styles.cluster}>
      {denied ? (
        <Text
          style={[
            typography.label,
            styles.deniedNote,
            { color: th.inkSecondary },
          ]}
        >
          {deniedNote}
        </Text>
      ) : null}

      <Button
        label={primaryLabel}
        onPress={handleUseLocation}
        leadingGlyph={<LocationGlyph mode={mode} primary />}
      />

      {!settled && !searching ? (
        <View style={styles.secondaryGap}>
          <Button
            variant="secondary"
            label={searchLabel}
            onPress={handleOpenSearch}
          />
        </View>
      ) : null}

      {searching ? (
        <View style={styles.secondaryGap}>
          <View style={styles.fieldWrap}>
            <FormField
              mode={mode}
              align="left"
              autoFocus
              value={picker.query}
              onChangeText={picker.setQuery}
              placeholder={searchPlaceholder}
              accessibilityLabel={searchLabel}
              autoCorrect={false}
              autoCapitalize="words"
              returnKeyType="search"
            />
          </View>
          {picker.results.length > 0 ? (
            <View style={[styles.results, { borderTopColor: th.hairline }]}>
              {picker.results.map((r, i) => (
                <ResultRow
                  key={`${r.city}-${r.lat}-${r.lng}-${i}`}
                  mode={mode}
                  city={r.city}
                  country={r.country}
                  admin1={r.admin1}
                  onPress={() => handlePickResult(r)}
                />
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      {settled && picker.selected ? (
        <View style={styles.secondaryGap}>
          <LocationSelectedPill
            mode={mode}
            city={picker.selected.city}
            country={picker.selected.country}
            onPress={handleOpenSearch}
            acknowledging={acknowledging}
          />
        </View>
      ) : null}
    </View>
  )
}


type ResultRowProps = {
  mode: OnbMode
  city: string
  country: string
  admin1: string | null
  onPress: () => void
}

const ResultRow = ({
  mode,
  city,
  country,
  admin1,
  onPress,
}: ResultRowProps) => {
  const th = useOnbTheme(mode)
  const { contentStyle, handlePressIn, handlePressOut } = usePressFade()
  const secondary = admin1
    ? `${admin1}${country ? `, ${country}` : ''}`
    : country
  return (
    <Animated.View style={contentStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${city}${secondary ? `, ${secondary}` : ''}`}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.resultRow, { borderBottomColor: th.hairline }]}
      >
        <Text style={[typography.action, { color: th.ink }]}>{city}</Text>
        {secondary ? (
          <Text
            style={[
              typography.label,
              styles.resultMeta,
              { color: th.inkTertiary },
            ]}
          >
            {secondary}
          </Text>
        ) : null}
      </Pressable>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  cluster: {
    alignSelf: 'stretch',
    paddingHorizontal: layout.screenGutter,
  },
  deniedNote: {
    textAlign: 'center',
    marginBottom: spacing[5],
    paddingHorizontal: spacing[5],
  },
  secondaryGap: {
    marginTop: spacing[3],
  },
  fieldWrap: { width: '100%' },
  results: {
    marginTop: spacing[3],
    borderTopWidth: 1,
  },
  resultRow: {
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[5],
    minHeight: 56,
    borderBottomWidth: 1,
    justifyContent: 'center',
  },
  resultMeta: { marginTop: 2 },
})
