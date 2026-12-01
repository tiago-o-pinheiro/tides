export type AssociationTestKind = 'spearman' | 'oneway' | 'circular'

export type AssociationDirection = 'higher' | 'lower'

export interface AssociationRow {
  readonly key: string
  readonly value: number | string
  readonly outcome: number
}

export interface AssociationTest {
  readonly id: string
  readonly testKind: AssociationTestKind
  readonly rows: readonly AssociationRow[]
  readonly minRows: number
  readonly floor: number
  readonly seasonControl: boolean
  readonly group: string | null
  readonly referenceCell?: string
  readonly peakLabel?: (angle: number) => string
}

export interface AssociationGates {
  readonly cellMinN: number
  readonly minCells: number
  readonly replicationMinHalfN: number
}

export interface DetectAssociationsInput {
  readonly tests: readonly AssociationTest[]
  readonly seed: string
  readonly splitKey: string
  readonly gates: AssociationGates
  readonly resamples?: number
  readonly fdrQ?: number
}
