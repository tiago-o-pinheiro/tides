import type { PatternCopyVariants } from './types'

export const moonPhaseCopy: PatternCopyVariants = {
  full: {
    title: {
      en: "More intensity near the full moon",
      es: 'más intensidad cerca de la luna llena',
      'pt-br': 'mais intensidade perto da lua cheia',
    },
    body: {
      en: "Some people have more intense feelings around the full moon. You may too.",
      es: 'Hay quien siente las emociones con más intensidad en los días cercanos a la luna llena. Puede que tú también.',
      'pt-br': 'Tem gente que sente mais intensidade perto da lua cheia. Pode ser que você seja uma dessas pessoas.',
    },
  },
  new: {
    title: {
      en: "More intensity near the new moon",
      es: 'más intensidad cerca de la luna nueva',
      'pt-br': 'mais intensidade perto da lua nova',
    },
    body: {
      en: "Some people have more intense feelings around the new moon. You may too.",
      es: 'Hay quien siente las emociones con más intensidad durante la luna nueva. Puede que tú también.',
      'pt-br': 'Tem gente que sente mais intensidade durante a lua nova. Pode ser que você seja uma dessas pessoas.',
    },
  },
  waxing: {
    title: {
      en: "More intensity as the moon grows",
      es: 'más intensidad mientras la luna crece',
      'pt-br': 'mais intensidade enquanto a lua cresce',
    },
    body: {
      en: "Some people have more intense feelings as the moon grows. You may too.",
      es: 'Hay quien siente las emociones con más intensidad mientras la luna crece hacia la luna llena. Puede que tú también.',
      'pt-br': 'Tem gente que sente mais intensidade enquanto a lua cresce. Pode ser que você seja uma dessas pessoas.',
    },
  },
  waning: {
    title: {
      en: "More intensity as the moon wanes",
      es: 'más intensidad mientras la luna mengua',
      'pt-br': 'mais intensidade enquanto a lua mingua',
    },
    body: {
      en: "Some people have more intense feelings as the moon wanes. You may too.",
      es: 'Hay quien siente las emociones con más intensidad mientras la luna mengua. Puede que tú también.',
      'pt-br': 'Tem gente que sente mais intensidade enquanto a lua mingua. Pode ser que você seja uma dessas pessoas.',
    },
  },
}

export const moonSignCopy: PatternCopyVariants = {
  higher: {
    title: {
      en: "More intensity with the moon in ${sign}",
      es: 'más intensidad con la luna en ${sign}',
      'pt-br': 'mais intensidade com a lua em ${sign}',
    },
    body: {
      en: "Some people have more intense feelings when the moon is in ${sign}. You may too.",
      es: 'Hay quien siente las emociones con más intensidad cuando la luna pasa por ${sign}. Puede que tú también.',
      'pt-br': 'Tem gente que sente mais intensidade com a lua em ${sign}. Pode ser que você seja uma dessas pessoas.',
    },
  },
  lower: {
    title: {
      en: "Less intensity with the moon in ${sign}",
      es: 'menos intensidad con la luna en ${sign}',
      'pt-br': 'menos intensidade com a lua em ${sign}',
    },
    body: {
      en: "Some people have less intense feelings when the moon is in ${sign}. You may too.",
      es: 'Hay quien siente las emociones con menos intensidad cuando la luna pasa por ${sign}. Puede que tú también.',
      'pt-br': 'Tem gente que sente menos intensidade com a lua em ${sign}. Pode ser que você seja uma dessas pessoas.',
    },
  },
}

export const natalMoonCopy: PatternCopyVariants = {
  higher: {
    title: {
      en: "More intensity on your lunar return",
      es: 'más intensidad cuando la luna vuelve',
      'pt-br': 'mais intensidade quando a lua volta',
    },
    body: {
      en: "Some people have more intense feelings when the moon returns to its birth-chart position. You may too.",
      es: 'Hay quien siente sus emociones con más intensidad al volver la luna a donde estaba al nacer. Puede que tú también.',
      'pt-br': 'Tem gente que sente mais intensidade quando a lua volta à posição do nascimento. Pode ser que você seja uma dessas pessoas.',
    },
  },
  lower: {
    title: {
      en: "Less intensity on your lunar return",
      es: 'menos intensidad cuando la luna vuelve',
      'pt-br': 'menos intensidade quando a lua volta',
    },
    body: {
      en: "Some people have less intense feelings when the moon returns to its birth-chart position. You may too.",
      es: 'Hay quien siente sus emociones con menos intensidad al volver la luna a donde estaba al nacer. Puede que tú también.',
      'pt-br': 'Tem gente que sente menos intensidade quando a lua volta à posição do nascimento. Pode ser que você seja uma dessas pessoas.',
    },
  },
}
