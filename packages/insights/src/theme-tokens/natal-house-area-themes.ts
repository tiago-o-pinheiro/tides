import type { HouseNumber } from '../types'
import { houseAreaThemes } from './house-area-themes'
import type { HouseAreaTheme } from './types'

// Natal placements describe a fixed life domain, while houseAreaThemes is
// written for the daily/transit register. Keep the reviewed shared vocabulary
// and override only the phrases whose time register or native voice differs.
export const natalHouseAreaThemes: Record<HouseNumber, HouseAreaTheme> = {
  ...houseAreaThemes,
  1: {
    area: {
      en: 'how you present yourself to others',
      es: 'cómo te presentas, cómo el mundo sale a tu encuentro',
      'pt-br': "como você se apresenta aos outros",
    },
  },
  4: {
    area: {
      ...houseAreaThemes[4].area,
      es: 'el hogar, las raíces, lo que te sostiene',
    },
  },
  7: {
    area: {
      ...houseAreaThemes[7].area,
      'pt-br': "suas relações próximas e o que aprende com elas",
    },
  },
  9: {
    area: {
      ...houseAreaThemes[9].area,
      'pt-br': "suas ideias, crenças e vontade de aprender",
    },
  },
  10: {
    area: {
      ...houseAreaThemes[10].area,
      es: 'tu faceta pública, el papel desde el que te ven',
    },
  },
  11: {
    area: {
      ...houseAreaThemes[11].area,
      es: 'las amistades, el círculo amplio, aquello hacia lo que orientas tus esperanzas',
    },
  },
  12: {
    area: {
      ...houseAreaThemes[12].area,
      'pt-br': "o descanso, os sonhos e sua vida interior",
    },
  },
}
