import { type ReactNode } from 'react'
import { View } from 'react-native'
import { MiniLabel } from '../mini-label'
import type { LabelKind } from '../label-chip'
import { styles } from './styles'

type ChipGroupProps = {
  kind: LabelKind
  label: string
  children: ReactNode
}

export const ChipGroup = ({ kind, label, children }: ChipGroupProps) => (
  <View>
    <MiniLabel kind={kind} label={label} />
    <View style={styles.chips}>{children}</View>
  </View>
)
