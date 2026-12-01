import type { CurrentMoonMoodTemplate } from '../../types'

const SAGITTARIUS_EN =
  "With the Moon in Sagittarius, you may want to look beyond today's tasks. Is there an idea or plan you would like more room to explore?"
const SAGITTARIUS_ES =
  'Hoy puede que necesites mirar más allá de la próxima tarea. Incluso un plan que ayer te parecía bien podría quedársete pequeño. ¿Hay algo para lo que te gustaría tener más espacio?'
const SAGITTARIUS_CA =
  'Hi ha una brisa en aquest moment que apunta cap a la vista de conjunt, no cap a la pròxima tasca. Potser avui vols més horitzó del que et dona el dia. Fins i tot un pla que ahir et semblava bé pot començar a sentir-se com una habitació petita. Hi ha alguna cosa avui que demani una mica més d’espai del que li estàs donant?'
const SAGITTARIUS_PT_BR =
  "Hoje talvez você queira olhar além das tarefas do dia. Até um plano recente pode parecer limitado. O que você gostaria de explorar?"

export const currentMoonMoodSagittarius: CurrentMoonMoodTemplate = {
  id: 'current-moon-mood-sagittarius',
  type: 'current-moon-mood',
  windowClass: 'lunar',
  weight: 0.3,
  cooldownDays: 14,
  sign: 'sagittarius',
  copy: {


    full: { default: { en: SAGITTARIUS_EN, es: SAGITTARIUS_ES, 'pt-br': SAGITTARIUS_PT_BR } },
  },
  composerOpener: {
    en: "With the Moon in Sagittarius, you may want to look beyond today's tasks",
    es: 'Hoy puede que necesites mirar más allá de la próxima tarea',
    'pt-br': "Hoje talvez você queira olhar além das tarefas do dia",
  },
  captionLine: {
    en: "Today you may want to look beyond the next task.",
    es: 'Hoy puede que necesites mirar más allá de la próxima tarea.',
    'pt-br': "Hoje talvez você queira olhar além das tarefas do dia.",
  },
}
