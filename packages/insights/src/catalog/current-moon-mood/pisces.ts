import type { CurrentMoonMoodTemplate } from '../../types'

const PISCES_EN =
  "With the Moon in Pisces, other people's moods may affect you more than usual. What would give you some quiet or space today?"
const PISCES_ES =
  'Hoy puede que te afecte más de lo habitual el ánimo de quienes te rodean. Incluso una canción podría quedarse contigo durante horas. ¿Hay algo de lo que te vendría bien tomar distancia?'
const PISCES_CA =
  'Hi ha una brisa en aquest moment que apunta a una atenció avui una mica més porosa. De vegades costa distingir el que sents tu del que senten els que t’envolten. Una cançó pot arribar-te més endins del normal i quedar-se amb tu la resta del dia. Què et demana avui menys, en comptes de més?'
const PISCES_PT_BR =
  "Hoje talvez você sinta mais o clima das pessoas ao redor. Pode ser difícil distinguir o que é seu do que é delas. O que você precisa para ter um pouco de espaço?"

export const currentMoonMoodPisces: CurrentMoonMoodTemplate = {
  id: 'current-moon-mood-pisces',
  type: 'current-moon-mood',
  windowClass: 'lunar',
  weight: 0.3,
  cooldownDays: 14,
  sign: 'pisces',
  copy: {


    full: {
      default: { en: PISCES_EN, es: PISCES_ES, 'pt-br': PISCES_PT_BR },
      byNatalHouse: {
        4: {
          en: "With the Moon in Pisces touching home and family, an old memory may return today. Is there a place or family habit you'd like to think about?",
          es: 'Hoy puede que un recuerdo relacionado con tu casa o tu familia aparezca sin esperarlo. Quizás un lugar que no recordabas vuelva a tu mente. ¿Hay algo del pasado que te apetezca mirar de nuevo?',
          'pt-br':
            "Hoje alguma lembrança pode mudar o jeito como você se sente em casa. Há algo da sua história que você gostaria de rever?",
        },
        12: {
          en: "With the Moon in Pisces touching your private life, daydreams or memories may take more of your attention. What would you like to sit with quietly today?",
          es: 'Hoy puede que necesites más tiempo a solas para distinguir entre un sueño, un recuerdo y lo que sientes ahora. ¿Ha aparecido algo inesperado mientras descansabas?',
          'pt-br':
            "Hoje, a sós, um sonho ou uma lembrança pode voltar à sua cabeça. Você percebeu alguma coisa assim?",
        },
      },
    },
  },
  composerOpener: {
    en: "With the Moon in Pisces, other people's moods may affect you more than usual",
    es: 'Hoy puede que te afecte más de lo habitual el ánimo de quienes te rodean',
    'pt-br': "Hoje talvez você sinta mais o clima das pessoas ao redor",
  },
}
