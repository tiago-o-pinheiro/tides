import { View } from 'react-native'
import { sizes } from '@tides/styleguide'
import { ChromeGlyph } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import type { RelationConnector as RelationConnectorKind } from '../../lib/relation-slot'
import { stylesFor } from './styles'

type RelationConnectorProps = {
  kind: Exclude<RelationConnectorKind, null>
}

export const RelationConnector = ({ kind }: RelationConnectorProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)

  return (
    <View
      style={styles.circle}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
    >
      {kind === 'down' ? (
        <View style={styles.down}>
          <ChromeGlyph name="open" size={sizes.relationConnector.glyph} color={colors.text.secondary} />
        </View>
      ) : (
        <View style={styles.join} />
      )}
    </View>
  )
}
