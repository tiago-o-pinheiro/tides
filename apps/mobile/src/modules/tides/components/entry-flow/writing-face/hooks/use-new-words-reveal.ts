import { useRef, type RefObject } from 'react'
import { type LayoutChangeEvent, type ScrollView, type TextInput } from 'react-native'
import { restsOnJoin, type JoinedPage } from '../../../../lib/same-day-join'

type UseNewWordsRevealArgs = {
  scrollRef: RefObject<ScrollView | null>
  inputRef: RefObject<TextInput | null>
  note: string
  joined: JoinedPage | null
  blankLineHeight: number
  fadeHeight: number
}

export const useNewWordsReveal = ({
  scrollRef,
  inputRef,
  note,
  joined,
  blankLineHeight,
  fadeHeight,
}: UseNewWordsRevealArgs) => {
  const pageTop = useRef<number | null>(null)
  const savedHeight = useRef<number | null>(null)
  const landedOn = useRef<JoinedPage | null>(null)
  const resting = restsOnJoin(note, joined)

  const land = () => {
    if (!joined || !resting || landedOn.current === joined || pageTop.current === null) return
    const savedWordsHeight = joined.broughtFrom === 0 ? 0 : savedHeight.current
    if (savedWordsHeight === null) return
    landedOn.current = joined
    const blankLine = joined.broughtFrom === 0 ? 0 : blankLineHeight
    scrollRef.current?.scrollTo({ y: Math.max(0, pageTop.current + savedWordsHeight + blankLine - fadeHeight), animated: false })
    inputRef.current?.setSelection(joined.note.length, joined.note.length)
  }

  const handlePageLayout = (event: LayoutChangeEvent) => {
    pageTop.current = event.nativeEvent.layout.y
    land()
  }

  const handleSavedWordsLayout = (event: LayoutChangeEvent) => {
    savedHeight.current = event.nativeEvent.layout.height
    land()
  }

  const savedWords = resting && joined && joined.broughtFrom > 0 ? joined.note.slice(0, joined.broughtFrom).trimEnd() : null

  return { savedWords, handlePageLayout, handleSavedWordsLayout } as const
}
