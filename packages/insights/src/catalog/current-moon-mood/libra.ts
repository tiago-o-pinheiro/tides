import type { CurrentMoonMoodTemplate } from '../../types'

const LIBRA_EN =
  "With the Moon in Libra, you may consider someone else's wishes before your own. Is there a choice where you'd like to hear your own view first?"
const LIBRA_ES =
  'Hoy quizás escuches a otra persona antes de decidir qué quieres tú. Quizás busques su reacción antes de responder. ¿Hay alguna opinión que estés teniendo especialmente en cuenta?'
const LIBRA_CA =
  'Hi ha una brisa en aquest moment que pot apuntar cap al que vol l’altre. Potser et trobes esperant a saber què vol abans de decidir el teu. Pot semblar com mirar-li la cara abans de respondre. Hi ha algú en qui penses avui abans de decidir, encara que no hi sigui?'
const LIBRA_PT_BR =
  "Hoje talvez você considere a opinião de alguém antes de dizer o que quer. Você já sabe o que prefere nessa situação?"

export const currentMoonMoodLibra: CurrentMoonMoodTemplate = {
  id: 'current-moon-mood-libra',
  type: 'current-moon-mood',
  windowClass: 'lunar',
  weight: 0.3,
  cooldownDays: 14,
  sign: 'libra',
  copy: {


    full: { default: { en: LIBRA_EN, es: LIBRA_ES, 'pt-br': LIBRA_PT_BR } },
  },
  composerOpener: {
    en: "With the Moon in Libra, you may consider someone else's wishes before your own",
    es: 'Hoy quizás escuches a otra persona antes de decidir qué quieres tú',
    'pt-br': "Hoje talvez você considere a opinião de alguém antes de dizer o que quer",
  },
}
