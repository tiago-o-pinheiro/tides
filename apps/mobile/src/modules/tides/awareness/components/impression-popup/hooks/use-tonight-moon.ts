import { useState } from 'react'
import { getSky, type MoonPhase } from '@tides/astro'

const readTonightMoon = (): MoonPhase | null => {
  const sky = getSky(new Date())
  return sky.degraded === true ? null : sky.moonPhase
}

export const useTonightMoon = (): MoonPhase | null => {
  const [tonightMoon] = useState(readTonightMoon)
  return tonightMoon
}
