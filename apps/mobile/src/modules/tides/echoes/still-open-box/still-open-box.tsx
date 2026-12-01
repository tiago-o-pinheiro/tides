import { useState } from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { sizes } from '@tides/styleguide'
import { BoxRule, BoxHeader, ChromeGlyph, Plate } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../language'
import { useKeptThread } from '../../hooks/use-kept-thread'
import { type ResumingThread } from '../../lib/resuming-thread'
import { sectionMotion } from '../section-motion'
import { type SectionMotionProps } from '../section-motion.types'
import { StillOpenRow } from './still-open-row'
import { stylesFor } from './styles'

const MAX_VISIBLE_THREADS = 2

type StillOpenBoxProps = SectionMotionProps & {
  items: Models.OpenThread[]
  onResume: (thread: ResumingThread) => void
  active?: boolean
}

export const StillOpenBox = ({ items, onResume, active = true, entering, layout }: StillOpenBoxProps) => {
  const t = useTranslate()
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const kept = useKeptThread()
  const [dropped, setDropped] = useState<ReadonlySet<string>>(new Set())
  const [lettingGoId, setLettingGoId] = useState<string | null>(null)
  const visible = items.filter((item) => !dropped.has(item.sourceEntryId)).slice(0, MAX_VISIBLE_THREADS)
  if (visible.length === 0) return null

  return (
    <Animated.View {...sectionMotion({ entering, layout })}>
      <Plate>
        <View style={styles.body}>
          <BoxHeader
            title={t('echoes.open.title')}
            glyph={<ChromeGlyph name="thread" size={sizes.boxHeader.glyph} color={colors.text.secondary} />}
          />
          <View>
            {visible.map((item, index) => (
              <View key={item.sourceEntryId}>
                {index === 0 ? null : <BoxRule />}
                <StillOpenRow
                  item={item}
                  kept={kept}
                  lettingGoId={lettingGoId}
                  active={active}
                  onLetGoStart={setLettingGoId}
                  onResume={onResume}
                  onDropped={() => setDropped((current) => new Set([...current, item.sourceEntryId]))}
                />
              </View>
            ))}
          </View>
        </View>
      </Plate>
    </Animated.View>
  )
}
