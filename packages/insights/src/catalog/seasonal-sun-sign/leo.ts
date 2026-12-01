import type { SeasonalSunSignTemplate } from '../../types'

export const seasonalSunLeo: SeasonalSunSignTemplate = {
  id: 'seasonal-sun-leo',
  type: 'seasonal-sun-sign',
  windowClass: 'seasonal',
  weight: 0.4,
  cooldownDays: 30,
  sign: 'leo',
  copy: {
    full: {
      byHouse: {
        4: {
          early: {
            en: "As Leo season begins, you may want to spend more time with family or feel more at ease at home. What would make home feel welcoming this week?",
            es: 'Esta semana puede que quieras sentir que te ven y valoran por tu familia o por las personas con quienes vives. ¿Hay algo que te gustaría compartir en casa?',
            'pt-br': "Nesta semana, talvez você queira que a família perceba e valorize sua presença. Há algo que gostaria de compartilhar em casa?",
          },
          mid: {
            en: "With Leo season underway, you may feel more comfortable showing your family who you are. Has anything at home helped you do that?",
            es: 'Tras unas semanas, quizá notes que estar presente en casa te importa más que llamar la atención. ¿Has sentido más cercanía con alguien de tu familia?',
            'pt-br': "Depois de algumas semanas, estar presente em casa pode importar mais que receber atenção. Você se sentiu mais próximo de alguém da família?",
          },
          late: {
            en: "As Leo season ends, consider what felt good about your time at home. Is there anything you want to keep doing?",
            es: 'Al terminar este periodo, puede que recuerdes algún momento en casa en el que sentiste que te comprendían. ¿Hay algo de esa experiencia que quieras conservar?',
            'pt-br': "No fim deste período, você pode lembrar de um momento em casa em que houve compreensão. O que gostaria de preservar dele?",
          },
        },
        5: {
          early: {
            en: "As Leo season begins, you may want more time for play and creative work. What would you enjoy making or sharing?",
            es: 'Esta semana puede que tengas ganas de crear, jugar y mostrar lo que haces. ¿Hay alguna idea que te apetezca compartir?',
            'pt-br': "Nesta semana, talvez você queira criar, brincar e mostrar o que faz. Há alguma ideia que gostaria de compartilhar?",
          },
          mid: {
            en: "With Leo season underway, you may see your creative work differently. Does any part of it still feel worth your time?",
            es: 'Tras unas semanas, quizá sepas mejor qué disfrutas al crear y qué haces para que otros lo vean. ¿Hay alguna actividad que quieras seguir por puro gusto?',
            'pt-br': "Depois de algumas semanas, talvez você distinga o prazer de criar da vontade de receber atenção. O que quer continuar fazendo só por gostar?",
          },
          late: {
            en: "As Leo season ends, you may want to keep making something that brings you joy. What would you like to continue?",
            es: 'Al terminar este periodo, puede que quieras continuar con algo que has creado. ¿Qué actividad sigue resultándote agradable?',
            'pt-br': "No fim deste período, você pode querer continuar algo que criou. Qual atividade ainda dá prazer?",
          },
        },
        8: {
          early: {
            en: "As Leo season begins, you may want to be more open with someone you trust. What would feel comfortable to share?",
            es: 'Esta semana puede que quieras mostrar una parte de ti en una relación íntima. Quizás hacerlo te resulte más delicado que en otros entornos. ¿Hay algo que te gustaría compartir con alguien de confianza?',
            'pt-br': "Nesta semana, talvez você queira mostrar uma parte de si numa relação íntima. O que gostaria de compartilhar com alguém de confiança?",
          },
          mid: {
            en: "With Leo season underway, a private part of your life may have come into view. How do you feel about what you have shared?",
            es: 'Tras unas semanas, quizá hayas visto qué puedes mostrar con sinceridad en una relación cercana. ¿Has notado alguna diferencia entre sentir que te ven y sentir que te comprenden?',
            'pt-br': "Depois de algumas semanas, talvez você perceba a diferença entre receber atenção e sentir compreensão numa relação. Isso aconteceu com você?",
          },
          late: {
            en: "As Leo season ends, you may want to decide what stays private and what you share. Which choice feels right for you?",
            es: 'Al terminar este periodo, puede que sepas mejor qué parte de tu vida privada quieres compartir. ¿Hay algo que prefieras mantener entre pocas personas?',
            'pt-br': "No fim deste período, você pode saber o que quer compartilhar da vida privada. O que prefere manter entre poucas pessoas?",
          },
        },
      },
    },
    baseline: {
      early: {
        en: "As Leo season begins, you may want to express yourself more openly. Where would that feel comfortable?",
        es: 'Esta semana puede que te apetezca mostrar más de lo que haces o de quién eres. ¿Hay algo que te gustaría compartir?',
        'pt-br': "Nesta semana, talvez você queira mostrar mais do que faz ou de quem é. Há algo que gostaria de compartilhar?",
      },
      mid: {
        en: "With Leo season underway, you may care more about being understood than being noticed. What do you want others to understand?",
        es: 'Tras unas semanas, quizá importe menos recibir atención y más sentir que los demás ven algo auténtico. ¿Has notado esa diferencia?',
        'pt-br': "Depois de algumas semanas, receber atenção pode importar menos que sentir compreensão. Você notou essa diferença?",
      },
      late: {
        en: "As Leo season ends, think about what you have shown others. What still feels true to you?",
        es: 'Al terminar este periodo, puede que sepas qué formas de mostrarte te resultan naturales. ¿Hay alguna que quieras conservar?',
        'pt-br': "No fim deste período, talvez você saiba quais jeitos de se mostrar parecem naturais. Há algum que queira manter?",
      },
    },
  },
}
