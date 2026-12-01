import type { HypothesisClaim, UserVerdict } from './types'

export const foldClaims = (claims: readonly HypothesisClaim[], key: string): UserVerdict => {
  const ordered = claims
    .filter((claim) => claim.hypothesisKey === key && Number.isFinite(Date.parse(claim.at)))
    .sort((a, b) => {
      const byTime = Date.parse(a.at) - Date.parse(b.at)
      if (byTime !== 0) return byTime
      if (a.id < b.id) return -1
      return a.id > b.id ? 1 : 0
    })
  const stack: HypothesisClaim[] = []
  for (const claim of ordered) {
    if (claim.verdict === 'undo') stack.pop()
    else stack.push(claim)
  }
  const top = stack[stack.length - 1]
  if (top === undefined || top.verdict === 'undo') return { verdict: 'none' }
  return { verdict: top.verdict, at: top.at, claimId: top.id }
}
