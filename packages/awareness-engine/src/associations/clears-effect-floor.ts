import type { AssociationTestKind } from './types'

export const clearsEffectFloor = (testKind: AssociationTestKind, effect: number, floor: number): boolean =>
  testKind === 'spearman' ? Math.abs(effect) >= floor : effect >= floor
