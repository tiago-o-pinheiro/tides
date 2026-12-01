import type { SeasonalSunSignTemplate } from '../../types'

export const seasonalSunSagittarius: SeasonalSunSignTemplate = {
  id: 'seasonal-sun-sagittarius',
  type: 'seasonal-sun-sign',
  windowClass: 'seasonal',
  weight: 0.4,
  cooldownDays: 30,
  sign: 'sagittarius',
  copy: {
    full: {
      byHouse: {
        9: {
          early: {
            en: "As Sagittarius season begins, you may want to step back from daily tasks and consider your longer-term plans. Is there a question you want to explore?",
            es: 'Esta semana puede que quieras dedicar tiempo a tus ideas, creencias o ganas de aprender. ¿Hay alguna pregunta que te interese más que las tareas del día?',
            'pt-br': "Nesta semana, talvez você queira dar tempo às suas ideias, crenças ou vontade de aprender. Qual pergunta interessa mais que as tarefas do dia?",
          },
          mid: {
            en: "With Sagittarius season underway, a goal or belief may be coming into focus. Has anything changed in how you see it?",
            es: 'Tras unas semanas, quizá una idea que parecía vaga tenga ahora más sentido. ¿Hay algo nuevo que quieras aprender o explorar?',
            'pt-br': "Depois de algumas semanas, uma ideia vaga pode começar a fazer sentido. O que você gostaria de aprender ou explorar?",
          },
          late: {
            en: "As Sagittarius season ends, you may see which longer-term goals still matter to you. Is there one you want to pursue?",
            es: 'Al terminar este periodo, puede que sepas qué ideas siguen siendo importantes para ti. ¿Hay alguna a la que quieras dedicar más tiempo?',
            'pt-br': "No fim deste período, você pode saber quais ideias ainda importam. A qual delas quer dedicar mais tempo?",
          },
        },
        12: {
          early: {
            en: "As Sagittarius season begins, time alone may help you think about what you believe. Is there an idea you want to explore privately?",
            es: 'Esta semana puede que pienses a solas en lo que crees y en lo que le da sentido a tu vida. ¿Hay alguna idea que prefieras explorar en privado?',
            'pt-br': "Nesta semana, talvez você pense a sós sobre suas crenças e o que dá sentido à sua vida. Que ideia prefere explorar em particular?",
          },
          mid: {
            en: "With Sagittarius season underway, a private thought or dream may have stayed with you. Does it connect to anything you value?",
            es: 'Tras unas semanas, quizá entiendas mejor una idea que empezó mientras descansabas o estabas a solas. ¿Hay algo que aún no hayas compartido?',
            'pt-br': "Depois de algumas semanas, uma ideia que surgiu no descanso pode estar mais clara. Há algo que ainda não compartilhou?",
          },
          late: {
            en: "As Sagittarius season ends, you may want to share something you have been thinking about alone. Is there anything you are ready to say?",
            es: 'Al terminar este periodo, puede que quieras expresar una idea que has pensado en privado. ¿Hay alguien con quien te apetecería hablar?',
            'pt-br': "No fim deste período, talvez você queira falar de uma ideia que pensou em particular. Com quem gostaria de conversar?",
          },
        },
      },
    },
    baseline: {
      early: {
        en: "As Sagittarius season begins, you may want to look beyond your daily routine. What question feels worth asking this week?",
        es: 'Esta semana puede que te interesen más las preguntas amplias que los detalles cotidianos. ¿Hay algún tema que te gustaría explorar?',
        'pt-br': "Nesta semana, talvez você se interesse mais por perguntas amplas que pelos detalhes do dia. Qual assunto gostaria de explorar?",
      },
      mid: {
        en: "With Sagittarius season underway, an idea may be getting clearer. Is there a direction you want to explore?",
        es: 'Tras unas semanas, quizá sepas mejor hacia dónde quieres dirigir tu curiosidad. ¿Hay alguna idea que ahora veas con más claridad?',
        'pt-br': "Depois de algumas semanas, você pode saber melhor aonde dirigir sua curiosidade. Qual ideia ficou mais clara?",
      },
      late: {
        en: "As Sagittarius season ends, you may see which possibilities still matter. Is there one you want to make time for?",
        es: 'Al terminar este periodo, puede que distingas qué posibilidades te importan de verdad. ¿Hay alguna que quieras seguir explorando?',
        'pt-br': "No fim deste período, talvez você distinga as possibilidades que importam de verdade. Qual quer continuar explorando?",
      },
    },
  },
}
