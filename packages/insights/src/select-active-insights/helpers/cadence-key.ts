export const buildCadenceKey = (
  eventKey: string,
  templateId: string,
  phase: string | null,
): string => `${eventKey}::${templateId}::${phase ?? '_'}`

// 14-day cooldown — charter §2d.
const COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000

// True when a (eventKey, templateId, phase) tuple was surfaced within the
// last 14 days. The resolver drops the candidate row when this returns true.
export const isInCooldown = (
  candidate: { eventKey: string; templateId: string; phase: string | null },
  now: Date,
  recentSurfaces: ReadonlyArray<{
    eventKey: string
    templateId: string
    phase: string | null
    at: Date
  }>,
): boolean => {
  const nowMs = now.getTime()
  for (const surface of recentSurfaces) {
    if (surface.eventKey !== candidate.eventKey) continue
    if (surface.templateId !== candidate.templateId) continue
    if (surface.phase !== candidate.phase) continue
    const elapsed = nowMs - surface.at.getTime()
    if (elapsed >= 0 && elapsed < COOLDOWN_MS) return true
  }
  return false
}
