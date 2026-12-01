import type { PhaseName, PhaseTone } from './types'

export const phaseTones: Record<PhaseName, PhaseTone> = {
  new: {
    phaseTone: {
      en: "a quiet beginning",
      es: 'un comienzo, la calma de antes',
      'pt-br': "um começo ainda tranquilo",
    },
    phaseMotion: {
      en: "something starting before it is clear",
      es: 'algo que empieza sin estar claro todavía',
      'pt-br': "o início de algo que ainda não tomou forma",
    },
  },
  waxingCrescent: {
    phaseTone: {
      en: "a beginning taking shape",
      es: 'un comienzo que va tomando cuerpo',
      'pt-br': "um começo que vai ficando mais claro",
    },
    phaseMotion: {
      en: "a first step toward something",
      es: 'el primer tirón hacia algo',
      'pt-br': "o primeiro passo em direção a algo",
    },
  },
  firstQuarter: {
    phaseTone: {
      en: "the first effort to move forward",
      es: 'algo que se junta, el primer empuje',
      'pt-br': "uma mudança que começa a ganhar força",
    },
    phaseMotion: {
      en: "making progress despite some difficulty",
      es: 'el esfuerzo de avanzar pese a las dificultades',
      'pt-br': "esforço diante das primeiras dificuldades",
    },
  },
  waxingGibbous: {
    phaseTone: {
      en: "something nearing completion",
      es: 'algo que se junta, casi del todo',
      'pt-br': "algo quase chegando ao ponto mais claro",
    },
    phaseMotion: {
      en: "approaching an important moment",
      es: 'acercarse a un momento decisivo',
      'pt-br': "a aproximação de um momento importante",
    },
  },
  full: {
    phaseTone: {
      en: "a moment of clarity",
      es: 'un punto álgido, todo iluminado',
      'pt-br': "o momento em que tudo fica mais visível",
    },
    phaseMotion: {
      en: "seeing something more clearly",
      es: 'todo a la vista, en su punto más claro',
      'pt-br': "mais clareza sobre o que aconteceu",
    },
  },
  waningGibbous: {
    phaseTone: {
      en: "time to understand what happened",
      es: 'dejar atrás el momento más intenso',
      'pt-br': "um tempo para entender o que passou",
    },
    phaseMotion: {
      en: "letting something settle",
      es: 'dejar que algo se asiente',
      'pt-br': "um momento para deixar as coisas se acomodarem",
    },
  },
  thirdQuarter: {
    phaseTone: {
      en: "letting go gradually",
      es: 'soltar poco a poco',
      'pt-br': "menos esforço para manter o que passou",
    },
    phaseMotion: {
      en: "setting aside what no longer helps",
      es: 'despejar, ir soltando',
      'pt-br': "deixar de lado o que já não ajuda",
    },
  },
  waningCrescent: {
    phaseTone: {
      en: "the end of a cycle",
      es: 'dejar ir lo que queda',
      'pt-br': "o fim do que ainda precisava de atenção",
    },
    phaseMotion: {
      en: "resting before a new beginning",
      es: 'descansar antes de un nuevo comienzo',
      'pt-br': "um descanso antes do próximo começo",
    },
  },
}
