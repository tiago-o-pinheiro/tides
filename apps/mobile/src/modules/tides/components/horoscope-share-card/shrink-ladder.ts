export type ShrinkLadderState = {
  readonly stepIndex: number
  readonly passCount: number
  readonly settled: boolean
}

export const SHRINK_LADDER_INITIAL_STATE: ShrinkLadderState = {
  stepIndex: 0,
  passCount: 0,
  settled: false,
}

export const MAX_SHRINK_MEASUREMENT_PASSES = 2

export const advanceShrinkLadder = (
  state: ShrinkLadderState,
  measuredLines: number,
  stepCount: number,
  targetLines: number,
): ShrinkLadderState => {
  if (state.settled) return state

  const passCount = state.passCount + 1
  const fits = measuredLines <= targetLines
  const hasSmallerStep = state.stepIndex < stepCount - 1

  if (fits || !hasSmallerStep) {
    return { stepIndex: state.stepIndex, passCount, settled: true }
  }

  if (passCount >= MAX_SHRINK_MEASUREMENT_PASSES) {
    return { stepIndex: state.stepIndex + 1, passCount, settled: true }
  }

  return { stepIndex: state.stepIndex + 1, passCount, settled: false }
}
