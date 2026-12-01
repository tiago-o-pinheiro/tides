import { createContext } from 'react'
import type { HazeClearanceRegistry } from './lib/haze-clearance-registry'

export const HazeClearanceContext = createContext<HazeClearanceRegistry | null>(null)
