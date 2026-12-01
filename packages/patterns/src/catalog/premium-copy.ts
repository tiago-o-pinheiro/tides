import type { PatternCopyVariants } from './types'

export const pressureFallCopy: PatternCopyVariants = {
  higher: {
    title: {
      en: "More intensity before a weather change",
      es: 'más intensidad antes del cambio de tiempo',
      'pt-br': 'mais intensidade antes da mudança no tempo',
    },
    body: {
      en: "Your feelings have tended to be more intense one or two days before a weather change.",
      es: 'Puede que lo que sientes sea más intenso uno o dos días antes de que cambie el tiempo.',
      'pt-br': 'Um ou dois dias antes da mudança no tempo, o que você sente pode ser mais intenso.',
    },
  },
  lower: {
    title: {
      en: "Less intensity before a weather change",
      es: 'menos intensidad antes del cambio',
      'pt-br': 'menos intensidade antes da mudança',
    },
    body: {
      en: "Your feelings have tended to be less intense one or two days before a weather change.",
      es: 'Puede que lo que sientes sea menos intenso uno o dos días antes de que cambie el tiempo.',
      'pt-br': 'Um ou dois dias antes da mudança no tempo, o que você sente pode ser menos intenso.',
    },
  },
}

export const rainLeadCopy: PatternCopyVariants = {
  higher: {
    title: {
      en: "More intensity before rain",
      es: 'más intensidad antes de la lluvia',
      'pt-br': 'mais intensidade antes da chuva',
    },
    body: {
      en: "Your feelings have tended to be more intense the day before rain than on rainy days.",
      es: 'Puede que lo que sientes sea más intenso el día antes de la lluvia que cuando llueve.',
      'pt-br': 'Na véspera da chuva, o que você sente pode ser mais intenso do que no dia da chuva.',
    },
  },
  lower: {
    title: {
      en: "Less intensity before rain",
      es: 'menos intensidad antes de la lluvia',
      'pt-br': 'menos intensidade antes da chuva',
    },
    body: {
      en: "Your feelings have tended to be less intense on the days before rain.",
      es: 'Puede que lo que sientes sea menos intenso los días antes de la lluvia.',
      'pt-br': 'Nos dias antes da chuva, o que você sente pode ser menos intenso.',
    },
  },
}
