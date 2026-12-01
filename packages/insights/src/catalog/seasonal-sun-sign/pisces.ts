import type { SeasonalSunSignTemplate } from '../../types'

export const seasonalSunPisces: SeasonalSunSignTemplate = {
  id: 'seasonal-sun-pisces',
  type: 'seasonal-sun-sign',
  windowClass: 'seasonal',
  weight: 0.4,
  cooldownDays: 30,
  sign: 'pisces',
  copy: {
    full: {
      byHouse: {
        4: {
          early: {
            en: "As Pisces season begins, a memory of home or family may come to mind. Is there anything you want to spend time with?",
            es: 'Esta semana puede que un recuerdo de tu casa o tu familia te afecte sin esperarlo. Quizás lo active una canción o un olor. ¿Hay algún recuerdo al que quieras prestar atención?',
            'pt-br': "Nesta semana, uma música ou um cheiro pode trazer uma lembrança de casa ou da família. Há alguma lembrança que queira olhar com calma?",
          },
          mid: {
            en: "With Pisces season underway, a family memory may return through a song or familiar place. Has anything stayed with you?",
            es: 'Tras unas semanas, quizá te vengan a la mente más recuerdos familiares. ¿Hay alguno que ahora entiendas de otra manera?',
            'pt-br': "Depois de algumas semanas, mais lembranças familiares podem vir à sua cabeça. Alguma agora faz sentido de outro jeito?",
          },
          late: {
            en: "As Pisces season ends, you may want to keep one memory close or let it pass. Which choice feels right?",
            es: 'Al terminar este periodo, puede que distingas qué recuerdos quieres conservar. ¿Hay alguno que te ayude a entender mejor tu historia?',
            'pt-br': "No fim deste período, você pode escolher as lembranças que quer guardar. Alguma ajuda a entender sua história?",
          },
        },
        6: {
          early: {
            en: "As Pisces season begins, you may want a gentler pace in daily life. Is there a task you could do without rushing?",
            es: 'Esta semana puede que necesites hacer las tareas cotidianas con más calma. ¿Hay algún momento del día que te siente mejor sin prisas?',
            'pt-br': "Nesta semana, talvez você precise fazer as tarefas do dia com mais calma. Qual momento fica melhor sem pressa?",
          },
          mid: {
            en: "With Pisces season underway, an ordinary task may give you a quiet moment. What part of your day has felt easier?",
            es: 'Tras unas semanas, quizá una rutina pequeña se haya vuelto importante para ti. ¿Hay alguna que quieras mantener?',
            'pt-br': "Depois de algumas semanas, uma pequena rotina pode ter ganhado importância. Há alguma que queira manter?",
          },
          late: {
            en: "As Pisces season ends, you may want to keep a small change to your daily routine. Has anything helped?",
            es: 'Al terminar este periodo, puede que sepas qué hábitos te ayudan a cuidarte. ¿Hay alguno que quieras conservar en tu día a día?',
            'pt-br': "No fim deste período, você pode saber quais hábitos ajudam a cuidar de si. Qual gostaria de levar para o dia a dia?",
          },
        },
        12: {
          early: {
            en: "As Pisces season begins, dreams or passing thoughts may draw your attention. Is there anything you want to remember?",
            es: 'Esta semana puede que te afecte más de lo habitual el ambiente que te rodea. Quizás un sueño o una canción se quede contigo. ¿Has notado algo que quieras comprender mejor?',
            'pt-br': "Nesta semana, talvez você sinta mais o ambiente ao redor. Um sonho ou uma música pode ficar com você. O que chamou sua atenção?",
          },
          mid: {
            en: "With Pisces season underway, an image from a dream may return during the day. Has one stayed with you?",
            es: 'Tras unas semanas, quizá reconozcas imágenes o sentimientos que vuelven en tus sueños. ¿Hay alguno que te llame la atención?',
            'pt-br': "Depois de algumas semanas, talvez você reconheça imagens ou sentimentos que voltam nos sonhos. Algum deles interessa a você?",
          },
          late: {
            en: "As Pisces season ends, you may want to give a private thought more time. Is there one you want to explore?",
            es: 'Al terminar este periodo, puede que algunas de esas imágenes sigan importándote y otras se desvanezcan. ¿Hay alguna que quieras recordar?',
            'pt-br': "No fim deste período, algumas imagens podem continuar importantes e outras desaparecer. Há alguma que queira lembrar?",
          },
        },
      },
    },
    baseline: {
      early: {
        en: "As Pisces season begins, you may notice thoughts or feelings that are hard to place. Is there one you want to give time to?",
        es: 'Esta semana puede que te cueste distinguir un sentimiento propio del ambiente que te rodea. ¿Has notado algo que necesites pensar a solas?',
        'pt-br': "Nesta semana, talvez seja difícil separar o que você sente do clima ao redor. Há algo que precise pensar a sós?",
      },
      mid: {
        en: "With Pisces season underway, a dream or memory may stay with you. Has anything stood out?",
        es: 'Tras unas semanas, quizá recuerdes algún sueño o pensamiento con más claridad. ¿Hay alguno que quieras anotar o comentar?',
        'pt-br': "Depois de algumas semanas, um sonho ou pensamento pode parecer mais claro. Há algo que queira anotar ou contar?",
      },
      late: {
        en: "As Pisces season ends, you may choose which thoughts to keep exploring. Is there one that matters to you now?",
        es: 'Al terminar este periodo, puede que sepas mejor qué impresión quieres conservar de estos días. ¿Hay algo que aún te interese explorar?',
        'pt-br': "No fim deste período, você pode saber o que quer guardar da sensação destes dias. Há algo que ainda queira explorar?",
      },
    },
  },
}
