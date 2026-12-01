import type { SeasonalSunSignTemplate } from '../../types'

export const seasonalSunGemini: SeasonalSunSignTemplate = {
  id: 'seasonal-sun-gemini',
  type: 'seasonal-sun-sign',
  windowClass: 'seasonal',
  weight: 0.4,
  cooldownDays: 30,
  sign: 'gemini',
  copy: {
    full: {
      byHouse: {
        3: {
          early: {
            en: "As Gemini season begins, everyday conversations may draw your attention. Has anything said in passing stayed with you?",
            es: 'Esta semana puede que prestes más atención a tus conversaciones y mensajes cotidianos. Algo dicho de pasada podría hacerte pensar. ¿Hay alguna frase que recuerdes especialmente?',
            'pt-br':
              "Nesta semana, talvez você preste mais atenção às conversas e mensagens do dia a dia. Alguma frase ficou na sua cabeça?",
          },
          mid: {
            en: "With Gemini season underway, you may notice how often you return to a particular topic. What have you been talking about?",
            es: 'Tras unas semanas, quizá reconozcas mejor cómo hablas con las personas de tu entorno. ¿Has notado alguna idea que repites?',
            'pt-br':
              "Depois de algumas semanas, você pode notar como fala com as pessoas ao redor. Há alguma ideia que vem repetindo?",
          },
          late: {
            en: "As Gemini season ends, a conversation may still feel unfinished. Is there one you would like to continue?",
            es: 'Al terminar este periodo, puede que quieras retomar una conversación que empezó sin planearlo. ¿Hay alguna que aún te interese?',
            'pt-br':
              "No fim deste período, talvez você queira retomar uma conversa inesperada. Alguma ainda interessa a você?",
          },
        },
        4: {
          early: {
            en: "As Gemini season begins, conversations about home or family may come more easily. Is there anything you have wanted to ask or say?",
            es: 'Esta semana puede que hables más con tu familia o recuerdes palabras que usabas en casa. ¿Hay alguna expresión que te conecte con tu pasado?',
            'pt-br':
              "Nesta semana, talvez você converse mais com a família ou lembre de palavras que usava em casa. Alguma expressão traz o passado de volta?",
          },
          mid: {
            en: "With Gemini season underway, familiar ways of speaking may bring up old memories. Has a family conversation stayed with you?",
            es: 'Tras unas semanas, quizá notes una forma de hablar que solo aparece con la gente cercana. ¿Ha surgido alguna conversación importante en casa?',
            'pt-br':
              "Depois de algumas semanas, talvez você perceba um jeito de falar que só aparece com pessoas próximas. Houve alguma conversa importante em casa?",
          },
          late: {
            en: "As Gemini season ends, you may want to return to something said at home. Which conversation, if any, needs more time?",
            es: 'Al terminar este periodo, puede que quede pendiente una conversación sobre tu familia o tus orígenes. ¿Hay algo que te gustaría decir?',
            'pt-br':
              "No fim deste período, uma conversa sobre a família ou suas origens pode continuar pendente. O que gostaria de dizer?",
          },
        },
      },
    },
    baseline: {
      early: {
        en: "As Gemini season begins, your attention may move between several things. What has caught your interest this week?",
        es: 'Esta semana puede que te interesen varias ideas y conversaciones a la vez. ¿Hay algún tema al que quieras prestar más atención?',
        'pt-br':
          "Nesta semana, talvez várias ideias e conversas interessem a você ao mesmo tempo. A qual assunto quer dar mais atenção?",
      },
      mid: {
        en: "With Gemini season underway, one conversation or idea may be staying with you. Which one feels worth more attention?",
        es: 'Tras unas semanas, quizá una conversación que parecía ligera se haya vuelto importante. ¿Ha habido alguna que te haya hecho cambiar de opinión?',
        'pt-br':
          "Depois de algumas semanas, uma conversa leve pode ter ganhado importância. Alguma fez você mudar de opinião?",
      },
      late: {
        en: "As Gemini season ends, you may want to continue a conversation you started. Is there one you would miss leaving unfinished?",
        es: 'Al terminar este periodo, puede que sepas qué conversaciones quieres continuar. ¿Hay alguna que aún tenga algo por decirte?',
        'pt-br':
          "No fim deste período, você pode saber quais conversas quer continuar. Alguma ainda tem algo a oferecer?",
      },
    },
  },
}
