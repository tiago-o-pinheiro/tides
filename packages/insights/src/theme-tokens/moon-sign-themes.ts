import type { ZodiacSign } from '../types'
import type { MoonSignTheme } from './types'

export const moonSignThemes: Record<ZodiacSign, MoonSignTheme> = {
  aries: {
    theme: {
      en: "the urge to act before thinking it through",
      es: 'el impulso de actuar antes de pensarlo',
      'pt-br': "vontade de agir antes de pensar até o fim",
    },
    texture: {
      en: "wanting to act before making a plan",
      es: 'ganas de moverte antes de acabar de pensarlo',
      'pt-br': "iniciativa que aparece antes de um plano",
    },
  },
  taurus: {
    theme: {
      en: "the wish for comfort and a slower pace",
      es: 'la calma, el cuerpo, lo que basta',
      'pt-br': "vontade de manter um ritmo tranquilo",
    },
    texture: {
      en: "preferring what feels simple and familiar",
      es: 'una lentitud que no quiere que la apuren',
      'pt-br': "preferência pelo que é simples e familiar",
    },
  },
  gemini: {
    theme: {
      en: "curiosity and several ideas at once",
      es: 'la curiosidad y las ideas que se suceden',
      'pt-br': "atenção dividida entre várias ideias",
    },
    texture: {
      en: "wanting to talk through and connect ideas",
      es: 'ganas de nombrarlo, hablarlo, enlazarlo',
      'pt-br': "vontade de falar e ligar uma ideia à outra",
    },
  },
  cancer: {
    theme: {
      en: "feelings and the need for care",
      es: 'los sentimientos y la necesidad de cuidado',
      'pt-br': "lembranças e vontade de acolhimento",
    },
    texture: {
      en: "a memory that brings up a feeling",
      es: 'recordar algo antes de entender lo que sientes',
      'pt-br': "uma lembrança que mexe com você",
    },
  },
  leo: {
    theme: {
      en: "wanting to express yourself and be seen",
      es: 'las ganas de mostrarte y sentir que los demás te ven',
      'pt-br': "vontade de mostrar o que sente",
    },
    texture: {
      en: "wanting people close to you to notice what matters",
      es: 'ganas de que vean lo que haces y quién eres',
      'pt-br': "desejo de ser visto por quem importa",
    },
  },
  virgo: {
    theme: {
      en: "attention to small details",
      es: 'la mirada atenta, cuidar las cosas pequeñas',
      'pt-br': "atenção aos pequenos detalhes",
    },
    texture: {
      en: "wanting to put a small thing in order",
      es: 'fijarte en lo que no cuadra, con ganas de dejarlo bien',
      'pt-br': "vontade de organizar o que está fora do lugar",
    },
  },
  libra: {
    theme: {
      en: "relationships and finding balance",
      es: 'las relaciones y la búsqueda de equilibrio',
      'pt-br': "atenção ao que o outro pensa",
    },
    texture: {
      en: "considering what you want and what others want",
      es: 'prestar atención a los demás y buscar acuerdos',
      'pt-br': "vontade de equilibrar o que você quer e o que o outro quer",
    },
  },
  scorpio: {
    theme: {
      en: "strong feelings and what remains unsaid",
      es: 'los sentimientos intensos y lo que aún no has dicho',
      'pt-br': "interesse pelo que ficou sem dizer",
    },
    texture: {
      en: "wanting an honest conversation",
      es: 'pensar en algo importante antes de decirlo',
      'pt-br': "vontade de ter uma conversa sincera",
    },
  },
  sagittarius: {
    theme: {
      en: "looking beyond daily tasks",
      es: 'la visión de conjunto y la búsqueda de sentido',
      'pt-br': "vontade de olhar além das tarefas do dia",
    },
    texture: {
      en: "wanting to explore new ideas or places",
      es: 'ganas de explorar más allá de lo habitual',
      'pt-br': "interesse por ideias e lugares novos",
    },
  },
  capricorn: {
    theme: {
      en: "responsibilities and steady progress",
      es: 'la constancia y las responsabilidades',
      'pt-br': "atenção às responsabilidades de longo prazo",
    },
    texture: {
      en: "wanting to build something step by step",
      es: 'ganas de estabilidad y de avanzar paso a paso',
      'pt-br': "vontade de construir algo aos poucos",
    },
  },
  aquarius: {
    theme: {
      en: "stepping back to observe how you feel",
      es: 'un paso atrás, mirar desde un poco de distancia',
      'pt-br': "distância para observar o que sente",
    },
    texture: {
      en: "noticing a pattern when you take some distance",
      es: 'reconocer un patrón al tomar distancia',
      'pt-br': "vontade de entender um padrão nas suas relações",
    },
  },
  pisces: {
    theme: {
      en: "sensitivity to people around you",
      es: 'la sensibilidad y los límites menos claros',
      'pt-br': "sentimentos que se misturam ao ambiente",
    },
    texture: {
      en: "finding it hard to separate your feelings from theirs",
      es: 'notar más lo que sienten los demás',
      'pt-br': "dificuldade de separar o que sente do que percebe nos outros",
    },
  },
}

export const seasonTones: Record<ZodiacSign, MoonSignTheme> = moonSignThemes
