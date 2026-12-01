import type { SeasonalSunSignTemplate } from '../../types'

export const seasonalSunVirgo: SeasonalSunSignTemplate = {
  id: 'seasonal-sun-virgo',
  type: 'seasonal-sun-sign',
  windowClass: 'seasonal',
  weight: 0.4,
  cooldownDays: 30,
  sign: 'virgo',
  copy: {
    full: {
      byHouse: {
        6: {
          early: {
            en: "As Virgo season begins, you may notice small things in your daily routine or health that need attention. What would make everyday life easier?",
            es: 'Esta semana puede que te fijes más en tus rutinas y en cómo cuidas tu cuerpo. ¿Hay algún pequeño detalle que quieras atender?',
            'pt-br': "Nesta semana, talvez você preste mais atenção à rotina e ao cuidado com o corpo. Qual pequeno detalhe merece atenção?",
          },
          mid: {
            en: "With Virgo season underway, small changes to your routine may be helping. What, if anything, has worked for you?",
            es: 'Tras unas semanas, quizá notes qué ajustes cotidianos te han ayudado. ¿Hay alguna rutina que ahora funcione mejor?',
            'pt-br': "Depois de algumas semanas, você pode notar quais ajustes do dia a dia ajudaram. Qual rotina funciona melhor agora?",
          },
          late: {
            en: "As Virgo season ends, you may see that some daily habits already work well. Which ones are worth keeping?",
            es: 'Al terminar este periodo, puede que distingas qué cuidados eran necesarios y cuáles ya bastaban. ¿Hay algo que no necesites seguir corrigiendo?',
            'pt-br': "No fim deste período, talvez você distinga o cuidado necessário do excesso de correção. O que já está bom assim?",
          },
        },
        12: {
          early: {
            en: "As Virgo season begins, you may want to make sense of something private. It may be enough to give it time. What needs your attention?",
            es: 'Esta semana puede que prestes más atención a tu vida interior, aunque no puedas ordenarlo todo. ¿Hay algún sentimiento que necesite cuidado más que una solución?',
            'pt-br': "Nesta semana, talvez você olhe mais para sua vida interior, mesmo sem conseguir organizar tudo. Qual sentimento precisa de cuidado, sem exigir solução?",
          },
          mid: {
            en: "With Virgo season underway, you may find a quiet way to care for yourself. Has anything helped you feel more settled?",
            es: 'Tras unas semanas, quizá hayas encontrado pequeños momentos para descansar o pensar a solas. ¿Hay alguno que te haya ayudado?',
            'pt-br': "Depois de algumas semanas, você pode ter encontrado momentos para descansar ou pensar a sós. Qual deles ajudou?",
          },
          late: {
            en: "As Virgo season ends, you may not need to solve everything you noticed in private. What is enough for now?",
            es: 'Al terminar este periodo, puede que sepas qué parte de tu vida interior necesita más atención. ¿Hay algo que ya puedas dejar como está?',
            'pt-br': "No fim deste período, talvez você saiba o que ainda precisa de atenção na sua vida interior. O que pode deixar como está?",
          },
        },
      },
    },
    baseline: {
      early: {
        en: "As Virgo season begins, practical details may be easier to notice. What small part of your day could use care?",
        es: 'Esta semana puede que te resulte más fácil ver qué detalle cotidiano necesita cuidado. ¿Hay algo pequeño que quieras ordenar o revisar?',
        'pt-br': "Nesta semana, talvez você note um detalhe da rotina que precisa de cuidado. O que gostaria de organizar ou rever?",
      },
      mid: {
        en: "With Virgo season underway, a small change may have made daily life easier. Have you noticed one?",
        es: 'Tras unas semanas, quizá veas qué cambios prácticos te han ayudado. ¿Hay algún detalle que haya marcado una diferencia?',
        'pt-br': "Depois de algumas semanas, você pode ver quais mudanças práticas ajudaram. Qual detalhe fez diferença?",
      },
      late: {
        en: "As Virgo season ends, consider what you have taken care of. Is any of it already enough?",
        es: 'Al terminar este periodo, puede que notes qué tareas ya están suficientemente bien. ¿Hay algo que puedas dejar de revisar?',
        'pt-br': "No fim deste período, talvez você perceba quais tarefas já estão boas o suficiente. O que pode parar de revisar?",
      },
    },
  },
}
