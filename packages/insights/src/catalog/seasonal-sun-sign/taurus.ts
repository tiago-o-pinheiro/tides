import type { SeasonalSunSignTemplate } from '../../types'

export const seasonalSunTaurus: SeasonalSunSignTemplate = {
  id: 'seasonal-sun-taurus',
  type: 'seasonal-sun-sign',
  windowClass: 'seasonal',
  weight: 0.4,
  cooldownDays: 30,
  sign: 'taurus',
  copy: {
    full: {
      byHouse: {
        2: {
          early: {
            en: "As Taurus season begins, you may think more about your resources and what helps you feel secure. What matters most to you right now?",
            es: 'Esta semana puede que busques más comodidad y estabilidad en lo que ya tienes. ¿Hay algo que te esté haciendo bien y quieras conservar?',
            'pt-br': "Nesta semana, talvez você procure conforto e estabilidade no que já tem. O que está fazendo bem e merece ficar?",
          },
          mid: {
            en: "With Taurus season underway, you may see more clearly which possessions or routines support you. What have you come to value?",
            es: 'Tras unas semanas, quizá veas más claro qué recursos te dan seguridad de verdad. ¿Hay algo que hayas dejado de dar por sentado?',
            'pt-br': "Depois de algumas semanas, você pode ver quais recursos dão segurança de verdade. O que deixou de considerar garantido?",
          },
          late: {
            en: "As Taurus season ends, you may want to sort what is useful from what is merely familiar. What would you like to keep?",
            es: 'Al terminar este periodo, puede que sepas qué cosas materiales o rutinas quieres mantener. ¿Hay algo que ya no necesites?',
            'pt-br': "No fim deste período, talvez você saiba quais coisas e rotinas quer manter. Há algo de que já não precisa?",
          },
        },
        8: {
          early: {
            en: "As Taurus season begins, shared money or trust with someone close may need your attention. Where would a clearer agreement help?",
            es: 'Esta semana puede que busques estabilidad en algo que compartes con alguien. En la intimidad o el dinero compartido, quizá la confianza importe más que el control. ¿Hay algo que te ayudaría a hablar con más claridad?',
            'pt-br': "Nesta semana, talvez você procure estabilidade no que compartilha com alguém. Na intimidade ou no dinheiro, há algo que ajudaria vocês a conversar com clareza?",
          },
          mid: {
            en: "With Taurus season underway, you may better understand what you share with someone else. Has anything become easier to talk about?",
            es: 'Tras unas semanas, quizá entiendas mejor qué sostiene la confianza con alguien cercano. ¿Has notado algún cambio en lo que compartes con esa persona?',
            'pt-br': "Depois de algumas semanas, você pode entender melhor o que sustenta a confiança com alguém próximo. Algo mudou entre vocês?",
          },
          late: {
            en: "As Taurus season ends, you may want more clarity around a shared responsibility. What would help you feel steadier?",
            es: 'Al terminar este periodo, puede que sepas qué acuerdos o vínculos quieres cuidar. ¿Hay algo que te convendría revisar?',
            'pt-br': "No fim deste período, talvez você saiba quais acordos ou vínculos quer cuidar. Há algo que mereça uma revisão?",
          },
        },
      },
    },
    baseline: {
      early: {
        en: "As Taurus season begins, you may want a slower pace and more comfort. What would make this week feel easier?",
        es: 'Esta semana puede que te apetezca ir más despacio y disfrutar de lo sencillo. ¿Hay algún momento al que quieras dedicar más tiempo?',
        'pt-br': "Nesta semana, talvez você queira ir mais devagar e aproveitar as coisas simples. A qual momento gostaria de dar mais tempo?",
      },
      mid: {
        en: "With Taurus season underway, you may find more pleasure in ordinary things. What have you enjoyed lately?",
        es: 'Tras unas semanas, quizá valores más pequeños placeres, como una buena comida. ¿Hay algo que hayas disfrutado más de lo esperado?',
        'pt-br': "Depois de algumas semanas, uma boa refeição ou outro prazer simples pode ter feito diferença. O que você aproveitou mais do que esperava?",
      },
      late: {
        en: "As Taurus season ends, consider what has helped you feel settled. Is any of it worth keeping?",
        es: 'Al terminar este periodo, puede que sepas qué hábitos de calma quieres conservar. ¿Hay alguno que te siga haciendo bien?',
        'pt-br': "No fim deste período, você pode saber quais hábitos tranquilos quer manter. Algum ainda faz bem a você?",
      },
    },
  },
}
