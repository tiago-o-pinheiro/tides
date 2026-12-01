import type { CurrentMoonMoodTemplate } from '../../types'

const GEMINI_EN =
  "With the Moon in Gemini, your attention may move quickly between ideas or tasks. Has one conversation or thought stayed with you today?"
const GEMINI_ES =
  'Hoy puede que pases rápido de una idea o tarea a otra. Quizás también cambie tu estado de ánimo mientras atiendes varias cosas a la vez. ¿Hay algo a lo que te apetezca dedicarle más tiempo hoy?'
const GEMINI_CA =
  'Hi ha una brisa en aquest moment que apunta a saltar ràpid entre les coses, sense quedar-se en cap. Potser avui comences diverses coses petites alhora, com tenir massa pestanyes obertes. Potser notes que l’estat d’ànim també et canvia igual de ràpid. De totes les coses que avui et demanen atenció, quina et demana quedar-t’hi una mica més?'
const GEMINI_PT_BR =
  "Hoje sua atenção pode passar de uma coisa para outra. Talvez você comece várias tarefas e mude de ideia no meio. Qual delas ainda merece sua atenção?"

export const currentMoonMoodGemini: CurrentMoonMoodTemplate = {
  id: 'current-moon-mood-gemini',
  type: 'current-moon-mood',
  windowClass: 'lunar',
  weight: 0.3,
  cooldownDays: 14,
  sign: 'gemini',
  copy: {


    full: { default: { en: GEMINI_EN, es: GEMINI_ES, 'pt-br': GEMINI_PT_BR } },
  },
  composerOpener: {
    en: "With the Moon in Gemini, your attention may move quickly between ideas or tasks",
    es: 'Hoy puede que pases rápido de una idea o tarea a otra',
    'pt-br': "Hoje sua atenção pode passar de uma coisa para outra",
  },
  captionLine: {
    en: 'Today your attention may move quickly between ideas or tasks.',
    es: 'Hoy puede que pases rápido de una idea o tarea a otra.',
    'pt-br': "Hoje sua atenção pode passar de uma coisa para outra.",
  },
}
