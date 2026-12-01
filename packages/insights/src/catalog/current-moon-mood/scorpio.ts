import type { CurrentMoonMoodTemplate } from '../../types'

const SCORPIO_EN =
  "With the Moon in Scorpio, private feelings or unfinished conversations may be on your mind. Is there something you've wanted to say today?"
const SCORPIO_ES =
  'Hoy puede que una conversación superficial te interese menos de lo habitual. Quizás haya algo importante que todavía no sabes cómo decir. ¿Hay algo que hayas querido expresar hoy?'
const SCORPIO_CA =
  'Hi ha una brisa en aquest moment que apunta cap al que t’has estat guardant. Avui potser sents la conversa lleugera una mica fora de lloc. Potser és una frase que has començat i has deixat a mitges més d’una vegada. Què has estat a punt de dir-te avui, o dir a algú proper?'
const SCORPIO_PT_BR =
  "Hoje talvez você prefira uma conversa sincera a falar só por falar. Há algo que você gostaria de dizer a si ou a alguém próximo?"

export const currentMoonMoodScorpio: CurrentMoonMoodTemplate = {
  id: 'current-moon-mood-scorpio',
  type: 'current-moon-mood',
  windowClass: 'lunar',
  weight: 0.3,
  cooldownDays: 14,
  sign: 'scorpio',
  copy: {


    full: {
      default: { en: SCORPIO_EN, es: SCORPIO_ES, 'pt-br': SCORPIO_PT_BR },
      byNatalHouse: {
        8: {
          en: "With the Moon in Scorpio touching trust and shared resources, you may notice something unspoken with a person close to you. Is there a conversation about trust or money you want to have?",
          es: 'Hoy puede que prestes más atención a lo que compartes con alguien cercano y a lo que te cuesta hablar con esa persona. Quizás haya una conversación pendiente sobre dinero o confianza. ¿Has notado algún cambio en esa relación del que aún no hayas hablado?',
          'pt-br':
            "Hoje um assunto de confiança ou dinheiro compartilhado pode pedir sua atenção. Há algo que você gostaria de conversar com a outra pessoa?",
        },
        12: {
          en: "With the Moon in Scorpio touching your private life, you may want more time to yourself. Has a feeling or dream stayed with you today?",
          es: 'Hoy puede que te apetezca estar a solas y te cueste explicar lo que sientes. Quizás recuerdes un sueño durante más tiempo de lo habitual. ¿Ha surgido algo que quieras comprender mejor?',
          'pt-br':
            "Hoje talvez você queira ficar mais na sua e entender o que sente antes de falar. Algum sonho ou pensamento voltou quando você estava só?",
        },
      },
    },
  },
  composerOpener: {
    en: "With the Moon in Scorpio, private feelings or unfinished conversations may be on your mind",
    es: 'Hoy puede que una conversación superficial te interese menos de lo habitual',
    'pt-br': "Hoje talvez você prefira uma conversa sincera a falar só por falar",
  },
}
