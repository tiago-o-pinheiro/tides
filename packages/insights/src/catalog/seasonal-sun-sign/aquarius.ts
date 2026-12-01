import type { SeasonalSunSignTemplate } from '../../types'

export const seasonalSunAquarius: SeasonalSunSignTemplate = {
  id: 'seasonal-sun-aquarius',
  type: 'seasonal-sun-sign',
  windowClass: 'seasonal',
  weight: 0.4,
  cooldownDays: 30,
  sign: 'aquarius',
  copy: {
    full: {
      byHouse: {
        4: {
          early: {
            en: "As Aquarius season begins, you may notice a family habit more clearly when you take a step back. Does anything look different to you?",
            es: 'Esta semana puede que observes a tu familia con algo más de distancia. Tal vez reconozcas una costumbre que antes dabas por hecha. ¿Hay algo de tu vida en casa que ahora veas de otra manera?',
            'pt-br': "Nesta semana, talvez você observe sua família com mais distância e note um hábito que antes parecia natural. Há algo em casa que você vê de outro jeito?",
          },
          mid: {
            en: "With Aquarius season underway, you may see a pattern in family life that you had not noticed before. What have you learned from it?",
            es: 'Tras unas semanas, quizá distingas mejor qué costumbres familiares has heredado y cuáles has elegido. ¿Hay alguna que quieras entender mejor?',
            'pt-br': "Depois de algumas semanas, talvez você distinga os hábitos familiares que herdou daqueles que escolheu. Há algum que queira entender melhor?",
          },
          late: {
            en: "As Aquarius season ends, you may decide whether a family habit still suits you. Is there one you want to change?",
            es: 'Al terminar este periodo, puede que veas con más claridad una costumbre familiar. ¿Hay alguna que prefieras seguir o cambiar?',
            'pt-br': "No fim deste período, você pode ver um costume familiar com mais clareza. Quer manter ou mudar alguma coisa?",
          },
        },
        5: {
          early: {
            en: "As Aquarius season begins, you may want to try a different way to play or create. What would you enjoy experimenting with?",
            es: 'Esta semana puede que quieras crear o jugar de una forma distinta a la habitual. ¿Hay alguna idea poco común que te apetezca probar?',
            'pt-br': "Nesta semana, talvez você queira criar ou brincar de um jeito diferente. Há alguma ideia incomum que gostaria de experimentar?",
          },
          mid: {
            en: "With Aquarius season underway, a creative idea may be taking an unusual shape. Do you want to see where it goes?",
            es: 'Tras unas semanas, quizá un proyecto que empezó como diversión se haya vuelto más interesante. ¿Hay algo que quieras seguir explorando a tu manera?',
            'pt-br': "Depois de algumas semanas, uma brincadeira pode ter virado um projeto que interessa a você. Há algo que queira continuar explorando?",
          },
          late: {
            en: "As Aquarius season ends, you may want to keep an idea that felt different at first. Which one still interests you?",
            es: 'Al terminar este periodo, puede que reconozcas qué ideas creativas siguen gustándote. ¿Hay alguna que quieras conservar?',
            'pt-br': "No fim deste período, você pode reconhecer as ideias criativas de que ainda gosta. Há alguma que queira guardar?",
          },
        },
        11: {
          early: {
            en: "As Aquarius season begins, you may notice how your friendships or groups influence you. Which connections feel good to you?",
            es: 'Esta semana puede que observes tus amistades y los grupos a los que perteneces con más perspectiva. ¿Hay alguna compañía que haya influido en ti últimamente?',
            'pt-br': "Nesta semana, talvez você observe suas amizades e seus grupos com outra perspectiva. Alguma companhia influenciou você recentemente?",
          },
          mid: {
            en: "With Aquarius season underway, you may see a pattern in who reaches out and who does not. Has that changed how you view a friendship?",
            es: 'Tras unas semanas, quizá veas más claros algunos patrones en tus amistades. ¿Has notado quién se acerca y quién prefiere mantener distancia?',
            'pt-br': "Depois de algumas semanas, talvez você perceba melhor os hábitos nas suas amizades. Quem tem se aproximado ou se afastado?",
          },
          late: {
            en: "As Aquarius season ends, you may decide how much time to give different friendships. Which ones still feel important?",
            es: 'Al terminar este periodo, puede que entiendas mejor cómo te relacionas con tus amistades. ¿Hay alguna costumbre que quieras mantener o cambiar?',
            'pt-br': "No fim deste período, você pode entender melhor como se relaciona com seus amigos. Há algum hábito que queira manter ou mudar?",
          },
        },
      },
    },

    baseline: {
      early: {
        en: "As Aquarius season begins, a little distance may help you see a familiar situation differently. What do you notice?",
        es: 'Esta semana puede que te resulte útil tomar distancia para entender mejor lo que has vivido. ¿Hay algo del último mes que ahora veas de otra manera?',
        'pt-br': "Nesta semana, tomar distância pode ajudar você a entender o último mês. Há algo que agora vê de outro jeito?",
      },
      mid: {
        en: "With Aquarius season underway, a pattern you had missed may be easier to see. Has anything surprised you?",
        es: 'Tras unas semanas de observar con más perspectiva, quizá reconozcas algo que se repite. ¿Has notado algún patrón en tus días?',
        'pt-br': "Depois de algumas semanas observando, talvez você perceba algo que se repete nos seus dias. O que chamou sua atenção?",
      },
      late: {
        en: "As Aquarius season ends, you may decide what to do with what you have noticed. Is there anything you want to change?",
        es: 'Al terminar este periodo, puede que sepas mejor qué te ha servido de esta nueva perspectiva. ¿Hay algo que quieras seguir observando?',
        'pt-br': "No fim deste período, você pode saber o que essa perspectiva trouxe. Há algo que queira continuar observando?",
      },
    },
  },
}
