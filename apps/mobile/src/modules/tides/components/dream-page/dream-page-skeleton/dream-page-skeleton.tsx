import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { sizes, spacing, typography } from '@tides/styleguide'
import { Skeleton, SkeletonLine, SkeletonText } from '@tides/ui'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../language'
import { PageBackPill } from '../../page-back-pill'
import { PageChromeRow } from '../../page-chrome-row'
import { styles } from './styles'

type DreamPageSkeletonProps = {
  backLabel: string
  onBack: () => void
}

const TITLE_CEILING = sizes.fontScaleCeiling.title
const EYEBROW_CEILING = sizes.fontScaleCeiling.eyebrow
const BODY_CEILING = sizes.fontScaleCeiling.body

export const DreamPageSkeleton = ({ backLabel, onBack }: DreamPageSkeletonProps) => {
  const t = useTranslate()
  const insets = useSafeAreaInsets()
  const dateLineHeight = useCappedLineHeight(typography.eyebrowDate.lineHeight, EYEBROW_CEILING)
  const titleLineHeight = useCappedLineHeight(typography.title2.lineHeight, TITLE_CEILING)
  const wordLineHeight = useCappedLineHeight(typography.journeyMoodWord.lineHeight, TITLE_CEILING)
  const textLineHeight = useCappedLineHeight(typography.reading.lineHeight, BODY_CEILING)

  return (
    <View style={styles.root}>
      <PageChromeRow>
        <PageBackPill label={backLabel} onPress={onBack} />
      </PageChromeRow>
      <View style={[styles.content, { paddingTop: insets.top + sizes.composer.topBar + spacing[4] }]}>
        <Skeleton accessibilityLabel={t('dream.loading')}>
          <SkeletonLine lineHeight={dateLineHeight} width={sizes.skeleton.dateWidth} />
          <View style={styles.title}>
            <SkeletonLine lineHeight={titleLineHeight} width={sizes.skeleton.titleWidth} />
          </View>
          <View style={styles.word}>
            <SkeletonLine lineHeight={wordLineHeight} width={sizes.skeleton.moodWidth} />
          </View>
          <View style={styles.text}>
            <SkeletonText lines={sizes.skeleton.dreamLines} lineHeight={textLineHeight} />
          </View>
        </Skeleton>
      </View>
    </View>
  )
}
