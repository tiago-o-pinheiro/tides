const NOTE_CAP_SIGNAL_SHARE = 0.9

export const noteCapSignalThreshold = (limit: number): number =>
  Math.round(limit * NOTE_CAP_SIGNAL_SHARE)
