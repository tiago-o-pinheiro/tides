import * as SecureStore from 'expo-secure-store'

export const ASTROLOGY_OFFER_KEY = 'tides.astrology-offer'
export type AstrologyOfferState = 'shown' | 'dismissed'

let claimed = false
let pending: Promise<boolean> | null = null
let writes: Promise<void> = Promise.resolve()

export const recordAstrologyOffer = async (state: AstrologyOfferState): Promise<void> => {
  claimed = true
  const write = writes.catch(() => {}).then(async () => {
    if (state === 'shown' && await SecureStore.getItemAsync(ASTROLOGY_OFFER_KEY) === 'dismissed') return
    await SecureStore.setItemAsync(ASTROLOGY_OFFER_KEY, state)
  })
  writes = write
  await write
}

export const claimAstrologyOffer = (): Promise<boolean> => {
  if (claimed) return Promise.resolve(false)
  if (pending) return pending.then(() => false)
  pending = (async () => {
    try {
      const stored = await SecureStore.getItemAsync(ASTROLOGY_OFFER_KEY)
      if (claimed || stored !== null) {
        claimed = true
        return false
      }
      await recordAstrologyOffer('shown')
      return true
    } catch {
      claimed = true
      return false
    } finally {
      pending = null
    }
  })()
  return pending
}
