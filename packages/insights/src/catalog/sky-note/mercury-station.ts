import type { SkyNoteCopy } from './types'

export type MercuryStationDirection = 'rx' | 'direct'

export const mercuryStationCopy: Record<MercuryStationDirection, readonly SkyNoteCopy[]> = {
  rx: [
    {
      en: "Mercury turns retrograde in ${sign} today.",
      es: "Mercurio empieza a retrogradar en ${sign} hoy.",
      'pt-br': "Mercúrio começa a retrogradar em ${sign}.",
    },
    {
      en: "Mercury begins moving retrograde in ${sign}.",
      es: "Mercurio entra en fase retrógrada en ${sign}.",
      'pt-br': "Mercúrio fica retrógrado em ${sign} hoje.",
    },
  ],
  direct: [
    {
      en: "Mercury turns direct in ${sign} today.",
      es: "Mercurio deja de retrogradar en ${sign}.",
      'pt-br': "Mercúrio volta ao movimento direto em ${sign}.",
    },
    {
      en: "Mercury ends its retrograde in ${sign}.",
      es: "Mercurio retoma su curso directo en ${sign}.",
      'pt-br': "Mercúrio deixa de estar retrógrado em ${sign}.",
    },
  ],
}
