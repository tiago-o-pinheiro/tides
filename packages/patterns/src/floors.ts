import { clearsEffectFloor } from '@tides/awareness-engine'
import type { TestKind } from './manifest'

export const FLOORS = {
  rho: 0.4,
  epsilonSq: 0.09,
  r2: 0.09,
  lunarRho: 0.4,
  lunarEpsilonSq: 0.16,
  lunarR2: 0.16,
} as const

export type PatternFloors = { readonly [K in keyof typeof FLOORS]: number }

export const effectFloor = (
  testKind: TestKind,
  lunar: boolean,
  floors: PatternFloors = FLOORS,
): number => {
  if (testKind === 'spearman') return lunar ? floors.lunarRho : floors.rho
  if (testKind === 'oneway') return lunar ? floors.lunarEpsilonSq : floors.epsilonSq
  return lunar ? floors.lunarR2 : floors.r2
}

export const clearsFloor = (
  testKind: TestKind,
  lunar: boolean,
  effect: number,
  floors: PatternFloors = FLOORS,
): boolean => clearsEffectFloor(testKind, effect, effectFloor(testKind, lunar, floors))
