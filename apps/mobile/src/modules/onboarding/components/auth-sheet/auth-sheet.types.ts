import { type ReactNode } from 'react'
import { type useReadingFadesMulti } from '../../../../common/components/popup-scaffold/hooks/use-reading-fades-multi'

export type AuthSheetLineFade = Pick<
  ReturnType<typeof useReadingFadesMulti>,
  'lines' | 'geometry' | 'bandLineHeight' | 'handleBlockLayout' | 'handleTextLayout'
> & { fadesPerLine: boolean }

export type AuthSheetLineBody = {
  bandBlockId: string
  render: (fade: AuthSheetLineFade) => ReactNode
}
