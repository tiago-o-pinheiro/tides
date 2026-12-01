import { View } from 'react-native'
import { type Models } from '@tides/models'
import { ChipGroup, LabelChip } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../../language'
import { stylesFor } from './styles'

const KIND_TITLE_KEY = {
  person: 'day.labels.kind.person',
  place: 'day.labels.kind.place',
} as const

type ThemeChipsGroup = {
  kind: 'person' | 'place'
  labels: readonly { label: Models.LabelSummary; word: string }[]
}

type ThemeChipsProps = {
  groups: readonly ThemeChipsGroup[]
  onOpenLabel: (label: Models.LabelSummary) => void
}

export const ThemeChips = ({ groups, onOpenLabel }: ThemeChipsProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()

  return (
    <View style={styles.groups}>
      {groups.map(({ kind, labels }) => (
        <ChipGroup key={kind} kind={kind} label={t(KIND_TITLE_KEY[kind])}>
          {labels.map(({ label, word }) => (
            <LabelChip
              key={label.labelId}
              kind={kind}
              kindLabel={t(KIND_TITLE_KEY[kind])}
              label={word}
              onPress={() => onOpenLabel(label)}
            />
          ))}
        </ChipGroup>
      ))}
    </View>
  )
}
