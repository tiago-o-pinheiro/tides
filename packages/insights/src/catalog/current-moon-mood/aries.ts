import type { CurrentMoonMoodTemplate } from '../../types'

const ARIES_EN =
  "With the Moon in Aries, you may feel ready to act before you've thought things through. You might say yes before you know if you want to. Have you noticed an impulse like that today?"
const ARIES_ES =
  'Hoy podrías sentir el impulso de actuar antes de pensarlo del todo. Tal vez digas que sí antes de saber si realmente quieres hacerlo. ¿Has notado algún impulso así hoy?'
const ARIES_CA =
  'Hi ha una brisa en aquest moment que apunta a actuar abans que s’acabi el pensament. Potser et mous ràpid, o dius que sí abans de decidir-ho. En quina part del cos apareix aquest impuls avui, abans de convertir-se en decisió?'
const ARIES_PT_BR =
  "Hoje talvez você queira agir antes de pensar até o fim. Você pode dizer sim sem saber se quer mesmo. Alguma vontade de agir apareceu assim hoje?"

export const currentMoonMoodAries: CurrentMoonMoodTemplate = {
  id: 'current-moon-mood-aries',
  type: 'current-moon-mood',
  windowClass: 'lunar',
  weight: 0.3,
  cooldownDays: 14,
  sign: 'aries',
  copy: {


    full: {
      default: { en: ARIES_EN, es: ARIES_ES, 'pt-br': ARIES_PT_BR },
      byNatalHouse: {
        1: {
          en: "With the Moon in Aries touching how you present yourself, you may come across as more eager to act today. Has anyone noticed your energy before you did?",
          es: 'Hoy podrías mostrar más iniciativa al conocer a alguien o entrar en un lugar. Quizás los demás noten tu rapidez antes que tú. ¿Has percibido hoy esa rapidez en tu forma de presentarte?',
          'pt-br':
            "Hoje talvez você chegue aos lugares com mais iniciativa. Os outros podem notar sua pressa antes de você. Como você tem se apresentado hoje?",
        },
      },
    },
  },
  composerOpener: {
    en: "With the Moon in Aries, you may feel ready to act before you've thought things through",
    es: 'Hoy podrías sentir el impulso de actuar antes de pensarlo del todo',
    'pt-br': "Hoje talvez você queira agir antes de pensar até o fim",
  },
}
