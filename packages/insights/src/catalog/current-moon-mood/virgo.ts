import type { CurrentMoonMoodTemplate } from '../../types'

const VIRGO_EN =
  "With the Moon in Virgo, you may notice small things that need attention. Is there one thing you'd like to take care of today?"
const VIRGO_ES =
  'Hoy puede que te fijes en un detalle que antes pasabas por alto y te apetezca ponerlo en orden. Quizás prefieras empezar por algo pequeño, como ordenar un cajón. ¿Hay algún detalle al que quieras prestar atención?'
const VIRGO_CA =
  'Hi ha una brisa en aquest moment que sembla apuntar a allò petit, al que no acaba d’encaixar. Potser notes que hi ha alguna cosa una mica fora de lloc, i sents ganes d’arreglar-la. Aquest afecte es pot notar més ordenant un calaix que posant paraules a un sentiment. Hi ha alguna cosa petita avui que et demani atenció?'
const VIRGO_PT_BR =
  "Hoje você pode notar um detalhe fora do lugar e querer ajeitar. Talvez uma pequena tarefa ajude você a entender o que está sentindo. O que pede sua atenção?"

export const currentMoonMoodVirgo: CurrentMoonMoodTemplate = {
  id: 'current-moon-mood-virgo',
  type: 'current-moon-mood',
  windowClass: 'lunar',
  weight: 0.3,
  cooldownDays: 14,
  sign: 'virgo',
  copy: {


    full: { default: { en: VIRGO_EN, es: VIRGO_ES, 'pt-br': VIRGO_PT_BR } },
  },
  composerOpener: {
    en: "With the Moon in Virgo, you may notice small things that need attention",
    es: 'Hoy puede que te fijes en un detalle que antes pasabas por alto y te apetezca ponerlo en orden',
    'pt-br': "Hoje você pode notar um detalhe fora do lugar e querer ajeitar",
  },
  captionLine: {
    en: 'Today you may notice a small detail that needs attention.',
    es: 'Hoy puede que te fijes en un detalle que antes pasabas por alto.',
    'pt-br': "Hoje você pode notar um detalhe fora do lugar e querer ajeitar.",
  },
}
