export type SelectTopSlotInput = {
  isPremium: boolean
  horoscopeStatus: 'pending' | 'ready' | 'absent'
  glimpseActive: boolean
  layerOn: boolean
}

export type TopSlotKind = 'reading' | 'pending' | 'invitation' | 'none'

/**
 * The reading now opens the page, so a reading that arrives after the page has
 * assembled would push the moon hero down: `pending` holds the slot at the
 * same height until it lands. `horoscopeStatus` already encodes layer-off, no
 * birth data, a failed fetch and a degraded dispatch as `absent`, so a page
 * with no reading mounts nothing at all.
 */
export const selectTopSlot = ({
  isPremium,
  horoscopeStatus,
  glimpseActive,
  layerOn,
}: SelectTopSlotInput): TopSlotKind => {
  if (glimpseActive) return 'reading'
  if (isPremium) {
    if (horoscopeStatus === 'ready') return 'reading'
    return horoscopeStatus === 'pending' ? 'pending' : 'none'
  }
  return layerOn ? 'invitation' : 'none'
}
