import { useState } from 'react'

export type EntryFace = 'moment' | 'day'

type UseEntryFaceArgs = {
  open: boolean
  opensOnDay?: boolean
}

export const useEntryFace = ({ open, opensOnDay = false }: UseEntryFaceArgs) => {
  const restingFace: EntryFace = opensOnDay ? 'day' : 'moment'
  const [face, setFace] = useState<EntryFace>(restingFace)
  const [wasOpen, setWasOpen] = useState(open)
  const [openCount, setOpenCount] = useState(open ? 1 : 0)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setFace(restingFace)
      setOpenCount((count) => count + 1)
    }
  }

  return { face, setFace, restingFace, openCount } as const
}
