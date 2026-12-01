import type { ResolvedPlace } from '../../../lib/resolve-today-place'

type CapsuleContents = {
  moodWord: string
  place: ResolvedPlace | null
  placePending?: boolean
  askPlace?: (() => void) | undefined
}

type CapsuleHalves = {
  holdsMoodHalf: boolean
  holdsPlaceHalf: boolean
}

export const capsuleHalvesOf = ({
  moodWord,
  place,
  placePending = false,
  askPlace,
}: CapsuleContents): CapsuleHalves => ({
  holdsMoodHalf: moodWord.trim().length > 0,
  holdsPlaceHalf: place !== null || askPlace !== undefined || placePending,
})

export const capsuleHoldsAnything = (contents: CapsuleContents): boolean => {
  const { holdsMoodHalf, holdsPlaceHalf } = capsuleHalvesOf(contents)
  return holdsMoodHalf || holdsPlaceHalf
}
