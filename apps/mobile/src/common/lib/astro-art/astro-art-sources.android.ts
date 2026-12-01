import cielo from '../../../../assets/images/astro/cielo.webp'
import cieloSemana1 from '../../../../assets/images/astro/cielo-semana-1.webp'
import cieloSemana2 from '../../../../assets/images/astro/cielo-semana-2.webp'
import cieloSemana3 from '../../../../assets/images/astro/cielo-semana-3.webp'
import cieloSemana4 from '../../../../assets/images/astro/cielo-semana-4.webp'
import natal from '../../../../assets/images/astro/natal.webp'
import oferta from '../../../../assets/images/astro/oferta.webp'

import type { AstroArtSet } from './astro-art.types'

export const ASTRO_ART: AstroArtSet = {
  available: true,
  sources: {
    cielo,
    natal,
    oferta,
    'cielo-semana-1': cieloSemana1,
    'cielo-semana-2': cieloSemana2,
    'cielo-semana-3': cieloSemana3,
    'cielo-semana-4': cieloSemana4,
  },
}
