import type { CurrentMoonMoodTemplate } from '../../types'

const LEO_EN =
  "With the Moon in Leo, you may want to be seen for what matters to you. Where would it feel good to express yourself today?"
const LEO_ES =
  'Hoy puede que te apetezca mostrarte tal como eres y sentir que los demás te ven. ¿Ha habido algún momento en el que te habría gustado hacerte más visible?'
const LEO_CA =
  'Hi ha una brisa en aquest moment que sembla portar escalfor amb ganes de ser vista. Potser avui sents ganes que et vegin, que et reconeguin tal com ets. En quin moment del dia aniria bé ocupar una mica més d’espai?'
const LEO_PT_BR =
  "Hoje talvez você queira mostrar mais do que sente ou faz. Em que momento você gostaria de aparecer mais?"

export const currentMoonMoodLeo: CurrentMoonMoodTemplate = {
  id: 'current-moon-mood-leo',
  type: 'current-moon-mood',
  windowClass: 'lunar',
  weight: 0.3,
  cooldownDays: 14,
  sign: 'leo',
  copy: {


    full: {
      default: { en: LEO_EN, es: LEO_ES, 'pt-br': LEO_PT_BR },
      byNatalHouse: {
        5: {
          en: "With the Moon in Leo touching creativity and play, you may want to make or do something just for pleasure. What sounds enjoyable today, even without a goal?",
          es: 'Hoy puede que disfrutes creando o jugando sin buscar un resultado. Tal vez te apetezca retomar algo que hacías por placer. ¿Hay alguna actividad que te gustaría recuperar hoy?',
          'pt-br':
            "Hoje você pode querer dedicar tempo a algo que faz por prazer. Há alguma atividade que você gostaria de retomar só porque gosta dela?",
        },
      },
    },
  },
  composerOpener: {
    en: "With the Moon in Leo, you may want to be seen for what matters to you",
    es: 'Hoy puede que te apetezca mostrarte tal como eres y sentir que los demás te ven',
    'pt-br': "Hoje talvez você queira mostrar mais do que sente ou faz",
  },
}
