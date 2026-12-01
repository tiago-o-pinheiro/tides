import type { LeaningCopyVariants } from './types'

export const warmthLeaningCopy: LeaningCopyVariants = {
  higher: {
    body: {
      en: "So far, what you feel has been more intense on warmer days. It may not hold.",
      es: 'Hasta ahora, tus emociones han sido más intensas en los días más cálidos. Puede que esto cambie.',
      'pt-br': 'Até agora, suas emoções têm sido mais intensas nos dias mais quentes. Talvez isso mude.',
    },
  },
  lower: {
    body: {
      en: "So far, what you feel has been less intense on warmer days. It may not hold.",
      es: 'Hasta ahora, tus emociones han sido menos intensas en los días más cálidos. Puede que esto cambie.',
      'pt-br': 'Até agora, suas emoções têm sido menos intensas nos dias mais quentes. Talvez isso mude.',
    },
  },
}

export const humidityLeaningCopy: LeaningCopyVariants = {
  higher: {
    body: {
      en: "So far, what you feel has been more intense on humid days. It may not hold.",
      es: 'Hasta ahora, tus emociones han sido más intensas en los días húmedos y bochornosos. Puede que esto cambie.',
      'pt-br': 'Até agora, suas emoções têm sido mais intensas nos dias úmidos. Talvez isso mude.',
    },
  },
  lower: {
    body: {
      en: "So far, what you feel has been less intense on humid days. It may not hold.",
      es: 'Hasta ahora, tus emociones han sido menos intensas en los días húmedos. Puede que esto cambie.',
      'pt-br': 'Até agora, suas emoções têm sido menos intensas nos dias úmidos. Talvez isso mude.',
    },
  },
}

export const rainLeaningCopy: LeaningCopyVariants = {
  higher: {
    body: {
      en: "So far, what you feel has been more intense on rainy days. It may not hold.",
      es: 'Hasta ahora, los días de lluvia suelen coincidir con los días de emociones más intensas. Puede que esto cambie.',
      'pt-br': 'Até agora, suas emoções têm sido mais intensas nos dias de chuva. Talvez isso mude.',
    },
  },
  lower: {
    body: {
      en: "So far, what you feel has been less intense on rainy days. It may not hold.",
      es: 'Hasta ahora, tus emociones han sido menos intensas en los días de lluvia. Puede que esto cambie.',
      'pt-br': 'Até agora, suas emoções têm sido menos intensas nos dias de chuva. Talvez isso mude.',
    },
  },
}

export const cloudLeaningCopy: LeaningCopyVariants = {
  higher: {
    body: {
      en: "So far, what you feel has been more intense on cloudy days. It may not hold.",
      es: 'Hasta ahora, tus emociones han sido más intensas en los días nublados que en los despejados. Puede que esto cambie.',
      'pt-br': 'Até agora, suas emoções têm sido mais intensas nos dias nublados. Talvez isso mude.',
    },
  },
  lower: {
    body: {
      en: "So far, what you feel has been less intense on cloudy days. It may not hold.",
      es: 'Hasta ahora, tus emociones han sido menos intensas en los días nublados. Puede que esto cambie.',
      'pt-br': 'Até agora, suas emoções têm sido menos intensas nos dias nublados. Talvez isso mude.',
    },
  },
}

export const LEANING_COPY: Record<string, LeaningCopyVariants> = {
  'leaning-warmth': warmthLeaningCopy,
  'leaning-humidity': humidityLeaningCopy,
  'leaning-rain': rainLeaningCopy,
  'leaning-cloud': cloudLeaningCopy,
}
