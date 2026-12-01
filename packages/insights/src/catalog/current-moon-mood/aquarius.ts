import type { CurrentMoonMoodTemplate } from '../../types'

const AQUARIUS_EN =
  "With the Moon in Aquarius, you may find it easier to step back and observe how you feel. What have you noticed from that distance today?"
const AQUARIUS_ES =
  'Ahora puede resultarte más fácil observar lo que sientes con cierta distancia. Quizás necesites tiempo para entenderlo antes de compartirlo. ¿Has notado hoy algo distinto al tomar un poco de perspectiva?'
const AQUARIUS_CA =
  'Hi ha una brisa en aquest moment que apunta a un pas enrere abans de sentir. Potser avui et trobes mirant el que sents, gairebé com si ho observessis des de l’habitació del costat. Què notes en tu avui, des d’aquesta petita distància?'
const AQUARIUS_PT_BR =
  "Hoje talvez você consiga observar o que sente com um pouco de distância. Pode ser mais fácil entender uma emoção depois de conversar com alguém. O que você percebe ao olhar para o que sente de outro jeito?"

export const currentMoonMoodAquarius: CurrentMoonMoodTemplate = {
  id: 'current-moon-mood-aquarius',
  type: 'current-moon-mood',
  windowClass: 'lunar',
  weight: 0.3,
  cooldownDays: 14,
  sign: 'aquarius',
  copy: {


    full: { default: { en: AQUARIUS_EN, es: AQUARIUS_ES, 'pt-br': AQUARIUS_PT_BR } },
  },
  composerOpener: {
    en: "With the Moon in Aquarius, you may find it easier to step back and observe how you feel",
    es: 'Ahora puede resultarte más fácil observar lo que sientes con cierta distancia',
    'pt-br': "Hoje talvez você consiga observar o que sente com um pouco de distância",
  },
}
