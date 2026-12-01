import type { SeasonalSunSignTemplate } from '../../types'

export const seasonalSunCancer: SeasonalSunSignTemplate = {
  id: 'seasonal-sun-cancer',
  type: 'seasonal-sun-sign',
  windowClass: 'seasonal',
  weight: 0.4,
  cooldownDays: 30,
  sign: 'cancer',
  copy: {
    full: {
      byHouse: {
        4: {
          early: {
            en: "As Cancer season begins, home and family may be on your mind. What helps you feel at home right now?",
            es: 'Esta semana puede que prestes más atención a tu casa, tu familia y lo que te hace sentir bien allí. Quizás aparezca un recuerdo inesperado. ¿Hay algún lugar al que te apetezca volver, aunque sea con la memoria?',
            'pt-br':
              "Nesta semana, talvez você preste mais atenção à casa e à família. Uma lembrança pode voltar. Há algum lugar ao qual gostaria de voltar, nem que seja em pensamento?",
          },
          mid: {
            en: "With Cancer season underway, a memory of home may return. Is there anything from your past you want to understand better?",
            es: 'Tras unas semanas centradas en el hogar, quizá notes qué recuerdos siguen influyendo en cómo te sientes. ¿Hay alguno que quieras entender mejor?',
            'pt-br':
              "Depois de algumas semanas voltadas para casa, talvez você note quais lembranças ainda afetam o que sente. Há alguma que queira entender melhor?",
          },
          late: {
            en: "As Cancer season ends, you may feel ready to share a memory or feeling about home. Is there anything you want to say?",
            es: 'Al terminar este periodo, puede que te apetezca hablar de algo que has recordado sobre tu familia o tu casa. ¿Hay alguien con quien quisieras compartirlo?',
            'pt-br':
              "No fim deste período, você pode querer falar sobre uma lembrança da família ou da casa. Com quem gostaria de compartilhar?",
          },
        },
        10: {
          early: {
            en: "As Cancer season begins, you may bring more feeling into your work or public role. What would you like others to understand about you?",
            es: 'Esta semana puede que tus sentimientos estén más presentes en el trabajo o cuando te ven los demás. ¿Hay alguna parte de tu vida personal que influya en cómo trabajas?',
            'pt-br':
              "Nesta semana, seus sentimentos podem aparecer mais no trabalho. Há algo da sua vida pessoal que afeta a forma como trabalha?",
          },
          mid: {
            en: "With Cancer season underway, the work you do for others may feel more personal. Has that changed how you approach it?",
            es: 'Tras unas semanas, quizá veas que cuidar de otras personas también influye en tu forma de trabajar. ¿Has notado algún cambio en tus relaciones laborales?',
            'pt-br':
              "Depois de algumas semanas, talvez você note como cuidar dos outros influencia seu trabalho. Algo mudou nas suas relações profissionais?",
          },
          late: {
            en: "As Cancer season ends, you may choose how much of your private life to bring into your work. What feels comfortable to share?",
            es: 'Al terminar este periodo, puede que sepas mejor qué aspectos de tu vida personal quieres mostrar en el trabajo. ¿Hay algo que prefieras mantener en privado?',
            'pt-br':
              "No fim deste período, você pode saber o que quer mostrar da vida pessoal no trabalho. O que prefere manter em particular?",
          },
        },
        12: {
          early: {
            en: "As Cancer season begins, you may want more time alone to notice what you feel. Is there anything you have been putting aside?",
            es: 'Esta semana puede que necesites más tiempo a solas para entender un sentimiento o un recuerdo. ¿Ha aparecido algo que todavía no sabes explicar?',
            'pt-br':
              "Nesta semana, talvez você precise de tempo a sós para entender um sentimento ou uma lembrança. Algo apareceu sem que você consiga explicar?",
          },
          mid: {
            en: "With Cancer season underway, an old feeling may come up in quiet moments. What do you notice when you give it some time?",
            es: 'Tras unas semanas de prestar atención a tu vida interior, quizá distingas mejor lo que sientes tú de lo que has absorbido de otros. ¿Hay algo que ahora veas con más claridad?',
            'pt-br':
              "Depois de algumas semanas olhando para dentro, talvez você distinga melhor o que sente do que percebe nos outros. O que ficou mais claro?",
          },
          late: {
            en: "As Cancer season ends, you may have a clearer sense of what came up in private. Is there anything you want to keep exploring?",
            es: 'Al terminar este periodo, puede que entiendas mejor qué recuerdos o sentimientos quieres atender y cuáles dejar descansar. ¿Hay algo a lo que te gustaría dar espacio?',
            'pt-br':
              "No fim deste período, você pode entender que lembranças precisam de atenção e quais podem descansar. A qual delas quer dar espaço?",
          },
        },
      },
    },

    baseline: {
      early: {
        en: "As Cancer season begins, you may think more about home and where you feel comfortable. What does home mean to you this week?",
        es: 'Esta semana puede que pienses más en qué lugares y personas te hacen sentir en casa. ¿Hay alguna compañía o recuerdo que te resulte especialmente cercano?',
        'pt-br':
          "Nesta semana, talvez você pense nas pessoas e nos lugares que fazem você se sentir em casa. Alguma companhia ou lembrança parece mais próxima?",
      },
      mid: {
        en: "With Cancer season underway, familiar places or sounds may bring back memories. Has any memory stayed with you?",
        es: 'Tras unas semanas, quizá un recuerdo o una emoción familiar siga contigo. ¿Hay algo del pasado que quieras mirar con calma?',
        'pt-br':
          "Depois de algumas semanas, uma lembrança familiar pode continuar com você. Há algo do passado que queira olhar com calma?",
      },
      late: {
        en: "As Cancer season ends, you may feel ready to share something you have kept private. Is there anything you want to say?",
        es: 'Al terminar este periodo, puede que te apetezca compartir algo que has sentido en privado. ¿Hay alguien con quien te gustaría hablar?',
        'pt-br':
          "No fim deste período, talvez você queira compartilhar algo que sentiu em particular. Com quem gostaria de conversar?",
      },
    },
  },
}
