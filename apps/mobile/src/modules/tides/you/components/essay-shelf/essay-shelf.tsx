import { useRef } from 'react'
import { View } from 'react-native'
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { ChromeGlyph, RowChevron, PlateGroup, PlateRow, SectionHeader } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../../language'
import { useEssayActions } from '../../hooks/use-essay-actions'
import { useEssayCards } from '../../hooks/use-essay-cards'
import { useEssayStates } from '../../hooks/use-essay-states'
import { useEssays } from '../../hooks/use-essays'
import { findEssayState } from '../../lib/essay-state-transitions'
import { readingMinutes } from '../../lib/reading-minutes'
import { EssaySheet } from '../essay-sheet'
import { EssayDeclineLine } from './essay-decline-line'
import { useDeclineUndo } from './hooks/use-decline-undo'
import { useEssaySheet } from './hooks/use-essay-sheet'
import { useEssayShelfMotion } from './hooks/use-essay-shelf-motion'
import { styles, tileStylesFor } from './styles'

type EssayShelfProps = {
  safetyActive: boolean
}

type EssayRowProps = {
  essay: Models.Essay
  isKept: boolean
  onPress: () => void
}

const EssayRow = ({ essay, isKept, onPress }: EssayRowProps) => {
  const t = useTranslate()
  const { scheme, colors } = useTheme()
  const tileStyles = tileStylesFor(scheme)
  const minutes = readingMinutes(essay.body)
  const reading =
    minutes === 1
      ? t('you.essay.minutes.one')
      : t('you.essay.minutes', { count: String(minutes) })

  return (
    <PlateRow
      leading={
        <View style={tileStyles.tile}>
          <ChromeGlyph name="letter" size={20} color={colors.text.secondary} />
        </View>
      }
      label={essay.title}
      labelRole="title"
      sub={isKept ? `${reading} · ${t('you.essay.kept')}` : reading}
      trailing={<RowChevron />}
      onPress={onPress}
    />
  )
}

export const EssayShelf = ({ safetyActive }: EssayShelfProps) => {
  const t = useTranslate()
  const { essays } = useEssays()
  const { states } = useEssayStates()
  const cards = useEssayCards(safetyActive)
  const actions = useEssayActions()
  const sheet = useEssaySheet()
  const undo = useDeclineUndo()
  const motion = useEssayShelfMotion()
  const startedReady = useRef(cards.isReady).current

  const sheetEssay = essays.find((essay) => essay.id === sheet.essayId) ?? null
  const sheetState = sheetEssay === null ? null : findEssayState(states, sheetEssay.id)
  const { plate, kept } = cards
  const undoId = undo.undoableEssayId
  const undoLineShown = undoId !== null && findEssayState(states, undoId)?.dismissedAt != null
  const isBlockShown = essays.length > 0 && (plate !== null || kept.length > 0 || undoLineShown)

  const handleDecline = (essayId: string): void => {
    sheet.close()
    undo.begin(essayId)
    void actions.decline(essayId)
  }

  const handleRestore = (essayId: string): void => {
    undo.clear()
    void actions.restore(essayId)
  }

  return (
    <>
      <LayoutAnimationConfig skipEntering={startedReady}>
        {isBlockShown ? (
          <View style={styles.block}>
            <SectionHeader title={t('you.section.essays.title')} />

            <PlateGroup>
              {undoLineShown && undoId !== null ? (
                <Animated.View key="decline-line" {...motion.line}>
                  <EssayDeclineLine
                    onRestore={() => handleRestore(undoId)}
                    onExpire={undo.clear}
                  />
                </Animated.View>
              ) : plate !== null ? (
                <Animated.View key={plate.id} {...motion.plate}>
                  <EssayRow
                    essay={plate}
                    isKept={false}
                    onPress={() => sheet.open(plate.id)}
                  />
                </Animated.View>
              ) : null}

              {kept.map((essay) => (
                <Animated.View key={essay.id} {...motion.kept}>
                  <EssayRow essay={essay} isKept onPress={() => sheet.open(essay.id)} />
                </Animated.View>
              ))}
            </PlateGroup>
          </View>
        ) : null}
      </LayoutAnimationConfig>

      {sheetEssay === null ? null : (
        <EssaySheet
          essay={sheetEssay}
          visible={sheet.visible}
          isKept={sheetState?.pinnedAt != null}
          keptFull={cards.keptFull}
          onClose={sheet.close}
          onKeep={() => void actions.keep(sheetEssay.id)}
          onUnkeep={() => void actions.unkeep(sheetEssay.id)}
          onDecline={() => handleDecline(sheetEssay.id)}
        />
      )}
    </>
  )
}
