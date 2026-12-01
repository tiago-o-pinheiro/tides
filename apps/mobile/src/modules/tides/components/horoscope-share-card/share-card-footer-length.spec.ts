import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'
import { shareCard } from '@tides/styleguide'
import { dictionaries, SUPPORTED_LOCALES } from '@tides/translations'
import { createTextWidth } from '../../lib/ttf-text-width'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

const FONT_PATH = createRequire(import.meta.url).resolve(
  '@expo-google-fonts/cormorant-garamond/CormorantGaramond_300Light_Italic.ttf',
)

const textWidthDp = createTextWidth(FONT_PATH)

const FOOTER_NOTE_FONT_SIZE = shareCard.type.footerNote.size
const FOOTER_NOTE_AVAILABLE_DP = shareCard.size.width - 2 * shareCard.spine

const FOOTER_NOTE_KEYS = [
  'notice.horoscope.card.ai-marker',
  'notice.horoscope.card.disclaimer',
] as const

describe('[share-card footer note] rendered width — the disclaimer is on the card, the AI marker is held in reserve off it (revision 2 §R2.3), and both must stay one line', () => {
  for (const locale of SUPPORTED_LOCALES) {
    for (const key of FOOTER_NOTE_KEYS) {
      it(`Given the ${locale} "${key}" line, should render on one line within ${FOOTER_NOTE_AVAILABLE_DP}dp at ${FOOTER_NOTE_FONT_SIZE}px`, () => {
        const text = dictionaries[locale][key]
        const width = textWidthDp(text, FOOTER_NOTE_FONT_SIZE)

        expect(width).toBeLessThanOrEqual(FOOTER_NOTE_AVAILABLE_DP)
      })
    }
  }
})
