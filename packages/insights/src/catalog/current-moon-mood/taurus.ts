import type { CurrentMoonMoodTemplate } from '../../types'

const TAURUS_EN =
  "With the Moon in Taurus, comfort and a slower pace may appeal today. What would help you feel more at ease?"
const TAURUS_ES =
  'Hoy puede que prefieras ir despacio y disfrutar de algo sencillo, como una buena comida. ¿Te vendría bien tomarte un momento sin prisas?'
const TAURUS_CA =
  'Hi ha una brisa en aquest moment que porta alguna cosa lenta, sense pressa per explicar-se. Potser avui prefereixes la calma a la velocitat, un bon àpat a una solució ràpida. Com seria travessar aquesta hora amb calma, sense dreceres?'
const TAURUS_PT_BR =
  "Hoje talvez você prefira fazer as coisas sem pressa. Uma pausa ou uma refeição tranquila pode fazer bem. O que ajudaria você a desacelerar?"

export const currentMoonMoodTaurus: CurrentMoonMoodTemplate = {
  id: 'current-moon-mood-taurus',
  type: 'current-moon-mood',
  windowClass: 'lunar',
  weight: 0.3,
  cooldownDays: 14,
  sign: 'taurus',
  copy: {


    full: {
      default: { en: TAURUS_EN, es: TAURUS_ES, 'pt-br': TAURUS_PT_BR },
      byNatalHouse: {
        2: {
          en: "With the Moon in Taurus touching money and resources, you may notice what helps you feel secure. What has felt especially valuable today?",
          es: 'Hoy puede que valores más lo que te da estabilidad. Algo sencillo, como una buena comida, podría sentarte especialmente bien. ¿Hay algo en tu vida que te apetezca conservar?',
          'pt-br':
            "Hoje talvez você queira cuidar do que dá estabilidade à sua vida. Pode ser algo simples, como uma boa refeição. O que vale a pena preservar para você?",
        },
      },
    },
  },
  composerOpener: {
    en: "With the Moon in Taurus, comfort and a slower pace may appeal today",
    es: 'Hoy puede que prefieras ir despacio y disfrutar de algo sencillo, como una buena comida',
    'pt-br': "Hoje talvez você prefira fazer as coisas sem pressa",
  },
}
