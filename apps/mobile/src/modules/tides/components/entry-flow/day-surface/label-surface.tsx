import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ScrollEdgeMask } from '@tides/ui'
import { sizes, spacing } from '@tides/styleguide'
import { statusBarEdgeBand } from '../../../lib/scroll-edge-bands'
import { useScrollOffset } from '../../../you/hooks/use-scroll-offset'
import { LabelPage } from '../../label-page'
import { PageBackPill } from '../../page-back-pill'
import { PageChromeRow } from '../../page-chrome-row'
import { styles } from '../compose-flow/styles'

type LabelSurfaceProps = {
  labelId: string
  backLabel: string
  onBack: () => void
  onOpenDay: (entryId: string) => void
}

export const LabelSurface = ({ labelId, backLabel, onBack, onOpenDay }: LabelSurfaceProps) => {
  const insets = useSafeAreaInsets()
  const { scrollY, handleScroll } = useScrollOffset()
  return (
    <View style={styles.flow}>
      <ScrollEdgeMask {...statusBarEdgeBand(insets.top)} scrollY={scrollY} everyScheme>
        <LabelPage
          labelId={labelId}
          onBack={onBack}
          onOpenDay={onOpenDay}
          topInset={insets.top + sizes.composer.topBar}
          bottomInset={insets.bottom + spacing[14]}
          withBackAction={false}
          onScroll={handleScroll}
        />
      </ScrollEdgeMask>
      <PageChromeRow>
        <PageBackPill label={backLabel} onPress={onBack} />
      </PageChromeRow>
    </View>
  )
}
