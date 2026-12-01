import { sizes } from '@tides/styleguide'
import { resolveFooterClearance } from './resolve-footer-clearance'
import { resolveFooterSeat } from './resolve-footer-seat'

// The floor keeps the centre block clear of the footer from the very first
// frame, before onLayout has reported anything; the measured height takes over
// once the footer has grown past it under a large font scale. The floor is a
// resting device — once the keyboard has lifted the composition, the footer's
// own measured height is the whole requirement, and holding the floor there
// would leave a field of dead canvas above the commit.
export const resolveFooterReserve = (
  measuredFooterHeight: number,
  keyboardLift = 0,
): number => {
  const required =
    measuredFooterHeight +
    resolveFooterSeat(keyboardLift) +
    resolveFooterClearance(keyboardLift)
  const floorApplies = keyboardLift === 0 || measuredFooterHeight === 0

  return floorApplies ? Math.max(sizes.onboardingFooterReserveFloor, required) : required
}
