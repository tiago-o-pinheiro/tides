import type { SeasonalSunSignTemplate } from '../../types'

export const seasonalSunLibra: SeasonalSunSignTemplate = {
  id: 'seasonal-sun-libra',
  type: 'seasonal-sun-sign',
  windowClass: 'seasonal',
  weight: 0.4,
  cooldownDays: 30,
  sign: 'libra',
  copy: {
    full: {
      byHouse: {
        1: {
          early: {
            en: "As Libra season begins, you may think about how you act around others. When do you feel most like yourself?",
            es: 'Esta semana puede que prestes mucha atención a la reacción de los demás al presentarte. ¿Has dejado alguna vez tu propia opinión en segundo plano?',
            'pt-br': "Nesta semana, talvez você preste muita atenção à reação dos outros quando se apresenta. Sua opinião ficou em segundo plano em algum momento?",
          },
          mid: {
            en: "With Libra season underway, you may notice when you change your answer to please someone else. What do you actually think?",
            es: 'Tras unas semanas, quizá reconozcas cuándo adaptas tu forma de hablar a lo que otros esperan. ¿Hay alguna situación en la que hayas podido expresarte con naturalidad?',
            'pt-br': "Depois de algumas semanas, talvez você note quando adapta sua fala ao que os outros esperam. Quando conseguiu se expressar do seu jeito?",
          },
          late: {
            en: "As Libra season ends, consider how you have presented yourself in recent weeks. Which way felt most comfortable?",
            es: 'Al terminar este periodo, puede que sepas mejor cómo quieres presentarte ante los demás. ¿Hay alguna forma de hacerlo que te resulte especialmente tuya?',
            'pt-br': "No fim deste período, você pode saber melhor como quer se apresentar aos outros. Qual jeito parece mais seu?",
          },
        },
        7: {
          early: {
            en: "As Libra season begins, a close relationship may need more attention. Is there anything you want to discuss?",
            es: 'Esta semana puede que prestes más atención al equilibrio en una relación cercana. ¿Hay algo que te cueste decirle a esa persona?',
            'pt-br': "Nesta semana, talvez você preste mais atenção ao equilíbrio numa relação próxima. Há algo que seja difícil dizer a essa pessoa?",
          },
          mid: {
            en: "With Libra season underway, you may notice whether a close relationship feels fair to both of you. What could use a clearer conversation?",
            es: 'Tras unas semanas, quizá veas mejor cómo se reparten las decisiones y los cuidados en una relación. ¿Ha cambiado algo en esa relación?',
            'pt-br': "Depois de algumas semanas, você pode perceber como dividem decisões e cuidados numa relação. Algo mudou entre vocês?",
          },
          late: {
            en: "As Libra season ends, you may want to say something plainly to someone close. What, if anything, still needs to be said?",
            es: 'Al terminar este periodo, puede que quieras hablar con alguien cercano sobre lo que necesitas. ¿Hay alguna conversación pendiente?',
            'pt-br': "No fim deste período, talvez você queira falar sobre o que precisa numa relação próxima. Há alguma conversa pendente?",
          },
        },
      },
    },
    baseline: {
      early: {
        en: "As Libra season begins, you may think more about fairness in your relationships. Is there one you want to give more attention?",
        es: 'Esta semana puede que te preguntes si tus relaciones te permiten dar y recibir de forma justa. ¿Hay alguna opinión ajena que estés teniendo muy en cuenta?',
        'pt-br': "Nesta semana, talvez você pense no equilíbrio entre dar e receber nas suas relações. Alguma opinião alheia está pesando muito?",
      },
      mid: {
        en: "With Libra season underway, you may see more clearly how you and others share time and care. Does anything feel uneven?",
        es: 'Tras unas semanas, quizá veas más claro cómo compartes tiempo y responsabilidades con otras personas. ¿Has notado algún cambio?',
        'pt-br': "Depois de algumas semanas, você pode ver com mais clareza como divide tempo e responsabilidades com os outros. O que mudou?",
      },
      late: {
        en: "As Libra season ends, consider a relationship that matters to you. Is there anything you want to make clear?",
        es: 'Al terminar este periodo, puede que sepas qué relación necesita una conversación honesta. ¿Hay alguien con quien te gustaría hablar?',
        'pt-br': "No fim deste período, talvez você saiba qual relação precisa de uma conversa sincera. Com quem gostaria de falar?",
      },
    },
  },
}
