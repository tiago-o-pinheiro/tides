import type { CadencePolicy, SurfacingPolicy } from '@tides/awareness-engine'

export const AWARENESS_SURFACING_POLICY: SurfacingPolicy = {
  minLevel: 'moderate',
  minHeldDays: { shift: 14 },
}

export const CADENCE_POLICY: CadencePolicy = {
  echoesCard: { showsBeforeRest: 3, restDays: 14 },
}
