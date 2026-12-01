import { resolveFooterClearance } from './resolve-footer-clearance'

export const resolveScrollOcclusion = (
  contentReserve: number,
  keyboardLift = 0,
): number => Math.max(0, contentReserve - resolveFooterClearance(keyboardLift))
