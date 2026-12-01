import type { CurrentMoonMoodTemplate } from '../../types'

const CAPRICORN_EN =
  "With the Moon in Capricorn, you may focus on responsibilities even when you need a break. Is there something you can leave for later today?"
const CAPRICORN_ES =
  'Hoy quizás atiendas tus obligaciones y dejes para después lo que sientes. Quizás termines una tarea más cuando en realidad necesitas descansar. ¿Hay algo que estés sosteniendo sin darte tiempo para parar?'
const CAPRICORN_CA =
  'Hi ha una brisa en aquest moment que apunta a pujar, no a descansar. Potser avui mantens la compostura en comptes de deixar que un sentiment et freni. Potser acabes una cosa més, just quan el que necessitaves de veritat era aturar-te. Hi ha alguna cosa avui que sostens sense parar-te a sentir-ne el pes?'
const CAPRICORN_PT_BR =
  "Hoje talvez você se concentre nas obrigações e deixe o descanso para depois. Tem alguma tarefa que pode esperar enquanto você cuida de si?"

export const currentMoonMoodCapricorn: CurrentMoonMoodTemplate = {
  id: 'current-moon-mood-capricorn',
  type: 'current-moon-mood',
  windowClass: 'lunar',
  weight: 0.3,
  cooldownDays: 14,
  sign: 'capricorn',
  copy: {


    full: {
      default: { en: CAPRICORN_EN, es: CAPRICORN_ES, 'pt-br': CAPRICORN_PT_BR },
      byNatalHouse: {
        4: {
          en: "With the Moon in Capricorn touching home, you may focus on chores when you also need rest. What would help you feel supported at home today?",
          es: 'Hoy puede que te ocupes de ordenar la casa cuando en realidad necesitas descansar en ella. Quizás te ayude distinguir entre una casa ordenada y una casa en la que te sientes bien. ¿Qué te ayuda a descansar en casa?',
          'pt-br':
            "Hoje talvez você tente organizar a casa antes de descansar nela. O que ajudaria você a se sentir melhor em casa?",
        },
        10: {
          en: "With the Moon in Capricorn touching work and your public role, you may feel pressure to appear composed. Is there a feeling you would rather keep private at work today?",
          es: 'Hoy puede que intentes mantener la compostura en el trabajo o delante de otras personas, aunque te sientas sensible. ¿Hay algo de lo que sientes que te cuesta mostrar en ese entorno?',
          'pt-br':
            "Hoje talvez você mantenha a compostura no trabalho, mesmo sentindo outra coisa. Há algo que você gostaria de reconhecer para si?",
        },
      },
    },
  },
  composerOpener: {
    en: "With the Moon in Capricorn, you may focus on responsibilities even when you need a break",
    es: 'Hoy quizás atiendas tus obligaciones y dejes para después lo que sientes',
    'pt-br': "Hoje talvez você se concentre nas obrigações e deixe o descanso para depois",
  },
}
