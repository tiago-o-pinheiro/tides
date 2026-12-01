import { StyleSheet, View } from 'react-native'
import { RowChevron, PlateGroup, PlateRow, SectionHeader } from '@tides/ui'
import { radius, sizes, spacing } from '@tides/styleguide'
import { byScheme, useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../../language'
import { NatalWheel, type NatalWheelModel } from '../natal-wheel'

const tileStylesFor = byScheme((colors) =>
  StyleSheet.create({
    root: {
      gap: spacing[3],
    },
    tile: {
      width: sizes.you.essayTile,
      height: sizes.you.essayTile,
      borderRadius: radius.lg,
      backgroundColor: colors.surface.chip,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
)

type NatalRowProps = {
  model: NatalWheelModel
  onPress: () => void
}

export const NatalRow = ({ model, onPress }: NatalRowProps) => {
  const { scheme } = useTheme()
  const tileStyles = tileStylesFor(scheme)
  const t = useTranslate()

  return (
    <View style={tileStyles.root}>
      <SectionHeader title={t('tu.natal.eyebrow')} />
      <PlateGroup>
        <PlateRow
          label={t('you.natal.row')}
          accessibilityHint={t('you.natal.door.a11y')}
          onPress={onPress}
          leading={
            <View style={tileStyles.tile}>
              <NatalWheel model={model} size={sizes.you.essayTile} variant="mini" />
            </View>
          }
          trailing={<RowChevron />}
        />
      </PlateGroup>
    </View>
  )
}
