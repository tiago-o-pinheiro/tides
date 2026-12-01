import type { PatternCopyVariants } from './types'

export const UNVETTED_COPY: Record<string, PatternCopyVariants> = {
  'pattern-pressure': {
    higher: {
      title: {
        en: "More intensity in settled weather",
        es: 'más intensidad con tiempo estable',
        'pt-br': 'mais intensidade com tempo estável',
      },
      body: {
        en: "Your feelings have tended to be more intense in settled weather.",
        es: 'Puede que lo que sientes sea más intenso en los días de tiempo estable.',
        'pt-br': 'Nos dias de tempo estável, pode ser que o que você sente seja mais intenso.',
      },
    },
    lower: {
      title: {
        en: "Less intensity in settled weather",
        es: 'menos intensidad con tiempo estable',
        'pt-br': 'menos intensidade com tempo estável',
      },
      body: {
        en: "Your feelings have tended to be less intense in settled weather.",
        es: 'Puede que lo que sientes sea menos intenso en los días despejados y de tiempo estable.',
        'pt-br': 'Nos dias de tempo estável, pode ser que o que você sente seja menos intenso.',
      },
    },
  },
}
