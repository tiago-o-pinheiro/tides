import { describe, expect, it } from 'vitest'
import {
  SHRINK_LADDER_INITIAL_STATE,
  advanceShrinkLadder,
} from './shrink-ladder'

const STEP_COUNT = 3

describe('[advanceShrinkLadder]', () => {
  it('Given the first measurement already fits the target, should settle at the initial step after one pass', () => {
    const next = advanceShrinkLadder(SHRINK_LADDER_INITIAL_STATE, 3, STEP_COUNT, 3)
    expect(next).toEqual({ stepIndex: 0, passCount: 1, settled: true })
  })

  it('Given the first measurement overflows and a smaller step exists, should step down once without settling', () => {
    const next = advanceShrinkLadder(SHRINK_LADDER_INITIAL_STATE, 5, STEP_COUNT, 3)
    expect(next).toEqual({ stepIndex: 1, passCount: 1, settled: false })
  })

  it('Given the second measurement fits after one step-down, should settle at that step without reaching a third size', () => {
    const afterFirstPass = advanceShrinkLadder(SHRINK_LADDER_INITIAL_STATE, 5, STEP_COUNT, 3)
    const afterSecondPass = advanceShrinkLadder(afterFirstPass, 3, STEP_COUNT, 3)
    expect(afterSecondPass).toEqual({ stepIndex: 1, passCount: 2, settled: true })
  })

  it('Given the second measurement still overflows, should step to the third size and settle immediately — no third measurement pass', () => {
    const afterFirstPass = advanceShrinkLadder(SHRINK_LADDER_INITIAL_STATE, 12, STEP_COUNT, 10)
    const afterSecondPass = advanceShrinkLadder(afterFirstPass, 12, STEP_COUNT, 10)
    expect(afterSecondPass).toEqual({ stepIndex: 2, passCount: 2, settled: true })
  })

  it('Given an already-settled state, should be a no-op regardless of what is measured — proving the ladder cannot loop past two passes', () => {
    const settled = advanceShrinkLadder(SHRINK_LADDER_INITIAL_STATE, 12, STEP_COUNT, 10)
    const afterSecondPass = advanceShrinkLadder(settled, 12, STEP_COUNT, 10)
    const thirdCall = advanceShrinkLadder(afterSecondPass, 99, STEP_COUNT, 10)
    expect(thirdCall).toBe(afterSecondPass)
  })

  it('Given the state is already at the last step, should settle on the first overflowing pass rather than attempting to step further', () => {
    const atLastStep = { stepIndex: 2, passCount: 0, settled: false }
    const next = advanceShrinkLadder(atLastStep, 20, STEP_COUNT, 10)
    expect(next).toEqual({ stepIndex: 2, passCount: 1, settled: true })
  })

  it('Given a single-step ladder, should settle on the first pass even when the content overflows', () => {
    const next = advanceShrinkLadder(SHRINK_LADDER_INITIAL_STATE, 99, 1, 3)
    expect(next).toEqual({ stepIndex: 0, passCount: 1, settled: true })
  })
})
