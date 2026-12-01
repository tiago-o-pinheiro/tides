const pending = new Set<Promise<void>>()
let admissionsClosed = false

export const closeVoiceAdmissions = (): void => {
  admissionsClosed = true
}

export const reopenVoiceAdmissions = (): void => {
  admissionsClosed = false
}

export const voiceAdmissionsClosed = (): boolean => admissionsClosed

export const trackVoiceSettlement = (work: Promise<void>): void => {
  const tracked = work.catch(() => undefined).finally(() => pending.delete(tracked))
  pending.add(tracked)
}

export const pendingVoiceSettlements = (): number => pending.size

export const drainVoiceSettlements = async (): Promise<void> => {
  while (pending.size > 0) await Promise.all([...pending])
}
