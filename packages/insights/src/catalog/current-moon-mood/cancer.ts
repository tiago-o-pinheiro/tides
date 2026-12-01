import type { CurrentMoonMoodTemplate } from '../../types'

const CANCER_EN =
  "With the Moon in Cancer, familiar places or people may bring up feelings. Has a memory or need asked for your attention today?"
const CANCER_ES =
  'Hoy puede que un recuerdo te afecte antes de saber por qué. Quizás lo active una cara, un lugar o un olor. ¿Hay algo que necesites sentir con calma hoy, sin buscarle una solución?'
const CANCER_CA =
  'Hi ha una brisa en aquest moment que sembla apuntar cap a sentiments antics. Potser notes alguna cosa que puja abans de posar-hi nom, lligada a una cara, una habitació, una olor. Què et demana avui que ho sostinguis, i no que ho resolguis?'
const CANCER_PT_BR =
  "Hoje uma lembrança pode mexer com você. Talvez você queira acolhimento antes de pensar numa solução. Alguma coisa do passado veio à sua cabeça?"

export const currentMoonMoodCancer: CurrentMoonMoodTemplate = {
  id: 'current-moon-mood-cancer',
  type: 'current-moon-mood',
  windowClass: 'lunar',
  weight: 0.3,
  cooldownDays: 14,
  sign: 'cancer',
  copy: {


    full: {
      default: { en: CANCER_EN, es: CANCER_ES, 'pt-br': CANCER_PT_BR },
      byNatalHouse: {
        4: {
          en: "With the Moon in Cancer touching home and family, a familiar place or memory may bring up feelings today. Is there something at home you'd like to give attention to?",
          es: 'Hoy puede que el hogar te despierte recuerdos o sentimientos antiguos. Quizás una cara, una habitación o un olor te resulten especialmente cercanos. ¿Hay algo relacionado con tu casa que quieras atender con calma?',
          'pt-br':
            "Hoje algo em casa ou na família pode tocar numa lembrança antiga. Talvez você queira acolhimento antes de pensar numa solução. O que você percebe quando está em casa?",
        },
        8: {
          en: "With the Moon in Cancer touching trust and shared resources, closeness may feel comforting or difficult today. Is there something you would like to say to someone close?",
          es: 'Hoy puede que notes más lo que evitas decirle a alguien cercano. La cercanía podría sentirse agradable y abrumadora a la vez. ¿Hay algo que te haya costado hablar con esa persona hoy?',
          'pt-br':
            "Hoje você pode ficar mais sensível ao que uma pessoa próxima diz ou deixa de dizer. Há alguma conversa que você gostaria de ter com ela?",
        },
        12: {
          en: "With the Moon in Cancer touching your private life, a feeling or memory may surface when you're alone. Is there anything you'd like time to understand?",
          es: 'Hoy puede que te apetezca estar a solas y prestar atención a tus sueños o recuerdos. Quizás entiendas más tarde por qué ha aparecido un sentimiento. ¿Te ha venido a la mente algo inesperado hoy?',
          'pt-br':
            "Hoje, quando está só, uma lembrança ou um sonho pode chamar sua atenção. Você percebeu alguma coisa assim?",
        },
      },
    },
  },
  composerOpener: {
    en: "With the Moon in Cancer, familiar places or people may bring up feelings",
    es: 'Hoy puede que un recuerdo te afecte antes de saber por qué',
    'pt-br': "Hoje uma lembrança pode mexer com você",
  },
  captionLine: {
    en: 'Today a memory may bring up a feeling before you know why.',
    es: 'Hoy puede que un recuerdo te afecte antes de saber por qué.',
    'pt-br': "Hoje uma lembrança pode mexer com você.",
  },
}
