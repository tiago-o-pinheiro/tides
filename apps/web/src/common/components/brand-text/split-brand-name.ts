import { APP_NAME } from '@/core/constants'

export type BrandSegment = { text: string; isBrand: boolean }

export const splitBrandName = (text: string): BrandSegment[] =>
  text
    .split(APP_NAME)
    .flatMap((part, index): BrandSegment[] =>
      index === 0
        ? [{ text: part, isBrand: false }]
        : [{ text: APP_NAME, isBrand: true }, { text: part, isBrand: false }],
    )
    .filter((segment) => segment.text.length > 0)
